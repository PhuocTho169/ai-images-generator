import { verifyAccessToken } from "../config/jwt.config.js"
import { UnauthorizedError } from "../errors/index.js"

export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedError("Access token is required")
    }

    const token = authHeader.split(" ")[1]
    const payload = verifyAccessToken(token)

    if (!payload || !payload.userId) {
      throw new UnauthorizedError("Invalid or expired access token")
    }

    req.user = payload
    next()
  } catch (error) {
    next(error)
  }
}

export default authenticate
