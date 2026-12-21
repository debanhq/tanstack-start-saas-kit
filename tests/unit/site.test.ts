import { describe, expect, it } from 'vitest'
import { pricingPlans, siteConfig } from '@/lib/site'

describe('pricing plans', () => {
  it('has unique plan IDs and exactly one highlighted plan', () => {
    const ids = pricingPlans.map((plan) => plan.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(pricingPlans.filter((plan) => plan.highlighted)).toHaveLength(1)
  })

  it('links the free plan to GitHub and each Pro plan to its Polar checkout', () => {
    const links = Object.fromEntries(pricingPlans.map((plan) => [plan.id, plan.cta.href]))
    expect(links).toEqual({
      free: siteConfig.links.github,
      solo: siteConfig.links.buySolo,
      team: siteConfig.links.buyTeam,
    })
    expect(siteConfig.links.buySolo).toMatch(/^https:\/\/buy\.polar\.sh\/polar_cl_/)
    expect(siteConfig.links.buyTeam).toMatch(/^https:\/\/buy\.polar\.sh\/polar_cl_/)
  })

  it('shows the early-bird and regular prices from the README', () => {
    const prices = pricingPlans.map(({ id, price, compareAtPrice }) => ({
      id,
      price,
      compareAtPrice,
    }))
    expect(prices).toEqual([
      { id: 'free', price: '$0', compareAtPrice: undefined },
      { id: 'solo', price: '$99', compareAtPrice: '$149' },
      { id: 'team', price: '$199', compareAtPrice: '$249' },
    ])
  })
})
