import { useEffect, useRef, useState } from "react"
import { GOOGLE_CLIENT_ID, loadGoogleScript } from "../../lib/google"

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.6 39.6 16.3 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C41.3 35.5 44 30.1 44 24c0-1.3-.1-2.6-.4-3.9z" />
  </svg>
)

/**
 * "Continue with Google" button.
 *
 * Keeps the studio-styled button and overlays an invisible Google Identity
 * Services button on top of it, so the popup flow works with only a client ID
 * (no client secret needed).
 *
 * @param {Object} props
 * @param {(credential: string) => void} props.onCredential - Receives the Google ID token
 * @param {(message: string) => void} [props.onError] - Called when Google sign-in is unavailable
 * @param {boolean} [props.disabled]
 */
const GoogleSignInButton = ({ onCredential, onError, disabled = false }) => {
  const wrapperRef = useRef(null)
  const slotRef = useRef(null)
  const [width, setWidth] = useState(0)
  const [ready, setReady] = useState(false)
  const credentialRef = useRef(onCredential)
  credentialRef.current = onCredential

  // Track the button width so Google's iframe matches the custom button.
  useEffect(() => {
    const el = wrapperRef.current
    if (!el || typeof ResizeObserver === "undefined") return

    const update = () =>
      setWidth(Math.min(400, Math.max(200, Math.floor(el.clientWidth))))

    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Load GIS and initialize the credential callback.
  useEffect(() => {
    let cancelled = false

    loadGoogleScript()
      .then(() => {
        if (cancelled || !window.google?.accounts?.id) return
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          ux_mode: "popup",
          auto_select: false,
          callback: (response) => {
            if (response?.credential) {
              credentialRef.current?.(response.credential)
            }
          },
        })
        setReady(true)
      })
      .catch(() => {
        if (!cancelled) setReady(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Render Google's official button into the transparent overlay.
  useEffect(() => {
    if (!ready || !slotRef.current || width < 200) return

    slotRef.current.innerHTML = ""
    window.google.accounts.id.renderButton(slotRef.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      logo_alignment: "left",
      width,
    })
  }, [ready, width])

  return (
    <div ref={wrapperRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() =>
          onError?.("Google sign-in could not be loaded. Please use email instead.")
        }
        className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-[10px] border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:border-blue/60 hover:text-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue disabled:cursor-not-allowed disabled:opacity-50"
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>

      {ready && (
        <div
          ref={slotRef}
          aria-hidden="true"
          className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden opacity-0"
        />
      )}
    </div>
  )
}

export default GoogleSignInButton
