import { getAllThemes, getThemeById } from "../services/theme.service.js"
import { AppError } from "../errors/index.js"

// List all active themes
export const getAllThemesController = async (req, res, next) => {
  try {
    const themes = await getAllThemes()

    res.status(200).json({
      success: true,
      message: "Themes retrieved successfully",
      data: { themes },
    })
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}

// Get a single theme by ID
export const getThemeByIdController = async (req, res, next) => {
  try {
    const { themeId } = req.params
    const theme = await getThemeById(themeId)

    res.status(200).json({
      success: true,
      message: "Theme retrieved successfully",
      data: { theme },
    })
  } catch (error) {
    next(error)
  }
}
