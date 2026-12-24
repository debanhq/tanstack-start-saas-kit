import { expect, test } from './fixtures'

test('landing page shows the editions with Polar checkout links', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('TanStack Start')
  const editions = page.locator('#editions')
  await expect(editions).toBeVisible()
  await expect(editions.getByRole('link', { name: 'Buy Pro Solo' })).toHaveAttribute(
    'href',
    /^https:\/\/buy\.polar\.sh\/polar_cl_2myVK5/,
  )
  await expect(editions.getByRole('link', { name: 'Buy Pro Team' })).toHaveAttribute(
    'href',
    /^https:\/\/buy\.polar\.sh\/polar_cl_WA85qE/,
  )
  await expect(editions.getByText('$19', { exact: true })).toBeVisible()
  await expect(editions.getByText('$39', { exact: true })).toBeVisible()
  await expect(editions.getByText(/“Deban”/)).toBeVisible()
})
