// Google Identity Services (GIS) loader.
// Set VITE_GOOGLE_CLIENT_ID to override the fallback client ID below.
export const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  "260001533858-i5tj62pgg5vqp41nek55sljamln1975a.apps.googleusercontent.com"

const SCRIPT_SRC = "https://accounts.google.com/gsi/client"

let scriptPromise = null

/**
 * Load the Google Identity Services script once and resolve when it is ready.
 * @returns {Promise<void>}
 */
export const loadGoogleScript = () => {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google sign-in requires a browser"))
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve()
  }
  if (scriptPromise) {
    return scriptPromise
  }

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SCRIPT_SRC}"]`)
    const script = existing || document.createElement("script")

    script.addEventListener("load", () => resolve(), { once: true })
    script.addEventListener(
      "error",
      () => {
        scriptPromise = null
        reject(new Error("Failed to load Google sign-in"))
      },
      { once: true }
    )

    if (!existing) {
      script.src = SCRIPT_SRC
      script.async = true
      script.defer = true
      document.head.appendChild(script)
    }
  })

  return scriptPromise
}
