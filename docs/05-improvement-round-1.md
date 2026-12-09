# 05 · Improvement round 1: market scan, gaps, new ideas, v1.1 specs

Team: market analyst, product strategist and parent/teacher-experience researcher (continuous-improvement team, see 00-plan D5)
Date: 9 December 2026 · Inputs: `00-plan.md`, `01-requirements.md`, `02-innovation.md`, `03-backlog.md`, web research (sources at the end)
Status: proposal for the PM. Nothing here changes `index.html`; the PM moves accepted items into `03-backlog.md`.

> **Ground rules for every idea in this document.** Everything stays fictional: no real people, no real phone numbers (only `90000 00xxx`), no real schools. Anything that imitates a government system is "ready to copy" only and carries a **ડેમો** chip. **No theme toggle**: no idea changes colours, and the "data-saver" idea in §3 keeps the palette exactly as it is. The school stays **private and unaided**, so nothing touches PM POSHAN, the state snack, NMMS or Gunotsav ratings.

---

## 0. Summary for the PM (one screen)

- **The market is crowded at the top and empty at the bottom.** School ERP suites and parent apps compete on feature count, English-first dashboards, 100 MB+ native apps and push notifications. Almost no one designs for a **shared ₹8,000 Android phone held by a Gujarati-reading mother on a flaky 4G/2G link**, and that is exactly the Anandvan parent.
- **The biggest complaint is not "missing features", it is noise and effort**: notifications that repeat or arrive late, teachers drowning in WhatsApp groups and multiple data-entry apps, and parents who can't find the one thing that matters today.
- **Our opportunity:** be the *calmest* school system in the district. One daily summary instead of 15 pings, a portal that costs almost no data, Gujarati that a teacher would actually write, and visible trust signals (verifiable receipts, safe pickup, protected teacher hours).
- **33 new ideas** are in §3 (none repeats 01/02/03; §3.11 shows the check).
- **Top 8 for v1.1** (§4): (1) આજનો સારાંશ daily digest, (2) data-saver ("ડેટા બચત"), (3) authorised pickup and gate pass, (4) સહાય યોજના support plan for children with special needs, (5) gender-aware Gujarati remark bank, (6) teacher quiet hours, (7) verifiable receipts, (8) trustee cash-flow forecast with what-if.
- **v1.1 load note:** 03-backlog already plans read-aloud, PTM slots, certificate signing, explain-this-screen and QR ID cards for v1.1. If the developer can't take all of them plus these 8, we recommend shipping ideas 1, 2, 3 and 7 first (small or medium effort, highest demo impact) and moving 8 to v1.2.

---

## 1. Market scan (2025–26)

### 1.1 What the market offers

We looked at five categories. Brand names are deliberately left out of the product-facing text; the vendor and government pages we read are listed in the sources.

| Category | Typical offer in 2025–26 | Typical delivery | Weak spot for a Visnagar Gujarati-medium school |
|---|---|---|---|
| **A. Full school ERP suites** (national vendors, 1,000+ schools) | Admissions, fees with UPI/gateway, attendance, exams and report cards, timetable, transport with GPS, HR/payroll, library, inventory, LMS, multi-board (CBSE/ICSE/state) templates, analytics dashboards, "AI" add-ons | Web admin + separate native apps for parent, teacher, admin, driver; per-student monthly pricing (published examples around ₹10 per student per month) | English-first admin screens; regional language often limited to the parent app's labels; heavy apps; set-up complexity; priced and designed for 1,000+ student CBSE schools |
| **B. Parent-communication apps** | Circulars, homework, photos and videos, fee reminders, chat, push notifications, multi-language labels | Native app, push-heavy | Notification overload and reliability (reviews cite alerts that reappear after clearing, open old updates, or arrive "hours or even a day late"); photo/video feeds cost data; chat creates after-hours load for teachers |
| **C. Fee-collection apps and payment layers** | UPI/QR collection, auto-reminders, receipts, reconciliation, sometimes EMI/fee financing | Payment-provider apps, links over SMS/WhatsApp | Receipts are generic; no Gujarati amount-in-words; cash counter (still dominant in tier-3) poorly served; "fee financing" upsell can feel predatory to low-income families |
| **D. Government platforms** | National learning content with QR-linked textbooks, offline download and Gujarati language support; state monitoring and online attendance through Gujarat's command-and-control centre (VSK); UDISE+ and APAAR records; disability-screening app for teachers (21 benchmark disabilities, referrals); holistic progress card (HPC) guidance for foundational to middle stages | Separate apps and portals, each with its own login | Many apps per teacher ("teaching through logins"); data typed again into each; focused on government/aided schools; none gives the parent a daily view of *their* child at a private school |
| **E. School websites (small private schools)** | Static brochure site or a page builder; gallery; a contact form; sometimes an admission PDF | Template site, often English | Out of date notices; no enquiry tracking; fees hidden; no link to anything operational |

**Trends worth noting for 2026–27**

1. **"AI" labels everywhere** (chat assistants, auto-generated report remarks, AI timetables). Most require a network and an account, and send children's data to a server. *Our angle:* smart features that are rule-based, explainable and run fully offline in the browser.
2. **Holistic progress cards (HPC)** are being pushed by NCERT/PARAKH from 2025 (observations, portfolios, self-reflection, parent inputs). Vendors are adding HPC templates, which means more teacher typing. *Our angle:* make remarks faster, not longer (remark bank, §4.5).
3. **Safety modules** (gate pass, OTP/PIN pickup, authorised attender with registration) are spreading from big-city CBSE schools. One 2026–27 school circular describes a PIN-based gate pass and OTP verification of an authorised attender. Small Gujarati-medium schools have none of this; pickup is "the peon knows the family".
4. **Inclusion tooling** is arriving from the government side (a national disability-screening app for teachers). Private schools rarely have any structured way to record classroom accommodations.
5. **Shared devices are the norm.** A 2025 survey of low-income households in 10 states found about 90% own at least one smartphone but children's access is overwhelmingly **shared** (about 69% shared versus 3% dedicated), most often with the **mother**. A Gujarat factsheet in the same survey puts children's daily smartphone time at about 1.5 hours.

### 1.2 What parents and teachers complain about (tier-2/3 India)

| Theme | What we found | What it means for us |
|---|---|---|
| **Notification noise and unreliability** | Parent reviews of school apps cite repeated, stale and late notifications; principals note "message flooding" in WhatsApp groups; an opinion column describes parent groups drifting into comparison and anxiety | Fewer, better messages. Batch the non-urgent into one daily summary; keep only absence, leave decisions and emergencies instant |
| **Teacher technostress** | A Cornell-led study of hundreds of Indian teachers found about **19 hours a week** of school-related smartphone work and nearly **60%** feeling burnt out more than once a month; WhatsApp let administrators assign after-hours tasks | Protect teacher hours (quiet hours), cut repetitive writing (remark bank), make one entry feed everything |
| **Too many apps and logins** | 2025 reporting describes teachers switching between UDISE+, the national learning app, attendance and other portals; recordkeeping has many steps (collect, organise, verify, enter) | One entry, many outputs, plus "ready to copy" blocks for government portals (never claims of integration) |
| **Data cost and low-end phones** | Typical parent/teacher native apps are 100 MB+; photo and video feeds dominate data use; networks fall back to 2G | A web page that loads once, works offline after that, and has a data-saver that skips fonts, motion and decoration |
| **English-only or half-translated UI** | Regional language is often limited to labels in the parent app; admin and teacher screens stay English | Gujarati-first everywhere, including the *writing* the system produces (receipts, remarks, notices) with correct grammar |
| **Low reading confidence** | Many parents read Gujarati slowly and English hardly at all; they prefer to phone | Picture-first actions, read-aloud (already v1.1), and Gujarati typed in English letters accepted |
| **Fee anxiety and trust** | Cash still dominant; receipts kept in plastic folders; RTE reimbursement delays are a sector-wide pain, and at least one Gujarat circular ties reimbursement to the RTE child's attendance | Verifiable receipts, instalment clarity, an RTE attendance evidence pack for the clerk, a forecast for the trust |

---

## 2. Feature gap matrix

Legend: ● strong · ◐ partial · ○ absent · — not applicable. "Anandvan" = v1 build plus the v1.1 items already in 03-backlog. Categories as in §1.1.

