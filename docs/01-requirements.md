# 01 · Requirements Spec: આનંદવન પ્રાથમિક શાળા (Anandvan Primary School) demo website and portal

Owner: Product Owner / BSA · Audience: developer, QA, innovators · Status: v1.0 for MVP build
Build target: `/home/user/anandvan-school/index.html` (single file, inline CSS and JS)

> **Everything is fictional.** The school, the trust, every person, phone number, donor and ID are invented for a demo. The footer on every page must say so (see NFR-10).

---

## 0. Context and key decisions

| Item | Decision |
|---|---|
| School | આનંદવન પ્રાથમિક શાળા, સ્ટેશન રોડ, વિસનગર, જિ. મહેસાણા, ગુજરાત. Founded ૧૯૭૮. Run by the trust આનંદવન કેળવણી મંડળ. |
| Type | **Private unaided, self-financed (ખાનગી બિન-અનુદાનિત / સ્વનિર્ભર), Gujarati medium, Gujarat State Board (GSEB) curriculum, GSSTB textbooks**, Balvatika to Std 8. This is why the school collects fees. It also decides which government programs apply (see §0.1). |
| Size | ૪૧૨ students, ૧૮ teachers (including the principal), ૧ clerk, ૧ peon |
| Sections | Balvatika (1 division, 38), Std 1–4 (1 division each: 44, 46, 48, 50), Std 5–8 (2 divisions each, અ/બ: 24+24, 24+24, 23+23, 22+22). Total ૪૧૨. 13 class teachers, 4 subject teachers (English, Hindi/Sanskrit, PT, drawing/computer) and the principal make 18. |
| Academic year | June to April. First term (પ્રથમ સત્ર) June to October, Diwali vacation, second term (દ્વિતીય સત્ર) November to April, summer vacation in May. The demo's "current year" is **૨૦૨૬-૨૭**; admissions open for **૨૦૨૭-૨૮**. |
| Timings (fictional) | Mon–Fri 10:30–17:00; Saturday morning school 7:30–11:30; Sunday holiday |
| Fees (fictional) | The full structure is in §0.2. In short: tuition in 3 installments, plus a one-time admission fee, an activity fee, an exam fee and an optional van fee. Show the note "FRC (ફી નિયમન સમિતિ, ગુજરાત) દ્વારા મંજૂર ફી – ડેમો" wherever fees appear. Do **not** quote FRC ceilings. RTE-quota students pay ₹0 (free-ship), and the state reimburses the school (tracked as a demo). |
| Theme | **One light theme only. No dark/light toggle and no automatic dark mode** (the user explicitly dislikes it). A text-size control (A− / A / A+) is allowed and is not a theme. |
| Demo "today" | Use the real browser date. Seed data is generated **relative to today**, so it always looks current. |

### 0.1 Accuracy notes on Gujarat and India programs (read before writing UI copy)

- **RTE Act 2009, Section 12(1)(c), 25% quota**: applies to private unaided (self-financed) schools at the entry class. In Gujarat, these seats are allotted through the state's **online RTE admission process (lottery)**, not by the school. The school's enquiry form must therefore show: "RTE ૨૫% હેઠળ ધોરણ ૧ પ્રવેશ માત્ર રાજ્ય સરકારની ઓનલાઈન પ્રક્રિયાથી થાય છે." The clerk can still record an RTE-allotted admission and flag it (`rte: true`).
- **RTE Section 13**: no capitation fee and **no screening procedure** (no test or interview of the child or the parents). The admission flow must not contain any "entrance test" step.
- **RTE Section 14**: a child may not be denied admission for lack of proof of age. A missing birth certificate is a "follow-up" item and must never block admission. **Aadhaar is optional** ("જો હોય તો").
- **Age rule for Std 1**: the child must have completed **6 years on 1 June** of the academic year (Gujarat rule effective from 2023-24, upheld by the Gujarat High Court). Balvatika is for the year before Std 1. For 2027-28: Balvatika is for children born 2 Jun 2021 to 1 Jun 2022; Std 1 is for children born 2 Jun 2020 to 1 Jun 2021. Std N needs age (5 + N) on 1 June.
- **GR register (જનરલ રજિસ્ટર)**: every admitted student gets a permanent GR number. It never changes and is never reused.
- **School Leaving Certificate (શાળા છોડ્યાનું પ્રમાણપત્ર / LC)**: the fields in §5.3 are the commonly used set. Formats vary slightly by district. Label the printout "નમૂનો (ડેમો)".
- **UDISE+**: applies to all recognised schools, private ones included. The school has an 11-digit UDISE code (use the fictional `24020000000`). Student records may carry a PEN (Permanent Education Number) and an APAAR ID (12-digit, optional). The demo offers only an "enrolment summary for UDISE+" export. It does **not** imitate the real portal.
- **PM POSHAN (mid-day meal) and any state snack scheme**: these cover government and government-aided schools. **Private unaided schools don't get them, so there is no mid-day meal module.** The only mention is an About/FAQ line: "બાળકો ઘરેથી ટિફિન લાવે છે; શાળામાં RO પીવાનું પાણી ઉપલબ્ધ છે." **Gunotsav** is the state's assessment program for government and aided schools. The UI must not claim the school is rated under it. Only the *grading style* is borrowed (see Assessment below).
- **NMMS**: open only to students of government, aided and local-body schools. **Students of this school are not eligible. Do not advertise NMMS.**
- **Mukhyamantri Gyan Sadhana Merit Scholarship (Gujarat, Std 8 exam)**: sources indicate that students admitted under RTE 12(1)(c) in self-financed schools who studied Std 1–8 can be eligible. This is not fully verified. At most, show a **Could**-priority info notice for Std 8 RTE students that says "વિગતો માટે સત્તાવાર જાહેરનામું જુઓ". Do not state amounts or dates.
- **Shala Praveshotsav** (June enrolment drive) and **Kanya Kelavani** are real state campaigns associated with government schools. They may appear only as neutral event names ("શાળા પ્રવેશોત્સવ" for the first-day welcome). Do not claim the school takes part officially.
- **Assessment**: the school follows the **GSEB curriculum**, with unit tests (એકમ કસોટી) and term-end exams (સત્રાંત પરીક્ષા). Grades use a **Gunotsav-style A1–E scale as an editable demo setting** (`settings.gradeBands`, edited by the principal in PRN-09). Defaults: A1 91–100, A2 81–90, B1 71–80, B2 61–70, C1 51–60, C2 41–50, D 33–40, E 0–32. Label it "ગ્રેડ પદ્ધતિ (ડેમો સેટિંગ)" and never call it official.

### 0.2 Fee structure 2026-27 (fictional; editable seed in `school.feeHeads`)

| Fee head (UI label) | Balvatika | Std 1–5 | Std 6–8 | When charged |
|---|---|---|---|---|
| Admission fee (પ્રવેશ ફી), one time | ₹500 | ₹500 | ₹500 | Only on new admission (CLK-02) |
| Tuition fee (શિક્ષણ ફી), per year | ₹5,400 | ₹6,600 | ₹7,800 | 3 installments: 40% by 15 Jun, 30% by 15 Oct, 30% by 15 Jan |
| Activity fee (પ્રવૃત્તિ ફી) | ₹400 | ₹600 | ₹600 | With installment 1 |
| Exam fee (પરીક્ષા ફી) | none | ₹300 | ₹400 | Split equally across installments 1 and 2 |
| School van (વાન ફી), **optional** | Zone A (≤ 3 km) ₹3,000 per year · Zone B (3–8 km) ₹4,500 per year | | | Split equally across the 3 installments, only for students with `van` set |

