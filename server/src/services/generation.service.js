import prisma from "../../prisma/database.utils.js"
import { AppError, AIServiceError, BadRequestError, NotFoundError, ForbiddenError } from "../errors/index.js"
import { generationSchema } from "../validator/generation.validator.js"
import { getModelById } from "./model.service.js"
import { getThemeWithDefaultModel } from "./theme.service.js"
import { deleteStoredImage } from "./storage.service.js"
import axios from "axios"

// ComfyUI base URL — cleaned: remove trailing slash and stray spaces
// A malformed URL breaks every request to ComfyUI (403 on /view endpoint)
const comfyBaseUrl = () => {
  let url = (process.env.COMFYUI_BASE_URL || "").trim();
  // Remove trailing slash to avoid double slashes in URLs like /view?...
  if (url.endsWith("/")) {
    url = url.slice(0, -1);
  }
  return url;
}

const comfyTimeout = () => parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10)

export const validateGenerationParams = async (
  prompt,
  negativePrompt,
  modelId,
  themeId,
  width,
  height,
  steps,
  cfgScale,
  seed,
  numberOfImages
) => {
  const result = generationSchema.safeParse({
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
  })

  if (!result.success) {
    throw new BadRequestError("Invalid generation parameters", result.error.format())
  }

  const {
    prompt: pVal,
    negativePrompt: npVal,
    modelId: mIdVal,
    themeId: tIdVal,
    width: wVal,
    height: hVal,
    steps: sVal,
    cfgScale: cVal,
    seed: sdVal,
    numberOfImages: nVal,
  } = result.data

  const model = mIdVal ? await getModelById(mIdVal) : null
  let defaultModelId = null
  if (tIdVal) {
    const theme = await getThemeWithDefaultModel(tIdVal)
    if (theme?.defaultModel) {
      defaultModelId = theme.defaultModel.id
    }
  }

  const finalModelId = mIdVal || defaultModelId

  if (!finalModelId) {
    throw new BadRequestError("Model is required for generation")
  }

  const actualModel = await getModelById(finalModelId)

  return {
    prompt: pVal,
    negativePrompt: npVal || "",
    modelId: finalModelId,
    themeId: tIdVal,
    width: wVal,
    height: hVal,
    steps: sVal,
    cfgScale: cVal,
    seed: sdVal,
    numberOfImages: nVal,
    model: actualModel,
  }
}

export const createGenerationRecord = async (
  userId,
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
  options = {}
) => {
  const generation = await prisma.generation.create({
    data: {
      userId,
      modelId,
      themeId,
      prompt,
      negativePrompt,
      width: width ?? 512,
      height: height ?? 512,
      steps: steps ?? 20,
      cfgScale: cfgScale ?? 7.0,
      seed,
      numberOfImages: numberOfImages ?? 4,
      taskType: options.taskType || "TEXT2IMAGE",
      denoise: options.denoise ?? null,
      sourceImageId: options.sourceImageId || null,
      status: "PENDING",
    },
    include: {
      user: {
        select: { username: true, avatar: true },
      },
      model: true,
      theme: true,
    },
  })

  return generation
}

// Pull browser-reachable view URLs out of a ComfyUI history payload.
const extractImagesFromHistory = (result) => {
  const images = []
  for (const output of Object.values(result?.outputs || {})) {
    for (const imageData of output?.images || []) {
      if (imageData?.type && imageData.type !== "output") continue
      const params = new URLSearchParams({
        filename: imageData.filename,
        subfolder: imageData.subfolder || "",
        type: imageData.type || "output",
      })
      images.push(`${comfyBaseUrl()}/view?${params.toString()}`)
    }
  }
  return images
}

