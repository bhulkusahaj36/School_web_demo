# 03 — v1 backlog (PM)

Sources: `01-requirements.md` (the requirements) and `02-innovation.md` (innovation and design). Where they disagree, **01 wins on scope and data, and 02 wins on visual design**. The PM decisions in `00-plan.md` override both.

## Settled decisions
- The school is **private and unaided** and is in Gujarat. It has a full fee module, the 25% RTE quota with free seats, and a register of reimbursement claims. It has **no PM POSHAN and no snack scheme**, so attendance does not produce a meal count. Ignore section 1.2 of 02 and every meal or snack item in 02.
- There is **no dark/light theme toggle** and no automatic dark mode. The only controls are text size (A−/A/A+) and a ગુજ/EN switch for the interface labels.
- Demo users and seed data come **from 01** (હેતવી પટેલ 5-અ, ગીતાબેન પટેલ, નયનાબેન વ્યાસ, હસમુખભાઈ દેસાઈ, કાંતિલાલ શાહ, મહેશભાઈ પંચાલ). Older plan names are dropped.
- The palette, fonts, motifs and motion follow **02 §4**. Role accents follow 02 §4.3.
- The school is **આનંદવન પ્રાથમિક શાળા, Visnagar, Dist. Mehsana**. It is fictional, and the footer says so.

## v1 — Must (build all of these)
| # | Item | Refs |
|---|---|---|
| 1 | Shell: hash router, demo role picker that remembers the role, reset demo data, toasts, modal, print area, safe localStorage wrapper (try/catch, falls back to seed data) | SYS-* |
| 2 | Public site: hero with a line-art school that draws itself in, a "today at school" strip, role cards, notices, events, gallery, about, contact | PUB-* |
| 3 | Admission enquiry with an age-rule hint and an RTE note, generating an ID (ANV-2027-xxxx). Tracking by ID plus the last 4 digits of the mobile number, accepting both Gujarati and ASCII digits | PUB-05/06 |
| 4 | WF-1 admission kanban: clerk document check → principal decision → clerk confirms admission and assigns a GR number | CLK-01/02, PRN-02 |
| 5 | Teacher one-tap attendance (P/A/L, all present). Absences generate one demo SMS per child. Approved leave shows as "ર" and suppresses the SMS. The principal's dashboard updates live | TEA-01, WF-2/3 |
| 6 | Parent leave request → teacher approval | PAR-03, TEA-02 |
| 7 | Fees: demo UPI payment by the parent and a clerk counter, one shared receipt series, and a printable receipt with the amount in Gujarati words and a "નમૂનો / ડેમો" watermark. Concessions: the clerk applies them and the principal approves | PAR-04, CLK-03/04/10, PRN-10 |
| 8 | RTE register: free-seat students pay ₹0 on every fee head. Reimbursement claim tracking, marked ડેમો | CLK-11 |
| 9 | Notices: the principal composes and targets one, roles read and acknowledge it, the principal sees who has not read it and can send a reminder. WhatsApp text uses `wa.me/?text=` with no phone number | PRN-03/04, PAR-06 |
| 10 | Homework flow: the teacher posts, the student marks it done, the parent marks it seen, and the teacher sees counts | TEA-03, STU-02, PAR-07 |
| 11 | Marks grid → A1–E grades (the principal can edit the grade bands, marked as a demo setting) → result and report card | TEA marks, PRN-09 |
| 12 | Principal's daily dashboard: KPIs, class-wise attendance, low-attendance alerts, approvals | PRN-01 |
| 13 | Trustee dashboard: fees collected and outstanding, payment mode split, fee heads, concessions, RTE reimbursement, defaulters, enrolment trend | TRU-01/02 |
| 14 | Clerk: register with add student and CSV export (with BOM), UDISE+ table to copy and download as CSV, bonafide and leaving certificates (filled from the register, birth date written in Gujarati words) | CLK-08, certs |
| 15 | Student portal: today's timetable with the current period highlighted, attendance ring, homework, result, and games (ઘડિયા times tables and કક્કો alphabet) in Baloo Bhai 2 | STU-* |
| 16 | Parent "my child today" timeline, attendance calendar, fees, circulars, and a simulated school-van tracker marked ડેમો | PAR-* |
| 17 | Command palette (Ctrl+K and a search button) | 02 top-12 |

## v1.1 — Should (next round, after QA)
- Read-aloud in Gujarati using speechSynthesis, hidden when no Gujarati voice is available.
- PTM slot booking.
- Certificate signing step (WF-7).
- An "explain this screen" helper.
- QR ID cards.
- Remaining Should stories from 01.

