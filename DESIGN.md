---
name: ReplyRight
description: Thoughtful review drafts for local businesses, with the owner in control.
colors:
  background: "oklch(0.98 0.01 85)"
  foreground: "oklch(0.25 0.022 65)"
  card: "oklch(0.998 0.003 85)"
  brand: "oklch(0.43 0.09 152)"
  brand-foreground: "oklch(0.99 0.005 85)"
  secondary: "oklch(0.95 0.012 85)"
  muted-foreground: "oklch(0.47 0.022 65)"
  warn: "oklch(0.48 0.105 70)"
  star: "oklch(0.65 0.14 75)"
  bad: "oklch(0.5 0.17 30)"
  info: "oklch(0.43 0.07 230)"
  border: "oklch(0.87 0.018 85)"
  input: "oklch(0.8 0.018 85)"
typography:
  display:
    fontFamily: '"Bricolage Grotesque Variable", sans-serif'
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  headline:
    fontFamily: '"Bricolage Grotesque Variable", sans-serif'
    fontSize: "2.25rem"
    fontWeight: 600
    letterSpacing: "-0.03em"
  title:
    fontFamily: '"Bricolage Grotesque Variable", sans-serif'
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: "2rem"
  body:
    fontFamily: '"Inter Variable", sans-serif'
    fontSize: "0.875rem"
    lineHeight: "1.5rem"
  label:
    fontFamily: '"Inter Variable", sans-serif'
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: "1rem"
  kpi:
    fontFamily: '"Bricolage Grotesque Variable", sans-serif'
    fontSize: "42px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
rounded:
  chip: "5px"
  md: "0.6rem"
  lg: "0.75rem"
  draft: "10px"
  shell: "16px"
spacing:
  compact: "12px"
  inset: "20px"
  pane: "28px"
  gutter-desktop: "40px"
  section: "64px"
  section-desktop: "100px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.brand-foreground}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
  status-ready:
    textColor: "{colors.brand}"
    rounded: "{rounded.chip}"
    padding: "4px 7px"
  dashboard:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.shell}"
  draft:
    backgroundColor: "{colors.background}"
    rounded: "{rounded.draft}"
    padding: "{spacing.inset}"
---

# Design System: ReplyRight

## Overview

**Creative North Star: "A little care. In every reply."**

ReplyRight pairs a warm editorial introduction with a compact review workspace. Basil actions, brown ink and paper-like surfaces make operational details approachable. The speech-bubble checkmark and Bricolage wordmark carry the identity; the miniature review workflow supplies the illustration without photography.

The interface keeps the owner's decision visible: sentiment, topics and held-review states sit beside an editable reply. Fictional samples and placeholder replies are labelled, and approval stays local. These labels are part of the interface's clarity, not decorative copy.

**Key Characteristics:**
- Warm paper surfaces and restrained basil emphasis.
- Expressive headings paired with compact, readable interface text.
- Status conveyed through words, SVG icons and color together.
- Quiet motion that disappears with reduced-motion preferences.

## Colors

The frontmatter preserves normative OKLCH values from `app/globals.css`; semantic aliases resolve to those primitives.

### Primary
- **Basil** (`brand`): actions, selected avatars, owner-response labels and positive status. Primary, success and focus-ring aliases share this value.
- **Warm white** (`brand-foreground`): text and checkmark strokes on basil.

### Secondary
- **Tomato** (`bad`): held reviews, negative sentiment and complaint bars.
- **Toasted amber** (`warn`): mixed sentiment and reviews requiring another look.
- **Golden stars** (`star`): displayed review ratings.
- **Muted blue** (`info`): shared informational status.

### Neutral
- **Warm paper** (`background`): page, KPI tiles and draft inset.
- **Light paper** (`card`): workspace and raised hero sheets.
- **Oat** (`secondary`): hero backing and muted controls.
- **Brown ink** (`foreground`): primary text; **soft brown** (`muted-foreground`): dates, labels and supporting text.
- **Paper edge** (`border`): boundaries and dividers; `input` supplies the stronger field stroke.

### Named Rules
**The Status Has Words Rule.** Pair status color with a label and icon; the feed and reply panel must remain understandable without color.

## Typography

**Display Font:** Bricolage Grotesque Variable, sans-serif fallback.
**Body Font:** Inter Variable, sans-serif fallback.
**Label/Mono Font:** JetBrains Mono Variable, monospace fallback, for shared technical JSON. All three are bundled locally through Fontsource.

