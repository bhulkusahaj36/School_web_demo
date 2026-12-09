# 05 · Improvement round 4: a critique of the real v1 build

**Team:** a senior product designer, a school-operations expert and a market strategist (continuous-improvement team, D5/D9).
**Input:** the real `index.html` (v1, 403 KB, single file, localStorage), 00-plan, 02 §4, 03-backlog, 05 rounds 1–3, 07.
**Method:** Playwright drove the real build at **360×800** and **1440×900**. Each of the 7 roles was picked by clicking the header role chip and then a card in the demo role picker. Every tab was opened from the sidebar or bottom bar. The pages were scrolled so that the `.rv` reveal animations fired, and a fold shot plus a full-page shot were saved (204 screenshots). Clicks were counted by running the real tasks through the UI. A privacy scan read every peer-facing route. Nothing in `index.html` or `build/` was edited.

**Evidence and scripts:** `qa/round4/`
- `walk.js`: role-picker walk at both widths. Writes `{width}-{role}-{tab}.png`, `…-fold.png` and `walk-report.json`.
- `clicks.js`: real task flows at 360 px. Writes `clicks.json` and `task-*.png`.
- `privacy-scan.js`: scans for RTE, fee-waiver wording and phone numbers on peer-facing routes.

**Health check:** 102 views at the two widths, 0 console errors, 0 page errors and 0 horizontal page overflow. Web fonts load (Anek Gujarati, Noto Serif Gujarati 600/700, Baloo Bhai 2). There are no `type=number` inputs. There is no theme toggle anywhere. The build is solid. This round is about **craft, focus and the demo story**, not about rescue.

---

## 0. Summary for the PM (one screen)

- **The build is good, but the phone chrome takes too much of the screen.** At 360 px the sticky header is **149 px**: the toran band, the brand, a sub-bar that wraps to two lines, and the A−/A/A+ and ગુજ/EN controls on a row of their own. With the **63 px** bottom bar, that leaves 588 of 800 px for content, so **26.5 % of the screen is chrome**. On the phone the brand name is cut to "આનંદવન …", and on staff portals the search icon covers "૧૯૭૮". Fixing this is the single best visual change.
- **Two layout bugs at 360 px are worth fixing now (S effort):**
  - **Parent home, child card.** The name and details column shrinks to about 40 px and breaks one word per line ("ધોરણ / ૫- / અ / રોલ …"). This is the first thing a parent sees (`360-parent-parent-fold.png`). The cause is `.grow{flex:1}` (basis 0) beside a `white-space:nowrap` chip in a wrapping flex row. The same cause squeezes the public "આજે" strip into a 3-line date.
  - **Receipt, bonafide and LC preview dialogs.** The receipt table spills past the dialog, and the sticky footer buttons ("બંધ કરો / છાપો") are drawn *under* the table rows. The total row shows through the buttons (`task-upi-receipt.png`, `task-cert.png`). The cause is `table.reg tr>*:first-child{position:sticky;z-index:1}` painting over `.dlg-f`, which has no z-index.
- **Privacy: one leak on a parent screen.** The pinned fee-reminder notice that goes to *all parents* says "RTE હેઠળના વિદ્યાર્થીઓને કોઈ ફી નથી." This breaks the 03 QA rule ("RTE" never on other-parent screens) and the spirit of PS-02 and PS-30. Teacher and student routes are clean. The trustee sees aggregates only, and no RTE child's name appears there.
- **Taps are already low, so the friction is scrolling, not clicks.** Most of the top 12 tasks take **2–4 taps**. But the teacher scrolls **2.4 screens** to reach "આગળ — સમીક્ષા" on a 24-child roll. The principal scrolls **2.1 screens**, behind "વધુ", to approve a concession. The clerk scrolls **1.8 screens** at the fee counter. Sticky action bars and "do it from home" cards matter more than new screens.
- **Today looks empty in a demo.** At the real date the principal sees "આજે ફી જમા **₹૦**", "છેલ્લી સૂચના વાંચી **૦/૮૪૩**", and three classes with "હજી નથી". The trustee demo starts flat. The demo needs a seeded "today" and a **guided 5-minute tour** (§4).
- **Recommended v1.1 (13 items):** 4 critical fixes, 5 privacy must-haves that are small (S/M), the demo tour with presentation mode, and 3 round-1 winners that show best (digest, verifiable receipt, cash-flow what-if). Move the heavy items (support plan, gate pass, quiet hours, remark bank) to v1.2 (§5).

---

## 1. First impressions: the 10-second test

The test was run on the real build with a cleared store, as each persona would first meet it.

### 1.1 Visitor (a parent considering admission, on a phone, from a WhatsApp link)