- **Example, Std 5 without van**: installment 1 = 2,640 + 600 + 150 = **₹3,390**; installment 2 = 1,980 + 150 = **₹2,130**; installment 3 = **₹1,980**; total **₹7,500**.
- **Concessions (ફી રાહત)** are set by the clerk and approved by the principal. Seeded types: sibling concession 10% of tuition for the second child, staff ward 50% of tuition, trust merit or need support (fixed ₹ amount, trustee-approved). A concession reduces only tuition, and the reason is stored.
- **RTE 12(1)(c) students (free-ship)**: these are 25% of the seats in the **entry class**, allotted only through the state's online lottery. In Gujarat the lottery currently admits to **Std 1**; keep the entry class configurable (`settings.rteEntryStd`, default 1, may be set to Balvatika). They are charged **₹0 for every school fee head**. If one opts into the van, flag it "ચકાસો" (verify) for the clerk; do not auto-charge. For each RTE student, the school claims a per-student amount from the state. Track this in `rteReimbursement` {year, students, claimedAmount, receivedAmount, status: `not_claimed` / `claimed` / `received`}, labelled "ડેમો". **Do not state the real per-child reimbursement rate.** Seed a fictional figure and mark it as such.
- **No late fee** in this release.
- **FRC note**: wherever fees appear, show "ફી નિયમન સમિતિ (FRC), ગુજરાત દ્વારા મંજૂર ફી માળખું – ડેમો નોંધ".

---

## 1. Personas (all fictional)

| # | Role (UI label) | Persona | Reality and habits |
|---|---|---|---|
| P1 | મુલાકાતી (Visitor) | **રમેશભાઈ ચૌધરી**, 34. Runs a dairy-and-fields household in a village 8 km from Visnagar. Daughter turns 6 in March 2027. | Reads Gujarati, little English. ₹8,000 Android with a cracked screen on a 4G network that drops to 2G. Finds the school through a WhatsApp forward. Wants the fees, the van question, distance and "is it a good school?" answered in 30 seconds. Would rather phone than fill a form. |
| P2 | વિદ્યાર્થી (Student) | **હેતવી કિરણભાઈ પટેલ**, 10, Std 5-અ, roll 7. | Uses her mother's phone for 20 minutes after dinner. Loves stars and badges. Reads Gujarati fluently and English slowly. Forgets which homework is due tomorrow. |
| P3 | વાલી (Parent) | **ગીતાબેન કિરણભાઈ પટેલ**, 36, Hetvi's mother. Homemaker who does tailoring work. Husband works in a GIDC unit in Mehsana. | Shared phone. Lives on WhatsApp (class group of 40 parents, very noisy). Pays fees in cash at the counter in two trips and keeps receipts in a plastic folder. Misses notices buried in group chats. Prefers big text and simple words. |
| P4 | શિક્ષક (Teacher) | **નયનાબેન વ્યાસ**, 41, class teacher of Std 5-અ, teaches Gujarati and EVS (પર્યાવરણ). 14 years of service. | Keeps a paper attendance register (હાજરી પત્રક), a homework diary and a marks register. Copies data into forms for the office. Gets 20 "is there school tomorrow?" calls before every holiday. |
| P5 | આચાર્ય (Principal) | **હસમુખભાઈ દેસાઈ**, 56, principal for 11 years. | Morning walk-through, then paperwork. Needs to know by 11:15 which classes are short of teachers and how many children are absent. Signs every notice, LC and admission. Reports to the trust monthly and to the education office when asked. |
| P6 | ટ્રસ્ટી (Trustee) | **કાંતિલાલ શાહ**, 68, મંત્રી (secretary) of આનંદવન કેળવણી મંડળ. Retired cloth merchant. | Monthly trust meeting. Wants to see collections against expected fees, dues, donations and the building fund at a glance, on his son's old iPad. Values transparency and donor acknowledgement. |
| P7 | કારકુન (Clerk) | **મહેશભાઈ પંચાલ**, 45, the only office clerk. | Cash and UPI fee counter, receipt book, GR register, LC and bonafide certificates, admission files, UDISE+ data entry and RTE reimbursement paperwork. Spreadsheet-capable but overloaded in June and January. |

## 2. Pain points and job-to-be-done

| Role | Top pain points | Job-to-be-done ("When…, I want…, so that…") |
|---|---|---|
| Visitor | Can't find fees, the age rule or the documents needed; has to visit in person to know the enquiry status | When I'm choosing a school for my child, I want clear Gujarati facts and a simple enquiry I can track by number, so that I don't waste a day's work visiting the office. |
| Student | Forgets homework; doesn't see progress | When I sit with Mummy's phone at night, I want to see today's homework and tick it off, so that I'm ready for school and earn stars. |
| Parent | Notices lost in WhatsApp; no record of fee payments; must write leave letters by hand; learns about absence late | When something is about my child, I want one place showing attendance, homework, fees, notices and leave, so that I'm never caught off guard and keep my receipts safe. |
| Teacher | Repeating the same data on paper; parents' calls; collecting leave notes | When I take attendance or give homework, I want to do it once on the phone and have parents and the office informed automatically, so that I get teaching time back. |
| Principal | No live picture of the school; chasing approvals on paper | When I start the day, I want one dashboard with attendance, pending approvals and alerts, so that I act in minutes and don't spend an hour on rounds. |
| Trustee | Finance reports come late and on paper; donor tracking is informal | When the trust meets, I want up-to-date collections, dues and donations, so that we decide on facts. |
| Clerk | Rush at the fee counter; hand-written receipts; searching the GR register; rewriting the same student data for LC, bonafide and UDISE+ | When a parent stands at my window, I want to find the student, take payment and print a receipt in under a minute, and generate certificates from one record. |

---

## 3. User stories with acceptance criteria

Priority: **M** = Must, **S** = Should, **C** = Could, **W** = Won't (this release). **MVP** = required for the first build. All Musts are MVP. Every story also implicitly includes "works at 360px, Gujarati labels, Gujarati numerals for display" (see NFRs).

### 3.1 Shell, login and system (SYS)

- **SYS-01 (M, MVP) Role picker "ડેમો લૉગિન".** As any user, I pick one of 7 role cards (icon, Gujarati role name, persona name) to enter that role's portal.
  - AC: there are no passwords. A persistent "ડેમો મોડ · ભૂમિકા: …" chip shows the current role, with "ભૂમિકા બદલો" (change role). The role is kept in `localStorage` (`session.role`) and survives a reload. The visitor role (or no login) shows the public site.
- **SYS-02 (M, MVP) Reset demo data.** AC: "ડેમો ડેટા રીસેટ કરો" in the footer and the role picker opens a confirm dialog. On confirm, the data is cleared and re-seeded, the current role is kept and a toast says "ડેમો ડેટા ફરી શરૂ થયો". There are no browser `confirm()` popups; use an in-page dialog.
- **SYS-03 (M, MVP) Hash routing.** AC: each screen has a hash (for example `#/notices`, `#/parent/fees`). The browser back button works, deep links load the right screen and an unknown hash shows a friendly ૪૦૪ with a "હોમ" link.
- **SYS-04 (M, MVP) Notification bell.** AC: each role has a bell with an unread count (in Gujarati numerals) for items targeted at it (notices, approvals, leave decisions, homework). Opening an item marks it read.
- **SYS-05 (M, MVP) Demo SMS outbox "ડેમો SMS આઉટબોક્સ".** AC: every simulated SMS (absence, fee receipt, enquiry status, notice) is stored with time, to (fictional number), text and trigger. It is visible to the principal and clerk and in a footer link. A banner says "કોઈ સાચો SMS મોકલાતો નથી".
- **SYS-06 (S) Text size A− / A / A+.** AC: scales the root font size 90% / 100% / 115%, persists per device and causes no horizontal scroll at 360px with A+.
- **SYS-07 (S) Activity log.** AC: each cross-role action appends `{at, role, action, ref}`. The principal sees the last 20.
- **SYS-08 (C) Share on WhatsApp.** AC: notices and the enquiry ID have a "WhatsApp પર મોકલો" link to `https://wa.me/?text=<encoded>`. It never auto-opens.
- **SYS-09 (W) English language toggle.** Out of scope for MVP. Some English sub-labels are allowed.

