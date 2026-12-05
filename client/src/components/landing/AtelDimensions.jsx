import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowUpRight, Frame, SendHorizontal } from "lucide-react"
import { Reveal, StaggerGroup, StaggerItem } from "../ui/reveal"

const IMAGE_POOL = [
  "/wall2.png",
  "/wall3.png",
  "/wall4.png",
  "/wall5.png",
  "/wall6.png",
]

// Stage positions for the four floating frames (percentages of the stage).
const CARDS = [
  { left: "2%", top: "26%", width: "clamp(92px, 13vw, 146px)", rotate: -6 },
  { left: "34%", top: "0%", width: "clamp(104px, 15vw, 176px)", rotate: 3 },
  { left: "27%", top: "58%", width: "clamp(98px, 14vw, 156px)", rotate: -3 },
  { left: "66%", top: "40%", width: "clamp(96px, 13.5vw, 152px)", rotate: 5 },
]

const TABS = [
  {
    key: "Variety",
    prompt: "social media posts",
    blurb:
      "Variety: Generate any design across all styles. Posters, social ads, casual memes — you name it, we produce it.",
  },
  {
    key: "Efficiency",
    prompt: "a full product campaign",
    blurb:
      "Efficiency: Batch generate, batch edit. Drop a brief, get a coherent set of posts, banners and thumbnails back.",
  },
  {
    key: "Creativity",
    prompt: "a neon night portrait",
    blurb:
      "Creativity: Push the model past the obvious. Remix backgrounds, relight scenes and explore styles you didn't plan.",
  },
]

const HALFTONE = {
  backgroundImage: "radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)",
  backgroundSize: "6px 6px",
  maskImage: "radial-gradient(ellipse at 42% 45%, #000 12%, transparent 68%)",
  WebkitMaskImage:
    "radial-gradient(ellipse at 42% 45%, #000 12%, transparent 68%)",
}

const pickRandom = (current) => {
  if (IMAGE_POOL.length < 2) return 0
  let next = current
  while (next === current) {
    next = Math.floor(Math.random() * IMAGE_POOL.length)
  }
  return next
}

const AtelDimensions = () => {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const [tabIndex, setTabIndex] = useState(0)
  const [images, setImages] = useState(() => CARDS.map((_, i) => i % IMAGE_POOL.length))

  // Each frame keeps swapping to a different image from the pool.
  useEffect(() => {
    if (reduceMotion) return undefined
    const timer = window.setInterval(() => {
      setImages((prev) => prev.map((value) => pickRandom(value)))
    }, 2800)
    return () => window.clearInterval(timer)
  }, [reduceMotion])

  // Per-card drift parameters, drawn once per mount.
  const drifts = useMemo(
    () =>
      CARDS.map((_, i) => ({
        y: 8 + Math.random() * 10,
        duration: 6.5 + Math.random() * 4,
        delay: i * 0.55,
      })),
    [],
  )

  const tab = TABS[tabIndex]

  return (
    <section id="dimensions" className="relative w-full overflow-hidden bg-obsidian py-24">
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <Reveal className="mb-12 text-center md:mb-16">
          <h2 className="inline-flex items-start gap-2 text-4xl font-light tracking-tight text-foreground md:text-6xl">
            Image Agent
            <span className="mt-2 grid h-6 w-6 place-items-center rounded-md border border-white/20 text-white/60">
              <Frame size={13} />
            </span>
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
          {/* Floating stage */}
          <Reveal delay={0.05} y={18} className="relative h-[440px] sm:h-[520px] lg:h-[560px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40"
              style={HALFTONE}
            />

            {CARDS.map((card, index) => (
              <motion.div
                key={index}
                aria-hidden="true"
                initial={false}
                animate={
                  reduceMotion
                    ? undefined
                    : {
                        y: [0, -drifts[index].y, 0],
                        rotate: [card.rotate - 1.5, card.rotate + 1.5, card.rotate - 1.5],
                      }
                }
                transition={{
                  duration: drifts[index].duration,
                  delay: drifts[index].delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute z-10 overflow-hidden rounded-xl border border-white/10 bg-black shadow-2xl shadow-black/60"
                style={{
                  left: card.left,
                  top: card.top,
                  width: card.width,
                }}
              >
                <div className="relative aspect-[9/14] w-full">
                  <AnimatePresence initial={false}>
                    <motion.img
                      key={`${index}-${images[index]}`}
                      src={IMAGE_POOL[images[index]]}
                      alt=""
                      initial={{ opacity: 0, scale: 1.08 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduceMotion ? 0.01 : 0.7, ease: "easeOut" }}
                      className="absolute inset-0 h-full w-full object-cover"
                      draggable={false}
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <span className="absolute left-2 top-2 text-[8px] uppercase tracking-[0.22em] text-white/50">
                    PIPPIT
                  </span>
                </div>
              </motion.div>
            ))}

            {/* Prompt pill */}
            <button
              type="button"
              onClick={() => navigate("/studio")}
              className="absolute left-1/2 top-1/2 z-30 flex w-[min(100%,340px)] -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-full border border-white/10 bg-white/10 px-3 py-2 text-left backdrop-blur-xl transition-colors hover:bg-white/15"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#c9b6ff] to-[#7fa8c9] text-black">
                <Frame size={14} />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-white/80">
                Create{" "}
                <span className="font-serif italic text-white">{tab.prompt}</span>
              </span>
              <SendHorizontal size={16} className="shrink-0 text-white/60" />
            </button>
          </Reveal>

          {/* Copy column */}
          <Reveal delay={0.12} className="lg:pl-2">
            <h3 className="text-base font-semibold text-foreground">
              What Kivvi Image Agent Can Do?
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Kivvi Image Agent helps you create all kinds of designs fast —
              posters, social media ads or casual memes. Remove and change
              background? Checked! Batch generate and edit? No problem. We've got
              you covered.
            </p>

            <div className="mt-6 border-t border-white/10 pt-6">
              <motion.button
                type="button"
                onClick={() => navigate("/studio")}
                whileHover={reduceMotion ? undefined : { scale: 1.02, y: -1 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#b3a3f4] px-5 py-3 text-sm font-medium text-[#14101f] transition-colors hover:bg-[#c2b5f7]"
              >
                <span>Make Your Own</span>
                <ArrowUpRight size={15} />
              </motion.button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={tab.key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: reduceMotion ? 0.01 : 0.25 }}
                className="mt-6 text-xs leading-relaxed text-subtle"
              >
                {tab.blurb}
              </motion.p>
            </AnimatePresence>
          </Reveal>
        </div>

        {/* Tabs */}
        <StaggerGroup className="mt-12 flex flex-wrap items-center justify-center gap-2" stagger={0.06}>
          {TABS.map((item, index) => {
            const isActive = index === tabIndex
            return (
              <StaggerItem key={item.key}>
                <button
                  type="button"
                  onClick={() => setTabIndex(index)}
                  aria-pressed={isActive}
                  className={`relative rounded-full px-6 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "text-black"
                      : "bg-white/[0.06] text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="dimension-tab-active"
                      className="absolute inset-0 rounded-full bg-white"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{item.key}</span>
                </button>
              </StaggerItem>
            )
          })}
        </StaggerGroup>
      </div>
    </section>
  )
}

export default AtelDimensions