| Second | What they see at 360×800 (`360-00-first-load.png`) |
|---|---|
| 0–1 | Paper, dotted grid, toran band. The brand is cut to "આનંદવન પ્રાથમિ…". A yellow "ડેમો મોડ" chip, "ભૂમિકા: મુલાકાતી · રમેશભાઈ ચૌધરી" and a text-size/language row: **149 px of chrome before the school speaks.** |
| 1–4 | The big serif "આનંદવન પ્રાથમિક શાળા", then the promise line "માતૃભાષામાં મજબૂત પાયો, દુનિયા માટે ખુલ્લી બારી." This works: it is warm, confident and Gujarati-first. |
| 4–7 | A stat row: ૪૧૨ વિદ્યાર્થીઓ · ૨૦ શિક્ષકો · **ધો. ૧–૮** · ૪૮ વર્ષની સફર. "ધો. ૧–૮" and "ગુજરાતી માધ્યમ" also appear in the line just above it, so the third stat is a repeat, not a number. |
| 7–10 | Three CTAs wrap to two rows, leaving "સંપર્ક" alone on the second. The line-art school only starts at about y = 600, so on a phone **the signature drawing is below the fold** and the draw-in mostly plays unseen. |

- **Delights:**
  - The promise line.
  - The calm paper look.
  - The "આજે ૯ ડિસેમ્બર · શાળા ચાલુ · હેમંત / શિયાળો: સોનેરી તડકો…" season strip, which feels alive and local.
  - The fictional-data footer is honest.
- **Confuses:**
  - "ડેમો મોડ / ભૂમિકા: મુલાકાતી · રમેશભાઈ ચૌધરી": a real visitor does not know who રમેશભાઈ is or why they have a "role".
  - "અરજી સ્થિતિ જુઓ" (track an application) sits as a peer of the main CTA before the visitor has applied.
  - Round 3's "શાળા જોવા આવો" CTA is not there yet (it is v1.3).

### 1.2 Parent (ગીતાબેન, on a cheap Android, between chores)

- **Fold (`360-parent-parent-fold.png`):** "મારું બાળક આજે", then **the broken child card**. The name stacks over 3 lines and the details fall one word per line down a 40 px column. The toast "હવે આપ વાલી … તરીકે છો" then covers the KPI tiles for 4 s.
- **What she actually needs** ("is she in school? anything to pay? anything to sign?") is below the fold: the attendance %, "બાકી ગૃહકાર્ય ૩", fees ₹૬,૧૧૦ with "મુદત વીતી ₹૩,૧૩૦" in a red-edged tile, and unread notices. The two action buttons, **રજા અરજી** and **ફી ભરો**, are at the very bottom of the page, after the receipt card (about 1.9 screens down).
- **Delights:**
  - The timeline "આજની સમયરેખા" with the honest note "બાળકનું સ્થાન કે આગમન સમય નોંધાતો નથી".
  - The van tracker's "વાન, બાળક નહીં — ડેમો".
  - The receipt in Gujarati words.
- **Confuses:**
  - Red is used for an overdue fee while the same red marks a "holiday" date box. This mixes alarm and calendar.
  - "હજી ભરાઈ નથી" (not filled yet) as today's status reads as if *the parent* forgot something.

### 1.3 Trustee (કાંતિલાલ શાહ, on a laptop projected in a board meeting, 1440×900)

- **Fold (`1440-trustee-trustee.png`):** four KPI tiles: expected ₹૨૯,૭૧,૦૪૦ (RTE-free), collected ₹૧૭,૭૩,૦૮૧, overdue ₹૩,૯૬,૬૨૭ from ૭૧ students, and **૮૨ % collected** with bandhani dots. It looks credible and calm, and the line "માત્ર સારાંશ — કોઈ બાળકનું નામ નહીં" is a strong privacy signal.
- **What is missing in 10 seconds:**
  - The answer to "are we OK?": there is no comparison with last year, no forecast for March and no single-sentence verdict.
  - The monthly chart has one axis label, "૮૫૨k", which mixes a Latin "k" into Gujarati numerals. There are no value labels, and about 40 % of the card is empty.
  - "આગામી વર્ષ પ્રવેશ ફી: ₹૦ (0)" looks like a bug.
  - "૩૩ વિદ્યાર્થી" uses ASCII digits beside Gujarati ones.
  - The RTE card shows "દાવો કરેલ ₹૦ · મળેલ ₹૦" with a "દાવો બાકી" chip, which is good governance information but is not called out.
- **What delights:** it updates live after every payment. That is the real wow, but **nothing on screen says so**. The demo must show it happening (§4).

---

## 2. Visual design critique against the "warm school register" direction (02 §4)

