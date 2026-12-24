import { createClient } from '@libsql/client'
import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'
import { signUp, uniqueUser } from './helpers'

async function openDeleteDialog(page: Page) {
  await page.getByRole('button', { name: 'Delete account' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel(/to confirm/).fill('delete my account')
  return dialog
}

test('deletes a password account only with the correct password', async ({ page }) => {
  const user = uniqueUser('delete')
  await signUp(page, user)
  await page.goto('/settings')

  const dialog = await openDeleteDialog(page)
  await dialog.getByLabel('Password').fill('not-the-password')
  await dialog.getByRole('button', { name: 'Delete account' }).click()
  await expect(page.getByText('Invalid password')).toBeVisible()

  await dialog.getByLabel('Password').fill(user.password)
  await dialog.getByRole('button', { name: 'Delete account' }).click()
  await expect(page).toHaveURL('/')
})

test('asks an account without a password to sign in again', async ({ page }) => {
  const user = uniqueUser('oauth')
  await signUp(page, user)

  // Turn it into a GitHub-only account that signed in ten minutes ago (no OAuth in E2E).
  const db = createClient({ url: 'file:e2e.db', timeout: 5000 })
  const userId = (
    await db.execute({ sql: 'select id from user where email = ?', args: [user.email] })
  ).rows[0]?.id
  if (typeof userId !== 'string') throw new Error('user not found')
  await db.execute({
    sql: "update account set provider_id = 'github', password = null where user_id = ?",
    args: [userId],
  })
  await db.execute({
    sql: 'update session set created_at = created_at - ? where user_id = ?',
    args: [10 * 60_000, userId],
  })
  db.close()

  await page.goto('/settings')
  const dialog = await openDeleteDialog(page)
  await dialog.getByRole('button', { name: 'Delete account' }).click()

  await expect(dialog.getByText('sign in again to continue')).toBeVisible()
  await dialog.getByRole('button', { name: 'Sign in again' }).click()
  await expect(page).toHaveURL('/login?redirect=%2Fsettings')
})
