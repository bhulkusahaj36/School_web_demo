# 05 · Improvement round 3: teacher time, the child's own portal, and a school that feels loved

Team: teacher-experience researcher, child-UX and learning designer, brand and emotional-design strategist (continuous-improvement team, 00-plan D5)
Date: 9 December 2026 · Inputs: `00-plan.md`, `03-backlog.md`, `05-improvement-round-1.md`, `05-improvement-round-2.md`, a skim of `01`, `02`, `06-requirements-v1.2.md` and `07-privacy-safety.md`, and web research (sources at the end)
Status: a proposal for the PM. Nothing here changes `index.html`; the PM moves accepted items into `03-backlog.md`.

> **Build status.** `/home/user/anandvan-school/index.html` does **not** exist. I checked at the start and again before writing, and `find /` found no build anywhere. Playwright launches fine (`require('playwright')`, `chromium.launch()` was verified). So §5 critiques the **specified** screens in 01, 02, 06, R1 and R2, naming the screen and the element. Every item comes with a Playwright check that QA can run as soon as the build lands. I chose none of the 20 items from round 2's 15.

---

## 0. Summary for the PM (one screen)

- **Teacher time is the product's moral centre.** Indian teachers spend only about 19% of school hours on teaching, according to the NIEPA study as reported. In December 2026 Gujarat set up a GCERT-led committee to cut teachers' data entry. A private unaided teacher escapes most census and BLO duty, but still keeps a daily diary, a lesson-plan notebook, a paper attendance register, unit-test papers, report remarks and a parent WhatsApp group. Our answer is one rule: **a teacher types a fact once, and the portal writes every register, diary, digest and draft that needs it.**
- **The student portal should feel like the child's own room, not a school office.** That means three age bands (a 13-year-old must not get a 6-year-old's screen), illustrated self-expression, Gujarati reading for pleasure, a portfolio and a class newspaper. It also means a written, testable **child-safe design rulebook**: no streaks, no timers for young children, no leaderboards and no red crosses.
- **Brand: a beloved local institution, not software.** A six-season motif engine tied to the Gujarati school year (secular, palette unchanged, no toggle), a choreographed first 10 seconds, a narrated school story, a seal-and-ink micro-interaction set, a sound kit that is off by default, and print that people want to keep.
- **The top 8:** ★1 એક નોંધ, અનેક ઉપયોગ (one entry, many outputs) · ★2 દિવસનું સમાપન (2-minute wrap-up with recognition) · ★3 પ્રશ્ન બેંક (question bank and paper builder) · ★4 પાઠ આયોજન (GCERT-pattern lesson plans, ડેમો) · ★5 વાંચન ઝરૂખો (reading practice) · ★6 મારું કામ, આપણું છાપું (portfolio and class newspaper) · ★7 મારું પાનું (age-band student home with bag-pack) · ★8 ઋતુચક્ર + પહેલી ૧૦ સેકન્ડ (seasons engine and the first 10 seconds).
- **Spec defects to fix now:** attendance-based stars (STU-03) and the attendance goal on the R1-30 class banyan both punish sick children. NFR-12's "diyas near Diwali" contradicts 02 §4.5. The student focus ring in haldi has a 1.98:1 contrast and fails WCAG 2.2. Details in §5.
- **One PM decision is needed (D-R3-1):** real voice recording conflicts with 07 §3.7, which says "no microphone". We propose a simulated recorder for the demo and a narrow, local-only exception if the user wants real voice notes (R3-04).

---

## 1. Research synthesis

### 1.1 Where a teacher's time actually goes (team synthesis for a Gujarati-medium private school)

| Task | How it is done today (typical) | Frequency | What the portal already covers | What is still retyped |
|---|---|---|---|---|
| Attendance | Paper register **and** the app | Daily | TEA-01 one-tap | The paper register, filled again at month end (inspectors ask for it) |
| Daily diary (દૈનિક નોંધપોથી / ટીચર ડાયરી) | A notebook the principal signs weekly | Daily | Nothing | Everything: topic, period, homework, remarks |
| Lesson plan (પાઠ આયોજન) | Handwritten notebook, often copied from last year | Weekly | Nothing | Everything, every year |
| Homework | Board, the child's diary, WhatsApp | Daily | TEA-03 | WhatsApp text (R1-01 digest helps) |
| Unit-test papers | Typed or handwritten from scratch, photocopied | ~6 a term per subject | Nothing | Questions reused from memory and old papers |
| Report remarks | By hand | Termly | R1-11 remark bank | — |
| Data requests from the office or trust | "Send me the list of…" on WhatsApp | Weekly | Nothing | Data the system already holds |
| Parent messages after hours | WhatsApp calls and voice notes | Daily | R1-12 quiet hours | — |
| Recognition | Rare and verbal | — | R1-14 parent thank-yous | Nothing from the principal; nothing kept |

**Context, verified only through press reports:**
- The NIEPA study (2019, reported second-hand) found about 19.1% of a teacher's annual hours spent on teaching. The rest went to non-teaching core activities (42.6%), school-related non-teaching work (31.8%) and other departments (6.5%).
- Gujarat formed a committee, led by the GCERT director, to reduce teachers' online data entry and non-academic work. It has a 60-day report deadline and was reported on 2 Dec 2026; the dates differ slightly between outlets.
- A Careers360 report describes teachers "teaching through logins" across many apps.

These figures are for government schools. For our private school we use them only as context, never in product copy.

**Design rules we draw from this (they apply to every round-3 teacher idea):**
1. **Type once.** No field a teacher fills may ask for something the store already knows.
2. **Paper is an output, not an input.** Registers and diaries are printed from data in their familiar paper layout, so inspection still works.
3. **Two minutes is the budget.** No new daily teacher task may take more than 2 minutes on a phone.
4. **Time saved is shown honestly,** as an estimate with a "અંદાજ" (estimate) label, and never used to rank teachers.

### 1.2 What children aged 6–14 need from "their" portal

- **6–8 (Std 1–2):** pictures first, audio, big targets, one task per screen, no reading required to navigate. Praise for effort.
- **9–11 (Std 3–5):** ownership (choose my look, my things), collections and making things, short reading with immediate help.
- **12–14 (Std 6–8):** dignity. Not cute, no cartoon fonts, real responsibilities (clubs, newspaper editor), privacy from peers.
- **Across all ages:** research on children's apps finds deceptive patterns are nearly universal. One 2025 study found a median of 5.5 patterns per app, and others found ads tied to progression and confirmshaming. The UK Children's Code names 15 age-appropriate design standards. 07 already forbids tracking, leaderboards and ads (DPDP s.9). Round 3 turns that into a **rulebook QA can test** (R3-22).

### 1.3 What makes a school feel like a beloved institution

People love a local school for its **continuity** (the founding story, the same neem tree, teachers who taught the parents), its **rhythm** (bells, seasons, annual day), its **craft** (a good certificate, a well-kept register) and its **recognition** (being seen by name, privately). Software feels cold when it is the same every day, speaks like a form and prints like a spreadsheet. Round 3's brand ideas each add continuity, rhythm, craft or recognition. None of them adds a new colour scheme.

---

## 2. Gap matrix for round 3

| Need | 01/02/03 | Round 1 | Round 2 | Gap that round 3 fills |
|---|---|---|---|---|
| A daily diary and paper register without retyping | TEA-01 attendance only | R1-04 paper sheet for parents | R2-15 weekly public card | One daily log feeding diary, register, digest, coverage and public card (R3-01, R3-10) |
| Lesson planning | — | — | — | GCERT-pattern templates, reuse and sharing (R3-02, R3-12) |
| Test papers | TEA-06 marks | — | R2-16 FLN checklists | Question bank and blueprint paper builder (R3-03) |
| Ending the teacher's day | — | R1-12 quiet hours | — | A 2-minute wrap-up that closes the day (R3-05) |
| Recognition from the principal | — | R1-14 parent thanks | R2-23 retention radar (risk only) | Evidence-linked શાબાશી and a teacher file (R3-06, R3-07) |
| Data requests to teachers | — | — | — | The "એક જ વાર પૂછો" ask-once shield (R3-08) |
| A student portal by age | STU-01..06 (one layout) | R1-30/31 gamification | R2-19 reflection | Three age bands, personalisation, a bag-pack list (R3-13, R3-14, R3-20) |
| Reading for pleasure | 02 S2 alphabet | — | R2-17 teacher-run fluency timer | Child-run, untimed reading practice (R3-15) |
| The child as maker | — | — | R2-18 HPC (assessment) | Portfolio, newspaper, curiosity box (R3-16, R3-17, R3-21) |
| Belonging beyond the class | — | R1-30 class banyan | — | Houses and clubs with no-shame rules (R3-18, R3-19) |
| Child-safe design as a test | 07 rules (prose) | R1-19 RTE QA rule | — | A testable rulebook (R3-22) |
| Seasons and festivals | NFR-12 (date-driven kites and diyas) | — | R2-14 season *content* | A secular six-season motif engine with copy and safety lines (R3-25) |
| The first impression | PUB-01 hero | — | R2 UX 3 (CTAs) | A 10-second choreography and copy (R3-26) |
| Sound, micro-interaction, print craft | 02 §4.6 motion | — | — | A sound kit, a seal-and-ink set, a print system (R3-27, R3-28, R3-29) |

---

## 3. New ideas (32)

Format: **ID · name · role(s)**, then *Problem*, *Demo mechanics*, and **Impact** (1–5) · **Effort** (S/M/L) · **Wow**. The store is `anandvan.v1`. New keys are listed per idea and the schema goes to **5** (v1.3 = 4). Every government-linked item is labelled ડેમો.

### 3.1 Teacher time and wellbeing

**R3-01 · એક નોંધ, અનેક ઉપયોગ: one daily class log, many outputs · teacher, principal, parent** ★1
- *Problem:* The same facts (which chapter was taught, what homework was set, who was absent) are written into a diary, a WhatsApp group, a lesson notebook and a monthly register.
- *Demo mechanics:*
  - After each period, a teacher taps one card: subject (pre-filled from the timetable), chapter and topic (picked from the syllabus list), a status (પૂર્ણ / ચાલુ / બાકી), optional homework, and an optional one-line note.
  - That single entry fills six outputs:
    - the printable **દૈનિક નોંધપોથી** (teacher diary)
    - the homework post (TEA-03)
    - the parent digest line (R1-01)
    - the principal's syllabus-coverage bar
    - a draft for the weekly public class card (R2-15)
    - evidence for the lesson plan's reflection (★4)
  - An "આ એક નોંધથી ૬ જગ્યાએ ભરાયું" (this one entry filled 6 places) chip lists the six.
- **Impact 5 · Effort M · Wow:** one 20-second entry, and six places light up one after another.

**R3-02 · પાઠ આયોજન નમૂના: GCERT-pattern lesson-plan templates (ડેમો) · teacher, principal** ★4
- *Problem:* Lesson-plan notebooks are rewritten every year and checked for neatness, not for use.
- *Demo mechanics:*
  - A structured template with these parts:
    - ધોરણ, વિષય, એકમ (unit), તાસ (periods), તારીખ
    - અધ્યયન નિષ્પત્તિ (learning outcome), as a code plus a statement from a demo list
    - સાધન (teaching aids)
    - પૂર્વજ્ઞાન ચકાસણી (checking prior knowledge)
    - three-phase activity: આરંભ (opening), મુખ્ય (main), સમાપન (closing)
    - મૂલ્યાંકન (assessment, linked to ★3)
    - ગૃહકાર્ય (homework)
    - પ્રતિબિંબ (reflection, filled by ★2)
  - A teacher can copy last year's plan, adopt a colleague's, or start from a seeded one.
  - Plans print in the notebook layout.
  - Labelled "GCERT શૈલી પર આધારિત નમૂનો – સત્તાવાર ફોર્મેટ નથી (ડેમો)" (based on the GCERT style, not the official format, demo).
