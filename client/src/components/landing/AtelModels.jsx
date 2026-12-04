const models = [
  {
    architecture: "FLUX",
    archColor: "text-blue",
    bg: "bg-light-blue text-blue",
    name: "FLUX.1 Dev FP8",
    description:
      "12B Rectified Flow Transformer. Unmatched prompt anatomy and structural coherence.",
    output: "1024 × 1024 RAW",
  },
  {
    architecture: "SD1.5",
    archColor: "text-purple",
    bg: "bg-lavender text-purple",
    name: "DreamShaper 8",
    description:
      "Harmonic balance of photographic fidelity and painterly illustrative textures.",
    output: "768 × 1024 NATIVE",
  },
  {
    architecture: "SD1.5",
    archColor: "text-purple",
    bg: "bg-lavender text-purple",
    name: "Counterfeit V2.5",
    description:
      "Premier Japanese animation model. Pure cel-paint and expressive linework.",
    output: "832 × 1216 NATIVE",
  },
  {
    architecture: "SD1.5",
    archColor: "text-blue",
    bg: "bg-light-blue text-blue",
    name: "Realistic Vision V5",
    description:
      "Epidermal micro-textures, authentic pore rendering, and raking natural light.",
    output: "1024 × 1024 RAW",
  },
  {
    architecture: "SDXL",
    archColor: "text-blue",
    bg: "bg-light-blue text-blue",
    name: "EpicRealism RC1",
    description:
      "Candid lens flares, overcast daylight calibration, and vintage analog film stocks.",
    output: "896 × 1152 NATIVE",
  },
  {
    architecture: "SD1.5",
    archColor: "text-purple",
    bg: "bg-lavender text-purple",
    name: "A-Zovya RPG V3",
    description:
      "Mythical architecture, bioluminescent flora, and high-fantasy environment scales.",
    output: "1024 × 1024 RAW",
  },
]

const AtelModels = () => {
  return (
    <section className="w-full px-6 md:px-12 py-24 bg-obsidian" id="models">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 text-center">
          <h2 className="font-sans text-4xl font-light tracking-tight text-foreground md:text-6xl">
            THE MACHINES BEHIND{" "}
            <br />
            <span className="text-purple">THE MAGIC.</span>
          </h2>
        </div>

        {/* Clean Editorial Table Layout */}
        <div className="border-t border-border">
          {models.map((model, index) => (
            <div
              key={index}
              className="py-5 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface px-3 transition-colors"
            >
              <div className="flex items-center gap-4 md:w-1/3">
                <span className={`px-2.5 py-0.5 rounded text-[11px] font-semibold ${model.bg}`}>
                  {model.architecture}
                </span>
                <h3 className="font-sans text-base md:text-lg text-foreground font-semibold tracking-tight">
                  {model.name}
                </h3>
              </div>
              <p className="text-xs text-muted md:w-1/2">{model.description}</p>
              <div className="text-xs font-semibold text-foreground md:text-right font-sans">
                {model.output}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default AtelModels
