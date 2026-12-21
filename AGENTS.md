# School Digitalization — Anandvan AI development team

The human director owns product decisions, merge approval and production changes. This is a fictional, Gujarati-first, static one-file school demo, not a real student information system (README.md; docs/00-plan.md).

## Work protocol

- Start with the issue, current main SHA and existing PRs; ask the human if scope conflicts with the decisions log. Consult docs/ai-development-workflow.md for the role roster and first sprint.
- Coordinator delegates independent exploration/review tasks to the relevant school-design, school-frontend, school-backend, school-security, school-testing and school-performance specialists. Wait for all assigned results. For cross-cutting work, consult all six. If subagents are unavailable, disclose that and do not pretend independent review occurred.
- One issue, one branch from current main (agent/<role>/<issue>-short-name), one accountable implementer; separate worktrees for parallel changes, or serialize shared paths. Reviewers stay read-only. Coordinator reconciles findings, takes care of commits and opens the draft PR. Never commit/push directly to main or approve your own work.
- Edit build/parts/ sources, not generated index.html. For dictionary changes edit build/i18n-en.json, run python3 build/i18n-gen.py, then sh build/parts/build.sh. Commit affected generated artifacts with their sources. Preserve build/build.ps1 compatibility.
- Keep sample data synthetic, Gujarati-first bilingual experience, 360px-first seven website roles and six Android roles (no visitor access in Android), offline/file:// deployment, demo labels, role isolation and the approved design. No real data, services, credentials, payment/SMS integrations or new backend unless the human explicitly changes the brief.
- Run the baseline CI commands and scoped QA from docs/ai-development-workflow.md. Independently verify any failing or skipped checks; report them honestly. Build and browser smoke checks must pass; for Android changes also require the Android profile, APK and native emulator gates; broader relevant suites and evidence are required before merge.
- For visual changes include screenshots at 360/768/1440 and both languages; for sensitive changes include security and QA findings; performance changes include before/after measurements. Never publish personal data.
- Maintain the stakeholder-facing [Bhulku feature catalogue](android/docs/feature-catalogue.md) in the same PR for changes to app features, behavior, roles, privacy, or releases; distinguish available APK features, merged source, pending PRs and plans. Update the change register and reviewed date; reconcile delivery status on approved merge and APK handover. For no stakeholder-visible changes, state that in the PR checklist.
- Open pull requests against main using .github/pull_request_template.md. A human reviews and merges after checks and blocker resolution. Do not auto-merge, deploy, or change branch protection/settings.
