# Anandvan Primary School portal: team plan (PM)

**Product:** A fictional Gujarati-medium primary school (Balvatika to Std 8) in Visnagar, Mehsana: a public website plus seven role portals (visitor, student, parent, teacher, principal, trustee, clerk) with connected demo data.
**Deliverable:** `/home/user/anandvan-school/index.html`, a single static file with inline CSS and JS, no backend, and data in localStorage.
**Hard rules:** Gujarati-first UI. No dark/light theme toggle. All people and data are fictional. Simulated features are labelled "ડેમો". Mobile-first (360px and up). No console errors.

## Team
| Role | Responsibility | Output |
|---|---|---|
| PM (coordinator) | Plan, backlog, merge decisions, release notes | `00-plan.md`, `03-backlog.md`, `release-notes.md` |
| Product Owner + BSA | Personas, user stories, acceptance criteria, data model | `01-requirements.md` |
| Product Innovator + Process-Improvement Innovator | Admin-time savings, delight features, design direction | `02-innovation.md` |
| Developer | Builds and fixes the product | `index.html` |
| QA | Tests every role and workflow with Playwright at 360/768/1440px; files bugs | `04-qa-report.md`, screenshots |
| UX/Visual reviewer (added) | Checks design quality and the Gujarati copy | Notes in the QA report |

## Phases
1. **Discovery** (in parallel): requirements, plus innovation and design direction.
2. **Backlog**: the PM merges both into a v1 scope with priorities.
3. **Build v1**: the developer.
4. **QA round 1**: functional checks, cross-role workflows, mobile layout, Gujarati copy.
5. **Fix and enhance**: the developer fixes bugs and adds the next-priority innovations.
6. **QA round 2 and release.** The cycle repeats while the user wants more improvement.

## Decisions log
- **D1 (user, 2026-12-09):** The school is in Gujarat and is a **private unaided (self-financed)** school. Consequences:
  - The full fee module stays: instalments, admission, activity, exam and van fees, receipts, defaulters and concessions. The fee approved by the Fee Regulatory Committee (FRC) is shown as a "ડેમો" note.
  - **RTE 12(1)(c):** 25% of seats in the entry class (Balvatika/Std 1) are filled through the state online lottery. These students pay no fee, and the government reimbursement is tracked (ડેમો).
  - **No PM POSHAN or state snack.** These schemes don't apply to private unaided schools; at most there is an optional tiffin note.
  - This overrides the grant-in-aid suggestion in 02-innovation.md, section 1.2.
- **D2:** No dark/light theme toggle. Only a text-size control and a ગુજરાતી/English switch.
- **D3 (user):** The school has **Std 1 to 8 only, Gujarati medium. There is no Balvatika.** The entry class and the RTE quota class is Std 1.
- **D4 (user):** Add teacher recruitment and teacher profiles:
  - A seeded staff of about 15 fictional teachers.
  - A public page "અમારા શિક્ષકો" (Our teachers) with profile cards and profile modals.
  - **WF-8 recruitment:**
    - **Public vacancies:** the principal posts openings and candidates apply online.
    - **Pipeline:** clerk document check → shortlist → demo lesson or interview with a score → trustee approval → printed offer letter → joined.
    - **On joining:** the new teacher appears on the Our teachers page automatically.
- **D5 (user):** Keep a **continuous-improvement team** running.
  - **Team:** a market analyst, a product strategist and a UX researcher.
  - **Rounds:** each improvement round produces `05-improvement-round-N.md`, which covers:
    - a market scan
    - gap analysis
    - new ideas
    - the top 8 ideas with full specs
  - **Cadence:** a new round starts whenever the previous one finishes, alongside every build/QA cycle. The PM moves the winning ideas into the backlog for the next release.
- **D6 (user):** Publish the site as a private claude.ai artifact and push it to GitHub. Add all the missing features as release v1.2: staff attendance, leave/substitution, payroll, exam timetable/hall tickets, calendar, timetable builder, van routes, library, inventory, gate log, health records, pickup authorisation/gate pass, PTM booking, feedback box. New team members: a privacy and safety reviewer (07-privacy-safety.md), a Gujarati copy editor (after v1) and QA (after v1).
- **D7 (PM, v1.2 open points):**
  - Staff seed is at least 16 teachers plus the principal (sent to the developer).
  - The clerk/gate gets **masked, audited** access to emergency contacts. This overrides 07, because the gate office needs it in an emergency.
  - When a parent edits a child's allergy, the warning chip shows **at once**, tagged "નવું" (new) until the teacher acknowledges it.
  - The storage schema version goes up one step per release: v1 = 1, v1.1 = 2, v1.2 = 3.
  - Release order: v1 → v1.1 (round-1 winners plus privacy PS-06 to PS-19) → v1.2 in three batches as listed in 06.
- **D8 (PM defaults, user may override):**
  - Referral thank-you is non-monetary.
  - The FLN tracker covers Std 1–3 only.
  - Default capacity is 40 per division, editable. This follows the spirit of RTE pupil-teacher norms; 50 was too high.
  - No `tel:` links to fictional numbers.
- **D9:**
  - Voice notes are a simulated recorder only. There is no real microphone, as 07 requires.
  - The hero line is "માતૃભાષામાં મજબૂત પાયો, દુનિયા માટે ખુલ્લી બારી."
  - The 4 houses are named after Gujarat birds.
  - There are 16 sections.
  - The v1 scope is frozen.
  - Improvement rounds pause until v1 exists. Round 4 = a critique of the real build, run in parallel with QA.
- **D10 (PM, QA B-10):** RTE wording.
  - **Allowed:** general RTE policy text on the public admission and fee-policy pages. Schools must publish the quota.
  - **Not allowed:** the word "RTE" in notices or circulars, on any per-child screen, or on teacher or student screens.
- **D11:** v1.1 scope follows round 4 §5.2 (13 items) plus the privacy basics. Moved to v1.2: gate pass, support plan, quiet hours, remark bank, read-aloud, PTM, ID cards. The trustee cash-flow what-if moves into v1.1.
- **Release v1.0.1:** fix pass combining QA (17 bugs), the copy review (68 fixes) and round-4 items 1–4.
- **D12 (user, corrected):** This is a **showcase / portfolio demo**, not a business launch. Consequences:
  - Polish, wow factor and a smooth guided demo come first.
  - No real backend, architecture or pricing work. The architect task was stopped.
  - Round 5 (go-to-market) is kept only as background reading.
  - Business-only items (pricing, DLT, payment gateway, rollover, usage reports) are dropped from the backlog.
  - Demo-visible items that impress viewers stay: the guided tour with presentation mode, the white-label name preview, and a mocked Excel import and data export.
- **D13:** v1.1 spec (10-v1.1-spec.md) accepted: 14 items in batches A and B. Accepted defaults: one late-payment slider, a demo open-day override, a separate brand key, and locks paused during the tour.
- **D14 (user):** v1.2 batch 2 is **not needed** (exam timetable/hall tickets, gate pass, visitor log, PTM, payroll) and is dropped from the backlog.
