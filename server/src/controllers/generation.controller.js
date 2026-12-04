import { AppError, BadRequestError, NotFoundError, ForbiddenError, UnauthorizedError } from "../errors/index.js"
import {
  validateGenerationParams,
  createGenerationRecord,
  submitToComfyUI,
  trackGenerationStatus,
  cancelGeneration,
} from "../services/generation.service.js"
import { toClientImageUrl } from "../services/image.service.js"
import axios from "axios"
import prisma from "../../prisma/database.utils.js"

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
    } = req.body

    const validated = await validateGenerationParams(
      prompt, negativePrompt, modelId, themeId, width, height, steps, cfgScale, seed, numberOfImages
    )

    const generation = await createGenerationRecord(
      userId, validated.prompt, validated.negativePrompt, validated.modelId,
      validated.themeId, validated.width, validated.height, validated.steps,
      validated.cfgScale, validated.seed, validated.numberOfImages
    )

    const { comfyPromptId } = await submitToComfyUI(
      validated.model, validated.prompt, validated.negativePrompt,
      validated.width, validated.height, validated.steps, validated.cfgScale,
      validated.seed, validated.numberOfImages
    )

    await prisma.generation.update({
      where: { id: generation.id },
      data: { comfyPromptId },
    })

    res.status(202).json({
      success: true,
      message: "Generation job created",
      data: {
        generationId: generation.id,
        promptId: comfyPromptId,
        status: "QUEUED",
        modelName: validated.modelId,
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

    if (status === "PROCESSING" || status === "QUEUED" || status === "PENDING") {
      try {
        const statusResult = await trackGenerationStatus(generation.comfyPromptId || "", generationId)
        status = statusResult.status
        images = Array.isArray(statusResult.images)
          ? statusResult.images
          : statusResult.images?.imageUrls || []
        errorMessage = statusResult.error || null

        if (status === "COMPLETED" && images.length > 0) {
          await prisma.generation.update({
            where: { id: generationId },
            data: { status: "COMPLETED", completedAt: new Date() },
          })
          for (const url of images) {
            const existing = await prisma.generatedImage.findFirst({
              where: { generationId, imageUrl: url },
            })
            if (!existing) {
              await prisma.generatedImage.create({
                data: {
                  generationId,
                  imageUrl: url,
                  filename: `generation-${generationId}-${images.indexOf(url) + 1}.png`,
                  width: generation.width,
                  height: generation.height,
                },
              })
            }
          }
          // Always return browser-safe URLs (served by our own proxy) instead
          // of raw ComfyUI tunnel URLs that can 403 in the browser
          const persisted = await prisma.generatedImage.findMany({
            where: { generationId },
            orderBy: { createdAt: "asc" },
          })
          images = persisted.map((img) => toClientImageUrl(img.id))
        } else if (status !== generation.status) {
          await prisma.generation.update({
            where: { id: generationId },
            data: {
              status,
              ...(status === "FAILED" && { status: "FAILED" }),
            },
          })
        }
      } catch (trackError) {
        if (errorMessage === null) {
          errorMessage = "Checking generation status..."
        }
        status = "FAILED"
        errorMessage = trackError?.message || "Generation track failed"
        await prisma.generation.update({
          where: { id: generationId },
          data: {
            status: "FAILED",
            completedAt: new Date(),
            errorMessage: errorMessage,
          },
        })
      }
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

    if (!image || !image.imageUrl) {
      throw new NotFoundError("Image not found")
    }

    const sourceUrl = String(image.imageUrl).trim()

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

      res.set("Content-Type", contentType)
      res.set("Cache-Control", "public, max-age=86400")
      return res.send(buffer)
    }

    try {
      const upstream = await axios.get(sourceUrl, {
        responseType: "arraybuffer",
        timeout: parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10),
        maxContentLength: 100 * 1024 * 1024,
      })

      res.set("Content-Type", upstream.headers["content-type"] || "image/png")
      res.set("Cache-Control", "public, max-age=604800, max-stale=86400")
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





