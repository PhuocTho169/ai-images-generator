import { Router } from "express"
import { authenticate } from "../middlewares/auth.middleware.js"
import {
  getGalleryController,
  getGenerationImagesController,
  deleteGalleryImageController,
} from "../controllers/gallery.controller.js"

const router = Router()

// Protected routes - require authentication
router.get("/", authenticate, getGalleryController)
router.get("/:generationId", authenticate, getGenerationImagesController)
router.delete("/:imageId", authenticate, deleteGalleryImageController)

export default router














