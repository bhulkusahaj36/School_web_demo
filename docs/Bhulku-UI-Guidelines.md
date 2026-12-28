# Bhulku UI guidelines

**Version:** 1.2 draft implementation register; 1.1 approved design reference · 27 December 2026  
**Product:** Bhulku (School Digitalization) · Android-first and responsive web  
**Status:** Product Owner approved the visual direction and sign-in Concept B (“The School Gateway”). The role boards are design previews, not approval to implement every detail. Production implementation requires a separate Product Owner decision after Stage 3. On 27 December 2026 the Product Owner separately authorized an isolated, synthetic UI implementation preview in this demo repository (issue #57); this exception does not authorize product integration or any Stage 3 changes. The approved Stage 2 v0.4 requirements and API/permission matrix govern behavior; this document does not change them. This repository is the existing fictional demo, not the production pilot. Its seven website roles and six Android roles, Concept C, workflows and data behavior remain unchanged; the four role patterns below describe the future pilot, not removal or implementation authorization.

## 1. Design principle

Bhulku should feel like an exceptionally well-designed school tool: calm, natural, trustworthy, distinctive and effortless. Lead with typography, white space, clear tasks and intentional details, not decoration.

- Pure white is the standard surface; no ivory substitution, glassmorphism, gradients, heavy shadows, trendy purple AI dashboards, neon effects, decorative badges or excessive cards.
- Use a flat editorial hierarchy, generous margins, thin dividers, restrained accents and one clear primary action. Group information only where there is a meaningful relationship.
- Avoid duplicated headings, greetings that do not help the task, invented insights and decorative statistics. Prefer meaningful dates, school identity, class labels, pending actions and explicit states.
- Use the same type, layout, button and status language across roles. Personalise by task and permission, not by a separate visual theme.
- Use illustrations only when they serve the product identity; do not add generic stock imagery to operational screens. The school-gateway mark is a provisional sign-in motif, **not** an approved final app icon or logo.

## 2. Color and semantic tokens

| Token | Hex | Use |
|---|---|---|
| brand.primary / Mineral Teal | `#225D60` | Wordmark, primary button, focus, selected present mark |
| surface / Pure White | `#FFFFFF` | Main screens, forms and cards |
| brand.accent / Cornflower | `#8196D4` | Thin accents, restrained highlights and decorative details |
| brand.tint / Soft Cornflower | `#E8ECFA` | Selected or informational backgrounds with dark text |
| text.primary | `#202E30` | Body text, headings when not teal |
| text.secondary | `#52666A` | Secondary labels and help |
| field.border | `#718589` | Visible input and control boundaries |
| divider | `#D9E1DF` | Subtle section dividers; not the sole indication of controls |
| error.text / error.background | `#9B2931` / `#FFF1F1` | Invalid, failed, absent (with explicit label and icon) |
| warning.text / warning.background | `#76530A` / `#FFF5DE` | Pending, not recorded, unsent |
| success.text | `#225D60` | Confirmed operation with check and explicit status |

The four brand colors are approved. Supporting neutrals and semantic tokens are proposed from the Stage 2 screen specification; validate before implementation. Cornflower is not a text foreground on white, including large text, and must not be the sole meaningful control border, focus or selected-state indicator. Never communicate status solely through color. Target at least 4.5:1 contrast for normal text, 3:1 for large text and meaningful control boundaries, and check all actual states before release. Calculated token examples: white on Mineral Teal 7.49:1; primary text on white 14.05:1; secondary text on white 6.06:1; field border on white 3.88:1; Cornflower on white only 2.90:1; dark text on Soft Cornflower 11.91:1. These are token calculations, not a rendered accessibility audit. Disabled controls are visually and programmatically distinct.

## 3. Typography

| Role | English | Gujarati | Target sizes / line heights |
|---|---|---|---|
| Display / primary heading | Newsreader regular | Noto Serif Gujarati | 28/34, Gujarati 28/38; sign-in brand may be larger |
| Body | Manrope regular | Noto Sans Gujarati | 16/24, Gujarati 16/25 |
| Secondary / metadata | Manrope regular | Noto Sans Gujarati | 14/20, Gujarati 14/22 |
| Button and field label | Manrope medium/bold | Noto Sans Gujarati medium/bold | 16/24 (Gujarati comfortable shaping/line height) |

Use sentence case and readable weights. Set numerals consistently; do not letter-space Gujarati. Respect dynamic font size and language-specific shaping. Bundle appropriately licensed typefaces or use approved local fallback; no network font dependency for the offline Android experience. The static previews used Lora as a temporary English serif because Newsreader was not available in the preview environment. Newsreader remains the target; verify actual font metrics, contrast, and native Gujarati wording before adoption.

## 4. Layout and interaction system

- Start with a 360 × 800 logical-pixel Android reference, 20px side margins, 12px default gap, comfortable vertical rhythm, and 48px minimum interactive targets. Honor safe-area, navigation/keyboard insets and Android font scaling; use native status bar. Responsive web uses the same tokens with a readable max-width and logical keyboard/focus order.
- At 200% text, stack rows and controls as needed. Do not clip or truncate meaningful text or hide buttons beneath the keyboard. Scroll naturally. Use sticky actions only if they never obscure the last row.
- Standard corners: ~10px fields and primary action, ~8px status and secondary controls. Flat white surfaces, 1px lines, no heavy shadows. Form labels remain visible above inputs.
- Primary: solid Mineral Teal, white text, minimum 48px height; one main action per screen; use an arrow only for meaningful progression.
- Secondary: white background, teal text, visible border where useful. Text links for lower-priority recovery/back actions. Destructive actions must be labeled and confirmed for irreversible consequences.
- For disabled actions, use appropriate disabled state and explain why when needed. Prevent repeated submission while working; restore control on recoverable error. Never show success before the server receipt (or durable local save, explicitly labelled local).
- Rows: relevant title, short metadata/status, and chevron only when actionable. Use filters/search where the workflow requires them, not as filler. Avoid nested cards and horizontal-scroll data tables on mobile.
- Icons support text rather than replacing it. Use one coherent stroke style. Give each control an accessible name, focus indicator, selected/disabled state and meaningful feedback. Verify TalkBack, keyboard control and screen reader announcements.
- Gujarati-first experience, English selectable. Label the language choice; never mix translated labels unpredictably. Dates, counts and class names are data-driven. Gujarati translations require native-reader validation.

## 5. Sign-in — approved Concept B, “The School Gateway”

The welcome surface is a Mineral Teal header with large editorial Bhulku wordmark and a restrained line-art school gateway, a short Cornflower accent at the transition, and a pure white form below. No gradient, school imagery or guessed school/account details. The motif is exploratory and may be refined later without changing the brand direction.

1. **Sign in:** mobile number (+91 display, valid normalised number) and password with persistent labels; show/hide password; allow paste/password manager. Primary “Sign in”; “Forgot password?” and “First time? Start here.” The mockups show the active primary button style; actual empty/invalid fields cannot submit. Do not reveal whether an account exists.
2. **Activation:** verified mobile and one-time expiring paper code from the school, then user chooses and confirms their own password. Staff never see the password. No “send code” or delivery via SMS, WhatsApp or email.
3. **Staff second step:** first setup displays authenticator QR and manual key with accessible instructions, then one six-digit code input. Existing staff factors use the current authenticator code; one input supports paste. Reveal the setup key only to the authorised enrollee during setup. Never log, cache for later display, share or expose credentials, seeds or authorization codes outside their authorised protocol step.
4. **Recovery:** school verifies identity and issues new expiring paper code; end old sessions according to approved security rules. Staff cannot bypass independent verification or restoration rules. No public account lookup.
5. **Security states:** generic failure, busy/progress, throttled with server retry timing, code expired, offline/error, session invalid, membership picker if needed. Preserve the approved replay prevention and interrupted enrollment rules, and HTTPS security design. Do not copy lab-only accommodations into production.
6. **After sign-in:** explicit school/role membership selection only if applicable. Android begins authentication in the authorised browser and returns to the app. Role-specific views only appear after valid session and permissions.

No SMS, WhatsApp or paid message flow in the pilot. Sign-in design approval is not a change to authentication policy, API, emulator scripts or server.

## 6. Role screen patterns

Design the actual approved pilot roles rather than inventing separate role dashboards. Use the same school header and consistent navigation across authenticated views.

### Teacher — Today / Classes / Pending work

- Show assigned class and date and one primary attendance action. Resume an interrupted draft explicitly, with marked/total and remaining count.
- Roster rows: student name/roll with three explicit actions: Present, Absent, Leave. White outline unselected, teal selected present, red-tint selected absent, Soft Cornflower selected leave. No default mark; approved leave is informational until teacher chooses. Require every student marked before sending. No “late” or bulk marking in pilot unless separately approved.
- Separate incomplete draft, locally saved, sending, sent with server receipt, failed/retry, roster conflict (retain marks), and locked/revoked access. Android offline attendance only; preserve unsent encrypted attendance after sign-out. Website offline is backlog.
- Leave queue and decision based on actual authorisation. Attendance-only temporary delegation does not convey leave decision permission.

### Principal — Today / Classes / Pending work

- Use a concise count/progress of recorded classes over actual eligible classes; show missing attendance, pending leave, and relevant actions. Calendar not configured means setup-required, not fabricated zero attendance.
- Class drilldown shows recorded vs not recorded clearly; use actual counts only after receipt. Correction history read-only to authorized role; correction workflow remains blocked until the school policy is decided.
- Explicit temporary attendance grant: teacher, class, dates, reason, confirmation. No blanket or implicit extra permission. Grant does not authorize leave decisions.

### Parent — Attendance / Requests / Account

- One guardian login per student, with multiple linked children permitted for the same login; child selector shows only linked children. Each child view refreshes authorization and clears previous child's records when access changes.
- Today’s committed status, and eligible-day counts only if the server provides them; distinguish not recorded from absent.
- Leave request: date range, optional reason, review and send online; list pending/approved/rejected/withdrawn states. No offline queue for leave. Consent/withdrawal help and verified school-office alternative.
- Second guardian verifies identity at the school office; second login/shared-number selector remain backlog. No message delivery feature.

### School office / delegated administration — Work / Students / Account

- Task-oriented identity checks, student/class records, guardian links, consent records, waiting approval and account recovery; display only assigned permissions. School name/setup, academic year, calendar and staff permission actions only for authorized roles.
- Identity/recovery workflows show recorded checks and independent approval; no self-approval; no paper code before the appropriate approval and execution. First clerk/only-clerk recovery follows approved out-of-band signatory route when required.
- Issue a paper code only through the verified workflow, reveal only when authorised. Never display a real password. A principal or explicitly authorised identity-issue clerk may suspend another non-principal membership immediately with reason and audit, ending the affected membership’s sessions. No same-account/self-suspension or principal suspension via this route. Restoration requires independent verification/approval by separate authorised actors; use the approved out-of-band route where necessary.
- No unapproved administrative authority, fabricated data or cross-school views.

## 7. Required UI states and review gates

Every implemented screen must account for applicable empty, loading, offline, missing permission, validation, retry, rate limit, conflict, server receipt, and large-text states. Use fictional test data only in demos. Never confuse missing data with zero, a local draft with a server-committed record, or independent approval pending with approved.

The five held owner/school decisions remain open: backup level and acceptable loss; support and incident owner; access approval for Bhulku support; late-arrival marking; attendance correction deadline. No policy defaults may be invented in UI.

### Design approval gate
- [ ] Product Owner approves the relevant visual boards and gives separate implementation approval.
- [ ] Compare to the approved Stage 2 v0.4 screen specification, permissions, API and Stage 3 results; resolve contradictions without changing the API silently.
- [ ] Review font choices/licensing, semantic tokens, draft Gujarati wording, and every applicable state before product development.

### Future implementation and merge gate

- [ ] Build reusable tokens/components before screens; minimise unused font weights and assets; no external font dependency. Respect current demo build/size budgets if work is separately authorised there; agree production performance budgets before release.
- [ ] Inspect Gujarati/English screenshots at 360/768/1440 widths and large text, check focus/keyboard/TalkBack, contrast, error states and screen-reader announcements; verify every affected role and security regression with actual browser/device evidence.
- [ ] Measure before/after startup, scrolling, APK or web asset size, and offline resume/sync with reproducible synthetic fixtures. Virtualise long lists only if focus, mark persistence and accessibility remain reliable. No unmeasured performance claims.
- [ ] Keep functional validation and design changes separate; use a reviewed PR, no direct merge. In future stakeholder-visible source changes, update the stakeholder feature catalogue in the same PR, distinguishing planned, pending-PR, merged-source and released APK status.
- [ ] Use synthetic demo records and preserve evidence of approvals, actual PASS/FAIL/NOT RUN status; no claim of WCAG conformance merely from a mockup.

This guideline-only PR is documentation evidence, not a UI implementation, build, APK, security-test or formal Stage 3 result.

## 8. Reference artifacts

The owner’s School Digitalization Library contains these saved visual studies (not bundled into source; file names indicate the reviewed design reference):

- Bhulku-Teacher-UI-Preview.png and Bhulku-Teacher-UI-Concept.html
- Bhulku-Principal-UI-Preview.png
- Bhulku-Parent-UI-Preview.png
- Bhulku-Administration-UI-Preview.png
- Bhulku-Sign-In-Concepts.png (Concept B selected)
- Bhulku-Sign-In-Flow-Preview.png (exploratory Gujarati/activation/MFA walkthrough)
- Bhulku-Approved-Design-Palette.md
- Bhulku-Stage2-Screen-Specification.md, v0.4

This guide is a visual standard for later product work. The boards are static illustrations (teacher HTML is a prototype); the English serif substitute, translated labels, control sizes and layout require full implementation testing. No visual design file implies an approved logo, an expanded pilot, or permission to start product code.

## 9. Living UI change register — required for every UI update

This is the canonical record of visual and interaction decisions. The implementer (ChatGPT, Claude or a human) must update the relevant guideline section and append a register entry in the **same PR** as every UI-affecting change, even for small copy, token, icon, spacing, navigation, locale, accessibility or error-state fixes. If there is no UI impact, state “UI guideline: not applicable” in the PR. Do not silently change an approved visual direction, delete past entries or claim a planned change has shipped.

For each entry record the date, guideline version, affected role/screen/component, before → after and reason, decision/approval reference, PR or commit, status and actual verification evidence (or NOT RUN). Include links to before/after screenshots and bilingual/viewport evidence when applicable, and limitations or follow-up work. Keep approvals, planned designs, PRs, merged source and released APK/website separate. On merge and release, update status with the exact commit or release; never rewrite the historical decision. UI changes that also affect stakeholder-visible behavior must update the feature catalogue in the same PR. Copy this rule and register into the future private product repository when the Product Owner approves that transition; do not modify the Stage 3 lab.

| Date | Guide version | Affected area | Decision / change and reason | Approval / PR | Status and evidence |
|---|---|---|---|---|---|
| 27 Dec 2026 | 1.0 | Brand; teacher, principal, parent, school office; sign-in | Record approved design direction, palette, typography, role previews and selected School Gateway (B) sign-in. Preserve approved pilot requirements. | Product Owner design selection; [PR #56](https://github.com/bhulkusahaj36/School_web_demo/pull/56) | Documentation draft; static previews reviewed; implementation, rendered accessibility and formal tests NOT RUN. |
| 27 Dec 2026 | 1.1 | Design governance and future UI PRs | Require a permanent append-only register and same-PR guideline updates; add repository workflow reminder and PR checklist item. | Product Owner request; [PR #56](https://github.com/bhulkusahaj36/School_web_demo/pull/56) | Documentation-only proposal; no application, API or Stage 3 changes. Runtime tests NOT RUN. |
| 27 Dec 2026 | 1.2 (draft) | Isolated pilot preview: sign-in and four role views | Implement a standalone HTML/CSS/JS preview under `ui-preview/` using the approved palette, gateway motif, shared components, and synthetic in-memory state. Existing demo screens and APK unchanged. No real authentication, messages, storage or server receipt. | Product Owner explicit side-implementation approval; [issue #57](https://github.com/bhulkusahaj36/School_web_demo/issues/57), [draft PR #58](https://github.com/bhulkusahaj36/School_web_demo/pull/58) | Draft PR; 25 local state assertions PASS, 39,539 raw / 11,673 gzip-9 bytes; browser launch unavailable (Chromium binary missing), viewport screenshots, rendered accessibility, legacy baseline and native tests NOT RUN. Fonts use local target/fallback stacks only; Gujarati copy needs native review. |
| 27 Dec 2026 | 1.2 (draft QA checkpoint) | Sign-in, shared controls, teacher roster and role metrics | Large-text controls reflow, heading focus no longer scrolls away, Gujarati metric and roll digits localized, language button label-in-name improved; scoped browser selectors and broadened visual coverage across primary and secondary states. Reuse existing public PR browser CI with synthetic offline screenshots. | Product Owner QA continuation; [draft PR #58](https://github.com/bhulkusahaj36/School_web_demo/pull/58) | Local state assertions 25 PASS; 40,090 raw / 11,821 gzip-9 bytes; actual browser QA awaiting CI; native, screen-reader and Gujarati copy review NOT RUN. |

| 27 Dec 2026 | 1.2 (draft rendered QA) | All four role patterns and sign-in flows | Browser test completed on both locales and three widths, including large text. Sample visual inspection found Gujarati navigation labels splitting at 200% text despite passing overflow checks. | [Draft PR #58](https://github.com/bhulkusahaj36/School_web_demo/pull/58) | [Browser QA](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52066806036): 553 assertions PASS, 139 screenshots ([artifact](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52066806036/artifacts/17959071799), expires after 7 days), 0 HTTP(S) requests, 0 JavaScript page errors. Gujarati Noto Sans and Serif fonts matched. [Legacy Android CI](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52066805583): PASS (existing APK build and legacy native/browser tests, not the preview). Tested source `388ef76`. Physical-device preview, screen-reader, Gujarati language review NOT RUN. |
| 27 Dec 2026 | 1.2 (draft refinement) | Navigation at large text | Let mobile nav controls wrap by their intrinsic content and retain whole words; add a 200% navigation-specific check. | [Draft PR #58](https://github.com/bhulkusahaj36/School_web_demo/pull/58) | Local state assertions 25/25 PASS; 40,277 raw / 11,882 gzip-9 bytes. Re-run browser and visual check pending. |
| 27 Dec 2026 | 1.2 (merged preview) | Isolated four-role and sign-in preview | Product Owner approved the completed preview; final large-text refinement verified. | [PR #58](https://github.com/bhulkusahaj36/School_web_demo/pull/58), merge `cd11b2f` | Final [School PR quality](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52067371236) and [Android demo CI](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52067371184) PASS on `131f7ae`; 625 browser assertions, 139 screenshots. Separate preview only, not APK integration. |
| 27 Dec 2026 | 1.3 (Android draft) | Existing six-role Android demo | Apply white surfaces, Mineral Teal, Cornflower selection, flatter controls and local typography through the Android profile stylesheet. Retain role routing, school picker, existing art, underlying behaviors and website. | [Issue #59](https://github.com/bhulkusahaj36/School_web_demo/issues/59), owner-approved integration draft | Packaging 4/4 PASS; JS syntax PASS; generated CSS 49,467 bytes (previously 49,540); profile browser and native checks NOT RUN locally. No released APK. |
| 27 Dec 2026 | 1.3 (merged) | Android six-role visual foundation | Owner approved PR #60 after CI. | [PR #60](https://github.com/bhulkusahaj36/School_web_demo/pull/60), merge `9d72885` | [Android CI](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52092372861) and [PR quality](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52092372936) PASS; 36/36 role views; 3 required native cases; debug APK built. Independent screenshot and physical-device acceptance NOT RUN; not an owner-signed release. |
| 27 Dec 2026 | 1.4 (draft) | Native Android system bars and recovery UI | Replace cream shell and old theme accent with shared white, Mineral Teal and ink resources. Keep transparent API 30+ system bars, dark icons, existing safe insets and Back dispatch; no duplicate navigation. Match recovery text and Retry button. | [Issue #61](https://github.com/bhulkusahaj36/School_web_demo/issues/61) | Native, browser and APK CI and whole-display screenshot pending; older Android branch and physical device NOT RUN. No released APK. |
| 27 Dec 2026 | 1.4 (compatibility fix) | Native startup navigation bar | API 26 starts with teal behind the system's light navigation icons; API 27+ uses white and dark icons via a qualified theme. Activity still applies white/dark icons on API 26. Keep minSdk 26. | [PR #62](https://github.com/bhulkusahaj36/School_web_demo/pull/62) | Earlier Android CI failed lint (API 27-only theme attribute in base); native and browser jobs passed. Corrected resource qualifier; fresh CI pending. |
| 27 Dec 2026 | 1.4 (merged) | Native window and error recovery UI | API compatibility corrected; director authorised merge once green. | [PR #62](https://github.com/bhulkusahaj36/School_web_demo/pull/62), merge `0698a0b` | [Android CI](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52095985084) and [PR quality](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52095985092) PASS on `bd5eb80`; native & APK verified. Older API/physical acceptance and independent screenshot inspection NOT RUN. |
| 27 Dec 2026 | 1.5 (teacher draft) | Today and attendance | Replace heavy cards with daybook rows; white attendance summaries with semantic edge accents, readable names, time-column emphasis and current period accent. Existing routes, labels, record logic, offline mode and other role screens unchanged. | [Issue #63](https://github.com/bhulkusahaj36/School_web_demo/issues/63) | Browser, APK and native CI pending; bilingual 360/768/1440 and 320 at 200% targeted geometry checks/screenshots added. No release. |
| 27 Dec 2026 | 1.5 (draft layout correction) | Teacher attendance roster | Standard-width touch-target geometry failed in first CI; 320 enlarged grid passed. Use the same two-line name/mark layout at all widths, without changing status controls or relaxing size checks. Add non-identifying rectangle diagnostics for any failure. | [PR #64](https://github.com/bhulkusahaj36/School_web_demo/pull/64) | Initial APK, native emulator and School PR quality PASS; Android browser job FAIL for target geometry. Fresh CI pending. |

| 27 Dec 2026 | 1.5 (draft selector correction) | Teacher attendance | CI measured undersized controls; the campus marker is route-dependent. Scope the entire roster layout and 48px touch targets to the stable Android teacher role instead. No assertion changes. | [PR #64](https://github.com/bhulkusahaj36/School_web_demo/pull/64); owner approved UI completion | Prior Android browser CI FAIL; CSS compacted 49,618 bytes / 50,000, fresh CI pending. No APK release. |

| 27 Dec 2026 | 1.5 (merged) | Teacher daybook and attendance | Role-scoped selector correction validated and owner authorised merge. | [PR #64](https://github.com/bhulkusahaj36/School_web_demo/pull/64), merge `8bcbf98` | [School quality](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52132504104) and [Android CI](https://github.com/bhulkusahaj36/School_web_demo/actions/runs/52132504101) PASS on `54ed828`. English and Gujarati 360px screenshots inspected; debug APK built, not distributed as a release. |
| 27 Dec 2026 | 1.6 (draft) | Principal, parent, student, trustee, clerk and demo entry | White keylined priority metrics, separated timetable and attendance status, aligned financial figures, wrapping office search actions and dark Mineral Teal School Gateway copy panel paired with local artwork. Remove obsolete head decoration rules; retain all existing roles and routes. | [Issue #65](https://github.com/bhulkusahaj36/School_web_demo/issues/65), owner approval for complete UI | Source checks pending remote CI; 48,507 bytes via local compactor; browser and APK/native not yet validated on this candidate. No credential collection or production sign-in; isolated Concept B preview remains reference. |

| 27 Dec 2026 | 1.6 (draft contrast correction) | School Gateway heading | First Android browser CI proved a later heading color overrode the intended white on teal. Correct the final cascade declaration, without weakening contrast assertion. | [PR #66](https://github.com/bhulkusahaj36/School_web_demo/pull/66) | First School PR quality, APK and native emulator PASS; Android profile smoke FAIL. Fresh CI pending. |


| 28 Dec 2026 | 1.6 (merged) | All remaining role workspaces and demo entry | PR #66 merged at `00afe76` after both final quality workflows passed. | [PR #66](https://github.com/bhulkusahaj36/School_web_demo/pull/66) | Debug APK only; physical device and TalkBack acceptance not yet run. |
| 28 Dec 2026 | 1.7 (candidate) | Android launcher, role chooser and member header | Approved gateway/book/sapling logo, white adaptive background, safe inset, single local WebP source. Retain the school identity separately. | Brand integration | New packaging and browser checks; CI pending. |

**Brand architecture:** Bhulku (main school app), Bhulku Campus (administration), Bhulku Connect (parent–school communication), Bhulku Insights (analytics), Bhulku Learn (digital learning), Bhulku One (enterprise platform). Tagline: **Growing together**. These are approved brand names, not claims of released products. Production sign-in is a separate implementation after the Stage 3 gate.
