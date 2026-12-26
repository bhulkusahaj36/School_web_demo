# Carry-over requirements

Unfinished requirements from older issues and pull requests, kept here so that nothing is lost if the source is closed. Checked against `main` at 1d6bff4 on 26 December 2026.

An item here is **not approved work**. The human director decides whether each one is built in the demo, moved to the new product or dropped. Until then its source stays open.

## Older draft pull requests

| ID | Source | Requirement | Accepted when |
|---|---|---|---|
| CO-01 | #30 | Choose the kind of evidence for an inspection item: none, record reviewed or on-site check. `main` has only a written note. | "Checked" is refused without a kind of evidence, and the kind is shown in the list |
| CO-02 | #30 | Refuse to save over a newer version of the same record. | A form opened before another change is refused, the newer record is kept, and the user can reopen it |
| CO-03 | #31 | Show separate counts of privacy requests that are overdue and due today, always visible. `main` shows an overdue count only when something is late, and otherwise the oldest date. | Both counts match the saved records, including zero |

## Data safety: issue #4

| ID | Requirement | Accepted when |
|---|---|---|
| CO-04 | Upgrading old saved data must not lose events. `build/parts/07d-timetable.js:71` drops an event when only the title or only the date matches. | Different events on one date, and one title on two dates, are all kept; exact duplicates are merged; holidays that overlap follow a written rule |
| CO-05 | A repeatable, made-up version 1 data file and tests. | The upgrade passes when run once, run again, interrupted and unable to save |

## Transaction protection: issue #26

These come from a check of 28 save actions. Details are in the issue.

| ID | Requirement | Accepted when |
|---|---|---|
| CO-06 | Calendar, timetable, staff leave, substitute, staff attendance and clerk actions check the role and the screen lock inside the action, not only on the page. 27 of 28 do not. | Each action refuses the wrong role and a locked screen, and changes nothing |
| CO-07 | A decided staff leave cannot be rejected again. Today an approved leave can become rejected without returning the leave balance. | Only a waiting request can be rejected; cancelling an approved leave returns the balance |
| CO-08 | RTE steps follow their order. Today a received amount can return to "claimed", and "received" works before a claim. | Only not claimed, then claimed, then received is possible |
| CO-09 | A finished privacy request cannot be reopened by the ordinary status action. | A finished request is refused, or reopened only by a recorded decision |
| CO-10 | Adding the same student or the same fee-relief request twice is refused or clearly confirmed. | A repeat does not create a second record without a warning |
| CO-11 | Printing, exporting and showing a phone number do not ignore a failed activity record. | If the record cannot be saved, the user is told and the action does not continue silently |

## Report card and principal features: issues #7 and #28

| ID | Source | Requirement | Accepted when |
|---|---|---|---|
| CO-12 | #7 | Report card with school seal, full Gujarati and English, A4 layout | Checked on paper, at 360 px, and refused for the wrong role |
| CO-13 | #28 P06 | Academic coverage and trends | Published results only; missing data is shown as missing |
| CO-14 | #28 P09 | Whole-year lesson plan | Owned by the teacher, with completion taken from the diary |
| CO-15 | #28 P11 | Student support follow-up | Decided by a person, private to approved roles, no automatic risk scores |
| CO-16 | #28 P12 | Parent grievance: receive, assign, status, resolve | Every step has an owner and history |
| CO-17 | #28 P13 | Teacher observation and development plan | Visible only to the principal and that teacher |
| CO-18 | #28 P14 | Monthly school summary | States which classes and dates are missing |
| CO-19 | #28 P18 | Emergency drill practice | Audience is confirmed first, and nothing real is sent |

Issues #2, #3, #5, #6 and #10 stay open with their own remaining tasks, so they are not repeated here.
