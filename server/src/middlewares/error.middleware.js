
import { AppError, BadRequestError, UnauthorizedError, ForbiddenError, NotFoundError, ConflictError, ValidationError, DatabaseError, AIServiceError } from "../errors/index.js"
import env from "../config/env.config.js"

const errorMiddleware = (err, req, res, next) => {
  // AppError instances carry statusCode + message — respond from the error
  // itself, spreading it into a plain object loses `message` (non-enumerable)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.errorCode,
        message: err.message,
      },
    })
  }

  let error = { ...err }
  error.statusCode = error.statusCode || 500

  // Log error in development
  if (process.env.NODE_ENV === "development") {
    console.error("ERROR STACK:", err.stack)
  }

  // Mongoose bad ObjectId
  if (err.name === "CastError") {
    const message = `Resource not found. Invalid: ${err.path}`
    error = new BadRequestError(message)
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = "Duplicate field value entered"
    error = new ConflictError(message)
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((val) => ({
      field: val.path,
      message: val.message,
    }))
    error = new ValidationError(err.message, details)
  }

  // Joi validation error
  if (err.isJoi) {
    const details = err.details.map((d) => ({
      path: d.path.join("."),
      message: d.message,
    }))
    error = new ValidationError("Invalid data", details)
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.errorCode,
        message: error.message,
      },
    })
  }

  // Default error response
  const statusCode = error.statusCode || 500
  const message = error.message || "Internal Server Error"

  // Don't leak stack traces in production
  const response = {
    success: false,
    error: {
      code: error.errorCode || "INTERNAL_SERVER_ERROR",
      message: error.message,
    },
  }

  res.status(statusCode).json(response)
}

export default errorMiddleware












