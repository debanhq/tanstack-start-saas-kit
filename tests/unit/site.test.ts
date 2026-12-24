import { describe, expect, it } from 'vitest'
import { pricingPlans, siteConfig } from '@/lib/site'

describe('pricing plans', () => {
  it('has unique plan IDs and exactly one highlighted plan', () => {
    const ids = pricingPlans.map((plan) => plan.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(pricingPlans.filter((plan) => plan.highlighted)).toHaveLength(1)
  })

  it('links the free plan to GitHub and sells no Pro plan while paused', () => {
    const links = Object.fromEntries(pricingPlans.map((plan) => [plan.id, plan.href]))
    expect(links).toEqual({ free: siteConfig.links.github, solo: undefined, team: undefined })
  })

  it('shows the same prices as the README', () => {
    const prices = Object.fromEntries(pricingPlans.map((plan) => [plan.id, plan.price]))
    expect(prices).toEqual({ free: '$0', solo: '$19', team: '$39' })
  })
})
