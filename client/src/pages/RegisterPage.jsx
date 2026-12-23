import { useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import { Link, useNavigate } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowLeft, Eye, EyeOff, Mail } from "lucide-react"
import GoogleSignInButton from "../components/ui/GoogleSignInButton"

const banner = "/login-banner1.png"

/* Same quiet, moonlit direction as the login page:
   one full-bleed starry dolphin, one calm form column. */

const inputClass =
  "h-12 w-full rounded-[10px] border border-border bg-surface px-4 text-sm text-foreground placeholder:text-subtle transition-colors duration-150 focus-visible:outline-none focus-visible:border-blue focus-visible:ring-2 focus-visible:ring-blue/25"

const primaryClass =
  "inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-foreground px-4 text-sm font-medium text-ink transition-[background-color,opacity] duration-150 hover:bg-white active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-background"

const labelClass = "mb-2 block text-sm font-medium text-foreground/80"

const RegisterPage = () => {
  const { register, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (password !== confirmPassword) {
      setError("Passwords don't match")
      setLoading(false)
      return
    }

    try {
      await register(username, email, password)
      navigate("/studio")
    } catch (err) {
      setError(err.message || "Registration failed")
    } finally {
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

      {/* Right: calm sign-up column */}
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

            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Create your account</h1>
            <p className="mt-2 text-sm text-muted">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-blue underline-offset-4 transition-colors duration-150 hover:text-foreground hover:underline"
              >
                Sign in
              </Link>
            </p>

            <AnimatePresence initial={false}>
              {error && (
                <motion.div
                  key="register-error"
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

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              <div>
                <label htmlFor="register-username" className={labelClass}>
                  Username
                </label>
                <input
                  id="register-username"
                  name="username"
                  autoComplete="username"
                  spellCheck={false}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="artist_name"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="register-email" className={labelClass}>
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
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`${inputClass} pl-11`}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-password" className={labelClass}>
                  Password
                </label>
                <div className="relative">
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className={`${inputClass} pr-12`}
                    required
                    minLength={6}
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

              <div>
                <label htmlFor="register-confirm" className={labelClass}>
                  Confirm password
                </label>
                <input
                  id="register-confirm"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  className={inputClass}
                  required
                />
              </div>

              <button type="submit" disabled={loading} className={primaryClass}>
                {loading ? "Creating account…" : "Create account"}
              </button>
            </form>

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

export default RegisterPage
