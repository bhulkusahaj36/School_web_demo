# 04 · QA report: Anandvan school portal v1 (independent QA)

**Build tested:** `index.html` (403,183 bytes, 9 Dec 2026, localStorage key `anandvan.v1`, schema meta version 3).
**Tester:** independent QA Lead. I wrote my own Playwright suite and did not reuse the developer's `qa/qa-tour.js` or `qa/qa-flows.js`. Those scripts switch role by writing `SES` and calling `saveSession()` directly. My suite switches role by clicking the header role chip and then a role card, and it fills forms the way a user would. It reads `localStorage` only to check results.
**Environment:** Chromium 153 (headless) through Playwright. Viewports 360×800, 768×1024 and 1440×900. Every scenario starts in a fresh browser context with clean storage.
**Suite:** `qa/indep/` (`lib.js` plus `t1-render.js` … `t9-clip.js`). Raw results are in `qa/indep/t*-results*.json`. Logs: `network-log.txt`, `contrast-log.txt`, `taborder-*.txt`, `perf-log.json`, `ascii-digits-log.txt`, `clip-log-*.txt`. There are 284 screenshots and 4 print PDFs in `qa/indep/shots/`.

Re-run with: `cd qa/indep && node t1-render.js && node t2-workflows.js m && node t2-workflows.js t && node t2-workflows.js d && node t3-edge.js && node t4-privacy.js && node t5-a11y.js && node t6-print.js && node t7-perf.js && node t8-digits.js && node t9-clip.js`

---

## 1. Summary

**383 automated checks, 366 passed.** No Blocker bugs. 4 Major, 11 Minor, 2 Cosmetic.

| # | Area | Result | Checks | Notes |
|---|---|---|---|---|
| 1 | Every role and tab renders, no errors, no horizontal scroll | **PASS** | 7/7 | 204 view renders: 7 roles × 51 tabs × 3 viewports, plus 360 px at A+. 0 pageerror, 0 console.error, 0 console.warn, 0 horizontal overflow, footer disclaimer on every view. |
| 2 | Workflows end to end across role switches (WF-1, 2, 3, 4, 5, 6, 8) | **PASS** | 228/228 | 76 checks × 3 viewports, all through the UI. The data persists after a reload. Trustee total matches an independent sum to the rupee (₹17,77,211). |
| 3a | Empty and invalid input | PASS with 1 bug | 29/30 | A negative counter amount is accepted (B-05). |
| 3b | XSS in every free-text field | **PASS** | 6/6 | 22 fields plus the palette, checked in every view of every role. Nothing ran and the payload showed as plain text. |
| 3c | Double submit | PASS with 1 bug | 7/8 | Every form creates one record. The notice reminder can be resent with no limit (B-06). |
| 3d | Reload persistence / "reset demo data" | **PASS** | 6/6 | Reset restores the seed exactly (in memory) and keeps the role; 412 students. |
| 3e | Back/forward with the hash router | **PASS** | 9/9 | |
| 3f | localStorage blocked (`setItem` throws, or the `localStorage` getter throws) | **PASS** | 10/10 | The warning banner shows, flows run in memory across roles, 0 errors. |
| 3g | Gujarati and ASCII digits | **PASS** | – | Tracking ID, last-4, mobile, GR search, amount, marks and experience all accept both. |
| – | LC student leaves active lists | **FAIL** | 0/1 | B-02 |
| 4 | Privacy | PASS with findings | 20/22 | Phones masked, Ctrl+K is safe, trustee sees no names, network is fonts only. "RTE" text is on public pages (B-10). There is no CSP (B-15, planned for v1.1). The print buffer leaks across roles (B-01, from area 7). |
| 5 | Theme rule (no theme toggle) | **PASS** | 4/4 | No `prefers-color-scheme` and no dark/theme code or control. `color-scheme: light`, and OS dark mode does not change the page. |
| 6 | Accessibility basics | PASS with findings | 24/28 | Labels, SVG aria, names, ids, h1, contrast (0 failures), modal trap, Esc and focus return, and reduced motion all pass. Obscured focus at 360 (B-07), inert toasts (B-08), small targets (B-12). The 4th "fail" (focus ring on BODY) is a test artefact: tabbing wrapped to `<body>`. |
| 7 | Print watermark | **PASS** (watermark) / bugs nearby | 17/21 | The receipt, bonafide, LC and offer letter each print alone, with the watermark, on 1 A4 page (checked in the PDFs). The print buffer leaks (B-01), browser Ctrl+P prints a blank page (B-11b), and the receipt dialog breaks at 360 px (B-03). |
| 8 | Performance | PASS with note | 3/4 | 394 KB raw, 109 KB gzip. With 4× CPU and slow 4G, the UI responds 1.3–1.7 s after navigation and the median longest task is 181 ms. Route renders take 130–300 ms (B-16). |
| – | Content: DoD #4 ASCII digits | FAIL (cosmetic) | 0/1 | B-13 |
| – | Visual: text clipping | FAIL at 360 | 1/2 | B-04 |

