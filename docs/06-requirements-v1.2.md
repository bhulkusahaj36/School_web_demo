# 06 · Requirements v1.2: school operations pack (staff, academics, campus, care, voice)

Owner: Product Owner + BSA · Audience: developer, QA, PM · Status: ready for build after v1 QA passes
Build target: `/home/user/anandvan-school/index.html` (the same single file; **do not start until v1 is merged**)
Inputs: `00-plan.md` (D1–D5), `01-requirements.md` (v1 spec, §5 data model), `03-backlog.md`, `02-innovation.md` §4 (design).

> **Everything is fictional.** School: આનંદવન પ્રાથમિક શાળા, વિસનગર (જિ. મહેસાણા). Private unaided, Gujarati medium, **Std 1–8 only (no Balvatika)**, no PM POSHAN, single light theme (no theme toggle). Every simulated feature carries a **ડેમો** chip. Every printout carries the watermark **"નમૂનો / ડેમો — માન્ય નથી"**.

---

## 0. Conventions that apply to every feature

| # | Convention |
|---|---|
| C-1 | **Roles**: VIS visitor, STU student, PAR parent, TEA teacher, PRN principal, TRU trustee, CLK clerk. The clerk also plays the **gate** role (gate desk screen inside the clerk portal); there is no 8th role. |
| C-2 | **Story IDs**: `SAT` staff attendance, `SLV` staff leave/substitution, `PAY` payroll, `EXM` exams, `CAL` calendar, `TTB` timetable, `VAN` van, `LIB` library, `INV` inventory, `GATE` visitor log, `HLT` health, `PCK` pickup, `PTM` meetings, `FBK` feedback. Priority letter in brackets: (M)(S)(C)(W) — MoSCoW **within v1.2**. |
| C-3 | **Dates and numbers**: stored ASCII ISO `yyyy-mm-dd` / `HH:MM` (24h, local IST); displayed through v1 helpers `gu()`, `fmtDate()`, `fmtMoney()`. IDs stored ASCII, shown in Gujarati digits, copied as ASCII (v1 NFR-05). Times shown 12h Gujarati: "સવારે ૧૦:૪૨", "બપોરે ૨:૧૦". |
| C-4 | **Seed dates** use relative tokens `D` (today), `D-3`, `D+1` = school days resolved at seed time via `isSchoolDay()` (§CAL). Calendar dates for 2026-27 are fixed (absolute). |
| C-5 | **Notify** = v1 `notify()` (bell) + `log()` + `sendDemoSms()` only where the table says SMS. Every status transition stores `history[] {status, at, by, note}`. |
| C-6 | **Print**: one shared `printDoc(html, {size})` helper. `@media print` shows only `#print-area`; a diagonal watermark "નમૂનો / ડેમો — માન્ય નથી" (≈12% opacity, `position:fixed` so it repeats on every page) plus footer "કમ્પ્યુટર જનરેટેડ ડેમો – કાલ્પનિક શાળા". Black on white, no nav. Sizes: A4 portrait unless stated; A5 = half-A4. |
| C-7 | **Mobile nav**: portals now exceed 5 tabs. Bottom nav keeps the 4 most-used tabs + **"વધુ ⋯"** opening a grouped sheet (કર્મચારી / શૈક્ષણિક / કેમ્પસ / સંભાળ / અવાજ). Desktop sidebar shows groups as collapsible headings. Deep links `#/<role>/<tab>` for every new tab. |
| C-8 | **Disclaimers** (exact copy, shown as a `.demo-note` box on the screen and on the print where relevant): payroll "આંકડા કાલ્પનિક છે. PF/વ્યવસાય વેરાના સાચા નિયમો સંસ્થા અને સમય મુજબ બદલાય છે — ફક્ત સમજૂતી માટે."; calendar "રજાની તારીખો ઉદાહરણ (ડેમો) છે. સત્તાવાર સરકારી ઠરાવ/પરિપત્ર સાથે ચકાસો."; health "આ ડેમો નોંધ છે, તબીબી નિદાન નથી. ચિંતા હોય તો ડૉક્ટરની સલાહ લો."; van "વાહન નંબર, ક્ષમતા અને ફોન કાલ્પનિક છે — ડેમો." |
| C-9 | **People**: fictional north-Gujarat names; phones only `90000 00xxx` shown "(ડેમો)"; no photos (initials avatar). No Aadhaar, no ID-document numbers, no bank account numbers anywhere. |
| C-10 | **Escaping**: every free-text field passes v1 `esc()`; max lengths given per field; inputs accept Gujarati or ASCII digits via `toAscii()`. |
| C-11 | **Privacy rules from `07-privacy-safety.md` are binding.** Every new field is added to the `ACCESS[role][field]` constant and read through `can()`; that covers renderers, the command palette, print and CSV (07 §2). Phones show through `maskPhone()` by default (07 §3.5). Opening health records, revealing phones, and every print or CSV with personal data write to `audit` (07 §3.9). Lists with children's or staff personal data (P-01, P-05, P-13, P-15, P-19, P-21, P-24) go through the 07 §3.11 print dialog and carry the "ગોપનીય · છાપનાર …" footer. Staff screens, the gate screen included, sit under the staff lock (07 §3.10). |
| C-12 | **v1.1 helpers are reused**: the demo clock (`now()` / "ડેમો સમય", from teacher quiet hours) for every check-in time, cut-off and SLA; the daily digest (R1-01) for non-urgent parent items (see §4); the RTE dignity rule ("RTE" never renders on teacher, student or other-parent routes). |

### 0.1 Reference staff roster used by all seeds (extends v1 `staff`)

v1 seeds ~15 teachers (D4). If v1's names differ, **keep v1's names and map by role/section**; the IDs below are what the v1.2 seeds reference. Sections after D3: `1A 2A 3A 4A 5A 5B 6A 6B 7A 7B 8A 8B` (12).

| id | Name (fictional) | Role | Class / subjects | Payroll basic ₹ | Special ₹ |
|---|---|---|---|---|---|
| PR01 | હસમુખભાઈ દેસાઈ | principal | ગણિત (Std 8, 2 periods/wk) | 42,000 | 3,000 |
| T01 | ભાવનાબેન ત્રિવેદી | teacher | 1A · ગુજરાતી, ગણિત | 21,000 | 1,000 |
| T02 | મીનાબેન પ્રજાપતિ | teacher | 2A · ગુજરાતી, ગણિત | 21,000 | 1,000 |
| T03 | દક્ષાબેન રાવલ | teacher | 3A · ગુજરાતી, પર્યાવરણ | 23,000 | 1,200 |
| T04 | જયેશભાઈ ચૌધરી | teacher | 4A · ગણિત, પર્યાવરણ | 23,000 | 1,200 |
| T05 | નયનાબેન વ્યાસ | teacher | 5A · ગુજરાતી, પર્યાવરણ | 26,000 | 1,600 |
| T06 | રાજેશભાઈ પરમાર | teacher | 5B · ગણિત, પર્યાવરણ | 24,000 | 1,400 |
| T07 | હેમાબેન જોષી | teacher | 6A · ગુજરાતી, સામાજિક વિજ્ઞાન, સંસ્કૃત | 25,000 | 1,500 |
| T08 | અલ્પેશભાઈ ઠાકોર | teacher | 6B · ગણિત, વિજ્ઞાન | 24,000 | 1,400 |
| T09 | સોનલબેન મોદી | teacher | 7A · વિજ્ઞાન, ગણિત | 27,000 | 1,600 |
| T10 | ઇરફાનભાઈ મન્સૂરી | teacher | 7B · સામાજિક વિજ્ઞાન, ગુજરાતી | 25,000 | 1,500 |
| T11 | પ્રીતિબેન દરજી | teacher | 8A · ગણિત | 28,000 | 1,800 |
| T12 | વિજયભાઈ સોલંકી | teacher | 8B · વિજ્ઞાન | 27,000 | 1,600 |
| T13 | શીતલબેન શાહ | teacher | અંગ્રેજી (6–8) · **library in-charge** | 22,000 | 1,000 |
| T14 | કલ્પેશભાઈ જોષી | teacher | હિન્દી, સંસ્કૃત (6–8) | 22,000 | 1,000 |
| T15 | દિનેશભાઈ રબારી | teacher | શારીરિક શિક્ષણ / યોગ · **sports store in-charge** | 20,000 | 800 |
| T16 | ફાલ્ગુનીબેન મકવાણા | teacher | ચિત્ર, કમ્પ્યુટર | 20,000 | 800 |
| C01 | મહેશભાઈ પંચાલ | clerk | office, gate desk, store | 16,000 | 600 |
| PE01 | રમણભાઈ ચાવડા | peon | — | 10,000 | 200 |
| DR01 / DR02 | જગદીશભાઈ ઠાકોર / ઇમરાનભાઈ સૈયદ | driver | Van રૂટ ૧ / રૂટ ૨ | 12,000 | 0 |
| AT01 / AT02 | શારદાબેન પરમાર / રેખાબેન ચાવડા | attendant | Van રૂટ ૧ / રૂટ ૨ | 8,000 | 400 |

New `staff` fields: `empNo` ("ANV-E-005"), `joinedOn`, `pfMember` (bool, default true), `ptApplicable` (bool), `payBasic`, `paySpecial`, `leaveBalance {CL, SL}`, `inCharge []` (`library`/`sports`/`store`/`exam`), `canCheckIn` (true for teachers/principal/clerk; peon/van staff are marked by the clerk).

---

## 1. Priorities (MoSCoW within v1.2)

| # | Feature | Priority | Why | Stories |
|---|---|---|---|---|
| F6 | Timetable builder + clash detection | **M** | Source of truth for substitution, STU-01 and exam invigilation | 6 |
| F5 | Academic calendar 2026-27 | **M** | `isSchoolDay()` drives attendance, leave, due dates, PTM, exams | 5 |
| F1 | Staff attendance | **M** | Feeds substitution and payroll LWP | 5 |
| F2 | Teacher leave + substitution | **M** | Principal's 11:15 pain point (01 P5) | 7 |
| F12 | Emergency contacts + pickup gate pass | **M** | Child safety; cross-role with OTP-style code | 6 |
| F4 | Exam timetable + hall tickets | **M** | Exam season Apr 2027; extends v1 marks | 5 |
| F3 | Demo payroll + payslip + trustee approval | **S** | High demo value; depends on F1/F2 | 7 |
| F13 | PTM slot booking | **S** | Already promised in v1.1 backlog | 5 |
| F14 | Feedback / complaint box with SLA | **S** | Parent trust; principal accountability | 6 |
| F11 | Student health records | **S** | Parent-visible card; sensitive data rules | 5 |
| F10 | Visitor / gate log | **S** | Simple, high realism | 4 |
| F7 | Van routes | **S** | Extends v1 van fee + parent van tracker | 5 |
| F8 | Library | **C** | Replaces v1 STU-06 | 6 |
| F9 | Inventory + purchase request | **C** | Trustee approval reuse | 6 |