// Build a ComfyUI API-format workflow graph for the given model architecture.
// Node ids must be strings; links are [node, output_index] pairs.
const buildWorkflowGraph = (
  model,
  prompt,
  negativePrompt,
  width,
  height,
  steps,
  cfgScale,
  seedValue,
  numberOfImages,
  options = {}
) => {
  const graph = {
    "1": {
      class_type: "CheckpointLoaderSimple",
      inputs: { ckpt_name: model.checkpointFilename },
    },
    "2": {
      class_type: "CLIPTextEncode",
      inputs: { text: prompt, clip: ["1", 1] },
    },
    "3": {
      class_type: "CLIPTextEncode",
      inputs: { text: negativePrompt || "", clip: ["1", 1] },
    },
  }

  // Image-to-image: load the reference, scale it to the requested size and
  // encode it as the sampler's starting latent.
  let latentNode = null
  if (options.initImageName) {
    graph["9"] = {
      class_type: "LoadImage",
      inputs: { image: options.initImageName },
    }
    graph["10"] = {
      class_type: "ImageScale",
      inputs: {
        image: ["9", 0],
        upscale_method: "lanczos",
        width,
        height,
        crop: "center",
      },
    }
    graph["11"] = {
      class_type: "VAEEncode",
      inputs: { pixels: ["10", 0], vae: ["1", 2] },
    }
    latentNode = ["11", 0]
  }

  const denoise = options.initImageName ? (options.denoise ?? 0.6) : 1

  if ((model.architecture || "").toUpperCase() === "FLUX") {
    // FLUX models use FluxGuidance for CFG and EmptySD3LatentImage as latent
    graph["4"] = {
      class_type: "FluxGuidance",
      inputs: { conditioning: ["2", 0], guidance: cfgScale || 3.5 },
    }
    graph["5"] = {
      class_type: "EmptySD3LatentImage",
      inputs: { width, height, batch_size: numberOfImages },
    }
    graph["6"] = {
      class_type: "KSampler",
      inputs: {
        seed: seedValue,
        steps,
        cfg: 1.0, // guidance is handled by FluxGuidance for FLUX
        sampler_name: "euler",
        scheduler: "simple",
        denoise,
        model: ["1", 0],
        positive: ["4", 0],
        negative: ["3", 0],
        latent_image: latentNode || ["5", 0],
      },
    }
    graph["7"] = {
      class_type: "VAEDecode",
      inputs: { samples: ["6", 0], vae: ["1", 2] },
    }
    graph["8"] = {
      class_type: "SaveImage",
      inputs: { filename_prefix: "NarravoStudio", images: ["7", 0] },
    }
    return graph
  }

  // SD15 / SDXL — standard checkpoint graph
  graph["4"] = {
    class_type: "EmptyLatentImage",
    inputs: { width, height, batch_size: numberOfImages },
  }
  graph["5"] = {
    class_type: "KSampler",
    inputs: {
      seed: seedValue,
      steps,
      cfg: cfgScale,
      sampler_name: "euler",
      scheduler: "normal",
      denoise,
      model: ["1", 0],
      positive: ["2", 0],
      negative: ["3", 0],
      latent_image: latentNode || ["4", 0],
    },
  }
  graph["6"] = {
    class_type: "VAEDecode",
    inputs: { samples: ["5", 0], vae: ["1", 2] },
  }
  graph["7"] = {
    class_type: "SaveImage",
    inputs: { filename_prefix: "NarravoStudio", images: ["6", 0] },
  }

  return graph
}

// Upload a reference/source image into ComfyUI's input folder. LoadImage can
// then read it by the returned filename.
export const uploadImageToComfyUI = async (buffer, filename, mime = "image/png") => {
  if (!comfyBaseUrl()) {
    throw new AIServiceError("ComfyUI is not configured (missing COMFYUI_BASE_URL)")
  }

  const form = new FormData()
  form.append("image", new Blob([buffer], { type: mime }), filename)
  form.append("overwrite", "true")

  try {
    const response = await axios.post(`${comfyBaseUrl()}/upload/image`, form, {
      timeout: comfyTimeout(),
      maxBodyLength: Infinity,
    })
    return response.data?.name || filename
  } catch (error) {
    throw new AIServiceError(
      `Failed to upload image to ComfyUI: ${error.message}`
    )
  }
}

