import { Link } from '@tanstack/react-router'
import { ArrowRightIcon } from 'lucide-react'
import { GitHubIcon } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { siteConfig } from '@/lib/site'

export function Hero() {
  return (
    <section className="container mx-auto max-w-6xl px-4 pt-20 pb-16 text-center md:pt-28">
      <Badge variant="secondary" className="mb-6">
        Open source · MIT licensed
      </Badge>
      <h1 className="mx-auto max-w-3xl text-balance font-semibold text-4xl tracking-tight md:text-6xl">
        Ship your B2B SaaS on TanStack Start
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted-foreground">
        Authentication, a dashboard, account settings, a typed database layer, tests and CI — wired
        together with the officially recommended integrations, so you can start on the part only you
        can build.
      </p>
      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button size="lg" asChild>
          <Link to="/signup">
            Try the demo <ArrowRightIcon />
          </Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <a href={siteConfig.links.github} target="_blank" rel="noreferrer">
            <GitHubIcon /> Star on GitHub
          </a>
        </Button>
      </div>
      <p className="mt-6 font-mono text-muted-foreground text-xs">
        npx degit mvoties/tanstack-start-saas-kit my-app
      </p>
    </section>
  )
}
