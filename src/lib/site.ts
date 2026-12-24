/**
 * Central place for product copy and outbound links.
 * Rename the product here and the landing page, header and metadata follow.
 */
export const siteConfig = {
  name: 'SaaS Kit',
  links: {
    github: 'https://github.com/debanhq/tanstack-start-saas-kit',
  },
} as const

/** Shown on the Pro plans instead of a buy button while Pro is not on sale. */
export const proPausedNote = 'Pro is paused while we fix security issues we found in testing'

/**
 * Plans on the landing page. Prices and links live here; names, descriptions and feature
 * lists are translated in `src/lib/i18n/messages` under `marketing.editions.plans.<id>`.
 */
export type PricingPlan = {
  id: 'free' | 'solo' | 'team'
  price: string
  /** Where the plan's button goes. A plan without one is paused and shows no button. */
  href?: string
  highlighted?: boolean
}

export const pricingPlans: PricingPlan[] = [
  { id: 'free', price: '$0', href: siteConfig.links.github },
  { id: 'solo', price: '$19', highlighted: true },
  { id: 'team', price: '$39' },
]
