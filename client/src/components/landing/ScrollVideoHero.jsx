import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion"
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react"

// Three cinematic chapters. The videos live in client/public/videos, so they
// are served from /videos/<name>.mp4.
const CHAPTERS = [
  {
    id: "01",
    label: "The Spark",
    title: "Every world begins with a sentence",
    video: "/videos/banner1.mp4",
    description:
      "Describe a scene, a mood, a fragment of a dream. Kivvi reads intent rather than syntax and returns the first frame of a world that did not exist a moment ago.",
    footnote: "PROMPT — LATENT SPACE — IMAGE",
    chapters: "FLUX.1 · SDXL · SD 1.5",
  },
  {
    id: "02",
    label: "The Reveal",
    title: "From latent noise to finished print",
    video: "/videos/banner2.mp4",
    description:
      "Refine the composition, change the model, keep the seed. Every generation lands in your private collection with its prompt, sampler and dimensions intact.",
    footnote: "REFINE — UPSCALE — ARCHIVE",
    chapters: "1024 × 1024 · FP8 ENGINE",
  },
  {
    id: "03",
    label: "The Archive",
    title: "Every world is kept, and keeps turning",
    video: "/videos/banner3.mp4",
    description:
      "Pin the seed, return to any frame, and let the vault carry your corpus forward — each piece catalogued with its prompt, sampler and dimensions.",
    footnote: "KEEP — CURATE — RETURN",
    chapters: "PRIVATE COLLECTION · ∞",
  },
]

const textContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}

const textReveal = {
  hidden: { y: "110%", opacity: 0 },
  visible: {
    y: "0%",
    opacity: 1,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  },
}

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.15, ease: "easeOut" },
  },
}

const FilmGrain = () => (
  <div className="pointer-events-none absolute inset-0 z-20 opacity-[0.07] mix-blend-overlay">
    <div
      className="absolute inset-0 h-full w-full"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='1'/%3E%3C/svg%3E")`,
        backgroundRepeat: "repeat",
      }}
    />
  </div>
)

