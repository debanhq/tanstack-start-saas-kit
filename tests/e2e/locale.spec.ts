import { expect, test } from './fixtures'
import { signUp, uniqueUser } from './helpers'

test('shows the dashboard and settings in Chinese', async ({ page }) => {
  const user = uniqueUser('locale')
  await signUp(page, user)
  await page.getByRole('button', { name: 'Language' }).click()
  await page.getByRole('menuitemradio', { name: '简体中文' }).click()

  await expect(page.getByRole('heading', { name: '欢迎回来，E2E' })).toBeVisible()
  await expect(page.getByText('注册时间')).toBeVisible()

  const nav = page.getByRole('banner')
  await nav.getByRole('link', { name: '设置', exact: true }).click()
  await expect(page).toHaveURL('/settings')
  await expect(page.getByRole('heading', { name: '设置', level: 1 })).toBeVisible()
  await expect(page.getByText('个人资料', { exact: true })).toBeVisible()
  await page.getByLabel('姓名').fill('林黛玉')
  await page.getByRole('button', { name: '保存修改' }).click()
  await expect(page.getByText('个人资料已更新。')).toBeVisible()

  // Back to English from the same switcher.
  await page.getByRole('button', { name: '语言' }).click()
  await page.getByRole('menuitemradio', { name: 'English' }).click()
  await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible()
})

test('picks Chinese from Accept-Language on the first visit', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'zh-CN' })
  const page = await context.newPage()
  await page.goto('/signup')
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await expect(page.getByText('创建你的账号')).toBeVisible()
  await context.close()
})
