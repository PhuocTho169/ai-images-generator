import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Link } from "react-router-dom"
import { Clapperboard, Cpu, Home, Images, Palette, MoveUpRight } from "lucide-react"
import useActiveSection from "./useActiveSection"

const SECTIONS = [
  { id: "top", label: "Home", icon: Home },
  { id: "showcase", label: "Showcase", icon: Clapperboard },
  { id: "archive", label: "Archive", icon: Images },
  { id: "dimensions", label: "Styles", icon: Palette },
  { id: "models", label: "Models", icon: Cpu },
]

const SECTION_IDS = SECTIONS.map((section) => section.id)

const SectionRail = () => {
  const active = useActiveSection(SECTION_IDS)
  const [pulse, setPulse] = useState(null)
  const [open, setOpen] = useState(false)

  const scrollTo = (id) => {
    setPulse({ id, key: Date.now() })
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div
      className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 items-center gap-3 lg:flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <div className="flex flex-col items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] p-1.5 backdrop-blur-xl">
        {SECTIONS.map((section) => {
          const isActive = active === section.id
          const Icon = section.icon
          return (
            <motion.button
              key={section.id}
              type="button"
              onClick={() => scrollTo(section.id)}
              aria-label={`Go to ${section.label}`}
              aria-current={isActive ? "true" : undefined}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.82 }}
              transition={{ type: "spring", stiffness: 420, damping: 22 }}
              className={`relative grid h-9 w-9 place-items-center rounded-full transition-colors duration-200 ${
                isActive || open ? "text-white" : "text-white/35"
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="rail-active"
                  className="absolute inset-0 rounded-full bg-white/10"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              ) : (
                <span className="absolute inset-0 rounded-full bg-transparent transition-colors duration-200 group-hover:bg-white/5" />
              )}

              <AnimatePresence>
                {pulse?.id === section.id ? (
                  <motion.span
                    key={pulse.key}
                    aria-hidden="true"
                    initial={{ opacity: 0.6, scale: 0.5 }}
                    animate={{ opacity: 0, scale: 2 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.65, ease: "easeOut" }}
                    className="pointer-events-none absolute inset-0 rounded-full border border-purple/70"
                  />
                ) : null}
              </AnimatePresence>

              <motion.span
                className="relative z-10"
                animate={isActive ? { scale: 1 } : { scale: 0.95 }}
                transition={{ type: "spring", stiffness: 380, damping: 24 }}
              >
                <Icon size={15} />
              </motion.span>
            </motion.button>
          )
        })}
      </div>

      {/* Hover menu */}
      <AnimatePresence>
        {open ? (
          <motion.nav
            initial={{ opacity: 0, x: -10, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-[236px] rounded-2xl border border-white/10 bg-[#1b1b1b]/95 p-2 shadow-2xl shadow-black/60 backdrop-blur-xl"
          >
            {SECTIONS.map((section, index) => {
              const isActive = active === section.id
              const Icon = section.icon
              return (
                <motion.button
                  key={section.id}
                  type="button"
                  onClick={() => scrollTo(section.id)}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.03 * index, duration: 0.2 }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left transition-colors duration-200 ${
                    isActive
                      ? "bg-white/[0.07] text-white"
                      : "text-white/60 hover:bg-white/[0.04] hover:text-white/90"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={`h-1 w-1 rounded-full ${
                        isActive ? "bg-white" : "bg-white/30"
                      }`}
                    />
                    <span className="text-sm">{section.label}</span>
                  </span>
                  <Icon size={15} className={isActive ? "text-white" : "text-white/40"} />
                </motion.button>
              )
            })}

            <div className="my-1 h-px bg-white/10" />

            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.03 * SECTIONS.length, duration: 0.2 }}
            >
              <Link
                to="/studio"
                className="group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-white/60 transition-colors duration-200 hover:bg-white/[0.04] hover:text-white/90"
              >
                <span className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/30" />
                  <span className="text-sm">Open Studio</span>
                </span>
                <MoveUpRight size={15} className="text-white/40 group-hover:text-white" />
              </Link>
            </motion.div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default SectionRail
