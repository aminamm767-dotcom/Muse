# Civil News Hub

A civil engineering news hub for students. It fetches real news from 7 verified RSS feeds (see `SOURCES.md`), ranks the most important stories with an optional AI Director, explains them in simple English, and builds a daily briefing.

- **Stack:** Next.js (TypeScript, App Router) + Tailwind CSS. No database — a JSON file store in `data/store.json`.
- **No login, no accounts, no payments, no dark mode.**

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start        # production, after build
```

## Environment variables

Copy `.env.example` to `.env` and fill in the values you need:

```bash
cp .env.example .env
```

| Variable | What it is |
|---|---|
| `AI_PROVIDER` | `anthropic` or `openai` (leave empty to run without AI) |
| `AI_MODEL` | The exact provider-supported model ID to use (see warning below) |
| `ANTHROPIC_API_KEY` | Your Anthropic API key (only if `AI_PROVIDER=anthropic`) |
| `OPENAI_API_KEY` | Your OpenAI API key (only if `AI_PROVIDER=openai`) |
| `DIRECTOR_SECRET` | A secret you invent; required to call `POST /api/ai/director` (header `x-director-secret` or JSON body `secret`) |

**Model-name warning:** "Claude Opus 5.5" and "GPT-6 Astra" are user-supplied, unverified names — they are NOT known provider model IDs. Put the exact provider-supported model ID in `AI_MODEL` (for example, copy it from your provider's dashboard / model list). `AI_MODEL` is passed through exactly as set; the app never hardcodes or invents a model ID. If `AI_MODEL` is empty or no key is set, the AI Director refuses with a clear error and the app runs in non-AI mode.

**Without an API key:** the app still works. The home page shows a banner — "AI Director is paused — add your API key in .env to enable AI summaries." — article summaries show "AI summary not available yet", and the AI endpoints return a graceful fallback built only from real article titles/descriptions, clearly labelled as non-AI (HTTP 503 with a `fallback` payload). The app never fakes an AI summary.

## Cron — fetch the news every 30 minutes

`GET /api/cron/fetch` fetches all 7 feeds into `data/store.json` and, if an AI key is set, runs the AI Director afterwards (max 20 articles/run, summaries cached 24h).

**Vercel Cron** — create `vercel.json` in the project root:

```json
{
  "crons": [
    { "path": "/api/cron/fetch", "schedule": "*/30 * * * *" }
  ]
}
```

Then deploy to Vercel. (Vercel Cron is available on paid plans; on the Hobby plan the minimum schedule is once per day.)

**System cron (any Linux server / VPS)** — fetch every 30 minutes with curl:

```cron
*/30 * * * * curl -fsS https://YOUR-DOMAIN/api/cron/fetch >/dev/null 2>&1
```

Replace `YOUR-DOMAIN` with your real domain. No secret is needed for `/api/cron/fetch`.

## API routes

| Route | Method | Description |
|---|---|---|
| `/api/news` | GET | List articles. Query: `?topic=<slug>&search=<text>&date=today\|7d\|30d&sort=newest\|important` |
| `/api/news/[id]` | GET | One article |
| `/api/ai/summarise` | POST | `{ articleId }` — simple-English summary + 5 key points (cached 24h) |
| `/api/ai/research` | POST | `{ articleId }` — simple explanation, key points, terms, why it matters; saved to the Research library |
| `/api/ai/director` | POST | Requires `DIRECTOR_SECRET` (header `x-director-secret` or body `secret`); 401 otherwise. Ranks the 10 most important last-24h stories and builds the daily briefing |
| `/api/briefing` | GET | Latest daily briefing (5 stories) |
| `/api/ideas` | GET | Stored ideas (or template ideas from real stories when AI is off) |
| `/api/ideas` | POST | Generate 5 new ideas |
| `/api/cron/fetch` | GET | Fetch all feeds + optionally run the Director |

All routes return clear JSON errors and never return an API key.

## Data

- `data/store.json` — articles, briefings, research, ideas, AI summary cache, AI call counter. It is git-ignored; the app never crashes if it is missing or empty.
- Bookmarks are stored in the browser's `localStorage` only.
