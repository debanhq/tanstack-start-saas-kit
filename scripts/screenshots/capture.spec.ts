import { expect, type Page, test } from '@playwright/test'

const OUT = 'docs/screenshots'

async function setTheme(page: Page, theme: 'light' | 'dark') {
  await page.addInitScript((value) => window.localStorage.setItem('theme', value), theme)
}

test('capture README screenshots', async ({ page }) => {
  await setTheme(page, 'light')

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.screenshot({ path: `${OUT}/landing.png` })

  // The section is taller than the viewport; hide the sticky header so it does not cover it.
  await page.locator('#editions').scrollIntoViewIfNeeded()
  await page.locator('#editions').screenshot({
    path: `${OUT}/editions.png`,
    style: 'header { display: none !important; }',
  })

  await page.goto('/login')
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
  await page.screenshot({ path: `${OUT}/login.png` })

  await page.goto('/signup')
  await page.getByLabel('Name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('screenshot-password')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back, Ada' })).toBeVisible()
  await page.screenshot({ path: `${OUT}/dashboard.png` })

  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await page.screenshot({ path: `${OUT}/settings.png` })

  await setTheme(page, 'dark')
  await page.goto('/dashboard')
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.screenshot({ path: `${OUT}/dashboard-dark.png` })
})
