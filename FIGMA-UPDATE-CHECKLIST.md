# Figma update checklist — WCAG AA contrast fixes

These changes were made to `assets/css/ezf.css` after a contrast audit found four token pairs failing WCAG 2.1 AA (4.5:1). Update the matching tokens in your Figma library so the design source matches the code.

---

## Why these changes

Four text/background pairs fell below 4.5:1 contrast. Each fix increases the foreground brightness (or darkens it on light surfaces) just enough to clear the bar. Visual hierarchy is preserved — the changes are 1–2 perceptual steps, not redesigns.

---

## Token updates

### 1 · Inactive badge text (dark mode)

| | Before | After |
|---|---|---|
| Hex | `#6e8b94` | `#8aa5af` |
| Contrast on dark badge surface | 3.73:1 ❌ | 5.21:1 ✅ |

**In Figma:** look for a token like `badge.inactive.text.dark` or `status.neutral.text.dark` — wherever the muted gray badge text color lives. The light-mode counterpart (`#506771`) is fine and does **not** need changing.

---

### 2 · Cancelled badge text (dark mode)

| | Before | After |
|---|---|---|
| Hex | `#e05a5a` | `#f06b6b` |
| Contrast on dark badge surface | 4.21:1 ❌ | 5.12:1 ✅ |

**In Figma:** look for `badge.cancelled.text.dark`, `status.danger.text.dark`, or similar. Same color is also used for the `.stat-dn` (declining stat trend arrow) and `.ezf-errmsg` (form error text), so update everywhere `#e05a5a` appears in dark mode. The light-mode `#b80e2a` is fine — leave it.

---

### 3 · Sidebar group label / "On this page" link inactive (chrome)

| | Before | After |
|---|---|---|
| Hex | `#6e8b94` | `#506771` |
| Contrast on white | 3.63:1 ❌ | 5.97:1 ✅ |

**In Figma:** this is the `text.muted.tertiary` (or `text-3` / `text.tertiary`) token used on light/white surfaces — typically your sidebar section headers ("FOUNDATIONS", "STYLES", "COMPONENTS") and TOC link rest state. If this token is also used on dark surfaces, scope the fix to **light/white surfaces only** — the dark-mode use of `#6e8b94` still passes contrast and looks correct.

---

### 4 · Tertiary muted text on white (rolls up with #3)

The `.m3-text-3` CSS variable used to be `#6e8b94` and is now `#506771`. Anywhere your Figma library defines a "tertiary muted text on light surface" token, update it to `#506771`. This single change covers both the sidebar group labels and the "On this page" rail.

---

## Quick verification after updating

1. Apply the new hex values in your Figma variables panel.
2. Open the badge component frame and toggle to dark mode — the Inactive and Cancelled badges should be slightly brighter than before.
3. Open any docs frame in light mode — sidebar group labels ("FOUNDATIONS", etc.) should look distinctly muted but darker than the previous value.
4. Optional: run Stark or A11y Annotation Kit on your Figma frames and verify all text now passes 4.5:1.

---

## What didn't need changing (already passing)

For reference — these were checked and pass:

- All body text (dark and light surfaces): 13–17:1 ✅
- All status badge text in **light mode** (Active `#007060`, Inactive `#506771`, Pending `#7a6000`, Cancelled `#b80e2a`, Info `#007074`): all ≥ 5.0:1 ✅
- White on Primary CTA / Danger CTA / Pressed Danger: all ≥ 5.2:1 ✅
- Sidebar active pill, top app bar text, primary teal text on either surface: all ≥ 5.4:1 ✅
- Pending badge dark mode `#c9a300`: 4.82:1 ✅ (passes but tightest margin — worth keeping an eye on if surface tones change)

---

*Audit run May 6 2026 against `ezf.css` v1. Methodology: WCAG 2.1 relative-luminance ratio, with rgba badge backgrounds composited onto their host surface before measurement.*