### 2.1 What the build gets right
- The tokens from 02 §4.2 and round 3 §4.8.3 are used faithfully: `--paper`, `--ink`, `--neem-ink`, `--input-border` and `--focus-ring` (3 px ink outline).
- The role accents follow 02 §4.3 exactly. The student role correctly uses `--accent-text:#8A5D00` for text.
- **Typography:** only 3 families. Noto Serif Gujarati is used for headings and Baloo only on the student greeting and games. Body text is 17 px with a 1.65 line height.
- **Motifs:**
  - The toran band (mango-leaf mask plus haldi dots) is on every portal.
  - The kolam dot grid on the paper and the `kolamEmpty()` empty state are both there.
  - Bandhani-dot progress appears on attendance, collection and the building fund.
  - The red register margin (`inset -2px 0 0 rgba(180,42,48,.38)`) appears on sticky first columns.
  - Datebox tiles look like tear-off calendar pages.
- **Consistency:** the same `.ph` page head (kicker, H1, lede) is used across all 7 portals, so the portals feel like one product in seven voices.

### 2.2 Where it drifts

| Area | Finding (from screenshots) |
|---|---|
| **Hierarchy** | **Phone chrome dominates.** The H1 is 34 px Noto Serif on every page, so "સૂચના બનાવો અને ટ્રૅક કરો" wraps to 3 lines and "SMS આઉટબોક્સ, પ્રવૃત્તિ અને ઓડિટ લોગ" to 2–3. Page titles shout louder than the content. Parent and teacher **primary actions sit at the bottom** of long pages. KPI tiles all have the same weight, with no "headline" tile. |
| **Spacing** | Generous on desktop. On the phone the tight spots are the `.today` strip, the parent child card, the 3-button rows (WhatsApp / copy / counter) under each defaulter, and the student "ઘડિયા" grid (36 px buttons). The desktop trustee chart card leaves a large empty band. |
| **Typography** | Wrapping teacher roll names over 2–3 lines ("જાનવી / દિનેશભાઈ / પ્રજાપતિ") make 24 rows about 60 px tall each. Latin "k", "33" and "0" leak into Gujarati numbers. The past timetable rows use `opacity:.6` over `--ink-2`, which falls below 4.5:1. |
| **Motifs** | The toran is good but stops at the header. Certificates and receipts have no seal (02 §4.5 "The seal"). The line-art school is below the fold on phones. Gallery tiles are pleasant line art. On the phone the third tile is an orphan in a 2-column grid. |
| **Colour semantics** | Kumkum red does four jobs: alert, holiday, the principal accent and "late homework" for a child. The van safety label uses an alarm-red `.note.bad`, though it is reassurance, not an error. The principal's class bars below 88 % are solid kumkum, which is too loud for an 86 %. **Twenty-two emoji or symbol glyphs** remain in the UI ("📌 પિન", "👋", "🎉", "⏳ બાકી"). Round 3 #20 asked for line icons. |
| **Cross-portal consistency** | The clerk "home" is the admissions kanban, while every other role's home is a "today" summary. The student portal looks like a staff portal with a yellow accent. Only the H1 uses Baloo, and the "મદદ" card is at the bottom of one page only. |
| **Craft details** | The dialog footer is overlapped by sticky table cells. The kanban's 6th column is cut off at 1440 with no scroll cue. The search inputs (clerk admissions, register) have no icon or placeholder. The role-switch toast covers the KPIs. A fixed full-screen grain layer still uses `mix-blend-mode:multiply` (round 3 #17, repaint cost). |

### 2.3 Twenty concrete visual upgrades

Each item names the screen and element, then gives a CSS-level suggestion. Items 1–4 are the critical fixes for v1.1.

