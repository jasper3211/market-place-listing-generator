# Specification — AI Marketplace Listing Generator

> AIDD Phase 1 (Spec) · Day 2 deliverable · Derived from [`requirements.md`](./requirements.md).
> Each acceptance criterion (AC-n) is testable and traces to a Day 3 issue in [`issues.md`](./issues.md).

## 1. Overview

A single-page Next.js app. The seller enters product details, selects a marketplace
and a tone, and clicks **Generate**. A server route calls the OpenAI API and returns a
structured listing (title, description, selling points), which is previewed and can be
regenerated or copied.

## 2. Architecture

```
Browser (page.tsx)
  └─ form + selectors + preview (client components)
        │  POST /api/generate-listing  { product, marketplace, tone }
        ▼
Server route (api/generate-listing/route.ts)
  └─ validate → build prompt (lib/prompts.ts) → call OpenAI (lib/openai.ts)
        │  returns { title, description, sellingPoints[] }
        ▼
Browser preview ← JSON response
```

- **Data contract** (`types/listing.ts`):
  - `POST /api/generate-listing` — Request: `{ name, description, condition, price,
    marketplace, tone }` → Response: `{ title, description, sellingPoints[] }`
  - `POST /api/describe-image` — Request: `{ image: dataURL }` → Response:
    `{ description }` (vision model).
  - `POST /api/improve-description` — Request: `{ description, marketplace, tone }`
    → Response: `{ description }`.
- The LLM (text + vision) is only ever called from server routes. The app targets any
  OpenAI-compatible endpoint (`OPENAI_BASE_URL` / `OPENAI_MODEL` /
  `OPENAI_VISION_MODEL`); with no key it falls back to a local mock.

## 3. Acceptance Criteria

### Input & Validation
- **AC-1** — The page shows a product form with fields: **name**, **description**,
  **condition**, **price**. Name, condition, and price are required.
- **AC-2** — The page shows a **marketplace** selector with exactly: Facebook
  Marketplace, Carousell, eBay. Default is Facebook Marketplace.
- **AC-3** — The page shows a **tone** selector with exactly: Professional, Casual,
  Friendly, Urgent Sale. Default is Professional.
- **AC-4** — Submitting with a missing required field shows an inline error next to the
  field and **does not** call the API.
- **AC-5** — `price` accepts only a non-negative number; non-numeric input is rejected
  with an inline error.

### Generation
- **AC-6** — Clicking **Generate** with valid input sends a POST to
  `/api/generate-listing` with `{ name, description, condition, price, marketplace, tone }`.
- **AC-7** — The server route validates the request body and returns **400** with an
  error message for invalid/missing fields (no OpenAI call on invalid input).
- **AC-8** — On valid input the route calls OpenAI and returns **200** with
  `{ title, description, sellingPoints }` where `sellingPoints.length >= 3`.
- **AC-9** — The generated copy reflects the selected **tone** and **marketplace**
  (the prompt includes both; verified by inspection / snapshot per option).
- **AC-10** — A loading indicator is shown while the request is in flight; the Generate
  button is disabled to prevent duplicate submissions.

### Output & Actions
- **AC-11** — The preview renders the returned **title**, **description**, and
  **selling points** in a readable layout.
- **AC-12** — A **Regenerate** action re-runs generation with the same inputs and
  replaces the preview with the new result.
- **AC-13** — A **Copy to clipboard** action copies the full listing (title +
  description + selling points) and shows a brief confirmation.

### Errors & Security
- **AC-14** — If the OpenAI call fails or times out, the user sees a friendly error
  message and can retry; the app does not crash.
- **AC-15** — `OPENAI_API_KEY` is read only in server code; it never appears in the
  client bundle, page source, or any network response.

### Non-functional
- **AC-16** — A successful generation completes in **≤ 15 s** (p95) under normal load.
- **AC-17** — The page is responsive (usable at 375px mobile width and desktop).

### AI Enhancements — Image + Improve (added Day 4)
- **AC-18** — The form has a **product image upload** accepting only **JPG, PNG, or
  WEBP** up to **4 MB**. Invalid type/size is rejected with an inline error, on both
  client and server.
- **AC-19** — A **"Generate Description from Image"** button POSTs the image to
  `/api/describe-image`, which calls a **vision model server-side** and returns a
  description; the response populates the **Description** textarea.
- **AC-20** — On image-analysis failure the user sees a friendly error and can retry;
  the app does not crash.
- **AC-21** — All AI calls (vision + improve) run **server-side only**; the image and
  `OPENAI_API_KEY` never reach the client bundle or any response (extends AC-15).
- **AC-22** — An **"Improve Description with AI"** button POSTs the current
  description + selected **marketplace** + **tone** to `/api/improve-description`,
  which returns an enhanced description that **replaces** the textarea content.
- **AC-23** — On improve failure the user sees a friendly error and can retry.
- **AC-24** — After upload, an **image preview** is shown with a **remove** control.
- **AC-25** — Loading indicators are shown during image analysis and improvement, and
  the relevant action buttons are **disabled** while any request is in flight. AI-
  generated/improved descriptions remain **fully editable** before generating.

## 4. Out of Scope (restated)

Auth/accounts, persistence/history, direct posting to marketplaces, **image
generation** (AI-created images), multi-language output, payments, rate
limiting/billing UI. *(Image upload + vision analysis are now in scope.)*

## 5. AC → Issue Traceability

Each AC is implemented and verified by a Day 3 GitHub issue; the mapping is recorded in
[`issues.md`](./issues.md) (every issue links back to the AC(s) it satisfies).

---
**Next step:** create GitHub issues per task and record live links in `issues.md`.
