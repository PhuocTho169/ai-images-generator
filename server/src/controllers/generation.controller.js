import { AppError, BadRequestError, NotFoundError, ForbiddenError, UnauthorizedError } from "../errors/index.js"
import {
  validateGenerationParams,
  createGenerationRecord,
  submitToComfyUI,
  submitUpscaleToComfyUI,
  pollGenerationOnce,
  cancelGeneration,
  deleteGeneration,
} from "../services/generation.service.js"
import { toClientImageUrl, persistGenerationImages } from "../services/image.service.js"
import { readStoredImage, mimeFromKey } from "../services/storage.service.js"
import axios from "axios"
import prisma from "../../prisma/database.utils.js"

const wantsDownload = (req) =>
  req.query?.download === "1" || req.query?.download === "true"

// Build a stable, filesystem-safe attachment name from the stored filename.
const downloadFilename = (image) => {
  const raw = String(image?.filename || `kivvi-${image?.id || "image"}.png`)
  const safe = raw.replace(/[^\w.\-]+/g, "_").replace(/^_+|_+$/g, "")
  const base = safe || `kivvi-${image?.id || "image"}.png`
  return /\.(png|jpe?g|webp|gif)$/i.test(base) ? base : `${base}.png`
}

const parseDataUrl = (value) => {
  if (typeof value !== "string") return null
  const match = value.match(/^data:([^;,]+)(;base64)?,(.*)$/s)
  if (!match) return null
  const isBase64 = match[2] === ";base64"
  const buffer = isBase64
    ? Buffer.from(match[3], "base64")
    : Buffer.from(decodeURIComponent(match[3]), "utf-8")
  return { mime: match[1] || "image/png", buffer }
}

const readImageBuffer = async (image) => {
  if (image?.storageKey) {
    const buffer = await readStoredImage(image.storageKey)
    if (buffer) {
      return { buffer, mime: mimeFromKey(image.storageKey) }
    }
  }

  const sourceUrl = String(image?.imageUrl || "").trim()

  if (sourceUrl.startsWith("data:")) {
    const parsed = parseDataUrl(sourceUrl)
    if (parsed) return parsed
  }

  const upstream = await axios.get(sourceUrl, {
    responseType: "arraybuffer",
    timeout: parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10),
    maxContentLength: 100 * 1024 * 1024,
  })
  return {
    buffer: Buffer.from(upstream.data),
    mime: upstream.headers["content-type"] || "image/png",
  }
}

// Persist images for a finished job and flip the generation to COMPLETED.
const completeGeneration = async (generation, userId, imageUrls) => {
  await persistGenerationImages(generation, userId, imageUrls)
  await prisma.generation.update({
    where: { id: generation.id },
    data: { status: "COMPLETED", completedAt: new Date(), errorMessage: null },
  })
  const stored = await prisma.generatedImage.findMany({
    where: { generationId: generation.id },
    orderBy: { createdAt: "asc" },
  })
  return stored
}