### 3.2 Public website (PUB), for visitors and everyone

- **PUB-01 (M, MVP) Home "મુખ્ય પૃષ્ઠ".** AC: a hero with the school name, the trust, "સ્થાપના ૧૯૭૮" and a subtle SVG illustration (see NFR-12). Quick facts: ૪૧૨ students, ૧૮ teachers, Balvatika to Std 8, Gujarati medium. 3 CTAs: "પ્રવેશ પૂછપરછ", "અરજી સ્થિતિ જુઓ", "સંપર્ક". The latest 3 notices and the next 3 events. A "today at school" strip (open, holiday or Saturday morning school).
- **PUB-02 (M, MVP) About "અમારા વિશે".** AC: history since 1978 (fictional), the trust, a vision line, the principal's message, staff count, facilities (library, computer room, playground, drinking-water RO, CCTV, separate toilets for girls and boys) the fee table from §0.2 with the FRC demo note, and the RTE note (§0.1).
- **PUB-03 (M, MVP) Public notices "સૂચનાઓ".** AC: shows only notices with audience `public`, newest first, pinned ones on top, with a filter (all, holiday, admission, exam). Each notice has a date in Gujarati numerals, a title, a body and a "નવું" badge for 7 days.
- **PUB-04 (M, MVP) Events calendar "કાર્યક્રમો".** AC: a list by month with an upcoming/past toggle. Seed: ઉત્તરાયણ holiday (14 Jan), પ્રજાસત્તાક દિન (26 Jan), વાર્ષિકોત્સવ, વાલી મીટિંગ, સત્રાંત પરીક્ષા, ગાંધી જયંતી (past), દિવાળી વેકેશન (past). Holidays are marked distinctly.
- **PUB-05 (M, MVP) Admission enquiry "પ્રવેશ પૂછપરછ".** AC:
  - Fields: child's name, gender, DOB, standard sought (auto-suggested from DOB with the 1 June rule, see §0.1), parent's name, mobile (10 digits, starts 6–9), village or area, previous school (required for Std 2 and above) and an optional message. No Aadhaar field on the public form.
  - If the DOB and standard don't match the age rule, show a soft warning ("ઉંમર પ્રમાણે ધોરણ X યોગ્ય છે"). It does not block.
  - The RTE 25% note is always visible near the submit button. No test or interview is mentioned anywhere.
  - On submit: create an enquiry with ID `ANV-2027-0001…` (sequential), status `submitted`, show the ID large with a "કોપી કરો" button and a demo SMS, and list the documents to bring (§4.1).
  - Validation messages are in Gujarati and inline. The form works with the keyboard alone.
- **PUB-06 (M, MVP) Application tracking "અરજી સ્થિતિ".** AC: enter the ID plus the last 4 digits of the mobile. Input accepts ASCII or Gujarati digits and any letter case. Shows a stepper (સબમિટ → દસ્તાવેજ ચકાસણી → આચાર્ય મંજૂરી → પ્રવેશ નિશ્ચિત / રાહ યાદી / અસ્વીકાર), the date of each step, the clerk's note (for example "જન્મનો દાખલો બાકી") and, when admitted, the GR number. A wrong ID shows "અરજી મળી નથી", with no hint about which field was wrong.
- **PUB-07 (M, MVP) Gallery "ઝલક".** AC: 9 or more tiles drawn with SVG or CSS (no heavy photos; see NFR-03): annual day, ઉત્તરાયણ kites, science fair, sports day, tree plantation, library, prayer assembly, Navratri garba and a rangoli competition. Tap opens a lightbox with a caption. Each tile has alt text and the lightbox closes with Esc.
- **PUB-08 (M, MVP) Contact "સંપર્ક".** AC: fictional address, phone `૯૦૦૦૦ ૦૦૧૭૮ (ડેમો)`, email `office@anandvan.example`, office hours, a tap-to-call link, a static SVG map sketch (no Google Maps embed) and directions ("બસ સ્ટેશનથી ૫ મિનિટ").
- **PUB-09 (S) FAQ "વારંવાર પૂછાતા પ્રશ્નો".** AC: 6–8 collapsible Q&As (fees, age rule, documents, RTE, timings, uniform, van: optional school van in 2 zones with fees, tiffin: "બાળકો ઘરેથી ટિફિન લાવે છે", and a note that the school has no mid-day meal because it is private unaided).
- **PUB-10 (S) Age eligibility calculator.** AC: enter a DOB and see the eligible standard for 2027-28 per §0.1, with the 1 June boundary handled (born 1 Jun 2021 means Std 1; born 2 Jun 2021 means Balvatika).
- **PUB-11 (C) "Our achievements"** list (fictional district-level elocution, drawing and sports prizes). No real competitions are named as won.

### 3.3 Student portal (STU), demo user હેતવી પટેલ, 5-અ

- **STU-01 (M, MVP) My day "મારો દિવસ".** AC: greeting with name and class, today's timetable (6 periods; Saturday 4), homework due today and tomorrow, and the latest class notice.
- **STU-02 (M, MVP) Homework "ગૃહકાર્ય".** AC: lists homework for 5-અ by due date, grouped into pending and done. "પૂર્ણ કર્યું" marks it done (stored per student), which the teacher sees as a count (WF-6). Overdue items are tagged "મોડું".
- **STU-03 (S) Stars "મારા સ્ટાર".** AC: +1 star for each homework done on time and +1 for each fully present week. A subtle animated star counter, no leaderboard (to avoid comparison).
- **STU-04 (S) Results "પરિણામ".** AC: unit test and first-term marks per subject with the demo grade, plus a simple SVG bar chart. Read-only.
- **STU-05 (C) ઘડિયા practice.** AC: a 10-question multiplication quiz (tables 2–20) with Gujarati numerals and big buttons. The score is shown and nothing is stored.
- **STU-06 (C) Library "પુસ્તકાલય".** AC: books currently issued and their due date.

### 3.4 Parent portal (PAR), demo user ગીતાબેન પટેલ, mother of હેતવી (5-અ)

