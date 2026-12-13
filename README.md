# Halcor

[![Listed on Agraris](https://agraris.xyz/badge.svg)](https://agraris.xyz/)

Halcor is an AI engineering studio. This repository is the source for **[halcor.tech](https://halcor.tech)**: the website, the public Halcor API and the free tools built on it.

- Website: https://halcor.tech
- API docs: https://halcor.tech/docs
- Changelog: https://halcor.tech/changelog (RSS: https://halcor.tech/changelog.xml)
- X: [@halcorHQ](https://x.com/halcorHQ)
- $HALC on Pons V2 (Robinhood Chain): `0x821582a216ecc20d4caec7caa04bf759ee2cf3c4`

## What's in it

| Part | Path | What it does |
|---|---|---|
| Website | `public/index.html` | Landing page with live demos for six solutions |
| Halcor API | `netlify/functions/api.mjs` | Chat API with free keys, daily limits and automatic model fallback |
| Docs | `public/docs.html` | API reference with curl, Python and JavaScript examples |
| Dashboard | `public/dashboard.html` | Usage for your API key, last 7 or 30 days |
| Status | `public/status.html` | Live status of the API and each model provider |
| Playground | `public/playground.html` | 8 agent templates you can run and copy as code |
| Project Scoper | `public/scope.html` | Describe a business problem, get a build plan (share link or PDF) |
| Halcor Tools | `public/tools.html` | Ask a document (checked quote), summarize with action items, extract to CSV |
| AI Readiness Check | `public/readiness.html` | Nine questions, a score out of 100 and next steps (runs in the browser) |
| Shared plans | `public/plan.html` | Share a build plan by link |
| ROI Calculator | `public/roi.html` | Hours and money saved, payback and 3-year return |
| Use cases | `public/use-cases.html` | 12 use cases across 6 industries |
| Insights | `public/insights/` | Guides on agents, RAG, pilots and private AI |

## API

Base URL: `https://halcor.tech/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/health` | none | Service info and configured providers |
| POST | `/keys` | none | Create a free API key from an email |
| POST | `/v1/chat` | Bearer key | Run a prompt (`system`, `input` or `messages`, `temperature`, `max_tokens`, `provider`) |
| GET | `/v1/usage` | Bearer key | Today's usage for the key |
| GET | `/v1/usage/history?days=7` | Bearer key | Daily usage, 1 to 30 days |
| POST | `/demo` | none | Fixed demo prompts used by the site and the Project Scoper |
| POST | `/tool` | none | Halcor Tools in the browser, 20 runs a day per network |
| POST | `/v1/tools/{ask,summarize,extract}` | key | Same tools as JSON, counted on the key's daily limit |
| POST | `/plans` | none | Save a build plan and get a share id |
| GET | `/plans/:id` | none | Read a shared plan |
| GET | `/status` | none | Provider status, cached for 5 minutes |

Example:

```bash
curl https://halcor.tech/api/v1/chat \
  -H "Authorization: Bearer $HALCOR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"system":"Summarize in one sentence.","input":"Halcor ships production AI."}'
```

### How it works

- **Providers:** Groq (open models) first, Google Gemini as backup. OpenAI and Anthropic are supported if keys are set.
- **Fallback:** if a model is busy or slow, the request moves to the next model or provider within a shared time budget.
- **Keys:** `kv_live_` + 32 characters. Only a SHA-256 hash is stored, never the key itself. One key per email.
- **Limits:** per key per day, per network for demos and shared plans. Counters reset at 00:00 UTC.
- **Storage:** Netlify Blobs for key hashes, usage counters, shared plans and the status cache. Prompts are not stored.

## Stack

- Static HTML, CSS and vanilla JavaScript, no framework
- Netlify Functions (Node, ES modules) and Netlify Blobs
- A small Python script builds the secondary pages from `src/*.part.html`

## Run your own copy

1. Deploy this folder to Netlify (publish dir `public`, functions in `netlify/functions`).
2. Set environment variables in Netlify (never commit them):
   - `GROQ_API_KEY`, `GEMINI_API_KEY` (and optionally `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`)
   - `ENABLED_PROVIDERS` (e.g. `groq,gemini`), `DEFAULT_PROVIDER`, `GROQ_MODEL`
   - Optional: `DAILY_LIMIT`, `DEMO_DAILY_LIMIT`, `PLAN_DAILY_LIMIT`, `KEY_MODE` (`auto` or `approval`), `ADMIN_TOKEN`
3. To rebuild the secondary pages after editing `src/`: `cd src && python3 build.py`

## Security

No secrets live in this repository. All provider keys and the admin token are environment variables on the host. Found an issue? Email **hello@halcor.tech**.

---

© 2026 Halcor. All rights reserved.
