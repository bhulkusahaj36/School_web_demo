# 02 — Innovation: process and product
**આનંદવન પ્રાથમિક શાળા** (fictional) · Station Road, Visnagar, Dist. Mehsana · run by આનંદવન કેળવણી મંડળ (fictional trust)
Balvatika to Std 8 · about 412 students · 18 teachers · Gujarati medium

Authors: Product Innovator and Process-Improvement Innovator
Inputs to: PO/BSA (requirements), developer (single static `index.html`, inline CSS/JS, localStorage, demo role picker), QA.

> Everything in this product is fictional: the school, the trust, the people, the phone numbers and the data. Any feature that imitates a government system or a live service is a **simulation** and must carry a visible **"ડેમો"** label (see section 5).

---

## 0. How to read this document

| Section | What it gives the team |
|---|---|
| 1. Reality check | The real admin workload of a Gujarat primary school, and which tasks are paper-heavy and repetitive |
| 2. Process improvements | 16 tasks: old way, new way, the role that benefits, estimated time saved per week |
| 3. Product innovations | 34 ideas per role, ranked by impact and effort, with the **top 12 for v1** marked |
| 4. Visual design direction | Palette, type, motifs, motion and role accents, as concrete CSS tokens |
| 5. Risks | What could mislead, break or embarrass, with a mitigation for each |

Time-saved figures are **estimates** for a school of this size (412 students, about 14 class sections, 18 teachers, 1 clerk). They are planning numbers to rank ideas, not measured results, and the demo must not present them as facts.

---

## 1. Reality check: the real admin workload

### 1.1 Verified context (checked December 2026)

These facts shape what the portal should and should not claim:

- **Balvatika and the Std 1 age rule.** From 2023-24, Gujarat requires a child to have completed 6 years by 1 June to enter Std 1. Balvatika for 5-year-olds sits inside the primary school. So the admission desk needs an age check against 1 June. (Source: Gujarat Director of Primary Education statements reported by DeshGujarat, Feb 2023.)
- **Online attendance already exists.** Gujarat's Vidya Samiksha Kendra (VSK, Gandhinagar) has collected daily online attendance of students and teachers from all government, grant-in-aid and self-financed schools since about 2018-19. The portal must **not** claim to replace it. It can only make the school's own register faster and *prepare* the numbers a teacher enters there.
- **PM POSHAN plus the state snack.** The mid-day meal (PM POSHAN) runs in government and grant-in-aid schools. Since December 2024 Gujarat also runs the **Mukhyamantri Paushtik Alpahar Yojana**, a daily snack (sukhdi, chana chaat, millet items) for Balvatika to Std 8 in about 32,000 government and aided schools. So the daily count feeds **two** registers: meal and snack.
- **Gunotsav 2.0.** Since 2019-20, the Gujarat School Quality Accreditation Council (GSQAC) accredits government primary schools, with grades up to A+. The evidence it asks for (learning outcomes, attendance, use of schemes such as Gyan Setu and Gyan Sadhana, school processes) is mostly records the school already keeps.
- **RTE 25%.** Gujarat reserves 25% of Std 1 seats in **private unaided** schools for disadvantaged and weaker-section children. Families apply on the state's online RTE portal (`rte.orpgujarat.com`) and the state allots seats. The income ceiling was raised to ₹6 lakh a year in 2025. The school's job is to verify documents, admit the allotted child and keep RTE records.
- **Scholarship and entrance exams after Std 8.** The **NMMS** (National Means-cum-Merit Scholarship) exam is taken by Std 8 students of government, aided and local-body schools. **Gyan Sadhana** is a state exam for students finishing Std 8 that funds Std 9–12. Both are conducted by the State Examination Board (sebexam.org), and the school registers the students. They apply only to Std 8.
- **Schemes that do NOT apply here.** **Namo Lakshmi** (girls, Std 9–12) and **Namo Saraswati Vigyan Sadhana** (science, Std 11–12) are for higher classes and are left out of the portal. We also leave out any figure we could not confirm, such as exact scholarship amounts, income limits for 2026, and official grade cut-offs.
- **No detention.** The Gujarat rules say no child is held back as a punishment. So result sheets show progress and grades, not "pass/fail".

### 1.2 ⚠ A decision for the PO before the build: the school's type

The brief asks for fee receipts **and** PM POSHAN counts **and** RTE 25% admissions. In real Gujarat these do not all fit one school:

| School type | Fees | PM POSHAN + Alpahar | RTE 25% quota | NMMS |
|---|---|---|---|---|
| Government (panchayat) | None | Yes | No | Yes |
| **Grant-in-aid, trust-run (અનુદાનિત)** | Small non-tuition fees only (term, activity, van) | Yes | No | Yes |
| Self-financed, trust-run (સ્વનિર્ભર) | Tuition fees (under the Fee Regulation Committee) | No | Yes | No |

**Recommendation:** make Anandvan a **grant-in-aid trust school**. That is common for Gujarati-medium trust schools in towns like Visnagar, and it keeps meals, NMMS and Gunotsav-style quality data honest. The "fee" module then covers term, activity, exam and van fees, which still produces receipts and defaulter lists. Turn the RTE module into an **admission desk**: age check (6 years by 1 June), document checklist, a "no screening, no capitation" compliance note, and an RTE-category tag. A short ડેમો note can say "if the school were self-financed, 25% RTE allotments would land here". If the PO prefers self-financed, swap the meal module for a trust-run snack count and drop NMMS. Either way, **do not show all three as if they co-exist** without that note.

### 1.3 The workload map

Frequency, who does it, and how paper-heavy and repetitive it is (●●● = high):

