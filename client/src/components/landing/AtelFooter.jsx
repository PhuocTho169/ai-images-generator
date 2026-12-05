import { Reveal, StaggerGroup, StaggerItem } from "../ui/reveal"

const AtelFooter = () => {
  const footerLinks = [
    {
      heading: "Exhibition",
      links: [
        { label: "Discover", href: "/gallery" },
        { label: "Art Styles", href: "#dimensions" },
        { label: "The Archive", href: "/gallery" },
      ],
    },
    {
      heading: "Engine",
      links: [
        { label: "Studio", href: "/register" },
        { label: "Models", href: "#models" },
      ],
    },
    {
      heading: "Institution",
      links: [
        { label: "About", href: "#" },
        { label: "Sign In", href: "/login" },
      ],
    },
    {
      heading: "Legal",
      links: [
        { label: "Privacy Policy", href: "#" },
        { label: "Terms of Service", href: "#" },
      ],
    },
  ]

  return (
    <footer className="w-full bg-obsidian border-t border-border py-16">
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col gap-12">
        <Reveal className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <span className="text-[11px] font-semibold tracking-widest uppercase text-blue block mb-2">
              CURATORIAL MANIFESTO
            </span>
            <p className="font-sans text-2xl font-light tracking-tight text-foreground md:text-3xl lg:text-4xl">
              “IMAGINATION HAS NO FIXED FORM”
            </p>
          </div>
          <div className="flex flex-col md:items-end text-xs text-muted">
            <img
              src="/logo.png"
              alt="Kivvi"
              className="h-6 w-auto object-contain"
            />
            <span className="mt-0.5">COMPUTATIONAL RESEARCH // EXP.001</span>
          </div>
        </Reveal>

        <StaggerGroup
          className="grid grid-cols-2 md:grid-cols-4 gap-8 py-8 border-y border-border text-xs"
          stagger={0.08}
        >
          {footerLinks.map((group) => (
            <StaggerItem key={group.heading} className="flex flex-col gap-2">
              <span className="font-semibold text-foreground uppercase tracking-wider mb-1">
                {group.heading}
              </span>
              {group.links.map((link) => (
                <a
                  key={link.label}
                  className="text-muted hover:text-blue transition-colors"
                  href={link.href}
                >
                  {link.label}
                </a>
              ))}
            </StaggerItem>
          ))}
        </StaggerGroup>

        <Reveal
          delay={0.1}
          className="flex flex-col sm:flex-row justify-between items-center text-xs text-subtle"
        >
          <span>© 2026 Kivvi — MADE FOR THE IMAGINATION</span>
          <span className="text-purple font-medium">LATENT SPACE // READY</span>
        </Reveal>
      </div>
    </footer>
  )
}

export default AtelFooter
