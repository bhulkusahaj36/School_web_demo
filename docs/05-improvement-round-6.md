# 05 · Improvement round 6: making the showcase land with portfolio viewers

**Team:** portfolio strategist, UX case-study writer, design-systems lead (continuous-improvement team, D5, re-aimed by D12).
**Input:** 00-plan (D1–D13), 03-backlog, 04-qa-report, 05-round-4, 10-v1.1-spec, 02 §4 (design direction), 07 (privacy), 08 (copy review), the working copy of `index.html` (about 531 KB raw and 147 KB gzip, mid-way through v1.1 batch B), and `qa/` evidence. **Nothing in `index.html` or `build/` was edited.**
**Hard rules carried into everything below:** all people, places and numbers are fictional, there is **no theme toggle** (the companion pages are also light paper only), and **RTE stays invisible on every per-child screen**, in the case study, in the video and in the design-system examples. When the case study talks about RTE, it talks about the *rule*, never a child.

---

## 0. Summary for the PM (one screen)

- **The product is strong, but the story is buried.** About 6,200 lines of docs, 284 QA screenshots, a decisions log and a 10-step tour exist. A recruiter gives a portfolio about 1–3 minutes. Right now they land on a Gujarati-only app with no README, no case study and **a git repo with zero commits**.
- **The audience mostly cannot read Gujarati.** Recruiters, design peers and many clients will not read the UI. The demo needs an **English "viewer subtitle" layer** (polish idea P-04) and an English-first case study with Gujarati accents. Trustees are the exception: for them, Gujarati-first *is* the pitch.
- **2025–26 reviewers reward decisions, evidence and honesty about AI** (§1). This project has a real decisions log (D1–D13), real QA numbers (383 checks, 17 bugs fixed, 0 console errors) and a clear human/agent split. Those are rare assets, so lead with them.
- **Ship three companion files beside `index.html`:** `case-study.html` (§2), `README.md` (§3) and `design-system.html` (§5). Add a 90-second MP4 and a 12-second GIF cut from `#/tour` (§4).
- **Top 5** are in §7: the case study, the README plus Pages plus a staged commit history, the 90-second video, the English subtitle layer with a "one child, seven views" page, and the design-system page with a live quality panel.

---

## 1. What portfolio viewers look for in 2025–26

A quick web scan (December 2026). The sources are mostly practitioner blogs plus one Nielsen Norman Group study, so treat them as convergent opinion, not hard research.

### 1.1 Product design (UX) case studies
| Signal reviewers look for | What the sources say | How Anandvan already has it | Gap |
|---|---|---|---|
| **Reasoning over pixels** | NN/g interviewed 200+ hiring managers. 2026 posts say "decision quality" beats polished screens | D1–D13 decisions log, round-4 critique, the round-1 → round-5 idea funnel | Not visible outside `docs/` |
| **Clear role up front** | State your role in the first screen of the case study | A human director plus an AI agent team, each with named outputs | Needs one honest sentence: who decided and who built |
| **Narrative arc** | Beginning, middle, end. Problem → research → decisions → outcome | All of it exists, spread over 15 docs | Needs one page with a single story |
| **Research and method** | A method section signals "not just visuals" | Verified context (02 §1.1), personas (01), 10-second tests (R4 §1) | Condense into 3 cards |
| **Real versus hypothetical** | Managers prefer real projects | It is fictional, but it was built and tested like a real one | Say so plainly. Lean on QA rigour and the domain detail (FRC, UDISE+, Gujarati amounts in words) |
| **2–3 deep studies, not 10 shallow ones** | Several sources | One deep study | Fine. Do not split it up |
| **The portfolio itself is a product** | Coherence signals maturity | Strong design language (02 §4) | The case study must use the same tokens |

### 1.2 Front-end engineering
| Signal | Sources | Anandvan | Gap |
|---|---|---|---|
| **A live link that works on a phone** | A non-responsive portfolio is "a major red flag" | 360 px first, 0 horizontal overflow at 3 widths | No public URL yet (GitHub Pages) |
| **A decision log, not a code gallery** | "Your portfolio is a decision log": show refactors for a11y and performance | B-01…B-17 with root causes, for example the `.dlg-f` z-index and `.grow{flex:1 1 14rem}` | Pick 3 bug stories for the case study |
| **Meaningful commit history** | One huge commit "looks like a code dump" | The repo has **no commits** | Commit in stages: v1.0, v1.0.1, v1.1-rc1, v1.1, with tags (§3.3) |
| **A README that explains in 30 seconds** | Few sources, but a common recruiter path is GitHub first | None | §3 |
| **Accessibility and performance shown, not claimed** | Mentioned as refactor stories | Contrast 0 fails, modal trap, reduced motion, 109–147 KB gzip | A live "quality panel" (P-09) and numbers in the README |
| **Not unfinished** | Broken projects hurt credibility | Batch B in progress | Publish only after the v1.1 exit criteria pass |

### 1.3 Product management
| Signal | Sources | Anandvan | Gap |
|---|---|---|---|
| **Context, users, constraints, options, trade-offs, measurement** | PM portfolio frameworks (2026) | 01 personas, D-log trade-offs (for example D12 dropping pricing work), the v1.1 exit criteria | Show *options rejected*: grant-in-aid vs unaided (D1), Balvatika (D3), the theme toggle (D2) |
| **AI-assisted work: what the AI did, what the human decided, evals** | "Explain what the AI tool did, what the PM decided and where human judgement changed the output." Prompts go in an appendix | The agent roles, the user overrides (D1, D3, D12), QA as an independent eval | A "human in the loop" panel with 3 concrete overrides |
| **Sanitise honestly** | Use ranges, no internal data | Already fictional, with a footer disclaimer | Keep "કાલ્પનિક" (fictional) visible in every screenshot |
| **A measurement plan** | Baseline, target, actual | Time-saved model (V11-14), 149 → 71 px header, scroll screens per task | Before/after table (§2.3, section 8) |

### 1.4 What this means for us
1. Write **English-first** for the portfolio, with Gujarati as the visible craft. Never make a viewer read Gujarati to understand the point.
2. Put the **decisions and their evidence** above the screenshots.
3. Be **explicit about the AI-agent process** and the human's role. It is the most distinctive and most questioned part of this project.
4. Make it **clickable in 10 seconds** (the Pages link) and **watchable in 90** (the video).

---

## 2. Case-study page plan: `case-study.html`

### 2.1 Format and rules
- A single static file next to `index.html`, using the same tokens, fonts and paper as the app (imported from the `design-system.html` spec in §5). It is light paper only, with **no theme toggle** and `color-scheme: light`.
- English body copy (`lang="en"`). Gujarati appears as **accent lines** in Noto Serif Gujarati (`lang="gu"`) with an English gloss beside them.
- A reading width of 68ch, 360 px first, a sticky mini table of contents at 1200 px and wider, and about 2,400 words in total (an 8–10 minute read with a 90-second skim path through the pull-quotes and numbers).
- Every screenshot is taken in **presentation mode** (names become "વિદ્યાર્થી N"), shows the footer "કાલ્પનિક શાળા — ડેમો", and contains no RTE marker on any per-child view.
- Images go in `docs/img/` as WebP at 1x and 2x, under 2 MB in total. Every image gets alt text in English.
- Links: the live demo, `#/tour`, the GitHub repo, `design-system.html` and the 90-second video.

