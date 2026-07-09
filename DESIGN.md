---
name: Lucky Mahar
description: Spin-the-wheel giveaway tool for streamers and live events — festive, ceremonial, and built for broadcast.
colors:
  broadcast-gold: "#f5c542"
  gold-dim: "#e0a82e"
  void-stage: "#0a0a0f"
  deep-stage: "#15151d"
  card-shadow: "#1a1a26"
  wedge-dark: "#1e1e2a"
  wedge-deep: "#2a2333"
  wedge-won: "#3a3a44"
  studio-white: "#f5f5f0"
  muted-signal: "#9ca3af"
typography:
  display:
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.4rem, 4vw, 2rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.06em"
rounded:
  pill: "999px"
  card: "20px"
spacing:
  sm: "0.75rem"
  md: "1.25rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.broadcast-gold}"
    textColor: "{colors.void-stage}"
    rounded: "{rounded.pill}"
    padding: "0.75rem 2rem"
  button-primary-hover:
    backgroundColor: "{colors.broadcast-gold}"
    textColor: "{colors.void-stage}"
    rounded: "{rounded.pill}"
    padding: "0.75rem 2rem"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.broadcast-gold}"
    rounded: "{rounded.pill}"
    padding: "0.75rem 2rem"
  popup-card:
    backgroundColor: "{colors.card-shadow}"
    textColor: "{colors.studio-white}"
    rounded: "{rounded.card}"
    padding: "2.5rem 2rem"
---

# Design System: Lucky Mahar

## 1. Overview

**Creative North Star: "The Golden Hour Draw"**

Lucky Mahar is a ceremony, not an app. It is built for a specific moment: the breath before the wheel lands, the tension of the slowdown, the rush of the reveal. The visual system exists entirely in service of that moment. Every design choice — the near-black stage, the single gold accent, the spare controls — amplifies the drama of the spin rather than competing with it.

The palette is a stage setup: near-void backgrounds that force the eye to the wheel, one chromatic color (Broadcast Gold) reserved for what matters most, and a single-family type system that is readable at a glance and invisible the rest of the time. This is not a productivity tool. It is a broadcast prop — designed to look extraordinary on a stream frame.

The system explicitly rejects two failure modes. The first is generic SaaS: gradient-heavy, blue-primary, product-hunt-ish — a treatment that drains all event energy from the interface. The second is cheap casino: neon overload, red-black velvet, stacked gold filters — a treatment that reads as low-budget and undermines the streamer's credibility. Lucky Mahar lives between those registers: festive without being garish, dramatic without being gimmicky.

**Key Characteristics:**
- Single chromatic accent (Broadcast Gold) against a near-black tonal stage
- Elevation via glow — gold light, not hard shadows
- Readable at broadcast resolution; every label survives a stream thumbnail
- Controlled animation: the spin builds tension, the reveal is the payoff, idle state is calm
- Vietnamese-language UI with full diacritic support

## 2. Colors: The Golden Hour Palette

One chromatic color on a void. The gold's rarity is the point — it marks only what matters.

### Primary
- **Broadcast Gold** (`#f5c542`): The sole chromatic accent. Used on the spin button, the winner name in the popup, the Hall of Fame IDs, the SVG hub center, and the pointer. Appears nowhere as decoration — only as signal.
- **Dimmed Gold** (`#e0a82e`): A lower-energy sibling to Broadcast Gold. Used for SVG stroke work and button active states where full gold would overload the eye.

### Neutral
- **Void Stage** (`#0a0a0f`): Page-level background. The deepest layer. Never used as text.
- **Deep Stage** (`#15151d`): Surface-level background. The Hall of Fame sidebar, app background behind components.
- **Card Shadow** (`#1a1a26`): Card/popup background. One step lighter than Deep Stage; sufficient contrast to separate surfaces without reaching for borders.
- **Wedge Dark** (`#1e1e2a`): Wheel wedge fill, even-indexed slots.
- **Wedge Deep** (`#2a2333`): Wheel wedge fill, odd-indexed slots. Slight warm-cool alternation for visual differentiation at small scale.
- **Won Wedge** (`#3a3a44`): A spent slot — lighter than the active wedges, used at reduced opacity to show withdrawal without dramatic contrast.
- **Studio White** (`#f5f5f0`): Primary text. Near-white with a trace of warmth. ≥ 4.5:1 against all background surfaces.
- **Muted Signal** (`#9ca3af`): Supporting text, labels, timestamps, separator text. Passes 4.5:1 against Void Stage and Deep Stage.

### Named Rules
**The One Accent Rule.** Broadcast Gold is the only color with chromatic energy on the entire surface. It marks winners, controls, and moments of importance. No second accent color, no tinted gradients, no secondary palette. Its rarity is what makes it read as reward.

**The Void-First Rule.** Start from the darkest surface and build up through tonal steps. Never introduce a light surface unnecessarily. The drama comes from density, not from decoration.

## 3. Typography

**All text:** 'Segoe UI', system-ui, -apple-system, sans-serif