| # | Task | Who | How often | Paper-heavy | Repetitive | Pain today |
|---|---|---|---|---|---|---|
| 1 | Daily student attendance (હાજરી પત્રક) | Class teachers | Daily, 14 sections | ●●● | ●●● | Paper register, then the same numbers typed into the VSK app; monthly totals by hand |
| 2 | Mid-day meal and Alpahar counts | MDM in-charge teacher, cook | Daily | ●●● | ●●● | Head counts gathered class by class at about 11:00, written in the MDM register, grain and fuel use worked out by hand |
| 3 | General Register (જનરલ રજિસ્ટર, GR) | Clerk | Every admission or exit | ●●● | ●● | Big bound ledger; the GR number is the student's identity for life; corrections need care and are slow |
| 4 | School Leaving Certificate (શાળા છોડ્યાનું પ્રમાણપત્ર, LC) | Clerk, principal signs | About 40–70 a year, peaks in May–June | ●●● | ●●● | Copied from the GR by hand, including birth date **in words**; a mistake follows the child to every later school |
| 5 | Bonafide certificate (બોનાફાઈડ પ્રમાણપત્ર) | Clerk | Weekly (bank accounts, scholarships, Aadhaar, caste certificates) | ●●● | ●●● | Same fields as the LC, retyped each time |
| 6 | Fee receipts (ફી પહોંચ) | Clerk | Daily in fee weeks | ●●● | ●●● | Carbon receipt book, amount in words, separate cash book, defaulters found by scanning pages |
| 7 | Scholarship paperwork (pre-matric SC/ST/OBC, NMMS and Gyan Sadhana registration for Std 8) | Clerk, class teacher | Seasonal | ●●● | ●● | Same student details (Aadhaar, bank, caste, income) collected again for every scheme |
| 8 | Gunotsav evidence | Principal, all teachers | Before each assessment | ●● | ●● | Files of attendance, results and activity photos put together in a rush |
| 9 | UDISE+ data | Principal, clerk | Yearly, plus corrections | ●● | ●●● | Hundreds of fields (enrolment by class, gender, category, age; teachers; facilities) re-counted from registers |
| 10 | Std 1 and Balvatika admissions, RTE checks | Clerk, principal | June peak | ●●● | ●● | Age check against 1 June, document checklists, GR entry |
| 11 | Circulars to parents (પરિપત્ર) | Principal, teachers | 2–4 a week | ● | ●●● | Typed in Gujarati on a phone, forwarded to 14 class WhatsApp groups, parents ask the same questions back |
| 12 | Parent-teacher meetings (વાલી મીટિંગ) | Class teachers | Each term | ●● | ●● | Attendance sheet, no agenda, notes on paper, no follow-up |
| 13 | Exam marks and result sheets (પરિણામ પત્રક) | Class teachers | Unit tests (એકમ કસોટી), term exams | ●●● | ●●● | Marks into a register, totals and grades by hand, then copied to each report card |
| 14 | Library register (પુસ્તકાલય) | One teacher in charge | Weekly | ●● | ●● | Issue and return in a notebook; overdue books not chased |
| 15 | Stock register (સ્ટોક પત્રક) | Clerk, MDM in-charge | Weekly or monthly | ●●● | ●● | Grain, textbooks, uniforms, furniture; balances done by hand |
| 16 | Staff leave (રજા) | Teachers, principal | Weekly | ●● | ●● | Paper application, leave balance in a register, no plan for covering the class |

**Paper-heavy and repetitive (the best targets):** attendance, meal counts, LC and bonafide, fee receipts, result sheets and UDISE. They share one property: **the same facts are written again and again**. One student record and one attendance tap can feed most of them.

---

## 2. Process improvements

One principle runs through all of them: **enter a fact once, at its source, and let every register, certificate and report reuse it.** The GR is the master record. Attendance is the daily heartbeat. Everything else is derived from those two.

