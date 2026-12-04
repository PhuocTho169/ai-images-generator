import { Router } from "express"
import { authenticate } from "../middlewares/auth.middleware.js"
import {
  getHistoryController,
  getGenerationDetailController,
  regenerateGenerationController,
} from "../controllers/history.controller.js"

const router = Router()

// Protected routes - require authentication
router.get("/", authenticate, getHistoryController)
router.get("/:generationId", authenticate, getGenerationDetailController)
router.post("/:generationId/regenerate", authenticate, regenerateGenerationController)

export default router














