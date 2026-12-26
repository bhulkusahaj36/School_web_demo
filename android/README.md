# Bhulku – offline Android demo

This is an offline Android companion to the fictional Gujarati-first school portal.
It has six demo roles: Parent, Student, Teacher, Principal, Trustee, and Clerk.
Public visitor pages remain on the website, not in this app.

**For school leaders, teachers, families and other stakeholders:** read the [Bhulku feature catalogue](docs/feature-catalogue.md) for plain-language capabilities, release status, limits and planned enhancements.

## App identity and signing

From v0.9.0 the application ID is `in.bhulku.app` (earlier builds used
`com.anandvan.schooldemo`). Android treats it as a different app: it installs
beside the old one and does not carry over its demo data. The ID must not change
again after the app is published. Signed builds use a key that only the owner
holds; see [release signing](docs/release-signing.md).

## Build (debug)

Prerequisites: JDK 17, Android SDK platform 36, SDK build tools, Python 3, and an
Android System WebView 80 or newer on devices (Android 8.0/API 26 or newer).
Older WebViews show a request to update. `npm test --prefix build` rejects
syntax and functions that WebView 80 does not have.
From the repository root:

```sh
cd android
./gradlew --no-daemon :app:lintDebug :app:testDebugUnitTest :app:assembleDebug
```

Windows: use `gradlew.bat` and set `PYTHON=python` if needed.
The APK is at `android/app/build/outputs/apk/debug/app-debug.apk`.

The build generates an Android-only HTML profile from the checked-in website
`index.html` and a local `profile.css` from `android/web/profile.css` into the app
build directory; do not edit or commit generated assets. The stylesheet is loaded
after the shared styles, at the same asset root as the HTML so local art and font
URLs stay unchanged. The app permits only this exact stylesheet request as a
subresource (not navigation); a required asset failure offers native recovery.
Update the shared website source and rebuild its HTML separately before repackaging.
The Python-only generation remains independent of Node, npm and network access.

### Android portal size headroom

The approved profile stylesheet is now packaged separately, without redesign or a
new dependency. Measurements using main `97d9a1f` as the baseline:

| Generated portal text/assets | Before | After |
| --- | ---: | ---: |
| HTML bytes | 999,756 | 957,278 |
| Separate profile CSS bytes | — | 42,583 |
| Combined HTML/CSS raw bytes | 999,756 | 999,861 |
| Combined HTML/CSS gzip-9 bytes (individual sums) | 272,076 | 271,524 |
| Total uncompressed generated assets | 1,387,098 | 1,387,203 |
| Remaining HTML budget | 244 | 42,722 |

This is HTML headroom, not a smaller uncompressed bundle or measured startup
improvement. All existing gates remain: generated HTML at most 1,000,000 bytes,
WOFF2 at most 300,000 bytes, total artwork at most 250,000 bytes
(individual 85,000/100,000/100,000), total generated assets at most 2 MiB and
APK at most 5 MiB. The stylesheet has a new 50,000-byte limit and the combined
HTML/CSS gzip-9 sum must remain within 300 KiB. The exact APK asset manifest
includes only the required HTML, CSS, font and license, and three WebP images.
Run `python3 android/qa/prepare-portal-test.py` to verify determinism, the local
manifest, budget and stylesheet failure cases before Android browser and
native-device checks.

## Scope and security

This is a demo, not a production school information system. No real student
records, passwords, payment processing, cloud synchronization, or production
identity service. Demo data changes are stored on the device. The Android
wrapper restricts loading to local packaged assets and has no internet
permission or native JavaScript bridge. Use an updated WebView for this demo.
Debug APKs are for testing. A signed APK can be built by hand for demonstrations;
neither is a Play Store release.

Gradle wrapper 8.13 comes from the official Gradle release and uses the
published distribution SHA-256. Bundled Noto Sans Gujarati is distributed under
SIL Open Font License 1.1 (see web/fonts/OFL.txt). Its upstream blob is
3c760c2d69bf49c43d6fa2a0bed24c1b59263b43 in google/fonts, SHA-256
9901d8552f1dd5d2c50dbd4caa6f6e174e74e8264f06594ab259ae6e7b1ac428.

## Backlog (not part of Phase 1)

Native screens, real identity and backend services, push notifications, online
sync, native document sharing/printing, physical-device acceptance
and Play Store publication require separate review and approval.

## v0.2.0 enhancement

The bundled variable Noto Sans Gujarati is packaged in WOFF2 (248,168 bytes,
63% smaller than the 672,904-byte TTF), preserving all glyphs, Unicode mapping
and variation axes. The original licensed TTF stays in source only.
To regenerate, run `python3 android/tools/compress_font.py` from the repo root
with fontTools 4.57.0 and Brotli 1.1.0; the app build uses the committed output.
CI budgets: WOFF2 at most 300 KB, generated HTML at most 1 MB and debug APK
at most 5 MiB. These are size gates, not claims about measured phone startup speed.
CI also emits screenshots of the successful Android profile for review.

The APK is debug-signed. If a prior debug APK was signed by a different CI
runner, Android may require uninstalling it before installing this version
(which deletes its fictional demo data).

## v0.3.0 graphics refresh

Original fictional school artwork, generated for this project using the
built-in image generator: a tactile miniature cream-and-terracotta primary
school, green courtyard tree, books and school bell in soft warm light.
No real campus photography, people, logos or text. Optimized offline WebP
(768 × 512, 46,470 bytes); source asset: `web/art/school-welcome.webp`.
The app packages only that approved local artwork, with a CI cap of 85 KB.
The existing role-specific illustrations, graphic surfaces and icons remain
local and retain their original functionality. Website remains unchanged.

