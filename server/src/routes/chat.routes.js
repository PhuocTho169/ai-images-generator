import { Router } from "express"
import { authenticate } from "../middlewares/auth.middleware.js"
import { createChatController } from "../controllers/chat.controller.js"

const router = Router()

router.post("/", authenticate, createChatController)

export default router
