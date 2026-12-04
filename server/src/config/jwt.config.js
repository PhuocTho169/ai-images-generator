import jwt from "jsonwebtoken"
const { sign, verify } = jwt

export const jwtConfig = {
  accessSecret: process.env.JWT_ACCESS_SECRET,
  accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN,
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
}

// Generate access token
export const generateAccessToken = (userId, username) => {
  return sign(
    { userId, username },
    jwtConfig.accessSecret,
    { expiresIn: jwtConfig.accessExpiresIn }
  )
}

// Generate refresh token
export const generateRefreshToken = (userId, username) => {
  return sign(
    { userId, username },
    jwtConfig.refreshSecret,
    { expiresIn: jwtConfig.refreshExpiresIn }
  )
}

// Verify access token
export const verifyAccessToken = (token) => {
  try {
    return verify(token, jwtConfig.accessSecret)
  } catch (error) {
    return null
  }
}

// Verify refresh token
export const verifyRefreshToken = (token) => {
  try {
    return verify(token, jwtConfig.refreshSecret)
  } catch (error) {
    return null
  }
}





