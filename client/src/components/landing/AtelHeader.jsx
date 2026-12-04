import { useState } from "react"
import { Link } from "react-router-dom"
import { ChevronDown, Globe, Menu, Sparkles, X } from "lucide-react"
import useActiveSection from "./useActiveSection"

const NAV = [
  { label: "Home", id: "top" },
  { label: "Showcase", id: "showcase" },
  { label: "Archive", id: "archive" },
  { label: "Styles", id: "dimensions" },
  { label: "Models", id: "models" },
]

const NAV_IDS = NAV.map((item) => item.id)

const AtelHeader = () => {
  const active = useActiveSection(NAV_IDS)
  const [mobileOpen, setMobileOpen] = useState(false)

  const scrollTo = (id) => {
    setMobileOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-5 pt-5 md:px-8">
      <div className="relative mx-auto flex max-w-[1400px] items-center justify-between gap-3">
        {/* Wordmark */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2"
          aria-label="Kivvi home"
        >
          <img src="/logo.png" alt="Kivvi" className="h-8 w-auto object-contain" />
          <span className="text-lg font-semibold tracking-tight text-white">
            Kivvi
          </span>
        </Link>

        {/* Floating pill navigation */}
        <nav className="pointer-events-auto absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border border-white/10 bg-white/[0.045] px-2 py-2 backdrop-blur-xl md:flex">
          {NAV.map((item) => {
            const isActive = active === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`rounded-full px-4 py-2 text-sm transition-colors duration-200 ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/55 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-3 md:gap-5">
          <button
            type="button"
            aria-label="Language: English"
            className="hidden items-center gap-1.5 text-sm text-white/70 transition-colors hover:text-white sm:flex"
          >
            <Globe size={16} />
            <span>EN</span>
            <ChevronDown size={13} className="text-white/40" />
          </button>

          <Link
            to="/login"
            className="hidden text-sm text-white/80 transition-colors hover:text-white sm:inline-flex"
          >
            Sign in
          </Link>

          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-white/90"
          >
            <Sparkles size={14} />
            <span>Start for free</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white md:hidden"
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {mobileOpen && (
        <nav className="mx-auto mt-3 flex max-w-[1400px] flex-col gap-1 rounded-2xl border border-white/10 bg-black/80 p-2 backdrop-blur-xl md:hidden">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className={`rounded-xl px-4 py-2.5 text-left text-sm transition-colors ${
                active === item.id
                  ? "bg-white/10 text-white"
                  : "text-white/60 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
          <Link
            to="/login"
            className="rounded-xl px-4 py-2.5 text-left text-sm text-white/60 hover:text-white sm:hidden"
          >
            Sign in
          </Link>
        </nav>
      )}
    </header>
  )
}

export default AtelHeader