- **Impact 5 · Effort M · Wow:** "ગયા વર્ષનું આયોજન વાપરો" (use last year's plan). A full week's plan is ready in 3 taps, with this year's dates.

**R3-03 · પ્રશ્ન બેંક: reusable question bank and paper builder · teacher, principal** ★3
- *Problem:* Unit-test papers are rebuilt from memory. Good questions are lost, and difficulty drifts.
- *Demo mechanics:*
  - Questions are tagged by standard, subject, chapter, learning outcome, type (MCQ, fill in the blank, match, true/false, short answer) and difficulty (સરળ / મધ્યમ / વિચારપ્રેરક, i.e. easy / medium / thought-provoking).
  - A paper builder fills a blueprint, picks questions, and prints an A4 paper with a separate answer key and A/B shuffled versions.
  - The same questions feed homework (TEA-03) and the lesson plan's assessment box.
- **Impact 5 · Effort M · Wow:** the blueprint bar turns from "૧૨/૨૫ ગુણ" to "૨૫/૨૫ ✓" as questions drop in. The paper prints with the school letterhead (R3-29).

**R3-04 · અવાજ નોંધ: voice notes, privacy-gated · teacher, parent**
- *Problem:* Some parents read slowly. A 30-second spoken explanation of tricky homework helps more than text, and teachers already send WhatsApp voice notes from their personal phones.
- *Demo mechanics:*
  - **Demo (no microphone, so 07 §3.7 holds):** a "અવાજ નોંધ (ડેમો)" card shows a waveform SVG, a duration and a transcript. "સાંભળો" (listen) plays the transcript through a **local** `speechSynthesis` voice, or shows the text when no local voice exists.
  - **Real mode (only if the PM approves D-R3-1):**
    - `MediaRecorder`, capped at 60 seconds.
    - Stored as a Blob in IndexedDB on the teacher's device only. Never uploaded, since `connect-src 'none'` stays.
    - Auto-deleted after 7 days.
    - Used only on homework and class-notice items. Never on remarks, health or support plans.
    - A first-use line: "બાળકનું નામ કે અંગત વિગત ન બોલો" (don't say a child's name or personal details).
- **Impact 3 · Effort S (demo) / M (real) · Wow:** a parent taps a homework item and hears the teacher's explanation.

**R3-05 · દિવસનું સમાપન: the 2-minute end-of-day wrap-up · teacher** ★2
- *Problem:* A teacher's day never ends. Loose ends follow her home on WhatsApp.
- *Demo mechanics:*
  - After the last period, or with the demo clock, the teacher home shows "આજનું સમાપન (૨ મિનિટ)" (today's wrap-up, 2 minutes). It is 4 cards:
    1. **Loose ends:** at most 3 items, each with a one-tap action.
    2. **For tomorrow:** one line.
    3. **Something good today:** optional, private.
    4. **Recognition received:** parent thanks from R1-14 and principal શાબાશી from R3-06.
  - "દિવસ પૂરો ✓" (day done) starts quiet hours (R1-12) at once, and the header shows "આવતીકાલે ૮:૦૦ પછી" (after 8:00 tomorrow).
- **Impact 5 · Effort S · Wow:** the screen settles with an evening-sky band, and the bell count goes quiet.

**R3-06 · આચાર્યની શાબાશી: evidence-linked recognition from the principal · principal, teacher**
- *Problem:* Principals mean to appreciate staff but rarely do it specifically. Generic praise feels hollow.
- *Demo mechanics:*
  - The principal dashboard suggests up to 2 a week from real data, for example:
    - "૫-અ ગૃહકાર્ય પૂર્ણતા ૯૨% (૩ અઠવાડિયાં)" (5-A homework completion 92% for 3 weeks)
    - "પાઠ આયોજન સહકર્મી સાથે વહેંચ્યું" (shared a lesson plan with a colleague)
    - "વાલીઓનો આભાર: ૪" (thanks from parents: 4)
  - The principal edits a one-line note and sends it. The teacher sees it in ★2 and keeps it in R3-07.
  - It is private by default, with no public list and no counts across teachers.
  - Suggestions never use attendance, leave or the retention signals from R2-23.
- **Impact 4 · Effort S · Wow:** a specific sentence that proves the principal noticed.

**R3-07 · મારી શિક્ષક ફાઇલ: the teacher's own professional file · teacher**
- *Problem:* Achievements, training hours and thank-yous scatter. Appraisals and job moves start from nothing.
- *Demo mechanics:*
  - A private file with: CPD hours against the NEP 2020 aspiration of 50 hours a year (shown as "NEP ૫૦ કલાક – ડેમો ગણતરી", a demo count), trainings attended, shared plans and questions, kept thank-yous and શાબાશી, and a "મને ગર્વ છે" (I'm proud of) list.
  - It exports as a printable 1-page profile.
  - Only the teacher sees it. The teacher chooses what goes into the public profile (D4).
- **Impact 3 · Effort S · Wow:** a printed, beautiful page that says "this is my work".

**R3-08 · એક જ વાર પૂછો: an ask-once shield for data requests · principal, clerk, teacher**
- *Problem:* "Send me the list of children with birthdays / bus users / Aadhaar pending" arrives on WhatsApp, and teachers retype data the office already holds.
- *Demo mechanics:*
  - The principal or clerk builds a "માહિતી માગણી" (information request) by picking fields.
  - The system pre-fills every field it already has, within what `can()` allows. Teachers see only the empty cells, for their class.
  - A banner says "૧૪ માંથી ૧૧ ખાનાં આપોઆપ ભરાયાં – શિક્ષકો પાસે ફક્ત ૩" (11 of 14 fields filled automatically; only 3 left for teachers).
  - RTE, health and caste fields can't be added to a teacher-facing request.
- **Impact 4 · Effort M · Wow:** a 40-row request shrinks to 3 columns for the teacher.

**R3-09 · સમય બચત: an honest time-given-back meter · teacher, principal, trustee**
- *Problem:* Trustees ask "what does the software save?" and nobody can answer.
- *Demo mechanics:*
  - Each automated output adds a demo constant, shown in a settings table. For example: a diary entry not handwritten = 3 minutes; a register month printed = 25 minutes; pre-filled request cells = 0.5 minutes each; a paper built from the bank = 40 minutes.
  - The teacher sees "આ અઠવાડિયે ≈ ૨ કલાક ૧૦ મિનિટ પાછા મળ્યા (અંદાજ)" (≈ 2 h 10 min given back this week, estimate). The trustee sees the school total only.
  - There is no per-teacher comparison.
- **Impact 4 · Effort S · Wow:** a number trustees remember.

**R3-10 · રજિસ્ટર જેવું જ: print the paper register exactly · teacher, clerk, principal**
- *Problem:* Inspections still ask for the paper attendance register, so teachers copy the app into it at month end.
- *Demo mechanics:*
  - A monthly A4 landscape print in the classic grid: roll, name, the days 1–31 with Sundays and holidays shaded from CAL-04, and the totals. Leave shows as "ર".
  - The footer holds the teacher's and principal's signature lines, a "નમૂનો / ડેમો" watermark and "ગોપનીય" (confidential).
  - It goes through the 07 §3.11 print dialog. No phone numbers and no RTE marker.
- **Impact 4 · Effort S · Wow:** it looks exactly like the book on the shelf, and nobody had to copy it.

**R3-11 · અવેજી થેલો: the substitute's class pack · teacher, principal**
- *Problem:* A substitute (v1.2 F2) walks in with nothing to do. The period is lost.
- *Demo mechanics:*
  - When a substitution is assigned, the substitute gets a one-screen pack:
    - where the class is (from the R3-01 log)
    - today's lesson-plan step (★4)
    - a 10-minute activity from the question bank (★3)
    - the seating note from R1-18, label-free
  - It prints on half an A4 page.
- **Impact 3 · Effort S · Wow:** "૫-અ: ગુજરાતી, પાઠ ૭ ચાલુ – આ ૧૦ મિનિટની પ્રવૃત્તિ કરાવો" (5-A: Gujarati, lesson 7 in progress, run this 10-minute activity).

**R3-12 · શિક્ષક ખંડ: a staff-room shelf for peer sharing · teacher**
- *Problem:* Good plans and questions stay in one notebook.
- *Demo mechanics:*
  - Teachers publish a plan or a question set to the staff shelf. Colleagues tap "ઉપયોગી" (useful) or "મેં વાપર્યું" (I used it), and the author sees who used it, not a count rank.
  - There is a weekly "નવું શેલ્ફ પર" (new on the shelf) line in ★2.
- **Impact 3 · Effort S · Wow:** "સોનલબેને તમારું આયોજન વાપર્યું" (Sonalben used your plan), which is recognition from peers.

### 3.2 The student experience (ages 6–14)

**R3-13 · મારું પાનું: an age-band student home · student** ★7
- *Problem:* One student layout (STU-01, Baloo font, haldi accent, stars) serves both a 6-year-old and a 14-year-old. Older children find it babyish; younger ones can't read it.
- *Demo mechanics:* `data-ageband` is derived from the standard:
  - **નાનાં (Std 1–2):** icons first, 64px tiles, read-aloud on every tile, one task per screen, Baloo font.
  - **મધ્યમ (Std 3–5):** today, homework, reading, my things.
  - **મોટાં (Std 6–8):** Anek font, a list layout, no cartoon stickers, a "મારી જવાબદારી" (my responsibility) panel for clubs and the newspaper.
  - The palette stays the same. The demo switches band by switching the demo student.
- **Impact 5 · Effort M · Wow:** switch from a Std 1 child to Std 8, and the same data feels grown-up.

**R3-14 · મારો ખૂણો: my corner, illustrated self-expression · student**
- *Problem:* Nothing in the portal belongs to the child.
- *Demo mechanics:*
  - The child picks an illustrated avatar built from about 12 SVG parts (face shape, hair, a cap or ribbon, a shirt colour from the palette). No photos and no camera.
  - The child also picks a name-plate frame and a "મારું પ્રિય" (my favourite) card: a favourite animal, colour and book from fixed lists.
  - These are seen only by the child, their parent and the teacher. No free text.
- **Impact 4 · Effort S · Wow:** a child builds "me" in 30 seconds, and the greeting uses it.

**R3-15 · વાંચન ઝરૂખો: Gujarati reading practice · student, parent** ★5
- *Problem:* Children practise reading only in class. There is no gentle, private place to read Gujarati at home.
- *Demo mechanics:* fictional, original passages in 5 levels, sharing R2-17's names. While reading, the child can:
  - tap a word to hear it (local voice only, or no audio)
  - split the word into aksharas (ક·મ·ળ)
  - use "ફરી" (again) and "ધીમે" (slowly)
  - see a picture glossary for 3 hard words

  Afterwards there are 3 picture questions and "મને ગમ્યું / ઠીક / અઘરું" (liked it / OK / hard). There is no timer, no score and no streak. The teacher sees the levels tried, never the time spent.
- **Impact 5 · Effort M · Wow:** tap "ઝરૂખો" and the word breaks into its letters and is spoken.

**R3-16 · મારી ફાઇલ: a portfolio of drawings and projects · student, parent, teacher** ★6 (part)
- *Problem:* Drawings and projects go home crumpled or get lost, and HPC wants evidence of creativity.
- *Demo mechanics:*
  - The teacher logs work items: a title, the kind (ચિત્ર, પ્રોજેક્ટ, લખાણ, મોડેલ: drawing, project, writing, model), a date and the subject. The thumbnail is an **illustrated placeholder** from 8 SVG kinds.
  - The child picks "મારું શ્રેષ્ઠ" (my best) per term, and the parent sees and can "❤ ગમ્યું" (liked it).
  - Pieces offered to the newspaper need `portfolioClass` consent.
- **Impact 4 · Effort M · Wow:** a term's work laid out like a bound file with a cover.

**R3-17 · આપણું છાપું: the class newspaper · student, teacher, parent** ★6 (part)
- *Problem:* Children write only for marks. A newspaper gives writing a real audience.
- *Demo mechanics:*
  - Monthly, per class. Children submit up to 300 characters, or offer a portfolio drawing. The teacher edits and lays it out from a 2-column A4 template with a masthead.
  - Bylines appear only with consent, as first name + standard; otherwise "ધોરણ ૫ની એક વિદ્યાર્થિની" (a girl in Std 5).
  - The paper is shared with class families. It is never public by default.
  - Std 7–8 students can be "સંપાદક" (editor).
- **Impact 5 · Effort M · Wow:** "આનંદવન સમાચાર, ધો. ૫-અ, અંક ૩" (Anandvan news, Std 5-A, issue 3) prints like a real newspaper.

**R3-18 · ચાર ગૃહ: a house system without shame · student, teacher, principal**
- *Problem:* Houses build belonging across classes, but point tables shame children.
- *Demo mechanics:*
  - Four houses named after Gujarat birds, chosen as secular and local: **સુરખાબ** (flamingo, the state bird), **સારસ** (sarus crane), **મોર** (peacock) and **ચકલી** (house sparrow). Each has a palette colour and an SVG crest.
  - Houses are balanced by the system (siblings in the same house, mixed standards).
  - Points are earned only by **groups**, for cooperative acts. There is no per-child points display and no live ranking.
  - Once a term a "સાથે મળીને" (together) celebration shows all four houses filling one shared rangoli.
- **Impact 3 · Effort M · Wow:** the four crests fly into one rangoli on sports day.

**R3-19 · ક્લબ: clubs with fair allocation · student, teacher, principal**
- *Problem:* Clubs fill with the loudest children. RTE children must never be excluded (07 §1.2).
- *Demo mechanics:*
  - Six clubs: વિજ્ઞાન, વાર્તા, ચિત્ર, બાગ, આકાશ દર્શન, રમત (science, story, drawing, garden, sky-watching, sports).
  - The child ranks 2 choices, and the teacher runs a fair allocation (capacity, then a random lottery, then a second choice).
  - Clubs have no fees. Each club keeps a short diary that feeds the newspaper.
- **Impact 3 · Effort S · Wow:** "તને પહેલી પસંદ મળી: આકાશ દર્શન" (you got your first choice: sky-watching).

**R3-20 · કાલે દફતરમાં શું?: tomorrow's bag checklist · student, parent** (part of ★7)
- *Problem:* Young children forget books, PE kit or drawing material, and the parent finds out at 7 a.m.
- *Demo mechanics:*
  - Built from tomorrow's timetable (F6), homework due and calendar events.
  - It shows big picture-ticks: "ગુજરાતી ચોપડી", "ગણિત નોટ", "PE ગણવેશ", "ચિત્ર પોથી".
  - The parent's digest gets the same list.
- **Impact 4 · Effort S · Wow:** a child packs alone, ticking pictures.

**R3-21 · "કેમ?" પેટી: a curiosity box · student, teacher**
- *Problem:* Children's questions die in large classes.
- *Demo mechanics:*
  - The child writes a question (max 140 characters) that **only the class teacher** sees. It is not a chat: children never see each other's entries.
  - The teacher answers chosen questions anonymously in the newspaper or the class card.
  - Safety: a safety keyword list shows the R3-22 help card at once. The box is not a reporting channel (07 §3.13).
- **Impact 3 · Effort S · Wow:** "આકાશ વાદળી કેમ છે?" (why is the sky blue?) answered in the next issue.

**R3-22 · બાળ-સલામત ડિઝાઇન નિયમાવલિ: a testable child-safe design rulebook · all (QA)**
- *Problem:* 07 forbids tracking and leaderboards in prose. Nothing stops a developer from adding a streak, a timer or a red ✗.
- *Demo mechanics:* 12 rules, each with a DOM test:
  1. no streak counters ("સળંગ", "streak")
  2. no countdown timers below Std 3
  3. no per-child ranks
  4. no red ✗ for a wrong answer (use "ફરી પ્રયત્ન" in ink)
  5. no autoplay audio
  6. no infinite scroll
  7. a gentle stop: after 20 minutes of games **in the session**, "આજ માટે સરસ! હવે રમવા જાઓ" (well done for today, now go and play). Nothing is stored.
  8. no free text between children
  9. no external links on student routes
  10. a persistent "મદદ" (help) button
  11. no "RTE" string
  12. no emoji-only buttons
- **Impact 4 · Effort S · Wow:** QA prints "બાળ-સલામત: ૧૨/૧૨ ✓" (child-safe: 12/12).

**R3-23 · જન્મદિવસ: birthdays with consent and without sweets pressure · student, parent, teacher**
- *Problem:* Birthdays matter to children, but the "chocolates for the whole class" custom pressures poorer families. A DOB shown to peers is personal data.
- *Demo mechanics:*
  - With `birthdayClass` consent, the class sees "આજે હેતવીનો જન્મદિવસ" with an SVG cake line-icon with no year and no age, and the teacher's home gets a reminder.
  - The school norm line reads: "આનંદવનમાં જન્મદિવસે મીઠાઈ નહીં, વર્ગને એક વાર્તા ભેટ" (at Anandvan, no sweets on a birthday; give the class a story instead). The child chooses a library book that the teacher reads aloud.
- **Impact 3 · Effort S · Wow:** a birthday card in the child's own avatar, and a story instead of a sweets bill.

### 3.3 Brand and emotional design

**R3-24 · આનંદવનની વાર્તા: the school's story, told by the neem · visitor, all**
- *Problem:* "Founded 1978" is a fact, not a story. R2-10's alumni strip shows people, not the school's soul.
- *Demo mechanics:*
  - Six illustrated chapters (fictional) on the About page, narrated by the yard's neem tree:
    1. ૧૯૭૮: ૩૨ બાળકો, બે ઓરડા (32 children, two rooms)
    2. ૧૯૮૯: પહેલું પુસ્તકાલય (the first library)
    3. ૨૦૦૧: ભૂકંપ પછી નવી ઇમારત (a new building after the earthquake), with an earthquake-safe-building note
    4. ૨૦૧૨: કમ્પ્યુટર ખંડ (the computer room)
    5. ૨૦૨૦: ઘરે ભણતર (learning at home)
    6. આજે: ૪૧૨ બાળકો (today: 412 children)
  - Each chapter is one SVG vignette and 2 lines. The neem visibly grows across the chapters.
- **Impact 4 · Effort M · Wow:** scroll, and the neem grows from a sapling to its full canopy.

**R3-25 · ઋતુચક્ર: a secular six-season motif engine · all** ★8 (part)
- *Problem:* NFR-12 asks for "kites near Uttarayan, diyas near Diwali", but 02 §4.5 forbids diyas and single-faith symbols. The seasonal touch needs a rule, not a guess.
- *Demo mechanics:*
  - A date-driven map (the demo clock can jump) picks one motif `<symbol>`, one copy line and one care line for each school season.
  - It is not a theme: palette, layout and contrast never change, and there is no toggle.
  - Faith festivals appear only in the calendar (F5), all treated equally. Motifs come from nature, school life and craft. Full table in §4.8.
- **Impact 4 · Effort S · Wow:** jump the demo clock to 12 January, and kites drift into the toran with "ધાબે સાવધાન, પક્ષીઓનું ધ્યાન" (careful on the terrace, mind the birds).

**R3-26 · પહેલી ૧૦ સેકન્ડ: the visitor's first 10 seconds · visitor** ★8 (part)
- *Problem:* A parent decides in seconds whether a school site feels trustworthy. The spec says what is on the home page, not the order or timing.
- *Demo mechanics:* a choreographed reveal (§4.8) with one promise line, one human detail ("આજે શાળામાં: …") and one primary action. Text appears before the fonts load and before the drawing finishes.
- **Impact 5 · Effort S · Wow:** in 3 seconds, a calm, drawn school with a sentence a grandmother can read.

**R3-27 · શાળાનો અવાજ: a sound kit, off by default · all**
- *Problem:* Sound can make a school feel alive, or make it annoying. Today there is no rule.
- *Demo mechanics:*
  - Web Audio synthesis: no audio files and no network.
  - Five sounds: ઘંટ (a soft bell, for a submit that succeeds), ટપકું (a click-drop, for a tick), મહોર (a low thud, for an approval seal), પાનું (a paper rustle made from noise, for opening the newspaper) and તાળી (two soft claps, for a student who finishes reading).
  - The "અવાજ" switch in the footer is **off by default**, and the setting is per device in try/catch.
  - Sound plays only after a user gesture, never on staff alerts, and never together with motion when reduced motion is set.
- **Impact 3 · Effort S · Wow:** the principal stamps an approval and hears a soft seal thud.

**R3-28 · મહોર અને શાહી: a micro-interaction set · all**
- *Problem:* Generic spinners and toasts feel like software.
- *Demo mechanics:* six named interactions from the school's own objects:
  - **મહોર** (the seal presses in at a 2° tilt over 240 ms, for approvals)
  - **શાહી સુકાય** (ink dries over 400 ms, for a signature line on save)
  - **ચોક લીટી** (a chalk underline draws under a teacher's saved entry)
  - **પાનું ફરે** (a page turn for the newspaper)
  - **ટપકાં ભરાય** (bandhani dots fill for progress, already in 02 §4.5)
  - **સાંજ** (the evening band for ★2)

  Each one names its duration, easing and reduced-motion fallback (§4.8).
- **Impact 4 · Effort S · Wow:** an approval *feels* official.

**R3-29 · છાપકામની શોભા: print people want to keep · all**
- *Problem:* Printed outputs are functional. Families frame good certificates, and they keep newspapers and portfolios.
- *Demo mechanics:*
  - One print system: a letterhead with a toran rule, the seal, a red register margin, a colophon line ("આનંદવન પ્રાથમિક શાળા · વિસનગર · સ્થાપના ૧૯૭૮") and page numbers in Gujarati digits.
  - New printable family items:
    - non-competitive appreciation cards ("મદદગાર મિત્ર", helpful friend; "જિજ્ઞાસુ મન", curious mind; "સરસ અક્ષર", lovely handwriting), at least one per child per year with no ranking
    - the portfolio cover
    - the newspaper
- **Impact 4 · Effort S · Wow:** a card worth putting on the fridge.

**R3-30 · અમારા સાથીઓ: support staff in the school's story · visitor, all**
- *Problem:* The peon, drivers and van attendants are the adults children see daily, yet the site shows only teachers.
- *Demo mechanics:*
  - A "અમારા સાથીઓ" (our colleagues) row on the Our teachers page shows illustrated avatars, first names and roles (રમણભાઈ, શાળા સહાયક; શારદાબેન, વાન સહાયિકા). There are no phones and no village.
  - A once-a-year "આભાર દિન" (thanks day) card on the calendar.
- **Impact 3 · Effort S · Wow:** children recognise "Shardaben from the van" on the website.

**R3-31 · શાળાનો સ્વર: a Gujarati voice and microcopy bank · all**
- *Problem:* Copy written by many hands drifts between government-form Gujarati and chatty English.
- *Demo mechanics:* a single `copy` object with tone rules and the strings for errors, empty states, success, confirmations and the student band variants (§4.8 has 20 seed lines). Lint: no "સફળતાપૂર્વક" (a stiff "successfully"), no "કૃપા કરીને" more than once per screen, and આપ for adults, તું for children.
- **Impact 3 · Effort S · Wow:** every message sounds like the same kind person.

**R3-32 · આજે શાળામાં શીખ્યા: a live, anonymous learning strip · visitor**
- *Problem:* The public "today at school" strip (PUB-01) says only open or closed.
- *Demo mechanics:*
  - Pulls **topics only** from R3-01 logs, with the principal's approval as a daily toggle: "આજે ધો. ૩: છોડના ભાગ · ધો. ૬: અપૂર્ણાંક · ધો. ૮: આપણું બંધારણ" (today Std 3: parts of a plant · Std 6: fractions · Std 8: our Constitution).
  - No names, no counts and no attendance.
- **Impact 4 · Effort S (after ★1) · Wow:** the public site changes every day without anyone writing for it.

### 3.4 Scoreboard

| # | Idea | Primary role | Impact | Effort | Wow (short) | Pick |
|---|---|---|---|---|---|---|
| R3-01 | એક નોંધ, અનેક ઉપયોગ | Teacher | 5 | M | 6 places light up | ★1 |
| R3-02 | પાઠ આયોજન (ડેમો) | Teacher | 5 | M | Week planned in 3 taps | ★4 |
| R3-03 | પ્રશ્ન બેંક + paper | Teacher | 5 | M | Blueprint fills to ✓ | ★3 |
| R3-04 | અવાજ નોંધ | Teacher, parent | 3 | S/M | Hear the teacher | D-R3-1 |
| R3-05 | દિવસનું સમાપન | Teacher | 5 | S | Evening band, quiet bell | ★2 |
| R3-06 | આચાર્યની શાબાશી | Principal, teacher | 4 | S | Specific praise | In ★2 |
| R3-07 | મારી શિક્ષક ફાઇલ | Teacher | 3 | S | My work, printed | Next |
| R3-08 | એક જ વાર પૂછો | Principal, clerk | 4 | M | 14 → 3 fields | Next |
| R3-09 | સમય બચત meter | Trustee | 4 | S | "2 h 10 min back" | With ★1 |
| R3-10 | રજિસ્ટર જેવું જ | Teacher | 4 | S | Identical paper | Quick win |
| R3-11 | અવેજી થેલો | Teacher | 3 | S | Substitute ready | |
| R3-12 | શિક્ષક ખંડ shelf | Teacher | 3 | S | "Sonalben used it" | With ★4 |
| R3-13 | મારું પાનું age bands | Student | 5 | M | Std 1 → Std 8 grows up | ★7 |
| R3-14 | મારો ખૂણો avatar | Student | 4 | S | Build "me" | With ★7 |
| R3-15 | વાંચન ઝરૂખો | Student | 5 | M | Word splits and speaks | ★5 |
| R3-16 | મારી ફાઇલ portfolio | Student | 4 | M | A bound file | ★6 |
| R3-17 | આપણું છાપું | Student, teacher | 5 | M | Real newspaper | ★6 |
| R3-18 | ચાર ગૃહ | Student | 3 | M | One shared rangoli | |
| R3-19 | ક્લબ | Student | 3 | S | Fair lottery | |
| R3-20 | કાલે દફતરમાં શું? | Student, parent | 4 | S | Pack alone | ★7 |
| R3-21 | "કેમ?" પેટી | Student | 3 | S | Answered in print | With ★6 |
| R3-22 | Child-safe rulebook | QA | 4 | S | 12/12 ✓ | Quick win (QA) |
| R3-23 | જન્મદિવસ, no sweets | Student | 3 | S | A story, not a bill | |
| R3-24 | આનંદવનની વાર્તા | Visitor | 4 | M | The neem grows | Next |
| R3-25 | ઋતુચક્ર | All | 4 | S | Kites + care line | ★8 |
| R3-26 | પહેલી ૧૦ સેકન્ડ | Visitor | 5 | S | Calm in 3 s | ★8 |
| R3-27 | Sound kit (off) | All | 3 | S | Seal thud | With ★8 |
| R3-28 | મહોર અને શાહી | All | 4 | S | Approval feels official | With ★8 |
| R3-29 | Print beauty | All | 4 | S | Fridge-worthy | Quick win |
| R3-30 | અમારા સાથીઓ | Visitor | 3 | S | "Shardaben from the van" | Quick win |
| R3-31 | Voice and microcopy | All | 3 | S | One kind voice | With ★8 |
| R3-32 | આજે શીખ્યા strip | Visitor | 4 | S | Site changes daily | With ★1 |

**Selection logic.** Score = impact × effort weight (S = 3, M = 2, L = 1), then the top 8 are balanced so that:
- the round's three focus areas get 4, 3 and 1 slots (★8 bundles 4 brand ideas);
- the teacher loop is complete: record (★1) → plan (★4) → assess (★3) → close the day (★2);
- the child loop is complete: arrive (★7) → read (★5) → make and publish (★6).

★1 is first because ★2, ★4, R3-11 and R3-32 all read from its log.

### 3.5 Novelty check against 01, 02, 03, round 1 and round 2

| Idea | Closest existing item | Why it is new |
|---|---|---|
| R3-01 | TEA-03 homework, R1-01 digest, R2-15 class card | Those are separate outputs that each need typing. R3-01 is the single *source* that feeds them, plus the diary and coverage |
| R3-02 | — | New (no lesson planning anywhere) |
| R3-03 | TEA-06 marks, R2-16 FLN | Marks record results; R3-03 creates the assessment |
| R3-04 | R1-09 dictation (speech → text) | A voice *message* to parents, not dictation; privacy-gated |
| R3-05 | R1-12 quiet hours | Quiet hours are a time rule; the wrap-up is a closing ritual that triggers them |
| R3-06/07 | R1-14 parent thank-you wall | Adds the principal's evidence-linked voice and a teacher-owned file |
| R3-08 | R2 / 07 data minimisation | Workflow that blocks re-asking teachers for known data |
| R3-09 | R1-23 paper meter | Measures time, not paper |
| R3-10 | TEA-05 register view | That is a list; this is the inspection-format monthly grid |
| R3-11 | 06 F2 substitution, R1-18 note | Adds teaching content for the period |
| R3-12 | — | New |
| R3-13/14/20 | STU-01 my day | Age-adaptive layout, personalisation, packing list |
| R3-15 | R2-17 fluency timer, 02 S2 alphabet | The child's own untimed practice, not an assessment |
| R3-16/17/21 | R2-18 HPC, R2-15 class card | The child as author; private-by-default class publication |
| R3-18/19 | R1-30 class banyan | Cross-class belonging and choice, with explicit no-shame mechanics |
| R3-22 | 07 §3.7 prose | Converts prose into 12 automated checks |
| R3-23 | — | New |
| R3-24 | R2-10 alumni strip | Narrative brand story, not people |
| R3-25 | NFR-12 seasonal touch, R2-14 season mode | Resolves the NFR-12 vs 02 §4.5 conflict; adds care lines; R2-14 changes admission content only |
| R3-26 | PUB-01 hero, 02 V1 line-art | Timing, hierarchy and copy, not the element list |
| R3-27/28 | 02 §4.6 motion | Sound did not exist; named interactions from school objects |
| R3-29 | 02 X9 print | Adds a print system and family keepsakes |
| R3-30/31/32 | D4 teacher page; NFR-13 tone; PUB-01 strip | Support staff, a copy bank and live anonymous learning topics |

---

## 4. Top 8: implementation-ready specs

Common rules for all 8:
- Keys go under `anandvan.v1` with `schemaVersion: 5`, and the migration adds empty arrays.
- Every write goes through the safe store wrapper.
- Every view checks `can(role, perm)`.
- Every print goes through the 07 §3.11 dialog with the "નમૂનો / ડેમો" watermark.
- There is no "RTE" string on teacher or student routes.
- All seeded people come from 01 and the 06 §0.1 roster. The demo teacher is **નયનાબેન વ્યાસ (5-અ)**; the demo student is **હેતવી પટેલ (5-અ)**. For age bands, add the demo students **ધ્રુવ ઠાકોર (1-અ)** and **ઝોયા મન્સૂરી (8-અ)**, both fictional.

### 4.1 ★1 · એક નોંધ, અનેક ઉપયોગ: one daily class log (R3-01, with R3-09, R3-10, R3-32)

**Flow**
1. The teacher home shows a "આજના તાસ" (today's periods) strip from the timetable (F6, or the v1 5-અ timetable). Each finished period shows a dot "નોંધ બાકી" (entry pending).
2. Tapping a period opens a bottom sheet:
   - subject (pre-filled)
   - chapter (select, from `syllabus[std][subject]`), defaulting to the last chapter used
   - topic chips from that chapter, plus "બીજું" (other)
   - status: પૂર્ણ / ચાલુ / બાકી (complete / in progress / pending)
   - a "ગૃહકાર્ય આપો" (give homework) toggle that expands into the TEA-03 fields, pre-filled with the subject and chapter
   - an optional note (≤ 140 characters, with the hint "બાળકનું નામ ન લખો" (don't write a child's name))
3. Save → a chalk underline (R3-28), then the "૬ જગ્યાએ ભરાયું" (filled in 6 places) chip expands into a list of 6 links:
   - ડાયરી (diary)
   - ગૃહકાર્ય (homework, only if set)
   - વાલી સારાંશ (parent digest)
   - અભ્યાસક્રમ પ્રગતિ (syllabus progress)
   - સાપ્તાહિક વર્ગ કાર્ડ (draft)
   - પાઠ આયોજન પ્રતિબિંબ (lesson-plan reflection, when a plan exists for that chapter)
4. On Saturday, "આ અઠવાડિયાની ડાયરી છાપો" (print this week's diary) prints an A4 page per week in diary layout, with a "આચાર્ય સહી" (principal's signature) line.
5. The principal's "અભ્યાસક્રમ પ્રગતિ" view shows coverage bars per class and subject, with chapters done out of the total and an expected line from the calendar's working days (CAL-04).

**Data**
```js
classLog: [{ id:"CL-0001", date:"2026-12-09", staffId:"T05", section:"5A", period:2,
  subject:"ગુજરાતી", chapterId:"GU5-07", topic:"કવિતાનું ગાન", status:"done"|"ongoing"|"pending",
  homeworkId:"HW-0042"|null, note:"", publicTopic:true, createdAt }]
syllabus: { "5": { "ગુજરાતી":[{id:"GU5-07", title:"પાઠ ૭ (ડેમો)", periodsPlanned:6}] } }   // demo titles, not GSSTB contents
timeSaved: [{ staffId, date, source:"diary"|"register"|"request"|"paper", minutes }]        // R3-09
settings.timeSavedConstants: { diary:3, register:25, requestCell:0.5, paper:40 }           // editable, labelled અંદાજ
```

**UI placement:** the teacher home, first card ("આજના તાસ"). Diary and register prints sit under Teacher › વર્ગ (class) › છાપો (print). Coverage is a principal dashboard card. The R3-32 public strip sits under the PUB-01 "today at school" strip, behind a principal toggle "આજના વિષયો જાહેરમાં બતાવો" (show today's topics in public; default off in the seed, on after the demo tour).

**Acceptance criteria**
- AC1: Saving one log entry with homework creates exactly one `classLog` row and one `homework` row (with the `homeworkId` link). The parent digest for હેતવી shows the homework line without a reload, through the X5 ripple.
- AC2: The diary print for the current week lists every logged period in date and period order. A period with no entry prints "—", not a blank row.
- AC3: The register print (R3-10) for December has 31 day columns, with Sundays and calendar holidays shaded and labelled. It shows "ર" for approved leave and no phone or RTE text. It fits A4 landscape at 100% in the print preview.
- AC4: The public strip shows only `topic` strings for the current day, grouped by standard, and only when the toggle is on. The DOM of `#/` never contains `note` text or a section's student names.
- AC5: The time-saved total increases by the configured constant for each diary day printed from logs, and the label "અંદાજ" (estimate) is visible next to every time figure.
- AC6: Logging a period takes 3 taps or fewer when no homework is set (period → topic chip → save). QA counts the clicks.

### 4.2 ★2 · દિવસનું સમાપન: the 2-minute wrap-up, with recognition (R3-05, R3-06)

**Flow**
1. Trigger: the demo clock or the real clock is at or after the last period's end (13:30 on Saturday, 17:00 on weekdays in the seed) and the teacher opens the portal, or taps "આજનું સમાપન" (today's wrap-up) at any time.
2. **Card 1, છૂટા છેડા (loose ends):** at most 3 items, picked in this priority order and each with a one-tap action:
   1. allergy "નવું" chips not yet acknowledged (D7)
   2. pending leave requests
   3. periods without a log entry ("નોંધ ઉમેરો", add an entry)
   4. parent notes waiting more than 24 hours

   If there is nothing, it shows "આજે કોઈ બાકી કામ નથી ✓" (nothing pending today).
3. **Card 2, આવતીકાલ માટે (for tomorrow):** one line, which shows at the top of tomorrow's teacher home.
4. **Card 3, આજે સારું શું થયું? (what went well today?):** optional, **private to the teacher**, never sent to the principal or trustee, and not analysed. A separate explicit button, "આચાર્ય સાથે વાત કરવી છે" (I'd like to talk to the principal), sends only that sentence plus the teacher's name to the principal's approvals inbox. There is no mood score.
5. **Card 4, આજની કદર (today's appreciation):** approved parent thank-yous (R1-14) and principal શાબાશી (R3-06) received today, shown as kolam-corner cards. If there are none, the card is skipped (never "0").
6. "દિવસ પૂરો ✓" (day done): the evening band animates (R3-28 સાંજ) and quiet hours (R1-12) start now, overriding the scheduled start. The header chip reads "સંદેશા આવતીકાલે ૮:૦૦ પછી" (messages after 8:00 tomorrow).

**Principal side (R3-06):** the dashboard card "આ અઠવાડિયે શાબાશી આપો" (give appreciation this week) holds 2 suggestions. Each one has its evidence string, an editable prefilled sentence and a send button. Suggestions come only from homework completion, class-log consistency, shared plans and questions, and parent thanks. They never come from attendance, leave, substitution load or R2-23 signals. Each teacher gets at most 1 per week.

**Data**
```js
wrapups: [{ staffId, date, tomorrowNote, goodThing /* local only, never rendered for other roles */, doneAt }]
kudos:   [{ id, from:"PR01", to:"T05", evidence:"૫-અ ગૃહકાર્ય પૂર્ણતા ૯૨% (૩ અઠવાડિયાં)", text, sentAt, keptInFile:true }]
talkRequests: [{ staffId, text, createdAt, status:"open"|"done" }]
```

**UI placement:** a teacher-home banner after the trigger time, plus a permanent "સમાપન" (wrap-up) item in the teacher's "વધુ" (more) sheet. Principal: a dashboard card, plus talk requests in the approvals inbox.

**Acceptance criteria**
- AC1: All 4 cards complete in at most 8 taps. With no loose ends and no recognition, the wrap-up is 2 cards long.
- AC2: `goodThing` never appears in the DOM of any principal, trustee or clerk route, in the audit export or in any print. A Playwright grep for a unique seeded phrase passes.
- AC3: After "દિવસ પૂરો", a parent note sent as ગીતાબેન shows the quiet-hours queue message immediately (R1-12 behaviour).
- AC4: The principal's suggestion list never names a teacher on approved leave that week, and never cites an attendance figure.
- AC5: With `prefers-reduced-motion`, the evening band appears without animation, and every state is still shown.

### 4.3 ★3 · પ્રશ્ન બેંક: question bank and paper builder (R3-03)

**Flow**
1. Teacher › અભ્યાસ (study) › પ્રશ્ન બેંક: filter by standard, subject, chapter, type and difficulty, and add a question. The form changes with the type:
   - MCQ: 4 options and the correct one
   - fill in the blank: the answer
   - match: up to 5 pairs
   - true/false
   - short answer: a model answer and marks
2. "પ્રશ્નપત્ર બનાવો" (make a paper): pick the exam (UT1/UT2/SEM, from F4), standard, subject, chapters, total marks and duration. A blueprint table (type × difficulty, as target marks) is pre-filled from a demo default (40% easy, 40% medium, 20% thought-provoking).
3. "આપોઆપ પસંદ કરો" (auto-pick) fills the blueprint without repeating questions used in the last 2 papers for that section. Each question card has "બદલો" (swap) and "દૂર કરો" (remove). The blueprint bar shows the marks filled against the target, and the outcome coverage as chips.
4. Preview → print:
   - The paper (A4, letterhead from R3-29) carries the school name, exam, standard, subject, time, marks, numbered sections with Gujarati digits, and an instruction line.
   - The answer key prints on a separate page.
   - "સંસ્કરણ ક/ખ" (version A/B) shuffles question order within each section and the MCQ options.
5. "ગૃહકાર્ય તરીકે મોકલો" (send as homework) sends up to 5 selected questions as a TEA-03 homework item.

**Data**
```js
qbank: [{ id:"Q-0001", std:5, subject:"ગણિત", chapterId:"MA5-04", outcome:"MA5.04 (ડેમો કોડ)",
  type:"mcq"|"fill"|"match"|"tf"|"short", difficulty:1|2|3, marks:1, text, options:[], answer, pairs:[],
  authorId:"T05", shared:false, usedIn:["PAPER-0003"], createdAt }]
papers: [{ id:"PAPER-0003", exam:"UT2", section:"5A", subject, totalMarks:25, durationMin:60,
  blueprint:{ mcq:{1:4,2:2}, ... }, questionIds:[], versions:{A:[],B:[]}, createdBy, createdAt }]
```
The seed holds **60 questions** for Std 5 (ગુજરાતી 20, ગણિત 20, પર્યાવરણ 20), all original and fictional. Outcome codes are demo codes with the note "સત્તાવાર GCERT અધ્યયન નિષ્પત્તિ યાદી સાથે બદલો" (replace with the official GCERT learning-outcome list).

**UI placement:** Teacher › "અભ્યાસ" tab (a new grouping inside "વધુ" if the tab cap is reached), with the subtabs પાઠ આયોજન, પ્રશ્ન બેંક and પ્રશ્નપત્ર. The principal gets read access to papers (to approve before printing, optional setting) and no access to drafts.

**Acceptance criteria**
- AC1: For Std 5 ગણિત, 25 marks, with the default blueprint, auto-pick fills exactly 25 marks or shows "બેંકમાં પૂરતા પ્રશ્નો નથી: મધ્યમ MCQ ૨ ખૂટે છે" (not enough questions in the bank: 2 medium MCQs short). It never silently under-fills.
- AC2: Versions A and B contain the same question IDs, in a different order within at least one section. The answer key matches each version.
- AC3: The printed paper has no answer text. The answer key prints on its own page (`break-before: page`).
- AC4: Questions used in the section's last 2 papers are not auto-picked again unless the bank is exhausted, in which case the reuse is labelled "ફરી વપરાયો" (reused).
- AC5: Typing marks or numbers in Gujarati digits is accepted (`toAscii`).

### 4.4 ★4 · પાઠ આયોજન: GCERT-pattern lesson plans, ડેમો (R3-02, with R3-12)

**Flow**
1. Teacher › અભ્યાસ › પાઠ આયોજન: a week view (Mon–Sat) of planned chapters per subject. "નવું આયોજન" (new plan) offers three sources: "ખાલી નમૂનો" (blank template), "ગયા વર્ષનું" (last year's, 4 seeded plans dated 2025-26) or "શિક્ષક ખંડમાંથી" (from the staff shelf, R3-12).
2. The template has these sections; all of them except the reflection are required to mark the plan "તૈયાર" (ready):
   1. **મૂળ વિગત** (basic details): standard, subject, unit or chapter, periods, dates (auto-shifted to this year's working days with CAL-04)
   2. **અધ્યયન નિષ્પત્તિ** (learning outcome): pick 1–3 from the demo list for that standard and subject
   3. **શૈક્ષણિક સાધનો** (teaching aids): chips (ચાર્ટ, ચિત્ર કાર્ડ, વાસ્તવિક વસ્તુ, પ્રવૃત્તિ પત્ર, ...) plus free text
   4. **પૂર્વજ્ઞાન ચકાસણી** (prior-knowledge check): 1–3 oral questions
   5. **શિક્ષણ પ્રક્રિયા** (teaching process): આરંભ (~5 min), મુખ્ય પ્રવૃત્તિ (~25), સમાપન (~5), with a time sum warning if it is above the period length (35 min in the seed)
   6. **મૂલ્યાંકન** (assessment): "પ્રશ્ન બેંકમાંથી ઉમેરો" (add from the question bank) inserts question references
   7. **ગૃહકાર્ય** (homework): optional, posted only when the R3-01 log marks the chapter
   8. **પ્રતિબિંબ** (reflection): filled after teaching from R3-01 notes ("શું સારું ગયું? શું બદલીશ?", what went well? what will I change?)
3. "શિક્ષક ખંડમાં મૂકો" (put on the staff shelf) shares a read-only copy. Colleagues "મેં વાપર્યું" (I used it), which makes a copy and notifies the author.
4. Print: the notebook layout, A4 portrait, a header box like a ruled notebook, and the footer "GCERT શૈલી પર આધારિત નમૂનો – સત્તાવાર ફોર્મેટ નથી (ડેમો)".

**Data**
```js
lessonPlans: [{ id:"LP-0012", staffId:"T05", std:5, subject:"ગુજરાતી", chapterId:"GU5-07", year:"2026-27",
  dates:["2026-12-10","2026-12-11"], periods:2, outcomes:["GU5.07 (ડેમો કોડ)"], aids:[], priorQs:[],
  steps:{ open:{min:5,text}, main:{min:25,text}, close:{min:5,text} }, questionIds:[], homeworkDraft:null,
  reflection:"", status:"draft"|"ready"|"taught", sharedAt:null, copiedFrom:null }]
shelfUses: [{ planId, byStaffId, at }]
```

**UI placement:** under Teacher › અભ્યાસ. The principal has a read-only "આયોજન સ્થિતિ" (plan status) view showing counts per teacher of ready and taught plans this week. It is labelled "તપાસ માટે નહીં, સહાય માટે" (for support, not inspection) and has **no red marks**.

**Acceptance criteria**
- AC1: "ગયા વર્ષનું" copies the plan with dates moved to the next matching working days in 2026-27. No date falls on a calendar holiday.
- AC2: Marking a chapter "પૂર્ણ" in R3-01 sets the plan status to `taught` and pre-fills the reflection prompt with that day's log note.
- AC3: The demo footer and the "ડેમો કોડ" (demo code) suffix appear on screen and in print on every plan.
- AC4: A shared plan is read-only for colleagues. Using it creates a copy owned by the user, and the author sees "X એ વાપર્યું" (X used it) with no count ranking anywhere.
- AC5: At 360 px the template has no horizontal scroll at A+, and each section is collapsible.

### 4.5 ★5 · વાંચન ઝરૂખો: Gujarati reading practice (R3-15)

**Flow**
1. Student home tile "વાંચન ઝરૂખો" (a ઝરૂખો is the carved window-balcony of old Gujarati houses, the brand image for "a window to read through"). The child sees 3 suggested passages at their level (from R2-17 if built, otherwise the teacher's setting, default level 3 for Std 5) and "બીજાં" (others).
2. The reader shows large text (`--fs-xl`, line-height 1.9) with one sentence highlighted at a time. Controls:
   - "સાંભળો" (listen): reads the sentence; local voice only, otherwise hidden
   - "ધીમે" (slowly): rate 0.7
   - "આગળ" (next)
3. Tap a word for a popover: the word split into aksharas with middle dots (ઝ·રૂ·ખો), "સાંભળો", and a picture if the word is in the picture glossary.
4. At the end: 3 picture-choice questions (tap one of 3 SVG pictures), with gentle feedback ("ફરી જો, વાર્તામાં ક્યાં લખ્યું છે?", look again, where in the story does it say so?). No red ✗.
5. Then "કેવું લાગ્યું?" (how was it?): ગમ્યું / ઠીક / અઘરું (liked it / OK / hard). Then "બીજી વાર્તા" (another story) or "બસ, આજ માટે" (that's all for today).
6. The parent sees "હેતવીએ આ અઠવાડિયે ૩ વાર્તા વાંચી" (Hetvi read 3 stories this week) as a count of stories, not time. The teacher sees levels attempted and the "અઘરું" share per passage, to adjust the level.

**Seed passages (original and fictional; 2 per level shown, 10 in the build)**
- L1 અક્ષર/શબ્દ: "મોર · ચકલી · લીમડો · પાટી · ઘર"
- L2 વાક્ય: "આ લીમડો છે. લીમડો મોટો છે. નીચે ઠંડો છાંયો છે."
- L3 ફકરો: "વરસાદ આવ્યો. ધ્રુવે કાગળની હોડી બનાવી. હોડી પાણીમાં તરી. ધ્રુવ ખુશ થયો."
- L4 વાર્તા: "ઝોયાની પતંગ" (6 sentences: she makes a kite with her grandfather and they leave the string-cutting manja out to keep the birds safe)
- L5 વાર્તા: "આનંદવનનો લીમડો" (8 sentences: the tree remembers the first 32 children; ties to R3-24)

**Data**
```js
passages: [{ id:"RD-L3-02", level:3, title, sentences:[], glossary:{"હોડી":"svg-boat"}, questions:[{q, choices:["svg-a","svg-b","svg-c"], answer:1}] }]
readingLog: [{ studentId, passageId, date, feel:"liked"|"ok"|"hard", questionsRight:0..3 }]   // no duration field, by design
```

**UI placement:** a student home tile in all bands. In the નાનાં band (Std 1–2) it opens at L1 with auto-read on tap.

**Acceptance criteria**
- AC1: `readingLog` has no time or duration field. A test asserts that the keys are exactly `{studentId, passageId, date, feel, questionsRight}`.
- AC2: When `speechSynthesis.getVoices()` has no `gu` voice with `localService === true`, every "સાંભળો" button is absent (not disabled), and the akshara split still works.
- AC3: A wrong answer never renders the colour `--kumkum` or a ✗ glyph. A test checks computed colours on the feedback node.
- AC4: The akshara split for "ઝરૂખો" is "ઝ·રૂ·ખો", and for "ચકલી" it is "ચ·ક·લી". The splitter keeps conjuncts together ("પ્રશ્ન" → "પ્ર·શ્ન").
- AC5: The parent view shows story counts only. There is no comparison to classmates and no level label for the parent (levels stay with the teacher).

### 4.6 ★6 · મારું કામ, આપણું છાપું: portfolio and class newspaper (R3-16, R3-17, with R3-21)

**Flow: portfolio**
1. Teacher › વર્ગ › "બાળકોનું કામ" (children's work): pick students (multi-select), then the kind (ચિત્ર / પ્રોજેક્ટ / લખાણ / મોડેલ), a title, the subject and the date. One entry can be added for many children, for example "ઉત્તરાયણ ચિત્ર" for all 24.
2. Each item renders as an **illustrated placeholder**, one of 8 SVG kinds (easel, cardboard model, notebook page, leaf collage…), tinted by a hash of the title. **No upload and no camera.** The caption reads "અસલ કામ વર્ગમાં સાચવેલું છે (ડેમો)" (the original work is kept in class, demo).
3. Student › "મારી ફાઇલ" (my file): a grid by term. The child taps ☆ on up to 3 items per term to mark "મારું શ્રેષ્ઠ" (my best), and can add one sentence ("મને આ કેમ ગમે છે", why I like this) of up to 100 characters.
4. Parent: the same view, read-only, with "❤ ગમ્યું" (liked it) per item. Std 6–8 children can hide an item from the parent view ("ફક્ત મારા માટે", just for me). The teacher still sees it.

**Flow: newspaper**
1. Teacher › "આપણું છાપું" (our newspaper) › "નવો અંક" (new issue), for the month. Children (Std 3–8) see "છાપા માટે લખો" (write for the paper) with up to 300 characters, a section (સમાચાર, મારી વાત, કવિતા, કોયડો, "કેમ?" જવાબ: news, my say, poem, puzzle, "why?" answers), and an option to offer a portfolio item. Std 7–8 children with an editor role can arrange pieces.
2. The teacher approves and edits pieces, then lays out the issue in a fixed A4 template:
   - a masthead "આનંદવન સમાચાર", the class, the issue number and the month
   - 2 columns
   - up to 6 pieces and 2 illustration boxes
   - a "કેમ? પેટી" (curiosity box) corner with 1–2 answered questions, attributed to "એક વિદ્યાર્થી" (a student)
3. Bylines: first name + standard if `newspaperByline` consent is on, otherwise "ધોરણ ૫ની એક વિદ્યાર્થિની/વિદ્યાર્થી" (a girl or boy in Std 5).
4. Publish: visible to the class's students and parents. It prints on A4 with a page-turn animation (R3-28) on open. It is never on public routes unless the principal ticks "જાહેર" (public) **and** every bylined child has `newspaperPublic` consent. Otherwise all bylines go anonymous automatically.

**Data**
```js
portfolio: [{ id:"PF-0101", studentId, kind:"drawing"|"project"|"writing"|"model", title, subject, date, term:1|2,
  best:false, childNote:"", hiddenFromParent:false, parentLiked:false }]
newspaper: [{ id:"NP-5A-03", section:"5A", month:"2026-12", issueNo:3, status:"draft"|"published", public:false,
  pieces:[{ id, studentId, kind:"text"|"portfolio", text, portfolioId, sectionTag, approved:false }], editorIds:[] }]
curiosity: [{ id, studentId, section, text, createdAt, answered:false, answer:"" }]   // teacher-only read
consents[parentId].{ portfolioClass, newspaperByline, newspaperPublic }               // 07 §3.1 record, default OFF
```

**UI placement:** student tiles "મારી ફાઇલ" and "આપણું છાપું". Teacher › વર્ગ › બાળકોનું કામ / આપણું છાપું / "કેમ?" પેટી. Parent child dashboard › "બાળકનું કામ" (child's work).

**Acceptance criteria**
- AC1: No `<img>`, `<video>`, `<canvas>` capture, `input[type=file]` or `getUserMedia` call exists on any portfolio or newspaper route.
- AC2: With `newspaperByline` off for a child, their piece shows the anonymous byline in the screen view, the print and the public view.
- AC3: A student never sees another child's `curiosity` text. A DOM test logs in as a second 5-અ student and finds no seeded curiosity strings.
- AC4: The published issue prints on 1 A4 sheet (2 pages at most) with the watermark, and the masthead uses `--font-display`.
- AC5: A Std 6–8 child's "ફક્ત મારા માટે" item is absent from the parent DOM. For Std 1–5 the control is not shown.
- AC6: No "RTE", fee or health text appears on any newspaper or portfolio screen.

### 4.7 ★7 · મારું પાનું: age-band student home, with મારો ખૂણો and the bag checklist (R3-13, R3-14, R3-20, R3-22)

**Flow**
1. `ageBand(std)`: 1–2 → `small`, 3–5 → `middle`, 6–8 → `older`. It is set as `data-ageband` on the student portal root.
2. **small (ધ્રુવ, 1-અ):**
   - Greeting with the avatar and "નમસ્તે ધ્રુવ!"
   - 4 picture tiles (64 px minimum): આજે (today), વાંચન (reading), રમત (games), દફતર (bag)
   - Every tile label is read aloud on tap where a local voice exists. Navigation needs no reading.
   - Baloo Bhai 2 font; the bandhani-dot progress.
3. **middle (હેતવી, 5-અ):** greeting, a "હવે/પછી" (now / next) timetable card, homework, reading, my file, newspaper, and મારો ખૂણો (my corner). Stars: homework-based only (see §5 item 7).
4. **older (ઝોયા, 8-અ):**
   - Anek Gujarati in headings and body; no stickers.
   - Cards in a list layout: "આજે" (today), "ગૃહકાર્ય" (homework), "મારી જવાબદારી" (my responsibility: club, newspaper editor, house role), "વાંચન" (reading), "મારી ફાઇલ" (my file).
   - The haldi accent appears only as a thin rule; primary buttons use `--accent-older`.
5. **મારો ખૂણો (all bands):** an avatar builder with 12 parts in 4 rows (face, hair, headwear: none/cap/ribbon/patka-style band, shirt colour). It shows a live preview and saves to `studentPrefs`. "મારું પ્રિય": pick from fixed lists (animal, colour, a book from the library list).
6. **કાલે દફતરમાં શું? (what's in the bag tomorrow?):**
   - Computed from `nextSchoolDay()`'s timetable subjects (one item each), plus homework due that day ("નોટ સાથે લાવવી", bring the notebook), plus calendar events (PE day → "રમતનો ગણવેશ" (sports uniform); a drawing period → "રંગ").
   - Big tick rows. Ticks are stored for that date only and cleared the next day.
   - The parent digest (R1-01) gets one line: "કાલે દફતરમાં: ૫ વસ્તુ" (in the bag tomorrow: 5 things), with a link to the list.
7. A persistent "મદદ" (help) button sits top right on every student screen in every band (07 §3.13 card).

**Data**
```js
studentPrefs: { [studentId]: { avatar:{face:2,hair:5,head:0,shirt:"neem"}, favAnimal:"મોર", favColor:"haldi", favBookId:"LB-012" } }
bagTicks:     { [studentId]: { date:"2026-12-10", ticked:["GU","MA"] } }
```

**UI tokens**
```css
[data-ageband="small"]  { --tile-min: 64px; --fs-body: 1.25rem; --font-student: var(--font-play); }
[data-ageband="middle"] { --tile-min: 48px; --fs-body: 1.125rem; --font-student: var(--font-play); }
[data-ageband="older"]  { --tile-min: 44px; --fs-body: var(--fs-m); --font-student: var(--font-ui);
                          --accent-older: #8A5D00; /* haldi-ink, 5.35:1 on paper, white text 5.3:1 */ }
```

**Acceptance criteria**
- AC1: For 1-અ the student home has at most 4 primary tiles, each at least 64×64 px. For 8-અ the computed `font-family` of `h1` and body does not start with "Baloo".
- AC2: The bag checklist for a Thursday with a PE period includes "રમતનો ગણવેશ". On a holiday's eve it shows "કાલે રજા છે" (tomorrow is a holiday) with the season motif, and no list.
- AC3: The avatar renders from SVG parts only. No image request is made (network log empty apart from fonts).
- AC4: The R3-22 rulebook checks pass on every student route in all 3 bands (§5 harness).
- AC5: "મદદ" is visible in the viewport without scrolling on every student route at 360 px.

### 4.8 ★8 · ઋતુચક્ર + પહેલી ૧૦ સેકન્ડ: seasons engine, first impression, sound, micro-interactions and voice (R3-25 to R3-28, R3-31)

#### 4.8.1 Season table (date-driven, demo-clock aware, secular)

| Window (school year) | Season name shown | Motif `<symbol>` (in the toran, at the hero corner, in empty states) | Copy line (public strip) | Care line |
|---|---|---|---|---|
| 1–30 Jun | પ્રવેશોત્સવ | Slate (પાટી) and a new pencil | "નવું વર્ષ, નવી પાટી. આનંદવનમાં સ્વાગત!" (new year, new slate; welcome to Anandvan) | "પહેલા દિવસે વાલી સાથે આવે" (on the first day, come with a parent) |
| 1 Jul–15 Sep | વર્ષા | Raindrops, a paper boat | "વરસાદની મોસમ: કાગળની હોડી અને નવી વાર્તાઓ." (rainy season: paper boats and new stories) | "છત્રી/રેઇનકોટ સાથે મોકલશો" (please send an umbrella or raincoat) |
| 16 Sep–31 Oct | શરદ | A clear moon and stars | "સ્વચ્છ આકાશ, તારા ગણવાની મોસમ." (clear skies, the season for counting stars) | — |
| 1–22 Nov | વેકેશન | Kolam dot rangoli (craft, no lamp) | "સૌને આનંદમય રજાઓ! ઘરે રોજ ૧૦ મિનિટ વાંચીએ." (happy holidays to all; read 10 minutes a day at home) | — |
| 23 Nov–10 Jan | હેમંત/શિયાળો | A low winter sun, a shawl stripe | "સોનેરી તડકો, તાજું મન." (golden sunshine, a fresh mind) | "સવારે ગરમ કપડાં" (warm clothes in the morning) |
| 11–17 Jan | ઉત્તરાયણ | Kites and a string curve | "આકાશ રંગીન, મન મોકળું." (a colourful sky, an open mind) | "ધાબે સાવધાન; ઘાયલ પક્ષી દેખાય તો મોટાને કહો." (careful on the terrace; if you see an injured bird, tell an adult) |
| 18 Jan–15 Mar | વસંત | Flower buds on the neem | "વાર્ષિકોત્સવ અને વિજ્ઞાન મેળાની મોસમ." (the season of annual day and the science fair) | — |
| 16 Mar–2 May | પરીક્ષા/ગ્રીષ્મ | A pencil and a water pot (માટલું) | "શાંત મન, પૂરી ઊંઘ, પૂરતું પાણી." (a calm mind, full sleep, enough water) | "લૂ: પાણી પીતા રહો, બપોરે તડકો ટાળો" (heat wave: keep drinking water, avoid the midday sun) |
| 3 May–6 Jun | ઉનાળુ વેકેશન | A mango and a tree shade | "રજાની મજા, વાર્તાની સજા નહીં!" (enjoy the holidays; stories are a treat, not a chore) | — |

Rules:
- The motif is only in the toran band, at the hero corner and in empty states. It is under 1.5 KB of SVG each, in `--ink-2` and the role accent.
- **No faith symbols** (diya, om, crescent, cross, deity, swastika). Faith festivals stay as calendar entries, all styled the same way.
- No change to `--paper`, `--ink` or any status colour. There is no toggle and no `prefers-color-scheme`.
- Under `data-saver` (R1-02) the motif is not rendered.

```js
const SEASONS = [{ id:"pravesh", from:"06-01", to:"06-30", symbol:"#m-slate", line:"…", care:"…" }, …];
function seasonFor(date /* demo clock aware */) { /* first match by MM-DD, wraps the year */ }
document.documentElement.dataset.season = seasonFor(now()).id;
```

#### 4.8.2 The first 10 seconds (public `#/`)

| Time | What the visitor sees | Implementation |
|---|---|---|
| 0–0.3 s | Paper, the school name in the system Gujarati serif fallback, and the line "ગુજરાતી માધ્યમ · ધોરણ ૧–૮ · વિસનગર · સ્થાપના ૧૯૭૮" | Text is in the HTML, not in JS. `font-display: swap`. No layout shift (fixed line heights) |
| 0.3–2.2 s | Line-art school, the neem and the gate draw in once (1.6 s, staggered 3 paths) | 02 V1. sessionStorage flag in try/catch. Reduced motion shows it drawn |
| 1.0 s | Promise line fades up 8 px: **"માતૃભાષામાં મજબૂત પાયો, દુનિયા માટે ખુલ્લી બારી."** (a strong foundation in the mother tongue, an open window to the world) | `--dur-2` |
| 1.6 s | One primary CTA "શાળા જોવા આવો" (come and see the school, R2-02) and one quiet link "પ્રવેશ પૂછપરછ →" (admission enquiry) | Only one filled button above the fold |
| 2.2 s | The "આજે શાળામાં" (today at school) strip: day state + season line + (if on) today's topics (R3-32) | Content from `seasonFor()` and `classLog` |
| 3–10 s | Calm. Nothing else moves. Scrolling reveals the story (R3-24) | No carousel, autoplay or popup. The cookie banner is not needed (no trackers) |

Alternative promise lines for the user to choose from:
- "૧૯૭૮થી, લીમડાની છાંયે ભણતર." (since 1978, learning in the neem's shade)
- "અહીં દરેક બાળક ઓળખાય છે." (here every child is known)
- "ઘર જેવી શાળા, શાળા જેવું ઘરકામ નહીં." (a school like home, not homework like school; playful)

#### 4.8.3 Tokens added in round 3

```css
:root {
  /* focus that passes 1.4.11 on every accent (see §5 item 1) */
  --focus-ring: 0 0 0 2px var(--paper), 0 0 0 4px var(--ink);
  /* text-safe status inks (see §5 item 3) */
  --neem-ink: #2F6340;          /* ≈ 6.4:1 on --paper, ≈ 5.9:1 on --paper-2 */
  --input-border: #8A7A69;      /* 3.85:1 on paper, passes 3:1 for UI components */
  /* season motif */
  --motif-stroke: var(--ink-2);
  --motif-accent: var(--accent);
  --motif-size: 28px;
  /* evening band for ★2 (a gradient of existing tokens; not a theme) */
  --dusk: linear-gradient(180deg, var(--haldi-wash), var(--geru-wash) 60%, var(--paper));
  /* micro-interactions */
  --dur-seal: 240ms;  --ease-seal: cubic-bezier(.2,1.4,.4,1);   /* slight press overshoot */
  --dur-ink: 400ms;   --ease-ink: ease-out;
  --dur-chalk: 320ms; --dur-page: 360ms;
  /* print */
  --print-margin: 14mm; --print-rule: .5pt solid #2A2019; --print-margin-red: 1pt solid #B42A30;
}
@media (prefers-reduced-motion: reduce) {
  .seal-press, .ink-dry, .chalk-line, .page-turn { animation: none !important; transition: none !important; }
}
```

**SVG motif ideas (single stroke, 1.5 px, round caps, `aria-hidden`):**
- **Slate:** a rounded rectangle with a wooden-frame double line and 3 chalk letters "ક ખ ગ".
- **Paper boat:** 5 strokes.
- **Kite:** a diamond with a cross spar and a curved string that becomes the toran baseline.
- **Kolam:** 3×3 dots joined by one looping path, drawn in once.
- **Water pot (માટલું):** a circle with a neck and 3 haldi dots.
- **Neem bud:** 3 tiny leaves on a stem.
- **Seal:** a ring with the school name on `<textPath>` and a centre neem leaf.
- **House crests (R3-18):** a flamingo neck curve, a crane in profile, a peacock crest of 3 dots, and a sparrow as a teardrop with a beak.

**Sound kit (R3-27), Web Audio parameters:**
- ઘંટ: a sine at 880 Hz plus 1320 Hz, attack 5 ms, decay 900 ms, gain 0.08.
- ટપકું: a triangle at 1200 Hz, 60 ms.
- મહોર: a sine at 110 Hz plus filtered noise, 120 ms.
- પાનું: 180 ms of band-passed noise.
- તાળી: 2 noise bursts 120 ms apart.

The master gain is 0.6. Sound is off by default (`settings.sound=false`, per device in try/catch). An AudioContext is created on the first gesture after the switch is turned on.

**Microcopy bank (R3-31), seed lines:**

| Situation | Adult (આપ) | Child (તું) |
|---|---|---|
| Saved | "સાચવ્યું ✓" (saved) | "થઈ ગયું!" with the SVG clap icon (done!) |
| Error, network-like | "આ વખતે ન થયું. ફરી પ્રયત્ન કરશો?" (that didn't work this time; will you try again?) | "અરે! ફરી એક વાર કરીએ?" (oops! shall we try once more?) |
| Validation | "મોબાઇલ નંબરમાં ૧૦ અંક જોઈએ" (a mobile number needs 10 digits) | — |
| Empty homework | "આજે કોઈ ગૃહકાર્ય નથી." (no homework today) | "આજે ગૃહકાર્ય નથી, એક વાર્તા વાંચીએ?" (no homework today; shall we read a story?) |
| Wrong answer | — | "લગભગ! ફરી જો." (almost! look again) |
| Session gentle stop | — | "આજ માટે સરસ! હવે રમવા જાઓ." (well done for today! now go and play) |
| Day done (teacher) | "આજનો દિવસ પૂરો. આવતીકાલે મળીએ." (today is done; see you tomorrow) | — |
| Approval | "મંજૂર – મહોર લાગી." (approved, sealed) | — |
| Quiet hours | "શિક્ષક આવતીકાલે ૮:૦૦ પછી વાંચશે. તાત્કાલિક હોય તો કાર્યાલય: ૯૦૦૦૦ ૦૦૧૭૮ (ડેમો)." (the teacher will read it after 8:00 tomorrow; if urgent, the office: 90000 00178, demo) | — |
| Help | — | "મનમાં કંઈ મૂંઝવણ છે? વિશ્વાસુ શિક્ષક કે ઘરે કહે. ચાઇલ્ડલાઇન ૧૦૯૮." (something worrying you? tell a teacher you trust or someone at home; Childline 1098) |

Lint rules: no "સફળતાપૂર્વક"; no "કૃપા કરીને" more than once per screen; no English in Gujarati strings except proper names and "SMS"/"PTM"; no emoji in staff UI.

**Acceptance criteria for ★8**
- AC1: With the demo clock at 2027-01-12, `html[data-season="uttarayan"]` is set, the toran contains `use[href="#m-kite"]` and the care line is visible on `#/`. At 2026-11-08, no element has `data-motif` in `{diya, lamp, om, crescent, cross}`.
- AC2: Computed `--paper`, `--ink` and every status colour are identical across all 9 seasons (Playwright loops the demo clock).
- AC3: On `#/` with fonts blocked (route `fonts.gstatic.com` → abort), the school name and promise line are visible within 1 s, and the CLS from the font swap is under 0.05.
- AC4: Above the fold at 360×740 there is exactly one element with the primary button class.
- AC5: With sound off (the default), no `AudioContext` is constructed (Playwright spies on `window.AudioContext`).
- AC6: The microcopy lint (a regex over `copy` values) passes.

---

## 5. UX and visual critique: top 20 concrete fixes

**Scope.** No build exists (see the top note). Each item names the specified screen and element from 01, 02, 06, R1 or R2, and comes with a Playwright check for QA once `index.html` lands. None repeats round 2's 15 items. Contrast figures were computed from the 02 §4.2 tokens (WCAG relative luminance).

| # | Screen / element | Problem | Concrete fix | Playwright check |
|---|---|---|---|---|
| 1 | **Student portal › every focusable element** (accent = haldi `#E3A72F`) | 02 §4.3 says the accent is used for focus rings. Haldi on paper is **1.98:1**, which fails WCAG 2.2 1.4.11 (3:1) and the 2.4.13 focus appearance | Use `--focus-ring` (ink with a paper gap) on every role. Keep the accent for fills only | Tab to the first button on `#/student`; read the computed `outline-color`/`box-shadow` colour; contrast against the body background ≥ 3 |
| 2 | **All portals › captions, hints, table meta** (`--ink-3 #8A7A69`) | 3.85:1 on paper and 3.53:1 on `--paper-2`. 02 limits ink-3 to large text or icons, but captions are specified at 13 px | Captions use `--ink-2` (7.8:1); ink-3 only for icons and text ≥ 18.66 px bold | For every element whose colour is `rgb(138,122,105)`, assert font-size ≥ 24 px or (≥ 18.66 px and weight ≥ 700) |
| 3 | **Teacher › attendance roll; Parent › attendance calendar** › "હાજર" status text in `--neem` on striped `--paper-2` rows | 4.37:1, which fails 4.5:1 for small text | Add `--neem-ink #2F6340` for text; keep neem for icons and fills | Contrast of every `.status-present` text against its row background ≥ 4.5 |
| 4 | **All forms › input borders** (`--rule-strong #C9B796`) | 1.82:1 against paper, which fails 1.4.11. Low-vision parents cannot find the field | `--input-border: #8A7A69` (3.85:1); focus as in item 1 | Every visible `input, select, textarea` has a border-colour contrast ≥ 3 against its parent background |
| 5 | **Global › seasonal touch (NFR-12)** "diyas near Diwali" | Contradicts 02 §4.5 (no diyas, festival-neutral). It favours one faith on a school that serves all | Replace with the ઋતુચક્ર engine (§4.8.1); faith festivals only as equal calendar entries | Demo clock at 2026-11-08: no `[data-motif]` in the forbidden set; `data-season` = "vacation" |
| 6 | **Public › Gallery (PUB-07)** › "Navratri garba" tile | The only festival tile in the gallery is tied to one faith, and clip-art garba dancers are on 02's avoid list | Rename it "સાંસ્કૃતિક કાર્યક્રમ: લોકનૃત્ય" (cultural programme: folk dance), drawn as abstract dancing figures. Keep the ઉત્તરાયણ kites (secular sky festival) | Gallery tile captions do not include "નવરાત્રી"; the tile count stays ≥ 9 |
| 7 | **Student › "મારા સ્ટાર" (STU-03)** "+1 star for each fully present week" | Punishes a sick child or a child on approved leave (WF-2) and rewards something children don't control | Stars only for homework attempted (any time, not "on time" for Std 1–2). Attendance never earns or costs stars | Approve a 2-day leave for હેતવી; her star count is unchanged vs. a control run without leave |
| 8 | **Student › ઘડિયા game (02 S1)** "streaks earn તારા" | Streak pressure is a known dark pattern for children and conflicts with 07 §3.7 | Remove streaks; R3-22 rule 1. Feedback per question only | On `#/student/*`, `document.body.innerText` matches neither `/સળંગ|streak/i` nor any element with a class containing "streak" |
| 9 | **Student › class banyan (R1-30)** goal "attendance ≥ 90%" | A collective attendance goal makes classmates blame the absent child ("તારા લીધે પાન ન આવ્યું", no leaf because of you), a peer-shaming loop | Base the banyan on class activities (newspaper issue out, reading stories, homework attempts), never attendance | Mark 5 children absent for a week; the banyan state is unchanged |
| 10 | **Student portal › typography and accent for Std 6–8** | One playful layout (Baloo, haldi, stickers) for ages 6–14. Older children reject babyish UIs | Age bands (★7). `older` uses Anek and an ink-based accent | As ઝોયા (8-અ): `getComputedStyle(h1).fontFamily` does not start with "Baloo"; `[data-ageband="older"]` exists |
| 11 | **Role picker › "remembers the role"** (03 #1) on a shared family phone | A child picks up the phone and lands inside the parent portal (fees, teacher messages, consent). 07's lock covers staff only | Auto-resume only visitor and student. Parent and staff resume through an interstitial "ગીતાબેન તરીકે ચાલુ રાખો? / બીજી ભૂમિકા" (continue as Gitaben? / another role) | Set role = parent, reload `#/`: the interstitial is visible and `#parent-dashboard` is not in the DOM |
| 12 | **Teacher › marks grid (TEA-06); Clerk › fee counter; Parent › leave days** › numeric inputs | `type=number` on Android shows spinners, rejects Gujarati digits from Gujarati keyboards and silently changes values on scroll | `type="text" inputmode="numeric" pattern` + `toAscii()` on input | `page.$$('input[type=number]')` has length 0; typing "૧૮" in a marks cell saves 18 |
| 13 | **Teacher › marks grid › keyboard flow** | 01 says "Tab and Enter", but teachers enter one subject for all children, so Enter must go **down** the column | Enter → the same column, next row; Shift+Enter → up; Tab → the next column | Focus row 1, column 1, type 15, press Enter: the active element is row 2, column 1 |
| 14 | **Teacher home (first screen)** | The spec lists features but not priority. A teacher opening the app between periods needs "what now" | The first card is "આગલો તાસ: ૫-અ ગણિત, ૧૧:૨૦" (next period: 5-A maths, 11:20) plus at most 3 pending actions; charts go below the fold | The first `section` on `#/teacher` contains "આગલો તાસ" and the pending list has ≤ 3 items |
| 15 | **Student portal › "મદદ" card (07 §3.13)** placement | 07 says "always reachable", but with a 4-tab cap it will fall into "વધુ" (more) | A persistent "મદદ" button in the student header on every route and band, opening the card in a sheet | For each student route at 360×740, a `getByRole('button',{name:'મદદ'})` is in the viewport |
| 16 | **Student › my day (STU-01)** "latest class notice" | Class notices are written for parents (fees, PTM, documents). A child sees fee text, and RTE-adjacent wording can leak | Student routes show only notices with `audience` including `students`, with a separate composer checkbox "વિદ્યાર્થીઓ માટે પણ" (for students too) | Create a parent-only notice "ફી યાદ"; it is absent from the `#/student` DOM |
| 17 | **Global › paper grain overlay (02 §4.5)** `mix-blend-mode: multiply` over the page | A fixed full-screen blended layer forces repaints on scroll (jank on low-end Android) and can print grey | Put the grain in `body { background-image }` with no blending. In `@media print`, no background | No element with `position:fixed` and `mix-blend-mode ≠ normal`. Under `emulateMedia({media:'print'})`, the body background-image is `none` |
| 18 | **Print › certificates, receipts, newspaper** › fonts | If printing starts before the web fonts load, conjuncts render in the fallback and the layout shifts across pages | Print buttons `await document.fonts.ready`; `@page { size: A4; margin: 14mm }`; one-page check for the LC | `page.pdf()` of the LC is exactly 1 page; `document.fonts.status === 'loaded'` before `window.print` (spy) |
| 19 | **All portals › dates** (`fmtDate`) | Builds that use `toLocaleDateString('gu-IN')` get English month names on some Android WebViews without Gujarati ICU data | Own arrays for months and weekdays in `fmtDate` (NFR-05 already wants Gujarati names) | On every route, `innerText` has no match for `/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b/` outside `[lang=en]` |
| 20 | **Staff and parent UI › emoji in copy** (🎉, 🌱, 📞 in R1/R2 specs) | Colour emoji clash with the line-art brand, render differently by phone, and are read aloud as "party popper" | Replace them with inline SVG line icons (`aria-hidden`) beside the words; emoji are allowed only in the student `small` band, and only as decoration | Emoji regex `/\p{Extended_Pictographic}/u` count = 0 in `innerText` on staff and parent routes |

**Also noted (outside the top 20):**
- **Seed consistency.**
  - 06 §0.1 lists 12 sections (Std 1–4 single division) and 16 teachers + the principal. Round 2's UX item 1 says "2 divisions each" across Std 1–8, and 01 says "૧૮ teachers".
  - The PM should pick one before seeding. Our recommendation is the 06 roster, with the 412 total re-split over 12 sections at ≤ 40 per division (D8). 12 × 40 = 480 seats, so that works.
- **01 PUB-10** still says "born 2 Jun 2021 means Balvatika", which is stale after D3. It should be "Std 1 in 2028-29". Round 2 flagged the hero; this is the calculator line.
- **`lang` attributes.** English labels in the ગુજ/EN switch state need `lang="en"` on the swapped nodes, so local voices and screen readers switch.

**Reusable QA harness (drop it into `qa/` when the build exists):**
```js
// qa/round3-checks.js: run with `node qa/round3-checks.js`
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '../index.html');
const lum = c => { const [r,g,b] = c.match(/\d+/g).slice(0,3).map(v => { v/=255; return v<=.03928? v/12.92 : ((v+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b; };
const ratio = (a,b) => { const [x,y] = [lum(a),lum(b)].sort((p,q)=>q-p); return (x+.05)/(y+.05); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{ width:360, height:740 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(URL + '#/student');                          // adjust to the build's role-entry route
  const txt = await p.evaluate(() => document.body.innerText);
  console.log('R3-22 streak-free:', !/સળંગ|streak/i.test(txt));
  console.log('no RTE on student:', !/RTE/.test(txt));
  console.log('no number inputs:', (await p.$$('input[type=number]')).length === 0);
  await p.keyboard.press('Tab');
  const fr = await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return [s.outlineColor, getComputedStyle(document.body).backgroundColor]; });
  console.log('focus contrast ≥3:', ratio(fr[0], fr[1]).toFixed(2));
  console.log('help visible:', await p.getByRole('button', { name: 'મદદ' }).isVisible().catch(() => false));
  console.log('console errors:', errors.length);
  await b.close();
})();
```

---

## 6. Hand-off notes for the PM

**Backlog proposal for v1.4 (after the v1.3 round-2 winners), in order:**
1. ★1 one daily log (M), with R3-10 register print and R3-09 meter. Everything teacher-side reads from it.
2. ★2 wrap-up and શાબાશી (S). Depends on R1-12 quiet hours.
3. ★4 lesson plans (M), then ★3 question bank (M). ★4's assessment box links to ★3, so build ★3's data first if done in parallel.
4. ★7 age bands, avatar and bag checklist (M). The bag list needs F6 timetable and CAL-04.
5. ★5 reading practice (M).
6. ★6 portfolio and newspaper (M). Needs 07 consent keys.
7. ★8 seasons, the first 10 seconds, sound, micro-interactions and copy bank (S each). Can start immediately, in parallel; it is mostly CSS and copy.

**Quick wins (no spec needed):** R3-10 register print, R3-22 rulebook as QA checks, R3-29 print letterhead, R3-30 support staff row. Also apply §5 items 1–4 (token fixes) and 7–9 (anti-shame) **before** the v1 build ships, because they are spec defects.

**Decisions needed:**
- **D-R3-1 (user):** real microphone voice notes (R3-04). These need a narrow exception to 07 §3.7: local-only, 60 s cap, 7-day expiry, homework and class notices only. Our recommendation is a simulated recorder for the demo and no real recording.
- **D-R3-2 (PM):** the promise line for the hero. We recommend "માતૃભાષામાં મજબૂત પાયો, દુનિયા માટે ખુલ્લી બારી."
- **D-R3-3 (PM):** the house names (bird set proposed). The trust may prefer local rivers; avoid names with religious association either way.
- **D-R3-4 (PM):** the seed section count (see "also noted").

**For the privacy and safety reviewer (07):**
- the new consent keys `portfolioClass`, `newspaperByline`, `newspaperPublic` and `birthdayClass` (all default off)
- the teacher-only "કેમ?" box, with the help-card keyword trigger and no reporting
- `goodThing` in ★2 never leaving the teacher's view
- `readingLog` with no durations
- no file input or camera on any student route
- the D-R3-1 microphone question

**For QA:**
- the §5 harness
- the R3-22 rulebook (12 checks) on all 3 age bands
- a season loop over the demo clock (AC2 of ★8)
- the one-entry fan-out test (★1 AC1)
- one-page print checks for the LC, the newspaper and the register

---

## Sources consulted (December 2026)

Teacher workload:
- NIEPA non-teaching study as reported (19.1% teaching time): https://m.thewire.in/article/education/elections-teachers-malko-newton
- Accountability Initiative on non-teaching roles: https://accountabilityindia.in/blog/relooking-non-teaching-roles-of-government-school-teachers/
- Lok Sabha answer on the NUEPA study: https://eparlib.nic.in/bitstream/123456789/684148/1/36846.pdf
- The Federal on teachers' non-academic burden: https://thefederal.com/category/the-eighth-column/govt-govt-aid-public-schools-teachers-non-academic-work-burden-elections-census-209448
- Gujarat panel to cut teachers' administrative burden (Dec 2026): https://www.thehansindia.com/news/national/gujarat-sets-up-panel-to-cut-teachers-administrative-burden-seeks-report-in-60-days-1147802
- Gujarat committee (Nov 2026): https://www.newkerala.com/news/a/gujarat-form-special-committee-senior-officials-reduce-teachers-280.htm
- "Teaching through logins" (Careers360): https://news.careers360.com/school-teacher-data-entry-burden-udiseplus-midday-meal-diksha-attendance-nishtha-ullas-portal-apps-login-monitoring-education
- Gujarat stray-dog survey row: https://english.gujaratsamachar.com/news/gujarat/row-erupts-in-gujarat-over-circular-asking-teachers-to-conduct-stray-dog-survey-57671456324.html

Lesson plans and learning outcomes:
- GCERT અધ્યયન નિષ્પત્તિ Std 1–8 (third-party compilation, verify against GCERT): https://gujarateducare.blogspot.com/2019/03/adhyayan-nishpatti-std-3-to-8-learning-outcomes.html
- BAOU B.Ed. student-teacher handbook (Gujarati lesson-plan practice): https://baou.edu.in/assets/pdf/બી.એડ્. (ODL) વિદ્યાર્થી શિક્ષક હસ્ત-પુસ્તિકા.pdf
- NCERT/Gujarat primers (Gujarati early-reading material, for passage style only): https://www.ncert.nic.in/cncl/resources/primers/from_states/gujarat/gujarati/ujaas/Primar_1.pdf

Children's design:
- Deceptive designs in children's apps (2025 preprint): https://arxiv.org/html/2512.17819
- Monetisation design in children's apps and SES (2022): https://pmc.ncbi.nlm.nih.gov/articles/PMC9206186/
- Bad design in apps for kids and the UK Children's Code (explainer): https://proton.me/blog/how-to-recognize-bad-design-in-apps-for-kids-proton

**Not verified, so not used in product copy:**
- the official GCERT lesson-plan format: the template is labelled "GCERT શૈલી … સત્તાવાર ફોર્મેટ નથી (ડેમો)"
- official learning-outcome codes: demo codes only
- the GSSTB chapter titles: demo titles only
- whether NEP's 50-hour CPD is mandated for private unaided schools: shown as "NEP ૫૦ કલાક – ડેમો ગણતરી"
- the exact Gujarat committee dates: they differ across outlets

The teacher-time table in §1.1 is a team synthesis, not survey data. Every "time saved" figure in the product is an editable estimate.
