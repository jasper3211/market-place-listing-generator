# Day 5 — MCP & Agent Skills

Project: **AI Marketplace Listing Generator** (Next.js 15 + Supabase auth).

---

## 1. MCP sketch — Supabase MCP

**What:** Wire the [Supabase MCP server](https://github.com/supabase-community/supabase-mcp)
into Claude Code, scoped to this project's Supabase instance (read-only by
default).

**What it unlocks that the AI can't do today:** the app already persists saved
listings to a Supabase `listings` table (see
[`supabase/migrations/0001_listings.sql`](./supabase/migrations/0001_listings.sql)
and [`app/api/listings/route.ts`](./app/api/listings/route.ts)). Today, to debug a
data issue I'd hand-write SQL, paste schema into chat, and copy results back. With
the Supabase MCP the agent can directly:

- Inspect live schema + RLS policies and check they match the migration.
- Query real rows to reproduce a bug ("why did this listing save with an empty
  title?") without me round-tripping `psql` output.
- Diff applied migrations vs. the repo's `migrations/` to catch drift.

**Config sketch** (`.claude/settings.json` → `mcpServers`):

```jsonc
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": ["-y", "@supabase/mcp-server-supabase@latest", "--read-only",
               "--project-ref=<PROJECT_REF>"],
      "env": { "SUPABASE_ACCESS_TOKEN": "<PAT>" }
    }
  }
}
```

**Guardrails:** `--read-only` flag, a scoped personal access token (not the service
role key), never committed — token lives in the environment, mirroring the
"server-side keys only" rule the app already follows (AC-15/AC-21).

---

## 2. Agent Skill proposal — `listing-spec-audit`

| | |
| :-- | :-- |
| **Name** | `listing-spec-audit` |
| **Trigger** | "audit spec coverage", "check AC coverage", "what's untested", DoD sign-off |
| **Automates** | Tracing every `AC-n` in `spec.md` to its implementing code *and* its tests |
| **Output** | A coverage matrix (`Covered` / `Code-only` / `Missing`) with `file:line` evidence + a gaps list |

**Why this project:** the spec has 25 acceptance criteria and the code is tagged
with `AC-n` comments, but "tagged" ≠ "tested." Before a release I want one command
that tells me, with evidence, which ACs ship without an automated test. Drafted
end-to-end at
[`.claude/skills/listing-spec-audit/SKILL.md`](./.claude/skills/listing-spec-audit/SKILL.md).

---

## 3. Wired up + applied to a real task

I drafted the skill and **ran it against the live codebase**. Method (per the skill):
harvest `AC-n` tags from `app/ components/ hooks/ lib/ types/`, harvest tags from
`tests/`, then read the untagged ACs' likely owner files to confirm
implementation before ruling.

### Coverage matrix (25 ACs)

| AC | Intent | Code (file:line) | Test | Status |
| :-- | :-- | :-- | :-- | :-- |
| AC-1 | Form fields name/desc/condition/price | types/listing.ts:23,37 | listing-schema | ✅ Covered |
| AC-2 | Marketplace selector (3, default FB) | types/listing.ts:9 | — | 🟡 Code-only |
| AC-3 | Tone selector (4, default Professional) | types/listing.ts:18 | — | 🟡 Code-only |
| AC-4 | Missing required → inline error, no API call | types/listing.ts:6 | listing-schema | ✅ Covered |
| AC-5 | Price non-negative number | types/listing.ts:38 | listing-schema | ✅ Covered |
| AC-6 | Generate → POST /api/generate-listing | app/api/generate-listing/route.ts:12 | — | 🟡 Code-only |
| AC-7 | Server validates body → 400, no AI call | app/api/generate-listing/route.ts:12 | listing-schema | ✅ Covered |
| AC-8 | 200 with title/desc/≥3 selling points | types/listing.ts:61; lib/openai.ts:87 | listing-schema | ✅ Covered |
| AC-9 | Copy reflects tone + marketplace | lib/prompts.ts:5 | prompts | ✅ Covered |
| AC-10 | Loading indicator + disabled Generate | listing-form.tsx:387; use-listing-generator.ts:44 | — | 🟡 Code-only |
| AC-11 | Preview renders title/desc/points | listing-preview.tsx:112 | — | 🟡 Code-only |
| AC-12 | Regenerate re-runs same inputs | use-listing-generator.ts:58 | — | 🟡 Code-only |
| AC-13 | Copy to clipboard (full listing) | listing-preview.tsx:17 | — | 🟡 Code-only |
| AC-14 | Friendly error + retry on AI failure | lib/api-errors.ts:6; lib/openai.ts:55 | api-errors | ✅ Covered |
| AC-15 | API key server-only, never in bundle | lib/openai.ts:23; lib/api-errors.ts:11 | api-errors | ✅ Covered |
| AC-16 | Generation ≤ 15s p95 | lib/openai.ts:54 (timeout) | — | 🟡 Code-only |
| AC-17 | Responsive (375px + desktop) | page.tsx / components (20 `lg:`/`md:` utils) | — | 🟡 Code-only |
| AC-18 | Image upload JPG/PNG/WEBP ≤4MB | types/listing.ts:78; lib/image.ts:7 | listing-schema, image | ✅ Covered |
| AC-19 | "Generate Description from Image" (vision) | app/api/describe-image/route.ts:23; lib/prompts.ts:34 | listing-schema | ✅ Covered |
| AC-20 | Image-analysis failure → friendly error/retry | app/api/describe-image/route.ts:24; lib/api-errors.ts:6 | api-errors | ✅ Covered |
| AC-21 | All AI calls server-only (image+key) | app/api/describe-image/route.ts:23; improve-description/route.ts:11 | api-errors (via AC-15) | ✅ Covered |
| AC-22 | "Improve Description with AI" | app/api/improve-description/route.ts:11; lib/prompts.ts:47 | listing-schema, prompts | ✅ Covered |
| AC-23 | Improve failure → friendly error/retry | app/api/improve-description/route.ts:12; lib/api-errors.ts:6 | api-errors | ✅ Covered |
| AC-24 | Image preview + remove control | image-upload.tsx:90,95 | — | 🟡 Code-only |
| AC-25 | Loading indicators during image/improve | image-upload.tsx:156; use-description-ai.ts:28 | — | 🟡 Code-only |

### Totals

- **Implemented: 25 / 25** (100% — no `Missing` ACs).
- **Automated test coverage: 12 / 25** (48%).
- **Code-only (implemented, no automated test): 13 / 25** — AC-2, 3, 6, 10, 11,
  12, 13, 16, 17, 24, 25 (UI behavior + timing), plus the selector defaults.

### Gaps & recommendations

1. **Highest value next tests** — the data-contract ACs that are pure-logic but
   untested: AC-2/AC-3 selector option lists + defaults are one trivial assertion
   each against `MARKETPLACES`/`TONES`/`DEFAULT_*` in `types/listing.ts`. Cheapest
   coverage win.
2. **Component behavior (AC-10/11/12/13/24/25)** — needs a component test runner
   (React Testing Library). Currently only covered manually via
   [`test-plan.md`](./test-plan.md). Worth adding for the copy/regenerate/remove
   interactions.
3. **AC-16 (≤15s p95)** and **AC-17 (responsive)** are non-functional — keep as
   manual/observed; don't force a brittle unit test.

---

## 4. Results note — what worked / what didn't / improve

**What worked**
- The skill found real signal: 100% implemented but only 48% test-covered — a gap
  I would not have quantified by eye. The `AC-n` comment convention made
  code-tracing fast and precise (every verdict has a `file:line`).
- Drafting as a `SKILL.md` (vs. a one-off prompt) means it re-runs every time
  `spec.md` or the code changes — exactly the repeatable-workflow point of Phase 6.

**What didn't (limits)**
- A bare `grep` for `AC-n` tags would have wrongly flagged AC-10/11/17/24/25 as
  Missing — they're implemented but uncommented. The skill needed the explicit
  "verify untagged ACs before ruling Missing" step (step 4); without it the matrix
  would be wrong. That manual-read step is the slow part and isn't fully automatable.
- "Test references AC-n" proves a test *mentions* the AC, not that it *adequately*
  covers it — coverage here is traceability, not assertion quality.

**What I'd improve**
- Auto-scaffold the cheap missing tests (AC-2/AC-3 default assertions) instead of
  only reporting them.
- Emit a machine-readable JSON sidecar so a CI step can fail the build when
  test-coverage % drops below a threshold.
- Pair with the Supabase MCP (§1) so a future `data-integrity-audit` skill can
  check saved listings actually satisfy AC-8 (`sellingPoints.length >= 3`) in
  *production data*, not just in the schema.
