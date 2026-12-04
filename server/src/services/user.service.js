import prisma from "../../prisma/database.utils.js"
import { AppError, NotFoundError, BadRequestError, ConflictError } from "../errors/index.js"
import bcrypt from "bcryptjs"

/**
 * Get the current user
 * @param {string} userId - The user ID
 * @returns {Promise} The user record
 */
export const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      email: true,
      avatar: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  if (!user) {
    throw new NotFoundError("User not found")
  }

  return user
}

/**
 * Update user profile
 * @param {string} userId - The user ID
 * @param {Object} data - The data to update
 * @param {string} [data.username] - The username
 * @param {string} [data.email] - The email
 * @param {string} [data.avatar] - The avatar URL
 * @returns {Promise} The updated user record
 */
export const updateUserProfile = async (userId, data) => {
  // Check if email is already taken by another user
  if (data.email) {
    const existingUser = await prisma.user.findFirst({
      where: {
        email: data.email,
        NOT: { id: userId },
      },
    })

    if (existingUser) {
      throw new ConflictError("Email already taken by another user")
    }
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.username && { username: data.username }),
      ...(data.email && { email: data.email }),
      ...(data.avatar && { avatar: data.avatar }),
    },
    select: {
      id: true,
      username: true,
      email: true,
      avatar: true,
      createdAt: true,
    },
  })

  return user
}

/**
 * Change user password
 * @param {string} userId - The user ID
 * @param {string} currentPassword - The current password
 * @param {string} newPassword - The new password
 * @returns {Promise} Success status
 */
export const changePassword = async (userId, currentPassword, newPassword) => {
  if (!currentPassword || !newPassword) {
    throw new BadRequestError("Current password and new password are required")
  }

  if (newPassword.length < 6 || newPassword.length > 128) {
    throw new BadRequestError("New password must be 6-128 characters")
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  })

  if (!user) {
    throw new NotFoundError("User not found")
  }

  // Verify current password
  const isValid = await bcrypt.compare(currentPassword, user.passwordHash)
  if (!isValid) {
    throw new BadRequestError("Current password is incorrect")
  }

  // Hash new password
  const saltRounds = 10
  const passwordHash = await bcrypt.hash(newPassword, saltRounds)

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  })

  return { success: true }
}
