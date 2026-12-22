import { expect, type Page } from '@playwright/test'

export const PASSWORD = 'e2e-password-123'

/** Unique per test so parallel workers never collide. */
export function uniqueUser(prefix = 'user') {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return { name: `E2E ${prefix}`, email: `${prefix}-${id}@example.com`, password: PASSWORD }
}

export async function signUp(page: Page, user: ReturnType<typeof uniqueUser>) {
  await page.goto('/signup')
  await page.getByLabel('Name').fill(user.name)
  await page.getByLabel('Email').fill(user.email)
  await page.getByLabel('Password').fill(user.password)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page).toHaveURL('/dashboard')
}

export async function signOut(page: Page) {
  await page.getByRole('button', { name: 'Open user menu' }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  // The landing page, or /login if you removed it (docs/trimming.md).
  await expect(page).toHaveURL(/\/(login(\?.*)?)?$/)
}
