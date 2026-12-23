import { Router } from "express"
import { authenticate } from "../middlewares/auth.middleware.js"
import {
  getMeController,
  updateProfileController,
  updateSettingsController,
  changePasswordController,
} from "../controllers/user.controller.js"

const router = Router()

// Protected routes - require authentication
router.get("/me", authenticate, getMeController)
router.patch("/me", authenticate, updateProfileController)
router.patch("/me/settings", authenticate, updateSettingsController)
router.patch("/me/password", authenticate, changePasswordController)

export default router














