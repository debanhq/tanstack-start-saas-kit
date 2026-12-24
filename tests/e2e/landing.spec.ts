import { expect, test } from './fixtures'

test('landing page shows the editions with Pro paused', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('TanStack Start')
  const editions = page.locator('#editions')
  await expect(editions).toBeVisible()
  await expect(
    editions.getByText('Pro is paused while we fix security issues we found in testing'),
  ).toHaveCount(2)
  await expect(editions.getByRole('link', { name: /Buy/ })).toHaveCount(0)
  await expect(editions.getByText('$19', { exact: true })).toBeVisible()
  await expect(editions.getByText('$39', { exact: true })).toBeVisible()
  await expect(editions.getByText(/“Deban”/)).toBeVisible()
})