- **PAR-01 (M, MVP) Child dashboard.** AC: the child's card (name, class, roll, GR number), this month's attendance %, today's status (હાજર / ગેરહાજર / રજા / not yet marked), homework due, fee due, unread notices and the last receipt.
- **PAR-02 (M, MVP) Attendance calendar "હાજરી".** AC: a month grid with color plus letter (હા / ગે / ર / holiday), because color is never the only cue. Shows the month % and the year %, with navigation to previous months.
- **PAR-03 (M, MVP) Leave request "રજા અરજી".** AC: from and to dates (not in the past, at most 15 days), a reason type (બીમારી / પ્રસંગ / બહારગામ / અન્ય) and an optional note. Status `pending`, then `approved` or `rejected` with the teacher's comment. A list of past requests. Approved days show as "ર" in attendance (WF-2).
- **PAR-04 (M, MVP) Fees and online payment "ફી".** AC: a fee-head breakdown (tuition, activity, exam, van if opted, minus any concession), the installments with status (ભરેલ / બાકી / મુદત વીતી), "હમણાં ચૂકવો (ડેમો UPI)", a simulated UPI screen (fictional VPA `anandvan@demo`, an SVG QR placeholder labelled "ડેમો – સ્કેન ન કરો") and a success state that creates a receipt (WF-5). RTE students show "RTE – ફી માફ (free-ship)" and no pay button. The FRC demo note is shown.
- **PAR-05 (M, MVP) Receipts "પાવતીઓ".** AC: every receipt, from both online and counter payments, can be viewed and printed (§5 receipt layout).
- **PAR-06 (M, MVP) Notices with acknowledgement.** AC: notices targeted at parents (all parents or the child's class). The "વાંચ્યું ✓" button records an acknowledgement, which is then shown as "આપે … તારીખે વાંચ્યું".
- **PAR-07 (M, MVP) Homework view with parent sign-off.** AC: the same list as the student sees, with the student's done state and a "વાલીએ જોયું" button (a digital version of the diary signature) that the teacher can see.
- **PAR-08 (S) Results view.** AC: same as STU-04, plus the teacher's remark.
- **PAR-09 (S) Message to the class teacher "શિક્ષકને સંદેશ".** AC: a one-way note (max 300 characters) that appears in the teacher's inbox. The teacher can reply once, so it is not a chat.
- **PAR-10 (C) PTM slot booking "વાલી મીટિંગ સમય".** AC: pick a 10-minute slot from the teacher's published slots. A slot can't be double-booked.
- **PAR-11 (C) Bonafide certificate request.** AC: creates a clerk task, with status shown to the parent.

### 3.5 Teacher portal (TEA), demo user નયનાબેન વ્યાસ, class teacher 5-અ

- **TEA-01 (M, MVP) Take attendance "હાજરી પૂરો".** AC: the roll list of 5-અ (24 students) with everyone defaulting to present, so absentees are tapped. Students with approved leave are pre-set to "ર" and locked with a tooltip. Submit is followed by a summary ("હાજર ૨૧ · ગેરહાજર ૨ · રજા ૧"). Can be edited the same day only, with a "સુધારેલ" tag. On submit, see WF-3 (SMS plus principal dashboard). A Sunday or holiday shows "આજે રજા છે" and disables attendance.
- **TEA-02 (M, MVP) Leave approvals "રજા અરજીઓ".** AC: pending requests for my class, each with an approve or reject button and a comment (required for reject). The decision notifies the parent (bell plus demo SMS).
- **TEA-03 (M, MVP) Post homework "ગૃહકાર્ય આપો".** AC: subject (dropdown of Std 5 subjects: ગુજરાતી, ગણિત, પર્યાવરણ, અંગ્રેજી, હિન્દી), title, details (max 500 characters), due date (from today) and class (default 5-અ). On publish it appears to the 5-અ students and parents (WF-6). The list shows "પૂર્ણ: ૧૮/૨૪ · વાલીએ જોયું: ૧૨/૨૪". Homework can be deleted or edited before the due date.
- **TEA-04 (M, MVP) Notices for me.** AC: notices targeted at teachers, with "વાંચ્યું ✓".
- **TEA-05 (S) Class register view "વર્ગ રજિસ્ટર".** AC: student list with GR, DOB, parent name and phone (fictional), and a monthly attendance % per student, with students below 75% highlighted. Printable.
- **TEA-06 (S) Marks entry "ગુણ ભરો".** AC: a grid per exam and subject; values 0 to the maximum are validated; the grade is auto-computed; saved values feed STU-04 and PAR-08.
- **TEA-07 (S) Class notice.** AC: a teacher may send a notice to their own class's parents and students only. The principal sees these notices too.
- **TEA-08 (C) Own leave request to the principal**, and **substitution** view.

### 3.6 Principal portal (PRN), demo user હસમુખભાઈ દેસાઈ

- **PRN-01 (M, MVP) Today dashboard "આજની ઝલક".** AC: tiles for school attendance today (live for 5-અ, simulated for the other 16 sections, see §6), classes not yet marked by 11:00 (in red), pending admission approvals, pending leave count, fees collected today (cash or UPI), unread acknowledgements on the last notice and today's SMS count. Each tile links through. Includes a section-wise attendance bar chart (SVG).
- **PRN-02 (M, MVP) Admission approvals "પ્રવેશ મંજૂરી".** AC: enquiries in `principal_review` with the clerk's checklist. Approve (optional note), waitlist or reject (reason required). Seat check: shows the sanctioned intake against the admitted count for that standard and warns, without blocking, when it is over intake. See WF-1.
- **PRN-03 (M, MVP) Create notice "સૂચના બનાવો".** AC: title, body (max 1000 characters), category, audience (any of public / parents / students / teachers / clerk / trustees), optional class filter (for example only Std 5), pin flag and an optional "acknowledgement required" flag. Publishing creates notifications and a demo SMS to parents if parents are targeted. See WF-4.
- **PRN-04 (M, MVP) Notice acknowledgement tracker.** AC: for each notice, "વાંચ્યું ૧૪ / ૩૨" by role with a list of who has not read it (for 5-અ parents by name; for other classes an aggregate count) and a "ફરી યાદ અપાવો" button that sends a demo SMS to non-readers.
- **PRN-05 (S) Enrolment and attendance overview.** AC: a table of standard × division × boys/girls × RTE, matching the §0 totals, and a 30-day attendance trend line (SVG).
- **PRN-06 (S) Sign certificates.** AC: LC and bonafide requests from the clerk await "સહી કરો (ડેમો)". After signing, the clerk can print.
- **PRN-07 (S) Activity log and SMS outbox** (SYS-05, SYS-07).
- **PRN-08 (C) Staff attendance** view (seeded, read-only).
- **PRN-09 (S) Grade settings "ગ્રેડ પદ્ધતિ (ડેમો સેટિંગ)".** AC: edit the A1–E band boundaries (validated so they don't overlap, cover 0–100 and run high to low), with a "મૂળ સેટિંગ" (default) restore. Changes recompute the grades in STU-04, PAR-08 and TEA-06 immediately.
- **PRN-10 (S) Approve concessions** from CLK-10 (approve or reject with a note).

### 3.7 Trustee portal (TRU), demo user કાંતિલાલ શાહ

- **TRU-01 (M, MVP) Finance dashboard "નાણાકીય ઝલક".** AC: for 2026-27, expected fees (excluding RTE), collected, outstanding and collection %; the split by mode (cash / UPI / cheque); a month-wise collected bar chart; collection by fee head; concessions given (₹ and count); and **RTE reimbursement tracking** shown separately as "રાજ્ય તરફથી મળવાપાત્ર (ડેમો)": RTE students, the amount claimed, received and pending, and the status. These figures update immediately after any payment (WF-5).
- **TRU-02 (M, MVP) Defaulters summary.** AC: counts by standard of students with an overdue installment. Names appear for 5-અ only, and only to the trustee and clerk. Amounts are in Indian grouping with Gujarati digits (for example ₹૧,૨૩,૪૫૦).
- **TRU-03 (S) Donations "દાન રજિસ્ટર".** AC: a list of fictional donors (name, village, amount, purpose: building fund / library / prize fund, date, receipt number), the building-fund progress bar (target ₹૨૫,૦૦,૦૦૦) and an "add donation" form (trustee or clerk). Do not show 80G or tax claims. If mentioned at all, say "કર-મુક્તિ વિગત ડેમોમાં નથી".
- **TRU-04 (S) Enrolment trend.** AC: 5-year enrolment line (seeded: 2022-23 → 2026-27, ending at 412) and an admissions pipeline count for 2027-28.
- **TRU-05 (S) Notices to trustees** with acknowledgement.
- **TRU-06 (C) Expense approval** above ₹25,000 (seeded requests from the principal).
- **TRU-07 (C) Printable monthly report** (one page: finance, enrolment, attendance, events).

### 3.8 Clerk portal (CLK), demo user મહેશભાઈ પંચાલ

- **CLK-01 (M, MVP) Enquiry queue "પ્રવેશ પૂછપરછ યાદી".** AC: filters by status and standard, search by ID or name, and a detail view with the document checklist (§4.1): each item is received / pending / not applicable, with a note. "આચાર્યને મોકલો" moves the enquiry to `principal_review` and is possible even with pending items, because RTE Sec 14 means a missing birth certificate never blocks. See WF-1.
- **CLK-02 (M, MVP) Confirm admission and assign GR.** AC: for an `approved` enquiry, "પ્રવેશ નિશ્ચિત કરો" assigns the next GR number (seeded last GR is `4870`), creates the student record (for 2027-28), adds the admission fee to installment 1 and records that receipt if paid (or marks the student RTE, which means ₹0) and sets the status to `admitted`. The tracker shows the GR.
- **CLK-03 (M, MVP) Fee counter "ફી કાઉન્ટર".** AC: search a student by name, GR or roll (works with Gujarati or ASCII digits). Shows dues by fee head. Pick the installment(s); the mode is cash / UPI (with a reference) / cheque (with a number and bank). Amount defaults to the due amount; partial payment is allowed (S). Save produces the receipt and prints. Payment from search to printable receipt takes 6 taps or fewer.
- **CLK-04 (M, MVP) Receipt printing.** AC: an A5-friendly receipt (§5.2) with the amount in Gujarati words, "આ કમ્પ્યુટર જનરેટેડ ડેમો પાવતી છે" and a duplicate-print stamp ("નકલ") on reprints.
- **CLK-05 (S) Day book "રોજમેળ".** AC: today's receipts with totals by mode and a "દિવસ બંધ કરો" action that locks the day's receipts. Cancellation (with a reason) is allowed only before closing and is shown struck through, never deleted.
- **CLK-06 (S) GR register "જનરલ રજિસ્ટર".** AC: a searchable table (GR, name, DOB, admission date, standard on admission, left date). Printable. Shows detailed rows for 5-અ and newly admitted students. A note says "બાકી વિદ્યાર્થીઓ ડેમોમાં સારાંશરૂપે".
- **CLK-07 (S) Certificates: bonafide and LC.** AC: generate from the student record and pre-fill the §5.3 fields; the clerk fills the remaining fields; status `awaiting_signature`, then the principal signs (PRN-06), then the certificate prints with the "નમૂનો (ડેમો)" watermark. Issuing an LC sets `leftOn` on the student. LC numbers are sequential.
- **CLK-08 (M, MVP) UDISE+ enrolment summary, ready to copy.** AC: an on-screen table (standard × gender × social category × RTE) built from aggregates plus detailed records that reconciles to ૪૧૨. It has a "કોપી કરો" button that copies tab-separated text with **ASCII digits** (pastes cleanly into a spreadsheet or the portal worksheet) and a CSV download. Note: "સત્તાવાર UDISE+ પોર્ટલમાં જાતે દાખલ કરવું".
- **CLK-10 (S) Concessions "ફી રાહત".** AC: the clerk applies a concession type (sibling / staff ward / trust support) with a reason, and it awaits principal approval (bell). Once approved, the ledger is recalculated and the dues change for the parent. Shown in TRU-01.
- **CLK-11 (S) RTE reimbursement register.** AC: a list of RTE students (from detailed records plus aggregates), the claim status per year, and a "દાવો મોકલ્યો / રકમ મળી" toggle with amount and date, which updates TRU-01. Labelled "ડેમો".
- **CLK-09 (C) Bulk demo SMS for fee reminders** to defaulters.

### 3.9 MoSCoW count

| | Must (MVP) | Should | Could | Won't |
|---|---|---|---|---|
| Stories | 37 | 24 | 11 | 1 |

---

## 4. Cross-role workflows

Every workflow writes to the shared `localStorage` store, so switching role shows the change immediately. Each step that "notifies" someone does three things: it adds a notification for the target role(s), adds a demo SMS where noted, and appends to the activity log.

### WF-1 Admission: public enquiry → clerk document check → principal approval → admitted

1. **Visitor** submits PUB-05. The enquiry gets `id: ANV-2027-0013`, `status: submitted`. A demo SMS goes to the given mobile: "આનંદવન શાળા: આપની પ્રવેશ પૂછપરછ નં. ANV-2027-0013 મળી છે. દસ્તાવેજો સાથે કચેરીમાં આવો (સોમ–શનિ ૧૧–૧)." The clerk gets a notification.
2. **Clerk** opens it (CLK-01) and the status becomes `doc_check`. Clerk ticks the documents (for example the birth certificate is pending, so the note says "જન્મનો દાખલો પછી આપશે") and presses "આચાર્યને મોકલો". The status becomes `principal_review` and the principal gets a notification.
3. **Visitor** tracks it (PUB-06): the stepper shows step 3 as active, along with the clerk's note.
4. **Principal** (PRN-02) chooses approve, waitlist or reject. **Approve** sets `approved` and sends an SMS: "પ્રવેશ મંજૂર. ફી ભરી પ્રવેશ નિશ્ચિત કરો." **Waitlist** or **reject** requires a reason, sends an SMS and shows the reason on the tracker.
5. **Clerk** (CLK-02) confirms the admission: GR `4871` is assigned, a student record is created for 2027-28, the first installment is taken at the counter (WF-5, or marked RTE) and the status becomes `admitted`.
6. **Visitor** tracker shows "પ્રવેશ નિશ્ચિત · GR નં. ૪૮૭૧". The trustee's TRU-04 pipeline count increments.
- Guards: invalid transitions are not allowed (for example `submitted` straight to `approved`). Each transition stores `{status, at, by, note}` in `history[]`.

### WF-2 Parent leave → teacher approval → attendance

1. **Parent** submits PAR-03 for Hetvi for the next 2 days. The leave is `pending` and the class teacher of 5-અ gets a notification.
2. **Teacher** approves (TEA-02) with the comment "તબિયત સાચવજો". The leave becomes `approved`, the parent gets a notification and a demo SMS.
3. On those dates, TEA-01 pre-sets Hetvi as "ર" (locked). No absence SMS is sent. PAR-02 shows "ર". Leave days count as not present in the attendance % but are reported separately.
4. A **reject** requires a comment, and the dates remain normal school days.

### WF-3 Teacher attendance → demo SMS to parents → principal dashboard

1. **Teacher** submits today's attendance for 5-અ (TEA-01).
2. For every student marked **ગેરહાજર** (not leave), a demo SMS goes to the parent: "આનંદવન શાળા: આપનું બાળક હેતવી આજે તા. ૦૯/૧૨/૨૦૨૬ ના રોજ શાળામાં ગેરહાજર છે. – વર્ગ શિક્ષક". Exactly one SMS per student per day; editing the attendance must not create duplicates, and a student changed back to present gets no further SMS.
3. If the logged-in parent's child is absent, the parent's bell and dashboard show it.
4. The **principal's** PRN-01 tile updates: 5-અ moves from "હજી નથી ભરી" to its % and the school total is recomputed.

### WF-4 Principal notice → targeted roles → read acknowledgements

1. **Principal** creates a notice (PRN-03), for example "તા. ૧૪/૦૧ ઉત્તરાયણ નિમિત્તે રજા" with audience parents + students + teachers + public, ack required, pinned.
2. It appears on the public notices page (if public) and in each targeted role's notices and bell. Non-targeted roles (for example trustees) do **not** see it in their portal. If parents are targeted, one demo SMS summarising the notice is sent per detailed 5-અ parent, plus one aggregate log line "+૩૮૮ અન્ય વાલીઓ (સારાંશ)".
3. The **parent**, teacher or student presses "વાંચ્યું ✓" and an ack `{noticeId, role, userId, at}` is stored.
4. The **principal** sees PRN-04 counts update. The denominator for parents is 1 per student (412); acks from non-demo parents are seeded at a plausible 40–70% for old notices and 0% for new ones.

### WF-5 Fee payment (parent online or clerk counter) → receipt → trustee finance

1. **Parent** pays installment 2 by demo UPI (PAR-04), **or** the **clerk** takes cash at the counter (CLK-03).
2. A payment record is created with a receipt number `AVR/2026-27/0457` (sequential, one series for both channels) and `mode`, `channel: online|counter` and `by`. The installment status becomes `paid`.
3. The receipt is visible to the parent (PAR-05) and the clerk, and is printable. A demo SMS: "₹૨,૧૩૦ મળ્યા. પાવતી નં. AVR/2026-27/0457. આભાર."
4. The **trustee's** TRU-01 collected total, mode split and month bar increase immediately. TRU-02 defaulters decrease if the payment cleared an overdue installment. The **principal's** "fees today" tile updates. The clerk's day book (CLK-05) includes it.

### WF-6 Homework: teacher → student and parent

1. **Teacher** publishes homework for 5-અ (TEA-03). Students and parents of 5-અ get a notification.
2. **Student** marks it done (STU-02). **Parent** sees "હેતવીએ પૂર્ણ કર્યું" and presses "વાલીએ જોયું" (PAR-07).
3. **Teacher** sees the counts update. Seeded classmates have plausible completion (60–90%). Overdue, not-done items show as "મોડું" for the student and parent.

### WF-7 (Should) Certificate: clerk → principal signature → print

The clerk creates a bonafide or LC (CLK-07), which goes to `awaiting_signature`. The principal signs (PRN-06) and the status becomes `signed`. The clerk prints. For an LC, the student's `leftOn` is set and the student drops out of active counts.

---

## 5. Data model

### 5.1 Entities (key fields · sample)

| Entity | Fields (type) | Sample |
|---|---|---|
| `meta` | `version` (int), `seededAt` (ISO), `academicYear` ("2026-27"), `nextAdmissionYear` ("2027-28"), `counters` {enquiry, gr, receipt, lc, notice, sms} | `{version:1, counters:{enquiry:12, gr:4870, receipt:456}}` |
| `school` | name, nameEn, trust, address, phone, email, udise, founded, timings, type (`private_unaided`), frcNote, feeHeads {admission, tuition {bv, s1to5, s6to8}, activity {…}, exam {…}, van {A, B}}, installments [{no, label, dueDate, pct}] | tuition `{bv:5400, s1to5:6600, s6to8:7800}`; van `{A:3000, B:4500}`; installments 40% / 30% / 30% due 15-06, 15-10, 15-01 |
| `settings` | gradeBands [{grade, min, max}], rteEntryStd (0 or 1), concessionTypes [{key, label, kind: `pct`/`fixed`, value}] | `gradeBands:[{grade:"A1",min:91,max:100},…,{grade:"E",min:0,max:32}]`, `rteEntryStd:1` |
| `rteReimbursement` | year, students, ratePerStudent (fictional), claimedAmount, receivedAmount, status, claimedOn, receivedOn | `{year:"2025-26", students:22, status:"received"}` |
| `sections` | id, std (0 = Balvatika), div, classTeacherId, strength {boys, girls, rte}, detailed (bool), intake | `{id:"5A", std:5, div:"અ", classTeacherId:"T05", strength:{boys:12,girls:12,rte:3}, detailed:true, intake:24}` |
| `staff` | id, name, role (`teacher`/`principal`/`clerk`/`peon`), subjects[], sectionId, phone | `{id:"T05", name:"નયનાબેન વ્યાસ", subjects:["ગુજરાતી","પર્યાવરણ"], sectionId:"5A"}` |
| `students` | id, gr, roll, name, fatherName, motherName, surname, gender (M/F), dob, sectionId, admittedOn, admittedStd, rte (bool), category (`GEN`/`SEBC`/`SC`/`ST`/`EWS`, optional), religion (optional), birthPlace, prevSchool, parentPhone, pen (optional), apaar (optional), leftOn (null) | `{id:"S507", gr:4512, roll:7, name:"હેતવી", fatherName:"કિરણભાઈ", surname:"પટેલ", gender:"F", dob:"2016-08-21", sectionId:"5A", rte:false}` |
| `users` (demo identities) | role, userId, displayName, linkedStudentIds[] / staffId | `{role:"parent", userId:"P507", displayName:"ગીતાબેન પટેલ", linkedStudentIds:["S507"]}` |
| `attendance` | `{[sectionId]: {[yyyy-mm-dd]: {marks:"PPAPLP…", by, at, edited}}}` (one char per roll: P present, A absent, L leave) | `"5A":{"2026-12-08":{marks:"PPPPPPPAPP…"}}` |
| `attendanceAgg` | per non-detailed section: `{[date]: pct}` for the last 30 school days | `"3A":{"2026-12-08":0.91}` |
| `leaves` | id, studentId, from, to, type, note, status (`pending`/`approved`/`rejected`), decidedBy, decidedAt, comment, createdAt | `{id:"LV-0004", studentId:"S507", type:"બીમારી", status:"pending"}` |
| `homework` | id, sectionId, subject, title, details, assignedOn, due, by, done {[studentId]: at}, parentSeen {[studentId]: at} | `{id:"HW-0021", subject:"ગણિત", title:"પાઠ ૬ – દાખલા ૧ થી ૧૦", due:"2026-12-10"}` |
| `notices` | id, title, body, category (`holiday`/`exam`/`admission`/`event`/`general`/`fee`), audience [roles], stds [] (empty = all), pinned, ackRequired, by, publishedAt, acks [{role, userId, at}], seededAckPct {role: pct} | see WF-4 |
| `events` | id, title, date, endDate, type (`holiday`/`event`/`exam`/`ptm`), desc | `{title:"ઉત્તરાયણ", date:"2027-01-14", type:"holiday"}` |
| `enquiries` | id, childName, gender, dob, stdSought, parentName, mobile, village, prevSchool, message, status (`submitted`/`doc_check`/`principal_review`/`approved`/`waitlisted`/`rejected`/`admitted`), docs {[docKey]: `received`/`pending`/`na`}, clerkNote, decisionNote, gr, history [{status, at, by, note}] | `{id:"ANV-2027-0013", stdSought:1, status:"doc_check"}` |
| `feeLedger` | per studentId: `{heads:{tuition, activity, exam, van, admission}, van: null|"A"|"B", rte (bool), concession {type, amount, reason, status}, installments:[{no, amount, breakup {head: ₹}, due, status, paid}]}`; aggregates per non-detailed section: `{expected, collected, overdueCount, concessionTotal}` | `S507:{heads:{tuition:6600,activity:600,exam:300}, installments:[{no:1,amount:3390,status:"paid"},…]}` |
| `payments` | receiptNo, studentId (or sectionId for aggregate seeds), installmentNos[], amount, mode (`cash`/`upi`/`cheque`), ref, channel (`online`/`counter`), by, at, cancelled {at, reason}, dayClosed | `{receiptNo:"AVR/2026-27/0457", amount:2130, mode:"cash"}` |
| `donations` | id, donor, village, amount, purpose, date, receiptNo | `{donor:"સ્વ. મણિબેન ચીમનલાલ શાહ પરિવાર (કાલ્પનિક)", amount:111111, purpose:"building"}` |
| `marks` | `{[sectionId]: {[examId]: {[subject]: {max, byStudent:{id: score}}}}}` | exams: `UT1` (unit test), `SEM1` (first-term exam) |
| `certificates` | id, type (`bonafide`/`lc`), studentId, fields {…}, status (`draft`/`awaiting_signature`/`signed`/`printed`), no, createdAt | `{type:"lc", no:"LC/2026-27/012"}` |
| `messages` | id, fromRole, fromId, toRole, toId, studentId, text, reply, at | parent → teacher note |
| `notifications` | id, role, userId (or `*`), kind, ref, text, at, read | `{role:"teacher", kind:"leave", ref:"LV-0004"}` |
| `sms` | id, to, text, trigger, at | see WF-3 |
| `log` | at, role, action, ref | `{action:"attendance.submit", ref:"5A/2026-12-09"}` |
| `session` | role, userId, textScale | `{role:"parent", userId:"P507", textScale:1}` |

### 5.2 Receipt (પાવતી) layout

School name, trust and address · "ફી પાવતી" · receipt number · date · student name · GR · standard/division · academic year · line items **by fee head** (tuition / activity / exam / van / admission), any concession shown as a minus line, and the installment number · total in digits and **in Gujarati words** (for example "બે હજાર એકસો ત્રીસ રૂપિયા પૂરા") · mode and reference · "મેળવનાર: કારકુન (ડેમો)" · footer "કમ્પ્યુટર જનરેટેડ ડેમો પાવતી – કાલ્પનિક". The developer needs a lookup table for the Gujarati number words 0–99, because they are irregular, plus સો / હજાર / લાખ composition.

### 5.3 Certificate fields

- **LC (શાળા છોડ્યાનું પ્રમાણપત્ર)**, typical fields: LC no., GR no., student's full name (name, father's name, surname), mother's name, nationality, religion and caste (optional, leave blank by default), date of birth **in figures and words**, place of birth, previous school, date of admission and standard admitted, progress (અભ્યાસમાં પ્રગતિ), conduct (વર્તણૂક), date of leaving, standard studying in and since when, reason for leaving, remarks (શેરો), UDISE code, PEN/APAAR (optional), date of issue, signatures of the clerk and principal. Label it "નમૂનો (ડેમો)" because formats vary by district.
- **Bonafide (બોનાફાઇડ પ્રમાણપત્ર)**: "આથી પ્રમાણિત કરવામાં આવે છે કે … આ શાળામાં ધોરણ … માં અભ્યાસ કરે છે. GR નં. … જન્મ તારીખ … (શાળાના રેકોર્ડ મુજબ)." Purpose line and signatures.

### 5.4 localStorage shape

- A single key: **`anandvan.v1`**, holding one JSON object `{meta, school, sections, staff, students, users, attendance, attendanceAgg, leaves, homework, notices, events, enquiries, feeLedger, payments, rteReimbursement, settings, donations, marks, certificates, messages, notifications, sms, log}`.
- A separate key, **`anandvan.session`**, holds `{role, userId, textScale}`, so a data reset keeps the role.
- Rules: load once into memory; save after each mutation (debounce is fine); wrap every access in `try/catch`; if storage is unavailable or the JSON is corrupt, run from in-memory seed and show a small "ડેટા સાચવી શકાતો નથી" notice. **The page must not crash.** If `meta.version` differs from the code's version, re-seed. Target serialised size: **under 300 KB**.
- Dates are stored as ISO `yyyy-mm-dd` (local date, not UTC, to avoid off-by-one errors in IST). Numbers are stored as ASCII; conversion to Gujarati numerals happens **only at render**.

---

## 6. Seed-data guidance

- **Detailed**: **Std 5-અ, 24 students** (12 girls, 12 boys; 3 RTE; categories mixed and optional) with full records, attendance for the last ~40 school days (about 93% average, 2–3 chronic absentees below 75%), fee ledgers (about 70% fully up to date, 4–5 with installment 2 overdue, RTE = ₹0), marks for UT1 and SEM1, and 5 homework items (2 past, 1 today, 2 upcoming).
- **Also detailed**: the demo identities (P2 Hetvi = roll 7, P3 her mother), the 18 staff and 4–6 donors.
- **Aggregates**: the other 16 sections carry only `strength`, `attendanceAgg` (86–96% daily, with a dip on the day after a festival) and fee aggregates (collected about 78–85% of expected to date). Totals must reconcile to **૪૧૨** students, split by section as in §0.
- **Enquiries**: 12 seeded across all statuses (3 submitted, 3 doc_check, 2 principal_review, 1 approved, 1 waitlisted, 1 rejected, 1 admitted with GR 4870), mostly for Balvatika and Std 1 of 2027-28, with DOBs consistent with §0.1.
- **Notices**: 8 (2 public holiday, 1 admission open, 1 fee reminder for parents, 1 teachers' meeting, 1 trustees' meeting, 1 exam timetable for students and parents, 1 class notice for 5-અ). Use ack seed percentages as in WF-4.
- **Events**: 10 across Nov–Mar, including past ones.
- **Fees**: in 5-અ, 4 van users (2 in zone A, 2 in zone B), 1 sibling concession, 1 staff ward. RTE reimbursement: 2025-26 `received`, 2026-27 `not_claimed`, at a fictional rate labelled ડેમો.
- **Payments**: about 450 historical receipt rows can be **aggregated** (store month totals per mode in `feeLedger` aggregates) rather than as individual rows. Only 5-અ students and new receipts are individual rows.
- **Name lists (fictional, regionally realistic for north Gujarat).** Students are written "first name + father's first name + surname" (for example "આરવ મહેશભાઈ ચૌધરી"). Fathers' names end in -ભાઈ and mothers' in -બેન. Staff are addressed as "…બેન" or "…ભાઈ"; the principal is "આચાર્યશ્રી".
  - Girls: ધ્વનિ, ખુશી, ક્રિષ્ના, હેતવી, જાનવી, પ્રિયાંશી, દિયા, મીરા, નિધિ, ઝીલ, વૃંદા, કાવ્યા, ધ્રુવી, રિયા, હીર, તનવી, ઝોયા, માહી
  - Boys: આરવ, હેત, ધ્રુવ, માનવ, યશ, જય, કવન, પાર્થ, વેદ, રુદ્ર, ઓમ, નીલ, દેવાંશ, આયુષ, હર્ષ, અયાન, તીર્થ, ક્રિશ
  - Surnames: પટેલ, ચૌધરી, ઠાકોર, પ્રજાપતિ, રાવલ, દેસાઈ, મોદી, શાહ, પંચાલ, સોલંકી, પરમાર, ચાવડા, રબારી, દરજી, મકવાણા, વ્યાસ, જોષી, ત્રિવેદી, મન્સૂરી, સૈયદ (keep the mix inclusive)
  - Fathers: કિરણભાઈ, મહેશભાઈ, રાજુભાઈ, વિપુલભાઈ, અશોકભાઈ, દિનેશભાઈ, ભરતભાઈ, સંજયભાઈ, ઇમરાનભાઈ, જગદીશભાઈ · Mothers: ગીતાબેન, હેતલબેન, નીતાબેન, ભાવનાબેન, શબાનાબેન, મનીષાબેન, દક્ષાબેન, પાયલબેન
  - Villages and areas: વિસનગર (સ્ટેશન રોડ, કાંસા ચાર રસ્તા, ગંજ બજાર), plus villages given as fictional-sounding "ગામ – ૧/૨" **or** generic names (for example "આનંદપુરા", "રામપુરા"). Don't target real small localities with specific claims.
- **Phones**: all of the form `90000 00xxx`, shown as `૯૦૦૦૦ ૦૦xxx` with "(ડેમો)" in contact areas. Emails use `.example` only.
- **Donors**: clearly fictional family or trust names with "(કાલ્પનિક)" in the donor list header.

---

## 7. Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-01 | **Single file**: `index.html`, inline CSS and JS, no build step, no backend, no frameworks. Only Google Fonts may load externally. A realistic size is 3000–4500 lines. |
| NFR-02 | **Fonts**: Gujarati-capable Google Fonts, for example *Hind Vadodara* (body, 400/600) and *Baloo Bhai 2* (headings, 600/700), with `display=swap` and a system fallback (`'Noto Sans Gujarati', 'Shruti', sans-serif`). At most 4 font files in total. |
| NFR-03 | **Performance on slow 3G and low-end Android**: no raster images (SVG/CSS only), no external JS, first content visible before the fonts load, gzipped HTML under ~120 KB, no layout shift from fonts beyond the swap, animations at 60fps with transform/opacity only, `prefers-reduced-motion` respected. |
| NFR-04 | **Mobile-first**: designed at 360px and scaling to 1280px+. Touch targets ≥ 44×44px, bottom navigation in portals on mobile and a sidebar on desktop (≥ 900px). |
| NFR-05 | **Gujarati-first and numerals**: `<html lang="gu">`. All display numbers (dates, counts, money, roll, GR, receipt numbers) are rendered with ૦–૯ by a single helper `gu(n)`. Inputs accept both Gujarati and ASCII digits, normalised by a helper `toAscii()`. Money uses Indian grouping (₹૧,૨૩,૪૫૦). Dates are dd/mm/yyyy in Gujarati numerals; long form "૯ ડિસેમ્બર ૨૦૨૬, બુધવાર" (Gujarati month and weekday names). IDs such as `ANV-2027-0013` stay ASCII in storage but are displayed in Gujarati digits, and the copy button copies ASCII. |
| NFR-06 | **Accessibility (basic WCAG 2.1 AA)**: contrast ≥ 4.5:1 for text; visible focus ring; every input has a `<label>`; errors linked through `aria-describedby`; dialogs trap focus and close on Esc; toasts in an `aria-live="polite"` region; status is never conveyed by color alone; SVG decorations `aria-hidden`, meaningful SVGs titled; skip-to-content link; heading order sensible. |
| NFR-07 | **Print**: `@media print` hides the navigation, chrome and buttons and prints only the receipt, certificate, class register or report on white with black text. Receipt fits A5 or half an A4; certificates fit A4 portrait with a border. |
| NFR-08 | **Robust storage** as in §5.4. No unhandled promise rejections or exceptions. |
| NFR-09 | **Privacy hygiene in the demo**: no real personal data; no analytics or trackers; no form posts anywhere. |
| NFR-10 | **Fictional disclaimer** in the footer of every view: "આ એક કાલ્પનિક ડેમો વેબસાઇટ છે. શાળા, ટ્રસ્ટ, તમામ વ્યક્તિઓ, ફોન નંબર અને દાતાઓ કાલ્પનિક છે. / This is a fictional demo; all people, numbers and donors are invented." |
| NFR-11 | **Single light theme only.** No theme toggle and no `prefers-color-scheme: dark` styles. |
| NFR-12 | **Subtle but extraordinary graphics**: one cohesive visual language, for example a warm cream paper background, deep indigo and marigold or terracotta accents, a banyan-tree (વડ) emblem in SVG, faint bandhani dot or rangoli line patterns as section dividers, a toran motif on the home hero, gentle on-scroll reveals and a hand-drawn-style SVG map. A seasonal touch (kites near ઉત્તરાયણ, diyas near Diwali) is driven by the date. Decorative layers must not reduce text contrast or slow the page. |
| NFR-13 | **Copy tone**: simple, respectful Gujarati (આપ / આપનું for parents and visitors; warm, simple language for students). |
| NFR-14 | **Code clarity**: one `store` module (load, save, reset, seed), one `router`, render functions per view, and helpers `gu()`, `toAscii()`, `fmtDate()`, `fmtMoney()`, `numToGujaratiWords()`, `notify()`, `sendDemoSms()`, `log()`. No inline `onclick` strings that include user input. Escape all user-entered text before inserting it into HTML (XSS-safe). |

## 8. Definition of Done (QA checklist)

1. All **Must** stories meet their ACs. WF-1 to WF-6 pass end to end by switching roles in one browser session without a reload, and again after a reload.
2. **360px width**: no horizontal scroll on any view (`document.documentElement.scrollWidth <= 360`), including the tables, which scroll inside their own containers, and with A+ text size. Also checked at 768px and 1280px.
3. **Zero console errors or warnings** on load, on every route, through all workflows, after reset, and with `localStorage` disabled or full (simulated).
4. No raw ASCII digits in displayed numbers on the checked screens (dashboard tiles, dates, receipts, attendance, notices, tracker), except in ASCII ID copy and input fields.
5. Inputs accept Gujarati digits (tracking ID, GR search, mobile, amounts).
6. Age rule: the boundary DOBs from §0.1 return the correct standard.
7. Receipt numbers are unique and sequential across the online and counter channels; trustee totals equal the sum of payments plus the seeded aggregates; RTE students are never shown a due.
8. Absence SMS: exactly one per absent student per day; none for a student on approved leave.
9. Notice targeting: a non-targeted role never sees the notice in its portal; ack counts are correct.
10. Print preview of a receipt, bonafide and LC shows only the document, on one page.
11. Keyboard-only run of the enquiry and tracking flow succeeds; focus is visible; dialogs close with Esc.
12. Lighthouse (mobile) Accessibility ≥ 90 and Performance ≥ 85 on a throttled profile (guideline, not a hard gate).
13. Footer disclaimer is present on every view; no dark-mode toggle exists anywhere.
14. The "reset demo data" option restores the seed state exactly (same counts as §6).
15. No real person, phone number, school or donor appears; phone numbers match `90000 00xxx`.

## 9. Out of scope (this release)

- Real authentication, passwords, OTP and server-side storage; multi-device sync.
- Real SMS, WhatsApp, email or push; real UPI, payment gateway or QR.
- Integration with real government portals (UDISE+, the RTE admission portal, scholarship portals, the state attendance systems). Only a demo CSV summary is provided.
- PM POSHAN/mid-day meal or state snack, a Gunotsav rating, and NMMS modules (not applicable to a private unaided school; see §0.1). Tiffin is a text note only, with no canteen ordering.
- Detailed records for all 412 students; full timetable management; van routes and tracking (only the van fee is in scope); hostel; payroll; HR; inventory; library circulation beyond STU-06 (Could).
- Teacher-to-parent chat (only the one-way note with a single reply).
- English UI toggle (SYS-09); dark mode or a theme switcher (explicitly excluded).
- Photo uploads and a document upload store (the admission checklist is tick-only).
- Late fees; refunds; online concession applications by parents.
- Real tax or 80G receipts for donations.
