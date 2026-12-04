import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from "path"
import { existsSync } from "fs"

// True when Vite runs inside the docker-compose frontend container. Bind
// mounts from Windows/macOS do not emit filesystem events, so the watcher has
// to poll or hot reload silently never fires.
const inDocker = existsSync("/.dockerenv")

// Backend target for the /api proxy. Inside Docker the backend service is
// reachable at http://backend:5000 (compose network); locally it is :5000.
const apiProxyTarget = process.env.VITE_API_PROXY_TARGET || "http://localhost:5000"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    // No browser inside the Linux container (xdg-open does not exist there).
    open: !inDocker,
    port: 5173,
    host: true,
    allowedHosts: [".ngrok-free.dev", ".ngrok-free.app"],
    watch: {
      usePolling: inDocker,
      interval: 250,
      ignored: ["**/node_modules/**", "**/dist/**", "**/.git/**"],
    },
    proxy: {
      "/api": {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
  },
})
