---
name: HiSumz
description: Cutting room — a vivid orange frame for focused reading and deliberate edits.
colors:
  orange: "#ff733c"
  orange-hover: "#ff8b5c"
  ink: "#17171b"
  peach: "#ffe5d8"
  page: "#f7f5f2"
  surface: "#ffffff"
  surface-secondary: "#f0ede8"
  result: "#fff5ee"
  text: "#242329"
  muted: "#69656a"
  line: "#d9d4ce"
  line-strong: "#b6afa7"
  accent-text: "#a43810"
  focus: "#b43d10"
  focus-soft: "#ff733c33"
  error: "#b3292c"
  error-bg: "#fff0ef"
  error-line: "#e8b5b3"
  warning: "#89580b"
  success: "#337052"
  dark-page: "#17171b"
  dark-surface: "#222226"
  dark-surface-secondary: "#2c2b2e"
  dark-result: "#2b2422"
  dark-text: "#f7f4ef"
  dark-muted: "#b5afb0"
  dark-line: "#444044"
  dark-line-strong: "#71696b"
  dark-accent-text: "#ffab87"
  dark-focus: "#ff9e75"
  dark-error: "#ffacab"
  dark-error-bg: "#392225"
  dark-error-line: "#754146"
  dark-warning: "#f1c071"
  dark-success: "#91d6ae"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.005em"
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Manrope, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.9
  button:
    fontFamily: "Manrope, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.4
  label:
    fontFamily: "Manrope, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 700
rounded:
  radius: "8px"
  radius-panel: "16px"
components:
  button-primary:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.radius}"
    padding: "11px 18px"
  button-primary-hover:
    backgroundColor: "{colors.orange-hover}"
  button-primary-active:
    backgroundColor: "#f2652b"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    rounded: "{rounded.radius}"
    padding: "11px 18px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    typography: "{typography.button}"
    rounded: "{rounded.radius}"
    padding: "11px 18px"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.radius}"
    padding: "14px 24px"
  text-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.radius}"
    padding: "12px 14px"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.radius-panel}"
  film-rail:
    backgroundColor: "{colors.ink}"
    width: "15px"
    height: "10px"
    rounded: "2px"
  example-summary:
    backgroundColor: "{colors.peach}"
    textColor: "#30282a"
    padding: "28px 30px"
  navigation:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
  toast-success:
    backgroundColor: "#29272b"
    textColor: "#ffffff"
    rounded: "10px"
    padding: "14px 12px 14px 18px"
---

# Design System: HiSumz

## Overview

**Creative North Star: "Cutting room"**

HiSumz treats shortening text as a deliberate edit. Vivid orange fields, condensed capitals, charcoal framing, and a perforated rail give the landing and authentication pages a colorful, professional identity.

Reading surfaces stay calm and clearly divided: source and summary occupy adjacent windows, with the result receiving a warmer tone. Compact rectangular controls and restrained state transitions carry the same identity into the working interface.

**Key Characteristics:**

- Vivid orange and charcoal framing.
- Condensed display capitals with comfortable reading text.
- Flat, divided reading windows and compact controls.
- A perforated rail linking landing and authentication.
 
## Colors

Orange supplies the energy; warm neutrals preserve comfortable reading. Frontmatter values are normative and mirror `src/App.css`.

### Primary

- **Cutting orange** (`orange`): hero, authentication story, and primary actions. `orange-hover` lightens actionable surfaces; the primary pressed state is #f2652b.
- **Peach paper** (`peach`): the light-theme illustrative summary and account avatar. The working result uses the quieter `result` token.

### Neutral

- **Charcoal frame** (`ink`): the landing shell, rail perforations, and dark hero CTA. The landing shell remains charcoal in both themes.
- **Reading surfaces** (`page`, `surface`, `surface-secondary`, `result`): page, content window, secondary fill, and result region.
- **Reading ink** (`text`, `muted`): main text and subordinate instructions. `line` and `line-strong` separate panels and define inputs.
- **Action and feedback** (`accent-text`, `focus`, `focus-soft`, `error*`, `warning`, `success`): readable action text, focus, and semantic state colors.

