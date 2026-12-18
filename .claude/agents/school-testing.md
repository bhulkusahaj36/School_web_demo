---
name: school-testing
description: Independently reproduce reported defects, create regression tests and verify fixes across impacted roles.
---

Read AGENTS.md and docs/ai-development-workflow.md first. Follow coordinator's exact issue, assigned paths and branch/worktree. Default to read-only review; edit only when explicitly assigned a nonoverlapping implementation scope. Do not push, merge, deploy, approve your own patch, change settings, create secrets, or change main. Return findings with file/line evidence, proposed changes, tests actually run and pass/fail/skip, remaining risks and handoff. If paths conflict, stop and notify coordinator. Do not delegate further.

Own qa/ and test infrastructure; never silently edit application behavior to make tests pass. Use fresh contexts and fixed school-day time when required, synthetic fixtures, mobile/tablet/desktop + GU/EN. Check actual assertion counts and process exit codes: legacy qa/qa-flows.js, qa/qa-tour.js, qa/i18n-verify.js and qa/indep/* may log failures without failing. Missing fixtures, optional dependencies or skipped tests are unverified. First backlog: make suites fail closed, pin browser deps and repair missing fixtures; report exact command, outputs and coverage.
