---
name: OnRoad tenant sites
description: A private advisory lounge per agent, themed entirely by tenant tokens; the concierge is the front door.
colors:
  background: "#0e0d0b"
  foreground: "#f3eee5"
  card: "#17150f"
  muted: "#1f1c16"
  muted-foreground: "#b3a991"
  border: "#2f2a20"
  primary: "#c9a54c"
  primary-foreground: "#14110a"
  accent: "#e8d9b0"
  night-ink: "#0b0a08"
  lounge-text: "#f5f3ee"
  lounge-ink: "color-mix(in srgb, #0b0a08 93%, var(--primary))"
  lounge-muted: "color-mix(in srgb, #f5f3ee 72%, transparent)"
  lounge-glass: "color-mix(in srgb, #0b0a08 58%, transparent)"
  lounge-glass-line: "color-mix(in srgb, #f5f3ee 16%, transparent)"
  sidebar: "color-mix(in srgb, var(--foreground) 86%, var(--accent))"
  sidebar-fg: "var(--background)"
  sidebar-mark: "color-mix(in srgb, var(--primary) 80%, var(--sidebar-fg))"
  platform-canvas: "#ffffff"
  platform-sunken: "#f5f1fd"
  platform-surface: "#ffffff"
  platform-ink: "#1c1233"
  platform-ink-2: "#3f3558"
  platform-ink-3: "#4c4264"
  platform-quiet: "#5e5577"
  platform-line: "#e3dcf1"
  platform-line-input: "#b8acd0"
  platform-brand: "#6a2bd1"
  platform-brand-hover: "#5720b3"
  platform-brand-soft: "#efe6fd"
  platform-inverse: "#1f1042"
  platform-feature: "#5a22b8"
  platform-feature-deep: "#3a1689"
  platform-dark-canvas: "#0f0b1a"
  platform-dark-surface: "#1a142d"
  platform-dark-ink: "#eee9f8"
  platform-dark-line: "#2d2445"
  platform-dark-brand: "#7c44e8"
  platform-dark-brand-ink: "#c7acfb"
typography:
  display:
    fontFamily: "var(--font-heading)"
    fontSize: "clamp(2.6rem, 6vw, 4.75rem)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.01em"
  display-lobby:
    fontFamily: "var(--font-heading)"
    fontSize: "clamp(2.2rem, 4.6vw, 3.6rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  numeral:
    fontFamily: "var(--font-heading)"
    fontSize: "clamp(3.2rem, 6vw, 5rem)"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "lnum"
  headline:
    fontFamily: "var(--font-heading)"
    fontSize: "clamp(1.8rem, 3vw, 2.6rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  title:
    fontFamily: "var(--font-heading)"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.2
  body-ui:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.98rem"
    fontWeight: 400
    lineHeight: 1.7
  body:
    fontFamily: "var(--font-body)"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  label-ui:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 400
    lineHeight: 1.4
  admin:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  base: "2px"
  bubble: "6px"
  panel: "8px"
  composer: "12px"
  pill: "999px"
  admin: "8px"
  admin-card: "14px"
spacing:
  shell-inset: "16px"
  sidebar-width: "240px"
  content-offset: "256px"
  chat-column: "640px"
  section-y: "80px"
  section-y-md: "112px"
  panel-pad: "36px"
