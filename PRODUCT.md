# HiSumz Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

General readers who want to shorten articles, reports, and notes. Their job is to turn a longer English passage into a concise summary they can review against the source and copy elsewhere.

## Product Purpose

HiSumz provides a focused text-summarization workflow. A successful interaction produces a shorter result, allows the reader to check it alongside the original, and lets them copy it for use elsewhere. No measured accuracy or time-saving target has been established.

## Operating Context

The current workflow is sign up or sign in, paste text, generate a summary, review the source and result, and copy the summary. Signed-out visitors see the landing page; signed-in users see the summarizer workspace. Sign-in and sign-up have dedicated routes.

The application supports desktop and mobile browser layouts, light and dark themes, and remembered theme selection. The repository is a modernization of a 2024 final-year student project; its confirmed primary audience is general readers.

## Capabilities and Constraints

These describe the current implementation, not permanent restrictions on the roadmap:

- Email/password authentication uses Firebase, including session restoration and sign-out.
- Pasted English text is the supported input. Inputs require at least 30 words and at most 12,000 characters, after trimming surrounding whitespace.
- The browser submits text to the internal `/api/summarize` endpoint. The Hugging Face credential remains on the server.
- Summary length is controlled by the server, and results that are not shorter than the source are rejected.
- The workspace supports validation feedback, loading, cancellation, retry, clearing input, and copy feedback.
- Summaries are not saved. URL/file ingestion, summary history, export, adjustable length, tone selection, and model selection are not implemented.
- Generated summaries require human review; factual accuracy and complete coverage of long inputs are not guaranteed.
- Authentication currently gates the client workspace. The API does not yet verify Firebase ID tokens or apply per-user rate limiting.
- Local development uses `npm run dev`. Firebase configuration and a server-only Hugging Face token are required for the integrated workflow.

Future scope, feature priorities, pricing, and a distinctive competitive positioning remain undecided. Do not present proposed features as available or treat today's omissions as permanent product commitments.

## Brand Commitments

The existing product name is HiSumz. Its current public copy describes a focused summarizer and uses the line "Keep the point. Cut the length." No additional binding voice, identity, or aesthetic commitments have been confirmed.

## Evidence on Hand

- `README.md`: product overview, local setup, workflow, and documented limitations. Check implementation details against source where they differ.
- `src/components/SignedOutLanding.tsx`: current public product copy and four-step workflow.
- `src/features/summarizer/SummarizerWorkspace.tsx`: current source/result workspace and interactions.
- `src/features/summarizer/validation.ts` and `src/features/summarizer/types.ts`: client input rules and response contract.
- `api/summarize.ts` validates requests and calls the private Hugging Face ZeroGPU Space defined in `space/app.py`, running `facebook/bart-large-cnn`.
- `src/features/auth/`: authentication forms and session behavior.
- `src/components/Brand.tsx` and `src/assets/favicon.ico`: existing brand assets.
- Tests under `src/` and `tests/`: automated behavior checks; they do not establish deployed reliability, summary accuracy, or accessibility certification.

No customer testimonials, measured performance claims, or confirmed live deployment were supplied during initialization. The README states that portfolio screenshots are not yet committed. Do not invent these forms of evidence.

## Product Principles

1. Serve readers who need shorter versions of articles, reports, and notes.
2. Preserve the ability to review generated output against its source before reuse.
3. Describe available capabilities and limitations accurately, keeping an undecided roadmap separate from current behavior.

## Accessibility & Inclusion

The existing implementation includes keyboard-accessible controls, a skip link, visible focus states, semantic markup, live feedback, password visibility controls, and reduced-motion support. Preserve these behaviors in future interface work. No formal accessibility conformance level or additional audience-specific needs have been confirmed.
