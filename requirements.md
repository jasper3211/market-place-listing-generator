# Requirements Analysis — AI Marketplace Listing Generator

> AIDD Phase 1 (Spec) · Day 2 deliverable · Feature carried through Days 3–5.
> Conventions and MVP scope live in `Day1/Ryan Jasper Macapobre/CLAUDE.md`.

## 1. Problem

Casual sellers spend too long writing marketplace listings, and the results are
inconsistent — weak titles, thin descriptions, no clear selling points. Each
marketplace (Facebook, Carousell, eBay) also rewards a slightly different style
and tone, so a seller either copy-pastes the same generic text everywhere or
rewrites it by hand for each platform.

## 2. Goals

- Turn raw product details into a publish-ready listing in **one click**.
- Tailor the listing to a chosen **marketplace** and **tone**.
- Let the seller **preview, regenerate, and copy** before publishing.
- Keep the OpenAI key **server-side only** — never exposed to the browser.

### Non-goals (success is NOT measured by)

- Posting directly to any marketplace.
- Image generation or image analysis.
- User accounts, saved history, or analytics.

## 3. Actors

| Actor | Description | Interaction |
| :-- | :-- | :-- |
| **Seller (primary)** | Casual/SMB seller listing a product | Fills the form, picks marketplace + tone, generates, copies |
| **OpenAI API (external)** | LLM that produces the listing text | Called server-side from the generate endpoint |
| **Marketplace (external, indirect)** | FB / Carousell / eBay | Destination where the seller pastes the output (out of app scope) |

## 4. Core Features (MVP)

1. [ ] Product details form — name, description, condition, price.
2. [ ] Marketplace selection — Facebook Marketplace, Carousell, eBay.
3. [ ] Tone selection — Professional, Casual, Friendly, Urgent Sale.
4. [ ] AI listing generation — structured title, description, selling points.
5. [ ] Listing preview — render the generated result.
6. [ ] Regenerate — alternative result from the same inputs.
7. [ ] Copy to clipboard — copy the full listing for pasting.
8. [ ] **Image upload + Vision description** — upload a product photo (JPG/PNG/WEBP
   ≤4 MB), preview it, and generate a description from it via a server-side vision model.
9. [ ] **Improve description with AI** — rewrite the current description for the
   selected marketplace + tone, server-side.

## 5. Success Criteria (measurable)

- [ ] A valid form submission returns a structured listing in **≤ 15 s** (p95).
- [ ] The result always contains a **title**, a **description**, and **≥ 3 selling points**.
- [ ] Tone and marketplace selections are reflected in the generated copy.
- [ ] Invalid input (missing required field) is blocked with an inline error — **no API call**.
- [ ] The OpenAI key is **never** present in any client bundle or network response.

## 6. Constraints

- **Tech stack (must match CLAUDE.md):** Next.js 15 (App Router), React 19,
  TypeScript 5 strict, Tailwind CSS 4, shadcn/ui, OpenAI API, Vercel, npm.
- **Architecture:** generation happens in a server route (`/api/generate-listing`);
  the client never talks to OpenAI directly.
- **Secrets:** `OPENAI_API_KEY` read only in server code, set via `.env.local` / Vercel env.
- **Scope/time:** single-page MVP buildable within the Day 3 window.

## 7. In Scope / Out of Scope

**In scope:** the 7 MVP features above, input validation, error + loading states,
server-side OpenAI call, single responsive page.

**Out of scope:** auth/accounts, persistence/history, direct posting to marketplaces,
**AI image generation**, multi-language output, payments, rate limiting/billing UI,
team/multi-user features. *(Image upload + vision analysis are in scope as of Day 4.)*

## 8. Assumptions

- A funded OpenAI API key is available for dev and deployment.
- One product is generated at a time (no batch/bulk).
- English output only for the MVP.
- No login — anyone with the URL can use it.
- Output is advisory; the seller reviews before pasting (human in the loop).

## 9. Open Questions

- [ ] Should there be a max length per marketplace (e.g. eBay title 80 chars)?
- [ ] How many selling points exactly — fixed (e.g. 3) or a range (3–5)?
- [ ] Do we show the raw OpenAI error to the user, or a friendly generic message?
- [ ] Is a character/price input mask needed, or is free text + validation enough?
- [ ] Should "Regenerate" vary tone/temperature, or just re-run the same prompt?

---
**Next step:** feed this into Spec Generation → `spec.md` with numbered acceptance criteria.
