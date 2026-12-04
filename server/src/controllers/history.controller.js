import { NotFoundError, ForbiddenError, UnauthorizedError } from "../errors/index.js"
import { getUserGenerations, getGenerationById, regenerateGeneration } from "../services/history.service.js"

export const getHistoryController = async (req, res, next) => {
  try {
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const { page = 1, limit = 20, status } = req.query

    const result = await getUserGenerations(userId, Number(page), Number(limit), status || undefined)

    res.status(200).json({
      success: true,
      message: "Generation history retrieved successfully",
      data: result,
    })
  } catch (error) {
    next(error)
  }
}

export const getGenerationDetailController = async (req, res, next) => {
  try {
    const { generationId } = req.params
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const generation = await getGenerationById(generationId, userId)

    res.status(200).json({
      success: true,
      message: "Generation detail retrieved successfully",
      data: { generation },
    })
  } catch (error) {
    next(error)
  }
}

export const regenerateGenerationController = async (req, res, next) => {
  try {
    const { generationId } = req.params
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const { prompt, negativePrompt, modelId, themeId, width, height, steps, cfgScale, seed } = req.body

    const newGeneration = await regenerateGeneration(
      generationId,
      userId,
      prompt,
      negativePrompt,
      modelId,
      themeId,
      width,
      height,
      steps,
      cfgScale,
      seed
    )

    res.status(201).json({
      success: true,
      message: "Generation regenerated successfully",
      data: { generation: newGeneration },
    })
  } catch (error) {
    next(error)
  }
}
