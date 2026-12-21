import { siteConfig } from '@/lib/site'

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="container mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-8 text-muted-foreground text-sm sm:flex-row">
        <p>
          © {new Date().getFullYear()} Mvoties. {siteConfig.name} is MIT licensed.
        </p>
        <nav className="flex gap-4">
          <a href={siteConfig.links.github} className="hover:text-foreground">
            GitHub
          </a>
          <a href={siteConfig.links.pro} className="hover:text-foreground">
            Pro edition
          </a>
        </nav>
      </div>
    </footer>
  )
}
