---
name: listing-spec-audit
description: >-
  Trace every acceptance criterion (AC-n) in spec.md to the code that implements
  it and the tests that cover it, then emit a coverage matrix flagging Covered /
  Code-only / Missing. Activate when the user asks to "audit spec coverage",
  "check AC coverage", "what's untested", "spec traceability", or before a
  release/Definition-of-Done sign-off on this project.
---

# Listing Spec Audit

Answer one question with evidence: **for each AC in `spec.md`, is it implemented,
and is it tested?** No guessing — every verdict cites a `file:line`.

## When to use

- Before marking a Definition of Done / cutting a release.
- After adding features, to find ACs that shipped without tests.
- When `spec.md` changes, to find ACs with no implementation yet.

## Inputs

- `spec.md` — the source of truth (acceptance criteria `AC-1 … AC-n`).
- Code dirs: `app/ components/ hooks/ lib/ types/`.
- Tests dir: `tests/`.

## Procedure

1. **Enumerate the spec.** Extract every distinct `AC-n` and its one-line intent:
   ```bash
   grep -nE "AC-[0-9]+" spec.md
   ```
2. **Map code evidence.** The codebase tags implementing lines with the AC id —
   harvest them as `file:line`:
   ```bash
   grep -rnoE "AC-[0-9]+" app components hooks lib types
   ```
3. **Map test evidence.**
   ```bash
   grep -rnoE "AC-[0-9]+" tests
   ```
4. **Verify the unannotated.** An AC with no tag is *not* automatically Missing —
   UI-behavior ACs (loading states, responsive, preview rendering) are often
   implemented without a comment tag. For each untagged AC, grep the likely owner
   file for the behavior (e.g. `disabled`, `isLoading`, `regenerate`, `lg:`,
   `alt=`, `remove`) and confirm by reading the matched lines. Only mark Missing
   when no implementing code is found.
5. **Classify each AC:**
   - **Covered** — implementing code found *and* an automated test references it.
   - **Code-only** — implemented but no automated test (manual-only / UI behavior).
   - **Missing** — no implementing code found.
6. **Emit the matrix** (markdown table): `AC | Intent | Code (file:line) | Test | Status`.
   End with totals and a short "Gaps & recommendations" list (which Code-only ACs
   most deserve a test, which Missing ACs to build next). Sacrifice grammar for
   concision.

## Rules

- Never claim coverage without a `file:line`. Cite the strongest single location.
- "Tagged with `AC-n`" ≠ "tested" — a tag in `app/`/`lib/` is implementation, a
  reference under `tests/` is the only thing that counts as a test.
- Read the matched lines before ruling Missing on an untagged AC (step 4).
- Output is a report only. Do **not** edit source files unless the user then asks
  you to add the missing tests.

## Output

A coverage matrix + totals + gaps list. Offer to scaffold tests for the highest-risk
`Code-only` ACs as a follow-up.
