---
version: 1
slug: "src-app-homepage-tsx"
primary_target: "src/app/HomePage.tsx"
related_targets: ["src/components/SignedOutLanding.tsx","src/features/auth/AuthPageLayout.tsx","src/features/summarizer/SummarizerWorkspace.tsx"]
---

# HiSumz website redesign

Scope: landing, navigation/footer, sign-in, sign-up, authenticated workspace, shared controls, light/dark themes, responsive and request states.
Mode: Persuade on the landing page; Operate on authentication and workspace.
Audience/job: general readers shorten English articles, reports, and notes, then review and copy.
Constraints: preserve existing functionality, routes, factual copy, validation, shortcuts, cancellation, retry, auth, and themes. User requested modern, creative, colorful, premium and professional; balanced landing/workspace. Illustrative passage/summary approved. Code-first confirmed. User selected Cutting room in the preview page after two rerolls.

## Direction contract

**THESIS:** The source-to-summary transformation reads as a deliberate edit: a vivid orange opening, a continuous sequence, and clear reading windows. Avoid the neutral software template.

**OWN-WORLD:** Orange #ff733c, charcoal #17171b, white, and peach #ffe5d8. Barlow Condensed display capitals and Manrope reading text. Crisp frame divisions, compact rectangular controls, and one perforated rail connect the site's surfaces.

**STORY:** Explain the offer, demonstrate it with a labeled library-garden example, invite account creation, then let the reader paste, generate, review, and copy without changing existing behavior.

**FIRST VIEWPORT:** A slim dark header precedes an inset orange field with a large left-aligned two-line headline. Supporting copy and a dark account CTA share its lower row. A perforated rail closes the field. Beneath it, adjacent white and peach reading panels display source and summary. On mobile, preserve this reading order and stack panels.

**FORM:** User selected the fifth catalog challenger, Cutting room, in the bolder second reroll; seed:dded47ce0a1d7370. The approved code sketch is `.impeccable/mocks/decision/cutting-room.html`. Catalog: operate-a-cutting-bench-select-rail. Signature interaction: highlighting the source example's key lines in response to an explicit button; short state transitions and reduced-motion support. Keep both themes: readers work in daylight and dim rooms, while the landing retains the chosen dark/orange identity.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Open decisions: none blocking implementation. The future product roadmap remains undecided.
