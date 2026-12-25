# Bhulku teacher experience — gap audit and enhancement roadmap

**Date:** 20 December 2026  
**Reviewed baseline:** `main` at `82c3dcb003f881a335c214bf95df9cd871474bdb` (Bhulku v0.7.0 offline pilot, PR #9; coordinated workflow PR #1).  
**Related:** [Android roadmap #10](https://github.com/bhulkusahaj36/School_web_demo/issues/10); [enterprise roadmap](enterprise-roadmap.md); [pilot checklist](pilot-checklist.md).  
**Status:** Proposal for owner review. No implementation or release approval. Evidence is code inspection, not an on-device reproduction. Specialist findings are consolidated below; every suspected defect requires a failing regression before repair.

## 1. Product direction

Make the teacher experience a daily work centre, not a collection of registers. Reduce repetitive entry, keep the next action obvious, and protect the accuracy of children's records. Preserve approved Concept C graphics, Gujarati-first bilingual experience, Android 6-role model, 360px-first layout, and all current demo data. The website is not being redesigned by this plan, but shared code changes must pass website regression checks. No real student data or external service, new permissions, payment, cloud or production identity implementation without separate approval. Per-school local namespaces and role chooser are demonstration boundaries, not production security.

### Teacher personas and real workday

| Persona | Needs |
|---|---|
| Class teacher | Arrive/check in, check timetable, mark class attendance, decide leave, monitor class progress, contact families appropriately. |
| Subject teacher | Teach different sections or grades; carry lesson plan and resources; assign and assess homework; enter marks for authorized subjects. |
| Substitute teacher | See changed assignments, access only necessary class context, record lesson completion and hand back responsibility. |
| Low-connectivity/low-end phone user | Fast, forgiving entry without network; explicit saved/draft status, usable with larger text and Gujarati. |

Morning: check in and see next period, substitutions and outstanding attendance. During classes: choose assigned class/subject, open lesson and mark work. After classes: review exceptions, prepare homework, enter assessments and queue follow-up. End of day: check out, verify all saved tasks and plan tomorrow.

### Existing strengths (retain)

Attendance search by roll/name (Gujarati and ASCII digits), quick absence mode, review before submit, approved-leave display, same-day correction, local demo notices; homework create/edit/delete and completion/parent-seen counts; marks input and single-subject paste; class register, staff attendance, leave requests, timetable/substitutions and copyable daily class message. Concept C illustrated UI; three separate fictional school workspaces; same-device snapshots. These are partial workflows, not real messaging, authorization or multi-device synchronization.

## 2. Gap register

Priority: **P0** data accuracy, privacy, false success or pilot blocker; **P1** core teacher productivity; **P2** enhancement; **P3** future connected/production work. **Source finding** means behavior visible in code; **validate** means suspected runtime impact; **planned** means missing capability or improvement, not a bug. Source paths and baseline SHA are recorded in §7. Acceptance criteria are proposed, not measured results.

| ID | Priority / type | Current gap and impact | Required outcome / acceptance |
|---|---|---|---|
| T01 | P0 source; 5A and 5B done 25 Dec 2026, merged in PR #40 | Hard-coded teacher T05 and class 5A across attendance, homework, register, marks and privacy scope. Other sections largely aggregate records. | Introduce genuine synthetic teacher/section/subject assignments and individual rosters; preserve existing 5A data. Test at least two teachers, two classes, overlapping subject teachers, no out-of-assignment records/actions. No fake selector over the same data. |
| T02 | P0 source | Attendance historical strings keyed by roster position; current roster used for lookup. Enrollment, departure or order changes can misattribute history. | Versioned stable learner-ID mark map or immutable labeled roster snapshot; migration validates old position mapping, preserves all historical records; flag ambiguous legacy data rather than guess. Test add/leave/reorder midyear. |
| T03 | P0 source | Attendance draft starts everyone present; draft keyed to date and roster length, not individual identities. Quick entry can imply unverified presence. | Unmarked state and explicit bulk-confirm action; preserve quick mode, leave locks and summary. Submit only authoritative eligible roster, correct day/class and verified complete marks; no silent defaults. |
| T04 | P0 source | Approving a leave sets `UI.att=null`, discarding unrelated unsaved attendance choices. | Mark learner A absent, approve different learner B's leave, retain A and lock B; recompute only affected entries. Handle review step and stale drafts. |
| T05 | P0 source | Attendance draft exists only in UI; interruption/reload can lose entries. Submit code uses current date and roster rather than rechecking the draft context. | Persist scoped drafts, recover after relaunch; date change/roster conflict prompts review; no duplicate submit or repeated simulated absence notice. |
| T06 | P0 source | `save()` catches storage failure and does not return success; `commit()` rerenders and action toasts can imply success despite failure. | Transaction result distinguishes saved, unsaved, retry; never report success on quota/error; keep recoverable draft and do not issue dependent notifications on failed write. Test injected storage failure and restart. |
| T07 | P0 source | Results exclude missing subjects from denominator; no-mark results may appear as grade E, incomplete values can appear final. | Distinguish missing, absent, excused and zero; explicitly provisional/incomplete; verify exam max, percentage and grade boundary math; no published grade from incomplete record without policy. |
| T08 | P0 source | Marks changes save directly to live dataset; explicit Save does not represent a review/publish state. | Durable draft vs reviewed/published result snapshot; parent/student see only approved published version. Version and audit corrections; preserve legacy published marks. |
| T09 | P0 source | Marks paste can count attempted invalid/overflow entries, Save can toast success with invalid cells; edits save one at a time. | Validate Gujarati/ASCII digits, zero, max, absent status, invalid cell and overflow; preview accepted/rejected counts and focus errors; atomic save with explicit result, no misleading count. |
| T10 | P0 source; leave, homework, marks and reports done 25 Dec 2026, merged in PR #40 | Some teacher action handlers rely on route/UI to determine access (leave, homework, marks and report actions). | Enforce role, school, assignment, record, valid status/subject at action and data layer; negative tests for forged IDs, stale actions, direct route and cross-school data. Client-side checks still not real authorization. |
| T11 | P0 validate | Approved full-day staff leave can conflict with self check-in, because check-in logic focuses on missing in-time. | Full-day leave is blocked/clearly labeled; half-day/substitute policy explicit; test direct actions, check out and principal correction. |
| T12 | P1 source; done 25 Dec 2026, merged in PR #41 | Attendance is the teacher landing page; schedule, leave, marks and duties split across routes; quick actions below long roster. | Dedicated Today view with real next period and check-in, prioritized actionable tasks, direct attendance action, current school/class context. Holiday/empty/completed state with no invented counts. |
| T13 | P1 source | Search is on visible name/roll in list mode; no transliteration or search in quick-roll mode; rerender may reset search/focus. | Consistent searchable roster in both modes, Gujarati/English/ASCII digit handling, clear filter, retained draft/search where appropriate; no hidden marks changed. |
| T14 | P1 source | Only today's attendance workflow; historical corrections are not a teacher-visible supervised flow. | Read-only daily/monthly history; explicit correction request with reason, approval and audit for past dates; today edit policy preserved. No unrestricted backdating. |
| T15 | P1 validate | Teacher timetable template has malformed closing tag near `ttPrintMine`; Android printing is not a verified native delivery flow. | Correct markup; verify visible control and watermarked permitted export on website; Android provide explicit supported option or honest unsupported message; do not add native sharing without review. |
| T16 | P1 source | Weekly timetable reads base schedule; substitutes appear separately and a covered period may still look free. | Date-specific Today/week timeline includes substituted period/class, change/cancel state, correct time, published version and holiday; no double scheduling. |
| T17 | P1 source; done 25 Dec 2026, merged in PR #44 | Homework totals count raw done/parent-seen IDs, could include departed/ineligible learners; edit/delete date enforcement relies on visible controls. | Stable assigned-recipient snapshot and clear denominator; validate ownership, subject, date, eligibility on action; test transfer, departure and stale edits. |
| T18 | P1 planned; done 25 Dec 2026, merged in PR #44, except choosing several classes at once | Homework list emphasizes aggregate counts; no teacher review queue, individual feedback, resubmission or reusable draft templates. | Per-learner status (assigned/submitted/reviewed/returned), text feedback, clone template, safe draft and class-specific publication; offline simulation only. |
| T19 | P1 planned; done 25 Dec 2026 on the teaching diary branch, except a ready syllabus and whole-year plan | No digital teaching diary, curriculum/lesson planner or chapter completion tracking. | Plan by academic year, class, subject, period, chapter; lesson objective/activity/notes, completion/carry-forward, monthly progress and private teacher notes. |
| T20 | P1 source | Report generation assumes fixed subjects/exams (UT1/SEM1); missing chart values may show as zero; one seeded remark. | Configurable assessment catalog, exam maxima and dynamic report; editable remarks with review; truthful not-assessed charts. No hall-ticket/exam schedule unless separately approved. |
| T21 | P1 planned | Register is chiefly a wide table, not a comprehensive student profile or follow-up list. | Searchable roster cards/details; attendance trend with denominator, homework and published progress. Explain thresholds and provide support actions, never punitive rankings. Protect sensitive fields. |
| T22 | P1 planned | Student leave, personal leave, substitutes, notices and marks deadlines are fragmented. | Unified task/inbox with status, due date, deep-link, empty state and acknowledgment; no duplicate tasks or fake unread counts. |
| T23 | P1 source | Communication is simulated; Android strips external links, class digest copy remains. Success copy can overstate delivery. | Show local simulated notification vs copied text vs actual delivery distinctly; preserve privacy-safe digest, no real SMS/WhatsApp/mail. Later real messaging requires identity, consent and provider design. |
| T24 | P1 planned | Staff attendance has recent seven-day list, no full teacher timesheet/correction view. | Month view, late/leave/working totals and correction request; timestamps and status explain policy; test holidays and approved half-day. |
| T25 | P2 planned | No teaching resource library or attachment workflow. | Safe local synthetic resources or placeholders per class/subject with size limits; external uploads/scanning require separate review. |
| T26 | P2 planned | No dedicated teacher parent-conference planner, follow-up reminders or reply workflow. | Simulated appointment and follow-up queue; clear availability, no double booking; real communication gated behind production security. |
| T27 | P1 validate | Dense mark grid, narrow screens and keyboard transitions can make repetitive entry slow; no physical phone timings. | Default subject-first mobile entry, large targets, next/previous student, accessible error summaries, focus retention, reduced-motion / enlarged text and no horizontal overflow outside intended grid. |
| T28 | P0 planned | Device-only snapshot is not an external disaster-recovery mechanism; no verified loss-of-device restore. | Explain local save/restore limits; do not import real data. Design separately reviewed export/import with schema, checksum, size limits and confidentiality before any real recovery promise. |
| T29 | P0 planned | Tests are principally demo-home/route and native smoke gates, not complete teacher lifecycle acceptance. | Require the attendance search control to exist (do not conditionally skip), exercise Gujarati/ASCII roll and visible name, actual review/submit, durable reload and parent view, cross-campus committed marks; add targeted tests in §5 for mutations, integrity, persistence, error and role scope; full suites and physical pilot before claims. |
| T30 | P3 planned | No real identity, server-side role/class/tenant authority, audit retention or online delivery. | Architecture decision, threat model, authorized processing plan, independent security review and tenant isolation tests before real records/connected pilot. |
| T31 | P0 source; done 25 Dec 2026, merged in PR #40 | Staff leave and substitution notices target the entire teacher role; private principal comments may appear to wrong teacher. | Scope by recipient employee ID and school; only intended teacher can view badge, notice or acknowledge; test independent T03/T05 records and private comments. |
| T32 | P0 validate | Delayed export callback may survive role/lock switch and re-render prior protected content after profile clears DOM. | Cancel pending export on switch/lock and recheck current actor/ownership before rendering; race test delayed print and role switch, no prior data reappears. |
| T33 | P0 source | Health consent withdrawal hides chips, but acknowledgment action and earlier notifications may persist; retention promise not implemented. | Remove sensitive details from views and notifications after withdrawal; deny stale/forged acknowledgment, test snapshot-restore implications; avoid production retention/compliance claims. |
| T34 | P1 source | Some simulated attendance/leave text hardcodes Anandvan even in other fictional school workspaces. | Resolve active school identity consistently in all notices, preview and copied text; verify school switch, legacy defaults and no cross-campus destination. |

## 3. Proposed teacher navigation and UX

**Today** (school/year, teacher, check-in/out; next actual period; daily timeline, outstanding class attendance, leaves, marks and homework). **Classes** (only assigned class/subject, roster/filter, attendance/history, student profile). **Academics** (lesson planner/diary, homework, assessments and results). **Inbox** (school notices, pending decisions and simulated class/family communications). **More** (my attendance, staff leave/substitutions, weekly timetable, settings and privacy). On the main dashboard show at most one primary next action per card; numerical summaries must derive from data. All views preserve Concept C warm ivory, forest green, marigold/sky accents, role illustrations, keyboard and 48dp target conventions. New screens must have real content tied to scope, not decorative status or dummy counts. Preview English/Gujarati at 320/360/768/1440 with enlarged text; owner approves before implementation.

## 4. Proposed release sequence and ownership

The original draft put dashboard first; this expanded audit recommends a **reliability-first** sequence to avoid presenting incorrect records in a polished UI. Versions are proposed, not committed releases. One scoped branch/PR per independently testable increment; no automatic merge. PR #16 token-efficient workflow remains a separate decision.

| Milestone | Scope | Accountable lead; review |
|---|---|---|
| v0.7.1 | Correctness blockers T02–T11, T31–T33, with minimal existing UI changes; split into focused PRs | Backend / frontend per issue; security, testing |
| v0.7.2 | Assignment-aware synthetic data, permissions and scoped classes T01/T10; migration and legacy preservation | Backend; security, testing |
| v0.7.3 | Today dashboard, navigation, attendance/search/history, daily schedule and substitutions T12–T16 | Design + frontend; testing, performance |
| v0.7.4 | Teaching diary, curriculum and homework lifecycle T17–T19 | Frontend/backend; design, testing, security |
| v0.7.5 | Student profiles, assessment/reporting, task centre, staff attendance T20–T24/T27/T34 | Backend/frontend; design, security, testing |
| v0.7.6 | Resource and conference concepts, physical-device pilot; controlled local recovery design T25–T29 | Coordinator; all relevant specialists |
| v0.8 design gate | Connected identity, APIs, tenant authorization and sync, not implementation authorization T30 | Backend/security; coordinator and owner |

Subject/class assignments are a prerequisite for features that write across classes. Do not extend the current hard-coded model by adding another independent copy of the same state. For v0.7.x remain fictional and offline. Design previews first for significant visual work. No production claims or real data.

## 5. Acceptance and testing matrix

Use only fictional inputs and test both locales. Existing approved tests: 42 website views, 36 Android views/route guards, workspace isolation, APK lint/unit/signature/asset checks and actual API 35 native instrumentation. Keep those gates; add focused tests for:

- **Identity & scope:** two classes with same roll numbers, two teachers, cross-school switch/reset, substitution allowed only for designated period, forbidden direct action and route; no leakage on role switch/lock/back; targeted employee notifications, withdrawn health consent and delayed export race.
- **Attendance:** holidays, explicit bulk mark, incomplete roster, approved leave after unsaved marking, edit same day, interruption/relaunch, rollover, roster reorder/add/leave, historical retrieval by ID, duplicate submit and simulated-notification deduplication.
- **Assessments:** missing vs zero/absent, max and grade edges, pasted mixed values starting mid-list, invalid save, draft persistence, publish approval, parent/student read-only published snapshot, corrected results and audit.
- **Homework:** create/draft/publish, bad date/subject/class, edit/delete cutoff, transferred/departed student counts, review feedback and parent/student visibility.
- **Schedule/leave:** full-day/half-day leave and check-in, substitution assign/cancel, next period with holidays and version changes, timetable print support.
- **Durability:** quota/write failure, malformed legacy schema, migration retry, app force-stop during edit, restore/cancel, school switch, no false success.
- **UX:** 320/360/768/1440, 48dp controls, screen reader names, keyboard/focus, large text, Gujarati and English, clear errors, no fake delivery; screenshots of each proposed screen and its empty/error state.
- **Performance/physical device:** record cold/warm startup, peak memory, interaction latency, APK/HTML budget and teacher task timings; run on actual representative low-end and mid-range Android phones with current WebView. Proposed pilot targets: verify a 24-student routine attendance task in 30 seconds, routine homework in 60 seconds, find a student in 5 seconds; measure median and p95, errors, retries and completion. Targets are not measured current performance; validate with teachers. Do not sacrifice accuracy to hit timings.

For each scoped PR: document baseline SHA, reproducer before fix, new targeted results, after evidence, no unrelated generated drift, and rollback/migration strategy. Build on current main with teacher scope limited; retain existing six-role regressions. No skipped check counts as pass. No new APK is required for this documentation-only PR.

## 6. Teacher feedback and open owner decisions

Ask practicing teachers (class, subject, substitute; varying digital fluency) to walk through the morning, mid-day and end-of-day cases with synthetic data. Record observed friction, time, mistaken entries, explanations and willingness to reuse versus paper. No student personal data in screenshots or notes.

Decisions for approval: teacher landing page Today vs attendance; explicit verify-all attendance workflow; historical correction authority; per-class/subject assignment rules; draft/publish/approval policy for marks; curriculum structure; staff leave/half-day rules; physical pilot devices; real communication and data authority deferred to connected-platform design. Existing decisions (Std 1–8, no Balvatika, Gujarati medium, design identity, no dark theme) must remain. Do not treat roadmap suggestions as accepted requirements.

## 7. Source evidence

At baseline commit above, see repository paths and named functions:
- [02-core.js](../../build/parts/02-core.js): `ME` (T05), fixed identities.
- [03-seed.js](../../build/parts/03-seed.js): seeded attendance/marks, `save`, `saveSession`.
- [04-shell.js](../../build/parts/04-shell.js): `markOf`, `attStats`, `resultOf`, `commit`, `NAV`.
- [04b-privacy.js](../../build/parts/04b-privacy.js): `MY_SECTION`, scope matrix and record checks.
- [06-family.js](../../build/parts/06-family.js): learner/parent views and report/print.
- [06b-consent.js](../../build/parts/06b-consent.js): health consent, acknowledgment and notifications.
- [06c-digest.js](../../build/parts/06c-digest.js): `classMsg`, `classMsgCard`.
- [07-staff.js](../../build/parts/07-staff.js): `attDraft`, `attSubmit`, `leaveDecide`, `hwForm`, `FORMS.hw`, `CHG.mark`, marks grid/paste, class register.
- [07d-timetable.js](../../build/parts/07d-timetable.js): teacher weekly view, `ttCellsOf`, timetable print.
- [07e-staffatt.js](../../build/parts/07e-staffatt.js): `checkCard`, `satIn`, staff leave/substitutions, teacher home check-in wrapper.
- [08-office.js](../../build/parts/08-office.js): enrollment and departure, roster mutation.
- [profile.js](../web/profile.js): `addRosterSearch`, `sanitizeLinks`, Android teacher role overlay and campus context.
- [profile-smoke.cjs](../qa/profile-smoke.cjs), [website-smoke.cjs](../qa/website-smoke.cjs), [android-ci.yml](../../.github/workflows/android-ci.yml): existing quality gates.
- [Requirements](../../docs/01-requirements.md) (TEA-01–08), [decisions log](../../docs/00-plan.md), [AGENTS.md](../../AGENTS.md).
  
Review note: design, backend, Android security and pilot-QA specialists returned read-only source findings. Coordinator consolidated those with the prior source review. Frontend and performance review results were not available at this checkpoint; independent runtime verification and physical teacher feedback remain required before execution. This document is a planning artifact, not a claim that any findings have been fixed or runtime-reproduced.
