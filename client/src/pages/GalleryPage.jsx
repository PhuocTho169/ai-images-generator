import { useState, useEffect, useCallback } from "react"
import { Download, Sparkles, Shuffle, ZoomIn } from "lucide-react"
import api, { resolveAssetUrl } from "../services"

const GalleryPage = () => {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [busy, setBusy] = useState(null)

  const loadGallery = useCallback(async () => {
    try {
      const response = await api.get("/gallery", { params: { page, limit: 20 } })
      const data = response.data
      if (data.success) {
        setImages(data.data.images)
        setTotalPages(data.data.pages)
      }
    } catch (error) {
      console.error("Failed to load gallery:", error)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    loadGallery()
  }, [loadGallery])

  const trackUntilDone = (generationId) =>
    new Promise((resolve) => {
      const timer = setInterval(async () => {
        try {
          const res = await api.get(`/generation/${generationId}/status`)
          const status = res.data?.data?.status
          if (["COMPLETED", "FAILED", "CANCELLED"].includes(status)) {
            clearInterval(timer)
            resolve(status)
          }
        } catch {
          clearInterval(timer)
          resolve("FAILED")
        }
      }, 2500)
    })

  const handleDelete = async (imageId) => {
    if (!confirm("Are you sure you want to delete this image?")) return

    try {
      await api.delete(`/gallery/${imageId}`)
      setImages(images.filter((img) => img.id !== imageId))
    } catch (error) {
      console.error("Failed to delete image:", error)
    }
  }

  const handleUpscale = async (image, scale) => {
    if (!image.generationId) return
    setBusy(`${image.id}-up-${scale}`)
    try {
      const res = await api.post("/generation/upscale", {
        imageId: image.id,
        generationId: image.generationId,
        scale,
      })
      const newId = res.data?.data?.generationId
      if (newId) await trackUntilDone(newId)
      await loadGallery()
    } catch (error) {
      console.error("Failed to upscale image:", error)
    } finally {
      setBusy(null)
    }
  }

  const handleVariation = async (image) => {
    if (!image.generationId) return
    setBusy(`${image.id}-var`)
    try {
      const res = await api.post(`/history/${image.generationId}/regenerate`, {
        seed: null,
        numberOfImages: 1,
      })
      const newId = res.data?.data?.generation?.id
      if (newId) await trackUntilDone(newId)
      await loadGallery()
    } catch (error) {
      console.error("Failed to create variation:", error)
    } finally {
      setBusy(null)
    }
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

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <span className="eyebrow">PRIVATE COLLECTION</span>
          <h2 className="section-title mt-2">THE ARCHIVE.</h2>
          <p className="text-muted text-sm mt-2">Your generated images.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20" role="status">
          <span className="text-subtle text-xs uppercase tracking-widest">Unrolling the archive…</span>
        </div>
      ) : images.length === 0 ? (
        <div className="panel text-center mt-8">
          <p className="text-muted">Empty walls, for now.</p>
          <p className="text-subtle text-xs mt-2 uppercase tracking-wider">
            Head to the Studio and hang your first work.
          </p>
          <a href="/studio" className="btn-primary px-6 py-3 mt-6 inline-flex text-ink">
            Open Studio
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {images.map((image) => (
            <div
              key={image.id}
              className="group p-3 rounded-sm bg-card border border-border hover:border-purple/40 hover:shadow-xl hover:shadow-purple/5 transition-all"
            >
              <div className="relative overflow-hidden aspect-square bg-surface rounded-sm">
                <img
                  src={resolveAssetUrl(image.imageUrl)}
                  alt={image.generation?.prompt?.substring(0, 50) || "Generated image"}
                  width={image.width || 512}
                  height={image.height || 512}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute top-3 left-3 bg-background/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-blue rounded-sm">
                  {image.generation?.model?.name || "Unknown model"}
                </div>
              </div>
              <div className="pt-4 px-2">
                <p className="text-sm text-foreground font-medium truncate">{image.generation?.prompt?.substring(0, 50) || "Untitled"}</p>
                <p className="text-xs text-muted mt-1">
                  {new Date(image.generation?.createdAt || Date.now()).toLocaleDateString()}
                </p>
              </div>

              <div className="px-2 pb-1 pt-3 border-t border-border mt-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => window.open(resolveAssetUrl(image.imageUrl), "_blank", "noopener,noreferrer")}
                    className="text-xs font-medium text-blue hover:underline uppercase tracking-wider"
                  >
                    View
                  </button>
                  <div className="flex items-center gap-3">
                    <a
                      href={resolveAssetUrl(`${image.imageUrl}?download=1`)}
                      download
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue hover:underline uppercase tracking-wider"
                    >
                      <Download size={13} />
                      Download
                    </a>
                    <button
                      onClick={() => handleDelete(image.id)}
                      className="text-xs font-medium text-muted hover:text-purple-deep uppercase tracking-wider transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleUpscale(image, 2)}
                    disabled={Boolean(busy)}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue transition-colors hover:border-purple/40 disabled:opacity-50"
                  >
                    <ZoomIn size={12} />
                    {busy === `${image.id}-up-2` ? "Upscaling…" : "2× Upscale"}
                  </button>
                  <button
                    onClick={() => handleUpscale(image, 4)}
                    disabled={Boolean(busy)}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue transition-colors hover:border-purple/40 disabled:opacity-50"
                  >
                    <Sparkles size={12} />
                    {busy === `${image.id}-up-4` ? "Upscaling…" : "4× Upscale"}
                  </button>
                  <button
                    onClick={() => handleVariation(image)}
                    disabled={Boolean(busy)}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted transition-colors hover:border-purple/40 hover:text-purple-deep disabled:opacity-50"
                  >
                    <Shuffle size={12} />
                    {busy === `${image.id}-var` ? "Variating…" : "Variation"}
                  </button>
                </div>
              </div>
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

export default GalleryPage
