import { describe, expect, it } from 'vitest'
import { pricingPlans, siteConfig } from '@/lib/site'

describe('pricing plans', () => {
  it('has unique plan IDs and exactly one highlighted plan', () => {
    const ids = pricingPlans.map((plan) => plan.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(pricingPlans.filter((plan) => plan.highlighted)).toHaveLength(1)
  })

  it('links paid plans to the Pro checkout and the free plan to GitHub', () => {
    for (const plan of pricingPlans) {
      const expected = plan.id === 'free' ? siteConfig.links.github : siteConfig.links.pro
      expect(plan.cta.href).toBe(expected)
    }
  })
})
