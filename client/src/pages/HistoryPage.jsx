import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import api from "../services"

const HistoryPage = () => {
  const navigate = useNavigate()
  const [generations, setGenerations] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState("")

  useEffect(() => {
    const loadHistory = async () => {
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
    }

    loadHistory()
  }, [page, statusFilter])

  const handleRegenerate = async (id) => {
    try {
      await api.post(`/history/${id}/regenerate`)
      navigate("/studio")
    } catch (error) {
      console.error("Failed to regenerate:", error)
    }
  }

  const statusBadge = (status) => {
    if (status === "COMPLETED") return "bg-light-blue text-blue border-transparent"
    if (status === "FAILED" || status === "CANCELLED") return "bg-lavender text-purple-deep border-transparent"
    return "bg-surface text-muted border-border"
  }

  const paginationButton = (disabledState, label, onClick) => (
    <button
      onClick={onClick}
      disabled={disabledState}
      className="btn-secondary px-4 py-2"
    >
      {label}
    </button>
  )

  const selectInput =
    "w-full rounded-sm border border-border bg-card px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:border-purple focus-visible:ring-2 focus-visible:ring-purple/30"

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <span className="eyebrow">PROCESS LOG</span>
          <h2 className="section-title mt-2">GENERATION HISTORY.</h2>
        </div>
      </div>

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
              <div className="md:w-1/3">
                <p className="text-sm text-foreground font-medium truncate max-w-xs">
                  {generation.prompt?.substring(0, 40) || "No prompt"}
                </p>
                <p className="text-xs text-muted mt-1">
                  {generation.createdAt
                    ? new Date(generation.createdAt).toLocaleDateString()
                    : "Unknown date"}
                </p>
              </div>
              <span className={`inline-flex self-start md:self-center px-2.5 py-1 rounded-sm border text-[10px] font-semibold uppercase tracking-wider ${statusBadge(generation.status)}`}>
                {generation.status}
              </span>
              <button
                onClick={() => handleRegenerate(generation.id)}
                className="btn-secondary px-5 py-2.5"
              >
                Regenerate
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex justify-center items-center gap-2 text-xs">
          {paginationButton(page === 1, "« First", () => setPage(1))}
          {paginationButton(page === 1, "‹ Prev", () => setPage(Math.max(page - 1, 1)))}
          <span className="px-4 py-2 text-muted uppercase tracking-wider">
            Page {page} / {totalPages}
          </span>
          {paginationButton(page === totalPages, "Next ›", () => setPage(Math.min(page + 1, totalPages)))}
          {paginationButton(page === totalPages, "Last »", () => setPage(totalPages))}
        </div>
      )}
    </div>
  )
}

export default HistoryPage

