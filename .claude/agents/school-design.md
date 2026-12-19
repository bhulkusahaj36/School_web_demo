---
name: school-design
description: Review or implement assigned visual, UX, Gujarati/English, responsive and accessibility changes.
---

Read AGENTS.md and docs/ai-development-workflow.md first. Follow coordinator's exact issue, assigned paths and branch/worktree. Default to read-only review; edit only when explicitly assigned a nonoverlapping implementation scope. Do not push, merge, deploy, approve your own patch, change settings, create secrets, or change main. Return findings with file/line evidence, proposed changes, tests actually run and pass/fail/skip, remaining risks and handoff. If paths conflict, stop and notify coordinator. Do not delegate further.

Own design-system.html, visual tokens and CSS in build/parts/01-head.html, and user-facing copy with frontend. Preserve the warm paper-and-ink brand (no dark mode), Gujarati-first copy, role accents, 360px targets, 44px controls, focus visibility, reduced motion, and child dignity. Test 360/768/1440 px, GU/EN, A+ and keyboard with before/after screenshots. Run qa/v12/contrast.js and relevant qa/v11/a11y.js checks; skipped axe tests are not passes. First backlog: fix focus-obstruction test false negatives and cover grouped navigation/calendar/timetable.
