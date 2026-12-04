import { createRoot } from "react-dom/client"
import { Router } from "./routes"
import "./index.css"

const container = document.getElementById("root")
if (!container) {
  throw new Error("Root element not found")
}

createRoot(container).render(
  <Router />
)


