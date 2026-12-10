# The Pass — Phase 1 UI Audit (no code)

Source of truth read: `UI_DESIGN_SYSTEM.txt` + referenced code (`src/lib/design-tokens.ts`, `src/lib/motion.ts`, `src/app/globals.css`, `tailwind.config.ts`, `src/components/layout/Shell.tsx`, menu/orders/games/staff/three/auth/ui components, routes).

## Mismatches (doc vs code)
- `UI_DESIGN_SYSTEM.txt` did not mention `src/components/AmbientRain.tsx` and `sakura-rain` dependency added in working tree (`src/app/layout.tsx` mounts `<AmbientRain />`). Needs doc update and design decision (fits ember/warm metaphor, but must respect reduced-motion/perf/battery).
- Doc says "dark-only" (correct). No light mode exists.
- Button primitive exists (`src/components/ui/Button.tsx`) but many flows use ad-hoc buttons/links, causing inconsistency (doc claims reuse pattern but code diverges).
- `DishDetail`/`MenuItemCard` use procedural plate visuals only; no real-image slot despite menu merchandising need.
- `LivingTableScene` sets `frameloop="demand"` only when reduced motion; good, but quality degradation is device-performance based only (no battery/network/visibility heuristics).
- Staff drag/drop has no keyboard alternative (doc says "keyboard alternatives for drag gestures" as a constraint to preserve/add).
- `globals.css` reduced-motion rule disables almost all animation; beautiful reduced-motion states still need design.

## Route-by-route audit

### `/` (Home)
- First impression: clear brand line, but no real food/table focal proof. Hero is text + form + static step cards; feels like a polished template, not a memorable restaurant moment.
- CTA: "Open my table" competes with "Sign in / See rewards"; no primary visual anchor.
- Table code entry: plain input, silent empty-submit, no format hint/validation/auto-focus.
- Featured dishes: no imagery, weak appetite appeal, duplicated "From the pass" framing.
- Performance: light page, but misses chance to preload the table experience.

### `/t/[tableId]` (Table experience / menu)
- Strong structure (welcome -> menu -> cart). Main conversion surface.
- MenuGrid: sticky category rail/search/filter works, but controls look mixed (custom buttons vs field styles). Category chips have small hit/visual weight.
- MenuItemCard: info dense; price secondary; add CTA small; procedural dish visual reads "placeholder". Allergy/note affordances are quiet.
- DishDetail: functional sheet, but no shared-element transition, no cross-sell, no "popular with" / pairings, no image.
- Cart bar: fixed above nav (good) but easy to ignore; no subtotal preview nuance beyond count.
- CartPanel: ticket metaphor present but underdeveloped; slide-to-place is good but lacks magnetic/progress feedback and receipt/tax clarity. Keyboard fallback exists (Enter/Space) — keep.
- OrderTracker: useful but static-feeling ETA/copy; no direct call-waiter action nearby; status visuals modest.

### `/games/start`
- Good ticket metaphor and clear choices. Lacks preview motion/energy; cards feel text-heavy.
- No estimated wait/play time, points potential not vivid, no social/skill cue.
- Table code error state is plain.

### `/games/[sessionId]`
- Functional for all four games. Low "juice": minimal celebration, no particles/confetti, no streak/feedback HUD, restart affordance inconsistent.
- Score/connection panel is clean but bland; win/lose states not memorable.

### `/rewards`
- Clear balance/history. Missing motivation: no next reward target beyond 100 mod ring, no tiers, no redeem path, no share card.
- Signed-out state is fine but generic.

### `/login` `/register` `/staff/login`
- Solid split layout and validation. Feels safe but not premium; form card lacks brand craft (brass/ticket/detail).
- Staff role error handling is correct. No password visibility/help/micro-trust cues.

### `/staff/orders`
- Not deeply audited visually in code here (wrapper), but shares staff primitives; likely inherits density/contrast issues.

### `/chef`
- Good kanban model and live behavior. Needs glanceability: larger ticket IDs/table numbers, stronger urgency colors, louder new-ticket state, clearer drop targets, sound alert.
- Drag/drop primary; keyboard alternative missing.

### `/waiter`
- Useful table grid + call pulse. Tile hierarchy can be faster to scan at distance; active/ready/served states need stronger color blocks.
- Detail sheet actions clear but dense on small screens.

## Top 15 issues (ranked by impact: first impression, then order conversion)

