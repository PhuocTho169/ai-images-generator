import prisma from "../../prisma/database.utils.js"
import { AppError, AIServiceError, BadRequestError, NotFoundError } from "../errors/index.js"
import { generationSchema } from "../validator/generation.validator.js"
import { getModelById } from "./model.service.js"
import { getThemeWithDefaultModel } from "./theme.service.js"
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
  numberOfImages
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

// Build a ComfyUI API-format workflow graph for the given model architecture.
// Node ids must be strings; links are [node, output_index] pairs.
const buildWorkflowGraph = (model, prompt, negativePrompt, width, height, steps, cfgScale, seedValue, numberOfImages) => {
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
        denoise: 1,
        model: ["1", 0],
        positive: ["4", 0],
        negative: ["3", 0],
        latent_image: ["5", 0],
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
      denoise: 1,
      model: ["1", 0],
      positive: ["2", 0],
      negative: ["3", 0],
      latent_image: ["4", 0],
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

export const submitToComfyUI = async (model, prompt, negativePrompt, width, height, steps, cfgScale, seed, numberOfImages = 1) => {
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

  const workflow = buildWorkflowGraph(
    model, prompt, negativePrompt, width, height, steps, cfgScale, seedValue, numberOfImages
  )

  try {
    const response = await axios.post(
      `${comfyBaseUrl()}/prompt`,
      { prompt: workflow },
      {
        timeout: parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10),
      }
    )

    if (!response.data?.prompt_id) {
      throw new AIServiceError("ComfyUI did not return a prompt id")
    }

    return { comfyPromptId: response.data.prompt_id }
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

export const trackGenerationStatus = async (comfyPromptId, generationId) => {
  let attempts = 0
  const maxAttempts = 60

  while (attempts < maxAttempts) {
    attempts++

    try {
      const response = await axios.get(
        `${comfyBaseUrl()}/history/${comfyPromptId}`,
        {
          timeout: parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10),
        }
      )

      if (response.data && response.data[comfyPromptId]) {
        const result = response.data[comfyPromptId]
        if (result.status?.completed) {
          // ComfyUI history shape: { outputs: { "<node>": { images: [ { filename, subfolder, type } ] } } }
          const images = []
          const outputs = result.outputs || {}
          for (const output of Object.values(outputs)) {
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
          if (images.length > 0) {
            return { status: "COMPLETED", images, error: null }
          }
        }
        if (result.status?.failed) {
          return { status: "FAILED", images: [], error: result.status?.message || "Generation failed" }
        }
      }
    } catch (trackError) {
      // Continue polling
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
      {
        timeout: parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10),
      }
    )

    if (response.data && response.data[comfyPromptId]) {
      const result = response.data[comfyPromptId]
      const outputImages = []
      for (const output of Object.values(result.outputs || {})) {
        for (const imageData of output?.images || []) {
          if (imageData?.type && imageData.type !== "output") continue
          outputImages.push(imageData)
        }
      }

      if (outputImages.length > 0) {
        const imageUrls = []
        const thumbnails = []

        for (const imageData of outputImages) {
          const params = new URLSearchParams({
            filename: imageData.filename,
            subfolder: imageData.subfolder || "",
            type: imageData.type || "output",
          })
          const url = `${comfyBaseUrl()}/view?${params.toString()}`
          imageUrls.push(url)
          thumbnails.push(url)
        }

        await prisma.generatedImage.createMany({
          data: imageUrls.map((url, index) => ({
            generationId,
            imageUrl: url,
            filename: `generation-${generationId}-${index + 1}.png`,
            width: 512,
            height: 512,
          })),
        })

        return { imageUrls, thumbnails }
      }
    }

    return { imageUrls: [], thumbnails: [] }
  } catch (error) {
    console.error("Error retrieving generated images:", error)
    return { imageUrls: [], thumbnails: [] }
  }
}
export const cancelGeneration = async (generationId) => {
  try {
    await axios.post(
      `${comfyBaseUrl()}/interrupt`,
      {},
      {
        timeout: parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10),
      }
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