A single-family system. The humanist warmth of Segoe UI at the weights this system uses reads as confident and broadcast-ready without tipping into sterility. Because there's only one family, weight and size do all hierarchy work — no pairing, no collision.

**Character:** Precise without being cold. Heavy weights for impact; the lightest weight used is 400. Vietnamese diacritics render correctly across the font stack.

### Hierarchy
- **Display** (800, clamp(1.4rem–2rem), lh 1.1, -0.02em tracking): Page title "Vòng Quay May Mắn" only. The largest text element; accent color.
- **Title** (700, 1.2rem, lh 1.2): Counter value (2rem / 800), section headings like "Hall of Fame". Used sparingly.
- **Body** (400–600, 0.85–1rem, lh 1.5): Subtitle, table cells, popup supporting text. Keep ≤ 65ch line length where prose appears.
- **Label** (600, 0.75rem, uppercase, 0.06em tracking): Table headers, status labels. The only uppercase text in the system.

### Named Rules
**The Weight-Only Hierarchy Rule.** Typography hierarchy is established by weight and size alone — no color switching for hierarchy (color is reserved for signal, not structure), no italic for emphasis, no decorative fonts.

**The Uppercase Lock Rule.** Uppercase text appears only at the Label level (table headers). Uppercase at larger sizes or as a heading technique is prohibited — it reads as AI scaffold, not design voice.

## 4. Elevation

This is a glow-on-dark system. Depth is produced by three mechanisms working together, not by conventional box-shadow stacking.

**Layer 1 — Tonal stepping.** Page background (Void Stage) → sidebar surface (Deep Stage) → popup card (Card Shadow). Each surface is a step lighter; contrast is sufficient without borders. Borders exist only at threshold points (the column divider, the table row separator) and are translucent gold rather than gray.

**Layer 2 — Gold ambient glow.** Emphasis elements emit a soft gold light rather than a hard drop-shadow. The spin button has a gold box-shadow that intensifies on hover. The popup card has a wide gold ambient glow plus a deep black drop-shadow to lift it from the stage. This is the system's primary drama mechanism.

**Layer 3 — SVG drop-shadow.** The wheel itself has a `drop-shadow(0 4px 32px rgba(0, 0, 0, 0.6))` filter — deep, diffuse, cinematic. The stage-light effect comes from this plus the gold glow of the hub.

### Shadow Vocabulary
- **Wheel** (`filter: drop-shadow(0 4px 32px rgba(0,0,0,0.6))`): Deep cinematic shadow under the SVG wheel. Applied to the entire wheel element.
- **Button glow** (`box-shadow: 0 4px 20px rgba(245,197,66,0.35)`): Default state of the primary spin button. Intensifies to `0 6px 28px rgba(245,197,66,0.5)` on hover.
- **Popup ambient** (`box-shadow: 0 0 60px rgba(245,197,66,0.15), 0 24px 64px rgba(0,0,0,0.6)`): The winner popup card. Wide gold ambient + deep black lift.

### Named Rules
**The Glow-Not-Lift Rule.** Shadows serve as glow, not as physical lift cues. The gold shadows suggest radiated light, not material elevation. Hard, architectural drop-shadows are prohibited on UI surfaces (buttons, cards, sidebar). Reserve those for the SVG wheel only.

## 5. Components

### Spin Button (Primary Action)
High-voltage restraint: bold enough to dominate the stream frame, precise enough to not look cheap.

