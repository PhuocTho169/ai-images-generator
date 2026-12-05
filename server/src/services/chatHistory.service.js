import prisma from "../../prisma/database.utils.js"
import { NotFoundError, ForbiddenError } from "../errors/index.js"

const MESSAGE_PREVIEW_LENGTH = 90

const buildPreview = (message) => {
  if (!message) return ""
  const text = (message.content || "").replace(/\s+/g, " ").trim()
  if (text) return text.slice(0, MESSAGE_PREVIEW_LENGTH)
  if (Array.isArray(message.images) && message.images.length > 0) {
    return message.images.length === 1 ? "1 image" : `${message.images.length} images`
  }
  return ""
}

export const listConversations = async (userId, page = 1, limit = 30) => {
  const safePage = Math.max(1, Number(page) || 1)
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 30))
  const skip = (safePage - 1) * safeLimit

  const [conversations, total] = await Promise.all([
    prisma.chatConversation.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      skip,
      take: safeLimit,
      include: {
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { role: true, content: true, images: true },
        },
        _count: { select: { messages: true } },
      },
    }),
    prisma.chatConversation.count({ where: { userId } }),
  ])

  return {
    conversations: conversations.map((conversation) => ({
      id: conversation.id,
      title: conversation.title,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
      messageCount: conversation._count.messages,
      preview: buildPreview(conversation.messages[0]),
    })),
    total,
    page: safePage,
    pages: Math.ceil(total / safeLimit) || 1,
  }
}

export const getConversation = async (conversationId, userId) => {
  const conversation = await prisma.chatConversation.findUnique({
    where: { id: conversationId },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
  })

  if (!conversation) {
    throw new NotFoundError("Conversation not found")
  }

  if (conversation.userId !== userId) {
    throw new ForbiddenError("You don't have access to this conversation")
  }

  return conversation
}

export const getConversationMessages = async (conversationId) =>
  prisma.chatMessage.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
  })

export const deleteConversation = async (conversationId, userId) => {
  await getConversation(conversationId, userId)
  await prisma.chatConversation.delete({ where: { id: conversationId } })
  return { success: true }
}

const makeTitle = (text) => {
  const cleaned = (text || "").replace(/\s+/g, " ").trim()
  if (!cleaned) return "New conversation"
  return cleaned.length > 60 ? `${cleaned.slice(0, 60)}…` : cleaned
}

// Reuse the given conversation when it belongs to the user, otherwise start a
// new one. This keeps a single code path for "new chat" and "continue chat".
export const ensureConversation = async (userId, conversationId, firstMessage) => {
  if (conversationId) {
    const existing = await prisma.chatConversation.findUnique({
      where: { id: conversationId },
    })
    if (existing && existing.userId === userId) return existing
  }

  return prisma.chatConversation.create({
    data: {
      userId,
      title: makeTitle(firstMessage),
    },
  })
}

export const appendMessage = async (conversationId, { role, content, images, generationId }) => {
  const message = await prisma.chatMessage.create({
    data: {
      conversationId,
      role: role === "user" ? "user" : "assistant",
      content: (content || "").slice(0, 8000),
      images: Array.isArray(images) && images.length > 0 ? images : undefined,
      generationId: generationId || undefined,
    },
  })

  await prisma.chatConversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  })

  return message
}
