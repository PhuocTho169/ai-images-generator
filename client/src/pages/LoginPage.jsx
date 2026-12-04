import { useState, useEffect, useRef } from "react"
import { useAuth } from "../contexts/AuthContext"
import { Link, useNavigate } from "react-router-dom"
import GoogleSignInButton from "../components/ui/GoogleSignInButton"

const banner1 = "/login-banner1.png"

const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
)

const LoginPage = () => {
  const { login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  // Two-step flow: email first → continue → password
  const [step, setStep] = useState("email") // "email" -> "password"
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const passwordRef = useRef(null)
  const emailRef = useRef(null)

  // Move focus into the password field as soon as the second step appears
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
      // Login success → go to the dashboard (Studio)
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

  const noticeClass =
    "bg-lavender border border-purple/40 text-purple-deep rounded-lg p-3.5 text-xs font-medium"

  return (
    <div className="flex min-h-screen w-full flex-col bg-obsidian text-foreground lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* ===== LEFT ” full-bleed banner ===== */}
      <aside className="relative hidden lg:block lg:w-[54%] overflow-hidden bg-obsidian">
        <img
          src={banner1}
          alt="Login banner"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </aside>

      {/* ===== RIGHT ” auth card ===== */}
      <main className="relative flex min-h-0 flex-1 flex-col lg:overflow-y-auto">
        {/* Top utility row */}
        <div className="flex items-center justify-between px-6 py-5 text-xs sm:px-10">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-muted transition-colors hover:text-foreground"
          >
            <span aria-hidden="true">⬅️</span> Back to Home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-10">
          <div className="w-full max-w-sm">
            {/* Logo */}
            <div className="mb-8 flex items-center justify-center gap-2.5">
              <img
                src="/logo.png"
                alt="Kivvi"
                className="h-8 w-auto object-contain"
              />
            </div>

            {/* Login card */}
            <div className="panel rounded-2xl p-7 shadow-xl shadow-blue/5">
              {error && <div aria-live="polite" className={noticeClass + " mb-5"}>{error}</div>}

              {step === "email" ? (
                <>
                  <h2 className="font-sans text-2xl font-semibold tracking-tight">
                    Login to Continue
                  </h2>
                  <p className="mt-1 text-sm text-muted">Enter your email to continue.</p>

                  <form onSubmit={handleSubmitEmail} className="mt-6 space-y-5">
                    <div>
                      <label htmlFor="login-email" className="field-label">Email Address</label>
                      <div className="relative">
                        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
                          <MailIcon />
                        </span>
                        <input
                          id="login-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          spellCheck={false}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="field-input rounded-lg pl-11"
                          ref={emailRef}
                          required
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn-primary w-full justify-center gap-2 rounded-lg py-3 text-ink">
                      <span>Continue</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <h2 className="font-sans text-2xl font-semibold tracking-tight">
                    Welcome Back
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Enter your password to continue.
                  </p>

                  <form onSubmit={handleSubmitPassword} className="mt-6 space-y-5">
                    {/* Email recap */}
                    <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-3">
                      <span className="truncate text-sm text-foreground">{email}</span>
                      <button
                        type="button"
                        onClick={backToEmail}
                        className="text-xs font-semibold uppercase tracking-wider text-blue transition-colors hover:text-blue-deep"
                      >
                        Edit
                      </button>
                    </div>

                    <div>
                      <label htmlFor="login-password" className="field-label">Password</label>
                      <div className="relative">
                        <input
                          id="login-password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="field-input rounded-lg pr-16"
                          ref={passwordRef}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-pressed={showPassword}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted transition-colors hover:text-foreground"
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary w-full justify-center gap-2 rounded-lg py-3 text-ink"
                    >
                      <span>{loading ? "Signing in…" : "Continue"}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </form>
                </>
              )}

              {/* Divider */}
              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="text-[10px] font-semibold uppercase tracking-widest text-subtle">OR</span>
                <span className="h-px flex-1 bg-border" />
              </div>

              {/* Google */}
              <GoogleSignInButton
                onCredential={handleGoogleCredential}
                onError={setError}
                disabled={loading}
              />

              <p className="mt-5 text-center text-xs text-muted">
                Don&rsquo;t have an account?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-purple underline-offset-2 transition-colors hover:text-purple-deep hover:underline"
                >
                  Signup
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default LoginPage