components:
  lounge-chip:
    backgroundColor: "{colors.lounge-glass}"
    textColor: "{colors.lounge-text}"
    typography: "{typography.label-ui}"
    rounded: "{rounded.pill}"
    padding: "7px 15px"
  lounge-composer:
    backgroundColor: "color-mix(in srgb, #0b0a08 62%, transparent)"
    textColor: "{colors.lounge-text}"
    rounded: "{rounded.composer}"
    padding: "10px"
  lounge-send:
    backgroundColor: "color-mix(in srgb, var(--accent) 22%, transparent)"
    textColor: "{colors.lounge-text}"
    rounded: "{rounded.bubble}"
    size: "40px"
  lounge-send-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.night-ink}"
  lounge-submit:
    backgroundColor: "{colors.accent}"
    textColor: "#120f09"
    typography: "{typography.body-ui}"
    rounded: "{rounded.base}"
    padding: "14px 19px"
  lounge-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    typography: "{typography.body-ui}"
    rounded: "{rounded.base}"
    padding: "14px 22px"
  lounge-input:
    backgroundColor: "color-mix(in srgb, #0b0a08 55%, transparent)"
    textColor: "{colors.lounge-text}"
    typography: "{typography.body-ui}"
    rounded: "{rounded.base}"
    padding: "12px 15px"
  lounge-nav-item:
    backgroundColor: "transparent"
    textColor: "color-mix(in srgb, var(--sidebar-fg) 82%, transparent)"
    typography: "{typography.body-ui}"
    rounded: "{rounded.base}"
    padding: "12px 16px"
  lounge-nav-item-active:
    backgroundColor: "color-mix(in srgb, var(--sidebar-fg) 9%, transparent)"
    textColor: "{colors.sidebar-fg}"
  lounge-cta:
    backgroundColor: "{colors.sidebar-fg}"
    textColor: "{colors.sidebar}"
    rounded: "{rounded.base}"
    padding: "12px 16px"
  lounge-sidebar:
    backgroundColor: "{colors.sidebar}"
    textColor: "{colors.sidebar-fg}"
    rounded: "{rounded.panel}"
    width: "{spacing.sidebar-width}"
  story-panel:
    backgroundColor: "{colors.lounge-ink}"
    textColor: "{colors.lounge-text}"
    rounded: "{rounded.panel}"
  bubble-assistant:
    backgroundColor: "color-mix(in srgb, #0b0a08 66%, transparent)"
    textColor: "{colors.lounge-text}"
    rounded: "{rounded.bubble}"
    padding: "10px 14px"
  bubble-user:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.night-ink}"
    rounded: "{rounded.bubble}"
    padding: "10px 14px"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.base}"
    padding: "13px 26px"
  button-primary-hover:
    backgroundColor: "color-mix(in srgb, var(--primary) 85%, var(--foreground))"
  button-outline:
    backgroundColor: "transparent"
    textColor: "currentColor"
    rounded: "{rounded.base}"
    padding: "13px 26px"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.base}"
    padding: "11px 14px"
  project-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.base}"
    padding: "20px"
  platform-button-primary:
    backgroundColor: "{colors.platform-brand}"
    textColor: "#ffffff"
    typography: "{typography.admin}"
    rounded: "{rounded.admin}"
    padding: "9px 17px"
  platform-button-primary-hover:
    backgroundColor: "{colors.platform-brand-hover}"
  platform-card:
    backgroundColor: "{colors.platform-surface}"
    textColor: "{colors.platform-ink}"
    rounded: "{rounded.admin-card}"
    padding: "24px"
---

# Design System: OnRoad tenant sites

## Overview

**Creative North Star: "The Advisor's Private Lounge"**

Every tenant site is one advisor's private room, not a listings portal. In the Lounge layout the conversation is the homepage: a floating sidebar holds the room together, a blurred and theme-tinted photograph sets the light, and the advisor's face, name and composer sit in the middle of it. The visual system has no fixed palette. It is a set of **token roles** (background, foreground, card, muted, muted-foreground, border, primary, primary-foreground, accent, heading font, body font, radius) that each tenant fills, either from a named preset or by overriding single roles. Everything else is derived from those roles with `color-mix()`, so any preset lands coherently.

Two layouts share the tokens. **Lounge** (default for new sites per PRODUCT.md) is the sidebar shell with a chat-first home, a numbered story About and a contact lounge. **Classic** is the incumbent top nav with long scrolling sections. The **platform** (landing page, sign-in and the admin dashboard) is a separate surface carrying the ON ROAD brand identity (violet on lavender, deep-purple panels, the pen-nib wordmark), in light and dark, and never reads tenant tokens.

The frontmatter values for the tenant roles are the **Luxury Gold** preset, which is also the fallback preset when a tenant has none. Rounded values are resolved against Luxury Gold's base radius (2px); in code they are offsets from the tenant's `--radius`.

**Key Characteristics:**
- Tenant tokens in, derived roles out: no tenant-facing colour is hard-coded except the night ink of photographic regions.
- Two grounds in Lounge: the theme ground (page) and the photographic night ground (backdrop, page headers, story panels, contact).
- An inverted sidebar: the theme's foreground, warmed by its accent, becomes the sidebar's ground.
- The tenant's heading face for names, titles and numerals; Hanken Grotesk as the workhorse UI face for every control in Lounge.
- One easing curve, cubic-bezier(0.22, 1, 0.36, 1), behind every reveal and layout transition.

## Colors

The palette is a role contract filled per tenant; the presets below are the named value sets shipped in `src/lib/theme.ts`.

