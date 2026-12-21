import {
  CloudUploadIcon,
  DatabaseIcon,
  FlaskConicalIcon,
  KeyRoundIcon,
  LanguagesIcon,
  LayoutDashboardIcon,
  type LucideIcon,
  PaletteIcon,
} from 'lucide-react'
import { useTranslations } from 'use-intl'

const features = [
  { id: 'auth', icon: KeyRoundIcon },
  { id: 'database', icon: DatabaseIcon },
  { id: 'dashboard', icon: LayoutDashboardIcon },
  { id: 'ui', icon: PaletteIcon },
  { id: 'i18n', icon: LanguagesIcon },
  { id: 'tests', icon: FlaskConicalIcon },
  { id: 'deploy', icon: CloudUploadIcon },
] as const satisfies ReadonlyArray<{ id: string; icon: LucideIcon }>

export function Features() {
  const t = useTranslations('marketing.features')
  return (
    <section id="features" className="scroll-mt-16 border-t bg-muted/30">
      <div className="container mx-auto max-w-6xl px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-semibold text-3xl tracking-tight">{t('title')}</h2>
          <p className="mt-4 text-muted-foreground">{t('subtitle')}</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ id, icon: Icon }) => (
            <div key={id} className="rounded-xl border bg-card p-6">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 font-medium">{t(`items.${id}.title`)}</h3>
              <p className="mt-2 text-muted-foreground text-sm">{t(`items.${id}.description`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
