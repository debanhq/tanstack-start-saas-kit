import { ArrowUpRightIcon } from 'lucide-react'
import { useTranslations } from 'use-intl'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

/** Dashboard card that links to the Pro edition. Safe to delete: see docs/trimming.md. */
export function ProUpsell() {
  const t = useTranslations('overview')
  return (
    <Card className="border-dashed">
      <CardHeader>
        <CardTitle>{t('proTitle')}</CardTitle>
        <CardDescription>{t('proDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" asChild>
          <a href="/#editions">
            {t('proLink')} <ArrowUpRightIcon />
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}
