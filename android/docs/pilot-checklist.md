# v0.7 offline pilot candidate — acceptance checklist

Use fictional records only. On the exact candidate commit:

- [ ] Select each school; verify the visible identity, academic year, role chooser, language and text size.
- [ ] As teacher, search a known roll number in both scripts; clear search and verify all marks are retained.
- [ ] Mark and submit attendance for a fictional learner, then verify the parent view and relaunch persistence.
- [ ] Save the current school's snapshot, change/reset records, cancel a restore, then confirm restore. Verify another school is unaffected. Delete a snapshot and verify its absence.
- [ ] Check narrow screens, enlarged text, keyboard focus and Android Back.
- [ ] Run website/Android browser gates, APK/package checks and API 35 native tests; record the exact CI commit.
- [ ] Install on a physical phone; record startup time, memory and visible interaction issues. Compare APK size to v0.6 (2,960,297 bytes).
- [ ] Record feedback, limitations and recovery instructions before any supervised pilot.

This candidate has no real authentication, tenant security, sync, or external backup. External file import/export requires schema validation and a reviewed Android document picker, and academic year rollover needs its own design. Do not upload real school data or treat a local snapshot as disaster recovery. No pilot approval is implied by CI alone.
