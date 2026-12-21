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
    /** Polar checkout pages for the Pro edition. */
    buySolo: 'https://buy.polar.sh/polar_cl_2myVK5VqXlcU0dOKqLR29kfyag0bSgOQj7yaC1b3ElD',
    buyTeam: 'https://buy.polar.sh/polar_cl_WA85qEruO4VQeyunRpxd8saGfWPS2k6pk89lo3U1469',
  },
} as const

export type PricingPlan = {
  id: 'free' | 'solo' | 'team'
  name: string
  price: string
  /** Regular price, shown struck through while the early-bird price applies. */
  compareAtPrice?: string
  cadence: string
  /** Short note under the price, e.g. the early-bird terms. */
  note?: string
  description: string
  features: string[]
  cta: { label: string; href: string }
  highlighted?: boolean
}

/** Licence terms shared by both Pro plans (keep in sync with the README). */
export const PRO_TERMS = 'One-time payment, perpetual license'
export const EARLY_BIRD_NOTE = 'Early-bird price: $50 off for the first 50 orders'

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
      'Vitest, Playwright (basic E2E) and GitHub Actions CI',
      'Deploy to Railway, Vercel, Netlify or any Node host',
    ],
    cta: { label: 'Clone on GitHub', href: siteConfig.links.github },
  },
  {
    id: 'solo',
    name: 'Pro Solo',
    price: '$99',
    compareAtPrice: '$149',
    cadence: `${PRO_TERMS}, 1 developer`,
    note: EARLY_BIRD_NOTE,
    description: 'The multi-tenant B2B features you would otherwise spend months building.',
    features: [
      'Organizations / workspaces with owner, admin and member roles',
      'Member invitations by email',
      'Stripe Billing: per-seat and usage-based, idempotent webhooks, customer portal',
      'Optional Polar billing backend',
      'Audit log and super-admin console',
      'React Email templates, i18n (English, Simplified Chinese)',
      'SQLite or Postgres (Neon); Docker and Cloudflare Workers build configs',
      'Full Playwright E2E suite',
    ],
    cta: { label: 'Buy Pro Solo', href: siteConfig.links.buySolo },
    highlighted: true,
  },
  {
    id: 'team',
    name: 'Pro Team',
    price: '$199',
    compareAtPrice: '$249',
    cadence: `${PRO_TERMS}, up to 10 developers`,
    note: EARLY_BIRD_NOTE,
    description: 'The same Pro codebase, licensed for your whole team.',
    features: ['Everything in Pro Solo', 'Up to 10 developers on your team'],
    cta: { label: 'Buy Pro Team', href: siteConfig.links.buyTeam },
  },
]
