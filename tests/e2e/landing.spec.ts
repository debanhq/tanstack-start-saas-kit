import { expect, test } from './fixtures'
import { signUp, uniqueUser } from './helpers'

test('landing page and dashboard only show the free kit', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('TanStack Start')
  await expect(page.getByRole('link', { name: 'Editions' })).toHaveCount(0)
  await expect(page.getByRole('contentinfo')).toContainText('Deban')
  await expect(page.getByText(/\bPro\b/)).toHaveCount(0)

  await signUp(page, uniqueUser('free'))
  await expect(page.getByText('Getting started')).toBeVisible()
  await expect(page.getByText(/\bPro\b/)).toHaveCount(0)
})