### Primary
- **Tenant Primary** (`{colors.primary}`, Luxury Gold value in frontmatter): the brand mark. Active nav marker, sidebar monogram (mixed toward sidebar-fg), classic primary buttons, prices on project cards, focus outlines in the sidebar, and a 10% tint over every backdrop.
- **Primary Foreground** (`{colors.primary-foreground}`): text on primary fills.

### Secondary
- **Tenant Accent** (`{colors.accent}`): the Lounge's live colour. On a photograph it is used as **Lounge Accent**, the accent lifted to at least oklch lightness 0.8 (a 55% white mix where relative colour is unsupported), so dark brand accents such as calm green or navy stay legible on night ground. The solid submit button is the brand primary on the theme ground and Lounge Accent on a photograph. The accent word in display names and page titles, the user's chat bubble, send button on hover, the solid submit button, chip/composer/input focus rings, caret colour, contact channel icons, and the short rule under each story chapter. Also warms the sidebar ground.

### Neutral (tenant roles)
- **Background / Foreground** (`{colors.background}`, `{colors.foreground}`): page ground and text. In Lounge they also swap roles to make the sidebar.
- **Card / Muted / Muted Foreground / Border**: card fills, quiet fills, secondary text, hairlines (applied globally to every border).

### Neutral (Lounge night ground, fixed)
- **Night Ink** (`{colors.night-ink}`): the only hard-coded tenant-side colour. Every photographic region is night-toned so light type reads on any preset. **Lounge Ink** is night ink with 7% primary.
- **Lounge Text / Lounge Muted** (`{colors.lounge-text}`, `{colors.lounge-muted}`): warm off-white type on photo, and its 72% muted step.
- **Glass / Glass Line** (`{colors.lounge-glass}`, `{colors.lounge-glass-line}`): 58% night ink with a 16% off-white hairline, for chips, menu button, contact channel list.

### Presets (named value sets)
| Role | Luxury Gold | Modern | Minimal | Desert Sand |
|---|---|---|---|---|
| background | frontmatter | #ffffff | #fafaf9 | #f7f1e8 |
| foreground | frontmatter | #0f172a | #1c1917 | #2b2118 |
| card | frontmatter | #f8fafc | #ffffff | #fffaf3 |
| muted | frontmatter | #f1f5f9 | #f5f5f4 | #efe5d6 |
| muted-foreground | frontmatter | #64748b | #78716c | #7a6a58 |
| border | frontmatter | #e2e8f0 | #e7e5e4 | #e2d4bf |
| primary | frontmatter | #0f766e | #1c1917 | #a0522d |
| primary-foreground | frontmatter | #ffffff | #fafaf9 | #fffaf3 |
| accent | frontmatter | #14b8a6 | #a8a29e | #d4a373 |
| heading font | Playfair Display | Plus Jakarta Sans | DM Serif Display | Libre Baskerville |
| body font | Cormorant Garamond | Inter | Manrope | Outfit |
| radius | 0.125rem | 0.75rem | 0rem | 0.5rem |

### Platform (landing, sign-in, admin): fixed, separate, light and dark
The platform never reads tenant tokens and tenant sites never read platform tokens. Its colours are semantic roles defined once in `globals.css` ("Platform tokens") as `--c-*` variables, exposed to Tailwind as utilities (`bg-surface`, `text-ink`, `border-line`, `bg-brand`, …). Components use roles, never hex.

