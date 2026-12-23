import prisma from "../../prisma/database.utils.js"
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../config/jwt.config.js"
import { AppError, UnauthorizedError, BadRequestError, ConflictError } from "../errors/index.js"
import { userRegisterSchema, userLoginSchema } from "../validator/user.validator.js"
import bcrypt from "bcryptjs"
import crypto from "crypto"
import { OAuth2Client } from "google-auth-library"

// Hash a refresh token for safe storage (never store the raw JWT)
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex")

// Parse a duration string like "7d" or "15m" into milliseconds
const parseDurationMs = (value, fallbackMs) => {
  const match = typeof value === "string" ? value.match(/^(\d+)([smhd])$/) : null
  if (!match) return fallbackMs
  const multipliers = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 }
  return Number(match[1]) * multipliers[match[2]]
}

const REFRESH_TTL_MS = parseDurationMs(process.env.JWT_REFRESH_EXPIRES_IN, 7 * 24 * 60 * 60 * 1000)

// Persist (or rotate) the hashed refresh token for a user.
// RefreshToken has a @unique userId: one active session per user.
const storeRefreshToken = async (userId, token) => {
  const expiresAt = new Date(Date.now() + REFRESH_TTL_MS)
  await prisma.refreshToken.upsert({
    where: { userId },
    update: { tokenHash: hashToken(token), expiresAt, revokedAt: null },
    create: { userId, tokenHash: hashToken(token), expiresAt },
  })
}

const userSafeFields = {
  id: true,
  username: true,
  email: true,
  avatar: true,
  settings: true,
}

export const register = async (username, email, password) => {
  const result = userRegisterSchema.safeParse({ username, email, password })
  if (!result.success) {
    throw new BadRequestError("Invalid input data", result.error.format())
  }

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  })

  if (existingUser) {
    throw new ConflictError("User with this email or username already exists")
  }

  const saltRounds = 10
  const passwordHash = await bcrypt.hash(password, saltRounds)

  const user = await prisma.user.create({
    data: {
      username,
      email,
      passwordHash,
    },
    select: userSafeFields,
  })

  const accessToken = generateAccessToken(user.id, user.username)
  const refreshToken = generateRefreshToken(user.id, user.username)
  await storeRefreshToken(user.id, refreshToken)

  return {
    user,
    accessToken,
    refreshToken,
  }
}

export const login = async (email, password) => {
  const result = userLoginSchema.safeParse({ email, password })
  if (!result.success) {
    throw new BadRequestError("Invalid input data", result.error.format())
  }

  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (!user) {
    throw new UnauthorizedError("Invalid email or password")
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash)
  if (!isPasswordValid) {
    throw new UnauthorizedError("Invalid email or password")
  }

  const safeUser = {
    id: user.id,
    username: user.username,
    email: user.email,
    avatar: user.avatar,
    settings: user.settings,
  }

  const accessToken = generateAccessToken(user.id, user.username)
  const refreshToken = generateRefreshToken(user.id, user.username)
  await storeRefreshToken(user.id, refreshToken)

  return {
    user: safeUser,
    accessToken,
    refreshToken,
  }
}

// Build a unique username from the Google account's email/name.
const buildUniqueUsername = async (email, name) => {
  const source = (email?.split("@")[0] || name || "user")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
  const base = (source.length >= 3 ? source : `${source}user`).slice(0, 24)

  let candidate = base
  let suffix = 0
  // Usernames are unique; append an incrementing suffix until one is free.
  while (await prisma.user.findUnique({ where: { username: candidate } })) {
    suffix += 1
    candidate = `${base.slice(0, 24 - String(suffix).length)}${suffix}`
  }
  return candidate
}

// Sign in (or sign up) with a Google ID token issued by Google Identity Services.
export const googleLogin = async (credential) => {
  if (!credential) {
    throw new BadRequestError("Google credential is required")
  }

  // The Google client ID is public; this fallback lets local dev work even if
  // GOOGLE_CLIENT_ID is not present in server/.env.
  const clientId =
    process.env.GOOGLE_CLIENT_ID ||
    "260001533858-i5tj62pgg5vqp41nek55sljamln1975a.apps.googleusercontent.com"

  let payload
  try {
    const ticket = await new OAuth2Client(clientId).verifyIdToken({
      idToken: credential,
      audience: clientId,
    })
    payload = ticket.getPayload()
  } catch {
    throw new UnauthorizedError("Invalid Google credential")
  }

  if (!payload?.sub || !payload.email) {
    throw new UnauthorizedError("Google account did not provide an email")
  }
  if (payload.email_verified === false) {
    throw new UnauthorizedError("Google account email is not verified")
  }

  const email = payload.email.toLowerCase()

  // Match an existing account by Google id first, then fall back to email so
  // users who registered with a password can also sign in with Google.
  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId: payload.sub }, { email }] },
  })

  if (user) {
    const needsGoogleId = !user.googleId
    // Sync the Google account photo on every sign-in when the user has no
    // avatar yet, still has the placeholder default, or already uses a
    // Google-hosted photo (its URL can change). Keep manually set avatars.
    const needsAvatar =
      Boolean(payload.picture) &&
      (!user.avatar ||
        user.avatar === "/assets/avatars/default.png" ||
        user.avatar.includes("googleusercontent.com"))

    if (needsGoogleId || needsAvatar) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          ...(needsGoogleId && { googleId: payload.sub }),
          ...(needsAvatar && { avatar: payload.picture }),
        },
      })
    }
  } else {
    const username = await buildUniqueUsername(email, payload.name)
    // Random password: Google accounts cannot use password login.
    const passwordHash = await bcrypt.hash(crypto.randomUUID(), 10)

    user = await prisma.user.create({
      data: {
        username,
        email,
        googleId: payload.sub,
        passwordHash,
        ...(payload.picture && { avatar: payload.picture }),
      },
    })
  }

  const safeUser = {
    id: user.id,
    username: user.username,
    email: user.email,
    avatar: user.avatar,
    settings: user.settings,
  }

  const accessToken = generateAccessToken(user.id, user.username)
  const refreshToken = generateRefreshToken(user.id, user.username)
  await storeRefreshToken(user.id, refreshToken)

  return {
    user: safeUser,
    accessToken,
    refreshToken,
  }
}

export const refreshAuthToken = async (token) => {
  const payload = verifyRefreshToken(token)

  if (!payload) {
    throw new UnauthorizedError("Invalid or expired refresh token")
  }

  // Verify the token against the stored hash (rotation + revocation)
  const stored = await prisma.refreshToken.findUnique({
    where: { userId: payload.userId },
  })

  if (!stored || stored.revokedAt || stored.tokenHash !== hashToken(token)) {
    throw new UnauthorizedError("Refresh token is no longer valid")
  }

  if (stored.expiresAt < new Date()) {
    throw new UnauthorizedError("Refresh token has expired")
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
  })

  if (!user) {
    throw new UnauthorizedError("User not found")
  }

  const accessToken = generateAccessToken(user.id, user.username)
  const newRefreshToken = generateRefreshToken(user.id, user.username)
  await storeRefreshToken(user.id, newRefreshToken)

  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      settings: user.settings,
    },
    accessToken,
    refreshToken: newRefreshToken,
  }
}

export const logout = async (token) => {
  const payload = verifyRefreshToken(token)

  if (!payload) {
    return { success: false }
  }

  await prisma.refreshToken.updateMany({
    where: { userId: payload.userId, tokenHash: hashToken(token), revokedAt: null },
    data: { revokedAt: new Date() },
  })

  return { success: true }
}