| # | Task | Old way | New way in the portal | Who benefits | Est. time saved / week |
|---|---|---|---|---|---|
| P1 | Daily attendance | Call the roll, tick a paper register, total by hand, then type the totals into the VSK app | **One-tap roll:** everyone starts "present"; tap only the absent ones (usually 2–4). Totals, a monthly sheet and a "numbers for VSK" card are ready at once (ડેમો: no real VSK link) | Teachers (14) | About 10 min per teacher per day, about **10 hrs** in total |
| P2 | Mid-day meal and Alpahar count | MDM in-charge walks to every class at about 11:00 | **Count falls out of attendance:** present minus "not eating today" = meal count, by class, at 10:30. Grain needed today (per-child norms set by the school) and the MDM register line are filled in | MDM in-charge, cook, principal | About **3 hrs** |
| P3 | School leaving certificate | Copy from the GR by hand; birth date in words; principal checks | **Auto-filled LC** from the GR: search by name or GR number, choose the reason for leaving, print on an A4 template. **Birth date in Gujarati words** is generated (e.g. "પંદર જૂન બે હજાર સોળ"). A serial number and copy-log stop duplicates | Clerk, principal | About **2–3 hrs** (much more in May–June) |
| P4 | Bonafide certificate | Retype each time | **One tap from the student profile** with a purpose list (bank, scholarship, Aadhaar, other). Print or share as an image | Clerk, parents | About **1.5 hrs** |
| P5 | Fee receipts | Carbon receipt book, amount in words, cash book | **Digital receipt** with serial number, amount in Gujarati words, and a cash-book entry made at the same time. Day-end cash total | Clerk, trustee | About **3 hrs** |
| P6 | Fee defaulters | Scan the receipt book, call parents | **Defaulter list** by class and amount, with one-tap **WhatsApp-ready reminder text** (polite Gujarati template, opens WhatsApp with the text, no number prefilled in the demo) | Clerk, principal | About **2 hrs** |
| P7 | Circulars | Type on a phone, forward to 14 groups, answer the same questions | **Circular composer:** pick a template (holiday, PTM, exam, fee, event), fill 3 fields, get **WhatsApp-ready Gujarati text** with date, day and time, emoji-light formatting and an English line. Copy or share with one tap; it also appears on the parent and visitor notice boards | Principal, teachers, parents | About **2 hrs** |
| P8 | Result sheets | Marks register, totals and grades by hand, copied to each report card | **Marks grid** (spreadsheet-like, keyboard-friendly). Totals, percentages and **grades A1, A2, B1, B2, C1, C2, D, E** are computed; the class result sheet and every report card are generated. Grade bands are a school setting (default shown as a demo convention) | Teachers, principal | About **8 hrs** across staff in exam weeks |
| P9 | UDISE+ data | Count enrolment by class, gender, category and age from registers | **UDISE-ready summary:** enrolment tables by class × gender × social category × age, teacher list and facility checklist, exported as CSV. Labelled "ready to copy into UDISE+, ડેમો" | Principal, clerk | About **6 hrs** per cycle (about 0.5 hr a week averaged) |
| P10 | Principal's day | Walk the corridors, ask the clerk, collect slips | **Daily closing report (દૈનિક અહેવાલ)** at 1 tap: attendance %, absentees with streaks, meal count, fees collected, leave today, circulars sent, pending certificates. Shareable to the trustee | Principal, trustee | About **3 hrs** |
| P11 | Staff leave | Paper application, register, ad hoc cover | **Leave request** with live balance. On approval the system **suggests a substitute** from free periods in the timetable and notifies them | Teachers, principal | About **1.5 hrs** |
| P12 | Admissions and GR | Paper form, age check by hand, GR entry | **Admission desk:** form, age check against 1 June (Balvatika: 5 years; Std 1: 6 years), document checklist, next GR number assigned, the student's record created once | Clerk, parents | About **2 hrs** in season |
| P13 | Scholarship paperwork | Same details collected for every scheme | **One "scholarship profile"** per student (category, bank, Aadhaar status as yes/no, income certificate on file). Eligibility hints for Std 8 NMMS and Gyan Sadhana registration lists, printable checklists (ડેમો, no real portal) | Clerk, class teacher of Std 8 | About **2 hrs** in season |
| P14 | Library | Notebook issue and return | **Issue by roll number**, due date, overdue list, "most borrowed" shelf for students | Library teacher, students | About **1 hr** |
| P15 | Stock register | Ledger balances by hand | **Stock in and out** with running balance; meal grain is reduced automatically from the daily meal count; **low-stock alert** | Clerk, MDM in-charge | About **1.5 hrs** |
| P16 | PTM | Paper sign-in, no notes | **PTM slots** that parents pick, one note per child, follow-up items visible to the parent later | Teachers, parents | About **2 hrs** per PTM |
| P17 | Gunotsav evidence | Rushed files before the visit | **Evidence folder that fills itself:** attendance trends, result summaries, events and circulars, tagged by Gunotsav area. Print-ready index | Principal | About **4 hrs** before each visit |

**Total, rough:** about **40–50 staff hours a week** in a normal week, more in admission and exam seasons. The biggest wins are attendance (P1), result sheets (P8), the meal count (P2) and the closing report (P10). Attendance and the GR feed nearly everything else.

### 2.1 Data flow the developer should build first

```
GR (student master) ──► LC · bonafide · admission · scholarship profile · UDISE summary · ID card
       │
Daily attendance ─────► meal + Alpahar count ─► stock (grain) ─► closing report
       │                      └────────────────► parent "my child today"
       └──────────────► absence streak alert ─► parent WhatsApp text
Marks grid ───────────► grades ─► result sheet ─► report card ─► parent view ─► Gunotsav folder
Fees ─────────────────► receipt ─► cash book ─► defaulter list ─► trustee dashboard
Circular composer ────► notice board (visitor, parent, student) + WhatsApp text
```

Everything lives in one localStorage object (for example `anandvan.v1`) with a version number, so one role's action shows up in another role straight away. A `storage` event listener lets two open tabs update each other live, which makes the demo feel connected.

---

## 3. Product innovations

### 3.1 Ideas by role

**Cross-cutting (all roles)**
- **X1 Command palette (Ctrl/⌘ + K, or a search button on mobile).** Type "LC Patel", "ધોરણ 5 હાજરી" or "ફી" and jump there. Gujarati and English keywords, plus transliteration (typing "hajri" finds હાજરી).
- **X2 English toggle (ગુજરાતી ⇄ English).** Gujarati is the default. One button switches labels, not data. This is a language toggle, **not** a theme toggle.
- **X3 Read aloud (🔊 સાંભળો).** Web Speech API with a `gu-IN` voice reads circulars, the child's day and fee notices for parents who struggle with reading. If no Gujarati voice is installed, the button explains that and offers the English text.
- **X4 "Explain this screen" helper (આ સ્ક્રીન શું છે?).** A "?" button opens 3–5 numbered coach marks over the current screen, in plain Gujarati. Written per screen, no AI needed.
- **X5 Live ripple between roles.** When the teacher marks attendance, the parent and principal views show a gentle toast ("ધો. 5-અ ની હાજરી પૂરી થઈ"). This makes "one system" visible in a demo.
- **X6 Gujarati numerals and words.** A setting for ૦–૯ digits; dates as "બુધવાર, ૯ ડિસેમ્બર ૨૦૨૬"; amounts and dates in words on documents.
- **X7 Offline-friendly.** All data is local, so once the page has loaded it works without network. Fonts fall back to system Gujarati fonts. A small "ઑફલાઇન પણ ચાલે છે" badge appears when `navigator.onLine` is false. (A single file cannot register a service worker, so do not promise install or full offline caching.)
- **X8 Activity log (કોણે શું કર્યું).** Every change records role, time and action. Builds trust and helps the principal.
- **X9 Print-perfect documents.** A4 print styles for LC, bonafide, receipts, result sheets and ID cards, with the school seal drawn as SVG and "નમૂનો / ડેમો" watermark.