export const createGenerationController = async (req, res, next) => {
  try {
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const {
      prompt,
      negativePrompt,
      modelId,
      themeId,
      width,
      height,
      steps,
      cfgScale,
      seed,
      numberOfImages,
      initImage,
      denoise,
    } = req.body

    const validated = await validateGenerationParams(
      prompt, negativePrompt, modelId, themeId, width, height, steps, cfgScale, seed, numberOfImages
    )

    let initImagePayload = null
    if (initImage) {
      const raw = typeof initImage === "string" ? initImage : initImage?.dataUrl
      const parsed = parseDataUrl(raw)
      if (!parsed) {
        throw new BadRequestError("initImage must be a base64 data URL")
      }
      if (parsed.buffer.length > 8 * 1024 * 1024) {
        throw new BadRequestError("Reference image must be smaller than 8MB")
      }
      initImagePayload = {
        buffer: parsed.buffer,
        mime: parsed.mime,
        filename: initImage?.filename || `reference-${Date.now()}.png`,
      }
    }

    const taskType = initImagePayload ? "IMAGE2IMAGE" : "TEXT2IMAGE"
    const denoiseValue = initImagePayload
      ? Math.min(0.95, Math.max(0.05, Number(denoise) || 0.6))
      : null

    const generation = await createGenerationRecord(
      userId, validated.prompt, validated.negativePrompt, validated.modelId,
      validated.themeId, validated.width, validated.height, validated.steps,
      validated.cfgScale, validated.seed, validated.numberOfImages,
      { taskType, denoise: denoiseValue }
    )

    let comfyPromptId
    let usedSeed
    try {
      ;({ comfyPromptId, seed: usedSeed } = await submitToComfyUI(
        validated.model, validated.prompt, validated.negativePrompt,
        validated.width, validated.height, validated.steps, validated.cfgScale,
        validated.seed, validated.numberOfImages,
        { initImage: initImagePayload, denoise: denoiseValue }
      ))
    } catch (submitError) {
      // Don't leave an orphan PENDING row when the render engine rejects the job.
      await prisma.generation.update({
        where: { id: generation.id },
        data: {
          status: "FAILED",
          errorMessage: submitError?.message || "Failed to submit generation",
          completedAt: new Date(),
        },
      })
      throw submitError
    }

    await prisma.generation.update({
      where: { id: generation.id },
      data: { comfyPromptId, ...(usedSeed ? { seed: usedSeed } : {}) },
    })

    res.status(202).json({
      success: true,
      message: "Generation job created",
      data: {
        generationId: generation.id,
        promptId: comfyPromptId,
        status: "QUEUED",
        modelName: validated.modelId,
        seed: usedSeed || validated.seed || null,
        taskType,
      },
    })
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}

export const getGenerationsController = async (req, res, next) => {
  try {
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const { page = 1, limit = 20, status } = req.query

    const result = await prisma.generation.findMany({
      where: { userId, ...(status && { status: String(status) }) },
      include: {
        model: { select: { name: true, slug: true } },
        theme: { select: { name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      take: Number(limit),
      skip: (Number(page) - 1) * Number(limit),
    })

    const total = await prisma.generation.count({
      where: { userId, ...(status && { status: String(status) }) },
    })

    res.status(200).json({
      success: true,
      message: "Generations retrieved successfully",
      data: { generations: result },
      meta: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    })
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}

// Advance a single in-flight generation without blocking. Returns the shape the
// polling and SSE endpoints both need.
const advanceGeneration = async (generation, userId) => {
  const result = await pollGenerationOnce(generation.comfyPromptId || "")

  if (result.status === "COMPLETED" && result.images.length > 0) {
    const stored = await completeGeneration(generation, userId, result.images)
    return {
      status: "COMPLETED",
      images: stored.map((img) => toClientImageUrl(img.id)),
      errorMessage: null,
      queuePosition: null,
    }
  }

  if (result.status === "FAILED") {
    await prisma.generation.update({
      where: { id: generation.id },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        errorMessage: result.error || "Generation failed",
      },
    })
    return {
      status: "FAILED",
      images: [],
      errorMessage: result.error || "Generation failed",
      queuePosition: null,
    }
  }

  if (result.status !== generation.status) {
    await prisma.generation.update({
      where: { id: generation.id },
      data: { status: result.status },
    })
  }

  return {
    status: result.status,
    images: [],
    errorMessage: null,
    queuePosition: result.queuePosition ?? null,
  }
}

export const getGenerationStatusController = async (req, res, next) => {
  try {
    const { generationId } = req.params
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const generation = await prisma.generation.findUnique({
      where: { id: generationId },
    })

    if (!generation) {
      throw new NotFoundError("Generation not found")
    }

    if (generation.userId !== userId) {
      throw new ForbiddenError("You don't have access to this generation")
    }

    let status = generation.status
    let images = []
    let errorMessage = generation.errorMessage
    let queuePosition = null

    if (status === "PROCESSING" || status === "QUEUED" || status === "PENDING") {
      const result = await advanceGeneration(generation, userId)
      status = result.status
      images = result.images
      errorMessage = result.errorMessage
      queuePosition = result.queuePosition
    }

    // If already COMPLETED (e.g. a later poll or page refresh), load the
    // persisted image URLs so the client always receives them
    if (status === "COMPLETED" && images.length === 0) {
      const stored = await prisma.generatedImage.findMany({
        where: { generationId },
        orderBy: { createdAt: "asc" },
      })
      images = stored.map((img) => toClientImageUrl(img.id))
    }

    res.status(200).json({
      success: true,
      message: "Generation status retrieved",
      data: {
        generationId,
        status,
        images,
        errorMessage,
        queuePosition,
        seed: generation.seed,
        completedAt: status === "COMPLETED" && !generation.completedAt ? new Date() : generation.completedAt,
      },
    })
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}

// Server-Sent Events progress stream. Uses fetch + Bearer auth on the client
// because EventSource cannot send an Authorization header.
export const streamGenerationEventsController = async (req, res, next) => {
  const { generationId } = req.params
  const userId = req.user?.userId

  try {
    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const generation = await prisma.generation.findUnique({
      where: { id: generationId },
    })

    if (!generation) {
      throw new NotFoundError("Generation not found")
    }

    if (generation.userId !== userId) {
      throw new ForbiddenError("You don't have access to this generation")
    }

    res.setHeader("Content-Type", "text/event-stream")
    res.setHeader("Cache-Control", "no-cache, no-transform")
    res.setHeader("Connection", "keep-alive")
    res.setHeader("X-Accel-Buffering", "no")
    res.flushHeaders?.()

    let closed = false
    let timer = null

    const send = (event, data) => {
      if (closed) return
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
    }

    const cleanup = () => {
      if (timer) clearInterval(timer)
      if (!closed) {
        closed = true
        res.end()
      }
    }

    const emit = async () => {
      try {
        const current = await prisma.generation.findUnique({
          where: { id: generationId },
        })

        if (!current) {
          send("error", { errorMessage: "Generation not found" })
          return cleanup()
        }

        if (current.status === "COMPLETED") {
          const stored = await prisma.generatedImage.findMany({
            where: { generationId },
            orderBy: { createdAt: "asc" },
          })
          send("done", {
            status: "COMPLETED",
            images: stored.map((img) => toClientImageUrl(img.id)),
            errorMessage: null,
            seed: current.seed,
          })
          return cleanup()
        }

        if (current.status === "FAILED" || current.status === "CANCELLED") {
          send("done", {
            status: current.status,
            images: [],
            errorMessage: current.errorMessage,
            seed: current.seed,
          })
          return cleanup()
        }

        const result = await advanceGeneration(current, userId)

        if (result.status === "COMPLETED") {
          send("done", {
            status: "COMPLETED",
            images: result.images,
            errorMessage: null,
            seed: current.seed,
          })
          return cleanup()
        }

        if (result.status === "FAILED") {
          send("done", {
            status: "FAILED",
            images: [],
            errorMessage: result.errorMessage,
            seed: current.seed,
          })
          return cleanup()
        }

        send("progress", {
          status: result.status,
          queuePosition: result.queuePosition,
          seed: current.seed,
        })
      } catch (streamError) {
        send("error", {
          errorMessage: streamError?.message || "Progress stream failed",
        })
      }
    }

    req.on("close", () => {
      closed = true
      if (timer) clearInterval(timer)
    })

    await emit()

    if (!closed) {
      timer = setInterval(emit, 2000)
    }
  } catch (error) {
    if (res.headersSent) {
      return res.end()
    }
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}

/**
 * Streams a generated image through our backend so the browser never talks to
 * the ComfyUI tunnel directly (tunnel /view requests 403 for some browsers).
 * Public: <img> tags cannot send Authorization headers.
 */
export const getGenerationImageController = async (req, res, next) => {
  try {
    const { imageId } = req.params

    if (!imageId) {
      throw new BadRequestError("Image id is required")
    }

    const image = await prisma.generatedImage.findUnique({ where: { id: imageId } })

    if (!image || (!image.imageUrl && !image.storageKey)) {
      throw new NotFoundError("Image not found")
    }

    const setHeaders = (contentType) => {
      res.set("Content-Type", contentType)
      res.set("Cache-Control", "public, max-age=604800, max-stale=86400")
      if (wantsDownload(req)) {
        res.set("Content-Disposition", `attachment; filename="${downloadFilename(image)}"`)
      }
    }

    // Prefer the local copy so images survive tunnel/Colab restarts.
    if (image.storageKey) {
      try {
        const buffer = await readStoredImage(image.storageKey)
        if (buffer) {
          setHeaders(mimeFromKey(image.storageKey))
          return res.send(buffer)
        }
      } catch {
        // Local copy missing (e.g. volume reset) — fall back to the remote URL.
      }
    }

    const sourceUrl = String(image.imageUrl || "").trim()

    // Legacy rows may store data: URIs — serve them straight from the DB
    if (sourceUrl.startsWith("data:")) {
      const match = sourceUrl.match(/^data:([^;,]+)(;base64)?,(.*)$/s)
      if (!match) {
        throw new AppError("Stored image data is malformed", 500, "IMAGE_DATA_ERROR")
      }
      const contentType = match[1] || "image/png"
      const isBase64 = match[2] === ";base64"
      const payload = match[3]
      const buffer = isBase64
        ? Buffer.from(payload, "base64")
        : Buffer.from(decodeURIComponent(payload), "utf-8")

      setHeaders(contentType)
      return res.send(buffer)
    }

    try {
      const upstream = await axios.get(sourceUrl, {
        responseType: "arraybuffer",
        timeout: parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10),
        maxContentLength: 100 * 1024 * 1024,
      })

      setHeaders(upstream.headers["content-type"] || "image/png")
      return res.send(upstream.data)
    } catch (upstreamError) {
      // The remote host (e.g. temporary Cloudflare tunnel) lost the file —
      // surface a clear error instead of a generic proxy failure
      if (upstreamError?.response?.status === 404) {
        throw new NotFoundError("Image file no longer exists on the render engine")
      }
      throw new AppError(
        "Failed to fetch the image from the render engine",
        502,
        "IMAGE_PROXY_ERROR"
      )
    }
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}

// Queue an upscale of an existing gallery image.
export const upscaleGenerationController = async (req, res, next) => {
  try {
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const { imageId, generationId, scale } = req.body

    if (!imageId) {
      throw new BadRequestError("imageId is required")
    }

    const image = await prisma.generatedImage.findUnique({
      where: { id: imageId },
    })

    if (!image) {
      throw new NotFoundError("Image not found")
    }

    const sourceGeneration = await prisma.generation.findUnique({
      where: { id: generationId || image.generationId },
    })

    if (!sourceGeneration) {
      throw new NotFoundError("Generation not found")
    }

    if (sourceGeneration.userId !== userId) {
      throw new ForbiddenError("You don't have access to this image")
    }

    const scaleValue = Number(scale) === 4 ? 4 : 2

    const { buffer, mime } = await readImageBuffer(image)

    const generation = await createGenerationRecord(
      userId,
      sourceGeneration.prompt,
      sourceGeneration.negativePrompt,
      sourceGeneration.modelId,
      sourceGeneration.themeId,
      Math.round((image.width || sourceGeneration.width || 512) * scaleValue),
      Math.round((image.height || sourceGeneration.height || 512) * scaleValue),
      sourceGeneration.steps,
      sourceGeneration.cfgScale,
      null,
      1,
      { taskType: "UPSCALE", sourceImageId: image.id }
    )

    let comfyPromptId
    try {
      ;({ comfyPromptId } = await submitUpscaleToComfyUI({
        buffer,
        filename: image.filename || `upscale-source-${image.id}.png`,
        mime,
        scale: scaleValue,
      }))
    } catch (submitError) {
      await prisma.generation.update({
        where: { id: generation.id },
        data: {
          status: "FAILED",
          errorMessage: submitError?.message || "Failed to submit upscale",
          completedAt: new Date(),
        },
      })
      throw submitError
    }

    await prisma.generation.update({
      where: { id: generation.id },
      data: { comfyPromptId },
    })

    res.status(202).json({
      success: true,
      message: "Upscale job created",
      data: {
        generationId: generation.id,
        promptId: comfyPromptId,
        status: "QUEUED",
        scale: scaleValue,
      },
    })
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}

export const deleteGenerationController = async (req, res, next) => {
  try {
    const { generationId } = req.params
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    await deleteGeneration(generationId, userId)

    res.status(200).json({
      success: true,
      message: "Generation deleted successfully",
    })
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}

export const cancelGenerationController = async (req, res, next) => {
  try {
    const { generationId } = req.params
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const generation = await prisma.generation.findUnique({
      where: { id: generationId },
    })

    if (!generation) {
      throw new NotFoundError("Generation not found")
    }

    if (generation.userId !== userId) {
      throw new ForbiddenError("You don't have access to this generation")
    }

    await cancelGeneration(generationId)

    res.status(200).json({
      success: true,
      message: "Generation cancelled successfully",
    })
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}