Story-level Could/Won't items are marked inline. **Won't (v1.2)**: biometric/GPS check-in, real OTP/SMS, bank transfer files (NEFT), Form 16/TDS, PF/ESIC challans, GPS van tracking, barcode scanning, vendor portal, medical prescriptions, CCTV, real government calendar import.

---

## 2. Dependencies on v1 entities and storage migration

| v1 entity | Used by | Change in v1.2 |
|---|---|---|
| `staff` | F1 F2 F3 F6 F7 F13 F14 | +fields (§0.1); add non-teaching staff (PE01, DR*, AT*) |
| `sections` | F4 F6 F7 F11 F12 F13 | none; `classTeacherId` drives approvers (PCK, PTM, HLT) |
| `students` | F4 F7 F8 F9 F11 F12 F13 | +`vanStopId`, nothing else (care data lives in own entities) |
| `users` | all | demo identities unchanged; teacher demo user = T05 |
| `feeLedger`, `school.feeHeads.van` | F7 (and F9 Could) | van zone now derived from the route stop; recalculation rule in VAN-03 |
| `events` | F5 F4 F13 | extended (CAL data); v1 seed events migrate into it |
| `marks` exam keys (`UT1`,`SEM1`) | F4 | exam definitions move to `exams`; keys stay valid |
| v1 STU-01 timetable (hard-coded display) | F6 | STU-01 must read the published `timetable` |
| `attendance` (students) | F5 | % excludes non-school days from the calendar |
| `leaves` (student leave) | F12 | unchanged; pickup is a separate entity |
| `notifications`, `sms`, `log` | all | new `kind` values listed per feature |
| `notices` | F4 F5 F13 | auto-draft notices on publish (exam timetable, calendar change, PTM) |
| **v1.1** `pickupPersons`, `gatePasses`, `gateAttempts`, `attendanceNotes` | F12 F10 | reused as-is; F12 only adds fields |
| **v1.1** demo clock, daily digest, quiet hours | F1 F2 F13 F14 | time source and notification routing |
| **07** `ACCESS`/`can()`, `audit`, `maskPhone()`, print dialog, staff lock | all | new fields registered; sensitive views audited |

**Storage**: keep the single key `anandvan.v1` (it is a namespace). Bump `meta.version` 1 → **2** and add `migrateV1toV2()` that **adds** the new collections and staff fields with seed data **without wiping** v1 data; only re-seed fully when `version` is unknown. New counters in `meta.counters`: `staffLeave, payroll, exam, gatePass, visitor, pr, ticket, issue, ptm`. Size budget raised to **≤ 450 KB** serialised (check in DoD). New top-level keys: `staffAttendance, staffLeaves, substitutions, payroll, payrollSettings, exams, calendar, periods, timetable, ttDraft, subjectPlan, vanRoutes, vehicles, vanAgg, library, libIssues, readingLog, inventory, stockTxns, purchaseRequests, visitors, health, healthAgg, emergencyContacts, ptm, tickets` (pickup and gate-pass keys already exist from v1.1). If v1.1 bumped `meta.version` to 2, v1.2 uses **3** and migrates from 1 or 2.

Dependency graph (build order follows it): `calendar → timetable → staffAttendance → staffLeaves/substitutions → payroll`; `calendar + timetable → exams`; `sections/students → pickup, health, ptm, van, library, inventory`; `staff → tickets assignment`.

---

## F1 · Staff attendance "કર્મચારી હાજરી" (M)

**Roles**: TEA (self check-in/out), PRN (view, correct, monthly register), CLK (marks staff without login: peon, drivers, attendants; may check in himself), TRU (monthly % summary only, Could).

| ID | Story | Acceptance criteria |
|---|---|---|
| SAT-01 (M) | As a teacher I tap "હાજરી પૂરો – આવ્યા" on arrival and "ગયા" when leaving. | One check-in and one check-out per day; button shows the stored time; only on `isSchoolDay()`; check-out disabled before check-in; check-in after `lateAfter` (weekday 10:40, Sat 07:40, demo setting) is tagged **મોડું**; a check-out before `earlyBefore` (weekday 16:45, Sat 11:15) is tagged **વહેલા**; a demo chip "ડેમો – સ્થાન/બાયોમેટ્રિક ચકાસણી નથી". Re-tap shows "આજે પહેલેથી નોંધાયું". |
| SAT-02 (M) | As principal I see today's staff board. | Tiles: હાજર / મોડું / રજા પર / હજી આવ્યા નથી / ગેરહાજર. After 10:45 (Sat 07:45) a teacher with no check-in and no approved leave shows red "હજી આવ્યા નથી" with "અવેજી ગોઠવો" (opens SLV-05 for that teacher, unplanned). Live update when T05 checks in. PRN-01 dashboard gets a tile "શિક્ષકો હાજર ૧૫/૧૭". |
| SAT-03 (M) | As principal I correct an entry. | Edit time or status (P / A / HD half-day / OD on-duty / L leave) with a mandatory reason; original kept in `history`; entry shows "સુધારેલ". Cannot edit future dates. |
| SAT-04 (S) | As clerk I mark non-login staff. | Clerk "કર્મચારી હાજરી" list for PE01, DR*, AT* with P/A/HD; same rules as SAT-03 minus correction of teachers. |
| SAT-05 (S) | As principal I print the monthly staff attendance register. | Staff × school days grid (P, A, L, HD, OD, મો = late), totals per person (present, late count, LWP days), working-day count from calendar; print **P-01**. Absent without approved leave counts as **LWP candidate** for F3 (flag, not automatic). |

**Workflow**: TEA check-in → `staffAttendance[date][staffId]` → PRN board recount → (no check-in by cutoff) PRN alert → optional unplanned substitution (F2) → month end: register → LWP candidates → F3 payroll.

**Data** `staffAttendance: {[date]: {[staffId]: {in:"10:32", out:"17:05", status:"P"|"A"|"HD"|"OD"|"L", late:bool, early:bool, by, edited:bool, history:[]}}}`; settings in `payrollSettings.attendance {lateAfter:{wk:"10:40",sat:"07:40"}, earlyBefore:{wk:"16:45",sat:"11:15"}, cutoff:{wk:"10:45",sat:"07:45"}}`.
Seed: last 20 school days for all 23 staff, ~95% P; T08 late 3 times; T05 `A` on 2026-11-27 (becomes LWP in F3); today: 14 teachers checked in between 10:18–10:39, T03 on approved SL, T08 not yet in (demo alert), PR01 in at 10:05.

**UI**: TEA → new tab **"મારી હાજરી"** (also a sticky button on the teacher home: "આવ્યા ✓ ૧૦:૩૨"). PRN → **"સ્ટાફ"** tab (from D4) gets sub-tabs "આજની હાજરી" / "માસિક રજિસ્ટર". CLK → "કર્મચારી હાજરી".
**Print**: P-01 monthly staff attendance register (A4 landscape).

---

## F2 · Teacher leave and substitution "રજા અને અવેજી" (M)

**Roles**: TEA (apply, see own balance, see own substitution duties), PRN (approve/reject, build substitution sheet), CLK (record leave for non-login staff, Could), TRU (none).

| ID | Story | Acceptance criteria |
|---|---|---|
| SLV-01 (M) | As a teacher I apply for leave. | Type CL / SL / LWP / OD (ફરજ પર બહાર) / અન્ય; from–to (today or future, ≤ 15 days), half-day toggle for single day, reason (≤ 200 chars). Shows remaining CL/SL; if balance is short, the excess days are shown "પગાર વગર (LWP) ગણાશે" before submit. ID `SLV-2026-0007`, status `pending`, PRN notified. Non-school days inside the range are not counted (calendar). |
| SLV-02 (M) | As principal I approve or reject. | Queue with teacher, dates, days, balance, and **"અસર: ૯ તાસ"** (periods affected, from timetable). Approve (optional note) or reject (note required). Approve deducts balance, sets `staffAttendance` = L for those days, opens the substitution builder. Teacher notified (bell). Cancel by teacher allowed while `pending`, or by PRN after approval (restores balance, removes substitutions). |
| SLV-03 (M) | As principal I get substitute suggestions per period. | For each affected (date, period, section): list **up to 3 free teachers** with reason chips. Candidate = active teacher, not on leave that day, not teaching that period in the published timetable, not already substituting that period, (today only) checked in. Rank: ① already teaches that section ② subject match ③ fewest substitutions this week ④ fewest periods that day. If none: options "વર્ગ જોડો (merge with …)", "આચાર્ય લેશે", "PT/પુસ્તકાલય તાસ". |
| SLV-04 (M) | As principal I confirm a substitution sheet. | One click assigns suggestion #1 for all periods ("બધા સૂચન સ્વીકારો"), or per period dropdown. Hard guard: a teacher can't hold two classes in one period; re-check on save. Saved sheet notifies each substitute (bell) and appears on their home "આજે અવેજી: ૩જો તાસ · ૬-બ · ગણિત". Status per row `assigned` → `done` (teacher taps "લીધો"). |
| SLV-05 (S) | Unplanned absence. | From SAT-02 "અવેજી ગોઠવો" the same builder opens for today for a teacher without check-in; on save the absence becomes `staffAttendance` = A (LWP candidate) unless converted to leave later. |
| SLV-06 (S) | Fairness view. | Per-teacher substitution count this week/month; warning chip when a teacher has > 4 this week. |
| SLV-07 (C) | Student/parent side. | STU-01 shows the substitute's name for that period ("અવેજી: રાજેશભાઈ"). |

**Workflow**: TEA applies → PRN bell → PRN approves (balance −, attendance L) → builder computes affected periods from `timetable` → suggestions → PRN confirms → substitutes notified → print sheet / show on teacher home → teacher marks done → counts feed SLV-06. Reject → TEA bell with note.

