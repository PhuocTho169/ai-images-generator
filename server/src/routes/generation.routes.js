import { Router } from "express"
import { authenticate } from "../middlewares/auth.middleware.js"
import {
  createGenerationController,
  getGenerationsController,
  getGenerationStatusController,
  getGenerationImageController,
  streamGenerationEventsController,
  upscaleGenerationController,
  cancelGenerationController,
  deleteGenerationController,
} from "../controllers/generation.controller.js"

const router = Router()

// Public image proxy: <img> tags cannot send Authorization headers, and the
// browser must not request the ComfyUI tunnel directly (tunnel 403s some clients).
// The imageId is a UUID, so unguessability stands in for the auth check.
router.get("/image/:imageId", getGenerationImageController)

// Protected routes - require authentication
router.post("/", authenticate, createGenerationController)
router.post("/upscale", authenticate, upscaleGenerationController)
router.get("/", authenticate, getGenerationsController)
router.get("/:generationId/status", authenticate, getGenerationStatusController)
router.get("/:generationId/events", authenticate, streamGenerationEventsController)
router.post("/:generationId/cancel", authenticate, cancelGenerationController)
router.delete("/:generationId", authenticate, deleteGenerationController)

export default router














