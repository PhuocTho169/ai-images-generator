import { useRef, useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import { Link, useNavigate } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import GoogleSignInButton from "../components/ui/GoogleSignInButton"

const banner1 = "/login-banner1.png"

const formVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
}

const fieldVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  },
}

const RegisterPage = () => {
  const { register, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const usernameRef = useRef(null)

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

  const noticeClass =
    "bg-lavender border border-purple/40 text-purple-deep rounded-lg p-3.5 text-xs font-medium"

  return (
    <div className="flex min-h-screen w-full flex-col bg-obsidian text-foreground lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* ===== LEFT ” full-bleed banner ===== */}
      <motion.aside
        initial={reduceMotion ? false : { opacity: 0, scale: 1.02 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="relative hidden overflow-hidden bg-obsidian lg:block lg:w-[54%]"
      >
        <motion.img
          src={banner1}
          alt="Login banner"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          animate={reduceMotion ? undefined : { scale: [1.04, 1.1, 1.04] }}
          transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/10 to-transparent" />
        <motion.div
          aria-hidden="true"
          animate={
            reduceMotion
              ? undefined
              : { y: [0, -34, 0], opacity: [0.35, 0.6, 0.35] }
          }
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-24 top-1/4 h-72 w-72 rounded-full bg-blue/25 blur-[110px]"
        />
        <motion.div
          aria-hidden="true"
          animate={
            reduceMotion
              ? undefined
              : { y: [0, 28, 0], opacity: [0.25, 0.45, 0.25] }
          }
          transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -left-16 bottom-1/4 h-64 w-64 rounded-full bg-purple/25 blur-[100px]"
        />
      </motion.aside>

      {/* ===== RIGHT ” auth card ===== */}
      <motion.main
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex min-h-0 flex-1 flex-col lg:overflow-y-auto"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={
              reduceMotion
                ? undefined
                : { x: [0, 26, 0], y: [0, -18, 0], opacity: [0.5, 0.85, 0.5] }
            }
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-24 top-1/3 h-64 w-64 rounded-full bg-purple/10 blur-[100px]"
          />
          <motion.div
            animate={
              reduceMotion
                ? undefined
                : { x: [0, -22, 0], y: [0, 20, 0], opacity: [0.4, 0.7, 0.4] }
            }
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-16 bottom-12 h-56 w-56 rounded-full bg-blue/10 blur-[100px]"
          />
        </div>
        <div className="flex items-center justify-between px-6 py-5 text-xs sm:px-10">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-muted transition-colors hover:text-foreground"
          >
            <span aria-hidden="true">←</span> Back to Home
          </Link>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="font-medium text-muted transition-colors hover:text-foreground"
          >
            Help
          </a>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-10">
          <div className="w-full max-w-sm">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="mb-8 flex items-center justify-center gap-2.5"
            >
              <img
                src="/logo.png"
                alt="Kivvi"
                className="h-8 w-auto object-contain"
              />
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 26, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="panel rounded-2xl p-7 shadow-xl shadow-blue/5"
            >
              <AnimatePresence initial={false}>
                {error && (
                  <motion.div
                    key="register-error"
                    initial={{ opacity: 0, y: -6, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto", marginBottom: 20 }}
                    exit={{ opacity: 0, y: -6, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <div aria-live="polite" className={noticeClass}>{error}</div>
                  </motion.div>
                )}
              </AnimatePresence>

              <h2 className="font-sans text-2xl font-semibold tracking-tight">
                Create Account
              </h2>
              <p className="mt-1 text-sm text-muted">
                Free to start, no card required.
              </p>

              <motion.form
                onSubmit={handleSubmit}
                className="mt-6 space-y-5"
                variants={formVariants}
                initial={reduceMotion ? false : "hidden"}
                animate="visible"
              >
                <motion.div variants={fieldVariants}>
                  <label htmlFor="register-username" className="field-label">Username</label>
                  <div className="relative">
                    <input
                      id="register-username"
                      name="username"
                      autoComplete="username"
                      spellCheck={false}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="artist_name…"
                      className="field-input rounded-lg"
                      ref={usernameRef}
                      required
                    />
                  </div>
                </motion.div>

                <motion.div variants={fieldVariants}>
                  <label htmlFor="register-email" className="field-label">Email</label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="m3 7 9 6 9-6" />
                      </svg>
                    </span>
                    <input
                      id="register-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      spellCheck={false}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com…"
                      className="field-input rounded-lg pl-11"
                      required
                    />
                  </div>
                </motion.div>

                <motion.div variants={fieldVariants}>
                  <label htmlFor="register-password" className="field-label">Password</label>
                  <div className="relative">
                    <input
                      id="register-password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters…"
                      className="field-input rounded-lg"
                      required
                      minLength={6}
                    />
                  </div>
                </motion.div>

                <motion.div variants={fieldVariants}>
                  <label htmlFor="register-confirm" className="field-label">Confirm Password</label>
                  <div className="relative">
                    <input
                      id="register-confirm"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat your password…"
                      className="field-input rounded-lg"
                      required
                    />
                  </div>
                </motion.div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  variants={fieldVariants}
                  whileHover={reduceMotion ? undefined : { scale: 1.015 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                  className="btn-primary w-full justify-center gap-2 rounded-lg py-3 text-ink"
                >
                  <span>{loading ? "Creating…" : "Create Account"}</span>
                </motion.button>
              </motion.form>

              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="text-[10px] font-semibold uppercase tracking-widest text-subtle">OR</span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <GoogleSignInButton
                onCredential={handleGoogleCredential}
                onError={setError}
                disabled={loading}
              />

              <p className="mt-5 text-center text-xs text-muted">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-purple underline-offset-2 transition-colors hover:text-purple-deep hover:underline"
                >
                  login
                </Link>
              </p>
            </motion.div>

            <div className="px-6 pb-6 text-center sm:px-10">
              <div className="flex items-center justify-center gap-2 text-xs text-muted">
                <a href="#" onClick={(e) => e.preventDefault()} className="transition-colors hover:text-foreground">Terms</a>
                <span aria-hidden="true">·</span>
                <a href="#" onClick={(e) => e.preventDefault()} className="transition-colors hover:text-foreground">Privacy</a>
                <span aria-hidden="true">·</span>
                <a href="#" onClick={(e) => e.preventDefault()} className="transition-colors hover:text-foreground">Support</a>
              </div>
              <p className="mt-2 text-[10px] uppercase tracking-wider text-subtle">
                © 2026 Studio, All rights reserved
              </p>
            </div>
          </div>
        </div>
      </motion.main>
    </div>
  )
}

export default RegisterPage
