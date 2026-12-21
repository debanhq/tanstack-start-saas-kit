import { createFileRoute } from '@tanstack/react-router'
import { Faq } from '@/components/marketing/faq'
import { Features } from '@/components/marketing/features'
import { Hero } from '@/components/marketing/hero'
import { Pricing } from '@/components/marketing/pricing'
import { SiteFooter } from '@/components/marketing/site-footer'
import { SiteHeader } from '@/components/marketing/site-header'
import { getSession } from '@/server/session.functions'

export const Route = createFileRoute('/')({
  loader: async () => {
    const session = await getSession()
    return { isSignedIn: session !== null }
  },
  component: LandingPage,
})

function LandingPage() {
  const { isSignedIn } = Route.useLoaderData()

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader isSignedIn={isSignedIn} />
      <main className="flex-1">
        <Hero />
        <Features />
        <Pricing />
        <Faq />
      </main>
      <SiteFooter />
    </div>
  )
}
