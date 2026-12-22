# Rakshak frontend design system

Shared by Member 1 (Citizen) and Member 2 (Operator, Supervisor, Rescue). Live preview: see the published design preview page.
Goal: the citizen app and the operator app look like one product. If something isn't here, ask in the group before inventing it.

## 1. What we borrowed from the references
| Reference | We take |
|---|---|
| Sentinel Dispatch | Prioritised case list with risk chip, alert feed with Acknowledge, severity legend on the map |
| Magner | Resource cards with availability state, dispatch summary rail, one primary action at the bottom |
| ECC command centre | Incident queue with filters, map layer toggles, right panel with recommended action and missing fields, realtime status chip |
| GINA | Incident report with Overview, Address, Witness and Log sections |
| Esri dashboard | Row of KPI count tiles |
| Flood-aware rerouting | Recommended route callout, blocked segments in red, route alternatives |
| Hawk Eye | Data layer panel, incident log timeline, system status |

## 2. One dark theme, two densities
Every app uses the same dark theme: set `data-theme="dark"` on the app root. Dark is the default for the whole product, including the citizen app.
Density only changes target size and body text: `data-density="touch"` on Citizen and Rescue (48px targets, 16px body), `data-density="compact"` on Operator and Supervisor (36px targets, 14px body). Components use `min-h-target` and never hard-code a size. Components only use tokens, never hex.

| Token | Value |
|---|---|
| `rk-bg` | #0D1522 |
| `rk-surface` | #131F31 |
| `rk-raised` | #1A2A41 |
| `rk-line` | #263A57 |
| `rk-text` | #E6EDF7 |
| `rk-muted` | #8EA0BB |
| `rk-accent` | #2BB8C9 |

**Severity (fixed, both themes):** Critical #E5484D, High #F76B15, Medium #F5B301, Low #30A46C, Info #3E8EF7.
Severity colours mean severity only. Never use them for decoration, buttons or status.
**Status** (reported, verified, dispatched, in progress, resolved) is shown with a neutral outline badge and a fill glyph (○ ◔ ◑ ◕ ●), not colour, so it never competes with severity.

## 3. Type
IBM Plex Sans for everything. IBM Plex Mono only for reference codes (RAK-2026-0042), coordinates and IDs.
Scale: 12, 14, 16, 20, 24, 32. Body 14 in operator screens, 16 in citizen screens. Sentence case everywhere, no all-caps labels.

## 4. Shape and spacing
Spacing on a 4px grid. Radius: 6px controls, 10px panels, pill for badges. No gradients. Shadows only on overlays (modals, menus).
Touch targets come from `data-density`: 48px in Citizen and Rescue, 36px in Operator and Supervisor (`min-h-target`).

## 5. Layout templates
```
Operator / Supervisor (desktop, min 1280px)
+------------------------------------------------------------------+
| Rakshak   [24 active] [3 critical] [5 teams free]       Realtime o |  56px top bar
+-------------+-------------------------------------+--------------+
| Queue 340px | Map (fills)                         | Detail 380px |
| filters     | zone outlines, severity pins,       | risk, factors|
| incident    | layer toggles, legend               | recommended  |
| cards       |                                     | action, CTA  |
+-------------+-------------------------------------+--------------+

Citizen / Rescue (mobile, 360px wide)
+------------------+
| Rakshak          |  one column, max 480px
| one question     |  one primary action per screen, full width
| [ big action   ] |  rescue app adds a bottom tab bar
+------------------+
```

## 6. Shared components (`frontend/src/shared/ui/`)
Button (primary, secondary, danger, sos), Badge (severity, status, demo data), Card, Field (input, select, textarea with label and error), Modal, Toast, Tabs, KpiTile, ConnectionChip, IncidentCard, Timeline, EmptyState, Skeleton, MapLegend.
Both members import from here. Need a change? Open a PR on `shared/` and tag the other frontend owner.

## 7. Behaviour and copy rules
- Dispatch is always human approved: button text is "Approve dispatch", never "Dispatch" or "Auto-assign".
- Any seeded data shows a "Demo data" badge (plan requirement for DEMO/SIMULATED).
- AI output always shows score, factors, confidence and data gaps, with an "Override risk" action.
- Buttons say what happens: "Send SOS", "Verify incident", "Mark arrived". Use the same verb in the toast that follows.
- Errors say what went wrong and what to do: "No signal. Your report is saved and will send when you're back online."
- Empty states tell the user the next action.
- Every screen needs loading, empty and error states.

## 8. Accessibility floor
Visible keyboard focus, 4.5:1 text contrast (use `rk-text` on `rk-bg`, never pure white on pure black; citizen screens are used in daylight, so keep body text at `rk-text` and size at 16px), severity never conveyed by colour alone (always a text label), respect reduced motion, all map controls reachable by keyboard.

## 9. Do and don't
Do reuse a shared component. Don't add a colour, font size or radius outside the preset. Don't build a second version of Badge or Button in your app folder.