| # | Issue | Routes/components | Impact | Fix direction |
|---|---|---|---|---|
| 1 | Hero lacks irresistible food/table focal moment; CTA not singular | `/`, `Welcome` | Very high first impression + conversion | Cinematic hero with 3D/plate focal, one primary CTA, supporting proof |
| 2 | Table-code entry feels generic and error-tolerant in a bad way | `/` | High conversion | Segmented/key-slot input, auto-advance, inline validation, shake/sound/haptic success |
| 3 | Menu items not appetizing enough to trigger ordering | `MenuGrid`, `MenuItemCard` | High conversion | Food image slot + blur-up + 3D fallback, stronger price/name hierarchy, badges, better add CTA |
| 4 | Cart commitment flow under-explains value and feels low-ceremony | `CartPanel`, cart bar | High conversion | Ticket-style drawer, clearer totals, magnetic slide-to-place, celebratory confirmation |
| 5 | Dish detail lacks decision support/cross-sell | `DishDetail` | High conversion | Shared-element open, pairings/completes, allergen clarity, sticky add action |
| 6 | Welcome ritual not skippable/visually reactive enough | `Welcome` | High first impression | <3s skippable ritual, cloche/light reveal, heat slider drives flame/glow, tactile chips |
| 7 | Inconsistent component styling (buttons/links/cards/chips) | Global | High polish/trust | Standardize Button/Card/Chip/Input/Sheet/Toast variants on tokens |
| 8 | Contrast/type scale inconsistent; small ash text risks WCAG | Global | High accessibility/polish | Fluid type scale, semantic text colors, larger minimum text, AA contrast pass |
| 9 | Empty/loading/error/offline states incomplete | Menu, orders, rewards, staff, games | High trust | Unified skeleton/empty/error/offline patterns, retry, socket reconnect banner |
| 10 | Order confidence is weak after placement | `OrderTracker` | Med-high conversion/retention | Real timeline, believable ETA, status visuals, call-waiter affordance, aria-live |
| 11 | 3D can hurt perceived performance/readability | `LivingTableStage`, 3D scenes | Med-high first impression | Quality tiers by device/visibility, calmer overlays, consistent lite fallback, lazy mount |
| 12 | Games lack juice and replay motivation | `games/*` | Medium engagement | Preview motion, particles/sound/shake, score HUD, instant restart, clearer rewards |
| 13 | Rewards lack progression and tangible goal | `/rewards` | Medium retention | Animated counter, tiers/goals, next unlock, shareable reward card |
| 14 | Staff boards not optimized for distance/glance | `ChefBoard`, `WaiterBoard`, `StaffOrders` | Medium ops impact | Bigger type, urgency pulses, sound alerts, clear drop zones, keyboard/high-contrast mode |
| 15 | Brand/theming/trust details underpowered for white-label | Global | Medium business impact | Theme config, always-visible table, price/allergen/trust microcopy, summary clarity |

## Phase 2+ fix plan (proposed)
1. **Phase 2 Design system upgrade**: extend tokens (fluid type, spacing/elevation/semantic roles, gradients), unify Button/Card/Chip/Sheet/Input/Toast, add `/design-system` dev page.
2. **Phase 3 Hero/first impression**: rebuild `/` hero + table-code key input; rework Welcome to skippable cloche ritual with reactive heat/allergens.
3. **Phase 4 Menu conversion**: image-capable cards/detail, shared-element transition, sticky rail+search highlight, cart fly animation refinement, cross-sell, zero-shift skeletons.
4. **Phase 5 Cart/tracking**: ticket drawer polish, magnetic slide confirm + celebration, live timeline tracker with call-waiter.
5. **Phase 6 Games/rewards**: juice, previews, progression, goals/share card.
6. **Phase 7 Staff**: glanceable/high-contrast/sound/accessible drag-drop.
7. **Phase 8 Motion+3D**: codify motion language, route transitions, adaptive 3D quality and lighting.
8. **Phase 9 Perf/a11y/resilience**: CWV pass, lazy loading, contrast/keyboard/aria-live, offline/socket/error handling.
9. **Phase 10 Theming/conversion**: config-driven branding, trust cues, microcopy pass.

## Notes for implementation
- Keep brand constraints from prompt + section T of `UI_DESIGN_SYSTEM.txt`.
- Prefer bold but usable choices; justify subjective ones briefly in phase summaries.
- After each phase: `npm run lint && npm run typecheck`, commit on `ui-enhancement`, push, then continue.
