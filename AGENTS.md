# AI development workflow

## Keep work focused

- Start from the current issue or approved plan. Change only the files required for that task.
- Inspect the relevant files and their callers before editing; avoid dumping or rereading the whole repository.
- Ask the coordinator for a short task brief: goal, scope, acceptance checks, dependencies, and checkpoint.
- Delegate only independent work that benefits from parallel review. Avoid multiple agents rereading or editing the same files.
- Prefer concise status updates with the checkpoint SHA, completed work, next action, and any blocker.
- Save a small, reviewable checkpoint after each meaningful milestone; submit code through a pull request.
- Do not repeat test suites that already passed for the same commit. Run focused checks after a change and full CI before requesting merge.
- Keep generated outputs, logs, emulator images, and local build products out of Git unless explicitly needed as source assets.
- Summarize findings instead of copying long files or logs; include paths, relevant line numbers, error excerpts, and command results.

## Model selection

The coordinator may choose an available model suited to the task when the environment supports model selection: use a fast, economical model for routine summaries and mechanical edits; use a stronger reasoning model for architecture, security, debugging, and complex reviews. Preserve task context and verification requirements when switching. If model selection is unavailable, continue with the assigned model and keep the task bounded.

## Verification and safety

- Verify the exact GitHub branch and commit before opening or updating a pull request.
- Never merge, publish, change production data, or discard user work without explicit authorization.
- Report what was and was not verified; do not claim local-device or production behavior from CI alone.