- **Shape:** Full pill (999px radius)
- **Default:** Broadcast Gold background, Void Stage text (#0a0a0f), 700 weight, 1rem size. Gold ambient glow (0 4px 20px rgba(245,197,66,0.35)).
- **Hover:** Slight upward lift (-1px translateY), glow intensifies.
- **Active/press:** 2px downward, scale 0.97.
- **Spinning state:** Gold background, reduced opacity (0.8), pulse animation.
- **Done state:** Card Shadow background, Muted Signal text, no glow. The gold withdraws when the task is complete.
- **Disabled:** 45% opacity, cursor not-allowed.
- **Padding:** 0.75rem 2rem, min-width 160px.

### Export Button (Ghost)
- **Shape:** Full pill (999px radius)
- **Default:** Transparent background, Broadcast Gold text and 1.5px gold border.
- **Hover:** Subtle gold background fill (rgba(245,197,66,0.1)).
- **Done highlight:** Slightly deeper gold fill (rgba(245,197,66,0.12)) with a soft gold ambient glow. The export becomes the hero once all winners are drawn.

### Winner Popup Card
The peak moment of the session. Should feel like a TV lower-third meet a reveal card.

- **Shape:** 20px radius (gently curved, not sharp-edged, not bubble-round).
- **Background:** Card Shadow (#1a1a26) with a wide gold ambient glow + deep black box-shadow.
- **Entrance:** Scale from 0.75 to 1.0 with a slight overshoot (cubic-bezier(0.34, 1.56, 0.64, 1)) — the spring suggests physical presence. Reduced motion: no animation.
- **Winner name:** 2.4rem, 800 weight, Broadcast Gold, gold text-shadow.
- **"Chúc Mừng" label:** 1rem, 600 weight, uppercase, 0.12em tracking, Muted Signal — small and ceremonial, never the hero.
- **Close button:** Ghost variant of the standard pill button.

### Hall of Fame Table
- **Container:** Deep Stage background, no border-radius (flush to sidebar edge), top-padded internal layout.
- **Header row:** Sticky. Label typography (0.75rem, uppercase, 0.06em tracking, Muted Signal). Bottom border in translucent gold.
- **Data rows:** 0.85rem. Rank in Muted Signal. ID in Broadcast Gold (600 weight). Time in Muted Signal.
- **Row entrance:** Slide-in from 8px below (0.32s, cubic-bezier(0.16, 1, 0.3, 1)).
- **No cards.** The table is a table, not a list of cards.

### Lucky Wheel (Signature Component)
- **SVG, 400×400 viewBox**, rendered at clamp(360px, 34vw, 600px) desktop / clamp(340px, 42vw, 500px) tablet / min(90vw, 420px) mobile, aspect-ratio: 1. Outer wrapper carries a gold ring + glow box-shadow (`0 0 0 2px`, `0 0 35px`, inset highlight).
- **30 wedges** alternating `#24222F` / `#1C1A26` (screen-local tokens `--lw-wedge-a`/`--lw-wedge-b`), separated by a thin gold line. Won wedges shift to Won Wedge at 45% opacity.
- **Pointer triangle:** Fixed at top (does not rotate), gold gradient fill (`#FFE97C` → `#E2A823`), soft drop-shadow.
- **Hub:** Three concentric circles — outer gold ring → dark middle → gradient gold center button.
- **Labels:** 12px, Segoe UI 600 weight, oriented **radially** (hub → rim), not tangentially — a 12° tangential slice is only ~27px wide at any single radius, too narrow for names, so labels run outward along the spoke where ~150px of straight room is available. Labels in the left half of the wheel are rotated +180° from the raw radial angle so every name stays upright and reads left-to-right (a plain `midDeg` rotation leaves that half upside-down/mirrored). Names longer than 11 characters are truncated with an ellipsis. Won labels: 400 weight, 50% opacity.
- **Outer rings:** Two decorative circles (dimmed gold at low opacity) creating a subtle halo effect.

Local screen tokens (`--lw-*`, defined in `lucky-wheel.component.scss` `:host`) extend this palette for the wheel screen only — e.g. the title gradient, the progress-card surface, and the Hall of Fame panel gradient/border — without touching the shared global tokens the Lobby screen still uses.

## 6. Do's and Don'ts

### Do:
- **Do** use Broadcast Gold exclusively as the chromatic accent. One color, used precisely, on controls, winners, and moments of importance only.
- **Do** keep idle state calm. The spin button should glow; nothing else should demand attention before the wheel is spinning.
- **Do** size the wheel as the dominant visual element. On every layout, the wheel should occupy more visual weight than any other element.
- **Do** use `filter: drop-shadow` on the SVG wheel. The deep shadow is part of the stage-light effect.
- **Do** scale the popup entrance with a spring curve — physical presence matters at the moment of reveal.
- **Do** export the Hall of Fame table as a clean list. Streamers share screenshots; the data must be legible.
- **Do** include `@media (prefers-reduced-motion: reduce)` alternatives for every animation. The spin can resolve instantly; the popup can appear without the scale spring.
- **Do** use `aria-live="polite"` on the winner counter and any state changes visible to screen readers.

### Don't:
- **Don't** introduce a second accent color. Not even for the export button highlight, not even for the "done" state. The gold withdraws; nothing else fills its place. (See: The One Accent Rule.)
- **Don't** use gradient text (`background-clip: text`) on any element, **except** the Lucky Wheel screen's page title ("Vòng Quay May Mắn"), which uses a two-stop gold gradient (`#FFE784` → `#F6B927`) per an explicit reference-design request. This is a deliberate, single-use exception — do not extend gradient text to any other heading, label, or screen.
- **Don't** use glassmorphism (`backdrop-filter: blur`) as decoration. This system uses solid dark surfaces.
- **Don't** give every section an uppercase tracked eyebrow label. The only uppercase text in this system is table headers. "HALL OF FAME" is the single exception permitted because it is a table title, not a section kicker.
- **Don't** use bounce or elastic easing curves anywhere except the popup entrance (where the spring is deliberate). All other animations use ease-out exponential curves.
- **Don't** add border-left color stripes to cards, list items, or rows. Not as rank markers, not as highlights. Use color on the text itself instead.
- **Don't** make the interface look like generic startup software.** No blue primary, no gradient hero, no product-hunt aesthetic — this is a live event tool. (Anti-reference: generic SaaS / startup-ish.)
- **Don't** add casino-aesthetic elements: red and black velvet color combinations, neon overloads, stacked gold glow effects on every surface. Festive is earned through restraint. (Anti-reference: cheap casino / slot machine.)
- **Don't** use light backgrounds. The system is dark-native. A light mode breaks the stage metaphor entirely.
