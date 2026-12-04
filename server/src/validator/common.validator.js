export const idSchema = {
  safeParse: (data) => {
    const errors = {}
    if (!data || data.length < 1) {
      errors.id = "ID required"
    }
    return {
      success: Object.keys(errors).length === 0,
      data: Object.keys(errors).length === 0 ? data : undefined,
      error: Object.keys(errors).length > 0 ? { format: () => errors } : undefined,
    }
  },
}

export const modelIdSchema = {
  safeParse: (data) => {
    const errors = {}
    if (!data || data.length < 1) {
      errors.modelId = "Model ID required"
    }
    return {
      success: Object.keys(errors).length === 0,
      data: Object.keys(errors).length === 0 ? data : undefined,
      error: Object.keys(errors).length > 0 ? { format: () => errors } : undefined,
    }
  },
}

export const themeIdSchema = {
  safeParse: (data) => {
    return {
      success: true,
      data,
      error: undefined,
    }
  },
}


