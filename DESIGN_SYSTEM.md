# SahSoeTRIP — Design System v1.0

## 1. Product Identity

SahSoeTRIP is a romantic digital travel journal for two people exploring the 63 historical provinces/cities of Vietnam.

Core feeling:
- Romantic
- Editorial
- Cinematic
- Warm
- Elegant
- Personal
- Spatial

SahSoeTRIP is NOT:
- A generic SaaS dashboard
- A booking marketplace
- A social network
- A generic AI-generated landing page
- A neon/cyberpunk interface

North-star statement:
> Our journey through Vietnam.

---

## 2. Color System

### Primary
- Forest: `#163C35`
- Deep Forest: `#0E2A25`

### Background
- Ivory: `#F7F3EA`
- Warm White: `#FCFAF5`

### Accent
- Terracotta: `#C96F52`

### Secondary
- Ocean: `#4F8790`
- Sand: `#D8C6A5`

### Text
- Ink: `#1D2421`
- Muted: `#6F766F`
- Subtle: `#9B9F98`

### Visual balance target
- 70% Ivory / Warm White
- 20% Forest
- 7% Neutral / Sand
- 3% Terracotta / Accent

Terracotta is an accent, not a primary surface color.

Do not introduce arbitrary colors without updating this design system first.

---

## 3. Typography

### Display / Story
Use a refined serif such as Playfair Display for:
- Hero headings
- Trip titles
- Province names
- Memory titles
- Editorial statements

### UI / Data
Use Inter for:
- Navigation
- Buttons
- Inputs
- Metadata
- Statistics
- Forms
- Tables

Rule:
> Serif communicates story. Sans-serif communicates interface.

Do not introduce additional fonts unless explicitly approved.

---

## 4. Layout Philosophy

Use editorial composition instead of repetitive dashboard grids.

Preferred characteristics:
- Large whitespace
- Strong typographic hierarchy
- Asymmetric composition when useful
- Full-width visual sections
- Image/text overlap where meaningful
- Intentional negative space
- Responsive behavior designed from the beginning

Avoid making every section a card.

Suggested card radius range: `12px–20px`.

Avoid excessive rounded containers such as `32px–40px` unless the component is intentionally expressive.

---

## 5. Component Philosophy

Use three broad card types:

### Editorial Card
For trips, provinces, and memories.
- Large imagery
- Strong typography
- Story-first hierarchy

### Utility Card
For expenses, checklists, settings, and compact information.
- Dense but clear
- Minimal decoration

### Floating Card
For contextual overlays and important journey states.
- Depth
- Subtle elevation
- Used sparingly

All feature UI should compose from shared primitives/components.

Do not create one-off visual systems per feature.

---

## 6. Image Direction

Photography should feel like a premium travel journal or magazine.

Preferred:
- Full-bleed photography
- Editorial crops
- Collage compositions
- Controlled overlap
- Memory-oriented visual storytelling

Avoid:
- Generic stock-photo grids
- Childish scrapbook styling
- Decorative images with no product purpose

The mood should be romantic and mature.

---

## 7. Motion Philosophy

Animation must communicate state, interaction, navigation, or story.

Never animate merely to demonstrate technical capability.

### Tier 1 — Micro
Examples: hover, buttons, toggles, tooltips.
Target duration: `120–220ms`.

### Tier 2 — UI Transition
Examples: modals, drawers, card expansion, page transition.
Target duration: `250–450ms`.

### Tier 3 — Cinematic
Examples: hero transitions, journey reveals, map transitions, memory reveals.
Target duration: `500–1000ms`.

### Tier 4 — 3D
Reserved for major spatial experiences such as the Vietnam journey map.

Motion personality:
- Smooth
- Natural
- Slightly cinematic
- Controlled

Prefer ease-out, cubic-bezier curves, and light spring motion.
Avoid hyperactive bouncing.

---

## 8. 3D Philosophy

3D is a product feature, not decoration.

Use 3D primarily for:
- Vietnam journey map
- Major journey transitions
- Hero experiences where depth adds meaning

Do NOT use 3D for:
- CRUD forms
- Expense entry
- Settings
- Routine data tables
- Basic dialogs

Performance is a first-class requirement. Prefer graceful degradation on weaker devices.

---

## 9. Signature Feature — 63 Province Map

The historical 63 provinces/cities are a fixed product dataset.

Each province has one of three primary states:
- `NOT_VISITED`
- `PLANNING`
- `VISITED`

Visual intent:
- NOT_VISITED: neutral
- PLANNING: terracotta accent / subtle glow
- VISITED: forest accent

### Interaction
Hover:
- Province lifts subtly
- Province name appears
- Compact metadata appears