| Role | Use | Light | Dark |
|---|---|---|---|
| canvas | page ground | #ffffff | #0f0b1a |
| sunken | alternate sections, admin ground (lavender) | #f5f1fd | #130e21 |
| subtle | quiet fills, segmented controls | #faf8fe | #161126 |
| surface | cards, inputs, bars, menus | #ffffff | #1a142d |
| wash / wash-soft / hover | selected nav, row hover, control hover | #efe9fb / #f8f5fe / #f3eefc | #261e3e / #1f1834 / #231b39 |
| ink → ink-2 → ink-3 → quiet → faint | headings → nav → body → secondary → hints and icons (aubergine, never slate) | #1c1233 → #3f3558 → #4c4264 → #5e5577 → #6f6689 | #eee9f8 → #cdc4e0 → #b3a9c9 → #a097b8 → #8a80a3 |
| line-soft < line < line-strong < line-input < line-bold | hairlines → default → chips/tabs → fields → field hover | #efeaf8 … #8b80a6 | #221a36 … #6b5f8c |
| brand | fills: primary buttons, active tab, focus rings | #6a2bd1 | #7c44e8 |
| brand-ink / brand-strong | link and accent text / text on brand-soft | #6a2bd1 / #46178f | #c7acfb / #ded0fd |
| brand-soft / brand-tint / brand-line | selected washes / faint washes / violet borders | #efe6fd / #f8f3ff / #d3c0f7 | #2c1b58 / #1e1539 / #4d358c |
| inverse (+ inverse-line) | the deep-purple panel: steps band, featured plan, avatars | #1f1042 | #241549, edged #6b47cf |
| on-inverse-2 / on-inverse-accent | secondary text and marks on the inverse panel (fixed) | #d8cdee / #c9b3f7 | same |
| feature → feature-deep (+ -ink, -line, -glow, -soft, -strong) | the violet closing band, a vertical gradient with a lilac glow (fixed) | #5a22b8 → #3a1689 | same |
| glow | the violet light pooled behind the hero product | rgb(140 90 240 / 0.22) | rgb(124 68 232 / 0.26) |
| success / warning / danger | status text, each with -soft ground, -line border, -strong or -fill | greens, ambers, reds | lifted for 4.5:1 on dark |

**Theme choice.** System by default (`prefers-color-scheme`); a stored choice (`localStorage` key `ep-theme`) sets `data-theme` on `<html>` before first paint, so there is no flash. The landing bar, the sign-in pages and the admin mobile bar carry a one-tap sun/moon button; the admin sidebar carries System / Light / Dark. Switching eases colours over 0.3s; loading never animates.

**Stays fixed in both themes.** Anything that depicts a tenant's site (the landing hero mock and Lounge thumbnail, the template thumbnails, the "How buyers see it" project card, colour-preset swatches and the live theme preview) and the dark preview toolbar. The inverse panel's own content (light text on deep purple) is also fixed.

## Typography

**Display Font:** the tenant heading font (`--font-heading`, with Georgia, serif)
**Body Font:** the tenant body font (`--font-body`, with system-ui, sans-serif)
**UI Font (Lounge only):** Hanken Grotesk 400/500/600 (with ui-sans-serif, system-ui)

**Character:** the tenant's face carries identity (names, titles, chapter numerals, card titles, channel labels); Hanken Grotesk carries everything a buyer operates or scans (nav, chips, composer, inputs, subtitles, card metadata). Headings get -0.01em tracking globally.

### Hierarchy
- **Display** (400, clamp(2.6rem, 6vw, 4.75rem), 1.04): page-header and contact titles on photo, last word in accent.
- **Display Lobby** (400, clamp(2.2rem, 4.6vw, 3.6rem), 1.05): the advisor's name on the chat home; condenses to 1.125rem in the talking header.
- **Numeral** (400, clamp(3.2rem, 6vw, 5rem), 1, lining figures): story chapter numbers "01", "02", at 62% lounge-text on mobile and 38% on desktop.
- **Headline** (400, clamp(1.8rem, 3vw, 2.6rem), 1.1, max 16ch): story chapter titles; Lounge CTA uses clamp(2rem, 4vw, 3rem).
- **Title** (400, 1.25 to 1.5rem): project card titles, contact form heading, channel labels (1.05rem).
- **Body UI** (400, 0.98rem, 1.7, max 46 to 56ch): subtitles and story text on Lounge.
- **Body** (400, 1.125rem, relaxed): classic section copy in the tenant body face.
- **Label UI** (400, 0.82rem): field labels and chips; keyboard hint at 0.72rem.

Classic headings: h2 at 1.875rem rising to 3rem at md; hero h1 at 2.25rem rising to 4.5rem.

### Named Rules
**The Accent Word Rule.** A Lounge display title colours its final word (or an explicit tenant-chosen tail) in accent. One accent span per title, never mid-sentence.

**The Two Faces Rule.** In Lounge, controls and metadata use Hanken Grotesk with tabular lining numerals on cards; the tenant faces never set a button, input or nav label.

## Layout

**Lounge shell.** A fixed sidebar card 240px wide, inset 16px from top, bottom and left, from 1024px up; content is offset 256px. Below 1024px the sidebar becomes a spring-driven drawer (min(19rem, 100vw - 4.5rem), inset 12px) behind a 48px glass menu button at top right, over a 60% black scrim. The sidebar stacks: a logo or monogram zone taking about 38% of its height, a hairline, the icon nav, flexible space, a hairline, the CTA.

