import prisma from "../../prisma/database.utils.js"
import { BadRequestError, NotFoundError, ForbiddenError } from "../errors/index.js"

const clampInt = (value, min, max, fallback) => {
  const parsed = parseInt(value, 10)
  if (Number.isNaN(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

const clampFloat = (value, min, max, fallback) => {
  const parsed = parseFloat(value)
  if (Number.isNaN(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

export const toClientPreset = (preset) => ({
  id: preset.id,
  name: preset.name,
  prompt: preset.prompt,
  negativePrompt: preset.negativePrompt,
  modelId: preset.modelId,
  width: preset.width,
  height: preset.height,
  steps: preset.steps,
  cfgScale: preset.cfgScale,
  seed: preset.seed,
  createdAt: preset.createdAt,
  updatedAt: preset.updatedAt,
})

export const listPresets = async (userId) => {
  const presets = await prisma.promptPreset.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  })
  return presets.map(toClientPreset)
}

const normalizePresetInput = (data = {}) => {
  const name = String(data.name || "").trim()
  const prompt = String(data.prompt || "").trim()

  if (!name) throw new BadRequestError("Preset name is required")
  if (!prompt) throw new BadRequestError("Preset prompt is required")

  return {
    name: name.slice(0, 120),
    prompt: prompt.slice(0, 4000),
    negativePrompt: data.negativePrompt ? String(data.negativePrompt).slice(0, 2000) : null,
    modelId: data.modelId ? String(data.modelId) : null,
    width: clampInt(data.width, 64, 2048, 512),
    height: clampInt(data.height, 64, 2048, 512),
    steps: clampInt(data.steps, 1, 150, 20),
    cfgScale: clampFloat(data.cfgScale, 0, 30, 7),
    seed: data.seed !== undefined && data.seed !== null && data.seed !== ""
      ? String(data.seed)
      : null,
  }
}

export const createPreset = async (userId, data) => {
  const preset = await prisma.promptPreset.create({
    data: { userId, ...normalizePresetInput(data) },
  })
  return toClientPreset(preset)
}

export const updatePreset = async (userId, presetId, data) => {
  const existing = await prisma.promptPreset.findUnique({ where: { id: presetId } })

  if (!existing) throw new NotFoundError("Preset not found")
  if (existing.userId !== userId) {
    throw new ForbiddenError("You don't have access to this preset")
  }

  const preset = await prisma.promptPreset.update({
    where: { id: presetId },
    data: normalizePresetInput({ ...toClientPreset(existing), ...data }),
  })
  return toClientPreset(preset)
}

export const deletePreset = async (userId, presetId) => {
  const existing = await prisma.promptPreset.findUnique({ where: { id: presetId } })

  if (!existing) throw new NotFoundError("Preset not found")
  if (existing.userId !== userId) {
    throw new ForbiddenError("You don't have access to this preset")
  }

  await prisma.promptPreset.delete({ where: { id: presetId } })
  return { success: true }
}
