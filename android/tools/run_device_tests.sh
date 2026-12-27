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

# Whole-display evidence supplements browser screenshots (which cannot show system bars).
# The app uses only fictional data. This optional capture never hides a failed test.
if timeout 45 adb install -r -t app/build/outputs/apk/debug/app-debug.apk \
    && timeout 15 adb shell am force-stop in.bhulku.app \
    && timeout 30 adb shell am start -W -n in.bhulku.app/.MainActivity \
    && timeout 20 adb shell uiautomator dump /data/local/tmp/bhulku-ui.xml \
    && timeout 10 adb shell dumpsys activity activities | grep -E 'topResumedActivity|mResumedActivity' | grep 'in.bhulku.app/' >/dev/null \
    && timeout 15 adb exec-out screencap -p > "$root/native-test-diagnostics/native-shell-chooser.png"; then
    echo "Captured whole-display native shell evidence; visually inspect the chooser and system bars."
else
    rm -f "$root/native-test-diagnostics/native-shell-chooser.png"
    echo "::warning::Native shell screenshot unavailable; instrumentation results are unchanged."
fi
