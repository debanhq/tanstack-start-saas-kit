import { expect, test } from './fixtures'

test('switches the landing page and sign-in to Chinese and remembers the choice', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Language' }).click()
  await page.getByRole('menuitemradio', { name: '简体中文' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '用 TanStack Start 上线你的 B2B SaaS',
  )
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await expect(page.getByRole('heading', { name: '常见问题' })).toBeVisible()
  await expect(page.getByText(/\bPro\b/)).toHaveCount(0)

  await page.getByRole('banner').getByRole('link', { name: '登录' }).click()
  await expect(page.getByText('欢迎回来')).toBeVisible()
  await page.getByRole('button', { name: '登录' }).click()
  await expect(page.getByText('请输入有效的邮箱地址。')).toBeVisible()

  await page.reload()
  await expect(page.getByText('欢迎回来')).toBeVisible()
  await expect(page).toHaveTitle('登录')
})
