# Bhulku enterprise roadmap — approved direction

## Product and scope

Bhulku is the Android product brand; Anandvan remains the original fictional school. The approved Illustrated Campus theme, Gujarati/English accessibility, and six user roles remain core differentiators. The goal is a school operations platform that can serve individual schools, educational trusts, and school networks. The existing website is intentionally out of scope.

## v0.6.0 — enterprise foundation (this PR)

* Multiple independent fictional school workspaces, explicit campus selection, visible active school context, and a deliberate return to role selection on school switch.
* Each workspace uses its own demo data/preferences and branding metadata; preserve Anandvan's existing legacy local data on update. No real school/student records, backend, new Android permissions, cloud, sign-in, payments, or subscription processing.
* Improved bilingual onboarding, active academic year context, school-specific demo names, and existing role workflows. The year indicator is not a historical data selector. Preserve six roles and role restrictions, device-only data, and Concept C.
* Keep the verified v0.5.0 app ID and package compatibility. New debug APK and review screenshots after regression and native emulator gates. Logo design is original and integrated only after core enhancement review.

**Important:** independent local storage namespaces are a demo safeguard, not security isolation between real tenants. Profiles use fictional seeded records; matching synthetic IDs may exist in distinct workspaces. The chooser intentionally offers all six roles. No identity claims, real payment verification, or production authorization are implied.

## Future gated phases

| Phase | Product goal | Exit criteria before advancing |
| --- | --- | --- |
| 0.7–0.8 | Connected platform | Approved architecture, real identity/authorization, tenant-aware storage and APIs, offline sync conflict rules, protected backups and incident procedures; independently tested tenant isolation. |
| 0.9 | Controlled commercial pilot | School onboarding and import/export, accessibility and useability validation, support ownership, school agreements and privacy/security review, measured uptime/latency, subscription experiments after approvals. |
| 1.0 | Commercial launch | Production signing/release governance, tested recovery, monitoring, customer support, retention and deletion controls, independent security assessment, authorized data processing, controlled rollout and feedback. |

Possible commercial packages: Basic (small schools), Professional (larger schools), Enterprise (trusts/school networks). Pricing, contract obligations, infrastructure vendor, legal requirements, data retention and real student data strategy are decisions for later owner approval and pilot evidence, not features in this demo. No guarantees of scale or commercial performance are made.

## Team responsibilities

- UX/design: coherent school context, bilingual onboarding, accessible role actions, brand identity.
- Frontend: campus-aware Android views and existing role workflows.
- Backend architecture: scoped synthetic storage, versioned migration, future server authorization and sync architecture design (no cloud implementation now).
- Security: deny invalid workspace/role transitions, no new device/network privileges; production threat model later.
- Testing: browser regressions, per-campus persistence and role selection, native emulator, small screens and previews.
- Performance: explicit asset/package budgets and before/after measurement.
- Coordinator: incremental checkpoints, CI evidence, draft PR for human review. No automatic merge or deployment.

## Engineering quality gates

Maintain existing website and Android regression coverage; add multi-school switching and isolation checks. Keep the generated HTML, compressed font, image assets and APK within CI limits; check exact package contents and no INTERNET permission. Test Android native startup and reload. Preserve legacy default school data and restrict campus IDs to the fixed list. Verify both languages and narrow layouts. Real-world startup, uptime, concurrent users and production tenancy are future measured acceptance targets, not established by this offline demo.
