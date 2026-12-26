import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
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
  const reduceMotion = useReducedMotion()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Fade a soft backdrop in under the header once the page starts scrolling.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const scrollTo = (id) => {
    setMobileOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <motion.header
      initial={reduceMotion ? false : { y: -28, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-5 pt-5 md:px-8"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-obsidian/95 via-obsidian/70 to-transparent transition-opacity duration-300 ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
      />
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
        <motion.nav
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="pointer-events-auto absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border border-white/10 bg-white/[0.045] px-2 py-2 backdrop-blur-xl md:flex"
        >
          {NAV.map((item) => {
            const isActive = active === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`relative rounded-full px-4 py-2 text-sm transition-colors duration-200 ${
                  isActive
                    ? "text-white"
                    : "text-white/55 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="atel-nav-active"
                    className="absolute inset-0 rounded-full bg-white/10"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            )
          })}
        </motion.nav>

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
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-black transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-white/90 active:scale-95"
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
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={reduceMotion ? false : { opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="mx-auto mt-3 flex max-w-[1400px] flex-col gap-1 overflow-hidden rounded-2xl border border-white/10 bg-black/80 p-2 backdrop-blur-xl md:hidden"
          >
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
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

export default AtelHeader