| Capability | A. ERP suites | B. Parent-comms apps | C. Fee apps | D. Govt platforms | E. Small-school sites | Anandvan v1/v1.1 | Gap or opportunity |
|---|---|---|---|---|---|---|---|
| Public website with live notices and tracked enquiry | ◐ | ○ | ○ | ○ | ◐ | ● | Already ahead; keep |
| Gujarati-first UI on **all** roles (incl. clerk, trustee) | ◐ | ◐ | ○ | ◐ | ○ | ● | Differentiator; extend to system-written text (remarks, digest) |
| Admission pipeline with RTE-safe rules (no screening, age rule) | ◐ | ○ | ○ | ◐ (state lottery only) | ○ | ● | Ahead |
| Fee collection (UPI + counter) with Gujarati receipt | ● (English receipts) | ○ | ● (generic receipts) | ○ | ○ | ● | **Receipt verification** missing everywhere → idea R1-21 |
| Fee forecast / cash-flow planning for the trust | ◐ (collection reports) | ○ | ◐ | ○ | ○ | ○ | **Gap** → R1-27 |
| Attendance + absence alert | ● | ● | ○ | ● (state monitoring) | ○ | ● | Parity |
| Notice with acknowledgement tracking | ● | ● | ○ | ○ | ○ | ● | Parity; **noise control** missing everywhere → R1-01 |
| Daily single summary instead of many pings | ○ | ○ | ○ | ○ | ○ | ○ | **Gap** → R1-01 |
| Teacher quiet hours / after-hours protection | ○ | ◐ (chat on/off) | — | ○ | — | ○ | **Gap** → R1-12 |
| Report-card remark help | ◐ ("AI" remarks, online) | ○ | — | ◐ (HPC guidance) | — | ○ | **Gap**: offline, grammatical Gujarati → R1-11 |
| Safe pickup / gate pass | ◐ (big-city CBSE products) | ○ | — | ○ | — | ○ | **Gap** → R1-15 |
| Visitor register | ◐ | ○ | — | ○ | — | ○ | Gap → R1-16 |
| Special-needs accommodations in daily workflow | ○ | ○ | — | ◐ (screening only) | — | ○ | **Gap** → R1-18 |
| RTE dignity (no visible label to peers/teachers) | ○ | ○ | ○ | — | — | ◐ (clerk-only flags) | Make explicit → R1-19 |
| Works on 2G / offline after first load | ○ (native, online) | ○ | ○ | ◐ (downloaded content) | ◐ | ◐ (local data, offline badge planned) | **Gap**: data-saver → R1-02 |
| Families without smartphones | ○ | ○ | ○ | ○ | ○ | ○ | Gap → R1-04 (paper weekly) |
| Learning games | ◐ (LMS add-ons) | ○ | — | ● (content) | ○ | ● (ઘડિયા, કક્કો) | Make mastery-based, not childish → R1-28/29 |
| Local and community content | ○ | ○ | — | ○ | ◐ (gallery) | ◐ (gallery, events) | Gap → R1-23..26 |
| Government reporting | ◐ (exports) | ○ | ○ | ● (source of truth) | ○ | ● (UDISE+ ready-to-copy, ડેમો) | Extend → R1-20 RTE evidence pack (ડેમો) |
| Data stays on device, no tracking | ○ | ○ | ○ | ○ | ◐ | ● | Positioning message, see §5 |

---

## 3. New ideas (33)

Format per idea: **role · problem · how a single-file demo works · impact (1–5) · effort (S/M/L) · wow factor**. All data is in the existing `anandvan.v1` store unless noted. "Gate" screens live inside the **clerk** portal (there is no guard role).

### 3.1 Offline and low-data

**R1-01 · આજનો સારાંશ: one daily digest instead of many pings** ★ top 8
- Role: parent (main), teacher. Problem: WhatsApp and app noise; the one important item gets lost.
- Demo: a card at the top of the parent dashboard builds one Gujarati paragraph per child from today's data (attendance, homework due tomorrow, new notice titles, fee due in 7 days, leave decision). Non-urgent bell items are grouped under it; absence, leave decisions and emergencies stay instant. One `wa.me/?text=` share (no number). Teacher gets a matching "class digest" to paste once into the class group.
- Impact 5 · Effort M · Wow: the bell count drops from 9 to 1 the moment you switch it on.

**R1-02 · ડેટા બચત (data-saver), without touching colours** ★ top 8
- Role: all. Problem: 2G fallbacks and expensive data on shared phones.
- Demo: auto-on when `navigator.connection.saveData` is true or `effectiveType` is `2g`/`slow-2g`; a footer switch otherwise. Skips the web-font request (system Gujarati font), motion, paper grain, line-art draw-in and gallery illustrations. Shows "આ પાનું ≈ ૪૨ KB · ડેટા બચત ચાલુ". **Not a theme**: palette and layout identical.
- Impact 4 · Effort S · Wow: the page visibly loads instantly on a throttled profile; a small "આજે બચાવ્યું ≈ ૧.૨ MB" counter.

**R1-03 · SMS-length Gujarati preview and cost hint**
- Role: principal, teacher. Problem: Gujarati SMS uses Unicode, so one SMS segment holds only 70 characters (67 when split); long notices cost several SMS each.
- Demo: under every notice composer, a live "SMS રૂપ" preview with segment count ("૩ SMS × ૪૧૨ વાલી = ૧,૨૩૬ SMS (ડેમો અંદાજ)") and a "ટૂંકું કરો" button that applies a rule-based shortener (drops greetings, uses date short form).
- Impact 3 · Effort S · Wow: the counter turns from ૩ to ૧ as you trim.

**R1-04 · Paper weekly sheet (કાગળ પર સાપ્તાહિક પત્રક)**
- Role: teacher, parent without a smartphone. Problem: a few families have no smartphone or share one with a migrant father.
- Demo: teacher ticks "કાગળ પત્રક" for chosen students; Saturday a print view renders one A6 slip per child (4 per A4): attendance this week, homework next week, notice titles, fee due, a tear-off "વાલી સહી" strip. Uses existing print CSS.
- Impact 4 · Effort S · Wow: the digital system explicitly includes the family that isn't digital.

**R1-05 · Offline outbox for teacher actions (simulated)**
- Role: teacher. Problem: attendance taken in a classroom with no signal.
- Demo: a "ડેમો: નેટ બંધ" switch simulates offline; submitted attendance and homework go to an "મોકલવાનું બાકી (૨)" outbox chip, and flush with a ripple when switched back. Uses real `online`/`offline` events too.
- Impact 3 · Effort M · Wow: the principal dashboard shows "5-અ: ઑફલાઇન લીધી, ૧૧:૦૨ એ મળી".

### 3.2 Voice and Gujarati accessibility

**R1-06 · Gujarati typed in English letters (ગુજલિશ ઇનપુટ)**
- Role: parent, visitor. Problem: many parents type "hetvi bimar che" because the Gujarati keyboard is unfamiliar.
- Demo: free-text fields (leave note, parent message, enquiry message) get a "ગુજરાતીમાં ફેરવો" toggle with a rule-based transliterator (≈150 rules, offline) and a preview: "હેત્વી બીમાર છે". Editable before saving.
- Impact 4 · Effort M · Wow: type in English letters, see correct Gujarati appear.

**R1-07 · Picture-first leave and message (ચિત્ર મોડ)**
- Role: parent with low reading confidence. Problem: forms with labels are a barrier.
- Demo: a 3-step flow of large SVG pictograms: reason (sick child, family function, travel, other) → days (1/2/3 day tiles) → send. Each tile has a read-aloud label where a Gujarati voice exists. Creates the same `leaves` record as PAR-03.
- Impact 4 · Effort S · Wow: a leave request in 3 taps without reading a word.

**R1-08 · Amounts and dates spoken and written in words on parent screens**
- Role: parent. Problem: "₹2,130 due 15/01" is easy to misread.
- Demo: reuse `numToGujaratiWords()` from receipts on the parent fee card: "બે હજાર એકસો ત્રીસ રૂપિયા · પંદર જાન્યુઆરી સુધી". A tap reads it aloud.
- Impact 3 · Effort S · Wow: re-uses an existing helper for a new audience.

**R1-09 · Voice dictation for teacher remarks (progressive)**
- Role: teacher. Problem: typing Gujarati on a phone is slow.
- Demo: where the browser supports speech recognition with `gu-IN`, a mic button appears on remark and homework fields; otherwise hidden. Clearly marked "ઇન્ટરનેટ જરૂરી (બ્રાઉઝર સુવિધા)".
- Impact 3 · Effort S · Wow: speak a remark in Gujarati.