**Chat home.** One full-height (100dvh) screen with no footer. Lobby: avatar 96px, name, subtitle centred in the upper area; 3 to 7 chips and the composer anchored at the bottom in a 640px column. Once talking, the title lifts into a compact header bar (40px avatar), messages fill the same 640px column, and the composer stays.

**Rooms.** Every photographic region (chat home, page header, story chapters, contact) is a room on the night ground that runs edge to edge, reaching back under the floating sidebar on desktop, with its content kept clear of the sidebar. Rooms never fade into the theme ground and are never separated by bands of it: consecutive rooms touch, divided by a 1px glass-line hairline.

**Inner pages.** A photographic page header (62vh when it leads a page and no project grid follows), then the story chapters directly beneath it on the same night ground, min 34rem tall on desktop, text in the left half over a gradient, photo masked in from the right. Content that is not photographic (project grid, closing CTA, footer) sits on the theme ground after the rooms. Contact sits entirely on the photo: channel list (0.85fr) beside the form panel (1.25fr) in a 72rem container.

**Classic.** Fixed transparent-over-hero header, sections in a 80rem container with 80px vertical padding (112px from 768px), 20px gutters.

**Breakpoints:** 640px (keyboard hint, gutters), 768px (story mask, grids), 1024px (sidebar vs drawer).

## Elevation & Depth

Lounge is layered, not flat: depth comes from the backdrop photograph (desaturated, sepia-warmed, darkened to 62%, blurred 5px, scaled 1.06), theme-tinted gradients, and glass (night ink at 55 to 70% with 8 to 14px backdrop blur). Shadows are soft and dark, used to float the shell and the composer over the photo. Classic is nearly flat: borders and card fills, with shadow only on the chat widget.

### Shadow Vocabulary
- **Shell float** (`box-shadow: 0 24px 60px -18px rgb(0 0 0 / 0.55), 0 2px 6px rgb(0 0 0 / 0.18)`): the sidebar card.
- **Composer float** (`box-shadow: 0 18px 50px -20px rgb(0 0 0 / 0.7)`): the composer; adds a 4px accent halo at 14% on focus.
- **Avatar lift** (`box-shadow: 0 18px 40px -12px rgb(0 0 0 / 0.8)`): the 96px lobby avatar.
- **CTA lift** (`box-shadow: 0 6px 18px -8px rgb(0 0 0 / 0.5)`, hover `0 10px 24px -10px rgb(0 0 0 / 0.6)` with -1px rise): sidebar CTA.
- **Accent glow** (`box-shadow: 0 10px 28px -12px color-mix(in srgb, var(--accent) 70%, transparent)`): the solid submit button.

### Named Rules
**The Glass-On-Photo Rule.** Glass (blurred translucent night ink) exists only over a photograph: chips, composer, menu button, contact channel list and form. On the theme ground, panels are opaque card fills with a border.

## Shapes

Corners follow the tenant radius and step up by fixed offsets: controls at the base radius, chat bubbles and send button at +4px, sidebar, story panels and contact panels at +6px, the composer at +10px. Chips and avatars are full pills/circles regardless of preset, so they stay soft even on Minimal's 0 radius. Hairlines are 1px: theme border on the ground, glass line on photo, sidebar line (14% sidebar-fg) inside the sidebar. The active nav item carries a 3px rounded marker bar just outside its left edge.

## Components