The `dark-*` entries document the same semantic CSS variables under `:root.dark`; they are mode values, not additional accents. Orange, charcoal, peach, and the soft focus ring remain unchanged. The landing example has dedicated dark reading surfaces (#262428 source, #3c2a24 summary), while its surrounding charcoal/orange composition stays fixed.

## Typography

**Display:** self-hosted Barlow Condensed 700, falling back to Arial Narrow and sans-serif. **Body and labels:** self-hosted Manrope 400–800, falling back to Segoe UI and sans-serif. Both WOFF2 faces use `font-display: swap`; font synthesis is disabled.

### Hierarchy

- **Display:** uppercase hero, `clamp(2.75rem, 8.4vw, 6rem)`, 700, .98 line-height, -.015em tracking; 42px at 380px and below.
- **Headline:** workspace 40px/1.1, 700, .005em tracking; 32px on mobile. Authentication title is 44px/1.1, then 38px on mobile.
- **Title:** uppercase panel headings, 24px/1.2, 700; workspace headings become 22px at 380px and below.
- **Body:** summary text 16px/1.9, regular, at most 72ch; source editor 16px/1.8. Hero supporting text uses 16px/1.75, then 14px/1.8 on mobile.
- **Label and button:** Manrope 12px/700 field labels; standard buttons 14px/1.4/700. Small and large buttons use 13px and 15px.

The scale is role-specific, not a fixed mathematical ratio. Keep uppercase styling in display headings; source and summary paragraphs retain normal case.

## Layout

The main container is `min(100% - 80px, 1280px)`; the landing hero is `min(100% - 40px, 1360px)`. The landing example uses 1.15:1 columns with a 3px division; the working source/result form uses equal columns. Authentication uses .9:1.1 columns and a 400px form.

At 1100px and below, main gutters become 24px, the workflow becomes two columns, and the header's workflow anchor is hidden. At 1023px and below, the workspace stacks source above result and editing areas reduce from 320px to 280px minimum height. At 767px and below, main gutters become 20px, the example stacks, account identity is hidden, and authentication drops its story panel. At 380px and below, main gutters become 16px and panel padding tightens. The document has a 320px minimum width.

Spacing is explicit in CSS rather than a custom-property scale: 8–12px control gaps, 20px form gaps, 24–30px panel padding, and 48–70px section spacing. Preserve these relationships rather than inventing a new spacing system.

## Elevation & Depth

The interface is flat: one-pixel divisions and warm surface changes establish depth. Reading panels have no decorative shadow.

**Shadow Vocabulary:** `0 8px 28px #0003` lifts the floating toast; `0 0 0 3px var(--focus-soft)` marks a focused input. General keyboard focus uses a 3px outline in `--focus`, offset by 4px.

State changes are brief: controls transition over 180ms and example highlights over 220ms, both using `cubic-bezier(.16, 1, .3, 1)`. Loading skeletons pulse over 1.6s. Reduced motion collapses transitions/animations to .01ms, one iteration, and disables smooth scrolling.

## Shapes

Controls and inputs use an 8px radius; the workspace frame uses 16px. Orange story fields keep nearly square 4px corners, the example spread uses 12px, and the toast uses 10px. The decorative rail repeats 15×10px charcoal slots with 2px corners and 12px gaps; mobile slots are 12×8px with 10px gaps. Borders are one pixel.

## Components

- **Buttons — compact and direct.** Primary orange, bordered surface secondary, muted transparent ghost, and charcoal hero CTA share an 8px radius. Small/medium/large minimum heights are 40/44/52px with 8×12/11×18/14×24px padding. Hover changes fill or border; primary press darkens to #f2652b. Disabled controls use .48 opacity and a not-allowed cursor; loading retains a readable action label.
- **Inputs — quiet reading frames.** Input height starts at 48px, with 12×14px padding; textarea padding is 20px. Hover uses the accent border; focus adds the soft ring; invalid fields use the error border and nearby text. Disabled fields use the secondary surface and muted text. Desktop source editing disables resizing; stacked editing allows vertical resizing.
- **Panels — continuous reading windows.** Source and result share one bordered 16px outer frame. Result tone, a single dividing line, and distinct headings establish the sequence. Empty, loading, completed, and error states stay in the same output region.
- **Navigation — a slim utility strip.** The desktop header is 84px high, 74px on mobile, with brand, theme toggle, and session actions. The theme control is a bordered 42px square, 40px on mobile; focus follows the shared outline. Signed-out navigation uses the fixed charcoal frame. Account text truncates and hides on mobile.
- **Example and rail — the signature edit.** The illustrative source and summary form one joined spread. The “Highlight key ideas” control toggles `aria-pressed` and marked source passages; highlights start on. Marks change background and text color without moving the text. The perforated rail is decorative and hidden from assistive technology.
- **Feedback — local and legible.** Errors use semantic error text/background/border, with 14×16px alert padding. Toasts use a charcoal success surface or #a42c2e error surface, a status icon, and a 40px dismiss control. Copy feedback dismisses after five seconds; mobile toasts inset 16px from the bottom and sides.

There is no chip or filter component in the current interface. Do not infer one from the status dot or example toggle.

## Do's and Don'ts

### Do:

- **Do** use orange (#ff733c) with charcoal (#17171b) for the brand fields and primary actions.
- **Do** use Barlow Condensed 700 for display capitals and Manrope for readable source, summary, labels, and controls.
- **Do** preserve the 3px visible focus treatment, semantic feedback, and reduced-motion behavior.
- **Do** stack source before summary at the implemented breakpoints.

### Don't:

- **Don't** add decorative shadows to the flat reading panels; the implemented floating toast uses 0 8px 28px #0003.
- **Don't** use condensed display capitals for source or summary paragraphs.
- **Don't** hard-code light surface or text colors into shared workspace and authentication controls.
- **Don't** replace the labeled source/summary example with unsupported product claims.

