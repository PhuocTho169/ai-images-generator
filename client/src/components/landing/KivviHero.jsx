import { useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion"
import {
  ChevronDown,
  Image as ImageIcon,
  Layers,
  PenTool,
  Plus,
  Sparkles,
} from "lucide-react"

const IDEAS = [
  { src: "/wall2.png", alt: "Calm still life with a glass bottle", rotate: -7 },
  { src: "/wall3.png", alt: "Glossy lipstick product shot", rotate: 4 },
  { src: "/wall4.png", alt: "Studio portrait of a model", rotate: -3 },
  { src: "/wall5.png", alt: "Night portrait with neon type", rotate: 6 },
  { src: "/wall6.png", alt: "Fashion portrait on teal backdrop", rotate: -5 },
]

const HALFTONE = {
  backgroundImage:
    "radial-gradient(rgba(255,255,255,0.75) 1px, transparent 1px)",
  backgroundSize: "5px 5px",
  maskImage: "radial-gradient(ellipse at center, #000 20%, transparent 72%)",
  WebkitMaskImage: "radial-gradient(ellipse at center, #000 20%, transparent 72%)",
}

// Fireflies that drift around the hero. Values are fixed so the layout does
// not change between renders.
const FIREFLIES = [
  { left: "6%", top: "32%", size: 3, color: "#8FC6D4", dur: 10, delay: 0, fx: 16, fy: -24 },
  { left: "11%", top: "64%", size: 2, color: "#b3a3f4", dur: 12, delay: 1.2, fx: -12, fy: -18 },
  { left: "18%", top: "44%", size: 4, color: "#CFE8EC", dur: 9, delay: 0.5, fx: 10, fy: -28 },
  { left: "24%", top: "75%", size: 2, color: "#8FC6D4", dur: 13, delay: 2.1, fx: -18, fy: 20 },
  { left: "28%", top: "22%", size: 3, color: "#b3a3f4", dur: 11, delay: 0.9, fx: 14, fy: -22 },
  { left: "40%", top: "13%", size: 2, color: "#8FC6D4", dur: 14, delay: 3.2, fx: 20, fy: 14 },
  { left: "58%", top: "16%", size: 2, color: "#CFE8EC", dur: 12, delay: 1.7, fx: -16, fy: 16 },
  { left: "66%", top: "78%", size: 3, color: "#8FC6D4", dur: 9.5, delay: 0.3, fx: -10, fy: -24 },
  { left: "72%", top: "24%", size: 2, color: "#b3a3f4", dur: 13, delay: 2.6, fx: 16, fy: 18 },
  { left: "78%", top: "56%", size: 4, color: "#8FC6D4", dur: 8.5, delay: 1.1, fx: -14, fy: -26 },
  { left: "84%", top: "34%", size: 2, color: "#CFE8EC", dur: 12, delay: 0.7, fx: 12, fy: -16 },
  { left: "90%", top: "70%", size: 3, color: "#b3a3f4", dur: 10, delay: 3.5, fx: -16, fy: -20 },
]

const KivviHero = () => {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const [prompt, setPrompt] = useState("")
  const [chip, setChip] = useState("Video")
  const heroRef = useRef(null)

  const ideas = useMemo(() => IDEAS, [])

  // The hero copy lifts and fades gently as the page scrolls to the showcase.
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  })
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -72])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  const handleSubmit = (event) => {
    event.preventDefault()
    navigate("/studio")
  }

  const scrollToShowcase = () => {
    document
      .getElementById("showcase")
      ?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative overflow-hidden bg-obsidian px-6 pb-24 pt-32 md:pb-32 md:pt-40"
    >
      {/* Halftone aura behind the wordmark */}
      <motion.div
        aria-hidden="true"
        animate={reduceMotion ? undefined : { opacity: [0.32, 0.5, 0.32] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-1/2 top-[150px] h-[360px] w-[min(980px,94vw)] -translate-x-1/2 opacity-40 md:top-[180px] md:h-[420px]"
        style={HALFTONE}
      />

      {/* Slow drifting glow for depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2"
      >
        <motion.div
          animate={
            reduceMotion
              ? undefined
              : { x: [-36, 36, -36], y: [0, -22, 0], opacity: [0.35, 0.55, 0.35] }
          }
          transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
          className="h-72 w-[min(720px,90vw)] rounded-full bg-gradient-to-r from-purple/25 via-blue/15 to-purple/25 blur-[120px]"
        />
      </div>

      {/* Fireflies drifting through the hero */}
      {!reduceMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {FIREFLIES.map((fly, index) => (
            <span
              key={index}
              className="firefly absolute rounded-full"
              style={{
                left: fly.left,
                top: fly.top,
                width: fly.size,
                height: fly.size,
                backgroundColor: fly.color,
                boxShadow: `0 0 ${fly.size * 4}px ${fly.size}px ${fly.color}66`,
                "--dur": `${fly.dur}s`,
                "--delay": `${fly.delay}s`,
                "--fx": `${fly.fx}px`,
                "--fy": `${fly.fy}px`,
              }}
            />
          ))}
        </div>
      )}

      <motion.div
        style={reduceMotion ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative mx-auto max-w-4xl text-center"
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 text-xs text-white/80 backdrop-blur-md"
        >
          <Sparkles size={13} className="text-white/80" />
          <span>The Simplest Creative Agent</span>
        </motion.div>

        <motion.h1
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="relative font-serif text-[clamp(3.75rem,12vw,9.5rem)] font-normal leading-[0.92] tracking-[-0.02em] text-white"
        >
          Kivvi AI
        </motion.h1>

        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-white/55 sm:text-base"
        >
          Describe a scene once. Kivvi turns it into stills, videos and
          campaigns — the whole creative loop in a single prompt.
        </motion.p>

        {/* Prompt composer */}
        <motion.form
          onSubmit={handleSubmit}
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28 }}
          className="mx-auto mt-10 w-full max-w-3xl rounded-[26px] border border-white/10 bg-white/[0.035] p-2.5 text-left shadow-[0_24px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-md"
        >
          <div className="flex items-start gap-3 px-3 pb-3 pt-2.5">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#c9b6ff] to-[#7fa8c9] text-black">
              <Sparkles size={14} />
            </span>
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={2}
              placeholder="Generate a professional marketing video for my product."
              aria-label="Describe what you want to create"
              className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-white placeholder:text-white/45 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-2 px-1 pt-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Add reference"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 transition-colors hover:text-white"
              >
                <Plus size={16} />
              </button>
              {[
                { key: "Model", icon: Layers },
                { key: "Video", icon: ImageIcon },
              ].map(({ key, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setChip(key)}
                  className={`flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs transition-colors ${
                    chip === key
                      ? "border-white/25 bg-white/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/60 hover:text-white"
                  }`}
                >
                  <Icon size={13} />
                  <span>{key}</span>
                </button>
              ))}
              <button
                type="button"
                aria-label="Sketch"
                className="hidden h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/60 transition-colors hover:text-white sm:grid"
              >
                <PenTool size={14} />
              </button>
            </div>

            <motion.button
              type="submit"
              whileHover={reduceMotion ? undefined : { scale: 1.04, y: -1 }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              className="rounded-full bg-[#b3a3f4] px-6 py-2.5 text-sm font-semibold text-[#14101f] shadow-[0_10px_30px_-12px_rgba(179,163,244,0.7)] transition-colors hover:bg-[#c2b5f7]"
            >
              Generate
            </motion.button>
          </div>
        </motion.form>

        {/* Idea thumbnails */}
        <div className="mt-20 md:mt-24">
          <p className="text-xs text-white/45 sm:text-sm">
            No idea? Try the following ideas:
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            {ideas.map((idea, index) => (
              <motion.button
                key={idea.src}
                type="button"
                onClick={() => navigate("/studio")}
                initial={reduceMotion ? false : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.35 + index * 0.07 }}
                whileHover={reduceMotion ? undefined : { rotate: 0, y: -8, scale: 1.04 }}
                style={{ rotate: `${idea.rotate}deg` }}
                className="w-[118px] cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-black/40 shadow-xl shadow-black/40 sm:w-[142px] lg:w-[154px]"
                aria-label={idea.alt}
              >
                <img
                  src={idea.src}
                  alt={idea.alt}
                  className="aspect-[3/4] w-full object-cover"
                  loading="lazy"
                  draggable={false}
                />
              </motion.button>
            ))}
          </div>

          <button
            type="button"
            onClick={scrollToShowcase}
            className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-[11px] text-white/60 backdrop-blur-md transition-colors hover:text-white md:mt-12"
          >
            <ChevronDown size={13} className="animate-bounce" />
            <span>Scroll down</span>
          </button>
        </div>
      </motion.div>
    </section>
  )
}

export default KivviHero
