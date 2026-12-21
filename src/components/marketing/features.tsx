import {
  CloudUploadIcon,
  DatabaseIcon,
  FlaskConicalIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  type LucideIcon,
  PaletteIcon,
} from 'lucide-react'

type Feature = { icon: LucideIcon; title: string; description: string }

const features: Feature[] = [
  {
    icon: KeyRoundIcon,
    title: 'Better Auth',
    description:
      'Email and password plus GitHub and Google OAuth. Providers without credentials are hidden automatically.',
  },
  {
    icon: DatabaseIcon,
    title: 'Drizzle + SQLite / Turso',
    description:
      'A local SQLite file with zero setup, the same libSQL driver in production on Turso or a volume.',
  },
  {
    icon: LayoutDashboardIcon,
    title: 'Dashboard & settings',
    description:
      'Protected app shell, profile editing, password changes, connected accounts and account deletion.',
  },
  {
    icon: PaletteIcon,
    title: 'shadcn/ui + Tailwind v4',
    description: 'Accessible, themeable components you own, with light and dark mode built in.',
  },
  {
    icon: FlaskConicalIcon,
    title: 'Tested & typed',
    description:
      'TypeScript strict mode, Biome, Vitest integration tests and Playwright E2E, all in GitHub Actions.',
  },
  {
    icon: CloudUploadIcon,
    title: 'Deploy anywhere',
    description:
      'Nitro builds a portable server for Railway, Vercel, Netlify or any Node host. Health check included.',
  },
]

export function Features() {
  return (
    <section id="features" className="scroll-mt-16 border-t bg-muted/30">
      <div className="container mx-auto max-w-6xl px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-semibold text-3xl tracking-tight">
            Everything a SaaS needs on day one
          </h2>
          <p className="mt-4 text-muted-foreground">
            Opinionated where it saves you time, boring where it matters.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="rounded-xl border bg-card p-6">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 font-medium">{title}</h3>
              <p className="mt-2 text-muted-foreground text-sm">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
