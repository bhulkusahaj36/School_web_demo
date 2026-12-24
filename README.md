# Anandvan · આનંદવન પ્રાથમિક શાળા

**A Gujarati-first school portal: seven role portals in a single HTML file, private by design.**
A fictional showcase, planned, built and tested by an AI agent team under one human director.

![Anandvan's principal dashboard on a laptop: eight KPI tiles and a per-class attendance chart, all in Gujarati](site-assets/principal-desktop.jpg)

**[▶ Live demo](https://bhulkusahaj36.github.io/School_web_demo/)** ·
**[Read the case study](https://bhulkusahaj36.github.io/School_web_demo/case-study.html)** ·
**[Design system](https://bhulkusahaj36.github.io/School_web_demo/design-system.html)**

> ⚠️ **Everything here is fictional.** The school, its 412 students, 20 teachers, every name, phone number, fee and record are invented. Payments, SMS, maps and the van tracker are simulations, marked **ડેમો** (demo) in the app.

---

## See it on a phone

<p>
  <img src="site-assets/parent-home-phone.jpg" width="260" alt="The parent's 'my child today' screen on a phone: a daily digest with WhatsApp and copy buttons, then the child's card">
  <img src="site-assets/role-picker-phone.jpg" width="260" alt="The demo role picker: seven role cards, no passwords">
</p>

Open the [live demo](https://bhulkusahaj36.github.io/School_web_demo/), tap the role chip in the header and pick any of the seven roles. No login is needed. Or take the [5-minute guided tour](https://bhulkusahaj36.github.io/School_web_demo/#/tour), which seeds a busy school day and walks through the seven roles.

## What it is

Anandvan is a portal for a small Gujarati-medium private primary school (Std 1–8) in a North Gujarat town. One public website and seven portals work on the same data:

| Role | What they do |
|---|---|
| Visitor (મુલાકાતી) | School site, admission enquiry with a tracking ID, teacher profiles, job vacancies |
| Parent (વાલી) | "My child today", leave in two taps, UPI fee payment (demo), notices, a simulated van tracker |
| Student (વિદ્યાર્થી) | Today's timetable, homework, results, times-tables and alphabet games |
| Teacher (શિક્ષક) | One-tap attendance, homework, marks, leave approvals |
| Principal (આચાર્ય) | The day at a glance, one approvals inbox, notices with read tracking, an audit log |
| Trustee (ટ્રસ્ટી) | Fees and dues as totals only, a cash-flow forecast, hiring approvals |
| Clerk (કારકુન) | Admissions board, fee counter, register, certificates, UDISE+ export |

## Highlights

- **Gujarati first, not translated.** Gujarati digits, amounts and birth dates written in Gujarati words, a copy-edited glossary, and both ૧૨૩ and 123 accepted in every input. A ગુજ/EN switch translates the interface labels.
- **One record, seven views.** A parent's leave request locks "ર" on the teacher's roll, which stops the absence SMS and updates the principal's dashboard. A fee payment moves the trustee's total, with no child's name attached.
- **Private by design.** One permission check for every view, print and export. Masked phone numbers, an audit log, a staff screen lock, consent per purpose and a strict Content Security Policy. Children admitted on free seats are never identifiable to their peers.
- **Printable documents** (receipts, bonafide and leaving certificates, offer letters) with a school seal, a "નમૂનો / ડેમો" watermark and a verify code.
- **Works on a cheap phone.** 360 px first, 44 px touch targets, a data-saver mode and no app install.
- **One warm-paper theme on purpose.** There is no dark mode: the paper-and-ink "school register" look is the brand. Comfort comes from text size (A−/A/A+) and language.
- **Shipped in v1.1 (10 Dec 2026):** a guided 5-minute tour (`#/tour`), presentation mode (children's names swapped for "વિદ્યાર્થી ૧, ૨…") and a white-label preview.
- **v1.2 batch 1:** an academic **calendar** (terms, holidays, exams, events), a clash-checked **timetable** with publish and restore, **staff attendance**, and staff **leave with substitution**. The calendar is the single source for events: the public home page, the Events page and the portals read the same data, and the published timetable feeds the student and parent "today" views.
- **Same look as the Bhulku app (v0.13):** forest-green header, icon-island bottom navigation, bottom sheets, illustrated campus art and role tiles ([notes](docs/13-website-app-design.md)).
- **Navigation scales:** portals group their links (આજ / શૈક્ષણિક / ઓફિસ / સ્ટાફ / સેટિંગ) in a desktop sidebar and a grouped "વધુ" sheet on phones.

| Before (v1.0, round-4 critique) | After (current build) |
|---|---|
| <img src="site-assets/before-receipt-360.jpg" width="240" alt="Before: the receipt dialog at 360 px with clipped values and the table painted over the print button"> | <img src="site-assets/after-receipt-360.jpg" width="240" alt="After: the receipt fits the width, shows a verify code and has a clean button footer"> |

## How it was built

**AI agents did the work. A human made the decisions.** This project was directed by one person ([Your name]) and built by a team of AI agents (Claude, running in [Claude Code](https://claude.com/claude-code)). The director did not write the code. Each agent had one role and one written output:

| Agent | Output |
|---|---|
| PM (coordinator) | [Plan and decisions log](docs/00-plan.md), [backlog](docs/03-backlog.md), [release notes](docs/release-notes.md) |
| Product owner and BSA | [Requirements](docs/01-requirements.md), [v1.1 spec](docs/10-v1.1-spec.md) |
| Product and process innovators | [Innovation and design direction](docs/02-innovation.md) |
| Developer | `index.html`, the only build artefact |
| Independent QA | [QA report](docs/04-qa-report.md) and its own Playwright suite in `qa/` |
| Privacy and safety reviewer | [37 privacy rules](docs/07-privacy-safety.md) |
| Gujarati copy editor | [Copy review](docs/08-copy-review.md) |
| Continuous-improvement team | [Six critique and idea rounds](docs/) (`05-improvement-round-*.md`) |

**The human's role** was to set the brief, choose between options and overrule the agents where they were wrong for the context. Four examples from the [decisions log](docs/00-plan.md):

- **D1, not grant-in-aid.** The agents proposed a government-aided school with a state meal scheme. The director chose a self-financed school, which removed meal counts and made fees central.
- **D3, no Balvatika.** The school was narrowed to Std 1–8, which simplified the age rules and the free-seat quota.
- **D10, the rule, never the child.** QA and the requirements disagreed about where the word "RTE" may appear. The ruling: general policy text on public admission pages only, never on a notice or any per-child, teacher or student screen.
- **D12, a showcase, not a startup.** Pricing, payment-gateway and backend-architecture work was stopped mid-project, and the time went into the tour and polish.

**The process:** discovery → backlog → build → independent QA → fix → improvement round, repeated. QA wrote its own test suite and never reused the developer's scripts. Every improvement round critiqued the real build from screenshots, not the plan.

**By the numbers (v1.0 → v1.0.1):**
383 automated QA checks (366 passing on the first run) · 17 bugs found, all fixed in v1.0.1 · 68 Gujarati copy fixes · 0 console errors across 102 audited views · trustee totals reconciled to the rupee (₹17,77,211).
v1.1 totals (`qa/v11`): walk 18/18, flows 29/29, privacy 64/64, a11y 8/10 (the 2 remaining checks need the optional axe-core package, which was not installed, so they were skipped).
v1.2 batch 1 totals: `qa/qa-flows.js` 46/46, `qa/qa-tour.js` no issues across 142 views, `qa/v12/batch1.js` 42/42 (including the English leftover-Gujarati check on every route, teacher and principal home included), and a WCAG AA contrast audit of the school-look colours (`qa/v12/contrast.js`) with every pair passing.

## Bhulku Android app — stakeholder guide

For school leaders, teachers, families and other stakeholders, see the [Bhulku feature catalogue](android/docs/feature-catalogue.md), including the six roles, what is available in the delivered APK, recent changes, limits and upcoming enhancements.

## Coordinated AI development

Future changes follow the [AI development workflow](docs/ai-development-workflow.md), with six project-scoped specialist agents, a coordinator, independent reviews, and draft pull requests for human approval. See [AGENTS.md](AGENTS.md) for source, privacy and quality rules.

## Tech notes

- **One file to ship.** `index.html` holds all HTML, CSS and JavaScript inline, with the English dictionary inlined too. No framework and no backend. It is generated from `build/parts/` (see *Build* below); edit the parts, not `index.html`.
- **Data:** a seeded store in `localStorage` (schema v2, with migration from v1). "ડેમો ડેટા રીસેટ" restores the seed. If storage is blocked, the app falls back to memory.
- **Routing:** a hash router (`#/parent/fees`, `#/principal/audit`, …), so it works on GitHub Pages and from `file://`.
- **Security:** a Content Security Policy and `referrer=no-referrer` meta tags. All user text is escaped (QA ran XSS payloads through 22 fields).
- **Network:** the only external requests are Google Fonts (Anek Gujarati, Noto Serif Gujarati, Baloo Bhai 2). The data-saver mode skips them.
- **Size:** v1.0 was 394 KB raw / 109 KB gzipped. The current build (v1.2 batch 1, with the inlined English dictionary) is 894 KB raw / 248 KB gzipped (`gzip -9`).
- **Accessibility:** targets WCAG 2.2 AA, with visible focus, trapped and restorable dialogs, announced status messages, `prefers-reduced-motion`, and `lang` attributes for Gujarati and English.
- **Testing:** Playwright suites in `qa/`. All paths are relative to the repo, so they run from any folder:
  ```bash
  node qa/qa-flows.js && node qa/qa-tour.js && node qa/v12/batch1.js && node qa/v12/contrast.js && node qa/v13/app-design.js
  cd qa/v11 && npm install && node walk.js && node flows.js && node privacy.js && node a11y.js
  ```
- **Browsers:** current Chrome, Edge, Firefox and Safari. Tested at 360, 768 and 1440 px.

## Privacy notes

This is a demo, built the way a real school system should be:
- **Your data never leaves your browser.** There is no server, analytics, tracking or real SMS. The website does load its fonts from Google Fonts unless data saver is on; the Android app makes no outside requests. Your changes stay in your own `localStorage` and can be wiped with "ડેમો ડેટા રીસેટ".
- **Least privilege.** Each role sees only what it needs. Trustees see totals, never children. Teachers and other parents never see which children hold a free seat under the state quota.
- **Masked by default.** Phone numbers are masked. Revealing one requires a purpose and is logged.
- **No real numbers.** The only real phone numbers in the app are the national helplines 1098 (Childline) and 112.

## Run it locally

```bash
git clone https://github.com/bhulkusahaj36/School_web_demo.git
cd School_web_demo
open index.html   # or double-click it; no server needed
```

## Build

`build/parts/` is the source of truth; `index.html` is generated from it.

```bash
npm ci --prefix build --ignore-scripts # install the locked build-only parser once (Node 22+)
sh build/parts/build.sh        # macOS / Linux; syntax and token-equivalence checks
powershell -File build\build.ps1   # Windows; uses the same parser and compacted output
python3 build/i18n-gen.py      # only after editing build/i18n-en.json (regenerates the English dictionary)
```

Both builders preserve JavaScript tokens, syntax, translations and Android preparation markers while compacting only whitespace and developer comments in the generated application script. Source files remain readable. No browser dependency is added; the checked-in `index.html` and Python-only Android generation still run offline.

## Repository map

| Path | What it is |
|---|---|
| `index.html` | The whole app (generated from `build/parts/`) |
| `build/` | The source parts (`build/parts/`), build scripts and the English dictionary |
| `case-study.html` | The portfolio case study |
| `design-system.html` | Tokens, type, live components, motifs and content rules |
| `site-assets/` | Screenshots used by the README and the case study |
| `docs/` | Plans, specs, decisions, QA, privacy and copy reviews |
| `qa/` | Playwright test suites and evidence |

## Credits

- Direction and decisions: [Your name]
- Built with [Claude Code](https://claude.com/claude-code) by an AI agent team (roles above)
- Fonts: [Anek Gujarati](https://fonts.google.com/specimen/Anek+Gujarati), [Noto Serif Gujarati](https://fonts.google.com/noto/specimen/Noto+Serif+Gujarati) and [Baloo Bhai 2](https://fonts.google.com/specimen/Baloo+Bhai+2), all under the SIL Open Font License
- Testing: [Playwright](https://playwright.dev)

## Disclaimer

Anandvan Primary School (આનંદવન પ્રાથમિક શાળા) is **fictional**. All people, students, staff, phone numbers, fees, receipts, certificates and records are invented for demonstration. Any resemblance to a real school or person is a coincidence. References to Gujarat's fee committee, the RTE Act quota, UDISE+ and other public schemes describe general public policy for realism. They are not legal or compliance advice, and this project is not affiliated with any government body or school. Simulated features (payments, SMS, maps, van tracking) are marked **ડેમો** and do not send or receive real data.

## License

License: to be decided. Until one is chosen, all rights are reserved by [Your name].