### 3.3 Teacher wellbeing and workload

**R1-10 · Fair duty roster generator (ફરજ પત્રક)**
- Role: principal, teacher. Problem: prayer, gate, recess and exam-invigilation duties land on the same few teachers.
- Demo: the principal lists duties per week; a greedy balancer assigns them by fewest duties so far, skipping teachers on leave and with a full period load; each teacher sees "આ અઠવાડિયે મારી ફરજ". A fairness bar shows the spread (min–max duties per teacher).
- Impact 4 · Effort M · Wow: "ન્યાયી વહેંચણી" bar goes green after one click.

**R1-11 · Gender-aware Gujarati remark bank (શેરો બેંક)** ★ top 8
- Role: teacher. Problem: 24–50 report-card remarks per term, written by hand, and HPC adds more.
- Demo: chips grouped by domain with templates such as `{નામ} આ સત્રમાં વધુ {m:આત્મવિશ્વાસુ બન્યો|f:આત્મવિશ્વાસુ બની} છે`, `{નામ} {m:દરરોજ સમયસર આવ્યો|f:દરરોજ સમયસર આવી} છે`, adjectives like `{m:હોશિયાર છોકરો|f:હોશિયાર છોકરી}` resolved by the student's gender; suggestions ordered by the grade trend; a "વર્ગ માટે સૂચવો" draft for the whole class with a variety rule.
- Impact 5 · Effort M · Wow: correct Gujarati agreement (આવ્યો / આવી) without the teacher thinking about it.

**R1-12 · Teacher quiet hours (સંદેશ સમય)** ★ top 8
- Role: teacher, parent, principal. Problem: after-hours messages and calls.
- Demo: the teacher sets hours (default 08:00–19:00, Sunday off). Parent notes written outside them are queued and the parent sees when they will be read; urgent matters go to the office. A "ડેમો સમય" chip lets the demo jump to 21:30.
- Impact 4 · Effort S · Wow: a polite Gujarati auto-message that protects the teacher without making the parent feel ignored.

**R1-13 · Homework load balancer (ગૃહકાર્ય ભાર)**
- Role: teacher, student, parent. Problem: five subjects all give homework for the same night, or homework clashes with a unit test.
- Demo: when posting homework, the teacher sees a 7-day strip for the class: number of items per day and test days; a soft warning at 3+ items. The parent dashboard shows "આજનો ભાર: હળવો / મધ્યમ / ભારે" in words and dots.
- Impact 3 · Effort S · Wow: the strip fills as you choose a due date.

**R1-14 · Parents' thank-you wall (આભાર પત્ર)**
- Role: parent, teacher, principal. Problem: teachers hear mostly complaints.
- Demo: a parent sends a short thank-you (max 200 characters, preset starters). The principal approves; it appears on the teacher's own portal and, if the teacher agrees, as a line on the public profile. No ratings and no counts.
- Impact 3 · Effort S · Wow: a hand-written-style card with the kolam corner on the teacher's home.

### 3.4 Safety

**R1-15 · Authorised pickup list and early gate pass (પિક-અપ પાસ)** ★ top 8
- Role: parent, teacher, clerk (gate), principal. Problem: early pickups are verbal; "the uncle came" is accepted on trust.
- Demo: the parent registers up to 3 authorised people; early pickups need a request, teacher approval and a one-day 4-digit code checked at the gate screen; handover is logged and the parent gets a demo SMS.
- Impact 5 · Effort M · Wow: the gate screen turns green with the child's name and the person's relation.

**R1-16 · Digital visitor slip (મુલાકાતી નોંધ)**
- Role: clerk, principal. Problem: a paper visitor register no one reads.
- Demo: name, purpose (fee, admission, meeting, vendor), whom to meet, in/out time; prints a tiny slip with a time-stamped number; the principal sees "હાલ કેમ્પસમાં: ૩ મુલાકાતી". Phone stored as last 4 digits only.
- Impact 3 · Effort S · Wow: a live "on campus now" count.

**R1-17 · Early closure and weather alert with class check-off (વહેલી છુટ્ટી)**
- Role: principal, teacher, parent. Problem: sudden rain or heat-wave closures in north Gujarat; teachers don't know which children have been collected.
- Demo: the principal triggers a template ("ભારે વરસાદને કારણે શાળા ૧૨:૩૦ વાગ્યે છૂટશે"); parents get an instant item with "સમજાયું ✓"; each class teacher gets a checklist "ઘરે ગયા / રાહ જુએ છે" until all are done. Seasonal heat advisory (water breaks) appears automatically in April–May.
- Impact 4 · Effort M · Wow: the principal's tile counts down "રાહ જુએ છે: ૧૪ → ૦".

### 3.5 Inclusion

**R1-18 · સહાય યોજના: classroom support plan for a child with special needs** ★ top 8
- Role: teacher, principal, parent. Problem: accommodations (front seat, extra time, oral answers) live in one teacher's head and vanish with a substitute.
- Demo: the class teacher records needs (described as difficulties, no diagnosis required) and accommodations; the parent consents; accommodations show up where they matter (marks grid icon, exam extra time, substitute note). Hidden from other students, clerk and trustee.
- Impact 5 · Effort M · Wow: a substitute teacher opens 5-અ and sees "ધ્યાન રાખો: ૧ બાળક આગળની બેઠક" with no label.

**R1-19 · RTE dignity rules (no visible label)**
- Role: all. Problem: RTE children can be singled out ("free-ship" seen by peers or teachers).
- Demo: RTE status is visible only to the clerk, principal, trustee (aggregate) and the family; teacher lists, student screens, homework and marks never show it. The parent fee screen says "આપની ફી માફ છે (RTE)" privately. QA check: the string "RTE" never renders in teacher or student routes.
- Impact 4 · Effort S · Wow: invisible by design, and the QA test proves it.

**R1-20 · RTE attendance evidence pack (ડેમો)**
- Role: clerk, trustee. Problem: reimbursement can depend on the RTE child's attendance and records; schools scramble at claim time.
- Demo: per RTE student, a printable monthly attendance summary and a combined table "ready to copy" (ASCII digits, CSV) labelled "ડેમો · સરકારી પોર્ટલ સાથે જોડાયેલું નથી". Feeds the existing CLK-11 claim card with "પુરાવા તૈયાર ✓".
- Impact 4 · Effort S · Wow: a claim pack generated in one tap.

**R1-21 · Verifiable receipts (પાવતી ચકાસો)** ★ top 8 (trust, listed here because it protects low-income families most)
- Role: parent, clerk, trustee, visitor. Problem: lost or disputed cash receipts; fear of fake receipts.
- Demo: each receipt carries a 6-character check code derived from the receipt number, amount and date; a public "પાવતી ચકાસો" page validates it against the store and shows valid, cancelled or not found.
- Impact 4 · Effort S · Wow: "✓ માન્ય પાવતી (ડેમો)" in green after typing the code.

**R1-22 · Uniform and book share cupboard (વહેંચણી કબાટ)**
- Role: parent, clerk. Problem: families buy new uniforms and guides every year; some can't.
- Demo: parents offer outgrown items (type, size, condition); other parents request privately; the clerk marks handed over. Requester names are visible only to the clerk. Public counter "આ વર્ષે ૮૬ વસ્તુઓ ફરી વપરાઈ" (fictional seed).
- Impact 3 · Effort S · Wow: a circular-economy counter on the public home page.

### 3.6 Environment and community (local Visnagar context, kept generic)

**R1-23 · Paper-saved meter (કાગળ બચત)**
- Role: trustee, public. Problem: the trust wants a visible benefit of going digital.
- Demo: every digital notice × recipients, receipt and certificate print avoided adds to sheets saved (conversion stated as an estimate); shown as sheets and "≈ વૃક્ષ" on the trustee dashboard and the public About page.
- Impact 3 · Effort S · Wow: a quiet leaf counter that grows after each notice.

**R1-24 · One child, one plant (એક બાળ, એક છોડ)**
- Role: student, parent, teacher. Problem: plantation drives where no one follows up.
- Demo: each student is linked to a campus sapling (SVG plot map of the school yard); monthly check by the class with a 3-state status (ઉગે છે / સંભાળ જોઈએ / સરસ). Student sees their plant drawn growing in stages.
- Impact 3 · Effort M · Wow: the line-art plant grows a leaf each month.

