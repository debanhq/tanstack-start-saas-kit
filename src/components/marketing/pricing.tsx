import { CheckIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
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
  return (
    <Card className={cn('flex flex-col', plan.highlighted && 'border-primary ring-1 ring-primary')}>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-lg">{plan.name}</CardTitle>
          {plan.highlighted ? <Badge>Early-bird</Badge> : null}
        </div>
        <CardDescription>{plan.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-4xl tracking-tight">{plan.price}</span>
          {plan.compareAtPrice ? (
            <span className="text-muted-foreground line-through">{plan.compareAtPrice}</span>
          ) : null}
        </div>
        <p className="mt-1 text-muted-foreground text-sm">{plan.cadence}</p>
        <ul className="mt-6 space-y-2 text-sm">
          {plan.features.map((feature) => (
            <li key={feature} className="flex gap-2">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button className="w-full" variant={plan.highlighted ? 'default' : 'outline'} asChild>
          <a href={plan.cta.href} target="_blank" rel="noreferrer">
            {plan.cta.label}
          </a>
        </Button>
      </CardFooter>
    </Card>
  )
}

export function Pricing() {
  return (
    <section id="pricing" className="container mx-auto max-w-6xl scroll-mt-16 px-4 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-semibold text-3xl tracking-tight">
          Start free. Upgrade when you go B2B.
        </h2>
        <p className="mt-4 text-muted-foreground">
          The free kit is a complete single-tenant app. Pro adds the multi-tenant plumbing B2B
          customers expect.
        </p>
      </div>
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {pricingPlans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </div>
    </section>
  )
}
