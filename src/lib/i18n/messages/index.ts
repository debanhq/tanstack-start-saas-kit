import type { Locale } from '../config'
import en from './en'
import zh from './zh'

/**
 * The message catalogue for every locale. This is the single composition point: an edition
 * that adds screens (e.g. Pro) spreads its own namespaces in here, so `Messages` and the
 * `use-intl` types cover both. Namespaces must not collide (see the list in `./en.ts`).
 */
export const messagesByLocale = { en, zh } satisfies Record<Locale, typeof en>

export type Messages = typeof en
