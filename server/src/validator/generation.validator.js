export const promptSchema = {
  safeParse: (data) => {
    const errors = {}
    if (!data.prompt || data.prompt.length < 1 || data.prompt.length > 500) {
      errors.prompt = "Prompt must be 1-500 characters"
    }
    if (data.negativePrompt && data.negativePrompt.length > 500) {
      errors.negativePrompt = "Negative prompt max 500 characters"
    }
    if (!data.modelId || data.modelId.length < 1) {
      // Allowed when a theme with a default model is provided instead
      if (!data.themeId) {
        errors.modelId = "Model ID or theme with default model required"
      }
    }
    if (!data.width || data.width < 256 || data.width > 2048) {
      data.width = 512
    }
    if (!data.height || data.height < 256 || data.height > 2048) {
      data.height = 512
    }
    if (!data.steps || data.steps < 1 || data.steps > 150) {
      data.steps = 20
    }
    if (!data.cfgScale || data.cfgScale < 0.1 || data.cfgScale > 30) {
      data.cfgScale = 7.0
    }
    if (!data.numberOfImages || data.numberOfImages < 1 || data.numberOfImages > 4) {
      data.numberOfImages = 1
    }
    return {
      success: Object.keys(errors).length === 0,
      data: Object.keys(errors).length === 0 ? data : undefined,
      error: Object.keys(errors).length > 0 ? { format: () => errors } : undefined,
    }
  },
}

export const generationSchema = {
  safeParse: (data) => {
    const errors = {}
    if (!data.prompt || data.prompt.length < 1 || data.prompt.length > 4000) {
      errors.prompt = "Prompt must be 1-4000 characters"
    }
    if (data.negativePrompt && data.negativePrompt.length > 1000) {
      errors.negativePrompt = "Negative prompt max 1000 characters"
    }
    // modelId is optional when a theme with a default model is chosen
    return {
      success: Object.keys(errors).length === 0,
      data: Object.keys(errors).length === 0 ? data : undefined,
      error: Object.keys(errors).length > 0 ? { format: () => errors } : undefined,
    }
  },
}


