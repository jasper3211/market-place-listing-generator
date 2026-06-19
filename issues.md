# GitHub Issues — AI Marketplace Listing Generator

AIDD Phase 2 (Planning) · Day 2 deliverable.
Each issue traces back to a spec acceptance criterion in [spec.md](./spec.md).

- **Repo:** `framgia/sph-aidd-training`
- **Labels:** `feature`, `day-3`, and a `difficulty:` estimate (S = <1d, M = 1–3d)

## Created issues

### #70 — Product details form with validation
- **Spec ACs:** AC-1, AC-4, AC-5
- **Estimate:** S
- **Link:** https://github.com/framgia/sph-aidd-training/issues/70

### #71 — Marketplace & tone selectors
- **Spec ACs:** AC-2, AC-3
- **Estimate:** S
- **Link:** https://github.com/framgia/sph-aidd-training/issues/71

### #72 — Generate API route (validation + OpenAI, key server-only)
- **Spec ACs:** AC-6, AC-7, AC-8, AC-15
- **Estimate:** M
- **Link:** https://github.com/framgia/sph-aidd-training/issues/72

### #73 — Prompt builder for tone & marketplace
- **Spec ACs:** AC-8, AC-9
- **Estimate:** S
- **Link:** https://github.com/framgia/sph-aidd-training/issues/73

### #74 — Listing preview, loading state & regenerate
- **Spec ACs:** AC-10, AC-11, AC-12
- **Estimate:** M
- **Link:** https://github.com/framgia/sph-aidd-training/issues/74

### #75 — Copy to clipboard, error handling & responsive layout
- **Spec ACs:** AC-13, AC-14, AC-17
- **Estimate:** S
- **Link:** https://github.com/framgia/sph-aidd-training/issues/75

## Day 4 — AI Enhancements (image + improve)

### Image upload + Vision description
- **Spec ACs:** AC-18, AC-19, AC-20, AC-21, AC-24, AC-25
- **Estimate:** M
- **Scope:** image upload UI (validate type/size, preview, remove),
  `POST /api/describe-image` (server-side vision), populate Description textarea.

### Improve Description with AI
- **Spec ACs:** AC-21, AC-22, AC-23, AC-25
- **Estimate:** S
- **Scope:** "Improve Description with AI" button, `POST /api/improve-description`
  (server-side rewrite using marketplace + tone), replace Description textarea.

## AC → Issue coverage

- AC-1, AC-4, AC-5 → #70
- AC-2, AC-3 → #71
- AC-6, AC-7, AC-8, AC-15 → #72
- AC-8, AC-9 → #73
- AC-10, AC-11, AC-12 → #74
- AC-13, AC-14, AC-17 → #75
- AC-16 (perf ≤15s p95) → validated within #72 (non-functional, no separate issue)
- AC-18–AC-21, AC-24, AC-25 → Day-4 "Image upload + Vision description"
- AC-21–AC-23, AC-25 → Day-4 "Improve Description with AI"

All 25 ACs are covered: AC-1–AC-15 and AC-17 map to issues #70–#75; AC-16 is a
performance criterion validated against the generate route (#72); AC-18–AC-25 are the
Day-4 AI enhancements (GitHub issues to be filed).
