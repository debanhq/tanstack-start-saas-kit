import { describe, expect, it } from 'vitest'
import {
  changePasswordSchema,
  safeRedirectPath,
  setPasswordSchema,
  signInSchema,
  signUpSchema,
  validateForm,
} from '@/lib/validation'

describe('validateForm', () => {
  it('returns normalized data for valid input', () => {
    const result = validateForm(signUpSchema, {
      name: '  Ada  ',
      email: ' Ada@Example.COM ',
      password: 'long-enough',
    })
    expect(result).toEqual({
      success: true,
      data: { name: 'Ada', email: 'ada@example.com', password: 'long-enough' },
    })
  })

  it('returns the first error for each invalid field', () => {
    const result = validateForm(signUpSchema, { name: '', email: 'nope', password: 'short' })
    expect(result.success).toBe(false)
    if (result.success) return
    expect(result.errors).toEqual({
      name: 'nameRequired',
      email: 'emailInvalid',
      password: 'passwordTooShort',
    })
  })

  it('does not enforce password length on sign in', () => {
    expect(validateForm(signInSchema, { email: 'a@b.co', password: 'x' }).success).toBe(true)
  })

  it('requires matching, changed passwords', () => {
    const mismatch = validateForm(changePasswordSchema, {
      currentPassword: 'old-password',
      newPassword: 'new-password',
      confirmPassword: 'other-password',
    })
    expect(mismatch).toMatchObject({
      success: false,
      errors: { confirmPassword: expect.any(String) },
    })

    const unchanged = validateForm(changePasswordSchema, {
      currentPassword: 'same-password',
      newPassword: 'same-password',
      confirmPassword: 'same-password',
    })
    expect(unchanged).toMatchObject({ success: false, errors: { newPassword: expect.any(String) } })
  })
})

describe('safeRedirectPath', () => {
  it.each([
    ['/settings', '/settings'],
    ['/dashboard?tab=1', '/dashboard?tab=1'],
    [undefined, '/dashboard'],
    ['', '/dashboard'],
    ['https://evil.example', '/dashboard'],
    ['//evil.example', '/dashboard'],
    ['/\\evil.example', '/dashboard'],
    ['javascript:alert(1)', '/dashboard'],
    ['/settings?tab=a&q=1%202#top', '/settings?tab=a&q=1%202#top'],
    ['/search?next=https://evil.example/x', '/search?next=https://evil.example/x'],
    // Browsers drop tabs and line breaks, which turns these into `//evil.example`.
    ['/\t/evil.example', '/dashboard'],
    ['/\n/evil.example', '/dashboard'],
    ['/\r/evil.example', '/dashboard'],
    ['/\t\\evil.example', '/dashboard'],
    // Dot segments collapse to a path that starts with `//`.
    ['/.//evil.example', '/dashboard'],
    ['/..//evil.example', '/dashboard'],
    ['/%2e//evil.example', '/dashboard'],
    ['http://localhost/settings', '/dashboard'],
  ])('%j -> %s', (input, expected) => {
    expect(safeRedirectPath(input)).toBe(expected)
  })
})

describe('setPasswordSchema', () => {
  it('requires a long enough password that matches its confirmation', () => {
    expect(
      validateForm(setPasswordSchema, {
        newPassword: 'long-enough',
        confirmPassword: 'long-enough',
      }).success,
    ).toBe(true)
    const mismatch = validateForm(setPasswordSchema, {
      newPassword: 'long-enough',
      confirmPassword: 'different',
    })
    expect(mismatch).toMatchObject({
      success: false,
      errors: { confirmPassword: expect.any(String) },
    })
    const short = validateForm(setPasswordSchema, { newPassword: 'x', confirmPassword: 'x' })
    expect(short).toMatchObject({ success: false, errors: { newPassword: expect.any(String) } })
  })
})
