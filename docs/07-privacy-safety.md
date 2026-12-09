# 07 · Privacy & Child-Safety Review: આનંદવન પ્રાથમિક શાળા demo portal

Owner: Privacy & Child-Safety Reviewer · Audience: PM, developer, QA, UX reviewer · Status: v1.0 (review of 00-plan, 01-requirements, 03-backlog, with notes on 02-innovation)
Build target: `/home/user/anandvan-school/index.html` (this review does not edit it)

> **Not legal advice.** This is a product-design review for a **fictional demo**. Summaries of the DPDP Act 2023, the DPDP Rules 2025, the RTE Act and child-safety guidance come from public secondary commentary read in Dec 2026. Several primary texts (the Gazette PDF of the Rules) could not be opened from this environment. **Verify the current text of every rule before any real deployment**, and have a lawyer review it. Rule numbers, penalty amounts and commencement dates are marked "(verify)" where the sources disagreed.

How to read this document: §1 explains the *why*, §2 is the permission table the developer should encode as data, §3 is the UI spec, §4 lists the current-spec items to change, §5 is the QA accessibility checklist and §6 is the backlog-ready list.

---

## 1. Applicable principles (plain language)

### 1.1 DPDP Act 2023 and DPDP Rules 2025

The Rules were notified on 13/14 Nov 2025. Most operational duties (notice, security, breach intimation, children's consent, retention, rights and grievances) commence **about 18 months later, around 13 May 2027 (verify)**. A real school portal launching for the 2027-28 admission season would fall under them, so the demo should model them now.

| Principle | What it means for a school portal | Where it shows up in this demo |
|---|---|---|
| **The school is the Data Fiduciary.** | The school (the trust આનંદવન કેળવણી મંડળ) decides why and how data is used and is responsible for it, even when a vendor runs the software. A vendor (processor) only acts on the school's instructions. | Privacy notice names the trust as responsible. |
| **Notice before collecting** (s.5, Rule 3). | Tell people, clearly and separately from other text, what is collected, why, and how to withdraw consent, use their rights and complain. The person must be able to read the notice in English **or any Eighth Schedule language. Gujarati qualifies.** | §3.2 Gujarati privacy notice; short "why we ask" line on each form. |
| **Consent: free, specific, informed, unambiguous, with a clear affirmative action** (s.6). | No pre-ticked boxes. A separate choice for each purpose. **Withdrawing must be as easy as giving.** After withdrawal, stop using the data for that purpose. | §3.1 consent screen with one-tap withdraw. |
| **Children (under 18): verifiable parental consent** (s.9(1), Rule 10). | Before processing a child's data, get consent from a parent whose identity and adulthood have been verified, for example against details the school already holds or a government-issued token. | Demo simulates "વાલી ચકાસણી (ડેમો)" via GR + last 4 mobile digits + simulated OTP. |
| **No harm to the child's well-being** (s.9(2)). | No processing likely to have a detrimental effect on the child. Commentary says **this survives every exemption**. | No leaderboards, no public shaming lists, no "RTE" labels visible to peers. |
| **No tracking, behavioural monitoring or targeted ads aimed at children** (s.9(3)). | The default rule bans all three. Consent cannot override the ban. | No analytics, no trackers, no ad slots, no engagement profiling. |
| **Educational-institution exemption** (Rule 12 + Fourth Schedule, verify numbering). | Commentary says schools are exempt from the parental-consent and tracking rules **only for their educational activities and for the safety of enrolled children**. The exemption **does not cover** targeted advertising, commercial use or tracking beyond that purpose. Attendance, homework, results and an absence alert are in scope. Marketing photos, a public achievements list or selling data are not. | Core school records are "required for education"; photos, public achievements and health data are separate opt-ins anyway (good practice, and it keeps the demo safe if the exemption is read narrowly). |
| **Purpose limitation and data minimisation** (s.4–6). | Collect only what the stated purpose needs. Don't reuse data for a new purpose without fresh notice and consent. | No Aadhaar on public forms; Aadhaar optional, last 4 only; no caste on parent/student screens. |
| **Accuracy** (s.8(3)). | Keep data that affects decisions (results, LC, fee dues) complete and correct. | Correction request in §3.4. |
| **Security safeguards** (s.8(5), Rule 6). | Reasonable measures: encryption, access control, **logs of access**, backups. Commentary says logs and related traffic data must be **kept at least 1 year** (Rule 6/8, verify). | §3.9 audit log; §3.10 staff lock; role-based field visibility. |
| **Breach notice** (s.8(6), Rule 7). | On a breach, tell **each affected person** without delay, in plain language: what happened, likely impact, what the school is doing, what they should do, and a contact. Tell the Data Protection Board at once, with a detailed report within **72 hours** (extendable by the Board). | Privacy notice explains this; Must-have "breach notice" template in §3.2. |
| **Retention and erasure** (s.8(7), Rule 8). | Erase data when the purpose is served or consent is withdrawn, **unless another law requires keeping it** (for example the GR register). The Third Schedule fixed periods target e-commerce, gaming and social media, not schools, so the school sets and publishes its own periods. | §3.8 retention table. |
| **Contact and grievance** (s.8(9)–(10), Rule 9, Rule 14). | Publish the contact of a person who answers privacy questions. Run a grievance process that resolves complaints within **90 days at most**. People must use this process before going to the Board. A Data Protection Officer is mandatory only for Significant Data Fiduciaries; a school is unlikely to be one, but a named grievance officer is good practice. | §3.3 fictional grievance officer. |
| **Data principal rights** (s.11–14). | **Access** (summary of data and processing, who it was shared with), **correction, completion, updating and erasure**, **grievance redressal**, and **nomination** of someone to act on death or incapacity. For a child, the parent exercises the rights. | §3.4 data-request form. |
| **Duties of the person** (s.15). | People must not file false or frivolous complaints or impersonate others. | One line in the request form. |
| **Penalties** (Schedule). | Commentary cites up to ₹250 crore for security failures and up to ₹200 crore each for breach-notice failures and children's-data violations (verify). | Context only. Don't put figures in the UI. |

### 1.2 RTE Act 2009: 25% quota families (s.12(1)(c))

- RTE children are admitted through the state lottery and pay ₹0. The state reimburses the school.
- The RTE Act and the Model/State RTE Rules require that children admitted under 12(1)(c) are **not segregated** from other children (same classrooms, same timings) and are **not discriminated against** in entitlements such as books, uniform, library, ICT, sports and extracurricular activities. This is in the Central Model Rules 2010 and the Gujarat RTE Rules 2012; **verify the exact rule numbers.**
- **Product rule derived from that:** RTE status is a *finance and compliance* attribute. Only the clerk and principal need it per child, and the trustee in aggregate. **No screen, printout, ID card, roll list, notice, report card or group message that a peer, another parent or a teacher sees may reveal it.** Fee screens must not create a visible difference such as a "free" badge on class lists or an RTE flag on the attendance roll.
- Exclusion should be silent. RTE children are left out of defaulter lists and fee reminders without any label. They are never left out of activities, trips or events.

### 1.3 Child safety (POCSO and school-safety norms)

- **POCSO Act 2012, s.19:** anyone, school staff included, who learns of or suspects a sexual offence against a child must report it to the Special Juvenile Police Unit or the local police. **s.23** (and JJ Act s.74) forbid disclosing a child victim's identity. Product consequence: the portal must **never** hold, show or publish incident details about a child. A safety concern goes offline to the designated person. The portal only shows *where to get help*.
- **NCPCR Manual on Safety and Security of Children in Schools** (2021) and the Ministry of Education's school safety guidelines (2021): a school safety committee, staff police verification, CCTV policy, transport safety (van attendant, GPS/speed governor in school vehicles in many states), a code of conduct, and child-friendly reporting channels.
- **Help channels a child can use:** Childline **1098** (now integrated with ERSS **112**) and the **POCSO e-Box** (NCPCR). NCERT prints 1098 and the e-Box inside textbooks. *PM decision needed:* 01 §8 item 15 bans real phone numbers. Allow an exception for national child helplines (1098, 112), because hiding them would be the less safe choice.
- **Photo-consent practice:**
  - Opt-in per purpose: internal notice board, school website, social media or press.
  - **Never name a child next to a photo.** Never put a photo together with the class or village.
  - Prefer group photos to individual portraits. Nothing from changing, swimming or other sensitive settings.
  - Strip location (EXIF) data. Staff don't use personal phones to store photos.
  - Withdrawal removes the photo from future use and from online galleries within a set time.
  - Older children's own wishes count too ("assent").
- **No surveillance of children's behaviour** beyond what education and safety need: no mood tracking, discipline scores, screen-time logging or ranking.

### 1.4 Accessibility (WCAG 2.2 AA)

- WCAG 2.2 became a W3C Recommendation on 5 Oct 2023. **01 NFR-06 still says "2.1 AA" and should be upgraded to 2.2 AA.**
- The 2.2 additions that matter most here:
  - **2.4.11 Focus Not Obscured:** the sticky bottom tab bar must not hide the focused field.
  - **2.5.7 Dragging Movements:** the admission kanban needs buttons, not drag only.
  - **2.5.8 Target Size Minimum:** 24px minimum. Our own NFR-04 already asks for 44px.
  - **3.2.6 Consistent Help:** the help, privacy and grievance links stay in the same place on every view.
  - **3.3.7 Redundant Entry:** don't ask a logged-in parent to retype the child's details in the request form.
  - **3.3.8 Accessible Authentication:** the staff unlock must allow paste and must not use a puzzle.
- From 2.1: **2.2.1 Timing Adjustable** means the staff session lock must warn the user and let them extend.
- **Low-literacy and older users** (Rameshbhai, Geetaben, Kantilal on an old iPad):
  - Pair every icon with a short Gujarati label.
  - One task per screen and big buttons.
  - Gujarati numerals with consistent formats.
  - Read-aloud where possible.
  - No jargon such as "data principal". Use "આપ" and "આપનું બાળક".

---

## 2. Role × data access matrix

**Legend**

| Code | Meaning |
|---|---|
| **F** | Full, for every relevant record |
| **O** | Own record only (the student's self, the parent's own linked child, the applicant's own application) |
| **C** | Own class or section only (class teacher; a subject teacher sees only their subject's marks) |
| **M** | Masked: last 4 digits only |
| **R** | Masked by default, with a "બતાવો" (reveal) tap that writes an audit entry |
| **A** | Aggregates only (counts, %, ₹ totals). No names, and no rows that identify a child |
| **—** | No access |

Other parents are not a column because they are simply "Parent" for someone else's child. **A parent's access is always O, so another parent sees nothing about a child who is not theirs.** That includes RTE status, fees, health data, marks, attendance and photos without consent.

| # | Data / field | Visitor | Student | Parent | Teacher | Principal | Clerk | Trustee |
|---|---|---|---|---|---|---|---|---|
| 1 | Child name, class, roll | — | O | O | C | F | F | A ¹ |
| 2 | DOB, place of birth | — | O | O | C (DOB only) | F | F | — |
| 3 | GR number | — | O | O | C | F | F | — ¹ |
| 4 | PEN / APAAR ID | — | — | O (M) | — | M | R | — |
| 5 | Aadhaar (optional, **last 4 stored only**) | — | — | O (M) | — | M | M | — |
| 6 | Parent names | — | O | O | C | F | F | — |
| 7 | Parent mobile | — | — | O (M; own reveal) | C (M) | R | R | — |
| 8 | Address / village | — | — | O | C (village only) | F | F | A (by zone, for van) |
| 9 | Social category, religion | — | — | O | — | F | F | A |
| 10 | **RTE status** | — | — | O ² | **—** | F | F | A |
| 11 | Fee ledger, dues, receipts | — | — | O | **—** | F | F | A |
| 12 | Concession type and reason | — | — | O | — | F | F | A ³ |
| 13 | Defaulter names | — | — | — | — | F | F | **A only** (change from TRU-02) |
| 14 | **Health: allergies, emergency medicine, emergency contact** | — | — | O (edit) | **C** (read) ⁴ | F | — | **—** |
| 15 | Health: other conditions, disability notes | — | — | O (edit) | C (only the "what to do" line) ⁴ | F | — | — (A only for UDISE CWSN counts) |
| 16 | Attendance (daily marks) | — | O | O | C | F | A (+ totals for LC) | A |
| 17 | Leave reason text | — | O | O | C | Type only | — | — |
| 18 | Marks, grades, teacher remarks | — | O | O | C (own subject) | F | — (LC "progress" field only) | A (pass %, grade distribution) |
| 19 | Homework done / parent-seen | — | O | O | C | A | — | — |
| 20 | Photos of the child | Only with "website" consent, illustrated | O + class photos with consent | O + class photos with consent | C | F | — | Same as visitor |
| 21 | Notice acknowledgements | — | O | O | C (class notices) | F | — | A |
| 22 | Parent ↔ teacher notes | — | — | O | C (own threads) | On escalation only (audited) | — | — |
| 23 | Consent records | — | — | O (edit) | C (read the photo and health flags only) | F | F (read) | A |
| 24 | Data requests and grievances | Own (by request ID) | — | O | — | F (grievance officer) | F (handles) | A |
| 25 | Admission enquiry records | Own: status, clerk note and GR only, via ID + last 4 | — | — | — | F | F | A (pipeline counts) |
| 26 | Recruitment applicants | Own status via ANV-JOB ID + last 4; never scores | — | — | — | F | F (documents) | Shortlisted for approval: name, qualification, score, proposed pay |
| 27 | Staff personal data (phone, DOB, address, salary) | Public profile: name, subject, qualification, years of service; illustrated avatar | — | Class teacher's name only | Own | F | F (HR fields) | Salary in approval items only; otherwise A |
| 28 | Donors | Name only if the donor agreed, else "અનામી દાતા" | — | — | — | F | F | F |
| 29 | Demo SMS outbox | — | — | O (messages sent to them) | — | F | F | — |
| 30 | Audit log | — | — | — | — | F | — | — |
| 31 | Van live position (the van, not the child) | — | — | Only if the child uses that van route | — | F | F | — |

Notes:
1. **Trustee approvals** (trust-support concessions, defaulter escalations) show **GR + class + amount**. The child's name is hidden behind a "બતાવો" reveal, which is audited and available to the trustee only for items awaiting their decision.
2. The parent of an RTE child sees "ફી: માફ" on *their own* fee screen. Use neutral wording ("સરકારી યોજના હેઠળ ફી માફ") and avoid a large "RTE" badge, because a child often uses the parent's phone (persona P2).
3. A staff-ward concession can identify a staff member's child, so the trustee sees it only in totals.
4. A teacher (class teacher and subject teachers of that section) needs to know about an allergy or an emergency medicine to keep the child safe. They don't see the fee ledger, RTE status, category or religion. Subject teachers of other classes see nothing.

**Implementation rule (Must).** Encode this matrix as one constant, for example `ACCESS[role][field] = 'F'|'O'|'C'|'M'|'R'|'A'|'-'`, plus a single helper `can(role, field, record)`. Every renderer, the **command palette search**, CSV/print generators and the read-aloud feature must go through `can()`. Don't scatter `if (role === …)` checks.

---

## 3. Concrete UI requirements for the demo

All of these are labelled "ડેમો" where they simulate a real process. New store keys: `consents`, `health`, `audit`, `dataRequests`, `privacySettings`. Add them to `anandvan.v1` and to the reset/seed.

### 3.1 Parent consent screen, "મારી મંજૂરીઓ" (`#/parent/consent`)

**When it appears**
- As an interstitial the first time the parent role opens. It can be skipped, but the skip shows a reminder chip.
- Permanently under parent ▸ "મારી મંજૂરીઓ".
- Linked from the privacy notice.

**Header**
- "હેતવીની માહિતી માટે આપની મંજૂરી".
- One line: "આપ ગમે ત્યારે મંજૂરી બદલી કે પાછી ખેંચી શકો છો."

**Block A: required for schooling (no toggle)**
- Admission, attendance, homework, marks, fees, certificates and absence SMS are labelled "શિક્ષણ અને સલામતી માટે જરૂરી".
- A "વધુ જાણો" link opens the notice section.
- Being honest here matters. These rely on the school's educational purpose and the legal record-keeping duties, not on a toggle that would break the school if switched off.

**Block B: optional choices.** Each is a separate switch. **All are OFF by default, never pre-ticked.** Each shows the purpose, who sees it and how long it is kept.

| Key | Gujarati label | Purpose / who sees | Effect when OFF |
|---|---|---|---|
| `health` | આરોગ્ય માહિતી (એલર્જી, દવા, તાત્કાલિક સંપર્ક) | Safety in school. Seen by the class teacher and principal. | The health form is hidden and the teacher sees "માહિતી આપેલ નથી". |
| `photoInternal` | શાળાની અંદર ફોટા (વર્ગ/શાળાનું બોર્ડ, વાલી પોર્ટલ) | Seen by the class's parents and staff. | The child's face is blurred or replaced by an illustration. |
| `photoWebsite` | શાળાની વેબસાઇટ ગેલેરી | Public. **Never with the child's name.** | Excluded from the public gallery. |
| `photoMedia` | સમાચારપત્ર / સોશિયલ મીડિયા | Public. **Never with the child's name.** | Excluded. |
| `achievementsPublic` | જાહેર સિદ્ધિ યાદીમાં પ્રથમ નામ અને ધોરણ | Public achievements page (PUB-11). | Shown as "ધોરણ ૫ની એક વિદ્યાર્થિની". |
| `vanLocation` | સ્કૂલ વાનનું સ્થાન જોવું | Parent sees **the van's** demo position on their route. | The tracker is hidden. |

**Controls**
- Save button: "મંજૂરી સાચવો".
- Each switch change opens an in-page confirm dialog (no `confirm()`). The dialog says, in plain Gujarati, what changes, for example: "ફોટા ૭ દિવસમાં વેબસાઇટ પરથી હટાવાશે. પહેલેથી છપાયેલ સામયિકમાંથી નહીં હટે."
- **Withdraw is one tap per item, plus a "બધી વૈકલ્પિક મંજૂરી પાછી ખેંચો" button.** It takes the same number of steps as giving consent.

**Verification (ડેમો)**
- On the first grant, a demo step reads "વાલી ચકાસણી (ડેમો): GR નં. અને મોબાઇલના છેલ્લા ૪ અંક + OTP (સિમ્યુલેટેડ ૧૨૩૪)".
- A note says: "સાચી સિસ્ટમમાં વાલીની ઓળખ શાળાના રેકોર્ડ / DigiLocker જેવા માધ્યમથી ચકાસાશે".

**Record**
- `consents[studentId] = { noticeVersion, items: {key: {granted: bool, at, by: userId, method: 'demo-otp'}}, history: [...] }`.
- Every change writes an `audit` entry (`consent_change`).
- The screen shows a "ઇતિહાસ" list (date, item, granted or withdrawn).

**Effects elsewhere**
- The gallery, teacher view, public achievements and van tracker read these flags live.
- Seed: Hetvi has `health` and `photoInternal` ON. Two classmates have everything OFF, so QA can see the blur and placeholder states.

**Child-friendly line on the student portal** (read-only): "તારા ફોટા અને માહિતી વિશે તારાં મમ્મી-પપ્પાએ પસંદગી કરી છે. કંઈ ન ગમે તો શિક્ષક કે ઘરે કહેજે."

### 3.2 Privacy notice page in Gujarati (`#/privacy`, "ગોપનીયતા")

- Linked from every footer, next to the disclaimer.
- Linked from the enquiry form (PUB-05), the recruitment apply form and the consent screen.
- Use `<h2>` sections, ≤ 15 words per sentence where possible, a version number and a date.
- **Draft copy for the developer** (the UX reviewer should polish it):

```
ગોપનીયતા સૂચના (ડેમો) · આવૃત્તિ ૧.૦ · તા. ૦૯/૧૨/૨૦૨૬

આનંદવન પ્રાથમિક શાળા (આનંદવન કેળવણી મંડળ) આપની અને આપના બાળકની માહિતી સાચવે છે.
આ પાનું સાદી ભાષામાં કહે છે: કઈ માહિતી, શા માટે, કોણ જુએ, કેટલો સમય, અને આપના અધિકારો.

૧. અમે કઈ માહિતી લઈએ છીએ
• બાળકનું નામ, જન્મ તારીખ, ધોરણ, GR નંબર
• વાલીનું નામ, મોબાઇલ નંબર, ગામ/વિસ્તાર
• હાજરી, ગૃહકાર્ય, ગુણ, ફી અને પાવતી
• આપ મંજૂરી આપો તો જ: આરોગ્ય માહિતી (એલર્જી, દવા) અને ફોટા
• આધાર ફરજિયાત નથી. આપો તો અમે ફક્ત છેલ્લા ૪ અંક રાખીએ છીએ.

૨. શા માટે
• પ્રવેશ, ભણતર, હાજરી, પરિણામ, ફી અને પ્રમાણપત્ર માટે
• બાળકની સલામતી માટે (ગેરહાજરીનો SMS, એલર્જીની જાણ)
• સરકારી નિયમ મુજબના રિપોર્ટ (જેમ કે UDISE+) માટે – ફક્ત કુલ આંકડા
અમે આ માહિતી જાહેરાત માટે વાપરતા નથી, કોઈને વેચતા નથી,
અને બાળકની ઑનલાઇન પ્રવૃત્તિ પર નજર (ટ્રેકિંગ) રાખતા નથી.

૩. કોણ જોઈ શકે
• આપ: ફક્ત આપના બાળકની માહિતી
• વર્ગ શિક્ષક: પોતાના વર્ગની હાજરી, ગુણ અને એલર્જી – ફીની વિગત નહીં
• કારકુન: પ્રવેશ, ફી અને પ્રમાણપત્ર માટે જરૂરી માહિતી
• આચાર્ય: શાળા ચલાવવા જરૂરી માહિતી
• ટ્રસ્ટીઓ: ફક્ત કુલ આંકડા – કોઈ બાળકની આરોગ્ય કે અંગત વિગત નહીં
• બીજા વાલીઓ: આપના બાળકની કોઈ માહિતી નહીં
RTE હેઠળ પ્રવેશ પામેલ બાળકની ઓળખ વર્ગમાં કે બીજા વાલીઓ સામે ક્યારેય જાહેર થતી નથી.

૪. કેટલો સમય રાખીએ  →  (કોષ્ટક: વિભાગ ૩.૮ મુજબ)

૫. આપના અધિકારો
• માહિતી જોવાનો અને નકલ મેળવવાનો
• ખોટી માહિતી સુધારવાનો
• જરૂર ન હોય તે માહિતી કાઢી નાખવાનો
  (કાયદાથી રાખવી પડે તે સિવાય – જેમ કે GR રજિસ્ટર)
• આપેલી મંજૂરી ગમે ત્યારે પાછી ખેંચવાનો – આપવા જેટલું જ સહેલું
• ફરિયાદ કરવાનો, અને આપના વતી કોઈને નામાંકિત કરવાનો
[ માહિતી વિનંતી ફોર્મ ]   [ મારી મંજૂરીઓ ]

૬. માહિતી લીક થાય તો
અમે વહેલી તકે આપને જાણ કરીશું: શું થયું, કઈ માહિતી, અમે શું કરીએ છીએ
અને આપે શું કરવું. ડેટા પ્રોટેક્શન બોર્ડ ઑફ ઇન્ડિયાને પણ જાણ કરીશું.

૭. ફરિયાદ અધિકારી  →  (વિભાગ ૩.૩)
૭ દિવસમાં ફરિયાદ મળ્યાની જાણ, વધુમાં વધુ ૯૦ દિવસમાં ઉકેલ.
સંતોષ ન થાય તો ડેટા પ્રોટેક્શન બોર્ડ ઑફ ઇન્ડિયા સમક્ષ ફરિયાદ કરી શકો.

૮. બાળકોની સલામતી
કોઈ બાળક મુશ્કેલીમાં હોય તો: ચાઇલ્ડલાઇન ૧૦૯૮ · કટોકટી ૧૧૨ · POCSO ઈ-બોક્સ (NCPCR)

ડેમો નોંધ: આ વેબસાઇટ કાલ્પનિક છે. અહીંનો બધો ડેટા ફક્ત આપના બ્રાઉઝરમાં (localStorage)
રહે છે, ક્યાંય મોકલાતો નથી. "ડેમો ડેટા રીસેટ" થી બધું ભૂંસાઈ જાય છે.
ફોન્ટ Google Fonts પરથી લોડ થાય છે; તે સિવાય કોઈ બહારની સેવા વપરાતી નથી.
```

- **Breach-notice template (Should).** Add a principal-only "ભંગ સૂચના નમૂનો (ડેમો)" card with fill-in fields:
  - what happened and when
  - which data
  - likely impact
  - steps taken
  - what parents should do
  - the contact

  It produces the parent message plus a reminder: "બોર્ડને તરત જાણ; વિગતવાર રિપોર્ટ ૭૨ કલાકમાં (ચકાસો)". It does not send anything.

### 3.3 Grievance officer (fictional)

Shown on `#/privacy`, the contact page, the data-request form and the footer link "ફરિયાદ / ગોપનીયતા".

```
ફરિયાદ અધિકારી (ગોપનીયતા): શ્રીમતી ભારતીબેન ત્રિવેદી (કાલ્પનિક), ટ્રસ્ટી, આનંદવન કેળવણી મંડળ
ફોન: ૯૦૦૦૦ ૦૦૧૯૯ (ડેમો) · ઈમેલ: privacy@anandvan.example
સમય: સોમ–શુક્ર ૧૧:૦૦–૧:૦૦ · રૂબરૂ: શાળા કચેરી, સ્ટેશન રોડ, વિસનગર
```

- The name must not collide with any seeded teacher. The developer checks it against the D4 staff seed.
- The phone follows the `90000 00xxx` rule. The email uses `.example`.
- Requests land in a "ગોપનીયતા વિનંતીઓ" queue. The principal acts as grievance officer in the demo, and the clerk handles the requests.

### 3.4 Data-request form, "મારી માહિતી – વિનંતી" (`#/privacy/request`)

**Who can use it.** Parent (for the child or self), staff (self), visitor/enquirer (with enquiry ID + last 4 digits) and applicant (ANV-JOB ID + last 4).

**Fields**
- **Request type** (radio with icons):
  - "મારી માહિતી જુઓ / નકલ" (access)
  - "સુધારો" (correction)
  - "કાઢી નાખો" (erasure)
  - "મંજૂરી પાછી ખેંચો" (links to §3.1)
  - "ફરિયાદ" (grievance)
  - "નામાંકન" (nominate a person)
- **For whom:** pre-filled from the logged-in role (WCAG 3.3.7). A parent picks among linked children.
- **Which field** (for correction). Pick from a list (name spelling, DOB, mobile, address…), then enter the new value and an optional note.
- **Details:** ≤ 500 characters.
- **Contact preference:** SMS (demo) or in portal.
- **Checkbox:** "માહિતી સાચી છે; ખોટી કે ખોટા નામે વિનંતી ન કરવી (કાયદાકીય ફરજ)".

**On submit**
- Create ID `DPR-2026-0001`, status `submitted`, an acknowledgement toast and a demo SMS.
- Show the **due date (+90 days)** in Gujarati numerals.

**"મારી માહિતી" access view** (Must for the parent)
- An instant, read-only, human-readable summary of everything stored for the linked child, grouped by heading: identity, contact (masked), attendance summary, marks, fees, health, consents, and who the data was shared with ("UDISE+ – ફક્ત કુલ આંકડા (ડેમો)").
- A "છાપો" button with the print warning (§3.11) and "JSON ડાઉનલોડ (ડેમો)".

**Staff side (clerk, principal)**
- Queue with filters: `submitted → in_review → completed | partly_done | declined`.
- A **reason is required for declined or partial**. Example: "GR રજિસ્ટરની નોંધ કાયમી રાખવી કાયદાથી જરૂરી છે; મોબાઇલ નંબર સુધાર્યો."
- An approved correction actually updates the record (for example the parent mobile).
- An approved erasure clears optional fields (health, photos, Aadhaar last 4) and keeps the statutory ones.
- Every action is audited.

**Seed** two requests: one open correction (mobile number) and one closed erasure (health data after the child left).

### 3.5 Masking of mobile, Aadhaar and IDs

**Helpers**
- `maskPhone('9000000178')` → `×××××-×૦૧૭૮`. Screen readers hear "છેલ્લા ચાર અંક ૦૧૭૮" via `aria-label`.
- `maskId(v, keep=4)` for Aadhaar, APAAR and PEN → `×××× ×××× ૧૨૩૪`.

**Storage**
- **Aadhaar:** collect it only at the clerk's admission step and only as optional ("જો હોય તો"). **Store only `aadhaarLast4` (or `aadhaarOnFile: true/false`). Never store the 12 digits.**
- The input accepts 12 digits, keeps the last 4, then clears the field. The help text says why: "ફક્ત છેલ્લા ૪ અંક સચવાય છે".
- Never collect Aadhaar on the public enquiry form or the recruitment form.

**Reveal**
- The clerk and principal get a "બતાવો" eye button for the full mobile, needed at the counter or for an emergency call.
- It shows the number for 30 s, then re-masks, and writes `audit {action:'reveal', field:'parentPhone'}`.
- The parent sees their own number masked, with a reveal that is not audited.

**Masked everywhere by default:**
- TEA-05 class register
- CLK-01 enquiry queue
- PRN-04 non-reader list
- SMS outbox "to" column
- Recruitment applicants
- Staff list
- Print and CSV (see §3.11)

**Tap-to-call.** `tel:` links are only for the school's own published number. Never generate `tel:` or `wa.me/<number>` for parents (02 risk 4 already says this).

### 3.6 Gallery and photos

- **Keep PUB-07 as SVG/CSS illustrations** (it already is). The demo must never contain photos of real children.
- **Demonstrate the consent rule** by adding a "ફોટો સંમતિ" chip on gallery tiles, plus 2–3 "photo-style" tiles with blurred faces (`filter: blur(8px)` on an illustrated face layer) and a caption: "સંમતિ ન હોવાથી ચહેરો ઝાંખો કર્યો છે (ડેમો)".
- **Captions never contain a child's name.** Use the event, date and class at most: "વાર્ષિકોત્સવ ૨૦૨૬ – ધોરણ ૫".
- Lightbox alt text describes the scene, not the identity.
- Parent portal "વર્ગના ફોટા" (optional, Should): shows class-event illustrations. A child without `photoInternal` consent is rendered as a neutral silhouette.
- Teacher public profiles (D4): **illustrated initials or avatars, no staff photos** unless the staff member consents. No phone, DOB or home address on the public page.
- Add a staff guideline to the about page or staff notice: "ફોટા શાળાના ઉપકરણથી જ; વ્યક્તિગત ફોનમાં બાળકોના ફોટા ન રાખવા; બાળકનું નામ ફોટા સાથે ન લખવું."

### 3.7 No tracking scripts, plus a Content Security Policy

- Zero analytics, tag managers, pixels, A/B tools, error trackers, chat widgets, map embeds, YouTube embeds or social buttons that load third-party code. 01 NFR-09 already says no analytics; this makes it testable.
- Add to `<head>`:
  ```html
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
  <meta name="referrer" content="no-referrer">
  ```
  Then no data can leave the page even by mistake: `connect-src 'none'` blocks fetch and XHR. Developer: test that the CSP doesn't break inline SVG or `data:` downloads, and relax only what is needed.
- No browser fingerprinting, no `navigator.geolocation`, no camera or microphone, no `localStorage` of page-view history.
- **Student portal:** don't log time-on-page, clicks or game attempts. The ઘડિયા/કક્કો games already store nothing; keep it that way. Stars count only homework done and attendance (educational purpose). **No leaderboards or comparisons** (STU-03 already says so).
- **Read-aloud (v1.1).** In Chrome, some Gujarati voices are *network* voices that send the text to a cloud service. Prefer voices with `voice.localService === true`. If only a network voice exists, read only public or non-personal text (notices, homework titles), never names, marks, fees or health data. Otherwise hide the button.
- **Google Fonts** sends the visitor's IP address to Google. Acceptable for the demo (NFR-01) and disclosed in the notice. A real deployment should self-host the fonts.

### 3.8 Retention notes

Show them on `#/privacy` as a table, and as small "રાખવાનો સમય" hints in the clerk's register, enquiry queue and recruitment list. Periods marked "school policy" are proposals for the school to adopt. Verify the statutory ones with the Gujarat education department and an accountant.

| Data | Proposed retention | Basis |
|---|---|---|
| Admission enquiry, **not admitted** | Delete 6 months after the admission season closes (for 2027-28: 31 Dec 2027) | Purpose over (school policy) |
| GR register entry, LC counterfoil | **Permanent** | State school-record rules (verify) |
| Attendance, marks, homework | Current year + 3 years; summary results kept with the GR | School policy |
| Fee receipts, day book, ledgers | 8 years | Trust accounts and tax law (verify) |
| Health data | Until withdrawn, or until the child leaves + 30 days | Consent; purpose over |
| Photos (internal / website / media) | Until withdrawn; website photos removed 1 year after the child leaves | Consent |
| Demo SMS / notification log | 1 year | Rule 8 minimum for logs (verify) |
| Audit log | At least 1 year (demo: last 500 entries) | Rule 6/8 (verify) |
| Data requests and grievances | 1 year after closure | School policy |
| Recruitment, unsuccessful applicants | 6 months after the vacancy closes | School policy |
| Recruitment, joined staff | Moves into the staff record | Employment records |
| Van location | **No history stored**; live only during route hours | Minimisation |

**Demo action (Should).** Add a clerk "જૂની માહિતી સાફ કરો (ડેમો)" card. It lists the seeded records past retention (for example 2 rejected 2025-26 enquiries) and offers "કાઢી નાખો". Deleting writes an audit entry and leaves a tombstone ("ID ANV-2026-0004 – નિયમ મુજબ કાઢી નાખ્યું").

### 3.9 Audit log of sensitive views and changes (principal), "ઓડિટ લોગ"

**Store**

```js
audit: [{ id, at, role, userId, action, entity, recordId, fields: [], note }]
```

- `action` is one of `view | edit | reveal | export | print | consent_change | data_request | delete | lock | unlock`.
- The log is append-only: there is no edit or delete in the UI, and it is capped at 500 entries (FIFO).
- It is separate from the existing activity log (`log`, SYS-07), which records workflow events.

**Events that must be logged:**
- opening an individual student's **health** section (teacher or principal)
- opening the **RTE register** (CLK-11) or any individual RTE row
- opening an individual **fee ledger** (clerk, principal; trustee reveal)
- **revealing** a masked phone, PEN or APAAR
- editing a student record, health data, concession, marks after publish, or attendance after submit
- every **print** of a class register, GR register, LC, bonafide or receipt, and every **CSV export**
- consent changes, data-request status changes, and retention deletes
- staff lock and unlock (§3.10)

**Principal view** (`#/principal/audit`)
- Filters: date, role, action, student.
- Gujarati sentence rendering, for example: "૦૯/૧૨ ૧૧:૦૪ · કારકુન મહેશભાઈ પંચાલે હેતવી પટેલ (GR ૪૫૧૨)નો મોબાઇલ નંબર જોયો".
- Highlight unusual patterns (Should): more than 20 record views in 10 minutes, any export outside school hours.

**Parent view.** The "મારી માહિતી" summary (§3.4) can show "આપના બાળકની માહિતી કોણે જોઈ" as role + date only, without staff names (Should).

**Seed** about 15 entries spread over the last week.

### 3.10 Session timeout and lock for staff roles (demo)

**Applies to** teacher, principal, clerk and trustee. Student and parent are not auto-locked; they get a visible "બહાર નીકળો" button and a shared-phone tip.

**Idle timer.** No pointer or keyboard input for **5 minutes** triggers a warning dialog: "સુરક્ષા માટે ૬૦ સેકન્ડમાં સ્ક્રીન લૉક થશે" with a countdown in an `aria-live` region and a big "ચાલુ રાખો" button. This satisfies WCAG 2.2.1 (warn and allow extension, with at least 20 s to respond).

**Lock**
- A full-screen overlay "સ્ક્રીન લૉક છે".
- **The underlying view is un-rendered**, replaced by an empty container, so sensitive data isn't just blurred behind it.
- Unlock with "ડેમો PIN: ૧૨૩૪", shown on screen because this is a demo.
- The PIN field accepts paste and Gujarati or ASCII digits, uses `inputmode="numeric"` and has no CAPTCHA (WCAG 3.3.8).
- "ભૂમિકા બદલો" is offered as an alternative.
- On unlock, return to the same hash route.

**Manual lock.** A "લૉક" button in the staff top bar.

**Role switch.** Switching from a staff role to any other role clears the staff view. Switching back to a staff role on the same device re-asks for the demo PIN (Should).

**QA hook.** `privacySettings.lockMinutes` (default 5) can be set to 1 from a "ડેમો સેટિંગ" control in the principal settings, so QA can test without waiting.

**Real-product note** for the about-demo page: "સાચી સિસ્ટમમાં દરેક વ્યક્તિનું પોતાનું લૉગિન, OTP અને સર્વર-બાજુ પરવાનગી હશે; આ ડેમોમાં ભૂમિકા બદલવી ફક્ત પ્રદર્શન માટે છે."

### 3.11 Print and export warnings

**Before any print or download that contains personal data** (class register TEA-05, GR register CLK-06, the register CSV in backlog #14, defaulters, RTE register, LC, bonafide, report card, the "મારી માહિતી" printout), show an in-page dialog:

```
આ દસ્તાવેજમાં બાળકોની અંગત માહિતી છે.
• જરૂર હોય તેટલી જ નકલ છાપો/સાચવો • કામ પૂરું થાય પછી ફાઇલ કાઢી નાખો
• વોટ્સએપ ગ્રુપમાં કે જાહેરમાં શેર ન કરો
હેતુ: [ પ્રમાણપત્ર | ઓફિસ રેકોર્ડ | સરકારી રિપોર્ટ | અન્ય ]
[ ] હું સમજું છું        [ રદ કરો ]  [ છાપો / ડાઉનલોડ ]
```

- The action button stays disabled until the box is ticked.
- The choice is written to `audit` with the purpose.

**Single receipts** printed by the parent for their own child skip the dialog; the watermark is enough.

**Printed footer** on registers and lists: "ગોપનીય · છાપનાર: કારકુન (ડેમો) · તા. ૦૯/૧૨/૨૦૨૬ ૧૧:૦૪". This is in addition to the existing "નમૂનો / ડેમો" watermark.

**CSV export defaults (minimisation)**
- Default columns: GR, name, class, gender, DOB.
- Parent mobile is **masked** in the export unless the principal ticks "પૂરો નંબર".
- **RTE, category, religion, health, Aadhaar and fees are excluded by default.** They are only available to the principal, each behind a separate tickbox with a warning.
- File name: `anandvan-register-2026-12-09-DEMO.csv`.

**UDISE+ export** (CLK-08) is aggregate-only and needs just a lighter note.

**Bonafide "share as image"** (02 P4): drop it, or show the same warning, because WhatsApp images spread uncontrolled.

### 3.12 School-van GPS demo labelling

- **Title:** "સ્કૂલ વાન ક્યાં છે? (ડેમો)".
- **Permanent banner on the map:** "આ ડેમો **વાન**નું અંદાજિત સ્થાન બતાવે છે, **બાળકનું નહીં**. કોઈ સાચું GPS કે આપના ફોનનું સ્થાન વપરાતું નથી."
- The van position is computed from the clock (02 R2). **Never call `navigator.geolocation`**, and never show or store any child's location, boarding or alighting.
- Visible only to parents whose child has `van` set **and** `vanLocation` consent, and only for that child's route.
- Live only during route hours, for example 9:40–10:30 and 17:00–17:50. Outside those hours it says "વાન હાલ રૂટ પર નથી".
- **No location history or replay** is stored.
- Show the transport-safety facts as static demo text: "વાનમાં મહિલા સહાયક, વાહન ફિટનેસ અને ડ્રાઇવર ચકાસણી – ડેમો માહિતી".
- **Scope conflict to resolve (PM):** 01 §9 lists "van routes and tracking" as out of scope, but 03 backlog #16 includes the simulated tracker. If it stays, it must follow these rules.

### 3.13 Child-safety touches (small, Must)

- **Student portal "મદદ" card** (always reachable, friendly illustration):
  - "તને કોઈ વાતે ડર લાગે, કોઈ ખોટી રીતે અડકે કે હેરાન કરે તો – વિશ્વાસુ શિક્ષક, આચાર્ય કે ઘરે કહે."
  - "ચાઇલ્ડલાઇન ૧૦૯૮ (૨૪ કલાક, મફત)".
  - No form. The portal is not a reporting channel, which keeps incident data out of the system.
- **Principal "બાળ સુરક્ષા" panel** (static, ડેમો):
  - Child-safety committee members (fictional).
  - The POCSO s.19 duty to report, as a one-liner.
  - Staff police-verification status counts.
  - The POCSO e-Box and 1098 info.
- **WF-8 recruitment:** add a **"પોલીસ વેરિફિકેશન + આચારસંહિતા સ્વીકાર (ડેમો)" checkbox step before "joined"**. Joining is blocked until it is ticked. This follows the NCPCR school-safety norm.

---

## 4. Fixes for risky items in the current requirements and backlog

| # | Source | Current text / behaviour | Risk | Required fix | Priority |
|---|---|---|---|---|---|
| F1 | 01 SYS-05; footer | SMS outbox "visible to principal and clerk **and in a footer link**" | Any visitor can read children's names, absences, fee amounts and phone numbers | Remove the public footer link. Outbox is principal and clerk only; a parent sees only messages sent to them. The "to" column is masked. | **Must** |
| F2 | 01 TEA-05 | Class register shows "parent name and **phone**"; printable | Full numbers on a teacher's phone and on paper | Phone masked (M), no reveal for teachers. Printing goes through the §3.11 dialog. | **Must** |
| F3 | 01 TRU-02 | Defaulter **names** for 5-અ shown to the trustee | Trustees don't need child names; a dignity risk | Trustee sees counts and ₹ by standard only. Names stay with the clerk and principal. | **Must** |
| F4 | 01 PAR-04 | "RTE – ફી માફ (free-ship)" label | The child often uses the parent's phone (P2), and "RTE" labelling marks the child | Use the neutral "ફી માફ (સરકારી યોજના હેઠળ)". No RTE badge in the student portal, roll lists, report cards, ID cards, receipts or homework lists. | **Must** |
| F5 | 01 students model + every class view | `rte: true` is available to every renderer | Accidental leakage on a teacher, student or peer screen | Gate it behind `can(role,'rte')`. The teacher has no RTE access at all (matrix row 10). QA test: search every teacher, student and parent DOM for "RTE" outside the parent's own fee page. | **Must** |
| F6 | 01 PRN-03 fee-reminder notice; CLK-09 bulk SMS; 02 P6 | Fee reminder to "all parents"; WhatsApp reminder text | RTE parents get confusing reminders; a defaulter text might be posted to a group | Exclude RTE families silently from fee targeting. Reminders go one-to-one only. Add copy: "ગ્રુપમાં નામ સાથે મોકલશો નહીં". Never publish a defaulter list in a notice. | **Must** |
| F7 | 03 #14 register CSV export (with BOM) | Exports the full register | Bulk PII leaves the system | Apply the §3.11 export rules: minimal columns, masked phone, RTE/category/religion/health/fees off by default, purpose dialog, audit. | **Must** |
| F8 | 03 #17 command palette | Global search "LC Patel", "ફી" | A parent or student could find other children | Search runs only over records `can()` allows for the current role. A visitor searches only public pages. Test: as parent, search "પટેલ" and get only Hetvi. | **Must** |
| F9 | 01 data model | No health entity, yet allergies are needed | The data gets stored ad hoc and over-shared | Add `health[studentId] = {allergies, emergencyMedicine, conditionsNote, whatToDo, emergencyContactRel, updatedAt, by}`, behind `health` consent. Teacher C, principal F, all others none. | **Must** |
| F10 | 01 §0.1 "Aadhaar is optional"; model has no field; 02 P13 "Aadhaar status" | Unclear how Aadhaar is stored | A full 12-digit store | Store `aadhaarLast4` or `aadhaarOnFile` only. Never on public or recruitment forms. Masked display. APAAR and PEN also masked. | **Must** |
| F11 | 01 PUB-06 tracking (ID + last 4 of mobile) | Unlimited guesses; shows the clerk note and GR | Enumeration of other families' applications | After 5 failed attempts, a 60 s cool-down ("થોડી વાર પછી પ્રયત્ન કરો"). Show only the child's first name + initial for confirmation. The clerk-note field gets a hint, "આ નોંધ વાલી જોઈ શકે છે – અંગત વિગત ન લખો". **Never show RTE or lottery status here.** | **Must** |
| F12 | 01 SYS-01 role picker; shared phone (P2/P3) | Any role in one tap with no lock | Staff data stays on screen on shared or unattended devices | §3.10 staff lock, plus a "ડેમો – સાચી સિસ્ટમમાં લૉગિન" note on the picker. | **Must** |
| F13 | 01 SYS-07 activity log (last 20, actions only) | No record of views, reveals, prints or exports | No accountability for sensitive access | Add the §3.9 `audit` store and principal view. | **Must** |
| F14 | 03 #16 van tracker vs 01 §9 | Scope conflict; risk that it implies tracking children | Implied child surveillance | §3.12 labelling and gating. PM resolves the scope. | **Must** (if kept) |
| F15 | 01 NFR-06 "WCAG 2.1 AA" | Out of date | Misses the 2.2 criteria (focus under the sticky nav, dragging) | Change to **WCAG 2.2 AA** and use the §5 checklist. | **Must** |
| F16 | 01 PUB-05 enquiry; WF-8 apply form | No privacy notice link; no retention | Collection without notice | Link the privacy notice from both forms with a "આ માહિતી કેમ?" line. Apply the §3.8 retention. | **Must** |
| F17 | 03 #19 / D4 public teacher profiles | Fields not specified | Staff personal data published | Public: name, subject, qualification, years, illustrated avatar, short bio. Never phone, DOB, address, salary or home village. | **Must** |
| F18 | 03 #20 WF-8 recruitment | Scores, documents and pay shown across roles; public tracking | Applicant data exposure; unsafe hiring | Public tracker shows status only. Scores go to the principal and trustee. Rejected applicants are deleted after 6 months. Add the **police-verification + code-of-conduct** step before "joined". | **Must** |
| F19 | 01 PUB-11 achievements | Child names on a public page | Public identification of children | Show only with `achievementsPublic` consent, as first name + std. Otherwise "ધોરણ ૫ની એક વિદ્યાર્થિની". Never a photo with a name. | **Should** |
| F20 | 01 PRN-04 non-reader list by name; PRN-01 low-attendance names | OK for the principal, but on a projector or shared screen | Shoulder-surfing | Keep it principal-only, add a "નામ છુપાવો" toggle (default on in "presentation mode"), and cover it with the staff lock. | **Should** |
| F21 | 02 R1 "My child today": "reached school 7:52", "ate meal and snack" | Per-child timing looks like tracking; meal is out of scope (D1) | Over-collection | Show only the attendance status and the teacher's note. No arrival timestamps, and remove the meal line. | **Should** |
| F22 | 03 v1.1 QR ID cards | No spec of the QR payload | A QR that encodes name, DOB, phone, blood group or RTE | The QR encodes an opaque ID only (for example `ANV:S507:checksum`). The card shows name, class, the school phone and the emergency contact relation. No RTE, no Aadhaar, no home address. | **Should** |
| F23 | 03 v1.1 read-aloud | Gujarati voices may be network-based | Personal text is sent to a cloud TTS | Use `localService` voices only for personal content (§3.7). | **Should** |
| F24 | 01 TRU-01 concessions; TRU-03 donors | A staff-ward concession identifies staff; donors listed publicly | Indirect identification | Trustee sees concession totals by type. Donor list has an "અનામી" option, with the default chosen per donor. | **Should** |
| F25 | 01 PAR-10 PTM slots | Booked slots may show other parents' names | Cross-parent exposure | Booked slots show only "બુક થયેલ". | **Should** |
| F26 | 01 LC fields (religion, caste) | Optional, blank by default; good | — | Keep blank by default. The principal must tick "ધર્મ/જ્ઞાતિ ઉમેરો" with a note "વાલીની વિનંતી હોય તો જ". | **Should** |
| F27 | NFR-01 Google Fonts | Third-party request | Disclosed IP to Google | Disclose it in the privacy notice. CSP whitelists only the fonts hosts. | **Should** |

---

## 5. Accessibility checklist for QA (WCAG 2.2 AA + low-literacy)

Run at 360, 768 and 1440 px, with A+ text size, keyboard only, and with a screen reader (TalkBack on Android with a Gujarati voice if available; NVDA or VoiceOver for a spot check). Each item is pass/fail.

**Perceivable**
- [ ] `<html lang="gu">`. English fragments (role sub-labels, "UPI", "GR") are wrapped in `lang="en"` (3.1.2).
- [ ] Text contrast ≥ 4.5:1, large text ≥ 3:1, UI borders, focus ring and icons ≥ 3:1 (1.4.3, 1.4.11). Check marigold or terracotta on cream specifically.
- [ ] Status is never shown by color alone: attendance letters હા/ગે/ર, installment status words, consent ON/OFF text plus switch position (1.4.1).
- [ ] Reflow at 320 CSS px with no 2-D scrolling except tables in their own scroll container (1.4.10). 200% zoom works (1.4.4).
- [ ] Text spacing override (line-height 1.5, letter-spacing 0.12em) doesn't clip Gujarati matras or conjuncts (1.4.12).
- [ ] Every meaningful SVG (charts, van map, gallery illustrations) has `<title>` or `aria-label`. Charts have a data table or text summary. Decorative SVGs are `aria-hidden="true"` (1.1.1).
- [ ] Masked numbers have a spoken label ("છેલ્લા ચાર અંક ૦૧૭૮"). The screen reader doesn't read "times times times".
- [ ] Blurred or illustrated faces in the gallery have alt text describing the scene and stating "ચહેરો સંમતિ વિના ઝાંખો".
- [ ] `prefers-reduced-motion` stops the line-art draw-in, the van dot animation and the star counter (2.3.3 good practice).

**Operable**
- [ ] Everything works by keyboard, with a logical tab order and a skip-to-content link (2.1.1, 2.4.1, 2.4.3).
- [ ] The focus ring is visible everywhere (2.4.7), and **a focused element is never hidden behind the sticky top bar or bottom tab bar** (2.4.11). Test by tabbing through the long forms (enquiry, data request, fee counter) at 360px.
- [ ] Touch targets ≥ 44×44 px (NFR-04; WCAG minimum 24×24, 2.5.8), including the consent switches, the reveal eye icon and the A−/A/A+ buttons.
- [ ] **Admission and recruitment kanbans:** every move can be done with a button ("આગળ મોકલો") as well as drag (2.5.7).
- [ ] **Staff idle lock:** the warning appears ≥ 20 s before locking, is announced via `aria-live`, and one key or tap extends it (2.2.1).
- [ ] The parent, student and visitor flows have no time limits. The tracking cool-down is announced and can be waited out.
- [ ] Dialogs (consent confirm, print warning, lock) trap focus, close with Esc where safe (not the lock), and return focus to the trigger.
- [ ] Page `<title>` updates per hash route in Gujarati (2.4.2). Headings are in order (h1 → h2).

**Understandable**
- [ ] **Consistent help** (3.2.6): the footer links "ગોપનીયતા · ફરિયાદ · મદદ · ડેમો ડેટા રીસેટ" and the "મદદ" card are in the same relative place on every view.
- [ ] Every input has a visible `<label>` (not placeholder-only). Errors are inline in Gujarati, linked with `aria-describedby`, and say how to fix the problem (3.3.1, 3.3.2, 3.3.3).
- [ ] **Redundant entry** (3.3.7): the data-request form, leave form and PTM booking pre-fill the child and parent from the logged-in role.
- [ ] **Accessible authentication** (3.3.8): the demo PIN and tracking inputs allow paste and accept Gujarati or ASCII digits. No CAPTCHA or puzzle.
- [ ] Consistent navigation and identification: the same icon and label for the same action across roles (3.2.3, 3.2.4).
- [ ] Changing a consent switch doesn't change context until the user confirms in the dialog (3.2.2).

**Robust**
- [ ] Toasts sit in one `aria-live="polite"` region. Errors that block a flow use `role="alert"` (4.1.3).
- [ ] Custom switches use `role="switch"` with `aria-checked`, and tabs use `role="tablist"` (4.1.2).
- [ ] No duplicate IDs and no console errors with a screen reader active.

**Low-literacy and older users (product checks)**
- [ ] Every portal home has ≤ 6 big tiles, each with an icon and a 1–3 word Gujarati label.
- [ ] Key sentences on the consent, privacy and request screens are ≤ 15 words. No legal terms without a plain gloss ("ડેટા ફિડ્યુશરી" never appears; "શાળા" is used).
- [ ] Numbers, dates and money use Gujarati numerals and one consistent format (NFR-05).
- [ ] A+ text size keeps the consent screen and print dialog fully usable with no clipped buttons.
- [ ] Tested on a 360 px low-end profile (4× CPU throttle): the consent screen and privacy notice are interactive in < 3 s.
- [ ] Usability spot test with "Geetaben" and "Kantilal" personas: withdraw photo consent in ≤ 3 taps, and find the grievance officer's phone in ≤ 2 taps from any page.

**Privacy QA (add to the 01 §8 Definition of Done)**
- [ ] Network tab shows requests only to `fonts.googleapis.com` / `fonts.gstatic.com`. The CSP is present. There are no `fetch`/XHR calls and no `navigator.geolocation` calls.
- [ ] As teacher, student, parent and visitor, the DOM text contains no "RTE" (except the parent's own neutral fee line), no full 10-digit mobile, no Aadhaar and no other child's fee or health data.
- [ ] As trustee: no child names in defaulters, no health data anywhere.
- [ ] Every print or CSV of a register shows the warning dialog and creates an audit entry.
- [ ] Withdrawing `photoWebsite` immediately blurs or removes the child's tiles in the public gallery. Withdrawing `health` hides the teacher's allergy view.
- [ ] Staff lock un-renders the view: the DOM under the overlay holds no student data.

---

## 6. Prioritised changes for the backlog

**Effort:** S ≈ < 2 h, M ≈ half a day, L ≈ 1 day+.

**Must (v1, before QA round 1 signs off)**

| # | Change | Refs | Effort |
|---|---|---|---|
| PS-01 | `ACCESS` matrix constant + `can(role, field, record)` helper. All renderers, the command palette, print/CSV and read-aloud go through it. | §2, F5, F8 | M |
| PS-02 | RTE confidentiality: no RTE marker on any teacher, student, peer or public surface; neutral parent fee wording; silent exclusion from fee reminders and defaulter lists; never on the tracker, ID cards or report cards | §1.2, F4–F6, F11 | M |
| PS-03 | Masking helpers `maskPhone` / `maskId`. Aadhaar stored as last 4 only. Clerk/principal reveal with audit. Masked in TEA-05, CLK-01, PRN-04, the SMS outbox and exports | §3.5, F2, F10 | M |
| PS-04 | Remove the public SMS-outbox footer link; scope the outbox to principal and clerk; a parent sees only their own messages | F1 | S |
| PS-05 | Trustee sees aggregates only: no defaulter names, no health data, concessions as totals; approval items by GR with an audited reveal | §2, F3, F24 | S |
| PS-06 | `health` entity + consent-gated health form (parent) + allergy view (class/subject teacher, principal) | §2 row 14–15, F9 | M |
| PS-07 | Parent consent screen with per-purpose opt-ins (default OFF), one-tap withdraw, history, demo parental verification; flags drive the gallery, teacher view, achievements and van | §3.1 | L |
| PS-08 | Gujarati privacy notice page `#/privacy`, linked from the footer, the enquiry form and the recruitment form; includes the retention table and child-help numbers | §3.2, §3.8, F16 | M |
| PS-09 | Fictional grievance officer block (footer, contact, privacy, request form) | §3.3 | S |
| PS-10 | Data-request form + "મારી માહિતી" access view + clerk/principal queue with a 90-day due date and reasons for decline | §3.4 | L |
| PS-11 | Audit log store + principal "ઓડિટ લોગ" view; logs views of health, RTE and fees, reveals, prints, exports, consent changes and locks | §3.9, F13 | M |
| PS-12 | Staff idle lock (5 min, 60 s warning, demo PIN, un-render), manual lock button, QA 1-min setting | §3.10, F12 | M |
| PS-13 | Print/export warning dialog with purpose + audit; minimal-column CSV with masked phone and sensitive columns off; "ગોપનીય" print footer | §3.11, F7 | M |
| PS-14 | CSP + `no-referrer` meta; no trackers, geolocation, embeds or third-party scripts | §3.7 | S |
| PS-15 | Van tracker labelling ("વાન, બાળક નહીં"), gating by van use + consent + route hours, no history; PM resolves the 01 §9 vs 03 #16 scope | §3.12, F14 | S |
| PS-16 | Gallery: consent chips, blurred or illustrated faces for no-consent, no names in captions; public teacher profiles limited to safe fields with illustrated avatars | §3.6, F17 | S |
| PS-17 | PUB-06 / WF-8 tracker hardening: 5-try cool-down, minimal display, clerk-note hint, never show RTE or scores | F11, F18 | S |
| PS-18 | Child-safety touches: student "મદદ" card (trusted adult + 1098), principal "બાળ સુરક્ષા" panel, recruitment police-verification + code-of-conduct step before "joined". **PM decision:** allow 1098/112 as the only real numbers | §1.3, §3.13, F18 | S |
| PS-19 | Upgrade NFR-06 to WCAG 2.2 AA; add the §5 checklist and privacy QA items to the 01 §8 Definition of Done; kanban buttons as a drag alternative; focus not hidden by the sticky bars | §5, F15 | S (spec) + M (fixes) |

**Should (v1.1)**

| # | Change | Refs | Effort |
|---|---|---|---|
| PS-20 | Retention demo: "જૂની માહિતી સાફ કરો" card with tombstones; retention hints in the clerk lists | §3.8 | M |
| PS-21 | Principal breach-notice template card (no sending) | §3.2 | S |
| PS-22 | Achievements consent (first name + std or anonymous); donor "અનામી" option; PTM slots without other parents' names | F19, F24, F25 | S |
| PS-23 | "Presentation mode / નામ છુપાવો" for principal dashboards | F20 | S |
| PS-24 | Read-aloud only with local voices for personal content | §3.7, F23 | S |
| PS-25 | QR ID card payload = opaque ID only; no RTE, Aadhaar or address on the card | F22 | S |
| PS-26 | "My child today" without per-child arrival timestamps or meal lines | F21 | S |
| PS-27 | Parent "કોણે જોયું" (role + date) in "મારી માહિતી"; audit anomaly highlighting | §3.9 | M |
| PS-28 | Religion/caste on the LC only via an explicit principal tick; the bonafide "share as image" dropped or warned | F26, §3.11 | S |
| PS-29 | Re-ask the demo PIN when returning to a staff role on the same device | §3.10 | S |

### 6.1 Addendum: v1.1 round-1 winners (03-backlog v1.1, 05-improvement-round-1 §4)

These specs are mostly privacy-aware already. The items below are the gaps to close when they are built.

| # | Item | Gap | Required rule | Priority |
|---|---|---|---|---|
| PS-30 | R1-19 RTE dignity rules | The parent fee line reads "આપની ફી માફ છે (RTE)" | Drop "(RTE)" and use "આપની ફી માફ છે (સરકારી યોજના હેઠળ)", because the child often uses the parent's phone. Keep the backlog QA rule ("RTE" never renders on teacher, student or other-parent routes); it matches PS-02. | Must (with R1-19) |
| PS-31 | R1-20 RTE attendance evidence pack | The pack lists RTE children individually, and the trustee is listed as a role | Individual rows for the clerk and principal only; the trustee sees counts and ₹. Print and CSV go through the §3.11 dialog + audit. | Must (with R1-20) |
| PS-32 | R1-15 authorised pickup and gate pass | It stores data about third-party adults (relatives, neighbours) and shows a child's identity at the gate | Add a one-line notice in the parent form ("આ વ્યક્તિની માહિતી ફક્ત બાળક સોંપવા માટે વપરાશે"). The gate card auto-clears after 30 s or on handover. A removed person is erased after 30 days. The handover log is kept for 1 year. The gate screen sits under the staff lock (§3.10), and every lookup is audited. | Must (with R1-15) |
| PS-33 | R1-18 સહાય યોજના support plan | Disability-related data is highly sensitive | Keep the spec's visibility rules (they match matrix row 15). Consent goes into the §3.1 `consents` record as `supportPlan`. Opening a plan is audited. The plan is deleted when the child leaves + 30 days, or on withdrawal. Never shown in print or CSV unless the principal ticks it. | Must (with R1-18) |
| PS-34 | R1-01 daily digest | The teacher's "class digest" is pasted into the WhatsApp class group | The class digest must contain **no individual child names, absences, fee or health data**: only class-level items (homework, notices, events). The parent's own digest share is fine (their choice), but add the hint "ગ્રુપમાં નહીં, પોતાના માટે". | Must (with R1-01) |
| PS-35 | R1-21 verifiable receipts | The public result shows initials + standard + amount | Acceptable because the receipt number and code are both required. Keep the "same message for any failure" rule and add a 5-try cool-down like PUB-06. | Should |
| PS-36 | R1-09 voice dictation | In Chrome, `gu-IN` speech recognition streams audio to a cloud service | Off by default. On first use, show "આ સુવિધા અવાજ બ્રાઉઝરની ઑનલાઇન સેવાને મોકલે છે – બાળકનું આખું નામ કે આરોગ્ય વિગત ન બોલો". Never enable it on health or support-plan fields. | Should |
| PS-37 | R1-22 share cupboard | Needs-based requests can reveal a family's poverty | Keep requester names clerk-only (as specced). The public counter stays aggregate. Never show "requested by" to the donating parent. | Should |

---

## Sources (secondary commentary unless noted; verify against primary texts)

Primary texts to check: the DPDP Act 2023 ([India Code PDF](https://www.indiacode.nic.in/bitstream/123456789/22037/2/a2023-22.pdf)) and the DPDP Rules 2025 Gazette notification on meity.gov.in / egazette.gov.in. dpdpa.com could not be reached from this environment.

- PIB backgrounder on the DPDP Rules 2025: https://pib.gov.in/PressReleasePage.aspx?PRID=2190655 and https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf
- DSCI, FAQs on children's and PwD personal data: https://www.dsci.in/files/content/documents/2025/FAQs-on-Children-and-PwD-personal-data.pdf
- DSCI, Insight Brief on the DPDP Rules: https://www.dsci.in/files/content/knowledge-centre/2025/Insight-Brief-on-DPDP-Rules.pdf
- DSCI, India's framework for processing children's data (Nov 2025): https://www.dsci.in/article/content/indias-framework-processing-childrens-data-and-disability-related-information
- Chambers, "Schools, coaching centres & platforms processing children's data": https://chambers.com/articles/schools-coaching-centres-platforms-processing-children-s-data-are-you-compliant
- LiveLaw, "Consent is not enough: DPDP child-data rules and ed-tech": https://www.livelaw.in/articles/dpdp-child-data-rules-demand-edtech-platforms-555317
- Storyboard18, DPDP Rules exemptions for schools and childcare: https://www.storyboard18.com/digital/dpdp-rules-carve-out-key-exemptions-for-healthcare-providers-schools-and-childcare-services-processing-childrens-data-84208.htm
- Taxmann, Rule 7 breach intimation: https://www.taxmann.com/post/blog/personal-data-breach-intimation-rule-7-dpdp
- Taxmann, data principal rights: https://www.taxmann.com/post/blog/rights-of-data-principals-under-the-dpdp-act
- KPMG, DPDP Act and Rules compliance roadmap (Dec 2025): https://assets.kpmg.com/content/dam/kpmgsites/in/pdf/2025/12/dpdp-act-and-rules-compliance-roadmap.pdf.coredownload.pdf
- Bar & Bench, MeitY notifies final DPDP Rules 2025: https://www.barandbench.com/view-point/meity-notifies-final-digital-personal-data-protection-rules-2025
- Grant Thornton, privacy compliance guide 2025: https://www.grantthornton.in/globalassets/1.-member-firms/india/assets/pdfs/privacy-compliance-guide-2025.pdf
- NCPCR, SOP for implementing Section 12(1)(c) of the RTE Act: https://www.ncpcr.gov.in/uploads/165605512962b56559735d7165599572062b47d48d80d2_Standard%20Operating%20Procedures(SOP)%20for%20Implementation%20of%20Section%2012(1)(c)%20of%20the%20RTE%20ACT,%202009-%20Model%20Procedures%20for%20Effective%20Implementation%20(1).pdf
- NCPCR, study on implementing 12(1)(c) in Delhi: https://www.ncpcr.gov.in/uploads/165650379062bc3dee60c54_a-study-on-implementation-of-section-121-c-of-rte-act-2009-in-delhi-pertaining-to-admission-of-children-from-disadvantaged-sections-in-private-schools.pdf
- NCPCR, Manual on Safety and Security of Children in Schools (2021): https://ncpcr.gov.in/uploads/165650391762bc3e6d27f93_manual-on-safety-and-security-of-children-in-schools-sep-2021.pdf
- Ministry of Education, school safety and security guidelines: https://dsel.education.gov.in/sites/default/files/update/guidelines_sss.pdf
- NCPCR, cyber safety guideline: https://www.ncpcr.gov.in/uploads/16613369326305fd6444e1b_cyber-safety-guidline.pdf
- PIB, POCSO e-Box: https://pib.gov.in/PressReleasePage.aspx?PRID=1528815
- W3C, What's new in WCAG 2.2: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- WebAIM, WCAG 2.2 overview: https://webaim.org/standards/wcag/wcag22
