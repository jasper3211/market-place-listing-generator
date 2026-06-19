# Test Plan — AI Marketplace Listing Generator (Day 4)

> AIDD Phase 4 (QA & Testing). Runs the quality loop on the Day-3 feature code.
> Traces to acceptance criteria in [`spec.md`](./spec.md). Unit-test scope only.

## 1. Scope & strategy

- **Unit tests** (Vitest, Node env) cover the **pure logic** that carries the
  acceptance criteria: request validation (zod), prompt building, image
  validation, and the shared AI-error mapping.
- **Out of scope here:** React component rendering, real OpenAI/network calls,
  and E2E browser flows (no test infra for those; would need Playwright + a
  mock LLM). These ACs (UI/loading/clipboard/responsive) are verified manually.
- LLM is never invoked in tests — only the deterministic code around it.

## 2. Coverage target

- **≥ 90% statements / ≥ 85% branches** on the units under test:
  `types/listing.ts` (schemas), `lib/prompts.ts`, `lib/image.ts`,
  `lib/api-errors.ts` (added by the refactor), and `dataUrlByteSize`.
- Coverage measured before vs. after via `vitest run --coverage`.

### Result (before → after)
| Metric | Before (no tests) | After (31 tests) |
| :-- | :-- | :-- |
| Statements | 0% (0/191) | **96.61% (200/207)** |
| Branches | 33.33% | **100% (28/28)** |
| Functions | 33.33% | **80% (4/5)** |

Refactored section `lib/api-errors.ts`: **100%** across all metrics. Remaining
uncovered lines are `lib/image.ts:20-26` (`fileToDataUrl`, browser-`FileReader`
only — not unit-testable in Node; covered by manual run). Regression guard
verified: leaking `detail` in production makes the AC-15 test fail (see §4).

## 3. What to test (by AC)

### Validation — `listingRequestSchema` (AC-1, AC-4, AC-5, AC-7)
| Case | Type | Expected |
| :-- | :-- | :-- |
| Full valid body | happy | `success: true`, defaults applied (`description: ""`) |
| Missing `name` | error | fails, message "Product name is required" |
| Missing `condition` | error | fails, "Condition is required" |
| `price` as string | error | fails, "Price must be a number" |
| `price` negative | edge | fails, "Price must be zero or greater" |
| `price` zero | edge | passes (non-negative allows 0) |
| `name` over `NAME_MAX` | edge | fails on max-length |
| Invalid `marketplace`/`tone` enum | error | fails |

### Image validation — `validateImageFile` (AC-18)
| Case | Type | Expected |
| :-- | :-- | :-- |
| JPEG/PNG/WEBP under 4 MB | happy | returns `null` |
| `image/gif` | error | "Please upload a JPG, PNG, or WEBP image." |
| Size > `MAX_IMAGE_BYTES` | edge | "Image is too large. Max 4MB." |
| Size exactly at cap | edge | returns `null` (boundary) |

### Image size decode — `dataUrlByteSize` (AC-18 server)
| Case | Type | Expected |
| :-- | :-- | :-- |
| Known base64 (no padding) | happy | correct byte count |
| One `=` / two `==` padding | edge | padding subtracted correctly |

### Describe-image request — `describeImageRequestSchema` (AC-18, AC-19)
| Case | Type | Expected |
| :-- | :-- | :-- |
| 1 valid `data:image/png;base64,...` | happy | passes |
| Empty array | error | "Add at least one image" |
| > `MAX_IMAGES` | edge | fails `too_big` |
| Non-image data URL | error | "Unsupported image format" |

### Improve-description request — `improveDescriptionRequestSchema` (AC-22)
| Case | Type | Expected |
| :-- | :-- | :-- |
| Description ≥ 10 chars + enum | happy | passes |
| Description < 10 chars | edge | fails min-length |
| Missing marketplace/tone | error | fails |

### Prompt building — `buildUserPrompt`, `buildImproveDescriptionPrompt` (AC-9, AC-22)
| Case | Type | Expected |
| :-- | :-- | :-- |
| Includes selected tone + marketplace text | happy | both guidance strings present |
| With seller description | happy | "Base this DIRECTLY on the seller notes" branch |
| Without description | edge | "(none)" + invent-prose branch |
| Improve prompt with name/condition/price | happy | context lines present |
| Improve prompt with no context | edge | context lines omitted |

### Shared AI error mapping — `lib/api-errors.ts` (AC-14, AC-20, AC-23, AC-15)
| Case | Type | Expected |
| :-- | :-- | :-- |
| Error mentions `OPENAI_API_KEY` | error | status **503**, "not configured" message |
| Generic upstream error | error | status **502**, friendly fallback |
| `NODE_ENV=production` | security | response has **no** `detail` field (AC-15) |
| `NODE_ENV` ≠ production | dev | `detail` present for debugging |

## 4. Regression guard

For the refactored section, intentionally break behavior (e.g. swap the 502/503
status, or drop the production `detail` guard) and confirm the relevant test
**fails** — proving the tests detect a real regression. Then restore.

## 5. Manual / not-automated (tracked, not in suite)

AC-10 (loading state), AC-11–AC-13 (preview/regenerate/copy), AC-16 (p95 ≤15s),
AC-17 (responsive), AC-24/AC-25 (image preview + disabled buttons) — verified by
manual run of `npm run dev`.

## 6. Unresolved questions

- Should we add Playwright E2E for the form flow, or keep manual for the MVP?
- Coverage gate in CI (fail under threshold) — desired, or report-only for now?
