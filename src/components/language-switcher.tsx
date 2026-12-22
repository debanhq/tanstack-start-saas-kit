import { useRouter } from '@tanstack/react-router'
import { LanguagesIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'use-intl'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { isLocale, LOCALE_LABELS, LOCALES } from '@/lib/i18n/config'
import { rememberLocale } from '@/lib/i18n/locale-state'
import { setLocale } from '@/server/i18n.functions'

export function LanguageSwitcher() {
  const t = useTranslations('ui')
  const locale = useLocale()
  const router = useRouter()

  async function change(value: string) {
    if (!isLocale(value) || value === locale) return
    await setLocale({ data: { locale: value } })
    rememberLocale(value)
    document.documentElement.lang = value
    document.documentElement.dataset.locale = value
    await router.invalidate()
  }

  // Nothing to switch between once only one locale is left.
  if (LOCALES.length < 2) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('language')}>
          <LanguagesIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={locale} onValueChange={(value) => void change(value)}>
          {LOCALES.map((code) => (
            <DropdownMenuRadioItem key={code} value={code} lang={code}>
              {LOCALE_LABELS[code]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
