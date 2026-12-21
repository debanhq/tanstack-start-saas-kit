# CLAUDE.md

@AGENTS.md

## Notes for Claude Code

- The project instructions above (AGENTS.md) are the single source of truth; keep them
  up to date when you change conventions, scripts or layout.
- `npm run dev` hot-reloads; you rarely need to restart it. After adding or moving a route
  file, the dev server regenerates `src/routeTree.gen.ts`. Run `npm run build` if you need it
  regenerated without the dev server (e.g. before `npm run typecheck`).
- Use `npm run lint:fix` instead of fixing formatting by hand.
