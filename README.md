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

## Free AI — no paid key needed

The AI Director works **without a paid key**. Pick one option:

| Option | Setup | Key needed? | What is free (verified 2026-12-09) |
|---|---|---|---|
| **1. Pollinations — zero setup (default)** | `AI_PROVIDER=free` and nothing else | **No** | No key, no signup. Free tier: 100 replies a day per IP, resets 00:00 UTC. Verified live 2026-12-09: `GET https://text.pollinations.ai/models` returns the model list, and `POST https://text.pollinations.ai/openai` returned HTTP 200 — but the same day the API also returned HTTP 402 "Free limit reached: 100 replies a day per IP" when the shared-IP limit was exhausted. So it works, but it is **not reliable as the only provider**: if the limit is hit, the app shows a clear error and falls back to the labelled non-AI summary. Get a free key to raise the limit at https://enter.pollinations.ai/ (optional, put it in `POLLINATIONS_API_KEY`). |
| **2. Google Gemini — recommended free key** | `AI_PROVIDER=gemini`, `AI_MODEL=gemini-3.8-flash`, `GOOGLE_API_KEY=<your free key>` | Yes — free | Official pricing page https://ai.google.dev/gemini-api/docs/pricing lists `gemini-3.8-flash` and `gemini-3.6-flash` as "Free of charge" on the free tier (free input & output tokens, no card, no billing account). Exact per-project rate limits (requests/minute, requests/day) are shown in Google AI Studio, not in the public table. Get a key at https://aistudio.google.com/api-keys. Free-tier content may be used to improve Google's products. |
| **3. Groq — fast free key** | `AI_PROVIDER=groq`, `AI_MODEL=openai/gpt-oss-120b`, `GROQ_API_KEY=<your free key>` | Yes — free | Free plan, no credit card. Groq's official rate-limits page https://console.groq.com/docs/rate-limits (2026-12-09) lists `openai/gpt-oss-120b` at 30 requests/min, 1,000 requests/day, 8,000 tokens/min, 200,000 tokens/day (the page says the table shows Developer-plan base limits — your exact free-plan limits are shown in your Groq account). Get a key at https://console.groq.com/keys. |
| **4. Anthropic / OpenAI (paid)** | `AI_PROVIDER=anthropic` or `openai`, `AI_MODEL=<exact model ID>`, matching key | Yes — paid | No free tier is claimed here. Use only if you already pay for one. |

Other free options, **not built in** (unverified, so not claimed as working): OpenRouter has `:free` models (e.g. `openrouter/free`) with a reported 20 requests/min and 50 requests/day limit before buying credits — that limit comes from third-party summaries, not an official page I could verify, so it is **unverified** and not implemented. Hugging Face Inference has a free tier, but its model endpoints and limits were not verified live, so it is also **unverified** and not implemented.

### Exact `.env` lines to copy

Zero setup (Pollinations, no key):

```bash
AI_PROVIDER=free
```

Recommended free key (Gemini):

```bash
AI_PROVIDER=gemini
AI_MODEL=gemini-3.8-flash
GOOGLE_API_KEY=
```

Or Groq:

```bash
AI_PROVIDER=groq
AI_MODEL=openai/gpt-oss-120b
GROQ_API_KEY=
```

### ⚠️ Never put a real API key in the public repo

**No real API key is ever committed.** Keys go only in your own local `.env` file, which is git-ignored and never uploaded. A key pasted into code, a comment, the README, or `.env.example` in a public repo gets scraped by bots within minutes, abused, and revoked — and may break the provider's terms. That is why this repo contains **no key at all**: Pollinations needs no key, and Gemini/Groq keys are yours alone, created free in a few minutes at the links above, and kept in your local `.env`. If you ever paste a key into a file by mistake, delete it from the file, rotate (revoke) it at the provider, and never push it.

## Environment variables

Copy `.env.example` to `.env` and fill in the values you need:

```bash
cp .env.example .env
```

| Variable | What it is |
|---|---|
| `AI_PROVIDER` | `free` (Pollinations, no key) · `pollinations` · `gemini` · `groq` · `anthropic` · `openai` (leave empty to run without AI) |
| `AI_MODEL` | The exact provider-supported model ID to use (see warning below). For `free`/`pollinations` it is optional and defaults to `openai` (verified alias, see below). |
| `ANTHROPIC_API_KEY` | Your Anthropic API key (only if `AI_PROVIDER=anthropic`) |
| `OPENAI_API_KEY` | Your OpenAI API key (only if `AI_PROVIDER=openai`) |
| `GOOGLE_API_KEY` / `GEMINI_API_KEY` | Your free Google Gemini API key (only if `AI_PROVIDER=gemini`; either name works) |
| `GROQ_API_KEY` | Your free Groq API key (only if `AI_PROVIDER=groq`) |
| `POLLINATIONS_API_KEY` | Optional Pollinations key to raise the free limit (only if `AI_PROVIDER=free`/`pollinations`) |
| `DIRECTOR_SECRET` | A secret you invent; required to call `POST /api/ai/director` (header `x-director-secret` or JSON body `secret`) |

**Model-name warning:** "Claude Opus 5.5" and "GPT-6 Astra" are user-supplied, unverified names — they are NOT known provider model IDs. Put the exact provider-supported model ID in `AI_MODEL` (for example, copy it from your provider's dashboard / model list). `AI_MODEL` is passed through exactly as set; the app never hardcodes or invents a model ID — except Pollinations, where the default `openai` is the alias listed by the live `GET https://text.pollinations.ai/models` response on 2026-12-09. Verified free-tier model IDs: Gemini `gemini-3.8-flash` (official pricing page, "Free of charge"), Groq `openai/gpt-oss-120b` (official rate-limits page). If `AI_MODEL` is empty (except Pollinations) or no key is set, the AI Director refuses with a clear error and the app runs in non-AI mode.

**Without any AI configured:** the app still works. The home page shows a banner — "AI Director is paused — add your API key in .env to enable AI summaries." — article summaries show "AI summary not available yet", and the AI endpoints return a graceful fallback built only from real article titles/descriptions, clearly labelled as non-AI (HTTP 503 with a `fallback` payload). The app never fakes an AI summary. With `AI_PROVIDER=free`, the paused banner is replaced by a blue banner saying the AI is running on the free Pollinations provider, with its 100-replies-a-day limit noted.

## Cron — fetch the news every 30 minutes

`GET /api/cron/fetch` fetches all 7 feeds into `data/store.json` and, if AI is enabled, runs the AI Director afterwards (max 20 articles/run, summaries cached 24h).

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
