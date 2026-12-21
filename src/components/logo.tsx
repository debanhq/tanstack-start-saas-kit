import { Link } from '@tanstack/react-router'
import { LayersIcon } from 'lucide-react'
import { siteConfig } from '@/lib/site'

export function Logo({ to = '/' }: { to?: '/' | '/dashboard' }) {
  return (
    <Link to={to} className="flex items-center gap-2 font-semibold">
      <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <LayersIcon className="size-4" />
      </span>
      <span>{siteConfig.name}</span>
    </Link>
  )
}
