# Bhulku — stakeholder feature catalogue

**Purpose:** A plain-language guide to what the Android app does today, who benefits and what is coming next.  
**Last reviewed:** 27 December 2026  
**Current demo version:** v0.9.0 (version code 17, permanent app ID `in.bhulku.app`). The debug APK from PR #53 passed CI; an owner-signed delivery has not been independently verified in this review.  
**Reviewed source:** [main at 1d6bff4](https://github.com/bhulkusahaj36/School_web_demo/commit/1d6bff4c3a724c0aa8d21447d56e58700baf383f), including PRs #23, #24, #27, #29, #32 to #35, #37 to #46, #48 and #50 to #53.

## 1. What is Bhulku?

Bhulku brings everyday school work into one Android app. A teacher records attendance, a family sees their child's day, the principal reviews school operations, the office maintains records and the trustees see financial summaries. It is designed to reduce repetitive paperwork and make information easier to find.

**Important:** This is an offline demonstration using fictional school data, not an operational school management system. The six role choices illustrate different experiences; they are not secure account sign-ins. Examples of payments, messages, reports and tracking are simulations, not actual transactions or services. Do not enter real student, staff or family data.

### What the status labels mean

| Status | Meaning |
|---|---|
| Available | Present in the v0.9.0 demo scope. Verify the exact build when demonstrating a recent change. |
| Merged, next build | Present in main; inclusion in a separately delivered owner-signed build has not been verified. |
| Awaiting approval | Implemented in a separate pull request; not in the approved main source. |
| Planned | Proposed work, not an existing app feature. |
| Demo only | A feature can be tried with fictional records, but does not connect to real services. |

## 2. What all six roles can use

| Feature (available) | What it does | Why it matters |
|---|---|---|
| School and role selection | Choose Anandvan, Riverbend or Sunrise and one of six school-member roles. No visitor mode in the Android app. | Demonstrates one product for different types of school users. |
| School identity and year | Displays the selected school and current demo academic year. School display name and preferences can be customized locally. | Keeps the working context visible; year selection/rollover is not yet supported. |
| Gujarati and English | Switch interface language and adjust text size; some legacy sample content remains Gujarati or mentions Anandvan. | Helps users with different language and reading preferences. |
| Illustrated mobile design | Role-specific home screens, large action buttons, bottom navigation and grouped menus. | Puts common tasks within easy reach. |
| App-styled pickers | Every drop-down, date and time field opens a sheet in the app's own design, in Gujarati or English. Back closes the picker first, and earliest and latest dates are respected. | Makes forms easier to read and tap. |
| Offline access | Bundled content works without internet; device-local data can persist after relaunch. | Demonstrates operation in low-connectivity settings. |
| Local school snapshot | Save, replace, restore or delete one record snapshot per school on the same device. Confirmation is required for changes. Restoring never undoes later consent or privacy decisions. | Helps recover demo records after accidental changes; does not protect against device loss or app-data deletion. |
| Notifications and calendar | Role-specific in-app notice inbox and relevant school events. | Makes school information easier to locate; messages are not remote push notifications. |
| Privacy-oriented screens | Role-specific views, masked details where appropriate, staff screen lock and logged access to selected sensitive fields. | Demonstrates privacy principles; client-side controls are not production authorization. |

## 3. Features by stakeholder

All features in these six tables are **available** in the v0.9.0 demo unless a different status is shown. Benefits describe the intended value, not measured time or cost savings.

### Parent — understand my child's school day

| Feature | What a parent can do |
|---|---|
| Daily overview | See the linked child's attendance, homework, timetable and relevant reminders; view a daily summary. |
| Attendance | Review attendance history and status for the linked child. |
| Student leave | Submit a leave request, provide dates and reason, and see the decision. |
| Homework and results | View assignments, completion information, marks and results available in the demo. Published 5A results are kept separate from unpublished teacher drafts. |
| Fees and receipts (demo only) | View due/paid fees and simulated payment and receipt information. No money is transferred. |
| Notices and calendar | Read school announcements and see events or holidays. |
| School van (demo only) | View an illustrative tracker, not a real vehicle location. |
| Consent and personal information | Manage demo consent preferences and view/request changes to linked personal information. |

### Student — know what to learn and what is due

| Feature | What a student can do |
|---|---|
| My day and timetable | See today's classes and school schedule. |
| Homework | See assignments, due dates and mark work complete in the demonstration. Work sent back shows the teacher's note and can be marked done again; checked work says so and can no longer be unticked. |
| Results | Review marks and report information. Shows published 5A results and clearly marked older demo results; zero scores and absent/excused/missing states are distinguished. |
| Notices and calendar | Read school notices and see academic events. |
| Learning games | Practise using simple alphabet and times-table games. |

### Teacher — manage everyday class and staff work

| Feature | What a teacher can do |
|---|---|
| Today | The first screen for a teacher. It shows check-in, the period going on now or next, the day's periods with substitute duties and covered periods, and the work that is waiting: attendance, student leave requests, unfinished or returned marks, homework not yet done and notices to read. Every number comes from the saved demo records. On a holiday it shows the next school day. |
| Choose teacher and class | View the demo as one of four fictional teachers: the class teachers of 5A and 5B, a Gujarati subject teacher in 5A and an EVS subject teacher in 5B. Each sees only their own class and subjects, taken from the published timetable. Subject teachers get homework and marks for their own subject; attendance, student leave, the register and full reports stay with the class teacher. |
| Class attendance | Mark present, absent or leave using a list or quick marking; review before submission. |
| Roster search | Find learners by name or roll number, including Gujarati/English digits in the list view. |
| Attendance drafts | Save unfinished work locally, resume or discard it, and retry a failed save. Unsubmitted correction reasons are not saved. |
| Attendance history and same-day correction | Preserve historic marks by learner identity; correct today's submitted attendance with a reason and review correction history. Earlier ambiguous legacy records are not guessed. |
| Student leave | Review student requests, approve with optional comment or reject with required comment. Approved leave affects attendance and simulated family notices. |
| Homework | Create, edit or delete assignments until the due date; see completion and parent-seen counts. Open one homework to see who still has to be checked, who has not done it, who must do it again and who is finished. Mark one learner or all finished work as checked, undo a check, send work back with a short note, and record one reminder a day. "Use again" copies an old homework into the form; nothing is published until the teacher presses Publish. Reminders and notes stay inside the demo; no real message is sent. |
| Teaching diary | Open any school day and write a lesson plan or diary note for each of the teacher's own timetable periods: topic, lesson number, activity and notes, and a private note shown only to the writer. Mark a period taught, mark a lesson finished, or carry an unfinished plan forward to the next free period of the same class and subject; Undo brings it back. A substitute sees the plan and can record the period. This month shows periods taught out of the teacher's timetable periods; a period with nothing written is not counted as taught. A topic can be copied into the homework form. In the web demo, teachers can print the week without private notes. The Android app cannot print or export diary entries; it does not sync them to the website. |
| Marks and class register | Enter marks, paste single-subject entries, view class register and results. 5A assessment drafts save separately from published results, with explicit absence/excused/missing status and validation. |
| Timetable and notices | See teaching periods, substitutions, notice inbox and calendar. |
| Personal attendance and leave | Check in/out, see recent attendance and request staff leave; view substitution information. |
| Class summary | Copy available daily class-summary text; no real SMS or WhatsApp delivery. |
| Explicit unmarked attendance and bulk confirmation | Start unmarked instead of assuming presence; confirm remaining present marks and block incomplete submission (PR #23). |
| Preserve draft while approving leave | Keep other learners' marks, update affected learner, require review again and make failed decisions retryable (PR #24). |

Teacher workflows cover Class 5A and, from v0.8.0, Class 5B with 26 fictional learners and separate attendance, drafts, homework, marks and leave. Other classes still have totals only. The demo student and parent belong to 5A, so 5B has no linked family view. Teacher choice is a demo feature, not a login. Full historical correction requests are not available. The diary starts empty and has no ready-made syllabus or whole-year plan. From v0.9.0 the principal can read it, except private notes.

### Principal — oversee school operations

| Feature | What a principal can do |
|---|---|
| School overview | View attendance, admissions, fees and staff indicators from fictional school records. Enter non-detailed class attendance totals with correction reasons; dashboard rates use only recorded counts, not illustrative estimates. |
| Approvals and admissions | Review a consolidated queue and process applicable admission/office requests. Guarded reviewed batches, undo only if the exact committed state is unchanged, and retry on failed local save. |
| Notices | Prepare school notices and see demo readership/acknowledgements. |
| Assessment review | Review complete 5A drafts and 5B drafts, return with reason or publish a version. Legacy demo scores are not retroactively described as reviewed. |
| Academic calendar and timetable | Manage school events, prepare a clash-checked timetable and publish or restore demo schedules. Published weekly template load, this week’s valid assigned and reported-taken substitutions, uncovered periods and unknown attendance. Alternative plans remain separate; not worked hours or a payroll record. |
| Grades | Configure available grading bands. |
| Staff management | Review staff information, attendance, leave and substitutions. |
| Finance forecast | Review illustrative financial forecasts, not live bank or accounting data. |
| SMS and audit logs | Review simulated message records and locally logged actions. |
| To-do list | The home page starts with everything waiting for a decision, counted from the saved records: substitutes to arrange, class attendance to record, staff leave, marks to review, admissions, fee relief, recruitment, privacy requests and overdue checklist items. Late work comes first and each row opens the page where it is done. |
| Teaching diary view | See, read-only, how many periods each demo teacher marked as taught or carried forward this month, and open any day. Teachers' private notes are never shown on the principal's screens. |
| Inspection readiness | A six-item checklist with a responsible role, due date, status and a note of what was checked. It is the principal's own record, not an official certificate, and holds no documents. |

### Trustee — understand financial and governance performance

| Feature | What a trustee can do |
|---|---|
| Finance overview | See school-level revenue, fees received and dues. |
| Cash-flow forecast | Explore illustrative revenue and late-payment scenarios. |
| Overdue fees | Review summarized overdue amounts; trustees are not given individual children's records. |
| Enrolment and donations | View aggregate enrolment and donation information. |
| RTE reimbursement | View summarized reimbursement information for the demo. RTE refers to Right to Education; it is not a compliance certification. |
| Hiring approvals | Review hiring proposals at governance level. |
| Notices and calendar | See relevant school notices and events. |

### Clerk — maintain office and administrative records

| Feature | What a clerk can do |
|---|---|
| Admissions | Track applications and maintain admission-stage information. |
| Fee counter and day book (demo only) | Record simulated collections, review receipts and daily totals. |
| Student register | Maintain fictional student records within the current workflow. |
| Certificates | Prepare sample bonafide, leaving or related school documents; watermarked demo outputs, not official certificates. |
| UDISE+ | Prepare illustrative education-data reporting/export. No government connection or certified submission. |
| RTE and concessions | Maintain applicable reimbursement and fee-concession records under demo role rules. |
| Hiring documents | Check available hiring documentation. |
| Staff attendance | Review office-side employee attendance records. |
| Privacy requests and calendar | Process supported demo data requests and review school events. |

Printing and saving files are unavailable in the Android demo. The web demo has print options for its own local records; it cannot access records entered only in the app. Native file sharing and other external export workflows are not verified. A report or document screen does not imply that a real document can be issued or submitted.

## 4. How information connects

| Example in the demo | What happens |
|---|---|
| Parent requests leave | Teacher sees the pending request; approval updates the relevant attendance status and creates a simulated notice. |
| Teacher submits attendance | Local attendance data feeds the linked parent's view and the principal's summary; a simulated absence message can be recorded. |
| Teacher assigns homework | Student and parent can see it; the teacher can see completion and parent-seen counts. |
| Teacher sends homework back with a note | Only that learner and their parent see the note. The learner marks it done again and it returns to the teacher's "To check" list. |
| Principal publishes a timetable or notice | Relevant roles can see the updated schedule or notice in the same local school store. |
| Clerk records a demo fee collection | Parent fee information and trustee aggregate totals reflect the local record. |

All of these examples are on-device demonstrations, not communication between independently installed phones.

## 5. Change register — latest first

| Release / change | Stakeholder-visible update | Delivery status |
|---|---|---|
| [PR #53: turning the phone and more English wording](https://github.com/bhulkusahaj36/School_web_demo/pull/53) (25 December 2026) | The Android app keeps the open page and unsaved typing when the phone is turned sideways; before, it returned to the role page. This does not preserve unsaved typing if Android restarts the app process. With English chosen, the reset, start over, screen lock, sign-out and presentation messages are full English sentences. No Gujarati wording changed. | Merged; included in the tested #53 CI debug APK. Owner-signed delivery not independently confirmed. |
| English wording fixes (25 December 2026) | With English chosen, the attendance pages, role-change message, quick leave request, some approvals and several form errors no longer mix in Gujarati words. School certificates, amounts in words, typed notes and names stay in Gujarati, and some activity-log lines are still mixed. No Gujarati wording changed. | Merged in #52; included in the tested #53 CI debug APK. Owner-signed delivery not independently confirmed. |
| v0.9.0 (25 December 2026) | Delivers the principal tools change below. The app gets its permanent ID, `in.bhulku.app`. **Phones treat it as a new app:** it installs beside the old Bhulku, starts with fresh demo data, and records are not migrated. Keep the previous installation if you need its local records. The project's v0.9.0 debug and owner-signed APKs share the new app ID; they cannot update each other if their signing certificates differ. Use a spare phone for signed testing without an existing new-ID debug copy. The project can now build a signed APK with a key that only the owner holds. | Demo source and CI debug build; owner-signed delivery not independently confirmed. Not on Google Play or yet accepted on a physical phone. |
| [PR #50: principal tools](https://github.com/bhulkusahaj36/School_web_demo/pull/50) (25 December 2026) | Adds the to-do list, teaching diary view and inspection readiness checklist described in the principal table. The to-do list replaces the shorter approvals list on the principal's home page. Teachers are told in their diary that the principal can see it, except private notes. The “Fees today” tile no longer links to the page it is on. To make room, similar dictionary entries are stored next to each other; no translation changed. | Director approved and merged; included in v0.9.0. Demo data only. Roles are demo choices, not secure logins, so private notes are hidden on screen but not encrypted on the device. |
| v0.8.4 (25 December 2026) | Replaces Android's plain pop-ups with app-styled pickers for every drop-down, date and time field: a list with search when it is long, a calendar that marks school holidays and jumps by month or year, and a clock. Dates in fields read day/month/year on every phone. Also shows the app version in small text at the bottom of Settings (gear button), taken from the APK's own version number. The website keeps the browser's own pickers. | Debug demonstration APK. Not yet accepted on a physical phone. |
| v0.8.3 (25 December 2026) | Delivers the teaching diary change below. | Debug demonstration APK. Not yet accepted on a physical phone. |
| [PR #46: teaching diary](https://github.com/bhulkusahaj36/School_web_demo/pull/46) (25 December 2026) | Adds the teaching diary described in the teacher table, with the lesson topic shown on Today. Student and parent home pages now fit a 320 px screen with very large text, icons and labels keep their spacing on Android System WebView 80 to 83, and the bottom "Homework" label stays on one line. To make room, translations used once are stored beside their text and redundant dictionary entries are removed; the wording was compared before and after. | Director approved and merged; included in v0.8.3. Demo data only; kept on the device. |
| v0.8.2 (25 December 2026) | Delivers the homework follow-up change below. | Debug demonstration APK. Not yet accepted on a physical phone. |
| [PR #44: homework follow-up](https://github.com/bhulkusahaj36/School_web_demo/pull/44) (25 December 2026) | Teachers can open a homework and see each learner's status, check work, send it back with a note, record a reminder and reuse old homework. Today counts work to check as well as work not done. The class is fixed on the day homework is given, so learners who leave or join later do not distort the count. Edit and delete are refused after the due date even from an old screen. Fixes: homework could not be published while English was on, dates in the teacher's list said "Paid" instead of "Due", and the form ran off narrow phones with very large text. To make room, the page stores its English dictionary more compactly and the build drops optional semicolons. | Director approved and merged; included in v0.8.2. Demo data only: no photos, files or real messages. |
| v0.8.1 (25 December 2026) | Fixes a start-up fault in v0.8.0. While the Class 5B demo attendance was being created, a loop could run forever if the random draws repeated, and the app stayed on the loading screen. This was seen on a software-emulated Android 11 device, not on a real phone. The loop now always ends. | Debug demonstration APK. Replaces v0.8.0. Not yet accepted on a physical phone. |
| v0.8.0 (25 December 2026) | Delivers the two changes below: the teacher Today screen, and several teachers and classes. | Debug demonstration APK. Not yet accepted on a physical phone. |
| [PR #41: teacher Today screen](https://github.com/bhulkusahaj36/School_web_demo/pull/41) (25 December 2026) | Teachers now start on "Today" instead of attendance. Attendance is one tap away on the same screen and in the bottom bar; Timetable moved under More. The check-in bar moved from attendance to Today. The current period updates while the page is open. Holiday names now appear in English when English is chosen. | Director approved and merged; included in v0.8.0. |
| [PR #40: several teachers and classes](https://github.com/bhulkusahaj36/School_web_demo/pull/40) (25 December 2026) | Four demo teachers across 5A and 5B, chosen from "Change" at the top of teacher screens. Class and subject limits are checked when an action runs, not only by hiding buttons. 5B attendance, homework, marks review and leave are separate from 5A. Leave decisions, substitution duties and returned marks now reach only the teacher concerned. The principal sees 5B attendance from its teacher instead of typing a total, and sees which class teacher has leave requests waiting. The yearly fee table scrolls inside its card at large text sizes. Existing saved demo data gains 5B once and keeps its own records. | Director approved and merged; included in v0.8.0. |
| v0.7.3 (24 December 2026) | Opens on phones whose Android System WebView is version 80 or newer. Before this, 0.7.2 could not open below version 85, and marks, results and publishing a notice failed below version 93. Older versions now show a message asking for a WebView update instead of a blank page. | Debug demonstration APK. Tested in Chromium 74, 80, 83 and 91; not yet accepted on a physical phone. |
| v0.7.2 (24 December 2026) | Delivers everything listed below down to PR #23: marks and results review, principal workload and coverage, explicit attendance marking, and the QA fixes. | Debug demonstration APK. Not yet accepted on a physical phone. |
| [PR #34: QA high-priority fixes](https://github.com/bhulkusahaj36/School_web_demo/pull/34) (24 December 2026) | A failed save is undone and reported instead of showing success (consent, fees, admissions, leave, homework, timetable, certificates). Health notes leave the register export once consent is withdrawn. Restoring a snapshot or the tour keeps the latest consent, erasure, privacy requests and audit entries. The staff lock survives reload, role changes, sign-out and the tour. Approving staff leave warns about, and keeps, an existing check-in. | Director approved and merged; included in v0.7.2. The lock and roles remain demo features, not security. |
| [PR #33: assessment foundation](https://github.com/bhulkusahaj36/School_web_demo/pull/33) ([issue #28](https://github.com/bhulkusahaj36/School_web_demo/issues/28)) | 5A teacher draft, stable-ID marks including zero/absent/excused/missing, principal return/review/publish and family views that distinguish published results from older demo marks. | Director approved and merged; included in v0.7.2. Class 5A only. |
| [PR #35: QA round 2 fixes](https://github.com/bhulkusahaj36/School_web_demo/pull/35) (24 December 2026) | Forms refuse wrong amounts, impossible birth dates, duplicate enquiries, applications and leave, and holiday due dates. Correcting or erasing a record needs the principal first. Approving leave after attendance is recorded as a correction, and parents hear when an absence is corrected. The chosen school's name is used in messages, notices and file names. The app says that printing and saving files are unavailable. Unreadable saved data is kept and reported. Fresh start no longer freezes. | Director approved and merged; included in v0.7.2. |
| [PR #32: internal bundle headroom optimization](https://github.com/bhulkusahaj36/School_web_demo/pull/32) | Smaller generated application code; no feature, design, translation, storage or Android permission changes. Creates capacity for the remaining Principal work without raising bundle limits. | Director approved and merged; included in v0.7.2. |
| [PR #29: P08 workload and coverage](https://github.com/bhulkusahaj36/School_web_demo/pull/29) ([issue #28](https://github.com/bhulkusahaj36/School_web_demo/issues/28)) | Read-only workload overview in the Published timetable tab. Dated counts use the current published version and school days; invalid, conflicting and stale substitution records do not count as valid coverage. Unknown attendance is not inferred as absence; periods before the current effective date are excluded. | Director approved and merged; included in v0.7.2. Other high-priority Principal gaps remain open. |
| [PR #27: principal critical sprint](https://github.com/bhulkusahaj36/School_web_demo/pull/27) ([issue #26](https://github.com/bhulkusahaj36/School_web_demo/issues/26)) | Explicit section totals, truthful attendance coverage, safer principal approval batches, conditional undo, and guarded local saves for approvals, admissions, notices, grades and selected recruitment actions. | Director approved and merged; included in v0.7.2. Partial critical scope: other clerk and trustee write paths still require review. |
| [PR #24: leave-safe drafts](https://github.com/bhulkusahaj36/School_web_demo/pull/24) | Prevent loss of unrelated attendance work during leave approval; safer failed-save recovery. | Director approved and merged; included in v0.7.2. |
| [PR #23: explicit marking](https://github.com/bhulkusahaj36/School_web_demo/pull/23) | Teachers actively mark attendance or confirm bulk present; incomplete marks cannot become official attendance. | Director approved and merged; included in v0.7.2. |
| [v0.7.1 / PR #22](https://github.com/bhulkusahaj36/School_web_demo/pull/22) | Recover interrupted attendance drafts and avoid false success on failed attendance submission. | Delivered debug APK. |
| [PR #21](https://github.com/bhulkusahaj36/School_web_demo/pull/21) and [PR #19](https://github.com/bhulkusahaj36/School_web_demo/pull/19) | Same-day correction reason/history and reliable association of historical marks with learner IDs. | Included in v0.7.1. |
| v0.7.0 | Attendance roster filter, one local snapshot per school and pilot setup checklist. | Included in v0.7.1. |
| v0.6.0 | Three fictional school workspaces, school-specific preferences and new Bhulku launcher mark. | Included in v0.7.1. |
| v0.5.0 | Bhulku branding and approved illustrated design across six roles. | Included in v0.7.1. |
| v0.4.1 and earlier | Offline Android shell, no visitor mode, local assets, mobile navigation and startup crash fix. | Included in v0.7.1. |

For detailed engineering and version information, see the [Android README](../README.md). A successful automated build is not the same as a newly delivered APK or acceptance on a physical device.

## 6. Next priorities — not available yet

| Priority | Proposed improvement | Intended benefit |
|---|---|---|
| Critical | Complete principal calendar/timetable, staff leave/attendance, remaining clerk/trustee transaction guards. | No unsupported assurance of all-action durability or production permissions. |
| Critical | Reliable saves across remaining teacher workflows; truthful success/error messages and retry. | Avoid lost work and inaccurate records. |
| Critical | Assessment review covers Classes 5A and 5B only. Incomplete older demo results show no grade, but still show a percentage based only on the entered marks. Clearer totals, multi-class assessment data, full historical version archive and aggregate trends still require review. | Families receive more trustworthy academic information. |
| Critical | Teacher/class/subject assignments beyond 5A and 5B. Four teachers in two classes are included in v0.8.0; real sign-in and server-side permission checks are still needed before real use. | Demonstrate correct scope for more than one teacher/class. |
| High | Student progress view, ready syllabus and whole-year lesson plan. | Build on the teaching diary. |
| High | Parent follow-up from the new teacher Today list and clearer simulated communication status. | Prioritize outstanding work without implying external delivery. |
| Pilot | Physical-device testing, accessibility, performance and feedback. | Establish readiness for an offline fictional-data pilot. |
| Future production phase | Secure school-issued accounts, server-enforced roles and school isolation, cloud synchronization, protected backups, real integrations, privacy/compliance review and release signing. | Required before use with real school data; separate approval. |

See the [34-gap teacher roadmap](teacher-experience-roadmap.md), [enterprise roadmap](enterprise-roadmap.md) and [pilot checklist](pilot-checklist.md) for details. These plans are not commitments to a release date.

## 7. How this living document stays current

This catalogue is the stakeholder-facing source of truth in GitHub. The coordinator maintains it with the same pull-request workflow as the app.

- For every app feature, behavior, role, privacy or release change, update the relevant feature table, status, change register and reviewed date **in the same pull request**. For a change with no stakeholder impact, record that explicitly in the PR checklist.
- Describe the user's action and benefit in plain language. Identify demo-only or unavailable capabilities and any substantial limits. Do not list a proposal as available.
- While a PR is not merged, describe it as awaiting approval in the relevant review copy or change entry. On approved merge, reconcile the main catalogue to “Merged, next build”; only label it “Available” after a specifically identified APK has been built, validated and delivered.
- For each APK delivery, record the version, source commit or PR, debug or owner-signed channel, SHA-256 checksum, validation status and what changed; reconcile older statuses. Note skipped or unverified tests and optional physical-device acceptance separately.
- Link the relevant PR or release evidence. Keep the same document path; do not create a new catalogue for every sprint. Use Git history for earlier revisions.
- The director approves changes before merge. The coordinator checks the feature catalogue in PR review and release handover.

**Evidence and limits:** This inventory is based on the verified Android role navigation and demo views, the [Android README](../README.md), the [repository README](../../README.md), and the linked PR history. The v0.7.2 version change (PR #37) passed [School PR quality](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/51624885479) and [Android demo CI](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/51624885394), including APK packaging and Android emulator tests. This is a feature inventory, not independent physical-device acceptance or a security/compliance certification.


## Future-interface preview — merged, standalone (27 December 2026)

**Merged; demo only.** An isolated interactive UI implementation preview under `ui-preview/` illustrates the future School Gateway sign-in and four pilot role patterns (teacher, principal, guardian and school office). It uses made-up records and in-memory interactions only. It has no real authentication, API, school data, message delivery, durable attendance storage or actual server receipt. It is not integrated into the existing six-role APK or website portal and is not a released app feature. Existing roles and capabilities above remain unchanged. Track [draft PR #58](https://github.com/bhulkusahaj36/School_web_demo/pull/58) and issue [#57](https://github.com/bhulkusahaj36/School_web_demo/issues/57) and the [UI guide](../../docs/Bhulku-UI-Guidelines.md). Browser/device visual verification and production implementation remain pending.

**QA continuation:** large-text control reflow, focus handling and Gujarati number formatting refined in the isolated preview; browser test expanded and connected to the existing PR smoke workflow. No APK, role, feature or production status changed. Earlier preview source `388ef76` passed 553 browser assertions across both languages and three widths; [139 screenshots](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52066806036/artifacts/17959071799). A manual screenshot sample revealed large-text navigation word splitting; a refinement and targeted regression check are now submitted, with fresh evidence pending. No released feature or APK change.

**Preview status update (27 December 2026):** PR #58 merged at `cd11b2f` after approval and both final CI workflows passed; 625 preview browser checks passed. It remains a separate synthetic preview, not part of an APK or a deployed production service.

## Android visual foundation — merged (27 December 2026)

A separate Android-only styling change ([issue #59](https://github.com/bhulkusahaj36/School_web_demo/issues/59)) introduced white surfaces, teal controls, blue selection highlights, flatter layouts and clearer local typography for all six existing demo roles. The school/role chooser and role capabilities remain the same; no production sign-in, additional feature, data handling or website behavior is introduced. Packaging, Android browser and API 35 native tests passed. Existing released APK remains unchanged. Follow the [UI guideline](../../docs/Bhulku-UI-Guidelines.md).

**Source status (27 December 2026):** PR #60 merged at `9d72885` after both workflows passed, including the Android browser checks and API 35 instrumentation. The debug APK artifact was built and verified, not an owner-signed release. The visual foundation is **Merged, next build**; the six roles and features remain unchanged.

## Native Android window and recovery design — merged

[Issue #61](https://github.com/bhulkusahaj36/School_web_demo/issues/61) aligns the status/navigation area, loading background and native error recovery with the white and teal visual direction. Existing Back behavior, safe areas, keyboard resizing, school selection and role routes are retained. This is a cosmetic consistency improvement, not a new account or navigation workflow. Native validation is pending; physical-phone and older Android testing are not yet verified. No production release.

**Compatibility checkpoint:** PR #62's initial browser and API 35 native jobs passed; lint caught an API 27-only startup theme attribute. Fixed with version-specific resources, retaining Android 8.0 (API 26) support. Fresh CI is pending; actual API 26 device verification remains NOT RUN.

**Native shell status:** [PR #62](https://github.com/bhulkusahaj36/School_web_demo/pull/62) merged at `0698a0b` with both workflows green. Merged, next build; no owner-signed APK delivery. API 26 and physical-device acceptance remain unverified.

## Teacher daybook — awaiting approval

[Issue #63](https://github.com/bhulkusahaj36/School_web_demo/issues/63) improves the appearance of Today tasks, the next/current teaching period and attendance. White row layouts, readable names and labelled semantic totals make the existing work easier to scan; the actual attendance marking, review, save, draft recovery, correction and demo notification workflow remain identical. No new feature, real service or role access; production sign-in remains separate. New browser layout checks are pending CI.

**Teacher QA checkpoint:** initial browser suite found a standard-width attendance target geometry failure. The roster now places the real marking controls below each student's name at all widths, reusing the layout already used for enlarged/narrow displays. No functional changes; fresh CI pending.

**Teacher selector correction:** The second CI run showed 44×42px controls on the attendance route. The Android teacher role, rather than its home-only decoration marker, now scopes the 48px targets and roster layout. Browser assertions unchanged; fresh CI pending.

**Teacher source status:** [PR #64](https://github.com/bhulkusahaj36/School_web_demo/pull/64) merged at `8bcbf98` after both final CI workflows passed. English and Gujarati attendance screenshots inspected. Debug artifact built, no signed release or physical-device acceptance.

## Remaining role visual polish and School Gateway demo entry — pending PR

[Issue #65](https://github.com/bhulkusahaj36/School_web_demo/issues/65) brings the same restrained white/teal visual language to priority principal and finance metrics, parent attendance, student timetable and clerk search controls. The demo entry uses the Concept B-inspired teal panel and existing school artwork; it remains explicitly an offline role chooser, not authentication. It requests no mobile number, password, activation code or authenticator. Existing role access, real-feature behavior and website remain unchanged. Actual multi-school production authentication is separate. Browser/native/APK verification pending CI; no release.

**Gateway QA checkpoint:** First Android browser CI found the heading retained the older teal text color on its new teal panel. Corrected the final heading style to white; no behavioral changes. Fresh CI pending.


**Gateway source status:** [PR #66](https://github.com/bhulkusahaj36/School_web_demo/pull/66) merged at `00afe76` following passing final quality workflows. Debug APK only; physical device and TalkBack acceptance not run.

### Brand identity update — candidate

The new Bhulku gateway/book/sapling mark appears on the Android launcher and app-only headers, with an optimized bundled image and no network dependency. Existing school identity, roles, permissions, demo routes and features remain unchanged. The role chooser is still an offline demo, not a credential form. No production sign-in, new service, or release is included. CI pending.
