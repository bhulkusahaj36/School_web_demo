# v0.13: the website adopts the Bhulku app's design

The website now looks and behaves like the Android app (design source: `android/web/profile.css` on `agent/android/enterprise-foundation`, v0.3 graphics, v0.4 UI refresh, v0.5 Illustrated Campus). Everything stays fictional. There is still no theme toggle, one language at a time, no multi-school (that stays app-only).

## Token mapping (app → website)
| App (`profile.css`) | Website (`01-head.html`) |
|---|---|
| `--app-forest #12553B` | `--forest` (brand, header, active nav island, visitor accent) |
| `--app-canvas #FBF2E0` | `--paper` (page) |
| `--app-elevated #FFF9ED` | `--surface`, `--ivory` (cards, sheets, nav) |
| `--app-outline #E4D4B8` | `--rule` |
| `--app-sky / --app-leaf / --app-gold` | `--sky-wash / --leaf-wash / --gold-wash` |
| marigold `#F0AC54` header line | `--marigold` (`.toran`, pressed language/size segment) |
| Noto Sans Gujarati everywhere | `--font-ui`; display and play fonts now alias it (Google Fonts, skipped with data saver) |
| `.app-campus-portrait/-scene` | `.cp` / `.cs` (`data-cr` = role) |
| `.app-nav-icon` island | `.bnav .ni` + `.nl` |
| `.app-menu-*` rows, `.app-menu-role` | `.navlink .mi`, `.menu-role` (More sheet) |
| `#android-welcome`, `.app-intro` | `.hero.welcome`, `.welcome-art`, role tiles `.rcard .cp .rt` |

## What changed
- Forest header with the marigold line; role chip, settings and search icons at 48 px; language and text-size segments restyled.
- Phones (< 900 px): icon-island bottom navigation; **More**, **Demo settings** and the role picker are bottom sheets with icon rows and a role card.
- Wide screens: the portal side rail uses the same icon rows; public pages keep a top bar.
- Home: illustrated school welcome art, then the six role tiles (campus portraits), then the existing content. Role homes get a portrait greeting and a scene.
- Busy "school vibe" textures (corkboard, notebook rules, tape, chalk frame, dotted paper) are flattened to the app's calm cards.
- Art is **not inlined**: `art/*.webp` (135 KB, the same three files as the app) sits beside `index.html`, so the HTML budget is unaffected. Data saver hides the art.

## Android generation
`android/tools/prepare_portal.py` still works unchanged. The website's header rules are scoped with `html:not([data-android-portal])` and the role-home decoration is skipped when `data-android-portal` is set, so the app overlay keeps full control of its own header, role homes and navigation. The app resolves `art/…` to its own identical files.

## Tests
`node qa/v13/app-design.js` (bottom nav at 390 px, role tile grid, no horizontal scroll at 360/1440 px, size budgets) plus the v1.2 suites. Before/after screenshots: `qa/shots/app-design/`.
