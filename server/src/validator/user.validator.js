export const userRegisterSchema = {
  safeParse: (data) => {
    const errors = {}
    if (!data.username || data.username.length < 3 || data.username.length > 30) {
      errors.username = "Username must be 3-30 characters"
    }
    if (!data.email || !data.email.includes("@")) {
      errors.email = "Valid email required"
    }
    if (!data.password || data.password.length < 6 || data.password.length > 128) {
      errors.password = "Password must be 6-128 characters"
    }
    return {
      success: Object.keys(errors).length === 0,
      data: Object.keys(errors).length === 0 ? data : undefined,
      error: Object.keys(errors).length > 0 ? { format: () => errors } : undefined,
    }
  },
}

export const userLoginSchema = {
  safeParse: (data) => {
    const errors = {}
    if (!data.email || !data.email.includes("@")) {
      errors.email = "Valid email required"
    }
    if (!data.password || data.password.length < 1) {
      errors.password = "Password required"
    }
    return {
      success: Object.keys(errors).length === 0,
      data: Object.keys(errors).length === 0 ? data : undefined,
      error: Object.keys(errors).length > 0 ? { format: () => errors } : undefined,
    }
  },
}


