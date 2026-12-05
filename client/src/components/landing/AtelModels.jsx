import { ArcGallery } from "../ui/arc-gallery"
import { Reveal } from "../ui/reveal"

// Drop your renders into client/public as model1.png … model5.png.
// The ArcGallery draws the model name above each picture.
const MODELS = [
  {
    image: "/model1.png",
    title: "FLUX.1 Dev FP8",
    caption:
      "12B rectified-flow transformer with unmatched prompt anatomy and structural coherence.",
  },
  {
    image: "/model2.png",
    title: "DreamShaper 8",
    caption:
      "A harmonic balance of photographic fidelity and painterly illustration.",
  },
  {
    image: "/model3.png",
    title: "Counterfeit V2.5",
    caption:
      "Premier Japanese animation model with pure cel-paint and expressive linework.",
  },
  {
    image: "/model4.png",
    title: "Realistic Vision V5",
    caption:
      "Epidermal micro-textures, authentic pore rendering, and raking natural light.",
  },
  {
    image: "/model5.png",
    title: "EpicRealism RC1",
    caption:
      "Candid lens flares, overcast daylight calibration, and vintage analog film.",
  },
]

const AtelModels = () => {
  return (
    <Reveal as="section" id="models" y={0} amount={0.1} className="w-full bg-obsidian">
      <ArcGallery
        items={MODELS}
        curve={1}
        split={1}
        parallax={1}
        ratio={1.25}
        wheel={false}
        accent="#8FC6D4"
        ink="rgba(231,238,242,0.66)"
        titleWeight={500}
        captionWeight={400}
      />
    </Reveal>
  )
}

export default AtelModels