**R1-25 · Parent guest teacher (વાલી મહેમાન શિક્ષક)**
- Role: parent, teacher. Problem: rich local know-how (dairy, farming, tailoring, small industry) is never brought into class.
- Demo: parents offer a 20-minute talk with a topic and preferred days; the teacher maps it to an EVS chapter and books it; it appears in the class calendar.
- Impact 3 · Effort S · Wow: EVS chapter "આપણો ખોરાક" shows "વાલી વક્તા: ડેરી (કાલ્પનિક)".

**R1-26 · આપણું ગામ, આપણો વિસ્તાર local learning cards**
- Role: student, teacher. Problem: EVS stays abstract.
- Demo: 12 offline cards linked to EVS topics with generic local themes (the town market yard, a village pond, the railway station, local metal-utensil craft, a dairy collection centre), each with a "ઘરે પૂછો" question for the family. No real businesses or people.
- Impact 2 · Effort S · Wow: homework that starts a conversation at home.

### 3.7 Analytics for trustees

**R1-27 · Cash-flow forecast and what-if (આવક અંદાજ)** ★ top 8
- Role: trustee, principal. Problem: the trust meets monthly with last month's figures and no view of the months ahead.
- Demo: month-by-month expected fee inflow (from unpaid instalments × historical collection lag) against a seeded monthly expense line, with sliders for next year's fee change, enrolment change and RTE reimbursement timing.
- Impact 4 · Effort M · Wow: moving a slider shows the "tight month" warning moving.

**R1-28 · Retention funnel and leaving reasons (શાળા કેમ છોડી?)**
- Role: trustee, principal. Problem: the trust doesn't know why families leave.
- Demo: LC issue (CLK-07) gets a required reason code (relocation, distance, fees, English-medium switch, other); a cohort funnel Std 1 → 8 (seeded 5-year aggregates) and a reasons bar. Aggregates only, no names.
- Impact 4 · Effort S · Wow: "English માધ્યમ તરફ" bar is a board-meeting conversation starter.

**R1-29 · Catchment map from enquiries (ગામવાર પૂછપરછ)**
- Role: trustee, clerk. Problem: van zones and outreach are guessed.
- Demo: enquiries and students grouped by village/area on the existing hand-drawn SVG map as sized dots; van zone rings A/B; conversion % per area.
- Impact 3 · Effort M · Wow: the dots appear on the same sketch-map used on the contact page.

### 3.8 Gamification that is not childish

**R1-30 · Class banyan (વર્ગનો વડલો): a collective goal, never a ranking**
- Role: student, teacher. Problem: individual leaderboards shame weaker children.
- Demo: a class-level SVG banyan gains aerial roots and leaves as the class reaches weekly goals (attendance ≥ 90%, homework completion ≥ 80%). No individual names. A "આ અઠવાડિયે વર્ગે કર્યું" line.
- Impact 3 · Effort S · Wow: the tree changes on Saturday with a gentle draw-in.

**R1-31 · Skill map (કૌશલ નકશો) instead of points**
- Role: student, parent. Problem: stars measure activity, not mastery.
- Demo: a grid of skills (tables 2–20, Gujarati conjuncts, map reading…) that fill as mastery is shown in practice games (3 correct runs over 2 days); parents see "હેતવીએ ૧૨ ના ઘડિયા પાકા કર્યા".
- Impact 3 · Effort M · Wow: a mastery map that reads like a progress card, not a game.

### 3.9 AI-free smart features (offline, in the browser)

**R1-32 · Spaced-repetition ઘડિયા (Leitner boxes)**
- Role: student. Problem: drill repeats what the child already knows.
- Demo: facts the child gets wrong come back sooner (5 boxes, stored per student in localStorage); "આજે ૮ મિનિટ" session cap; works offline.
- Impact 3 · Effort S · Wow: "તમે ૭×૮ હવે પાકું કર્યું" after the third correct day.

**R1-33 · Name consistency checker before certificates (નામ ચકાસણી)**
- Role: clerk, principal. Problem: a single matra mismatch (હેતવી / હેત્વી, ી / િ) between GR, enquiry and LC follows a child for life.
- Demo: before printing an LC or bonafide, compare the name in the GR, the enquiry and the ledger with a Gujarati-aware similarity (normalise matras, nukta, anusvara); warn "નામમાં તફાવત: GR 'હેતવી' · અરજી 'હેત્વી'" with "GR પ્રમાણે સુધારો". Also flags likely duplicate enquiries (same DOB + last-4 mobile + similar name).
- Impact 4 · Effort M · Wow: the system catches a matra a tired clerk would miss.

**Further smart helpers (shorter notes, all offline):** a counter change calculator and cash denomination tally at day close (clerk); a notice readability meter that flags long sentences and English jargon with simpler Gujarati suggestions (principal); an exam seating plan generator that mixes classes and respects support-plan seats (principal); a parent consent slip for trips with yes/no tracking (principal, parent). These are logged for round 2.

### 3.10 Idea scoreboard

| # | Idea | Primary role | Impact | Effort | Wow | Round-1 pick |
|---|---|---|---|---|---|---|
| R1-01 | આજનો સારાંશ daily digest | Parent, teacher | 5 | M | Bell 9 → 1 | ★1 |
| R1-02 | ડેટા બચત data-saver | All | 4 | S | Instant load, KB counter | ★2 |
| R1-03 | SMS-length preview | Principal | 3 | S | Segment counter | |
| R1-04 | Paper weekly sheet | Teacher | 4 | S | Includes non-digital families | Stretch of ★1 |
| R1-05 | Offline outbox (simulated) | Teacher | 3 | M | Delayed sync ripple | |
| R1-06 | Gujlish input | Parent | 4 | M | English letters → Gujarati | Round 2 |
| R1-07 | Picture-first leave | Parent | 4 | S | 3 taps, no reading | Round 2 |
| R1-08 | Amounts in words on parent screen | Parent | 3 | S | Reuse helper | Quick win |
| R1-09 | Voice dictation (progressive) | Teacher | 3 | S | Speak a remark | |
| R1-10 | Fair duty roster | Principal | 4 | M | Fairness bar | Round 2 |
| R1-11 | Gender-aware remark bank | Teacher | 5 | M | Correct agreement | ★5 |
| R1-12 | Teacher quiet hours | Teacher | 4 | S | Polite auto-message | ★6 |
| R1-13 | Homework load balancer | Teacher | 3 | S | 7-day strip | |
| R1-14 | Thank-you wall | Teacher | 3 | S | Kolam card | |
| R1-15 | Authorised pickup and gate pass | Parent, clerk | 5 | M | Green gate screen | ★3 |
| R1-16 | Visitor slip | Clerk | 3 | S | On-campus count | |
| R1-17 | Early closure check-off | Principal | 4 | M | Countdown to 0 | Round 2 |
| R1-18 | સહાય યોજના support plan | Teacher | 5 | M | Label-free substitute note | ★4 |
| R1-19 | RTE dignity rules | All | 4 | S | Invisible by design | Quick win (QA rule) |
| R1-20 | RTE evidence pack (ડેમો) | Clerk | 4 | S | One-tap pack | Round 2 |
| R1-21 | Verifiable receipts | Parent, clerk | 4 | S | Green "valid" | ★7 |
| R1-22 | Share cupboard | Parent | 3 | S | Reuse counter | |
| R1-23 | Paper-saved meter | Trustee | 3 | S | Leaf counter | |
| R1-24 | One child, one plant | Student | 3 | M | Growing plant | |
| R1-25 | Parent guest teacher | Teacher | 3 | S | Local voices | |
| R1-26 | Local learning cards | Student | 2 | S | Ask-at-home | |
| R1-27 | Cash-flow forecast + what-if | Trustee | 4 | M | Moving tight month | ★8 |
| R1-28 | Retention funnel + reasons | Trustee | 4 | S | Reason bars | Round 2 |
| R1-29 | Catchment map | Trustee | 3 | M | Dots on sketch map | |
| R1-30 | Class banyan | Student | 3 | S | Weekly growth | |
| R1-31 | Skill map | Student | 3 | M | Mastery grid | |
| R1-32 | Spaced-repetition ઘડિયા | Student | 3 | S | "Now mastered" | |
| R1-33 | Name consistency checker | Clerk | 4 | M | Catches a matra | Round 2 |

