import { expect, test } from './fixtures'
import { signOut, signUp, uniqueUser } from './helpers'

test.describe('authentication', () => {
  test('sign up, sign out and sign back in', async ({ page }) => {
    const user = uniqueUser('signup')

    await signUp(page, user)
    await expect(page.getByRole('heading', { name: 'Welcome back, E2E' })).toBeVisible()

    await signOut(page)
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login/)

    await page.goto('/login')
    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill(user.password)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page).toHaveURL('/dashboard')
  })

  test('redirects anonymous users to login and back after signing in', async ({ page }) => {
    const user = uniqueUser('redirect')
    await signUp(page, user)
    await signOut(page)

    await page.goto('/settings')
    await expect(page).toHaveURL(/\/login\?redirect=%2Fsettings/)

    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill(user.password)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page).toHaveURL('/settings')
  })

  test('explains a failed OAuth sign-in and keeps the redirect target', async ({ page }) => {
    const user = uniqueUser('oauth-error')
    await signUp(page, user)
    await signOut(page)

    // Where Better Auth sends the browser when a social sign-in cannot be linked.
    await page.goto('/login?redirect=%2Fsettings&error=account_not_linked')
    await expect(page.getByText(/An account with this email already exists/)).toBeVisible()

    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill(user.password)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page).toHaveURL('/settings')
  })

  test('shows an error for a wrong password', async ({ page }) => {
    const user = uniqueUser('wrong')
    await signUp(page, user)
    await signOut(page)

    await page.goto('/login')
    await page.getByLabel('Email').fill(user.email)
    await page.getByLabel('Password').fill('not-the-password')
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByText('Invalid email or password')).toBeVisible()
    await expect(page).toHaveURL(/\/login/)
  })

  test('validates the sign-up form before submitting', async ({ page }) => {
    await page.goto('/signup')
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(page.getByText('Enter your name.')).toBeVisible()
    await expect(page.getByText('Enter a valid email address.')).toBeVisible()
    await expect(page.getByText('Password must be at least 8 characters.')).toBeVisible()
  })

  test('cannot put credentials in the URL before the app has hydrated', async ({ browser }) => {
    // Without JavaScript the page stays exactly as the server rendered it.
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()

    for (const path of ['/login', '/signup']) {
      await page.goto(path)
      await expect(page.locator('form')).toHaveAttribute('method', 'post')
      await expect(page.locator('form button[type="submit"]')).toBeDisabled()
      await page.getByLabel('Password').fill('not-for-the-url')
      await page.getByLabel('Password').press('Enter')
      await expect(page).toHaveURL(path)
    }
    await context.close()
  })

  test('hides OAuth buttons when no provider is configured', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Continue with/ })).toHaveCount(0)
  })

  test('sends signed-in users away from the auth pages', async ({ page }) => {
    await signUp(page, uniqueUser('signed-in'))
    await page.goto('/login')
    await expect(page).toHaveURL('/dashboard')
  })
})
