import { Reveal, StaggerGroup, StaggerItem } from "../ui/reveal"

const steps = [
  {
    phase: "01 // PHASE",
    phaseColor: "text-blue",
    borderColor: "border-blue",
    title: "Imagine",
    description:
      "Articulate raw artistic concepts using evocative natural language and atmospheric descriptors.",
  },
  {
    phase: "02 // PHASE",
    phaseColor: "text-purple",
    borderColor: "border-purple",
    title: "Define",
    description:
      "Select aesthetic dimensions, seed calibration, optical aspect ratios, and lighting schemes.",
  },
  {
    phase: "03 // PHASE",
    phaseColor: "text-blue",
    borderColor: "border-blue",
    title: "Generate",
    description:
      "High-dimensional diffusion iteratively denoises mathematical space into luminous form.",
  },
  {
    phase: "04 // PHASE",
    phaseColor: "text-purple",
    borderColor: "border-purple",
    title: "Discover",
    description:
      "Inspect ultra-high-resolution renders, curate your private archive, and export lossless raw assets.",
  },
]

const AtelProcess = () => {
  return (
    <section className="w-full px-6 md:px-12 py-24 bg-obsidian border-t border-border">
      <div className="max-w-7xl mx-auto">
        <Reveal className="mb-16">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-purple">
            CREATIVE METHODOLOGY
          </span>
          <h2 className="mt-2 font-sans text-4xl font-light tracking-tight text-foreground md:text-6xl">
            FROM THOUGHT{" "}
            <span className="text-blue">TO FORM</span>.
          </h2>
        </Reveal>

        <StaggerGroup className="grid grid-cols-1 md:grid-cols-4 gap-8" stagger={0.12}>
          {steps.map((step) => (
            <StaggerItem
              key={step.phase}
              whileHover={{ y: -6, transition: { duration: 0.2, ease: "easeOut" } }}
              className={`flex flex-col border-t-2 ${step.borderColor} pt-6`}
            >
              <span className={`text-xs font-semibold ${step.phaseColor} tracking-wider uppercase`}>
                {step.phase}
              </span>
              <h3 className="font-sans text-2xl text-foreground font-bold tracking-tight mt-2">
                {step.title}
              </h3>
              <p className="text-xs text-muted mt-3 leading-relaxed">
                {step.description}
              </p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  )
}

export default AtelProcess
