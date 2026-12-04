import { Link } from "react-router-dom"
import AtelImage from "../common/AtelImage"
import studioCanvas from "../../assets/art/studio-canvas.svg"

const aspectRatios = [
  { label: "1:1", active: false },
  { label: "16:9", active: true },
  { label: "4:5", active: false },
  { label: "9:16", active: false },
]

const AtelStudio = () => {
  return (
    <section className="w-full px-6 md:px-12 py-24 bg-obsidian" id="studio">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <h2 className="font-sans text-4xl md:text-5xl text-foreground font-bold tracking-tight mt-2">
              YOUR IDEAS. YOUR RULES.{" "}
              <br />
              <span className="text-purple font-bold">YOUR CANVAS.</span>
            </h2>
          </div>
          <Link
            to="/register"
            className="btn-primary px-6 py-3 text-ink inline-flex items-center gap-2"
          >
            <span>STEP INTO THE STUDIO</span>
            <span>→</span>
          </Link>
        </div>

        {/* Studio Workstation Split Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-surface p-6 rounded-sm border border-border shadow-sm">
          {/* Canvas Left */}
          <div className="lg:col-span-8 flex flex-col space-y-4">
            <div className="relative aspect-[16/10] bg-card rounded-sm border border-border overflow-hidden">
              <AtelImage
                alt="Futuristic architectural interior"
                className="w-full h-full object-cover"
                src="/banner1.png"
                fallback={studioCanvas}
              />
              <div className="absolute bottom-3 left-3 bg-background/85 backdrop-blur-md px-3 py-1 rounded text-[10px] font-semibold text-foreground border border-border">
                DIFFUSION CONVERGED · 35/35 STEPS
              </div>
            </div>

            {/* Input prompt bar */}
            <div className="bg-card p-4 rounded-sm border border-border flex items-center gap-3">
              <span className="text-xs uppercase tracking-wider text-blue font-semibold">
                PROMPT
              </span>
              <input
                className="w-full bg-transparent text-foreground text-xs focus:outline-none placeholder:text-muted"
                readOnly
                type="text"
                value="Brutalist cathedral of mirrors surrounded by black basalt sand, cinematic fog, volumetric light rays, 8k"
              />
            </div>
          </div>

          {/* Controls Right */}
          <div className="lg:col-span-4 bg-card p-6 rounded-sm border border-border flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted block mb-2">
                  Engine Selection
                </span>
                <div className="p-2.5 bg-light-blue rounded text-xs font-semibold text-blue flex items-center justify-between">
                  <span>FLUX.1 Dev (12B)</span>
                  <span className="text-[10px] uppercase tracking-wider">Active</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted block mb-2">
                  Aspect Ratio
                </span>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {aspectRatios.map((ratio) => (
                    <div
                      key={ratio.label}
                      className={`py-2 rounded text-xs ${
                        ratio.active
                          ? "bg-lavender text-purple font-semibold border-border"
                          : "border border-border text-muted"
                      }`}
                    >
                      {ratio.label}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted">CFG Guidance</span>
                  <span className="font-semibold text-foreground">7.5</span>
                </div>
                <div className="w-full bg-surface h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue h-full w-[65%]" />
                </div>
              </div>
            </div>

            <button
              type="button"
              className="btn-primary w-full justify-center text-ink py-3 shadow-sm"
            >
              SYNTHESIZE LATENT →
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AtelStudio
