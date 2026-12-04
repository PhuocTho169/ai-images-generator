import { AppError } from "../errors/index.js"
import { getAllModels, getModelById, getModelBySlug, toggleModelStatus } from "../services/model.service.js"

export const getAllModelsController = async (req, res, next) => {
  try {
    const models = await getAllModels()

    res.status(200).json({
      success: true,
      message: "Models retrieved successfully",
      data: { models },
    })
  } catch (error) {
    next(error)
  }
}

export const getModelByIdController = async (req, res, next) => {
  try {
    const { modelId } = req.params

    const model = await getModelById(modelId)

    res.status(200).json({
      success: true,
      message: "Model retrieved successfully",
      data: { model },
    })
  } catch (error) {
    next(error)
  }
}

export const getModelBySlugController = async (req, res, next) => {
  try {
    const { slug } = req.params

    const model = await getModelBySlug(slug)

    res.status(200).json({
      success: true,
      message: "Model retrieved successfully",
      data: { model },
    })
  } catch (error) {
    next(error)
  }
}

export const toggleModelStatusController = async (req, res, next) => {
  try {
    const { modelId } = req.params

    const model = await toggleModelStatus(modelId)

    res.status(200).json({
      success: true,
      message: "Model status updated successfully",
      data: { model },
    })
  } catch (error) {
    next(error)
  }
}