### Definition of Done (01 §8)
| # | Item | Status |
|---|---|---|
| 1 | Must ACs; WF-1..6 across role switches with and without reload | ✅ (WF-7 is a Should) |
| 2 | No horizontal scroll at 360/768/1280(1440), A+ | ✅ |
| 3 | Zero console errors or warnings, also after reset and with storage disabled | ✅ |
| 4 | No raw ASCII digits | ❌ seed notice titles (B-13) |
| 5 | Gujarati digits accepted in inputs | ✅ |
| 6 | Age-rule boundary DOBs | ✅ (01-06 → Std 1, 02-06 → too young) |
| 7 | One receipt series; trustee totals reconcile; RTE never shown a due | ✅ |
| 8 | One absence SMS per child per day, none on approved leave | ✅ (edit and re-submit adds no SMS) |
| 9 | Notice targeting and ack counts | ✅ |
| 10 | Print preview shows only the document, on one page | ✅ for in-app print; ❌ browser Ctrl+P (B-01, B-11b) |
| 11 | Keyboard-only enquiry and tracking; visible focus; Esc closes dialogs | ✅ (Esc needs two presses in the palette, B-11) |
| 12 | Lighthouse guideline | not run (no Lighthouse offline); CDP throttle used instead, see §8 |
| 13 | Footer disclaimer on every view; no dark-mode toggle | ✅ |
| 14 | Reset restores the seed | ✅ |
| 15 | Phones match `90000 00xxx`; `tel:` only for 1098 | ✅ |

---

## 2. Bug list

Severity: **Blocker** stops release · **Major** wrong or unsafe behaviour on a core screen, fix before release · **Minor** fix soon · **Cosmetic** polish.

### B-01 · Major · Privacy · Print buffer survives a role switch: a parent can print another person's document with browser Ctrl+P
- **Role/screen:** Principal (staff → offer letter), then any role. The same happens with a clerk receipt, bonafide or LC.
- **Steps:** As principal, open an applicant in `offer`, open the offer letter and press છાપો. Switch role to Parent (વાલી). Press Ctrl+P (or emulate print media).
- **Expected:** `#print` is cleared after printing (`afterprint`) and on every role switch or render. A parent's Ctrl+P never contains another person's data (PS-01: print goes through `can()`).
- **Actual:** `#print` still holds the offer letter, with the applicant's name, application ID and ₹20,000 salary. The print stylesheet shows only `#print`, so the parent prints it. Same for receipts and certificates of other children.
- **Screenshot:** `qa/indep/shots/pr-stale-buffer-as-parent.png`

### B-02 · Major · Teacher attendance · A student who received an LC stays in the attendance roll
- **Role/screen:** Clerk → પ્રમાણપત્ર (LC); Teacher → હાજરી
- **Steps:** As clerk, issue an LC for a 5-અ student (for example roll 1, ક્રિષ્ના). Switch to teacher and open the attendance tab.
- **Expected:** The student leaves the roll (WF-7: "drops out of active counts"). Teacher views use `roster()` and not `allRoster()`.
- **Actual:** The student is still row 1 with હા/ગે/ર buttons. Marking them absent sends a demo absence SMS to a family that has left. The chips show "હાજર ૨૪" while 25 rows are listed, so the count and the list disagree. (`VIEWS.teacher` renders `allRoster('5A')`.)
- **Screenshot:** `qa/indep/shots/e-m-lc-student-still-in-roll.png`