Click:
- Camera/pan transition toward province
- Province receives visual focus
- Other provinces reduce emphasis
- Province information panel appears

Province panel may show:
- Province name
- Visit state
- Trip count
- Places
- Memories/photos
- Action to explore or plan

The map should feel like a visual representation of the couple's journey, not a generic map widget.

---

## 10. Journey Progress

Do not present progress as a generic BI dashboard.

Preferred language:
- Provinces discovered
- Next destination
- Latest adventure
- First trip
- Favorite place
- Recent memories

Example:
`17 / 63 provinces discovered`

Progress changes should have a restrained celebratory motion, not a flashy animation.

---

## 11. Navigation

Desktop navigation should stay minimal.

Primary areas:
- Journey
- Trips
- Map
- Memories
- Planning

Mobile should prefer a compact bottom navigation for primary destinations.

Avoid icon-heavy navigation with unclear labels.

---

## 12. Initial Screens

### 01 — Welcome / Landing
Purpose: introduce the SahSoeTrip world.

Hero direction:
> SahSoeTrip
> Two people. One journey. 63 provinces.

Primary CTA:
> Begin our journey

### 02 — Dashboard
Show:
- Journey progress
- Next trip
- Vietnam map
- Recent memories
- Latest activity

### 03 — Journey Map
Show:
- All 63 provinces
- State filters
- Interactive map
- Province details
- Progress

### 04 — Trips
Show:
- Upcoming trips
- Planning trips
- Completed trips

Trip cards use cover imagery and editorial hierarchy.

### 05 — Trip Detail
Show:
- Hero image
- Destination
- Dates
- Budget
- Itinerary
- Map
- Expenses
- Checklist
- Memories

### 06 — Memories
Use a chronological, visual timeline.

### 07 — Province Detail
Show:
- Province state
- Trips
- Places
- Memories
- Photos
- Notes
- Plan another trip

---

## 13. Design Tokens and Architecture

All shared visual decisions must have a single source of truth.

Suggested foundation:

```text
src/
├── app/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── map/
│   ├── trip/
│   ├── memory/
│   └── journey/
├── design/
│   ├── tokens.ts
│   ├── typography.ts
│   ├── motion.ts
│   └── themes.ts
├── lib/
├── hooks/
├── features/
└── styles/
```

Feature components must reuse existing design tokens and shared components.

---

## 14. Anti-Slop Rules

DO NOT:
- Invent random colors
- Invent random border radii
- Add arbitrary shadows
- Overuse gradients
- Overuse glassmorphism
- Add animation without purpose
- Add 3D decoratively
- Create duplicate components
- Introduce another UI library without approval
- Change tokens inside a feature
- Redesign existing screens while implementing unrelated features

ALWAYS:
- Reuse design tokens
- Reuse components
- Preserve hierarchy
- Preserve motion language
- Respect responsive behavior
- Prefer composition over decoration
- Keep accessibility and performance in scope

---

## 15. Brand Motifs & Illustrations

### Primary Mascot — Blue Whale
**Meaning:**
- Journey
- Exploration
- Calm
- Freedom
- Ocean

The blue whale is the primary emotional symbol of SahSoeTrip.
Use it for:
- major journey moments
- hero illustrations
- important empty states
- milestone celebrations
- selected map transitions
- occasional loading experiences

### Secondary Mascot — Crab
**Meaning:**
- Playfulness
- Shared moments
- Beach memories
- Personality

The crab is a secondary playful symbol.
Use it for:
- small empty states
- subtle UI moments
- memory-related illustrations
- playful notifications
- Easter eggs
- occasional decorative interactions

### Illustration Style
Both mascots must follow the same visual language as the existing design system:
- pastel blue oriented
- soft
- elegant
- editorial
- minimal detail
- friendly
- premium
- gentle

**Avoid:**
- childish cartoon aesthetics
- generic 3D mascot styles
- neon colors
- overly saturated colors
- excessive outlines
- mascot-heavy screens

### Usage Rule
Mascots are emotional accents, not primary UI components.
The product remains: **Romantic + Editorial + Cinematic + Airy**
The mascots must support the story instead of dominating the interface. Do not place a whale or crab on every page.

### Asset Architecture
Future illustration assets will be structured as follows:
```text
public/
└── illustrations/
    ├── whale/
    └── crab/

src/components/illustrations/
```

---

## 16. North-Star Rule

> SahSoeTrip is a romantic digital travel journal, not a generic travel dashboard.
>
> Every interaction should feel intentional, warm, and cinematic.
>
> The interface combines editorial typography, natural colors, spacious layouts, photography, subtle motion, and selective 3D experiences.
>
> 3D and animation enhance storytelling and navigation; they never exist only to show off technology.
>
> Every new feature must reuse the established design system instead of introducing a new visual language.
