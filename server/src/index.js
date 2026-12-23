import "dotenv/config"
import express from "express"
import helmet from "helmet"
import cors from "cors"
import cookieParser from "cookie-parser"
import mongoSanitize from "express-mongo-sanitize"
import rateLimit from "express-rate-limit"
import pino from "pino"
import pinoExpress from "pino-express"

import prisma from "../prisma/database.utils.js"
import errorMiddleware from "./middlewares/error.middleware.js"
import notFoundMiddleware from "./middlewares/not-found.middleware.js"
import { rateLimitMiddleware } from "./middlewares/rate-limit.middleware.js"
import authRoutes from "./routes/auth.routes.js"
import userRoutes from "./routes/user.routes.js"
import modelRoutes from "./routes/model.routes.js"
import themeRoutes from "./routes/theme.routes.js"
import generationRoutes from "./routes/generation.routes.js"
import chatRoutes from "./routes/chat.routes.js"
import galleryRoutes from "./routes/gallery.routes.js"
import historyRoutes from "./routes/history.routes.js"
import presetRoutes from "./routes/preset.routes.js"

import config from "./config/env.config.js"
import { corsConfig } from "./config/cors.config.js"

// Initialize Express
const app = express()

// Security headers
// crossOriginResourcePolicy must be "cross-origin" so generated images served
// by /api/v1/generation/image/... can be embedded by pages on the frontend
// origin(s) (e.g. Vite dev server :5173) instead of being blocked with
// ERR_BLOCKED_BY_RESPONSE.NotSameOrigin
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}))

// CORS — allow the frontend origin(s) in development
app.use(cors(corsConfig))

// Parse cookies
app.use(cookieParser())

// Sanitize data
app.use(mongoSanitize())

// Parse JSON bodies. Reference images are sent as base64 data URLs for
// image-to-image, so the limit must cover a few MB of image data.
app.use(express.json({ limit: "25mb" }))

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true, limit: "25mb" }))

// Rate limiting
app.use(rateLimitMiddleware)

// Structured logging
const logger = pino({ level: process.env.NODE_ENV === "development" ? "info" : "warn" })
app.use(pinoExpress(logger))

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  })
})

// API v1 routes
app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/user", userRoutes)
app.use("/api/v1/model", modelRoutes)
app.use("/api/v1/theme", themeRoutes)
app.use("/api/v1/generation", generationRoutes)
app.use("/api/v1/chat", chatRoutes)
app.use("/api/v1/gallery", galleryRoutes)
app.use("/api/v1/history", historyRoutes)
app.use("/api/v1/presets", presetRoutes)

// 404 handler (must be before error middleware)
app.use(notFoundMiddleware)

// Error middleware (must be last)
app.use(errorMiddleware)

const PORT = config.PORT

// Database connection and server startup
const startServer = async () => {
  try {
    // Connect to PostgreSQL
    await prisma.$connect()
    console.log("✅ PostgreSQL connected")

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`)
      console.log(`📝 Environment: ${config.NODE_ENV}`)
    })
  } catch (error) {
    console.error("❌ Failed to start server:", error)
    process.exit(1)
  }
}

startServer()

export { app }