### Buttons
- **Solid submit (Lounge):** accent ground, near-black text (#120f09), Hanken 600 at 0.95rem, base radius, accent glow; hover lifts 1px and mixes 12% white. Used for "Send message" and Lounge CTA links.
- **Ghost (Lounge):** foreground text, 1px border at 28% foreground, base radius; hover turns the border accent with an 8% accent wash. Pairs with the solid submit ("Ask the concierge").
- **Sidebar CTA:** inverted against the sidebar, icon plus label, Hanken 500.
- **Classic primary / outline:** primary fill, 0.95rem with 0.04em tracking, hover mixes 15% foreground; outline is a 40% currentColor border turning primary on hover.
- **Focus:** 2px outline in accent (or primary in the sidebar), offset 2 to 3px.

### Chips
- **Style:** pill, glass ground, 86% lounge-text, Hanken 0.82rem, 8px blur. Suggested questions on the chat home only.
- **State:** hover turns the border 70% accent and deepens the glass; they stagger in at 40ms intervals.

### Cards / Containers
- **Story panel:** night-ink ground, panel radius, numeral, headline, body, 56px accent rule.
- **Project card:** card fill, 1px border turning primary on hover, base radius, 4:3 image zooming to 1.05 over 700ms, status tag on 90% background, metadata and price in the UI face with tabular figures.
- **Lounge panel card:** 88% card fill with border at panel radius, for content panels on the theme ground.

### Inputs / Fields
- **Lounge input (on photo):** 55% night ink, glass line border, base radius, Hanken 0.95rem, label above at 0.82rem lounge-muted. Focus: border 70% accent plus a 3px accent halo at 16%, no outline.
- **Composer:** glass block at composer radius with a 2-row borderless textarea and a 40px send button; caret in accent.
- **Classic input:** background ground, border, base radius; focus is a 2px primary outline at 60%.

### Navigation
- **Lounge sidebar nav:** Hanken 0.95rem, 18px line icons at 1.6 stroke, items at 82% sidebar-fg; hover 6% wash; active 9% wash, weight 500, icon in sidebar-mark, and the sliding 3px primary marker (spring 500/40).
- **Classic header:** uppercase 0.875rem with 0.18em tracking, transparent with white type over a hero, 95% background with 8px blur once scrolled.

### Concierge Thread (signature)
Assistant bubbles are 66% night ink glass with a hairline; user bubbles are solid accent with night-ink text; links in accent. The lobby-to-conversation transition shares `layoutId` between the lobby and bar avatar/title over 0.6s on the house easing. On every page load each room's photograph settles into focus (scale 1.16 to 1.06, blur 16px to 5px, brightness 0.38 to 0.62 over 1.6s on cubic-bezier(0.16, 1, 0.3, 1)); only the photograph moves, never the content. Story photographs sweep in from the right as they scroll into view (scroll-driven mask, desktop only, skipped where unsupported). All motion respects reduced-motion.

### Platform
**Identity.** Taken from the ON ROAD social work: violet on lavender light, deep purple panels, a lilac glow, pill-shaped actions. The wordmark (`src/components/brand/logo.tsx`, `currentColor`) draws its A as a pen nib on a bezier path, and that pen path is the page's one motif: section seams are soft bezier crests (`PathEdge`) carrying a pen-tool anchor (square point, level handle, two round control dots) that draws in on scroll, and the hero's promise is underlined by a bezier stroke with a square anchor at each end. No other ornament. The wordmark wears brand-ink (violet in light, lavender in dark); the favicon is the white nib on a violet tile.
**Type.** Marketing headings (`.platform` h1–h3 and `.p-display`) are League Spartan 700, a geometric face cut like the wordmark, tracked -0.02em; everything else is Geist. The admin and sign-in stay all Geist (Operate surfaces).
**Actions.** Landing calls to action are full pills; admin controls keep the 8px radius.

Geist; `.a-card` on surface with a line hairline at 12px radius and 24px padding; `.a-btn` 8px radius, 0.95rem/500, 44px tall, primary on brand, ghost on surface with a line-input border, danger on danger-soft; `.field` grids a 500-weight label, control and 0.82rem quiet hint; focus is a 2px brand outline. Every colour is a platform role, so each component works in light and dark without a variant.

## Do's and Don'ts

### Do:
- **Do** express every tenant-facing colour as a role token or a `color-mix()` of role tokens, so all four presets and any override render coherently.
- **Do** put light lounge-text type and glass controls on any photographic region, over night ink.
- **Do** set Lounge controls, labels and card metadata in Hanken Grotesk and keep the tenant heading face for names, titles and numerals.
- **Do** derive corner radii as offsets from the tenant radius (+4px bubbles, +6px panels, +10px composer); keep chips and avatars fully round.
- **Do** use cubic-bezier(0.22, 1, 0.36, 1) for reveals and layout transitions (0.35 to 0.7s) and honour prefers-reduced-motion.
- **Do** dissolve photo regions into the page ground (bottom 28% gradient to background).

### Don't:
- **Don't** place glass chips or the glass composer on the theme ground; they belong to the backdrop.
- **Don't** set theme foreground text directly on a photograph.
- **Don't** let platform roles leak into tenant sites, or tenant tokens into the landing page or `/admin`.
- **Don't** write a hex colour in a platform component; add or reuse a role in "Platform tokens" with both a light and a dark value.
- **Don't** hard-code a brand colour, font or copy for a tenant surface; everything is per-tenant.
- **Don't** carry the classic `.eyebrow` uppercase kicker into Lounge or new surfaces; Lounge titles stand without kickers.
