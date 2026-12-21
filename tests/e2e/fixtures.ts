import { test as base, type Page } from '@playwright/test'

/**
 * Wait until React has hydrated the page (`<html data-hydrated>`, set in
 * src/pro/i18n/provider.tsx). Before that, buttons and forms are plain HTML: a click would
 * submit natively or do nothing, which makes tests flaky on a busy machine.
 */
export async function waitForHydration(page: Page) {
  await page.locator('html[data-hydrated="true"]').waitFor({ state: 'attached' })
}

/** Make `goto` and `reload` return only once the app is interactive. */
export function withHydration(page: Page): Page {
  const goto = page.goto.bind(page)
  const reload = page.reload.bind(page)
  page.goto = async (...args) => {
    const response = await goto(...args)
    await waitForHydration(page)
    return response
  }
  page.reload = async (...args) => {
    const response = await reload(...args)
    await waitForHydration(page)
    return response
  }
  return page
}

export const test = base.extend({
  page: async ({ page }, use) => {
    await use(withHydration(page))
  },
})

export { expect } from '@playwright/test'
