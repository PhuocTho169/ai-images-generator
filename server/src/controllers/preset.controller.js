import { AppError, UnauthorizedError } from "../errors/index.js"
import {
  listPresets,
  createPreset,
  updatePreset,
  deletePreset,
} from "../services/preset.service.js"

export const listPresetsController = async (req, res, next) => {
  try {
    const userId = req.user?.userId
    if (!userId) throw new UnauthorizedError("User not authenticated")

    const presets = await listPresets(userId)

    res.status(200).json({
      success: true,
      message: "Presets retrieved successfully",
      data: { presets },
    })
  } catch (error) {
    if (error instanceof AppError) return next(error)
    next(error)
  }
}

export const createPresetController = async (req, res, next) => {
  try {
    const userId = req.user?.userId
    if (!userId) throw new UnauthorizedError("User not authenticated")

    const preset = await createPreset(userId, req.body || {})

    res.status(201).json({
      success: true,
      message: "Preset created successfully",
      data: { preset },
    })
  } catch (error) {
    if (error instanceof AppError) return next(error)
    next(error)
  }
}

export const updatePresetController = async (req, res, next) => {
  try {
    const userId = req.user?.userId
    if (!userId) throw new UnauthorizedError("User not authenticated")

    const preset = await updatePreset(userId, req.params.presetId, req.body || {})

    res.status(200).json({
      success: true,
      message: "Preset updated successfully",
      data: { preset },
    })
  } catch (error) {
    if (error instanceof AppError) return next(error)
    next(error)
  }
}

export const deletePresetController = async (req, res, next) => {
  try {
    const userId = req.user?.userId
    if (!userId) throw new UnauthorizedError("User not authenticated")

    await deletePreset(userId, req.params.presetId)

    res.status(200).json({
      success: true,
      message: "Preset deleted successfully",
    })
  } catch (error) {
    if (error instanceof AppError) return next(error)
    next(error)
  }
}