**Selection logic.** Score = impact × effort weight (S = 3, M = 2, L = 1), then adjusted so the top 8 cover the required themes (noise, data, safety, inclusion, teacher wellbeing ×2, trust, trustee analytics) and each of parent, teacher, clerk and trustee gets at least one visible win. Two small quick wins (R1-08, R1-19) need no spec and can go in with any release.

### 3.11 Novelty check against 01, 02 and 03

| New idea | Closest existing item | Why it is new |
|---|---|---|
| R1-01 digest | SYS-04 bell, 02 X5 ripple, 02 R1 "my child today" | Those add signals; this **removes** them by batching, with notification preferences and a shareable single text |
| R1-02 data-saver | 02 X7 offline badge | X7 only shows a badge; this changes what loads |
| R1-04 paper sheet | NFR-07 print | Print exists for documents; nothing targets families without phones |
| R1-06/07 Gujlish, picture mode | 02 X1 transliteration (search only), X3 read-aloud | Input, not search; picture flow has no equivalent |
| R1-10 duty roster | 02 T4 substitute suggestion | Substitution covers absence; roster covers routine duties and fairness |
| R1-11 remark bank | 01 TEA-06 marks, PAR-08 teacher remark | Nothing helps *write* remarks |
| R1-12 quiet hours | PAR-09 one-way note | Adds time rules and escalation |
| R1-15 pickup | 02 R2 van tracker | Van tracker is transport; nothing covers handover |
| R1-18 support plan | none | New |
| R1-19/20 RTE dignity, evidence | CLK-11 register | Adds visibility rules and claim evidence |
| R1-21 receipt check | CLK-04 receipt, "નકલ" stamp | Adds third-party verification |
| R1-27 forecast | TRU-01 dashboard (actuals) | Forward-looking and interactive |
| R1-28 funnel | TRU-04 enrolment trend | Adds cohorts and leaving reasons |
| R1-30/31 banyan, skill map | STU-03 stars (individual) | Collective and mastery-based instead of points |
| R1-32 spaced repetition | 02 S1 ઘડિયા game | Adaptive scheduling, not a fixed quiz |
| R1-33 name checker | CLK-07 certificates | Adds validation before printing |

---

## 4. Top 8 for v1.1: implementation-ready specs

Conventions for all eight: Gujarati-first labels; Gujarati numerals at render via `gu()`; every write appends to `log`; dates as local ISO; every new store key is added to the seed and survives "reset demo data"; no new external requests; every simulation shows a `demo-chip`; `meta.version` bumps to 2 with a migration that adds the new keys (re-seed is acceptable, per §5.4 of 01).

### 4.1 આજનો સારાંશ: daily digest and notification preferences (R1-01)

**User flow**
1. Parent opens the dashboard → a card "આજનો સારાંશ · ૯ ડિસેમ્બર" sits above the existing child card.
2. The card shows 3–6 short lines generated from today's data, in fixed order: attendance today → homework due tomorrow → new notices since yesterday (titles only, max 3, "+૨ વધુ") → fee due within 7 days → leave decision today → teacher's reply today. Lines with nothing to say are omitted; if everything is empty: "આજે કોઈ નવી વાત નથી.".
3. Buttons: "WhatsApp પર મોકલો" (`https://wa.me/?text=` + encoded digest, no number), "કોપી કરો", "સાંભળો" (only if the v1.1 read-aloud found a `gu-IN` voice).
4. Settings link "સૂચના પસંદગી": radio "દરેક વાત તરત" / "જરૂરી તરત, બાકી સાંજે સારાંશમાં" (default for new parents in the demo: the second) and a digest time (17:00 / 18:00 / 19:00 / 20:00).
5. With "summary" on, non-urgent notifications (homework, general notices, fee reminders) are created with `batched: true`: they don't raise the bell count; the bell shows one entry "આજનો સારાંશ તૈયાર" once the digest time has passed (computed on render, no timers needed). Urgent kinds (absence, leave decision, emergency notice, gate pass) behave as today.
6. Teacher side: in the teacher portal "આજનો વર્ગ સંદેશ" card on the home tab composes one class-group message (today's homework for 5-અ, class notices, tomorrow's timetable change if any) with copy/WhatsApp buttons and the SMS-segment count (R1-03 logic, display only).
7. Stretch (R1-04): a "કાગળ પત્રક છાપો" link on the teacher card prints weekly A6 slips for students the teacher has flagged `paperDigest: true`.

**Data**
- `prefs.notify[userId] = {mode: "instant" | "digest", digestAt: "18:00"}`
- `notifications[]` gains `batched` (bool) and `urgent` (bool).
- `digests[] = {id: "DG-0001", userId, studentId, date, lines: [{kind, text}], text, sharedVia: null | "whatsapp" | "copy", sharedAt}`. A digest is generated lazily on first view per day and cached (one per user, child and date).
- Teacher: `students[].paperDigest` (bool, optional).

**UI placement**: parent home (top card), parent settings sheet from the role chip menu, teacher home tab, bell dropdown.

**Acceptance criteria**
1. With mode `digest`, posting homework for 5-અ does not increase the parent bell count before the digest time; after it, the bell shows exactly one digest entry.
2. Marking Hetvi absent still raises an instant bell item and demo SMS in either mode.
3. The digest text never exceeds 600 characters; notice titles beyond 3 collapse into "+N વધુ".
4. Generated twice on the same day, the digest returns the cached record (no duplicate `digests` rows).
5. The WhatsApp link contains no phone number (`wa.me/?text=` only); the copied text is plain Gujarati with Gujarati numerals.
6. Switching to "દરેક વાત તરત" restores v1 behaviour exactly.
7. With no data for the day, the card shows the empty-state line and no buttons except "સેટિંગ".
8. Screen-reader: the card is a `section` with a heading; lines are a list.

### 4.2 ડેટા બચત: data-saver (R1-02)

**User flow**
1. On load, an inline head script reads `anandvan.session.dataSaver` (`"auto" | "on" | "off"`, default `auto`). In `auto` it checks `navigator.connection?.saveData === true` or `effectiveType` in `["slow-2g","2g"]`.
2. If active, the script **does not inject** the Google Fonts `<link>` (the font link must therefore be injected by this script rather than written statically) and sets `<html data-saver="on">`.
3. CSS under `[data-saver="on"]` hides the paper-grain overlay, kolam backgrounds, gallery illustrations (replaced by caption tiles), the hero draw-in (the finished static line-art is shown) and all non-essential transitions; functional SVGs (charts, maps, icons) stay.
4. Footer: "ડેટા બચત: આપોઆપ / ચાલુ / બંધ" as a 3-way segmented control, plus "આ પાનું ≈ NN KB". Changing it reloads the page once (with a toast after reload).
5. A small "ઑફલાઇન પણ ચાલે છે" chip appears when `navigator.onLine` is false (v2 item X7 pulled forward because it costs a few lines here).

**Data**: `session.dataSaver`; `session.bytesSavedEst` (number, increments by the estimated font + decoration weight on each page load in saver mode). The page weight is estimated from `performance.getEntriesByType("resource")` plus the document's transfer size where available; otherwise show "≈" with the static estimate.

**UI placement**: footer comfort controls, next to A−/A/A+ and ગુજ/EN.

**Acceptance criteria**
1. **No colour, background or layout token changes** between saver on and off (QA compares computed `--paper`, `--ink`, accents and body background: identical). This is not a theme.
2. With saver on, the network panel shows **zero** requests to fonts.googleapis.com / fonts.gstatic.com.
3. With saver on, no CSS animations or transitions run longer than 0.01 s (except the toast fade), and every screen is still fully usable.
4. In Chrome DevTools "Slow 3G" with saver on, the first content paints before 2 s on the home page (guideline).
5. `auto` turns saver on when `saveData` is emulated; `off` overrides it.
6. No horizontal scroll at 360px with system Gujarati fonts at A+.
7. Storage failure leaves the page in `auto` with no console error.

### 4.3 Authorised pickup and early gate pass (R1-15)