const VideoBackground = ({ activeIndex, videoRefs, reduceMotion }) => (
  <div className="absolute inset-0 h-full w-full overflow-hidden bg-charcoal">
    {CHAPTERS.map((chapter, index) => (
      <motion.div
        key={chapter.id}
        initial={false}
        animate={{
          opacity: index === activeIndex ? 1 : 0,
          // A slow Ken Burns zoom keeps the current chapter alive.
          scale: index === activeIndex ? 1 : 1.06,
        }}
        transition={{
          opacity: { duration: reduceMotion ? 0.01 : 1.1, ease: "easeInOut" },
          scale: { duration: reduceMotion ? 0.01 : 7, ease: "easeOut" },
        }}
        className="absolute inset-0 h-full w-full"
        style={{ zIndex: index === activeIndex ? 10 : 0 }}
      >
        <video
          ref={(el) => {
            videoRefs.current[index] = el
          }}
          src={chapter.video}
          className="h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload={index === 0 ? "auto" : "metadata"}
          aria-hidden="true"
          tabIndex={-1}
        />
        {/* Legibility scrim: darker on the left where the copy sits. */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-black/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
      </motion.div>
    ))}
    <FilmGrain />
  </div>
)

const ScrollVideoHero = () => {
  const videoRefs = useRef([])
  const sectionRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduceMotion = useReducedMotion()

  // The chapter copy drifts slowly as the showcase scrolls past.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  })
  const copyY = useTransform(scrollYProgress, [0, 1], [36, -36])

  const total = CHAPTERS.length

  const goTo = (next) => {
    setActiveIndex(((next % total) + total) % total)
  }

  const advance = () => goTo(activeIndex + 1)

  // Play only the visible chapter, and respect the pause toggle.
  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return
      if (index === activeIndex && !paused) {
        const promise = video.play()
        if (promise && typeof promise.catch === "function") promise.catch(() => {})
      } else {
        video.pause()
      }
    })
  }, [activeIndex, paused])

  // Arrow keys move between chapters.
  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = event.target?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return
      if (event.key === "ArrowRight") goTo(activeIndex + 1)
      if (event.key === "ArrowLeft") goTo(activeIndex - 1)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [activeIndex])

  // A click anywhere on the footage advances to the next chapter.
  const handleStageClick = (event) => {
    if (event.target.closest("a,button")) return
    advance()
  }

  const chapter = CHAPTERS[activeIndex]

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-charcoal"
    >
      <VideoBackground
        activeIndex={activeIndex}
        videoRefs={videoRefs}
        reduceMotion={reduceMotion}
      />

      {/* Click-to-advance stage */}
      <div
        onClick={handleStageClick}
        className="relative z-30 flex h-full cursor-pointer items-center px-6 py-16 md:px-16"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={chapter.id}
            variants={textContainer}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            exit={{ opacity: 0, transition: { duration: reduceMotion ? 0.01 : 0.3 } }}
            style={reduceMotion ? undefined : { y: copyY }}
            className="pointer-events-none w-full max-w-6xl"
          >
            <motion.div variants={fadeIn} className="mb-7 flex items-center gap-4">
              <div className="h-px w-10 bg-white/40" />
              <span className="text-[11px] font-medium uppercase tracking-[0.34em] text-white/50">
                Chapter {chapter.id} — {chapter.label}
              </span>
            </motion.div>

            <div className="mb-7 max-w-3xl overflow-hidden py-1">
              <motion.h2
                variants={textReveal}
                className="font-display text-[2.75rem] font-medium leading-[1.02] tracking-[-0.01em] text-foreground sm:text-6xl md:text-7xl lg:text-[5.25rem]"
              >
                {chapter.title}
              </motion.h2>
            </div>

            <motion.div
              variants={fadeIn}
              className="max-w-xl rounded-lg border border-white/10 bg-black/30 p-5 backdrop-blur-sm md:p-6"
            >
              <p className="text-sm font-light leading-relaxed text-white/70 sm:text-[15px]">
                {chapter.description}
              </p>
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/40">
                {chapter.chapters}
              </p>
            </motion.div>

            <motion.div
              variants={fadeIn}
              className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3 md:mt-8"
            >
              <Link to="/register" className="btn-primary px-5 py-3 text-ink md:px-6">
                <span>ENTER THE STUDIO</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/gallery"
                className="btn inline-flex items-center gap-2 rounded-lg border border-white/20 bg-black/25 px-5 py-3 text-foreground transition-colors duration-200 hover:border-white/50 hover:bg-white/5 md:px-6"
              >
                <span>EXPLORE THE GALLERY</span>
              </Link>
            </motion.div>

            <motion.p
              variants={fadeIn}
              className="mt-6 hidden text-[10px] font-semibold uppercase tracking-[0.28em] text-white/40 sm:block md:mt-8"
            >
              {chapter.footnote}
            </motion.p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Chapter controls */}
      <div className="absolute inset-x-0 bottom-6 z-40 flex items-center justify-center px-6 md:bottom-8">
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6, ease: "easeOut" }}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-black/70 p-2 backdrop-blur-xl"
        >
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            aria-label="Previous video"
            className="grid h-10 w-10 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft size={16} />
          </button>

          <div className="flex items-center gap-3 px-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={chapter.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: reduceMotion ? 0.01 : 0.2 }}
                className="flex min-w-[150px] flex-col items-center"
              >
                <span className="text-[9px] uppercase tracking-[0.3em] text-white/40">
                  {chapter.id} / 0{total}
                </span>
                <span className="font-display text-sm font-semibold text-white">
                  {chapter.label}
                </span>
              </motion.span>
            </AnimatePresence>

            <div className="flex items-center gap-1.5">
              {CHAPTERS.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Play chapter ${item.id}: ${item.label}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    index === activeIndex
                      ? "w-6 bg-white"
                      : "w-1.5 bg-white/30 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "Play video" : "Pause video"}
            className="grid h-10 w-10 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            {paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} />}
          </button>

          <button
            type="button"
            onClick={advance}
            aria-label="Next video"
            className="grid h-10 w-10 place-items-center rounded-full bg-white text-black transition-colors hover:bg-white/90"
          >
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>

      <motion.span
        aria-hidden="true"
        animate={reduceMotion ? undefined : { opacity: [0.35, 0.75, 0.35] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-8 right-8 z-40 hidden text-[10px] uppercase tracking-[0.3em] text-white/35 md:block"
      >
        Click to continue
      </motion.span>
    </section>
  )
}

export default ScrollVideoHero
