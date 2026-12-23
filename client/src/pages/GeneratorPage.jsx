import { useState, useEffect, useRef } from "react"
import { StudioLayout as StudioContent } from "../components/studio/StudioLayout"
import api, { resolveAssetUrl, streamGeneration } from "../services"

const GeneratorPage = () => {
  // State for generation form
  const [prompt, setPrompt] = useState("")
  const [negativePrompt, setNegativePrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationStatus, setGenerationStatus] = useState("")
  const [generationId, setGenerationId] = useState(null)
  const [generationSeed, setGenerationSeed] = useState(null)
  const [queuePosition, setQueuePosition] = useState(null)
  const [error, setError] = useState("")
  const [images, setImages] = useState([])
  const [keywords, setKeywords] = useState([])
  const [width, setWidth] = useState(1024)
  const [height, setHeight] = useState(1024)

  // Models: fetched once, first active model used as default
  const [models, setModels] = useState([])
  const [selectedModelId, setSelectedModelId] = useState("")

  const pollRef = useRef(null)
  const streamRef = useRef(null)
  const activeGenerationRef = useRef(null)

  const stopTracking = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.abort()
      streamRef.current = null
    }
    activeGenerationRef.current = null
  }

  // Stop tracking if the page unmounts
  useEffect(() => () => stopTracking(), [])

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

  const startPolling = (id) => {
    if (activeGenerationRef.current !== id) return

    pollRef.current = setInterval(async () => {
      try {
        const statusRes = await api.get(`/generation/${id}/status`)
        const statusData = statusRes.data?.data || {}
        const status = statusData.status

        setGenerationStatus(status)
        if (statusData.seed) setGenerationSeed(statusData.seed)
        if (statusData.queuePosition) setQueuePosition(statusData.queuePosition)

        if (status === "COMPLETED") {
          setImages((statusData.images || []).map((img) => resolveAssetUrl(img)))
          setQueuePosition(null)
          setIsGenerating(false)
          stopTracking()
        } else if (status === "FAILED" || status === "CANCELLED") {
          setError(statusData.errorMessage || "Generation failed")
          setQueuePosition(null)
          setIsGenerating(false)
          stopTracking()
        }
      } catch (err) {
        console.error("Status polling error:", err)
      }
    }, 3000)
  }

  const consumeStream = async (id) => {
    const controller = new AbortController()
    streamRef.current = controller
    let completed = false

    try {
      await streamGeneration(
        id,
        {
          progress: (data) => {
            if (data.status) setGenerationStatus(data.status)
            setQueuePosition(data.queuePosition ?? null)
            if (data.seed) setGenerationSeed(data.seed)
          },
          done: (data) => {
            completed = true
            setGenerationStatus(data.status)
            if (data.seed) setGenerationSeed(data.seed)
            setQueuePosition(null)
            if (data.status === "COMPLETED") {
              setImages((data.images || []).map((img) => resolveAssetUrl(img)))
              setError("")
            } else {
              setError(data.errorMessage || "Generation failed")
            }
            setIsGenerating(false)
            stopTracking()
          },
          error: (data) => {
            setError(data.errorMessage || "Progress stream failed")
          },
        },
        controller.signal,
      )
    } catch {
      // Network hiccup or aborted: fall back to polling below.
    } finally {
      if (streamRef.current === controller) streamRef.current = null
    }

    if (!completed && activeGenerationRef.current === id) {
      startPolling(id)
    }
  }

  // Prepare the payload for the creation endpoint.
  // The API analyzes the prompt, extracts the keywords, and returns the images.
  const handleGenerate = async ({
    prompt: p,
    negativePrompt: np,
    width: w,
    height: h,
    keywords: ks,
    initImage,
    denoise,
    seed,
    numberOfImages,
  }) => {
    if (!selectedModelId) {
      throw new Error("No model available. Please wait for models to load.")
    }

    stopTracking()
    setImages([])
    setQueuePosition(null)
    setGenerationSeed(null)

    const payload = {
      prompt: p,
      negativePrompt: np || undefined,
      modelId: selectedModelId,
      width: w,
      height: h,
      steps: 20,
      cfgScale: 7.0,
      numberOfImages: numberOfImages || 4,
      keywords: ks,
      ...(initImage ? { initImage, denoise: denoise ?? 0.6 } : {}),
      ...(seed ? { seed: String(seed) } : {}),
    }

    setIsGenerating(true)
    setError("")

    try {
      const res = await api.post("/generation", payload)
      const { generationId: newId, seed: usedSeed } = res.data?.data || {}
      if (!newId) {
        throw new Error(res.data?.error?.message || "Generation failed")
      }
      setGenerationId(newId)
      setGenerationStatus("QUEUED")
      if (usedSeed) setGenerationSeed(usedSeed)
      activeGenerationRef.current = newId

      // Stream SSE progress; polling is the automatic fallback.
      consumeStream(newId)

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
        generationSeed={generationSeed}
        queuePosition={queuePosition}
        images={images}
        models={models}
        selectedModelId={selectedModelId}
        setSelectedModelId={setSelectedModelId}
      />
    </div>
  )
}

export default GeneratorPage