export const submitToComfyUI = async (
  model,
  prompt,
  negativePrompt,
  width,
  height,
  steps,
  cfgScale,
  seed,
  numberOfImages = 1,
  options = {}
) => {
  if (!comfyBaseUrl()) {
    throw new AIServiceError("ComfyUI is not configured (missing COMFYUI_BASE_URL)")
  }

  if (!model?.checkpointFilename) {
    throw new AIServiceError(`Model "${model?.name || model?.id}" has no checkpoint filename configured`)
  }

  const seedValue =
    seed && !Number.isNaN(parseInt(seed, 10))
      ? parseInt(seed, 10)
      : Math.floor(Math.random() * 4294967295)

  let initImageName = null
  if (options.initImage?.buffer) {
    initImageName = await uploadImageToComfyUI(
      options.initImage.buffer,
      options.initImage.filename || `reference-${Date.now()}.png`,
      options.initImage.mime
    )
  }

  const workflow = buildWorkflowGraph(
    model,
    prompt,
    negativePrompt,
    width,
    height,
    steps,
    cfgScale,
    seedValue,
    numberOfImages,
    { initImageName, denoise: options.denoise }
  )

  try {
    const response = await axios.post(
      `${comfyBaseUrl()}/prompt`,
      { prompt: workflow },
      { timeout: comfyTimeout() }
    )

    if (!response.data?.prompt_id) {
      throw new AIServiceError("ComfyUI did not return a prompt id")
    }

    return { comfyPromptId: response.data.prompt_id, seed: String(seedValue) }
  } catch (error) {
    if (error instanceof AIServiceError) {
      throw error
    }
    // Surface ComfyUI's own validation error so users can fix model/workflow issues
    const comfyDetail =
      typeof error.response?.data === "string"
        ? error.response.data.slice(0, 300)
        : error.response?.data?.error
          ? JSON.stringify(error.response.data).slice(0, 300)
          : null
    throw new AIServiceError(
      `Failed to submit generation to ComfyUI: ${error.message}${comfyDetail ? ` — ${comfyDetail}` : ""}`
    )
  }
}

// Upscale an existing image. Uses an upscale model when COMFYUI_UPSCALE_MODEL is
// configured (e.g. "4x-UltraSharp.pth"); otherwise falls back to a Lanczos
// resize that works on any stock ComfyUI install.
export const submitUpscaleToComfyUI = async ({ buffer, filename, mime, scale = 2 }) => {
  if (!comfyBaseUrl()) {
    throw new AIServiceError("ComfyUI is not configured (missing COMFYUI_BASE_URL)")
  }

  const imageName = await uploadImageToComfyUI(
    buffer,
    filename || `upscale-source-${Date.now()}.png`,
    mime
  )

  const graph = {
    "1": { class_type: "LoadImage", inputs: { image: imageName } },
  }

  const upscaleModel = (process.env.COMFYUI_UPSCALE_MODEL || "").trim()
  if (upscaleModel) {
    graph["2"] = {
      class_type: "UpscaleModelLoader",
      inputs: { model_name: upscaleModel },
    }
    graph["3"] = {
      class_type: "ImageUpscaleWithModel",
      inputs: { upscale_model: ["2", 0], image: ["1", 0] },
    }
    graph["4"] = {
      class_type: "SaveImage",
      inputs: { filename_prefix: "KivviUpscale", images: ["3", 0] },
    }
  } else {
    graph["2"] = {
      class_type: "ImageScaleBy",
      inputs: {
        image: ["1", 0],
        upscale_method: "lanczos",
        scale_by: Number(scale) || 2,
      },
    }
    graph["3"] = {
      class_type: "SaveImage",
      inputs: { filename_prefix: "KivviUpscale", images: ["2", 0] },
    }
  }

  try {
    const response = await axios.post(
      `${comfyBaseUrl()}/prompt`,
      { prompt: graph },
      { timeout: comfyTimeout() }
    )
    if (!response.data?.prompt_id) {
      throw new AIServiceError("ComfyUI did not return a prompt id")
    }
    return { comfyPromptId: response.data.prompt_id }
  } catch (error) {
    if (error instanceof AIServiceError) throw error
    throw new AIServiceError(`Failed to submit upscale to ComfyUI: ${error.message}`)
  }
}

