import { BadRequestError, UnauthorizedError } from "../errors/index.js"
import { chatCompletion, isChatConfigured, normalizeMessages } from "../services/chat.service.js"
import {
  appendMessage,
  deleteConversation,
  ensureConversation,
  getConversation,
  getConversationMessages,
  listConversations,
} from "../services/chatHistory.service.js"

const requireUser = (req) => {
  const userId = req.user?.userId
  if (!userId) throw new UnauthorizedError("User not authenticated")
  return userId
}

/**
 * POST /api/v1/chat
 * Body: { messages: [{ role, content }], conversationId?: string }
 *
 * Persists the new user turn, asks the model for a reply / image prompt, and
 * stores the assistant text reply. Returns the conversation id so the client
 * can keep appending (for example the rendered image message).
 */
export const createChatController = async (req, res, next) => {
  try {
    const userId = requireUser(req)
    const messages = normalizeMessages(req.body?.messages)
    if (messages.length === 0) {
      throw new BadRequestError("messages is required")
    }

    const lastMessage = messages[messages.length - 1]
    if (lastMessage.role !== "user") {
      throw new BadRequestError("The last message must be from the user")
    }

    const conversation = await ensureConversation(
      userId,
      req.body?.conversationId,
      lastMessage.content,
    )

    // Save the new turn, but avoid duplicating it when the client retries.
    const stored = await getConversationMessages(conversation.id)
    const lastStored = stored[stored.length - 1]
    let userMessage = lastStored
    if (!lastStored || lastStored.role !== "user" || lastStored.content !== lastMessage.content) {
      userMessage = await appendMessage(conversation.id, {
        role: "user",
        content: lastMessage.content,
      })
    }

    if (!isChatConfigured()) {
      return res.status(200).json({
        success: true,
        message: "Chat model not configured",
        data: {
          configured: false,
          reply: null,
          imagePrompt: null,
          conversationId: conversation.id,
          userMessageId: userMessage?.id || null,
        },
      })
    }

    const context = (await getConversationMessages(conversation.id))
      .map((message) => ({
        role: message.role,
        content: message.content,
      }))
      .slice(-12)

    const result = await chatCompletion(context)

    let assistantMessage = null
    if (result?.reply) {
      assistantMessage = await appendMessage(conversation.id, {
        role: "assistant",
        content: result.reply,
      })
    }

    res.status(200).json({
      success: true,
      message: "Chat reply created",
      data: {
        configured: true,
        ...result,
        conversationId: conversation.id,
        userMessageId: userMessage?.id || null,
        assistantMessageId: assistantMessage?.id || null,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const listConversationsController = async (req, res, next) => {
  try {
    const userId = requireUser(req)
    const { page = 1, limit = 30 } = req.query
    const result = await listConversations(userId, page, limit)

    res.status(200).json({
      success: true,
      message: "Conversations retrieved successfully",
      data: result,
    })
  } catch (error) {
    next(error)
  }
}

export const getConversationController = async (req, res, next) => {
  try {
    const userId = requireUser(req)
    const conversation = await getConversation(req.params.conversationId, userId)

    res.status(200).json({
      success: true,
      message: "Conversation retrieved successfully",
      data: { conversation },
    })
  } catch (error) {
    next(error)
  }
}

export const deleteConversationController = async (req, res, next) => {
  try {
    const userId = requireUser(req)
    await deleteConversation(req.params.conversationId, userId)

    res.status(200).json({
      success: true,
      message: "Conversation deleted successfully",
    })
  } catch (error) {
    next(error)
  }
}

/**
 * POST /api/v1/chat/conversations/:conversationId/messages
 * Body: { role, content, images?, generationId? }
 *
 * Lets the client persist turns it produced locally (fallback replies) and the
 * image message once a render finishes.
 */
export const appendMessageController = async (req, res, next) => {
  try {
    const userId = requireUser(req)
    const { conversationId } = req.params
    await getConversation(conversationId, userId)

    const { role, content, images, generationId } = req.body || {}
    if (!content && !(Array.isArray(images) && images.length > 0)) {
      throw new BadRequestError("content or images is required")
    }

    const message = await appendMessage(conversationId, {
      role,
      content,
      images,
      generationId,
    })

    res.status(201).json({
      success: true,
      message: "Message appended successfully",
      data: { message },
    })
  } catch (error) {
    next(error)
  }
}
