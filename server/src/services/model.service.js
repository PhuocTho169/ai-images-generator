import prisma from "../../prisma/database.utils.js"
import { NotFoundError } from "../errors/index.js"

export const getAllModels = async () => {
  const models = await prisma.aiModel.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  })

  return models
}

export const getModelById = async (modelId) => {
  const model = await prisma.aiModel.findUnique({
    where: { id: modelId },
  })

  if (!model) {
    throw new NotFoundError("Model not found")
  }

  return model
}

export const getModelBySlug = async (slug) => {
  const model = await prisma.aiModel.findUnique({
    where: { slug },
  })

  if (!model) {
    throw new NotFoundError("Model not found")
  }

  return model
}

export const toggleModelStatus = async (modelId) => {
  const model = await getModelById(modelId)

  const updated = await prisma.aiModel.update({
    where: { id: modelId },
    data: { isActive: !model.isActive },
  })

  return updated
}