**User flow**
1. **Parent → "સુરક્ષિત પિક-અપ"** tab: list of authorised people (the parents are implicit). "ઉમેરો" asks name, relation (મામા / કાકા / દાદા / દાદી / પડોશી / અન્ય), and a description note (e.g. "ભૂરી બાઈક"); max 3 active. A new person is `pending` until the class teacher confirms (teacher gets a bell item).
2. **Parent → "વહેલી રજા પાસ"**: date (today or tomorrow), time window (start time + 30 min), person (from the confirmed list or "હું પોતે"), reason (દવાખાને / પ્રસંગ / અન્ય + note). Status `requested`.
3. **Teacher** approves or rejects (comment required for reject). On approve, the system generates a **4-digit one-time code** (`crypto.getRandomValues`), valid only on that date and within the window ±30 min. Parent sees the code large, with "ગેટ પર આ નંબર કહો" and a demo SMS with the code.
4. **Clerk → "ગેટ પાસ"** screen (works as the gate desk): enter code (Gujarati or ASCII digits) → card shows child name, class, photo-placeholder initials, person name and relation and the note; buttons "સોંપ્યું ✓" or "ઓળખ મેળ નથી". Handover sets status `handed_over`, logs time and actor, sends the parent a demo SMS "હેતવીને ૧૨:૧૦ વાગ્યે શ્રી … (મામા)ને સોંપી – આનંદવન શાળા (ડેમો)", and annotates today's attendance for the child as "વહેલી રજા" (attendance char stays `P`; annotation in a separate field).
5. Wrong code: "કોડ માન્ય નથી". After 3 wrong attempts on the same date from the gate screen, the screen locks for 2 minutes and the principal gets an urgent bell item.
6. Passes not used by the end of the window become `expired` (computed on render).
7. Principal sees "આજે વહેલી રજા: ૨ · સોંપ્યા: ૧" on the dashboard and the full log in the activity log.

**Data**
- `pickupPersons[studentId] = [{id: "PP-0001", name, relation, note, status: "pending" | "active" | "removed", addedAt, confirmedBy, confirmedAt}]`
- `gatePasses[] = {id: "GP-0001", studentId, date, from, to, personId | "parent", reason, note, status: "requested" | "approved" | "rejected" | "handed_over" | "expired", code (ASCII, 4 digits), decidedBy, decidedAt, comment, handedAt, handedBy, attempts: []}`
- `gateAttempts[] = {at, codeTried (masked "••3•"), ok}` (for lock-out)
- `attendanceNotes[sectionId][date][roll] = "early_pickup"`
- Seed: Hetvi has 1 active person ("ભરતભાઈ (કાલ્પનિક) – મામા") and 1 past `handed_over` pass.

**UI placement**: parent tab "સુરક્ષા" (bottom nav overflow), teacher approvals list (merged with leave approvals, filter chip "પાસ"), clerk tab "ગેટ પાસ", principal dashboard tile.

**Acceptance criteria**
1. A code works only for its date and window; the same code used twice shows "પહેલેથી સોંપેલ – ૧૨:૧૦".
2. A person in `pending` status cannot be chosen for a pass.
3. Codes are unique among passes active on the same date.
4. The gate screen never shows the parent's phone number; it shows only name, class, initials, person and relation.
5. Three wrong codes lock the screen for 2 minutes and notify the principal; the lock survives a role switch but not a demo reset.
6. A handover produces exactly one demo SMS and one log line.
7. A "ડેમો: ખરેખર ઉપયોગમાં ફોટો ઓળખ જરૂરી" note is visible on the gate screen.
8. Keyboard-only: code entry, submit and handover all work with Enter.

### 4.4 સહાય યોજના: classroom support plan (R1-18)

**User flow**
1. **Teacher → class register → student → "સહાય યોજના બનાવો"** (class teacher of that section, or principal).
2. Step 1, difficulties (checkboxes, no diagnosis needed): જોવામાં, સાંભળવામાં, વાંચવા-લખવામાં, ધ્યાન રાખવામાં, હલનચલનમાં, બોલવામાં, અન્ય (text). Optional field "નિષ્ણાતનો અહેવાલ છે?" yes/no only (no document upload).
3. Step 2, accommodations (checkboxes): આગળની બેઠક · પરીક્ષામાં વધારાનો સમય (૨૫% / ૫૦%) · મોટા અક્ષરનું પ્રશ્નપત્ર · મૌખિક જવાબ · લેખનિક (scribe) · વચ્ચે આરામ · ટૂંકું ગૃહકાર્ય · અન્ય.
4. Step 3, notes for substitutes (max 200 characters) and review date (default +90 days).
5. Save → status `awaiting_consent`; the parent gets a bell item; parent views the plan in plain words and taps "સંમતિ આપું છું" or "શિક્ષક સાથે વાત કરવી છે" (creates a PAR-09 note). Consent sets `active`.
6. Effects when `active`:
   - TEA-06 marks grid: a small "સ" icon by the name with a tooltip listing accommodations.
   - Exam timetable / any printed exam list: "વધારાનો સમય: +૩૦ મિનિટ" against the student.
   - Homework post: if "ટૂંકું ગૃહકાર્ય" is on, the teacher sees an optional "ટૂંકું રૂપ" field; the student and parent see that version.
   - Substitute / any other teacher opening the class: a banner "ધ્યાન રાખો: N બાળકો માટે સહાય યોજના" with the substitute notes, names visible to teachers only.
7. Review date passed → teacher bell "સહાય યોજના સમીક્ષા બાકી".

**Data**
- `supportPlans[] = {id: "SP-0001", studentId, difficulties: [], otherText, hasReport: bool|null, accommodations: [{key, value}], subNote, reviewOn, status: "draft" | "awaiting_consent" | "active" | "closed", createdBy, createdAt, consentAt, history: [{status, at, by}]}`
- `homework[].shortVersion` (optional text)
- Seed: one 5-અ student (not Hetvi) with reading-writing difficulty, accommodations front seat + 25% extra time, `active`.

**Visibility rules (must)**
- Visible: that student's teachers, the principal, the linked parent.
- Not visible: other parents, students (including the child's own student portal, which shows only the effects, e.g. a shorter homework), clerk, trustee. The trustee sees only an aggregate count "સહાય યોજના સક્રિય: ૩" in the enrolment view.

**Acceptance criteria**
1. The words for difficulties never appear on student routes, clerk routes, trustee routes, printed report cards or the public site (QA greps the rendered DOM per route).
2. No plan becomes `active` without parent consent; until then no effects appear.
3. The marks grid icon and the exam extra-time note appear for active plans only.
4. A short homework version is shown to that student and parent only; others see the normal version.
5. Closing a plan removes all effects immediately; history is kept.
6. The form works at 360px and with the keyboard; every checkbox has a label.

### 4.5 Gender-aware Gujarati remark bank (R1-11)

**User flow**
1. **Teacher → ગુણ ભરો → "શેરા"** sub-tab for the selected exam: a table of students with a remark field each (max 200 characters).
2. Focusing a field shows chips in 4 groups: અભ્યાસ, વર્તન, પ્રગતિ, સૂચન. Chips are ordered by rules: grade trend up from UT1 → SEM1 puts "પ્રગતિ" first; grade C2 or below puts supportive "સૂચન" first; attendance below 75% adds an attendance chip.
3. Tapping a chip inserts the resolved text (name and gender forms filled in) at the cursor; the teacher edits freely.
4. "વર્ગ માટે સૂચવો" fills empty fields with a draft (2 chips per student), marked "ડ્રાફ્ટ" until the teacher taps "બરાબર" per row or "બધા બરાબર". Variety rule: the same full sentence is not used for more than 3 students in one class; the generator rotates equivalent templates.
5. "મારો શેરો ઉમેરો" saves a teacher's own template to the bank (with the template syntax helper shown in plain words: "છોકરા/છોકરી માટે જુદો શબ્દ હોય તો બંને લખો").
6. Saved remarks appear on PAR-08 and the printed report card.

**Template syntax**: `{નામ}` → first name; `{m:…|f:…}` → choose by `students[].gender`; `{વિષય}` → strongest subject by grade. Example seed templates (≥ 30 in total):
- `{નામ} આ સત્રમાં વધુ {m:આત્મવિશ્વાસુ બન્યો|f:આત્મવિશ્વાસુ બની} છે.`
- `{નામ}એ {વિષય}માં સરસ પ્રગતિ કરી છે.`
- `{નામ} {m:સમયસર આવ્યો|f:સમયસર આવી} છે અને ગૃહકાર્ય પૂર્ણ કરે છે.`
- `{નામ} {m:શાંત અને મદદરૂપ છોકરો|f:શાંત અને મદદરૂપ છોકરી} છે.`
- `ઘરે રોજ ૧૫ મિનિટ વાંચન કરાવશો તો {નામ}ને ઘણો લાભ થશે.`

**Data**
- `remarkBank[] = {id: "RB-001", group: "study" | "conduct" | "progress" | "advice", text (template), when: {trend?: "up" | "down", maxGrade?, minGrade?, lowAttendance?: bool}, by: "seed" | staffId}`
- `marks[sectionId][examId].remarks = {studentId: {text, draft: bool, at, by}}`

**UI placement**: teacher marks tab (new sub-tab), parent results view (read-only), report-card print.

**Acceptance criteria**
1. For a male and a female student, every seeded template resolves to grammatical Gujarati with the right forms (QA checks 5 sample templates × 2 genders against expected strings in the spec appendix the developer writes into the seed).
2. No unresolved `{…}` tokens can be saved (validation message "શેરામાં અધૂરો શબ્દ છે").
3. "વર્ગ માટે સૂચવો" fills only empty fields, never overwrites a teacher's text, and respects the 3-repeat cap.
4. Drafts are not shown to parents until confirmed.
5. Works offline; no network call; chips are buttons reachable by Tab.
6. Remarks never mention RTE status or support-plan difficulties (generator excludes them; QA checks).

### 4.6 Teacher quiet hours (R1-12)

**User flow**
1. **Teacher → profile menu → "સંદેશ સમય"**: start and end time (default 08:00–19:00), days off (default Sunday), toggle "રજાના દિવસે પણ બંધ".
2. **Parent → શિક્ષકને સંદેશ** (PAR-09) outside those hours: an info box before sending: "નયનાબેન આ સંદેશ સવારે ૮:૦૦ પછી જોશે. તાત્કાલિક બાબત હોય તો શાળા કચેરી: ૯૦૦૦૦ ૦૦૧૭૮ (ડેમો)". A category choice "તાત્કાલિક (આરોગ્ય/સલામતી)" routes the note to the principal and clerk inbox instead, instantly.
3. Normal notes are stored with `deliverAt` = next start time; they appear in the teacher's inbox and bell only when `now ≥ deliverAt` (checked on render).
4. A "ડેમો સમય" chip in the demo bar lets the presenter set a fake clock (e.g. 21:30, then 08:05) for the whole app; it is clearly labelled and resets on reload.
5. The principal sees, per teacher, a count "સમય બહાર આવેલા સંદેશ (આ મહિને)" in the staff tab, as a wellbeing signal, never the content.
6. Teacher's own bell suppresses non-urgent items outside hours (they wait, like the parent's digest).

