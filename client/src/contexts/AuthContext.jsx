import { createContext, useContext, useEffect, useState } from "react"
import api from "../services"
import { useChatStore } from "../stores/ChatStore"

/**
 * Auth context value structure
 * @typedef {Object} AuthContextValue
 * @property {boolean} isAuthenticated - Whether the user is authenticated
 * @property {any} user - The user object
 * @property {function} login - Login function
 * @property {function} register - Register function
 * @property {function} logout - Logout function
 * @property {function} checkAuth - Check authentication status
 */

/**
 * Create the authentication context
 * @type {import("react").CreateContext<AuthContextValue | undefined>}
 */
const AuthContext = createContext(undefined)

/**
 * Hook to use the authentication context
 * @returns {AuthContextValue} The auth context value
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

/**
 * Authentication provider component
 * @param {ReactNode} children - The child components
 * @returns {JSX.Element} The JSX element with auth provider
 */
export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  // True while the initial /auth/me check is still in flight ”
  // consumers must not redirect before it resolves
  const [initializing, setInitializing] = useState(true)

  // Check authentication status
  const checkAuth = async () => {
    try {
      // The api instance prefixes with /api/v1
      const response = await api.get("/auth/me")
      setIsAuthenticated(true)
      setUser(response.data.data.user)
    } catch (error) {
      setIsAuthenticated(false)
      setUser(null)
    } finally {
      setInitializing(false)
    }
  }

  // Check authentication status on mount
  useEffect(() => {
    checkAuth()
  }, [])

  const applySession = (data) => {
    if (data?.accessToken) {
      localStorage.setItem("accessToken", data.accessToken)
    }
    useChatStore.getState().reset()
    setIsAuthenticated(true)
    setUser(data.user)
  }

  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password })
      applySession(response.data.data)
    } catch (error) {
      throw new Error(error.response?.data?.error?.message || "Login failed")
    }
  }

  // Sign in with a Google ID token (credential) from Google Identity Services
  const loginWithGoogle = async (credential) => {
    try {
      const response = await api.post("/auth/google", { credential })
      applySession(response.data.data)
    } catch (error) {
      throw new Error(error.response?.data?.error?.message || "Google sign-in failed")
    }
  }

  const register = async (username, email, password) => {
    try {
      const response = await api.post("/auth/register", { username, email, password })
      if (response.data?.data?.accessToken) {
        localStorage.setItem("accessToken", response.data.data.accessToken)
      }
      useChatStore.getState().reset()
      setIsAuthenticated(true)
      setUser(response.data.data.user)
    } catch (error) {
      throw new Error(error.response?.data?.error?.message || "Registration failed")
    }
  }

  const logout = async () => {
    // Clear the local session first so the UI always reacts, even if the
    // server call fails (expired cookie, offline, etc.).
    localStorage.removeItem("accessToken")
    useChatStore.getState().reset()
    setIsAuthenticated(false)
    setUser(null)

    try {
      await api.post("/auth/logout")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        initializing,
        user,
        login,
        loginWithGoogle,
        register,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export { AuthContext }

