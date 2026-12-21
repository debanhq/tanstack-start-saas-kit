/**
 * Central place for product copy and outbound links.
 * Rename the product here and the landing page, header and metadata follow.
 */
export const siteConfig = {
  name: 'SaaS Kit',
  tagline: 'The TanStack Start starter for B2B SaaS',
  description:
    'Production-ready TanStack Start starter with Better Auth, Drizzle ORM and shadcn/ui. Ship your B2B SaaS without rebuilding auth, settings and deployment from scratch.',
  links: {
    github: 'https://github.com/mvoties/tanstack-start-saas-kit',
    // TODO: replace with the Polar checkout URL once the Pro edition is live.
    pro: 'https://polar.sh/mvoties',
  },
} as const

export type PricingPlan = {
  id: 'free' | 'pro' | 'team'
  name: string
  price: string
  /** Optional strikethrough price, e.g. while an early-bird discount runs. */
  compareAtPrice?: string
  cadence: string
  description: string
  features: string[]
  cta: { label: string; href: string; external: boolean }
  highlighted?: boolean
}

export const pricingPlans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    cadence: 'MIT licensed',
    description: 'Everything in this repo. Fork it, ship it, keep it.',
    features: [
      'TanStack Start + Better Auth + Drizzle',
      'Email/password, GitHub and Google sign-in',
      'Dashboard, profile and account settings',
      'shadcn/ui + Tailwind CSS v4',
      'Vitest, Playwright and GitHub Actions CI',
      'One-click deploys (Railway, Vercel, Netlify)',
    ],
    cta: { label: 'Clone on GitHub', href: siteConfig.links.github, external: true },
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$99',
    compareAtPrice: '$149',
    cadence: 'one-time, early-bird',
    description: 'Multi-tenant B2B features you would otherwise spend months on.',
    features: [
      'Organizations / workspaces with RBAC',
      'Member invitations',
      'Stripe Billing: per-seat and usage-based',
      'Idempotent webhooks + customer portal',
      'Audit log and admin console',
      'Email templates and i18n',
      'Cloudflare Workers and Docker deploys',
    ],
    cta: { label: 'Get Pro', href: siteConfig.links.pro, external: true },
    highlighted: true,
  },
  {
    id: 'team',
    name: 'Team',
    price: '$249',
    cadence: 'one-time',
    description: 'Pro for your whole team, with unlimited projects.',
    features: [
      'Everything in Pro',
      'Unlimited developers on your team',
      'Unlimited commercial projects',
      'Priority issue support',
    ],
    cta: { label: 'Get Team', href: siteConfig.links.pro, external: true },
  },
]
