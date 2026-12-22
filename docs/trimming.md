# Trimming the kit for a side project

The free kit ships with a marketing landing page and English + Simplified Chinese. If your project
needs neither, remove them as below. The two sections are independent: do either or both, in any
order. Commands are for bash/zsh, run from the repo root.

Afterwards run:

```bash
npm run lint:fix && npm run typecheck && npm test
npm run test:e2e   # needs the Playwright browser, see the README
```

Then update `AGENTS.md`, so that coding agents stop expecting the files you removed.

## Remove the landing page

`/` will redirect to the dashboard, which sends signed-out visitors to `/login`.

1. Delete the landing page, the Pro card on the dashboard, their tests and the README screenshot
   tooling:

   ```bash
   rm -r src/components/marketing scripts/screenshots docs/screenshots
   rm src/components/app/pro-upsell.tsx playwright.screenshots.config.ts
   rm tests/e2e/landing*.spec.ts tests/unit/site.test.ts
   ```

2. Replace the whole of `src/routes/index.tsx` with:

   ```tsx
   import { createFileRoute, redirect } from '@tanstack/react-router'

   export const Route = createFileRoute('/')({
     beforeLoad: () => {
       throw redirect({ to: '/dashboard' })
     },
   })
   ```

3. In `src/routes/_app/dashboard.tsx`, delete the `ProUpsell` import and the `<ProUpsell />` line.
4. In `src/lib/site.ts`, delete `links`, the `PricingPlan` type and `pricingPlans`. Keep
   `siteConfig.name` and set it to your product's name.
5. In `src/lib/i18n/messages/en.ts` (and `zh.ts`, if you keep Chinese), delete the whole
   `marketing` block and the `proTitle`, `proDescription` and `proLink` keys under `overview`.
   Rewrite `meta.tagline` and `meta.description`: they are your page title and description.
6. In `package.json`, delete the `screenshots` script.
7. Replace `README.md` with your own (it links to the deleted screenshots).

The language switcher stays in the signed-in header. The sign-in and sign-up pages have none, so
signed-out visitors get the language of their browser.

## Remove Chinese (English only)

1. Delete the Chinese messages and the tests that exercise two languages:

   ```bash
   rm src/lib/i18n/messages/zh.ts tests/unit/locale.test.ts
   rm tests/e2e/*locale.spec.ts
   ```

2. In `src/lib/i18n/config.ts`, set `LOCALES = ['en'] as const` and delete the `zh:` lines from
   `LOCALE_LABELS` and `LOCALE_TAGS`.
3. In `src/lib/i18n/messages/index.ts`, delete the `zh` import and take `zh` out of
   `messagesByLocale`.

The language switcher hides itself when only one locale is left, so no component needs editing.

This keeps the translation layer: components still call `useTranslations()` and all UI text lives
in `messages/en.ts`. Removing `use-intl` altogether means editing every component that uses it
(about 25 files under `src/`); this guide does not cover that.
