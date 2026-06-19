# Bug: Multiple "Improve Description with AI" Requests Can Be Triggered

- **Status:** Fixed
- **Priority:** Medium
- **GitHub issue:** [#185](https://github.com/framgia/sph-aidd-training/issues/185)
- **Fixed in:** PR [#183](https://github.com/framgia/sph-aidd-training/pull/183) (`Fixes #185`)
- **Area:** Frontend — Improve Description with AI

## Summary

Users can repeatedly click the **Improve Description with AI** button while the AI
request is processing, causing multiple duplicate improvements to be
appended/generated.

## Steps to Reproduce

1. Enter a product description.
2. Click **Improve Description with AI**.
3. Rapidly click the button multiple times before the first request completes.
4. Observe that multiple AI improvement requests are executed.
5. Duplicate content or repeated improvement results are displayed.

## Actual Result

- Multiple API requests are sent.
- Duplicate AI-generated content is displayed.
- Description may contain repeated paragraphs or duplicated improvements.
- Unnecessary API usage and performance impact.

## Expected Result

- The button is disabled immediately after the first click.
- Only one AI improvement request is active at a time.
- Additional clicks are ignored until the request completes.
- The button is re-enabled only after success or failure.

## Acceptance Criteria

- Clicking **Improve Description with AI** sets `isImproving = true`.
- Button becomes disabled while processing.
- Loading state is displayed (e.g., "Improving Description...").
- Duplicate API requests cannot be triggered.
- Button is re-enabled when the request finishes or fails.
- Only one improvement result is shown.

## Root Cause

State updates are asynchronous, so rapid double-clicks could re-enter the handler
before the disabled button re-rendered, and the `isImproving` value captured in the
click closure was stale within a render — so the `disabled` attribute alone could
not stop a same-tick second request.

## Fix

- **`hooks/use-description-ai.ts`** — added a synchronous `useRef` in-flight lock.
  `improve()` returns early when a request is already running, sets the lock before
  the `await`, and clears it in `finally` (on success **and** failure). The same
  lock guards the image-description action.
- **`components/listing-form.tsx`** — added an early-return guard
  (`if (isImproving) return`) in `handleImproveDescription`, and disabled the button
  via the shared `busy` flag with the "Improving Description…" loading label.

## Verification

- Rapid clicks fire exactly one `/api/improve-description` request.
- Button disables on first click and re-enables after success or failure.
- Confirmed in DevTools → Network: a single request per completed cycle.