### B-03 · Major · Fees (parent and clerk) at 360 px · Receipt dialog clips the receipt, and receipt content covers the "છાપો" button
- **Role/screen:** Parent → ફી → pay with demo UPI, or "જુઓ / છાપો". Clerk → counter receipt and admission receipt.
- **Steps:** At 360×800, pay instalment 2 by demo UPI.
- **Expected:** The whole receipt is readable, or scrolls inside its own box. The dialog footer buttons stay on top and can be tapped.
- **Actual:** `.doc` has `overflow:hidden` with scrollWidth 372 against width 282. The date value and the "ધોરણ" value are cut off. `.doc>*{position:relative;z-index:1}` paints the receipt table over the sticky `.dlg-f`, so at the initial scroll position `elementFromPoint` on the "છાપો" button returns the receipt's `TH`/`DIV`. The total row shows through the buttons.
- **Screenshots:** `qa/indep/shots/pr-receipt-dialog-360.png`, `qa/indep/shots/wf5-m-2-receipt.png`, `qa/indep/shots/wf1-m-4-admit-receipt.png`

### B-04 · Major · Trustee dashboard at 360 px · Headline money figures are cut off
- **Role/screen:** Trustee → નાણાકીય ઝલક, 360 px
- **Steps:** Open the trustee home at 360×800 (it is worse at A+).
- **Expected:** The full amount shows, wrapping or with a smaller font.
- **Actual:** "₹૨૯,૭૧,૦૪૦" (expected fee) and "₹૧૭,૭૩,૦૮૧" (collected) are clipped by `.kpi{overflow:hidden}`, so the last digit disappears. A trustee could misread the totals.
- **Screenshot:** `qa/indep/shots/v-m-clip-trustee-trustee.png` (also `r1-m-trustee-trustee.png`)

### B-05 · Minor · Clerk fee counter · Negative amount is accepted as positive
- **Steps:** Clerk → ફી કાઉન્ટર → pick હેતવી → amount `-500` → cash → પાવતી બનાવો.
- **Expected:** Validation error.
- **Actual:** A ₹500 receipt is issued, because `replace(/[^\d]/g,'')` drops the sign. "5O0" or "₹ 1,0a0" are also read silently.
- **Screenshot:** `qa/indep/shots/e-m-counter-negative-accepted.png`

### B-06 · Minor · Principal notices · "ફરી યાદ અપાવો" can be resent with no limit
- **Steps:** Principal → સૂચનાઓ → press ફરી યાદ અપાવો twice, or double-click it.
- **Expected:** One reminder batch per notice per day, or a confirm step with "છેલ્લે યાદ: …".
- **Actual:** Each press sends 25 demo SMS (24 parents plus 1 summary line). A double-click sent 52.
- **Screenshot:** `qa/indep/shots/wf4-m-3-principal-tracker.png`

### B-07 · Minor · A11y (WCAG 2.4.11) · Keyboard focus hides behind the fixed bottom nav at 360 px
- **Steps:** At 360×800 on the public home, Tab through the page.
- **Expected:** The focused element is never covered by the sticky header or bottom bar (07 §5).
- **Actual:** The link "બધા ૨૦ શિક્ષકો →" gets focus underneath `#bnav`, so the focus ring can't be seen. Fix with `scroll-padding-bottom` set to the height of `#bnav`. 1440 px passes.
- **Screenshot:** `qa/indep/shots/a-m-focus-obscured.png`

### B-08 · Minor · A11y · Toasts are inert and dimmed while a modal is open
- **Steps:** Clerk → counter → submit, or any toast raised inside a dialog (for example the "તારીખ અને સમય પસંદ કરો" validation in the recruitment dialog).
- **Expected:** Status and error messages are announced (4.1.3) and visible.
- **Actual:** `showModal()` makes `#toasts` inert. The toast is missing from the accessibility tree, so screen readers miss it, and it sits behind the backdrop. Put the live region inside the dialog, or show the toast as a popover in the top layer.
- **Screenshots:** `qa/indep/shots/a-m-toast-behind-modal.png`, `qa/indep/shots/wf8-d-4-offer.png`

