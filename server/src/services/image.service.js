import prisma from "../../prisma/database.utils.js"
import { AppError, NotFoundError } from "../errors/index.js"
import axios from "axios"
import path from "path"
import fs from "fs"

// ComfyUI base URL — trimmed defensively (see generation.service.js)
const comfyBaseUrl = () => (process.env.COMFYUI_BASE_URL || "").trim()

/**
 * Browser-safe URL for a stored image: served through our own backend proxy
 * (/api/v1/generation/image/:imageId) so the client never loads the ComfyUI
 * tunnel URL directly (which can 403/CORS in some browsers).
 * Kept relative so the frontend can resolve it against its configured API origin.
 */
export const toClientImageUrl = (imageId) => `/api/v1/generation/image/${imageId}`

/**
 * Map a persisted GeneratedImage row to the shape the frontend expects,
 * with imageUrl/thumbnailUrl pointing at the backend proxy.
 */
export const toClientImage = (imageRow) => ({
  ...imageRow,
  imageUrl: toClientImageUrl(imageRow.id),
  thumbnailUrl: imageRow.thumbnailUrl ? toClientImageUrl(imageRow.id) : imageRow.thumbnailUrl,
})

export const ImageUploadResult = {
  imageUrl: "",
  thumbnailUrl: "",
  filename: "",
}

export const retrieveImageFromComfyUI = async (promptId, nodeId) => {
  try {
    const response = await axios.get(
      `${comfyBaseUrl()}/view/${promptId}/${nodeId}`,
      {
        responseType: "arraybuffer",
        timeout: parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10),
      }
    )

    const base64Image = Buffer.from(response.data, "base64").toString("base64")
    const timestamp = Date.now()
    const filename = `generation-${promptId}-${nodeId}-${timestamp}.png`

    const imageUrl = `data:image/png;base64,${base64Image}`
    const thumbnailUrl = `data:image/png;base64,${base64Image}`

    return { imageUrl, thumbnailUrl }
  } catch (error) {
    throw new AppError(
      "Failed to retrieve image from ComfyUI",
      500,
      "IMAGE_RETRIEVAL_ERROR"
    )
  }
}

export const saveImageReference = async (generationId, imageUrl, thumbnailUrl, filename, width, height) => {
  const image = await prisma.generatedImage.create({
    data: {
      generationId,
      imageUrl,
      thumbnailUrl,
      filename,
      width,
      height,
    },
  })

  return image
}

export const getGalleryImages = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit

  const [images, total] = await Promise.all([
    prisma.generatedImage.findMany({
      where: {
        generation: {
          userId,
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        generation: {
          select: {
            id: true,
            prompt: true,
            status: true,
            createdAt: true,
            model: {
              select: { name: true, slug: true },
            },
            theme: {
              select: { name: true, slug: true },
            },
          },
        },
      },
    }),
    prisma.generatedImage.count({
      where: {
        generation: {
          userId,
        },
      },
    }),
  ])

  return {
    images,
    total,
    page,
    pages: Math.ceil(total / limit),
  }
}

export const getGenerationImages = async (generationId) => {
  const images = await prisma.generatedImage.findMany({
    where: { generationId },
    orderBy: { createdAt: "asc" },
  })

  return images
}

export const deleteImage = async (imageId) => {
  const image = await prisma.generatedImage.delete({
    where: { id: imageId },
  })

  return image
}


