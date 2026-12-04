import { useState, useEffect } from "react"

/**
 * <img> with a bundled fallback: renders `src`, and if the remote asset fails
 * to load (e.g. an expired Google-hosted URL) swaps to `fallback` once.
 */
const AtelImage = ({ src, fallback, alt = "", className = "", ...rest }) => {
  const [current, setCurrent] = useState(src)
  const [stage, setStage] = useState("primary")

  useEffect(() => {
    setCurrent(src)
    setStage("primary")
  }, [src])

  const handleError = () => {
    if (stage === "primary" && fallback) {
      setStage("fallback")
      setCurrent(fallback)
    } else {
      setStage("broken")
    }
  }

  if (stage === "broken") {
    return <div className={className} aria-label={alt} role="img" />
  }

  return <img src={current} alt={alt} className={className} onError={handleError} {...rest} />
}

export default AtelImage

