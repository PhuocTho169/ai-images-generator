import { Router } from "express"
import { authenticate } from "../middlewares/auth.middleware.js"
import {
  appendMessageController,
  createChatController,
  deleteConversationController,
  getConversationController,
  listConversationsController,
} from "../controllers/chat.controller.js"

const router = Router()

// Chat turns + persisted conversation history (all protected)
router.post("/", authenticate, createChatController)
router.get("/conversations", authenticate, listConversationsController)
router.get("/conversations/:conversationId", authenticate, getConversationController)
router.delete("/conversations/:conversationId", authenticate, deleteConversationController)
router.post("/conversations/:conversationId/messages", authenticate, appendMessageController)

export default router
