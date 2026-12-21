import { describe, expect, it } from 'vitest'
import { COMING_SOON, pricingPlans, siteConfig } from '@/lib/site'

describe('pricing plans', () => {
  it('has unique plan IDs and exactly one highlighted plan', () => {
    const ids = pricingPlans.map((plan) => plan.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(pricingPlans.filter((plan) => plan.highlighted)).toHaveLength(1)
  })

  it('links the free plan to GitHub and marks paid plans as coming soon without a link', () => {
    for (const plan of pricingPlans) {
      if (plan.id === 'free') {
        expect(plan.cta?.href).toBe(siteConfig.links.github)
      } else {
        expect(plan.cta).toBeUndefined()
        expect(plan.cadence).toBe(COMING_SOON)
      }
    }
  })
})
