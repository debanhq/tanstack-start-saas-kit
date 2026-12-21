/**
 * Central place for product copy and outbound links.
 * Rename the product here and the landing page, header and metadata follow.
 */
export const siteConfig = {
  name: 'SaaS Kit',
  links: {
    github: 'https://github.com/mvoties/tanstack-start-saas-kit',
    /** Polar checkout pages for the Pro edition. */
    buySolo: 'https://buy.polar.sh/polar_cl_2myVK5VqXlcU0dOKqLR29kfyag0bSgOQj7yaC1b3ElD',
    buyTeam: 'https://buy.polar.sh/polar_cl_WA85qEruO4VQeyunRpxd8saGfWPS2k6pk89lo3U1469',
  },
} as const

/**
 * Plans on the landing page. Prices and links live here; names, descriptions and feature
 * lists are translated in `src/lib/i18n/messages` under `marketing.editions.plans.<id>`.
 */
export type PricingPlan = {
  id: 'free' | 'solo' | 'team'
  price: string
  /** Regular price, shown struck through while the early-bird price applies. */
  compareAtPrice?: string
  /** Show the early-bird note under the price. */
  earlyBird?: boolean
  href: string
  highlighted?: boolean
}

export const pricingPlans: PricingPlan[] = [
  { id: 'free', price: '$0', href: siteConfig.links.github },
  {
    id: 'solo',
    price: '$99',
    compareAtPrice: '$149',
    earlyBird: true,
    href: siteConfig.links.buySolo,
    highlighted: true,
  },
  {
    id: 'team',
    price: '$199',
    compareAtPrice: '$249',
    earlyBird: true,
    href: siteConfig.links.buyTeam,
  },
]
