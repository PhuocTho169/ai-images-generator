import { motion, useReducedMotion } from "framer-motion"
import { HaloReel } from "../ui/halo-reel"
import { Reveal } from "../ui/reveal"

const REEL_ITEMS = [
  { src: "/wall2.png", alt: "Permanent collection artwork 02" },
  { src: "/wall3.png", alt: "Permanent collection artwork 03" },
  { src: "/wall4.png", alt: "Permanent collection artwork 04" },
  { src: "/wall5.png", alt: "Permanent collection artwork 05" },
  { src: "/wall6.png", alt: "Permanent collection artwork 06" },
]

const AtelArchive = () => {
  const reduceMotion = useReducedMotion()

  return (
    <section
      id="archive"
      className="relative w-full overflow-hidden border-y border-border bg-obsidian py-24 md:py-28"
    >
      {/* Cool ambient glow behind the ring — it breathes slowly */}
      <motion.div
        aria-hidden="true"
        animate={reduceMotion ? undefined : { opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 left-1/2 h-[680px] w-[680px] -translate-x-1/2 rounded-full bg-purple/10 blur-[160px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        <Reveal className="mb-6 text-center">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-purple">
            PERMANENT COLLECTION
          </span>
          <h2 className="mt-2 text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
            NOT JUST IMAGES.{" "}
            <br />
            <span className="text-blue">ENTIRE WORLDS.</span>
          </h2>
        </Reveal>
      </div>

      <Reveal
        delay={0.1}
        amount={0.15}
        className="relative z-10 mt-4 max-w-6xl mx-auto px-6 md:px-12"
      >
        <HaloReel
          items={REEL_ITEMS}
          aria-label="Permanent collection"
          showCenterLabel={false}
          centerXRatio={0.5}
          cardWidth={150}
          cardHeight={210}
          minScale={0.4}
          radiusYRatio={0.36}
          holdDuration={1000}
          stepDuration={700}
          className="h-[460px] bg-gradient-to-b from-transparent via-lavender/30 to-transparent sm:h-[520px] md:h-[580px]"
        />
      </Reveal>

      <Reveal
        delay={0.18}
        className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 mt-6 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.28em] text-subtle"
      >
        <span>Drag to spin</span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true">←</span>
          <span aria-hidden="true">→</span>
        </span>
      </Reveal>
    </section>
  )
}

export default AtelArchive
