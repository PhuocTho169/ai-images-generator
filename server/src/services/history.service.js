import prisma from "../../prisma/database.utils.js"
import { AppError, NotFoundError, ForbiddenError } from "../errors/index.js"
import { getGenerationImages, toClientImage } from "./image.service.js"
import {
  validateGenerationParams,
  createGenerationRecord,
  submitToComfyUI,
} from "./generation.service.js"

export const getUserGenerations = async (userId, page = 1, limit = 20, statusFilter) => {
  const skip = (page - 1) * limit

  const where = statusFilter
    ? {
        userId,
        status: statusFilter,
      }
    : {
        userId,
      }

  const [generations, total] = await Promise.all([
    prisma.generation.findMany({
      where,
      include: {
        model: {
          select: { name: true, slug: true },
        },
        theme: {
          select: { name: true, slug: true },
        },
        generatedImages: {
          take: 1,
          orderBy: { createdAt: "asc" },
        },
        _count: {
          select: { generatedImages: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.generation.count({ where }),
  ])

  const result = generations.map((gen) => ({
    id: gen.id,
    prompt: gen.prompt,
    model: {
      name: gen.model?.name || "Unknown",
      slug: gen.model?.slug || "",
    },
    theme: gen.theme
      ? {
          name: gen.theme.name,
          slug: gen.theme.slug,
        }
      : null,
    status: gen.status,
    width: gen.width,
    height: gen.height,
    numberOfImages: gen.numberOfImages || 1,
    createdAt: gen.createdAt,
    completedAt: gen.completedAt,
    errorMessage: gen.errorMessage,
    imageCount: gen._count?.generatedImages || 0,
    coverImage: gen.generatedImages?.[0] ? toClientImage(gen.generatedImages[0]) : null,
  }))

  return {
    generations: result,
    total,
    page,
    pages: Math.ceil(total / limit),
  }
}

export const getGenerationById = async (generationId, userId) => {
  const generation = await prisma.generation.findUnique({
    where: { id: generationId },
    include: {
      model: {
        select: { name: true, slug: true, architecture: true, checkpointFilename: true },
      },
      theme: {
        select: { name: true, slug: true, defaultModelId: true },
      },
      generatedImages: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          filename: true,
          imageUrl: true,
          thumbnailUrl: true,
        },
      },
    },
  })

  if (!generation) {
    throw new NotFoundError("Generation record not found")
  }

  if (generation.userId !== userId) {
    throw new ForbiddenError("You don't have access to this generation")
  }

  return {
    ...generation,
    // Serve image URLs through our own backend proxy (avoid direct tunnel 403s)
    generatedImages: (generation.generatedImages || []).map(toClientImage),
    imageCount: generation.generatedImages?.length || 0,
  }
}

export const regenerateGeneration = async (generationId, userId, overrides = {}) => {
  const existingGeneration = await prisma.generation.findUnique({
    where: { id: generationId },
  })

  if (!existingGeneration) {
    throw new NotFoundError("Generation record not found")
  }

  if (existingGeneration.userId !== userId) {
    throw new ForbiddenError("You don't have access to this generation")
  }

  // Reuse the original settings unless the caller overrides them.
  // An explicit `seed: null` means "new random seed" (used for Variations).
  const hasSeedOverride = Object.prototype.hasOwnProperty.call(overrides, "seed")
  const seedInput = hasSeedOverride
    ? overrides.seed || undefined
    : existingGeneration.seed || undefined

  const validated = await validateGenerationParams(
    overrides.prompt ?? existingGeneration.prompt,
    overrides.negativePrompt ?? existingGeneration.negativePrompt ?? "",
    overrides.modelId ?? existingGeneration.modelId,
    overrides.themeId ?? existingGeneration.themeId,
    overrides.width ?? existingGeneration.width,
    overrides.height ?? existingGeneration.height,
    overrides.steps ?? existingGeneration.steps,
    overrides.cfgScale ?? existingGeneration.cfgScale,
    seedInput,
    overrides.numberOfImages ?? existingGeneration.numberOfImages ?? 1,
  )

  const generation = await createGenerationRecord(
    userId,
    validated.prompt,
    validated.negativePrompt,
    validated.modelId,
    validated.themeId,
    validated.width,
    validated.height,
    validated.steps,
    validated.cfgScale,
    validated.seed,
    validated.numberOfImages,
  )

  // Actually queue the render; otherwise the row would sit at PENDING forever.
  try {
    const { comfyPromptId, seed: usedSeed } = await submitToComfyUI(
      validated.model,
      validated.prompt,
      validated.negativePrompt,
      validated.width,
      validated.height,
      validated.steps,
      validated.cfgScale,
      validated.seed,
      validated.numberOfImages,
    )

    return await prisma.generation.update({
      where: { id: generation.id },
      data: { comfyPromptId, status: "QUEUED", ...(usedSeed ? { seed: usedSeed } : {}) },
      include: { model: true, theme: true },
    })
  } catch (error) {
    await prisma.generation.update({
      where: { id: generation.id },
      data: {
        status: "FAILED",
        errorMessage: error?.message || "Failed to submit generation",
        completedAt: new Date(),
      },
    })
    throw error
  }
}


