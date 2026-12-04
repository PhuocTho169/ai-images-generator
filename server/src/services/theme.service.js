import prisma from "../../prisma/database.utils.js"
import { NotFoundError } from "../errors/index.js"
import { getModelById } from "./model.service.js"

/**
 * Get all active themes
 * @returns {Promise} Array of theme records
 */
export const getAllThemes = async () => {
  const themes = await prisma.theme.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: {
      defaultModel: true,
    },
  })

  return themes
}

/**
 * Get a theme by ID
 * @param {string} themeId - The theme ID
 * @returns {Promise} The theme record
 */
export const getThemeById = async (themeId) => {
  const theme = await prisma.theme.findUnique({
    where: { id: themeId },
    include: {
      defaultModel: true,
    },
  })

  if (!theme) {
    throw new NotFoundError("Theme not found")
  }

  return theme
}

/**
 * Get theme with default model
 * @param {string} themeId - The theme ID
 * @returns {Promise} The theme with default model info
 */
export const getThemeWithDefaultModel = async (themeId) => {
  const theme = await getThemeById(themeId)

  if (!theme.defaultModel) {
    return theme
  }

  const model = await getModelById(theme.defaultModelId)

  return {
    ...theme,
    defaultModel: model,
  }
}
