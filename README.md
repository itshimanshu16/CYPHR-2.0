# Cypher 2.0

Cypher 2.0 is a community-driven Desi Hip Hop music discovery, audience rating, review and public discussion platform, with a creator discovery/collaboration-opportunity system and a DHH beef archive.

## Current status

**Gate 1 — Clean Application Foundation (scaffolded & verified locally).**

- The new application shell is built from scratch with React 19, TypeScript (strict), TanStack Start + TanStack Router, Tailwind CSS v4, Zod, Vitest, Playwright, and `@netlify/vite-plugin-tanstack-start`.
- Database, authentication, storage, catalogue, ratings, reviews, community, creator collaborations and beef archive are **not implemented yet** (starting in Gate 2).
- `references/legacy-cyphr/` is strictly read-only reference material and excluded from Git.

## Requirements

- Node.js `>=22.12.0` (verified locally on `v22.17.0`; note two transitive packages emit an `EBADENGINE` warning recommending `>=22.18.0`)
- `npm` `>=10.0.0` (verified locally on `11.10.1`; sole package manager)

## Local setup & commands

```powershell
npm install
copy .env.example .env.local   # optional for Gate 1; safe defaults apply
npm run dev
```

Available scripts:

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite + TanStack Start dev server (with local Netlify emulation) |
| `npm run build` | Build client (`dist/client`) and SSR server (`dist/server` + `.netlify/v1/functions/`) |
| `npm run preview` | Preview the built output |
| `npm run typecheck` | Run `tsc --noEmit` (strict TypeScript) |
| `npm run lint` | Run ESLint |
| `npm run format` | Format files with Prettier |
| `npm run format:check` | Verify Prettier formatting |
| `npm run test` | Run Vitest unit tests once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:e2e` | Run Playwright smoke tests (desktop Chrome & mobile Chrome; run `npx playwright install chromium` once first) |
| `npm run check` | Run `typecheck`, `lint`, `format:check`, `test`, and `build` |

## Routes (Gate 1 only)

- `/` — Foundation overview page (no fake catalogue data)
- `/health` — Minimal secret-free status check (`database: not configured` until Gate 2)

## Source of truth

- Product scope: [`docs/PRODUCT_VISION.md`](docs/PRODUCT_VISION.md)
- Engineering rules: [`docs/ENGINEERING_PLAYBOOK.md`](docs/ENGINEERING_PLAYBOOK.md)
- Always-on agent instructions: [`AGENTS.md`](AGENTS.md)
- Accepted stack & costs: [`docs/decisions/ADR-0001-STACK-AND-COSTS.md`](docs/decisions/ADR-0001-STACK-AND-COSTS.md)
- Current state: [`docs/PROJECT_STATUS.md`](docs/PROJECT_STATUS.md)
- Roadmap: [`docs/ROADMAP.md`](docs/ROADMAP.md)