## v0.4.0 UI and design refresh

Android-only forest-green welcome with clearer role tiles, role-first app bar,
settings icon, icon-island bottom navigation, consistent dashboard surfaces,
and mobile bottom sheets for the role-scoped menu and settings. The six
existing roles, local data, offline artwork, and route boundaries are unchanged.
The browser suite checks navigation focus/labels, 48dp targets, role-scoped
menu content and 320px enlarged text. CI exports dashboard and menu previews.

## Native emulator CI

The API 35 device job uses a pinned Ubuntu 24.04 runner and logs the actual
virtualization capability. It uses KVM when accessible; otherwise it attempts
experimental, slower software emulation (TCG) with a bounded boot timeout.
The same native instrumentation tests must execute in either mode; neither
an unavailable emulator nor a missing/skipped test report counts as success.
The workflow uploads device diagnostics, raw XML and HTML test reports. For
local device testing, connect an authorized API 35 emulator or phone and run
`./gradlew :app:connectedDebugAndroidTest` from `android/`. Physical-device
acceptance remains separate from emulator testing.

## v0.4.1 startup fix

The first successful API 35 emulator launch exposed an Activity startup crash:
`Window.getInsetsController()` was called before the framework had created its
DecorView. Install the content view before configuring window insets and system
bar appearance. The existing native tests exercise Activity startup, local asset
loading, role isolation, navigation and failure/retry paths.

## v0.5.0 — Bhulku, Illustrated Campus

The displayed Android app name is **Bhulku** in both locales. Anandvan remains
its fictional school identity. The application ID `com.anandvan.schooldemo` (changed in v0.9.0)
and the local demo storage schema are unchanged; version code 6 replaces 5.
An update still requires the same signing certificate.

The approved Concept C brings a warm ivory, forest-green, marigold and sky-blue
visual identity to the role chooser and all six role dashboards. Role-specific
artwork, actions and navigation retain the underlying offline demo routes and
synthetic data. The mockups are a design reference rather than a new feature
specification; reports, metrics and totals are derived from existing demo data.
No visitor role, real payment, identity service or network access is added.

Two original generated clay-style image atlases are packaged as static,
locally served WebP images:

| Asset | Dimensions | Bytes |
| --- | --- | ---: |
| `web/art/campus-roles.webp` | 768 × 512 | 41,884 |
| `web/art/campus-scenes.webp` | 768 × 512 | 46,436 |
| `web/art/school-welcome.webp` | 768 × 512 | 46,470 |

Each atlas is arranged in a 3 × 2 grid: student, parent, teacher, principal,
trustee, clerk. The two new atlases were generated specifically for this
fictional app using the built-in image generator with the approved Concept C
as stylistic reference, then downsampled and encoded to WebP quality 86.
They add 88,320 bytes; total packaged art is 134,790 bytes. Decorative images
have no semantic meaning and are not needed to operate controls. The package
checks exact local asset names and limits all artwork to 250,000 bytes, plus
an overall debug APK cap of 5 MiB. No claims about physical-device startup
latency are made without a separate measurement.

CI retains the website's 42-view gate, Android 36-view gate, APK verification,
and real API 35 emulator smoke tests. The role preview job captures all six
roles in English and Gujarati. The APK remains a debug-only test build;
physical-device acceptance and production release signing remain backlog.

## v0.6.0 — enterprise foundation (offline demonstration)

Bhulku provides three isolated fictional school workspaces: Anandvan (legacy),
Riverbend, and Sunrise. The school chooser and six existing role dashboards
retain Concept C, with visible school and read-only academic-year context.
Locally editable school display names and preferences are scoped to the
selected school. Switching school reloads the role chooser; resetting data in
one school does not reset another. The original Anandvan storage keys remain
unchanged to preserve earlier demo data under the same app identity/signing.

Each school starts from a copy of the same fictional dataset template, with
school-specific identity metadata. Some older illustrative template text may
still mention Anandvan. These client-side namespaces are not authentication,
server-side tenant authorization, or a production privacy boundary. No real
student data, account registration, cloud APIs, Internet permission or payments.
The academic year is read from the demo dataset rather than an invented selector.

CI extends the existing browser/native checks with school selection,
cross-workspace data/brand/preference isolation, reset behavior, invalid school
IDs and legacy persistence. The role screenshots include three school chooser
previews. All original website, Android bundle and emulator gates remain.
See `docs/enterprise-roadmap.md` for the proposed later business-scale phases.

The new Bhulku launcher mark combines a lowercase b, an open book and a
marigold sun on forest green. Created with the built-in image generator for
this project, downsampled to a 432 × 432 WebP in native drawable resources,
with additional adaptive mask inset. It is an app identity distinct from
school-specific branding; the website and school artwork remain unchanged.
This is a proposed original brand design, not a trademark clearance opinion.

## v0.7.0 — offline pilot candidate

Teacher attendance has a bilingual roster filter: exact Gujarati/Arabic roll
number or visible name. Filtering does not change marks; clear the search to
see the full roster. Existing review and submission paths remain unchanged.

The school chooser offers one local demo record snapshot per school, with
explicit confirmation to save/replace, restore or delete. Restore reloads into
the role chooser. The snapshot includes the synthetic record store, not the
session or customized school display name; clearing app data removes it.
The ordinary demo reset retains the snapshot. A checksum detects accidental
corruption; this is not encryption or a security boundary. Storage limits may
prevent saving a snapshot; no success is reported when a storage write fails.
No external file import/export, cross-school restore or real student records.

Pilot setup uses the existing bilingual school-name controls, preferences and
read-only academic year; year rollover and external file recovery require
separate design. See `docs/pilot-checklist.md`. The APK remains a debug demo.
