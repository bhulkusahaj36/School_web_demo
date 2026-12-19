#!/usr/bin/env bash
# Called by the emulator runner only after Android has started.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$root"
mkdir -p native-test-diagnostics
# Save a bounded tail while the device still exists, even when Gradle fails.
trap 'timeout 30 adb logcat -d -t 3000 > "$root/native-test-diagnostics/logcat.txt" 2>&1 || true' EXIT
adb devices -l | tee native-test-diagnostics/devices.txt
sdk="$(adb shell getprop ro.build.version.sdk | tr -d '\r')"
boot="$(adb shell getprop sys.boot_completed | tr -d '\r')"
printf 'SDK=%s\nBoot completed=%s\n' "$sdk" "$boot" | tee native-test-diagnostics/device.txt
[[ "$sdk" == 35 && "$boot" == 1 ]] || { echo 'Expected a booted API 35 emulator'; exit 1; }
cd android
./gradlew --no-daemon :app:connectedDebugAndroidTest
