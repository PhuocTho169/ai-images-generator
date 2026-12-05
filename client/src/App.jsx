import { useEffect } from "react"
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "./contexts/AuthContext"

const navLinkClass = ({ isActive }) =>
  `nav-link ${isActive ? "text-foreground border-b border-blue pb-0.5" : "text-muted hover:text-foreground"}`

const App = () => {
  const { isAuthenticated, initializing, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Redirect authenticated users away from public pages
  // (waits until the session check finished to avoid a false bounce to /login)
  useEffect(() => {
    if (initializing) return

    const publicPaths = ["/", "/login", "/register", ""]
    const isPublicPath = publicPaths.includes(location.pathname)

    if (isAuthenticated && isPublicPath) {
      navigate("/studio")
    } else if (!isAuthenticated && !isPublicPath) {
      navigate("/login")
    }
  }, [initializing, isAuthenticated, location.pathname, navigate])

  // Splash while the /auth/me check is still running
  if (initializing && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-card grid place-items-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-subtle">
          Unrolling the archive…
        </span>
      </div>
    )
  }

  // If not authenticated, render public pages
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background text-foreground antialiased">
        <Outlet />
      </div>
    )
  }

  // If authenticated, render protected routes
  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      {/* Studio pages render their own header inside StudioLayout */}
      {!location.pathname.startsWith("/studio") && (
        <>
          {/* Fixed navigation — editorial style */}
          <header className="fixed top-0 left-0 right-0 z-50 bg-background/85 backdrop-blur-md border-b border-border">
            <div className="h-20 max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
              <img
                src="/logo.png"
                alt="Kivvi"
                className="h-8 w-auto object-contain"
              />

              <nav className="hidden md:flex items-center gap-8">
                <NavLink to="/studio" className={navLinkClass}>
                  Studio
                </NavLink>
                <NavLink to="/gallery" className={navLinkClass}>
                  Gallery
                </NavLink>
                <NavLink to="/history" className={navLinkClass}>
                  History
                </NavLink>
                <NavLink to="/profile" className={navLinkClass}>
                  Profile
                </NavLink>
              </nav>

              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={async () => {
                    await logout()
                    navigate("/")
                  }}
                  className="nav-link text-muted hover:text-foreground"
                >
                  Sign Out
                </button>
                <NavLink
                  to="/studio"
                  className="btn-primary px-5 py-2.5 text-ink flex items-center gap-1.5"
                >
                  <span>CREATE</span>
                  <span className="text-sm">→</span>
                </NavLink>
              </div>
            </div>
          </header>

          <main className="pt-20">
            <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-12">
              <Outlet />
            </div>
          </main>
        </>
      )}

      {location.pathname.startsWith("/studio") && (
        <main className="w-full min-h-screen bg-white">
          <Outlet />
        </main>
      )}

      {!location.pathname.startsWith("/studio") && (
        <footer className="border-t border-border bg-card">
          <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-subtle">
            <span>&copy; 2026 Kivvi — MADE FOR THE IMAGINATION</span>
            <span className="text-purple font-medium">LATENT SPACE // READY</span>
          </div>
        </footer>
      )}
    </div>
  )
}

export default App