### B-09 · Minor · UI · Toasts stack without limit and cover content on mobile
- **Steps:** Switch role 2–3 times, then work on the attendance roll at 360 px.
- **Expected:** At most 1–2 toasts at a time, not covering primary controls.
- **Actual:** Three or more 4.2 s toasts stack over the middle of the screen and cover the હા/ગે/ર buttons. Six stacked toasts were seen on desktop.
- **Screenshots:** `qa/indep/shots/wf3-m-1-roll.png`, `qa/indep/shots/x-d-track.png`

### B-10 · Minor · Privacy rule vs scope (needs PM decision) · "RTE" is in public and parent DOM text
- **Where:** Visitor home, સૂચનાઓ, પ્રવેશ પૂછપરછ ("RTE ૨૫% હેઠળ ધોરણ ૧ પ્રવેશ…", "(RTE કલમ ૧૪)"), અમારા વિશે. Parent → સૂચનાઓ (seeded admission notice).
- **Expected (QA rule, 03 v1.1 and this test plan):** "RTE" never appears on teacher, student, parent or public screens.
- **Actual:** It is general policy text, not a marker on any child. Backlog #3 asks for "an RTE note". No RTE marker appeared on any child (tracker, receipts, register, palette, teacher or student views were all clean). PM to choose: keep the general note and record an exception, or reword it (for example "શિક્ષણ અધિકાર કાયદા હેઠળ ૨૫% બેઠકો — રાજ્યની ઓનલાઈન પ્રક્રિયા").
- **Screenshot:** `qa/indep/shots/p-d-visitor-enquiry-rte-note.png`

