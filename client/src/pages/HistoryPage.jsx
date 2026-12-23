import { useState, useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { MessageSquare, Image as ImageIcon, Trash2, ArrowRight, Download } from "lucide-react"
import api, { resolveAssetUrl } from "../services"
import { useChatStore } from "../stores/ChatStore"

const TABS = [
  { key: "chats", label: "Chats", icon: MessageSquare },
  { key: "images", label: "Images", icon: ImageIcon },
]

const HistoryPage = () => {
  const navigate = useNavigate()
  const {
    conversations,
    loadingConversations,
    loadConversations,
    loadConversation,
    deleteConversation,
  } = useChatStore()

  const [activeTab, setActiveTab] = useState("chats")
  const [generations, setGenerations] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState("")
  const [regeneratingId, setRegeneratingId] = useState(null)

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  const loadHistory = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api.get("/history", {
        params: { page, limit: 20, ...(statusFilter && { status: statusFilter }) },
      })
      const data = response.data
      if (data.success) {
        setGenerations(data.data.generations)
        setTotalPages(data.data.pages)
      }
    } catch (error) {
      console.error("Failed to load history:", error)
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  const openConversation = async (id) => {
    await loadConversation(id)
    navigate("/studio")
  }

  const handleDeleteConversation = async (id) => {
    if (!confirm("Delete this chat?")) return
    try {
      await deleteConversation(id)
    } catch (error) {
      console.error("Failed to delete conversation:", error)
    }
  }

  const handleRegenerate = async (id) => {
    setRegeneratingId(id)
    try {
      const response = await api.post(`/history/${id}/regenerate`)
      const newId = response.data?.data?.generation?.id
      await loadHistory()

      // The new job is queued on the render engine. Advance it in the
      // background so its status and cover image land in the list.
      if (newId) {
        api
          .get(`/generation/${newId}/status`)
          .catch(() => {})
          .finally(() => loadHistory())
      }
    } catch (error) {
      console.error("Failed to regenerate:", error)
    } finally {
      setRegeneratingId(null)
    }
  }

  const handleDeleteGeneration = async (id) => {
    if (!confirm("Delete this generation and all of its images?")) return
    try {
      await api.delete(`/generation/${id}`)
      await loadHistory()
    } catch (error) {
      console.error("Failed to delete generation:", error)
    }
  }

  const statusBadge = (status) => {
    if (status === "COMPLETED") return "bg-light-blue text-blue border-transparent"
    if (status === "FAILED" || status === "CANCELLED") return "bg-lavender text-purple-deep border-transparent"
    return "bg-surface text-muted border-border"
  }

  const paginationButton = (disabledState, label, onClick) => (
    <button onClick={onClick} disabled={disabledState} className="btn-secondary px-4 py-2">
      {label}
    </button>
  )

  const selectInput =
    "w-full rounded-sm border border-border bg-card px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:border-purple focus-visible:ring-2 focus-visible:ring-purple/30"

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
        <div>
          <span className="eyebrow">ACTIVITY LEDGER</span>
          <h2 className="section-title mt-2">HISTORY.</h2>
          <p className="text-muted text-sm mt-2">
            Every conversation and every render, in one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            useChatStore.getState().newChat()
            navigate("/studio")
          }}
          className="btn-primary px-5 py-2.5 text-ink inline-flex items-center gap-2"
        >
          <MessageSquare size={15} />
          New chat
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border mb-8">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider transition-colors ${
                isActive
                  ? "border-blue text-foreground"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              <Icon size={14} />
              {tab.label}
              {tab.key === "chats" && conversations.length > 0 && (
                <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] text-subtle">
                  {conversations.length}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {activeTab === "chats" ? (
        <ChatsTab
          conversations={conversations}
          loading={loadingConversations}
          onOpen={openConversation}
          onDelete={handleDeleteConversation}
          onStart={() => {
            useChatStore.getState().newChat()
            navigate("/studio")
          }}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 border-y border-border py-6">
            <div>
              <label className="field-label" htmlFor="history-status">Filter by Status</label>
              <select
                id="history-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={selectInput}
              >
                <option value="">All Statuses</option>
                <option value="COMPLETED">Completed</option>
                <option value="PROCESSING">Processing</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="history-page">Page</label>
              <input
                id="history-page"
                type="number"
                value={page}
                onChange={(e) => setPage(Number(e.target.value))}
                min="1"
                className={selectInput}
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20" role="status">
              <span className="text-subtle text-xs uppercase tracking-widest">Consulting the ledger…</span>
            </div>
          ) : generations.length === 0 ? (
            <div className="panel text-center mt-8">
              <p className="text-muted">Nothing recorded yet.</p>
              <a href="/studio" className="btn-primary px-6 py-3 mt-6 inline-flex text-ink">
                Open Studio
              </a>
            </div>
          ) : (
            <div className="border-t border-border">
              {generations.map((generation) => (
                <div
                  key={generation.id}
                  className="py-5 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface px-3 transition-colors"
                >
                  <div className="md:w-1/3 flex items-center gap-3 min-w-0">
                    {generation.coverImage ? (
                      <a
                        href={resolveAssetUrl(generation.coverImage.imageUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0"
                      >
                        <img
                          src={resolveAssetUrl(generation.coverImage.imageUrl)}
                          alt={generation.prompt?.substring(0, 40) || "Generated image"}
                          width={48}
                          height={48}
                          loading="lazy"
                          className="w-12 h-12 rounded-sm object-cover border border-border"
                        />
                      </a>
                    ) : (
                      <div className="w-12 h-12 shrink-0 rounded-sm border border-border bg-surface" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm text-foreground font-medium truncate max-w-xs">
                        {generation.prompt?.substring(0, 60) || "No prompt"}
                      </p>
                      <p className="text-xs text-muted mt-1">
                        {generation.model?.name || "Unknown model"} ·{" "}
                        {generation.imageCount || 0} image{(generation.imageCount || 0) === 1 ? "" : "s"}
                      </p>
                    </div>
                  </div>
                  <span className={`inline-flex self-start md:self-center px-2.5 py-1 rounded-sm border text-[10px] font-semibold uppercase tracking-wider ${statusBadge(generation.status)}`}>
                    {generation.status}
                  </span>
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="text-xs text-muted">
                      {generation.createdAt
                        ? new Date(generation.createdAt).toLocaleDateString()
                        : "Unknown date"}
                    </span>
                    {generation.coverImage && (
                      <a
                        href={resolveAssetUrl(`${generation.coverImage.imageUrl}?download=1`)}
                        download
                        className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-blue hover:underline"
                      >
                        <Download size={13} />
                        Download
                      </a>
                    )}
                    <button
                      onClick={() => handleRegenerate(generation.id)}
                      disabled={regeneratingId === generation.id}
                      className="btn-secondary px-5 py-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {regeneratingId === generation.id ? "Regenerating…" : "Regenerate"}
                    </button>
                    <button
                      onClick={() => handleDeleteGeneration(generation.id)}
                      className="text-xs font-medium text-muted hover:text-purple-deep uppercase tracking-wider transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-10 flex justify-center items-center gap-2 text-xs">
              {paginationButton(page === 1, "First", () => setPage(1))}
              {paginationButton(page === 1, "Prev", () => setPage(Math.max(page - 1, 1)))}
              <span className="px-4 py-2 text-muted uppercase tracking-wider">
                Page {page} / {totalPages}
              </span>
              {paginationButton(page === totalPages, "Next", () => setPage(Math.min(page + 1, totalPages)))}
              {paginationButton(page === totalPages, "Last", () => setPage(totalPages))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

const ChatsTab = ({ conversations, loading, onOpen, onDelete, onStart }) => {
  if (loading && conversations.length === 0) {
    return (
      <div className="flex justify-center py-20" role="status">
        <span className="text-subtle text-xs uppercase tracking-widest">Opening the chat archive…</span>
      </div>
    )
  }

  if (conversations.length === 0) {
    return (
      <div className="panel text-center mt-4">
        <MessageSquare size={22} className="mx-auto text-purple" />
        <p className="text-muted mt-3">No conversations yet.</p>
        <p className="text-subtle text-xs mt-2 uppercase tracking-wider">
          Describe an image in the Studio to start one.
        </p>
        <button onClick={onStart} className="btn-primary px-6 py-3 mt-6 inline-flex text-ink">
          Open Studio
        </button>
      </div>
    )
  }

  return (
    <div className="grid gap-3">
      {conversations.map((conversation) => (
        <div
          key={conversation.id}
          className="group flex items-center justify-between gap-4 rounded-sm border border-border bg-card px-4 py-4 transition-colors hover:border-purple/40"
        >
          <button
            type="button"
            onClick={() => onOpen(conversation.id)}
            className="flex min-w-0 flex-1 items-center gap-4 text-left"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lavender text-purple">
              <MessageSquare size={16} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-foreground">
                {conversation.title || "New conversation"}
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted">
                {conversation.preview || "Empty conversation"}
              </span>
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden text-right text-[10px] uppercase tracking-wider text-subtle sm:block">
              <div>{conversation.messageCount || 0} messages</div>
              <div className="mt-1">
                {conversation.updatedAt
                  ? new Date(conversation.updatedAt).toLocaleDateString()
                  : ""}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpen(conversation.id)}
              className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-blue hover:underline"
            >
              Open
              <ArrowRight size={12} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(conversation.id)}
              aria-label="Delete conversation"
              className="text-subtle transition-colors hover:text-purple-deep"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default HistoryPage
