import { CheckIcon } from 'lucide-react'
import { useMessages, useTranslations } from 'use-intl'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { type PricingPlan, pricingPlans } from '@/lib/site'
import { cn } from '@/lib/utils'

function PlanCard({ plan }: { plan: PricingPlan }) {
  const t = useTranslations('marketing.editions')
  // Plan copy is read as data: feature lists are objects so every locale is checked key by key.
  const copy = useMessages().marketing.editions.plans[plan.id]
  return (
    <Card className={cn('flex flex-col', plan.highlighted && 'border-primary ring-1 ring-primary')}>
      <CardHeader>
        <CardTitle className="text-lg">{copy.name}</CardTitle>
        <CardDescription>{copy.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-4xl tracking-tight">{plan.price}</span>
          {plan.compareAtPrice ? (
            <span className="text-muted-foreground line-through">{plan.compareAtPrice}</span>
          ) : null}
        </div>
        <p className="mt-1 text-muted-foreground text-sm">{copy.cadence}</p>
        {plan.earlyBird ? (
          <p className="mt-1 font-medium text-primary text-sm">{t('earlyBird')}</p>
        ) : null}
        <ul className="mt-6 space-y-2 text-sm">
          {Object.entries(copy.features).map(([key, feature]) => (
            <li key={key} className="flex gap-2">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button className="w-full" variant={plan.highlighted ? 'default' : 'outline'} asChild>
          <a href={plan.href} target="_blank" rel="noreferrer">
            {copy.cta}
          </a>
        </Button>
      </CardFooter>
    </Card>
  )
}

export function Pricing() {
  const t = useTranslations('marketing.editions')
  return (
    <section id="editions" className="container mx-auto max-w-6xl scroll-mt-16 px-4 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-semibold text-3xl tracking-tight">{t('title')}</h2>
        <p className="mt-4 text-muted-foreground">{t('subtitle')}</p>
        <p className="mt-2 text-muted-foreground text-xs">{t('checkoutNote')}</p>
      </div>
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {pricingPlans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </div>
    </section>
  )
}
