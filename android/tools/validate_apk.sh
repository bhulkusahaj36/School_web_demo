#!/usr/bin/env bash
# Check a built APK: signature, identity, permissions, exact contents and size.
# Usage: validate_apk.sh <debug|release> <output folder>   (needs ANDROID_HOME)
set -euxo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
kind="$1"; out="$2"
[[ "$kind" == debug || "$kind" == release ]]
version="$(sed -n "s/^ *versionName '\([^']*\)'$/\1/p" android/app/build.gradle)"
test -n "$version"
apk="android/app/build/outputs/apk/$kind/app-$kind.apk"
tmp="$(mktemp -d)"; trap 'rm -r "$tmp"' EXIT
test -s "$apk"
unzip -t "$apk"
sdk="$ANDROID_HOME/build-tools/36.0.0"
"$sdk/apksigner" verify --verbose --print-certs "$apk" | tee "$tmp/signature.txt"
"$sdk/aapt" dump badging "$apk" | tee "$tmp/badging.txt"
grep -Fx "application-label:'Bhulku'" "$tmp/badging.txt"
grep -F "name='in.bhulku.app'" "$tmp/badging.txt" | grep -F "versionName='$version'"
if [[ "$kind" == release ]]; then
  # A release must carry the owner's key and must not be debuggable.
  if grep -F 'CN=Android Debug' "$tmp/signature.txt" || grep -F 'application-debuggable' "$tmp/badging.txt"; then
    echo "Release APK is debug-signed or debuggable" >&2
    exit 1
  fi
fi
"$sdk/aapt" dump permissions "$apk" | tee "$tmp/permissions.txt"
# AndroidX may declare its own package-scoped signature permission.
# Reject all other permissions, including INTERNET and device access.
if grep 'uses-permission' "$tmp/permissions.txt" | grep -v 'in.bhulku.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION'; then
  echo "Unexpected permission in APK" >&2
  exit 1
fi
unzip -p "$apk" assets/index.html | cmp - android/app/build/generated/portalAssets/index.html
unzip -p "$apk" assets/profile.css | cmp - android/app/build/generated/portalAssets/profile.css
test -s android/app/build/generated/portalAssets/profile.css
test "$(wc -c < android/app/build/generated/portalAssets/profile.css)" -le 50000
unzip -p "$apk" assets/fonts/NotoSansGujarati.woff2 | cmp - android/web/fonts/NotoSansGujarati.woff2
unzip -p "$apk" assets/fonts/OFL.txt | cmp - android/web/fonts/OFL.txt
unzip -p "$apk" assets/art/school-welcome.webp | cmp - android/web/art/school-welcome.webp
unzip -p "$apk" assets/art/campus-roles.webp | cmp - android/web/art/campus-roles.webp
unzip -p "$apk" assets/art/campus-scenes.webp | cmp - android/web/art/campus-scenes.webp
test "$(wc -c < android/web/art/school-welcome.webp)" -le 85000
test "$(wc -c < android/web/art/campus-roles.webp)" -le 100000
test "$(wc -c < android/web/art/campus-scenes.webp)" -le 100000
brand=android/app/src/main/res/drawable-nodpi/bhulku_logo.webp
unzip -p "$apk" assets/art/bhulku-logo.webp | cmp - "$brand"
native_logo="$(unzip -Z1 "$apk" | grep -E '^res/drawable-nodpi(-v4)?/bhulku_logo\.webp
test "$(wc -c < "$brand")" -le 20000
test "$(cat android/web/art/school-welcome.webp android/web/art/campus-roles.webp android/web/art/campus-scenes.webp "$brand" | wc -c)" -le 250000
# Exact package manifest: reject extra assets (including the TTF) and
# missing or duplicate entries, rather than silently bundling them.
# Release builds also carry AndroidX start-up profiles (not app content).
profiles=()
[[ "$kind" == release ]] && profiles=(assets/dexopt/baseline.prof assets/dexopt/baseline.profm)
unzip -Z1 "$apk" | LC_ALL=C sort | sed -n '/^assets\//p' > "$tmp/apk-assets.txt"
printf '%s\n' assets/art/bhulku-logo.webp assets/art/campus-roles.webp assets/art/campus-scenes.webp assets/art/school-welcome.webp assets/fonts/NotoSansGujarati.woff2 assets/fonts/OFL.txt assets/index.html assets/profile.css "${profiles[@]}" | LC_ALL=C sort > "$tmp/expected-assets.txt"
diff -u "$tmp/expected-assets.txt" "$tmp/apk-assets.txt"
test "$(wc -c < android/web/fonts/NotoSansGujarati.woff2)" -le 300000
test "$(wc -c < android/app/build/generated/portalAssets/index.html)" -le 1000000
test "$(wc -c < "$apk")" -le 5242880
name="Bhulku-$version.apk"
[[ "$kind" == debug ]] && name="Bhulku-debug.apk"
mkdir -p "$out"
cp "$apk" "$out/$name"
(cd "$out" && sha256sum "$name" > SHA256SUMS.txt)
)"
unzip -p "$apk" "$native_logo" | cmp - "$brand"
test "$(wc -c < "$brand")" -le 20000
test "$(cat android/web/art/school-welcome.webp android/web/art/campus-roles.webp android/web/art/campus-scenes.webp "$brand" | wc -c)" -le 250000
# Exact package manifest: reject extra assets (including the TTF) and
# missing or duplicate entries, rather than silently bundling them.
# Release builds also carry AndroidX start-up profiles (not app content).
profiles=()
[[ "$kind" == release ]] && profiles=(assets/dexopt/baseline.prof assets/dexopt/baseline.profm)
unzip -Z1 "$apk" | LC_ALL=C sort | sed -n '/^assets\//p' > "$tmp/apk-assets.txt"
printf '%s\n' assets/art/bhulku-logo.webp assets/art/campus-roles.webp assets/art/campus-scenes.webp assets/art/school-welcome.webp assets/fonts/NotoSansGujarati.woff2 assets/fonts/OFL.txt assets/index.html assets/profile.css "${profiles[@]}" | LC_ALL=C sort > "$tmp/expected-assets.txt"
diff -u "$tmp/expected-assets.txt" "$tmp/apk-assets.txt"
test "$(wc -c < android/web/fonts/NotoSansGujarati.woff2)" -le 300000
test "$(wc -c < android/app/build/generated/portalAssets/index.html)" -le 1000000
test "$(wc -c < "$apk")" -le 5242880
name="Bhulku-$version.apk"
[[ "$kind" == debug ]] && name="Bhulku-debug.apk"
mkdir -p "$out"
cp "$apk" "$out/$name"
(cd "$out" && sha256sum "$name" > SHA256SUMS.txt)
