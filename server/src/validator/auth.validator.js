export const registerSchema = {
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
    if (data.password !== data.confirmPassword) {
      errors.confirmPassword = "Passwords don't match"
    }
    return {
      success: Object.keys(errors).length === 0,
      data: Object.keys(errors).length === 0 ? data : undefined,
      error: Object.keys(errors).length > 0 ? { format: () => errors } : undefined,
    }
  },
}

export const loginSchema = {
  safeParse: (data) => {
    const errors = {}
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

export const refreshTokenSchema = {
  safeParse: (data) => {
    const errors = {}
    if (!data.token || data.token.length < 1) {
      errors.token = "Token required"
    }
    return {
      success: Object.keys(errors).length === 0,
      data: Object.keys(errors).length === 0 ? data : undefined,
      error: Object.keys(errors).length > 0 ? { format: () => errors } : undefined,
    }
  },
}


