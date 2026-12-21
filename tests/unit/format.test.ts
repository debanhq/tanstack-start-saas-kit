import { describe, expect, it } from 'vitest'
import { getInitials } from '@/lib/format'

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
