import prisma from "../../prisma/database.utils.js"
import { AppError, NotFoundError, BadRequestError, ConflictError } from "../errors/index.js"
import bcrypt from "bcryptjs"

// User-facing preferences stored as JSON on the user row. Unknown keys are
// ignored so the endpoint can only ever touch the settings we support.
export const DEFAULT_USER_SETTINGS = {
  autoEnhance: true,
  emailNotifications: false,
  saveToGallery: true,
}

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
      settings: true,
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
      settings: true,
      createdAt: true,
    },
  })

  return user
}

/**
 * Merge a partial preference patch into the user's stored settings.
 * @param {string} userId
 * @param {Object} patch
 */
export const updateUserSettings = async (userId, patch = {}) => {
  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: { settings: true },
  })

  if (!existing) {
    throw new NotFoundError("User not found")
  }

  const current = { ...DEFAULT_USER_SETTINGS, ...(existing.settings || {}) }
  const next = { ...current }

  for (const key of Object.keys(DEFAULT_USER_SETTINGS)) {
    if (typeof patch[key] === "boolean") {
      next[key] = patch[key]
    }
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { settings: next },
    select: {
      id: true,
      username: true,
      email: true,
      avatar: true,
      settings: true,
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
