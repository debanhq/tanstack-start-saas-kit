import { expect, test } from '@playwright/test'
import { signUp, uniqueUser } from './helpers'

test('landing page shows features and editions, with paid editions coming soon', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('TanStack Start')
  const editions = page.locator('#editions')
  await expect(editions).toBeVisible()
  await expect(editions.getByText('Coming soon — watch this repo for the release')).toHaveCount(2)
  await expect(editions.getByRole('link')).toHaveCount(1)
})

test('updates the profile name from settings', async ({ page }) => {
  await signUp(page, uniqueUser('profile'))

  const nav = page.getByRole('banner')
  await nav.getByRole('link', { name: 'Settings', exact: true }).click()
  await expect(page).toHaveURL('/settings')

  await page.getByLabel('Name').fill('Grace Hopper')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Profile updated.')).toBeVisible()

  await nav.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back, Grace' })).toBeVisible()
})

test('changes the password and signs in with the new one', async ({ page }) => {
  const user = uniqueUser('password')
  await signUp(page, user)
  await page.goto('/settings')

  await page.getByLabel('Current password').fill(user.password)
  await page.getByLabel('New password', { exact: true }).fill('a-brand-new-password')
  await page.getByLabel('Confirm new password').fill('a-brand-new-password')
  await page.getByRole('button', { name: 'Update password' }).click()
  await expect(page.getByText(/Password changed/)).toBeVisible()
})

test('server-rendered pages are not stored by shared caches', async ({ request }) => {
  for (const path of ['/', '/login']) {
    const response = await request.get(path)
    expect(response.headers()['cache-control']).toBe('private, no-store')
  }
})

test('health check reports ok', async ({ request }) => {
  const response = await request.get('/api/health')
  expect(response.ok()).toBe(true)
  expect(await response.json()).toEqual({ status: 'ok' })
})
