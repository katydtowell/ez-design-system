# Figma library setup — EZFacility Design System

This is the build plan for spinning up a new Figma library file that mirrors the design system docs site one-to-one. Each docs page becomes a Figma page with the components and frames that document it.

---

## 1 · Bootstrap the file

1. **Create a new Figma file** in the EZFacility team. Name it `EZFacility Design System Library`.
2. Install the **Tokens Studio for Figma** plugin (free, from Figma Community).
3. In Tokens Studio: **Tools → Load from JSON → File** and upload `assets/downloads/ezfacility-tokens.json` from this repo. All ~80 tokens import as Tokens Studio sets. The JSON reflects the post-contrast-audit values — `text/tertiary-light` is `#506771` (not the older `#6e8b94`), `color/danger-on-dark` is `#f06b6b` (not the older `#e05a5a`), and the radius scale uses the role-based naming `xs/sm/md/lg/xl/2xl/pill`.
4. Click **Apply tokens to Figma variables**. The plugin creates a `global` variable collection with:
   - `Mode 1: Light` — the on-light values (`text.primary-light`, `surface.canvas-light`, etc.)
   - `Mode 2: Dark` — the on-dark values (`text.primary-dark`, `surface.canvas-dark`, etc.)
5. Manually create a **Mode** switch on the collection if Tokens Studio didn't already (Variables panel → Add mode → Light / Dark).
6. Save the file as a **library** (right-click file → "Publish styles and components" → choose this team's library).

---

## 2 · Variable collections to set up

Three collections, organized by token role:

### Collection A — `Color & Surface`
Modes: `Light` and `Dark`

- `color/primary` — `#00c28a` (both modes)
- `color/primary-pressed` — `#007060`
- `color/primary-hover` — `#00b07c`
- `color/danger` — `#b80e2a` light · `#f06b6b` dark
- `color/danger-cta` — `#d41840` (both modes)
- `color/warning` — `#7a6000` light · `#c9a300` dark
- `color/warning-surface` — `#ffce00`
- `color/info` — `#007074` light · `#00bcc2` dark
- `color/success` — `#00c28a`
- `surface/canvas` — `#f0f3f5` light · `#0a0e0f` dark
- `surface/card` — `#ffffff` light · `#182023` dark
- `surface/secondary` — `#dfe9ec` light · `#29373d` dark
- `surface/tertiary` — `#a1bdc6` light · `#3e535b` dark
- `border/default` — `#e2e8ea` light · `rgba(161,189,198,0.15)` dark
- `border/medium` — `rgba(62,83,91,0.20)` light · `rgba(161,189,198,0.20)` dark
- `text/primary` — `#182023` light · `#dfe9ec` dark
- `text/secondary` — `#3e535b` light · `#dfe9ec` dark
- `text/muted` — `#597179` light · `#a1bdc6` dark
- `text/tertiary` — `#506771` light · `#6e8b94` dark
- `text/disabled` — `rgba(0,0,0,0.4)` (mode-agnostic)
- `text/reversed` — `#ffffff` light · `#0a0e0f` dark

### Collection B — `Type, Shape & Spacing`
Single mode (mode-agnostic numerics).

- `font/family` — Fira Sans
- `font/size/2xs` (9), `micro` (10), `xs` (11), `sm` (12), `base` (13), `md` (14), `lg` (15), `xl` (18), `2xl` (22)
- `font/weight/regular` (400), `medium` (500), `semibold` (600), `bold` (700)
- `radius/xs` (2), `sm` (4), `md` (6), `lg` (8), `xl` (10), `2xl` (16), `pill` (999)
- `spacing` — 4 px base grid, 13 steps: `0` (0), `space-1` (4), `space-2` (8), `space-3` (12), `space-4` (16), `space-5` (20), `space-6` (24), `space-8` (32), `space-10` (40), `space-12` (48), `space-16` (64), `space-20` (80), `space-24` (96)

### Collection C — `Effects`
Three drop-shadow styles. Set via Effect styles (not variables, since Figma variables don't support shadows yet):

- `Effect/shadow-sm` — Drop shadow Y 1, blur 2, color `rgba(15,23,26,0.04)`
- `Effect/shadow-md` — Drop shadow Y 4, blur 16, color `rgba(15,23,26,0.06)`
- `Effect/shadow-lg` — Drop shadow Y 24, blur 48, color `rgba(0,0,0,0.5)`

---

## 3 · Page-by-page build plan

Mirror the docs site exactly. Each page below is a separate Figma page (`+ Add page` in the left rail). Use page emoji prefixes for grouping in Figma's page list.

### 🚀 Get started
- Cover: large EZFacility logomark + wordmark, "Design System" subtitle, version badge.
- A `Welcome` frame summarizing what's in the library.
- Three large tile shortcuts: Foundations / Styles / Components.

### 🏛️ Foundations — Overview
- Tile grid mirroring the docs Foundations overview.
- Six tiles: Accessibility / Adaptive design / Customization / Design tokens / Interaction states / Layout.

### 🏛️ Foundations — Accessibility
- Five principle frames: Color contrast · Focus visibility · Semantic structure · Motion · Touch targets.
- Each with a "What this means" callout (use `surface/secondary` light teal tint).

### 🏛️ Foundations — Adaptive design
- Four breakpoint frames: ≤ 600 / 601–1100 / 1101–1440 / ≥ 1441 with a sample top-bar layout in each.

### 🏛️ Foundations — Customization
- Three principles: Brand color · Logo & wordmark · Surfaces.

### 🏛️ Foundations — Design tokens
- Frame showing the token-roles spec table.
- Embed link to Tokens Studio plugin docs.

### 🏛️ Foundations — Interaction states
- Six frames: Rest · Hover · Focus · Pressed · Selected · Disabled with a sample button in each state.

### 🏛️ Foundations — Layout
- Spacing-scale visualization (every value with a bar).
- Page chrome diagram: 64 px top bar + 280 px sidebar + 880 px content max-width.

### 🏛️ Foundations — Logo & brand mark
- Place the SVGs from `/assets/img/logos/SVG/`.
- Frames: Primary lockup full color, Primary reversed, Logomark icon, Short lockup variants (4), Color treatments (5: Black, Slate, Grayscale, Green, White).
- Clear-space frames at the documented ratios — 1× the height of the EZ mark for both lockups, ½× the icon's width for the logomark.
- Min-size table.
- Do/Don't grid (4 examples: 2 do · 2 don't).
- A "Download everything" frame with two buttons pointing to the bulk-download zips (`ezfacility-logos-svg.zip` 18 KB · `ezfacility-logos-png.zip` 286 KB) — these zips ship from `/assets/downloads/` on the docs site.
- Per-variant download rows (SVG · PNG 1× · PNG 2× · PNG 3×) — these can be Figma component instances that use the link-button style if you want to mirror the docs UX.

### 🎨 Styles — Color
- Brand swatches with each token name.
- Validation colors (Success / Danger / Warning / Info).
- Dark + Light mode palette grids (surface, text, border).
- Token reference table.

### 🎨 Styles — Elevation
- Three sample cards demonstrating the three shadow tiers.

### 🎨 Styles — Icons
- Streamline Light core set (40 icons), 24×24 with 1.5 px stroke.
- Stroke + viewBox spec callout.

### 🎨 Styles — Motion
- Curve diagram for cubic-bezier(0.2, 0, 0.2, 1).
- Duration ladder: 100 / 150 / 250 / 300 ms.

### 🎨 Styles — Shape
- Seven radius samples in the documented scale.

### 🎨 Styles — Typography
- Get-the-font CTA frame.
- Type scale (9 sizes × 4 weights).
- Specimen frame.

### 🧩 Components — Overview
- Tile grid for all 22 components.

### 🧩 Components (one page each — 22 pages)

| Page | Components to build (with all states + dark/light variants) |
|---|---|
| **Accordion** | Collapsed item · Expanded item |
| **Badges** | All five status badges (Active, Inactive, Pending, Cancelled, Info) on dark + light |
| **Banners** | Success / Danger / Warning / Info · Required (no close) · Variants: text-only / link / button |
| **Breadcrumbs** | Two breadcrumb examples on dark + light |
| **Buttons** | Primary / Secondary / Ghost / Destructive × Small / Default / Large × Dark / Light · Disabled · Icon-only sizes (28 / 38 / 44) · Text + icon (left & right) |
| **Cards** | Stat card (4 variants) · Member overview content card · Notifications settings card |
| **Date & time pickers** | Date / Time inputs · Date range · Time range · Disabled |
| **Dialogs** | Modal at three widths · With close X · With footer actions |
| **Dropdown menus** | Standard menu · With dividers · With danger item |
| **Empty states** | "No clients yet" · "No results" |
| **File upload** | Drop zone (rest) · Drop zone (drag-active) · File list with progress / done / error |
| **Form elements** | Text inputs · Textarea · Select · Multi-select · Checkboxes · Radios · Error states for all five input types |
| **Loading indicators** | Skeleton rows · Spinner (sm / md / lg) · Progress bar (with label) |
| **Navigation** | Top app bar (dark + light) · Sidebar (collapsed + expanded) · Mobile drawer · "Get the toolkit" dropdown menu (5 entries with icon + 2-line label + arrow) |
| **Pagination** | Standard with ellipsis · Compact · Disabled prev/next |
| **Side panels** | Five types: Notifications · Chat · Member grid · Form with tabs · Read-only with back link · Three width variants |
| **Steppers** | 4-step lightweight stepper showing all three states (done / current / todo) plus the progress bar |
| **Tables & grids** | Header with master checkbox · Selected row treatment · Bulk actions bar · Kebab row menu (closed + open) |
| **Tabs** | Underline tabs · Pill / segmented tabs · Active / hover / disabled |
| **Toasts & alerts** | Four semantic variants · Inline alert variant |
| **Toggle / switch** | On / Off / Disabled · With description sub-label |
| **Tooltip & popover** | Tooltip top / bottom · Popover with rich content |

---

## 4 · Component naming convention

To match the existing system and what the docs site references:

```
Component / Variant / Size / State

Examples:
  Button / Primary / Default / Rest
  Button / Primary / Default / Hover
  Button / Primary / Default / Pressed
  Button / Primary / Default / Disabled
  Button / Primary / Small / Rest
  Button / Primary / Large / Rest
  Button / Secondary / Default / Rest
  …

  Badge / Active
  Badge / Inactive
  Badge / Pending
  Badge / Cancelled
  Badge / Info

  Banner / Success
  Banner / Danger
  Banner / Warning
  Banner / Info
  Banner / Required
```

Configure each component as a **Figma component set** with **Variant properties** matching the segments after the slashes. That way when a designer drops a "Button" instance, they switch Variant / Size / State via the right-rail panel rather than picking from a flat list of 60+ components.

---

## 5 · After publishing

- Right-click file → **Publish library**.
- In every product Figma file, **Libraries → Toggle on** the new library.
- The Tokens Studio plugin can then re-sync if you change anything; commit the JSON to the docs repo and run **Load from JSON** again.

---

## 6 · What's still missing from this plan

Things I genuinely can't ship from a docs site — they need a designer in Figma:

- **Component instances themselves.** The docs site shows components in HTML. The Figma library needs them re-drawn as actual Figma component sets. The component pages on the docs site are your visual reference.
- **Auto-layout configuration.** Every component needs auto-layout set up so it resizes correctly (e.g., a button with auto-layout grows with its label).
- **Variable mode switching** — once variables are imported, every fill / stroke / text style needs to be re-pointed from raw colors to variable references.

Estimated time for a designer to build this out from scratch: **2–3 days** for a complete library, working from the docs site as the visual spec.

---

*Tokens last synced: 2026-05-07 · Source: `assets/css/ezf.css` · Tokens JSON: `assets/downloads/ezfacility-tokens.json`*
