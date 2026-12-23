import prisma from "../../prisma/database.utils.js"
import { AppError, NotFoundError } from "../errors/index.js"
import axios from "axios"
import path from "path"
import fs from "fs"
import { downloadToStorage, deleteStoredImage } from "./storage.service.js"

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

// In-flight persistence per generation, so a status poll and the SSE stream
// finishing at the same time cannot duplicate rows.
const persistLocks = new Map()

// Copy freshly rendered ComfyUI images into local storage and create the
// GeneratedImage rows. Idempotent: repeated status polls reuse existing rows.
export const persistGenerationImages = (generation, userId, remoteUrls = []) => {
  const lockKey = generation.id

  if (persistLocks.has(lockKey)) {
    return persistLocks.get(lockKey)
  }

  const task = (async () => {
    const existing = await prisma.generatedImage.findMany({
      where: { generationId: generation.id },
      orderBy: { createdAt: "asc" },
    })

    if (existing.length > 0) {
      return existing
    }

    const settingsRow = await prisma.user.findUnique({
      where: { id: userId },
      select: { settings: true },
    })
    const inGallery = settingsRow?.settings?.saveToGallery !== false
    const rows = []

    for (let index = 0; index < remoteUrls.length; index++) {
      const url = remoteUrls[index]
      const filename = `generation-${generation.id}-${index + 1}.png`

      const duplicate = await prisma.generatedImage.findFirst({
        where: { generationId: generation.id, filename },
      })
      if (duplicate) {
        rows.push(duplicate)
        continue
      }

      let storageKey = null
      try {
        const saved = await downloadToStorage(url, { filename })
        storageKey = saved.key
      } catch (error) {
        // Keep the remote URL as a fallback if the copy fails mid-render.
        console.error("Failed to persist image locally:", error?.message)
      }

      const row = await prisma.generatedImage.create({
        data: {
          generationId: generation.id,
          userId,
          imageUrl: url,
          storageKey,
          filename,
          width: generation.width,
          height: generation.height,
          inGallery,
        },
      })
      rows.push(row)
    }

    return rows
  })()

  persistLocks.set(lockKey, task)

  return task.finally(() => {
    persistLocks.delete(lockKey)
  })
}

export const getGalleryImages = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit

  const [images, total] = await Promise.all([
    prisma.generatedImage.findMany({
      where: {
        inGallery: true,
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
        inGallery: true,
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

  if (image.storageKey) {
    await deleteStoredImage(image.storageKey)
  }

  return image
}


