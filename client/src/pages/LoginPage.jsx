import { useState, useEffect, useRef } from "react"
import { useAuth } from "../contexts/AuthContext"
import { Link, useNavigate } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowLeft, Eye, EyeOff, Mail } from "lucide-react"
import GoogleSignInButton from "../components/ui/GoogleSignInButton"

const banner = "/login-banner1.png"

/* Quiet, moonlit direction: one full-bleed starry dolphin, one calm form column.
   Neutral midnight surfaces, hairline borders, one icy-cyan accent, off-white primary action. */

const inputClass =
  "h-12 w-full rounded-[10px] border border-border bg-surface px-4 text-sm text-foreground placeholder:text-subtle transition-colors duration-150 focus-visible:outline-none focus-visible:border-blue focus-visible:ring-2 focus-visible:ring-blue/25"

const primaryClass =
  "inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-foreground px-4 text-sm font-medium text-ink transition-[background-color,opacity] duration-150 hover:bg-white active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-background"

const labelClass = "mb-2 block text-sm font-medium text-foreground/80"

const LoginPage = () => {
  const { login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  // Two-step flow: email first, then password
  const [step, setStep] = useState("email")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  useEffect(() => {
    if (step === "password" && passwordRef.current) {
      passwordRef.current.focus()
    }
  }, [step])

  const handleSubmitEmail = (e) => {
    e.preventDefault()
    setError("")
    setStep("password")
  }

  const handleSubmitPassword = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      await login(email, password)
      navigate("/studio")
    } catch (err) {
      setError(err.message || "Login failed")
      setLoading(false)
    }
  }

  const handleGoogleCredential = async (credential) => {
    setLoading(true)
    setError("")

    try {
      await loginWithGoogle(credential)
      navigate("/studio")
    } catch (err) {
      setError(err.message || "Google sign-in failed")
      setLoading(false)
    }
  }

  const backToEmail = () => {
    setShowPassword(false)
    setError("")
    setPassword("")
    setStep("email")
    requestAnimationFrame(() => emailRef.current?.focus())
  }

  const stepMotion = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
      }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* Left: full-bleed dolphin banner, kept as the single rich moment */}
      <aside className="relative hidden overflow-hidden bg-obsidian lg:block lg:w-[54%]">
        <img
          src={banner}
          alt="A white dolphin leaping under a starry night sky"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#03070C]/55 via-transparent to-transparent" />

        <div className="absolute bottom-6 left-6 z-10 flex items-center gap-2.5">
          <img src="/logo.png" alt="" className="h-7 w-auto object-contain" />
          <span className="text-base font-medium tracking-tight text-white/90">Kivvi</span>
        </div>
      </aside>

      {/* Right: calm sign-in column */}
      <main className="flex min-h-0 flex-1 flex-col lg:overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 sm:px-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 -ml-2 text-sm text-muted transition-colors duration-150 hover:bg-white/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <ArrowLeft size={16} strokeWidth={1.5} />
            Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-sm"
          >
            {/* Wordmark */}
            <div className="mb-8 flex items-center gap-2.5">
              <img src="/logo.png" alt="" className="h-8 w-auto object-contain" />
              <span className="text-lg font-medium tracking-tight text-foreground">Kivvi</span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Sign in to Kivvi</h1>
            <p className="mt-2 text-sm text-muted">
              No account yet?{" "}
              <Link
                to="/register"
                className="font-medium text-blue underline-offset-4 transition-colors duration-150 hover:text-foreground hover:underline"
              >
                Create one
              </Link>
            </p>

            <AnimatePresence initial={false}>
              {error && (
                <motion.div
                  key="login-error"
                  initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="mt-6"
                >
                  <div
                    role="alert"
                    className="rounded-[10px] border border-[#7A3B42] bg-[#2A1518] px-4 py-3 text-sm text-[#F0B8BC]"
                  >
                    {error}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              {step === "email" ? (
                <motion.div key="email" {...stepMotion}>
                  <form onSubmit={handleSubmitEmail} className="mt-6 space-y-5" noValidate>
                    <div>
                      <label htmlFor="login-email" className={labelClass}>
                        Email
                      </label>
                      <div className="relative">
                        <Mail
                          size={16}
                          strokeWidth={1.5}
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle"
                        />
                        <input
                          id="login-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          spellCheck={false}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className={`${inputClass} pl-11`}
                          ref={emailRef}
                          required
                        />
                      </div>
                    </div>

                    <button type="submit" className={primaryClass}>
                      Continue
                    </button>
                  </form>
                </motion.div>
              ) : (
                <motion.div key="password" {...stepMotion}>
                  <form onSubmit={handleSubmitPassword} className="mt-6 space-y-5">
                    <div className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-surface px-4 py-3">
                      <span className="truncate text-sm text-foreground">{email}</span>
                      <button
                        type="button"
                        onClick={backToEmail}
                        className="shrink-0 text-sm font-medium text-blue underline-offset-4 transition-colors duration-150 hover:text-foreground hover:underline"
                      >
                        Edit
                      </button>
                    </div>

                    <div>
                      <label htmlFor="login-password" className={labelClass}>
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="login-password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Your password"
                          className={`${inputClass} pr-12`}
                          ref={passwordRef}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          aria-pressed={showPassword}
                          className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-white/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                        >
                          {showPassword ? (
                            <EyeOff size={16} strokeWidth={1.5} />
                          ) : (
                            <Eye size={16} strokeWidth={1.5} />
                          )}
                        </button>
                      </div>
                    </div>

                    <button type="submit" disabled={loading} className={primaryClass}>
                      {loading ? "Signing in…" : "Sign in"}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Divider */}
            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs text-subtle">or</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <GoogleSignInButton
              onCredential={handleGoogleCredential}
              onError={setError}
              disabled={loading}
            />
          </motion.div>
        </div>
      </main>
    </div>
  )
}

export default LoginPage
