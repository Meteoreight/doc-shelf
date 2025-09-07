# Doc Shelf

English | [日本語](README.ja.md)

Doc Shelf is a simple, local‑first document management app scaffolded as a JavaScript monorepo. It ships with a Web UI (Next.js), a REST API (Fastify), and a SQLite database (Prisma) so you can run it with only Node.js and pnpm in a “Dev Lite” mode.

## Quick Start (Dev Lite)

Prerequisites:

- Node.js 20.11+ or 22.x
- pnpm 9+ (recommended via Corepack)

Steps:

1) Install pnpm (if needed)

```
corepack enable && corepack prepare pnpm@9 --activate
# or fallback: npm i -g pnpm
```

2) Install workspace dependencies

```
pnpm install
```

3) Initialize the SQLite database (first run only)

```
pnpm run db:migrate:sqlite
```

4) Start the Web and API in Dev Lite

```
pnpm run dev:lite
```

- Web UI: http://localhost:3000
- API: http://localhost:4000/health

## What’s Included

- Web: Next.js App Router, TypeScript, Tailwind (apps/web)
- API: Fastify with CORS and Zod validation (apps/api)
- DB: Prisma + SQLite schema (packages/db)

Repository layout:

```
apps/
  web/        # Next.js app router UI
  api/        # Fastify REST API
packages/
  db/         # Prisma schemas and migrations
```

## Environment

Dev Lite uses SQLite out of the box.

- File: packages/db/.env

```
DATABASE_URL="file:./devlite.db"
```

Optional variables:

- API: `API_PORT` (default 4000)
- Web: Next.js dev runs on port 3000 (set in script)

## Common Commands

- Install deps: `pnpm install`
- Generate Prisma client: `pnpm run db:generate:sqlite`
- Create/refresh DB schema: `pnpm run db:migrate:sqlite`
- Start Dev Lite: `pnpm run dev:lite`
- Stop servers: Ctrl+C in the terminal

## Using the App

The homepage links to four tabs (placeholders for now):

- Library: view and manage document libraries
- Document: document detail and actions
- Management: background tasks and ingestion controls
- Settings: provider keys and app preferences

Library search is implemented in Dev Lite as a fast substring match over chunk text (SQLite). It returns snippets around matches and simple scores.

## API Endpoints (Dev Lite)

- Health:

```
curl http://localhost:4000/health
# => { "ok": true }
```

- Provider echo (validates shape only):

```
curl -X POST http://localhost:4000/providers/test \
  -H 'Content-Type: application/json' \
  -d '{"baseUrl":"https://api.example.com","apiKey":"secret","model":"demo-model"}'
# => { "reachable": true, "model": "demo-model" }
```

- Library search:

Query params: `q` (required), `limit` (1–50, default 10), `offset` (0+, default 0), `documentId` (optional)

```
curl "http://localhost:4000/libraries/<libraryId>/search?q=hello&limit=5"
# => {
#   "total": 2,
#   "items": [
#     {
#       "id": "chunk_cuid",
#       "documentId": "doc_cuid",
#       "documentTitle": "Example Document",
#       "idx": 12,
#       "snippet": "…some context before hello some context after…",
#       "score": 0.5
#     }
#   ]
# }
```

Notes: SQLite substring search is case-sensitive by default. For fuzzy or large-scale search, consider Full Stack with Postgres/pgvector.

## Troubleshooting

- pnpm/Corepack permissions on macOS:
  - If `corepack enable` fails, try `npm i -g pnpm` or run your shell with permissions allowing Corepack to manage shims.
- Port already in use:
  - Web: edit `apps/web/package.json` dev script or run `pnpm -C apps/web dev -- -p 3001`.
  - API: set `API_PORT=4001 pnpm -C apps/api dev:lite` or export the env var before running.
- Prisma cannot find `DATABASE_URL`:
  - Ensure `packages/db/.env` exists and contains `DATABASE_URL="file:./devlite.db"`.
- Fresh DB during development:
  - Stop servers, delete `packages/db/devlite.db`, then run `pnpm run db:migrate:sqlite`.

## Roadmap

- Full Stack mode with PostgreSQL + pgvector, Redis, S3
- Background ingestion workers and OCR support
- Vector search and RAG over large libraries

## License

MIT — see LICENSE for details.