**Data**
- `staffPrefs[staffId] = {quiet: {from: "19:00", to: "08:00", daysOff: [0], holidays: true}}`
- `messages[]` gains `category: "normal" | "urgent"`, `deliverAt`, `routedTo` (`"teacher"` or `"office"`)
- `session.demoClock` (ISO or null, not persisted beyond the session key)

**UI placement**: teacher profile sheet, parent message form, principal staff tab, demo bar.

**Acceptance criteria**
1. At demo time 21:30 a parent note is not visible in the teacher inbox; at 08:05 the next day it is, with the original time shown.
2. An "urgent" note at 21:30 appears immediately in the principal and clerk inboxes and never in the teacher's queue.
3. The info box shows the correct next start time, including skipping Sunday.
4. Changing quiet hours re-computes `deliverAt` for not-yet-delivered notes.
5. The principal view shows counts only, no message text.
6. The demo clock affects every "today" computation consistently (attendance lock, digest time, gate-pass windows) and shows a visible "ડેમો સમય ૨૧:૩૦" chip while active.

### 4.7 Verifiable receipts (R1-21)

**User flow**
1. Every receipt (online or counter, new and seeded 5-અ rows) shows "ચકાસણી કોડ: 7K2QXM" under the receipt number and on the print.
2. Public page **"પાવતી ચકાસો"** (`#/verify`, linked from the footer and the parent receipts screen): inputs receipt number (accepts `AVR/2026-27/0457`, `0457` or Gujarati digits) and the check code (case-insensitive).
3. Results: "✓ માન્ય પાવતી (ડેમો) · ₹૨,૧૩૦ · ૦૯/૧૨/૨૦૨૬ · ધો. ૫-અ" (no student name shown publicly; only standard and first initial "હે. પ."), or "⚠ આ પાવતી રદ થઈ છે (કારણ: …)", or "✗ પાવતી મળી નથી". A note: "ડેમો: ચકાસણી ફક્ત આ બ્રાઉઝરના ડેટા સામે થાય છે."
4. Clerk day book (CLK-05) shows codes; reprint keeps the same code with the "નકલ" stamp.

**Algorithm (offline, deterministic)**: `code = base32(fnv1a32(receiptNo + "|" + amountPaise + "|" + yyyy-mm-dd + "|" + SCHOOL_SALT)).slice(0, 6)` using a Crockford alphabet without 0/O/1/I. `SCHOOL_SALT` is a constant in the code (demo only; the spec notes a real system would sign server-side).

**Data**: `payments[].check` (stored at creation; recomputed and compared on verify to detect edited records → "⚠ રેકોર્ડમાં ફેરફાર જણાય છે").

**Acceptance criteria**
1. Every payment row has a 6-character code; codes are unique across seeded and new receipts.
2. Changing the amount in storage (QA edits localStorage) makes verification show the tamper warning.
3. A cancelled receipt verifies as cancelled with the reason.
4. Wrong code or unknown receipt shows the same "મળી નથી" message (no hint which part was wrong), consistent with PUB-06.
5. The public result never shows the full student name, GR or phone.
6. The code prints legibly in the A5 receipt layout and within the watermark area.

### 4.8 Trustee cash-flow forecast and what-if (R1-27)

**User flow**
1. **Trustee → "આવક અંદાજ (ડેમો)"** tab: a 12-month bar chart (current month → +11) of expected fee inflow, stacked as "નક્કી" (already paid ahead) and "અપેક્ષિત" (forecast), with a line for monthly expenses (seeded) and an RTE-reimbursement marker in the expected month.
2. Below, a table per month: expected inflow, expense, net, cumulative balance from a seeded opening balance. A month where cumulative balance dips below a seeded reserve (₹૩,૦૦,૦૦૦) gets "ધ્યાન: તંગ મહિનો" in words and a hatched bar (not colour alone).
3. Sliders (with numeric inputs for accessibility): next year's tuition change (−10% to +15%, note "FRC મંજૂરી જરૂરી – ડેમો"), next year's enrolment change (−15% to +15%), RTE reimbursement delay (0–12 months), collection speed (slow / usual / fast). The chart and table recompute live.
4. "મીટિંગ માટે છાપો" prints the chart and table on one A4 with assumptions listed and the ડેમો watermark.
5. Principal sees the same view read-only.

**Model (explainable, shown under "આ અંદાજ કેવી રીતે?")**
- For each unpaid instalment (detailed students and section aggregates), spread its amount by the collection-lag curve: usual = 55% in the due month, 25% next month, 12% the month after, 8% never in the year. Slow and fast shift these weights (documented in the seed).
- Next academic year (from June): students × (1 + enrolment change) × fee per head × (1 + tuition change), excluding RTE seats, then the same curve on the 15 Jun / 15 Oct / 15 Jan schedule.
- RTE reimbursement: seeded expected amount placed in the seeded month + delay.
- Expenses: `trustBudget.monthlyExpense` (fictional, salaries dominate) with a June uniform/book spike and an annual-day spike.

**Data**
- `trustBudget = {openingBalance, reserve, monthlyExpense: {"2026-12": n, …}, curve: {slow: [], usual: [], fast: []}, rteExpected: {amount, month}}` (all fictional, labelled ડેમો)
- `session.forecastWhatIf = {tuitionPct, enrolPct, rteDelay, speed}` (per viewer, not shared)

**Acceptance criteria**
1. With sliders at 0/0/0/usual, the sum of forecast inflow for the current year's remaining months equals the outstanding amount × (1 − "never" share) within ₹1 rounding.
2. Recording a payment (WF-5) moves that amount from "અપેક્ષિત" to "નક્કી" without reload.
3. RTE students contribute ₹0 fee inflow in every scenario.
4. Moving the RTE delay slider moves the reimbursement marker and can create or clear a tight month.
5. Every number is shown in Gujarati digits with Indian grouping; the print fits one A4 page.
6. The view states "અંદાજ છે, હિસાબ નથી" and lists all assumptions.
7. Chart is an inline SVG with a text table alternative; tight months are marked by pattern and word, not colour alone.

