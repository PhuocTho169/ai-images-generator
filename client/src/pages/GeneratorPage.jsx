import { useState, useEffect, useRef } from "react"
import { StudioLayout as StudioContent } from "../components/studio/StudioLayout"
import api, { resolveAssetUrl } from "../services"

const GeneratorPage = () => {
  // State for generation form
  const [prompt, setPrompt] = useState("")
  const [negativePrompt, setNegativePrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationStatus, setGenerationStatus] = useState("")
  const [generationId, setGenerationId] = useState(null)
  const [error, setError] = useState("")
  const [images, setImages] = useState([])
  const [keywords, setKeywords] = useState([])
  const [width, setWidth] = useState(1024)
  const [height, setHeight] = useState(1024)

  // Models: fetched once, first active model used as default
  const [models, setModels] = useState([])
  const [selectedModelId, setSelectedModelId] = useState("")

  const pollRef = useRef(null)

  // Stop polling if the page unmounts
  useEffect(() => () => {
    if (pollRef.current) clearInterval(pollRef.current)
  }, [])

  // Fetch available models and preselect the first one
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await api.get("/model")
        const list = res.data?.data?.models || []
        setModels(list)
        if (list.length > 0) {
          setSelectedModelId(list[0].id)
        }
      } catch (err) {
        console.error("Failed to fetch models:", err)
      }
    }
    fetchModels()
  }, [])

  // Prepare the payload for the creation endpoint.
  // The API analyzes the prompt, extracts the keywords, and returns the images.
  const handleGenerate = async ({ prompt: p, negativePrompt: np, width: w, height: h, keywords: ks }) => {
    if (!selectedModelId) {
      throw new Error("No model available. Please wait for models to load.")
    }

    const payload = {
      prompt: p,
      negativePrompt: np || undefined,
      modelId: selectedModelId,
      width: w,
      height: h,
      steps: 20,
      cfgScale: 7.0,
      numberOfImages: 4,
      keywords: ks,
    }

    setIsGenerating(true)
    setError("")

    try {
      const res = await api.post("/generation", payload)
      const { generationId: newId } = res.data?.data || {}
      if (!newId) {
        throw new Error(res.data?.error?.message || "Generation failed")
      }
      setGenerationId(newId)
      setGenerationStatus("QUEUED")

      // Poll generation status until COMPLETED / FAILED / CANCELLED
      pollRef.current = setInterval(async () => {
        try {
          const statusRes = await api.get(`/generation/${newId}/status`)
          const statusData = statusRes.data?.data || {}
          const status = statusData.status
          setGenerationStatus(status)

          if (status === "COMPLETED") {
            // Backend returns server-relative URLs (/api/v1/generation/image/...)
            // ” resolve them against the API origin so the browser can load them
            setImages((statusData.images || []).map((img) => resolveAssetUrl(img)))
            setIsGenerating(false)
            if (pollRef.current) clearInterval(pollRef.current)
          } else if (status === "FAILED" || status === "CANCELLED") {
            setError(statusData.errorMessage || "Generation failed")
            setIsGenerating(false)
            if (pollRef.current) clearInterval(pollRef.current)
          }
        } catch (err) {
          console.error("Status polling error:", err)
        }
      }, 3000)

      return newId
    } catch (err) {
      setIsGenerating(false)
      throw err
    }
  }

  return (
    <div className="w-full">
      <StudioContent
        prompt={prompt}
        setPrompt={setPrompt}
        generate={handleGenerate}
        isGenerating={isGenerating}
        generationStatus={generationStatus}
        generationId={generationId}
        images={images}
        models={models}
        selectedModelId={selectedModelId}
        setSelectedModelId={setSelectedModelId}
      />
    </div>
  )
}

export default GeneratorPage