// One non-blocking probe of a queued job. Used by the SSE progress stream.
export const pollGenerationOnce = async (comfyPromptId) => {
  if (!comfyBaseUrl() || !comfyPromptId) {
    return { status: "PROCESSING", images: [], error: null, queuePosition: null }
  }

  try {
    const history = await axios.get(
      `${comfyBaseUrl()}/history/${comfyPromptId}`,
      { timeout: comfyTimeout() }
    )
    const result = history.data?.[comfyPromptId]
    if (result) {
      if (result.status?.completed) {
        const images = extractImagesFromHistory(result)
        if (images.length > 0) {
          return { status: "COMPLETED", images, error: null, queuePosition: null }
        }
      }
      if (result.status?.failed) {
        return {
          status: "FAILED",
          images: [],
          error: result.status?.message || "Generation failed",
          queuePosition: null,
        }
      }
    }
  } catch {
    // History may not exist yet while the job is queued.
  }

  try {
    const queue = await axios.get(`${comfyBaseUrl()}/queue`, { timeout: comfyTimeout() })
    const running = queue.data?.queue_running || []
    const pending = queue.data?.queue_pending || []

    if (running.some((entry) => entry?.[1] === comfyPromptId)) {
      return { status: "PROCESSING", images: [], error: null, queuePosition: 0 }
    }

    const index = pending.findIndex((entry) => entry?.[1] === comfyPromptId)
    if (index >= 0) {
      return { status: "QUEUED", images: [], error: null, queuePosition: index + 1 }
    }
  } catch {
    // Older ComfyUI builds may not expose /queue.
  }

  return { status: "PROCESSING", images: [], error: null, queuePosition: null }
}

export const trackGenerationStatus = async (comfyPromptId, generationId) => {
  let attempts = 0
  const maxAttempts = 60

  while (attempts < maxAttempts) {
    attempts++

    const result = await pollGenerationOnce(comfyPromptId)
    if (result.status === "COMPLETED") {
      return { status: "COMPLETED", images: result.images, error: null }
    }
    if (result.status === "FAILED") {
      return { status: "FAILED", images: [], error: result.error }
    }

    await new Promise((resolve) => setTimeout(resolve, 5000))
  }

  await prisma.generation.update({
    where: { id: generationId },
    data: {
      status: "FAILED",
      completedAt: new Date(),
      errorMessage: "Maximum polling attempts reached",
    },
  })

  throw new AIServiceError("Generation timeout - maximum polling attempts reached")
}

export const retrieveGeneratedImages = async (comfyPromptId, generationId) => {
  try {
    const response = await axios.get(
      `${comfyBaseUrl()}/history/${comfyPromptId}`,
      { timeout: comfyTimeout() }
    )

    const result = response.data?.[comfyPromptId]
    if (result) {
      const images = extractImagesFromHistory(result)
      if (images.length > 0) {
        await prisma.generatedImage.createMany({
          data: images.map((url, index) => ({
            generationId,
            imageUrl: url,
            filename: `generation-${generationId}-${index + 1}.png`,
            width: 512,
            height: 512,
          })),
        })
        return { imageUrls: images, thumbnails: images }
      }
    }

    return { imageUrls: [], thumbnails: [] }
  } catch (error) {
    console.error("Error retrieving generated images:", error)
    return { imageUrls: [], thumbnails: [] }
  }
}

export const deleteGeneration = async (generationId, userId) => {
  const generation = await prisma.generation.findUnique({
    where: { id: generationId },
    select: {
      id: true,
      userId: true,
      generatedImages: { select: { storageKey: true } },
    },
  })

  if (!generation) {
    throw new NotFoundError("Generation not found")
  }

  if (generation.userId !== userId) {
    throw new ForbiddenError("You don't have access to this generation")
  }

  for (const image of generation.generatedImages || []) {
    if (image.storageKey) {
      await deleteStoredImage(image.storageKey)
    }
  }

  // GeneratedImage rows reference the generation without a cascade, so clear
  // them first; the generation row then goes with every chat/history link.
  await prisma.$transaction([
    prisma.generatedImage.deleteMany({ where: { generationId } }),
    prisma.generation.delete({ where: { id: generationId } }),
  ])

  return { success: true }
}

export const cancelGeneration = async (generationId) => {
  try {
    await axios.post(
      `${comfyBaseUrl()}/interrupt`,
      {},
      { timeout: comfyTimeout() }
    )
  } catch (error) {
    // Ignore interrupt errors
  }

  await prisma.generation.update({
    where: { id: generationId },
    data: {
      status: "CANCELLED",
      completedAt: new Date(),
    },
  })

  return { success: true }
}