---

## 5. Competitive positioning one-pager

**For** a Gujarati-medium private school in a tier-2/3 town, its parents and its trust,
**Anandvan's portal is** the calm, Gujarati-first school system that works on any phone,
**unlike** national ERP suites, parent-messaging apps, payment apps and government platforms,
**because** it is designed around a shared phone, a busy teacher and a trust that wants facts, and it does fewer things, more clearly.

### Why a parent would choose it
| What parents feel today | What they get here |
|---|---|
| "I miss the one notice that matters in 300 group messages." | **One daily summary** in simple Gujarati; only absence, leave decisions and emergencies interrupt. |
| "The app eats my data and my phone's storage." | A web page, no install, **data-saver** with system fonts; works offline after the first load. |
| "Apps are in English." | Everything, including receipts and teacher remarks, in **correct Gujarati**; numbers in Gujarati digits and in words. |
| "Who is collecting my child?" | **Authorised pickup list and one-time gate codes**, with a handover SMS (ડેમો). |
| "Was my cash receipt real?" | Every receipt carries a **check code** anyone can verify. |
| "My child needs a little extra help." | A **private support plan** that follows the child to every teacher, with parent consent, and never labels the child. |
| "We came through RTE; will my child be singled out?" | RTE status is **invisible** to classmates and teachers by design. |

### Why a trustee would choose it
| What trustees need | What they get here |
|---|---|
| Today's money, not last month's file | Live collections, dues, concessions and RTE reimbursement status. |
| A view of the months ahead | **Cash-flow forecast with what-if** for fee change, enrolment and reimbursement delay, printable for the મંડળ meeting. |
| Fewer staff hours lost to paperwork | One entry feeds receipts, certificates, UDISE+-ready tables and RTE evidence (ready to copy, ડેમો). |
| A reputation for care | Teacher quiet hours, fair duties and a thank-you wall: signals that retain good teachers. |
| Low running cost and low risk | One file, no server, no tracking, no children's data leaving the device in the demo. No per-student app licence pitch. |

### Our three sentences for a pitch
1. **"એક જ સંદેશ, સાચી ગુજરાતીમાં."** One clear message a day, in Gujarati a teacher would actually write.
2. **"કોઈ પણ ફોન પર, ઓછા ડેટામાં."** Any phone, little data, no install.
3. **"વિશ્વાસ દેખાય છે."** Trust you can see: verifiable receipts, safe pickup, protected teachers, private support for every child.

### What we deliberately don't do (and say so)
No push-notification storms, no in-app chat, no photo feeds, no "AI" that sends children's data away, no fee-financing upsell, no theme toggle, no claims of government integration.

---

## 6. Hand-off notes for the PM

- **Backlog proposal (v1.1, in order):** R1-02 data-saver (S) → R1-21 verifiable receipts (S) → R1-12 quiet hours (S, adds the demo clock that R1-01 and R1-15 reuse) → R1-01 daily digest (M) → R1-15 pickup and gate pass (M) → R1-11 remark bank (M) → R1-18 support plan (M) → R1-27 forecast (M, can slip to v1.2).
- **Quick wins with no spec needed:** R1-08 amounts in words on the parent fee card; R1-19 RTE dignity as a QA rule (the string "RTE" must not render on teacher or student routes).
- **QA additions:** the "no colour change" check for data-saver; DOM greps for RTE and support-plan wording on restricted routes; demo-clock scenarios for quiet hours, digest and gate passes.
- **Round 2 candidates:** R1-06 Gujlish input, R1-07 picture mode, R1-10 duty roster, R1-17 early closure, R1-20 RTE evidence pack, R1-28 retention funnel, R1-33 name checker, plus the consent slip and exam seating plan.
- **Open question for the user:** should the gate desk stay in the clerk portal, or should a minimal 8th "ગેટ / પટાવાળા" view be added? We assumed the clerk, to keep the 7 roles.

---

## Sources consulted (December 2026)

Market and vendor pages (read as marketing, not independent evidence):
- Top 10 school management software in India 2025 (vendor list): https://jupsoft.com/blog/top-10-school-management-software-in-india-2025
- School parent app and pricing claims (vendor): https://schoolites.com/school-parent-app ; https://schoolites.com/best-school-app-india
- Why Indian schools invest in parent-communication apps in 2026: https://edutinker.com/why-indian-schools-are-investing-in-parent-communication-apps-in-2026
- School management software features 2026: https://www.techimply.com/blog/school-management-software-features
- Parent-app reviews (notification complaints): https://play.google.com/store/apps/details?id=com.vawsum
- App sizes for teacher/learner apps: https://apps.apple.com/in/app/uolo-learn/id1627069461
- Gate pass and pickup: https://iisjaipur.org/iis/CIRCULAR/April_26/Circular%20to%20Parent%20for%20erp%20-modules%20-2026-27.pdf ; https://studybase.in/?p=10091 ; https://vedmarg.com/?p=21608 ; https://www.studiomatrx.org/guides/school-campus-access-control-india
- Ministry of Education, Guidelines on School Safety and Security (2021): https://dsel.education.gov.in/sites/default/files/update/guidelines_sss.pdf

Government platforms:
- DIKSHA mobile app features (offline, QR textbooks, languages): https://diksha.gov.in/help/getting-started/diksha-mobile-app/ ; https://diksha.gov.in/help/getting-started/diksha-mobile-app/app-feature.html
- Gujarat Vidya Samiksha Kendra: https://frontiertech.niti.gov.in/story/data-driven-classrooms-gujarats-vidya-samiksha-kendra-ushers-in-smart-governance-in-education ; https://english.gujaratsamachar.com/news/gujarat/vidya-samiksha-kendra-fails-to-track-teacher-absenteeism-in-gujarat
- Samagra Shiksha Gujarat annual report 2024-25: https://samagrashiksha.ssagujarat.org/ContentPageImages/Annual%20Report%202024-25%20English.pdf
- PARAKH Holistic Progress Card: https://parakh.ncert.gov.in/blog/hpc-foundational-stage ; https://cbseacademic.nic.in/web_material/Manuals/HPC_TeacherGuide.pdf
- PRASHAST disability-screening app (store listing): https://apps.apple.com/us/app/-/id6747700113

Parents, teachers and devices:
- Teacher technostress study (Cornell, 2021): https://www.news.cornell.edu/stories/2021/12/smartphone-use-contributes-teacher-technostress-india
- WhatsApp groups and teachers (Varanasi et al.): https://merama.github.io/files/Varanasi2021Tag.pdf
- Parent group anxiety (opinion): https://dailypioneer.com/opinion/how-school-groups-are-fueling-parenting-anxiety
- WhatsApp as classroom (principals on flooding): https://theprint.in/india/education/how-whatsapp-has-become-the-new-classroom-for-school-students/235443
- "Teaching through logins" data-entry burden (Dec 2025): https://news.careers360.com/school-teacher-data-entry-burden-udiseplus-midday-meal-diksha-attendance-nishtha-ullas-portal-apps-login-monitoring-education
- Bharat Survey for EdTech (BaSE) 2025 and Gujarat factsheet: https://www.edtechbase.centralsquarefoundation.org/BaSE%20Report%202025.pdf ; https://www.edtechbase.centralsquarefoundation.org/factsheets/Gujarat%20Factsheet.pdf ; https://www.centralsquarefoundation.org/articles/beyond-access-the-next-phase-of-edtech-and-ai-in-bharat

RTE reimbursement:
- Ahmedabad schools told to submit RTE details for reimbursement (attendance link, bank-detail delays): https://www.freepressjournal.in/education/private-schools-in-ahmedabad-warned-to-submit-rte-student-details-for-fee-reimbursement
- Reimbursement as a sector pain point (Indus Action): https://indusaction.org/wp-content/uploads/2026/02/BSR-Report_2023.pdf

Not verified and therefore not used in product copy: vendor ratings and school counts, exact app sizes on Android, any national rule mandating OTP pickup, and current Gujarat RTE reimbursement timelines. The SMS segment sizes (70 Unicode characters, 67 per part when split) are standard GSM/UCS-2 behaviour.