### Hierarchy
- **Display:** the recorded mobile hero grows to (3.75rem) at (640px) and (4.5rem) at (1024px), retaining its tight tracking and line-height. Hero measure is (14ch).
- **Headline:** section headings grow from the recorded mobile size to (3rem) at (640px).
- **Title:** reply and chart titles use the recorded role; business names use a smaller (1.125rem) heading.
- **Body:** reviews use the recorded body role; replies loosen to (1.75rem) line-height. Hero supporting text is (1rem), becoming (1.125rem), with a (44ch) measure.
- **Label:** supporting labels use the recorded role; status chips and dates also use (11px). KPI labels reduce to (10px) below (640px).
- **KPI:** tabular totals use the recorded role, reducing to (36px) below (640px).

### Named Rules
**The Two Voices Rule.** Use Bricolage for identity, headings and large totals; use Inter for reading, controls and operational detail.

## Layout

Sections center within (1200px), with (20px) gutters and (64px) vertical spacing. From (768px), gutters become (40px) and default vertical spacing (100px). Internal panels use compact (12px), (20px) and (28px) insets.

At (1024px), the hero becomes two columns and the workspace shows equal feed/reply columns. Below that width, feed/reply tabs expose one pane at a time and KPIs become a two-by-two grid. Below (640px), review/reply insets reduce to (20px), draft padding to (14px), and pipeline steps form two columns. The feed scrolls within a (650px) maximum height. Minimum-width-zero children and wrapping controls support the intended (360px) mobile viewport.

## Elevation & Depth

Depth comes from light paper over warm paper, fine borders and tinted selection. The dashboard and held-review hero sheet use `--shadow-soft`; the foreground hero review uses `--shadow-lift`. Exact shadow values live in the sidecar. The hero's back sheet tilts to suggest a review stack. Tone selections and active tabs use the shared small shadow.

## Shapes

Shared large corners shape buttons and hero sheets; larger shell corners shape the dashboard and hero ground. KPI and draft insets use the draft radius. Chips have tighter corners; avatars and sentiment bars use circles or pill ends. Thin borders organize the workspace. The logo is a speech bubble with an integrated checkmark.

## Components

### Buttons
Basil primary actions use warm-white text; outline actions use warm paper with a border; ghost actions take a muted hover fill. Shared buttons have a (44px) minimum height and hero actions use (48px). Primary hover reduces background opacity to (80%); pressing moves down (1px). Disabled controls reduce opacity and block pointer input. Global visible focus uses a (2px) basil outline with (4px) offset; component rings supplement it.

### Chips
Small SVG icons accompany sentence-case status labels and lightly tinted fills. Ready/approved uses basil, held uses tomato, review-first uses amber. Topic tags instead use neutral strokes and muted text. Sentiment retains explicit positive/mixed/negative words.

### Cards / Containers
The dashboard is one bordered shell with flat divided regions. Full-width review rows tint on hover and use a (5%) basil/card mixture when selected; the selected avatar becomes basil. Drafts sit in warm-paper insets. Rows do not each receive floating-card shadows.

### Inputs / Fields
Inputs and textareas use the stronger input stroke, rounded corners, muted placeholders and a basil focus ring. Invalid fields use tomato border/ring treatments. Textareas expand for content and retain visible or accessible labels. Business-name inputs follow the shared (44px) minimum control height.

### Navigation
The solid warm-paper header stays sticky with a bottom border and an (80px) minimum inner height. Bricolage identity anchors the left; source and hiring actions sit on the right. The text link hides below (640px). Workspace tabs disappear when both panes fit.

### Review and Reply Workspace
Tone is a native radio group in a bordered muted track; its selected tile is light paper with basil text. Selecting a review opens the reply pane on mobile. Edit, copy and approve actions remain beside the draft. Local approval is stated explicitly; low-rating and negative-review holds stay visible through labelled alerts.

Motion uses one easing (`cubic-bezier(0.2, 0, 0, 1)`) with (120ms) control feedback, (240ms) draft/panel entrances and (400ms) hero movement. Reduced motion disables animation, transitions, smooth scrolling and animated text reveal.

## Do's and Don'ts

### Do:
- **Do** use warm surface layers and basil primary actions.
- **Do** pair status color with readable labels and SVG icons.
- **Do** retain mobile feed/reply tabs, two-by-two KPIs and visible focus.
- **Do** label fictional samples, placeholder replies and local approval.
- **Do** honor reduced-motion preferences across CSS and component motion.

### Don't:
- **Don't** carry the discarded dark/violet Lab Kit identity into new ReplyRight surfaces.
- **Don't** use the golden rating-star color as small body text.
- **Don't** add a separate floating shadow to every review row.
- **Don't** imply that this demo posts approved replies externally.
