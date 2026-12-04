import { Router } from "express"
import {
  registerController,
  loginController,
  googleLoginController,
  refreshTokenController,
  logoutController,
  getMeController,
} from "../controllers/auth.controller.js"
import { authenticate } from "../middlewares/auth.middleware.js"

const router = Router()

router.post("/register", registerController)
router.post("/login", loginController)
router.post("/google", googleLoginController)
router.post("/refresh", refreshTokenController)
router.post("/logout", logoutController)
// Session check endpoint used by the client on app load
router.get("/me", authenticate, getMeController)

export default router














