import { useEffect } from "react"
import AtelHeader from "../components/landing/AtelHeader"
import KivviHero from "../components/landing/KivviHero"
import SectionRail from "../components/landing/SectionRail"
import ScrollVideoHero from "../components/landing/ScrollVideoHero"
import AtelArchive from "../components/landing/AtelArchive"
import AtelDimensions from "../components/landing/AtelDimensions"
import AtelModels from "../components/landing/AtelModels"
import AtelProcess from "../components/landing/AtelProcess"
import AtelFooter from "../components/landing/AtelFooter"

const LandingPage = () => {
  // Snap the document to the next section, one scroll at a time.
  useEffect(() => {
    const root = document.documentElement
    root.classList.add("landing-snap")
    return () => root.classList.remove("landing-snap")
  }, [])

  useEffect(() => {
    const handleClick = (event) => {
      const anchor = event.target.closest("a[href^='#']")
      if (!anchor) return

      const target = document.querySelector(anchor.getAttribute("href"))
      if (!target) return

      event.preventDefault()
      target.scrollIntoView({ behavior: "smooth", block: "start" })
    }

    document.addEventListener("click", handleClick)
    return () => document.removeEventListener("click", handleClick)
  }, [])

  return (
    <div className="min-h-screen bg-obsidian text-foreground antialiased font-landing selection:bg-lavender selection:text-purple-deep">
      <AtelHeader />
      <SectionRail />

      <main className="w-full bg-obsidian">
        <KivviHero />
        <ScrollVideoHero />
        <AtelArchive />
        <AtelDimensions />
        <AtelModels />
        <AtelProcess />
      </main>
      <AtelFooter />
    </div>
  )
}

export default LandingPage
