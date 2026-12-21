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
  },
} as const

export type PricingPlan = {
  id: 'free' | 'pro' | 'team'
  name: string
  /** Omitted for editions that are not released yet. */
  price?: string
  cadence: string
  description: string
  features: string[]
  /** Omitted for editions that are not available yet. */
  cta?: { label: string; href: string }
  highlighted?: boolean
}

export const COMING_SOON = 'Coming soon — watch this repo for the release'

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
    cta: { label: 'Clone on GitHub', href: siteConfig.links.github },
  },
  {
    id: 'pro',
    name: 'Pro',
    cadence: COMING_SOON,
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
    highlighted: true,
  },
  {
    id: 'team',
    name: 'Team',
    cadence: COMING_SOON,
    description: 'Pro for your whole team, with unlimited projects.',
    features: [
      'Everything in Pro',
      'Unlimited developers on your team',
      'Unlimited commercial projects',
      'Priority issue support',
    ],
  },
]
