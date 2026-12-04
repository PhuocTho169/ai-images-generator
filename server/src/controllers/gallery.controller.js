import { AppError, NotFoundError, ForbiddenError, UnauthorizedError } from "../errors/index.js"
import { getGalleryImages, deleteImage, toClientImage } from "../services/image.service.js"
import prisma from "../../prisma/database.utils.js"

export const getGalleryController = async (req, res, next) => {
  try {
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const { page = 1, limit = 20 } = req.query

    const result = await getGalleryImages(userId, Number(page), Number(limit))

    // Serve image URLs through our own backend proxy (avoid direct tunnel 403s)
    res.status(200).json({
      success: true,
      message: "Gallery images retrieved successfully",
      data: {
        ...result,
        images: (result.images || []).map(toClientImage),
      },
    })
  } catch (error) {
    next(error)
  }
}

export const getGenerationImagesController = async (req, res, next) => {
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

    const images = await prisma.generatedImage.findMany({
      where: { generationId },
      orderBy: { createdAt: "asc" },
    })

    res.status(200).json({
      success: true,
      message: "Generation images retrieved successfully",
      data: { images: images.map(toClientImage) },
    })
  } catch (error) {
    next(error)
  }
}

export const deleteGalleryImageController = async (req, res, next) => {
  try {
    const { imageId } = req.params
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const image = await prisma.generatedImage.findUnique({
      where: { id: imageId },
      include: {
        generation: { select: { userId: true } },
      },
    })

    if (!image) {
      throw new NotFoundError("Image not found")
    }

    if (image.generation.userId !== userId) {
      throw new ForbiddenError("You don't have access to this image")
    }

    await deleteImage(imageId)

    res.status(200).json({
      success: true,
      message: "Image deleted successfully",
    })
  } catch (error) {
    next(error)
  }
}
