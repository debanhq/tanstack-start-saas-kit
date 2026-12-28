import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    port: 3000,
    // Fail loudly when 3000 is taken: on any other port Better Auth rejects sign-in with
    // "Invalid origin" because BETTER_AUTH_URL no longer matches.
    strictPort: true,
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tailwindcss(),
    tanstackStart(),
    // Nitro produces a portable Node server in `.output/` and can target
    // Vercel, Netlify, Railway and more via the NITRO_PRESET env variable.
    // The plugins keep secrets out of the server's logs, and stop it at start-up on a missing or
    // development configuration.
    nitro({
      plugins: ['./src/server/redact-logs.ts', './src/server/startup-check.ts'],
      // No other site may show these pages in a frame (clickjacking). See docs/deployment.md.
      routeRules: {
        '/**': {
          headers: {
            'Content-Security-Policy': "frame-ancestors 'none'",
            'X-Frame-Options': 'DENY',
          },
        },
      },
    }),
    // React's Vite plugin must come after TanStack Start's plugin.
    viteReact(),
  ],
})
