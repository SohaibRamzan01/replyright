# ReplyRight

Every review answered in your voice. The bad ones reach you first.

[Live demo](https://replyright-sohaib.vercel.app) | [Source](https://github.com/SohaibRamzan01/replyright)

ReplyRight helps restaurants, cafes, hotels, clinics, salons and local shops draft specific owner replies, catch unhappy customers and see recurring feedback. Choose a fictional business with 12 or 8 reviews, switch between Warm, Professional and Short, or paste one review for live AI.

## What it does

- Labels sentiment with a score from -1 to 1, tags 1-3 topics and writes a one-line gist.
- Drafts replies using review details and the business profile. Prompts prohibit invented facts, refunds and unsupported promises.
- Holds 1-2-star reviews and every negative review for a human. Three stars and mixed feedback require review; positive 4-5-star reviews are ready for approval.
- Calculates average stars, routing totals, sentiment counts and positive/negative topic mentions in TypeScript.
- Offers filtering, sorting, copy, editing and local approval. Nothing is posted, and approval is not persisted.

All sample businesses, reviewers and contact details are fictional. The included replies are hand-written placeholders, not real Gemini results. Each business has all three tones; changing a sample tone never calls the API. Example timing is illustrative, not an AI performance benchmark. Sample playback uses the shared replay utility; reduced motion removes its artificial delays.

The time estimate assumes 12 reviews per week at 3 minutes each (36 minutes rounded to about 40), versus 25 seconds each to approve (5 minutes). It is an estimate, not a measured result.

## How it works

The live route uses the shared `handleRun` wrapper for bounded UTF-8 input, Zod validation, a 30-second Gemini timeout, safe errors and process-local rate limits (8 requests/minute, 60/day). It accepts `{ business: { name, type?, signOff?, offers? }, tone, reviews: [{ stars, text, id?, author?, date? }] }`, with 1-12 reviews and at most 1,500 characters per review. The browser submits one pasted review.

Gemini handles understanding and language in strict JSON. `lib/reviews/rules.ts` determines flags and alerts; `aggregates.ts` computes dashboard and topic data. Each topic carries its own positive or negative mention, so a mixed review can praise food while complaining about noise. Higher-rated mixed reviews still need human review.

In a production integration, Google Business Profile API and an n8n schedule could fetch new reviews, post approved replies and send held reviews to email or Slack. These integrations are explained in the demo and are not connected. Live submissions go to Google Gemini; this application does not log or persist them. Rate limits reset on process restart; use a shared store and trusted proxy IP headers for multiple instances.

## Stack

Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 4, shadcn/ui with Radix, Motion, Lucide, Zod v4, Google GenAI and Vitest. Bricolage Grotesque and Inter are bundled from installed Fontsource packages. No external font requests, stock imagery or chart library.

Shared components and API/replay utilities remain in `components/lab` and `lib/lab`. Review-specific logic, prompts and schemas live in `lib/reviews`; the dashboard lives in `components/reviews`.

## Run locally

Use Node.js 20.19+ (or 22.12+) and the existing installed dependencies.

1. Copy `.env.example` to `.env.local`.
2. Set `GEMINI_API_KEY` to enable live drafting; optionally set `GEMINI_MODEL`.
3. Run `npm run dev` and open http://localhost:3000.

Without a key, sample mode works fully and the live endpoint returns the shared NO_KEY message. Building does not call the AI or download fonts. The favicon lives at `public/favicon.svg` and is configured through metadata; avoid App Router metadata file conventions because this project path includes an apostrophe.

```sh
npm run build
npm run lint
npm test
npm run typecheck
```

Tests cover routing rules, aggregates, diverging topics, schema boundaries, every sample variant, replay, API limits and the route with mocked AI.

## Record real sample results

With the local server running and a valid Gemini key configured:

```sh
npm run record -- reviews
```

The recorder reads `data/samples/reviews.json` and makes six calls: both businesses in all three tones. `data/recorded/reviews.json` is keyed by sample ID, then tone, with each variant containing the exact shared RunResult shape. Each initial variant has `recorded: "placeholder"`. The recorder replaces the file only after every call succeeds, preserving real timings and model names with `mode: "sample"` and removing placeholder markers. Recording is a separate explicit step; the shipped placeholders keep the UI usable offline.

## Built by Sohaib Ramzan

I build this kind of automation for businesses.

[Portfolio](https://muhammadsohaib.vercel.app) | [Discuss your project](https://muhammadsohaib.vercel.app/?project=replyright#contact) | [Hire on Upwork](https://www.upwork.com/freelancers/sohaibramzan)

MIT, 2026 Muhammad Sohaib Ramzan
