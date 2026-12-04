import prisma from "../../prisma/database.utils.js"
import { AppError, NotFoundError, ForbiddenError } from "../errors/index.js"
import { getGenerationImages, toClientImage } from "./image.service.js"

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
          take: limit,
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
    imageCount: gen.generatedImages?.length || 0,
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

export const regenerateGeneration = async (generationId, userId, prompt, negativePrompt, modelId, themeId, width, height, steps, cfgScale, seed) => {
  const existingGeneration = await prisma.generation.findUnique({
    where: { id: generationId },
  })

  if (!existingGeneration) {
    throw new NotFoundError("Generation record not found")
  }

  if (existingGeneration.userId !== userId) {
    throw new ForbiddenError("You don't have access to this generation")
  }

  const newGeneration = await prisma.generation.create({
    data: {
      userId,
      modelId: modelId || existingGeneration.modelId,
      themeId: themeId || existingGeneration.themeId,
      prompt: prompt || existingGeneration.prompt,
      negativePrompt: negativePrompt || existingGeneration.negativePrompt,
      width: width ?? existingGeneration.width,
      height: height ?? existingGeneration.height,
      steps: steps ?? existingGeneration.steps,
      cfgScale: cfgScale ?? existingGeneration.cfgScale,
      seed: seed ?? existingGeneration.seed,
      numberOfImages: existingGeneration.numberOfImages ?? 1,
      status: "PENDING",
    },
    include: {
      model: true,
      theme: true,
    },
  })

  return newGeneration
}