## Quality gates (QA)
- The 01 §8 Definition of Done.
- Zero console errors.
- No horizontal scroll at 360, 768 or 1440 px.
- Every role and tab renders.
- All 7 workflows run end to end across a role switch.
- Printed output carries the watermark.
- There is no theme toggle anywhere.

## v1 additions (user request)
| # | Item |
|---|---|
| 18 | Std 1–8 only. Remove Balvatika everywhere. |
| 19 | Staff seed of about 15 teachers, each with a full profile, plus the public page "અમારા શિક્ષકો" (cards, filters, profile modal) |
| 20 | WF-8 teacher recruitment: vacancies → apply (ANV-JOB-xxxx) → track → clerk document check → shortlist → demo lesson or interview with a rubric score → trustee approval → offer letter (watermarked) → joined, after which the teacher appears on the profile page. Principal "સ્ટાફ" (staff) tab, trustee "ભરતી મંજૂરી" (recruitment approval), clerk applicant check. |

## v1.1: improvement round 1 winners (spec: 05-improvement-round-1.md §4)
Build order: data-saver (ડેટા બચત) → verifiable receipts → teacher quiet hours with a "ડેમો સમય" demo clock → daily digest (આજનો સારાંશ) → authorised pickup and gate pass → gender-aware remark bank → special-needs support plan (સહાય યોજના) → trustee cash-flow forecast with what-if sliders.
Quick wins: show the amount in words on the parent fee card. QA rule: the word "RTE" never appears on teacher, student or other-parent screens.
PM decision: the gate desk stays inside the clerk portal as a "ગેટ" tab, so there are still 7 roles.
The v1.2 pickup/gate-pass item merges with v1.1 item 3.

## Privacy and safety (07-privacy-safety.md)
- **v1 (sent to dev):** PS-01 to PS-05: a single can() permission check, RTE kept invisible, masked numbers, no public SMS outbox, and trustees see aggregates only.
- **v1.1:** PS-06 to PS-19, which cover the consent screen, privacy notice, grievance officer, data-request form, audit log, staff screen lock, print/export warnings with minimal CSV, the CSP, the student "મદદ" (help) card, police verification in recruitment, and WCAG 2.2 AA.
- **v1.2:** PS-20 to PS-37 (Should).
- **PM decisions:**
  - The van tracker stays in as a simulation, labelled "વાન, બાળક નહીં — ડેમો". Only parents on that route can see it, and it keeps no history.
  - The only real phone numbers allowed are 1098 and 112. This updates rule 15 of the Definition of Done.

## Improvement round 2 winners (05-improvement-round-2.md §3), scheduled for v1.3
Fee calculator `#/fees` → open-day booking `#/visit` → parent referral (thanks with a certificate and a library book, never money) → worry cards backed by live evidence → admission funnel → FLN tracker for Std 1–3 (ડેમો, aligned with NIPUN) → home activity cards ("ઘરે ૧૦ મિનિટ") → capacity planner (default 40 children per division, editable).
UX items 1–8 from round 2 were sent to the developer for v1: totals reconcile at 412 across Std 1–8 in 2 divisions each, 3 fonts only, a "ફોન કરો" demo sheet with no tel: link, a 2-step enquiry form, review/undo before attendance SMS, a "હમણાં" (now) label on the timetable, empty states, and a copy fallback next to WhatsApp.

## Improvement round 3 winners (05-improvement-round-3.md), scheduled for v1.4
One entry, many outputs (એક નોંધ, અનેક ઉપયોગ) → 2-minute end-of-day wrap-up (દિવસનું સમાપન) → question bank and paper builder → lesson plans (ડેમો) → reading practice (વાંચન ઝરૂખો) → portfolio and class newspaper → the child's own page (મારું પાનું) → seasons and the first 10 seconds.
Round-3 v1 fixes were sent to the developer: contrast tokens, anti-shame rules, festival neutrality, the seed (16 sections), the hero line, and houses named after birds. **v1 scope is now frozen.**

## Round 5 additions (showcase only, per D12)
- **v1.1:** a 5-minute guided demo tour (`#/tour`) with presentation mode, and a white-label preview of the school name and colours.
- **v1.2:** a mocked Excel register import with a mapping preview, and a one-click data export (JSON/CSV).

## Round 6 (portfolio packaging), scheduled for v1.2-showcase
- In progress, separate files: case-study.html, design-system.html, README rewrite and site-assets/.
- After batch B: Playwright-scripted 90 s tour film and a 12 s GIF; P-01 `#/roles` "one child, seven views"; P-04 English viewer subtitles; P-08 a network-request badge; P-09 a live quality panel; the other P-ideas by priority.
