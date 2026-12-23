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

/**
 * Consume the generation progress SSE stream. Uses fetch (not EventSource) so
 * the Bearer access token can be sent. Resolves when the stream closes; the
 * caller should fall back to polling if it closes before a `done` event.
 */
const streamGeneration = async (generationId, handlers = {}, signal) => {
  const base = import.meta.env.VITE_API_URL || "/api/v1"
  const token = localStorage.getItem("accessToken")

  const response = await fetch(`${base}/generation/${generationId}/events`, {
    headers: {
      Accept: "text/event-stream",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal,
    cache: "no-store",
  })

  if (!response.ok || !response.body) {
    throw new Error(`Progress stream failed (${response.status})`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""

  const dispatch = (block) => {
    let event = "message"
    const dataLines = []

    for (const line of block.split("\n")) {
      if (line.startsWith("event:")) event = line.slice(6).trim()
      else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim())
    }

    if (dataLines.length === 0) return

    try {
      handlers[event]?.(JSON.parse(dataLines.join("\n")))
    } catch {
      // Ignore malformed frames; the next one will likely be valid.
    }
  }

  while (true) {
    const { value, done } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })

    let index
    while ((index = buffer.indexOf("\n\n")) !== -1) {
      const block = buffer.slice(0, index)
      buffer = buffer.slice(index + 2)
      dispatch(block)
    }
  }

  if (buffer.trim()) dispatch(buffer)
}

export { api, axios, resolveAssetUrl, streamGeneration }
export default api

