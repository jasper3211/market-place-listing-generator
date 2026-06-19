# AI Marketplace Listing Generator

A single-page Next.js app that turns raw product details into a publish-ready
marketplace listing in one click. The seller fills a form, picks a marketplace and
tone, hits **Generate**, and gets a structured listing (title, description, selling
points) they can regenerate or copy.

Implements the spec in [`spec.md`](./spec.md) (AC-1 … AC-17).

## Stack

Next.js 15 (App Router) · React 19 · TypeScript 5 (strict) · Tailwind CSS 4 ·
any OpenAI-compatible LLM (defaults to **Groq**, free). The API key is read
**server-side only**.

## Setup

The app uses the OpenAI SDK pointed at any OpenAI-compatible endpoint, so you can
use a free provider. Default is **Groq** (no paid OpenAI key needed):

```bash
npm install
cp .env.example .env.local   # then add your key (below)
npm run dev                  # http://localhost:3000
```

**An API key is required.** The AI endpoints call a real model — there is no mock
fallback. Without a key configured, the endpoints return a `503` error
("AI is not configured…"); in development the response also includes a `detail`
field with the specific cause for debugging. **Restart the dev server** after
editing `.env.local`.

Get a free key at <https://console.groq.com/keys>, then in `.env.local`:

```
OPENAI_API_KEY=gsk_...        # your free Groq key
# OPENAI_BASE_URL=https://api.groq.com/openai/v1   # default
# OPENAI_MODEL=llama-3.3-70b-versatile             # default
```

### Switching provider

Override `OPENAI_BASE_URL` + `OPENAI_MODEL` (no code change). See `.env.example`
for ready-made blocks for OpenAI, OpenRouter (free models), and Ollama (local,
no key).

## Scripts

| Command | Purpose |
| :-- | :-- |
| `npm run dev` | Local dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run typecheck` | `tsc --noEmit` |

## Architecture

```
app/page.tsx (client)
  └─ components/listing-form.tsx  ── react-hook-form + zod (shared schema)
  └─ components/listing-preview.tsx ── render + copy + regenerate
  └─ hooks/use-listing-generator.ts ── fetch state (loading/error/result)
        │  POST /api/generate-listing
        ▼
app/api/generate-listing/route.ts (server)
  └─ validate body (zod) → 400 on bad input (no OpenAI call)
  └─ lib/prompts.ts  builds tone + marketplace prompt
  └─ lib/openai.ts   server-only OpenAI call, structured JSON output
        │  { title, description, sellingPoints[] }
        ▼
back to the preview
```

`types/listing.ts` holds the one zod schema shared by client validation and the
server route, plus the marketplace/tone option lists.

## Spec coverage

- **Input/validation** (AC-1…AC-5): form fields, marketplace + tone selectors with
  defaults, inline errors, numeric non-negative price.
- **Generation** (AC-6…AC-10): POST contract, server-side validation (400),
  structured 200 response with ≥3 selling points, tone/marketplace in the prompt,
  loading state + disabled button.
- **Output** (AC-11…AC-13): readable preview, regenerate, copy-to-clipboard.
- **Errors/security** (AC-14…AC-15): friendly error + retry, key never in the client
  bundle (only `NEXT_PUBLIC_*` vars are inlined; there are none).
- **Non-functional** (AC-16…AC-17): 25s client timeout (under 15s p95 target),
  responsive layout (single column on mobile, two columns from `lg`).
- **AI enhancements** (AC-18…AC-25): product **image upload** (JPG/PNG/WEBP ≤4 MB)
  with preview + remove; **Generate Description from Image** via server-side vision
  (`/api/describe-image`, `OPENAI_VISION_MODEL`); **Improve Description with AI**
  (`/api/improve-description`) rewrites for the chosen marketplace, tone, condition,
  and price, and returns an "Improvements Made" summary. Both have loading/disabled
  states and surface real server errors (with a dev-only `detail` for debugging).