| # | Screen / element | Problem seen | CSS-level fix |
|---|---|---|---|
| 1 | **Parent › home › child card** `section.card` with `.grow` + `.chip` | At 360 the column collapses to about 40 px, one word per line | `.grow{flex:1 1 14rem;min-width:0}`. Also `@media (max-width:520px){.card>.chip{flex-basis:100%;white-space:normal}}` |
| 2 | **All dialogs › `.dlg-f`** (receipt, bonafide, LC, UPI) | Sticky `td:first-child` (z-index 1) paints over the footer, and the receipt is wider than 360 | `.dlg-f{z-index:3;box-shadow:0 -8px 16px -12px rgba(42,32,25,.3)}`. `.preview .doc{min-width:0;font-size:clamp(.8rem,3.4vw,1rem)}`. Receipt `table{table-layout:fixed;width:100%}` and `td{white-space:normal;overflow-wrap:anywhere}` inside `.doc` |
| 3 | **Global › phone header** `.hdr` (149 px) | The brand is cut off, the search icon covers the small text, and the sub-bar takes 2 lines | At `max-width:600px`: hide `.subbar` and move "ડેમો" into the role chip as a dot. Put A−/A+ and ગુજ/EN in a "⋯" sheet. `.brand b{font-size:.98rem}` and `.brand small{display:none}`. Target `.hdr` ≤ 76 px. Make it `position:sticky` with `transform:translateY(-100%)` on scroll-down (`.hdr.hide`), back on scroll-up |
| 4 | **Public › `.today` strip** at 360 | The date wraps to 3 lines because "આગામી" sits on the right | `.today{display:grid;grid-template-columns:auto 1fr}`. `.today>.small:last-child{grid-column:1/-1;border-top:1px dashed var(--rule);padding-top:6px}` |
| 5 | **All pages › H1** | 34 px everywhere, and 3-line titles on phones | `h1{font-size:clamp(1.6rem,1.2rem + 2vw,2.125rem);text-wrap:balance}`. `.ph .lede{max-width:var(--measure)}` |
| 6 | **Teacher › attendance roll** `.roll li` | Rows about 60 px tall, names wrap, the submit button is 2.4 screens down | `.roll .nm{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}`. Show "first name + surname" with the father's name as `.xs` on a second line only at ≥ 600 px. A sticky bar: `.att-bar{position:sticky;bottom:calc(63px + env(safe-area-inset-bottom));background:var(--surface);border-top:1px solid var(--rule);padding:8px var(--gutter);display:flex;gap:8px}` holding the counts and "આગળ — સમીક્ષા" |
| 7 | **Parent home › actions** (રજા અરજી / ફી ભરો / વાન) | At the bottom of the page | Move them into a `.quick` row under the child card: `display:grid;grid-template-columns:repeat(3,1fr);gap:8px`, each a `.btn` at `min-height:56px` with the icon above the label |
| 8 | **Principal › KPI tiles** `.kpi::after` coloured edges | Four colours of 4 px edge with no meaning given, and zero values shown in "ok" green | Keep `::after` only for `.kpi.bad` and `.kpi.warn`. Add `.kpi.hero{grid-column:span 2;background:var(--accent-wash)}` for the one headline number. Grey out zero values: `.kpi .v:where([data-zero]){color:var(--ink-2)}` |
| 9 | **Principal › class attendance bars** | Solid kumkum bars for anything below 88 % | Below 88 %, use `background:repeating-linear-gradient(90deg,var(--haldi) 0 6px,transparent 6px 9px)` (bandhani dash). Use kumkum only below 75 %, with the ⚠ icon and a word |
| 10 | **Van › safety note**, `.note.bad` | Alarm-red for a reassurance message | Add a new `.note.calm{border-left-color:var(--gali);background:var(--gali-wash);color:var(--ink)}` and use it for "વાન, બાળક નહીં" |
| 11 | **Every screen › emoji** (📌 👋 🎉 ⏳ ✓ ✗) | Against the line-art brand and round 3 #20 | Replace them with the existing `icon()` SVGs (`pin`, `wave`, `check`, `clock`): `.chip svg{width:14px;height:14px}`. Allow at most one decorative emoji, in the student greeting only |
| 12 | **Student › timetable** `.tt li.past{opacity:.6}` | Past rows fall below 4.5:1 | `.tt li.past{opacity:1;color:var(--ink-2);background:transparent}`. `.tt li.past time{text-decoration:line-through 1px var(--rule-strong)}`. Auto-scroll `.tt li.now` into view: `scroll-margin-top:var(--header-h)` |
| 13 | **Student › homework chip "! મોડું"** in kumkum | A shame signal for a child (round 3 rules) | Use `.chip.soft{background:var(--haldi-wash);color:var(--haldi-ink)}` with the label "હજી બાકી". Never red on student routes: `[data-role=student] .chip.bad{background:var(--haldi-wash);color:var(--haldi-ink)}` |
| 14 | **Student portal identity** | Reads as a staff portal in yellow | `[data-role=student] h2,[data-role=student] .kpi .v{font-family:var(--font-play)}`. Rounder cards: `--radius-l:20px`. Put the kolam-join motif on card corners: `.card::before` (a 24 px SVG at 30 % opacity). Make the "મદદ" button persistent in the header: `.help-fab{position:sticky;top:8px}` |
| 15 | **Certificates and receipts › seal** | No seal. 02 §4.5 asks for the round kumkum seal | Add an inline SVG `<svg class="seal">` with `<textPath>` "આનંદવન પ્રાથમિક શાળા · વિસનગર". `.doc .seal{position:absolute;right:28px;bottom:64px;width:96px;color:var(--kumkum);opacity:.85;transform:rotate(-8deg)}`. Animate a "stamp" press on issue (`scale 1.15→1`, 220 ms, `--ease-out`) |
| 16 | **Trustee › monthly chart** | One "૮૫૨k" label, no values, an empty card | Use Gujarati units ("₹૮.૫ લાખ"). Put a value label above each bar (`.bar-v{font-size:var(--fs-xs);font-variant-numeric:tabular-nums}`). Draw a dashed last-year line. Span the chart over 2 columns at ≥ 1200 px (`grid-column:span 2`) |
| 17 | **Clerk › admissions kanban** | The 6th column is cut off at 1440 and there is no scroll cue | `.kanban{scroll-snap-type:x mandatory;mask-image:linear-gradient(90deg,#000 92%,transparent)}`. `.kanban>section{scroll-snap-align:start;flex:0 0 min(280px,80vw)}`. At ≥ 1400 px, `grid-template-columns:repeat(6,1fr)` |
| 18 | **All search inputs** (clerk admissions, register, counter) | Plain boxes with no icon and no placeholder | `input[type=search]{padding-left:40px;background:var(--surface) url("data:image/svg+xml,…search…") 12px 50%/18px no-repeat}`. Add a placeholder such as "નામ, GR કે મોબાઇલના છેલ્લા ૪" |
| 19 | **Toasts on role switch** | Cover the KPIs for 4 s on phones | `#toasts{bottom:calc(72px + env(safe-area-inset-bottom))}` on phones. Move the role-switch message into the role chip as a 1.2 s `background-color` flash (`@keyframes chipflash`), not a toast |
| 20 | **Global › paper grain** `body::before` | A fixed full-viewport layer with `mix-blend-mode:multiply` (repaint cost on low-end Android, round 3 #17) | Move the noise into `body{background-image:url(noise),radial-gradient(…)}` with no blend mode. `@media print{body{background:none}}` |

**Also noted (copy and data, not CSS):**
- The કક્કો grid leaves out **ણ** and **ષ** (and the traditional ઙ, ઞ). The Gujarati copy editor should confirm the list.
- On the hero, replace the "ધો. ૧–૮" stat with "૧:૨૧ શિક્ષક-વિદ્યાર્થી" or "૧૯૭૮ થી".
- Fix the trustee line "આગામી વર્ષ પ્રવેશ ફી: ₹૦ (0)".
- Use Gujarati digits everywhere outside `[lang=en]`. Run `gu()` on the concession count and on the chart axis.

---

## 3. Workflow friction: clicks for the top daily tasks

Measured with `qa/round4/clicks.js` at 360×800, through the real UI. Each task starts at the role's home, already chosen in the role picker. "Scroll" is how far down the page the furthest control sits, in screen heights. Navigation uses the bottom bar or its "વધુ" sheet.

| # | Task (who, how often) | Taps | Fields | Scroll | Main friction seen | Shortcut proposed | Target |
|---|---|---|---|---|---|---|---|
| 1 | **Teacher: daily attendance**, 2 absent (daily) | 4 | 0 | **2.4** | The submit button is at the end of 24 rows. Long wrapped names | Sticky count bar with "આગળ" (upgrade 6). An "ગેરહાજર જ પસંદ કરો" compact mode: a grid of roll-number chips (૧–૨૪) to tap | 3 taps, 0 scroll |
| 2 | **Parent: leave request** (weekly) | 2 | 0–1 | 1.0 | Fine, but it takes a trip to the tab. The dates default to today → next school day | A card on parent home, "આજે રજા જોઈએ?", with chips "તાવ / લગ્ન / બહારગામ" → confirm | 2 taps from home |
| 3 | **Teacher: approve a leave** (daily) | 2 | 0 | 0.9 | A separate tab; the roll does not show pending leaves | A pending-leave banner at the top of the roll, with inline "મંજૂર" that marks "ર" at once | 1 tap |
| 4 | **Parent: pay overdue fee (UPI demo) and print** | 4 | 0 | 0.9 | The fee tile on home does not pay; the CTA is at the page bottom | "₹૩,૧૩૦ હમણાં ભરો" inside the fee KPI tile. "Share receipt" next to print | 3 taps |
| 5 | **Clerk: cash fee at counter and print** (20–60 a day in season) | 4 | 1 | **1.8** | No autofocus on search. Enter does not pick a result. The form sits below the instalment table | Autofocus `#ctq`. Enter picks the first result. Make "પાવતી બનાવો" a sticky footer. **Ctrl+Enter = receipt and print** | keyboard: type + Enter + Ctrl+Enter |
| 6 | **Teacher: post homework** (daily) | 2 | 2 | 1.0 | The subject is not preset from the current period | Default the subject to `nowPeriod()`. "ગઈકાલ જેવું" duplicate. Show a due-date chip (આવતીકાલે / સોમવારે) instead of a date picker | 1 tap + 1 field |
| 7 | **Principal: approve an admission** | 2 | 0 | 0.9 | Fine | Batch "દસ્તાવેજ પૂરા હોય તે બધા મંજૂર" with review | 2 taps for N |
| 8 | **Principal: notice to Std 5 parents** (weekly) | 3 | 2 | 1.6 | Students are **pre-ticked** as an audience (round 3 #16). The Std checkboxes are 20 px | Audience preset chips: "બધા વાલી · ધોરણ… · સ્ટાફ · જાહેર". Students off by default. 44 px std chips | 2 taps + 2 fields |
| 9 | **Principal: approve a concession** | 3 | 0 | **2.1** | Hidden under "વધુ", and the decision is at the page bottom | One **"મંજૂરીઓ" inbox** tab in the bottom bar (admissions, concessions, leaves, hiring) with inline approve | 2 taps |
| 10 | **Clerk: bonafide certificate** | 3 | 0 | 1.4 | The student `<select>` lists every student; no search | Type-ahead GR/name. A "પ્રમાણપત્ર" action on register rows and in Ctrl+K ("LC પટેલ" already searches) | 2 taps |
| 11 | **Teacher: one subject's marks** for 24 children | 1 | **24** | 0.9 | On the phone all 5 subjects sit side by side and scroll sideways. Enter-goes-down works | "એક વિષય" mode on phones: a subject picker and one large input per row. Paste a column of 24 numbers from a spreadsheet | 24 fields, no sideways scroll |
| 12 | **Trustee: hiring approval** (monthly) | 2 | 0 | 0.9 | Fine | Show the rubric score and police-verification status (PS-18) on the card | n/a |

**Insight.** v1 already meets the "3 taps" bar for most tasks. The remaining cost is **vertical travel and context switching**. Three patterns fix most of it:
- **Sticky action bars** on the long forms (attendance, counter, marks).
- **"Do it from home" cards** for the top action of each role: parent leave and pay, teacher pending leave, principal approvals inbox.
- **Keyboard paths** for the desk roles (clerk, principal). For example, `g a` goes to attendance and `/` focuses search, alongside Ctrl+K.

---

## 4. Competitive "wow" gaps and a scripted 5-minute demo

### 4.1 What a trustee compares us with
Trustees in Mehsana district have seen generic ERP demos: an English-first admin panel, a login screen, menus, and a fee report. The differentiators v1 *already has* are invisible unless someone narrates them:
1. **One store, seven views.** A parent's leave shows up as "ર" in the teacher's roll, and that suppresses the absence SMS.
2. **Gujarati-first craft:** amounts and birth dates in Gujarati words, and the register look.
3. **Privacy by design:** RTE is invisible to peers, phone numbers are masked, there is no real SMS, and the trustee sees aggregates only.
4. **Live finance:** a parent's payment moves the trustee's numbers at once.

**Gaps that stop a trustee from saying "we need this":**
- **(a) No guided path.** The presenter must know where to click, and a 7-role picker is a maze in front of a board.
- **(b) "Today" is empty**, with ₹૦ collected, 0 notices read and 3 classes pending, so nothing moves on screen.
- **(c) No "time saved" proof** in minutes or registers retired.
- **(d) No side-by-side view** to *see* a change cross from one role to another.
- **(e) No presentation mode** to hide children's names on a projector (PS-23).
- **(f) No forward-looking number** for the trustee: a cash-flow forecast for March, or what happens if X % pay late.

### 4.2 Scripted 5-minute demo path (`#/tour`)

| Time | Step | Role and screen | The line to say | What must shine |
|---|---|---|---|---|
| 0:00–0:30 | 1. First impression | Visitor `#/` | "Gujarati-first, on any phone." | The school drawing above the fold on a phone (upgrade 3), the promise line and the season strip |
| 0:30–1:15 | 2. A sick child | Parent (phone frame) `#/parent` | "Gitaben tells the school in two taps." | The quick "આજે રજા" card. The toast "વર્ગ શિક્ષકને મોકલાઈ" |
| 1:15–2:00 | 3. Attendance in 20 seconds | Teacher `#/teacher` | "Nayanaben marks only the absent. Hetvi is already 'ર', so no SMS goes to her mother." | The approve banner, then the roll showing "ર" locked, then the review "૨ SMS જશે" |
| 2:00–2:40 | 4. The principal sees it | Principal `#/principal` | "The 11:00 picture with no phone calls." | 5-A flips from "હજી નથી" to 96 % live. The low-attendance alert. The approvals inbox |
| 2:40–3:20 | 5. A fee paid at night | Parent `#/parent/fees` | "UPI demo, receipt in Gujarati words, verifiable." | The receipt with seal and watermark. Amount in words. Verify code (R1-21) |
| 3:20–4:10 | 6. The board's view | Trustee `#/trustee` | "This number just moved by ₹૩,૧૩૦. No child's name, ever." | **A ripple animation on the collected KPI** (+₹૩,૧૩૦, 600 ms count-up). Presentation mode on. A what-if slider "૧૦% મોડા ભરે તો માર્ચમાં…" |
| 4:10–4:40 | 7. The office | Clerk `#/clerk/certs` | "A bonafide in 3 taps, birth date in words. UDISE+ CSV in one." | The seal stamp micro-interaction. The UDISE copy |
| 4:40–5:00 | 8. Close | Tour summary card | "Today this school saved about 2 hours of registers." | A **"આજે બચેલો સમય"** counter built from the actions taken (for example SMS auto 6 × 2 min, receipts 3 × 4 min, certificates 1 × 15 min). Privacy badges: RTE hidden, numbers masked, no real SMS |

### 4.3 Features and polish to make the path shine (ranked)

1. **Guided demo tour (ડેમો પ્રવાસ) (M).**
   - A `#/tour` route with a step rail ("૧/૮"), a coach-mark bubble anchored to the next control (`[data-tour-step]`), and buttons for next, back and "આ પગલું ફરી".
   - Each step switches role itself (reusing `ACT.setRole` with `data-stay`) and pre-loads the state it needs. "Reset to tour start" restores a snapshot.
   - Works with keyboard (→ / ←), respects reduced motion, and every bubble carries the ડેમો chip.
2. **Seeded "today" (S).** At first load, put 6–10 payments, 3 of 5 class attendances, 30–60 % notice reads and one pending leave on today's date, so no KPI shows zero (dates are derived from `today()`).
3. **Split view "બે નજર" (M), 1440 px only.** Two role panes side by side (for example parent | teacher, or parent | trustee), each rendering a view with its own role context, sharing `S`. A change on the left ripples on the right. This is the most persuasive single visual.
4. **Cross-role ripple (S).** When a value changes because of another role's action, briefly highlight it: `.kpi.rippled{animation:ripple 900ms var(--ease-out)}` with a haldi ring and a count-up. 02 §4.6 already allows a "live ripple toast".
5. **Presentation mode / નામ છુપાવો (S, PS-23).** A toggle in the role chip menu that replaces child names with "વિદ્યાર્થી ૧, ૨…" and masks GR numbers across principal and clerk screens. A trustee will ask "can I project this?". The answer must be yes.
6. **Time-saved counter (S).** A pure computation from the activity log with conservative minutes per action, shown at the tour end and on the principal dashboard ("આ મહિને બચેલો સમય").
7. **Trustee cash-flow what-if (M, R1 winner).** One slider ("મોડી ચુકવણી %") and the March projection. It gives the trustee a decision, not a report.
8. **Seal and stamp micro-interaction (S)** on receipts, certificates and offer letters (upgrade 15).

Rules for the tour: fictional data only, no theme toggle, the ડેમો chip on every simulated element, and no RTE status shown on any peer surface during the tour.

---

## 5. Re-prioritisation of the v1.1–v1.4 backlog

### 5.1 What the real build changes

- **Already partly done in v1, so shrink these in v1.1:**
  - PS-13: `guardedExport` exists. Only the audit purpose and the "ગોપનીય" print footer need checking.
  - PS-11: the principal "SMS અને લોગ" tab already has the activity log.
  - PS-18: the "બાળ સુરક્ષા" panel and the student "મદદ" card exist. The help button still needs to be persistent.
  - The seasons strip (★8 of round 3) exists in an early form.
- **Not present, and needed before any real pilot conversation:**
  - The privacy notice `#/privacy` (PS-08) and the grievance officer (PS-09). The footer has neither.
  - The CSP and `no-referrer` meta (PS-14).
  - The staff idle lock (PS-12).
  - The consent screen (PS-07).
- **Move up:**
  - **Presentation mode (PS-23)**, from v1.2 Should to v1.1, because the demo depends on it.
  - **A guided demo tour** (new).
  - **The trustee cash-flow what-if (R1)**, from last place in the round-1 build order to third.
  - **The approvals inbox** (new, from §3).
- **Move down to v1.2:**
  - R1 authorised pickup / gate pass: L effort, and it merges with v1.2 gate-log work anyway (PS-32).
  - R1 special-needs support plan: highly sensitive (PS-33) and needs the consent framework first.
  - R1 teacher quiet hours with the demo clock: low demo value.
  - R1 gender-aware remark bank: better built together with the v1.4 "one entry, many outputs" log.
  - The PS-10 data-request flow (L): keep a simple request form in v1.1 inside the privacy page, and move the full queue to v1.2.
  - Read-aloud, PTM booking, QR ID cards and the "explain this screen" helper (03 v1.1 Should list): move all four to v1.2. PTM belongs with the v1.2 PTM booking item.
- **Keep in v1.3 and v1.4:** the round-2 and round-3 winners. One exception: the **"first 10 seconds" part of ★8** moves into v1.1, as header compaction plus the drawing above the fold.

### 5.2 Recommended v1.1 scope (13 items)

| # | Item | Type | Effort | Why now |
|---|---|---|---|---|
| 1 | **Fix the parent child-card collapse and the `.today` strip at 360** (upgrades 1, 4) | Critical fix | S | The first screen a parent sees is broken |
| 2 | **Fix dialog footer overlap and receipt/certificate width on phones** (upgrade 2) | Critical fix | S | Every receipt and certificate preview is affected |
| 3 | **Remove "RTE" from the all-parent fee notice**, and add a seed and QA check that no notice body sent to parents, students or teachers contains RTE | Critical fix (privacy) | S | Hard rule: RTE status never visible to peers |
| 4 | **Compact phone header (≤ 76 px) and the school drawing above the fold**, with the controls in a "⋯" sheet (upgrade 3) | Critical fix (UX) | M | Recovers about 70 px on every phone screen |
| 5 | **Sticky action bars**: attendance, fee counter, marks. Plus a parent home quick-actions row (upgrades 6, 7) | Workflow | S–M | Removes 1.8–2.4 screens of scrolling from daily tasks |
| 6 | **"મંજૂરીઓ" inbox** for the principal (admissions, concessions, leaves, hiring) in the bottom bar | Workflow | M | Concessions are currently behind "વધુ" and 2.1 screens down |
| 7 | **Privacy notice `#/privacy` and grievance officer, linked from the footer and forms**, plus a simple request form (PS-08, PS-09, minimal PS-10) | Privacy must | M | DPDP basics before any real pilot |
| 8 | **CSP and `no-referrer` meta, staff idle lock with demo PIN, and role resume interstitial for parent/staff** (PS-14, PS-12, round 3 #11) | Privacy must | M | A shared family phone is the norm |
| 9 | **Parent consent screen (per purpose, default off)** that drives the gallery and van (PS-07) | Privacy must | L | Other features (support plan, achievements) depend on it |
| 10 | **Guided demo tour `#/tour`, seeded "today", and presentation mode / નામ છુપાવો** (§4.3 items 1, 2 and 5; PS-23) | Demo | M | Turns v1 into a 5-minute trustee pitch |
| 11 | **Cross-role ripple and time-saved counter** (§4.3 items 4 and 6) | Demo polish | S | Makes "one store, seven views" visible |
| 12 | **R1 daily digest (આજનો સારાંશ)**, with the PS-34 rule (no child names in the class digest), and **R1 verifiable receipts with seal** (upgrade 15, PS-35) | R1 winners | M | High parent value and good in the demo |
| 13 | **R1 trustee cash-flow what-if** (one slider, March projection, Gujarati lakh units, upgrade 16) | R1 winner | M | The trustee's "we need this" moment |

**Bundled into the items above (S, no separate line):**
- The emoji → line-icon sweep (upgrade 11).
- Student anti-shame chips (upgrade 13).
- The calm van note (upgrade 10).
- Past timetable contrast (upgrade 12).
- Gujarati digits everywhere.
- The કક્કો letters ણ and ષ.
- Students unticked by default in the notice composer.

**Deferred to v1.2 (with reasons in §5.1):**
- Pickup / gate pass.
- Support plan.
- Quiet hours.
- Remark bank.
- Data-saver mode (03 v1.1). Re-test the 403 KB page and the fonts on 3G first. The font CSS already uses `display=swap`.
- Read-aloud.
- PTM booking.
- QR ID cards.
- The "explain this screen" helper.
- The full data-request queue.
- The WCAG 2.2 AA audit (PS-19). The focus ring and input borders already pass, so the audit can run with v1.2 QA.

---

## 6. Top 10 recommendations (brief)

1. **Fix the parent home child card at 360 px.** It is the first thing a parent sees and it is broken (`.grow{flex:1 1 14rem}`).
2. **Fix the dialog footer overlap and receipt width.** Footer buttons sit under the receipt and certificate tables (`.dlg-f{z-index:3}`, a fixed-layout `.doc` table).
3. **Remove "RTE" from the all-parents fee notice**, and add a QA check on notice bodies for parent, teacher and student routes.
4. **Compact the phone header from 149 px to 76 px or less.** Move the text size and language controls into a sheet and bring the school drawing above the fold.
5. **Add sticky action bars** to attendance, the fee counter and marks, plus parent home quick actions. They remove 2+ screens of scrolling from daily tasks.
6. **Give the principal one "મંજૂરીઓ" inbox** in the bottom bar.
7. **Build a guided 5-minute demo tour** with a seeded "today", presentation mode, cross-role ripple and a time-saved counter. This is the trustee pitch.
8. **Ship the privacy basics:** the privacy notice page, grievance officer, CSP, staff lock, a role-resume interstitial and a consent screen.
9. **Make the craft details visible:** the kumkum seal on receipts and certificates, line icons instead of emoji, calm colour semantics (red only for true alerts) and anti-shame student chips.
10. **Re-scope v1.1 to the 13 items in §5.2.** Move pickup/gate pass, the support plan, quiet hours, the remark bank, read-aloud, PTM and QR ID to v1.2. Pull the trustee what-if forward.