### B-11 · Minor · Command palette · Esc needs two presses after typing
- **Steps:** Ctrl+K → type anything → Esc.
- **Expected:** The dialog closes (DoD #11: dialogs close with Esc).
- **Actual:** The first Esc only clears the native `type=search` field and the second Esc closes. Handle Escape on `#palq` yourself, or use `type=text`.
- **Screenshot:** `qa/indep/shots/e-d-palette-esc-needs-two.png`

### B-11b · Minor · Print · Browser Ctrl+P on a normal page prints a blank sheet
- **Steps:** Open any page, for example the public home, and press Ctrl+P.
- **Expected:** A readable page, or the last document only if it belongs to the current user.
- **Actual:** `body>*:not(#print){display:none}` hides everything while `#print` is empty, so the result is a blank page. Scope the print rule to `body.printing`, which `printDoc` adds and `afterprint` removes. That also fixes B-01.
- **Screenshot:** `qa/indep/shots/pr-browser-print-normal-page.png`

### B-12 · Minor · A11y · Some touch targets are under 24 px, and many are under the 44 px NFR
- **Actual:** At 360 px: the contact e-mail link is 165×23, the "સૂચનાઓ →" link is 65×23, and checkboxes are 20×20 (they are wrapped in larger labels, so that is acceptable). Full list in `qa/indep/contrast-log.txt` (section "SMALL TARGETS").
- **Screenshot:** `qa/indep/shots/r1-m-visitor-contact.png`

### B-13 · Cosmetic · Content (DoD #4) · ASCII digits in seeded notice titles
- **Actual:** "પ્રવેશ 2027-28: પૂછપરછ શરૂ" (public home, public notices, principal notices) and "શૈક્ષણિક વર્ષ 2026-27નો બીજો હપ્તો…" (parent notices). Everything else uses Gujarati numerals.
- **Screenshot:** `qa/indep/shots/r1-m-visitor-notices.png`

### B-14 · Minor · Fees · Admission-fee receipt for 2027-28 is numbered in the 2026-27 series
- **Steps:** WF-1 → clerk confirms admission with cash.
- **Actual:** The payment has `year: 2027-28` but receipt number `AVR/2026-27/0458` (`enqAdmit` uses `AYS()`). The printed receipt says year ૨૦૨૭-૨૮ under a ૨૦૨૬-૨૭ number. Decide whether there is one series per year, and label it to match.
- **Screenshot:** `qa/indep/shots/wf1-m-4-admit-receipt.png`

### B-15 · Minor (v1.1 scope) · Privacy · No Content-Security-Policy meta
- 07 §3.7 and §5 (Privacy QA) expect a CSP. It is scheduled as a v1.1 item (PS-06..19), so this is not a v1 blocker. Logged for tracking.

### B-16 · Minor · Performance · Heavy routes are slow on a 4× throttled phone
- **Actual:** Route render including the first frame: teacher/marks 234–294 ms, clerk/register up to 251 ms, principal 161–223 ms, public teachers ~204 ms. When the web fonts arrive, one long task of 280–515 ms sometimes appears (text re-layout). Budget is under 200 ms. See `qa/indep/perf-log.json`.
- **Screenshot:** `qa/indep/shots/perf-m-throttled-home.png`

### B-17 · Cosmetic · Visual · Below-the-fold sections start invisible until scrolled
- The `.rv` reveal leaves 13 home sections at opacity 0 until they scroll into view. Real users see nothing wrong, but full-page captures and some "share screenshot" tools show large blank areas. It is correct under reduced motion. Consider making `.rv` visible by default and animating only when `IntersectionObserver` is available.
- **Screenshot:** `qa/indep/shots/r1-full-m-visitor.png`

---

## 3. Area details

### 3.1 Render (t1)
- 7 roles and 51 NAV tabs. The suite checks the app's NAV against its own list, so a new tab can't go untested. Each was rendered at 360, 768 and 1440 px, plus A+ at 360. There were 0 render fallbacks (`ક્ષમા કરશો`), 0 404 pages and 0 gates on a role's own pages. `render()` catches errors with `console.warn`, and the run recorded 0 warnings, so no render error was hidden.

### 3.2 Workflows (t2, run separately at m, t and d)
- **WF-1:** enquiry with a Gujarati-digit mobile → ID `ANV-2027-0013`, SMS and clerk notification → clerk doc check with a note → tracking works with a lower-case ASCII ID plus Gujarati last-4, and with a Gujarati-digit ID plus ASCII last-4. A wrong last-4 shows "not found". Waitlisting without a reason is blocked. The principal approves, the clerk admits with GR ૪૮૭૧, history has 5 entries, and the tracker shows "પ્રવેશ નિશ્ચિત · GR" with no "RTE".
- **WF-2/3:** leave → reject without a comment is blocked → approve. Hetvi is pre-set to ર and locked. 2 absences give exactly 2 SMS and none for Hetvi. Re-submitting adds 0. Changing a child back to present adds 0. The principal's 5-અ bar shows ૯૨%, and the parent calendar shows ર.
- **WF-4:** a notice to parent, student and teacher: SMS per 5-અ parent plus one summary line. The trustee does not see it. The parent's ack is stored once on a double-click, and the principal's count goes from ૦ to ૧. The reminder sends SMS.
- **WF-5:** a UPI double-click gives one receipt (`AVR/2026-27/0458`). The receipt has the amount in words and the watermark. A counter payment found with a Gujarati GR and a Gujarati amount, double-clicked, gives one receipt `…/0459` in the same series. Both appear in the day book. The trustee total equals seeded aggregates plus payments (independently recomputed).
- **WF-6:** post → student done → parent seen → teacher sees "પૂર્ણ ૧/૨૪ · વાલીએ જોયું ૧/૨૪".
- **WF-8:** apply (double-click gives one `ANV-JOB` ID) → track with Gujarati digits → clerk sees a masked mobile, verifies documents and shortlists → principal sets the slot, rubric and salary → trustee dialog has no mobile → offer → offer letter with watermark → join is disabled until police verification is ticked → joined → the teacher appears on the public "અમારા શિક્ષકો" page, also after a reload.

### 3.3 Edge cases (t3)
- **Validation:** the enquiry's two steps have inline Gujarati errors linked with `aria-describedby`, and focus goes to the first error. Std ≥ 2 needs the previous school. Mobile numbers starting with 5 and short numbers are rejected. Leave rejects past dates, `to < from`, ranges over 15 days and empty dates. Homework rejects an empty title and a past date. Marks reject values above the maximum and accept Gujarati digits. Notices need a title, a body and an audience. Grade bands reject gaps and empty cells. The counter rejects an amount above the due, 0, and UPI without a reference, but **accepts a negative amount (B-05)**. Add-student rejects empty fields and an 11-digit Aadhaar. The job form rejects empty fields and letters in experience.
- **XSS:** payload `<img src=x onerror=…>"'&<b>…</b>` in 22 fields: enquiry (child, previous school, parent, village, message), clerk note, principal decision note, leave note, teacher comment, notice title and body, homework title and details, vacancy (4 fields), application (name, qualification, subject, note, resume), add-student (6 fields), counter reference, concession reason, LC remarks, and the palette. The suite then toured every view of every role plus the bell, receipts, dialogs, the SMS log and the tracker. Result: 0 executions, 0 injected `<img>` elements, 0 requests for `x`, and the payload showed as literal text.
- **Reset:** confirm dialog → in-memory state identical to a fresh seed (except `seededAt`), role kept, 412 students. *Note:* on first load `save()` runs before `simulateOthersToday()`, so the stored copy lacks today's simulated section attendance until the next save. It has no user impact.
- **History:** back and forward restore the view, h1 and `<title>`. Back closes an open dialog. Going back into another role's page shows the gate with no data. Unknown hashes show the 404 view. Deep links work.
- **Storage blocked:** in both modes (`setItem` throws; the `localStorage` getter throws `SecurityError`) the page boots from the seed and shows "ડેટા સાચવી શકાતો નથી…". An enquiry flows to the clerk, UPI works and the palette works, with 0 errors. Screenshot `e-m-blockStorage.png`.

### 3.4 Privacy (t4)
- DOM text (visible plus hidden, excluding script/style and closed dialogs) was scanned in every view and in the bell and palette for each role.
- **Phones:** no unmasked 10-digit number in any role's default view, other than the school's own ૯૦૦૦૦ ૦૦૧૭૮. Masked numbers carry `aria-label="છેલ્લા ચાર અંક …"`. The clerk's "બતાવો" writes an audit entry.
- **Ctrl+K as parent:** 11 queries (names, surnames, "gr", "45", "lc", "register"…) never surfaced another child or a staff register. A parent who deep-links to `#/teacher/register` or `#/principal/sms` gets the gate. The teacher palette lists only 5-અ.
- **Trustee:** no student names in any trustee view or the bell. The approval dialog has no mobile number.
- **Network:** across a full tour of all roles, the only hosts contacted were `fonts.googleapis.com` and `fonts.gstatic.com` (10 requests, `qa/indep/network-log.txt`). The source has no fetch, XHR, geolocation, beacon or analytics calls. There are no `tel:` links except 1098. `wa.me` links never carry a number.
- **Not a leak, but worth knowing:** a closed `<dialog>` keeps its last content in the DOM. On every role switch that is the role picker, which lists the demo personas. B-01 is the real cross-role leak.

### 3.5 Theme rule (t4)
- No `prefers-color-scheme`, `data-theme`, dark-mode or theme-toggle code. The only "theme" match is `<meta name="theme-color">`, which sets the mobile address-bar colour. No control mentions theme or dark. `color-scheme: light`. Under OS dark mode the body background stays the same: `rgb(251,246,236)`.

### 3.6 Accessibility (t5)
- Every input is labelled, every SVG is `aria-hidden` or labelled, every button and link has a name, there are no duplicate IDs, each view has exactly one h1, and the page has `lang="gu"`.
- **Contrast:** the suite computed every text node in every view against its real background. 0 failures. Spot values: muted text 7.76:1, demo chip 4.88:1, `.chip.ok` 6.63:1, `.chip.bad` 6.93:1, primary button 10.41:1.
- **Keyboard:** the first Tab goes to the skip link. Focus rings show at all 45 stops tested. The keyboard-only enquiry and tracking run works, and focus moves to the result. The modal keeps focus inside (25 Tabs, native `showModal`). Esc closes and returns focus to the trigger. Ctrl+K focuses the search, and arrow keys plus Enter navigate.
- **Reduced motion:** no running long or infinite animations. Reveal content shows at once, the line-art is fully drawn, and the van dot is static.

### 3.7 Print (t6)
- Receipt, bonafide, LC and offer letter: only `#print` is shown in print media, the watermark "નમૂનો / ડેમો — માન્ય નથી" is visible, and the generated A4 PDF is **1 page** each (`shots/pr-*.pdf`, `pdfpg-pr-*-1.png`). A reprinted receipt is marked "નકલ". The certificate print shows the personal-data warning first. The bonafide gives the birth date in Gujarati words.

### 3.8 Performance (t7)
- Size: 394 KB raw, 109 KB gzip, single file.
- With 4× CPU throttle, an emulated slow 4G network for fonts and 360 px mobile, over 3 runs: FCP 0.41–0.54 s, DCL 0.86–1.11 s, **first UI response (role picker open) 1.3–1.7 s**. Long tasks per load: 9–12; longest 172–203 ms in this run, with occasional 280–515 ms font re-layout in other runs. TBT 355–662 ms.
- `seed()` takes about 12 ms and a home render about 12 ms (throttled). Stored state is about 97 KB.

---

## 4. Visual quality (from the screenshots)
- **Strong:** a consistent warm palette with role accents, good Gujarati typography in three fonts, clear KPI tiles, the attendance roll with large હા/ગે/ર segments, and the kanban boards. Empty states use the kolam motif. The receipt, certificate and offer letter print cleanly with a subtle diagonal watermark. The desktop principal and trustee dashboards are uncluttered and easy to scan.
- **Weak:** (1) the receipt dialog at 360 px (B-03); (2) clipped trustee KPIs at 360 px (B-04); (3) toast pile-ups over content (B-09); (4) long Gujarati names wrap to 2–3 lines in the 360 px attendance roll. It stays readable, but the roll gets long (25 rows ≈ 2.5 screens). Consider a smaller name font or a single-line ellipsis with the full name in `title`/`aria-label`.

---

## 5. Release recommendation: **GO-with-fixes**

There are no Blockers. All 7 workflows pass end to end at three viewports, there are no errors anywhere, XSS is handled, storage failure is handled, and the privacy controls (masking, the trustee's aggregate-only view, the parent palette, fonts-only network) hold.

**Fix before release (Major):**
1. **B-01:** clear the print buffer and scope the print CSS. This also fixes B-11b.
2. **B-02:** remove LC'd students from teacher views.
3. **B-03:** fix the receipt dialog at 360 px.
4. **B-04:** fix the trustee KPI clipping at 360 px.

All four are small, local changes.

**Next patch (Minor):** B-05 negative amount, B-06 reminder throttle, B-07 `scroll-padding-bottom`, B-08 toasts while a modal is open, B-09 toast limit, B-11 palette Esc, B-12 targets, B-14 receipt year prefix, B-16 route cost.
**PM decision:** B-10 (public "RTE" note vs the QA rule).
**v1.1:** B-15 CSP.

## 6. v1.1 test maintenance

These are changes to `qa/indep/` that the PM approved for v1.1, made because v1.1 changed the expected behaviour, not to hide defects. Each change is marked `v1.1` in the script.

| Test | Change | Reason |
|---|---|---|
| t1-render | The `NAV_PATHS` list now matches the v1.1 tabs: visitor `privacy`; parent `consent` and `mydata`; principal `approvals` (now second), `forecast` and `audit`; trustee `forecast` (second); clerk `privacy`. | New v1.1 tabs. Every tab is still rendered at 3 viewports. |
| t3-edge | The double-click "ફરી યાદ અપાવો" check now counts per notice: it fails if any parent gets the same reminder twice, or if nothing is sent. It no longer expects exactly 25 SMS. | The number of reminders depends on how many parents have not read that notice. |
| t4-privacy | `9000000199` added to the phone allowlist. | This is the grievance officer's number, which must be public. |
| t4-privacy | PS-02 allows "RTE" on the public `#/enquiry` and `#/about` pages only. The teacher, student and parent views and the other public pages are still checked. | PM decision D10 (B-10): the public RTE quota and document note is lawful and useful. |
| t5-a11y | The visible-focus scan skips stops where focus is briefly on `BODY`. | This is a browser artefact between tab stops, not an element without a focus ring. |
| t7-perf | The budget is now 650 KB raw (measured in bytes) and 180 KB gzip. It was 500 KB and 150 KB. | PM decision for v1.1 Batch B. The build is 628 KB raw and 175 KB gzip (`gzip -9`). |

**App fix found during maintenance:** t3 "Reset restores seed exactly" failed on `trustBudget`. The first boot caches the cash at the start of the month, which is the base of the forecast, but reset did not. Reset now primes that cash and the KPI baselines the same way boot does, in `build/parts/04-shell.js` `ACT.reset`.

**Result after maintenance:** t1 7/7, t2 76/76 × 3 viewports, t3 70/70, t4 22/22, t5 28/28, t6 21/21, t7 4/4, t8 1/1, t9 2/2.