**Visitor (મુલાકાતી)**
- **V1 Line-art school that draws itself.** The home hero is a single-stroke drawing of the school building, the neem tree in the yard and children with slates, drawn in once.
- **V2 Notice board** fed by the circular composer.
- **V3 Admission enquiry** with an instant age-eligibility answer ("તમારું બાળક ૨૦૨૭-૨૮માં બાલવાટિકા માટે પાત્ર છે").
- **V4 Shala calendar** with the fictional term dates, Diwali vacation, Uttarayan and exam weeks.
- **V5 "A day at Anandvan"** illustrated timeline from prayer (પ્રાર્થના) to the last bell.

**Student (વિદ્યાર્થી)**
- **S1 ઘડિયા game (multiplication tables).** Choose a table from 2 to 20; questions appear as a rangoli of dots that fills in; streaks earn "તારા" (stars). Gentle, no timers below Std 3.
- **S2 કક્કો practice (Gujarati alphabet).** Trace letters on a canvas over a dotted guide, hear the letter (read aloud), match letter to picture (ક → કમળ). Balvatika to Std 2.
- **S3 My day.** Timetable, homework, today's thought (સુવિચાર), and a star chart.
- **S4 Library shelf.** Books issued, due dates, "most borrowed in my class".
- **S5 QR ID card.** Shows the student's card with a QR that opens their (demo) profile.

**Parent (વાલી)**
- **R1 "My child today" timeline (મારું બાળક આજે).** Reached school 7:52 · present · ate meal and snack · homework set · teacher's note · van left 12:40 (demo times). Each line can be read aloud.
- **R2 School van tracker (simulation).** In a tier-3 town most children come by van or rickshaw, so call it "સ્કૂલ વાન". A stylised SVG route map of Station Road with stops; the van dot moves along the path in real time based on the clock; ETA to "your stop". Clearly labelled ડેમો.
- **R3 Fees.** Dues, receipts, one-tap "pay at the office" reminder (no payment gateway).
- **R4 Leave note for the child.** A two-tap absence note that the class teacher sees at roll call.
- **R5 PTM slot booking** and the teacher's notes afterwards.
- **R6 Report card** with grade explanations in plain Gujarati ("A2 એટલે ખૂબ સારું").

**Teacher (શિક્ષક)**
- **T1 One-tap roll** (P1) with absence streak alerts.
- **T2 Marks grid** (P8) that works with Tab and Enter, and validates out-of-range marks.
- **T3 Circular and homework composer** (P7).
- **T4 Leave plus substitute suggestion** (P11).
- **T5 Class pulse.** A small chart per child: attendance and grade trend, flags for a sudden drop.

**Principal (આચાર્ય)**
- **H1 Daily closing report** (P10) as a single printable page.
- **H2 Attendance heatmap.** Classes × days, warm-to-cool shades on paper (not a traffic light).
- **H3 Approvals inbox.** Leave, LCs, circulars waiting for a signature.
- **H4 Gunotsav folder** (P17).

**Trustee (ટ્રસ્ટી)**
- **K1 Trust dashboard.** Enrolment trend, fee collection vs plan, expense heads, a monthly one-page summary that is calm and readable.
- **K2 Donation receipt** (દાન પહોંચ), labelled demo, with no tax claims.
- **K3 Meeting minutes** template for the મંડળ meeting.

**Clerk (કારકુન)**
- **C1 GR search** with LC, bonafide and ID card one tap away.
- **C2 Auto-filled LC and bonafide** (P3, P4).
- **C3 Fee desk** with receipt and defaulter list (P5, P6).
- **C4 UDISE-ready export** (P9).
- **C5 Stock register** with grain auto-deduction (P15).

### 3.2 Ranking: impact × effort

Impact 1–5 (admin time saved, delight, how convincing it is in a demo). Effort 1–5 (5 = hardest in a single static file). Score = impact × (6 − effort). ★ = top 12 for v1.

