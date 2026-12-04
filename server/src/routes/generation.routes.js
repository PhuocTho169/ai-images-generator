import { Router } from "express"
import { authenticate } from "../middlewares/auth.middleware.js"
import {
  createGenerationController,
  getGenerationsController,
  getGenerationStatusController,
  getGenerationImageController,
  cancelGenerationController,
} from "../controllers/generation.controller.js"

const router = Router()

// Public image proxy: <img> tags cannot send Authorization headers, and the
// browser must not request the ComfyUI tunnel directly (tunnel 403s some clients).
// The imageId is a UUID, so unguessability stands in for the auth check.
router.get("/image/:imageId", getGenerationImageController)

// Protected routes - require authentication
router.post("/", authenticate, createGenerationController)
router.get("/", authenticate, getGenerationsController)
router.get("/:generationId/status", authenticate, getGenerationStatusController)
router.post("/:generationId/cancel", authenticate, cancelGenerationController)

export default router














