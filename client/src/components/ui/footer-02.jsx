import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import { Reveal, StaggerGroup, StaggerItem } from "./reveal"

const MAX_LINKS = 5

const COLUMNS = [
  {
    title: "Product",
    href: "/studio",
    links: [
      { label: "Studio", href: "/studio" },
      { label: "Gallery", href: "/gallery" },
      { label: "History", href: "/history" },
      { label: "Models", href: "/#models" },
      { label: "Pricing", href: "#" },
    ],
  },
  {
    title: "Resources",
    href: "#",
    links: [
      { label: "Documentation", href: "#" },
      { label: "Guides", href: "#" },
      { label: "Tutorials", href: "#" },
      { label: "API reference", href: "#" },
      { label: "Examples", href: "#" },
    ],
  },
  {
    title: "Company",
    href: "#",
    links: [
      { label: "About", href: "#" },
      { label: "Changelog", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "#" },
      { label: "Privacy", href: "#" },
    ],
  },
]

const FooterLink = ({ href, className, children }) => {
  if (href.startsWith("/")) {
    return (
      <Link to={href} className={className}>
        {children}
      </Link>
    )
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  )
}

const Footer02 = () => {
  return (
    <footer
      data-slot="footer"
      className="relative mx-2 rounded-t-3xl border-t border-border bg-obsidian xl:mx-4"
    >
      <div
        data-slot="footer-inner"
        className="relative mx-auto w-full max-w-[1480px] px-4 py-12 lg:py-16"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(50%_128px_at_50%_0%,rgba(143,198,212,0.16),transparent)]"
        />

        <div className="relative flex flex-col gap-10 lg:flex-row">
          <Reveal className="flex flex-col gap-3 lg:w-1/3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold tracking-[-0.02em] text-foreground"
            >
              <img
                src="/logo.png"
                alt="Kivvi"
                className="h-6 w-auto object-contain"
              />
              <span>Kivvi</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              An AI image studio for the curious. Describe a scene, pick an
              engine, and render something worth keeping.
            </p>
          </Reveal>

          <nav aria-label="Footer" className="flex-1">
            <StaggerGroup
              stagger={0.08}
              className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3"
            >
            {COLUMNS.map((col) => (
              <StaggerItem
                data-slot="footer-column"
                key={col.title}
                className="flex flex-col"
              >
                <FooterLink
                  href={col.href}
                  className="text-sm font-semibold text-foreground transition-colors duration-150 hover:text-muted"
                >
                  {col.title}
                </FooterLink>
                <ul className="mt-3 space-y-2.5">
                  {col.links.slice(0, MAX_LINKS).map((link) => (
                    <li key={link.label}>
                      <FooterLink
                        href={link.href}
                        className="text-sm text-muted transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </FooterLink>
                    </li>
                  ))}
                  {col.links.length > MAX_LINKS && (
                    <li>
                      <FooterLink
                        href={col.href}
                        className="group inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-foreground"
                      >
                        View all
                        <ArrowRight className="size-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
                      </FooterLink>
                    </li>
                  )}
                </ul>
              </StaggerItem>
            ))}
            </StaggerGroup>
          </nav>
        </div>

        <Reveal
          delay={0.2}
          className={cn(
            "relative mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6",
            "sm:flex-row sm:items-center",
          )}
        >
          <p className="text-xs text-subtle">
            © 2026 Kivvi. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a
              href="#"
              className="text-xs text-muted transition-colors hover:text-foreground"
            >
              Terms
            </a>
            <a
              href="#"
              className="text-xs text-muted transition-colors hover:text-foreground"
            >
              Privacy
            </a>
            <a
              href="#"
              className="text-xs text-muted transition-colors hover:text-foreground"
            >
              Status
            </a>
          </div>
        </Reveal>
      </div>
    </footer>
  )
}

export default Footer02
