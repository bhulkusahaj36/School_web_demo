# Anandvan School Demo – Android Phase 1

This is an offline Android companion to the fictional Gujarati-first school portal.
It has six demo roles: Parent, Student, Teacher, Principal, Trustee, and Clerk.
Public visitor pages remain on the website, not in this app.

## Build (debug only)

Prerequisites: JDK 17, Android SDK platform 36, SDK build tools, Python 3, and an
up-to-date Android System WebView on devices (Android 8.0/API 26 or newer).
From the repository root:

```sh
cd android
./gradlew --no-daemon :app:lintDebug :app:testDebugUnitTest :app:assembleDebug
```

Windows: use `gradlew.bat` and set `PYTHON=python` if needed.
The APK is at `android/app/build/outputs/apk/debug/app-debug.apk`.

The build generates an Android-only HTML profile from the checked-in website
`index.html` into the app build directory; do not edit generated assets. Update
the shared website source and rebuild its HTML separately before repackaging.

## Scope and security

This is a demo, not a production school information system. No real student
records, passwords, payment processing, cloud synchronization, or production
identity service. Demo data changes are stored on the device. The Android
wrapper restricts loading to local packaged assets and has no internet
permission or native JavaScript bridge. Use an updated WebView for this demo.
The first deliverable is a debug-signed APK for testing, not a Play Store release.

Gradle wrapper 8.13 comes from the official Gradle release and uses the
published distribution SHA-256. Bundled Noto Sans Gujarati is distributed under
SIL Open Font License 1.1 (see web/fonts/OFL.txt). Its upstream blob is
3c760c2d69bf49c43d6fa2a0bed24c1b59263b43 in google/fonts, SHA-256
9901d8552f1dd5d2c50dbd4caa6f6e174e74e8264f06594ab259ae6e7b1ac428.

## Backlog (not part of Phase 1)

Native screens, real identity and backend services, push notifications, online
sync, native document sharing/printing, physical-device acceptance, production
release signing and Play Store publication require separate review and approval.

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