**Data**
`staffLeaves: [{id, staffId, type, from, to, halfDay, days, reason, status:"pending"|"approved"|"rejected"|"cancelled", lwpDays, decidedBy, decidedAt, note, history}]`
`substitutions: [{id, date, period, sectionId, subject, absentId, leaveId|null, subId|null, mode:"teacher"|"merge"|"principal"|"activity", status:"assigned"|"done", by, at}]`
Seed: `SLV-2026-0005` T05 LWP 2026-11-27 approved (past; recorded after the fact by PRN, a seed-only exception to the "today or future" rule); `SLV-2026-0006` T03 SL today approved, 5 periods with 4 assigned + 1 open (demo of the builder); `SLV-2026-0007` T08 CL D+1 `pending`; balances CL 12/SL 10 per year (illustrative trust rule) minus seeded use.

**UI**: TEA → **"રજા અને અવેજી"** (apply · my requests · my substitution duties). PRN → **"સ્ટાફ" › "રજા મંજૂરી"** and **"અવેજી પત્રક"**; PRN-01 tile "આજે અવેજી બાકી: ૧".
**Print**: P-02 substitution sheet for a date (period × section × absent × substitute × signature column; A4 portrait). P-03 leave application copy with decision (A5, Could).

---

## F3 · Demo payroll and salary sheet "પગાર પત્રક (ડેમો)" (S)

**Roles**: CLK (prepare), PRN (verify attendance/LWP), TRU (approve monthly payroll), TEA and other staff (view own payslip after release).

| ID | Story | Acceptance criteria |
|---|---|---|
| PAY-01 (S) | As clerk I generate the month's salary sheet. | Choose month (only a closed past month; one run per month). Rows for every active staff member. Components: **Earnings** basic, HRA (= `hraPct` 10% of basic), conveyance (fixed ₹800), special (per staff). **Deductions** LWP, PF employee (12% of min(basic, ₹15,000) if `pfMember`), PT (₹200 if earned gross ≥ ₹12,000 else 0), other (advance recovery, optional). Net = gross − deductions. Rounded to ₹1. Status `draft`. The disclaimer C-8 is always visible. |
| PAY-02 (S) | LWP effect. | `lwpDays` = approved LWP leave days + days PRN confirms from LWP candidates (SAT-05). LWP deduction = round(gross ÷ calendar days in month × lwpDays). Shown on the row with a tooltip listing the dates. Half-day LWP = 0.5. |
| PAY-03 (S) | As principal I verify. | PRN sees each staff member's LWP candidates and confirms/waives each (note required to waive); then "ચકાસ્યું – ટ્રસ્ટીને મોકલો" → `principal_verified`, TRU bell. Return to clerk with note → `draft`. |
| PAY-04 (S) | As trustee I approve the monthly payroll. | Summary card: staff count, total gross, total deductions by type, total net, change vs last month (₹ and %), list of LWP rows. Approve → `trustee_approved` (locks the run; edits need "પાછું મોકલો" with reason). Reject → `draft` with note, CLK + PRN bell. |
| PAY-05 (S) | Release and payslips. | CLK "પગાર ચૂકવ્યો (ડેમો)" with date → `released`; each staff member gets a bell and sees the payslip in their portal. No bank details stored or shown ("બેંક ટ્રાન્સફર – ડેમો"). |
| PAY-06 (S) | Printable payslip. | P-04 per staff (A5): school header, month, empNo, name, designation, school days / paid days / LWP days, earnings and deductions columns, net in digits **and Gujarati words** (v1 `numToGujaratiWords()`), "કમ્પ્યુટર જનરેટેડ – સહીની જરૂર નથી (ડેમો)", C-8 disclaimer, watermark. |
| PAY-07 (C) | Edit pay settings. | PRN/TRU edit `hraPct`, conveyance, PF ceiling, PT slab, basic/special per staff; changes apply to the next `draft` run only. Label "ડેમો સેટિંગ". |

**Workflow**: month closes → CLK generates (`draft`) → PRN reviews LWP (`principal_verified`) → TRU approves (`trustee_approved`) → CLK releases (`released`) → staff view/print payslip. Each step: bell + log; no SMS.

**Data**
`payrollSettings: {hraPct:10, conveyance:800, pf:{pct:12, ceiling:15000}, pt:[{min:0,amt:0},{min:12000,amt:200}], attendance:{…F1}}`
`payroll: [{id:"PAY-2026-11", month:"2026-11", status, rows:[{staffId, basic, hra, conv, special, gross, schoolDays, lwpDays, lwpDates[], lwp, pf, pt, other, net}], totals{gross, lwp, pf, pt, net}, history}]`

Seed (Oct 2026 `released`; **Nov 2026 `principal_verified`, waiting for the trustee** — the demo moment):

| Staff | Basic | HRA | Conv | Special | Gross | LWP | PF | PT | Net |
|---|---|---|---|---|---|---|---|---|---|
| PR01 હસમુખભાઈ | 42,000 | 4,200 | 800 | 3,000 | 50,000 | 0 | 1,800 | 200 | 48,000 |
| T05 નયનાબેન (1 LWP day, 30-day month) | 26,000 | 2,600 | 800 | 1,600 | 31,000 | 1,033 | 1,800 | 200 | 27,967 |
| T13 શીતલબેન | 22,000 | 2,200 | 800 | 1,000 | 26,000 | 0 | 1,800 | 200 | 24,000 |
| C01 મહેશભાઈ | 16,000 | 1,600 | 800 | 600 | 19,000 | 0 | 1,800 | 200 | 17,000 |
| PE01 રમણભાઈ | 10,000 | 1,000 | 800 | 200 | 12,000 | 0 | 1,200 | 200 | 10,600 |
| DR01 જગદીશભાઈ | 12,000 | 1,200 | 800 | 0 | 14,000 | 0 | 1,440 | 200 | 12,360 |
| AT01 શારદાબેન | 8,000 | 800 | 800 | 400 | 10,000 | 0 | 960 | 0 | 9,040 |

QA checks these exact numbers. Other rows follow §0.1 with the same formulas.

**UI**: CLK → **"પગાર પત્રક"**; PRN → **"સ્ટાફ" › "પગાર ચકાસણી"**; TRU → **"પગાર મંજૂરી"** (+ TRU-01 tile "નવેમ્બર પગાર મંજૂરી બાકી"); TEA → **"મારો પગાર"** (list of released months). Payroll data is visible only to CLK, PRN, TRU and the staff member themselves.
**Print**: P-04 payslip (A5); P-05 monthly salary sheet (A4 landscape, all rows + totals + three signature lines: કારકુન / આચાર્ય / ટ્રસ્ટી).

---

## F4 · Exam timetable and hall tickets "પરીક્ષા સમયપત્રક અને પ્રવેશપત્ર" (M)

**Roles**: PRN (create/publish; or TEA with `inCharge: exam`), TEA (view, invigilation duty — Could, marks entry via v1 TEA-06), STU/PAR (view schedule, print hall ticket), CLK (bulk print hall tickets).

