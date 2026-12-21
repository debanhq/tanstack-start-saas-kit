import { describe, expect, it } from 'vitest'
import { formatDate, getInitials } from '@/lib/format'

describe('getInitials', () => {
  it.each([
    ['Ada Lovelace', 'AL'],
    ['ada', 'A'],
    ['Grace Brewster Hopper', 'GH'],
    ['ada.lovelace@example.com', 'AL'],
    ['   ', '?'],
  ])('%s -> %s', (input, expected) => {
    expect(getInitials(input)).toBe(expected)
  })
})

describe('formatDate', () => {
  it('formats ISO strings and dates the same way', () => {
    const iso = '2026-03-14T12:00:00.000Z'
    expect(formatDate(iso)).toBe(formatDate(new Date(iso)))
    expect(formatDate(iso)).toMatch(/2026/)
  })
})
