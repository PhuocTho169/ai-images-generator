import { Router } from "express"
import { authenticate } from "../middlewares/auth.middleware.js"
import {
  getAllThemesController,
  getThemeByIdController,
} from "../controllers/theme.controller.js"

const router = Router()

// Protected routes - require authentication
router.get("/", authenticate, getAllThemesController)
router.get("/:themeId", authenticate, getThemeByIdController)

export default router
