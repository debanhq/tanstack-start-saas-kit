const faqs = [
  {
    question: 'Is the free version really free for commercial use?',
    answer:
      'Yes. It is MIT licensed: use it for client work, commercial products or anything else. Attribution is appreciated but not required.',
  },
  {
    question: 'Which database does it use?',
    answer:
      'SQLite through the libSQL driver. Locally that is a file, so there is nothing to install. In production point DATABASE_URL at Turso or a persistent volume.',
  },
  {
    question: 'Do I need GitHub or Google OAuth apps to get started?',
    answer:
      'No. Email and password works out of the box. Add OAuth credentials to your .env when you are ready and the buttons appear automatically.',
  },
  {
    question: 'What will Pro add?',
    answer:
      'Pro is coming soon (watch this repo for the release). It will add organizations with RBAC, invitations, Stripe per-seat and usage billing with idempotent webhooks and a customer portal, audit logs, an admin console, email templates, i18n and Cloudflare Workers + Docker deploys.',
  },
]

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 border-t bg-muted/30">
      <div className="container mx-auto max-w-3xl px-4 py-20">
        <h2 className="text-center font-semibold text-3xl tracking-tight">FAQ</h2>
        <div className="mt-10 divide-y rounded-xl border bg-card">
          {faqs.map((faq) => (
            <details key={faq.question} className="group p-5">
              <summary className="cursor-pointer list-none font-medium marker:hidden">
                {faq.question}
              </summary>
              <p className="mt-3 text-muted-foreground text-sm">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
