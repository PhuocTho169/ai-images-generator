import { Router } from "express"
import { authenticate } from "../middlewares/auth.middleware.js"
import {
  getAllModelsController,
  getModelByIdController,
  getModelBySlugController,
  toggleModelStatusController,
} from "../controllers/model.controller.js"

const router = Router()

// Protected routes - require authentication
router.get("/", authenticate, getAllModelsController)
router.get("/:modelId", authenticate, getModelByIdController)
router.get("/slug/:slug", authenticate, getModelBySlugController)
router.patch("/:modelId/status", authenticate, toggleModelStatusController)

export default router














