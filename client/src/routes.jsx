import { createBrowserRouter, RouterProvider } from "react-router-dom"
import LandingPage from "./pages/LandingPage"
import LoginPage from "./pages/LoginPage"
import RegisterPage from "./pages/RegisterPage"
import GeneratorPage from "./pages/GeneratorPage"
import GalleryPage from "./pages/GalleryPage"
import HistoryPage from "./pages/HistoryPage"
import ProfilePage from "./pages/ProfilePage"
import App from "./App"
import { AuthProvider } from "./contexts/AuthContext"

// ONE AuthProvider for the whole app so the auth session survives
// client-side navigation (previously every route mounted its own
// provider, which reset the state and bounced users back to /login).
export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <AuthProvider>
        <App />
      </AuthProvider>
    ),
    children: [
      { index: true, element: <LandingPage /> },
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
      { path: "studio", element: <GeneratorPage /> },
      { path: "gallery", element: <GalleryPage /> },
      { path: "history", element: <HistoryPage /> },
      { path: "profile", element: <ProfilePage /> },
    ],
  },
])

export const Router = () => {
  return <RouterProvider router={router} />
}

