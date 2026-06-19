# Code Review — Day-3 Feature (AI Marketplace Listing Generator)

> AIDD Phase 4 · Code Review template. Reviewer: Ryan Jasper.
> Dimensions: correctness · readability · error handling · security · spec compliance.
> Format: `file:line → issue → suggested fix`. Severity: 🔴 blocker · 🟠 should-fix · 🟡 nit.

## Summary

Overall solid: server-only LLM access is well guarded (AC-15/AC-21), zod is a
single source of truth for client+server validation, and prompts are pure and
testable. Main finding is **duplicated error-handling logic across the three API
routes** (DRY) — selected as the refactor target. No correctness or security
blockers found.

## Findings

### 🟠 F1 — Duplicated AI error-handling block (DRY) — *refactor target*
`app/api/generate-listing/route.ts:38-55`,
`app/api/improve-description/route.ts:33-51`,
`app/api/describe-image/route.ts:57-73`
→ All three routes repeat the same `catch`: compute `detail`, `missingKey =
detail.includes("OPENAI_API_KEY")`, `isDev`, then build a response with status
`missingKey ? 503 : 502` and a dev-only `detail`. Three copies = three places a
fix/security tweak can drift (e.g. the prod `detail` guard).
→ **Fix:** extract `aiErrorResponse(err, { configuredMsg, fallbackMsg })` into
`lib/api-errors.ts`; each route's `catch` becomes one call. Behavior identical.

### 🟡 F2 — Inconsistent validation-error shape across routes
`generate-listing/route.ts:29` returns `Invalid ${field}: ${message}` while
`improve-description/route.ts:24` returns the bare `first.message`, and
`describe-image/route.ts:36` hand-rolls its own.
→ Not a bug (each is a 400), but the client sees three different formats.
→ **Fix (optional, later):** a small `firstZodError(parsed.error)` helper. Left
out of this refactor to keep the diff behavior-preserving and focused.

### 🟡 F3 — `validateImageFile` type cast `as never`
`lib/image.ts:9` → `ACCEPTED_IMAGE_TYPES.includes(file.type as never)` silences
the readonly-tuple type error but reads as a smell.
→ **Fix:** cast the array — `(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)`.
Behavior identical. (Out of scope for this PR's refactor; noted.)

### 🟡 F4 — `dataUrlByteSize` is route-private but reusable
`app/api/describe-image/route.ts:14` → pure helper buried in a route file; not
unit-testable without importing the route module.
→ **Fix (followed up in tests):** exercised via test; could move to `lib/image.ts`
later. Kept in place for now to avoid widening the diff.

### ✅ Confirmed good
- **Security (AC-15/AC-21):** key read only in `lib/openai.ts`; browser guard at
  `lib/openai.ts:30`; `detail` leaked only when `NODE_ENV !== "production"`.
- **Error handling (AC-14):** OpenAI client has `timeout: 25_000`, `maxRetries: 1`;
  empty-response guards present in all three lib functions.
- **Correctness (AC-8):** response shape + `≥3 selling points` enforced by
  `listingResponseSchema.parse`, not trusted from the model.
- **Spec compliance:** marketplaces/tones/conditions match AC-2/AC-3 exactly.

## Verdict

Approve with one refactor (F1). F2–F4 are non-blocking nits logged for later.
Proceed to refactor F1 + add unit tests, behavior unchanged.