### 2.2 Narrative arc (section by section)
| # | Section | Job | Visual |
|---|---|---|---|
| 0 | Hero | Say what it is, who it's for and how it was made, in 10 seconds | A phone and desktop pair of the parent home and principal dashboard. Buttons: "Try the 5-minute tour" and "Watch 90 s" |
| 1 | At a glance | Role, timeline, team, tools, outcome | A 4-column fact strip |
| 2 | The problem | A tier-3 Gujarati-medium private school runs on paper, phone calls and WhatsApp | A line-art "before" desk: register, receipt book, phone |
| 3 | Research | Context, personas, the 10-second tests | 3 persona cards plus a "verified context" card |
| 4 | Principles | The four rules every decision was checked against | 4 tiles |
| 5 | Decisions log | 6 key decisions with the options rejected | A timeline of D1, D2, D3, D10, D12, D13 |
| 6 | One store, seven views | The core idea, shown with the cross-role workflow diagram | Swimlane diagram (§2.4 V2) plus the role matrix (V3) |
| 7 | Privacy by design | What is hidden from whom, and why | The role × data matrix, the presentation-mode before/after, the audit log screenshot |
| 8 | Gujarati-first craft | Type, amounts in words, digits, the copy review | A receipt close-up with the seal, a type specimen, the copy fix count |
| 9 | Accessibility | WCAG 2.2 AA work and what still fails | Focus ring, the target-size chart, the reduced-motion note |
| 10 | QA and the numbers | An evidence-led quality story | A numbers grid plus 3 bug stories |
| 11 | Before / after | Round 4 critique → v1.0.1 → v1.1 | 3 slider comparisons |
| 12 | How it was built | The agent team and the human director | A team diagram, a phase timeline, 3 "the human overrode the agent" cards |
| 13 | What I'd do next | Honest limits and next steps | A short list |
| 14 | Credits and disclaimer | Fonts, tools, fictional data | Footer |

### 2.3 Full draft copy

> Placeholders in `[brackets]`. Gujarati accent lines are set in Noto Serif Gujarati, with the English gloss in the muted ink colour.

---

**0 · Hero**

Kicker: *Case study · Product design, front-end, product management*

# Anandvan: a school portal that speaks Gujarati first

**આનંદવન પ્રાથમિક શાળા** — *Anandvan Primary School*

A fictional Gujarati-medium private primary school in Visnagar, North Gujarat, gets a public website and seven role portals in **one static HTML file**. Parents, teachers, the principal, the clerk and the trustees all work on the same data. It is private by design, works on a ₹7,000 Android phone, and was planned, built, tested and copy-edited by a team of AI agents under one human director.

[Try the 5-minute tour →] [Watch the 90-second film ▶] [View on GitHub]

Small print: *Every person, number and record in this project is fictional. The school does not exist.*

---

**1 · At a glance**

| Role | Timeline | Team | Stack |
|---|---|---|---|
| **[Your name]**: product director. I set the brief, made the 13 product decisions and reviewed every release | v1.0 → v1.1 in [N] working days, December 2026 | 1 human plus an AI agent team: PM, product owner/BSA, innovators, developer, independent QA, privacy reviewer, Gujarati copy editor, UX critic | One HTML file with inline CSS and JS, localStorage, no backend, no framework. Playwright for QA |

**Outcome:** 7 role portals, 51 tabs, 8 cross-role workflows, 412 seeded students, 383 automated checks in the independent QA round, and **0 console errors** across 102 audited views.

---

**2 · The problem**

