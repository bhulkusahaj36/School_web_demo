# Release notes

## v1.1: 2026-12-10
- **Batch A:**
  - Line icons in place of emoji, and a school seal on documents.
  - Sticky action bars and quick-action cards.
  - The principal's મંજૂરીઓ inbox.
  - Privacy notice, grievance officer, data-request form and "મારી માહિતી".
  - Parent consent and health notes.
  - Audit log, plus print/export warnings.
  - Staff screen lock and the shared-phone resume prompt.
  - Data-saver mode.
  - Storage migration from v:1 to v:2.
- **Batch B:**
  - Verifiable receipts (`#/verify`).
  - Parent daily digest.
  - Trustee cash-flow what-if.
  - White-label preview (`#/brand`).
  - **Guided 5-minute tour (`#/tour`):** busy-day seed, presentation mode, highlighting of numbers that change, and a time-saved summary.
- **Portfolio pages:** case-study.html and design-system.html.
- **Verification:**
  - qa-tour: 116 views with 0 issues.
  - qa-flows: 46/46.
  - The qa/v11 suite all passes: 251 checks including tour 40/40 and an axe a11y check.
  - The qa/indep suite all passes after the documented test maintenance.
- **Size:** 628 KB raw and 175 KB gzip.

## v1.0.1: 2026-12-10
- **QA bugs fixed:** all 17 (B-01…B-17), including the stale print buffer, students who left still on the roll, the mobile receipt dialog, clipped trustee figures, negative amounts, reminder throttling and the CSP.
- **Gujarati copy:** all 68 review fixes and 4 data inconsistencies; English mode now translates the shell.
- **Round 4:** a 71 px phone header with a "⋯" sheet, the parent card at 360 px, and the hero SVG glitch.
- **RTE rule (D10):** general policy appears only on public admission/About pages; there are no RTE mentions in notices or on per-child screens.
- **Verification:** qa-tour has 102 views with 0 errors; qa-flows passes 46/46. The independent suite passes everything except 3 outdated expectations, which are documented in the developer report.

## v1.0: 2026-12-09
First build. It has a public site, 7 role portals, the WF-1…WF-8 workflows, recruitment, teacher profiles and privacy PS-01…05.
