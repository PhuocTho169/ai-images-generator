import { create } from "zustand"
import api, { resolveAssetUrl } from "../services"

const toClientMessage = (message) => ({
  id: message.id,
  role: message.role === "user" ? "user" : "assistant",
  text: message.content || "",
  images: Array.isArray(message.images) ? message.images.map(resolveAssetUrl) : [],
  at: message.createdAt ? new Date(message.createdAt) : new Date(),
  pending: false,
})

/**
 * Shared studio conversation state. Keeping it in a store lets the sidebar
 * list, the chat thread and the History page all see the same conversations.
 */
export const useChatStore = create((set) => ({
  conversationId: null,
  messages: [],
  conversations: [],
  loadingConversations: false,
  loadingMessages: false,

  setMessages: (updater) =>
    set((state) => ({
      messages: typeof updater === "function" ? updater(state.messages) : updater,
    })),

  setConversationId: (conversationId) => set({ conversationId }),

  loadConversations: async () => {
    set({ loadingConversations: true })
    try {
      const response = await api.get("/chat/conversations", { params: { limit: 50 } })
      set({ conversations: response.data?.data?.conversations || [] })
    } catch (error) {
      console.error("Failed to load conversations:", error)
    } finally {
      set({ loadingConversations: false })
    }
  },

  loadConversation: async (conversationId) => {
    if (!conversationId) return
    set({ loadingMessages: true })
    try {
      const response = await api.get(`/chat/conversations/${conversationId}`)
      const conversation = response.data?.data?.conversation
      set({
        conversationId,
        messages: (conversation?.messages || []).map(toClientMessage),
      })
    } catch (error) {
      console.error("Failed to load conversation:", error)
    } finally {
      set({ loadingMessages: false })
    }
  },

  newChat: () => set({ conversationId: null, messages: [] }),

  reset: () => set({ conversationId: null, messages: [], conversations: [] }),

  deleteConversation: async (conversationId) => {
    await api.delete(`/chat/conversations/${conversationId}`)
    set((state) => ({
      conversations: state.conversations.filter((conversation) => conversation.id !== conversationId),
      ...(state.conversationId === conversationId
        ? { conversationId: null, messages: [] }
        : {}),
    }))
  },

  appendLocalMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  updateMessage: (id, patch) =>
    set((state) => ({
      messages: state.messages.map((message) =>
        message.id === id ? { ...message, ...patch } : message,
      ),
    })),

  replaceMessageId: (oldId, newId) =>
    set((state) => ({
      messages: state.messages.map((message) =>
        message.id === oldId ? { ...message, id: newId } : message,
      ),
    })),
}))
