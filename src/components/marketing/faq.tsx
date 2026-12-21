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
    question: 'What does Pro add?',
    answer:
      'Organizations with owner/admin/member roles, email invitations, Stripe per-seat and usage billing with idempotent webhooks and a customer portal (Polar as an optional backend), an audit log, a super-admin console, React Email templates, i18n (English and Simplified Chinese), Postgres (Neon) next to SQLite, Docker and Cloudflare Workers build configs, and a full E2E suite.',
  },
  {
    question: 'How do I get the Pro code after buying?',
    answer:
      'Checkout runs on Polar (the seller shown is "Deban", the Polar account of Mvoties). Right after payment Polar grants your GitHub account read access to the private Pro repository. It is a one-time payment with a perpetual license, and you get updates for as long as the kit is maintained.',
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
