# Bhulku — isolated pilot UI implementation preview

**Draft, fictional, no real sign-in or service.** This is not the current Android app or the production product. Open `index.html` directly in a browser or use a local static server. No external dependencies, build step, data persistence or network requests.

- Gujarati first; English toggle preserves the current screen.
- School Gateway sign-in, activation, recovery, staff verification and role chooser are simulations with fixed masked values, not usable credentials or actual permissions.
- Teacher: explicitly mark all six fictional students, save a sample draft, try a failed submission and retry; no server receipt.
- Principal: class overview, not-recorded status, pending work and calendar-not-configured state.
- Guardian: linked children, attendance, leave-request simulation and account help.
- Office: assigned tasks, fictional records, identity and independent-approval boundaries. No privileged actions.
- Approved brand palette; CSS line-art motif, local Newsreader/Lora/Georgia and Manrope/system fallback; Gujarati Noto/platform fallback. No bundled fonts. The motif is not an approved app logo.

The role chooser is a demonstration control, not access control. Switching roles or closing the page resets the sample. No real data should be entered.

## Verification

`node ui-preview/test_state.cjs` — PASS, 25 state assertions, source budget 39,539 raw / 11,673 gzip-9 bytes. This is a VM rehearsal, not a browser/device test.
`node --check ui-preview/ui.js` — PASS.
`python3 -m py_compile ui-preview/test_ui.py` — PASS.
The original Python browser suite could not launch Chromium locally. Its successor, `node ui-preview/test_browser.cjs`, uses the repository’s pinned Playwright installation and is included in the existing PR-quality smoke workflow. It captures sign-in/activation/recovery/MFA/role picker, all four roles and their navigation subpages at 360/768/1440 in both languages, plus 200% mobile and selected state screenshots. Checks include target dimensions, overflow, focus, offline interactions and zero network/storage. Actual browser results pending. Native Gujarati copy and font review, screen-reader/TalkBack, independent rendered accessibility and legacy CI remain NOT RUN.

No legacy portal, Android, API, Stage 3 or APK change. No merge/deployment. Product Owner authorized visual QA using the public repository's existing PR workflow; no manual workflow dispatch or Stage 3 run. Draft PR keeps visual QA as an explicit merge blocker.

Independent design/frontend, backend/security and QA/performance review: missing-calendar state inconsistency identified and corrected across Today, Classes and Pending; two added state assertions pass. Final UI rendering remains unverified.

QA checkpoint: state tests still 25/25 PASS, source budget 40,090 raw / 11,821 gzip-9 bytes. Browser and rendered accessibility evidence pending; fonts use installed runner fallback, not bundled into production.


## Rendered QA evidence and follow-up

[Browser QA](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52066806036): 553 assertions PASS, 139 screenshots ([artifact](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52066806036/artifacts/17959071799), expires after 7 days), 0 HTTP(S) requests, 0 JavaScript page errors. Gujarati Noto Sans and Serif fonts matched. [Legacy Android CI](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52066805583): PASS (existing APK build and legacy native/browser tests, not the preview). Tested source `388ef76`. A manual review of selected screenshots identified Gujarati navigation words splitting at 200% text. The follow-up changes mobile nav wrapping and adds a 200% navigation check; local state tests 25/25 PASS, source 40,277 raw / 11,882 gzip-9 bytes. Fresh browser results and visual confirmation pending. No current APK integration, screen-reader or physical-device preview verification.