| ID | Story | Acceptance criteria |
|---|---|---|
| EXM-01 (M) | As principal I create an exam. | Name, type (એકમ કસોટી / સત્રાંત), standards, date range, sessions. Add papers per standard: date, subject (from that std's subject list), start–end, max marks. Validation: date inside range and `isSchoolDay()` (or explicitly allowed exam Saturday); **no two papers for one standard in one session**; warn if a paper falls on a calendar holiday; warn if a standard has > 1 paper per day. |
| EXM-02 (M) | Publish. | `draft` → `published`: creates calendar events (cat `exam`), a draft notice to students + parents (PRN-03 prefilled, principal confirms), and adds the exam key to `marks` so TEA-06 offers it. Edits after publishing show "સુધારેલ" and re-notify. |
| EXM-03 (M) | As student/parent I see my exam timetable. | STU "પરીક્ષા" and PAR "પરીક્ષા" show only the child's standard; countdown "૧૨ દિવસ બાકી"; today's paper highlighted. |
| EXM-04 (M) | Hall ticket. | Available from `hallTicketFrom` date (seed 2027-04-05) for Std 3–8 term exams. Seat no. `AV27-5A-07` (exam yr + section + roll). **Fee dues never block a hall ticket** (no field for it). PAR/STU print one; CLK prints a whole section (2 per A4). |
| EXM-05 (C) | Invigilation duties. | Auto-assign one teacher per room/section per paper, excluding teachers on leave, not their own subject; printable duty chart. |

**Data** `exams: [{id:"SEM2-2027", name:"દ્વિતીય સત્રાંત પરીક્ષા", type:"term"|"unit", stds:[3,4,5,6,7,8], from, to, status, hallTicketFrom, instructions:[…], papers:[{std, date, subject, start, end, maxMarks}], invigilation:[…]}]`
Seed: `UT2-2027` એકમ કસોટી–૨, Std 1–8, 18–22 Jan 2027, `published`, 25 marks; `SEM2-2027`, Std 3–8 written + Std 1–2 oral/activity assessment (no hall ticket), `draft`:

| Date | Std 3–5 (08:00–10:00, 50 marks) | Std 6–8 (08:00–10:30, 80 marks) |
|---|---|---|
| 12-04-2027 સોમ | ગુજરાતી | ગુજરાતી |
| 13-04-2027 મંગળ | ગણિત | ગણિત |
| 16-04-2027 શુક્ર | અંગ્રેજી | અંગ્રેજી |
| 17-04-2027 શનિ | પર્યાવરણ | વિજ્ઞાન |
| 19-04-2027 સોમ | હિન્દી | સામાજિક વિજ્ઞાન |
| 20-04-2027 મંગળ | — | હિન્દી |
| 21-04-2027 બુધ | — | સંસ્કૃત |

(14 and 15 Apr are skipped because of illustrative holidays.) Instructions seed (5 lines): "પરીક્ષા શરૂ થવાના ૧૫ મિનિટ પહેલાં હાજર રહો", "પ્રવેશપત્ર સાથે રાખો", "મોબાઇલ લાવવો નહીં", "પાણીની બોટલ સાથે રાખો", "વાલીની સહી".

**UI**: PRN → **"પરીક્ષા"** tab (list · builder grid std × date · publish); STU/PAR → **"પરીક્ષા"**; CLK → **"પ્રવેશપત્ર છાપો"**; TEA → "પરીક્ષા" (schedule + duties).
**Print**: P-06 exam timetable notice (A4, one table per std band). P-07 hall ticket (half-A4; school header, exam, name, GR, std/div, roll, seat no., empty photo box "ફોટો (ડેમો)", paper table, instructions, signature lines: વર્ગ શિક્ષક / આચાર્ય; watermark). P-08 invigilation chart (Could).

---

## F5 · Academic calendar 2026-27 "શૈક્ષણિક કેલેન્ડર" (M)

**Roles**: PRN (maintain), all roles (view), VIS (public subset).

| ID | Story | Acceptance criteria |
|---|---|---|
| CAL-01 (M) | Term structure. | Terms and vacations in `calendar.terms`; a top strip "પ્રથમ સત્ર · દ્વિતીય સત્ર" with the current term highlighted and "દિવાળી વેકેશનને ૨૦ દિવસ બાકી"-style countdown. |
| CAL-02 (M) | Month grid + list. | Month grid (Mon–Sun) with chips by category: રજા (holiday), વેકેશન, પરીક્ષા, કાર્યક્રમ, વાલી મીટિંગ, ઉજવણી (celebration, school open). Category shown by icon + word, never color alone. List view toggle; filter by category; previous/next month. |
| CAL-03 (M) | Illustrative holidays. | Each public/religious holiday has `illustrative:true` and shows a **ડેમો** chip; the C-8 calendar disclaimer is shown on the screen and on P-09. Lunar-calendar festivals add "(તારીખ બદલાઈ શકે)". |
| CAL-04 (M) | Working-day engine. | `isSchoolDay(date)` = not Sunday AND not inside a holiday/vacation event; `schoolDaysBetween(a,b)`; `nextSchoolDay(d)`. Used by F1 F2 F4 F8 F13 and v1 attendance %. Unit-checkable in the console. |
| CAL-05 (S) | Principal edits. | Add/edit/delete events (title ≤ 80, date/endDate, category, audience, stds, `affectsWorkingDay`). Adding a holiday on a date with existing items warns: "આ દિવસે ૫-અ ગૃહકાર્ય મુદત / PTM / પરીક્ષા છે". Optional "સૂચના બનાવો" creates a v1 notice. Public events also appear on v1 PUB-04. |

**Data** `calendar: {year:"2026-27", terms:[{id,name,from,to,kind:"term"|"vacation"}], events:[{id,title,date,endDate,cat:"holiday"|"vacation"|"exam"|"event"|"ptm"|"celebration",audience:["public",…],stds:[],illustrative:bool,affectsWorkingDay:bool,note}]}`. v1 `events` rows are migrated into `calendar.events` (keep their ids).

Seed (all holiday dates **illustrative**; dates are Gujarat-style, not taken from a GR):

| Date(s) | Item | Category |
|---|---|---|
| 08-06-2026 સોમ → 01-11-2026 | પ્રથમ સત્ર (શાળા પ્રવેશોત્સવ – પ્રથમ દિવસે સ્વાગત) | term + event |
| 15-08-2026 શનિ | સ્વાતંત્ર્ય દિન – ધ્વજવંદન | celebration |
| 28-08-2026 શુક્ર | રક્ષાબંધન | holiday (illustrative) |
| 04-09-2026 શુક્ર | જન્માષ્ટમી | holiday (illustrative) |
| 05-09-2026 શનિ | શિક્ષક દિન | celebration |
| 02-10-2026 શુક્ર | ગાંધી જયંતી | holiday (illustrative) |
| 12–17-10-2026 | પ્રથમ સત્રાંત પરીક્ષા (`SEM1`, past) | exam |
| 20-10-2026 મંગળ | દશેરા | holiday (illustrative) |
| 02-11-2026 → 22-11-2026 | દિવાળી વેકેશન (દિવાળી 08-11, નૂતન વર્ષ 10-11) | vacation (illustrative) |
| 23-11-2026 સોમ → 01-05-2027 | દ્વિતીય સત્ર | term |
| 19-12-2026 શનિ | વાલી મીટિંગ (PTM, 11:45–13:15) | ptm |
| 25-12-2026 શુક્ર | નાતાલ | holiday (illustrative) |
| 14-01-2027 ગુરુ, 15-01-2027 શુક્ર | ઉત્તરાયણ, વાસી ઉત્તરાયણ | holiday (illustrative) |
| 18–22-01-2027 | એકમ કસોટી–૨ (`UT2`) | exam |
| 26-01-2027 મંગળ | પ્રજાસત્તાક દિન – ધ્વજવંદન | celebration |
| 30-01-2027 શનિ | રમતોત્સવ | event |
| 13-02-2027 શનિ | વાર્ષિકોત્સવ (સાંજે ૬ વાગ્યે) | event |
| 27-02-2027 શનિ | વિજ્ઞાન મેળો | event |
| ~06-03-2027 | મહાશિવરાત્રી | holiday (illustrative, lunar) |
| ~10-03-2027 | રમઝાન ઈદ | holiday (illustrative, lunar) |
| ~22-03-2027 | ધુળેટી | holiday (illustrative, lunar) |
| 14-04-2027 બુધ, ~15-04-2027 | ડૉ. આંબેડકર જયંતી, રામનવમી | holiday (illustrative) |
| 12–21-04-2027 | દ્વિતીય સત્રાંત પરીક્ષા (`SEM2`) | exam |
| 30-04-2027 શુક્ર | પરિણામ અને વાલી મીટિંગ | event |
| 03-05-2027 → 06-06-2027 | ઉનાળુ વેકેશન | vacation (illustrative) |
| 07-06-2027 સોમ | નવું વર્ષ 2027-28 શરૂ | term |

**UI**: VIS → public **"કેલેન્ડર"** (replaces/extends PUB-04; public audience only); every portal → **"કેલેન્ડર"** under "વધુ"; PRN → editable. Command palette (v1 #17) finds events.
**Print**: P-09 year-at-a-glance (A4 portrait, 12 mini-months + holiday list + disclaimer). P-10 monthly calendar (Could).

---

## F6 · Timetable builder with clash detection "સમયપત્રક રચના" (M)

**Roles**: PRN (build/publish), TEA (view own + class timetable), STU/PAR (view class timetable), CLK (print).

| ID | Story | Acceptance criteria |
|---|---|---|
| TTB-01 (M) | Period structure. | `periods` defines weekday 6 periods and Saturday 4 (below); editable by PRN (Could). |
| TTB-02 (M) | Build a section timetable. | Grid day × period for a selected section; each cell picks subject then teacher (teachers filtered to those with that subject; others allowed with a warning). Copy-day and clear-day actions. Edits go to `ttDraft`, never straight to the live timetable. Works at 360px (one day per card with horizontal day chips). |
| TTB-03 (M) | Clash detection. | Runs on every cell change and shows a badge count. **Hard (blocks publish)**: H1 teacher in two sections in the same day+period; H2 cell with subject but no teacher. **Soft (warn)**: S1 teacher > 6 periods in a day or > 30 in a week; S2 subject weekly count ≠ plan for that std; S3 teacher not qualified (subject not in `staff.subjects`); S4 same subject > 2 periods in a day; S5 empty cell. Clicking a clash jumps to the cell; the conflicting cell is named ("T08 પહેલેથી ૬-બ, મંગળ, ૩જો તાસ"). |
| TTB-04 (M) | Teacher view and free-period finder. | Teacher × day × period matrix (who is where), free cells shown "ફ્રી"; filter by day/period "આ તાસે કોણ ફ્રી?". Same function powers SLV-03. |
| TTB-05 (M) | Publish. | Only with zero hard clashes. Publishing copies `ttDraft` → `timetable` with `version+1`, `effectiveFrom` (default next school day), keeps the previous version for "પાછું લાવો" (restore). Notifies teachers, students, parents of affected sections. STU-01 and teacher home read the published version. |
| TTB-06 (S) | Load summary. | Per-teacher weekly load table (periods/week, by subject); per-std subject plan vs actual. |

**Period plan (seed, Mon–Fri / Sat)**

| Slot | Mon–Fri | Saturday |
|---|---|---|
| પ્રાર્થના | 10:30–10:45 | 07:30–07:45 |
| ૧ | 10:45–11:35 | 07:45–08:35 |
| ૨ | 11:35–12:25 | 08:35–09:25 |
| ૩ | 12:25–13:15 | (રિસેસ 09:25–09:45) |
| રિસેસ | 13:15–13:50 | — |
| ૪ (Sat ૩) | 13:50–14:40 | 09:45–10:35 |
| ૫ (Sat ૪) | 14:40–15:30 | 10:35–11:25 |
| ૬ | 15:40–16:30 (break 15:30–15:40) | — |
| રમત/પ્રવૃત્તિ | 16:30–17:00 (not scheduled) | — |

Weekly subject plan (34 periods/week, demo config, **verify against the official GSEB/GCERT scheme**): Std 1–2 ગુજરાતી 10, ગણિત 9, અંગ્રેજી 4, શારીરિક શિક્ષણ 4, ચિત્ર 4, વાર્તા-ગીત 3 · Std 3–5 ગુજરાતી 7, ગણિત 7, પર્યાવરણ 6, અંગ્રેજી 5, હિન્દી 3, શા.શિ. 3, ચિત્ર/કમ્પ્યુટર 3 · Std 6–8 ગુજરાતી 5, હિન્દી 3, સંસ્કૃત 3, અંગ્રેજી 5, ગણિત 6, વિજ્ઞાન 6, સામાજિક વિજ્ઞાન 4, શા.શિ. 1, ચિત્ર/કમ્પ્યુટર 1.

**Data** `periods: {wk:[{no,start,end}], sat:[…], breaks:[…]}`; `timetable: {version, effectiveFrom, publishedBy, publishedAt, grid:{[sectionId]:{mon:[{subject,teacherId}|null ×6], …, sat:[×4]}}, previous:{…}}`; `ttDraft` same shape; `subjectPlan:{"1-2":{…},"3-5":{…},"6-8":{…}}`.
Seed: a **complete, clash-free** published timetable for all 12 sections generated offline by the developer (greedy fill by plan) and stored as a literal; QA verifies 0 hard clashes. Each teacher ≤ 28 periods/week so every period has ≥ 2 free teachers (substitution demo). Draft seed contains **one deliberate H1 clash** (T08 in 6B and 7A, Tue P3) so the badge demo works.

**UI**: PRN → **"સમયપત્રક"** (sub-tabs: વર્ગ મુજબ / શિક્ષક મુજબ / તપાસ (clashes) / પ્રકાશિત). TEA → **"સમયપત્રક"** (my week + my class). STU/PAR → class timetable inside "મારો દિવસ" / "બાળકનો દિવસ".
**Print**: P-11 section timetable (A4 landscape, one per section or all 12); P-12 teacher timetable (personal, A4).

---

## F7 · School van routes "શાળા વાન" (S)

**Roles**: CLK (manage routes, assign students), PRN (view, approve over-capacity), PAR (see child's route/stop/times, request change), TRU (utilisation + van fee totals), STU (see stop, Could).

| ID | Story | Acceptance criteria |
|---|---|---|
| VAN-01 (S) | Route master. | Route: name, vehicle, driver, attendant, zone mix, ordered stops with morning pick-up and afternoon drop times; vehicle: fictional registration "GJ-02-ZZ-0001 (ડેમો)", type, **capacity** (seated, per permit — fictional), fitness/permit expiry (demo dates; amber within 30 days). |
| VAN-02 (S) | Driver and attendant profiles. | Name, role, years with school, licence "નોંધાયેલ (ડેમો)" (no number), initials avatar, phone `90000 00xxx (ડેમો)` stored for CLK/PRN only (masked, audited reveal). Parents on that route see names and roles plus **"વાન સંપર્ક: શાળા કચેરી ૯૦૦૦૦ ૦૦૧૭૮ (ડેમો)"**, the school's published number; staff phones are never shown to parents (07 row 27, §3.5). |
| VAN-03 (S) | Assign student to stop. | Picking a stop sets `students.vanStopId` and `feeLedger.van` = the stop's zone (A ≤ 3 km, B 3–8 km, v1 fees ₹3,000/₹4,500). **Fee link**: the van share is added only to **unpaid** installments (equal split across remaining unpaid ones); removal drops the share from unpaid installments; paid amounts are never changed (no refunds in v1.2). RTE students: flag "ચકાસો" per v1, never auto-charged. Over capacity: blocked with "ક્ષમતા પૂર્ણ – પ્રતીક્ષા યાદી" unless PRN overrides with reason. |
| VAN-04 (S) | Parent view and change request. | PAR "વાન" (extends the v1 simulated tracker, which must follow 07 §3.12: van not child, no geolocation, no history): route, stop, times, driver/attendant cards, "આજે વાન નથી લેવાની" (today not travelling, notifies attendant list) and "સ્ટોપ બદલવા વિનંતી" → CLK task. |
| VAN-05 (S) | Route lists. | Per route (CLK/PRN): students by stop with section, parent phone **masked**, pickup-person count (F12); utilisation bar "૧૨/૧૪". TRU sees **aggregates only**: utilisation, students by zone, expected van fee per route, no names. RTE "ચકાસો" flags are CLK/PRN only. |

**Data** `vehicles:[{id:"V1", reg:"GJ-02-ZZ-0001", type:"વાન", capacity:14, permitTill, fitnessTill}]`; `vanRoutes:[{id:"R1", name, vehicleId, driverId, attendantId, stops:[{id, name, zone, am:"09:40", pm:"17:20", order}]}]`; `vanAgg:{R1:{others:10}}` (seats taken by non-detailed students).
Seed: **રૂટ ૧ – શહેર** (V1, DR01, AT01): સ્ટેશન રોડ (A, 09:55/17:10), કાંસા ચાર રસ્તા (A, 09:48/17:17), ગંજ બજાર (A, 09:42/17:23), બસ સ્ટેશન પાછળ (A, 09:36/17:30); 12/14 seats. **રૂટ ૨ – ગામડાં** (V2, DR02, AT02): આનંદપુરા (B, 09:20/17:35), રામપુરા (B, 09:30/17:25), ગામ–૧ પાટિયું (B, 09:38/17:15); 14/14 (full → waitlist demo). 5-અ detailed users: 2 on R1, 2 on R2 (matches v1 seed). Saturday times shift −3h (shown as a note).

**UI**: CLK → **"વાન"** (routes · assign · lists); PRN → "વાન" read-only + overrides; PAR → **"વાન"** (replaces the v1 tracker entry, tracker stays as a ડેમો card); TRU → tile on finance "વાન ઉપયોગ ૨૬/૨૮".
**Print**: P-13 route list (A4: stops, times, students, parent demo phones, attendant signature); P-14 van ID slip per child (Could).

---

## F8 · Library "પુસ્તકાલય" (C)

**Roles**: TEA with `inCharge: library` (T13) and CLK (issue/return), STU (my books, reading log), PAR (view child's books and log), TEA class teacher (class reading summary), PRN (stats).

| ID | Story | Acceptance criteria |
|---|---|---|
| LIB-01 (C) | Catalogue. | Fields: accession no. `ANL-0001`, title, author, language (ગુજ/હિન્દી/અંગ્રેજી), category (વાર્તા, કવિતા, વિજ્ઞાન, જીવનચરિત્ર, સામાન્ય જ્ઞાન, સંદર્ભ), level (ધો. ૧–૪ / ૫–૮ / બધા), copies, shelf. Search by title/author/accession; add/edit by in-charge/CLK. Reference books not issuable. |
| LIB-02 (C) | Issue. | Pick student (search name/GR) + available copy; limits: Std 1–4 one book, 7 days; Std 5–8 two books, 14 days; due date rolled to `nextSchoolDay()`. Blocks if the student has an overdue book (override with reason). |
| LIB-03 (C) | Return. | Mark returned (condition સારી/નુકસાન). Late return records days late; **no monetary fine** (policy note "બાળકોને દંડ નહીં – ડેમો નીતિ"). |
| LIB-04 (C) | Overdue list. | Sorted by days overdue, by section; "વાલીને યાદ અપાવો" sends one demo SMS + parent bell per book per day. |
| LIB-05 (C) | Reading log. | Student adds an entry: book (from library or "ઘરનું પુસ્તક" free text), date, minutes or pages, 1–5 stars, "મને ગમ્યું કારણ…" (≤ 140 chars). Each logged book gives +1 star in v1 STU-03. Parent sees it and can tap "વાલીએ જોયું". |
| LIB-06 (C) | Class summary. | Class teacher sees books read per student this month, top categories; no public ranking (v1 STU-03 rule). |

**Data** `library:[{acc, title, author, lang, cat, level, copies, shelf, reference}]`; `libIssues:[{id:"ISS-0042", acc, studentId, issuedOn, due, returnedOn, condition, by, overrides}]`; `readingLog:[{id, studentId, acc|null, title, date, minutes, pages, stars, note, parentSeen}]`.
Seed: 30 **fictional** titles (e.g. "વડલાની વાતો" – લે. મંજુલા દવે (કાલ્પનિક), "ચાંદામામાની સફર", "નાનકડી કીડીનો મોટો પ્રવાસ", "પાણીનું ટીપું શું કહે છે?", "Ravi and the Red Kite"), 2–4 copies each; 8 open issues in 5-અ: Hetvi 1 due D+3, 2 students overdue (D-4, D-9); Hetvi reading log 5 entries.

**UI**: TEA (T13) and CLK → **"પુસ્તકાલય"** (catalogue · issue/return · overdue); STU → **"પુસ્તકાલય"** (my books + reading log; replaces v1 STU-06); PAR → inside "બાળકનો દિવસ" card + "વાંચન" tab; TEA class teacher → "વર્ગ વાંચન".
**Print**: P-15 overdue list (A4); P-16 student reading certificate "વાંચન મિત્ર" (A5, Could).

---

## F9 · Inventory and stock "ભંડાર" (C)

**Roles**: CLK (store keeper), TEA T15 (sports items in-charge, issue/return sports), PRN (recommend PR), TRU (approve PR), PAR (see items issued to child, Could).

| ID | Story | Acceptance criteria |
|---|---|---|
| INV-01 (C) | Item master. | Item code `ITM-001`, name, category (પાઠ્યપુસ્તક / નોટબુક / ગણવેશ / રમતગમત / સ્ટેશનરી), std (optional), size (uniform), unit, stock qty, reorder level, unit cost (fictional ₹), location. |
| INV-02 (C) | Stock in/out ledger. | Every movement is a txn (in: purchase/return; out: issue/damaged); stock = sum of txns, never edited directly. |
| INV-03 (C) | Issue to students. | Pick section → tick students → item (size for uniforms) → qty; creates one txn per student; shows on student record. Optional "ચાર્જ" flag records amount only (no fee-ledger posting in v1.2; label "વેચાણ નોંધ – ડેમો"). Note on screen: "પુસ્તક/ગણવેશ શાળામાંથી જ ખરીદવા ફરજિયાત નથી" (no compulsion). Sports items: issue to a teacher/class with return expected. |
| INV-04 (C) | Low-stock alerts. | Item at or below reorder level shows "ઓછો સ્ટોક" badge; CLK bell once per item per crossing; dashboard list; one-click "ખરીદી વિનંતી બનાવો" pre-fills a PR. |
| INV-05 (C) | Purchase request with trustee approval. | PR `PR-2026-0003`: items, qty, est. unit cost, total, fictional vendor, reason. Flow `draft` → `submitted` (PRN recommends/returns) → `recommended` → TRU `approved`/`rejected` (note required for reject) → CLK "માલ મળ્યો" with received qty → stock-in txns, status `received` (partial allowed → `part_received`). Reuses v1 TRU-06 approval card styling. |
| INV-06 (C) | Stock report. | Category-wise value, movement in a month, items below reorder. |

**Data** `inventory:[{code, name, cat, std, size, unit, reorder, cost, location}]`; `stockTxns:[{id, code, qty(+/-), kind:"purchase"|"issue"|"return"|"damage", ref, studentId|null, at, by}]`; `purchaseRequests:[{id, items:[{code,qty,cost}], total, vendor, reason, status, history}]`.
Seed (16 items): ગુજરાતી પાઠ્યપુસ્તક ધો. ૫ (stock 6, reorder 5), ગણિત પાઠ્યપુસ્તક ધો. ૫ (4 → low), નોટબુક ૨૦૦ પાનાં લીટીવાળી (140, 50), ચિત્રપોથી (35, 30), ગણવેશ શર્ટ સાઇઝ ૨૬/૨૮/૩૦/૩૨ (12/4 → low/9/15, reorder 10), ગણવેશ પેન્ટ/સ્કર્ટ, ફૂટબોલ (2 → low, reorder 3), દોરડાં (20), ક્રિકેટ બેટ (5), ચોક ખોખાં, etc. PR seed: `PR-2026-0003` ફૂટબોલ ×4 + નોટબુક ×200 = ₹7,840, `recommended`, awaiting trustee; one `received` PR in Oct.

**UI**: CLK → **"ભંડાર"** (items · issue · txns · PR); TEA T15 → "રમતગમત સામાન"; PRN → "ખરીદી ભલામણ" inside approvals; TRU → **"ખરીદી મંજૂરી"** (alongside "પગાર મંજૂરી", "ભરતી મંજૂરી").
**Print**: P-17 purchase request (A4 with approval trail); P-18 stock report (A4); P-19 issue register per section (Could).

---

## F10 · Visitor and gate log "મુલાકાતી નોંધ" (S)

**Roles**: CLK (gate desk), PRN (view, host approval), TEA (host notified when a visitor is to meet them), VIS (Could: pre-register appointment).

| ID | Story | Acceptance criteria |
|---|---|---|
| GATE-01 (S) | Visitor entry. | Fields: name (required), mobile (type 10 digits; **only the last 4 are stored**, per R1-16), coming from (village/organisation), purpose (પ્રવેશ પૂછપરછ / ફી / વાલી મીટિંગ / વિક્રેતા / સરકારી કચેરી / અન્ય), whom to meet (staff dropdown or "કચેરી"), linked student (optional), persons count, vehicle no. (optional, free text). In-time auto. ID `VIS-20261209-004` (daily sequence). No ID-document number fields. Host gets a bell "મુલાકાતી આવ્યા: …". |
| GATE-02 (S) | Visitor slip. | Print P-20 immediately (A6/half-A5): pass no., name, purpose, whom to meet, in-time, "બહાર જતી વખતે પરત કરો", watermark. |
| GATE-03 (S) | Exit. | "બહાર ગયા" records out-time; on-campus list at the top with elapsed minutes; > 90 min shows amber "લાંબો સમય". End of day: un-exited visitors listed for the clerk to close with a note. |
| GATE-04 (S) | Register. | Filter by date/purpose/host; export CSV (ASCII digits, BOM, like v1, through the 07 §3.11 dialog); PRN tile "હાલ કેમ્પસમાં: ૩ મુલાકાતી". Pickup handovers from F12 appear here with purpose "પિક-અપ". |
| GATE-05 (C) | Pre-registered appointment. | VIS books a 15-min office slot from the public contact page; appears in the gate's expected list; check-in converts it. |

**Data** `visitors:[{id, date, name, mobileLast4, from, purpose, hostId, studentId, persons, vehicle, in:"11:05", out:null, by, note}]`. Seed: today 4 visitors (2 still inside: "રાજુભાઈ ચૌધરી – પ્રવેશ પૂછપરછ – કચેરી", "વિક્રેતા – નોટબુક સપ્લાય (કાલ્પનિક) – કારકુન"), last 10 days ~3/day.
**UI**: CLK → **"ગેટ"** (sub-tabs: મુલાકાતી · ગેટ પાસ ચકાસણી (F12) · આજનું રજિસ્ટર); PRN → "ગેટ નોંધ" read-only; TEA → bell only.
**Print**: P-20 visitor slip; P-21 daily gate register (A4 landscape).

---

## F11 · Student health records "આરોગ્ય કાર્ડ" (S)

**Roles**: TEA class teacher (enter check-up for own class), PAR (view card, edit allergies/conditions/blood group), PRN (school summary, all records), STU (simplified own card, Could). **CLK and TRU have no access** (07 rows 14–15). Teachers see allergies, emergency medicine and measurements for their own class; for other conditions they see only the "શું કરવું" (what to do) line. Opening an individual health record is audited.

| ID | Story | Acceptance criteria |
|---|---|---|
| HLT-01 (S) | Annual check-up entry. | Per student per year: date, height (cm, 80–190), weight (kg, 12–90), vision R/L (6/6, 6/9, 6/12, 6/18, 6/24, 6/36, 6/60), dental (સારું / સડો – n / સફાઈ સલાહ / અન્ય), general note (≤ 200), examined by "શાળા આરોગ્ય તપાસ ટીમ (ડેમો)". Class-grid entry (one row per student) at 360px as one card per student. Out-of-range values blocked with Gujarati message. |
| HLT-02 (S) | BMI band. | BMI = kg ÷ m² (1 decimal). Band from a **simplified demo lookup by age group** (below) — labels neutral: ઓછું / સામાન્ય / થોડું વધુ / વધુ. Never shown to other students; no class ranking. Vision worse than 6/9 or a dental issue → "તપાસ સલાહ" flag. |
| HLT-03 (S) | Allergies and conditions. | Parent-editable: allergies (chips: મગફળી, દૂધ, ધૂળ, દવા – નામ, અન્ય), conditions (અસ્થમા, આંચકી, ડાયાબિટીસ, અન્ય), blood group (optional, "ખબર નથી" default), emergency note. A severe-allergy flag shows a small ⚠ "એલર્જી" chip on TEA-01 roll list and in the teacher's class register (no details off the health screen). |
| HLT-04 (S) | Parent health card. | PAR "આરોગ્ય" (if v1.1/07 adds a health consent in "મારી મંજૂરીઓ", respect it) shows the latest card + a growth list across years (height/weight per year), flags with plain-language advice ("આંખની તપાસ કરાવો"), the C-8 health disclaimer. Print P-22. |
| HLT-05 (S) | Principal summary. | Counts by band and flags per section (aggregates for non-detailed sections), list of students with "તપાસ સલાહ" for 5-અ; no export of individual health data. |

**BMI demo bands (both genders, demo only — not WHO/IAP percentiles)**

| Age (years) | ઓછું | સામાન્ય | થોડું વધુ | વધુ |
|---|---|---|---|---|
| 6–8 | < 13.5 | 13.5–17.9 | 18.0–19.9 | ≥ 20.0 |
| 9–11 | < 14.0 | 14.0–19.9 | 20.0–22.9 | ≥ 23.0 |
| 12–14 | < 15.0 | 15.0–21.9 | 22.0–24.9 | ≥ 25.0 |

**Data** `health:{[studentId]:{allergies:[], conditions:[], bloodGroup:null, emergencyNote:"", severeAllergy:bool, checkups:[{year:"2026-27", date, heightCm, weightKg, bmi, band, visionR, visionL, dental, note, by}]}}`; `healthAgg:{[sectionId]:{low, normal, above, high, visionFlag, dentalFlag}}`.
Seed: 5-અ all 24 checked on 2026-08-20; **Hetvi**: 138 cm, 31 kg → BMI 16.3 → સામાન્ય; vision R 6/6, L 6/9 (no flag); dental "સડો – ૧ (સલાહ)"; allergy "ધૂળ (હળવી)". One classmate "મગફળી" severe allergy (⚠ demo on TEA-01). 2025-26 checkup also seeded for growth list (132 cm, 28 kg).
**UI**: TEA → **"આરોગ્ય"** (own class); PAR → **"આરોગ્ય"**; PRN → "આરોગ્ય સારાંશ" under "વધુ"; STU → "મારું આરોગ્ય" (height/weight only, friendly, Could).
**Print**: P-22 health card (A5: child, check-up values, band, flags, allergies, disclaimer, watermark).

---

## F12 · Emergency contacts and pickup authorisation "સુરક્ષિત પિક-અપ" (M)

> **This builds on v1.1 R1-15** (`05-improvement-round-1.md` §4.3, plus privacy rule PS-32 in `07-privacy-safety.md`), per the PM note in 03-backlog. Keep v1.1's data names, statuses, code rules and lock-out unchanged. v1.2 **adds** emergency contacts, a fourth person slot that only the principal can approve, the printable pass, the gate-register link and a principal audit view. If v1.1 hasn't shipped when v1.2 starts, build §4.3 first, then these deltas.

**Roles**: PAR (contacts, authorised persons, early-pickup request), TEA class teacher (confirms new persons, approves passes), CLK at the "ગેટ" tab (verifies the code and hands over), PRN (override, audit, dashboard tile).

| ID | Story | Acceptance criteria |
|---|---|---|
| PCK-01 (M, new) | Emergency contacts. | 1–3 contacts in priority order: name, relation, phone (demo). At least 1 is required, and the parents are prefilled. Visibility: class teacher **C** read, PRN **F**, CLK **R** (masked; "બતાવો" reveals for 30 s and is audited, needed for an emergency call), TRU and others none. **Deviation from 07 row 14** (CLK "—"): flagged for the privacy reviewer in §8. |
| PCK-02 (M, v1.1) | Authorised persons. | As in v1.1: up to **3 active** (the parents are implicit), name, relation, description note, `pending` until the class teacher confirms. Notice "આ વ્યક્તિની માહિતી ફક્ત બાળક સોંપવા માટે વપરાશે" (PS-32). A removed person is erased after 30 days. No phone, ID number or photo is required. |
| PCK-03 (M, v1.1) | Early-pickup request. | As in v1.1: date (today or tomorrow), window (start + 30 min), person (confirmed list or "હું પોતે"), reason. ID `GP-0014`. A `pending` person can't be chosen. |
| PCK-04 (M, v1.1) | Approval and code. | As in v1.1: the teacher approves (reject needs a comment). A 4-digit code from `crypto.getRandomValues` is unique among the day's active passes and valid on that date within the window ±30 min. The parent sees it large with "ડેમો કોડ – સાચો OTP નથી" and a demo SMS. |
| PCK-05 (M, v1.1 + delta) | Gate verification. | As in v1.1: code entry → card (child, class, initials, person, relation, note, **no phone**) → "સોંપ્યું ✓" / "ઓળખ મેળ નથી". 3 wrong codes lock the gate screen for 2 min and notify PRN. The card auto-clears after 30 s. Every lookup is audited. The screen sits under the staff lock. **Delta**: a handover also writes a gate-register line in F10 (`purpose:"પિક-અપ"`, linked pass id). "ઓળખ મેળ નથી" offers "આચાર્યને બોલાવો", and a PRN override needs a reason and is audited. |
| PCK-06 (M, v1.1) | Attendance link. | As in v1.1: the attendance char stays `P`; `attendanceNotes[section][date][roll] = "early_pickup"`, shown as "વહેલી રજા ૧૨:૧૦" on TEA-01 and PAR-02. No absence SMS. |
| PCK-07 (S, new) | Printable pass and audit. | P-23 prints after approval. PRN "ગેટ પાસ" list: today's passes, handovers, lock events and overrides, filterable by date. The dashboard tile "આજે વહેલી રજા: ૨ · સોંપ્યા: ૧" is unchanged from v1.1. |

**Workflow**: PAR adds a person → TEA confirms → PAR requests a pass → TEA approves (code) → PAR bell + demo SMS → the person arrives → CLK types the code and checks identity → `handed_over` → PAR + TEA bell, demo SMS, attendance note, gate-register line. Rejection or an unused pass → `rejected` / `expired`.

**Data** (v1.1 names kept): `pickupPersons[studentId] = [{id:"PP-0001", name, relation, note, status:"pending"|"active"|"removed", addedAt, confirmedBy, confirmedAt, removedAt}]`; `gatePasses[] = {id:"GP-0001", studentId, date, from, to, personId|"parent", reason, note, status:"requested"|"approved"|"rejected"|"handed_over"|"expired", code, decidedBy, decidedAt, comment, handedAt, handedBy, override:{by, reason}|null, attempts:[]}`; `gateAttempts[]`; `attendanceNotes`. **New**: `emergencyContacts[studentId] = [{name, relation, phone, priority}]`.
Seed (keep v1.1's): Hetvi has 1 active person "ભરતભાઈ (કાલ્પનિક) – મામા" and 1 past `handed_over` pass. **Add**: emergency contacts ગીતાબેન પટેલ (માતા) 90000 00507, કિરણભાઈ પટેલ (પિતા) 90000 00508, રમીલાબેન પટેલ (દાદી) 90000 00509; a pending person "રમીલાબેન (દાદી)" awaiting the teacher; another 5-અ child with an `approved` pass for today (code shown only in that parent's view) so the gate can be demonstrated without a parent action.
**UI**: PAR → **"સુરક્ષા"** (v1.1 tab: authorised persons · વહેલી રજા પાસ · **ઇમરજન્સી સંપર્ક**); TEA → approvals list, chip "પાસ" (v1.1); CLK → **"ગેટ" › "ગેટ પાસ"**; PRN → dashboard tile + "ગેટ પાસ" audit list under "વધુ".
**Print**: P-23 early-pickup gate pass (A6: pass no., child, section, person + relation, window, approved by; after handover also handed-over time and by). **The code is never printed** and never shown on the clerk's screen.

---

## F13 · PTM slot booking "વાલી મીટિંગ" (S)

**Roles**: TEA (open slots, record notes), PAR (book/cancel), PRN (schedule PTM day, view coverage), STU (none).

| ID | Story | Acceptance criteria |
|---|---|---|
| PTM-01 (S) | Open slots. | Teacher picks a PTM date (must be a calendar `ptm` event or a school day) + window + slot length (10 min default, 5–20) + breaks; generates slots; may block individual slots. Parents of the class get a bell + demo SMS (one per detailed parent). |
| PTM-02 (S) | Book. | Parent sees free slots, books **one slot per child per PTM**; a slot can't be double-booked (re-check on save, second booker sees "આ સમય હમણાં જ બુક થયો"). Booking shows on the parent's dashboard with an add-to-calendar text. Cancel allowed until 2 hours before; frees the slot. |
| PTM-03 (S) | Teacher day sheet. | List by time: child, parent name, attendance %, last marks/grades (v1), pending homework count, fee status hidden (not a teacher concern). Mark `attended` / `no_show`. |
| PTM-04 (S) | Notes. | Per meeting: discussion points (≤ 500), agreed actions (≤ 3 lines), "વાલીને બતાવો" toggle (default on). Shared notes appear in PAR under the booking; private notes visible to teacher + PRN only. |
| PTM-05 (C) | Coverage. | PRN sees booked/attended/no-show per class; "રહી ગયેલા વાલીઓ" list → reminder demo SMS. |

**Data** `ptm:[{id:"PTM-2026-12-5A", sectionId, date, slotMin, slots:[{start, end, blocked, studentId|null, bookedBy, bookedAt, status:"free"|"booked"|"attended"|"no_show"|"cancelled", notes:{shared, private, actions:[]}}], openedBy, openedAt}]`.
Seed: 19-12-2026 (Sat) 5-અ, 11:45–13:15, 10-min slots with a 15-min break → 8 slots; 5 booked by seeded parents, Hetvi's slot **free** (parent books live). Past PTM (Aug 2026) with notes for Hetvi: shared "વાંચનમાં ખૂબ સરસ; ગણિતમાં ભાગાકારની વધુ પ્રેક્ટિસ."
**UI**: TEA → **"વાલી મીટિંગ"**; PAR → **"વાલી મીટિંગ"** (+ dashboard card); PRN → "વાલી મીટિંગ સારાંશ".
**Print**: P-24 teacher's PTM day sheet (A4); P-25 parent booking slip (A6, Could).

---

## F14 · Feedback and complaint box "સૂચન / ફરિયાદ પેટી" (S)

**Roles**: PAR and staff (TEA, CLK) submit; PRN triages, assigns, resolves; assignee (any staff) acts; TRU sees summary; VIS (Could, public suggestion form).

| ID | Story | Acceptance criteria |
|---|---|---|
| FBK-01 (S) | Submit. | Type (સૂચન / ફરિયાદ / પ્રશંસા), category (અભ્યાસ, ફી, વાન, સ્વચ્છતા, સલામતી, સ્ટાફ વર્તન, સુવિધા, અન્ય), text (20–1000 chars), optional child link, **"નામ વગર (અનામી)"** toggle. Ticket ID `FB-2026-0021` shown with copy button. A fixed note above the form reads "બાળ સુરક્ષા કે ગેરવર્તનની વાત અહીં ન લખો – સીધા આચાર્યને મળો અથવા ચાઇલ્ડલાઇન ૧૦૯૮" (07 §3.13: the portal is not an incident-reporting channel). "સલામતી" means facilities safety only (a broken railing, wiring). Personal-data requests go to the 07 §3.3 grievance officer, not here. Anonymous: the submitter's identity is **not stored** on the ticket; a 6-character tracking secret is shown once ("આ કોડ સાચવો") and is the only way to track. |
| FBK-02 (S) | Triage and assign. | PRN queue with SLA timers; set priority (સામાન્ય / તાત્કાલિક), assign to a staff member with a due date; status `new` → `assigned`. "સલામતી" category defaults to તાત્કાલિક and stays with the principal. |
| FBK-03 (S) | Work and resolve. | Assignee adds updates (`in_progress`), proposes resolution text; PRN marks `resolved` with a public resolution note. Submitter (or anonymous tracker) sees the timeline; can **reopen within 7 days** with a reason, else auto `closed`. |
| FBK-04 (S) | SLA. | Acknowledge (first status change) within **2 school days**; resolve within **7 school days** (સામાન્ય) / **2 school days** (તાત્કાલિક), computed with `schoolDaysBetween()`. Chips: "સમયસર", "આજે મુદત", "SLA વીત્યું (૩ દિવસ)". PRN-01 tile shows breached count. SLA values are demo settings. |
| FBK-05 (S) | Privacy. | Staff complaints about a named staff member are never assignable to that staff member. Assignees see the text but not the submitter name unless PRN reveals it (non-anonymous only, audited). |
| FBK-06 (C) | Trustee summary. | Monthly counts by category/status, median resolution days, breaches; no ticket text. |

**Data** `tickets:[{id, kind, cat, text, studentId|null, anonymous:bool, submitterRole, submitterId|null, trackHash|null, priority, status:"new"|"assigned"|"in_progress"|"resolved"|"reopened"|"closed", assigneeId, dueAck, dueResolve, updates:[{at,by,text,public:bool}], resolution, history}]`. Store the anonymous tracking secret as a simple hash (demo), not plain.
Seed (8): `FB-2026-0014` ફરિયાદ/વાન "રૂટ ૨ સવારે ૧૫ મિનિટ મોડી" (parent, assigned C01, in SLA); `FB-2026-0016` ફરિયાદ/સ્વચ્છતા anonymous "છોકરીઓના શૌચાલયમાં પાણી" (assigned PE01, **SLA breached**); `FB-2026-0018` સૂચન/અભ્યાસ "વાંચન સપ્તાહ" (resolved); `FB-2026-0019` પ્રશંસા for T05; `FB-2026-0020` staff (T15) સુવિધા "ફૂટબોલ ઓછા" (linked to PR-2026-0003); others closed.
**UI**: PAR → **"સૂચન / ફરિયાદ"**; TEA and CLK → same tab under "વધુ"; PRN → **"ફરિયાદ પેટી"** (queue + SLA filters); TRU → "ફરિયાદ સારાંશ" tile (Could); public footer link "અનામી ટ્રેક કરો" (ticket ID + secret).
**Print**: P-26 ticket acknowledgement (A5: ID, date, category, SLA dates; no submitter name if anonymous); P-27 monthly complaint register for PRN (A4, Could).

---

## 3. Visibility of sensitive data (QA must test each "✗")

These rows extend the 07 §2 `ACCESS` matrix. Where they differ, 07 wins, except for the emergency-contact row, which is pending the privacy reviewer (§8).

| Data | VIS | STU | PAR | TEA | PRN | TRU | CLK |
|---|---|---|---|---|---|---|---|
| Payroll / payslips | ✗ | ✗ | ✗ | own only | ✓ | ✓ | ✓ |
| Staff leave reasons | ✗ | ✗ | ✗ | own only | ✓ | ✗ | non-login staff only |
| Health records | ✗ | own (C, limited) | own child | own class (conditions: what-to-do line only) | ✓ | ✗ | ✗ |
| Pickup persons | ✗ | ✗ | own child | own class | ✓ | ✗ | gate card only (no phone) |
| Emergency contacts | ✗ | ✗ | own child | own class | ✓ | ✗ | masked, audited reveal |
| Gate-pass code | ✗ | ✗ | own child | ✗ (approves only) | ✗ | ✗ | verifies, never sees until typed |
| Complaint submitter | ✗ | ✗ | own tickets | if assigned + revealed | ✓ (non-anon) | ✗ | if assigned + revealed |
| Driver/attendant phone (demo) | ✗ | ✗ | ✗ (school number only) | ✗ | masked | ✗ | masked |
| Visitor log | ✗ | ✗ | ✗ | own visitors | ✓ | ✗ | ✓ |

## 4. Notification matrix (new `notifications.kind` values)

**Instant** (bypass the v1.1 digest): `gate_pass`, `staff_missing`, `substitution` on the day itself, and an urgent or safety `ticket`. Every other parent-facing item goes into the daily summary (R1-01).

| kind | Trigger | To | Demo SMS |
|---|---|---|---|
| `staff_late` / `staff_missing` | SAT cutoff passed | PRN | no |
| `staff_leave` | SLV submit / decision | PRN / TEA | no |
| `substitution` | sheet saved | substitute TEA | no |
| `payroll` | each PAY transition | CLK, PRN, TRU, staff (release) | no |
| `exam_published` | EXM-02 | STU, PAR, TEA | yes (one summary per detailed parent) |
| `calendar_change` | CAL-05 holiday add/remove | all roles in audience | optional via notice |
| `tt_published` | TTB-05 | TEA, STU, PAR of affected sections | no |
| `van_change` | VAN-03/04 | PAR, CLK | yes on stop change |
| `lib_overdue` | LIB-04 | PAR, STU | yes |
| `low_stock` / `pr` | INV-04 / INV-05 | CLK / PRN, TRU | no |
| `visitor` | GATE-01 | host | no |
| `allergy_update` | HLT-03 parent edit | class TEA | no |
| `gate_pass` | PCK-03/04/05 | TEA / PAR / PAR+TEA / PRN (lock) | yes on approve and release |
| `ptm` | PTM-01/02 | PAR / TEA | yes on open |
| `ticket` | FBK-01..04 | PRN / assignee / submitter | no |

## 5. Print outputs index (all carry "નમૂનો / ડેમો — માન્ય નથી")

| # | Output | Size | From |
|---|---|---|---|
| P-01 | Monthly staff attendance register | A4 landscape | PRN |
| P-02 | Substitution sheet | A4 | PRN |
| P-03 | Staff leave application copy (C) | A5 | TEA/PRN |
| P-04 | Payslip (net in Gujarati words) | A5 | staff/CLK |
| P-05 | Monthly salary sheet with signature lines | A4 landscape | CLK/TRU |
| P-06 | Exam timetable notice | A4 | PRN/STU/PAR |
| P-07 | Hall ticket (2 per A4) | half-A4 | PAR/STU/CLK |
| P-08 | Invigilation chart (C) | A4 | PRN |
| P-09 | Year-at-a-glance calendar with disclaimer | A4 | all |
| P-10 | Monthly calendar (C) | A4 | all |
| P-11 / P-12 | Section / teacher timetable | A4 landscape | PRN/TEA |
| P-13 / P-14 | Van route list / van slip (C) | A4 / A6 | CLK |
| P-15 / P-16 | Library overdue list / reading certificate (C) | A4 / A5 | CLK/TEA |
| P-17 / P-18 / P-19 | Purchase request / stock report / issue register (C) | A4 | CLK/TRU |
| P-20 / P-21 | Visitor slip / daily gate register | A6 / A4 landscape | CLK |
| P-22 | Health card with disclaimer | A5 | PAR/PRN |
| P-23 | Early-pickup gate pass (no code printed) | A6 | CLK |
| P-24 / P-25 | PTM day sheet / booking slip (C) | A4 / A6 | TEA/PAR |
| P-26 / P-27 | Ticket acknowledgement / complaint register (C) | A5 / A4 | PAR/PRN |

---

## 6. Definition of Done (v1.2 QA checklist)

**Carry-over**: all v1 DoD items (01 §8) still pass, and v1 workflows WF-1…WF-8 still run after the v1→v2 migration.

1. **Migration**: loading a v1 store (`meta.version:1`) upgrades to v2 without losing v1 data (spot-check: a v1 receipt and an admitted enquiry survive); a fresh load seeds v2 directly; "reset demo data" restores the v1.2 seed exactly. Serialised store ≤ 450 KB.
2. **Every Must and Should story** meets its ACs; Could stories either meet ACs or are absent (no half-built tabs).
3. **Cross-role runs without reload, then again after reload**: (a) T05 checks in → PRN board count changes; (b) T08 applies CL → PRN approves → substitution sheet with suggestions → substitute sees duty on home; (c) Nov payroll: PRN verified → TRU approves → CLK releases → T05 sees and prints payslip with net ₹27,967; (d) PRN publishes SEM2 → STU/PAR see schedule → hall ticket prints; (e) PAR requests gate pass → TEA approves → CLK verifies code → PAR sees released; (f) TEA opens PTM slots → PAR books → TEA records shared note → PAR sees it; (g) PAR anonymous complaint → PRN assigns → assignee resolves → tracked by ID + secret; (h) CLK raises PR → PRN recommends → TRU approves → CLK receives → stock rises; (i) CLK assigns Hetvi to a van stop → unpaid installments change by the zone share, paid ones don't.
4. **Clash detection**: seeded draft shows exactly 1 hard clash; publish blocked until fixed; the published seed has 0 hard clashes; a teacher can never be assigned two classes in one period (timetable or substitution).
5. **Payroll arithmetic** matches the F3 seed table exactly; LWP dates listed; PT 0 below ₹12,000; PF capped at ₹1,800; amounts in words correct for 27,967 ("સત્તાવીસ હજાર નવસો સડસઠ રૂપિયા પૂરા").
6. **Calendar**: `isSchoolDay()` false for Sundays, 14-01-2027, and every day 02–22 Nov 2026; library due dates and SLA deadlines skip non-school days; every illustrative holiday shows the ડેમો chip and the disclaimer appears on screen and P-09.
7. **Gate pass** (v1.1 §4.3 ACs 1–8 plus deltas): the code works once, only on its date and window; 3 wrong tries lock the gate for 2 min and notify PRN; a `pending` person can't be chosen; a mismatch can't be released without an audited PRN override; the code never appears in print or on the clerk's screen; a handover writes exactly one gate-register line, one SMS and one log line; emergency contacts are masked for CLK.
8. **Visibility matrix §3**: every ✗ verified by switching roles (including deep links `#/<role>/<tab>` typed by hand).
9. **Print**: every P-xx in §5 marked Must/Should prints only the document, with the exact watermark "નમૂનો / ડેમો — માન્ય નથી" on every page, fits its paper size, and uses Gujarati numerals.
10. **Disclaimers**: C-8 text present on payroll screens + P-04/P-05, calendar + P-09, health + P-22, van + P-13.
11. **Gujarati numerals** in all new displays (times, BMI, money, seat nos., ticket IDs); inputs accept both digit sets (gate code, GR search, heights, amounts).
12. **360 / 768 / 1440 px**: no horizontal page scroll on any new tab, including the timetable grid and salary sheet (they scroll inside their own container); "વધુ ⋯" sheet reachable by keyboard; dialogs close with Esc.
13. **Zero console errors/warnings** across all new routes, with storage disabled, and after reset.
14. **Data hygiene**: no real names, phone numbers outside `90000 00xxx`, real vehicle numbers, ID numbers, bank details, or real book titles/authors; no PM POSHAN, no Balvatika, no theme toggle anywhere.
15. **Activity log** has an entry for every transition in §4; SMS outbox contains only the demo SMS listed there (no duplicates on re-save).

---

## 7. Suggested build order (3 batches)

| Batch | Scope | Rationale | Exit check |
|---|---|---|---|
| **1 · Foundations** | Storage migration v2 · nav "વધુ ⋯" sheet · shared `printDoc` + watermark · **F5 calendar** (`isSchoolDay`) · **F6 timetable builder** · **F1 staff attendance** · **F2 leave + substitution** | Everything else reads the calendar and timetable; substitution is the top principal pain | DoD 1, 3a–b, 4, 6 |
| **2 · Academic and safety** | **F4 exams + hall tickets** · **F12 deltas on v1.1 pickup** (emergency contacts, print, gate-register link, audit list) · **F10 visitor log** (shares the CLK "ગેટ" tab) · **F13 PTM** · **F3 payroll** (now that F1/F2 provide LWP) | All Musts done; payroll and gate are the strongest demo moments | DoD 3c–f, 5, 7 |
| **3 · Campus and voice** | **F14 complaints + SLA** · **F11 health** · **F7 van routes + fee link** · **F8 library** · **F9 inventory + PR** · Could items as time allows | Mostly self-contained modules reusing approval/print patterns | DoD 3g–i, full regression |

---

## 8. Accuracy caveats and open questions

1. **Holiday dates are illustrative.** The 2026-27 dates use a Gujarat-style pattern (June start, ~21-day Diwali break, May summer break). Lunar festivals (Shivratri, Eid, Dhuleti, Ram Navami) are approximate. The real dates come from the state education department's calendar/GR and the district office. The UI must say so (C-8).
2. **PF and PT are illustrative only.** EPF coverage depends on the size and status of the establishment, and the ₹15,000 wage ceiling and 12% rate are a simplified textbook model with no employer share, EPS split or voluntary PF. The Gujarat PT slab is shown as one ₹200 slab at ₹12,000 per month and must be verified before any real use. There is no TDS, gratuity, DA or pay-commission logic. Private unaided school pay is set by the trust's service rules.
3. **Leave rules** (12 CL and 10 SL) are a demo trust policy, not statutory.
4. **The BMI bands are a demo simplification.** Real child assessment uses age- and sex-specific BMI-for-age percentiles (WHO/IAP charts). The bands are neutral, the disclaimer is mandatory, and nothing should be read as a diagnosis.
5. **Subject and period plan**: the weekly allocation is a plausible demo. The official GSEB/GCERT teaching scheme (for example, which standard English, Hindi and Sanskrit start in) should be checked before anyone treats it as real.
6. **Hall tickets** for primary classes are a school-internal practice, not a board document. Fee dues never block them, by design.
7. **Van**: capacity, permit and fitness details and registration numbers are fictional. Real school-transport rules (RTO permits, attendant requirements and seating limits) vary and are not modelled.
8. **Textbooks and uniforms**: the inventory never forces purchase from the school, and the screen says so. No fee-ledger posting happens in v1.2.
9. **The "OTP" is a visible demo code** with no security value. It is not a real OTP or SMS.
10. **Open question for the PM**: v1 (D4) seeds about 15 teachers. With Std 1–8 only, the realistic count is 16 teachers plus the principal (§0.1). If v1's seed differs, the developer keeps v1's names and maps them, but the timetable seed needs at least 16 teaching staff to keep 2 or more teachers free in every period.
11. **Open question**: should a parent's allergy edit need teacher acknowledgement before the ⚠ chip shows? The current spec shows it immediately and notifies the teacher.
12. **Privacy deviation for review**: 07 row 14 gives the clerk no access to emergency contacts. PCK-01 proposes masked access with an audited reveal, because the office makes the emergency call. The privacy reviewer must confirm or reject this before Batch 2.
13. **Sequencing risk**: F12 assumes v1.1 R1-15 has shipped. If it hasn't, Batch 2 grows by the whole v1.1 §4.3 spec. The storage version (2 or 3) depends on whether v1.1 bumped it.
14. **Complaint box ≠ grievance or incident channel**: FBK is for general feedback. DPDP data requests go to the 07 §3.3 grievance officer, and child-protection concerns go offline (07 §3.13). The UI copy says so.
