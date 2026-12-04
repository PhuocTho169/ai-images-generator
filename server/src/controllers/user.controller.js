import { AppError, UnauthorizedError } from "../errors/index.js"
import { getCurrentUser, updateUserProfile, changePassword } from "../services/user.service.js"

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

export const updateProfileController = async (req, res, next) => {
  try {
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const { username, email, avatar } = req.body

    const user = await updateUserProfile(userId, { username, email, avatar })

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: { user },
    })
  } catch (error) {
    next(error)
  }
}

export const changePasswordController = async (req, res, next) => {
  try {
    const userId = req.user?.userId

    if (!userId) {
      throw new UnauthorizedError("User not authenticated")
    }

    const { currentPassword, newPassword } = req.body

    await changePassword(userId, currentPassword, newPassword)

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    })
  } catch (error) {
    next(error)
  }
}