| Rank | Idea | Roles | Impact | Effort | Score | v1 |
|---|---|---|---|---|---|---|
| 1 | T1 One-tap roll → meal count → closing report (P1 + P2 + P10) | Teacher, principal | 5 | 2 | 20 | ★ |
| 2 | C2 Auto-filled LC and bonafide, birth date in Gujarati words | Clerk | 5 | 2 | 20 | ★ |
| 3 | R1 "My child today" timeline | Parent | 5 | 2 | 20 | ★ |
| 4 | T3 WhatsApp-ready circular composer + notice board | Principal, teacher, parent, visitor | 5 | 2 | 20 | ★ |
| 5 | T2 Marks grid → A1–E grades → result sheet and report card | Teacher, parent | 5 | 3 | 15 | ★ |
| 6 | C3 Fee receipts + defaulter list + reminder text | Clerk, trustee | 4 | 2 | 16 | ★ |
| 7 | X5 Live ripple between roles | All | 4 | 1 | 20 | ★ |
| 8 | X2 English toggle | All | 4 | 2 | 16 | ★ |
| 9 | X3 Read aloud (Web Speech, gu-IN) | Parent, student | 4 | 2 | 16 | ★ |
| 10 | S1 + S2 ઘડિયા and કક્કો games | Student | 4 | 3 | 12 | ★ |
| 11 | R2 School van tracker (simulation) | Parent | 4 | 3 | 12 | ★ |
| 12 | X1 Command palette | All | 4 | 2 | 16 | ★ |
| 13 | C4 UDISE-ready export (CSV) | Principal, clerk | 4 | 2 | 16 | v1.1 (small; add if time allows) |
| 14 | X4 Explain-this-screen helper | All | 3 | 2 | 12 | v1.1 |
| 15 | V1 Line-art school that draws in | Visitor | 3 | 2 | 12 | part of design system (ships with the visual layer) |
| 16 | S5 / C1 QR ID cards | Student, clerk | 3 | 3 | 9 | v1.1 (needs an inline QR encoder) |
| 17 | T4 Leave + substitute suggestion | Teacher, principal | 3 | 3 | 9 | v1.1 |
| 18 | H2 Attendance heatmap | Principal | 3 | 2 | 12 | v1.1 |
| 19 | X9 Print-perfect documents | Clerk | 4 | 2 | 16 | required by #2, #5, #6 (not counted separately) |
| 20 | V3 Admission enquiry + age check (P12) | Visitor, clerk | 3 | 2 | 12 | v1.1 |
| 21 | C5 Stock register with grain auto-deduction | Clerk | 3 | 2 | 12 | v1.1 |
| 22 | K1 Trust dashboard | Trustee | 3 | 3 | 9 | v1.1 |
| 23 | R4 Leave note for the child | Parent, teacher | 3 | 1 | 15 | v1.1 (tiny) |
| 24 | X8 Activity log | Principal | 2 | 1 | 10 | v1.1 |
| 25 | H4 Gunotsav evidence folder | Principal | 3 | 3 | 9 | v2 |
| 26 | P13 Scholarship profile + Std 8 lists | Clerk | 3 | 3 | 9 | v2 |
| 27 | R5 / P16 PTM slots and notes | Parent, teacher | 2 | 2 | 8 | v2 |
| 28 | T5 Class pulse | Teacher | 2 | 3 | 6 | v2 |
| 29 | S4 / P14 Library | Student, teacher | 2 | 2 | 8 | v2 |
| 30 | V4 / V5 Calendar and "A day at Anandvan" | Visitor | 2 | 2 | 8 | v2 |
| 31 | X6 Gujarati numerals setting | All | 2 | 1 | 10 | v2 (words-in-documents ships with #2) |
| 32 | X7 Offline badge | All | 2 | 1 | 10 | v2 |
| 33 | K2 Donation receipt | Trustee | 2 | 1 | 10 | v2 |
| 34 | K3 Minutes template | Trustee | 1 | 1 | 5 | v2 |

Ranks follow judgement, not the raw score alone: a high-score small item (X8 activity log) ranks below a lower-score item that carries a role (S1 + S2 is the only "wow" for students; R2 is the most demo-able parent feature).

### 3.3 Top 12 for v1 and why each one earns its place

1. **One-tap roll → meal count → closing report.** The core loop that saves the most time; three roles see the same fact.
2. **Auto-filled LC and bonafide.** The clerk's biggest headache; "birth date in Gujarati words" is the detail that makes staff trust it.
3. **"My child today" timeline.** The parent's reason to open the portal every day.
4. **WhatsApp-ready circular composer.** Meets the school where it already talks: WhatsApp groups.
5. **Marks grid → A1–E result sheet and report cards.** The biggest exam-week saving.
6. **Fees: receipt, defaulter list, reminder text.** The clerk's and trustee's daily money view.
7. **Live ripple between roles.** Makes the "one system" story obvious in a 2-minute demo.
8. **English toggle.** Lets non-Gujarati readers (inspectors, donors, the team) use the demo; a language toggle, never a theme toggle.
9. **Read aloud.** Inclusion for low-literacy parents; the line "listen to today's circular" sells the product.
10. **ઘડિયા and કક્કો games.** The student portal's delight.
11. **School van tracker (ડેમો).** The parent's "wow", clearly simulated.
12. **Command palette.** Fast for staff who live in the portal; quietly "extraordinary".

### 3.4 Acceptance notes for the PO/BSA and QA (v1)

- Marking a student absent in the teacher view changes, without reload: the meal count, the principal's closing report and that child's parent timeline.
- An LC printed for a seeded student shows the GR number, birth date in figures and in Gujarati words, and a "ડેમો" watermark; a second LC for the same student shows "નકલ" (duplicate).
- Grade bands default to a documented demo convention (for example A1 91–100, A2 81–90, B1 71–80, B2 61–70, C1 51–60, C2 41–50, D 33–40, E below 33) and can be changed in settings; the result sheet says the bands are set by the school.
- The reminder button never opens WhatsApp with a phone number (use `https://wa.me/?text=…` or copy to clipboard) so fictional numbers can never message a real person.
- Read aloud is hidden or explained when `speechSynthesis` has no Gujarati voice.
- The van tracker, VSK numbers, UDISE export and scholarship lists all show a "ડેમો" chip.
- No dark/light toggle exists anywhere, and the page does not switch to a dark theme on its own.

---

## 4. Visual design direction

**Idea in one line: "a well-kept school register on warm paper, brought to life".** Calm, warm and confident, with Gujarati craft hidden in the details (toran edge, kolam dot grid, bandhani dots) rather than shouted. Nothing should look like a festival poster.

### 4.1 Single theme, by design

- One warm-paper light theme. **No dark/light toggle and no automatic dark mode** (`color-scheme: light`). The paper look is the brand.
- Instead of a theme toggle, the comfort controls are **text size (A− / A+)** and **language (ગુ / En)**.
- Contrast: body text at least 4.5:1 and large text at least 3:1 against the paper. The yellow is used as a fill or underline, never as text on paper.

### 4.2 Palette and tokens

```css
:root {
  color-scheme: light;

  /* paper and ink */
  --paper:        #FBF6EC;  /* warm paper, page background */
  --paper-2:      #F4ECDC;  /* cards on paper, table stripes */
  --paper-3:      #EADFC9;  /* pressed / selected */
  --surface:      #FFFDF8;  /* raised card, inputs */
  --ink:          #2A2019;  /* main text, about 14:1 on --paper */
  --ink-2:        #5A4B3E;  /* secondary text, about 7.5:1 */
  --ink-3:        #8A7A69;  /* hints, captions (large text or icons only) */
  --rule:         #E2D4BC;  /* hairlines, register lines */
  --rule-strong:  #C9B796;

  /* cultural core */
  --haldi:        #E3A72F;  /* turmeric yellow: fills, highlights, underlines */
  --haldi-ink:    #8A5D00;  /* text-safe haldi, about 5:1 on paper */
  --haldi-wash:   #FBEBC6;
  --kumkum:       #B42A30;  /* vermilion red: emphasis, alerts, seal */
  --kumkum-wash:  #F7DEDB;
  --neem:         #3E7A4C;  /* neem leaf green: success, present */
  --neem-wash:    #DFEEDC;
  --gali:         #2D3B7A;  /* indigo (ગળી): links, primary actions */
  --gali-wash:    #E1E4F3;
  --geru:         #A9532B;  /* red ochre (ગેરુ): warmth, teacher accent */
  --geru-wash:    #F5E1D4;

  /* status (always paired with an icon or word, never colour alone) */
  --ok:    var(--neem);
  --warn:  var(--haldi-ink);
  --bad:   var(--kumkum);
  --info:  var(--gali);

  /* shape, depth, space */
  --radius-s: 6px;  --radius-m: 10px;  --radius-l: 16px;  --radius-pill: 999px;
  --shadow-1: 0 1px 0 rgba(42,32,25,.06), 0 1px 2px rgba(42,32,25,.06);
  --shadow-2: 0 2px 0 rgba(42,32,25,.04), 0 6px 18px -6px rgba(42,32,25,.18);
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 72px;
  --gutter: 16px;          /* phone side margin */
  --measure: 68ch;         /* reading width */
}
```

Shadows are warm (brown-based, not grey), and sparing: cards mostly sit on the paper with a hairline, like pages.

### 4.3 Role accents: one system, seven voices

Each role sets the same three tokens on its portal root, so the components never change; only the accent does. The accent shows in the header's toran band, the active tab, the primary button and focus rings.

```css
[data-role]           { --accent: var(--gali); --accent-ink: #FFFFFF; --accent-wash: var(--gali-wash); }
[data-role="visitor"] { --accent: #2D3B7A; --accent-ink: #FFFFFF; --accent-wash: #E1E4F3; } /* indigo, ગળી: welcoming, institutional */
[data-role="student"] { --accent: #E3A72F; --accent-ink: #2A2019; --accent-wash: #FBEBC6; } /* haldi: bright, playful (dark text on it) */
[data-role="parent"]  { --accent: #3E7A4C; --accent-ink: #FFFFFF; --accent-wash: #DFEEDC; } /* neem: care, reassurance */
[data-role="teacher"] { --accent: #A9532B; --accent-ink: #FFFFFF; --accent-wash: #F5E1D4; } /* geru: chalk-and-earth, working */
[data-role="principal"]{--accent: #B42A30; --accent-ink: #FFFFFF; --accent-wash: #F7DEDB; } /* kumkum: authority, the seal */
[data-role="trustee"] { --accent: #5B2C5F; --accent-ink: #FFFFFF; --accent-wash: #EDE0EE; } /* jamun purple: governance, calm */
[data-role="clerk"]   { --accent: #2E6B6E; --accent-ink: #FFFFFF; --accent-wash: #DCECEC; } /* peacock teal (મોર): ledgers, precision */
```

Each role also gets a tiny line-art glyph in its accent: visitor — the school gate; student — a slate (પાટી); parent — two hands holding a small one; teacher — chalk and book; principal — the bell; trustee — a banyan leaf; clerk — a ledger with a pen.

### 4.4 Typography for Gujarati

Recommended pairing (all Google Fonts, all with Gujarati and Latin):

| Use | Font | Why |
|---|---|---|
| **Body and UI** | **Anek Gujarati** (variable, weights 400–700, width 100) | Modern, very readable at small sizes on cheap Android screens; the variable width lets dense tables use a narrower setting (`font-stretch: 87.5%`) |
| **Headings, certificates, the school name** | **Noto Serif Gujarati** (600–700) | Literary, dignified, feels like a printed certificate or a school magazine; pairs well with Anek's clean shapes |
| **Student portal only** | **Baloo Bhai 2** (500–700) | Rounded and friendly for games and the કક્કો tracing guide; kept out of staff screens |
| Fallback | Hind Vadodara, then system Gujarati (`"Noto Sans Gujarati", "Shruti", sans-serif`) | Hind Vadodara is a good second choice for body if Anek's file size is a concern |

```css
:root {
  --font-ui:      "Anek Gujarati", "Hind Vadodara", "Noto Sans Gujarati", "Shruti", system-ui, sans-serif;
  --font-display: "Noto Serif Gujarati", "Anek Gujarati", Georgia, serif;
  --font-play:    "Baloo Bhai 2", "Anek Gujarati", sans-serif;

  /* Gujarati needs generous line-height for matras above and below */
  --lh-body: 1.65;  --lh-tight: 1.3;

  --fs-xs: 0.8125rem;  /* 13px: captions only */
  --fs-s:  0.9375rem;  /* 15px */
  --fs-m:  1.0625rem;  /* 17px: body; Gujarati reads small, so body sits above 16px */
  --fs-l:  1.25rem;    /* 20px */
  --fs-xl: 1.625rem;   /* 26px */
  --fs-2xl: 2.125rem;  /* 34px */
  --fs-3xl: clamp(2.25rem, 1.6rem + 3vw, 3.5rem); /* hero */
}
body   { font: 400 var(--fs-m)/var(--lh-body) var(--font-ui); color: var(--ink); background: var(--paper); }
h1, h2, .school-name { font-family: var(--font-display); font-weight: 700; line-height: var(--lh-tight); letter-spacing: 0; }
.num, td.num { font-variant-numeric: tabular-nums; }
```

Rules: never use letter-spacing or faux italics on Gujarati (it breaks conjuncts); load only the weights in use, with `display=swap`; set `lang="gu"` on Gujarati content and `lang="en"` on English, so screen readers and Web Speech pick the right voice.

### 4.5 Motifs: craft in the details

- **Toran edge.** A 10–14 px band at the top of each portal header: a repeating SVG of small mango-leaf shapes and bandhani dots, drawn in the role accent at 70% with dots in haldi. It is the only place where the motif is "loud", and it is still only a hairline at the top of the screen.
- **Kolam / rangoli dot grid.** A background dot grid on the paper at about 4% opacity (`radial-gradient(circle, var(--rule-strong) 1px, transparent 1.5px) 0 0 / 22px 22px`). On empty states and the student games, a few dots are joined by a single curving line, the way a kolam is drawn, to make a small figure.
- **Paper grain.** An inline SVG `feTurbulence` noise as a data URI over the page at 3–4% opacity, with `mix-blend-mode: multiply`. Under 1 KB, no image files.
- **Register lines.** Tables look like a school register: thin rules, a slightly darker left margin line in `--kumkum` at 40% (like the red margin of an exercise book), tabular numerals.
- **Line-art illustrations that draw in.** Single-stroke SVGs (school building, neem tree, slate, van, bell, the town's station) in `--ink-2`, 1.5 px stroke, round caps. They draw in once with `stroke-dashoffset` when first seen.
- **The seal.** The principal's round seal is a simple SVG ring with the school name set on a circle path in Noto Serif Gujarati, in kumkum, used on certificates and the closing report.
- **Bandhani dots for progress.** Progress bars and star charts use rows of dots that fill in, not plain bars.

**Avoid (kitsch and exclusion):** religious symbols, deities or the swastika; heavy mandala wallpaper; clip-art diyas and garba dancers; gradients that imitate gold; stock photos. A school serves every family, so the motifs come from everyday craft and the town, not from one faith.

### 4.6 Motion rules

Subtle, purposeful, short. Motion explains a change; it never decorates for its own sake.

```css
:root {
  --ease-out: cubic-bezier(.2, .7, .2, 1);
  --ease-in-out: cubic-bezier(.6, 0, .3, 1);
  --dur-1: 120ms;  /* hover, press, toggles */
  --dur-2: 220ms;  /* panels, toasts, tab changes */
  --dur-3: 360ms;  /* page-level transitions */
  --dur-draw: 1200ms; /* line-art draw-in, once */
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important;
                           transition-duration: .01ms !important; scroll-behavior: auto !important; }
  .draw path { stroke-dashoffset: 0 !important; }   /* show the finished drawing */
  .van-dot { transition: none; }                    /* van jumps between stops */
}
```

- Move by at most 8 px; fade and lift is enough. No bounces or parallax on staff screens.
- Line-art draws in **once per session** (remember in sessionStorage, in try/catch).
- The live ripple toast slides in 8 px and fades over `--dur-2`, then stays for 4 s.
- The student games may celebrate a little (dots filling a rangoli, 600 ms), never with sound by default.
- The van moves continuously only when the tab is visible (`document.visibilityState`); otherwise it is placed by the clock on return.
- With reduced motion, every feature still works and every state is still shown, just without movement.

### 4.7 Layout and components

- Mobile first (most parents and many teachers will use a phone): 16 px side gutter, no horizontal page scroll, tap targets at least 44 px, wide tables scroll inside their own container with the first column sticky.
- A top bar with the school name, the role chip (in the accent) and the search button; on phones, a bottom tab bar of 4–5 items per role.
- Cards on paper with hairlines; a primary button in the accent; secondary buttons as outlined ink.
- Every simulated element carries a small chip: `<span class="demo-chip">ડેમો</span>` in haldi-wash with haldi-ink text.

---

## 5. Risks and mitigations

| # | Risk | Why it matters | Mitigation |
|---|---|---|---|
| 1 | **Overclaiming real government integrations** (VSK attendance, UDISE+, RTE portal, SEB/NMMS, PM POSHAN reporting, Digital Gujarat scholarships) | Staff or officials could believe data was submitted when it was not | Never say "submitted to" or "synced with". Use "ready to copy into…". Every such screen carries a "ડેમો" chip and a one-line footnote: "આ ડેમો છે; સરકારી પોર્ટલ સાથે જોડાયેલું નથી." |
| 2 | **Looking like a real school or real people** | Impersonation, confusion with a real Visnagar school | Keep the fictional name and trust; fictional names for all staff and students; no real logos, emblems or government seals; footer says "કાલ્પનિક શાળા — ડેમો વેબસાઇટ". No photos of real children. |
| 3 | **Documents that could be used as real** (LC, bonafide, fee and donation receipts) | A printed fake certificate is harmful | Print a diagonal "નમૂનો / ડેમો — માન્ય નથી" watermark on every document; no real signatures. |
| 4 | **WhatsApp links reaching real numbers** | Fictional phone numbers might belong to real people | Never prefill a number: use `wa.me/?text=` (user picks a contact) or copy to clipboard. Seed numbers in a clearly fake format (e.g. `+91 90000 0xxxx` shown, never dialled). |
| 5 | **School-type inconsistency** (fees, meals and RTE 25% together) | Experts would spot it at once and lose trust | Decide per section 1.2; recommended: grant-in-aid, admission desk instead of the 25% lottery. |
| 6 | **Unverified scheme facts** (amounts, income limits, dates, grade cut-offs) | These change yearly; wrong numbers mislead parents | Do not show amounts or limits. Grade bands are a school setting with a "demo convention" note. Namo Lakshmi and Namo Saraswati are left out. |
| 7 | **Privacy of children's data**, even fake | The pattern will be copied into real projects | Store only what a demo needs; Aadhaar as "on file: yes/no", never a number; no caste shown on parent or student screens; a "reset demo data" button. |
| 8 | **Web Speech has no Gujarati voice** on some devices | Read aloud silently fails | Detect `gu-IN` voices after `voiceschanged`; if none, explain and offer English or hide the button. |
| 9 | **localStorage unavailable** (private mode, blocked storage) | The demo would crash | Wrap every read and write in try/catch; fall back to in-memory seed data with a gentle note that changes won't be kept. |
| 10 | **Single-file size and performance** on low-end Android | Slow load kills the demo in a tier-3 setting | Inline SVG only, no images; load 3 font families with only the weights used; keep the seed data compact (412 students generated from name lists, not hand-written). |
| 11 | **Fonts fail to load** (offline, blocked) | Gujarati might render in a poor fallback | Font stack with system Gujarati fallbacks; layout tested with the fallback. |
| 12 | **Kitsch or exclusion in visuals** | Undercuts "subtle, extraordinary" and some families | The "avoid" list in 4.5; design review against it. |
| 13 | **A theme toggle creeping back in** | The user explicitly dislikes it | Acceptance test: no theme toggle and no automatic dark switch; comfort is handled by text size and language. |
| 14 | **Time-saving numbers read as facts** | Overpromising to a real school later | Mark them as estimates for planning; they don't appear in the product UI. |
| 15 | **Scope creep beyond a static demo** (payments, logins, SMS) | Implies security and services that don't exist | The role picker is labelled "ડેમો ભૂમિકા પસંદ કરો" (no passwords); "pay" means "pay at the school office"; no payment fields at all. |

---

## Sources consulted (December 2026)

- Gujarat Std 1 age rule and Balvatika: DeshGujarat, "Gujarat schools to have separate Balvatikas for 3 different age groups" (Feb 2023), https://deshgujarat.com/2023/02/22/gujarat-schools-to-have-separate-balvatikas-for-3-different-age-groups-kids
- Vidya Samiksha Kendra and online attendance: Vikaspedia, remote learning initiatives in Gujarat, https://en.vikaspedia.in/viewcontent/education/education-best-practices/remote-learning-initiatives-in-india/remote-learning-initiatives-in-gujarat ; NITI Aayog Frontier Tech, https://frontiertech.niti.gov.in/story/data-driven-classrooms-gujarats-vidya-samiksha-kendra-ushers-in-smart-governance-in-education
- Mukhyamantri Paushtik Alpahar Yojana: DeshGujarat (Dec 2024), https://deshgujarat.com/2024/12/03/gujarat-launches-mukhyamantri-paushtik-aplahar-yojana-41-lakh-students-to-get-healthy-snacks/
- Gunotsav 2.0 and GSQAC: Gujarat Samachar, https://english.gujaratsamachar.com/news/gujarat/only-524-out-of-40-289-gujarat-schools-secure-a-under-gunotsav-2-0
- RTE 25% in Gujarat: Free Press Journal (2026), https://www.freepressjournal.in/education/gujarat-rte-admissions-2026-begin-at-rteorpgujaratcom-25-seats-reserved-check-documents-and-eligibility-details ; DeshGujarat on the ₹6 lakh income limit (Mar 2025), https://deshgujarat.com/2025/03/15/gujarat-govt-increases-income-limit-for-std-1-rte-school-admissions
- NMMS Gujarat (Std 8, government/aided/local-body schools): Careers360, https://news.careers360.com/nmms-gujarat-2025-application-process-begins-apply-on-sebexamorg/amp
- Gyan Sadhana (exam after Std 8, scholarship for Std 9–12): DeshGujarat (May 2023), https://deshgujarat.com/2023/05/11/gujarat-govt-launches-scholarship-scheme-for-financially-weak-students-in-classes-9-12
- Namo Lakshmi and Namo Saraswati (Std 9–12; not applicable): DeshGujarat (Mar 2024), https://deshgujarat.com/2024/03/09/cm-launches-namo-laxmi-and-namo-saraswati-vigyan-sadhana-yojana-from-ahmedabad/

Not verified, so left out or made a school setting: exact scholarship amounts and 2026 income limits, the official A1–E grade cut-offs for primary report cards, and state portal names for student records and LC generation.
