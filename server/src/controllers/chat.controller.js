import { BadRequestError } from "../errors/index.js"
import { chatCompletion, isChatConfigured, normalizeMessages } from "../services/chat.service.js"

/**
 * POST /api/v1/chat
 * Body: { messages: [{ role: "user" | "assistant", content: string }] }
 *
 * Returns { configured, reply, imagePrompt, model }. `imagePrompt` is set only
 * when the model decided this turn needs a render; the client then posts it to
 * /generation, which is what actually talks to ComfyUI.
 */
export const createChatController = async (req, res, next) => {
  try {
    const messages = normalizeMessages(req.body?.messages)
    if (messages.length === 0) {
      throw new BadRequestError("messages is required")
    }

    if (!isChatConfigured()) {
      return res.status(200).json({
        success: true,
        message: "Chat model not configured",
        data: { configured: false, reply: null, imagePrompt: null },
      })
    }

    const result = await chatCompletion(messages)

    res.status(200).json({
      success: true,
      message: "Chat reply created",
      data: { configured: true, ...result },
    })
  } catch (error) {
    next(error)
  }
}
