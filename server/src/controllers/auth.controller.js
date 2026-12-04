import { AppError, UnauthorizedError, BadRequestError, ConflictError } from "../errors/index.js"
import { register, login, googleLogin, refreshAuthToken, logout } from "../services/auth.service.js"
import { getCurrentUser } from "../services/user.service.js"

// Session check for the client app boot
export const getMeController = async (req, res, next) => {
  try {
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const user = await getCurrentUser(userId)

    res.status(200).json({
      success: true,
      message: "User retrieved successfully",
      data: { user },
    })
  } catch (error) {
    next(error)
  }
}

// Issues the auth cookie variants consistently
const setRefreshCookie = (res, refreshToken) => {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

export const registerController = async (req, res, next) => {
  try {
    const { username, email, password } = req.body

    const result = await register(username, email, password)

    setRefreshCookie(res, result.refreshToken)

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    })
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}

export const loginController = async (req, res, next) => {
  try {
    const { email, password } = req.body

    const result = await login(email, password)

    setRefreshCookie(res, result.refreshToken)

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    })
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}

export const googleLoginController = async (req, res, next) => {
  try {
    const { credential } = req.body

    const result = await googleLogin(credential)

    setRefreshCookie(res, result.refreshToken)

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const refreshTokenController = async (req, res, next) => {
  try {
    const { token } = req.body

    if (!token) {
      const refreshToken = req.cookies?.refreshToken
      if (!refreshToken) {
        throw new UnauthorizedError("No refresh token provided")
      }
      const result = await refreshAuthToken(refreshToken)

      setRefreshCookie(res, result.refreshToken)

      return res.status(200).json({
        success: true,
        message: "Token refreshed successfully",
        data: {
          accessToken: result.accessToken,
        },
      })
    }

    const result = await refreshAuthToken(token)

    setRefreshCookie(res, result.refreshToken)

    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: result.accessToken,
      },
    })
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}

export const logoutController = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken

    if (refreshToken) {
      await logout(refreshToken)
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    })

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    })
  } catch (error) {
    if (error instanceof AppError) {
      return next(error)
    }
    next(error)
  }
}