> *"માતૃભાષામાં મજબૂત પાયો, દુનિયા માટે ખુલ્લી બારી."*
> A strong foundation in the mother tongue, an open window to the world. *(the school's promise line)*

Picture a self-financed Gujarati-medium school in a district town: 412 children, Std 1 to 8, 20 teachers, one clerk and a trust board that meets once a month.

Most of its work happens on paper and by phone:
- **The office phone rings all morning** with parents reporting a sick child.
- **The teacher calls the roll** in a register, then someone texts the absent children's homes. Sometimes that includes a mother who already told the school.
- **Fees are collected at a counter** in a carbon-copy receipt book, and the trustees see the totals weeks later.
- **Certificates are hand-written.** A bonafide certificate takes 15 minutes, and the birth date has to be written out in Gujarati words.
- **Every admission season** brings the state's 25% free-seat lottery, which must be handled with complete discretion for the children it admits.

Off-the-shelf school ERPs are English-first admin panels. They hide Gujarati behind a translation layer, they assume a laptop, and they rarely treat children's data as something to protect.

**The brief:** design the portal this school would actually use, in Gujarati first, on cheap phones, and private by default. Then make it demo in five minutes.

---

**3 · Research**

*Three cards:*

**Verified context.** Before any screen was drawn, the innovation agent checked the facts that drive design: Gujarat's Fee Regulatory Committee, the RTE 25% quota rules for unaided schools, UDISE+ reporting, and the fact that state meal schemes do *not* apply to private unaided schools. That last fact removed a whole feature set (see D1).

**Personas, not users.** Six fictional people carry the story:
- ગીતાબેન (Gitaben), a parent on a shared Android phone, between chores
- નયનાબેન (Nayanaben), the Std 5 class teacher, with a 24-child roll
- હસમુખભાઈ (Hasmukhbhai), the principal, who wants "the 11 o'clock picture"
- મહેશભાઈ (Maheshbhai), the clerk, who keeps the register, the counter and the certificates
- કાંતિલાલ (Kantilal), the trustee, who reads on a projector in board meetings
- હેતવી (Hetvi), a Std 5 student, who mostly wants the times-tables game

**The 10-second test.** In round 4, a UX critic opened the real build as each persona and wrote down every second. The finding that changed the most: **on a phone, 149 px of chrome appeared before the school said a word.** That is 26.5% of the screen.

---

**4 · Principles**

1. **ગુજરાતી પહેલું — Gujarati first.** Not translated, written. Gujarati digits, amounts in words, and a copy editor on the team.
2. **એક નોંધ, સાત નજર — One record, seven views.** Data is entered once, and each role sees its own slice of it.
3. **ગોપનીયતા મૂળથી — Private from the root.** Every view goes through one permission check. Children are never identified to their peers.
4. **સસ્તા ફોન પર પણ — Even on a cheap phone.** 360 px first, light pages, 44 px targets and no app install.

---

**5 · Decisions log (selected)**

*A timeline, with each item showing a decision, the options considered and the reason.*

- **D1 · Private unaided, not grant-in-aid.** The innovation team had proposed a grant-in-aid school with a state meal scheme. The director chose a self-financed school instead. That **kept the full fee module** (the most demo-able part) and **removed meal counts**. It also made the 25% free-seat quota a design problem: how do you serve those children without ever marking them?
- **D2 · No dark mode, on purpose.** *Options:* a theme toggle, automatic dark mode, or a single theme. *Chosen:* one warm-paper theme. The paper-and-ink "school register" look *is* the brand, so comfort comes from text size (A−/A/A+) and a ગુજ/EN switch instead.
- **D3 · Std 1–8 only.** Removing the pre-school year simplified the age rules and made Std 1 the single entry class.
- **D10 · Where the word "RTE" may appear.** It is **allowed** in general policy text on public admission pages, because the law requires the school to publish its quota. It is **never** shown on a notice, a circular, a per-child screen, or any teacher or student screen. QA scans every route for it.
- **D12 · A showcase, not a startup.** Pricing, payment gateways and backend architecture were dropped mid-project. The energy went into a guided tour, presentation mode and polish instead.
- **D13 · A 5-minute tour that writes its own "busy day".** A demo at 4 pm on a Sunday would show ₹0 collected and 0 notices read. The tour seeds a realistic day before it starts.

Pull-quote: *"The most useful decision was the one that removed a feature."* (D1, about meal counts)

---

**6 · One store, seven views**

The core idea is easiest to see in one small story.

> Hetvi has a fever. Her mother taps **"આજે રજા"** (leave today) on her phone.
> → On the teacher's roll, Hetvi's row shows **"ર"** (on leave) and is locked.
> → When the teacher submits attendance, **no absence SMS goes to Hetvi's mother**. She already told the school.
> → The principal's dashboard updates Std 5-A from "હજી નથી" (not yet) to 96%, with no phone call.
> → That evening her mother pays the fee by UPI. The trustee's "collected" figure rises by ₹3,130, **with no child's name attached.**

*Visual: the swimlane diagram (V2) with five lanes (Parent · Teacher · Principal · Trustee · Clerk) and the shared store in the middle.*

Behind it is one localStorage store, one `can(role, action, record)` permission check, and seven render functions. There is no sync, because there is nothing to sync: every portal is a view of the same data.

---

**7 · Privacy by design**

> *"બાળકની ઓળખ, બાળકની જ."* — *A child's identity belongs to the child.*

A privacy and safety reviewer joined the team before v1 was built. They wrote 37 rules (PS-01…PS-37), and the most important ones shipped in the first build:

- **One gate.** Every screen, print and export goes through a single `can()` check. There is no "admin sees all" shortcut.
- **The free seat stays invisible.** The children admitted through the state quota pay ₹0 on every fee head. Their teacher, their classmates and other parents never see why. The trustee sees one total, never a name.
- **Masked by default.** Phone numbers show as `90000 00•••`. A full number needs a stated purpose, and the reveal is written to an audit log.
- **Nothing leaves the device.** There is no real SMS, no analytics and no third-party script. The only network requests are for web fonts, and there is a strict Content Security Policy.
- **Presentation mode.** One key (`p`) turns every child's name into "વિદ્યાર્થી ૧, ૨…", and the same child keeps the same number on every screen, so a board can watch the story on a projector without a single real-looking name.
- **Consent per purpose,** default off, for the photo gallery, the van tracker and health notes.
- **The van tracker is honest:** "વાન, બાળક નહીં — ડેમો" (*the van, not the child — demo*). It keeps no location history.

*Visual: the role × data matrix (V3) and a presentation-mode slider (names on / names off).*

---

**8 · Gujarati-first craft**

- **Three type families, each with one job:** Anek Gujarati for the interface, Noto Serif Gujarati for headings and certificates, and Baloo Bhai 2 only in the children's games.
- **17 px body text with a 1.65 line height.** Gujarati matras need room above and below the line, so the body sits above the usual 16 px.
- **Money in words.** A receipt for ₹3,130 also reads *"ત્રણ હજાર એકસો ત્રીસ રૂપિયા પૂરા"*. A birth date on a certificate is written out in words, as Gujarat schools do.
- **Two digit systems, both accepted.** Every input takes ૧૨૩ and 123 alike, because parents type both.
- **A copy editor on the team.** One review pass produced **68 fixes**: a glossary with one word per concept, plain-language buttons, reassuring empty states and the removal of English jargon.
- **Craft motifs from everyday life, never religion:** a toran band of mango leaves at the top, a faint kolam dot grid on the paper, bandhani dots for progress, and a round kumkum seal on certificates.

*Visual: a receipt close-up with the seal, the watermark "નમૂનો / ડેમો" and the amount in words, plus a type specimen strip.*

---

**9 · Accessibility**

Target: WCAG 2.2 AA, checked by tools and by hand.
- **Contrast:** 0 failures in the automated scan. The bright haldi yellow is used only as a fill; text in that colour uses `--haldi-ink` (about 5:1).
- **Focus:** a 3 px ink ring on paper, never hidden behind the sticky bars (2.4.11 was fixed after QA found exactly that issue at 360 px).
- **Targets:** at least 24 px everywhere and at least 44 px on primary actions.
- **Dialogs:** focus is trapped, Esc closes them and focus returns to the trigger. Toasts are announced, including over an open dialog (a QA catch, B-08).
- **Motion:** every animation honours `prefers-reduced-motion`. The line-art school appears already drawn.
- **Language:** `lang="gu"` and `lang="en"` on content, so screen readers pick the right voice.

*Honest note:* touch targets in the dense register tables are still the weakest area. [Update after v1.1 a11y.js.]

---

**10 · QA and the numbers**

*A numbers grid:*

| | |
|---|---|
| **383** automated checks in the independent QA round, **366** passing on the first run | **17** bugs filed: 0 blockers, 4 major, 11 minor, 2 cosmetic. **All 17 fixed** in v1.0.1 |
| **204** view renders: 7 roles × 51 tabs × 3 viewports, plus large text | **0** console errors, **0** horizontal overflow, **0** XSS executions across 22 free-text fields |
| **₹17,77,211**: the trustee total matched an independent sum *to the rupee* | **284** screenshots and **4** print PDFs as evidence |
| **68** Gujarati copy fixes | **46/46** workflow checks after the fix pass |

*Three bug stories:*

1. **The print buffer that crossed roles (B-01, major, privacy).** The principal prints an offer letter. Later, on the same browser, a parent presses Ctrl+P and prints *the offer letter*. Fix: scope the print stylesheet to `body.printing`, and clear the buffer after printing and on every role switch. Lesson: privacy bugs hide in the browser's own features.
2. **The receipt buttons you couldn't tap (B-03, major, 360 px).** A sticky table cell (`z-index:1`) painted over the dialog's footer, so "છાપો" (print) was under the receipt. Fix: a z-index layer for the dialog footer and a fixed-layout receipt table.
3. **The child who left but stayed on the roll (B-02, major).** A student given a leaving certificate still appeared on attendance, and could have triggered an SMS to a family that had left. Fix: teacher views use the active roster only.

*Method note:* QA was a separate agent that wrote **its own** Playwright suite. It never reused the developer's scripts, switched roles through the real UI, and read storage only to check results.

---

**11 · Before / after**

| Area | v1 (round-4 critique) | After | Source |
|---|---|---|---|
| Phone header | 149 px, 26.5% of the screen is chrome | 71 px, controls moved into a "⋯" sheet | v1.0.1 |
| Parent home at 360 px | Child card collapsed to one word per line | Full card plus a quick-actions row | v1.0.1, V11-03 |
| Receipt dialog at 360 px | Table over the buttons, values clipped | Readable, tappable, sealed | v1.0.1, V11-02 |
| Teacher attendance | Submit button 2.4 screens down | Sticky action bar: 0 screens | V11-03 [confirm] |
| Principal approvals | Concessions behind "વધુ", 2.1 screens down | One "મંજૂરીઓ" inbox in the bottom bar | V11-04 |
| Emoji in the UI | 35 glyphs | 0, replaced by about 55 line icons | V11-02 [confirm] |
| Demo at 4 pm Sunday | ₹0 collected, 0/843 read | Seeded busy day, "ડેમો દિવસ" chip | V11-14 |
| QA | 366/383 | [v1.1 walk/flows/a11y totals] | qa/v11 |

*Visuals: three drag sliders built from `qa/round4/360-parent-parent-fold.png` vs the v1.1 equivalent, the receipt dialog before vs after, and the 1440 trustee view before vs after (with ripple).*

---

**12 · How it was built: a human director and an AI agent team**

> *"એક દિગ્દર્શક, અનેક હાથ."* — *One director, many hands.*

I did not write the code. I directed a team of AI agents (Claude, in Claude Code), each with one role and one document as its output:

| Agent role | Wrote |
|---|---|
| PM (coordinator) | the plan, the decisions log, the backlog and the release notes |
| Product owner and BSA | requirements, personas, acceptance criteria and the v1.1 spec |
| Product and process innovators | the design direction, admin-time savings and delight ideas |
| Developer | `index.html`, the only build artefact |
| Independent QA | its own Playwright suite, the bug list and the evidence |
| Privacy and safety reviewer | 37 privacy rules, mapped to releases |
| Gujarati copy editor | the glossary and 68 fixes |
| Continuous-improvement team | six critique and idea rounds, including this case study plan |

**What the human did:** set the brief, chose between options, and overrode the agents when they were wrong for the context.

*Three override cards:*
- **"Not grant-in-aid."** The agents assumed a government-aided school with a meal scheme. I changed it to self-financed (D1), which removed a feature set and made fees central.
- **"No Balvatika."** I narrowed the school to Std 1–8 (D3), which simplified age rules and the quota.
- **"This is a showcase."** Mid-project, I stopped the pricing and backend architecture work (D12) and put the time into the tour and polish.

**How agent work was checked:** every build went through an independent QA agent with its own scripts, a privacy reviewer and a copy editor. Each improvement round critiqued the *real* build from screenshots, not the plan. Prompts and agent transcripts are in the appendix [link to `docs/`].

---

**13 · What I'd do next**

- A real backend with role-scoped APIs, so that `can()` becomes server-side.
- Testing with real Gujarati-speaking parents and teachers. Every persona here is fictional, so the next step is five usability sessions in a real district town.
- Offline-first attendance for 2G classrooms.
- An English-medium and Hindi language pack, to test whether the "written, not translated" approach scales.

---

**14 · Credits and disclaimer**

Fonts: Anek Gujarati, Noto Serif Gujarati and Baloo Bhai 2 (Google Fonts, SIL OFL). Built with Claude Code. Tested with Playwright and Chromium.
*All people, places, numbers and records are fictional. "Anandvan Primary School" does not exist. Any resemblance to a real school is a coincidence. Payments, SMS, maps and the van tracker are simulations marked "ડેમો".*

---

### 2.4 Visuals to produce
| ID | Visual | How to make it | Rules |
|---|---|---|---|
| V1 | **Hero pair**: parent home in a 390×780 phone frame, plus the principal dashboard at 1440 | Playwright after v1.1, busy-day seed, presentation mode on | Footer disclaimer visible |
| V2 | **Cross-role workflow swimlane** (the Hetvi story) | Inline SVG in the case study: 5 lanes, 6 steps, shared store in the middle, arrows labelled with the data change ("leave: approved" → "roll: ર" → "SMS: 0") | Text as real text, not an image, for a11y and translation |
| V3 | **Role × data matrix**: 7 roles × 8 data types (child name, photo, phone, fee dues, fee-free status, health note, marks, audit log) with the cells Full / Own child / Masked / Aggregate / None | HTML table with icon plus word (never colour alone) | The "fee-free status" row shows "None" for teacher, student and other parents. It is a rule, with no child shown |
| V4 | **The 8 workflows** WF-1…WF-8 as a small-multiples strip | SVG, one line each | |
| V5 | **Before/after sliders** (3) | `qa/round4/360-*.png` vs fresh v1.1 shots at the same scroll | Same viewport, same seed |
| V6 | **Receipt close-up** with seal, watermark and amount in words | Crop of the receipt preview at 2x | |
| V7 | **Presentation mode slider** (names on / off) | Principal attendance at 1440 | Even "names on" shows only fictional seed names |
| V8 | **QA evidence collage**: a 4×3 grid of real QA screenshots | `qa/indep/shots/` | Captioned with bug IDs |
| V9 | **Agent team diagram** | SVG: the director at the top, 8 agents, the documents as outputs, QA as a loop | |
| V10 | **Type specimen and token strip** | Linked from `design-system.html` | |

### 2.5 Page build notes
- Inline SVG diagrams (V2, V3, V4, V9) are hand-drawn in the line-art style: 1.5 px stroke, round caps, `--ink-2`.
- Before/after uses `<input type=range>` over two stacked images, with keyboard support and a text alternative ("Before: … After: …").
- No external scripts. Fonts come from the same Google Fonts link as the app.
- A target weight of 1.5 MB with images. The first view must load in under 1.5 s on 4G.

---

## 3. README rewrite (full text for GitHub)

### 3.1 Placement notes
- **Hero image:** `docs/img/hero.webp` (V1, 1600×900) directly under the title. A 12-second GIF (`docs/img/tour-12s.gif`, §4.4) goes under "See it in 90 seconds".
- **Live demo:** GitHub Pages from `main` at `/` (root). The `index.html`, `case-study.html` and `design-system.html` files sit at the root.
- **Social preview:** upload `docs/img/social.png` (1280×640) in repo Settings → Social preview.
- **Repo description:** "A Gujarati-first school portal: 7 role portals in one HTML file, private by design. A fictional showcase built by an AI agent team."
- **Topics:** `gujarati`, `education`, `school-management`, `accessibility`, `privacy-by-design`, `single-file`, `vanilla-js`, `case-study`, `ai-agents`, `india`.

### 3.2 README.md text

````markdown
# Anandvan · આનંદવન પ્રાથમિક શાળા

**A Gujarati-first school portal: seven role portals in a single HTML file, private by design.**
A fictional showcase, planned, built and tested by an AI agent team under one human director.

![Anandvan on a phone and a laptop: the parent's "my child today" screen and the principal's live dashboard](docs/img/hero.webp)

**[▶ Live demo](https://<your-username>.github.io/anandvan-school/)** ·
**[Take the 5-minute tour](https://<your-username>.github.io/anandvan-school/#/tour)** ·
**[Read the case study](https://<your-username>.github.io/anandvan-school/case-study.html)** ·
**[Design system](https://<your-username>.github.io/anandvan-school/design-system.html)**

> ⚠️ **Everything here is fictional.** The school, its 412 students, 20 teachers, every name, phone number, fee and record are invented. Payments, SMS, maps and the van tracker are simulations, marked **ડેમો** (demo) in the app.

---

## See it in 90 seconds

![A 12-second loop: a parent reports a sick child, the teacher's roll shows "on leave", and the trustee's total rises after a fee payment](docs/img/tour-12s.gif)

Full 90-second film: [docs/media/anandvan-90s.mp4](docs/media/anandvan-90s.mp4) (English captions).

## What it is

Anandvan is a portal for a small Gujarati-medium private primary school (Std 1–8) in a North Gujarat town. One public website and seven portals work on the same data:

| Role | What they do |
|---|---|
| Visitor (મુલાકાતી) | School site, admission enquiry with tracking ID, teacher profiles, job vacancies |
| Parent (વાલી) | "My child today", leave in two taps, UPI fee payment (demo), notices, simulated van |
| Student (વિદ્યાર્થી) | Today's timetable, homework, results, times-tables and alphabet games |
| Teacher (શિક્ષક) | One-tap attendance, homework, marks, leave approvals |
| Principal (આચાર્ય) | The live day at a glance, one approvals inbox, notices with read tracking, audit log |
| Trustee (ટ્રસ્ટી) | Fees and dues as totals only, cash-flow forecast with a what-if slider, hiring approvals |
| Clerk (કારકુન) | Admissions board, fee counter, register, certificates, UDISE+ export |

## Highlights

- **Gujarati first, not translated.** Gujarati digits, amounts and birth dates written in Gujarati words, a copy-edited glossary, and both ૧૨૩ and 123 accepted in every input. A ગુજ/EN switch translates the interface labels.
- **One record, seven views.** A parent's leave request locks "ર" on the teacher's roll, which stops the absence SMS and updates the principal's dashboard. A fee payment moves the trustee's total, with no child's name attached.
- **Private by design.** One permission check for every view, print and export. Masked phone numbers, an audit log, a staff screen lock, consent per purpose and a strict CSP. Children admitted on free seats are never identifiable to peers.
- **Presentation mode.** Press `p` and every child's name becomes "વિદ્યાર્થી N", consistently across screens, so it is safe on a projector.
- **A guided 5-minute tour** (`#/tour`) that seeds a realistic busy school day, switches roles for you and ends with an estimate of the time saved.
- **Printable documents** (receipts, bonafide and leaving certificates, offer letters) with a school seal, a "નમૂનો / ડેમો" watermark and a verify code.
- **White-label preview:** type any school name and pick a colour to see the portal as your own (`#/brand`).
- **Works on a cheap phone.** 360 px first, 44 px touch targets, a data-saver mode and no app install.
- **One warm-paper theme on purpose.** There is no dark mode: the paper-and-ink "school register" look is the brand. Comfort comes from text size (A−/A/A+) and language.

## How it was built

This project was directed by one human ([Your name]) and built by a team of AI agents (Claude, running in Claude Code). Each agent had one role and one written output:

| Agent | Output |
|---|---|
| PM | [Plan and decisions log](docs/00-plan.md), [backlog](docs/03-backlog.md), [release notes](docs/release-notes.md) |
| Product owner and BSA | [Requirements](docs/01-requirements.md), [v1.1 spec](docs/10-v1.1-spec.md) |
| Innovators | [Innovation and design direction](docs/02-innovation.md) |
| Developer | `index.html` |
| Independent QA | [QA report](docs/04-qa-report.md) and its own Playwright suite in `qa/` |
| Privacy and safety reviewer | [37 privacy rules](docs/07-privacy-safety.md) |
| Gujarati copy editor | [Copy review](docs/08-copy-review.md) |
| Continuous-improvement team | [Six critique rounds](docs/) |

**The human's role:** setting the brief, choosing between options and overriding the agents where they were wrong for the context. For example, the agents proposed a government-aided school with a meal scheme. I changed it to a self-financed school, which removed that feature set and made fees central (decision D1). All 13 decisions are in the [decisions log](docs/00-plan.md#decisions-log).

**The process:** discovery → backlog → build → independent QA → fix → improvement round, repeated. Every improvement round critiqued the real build from screenshots, not the plan.

**By the numbers (v1.0 → v1.0.1):**
383 automated QA checks · 17 bugs found and fixed · 68 Gujarati copy fixes · 0 console errors across 102 audited views · trustee totals reconciled to the rupee.

## Tech notes

- **One file.** `index.html` holds all HTML, CSS and JavaScript inline. No framework, no build step for the reader, no backend.
- **Data:** a seeded store in `localStorage` (schema v2, with migration from v1). "ડેમો ડેટા રીસેટ" restores the seed. If storage is blocked, it falls back to memory.
- **Routing:** hash router (`#/parent/fees`, `#/tour`, …), so it works on GitHub Pages and from `file://`.
- **Security:** a Content Security Policy and `referrer=no-referrer` meta tags. All user text is escaped (QA ran XSS payloads through 22 fields).
- **Network:** the only external requests are Google Fonts (Anek Gujarati, Noto Serif Gujarati, Baloo Bhai 2). The data-saver mode skips them.
- **Size:** about [xxx] KB raw / [xxx] KB gzipped.
- **Accessibility:** targets WCAG 2.2 AA: visible focus, trapped and restorable dialogs, announced status messages, `prefers-reduced-motion`, and `lang` attributes for Gujarati and English.
- **Testing:** Playwright suites in `qa/`. To run the v1.1 suite:
  ```bash
  cd qa/v11 && npm install && node walk.js && node flows.js && node privacy.js && node a11y.js
  ```
- **Browser support:** current Chrome, Edge, Firefox and Safari. Tested at 360, 768 and 1440 px.

## Privacy notes

This is a demo, and it is built the way a real school system should be:
- **Nothing leaves your browser.** There is no server, analytics, tracking or real SMS. Your changes stay in your own `localStorage` and can be wiped with "ડેમો ડેટા રીસેટ".
- **Least privilege.** Each role sees only what it needs. Trustees see totals, never children. Teachers and other parents never see which children hold a free seat under the state quota.
- **Masked by default.** Phone numbers are masked. Revealing one requires a purpose and is logged.
- **No real numbers.** The only real phone numbers in the app are the national helplines 1098 (Childline) and 112.

## Run it locally

```bash
git clone https://github.com/<your-username>/anandvan-school.git
cd anandvan-school
open index.html   # or double-click it; no server needed
```

## Credits

- Direction and decisions: [Your name]
- Built with [Claude Code](https://claude.com/claude-code) by an AI agent team (roles above)
- Fonts: [Anek Gujarati](https://fonts.google.com/specimen/Anek+Gujarati), [Noto Serif Gujarati](https://fonts.google.com/noto/specimen/Noto+Serif+Gujarati) and [Baloo Bhai 2](https://fonts.google.com/specimen/Baloo+Bhai+2), all under the SIL Open Font License
- Testing: [Playwright](https://playwright.dev)

## Disclaimer

Anandvan Primary School (આનંદવન પ્રાથમિક શાળા) is **fictional**. All people, students, staff, phone numbers, fees, receipts, certificates and records are invented for demonstration. Any resemblance to a real school or person is a coincidence. References to Gujarat's fee committee, the RTE Act quota, UDISE+ and other public schemes describe general public policy for realism. They are not legal or compliance advice, and this project is not affiliated with any government body or school. Simulated features (payments, SMS, maps, van tracking) are marked **ડેમો** and do not send or receive real data.

## License

Code: [MIT / your choice]. Documentation and design: [CC BY 4.0 / your choice].
````

### 3.3 Repo hygiene that goes with the README
- **Commit history:** the repo currently has **no commits**. Before publishing, commit in honest stages from the material that exists, for example `docs: discovery (01, 02)` → `docs: backlog and plan` → `feat: v1.0 build` → `test: independent QA suite and report` → `fix: v1.0.1 (17 QA bugs, 68 copy fixes)` → `feat: v1.1 batch A` → `feat: v1.1 batch B` → `docs: case study, README, design system`. Tag `v1.0`, `v1.0.1` and `v1.1`. Do not fake dates; one day of commits is fine and honest.
- Add `.gitignore` for `qa/**/node_modules`. Keep `qa/indep/shots/` out of the repo, or move about 12 chosen images into `docs/img/`, because 284 PNGs bloat a clone.
- Add `LICENSE`, and turn on Pages (Settings → Pages → Deploy from branch `main` / root).

---

## 4. 90-second demo film and GIF storyboard (follows `#/tour`)

### 4.1 Production settings
- **Capture:** Playwright `recordVideo` at 1440×900, 30 fps, run by the scripted "મારા માટે કરો" path from `qa/v11/tour.js` (deterministic and re-shootable). Use presentation mode ON and the busy-day seed. Phone steps play in the app's own 390×780 phone frame.
- **Edit:** cut the 5:00 tour down to 1:30 by speeding up waits (no speed-up on the key moments), and add 2 title cards.
- **Captions:** burned-in English captions (36 px, ink on paper-coloured box) plus a small Gujarati line from the tour narration. A sound-off viewer must understand everything.
- **Audio:** optional soft instrumental bed only (licensed or CC0). Default to no voice-over, since most viewers watch muted.
- **Exports:** `anandvan-90s.mp4` (H.264, 1920×1080 letterboxed, under 15 MB) and `tour-12s.gif` (800 px wide, 12 fps, under 6 MB, loops) for the README.
- **Rules:** fictional data only, presentation mode on throughout, no theme toggle seen, no RTE word or marker on any frame showing a child, and the "ડેમો" chip visible whenever a simulation is on screen.

### 4.2 Shot list (90 s)
| # | Time | Tour step | Screen | Action on screen | English caption | Gujarati accent (small) |
|---|---|---|---|---|---|---|
| 1 | 0:00–0:05 | — | Title card on paper with the toran band drawing in | Toran draws in, then the title | **A school portal that speaks Gujarati first.** | આનંદવન પ્રાથમિક શાળા |
| 2 | 0:05–0:09 | 0 | `#/tour` start card | Cursor clicks "શરૂ કરો" | A fictional school. Seven roles. One day. | સાત ભૂમિકા, એક દિવસ |
| 3 | 0:09–0:17 | 1 | Visitor `#/` in phone frame | Line-art school draws in, scroll to the "આજે" strip | Built for ₹7,000 phones, not laptops. | ગુજરાતી પહેલું |
| 4 | 0:17–0:27 | 2 | Parent home (phone) | Taps "આજે રજા જોઈએ?" → "તાવ" → "મોકલો". Toast appears | 8:05 am. A mother reports a fever in two taps. | બે ટૅપમાં જાણ |
| 5 | 0:27–0:39 | 3 | Teacher roll (desktop) | Row shows "ર" locked, then 2 absences tapped, then the review "૨ SMS જશે (ડેમો)" | Her child is marked "on leave", so no false absence SMS. | ખોટો SMS નહીં |
| 6 | 0:39–0:48 | 4 | Principal dashboard | 5-અ flips from "હજી નથી" to 96% with a haldi ripple. Approvals badge. Approve a concession inline | The principal sees the whole school by 11 am. No phone calls. | ૧૧ વાગ્યાનું ચિત્ર |
| 7 | 0:48–0:58 | 5 | Parent fees (phone) → receipt | UPI demo → receipt slides up → **seal stamps** (zoom 1.3x) → verify ✓ | Fees by UPI at night. Amount in Gujarati words. Verifiable. | રકમ શબ્દોમાં |
| 8 | 0:58–1:09 | 6 | Trustee → forecast | Collected KPI ripples "+₹૩,૧૩૦", then the late-payment slider dragged 20 → 30%, March turns "તંગ" | The board sees totals, never a child's name, and can plan March today. | નામ નહીં, ફક્ત કુલ |
| 9 | 1:09–1:16 | 7 | Clerk certificates | Type "હેતવી" (it shows as વિદ્યાર્થી ૧) → bonafide → seal → privacy warning | A certificate in three taps, birth date in words. | ત્રણ ટૅપમાં બોનાફાઇડ |
| 10 | 1:16–1:21 | 8 | Principal audit → lock | Audit rows, then the lock overlay | Every view and print is logged. Screens lock themselves. | ગોપનીયતા મૂળથી |
| 11 | 1:21–1:26 | 9 | Tour summary | Time-saved count-up, then 4 privacy badges | About 2 h 54 min of register work saved today (estimate). | આજે બચેલો સમય |
| 12 | 1:26–1:30 | — | End card | Live link, "Built by an AI agent team, directed by [name]", the fictional disclaimer | **Try the tour: [link]** · Everything here is fictional. | કાલ્પનિક શાળા — ડેમો |

### 4.3 Cut notes
- Hold at least 1.5 s on every "payoff" frame: the "ર" lock, the 96% flip, the seal, "+₹૩,૧૩૦" and the time-saved total.
- Use a soft 8-frame crossfade for role switches, matching the app's `--dur-3`. No whip pans or zoom bounces; the motion rules in 02 §4.6 apply to the film too.
- Show the cursor halo from presentation mode so viewers can follow it.

### 4.4 The 12-second GIF (README)
Shots 4 → 5 → 8 only: parent leave (3 s), teacher "ર" plus "૨ SMS" (4 s), trustee ripple "+₹૩,૧૩૦" (4 s), then a 1 s end frame with the link. Captions burned in. This is the whole "one store, seven views" idea in one loop.

---

## 5. Design-system extraction: `design-system.html` spec

### 5.1 Page structure
A single static page using the app's own CSS custom properties (copied from the shipped `:root` so they cannot drift; add a QA check that diffs the two token blocks). Sections: Principles · Colour · Role accents · Type · Space and shape · Motion · Icons · Components · Motifs · Documents · Content rules · Do and don't. Each component is shown **live** (real HTML with the app's classes), with a copy-snippet button and the rule it follows. It is light paper only, with no theme toggle.

### 5.2 Tokens (as shipped in the working copy)
**Paper and ink**
| Token | Value | Use |
|---|---|---|
| `--paper` | `#FBF6EC` | Page background |
| `--paper-2` | `#F4ECDC` | Cards on paper, stripes |
| `--paper-3` | `#EADFC9` | Pressed / selected |
| `--surface` | `#FFFDF8` | Raised cards, inputs |
| `--ink` | `#2A2019` | Body text (about 14:1) |
| `--ink-2` | `#5A4B3E` | Secondary text (about 7.5:1) |
| `--ink-3` | `#8A7A69` | Hints; large text and icons only |
| `--rule` / `--rule-strong` | `#E2D4BC` / `#C9B796` | Hairlines, register lines |
| `--input-border` | `#8A7A69` | Inputs (3:1 non-text contrast) |
| `--focus-ring` | `0 0 0 2px paper, 0 0 0 4px ink` | Every focusable element |

**Cultural core** (each with a `-wash` tint)
| Token | Value | Meaning |
|---|---|---|
| `--haldi` | `#E3A72F` | Turmeric: fills, highlights, ripple. **Never text on paper** |
| `--haldi-ink` | `#8A5D00` | Text-safe haldi, `--warn` |
| `--kumkum` | `#B42A30` | Vermilion: true alerts, the seal, `--bad` |
| `--neem` / `--neem-ink` | `#3E7A4C` / `#2F6340` | Neem leaf: present, success, `--ok` |
| `--gali` | `#2D3B7A` | Indigo: links, primary, `--info` |
| `--geru` | `#A9532B` | Red ochre: warmth |

**Role accents** (each role sets `--accent`, `--accent-ink` and `--accent-wash` on its portal root; components never change)
Visitor gali `#2D3B7A` · Student haldi `#E3A72F` with dark ink · Parent neem `#3E7A4C` · Teacher geru `#A9532B` · Principal kumkum `#B42A30` · Trustee jamun `#5B2C5F` · Clerk peacock `#2E6B6E`. White-label adds a separate `--brand` (6 presets) that drives only the header brand, document headers and the seal.

**Shape and depth:** radius 6 / 10 / 16 / pill. Warm brown shadows `--shadow-1…3`, used sparingly; cards mostly sit on a hairline.
**Space:** 4, 8, 12, 16, 24, 32, 48, 72. `--gutter: 16px`, `--measure: 68ch`, `--header-h` and `--nav-h` 64 px.
**Motion:** `--ease-out cubic-bezier(.2,.7,.2,1)`, `--ease-in-out cubic-bezier(.6,0,.3,1)`. `--dur-1` 120 ms (press), `--dur-2` 220 ms (panels, toasts), `--dur-3` 360 ms (page), `--dur-draw` 1400 ms (line-art, once per session). Move at most 8 px. Everything is disabled under reduced motion while every state stays visible.

### 5.3 Type scale
| Token | Size | Family | Use |
|---|---|---|---|
| `--fs-3xl` | clamp(2.1rem … 3.4rem) | Noto Serif Gujarati 700 | Hero school name |
| `--fs-2xl` | 34 px (h1 clamps from 1.6rem on phones) | Noto Serif Gujarati 700 | Page H1 (`.ph`) |
| `--fs-xl` | 26 px | Noto Serif Gujarati 600 | Section H2, KPI values |
| `--fs-l` | 20 px | Anek Gujarati 600 | Card heads (`.card-h`) |
| `--fs-m` | 17 px, line height 1.65 | Anek Gujarati 400 | Body |
| `--fs-s` | 15 px | Anek Gujarati 400–500 | Tables, meta |
| `--fs-xs` | 13 px | Anek Gujarati 500 | Captions, chips only |
| (play) | per screen | Baloo Bhai 2 500–700 | Student portal only |

Rules: never use letter-spacing or faux italic on Gujarati; use `tabular-nums` for numbers; set `lang` on mixed content; apply `text-wrap: balance` to headings; use Gujarati digits through `gu()` everywhere outside `[lang=en]`.

### 5.4 Components (live examples on the page)
| Component | Classes | Notes |
|---|---|---|
| Page head | `.ph` (kicker, H1, `.lede`) | Same on all 7 portals |
| Card | `.card`, `.card-h`, `.card.empty` | Hairline on paper. The empty state uses the kolam figure |
| KPI tile | `.kpis > .kpi` (`.ok`, `.warn`, `.bad`, `.hero`), `data-track` | The ripple: haldi ring 900 ms plus a delta badge |
| Buttons | `.btn`, `.pri`, `.ghost`, `.sm`, `.ok`, `.danger`, `.block` | 44 px minimum; primary uses the role accent |
| Chips | `.chip` (`.ok`, `.warn`, `.bad`, `.info`, `.acc`, `.new`, `.soft`) | Always icon plus word; `.soft` is the student anti-shame variant |
| Demo chip | `.demo-chip` "ડેમો" | Haldi-wash with haldi-ink. On every simulation |
| Notes | `.note` (`.info`, `.bad`, `.calm`) | `.calm` is for reassurance (the van) |
| Register table | `table.reg` | Sticky first column, kumkum margin line, tabular numbers, scrolls inside its own box |
| Attendance roll | `.roll` with હા / ગે / ર segmented buttons, plus the sticky `.act-bar` | "ર" locked by approved leave |
| Kanban | `.kanban` | Scroll-snap columns with a fade mask cue |
| Datebox | `.datebox` | Tear-off calendar page |
| Dialog | `dialog` with `.dlg-f` sticky footer | Focus trap, Esc, return focus, `.dlg-f` above table layers |
| Toast | `#toasts` | At most 2, live region, raised above the dialog backdrop |
| Command palette | Ctrl+K | Search across roles, respecting `can()` |
| Tour bubble and rail | `[data-tour]`, rail "૩/૧૦" | Non-modal dialog, carries the demo chip |
| Phone frame | `.phone-frame` 390×780 | Presentation of parent and student steps |
| Bottom bar / header | `#bnav`, `.hdr` (71 px on phones) | 4–5 items per role, plus the "⋯" sheet for comfort controls |

### 5.5 Motifs and documents
- **Toran band**: a 10–14 px mango-leaf and haldi-dot SVG at the top of every portal header, in the role accent at 70%.
- **Kolam dot grid**: about 4% on paper. Joined dots form the empty-state figure.
- **Bandhani dots**: progress for attendance, collections and the building fund.
- **Register margin**: `inset -2px 0 0 rgba(180,42,48,.38)` on sticky first columns.
- **Line-art**: 1.5 px, round caps, `--ink-2`, drawn in once (school, neem, slate, van, bell).
- **The seal**: kumkum ring with the school name on a `textPath`, rotated −8°, with a 220 ms stamp on issue.
- **Documents**: receipt, bonafide, LC and offer letter share the header, seal, "નમૂનો / ડેમો" watermark, confidential footer and verify code.
- **Icons**: about 55 single-stroke line icons in `IC` (home, bell, rupee, slate, chalk, ledger, gate, seal, shield, lock, eyeOff…). Emoji count in the rendered UI: 0.

### 5.6 Content rules (from 07 and 08)
Gujarati first; one approved word per concept (08 glossary); the "ડેમો" label on every simulation; no `tel:` except 1098 and 112; phone numbers masked; "RTE" never on a per-child, teacher or student screen; no red or "late" on student screens (use "હજી બાકી"); festivals neutral; no religious motifs, mandalas, gold gradients or stock photos.

### 5.7 Do and don't (shown as paired cards)
Do: colour plus an icon plus a word for status. Don't: a red bar for 86%.
Do: haldi as fill. Don't: haldi text on paper.
Do: one headline KPI. Don't: four equal coloured edges.
Do: Noto Serif for headings and certificates. Don't: Baloo on staff screens.
Do: the light paper only. Don't: a theme toggle or automatic dark mode.

---

## 6. Remaining "wow" polish ideas for the demo (not already in the backlog)

Checked against 03-backlog, the 10-v1.1 scope, the v1.2 list (06), rounds 2–3 winners and round-5 §5. None of these duplicate those items. Impact is for **portfolio viewers**, rated 1–5. Effort: S under 2 h, M about half a day, L a day or more.

| # | Idea | What it is | Why viewers care | Impact | Effort |
|---|---|---|---|---|---|
| P-01 | **"One child, seven views" page `#/roles`** | One page showing what each role sees about the *same* child (Hetvi, shown as વિદ્યાર્થી ૧ in presentation mode), as 7 live mini-panels: parent full card, teacher roll row, student "my page", principal class %, trustee "1 of ₹… total", clerk register row, visitor nothing. The fee-free status row is never rendered for anyone except as a written rule | Makes privacy by design and "one store" visible in one screenshot, which becomes case-study visual V3 live | 5 | M |
| P-02 | **Privacy X-ray (key `x`)** | A toggle overlays a small badge on masked or hidden elements: "ઢાંક્યું: PS-03 — ફોન નંબર ફક્ત હેતુ સાથે" (masked: PS-03, phone only with a purpose), and on aggregates: "કુલ જ, નામ નહીં" (totals only, no names). It shows the rule, never the hidden data | Design peers and recruiters see the reasoning layer, not just a mask | 5 | M |
| P-03 | **Time-lapse of a school day** | A scrubber on the principal dashboard (7:30 → 17:00) that replays the busy-day `log` and animates KPIs, attendance flips and fee totals as the hour changes | A cinematic 10-second moment for the video and live demos | 4 | M |
| P-04 | **English viewer subtitles** | A "viewer" option (in the ⋯ sheet, off by default) that adds a muted one-line English gloss under each H1, KPI label and tour narration, without switching the UI to English. It is not a theme | Most portfolio viewers can't read Gujarati. This keeps the Gujarati-first look *and* makes it understandable | 5 | M |
| P-05 | **View-transition role morph** | Role switches use the View Transitions API: the toran band and accent cross-fade from parent neem to teacher geru while content slides 8 px. It falls back silently and is off under reduced motion | Feels crafted; front-end peers notice | 4 | S |
| P-06 | **"Making of" route `#/about-demo/making-of`** | An in-app timeline of the agent team, D1–D13 and the releases, with links to `case-study.html` and the docs | Viewers who never leave the demo still learn how it was made | 4 | S |
| P-07 | **Amount-in-words playground** | On the about-demo page: type any amount (૧૨૩ or 123) and watch the Gujarati words, the lakh grouping and a mini receipt update live | Shows the number engine as craft; a fun, safe toy | 3 | S |
| P-08 | **No-network proof badge** | A footer badge "આ ઉપકરણ બહાર કંઈ ગયું નથી" (nothing has left this device) that counts real requests since load with `PerformanceObserver` (fonts only, or 0 with data-saver). Clicking opens the list | Turns a privacy claim into a live, checkable fact | 4 | S |
| P-09 | **Live quality panel `#/about-demo/quality`** | Shows the build's size, render time of the current route, a `window.onerror` counter (0), storage used in KB, the QA headline numbers and the WCAG checks list | Front-end reviewers love verifiable numbers in the product itself | 4 | M |
| P-10 | **Keyboard shortcuts sheet `?`** | An overlay listing Ctrl+K, `p` (present), `x` (X-ray), ← → in the tour, Esc and `?`. Bilingual | Signals power-user and a11y care; useful in live demos | 3 | S |
| P-11 | **Kolam completion moment** | When the last section's attendance arrives, the principal's school-attendance tile draws a small kolam (600 ms, once a day) with "આજે આખી શાળાની હાજરી પૂરી" (whole-school attendance complete today) | A delight beat in the tour that fits the motif system | 3 | S |
| P-12 | **Sample document dossier** | One button prints a 4-page watermarked pack: receipt, bonafide, LC and offer letter, all for fictional seed people, through the normal `printDoc` and audit | A tangible PDF artefact for clients and trustees to keep | 3 | S |
| P-13 | **Social and link previews** | `og:title`, `og:description` and `og:image` (hosted `docs/img/social.png`), plus `twitter:card`, a seal favicon (inline SVG) and `theme-color` set to paper (a browser chrome colour, not a theme toggle) | Every share on LinkedIn or WhatsApp looks deliberate | 4 | S |
| P-14 | **Shareable tour step links** | `#/tour/5` opens the tour at step 5 with the snapshot restored and steps 0–4 replayed silently, using the existing "આ પગલું ફરી" logic | Recruiters can deep-link "the trustee moment" from the case study | 4 | S |
| P-15 | **Gujarati-digit morph on the language switch** | When ગુજ/EN toggles, numbers cross-fade digit by digit (૩,૧૩૦ ↔ 3,130) over 220 ms; off under reduced motion | A small, memorable sign of bilingual craft | 2 | S |

**Guardrails for all 15:** fictional data only; no theme toggle (P-13 `theme-color` is a single static colour); P-01, P-02 and P-03 never render the word "RTE" or any fee-free marker against a child or class (the X-ray explains the *rule* in general terms on aggregate tiles only); presentation mode is honoured everywhere; every animation respects reduced motion; every simulation keeps the "ડેમો" chip; no new external requests except the hosted OG image, which is fetched by link-preview bots, not by the app.

**Suggested order:** v1.1.1 (after batch B, S items, about 1.5 days): P-13, P-14, P-05, P-10, P-08, P-06. v1.2 showcase lane: P-04, P-01, P-02, P-09, P-03. Fill-ins: P-07, P-11, P-12, P-15.

---

## 7. Top 5 recommendations

1. **Publish `case-study.html` (§2)** with the decisions log, privacy by design, the QA numbers and three before/after sliders. Be explicit about the human director versus the AI agent team, with three override stories. This turns 6,200 lines of docs into one 8-minute read.
2. **Rewrite the README and go live (§3):** a hero image, a GitHub Pages link, the 12-second GIF, a fictional-data disclaimer and **a staged, tagged commit history**, because the repo currently has no commits.
3. **Cut a 90-second captioned film and a 12-second GIF from `#/tour` (§4)**, scripted with Playwright so it can be re-shot after every release. Shoot it in presentation mode with sound off by default.
4. **Make the demo readable to non-Gujarati viewers without diluting it:** English viewer subtitles (P-04), plus the "one child, seven views" page (P-01) as the signature privacy visual, with no RTE marker anywhere.
5. **Publish `design-system.html` (§5)** generated from the shipped tokens, with a live quality panel and a no-network badge (P-09, P-08). It proves craft and engineering discipline in one link.

---

## Sources consulted (searched 9 December 2026)
- [Nielsen Norman Group: UX portfolios, what hiring managers look for](https://www.nngroup.com/videos/ux-portfolios-hiring/)
- [Lyssna: UX designer portfolio (April 2026)](https://www.lyssna.com/blog/ux-designer-portfolio/)
- [UX Design Institute: what hiring managers look for in a UX portfolio](https://www.uxdesigninstitute.com/blog/hiring-managers-ux-portfolio/)
- [UXPin: UX portfolio examples (2026)](https://www.uxpin.com/studio/blog/ux-portfolio-examples/)
- [UX Planet: why "good" UX portfolios never get interviews in 2026](https://uxplanet.org/why-good-ux-portfolios-never-get-interviews-in-2026-11-hiring-red-flags-6ea28fb2f9b3)
- [Medium / CodeToDeploy: the front-end dev market in 2026](https://medium.com/codetodeploy/the-frontend-dev-market-in-2026-is-weird-but-heres-what-actually-matters-54e1e9beec74)
- [Dev.to: recruiters aren't clicking your portfolio](https://dev.to/dev_tips/recruiters-arent-clicking-your-portfoliotheyre-looking-here-instead-2jah)
- [Codecademy: making your front-end portfolio stand out](https://www.codecademy.com/resources/blog/how-to-make-your-front-end-developer-portfolio-stand-out)
- [Institute of Product Management: AI PM portfolio guide](https://www.institutepm.com/knowledge-hub/ai-pm-portfolio-guide)
- [Product-Led Alliance: product manager portfolio framework](https://www.productledalliance.com/product-manager-portfolio-framework/)
- [Provn: the product manager builder portfolio (2026)](https://provn.co/blog/2026/06/product-manager-builder-portfolio)
- [Underdog.io: PM portfolio examples for 2026](https://underdog.io/blog/product-manager-portfolio-examples)
