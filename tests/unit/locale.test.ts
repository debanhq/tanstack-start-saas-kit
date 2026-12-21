import { describe, expect, it } from 'vitest'
import { LOCALES, readCookie, resolveLocale } from '@/lib/i18n/config'
import { messagesByLocale } from '@/lib/i18n/messages'

function keys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix]
  return Object.entries(value).flatMap(([key, child]) =>
    keys(child, prefix ? `${prefix}.${key}` : key),
  )
}

describe('locale resolution', () => {
  it('prefers the cookie', () => {
    expect(resolveLocale({ cookie: 'a=1; locale=zh', acceptLanguage: 'en-US' })).toBe('zh')
  })

  it('falls back to the best Accept-Language match', () => {
    expect(resolveLocale({ acceptLanguage: 'fr-FR,zh-CN;q=0.8,en;q=0.5' })).toBe('zh')
    expect(resolveLocale({ acceptLanguage: 'en;q=0.4, zh-TW;q=0.9' })).toBe('zh')
  })

  it('ignores unsupported values and defaults to English', () => {
    expect(resolveLocale({ cookie: 'locale=xx', acceptLanguage: 'de' })).toBe('en')
    expect(resolveLocale({})).toBe('en')
  })

  it('reads encoded cookies', () => {
    expect(readCookie('x=1; name=a%20b', 'name')).toBe('a b')
    expect(readCookie(null, 'name')).toBeUndefined()
  })
})

describe('message catalogues', () => {
  it('have the same keys in every locale', () => {
    const reference = keys(messagesByLocale.en).sort()
    for (const locale of LOCALES) {
      expect(keys(messagesByLocale[locale]).sort()).toEqual(reference)
    }
  })

  it('have no empty strings', () => {
    for (const locale of LOCALES) {
      for (const key of keys(messagesByLocale[locale])) {
        const value = key
          .split('.')
          .reduce<unknown>(
            (node, part) => (node as Record<string, unknown>)[part],
            messagesByLocale[locale],
          )
        expect(value, `${locale}:${key}`).not.toBe('')
      }
    }
  })
})

describe('shared namespaces', () => {
  // Pro adds its own namespaces next to these; keep the two sets disjoint.
  const proNamespaces = [
    'common',
    'errors',
    'roles',
    'nav',
    'onboarding',
    'dashboard',
    'projects',
  ].concat(['members', 'invitation', 'billing', 'audit', 'orgSettings', 'admin', 'email'])

  it('do not reuse names reserved by the Pro edition', () => {
    for (const namespace of Object.keys(messagesByLocale.en)) {
      expect(proNamespaces).not.toContain(namespace)
    }
  })

  it('translate every screen into Chinese rather than copying English', () => {
    expect(messagesByLocale.zh.auth.signInTitle).not.toBe(messagesByLocale.en.auth.signInTitle)
    expect(messagesByLocale.zh.account.title).toBe('设置')
    expect(messagesByLocale.zh.overview.welcome).toContain('{name}')
  })
})
