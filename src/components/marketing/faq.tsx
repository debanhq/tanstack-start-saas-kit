import { useTranslations } from 'use-intl'

const faqIds = ['license', 'database', 'oauth', 'pro', 'access'] as const

export function Faq() {
  const t = useTranslations('marketing.faq')
  return (
    <section id="faq" className="scroll-mt-16 border-t bg-muted/30">
      <div className="container mx-auto max-w-3xl px-4 py-20">
        <h2 className="text-center font-semibold text-3xl tracking-tight">{t('title')}</h2>
        <div className="mt-10 divide-y rounded-xl border bg-card">
          {faqIds.map((id) => (
            <details key={id} className="group p-5">
              <summary className="cursor-pointer list-none font-medium marker:hidden">
                {t(`items.${id}.question`)}
              </summary>
              <p className="mt-3 text-muted-foreground text-sm">{t(`items.${id}.answer`)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
