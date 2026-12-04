import { useEffect, useState } from "react"

/**
 * Scroll-spy hook: returns the id of the section whose top is closest to (but
 * not below) the probe line. Used by the header and the fixed section rail.
 */
const useActiveSection = (ids, offset = 160) => {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    let frame = 0

    const update = () => {
      const probe = window.scrollY + offset
      let current = ids[0]
      let best = -Infinity

      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        const top = el.getBoundingClientRect().top + window.scrollY
        if (top <= probe && top > best) {
          best = top
          current = id
        }
      }

      setActive(current)
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        update()
      })
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [ids, offset])

  return active
}

export default useActiveSection
