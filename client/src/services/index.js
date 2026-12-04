import axios from "axios"

const api = axios.create({
  // Relative base URL: same origin as the page (localhost or ngrok domain).
  // The Vite dev server proxies /api to the backend (see vite.config.js).
  baseURL: import.meta.env.VITE_API_URL || "/api/v1",
  withCredentials: true,
})

// Attach the stored access token to every request
api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken")
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// On 401, refresh the access token (refresh token lives in an httpOnly cookie)
// and retry the original request once
let refreshPromise = null

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/")
    ) {
      originalRequest._retry = true

      try {
        refreshPromise = refreshPromise || api.post("/auth/refresh")
        const response = await refreshPromise
        refreshPromise = null

        const accessToken = response.data?.data?.accessToken
        if (accessToken) {
          localStorage.setItem("accessToken", accessToken)
          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        refreshPromise = null
        localStorage.removeItem("accessToken")
      }
    }

    return Promise.reject(error)
  }
)

// API origin used to resolve server-relative asset URLs
// (e.g. /api/v1/generation/image/...) returned by the backend.
// Absolute http(s) API URLs use their own origin; relative URLs use the
// current page origin so requests work on localhost AND ngrok domains.
const _apiBase = import.meta.env.VITE_API_URL || "/api/v1"
const apiOrigin = (() => {
  if (/^https?:\/\//i.test(_apiBase)) {
    try {
      return new URL(_apiBase).origin
    } catch {
      /* fall through */
    }
  }
  return typeof window !== "undefined" ? window.location.origin : ""
})()

/**
 * Turn a server-relative asset URL into an absolute one against the API origin.
 * Absolute http(s) and data: URLs pass through untouched.
 */
const resolveAssetUrl = (url) => {
  if (!url || /^(https?:|data:)/i.test(url)) return url
  return `${apiOrigin}${url.startsWith("/") ? "" : "/"}${url}`
}

export { api, axios, resolveAssetUrl }
export default api

