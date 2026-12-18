#!/usr/bin/env python3
"""Generate a standalone Android portal asset without modifying the website.

Usage:
  python3 android/tools/prepare_portal.py --source index.html --out <directory>
"""
import argparse
from pathlib import Path


ANDROID = Path(__file__).resolve().parents[1]
WEB = ANDROID / "web"
FONT_FILES = ("NotoSansGujarati.woff2", "OFL.txt")
# Decimal byte limits, shared with the APK verification step in android-ci.yml.
ART_LIMITS = {
    "school-welcome.webp": 85_000,
    "campus-roles.webp": 100_000,
    "campus-scenes.webp": 100_000,
}
ART_TOTAL_LIMIT = 250_000


def portal_assets():
    """Read only assets in the package manifest, validating before writing."""
    assets = {}
    for filename in FONT_FILES:
        rel = f"fonts/{filename}"
        assets[rel] = (WEB / rel).read_bytes()
        if not assets[rel]:
            raise ValueError(f"Empty required asset: {rel}")
    if len(assets["fonts/NotoSansGujarati.woff2"]) > 300_000:
        raise ValueError("Compressed Gujarati font exceeds 300,000 bytes")

    total = 0
    for filename, limit in ART_LIMITS.items():
        rel = f"art/{filename}"
        data = (WEB / rel).read_bytes()
        if len(data) < 12 or data[:4] != b"RIFF" or data[8:12] != b"WEBP":
            raise ValueError(f"Invalid WebP container: {rel}")
        if int.from_bytes(data[4:8], "little") != len(data) - 8:
            raise ValueError(f"Truncated or malformed WebP container: {rel}")
        if len(data) > limit:
            raise ValueError(f"{rel}: {len(data):,} bytes exceeds {limit:,} bytes")
        total += len(data)
        assets[rel] = data
    if total > ART_TOTAL_LIMIT:
        raise ValueError(f"Artwork: {total:,} bytes exceeds {ART_TOTAL_LIMIT:,} bytes")
    return assets


def validate_output(out: Path, assets):
    """Reject unrecognized output entries; incremental builds must stay clean."""
    if out.is_symlink() or (out.exists() and not out.is_dir()):
        raise ValueError("Output must be a real directory")
    expected = {"index.html", *assets}
    legacy_font = "fonts/NotoSansGujarati.ttf"
    for entry in out.rglob("*"):
        rel = entry.relative_to(out).as_posix()
        if entry.is_symlink():
            raise ValueError(f"Unexpected output symlink: {rel}")
        if rel in ("fonts", "art") and entry.is_dir():
            continue
        if rel in expected | {legacy_font} and entry.is_file():
            continue
        raise ValueError(f"Unexpected output entry (use a clean directory): {rel}")


def replace_once(text, marker, replacement):
    """Fail closed if a change to the shared build invalidates an insertion point."""
    if text.count(marker) != 1:
        raise ValueError(f"Expected exactly one build marker: {marker[:80]!r}")
    return text.replace(marker, replacement, 1)


def prepare(source: Path, out: Path):
    text = source.read_text(encoding="utf-8")
    profile_js = (WEB / "profile.js").read_text(encoding="utf-8")
    profile_css = (WEB / "profile.css").read_text(encoding="utf-8")

    # Embed the profile at the end of the shared classic script, after the
    # existing render/lock hooks, but before the app's boot function executes.
    boot = "(function boot() {"
    text = replace_once(text, boot, profile_js + "\n" + boot)

    # No remote stylesheet, font or preconnect requests in the Android asset.
    start_marker = "<script>/* V11-09 data-saver: decides before first paint; fonts are only injected when the saver is off */"
    if text.count(start_marker) != 1:
        raise ValueError("Could not find the shared data-saver script")
    begin = text.index(start_marker)
    end = text.index("</script>", begin) + len("</script>")
    text = text[:begin] + """<script>
(function () {
  var m = 'auto';
  try { var o = JSON.parse(localStorage.getItem('anandvan.session') || '{}'); if (o && /^(auto|on|off)$/.test(o.dataSaver)) m = o.dataSaver; } catch (e) {}
  var c = navigator.connection || {};
  document.documentElement.setAttribute('data-saver', m === 'on' || (m === 'auto' && !!c.saveData) ? 'on' : 'off');
  document.documentElement.setAttribute('data-saver-mode', m);
})();
</script>""" + text[end:]
    text = replace_once(text, "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;", "style-src 'self' 'unsafe-inline';")
    text = replace_once(text, "font-src https://fonts.gstatic.com;", "font-src 'self' data:;")
    text = replace_once(text, "</head>", '<link rel="preload" href="fonts/NotoSansGujarati.woff2" as="font" type="font/woff2" crossorigin>\n<style>\n' + profile_css + "\n</style>\n</head>")
    text = replace_once(text, '<html lang="gu">', '<html lang="gu" data-android-portal="true">')
    text = replace_once(text, '<body data-role="visitor">', '<body data-role="chooser">')

    # Prevent even a pre-boot/failed-JS visitor homepage from appearing.
    main_marker = '<main id="main" tabindex="-1">'
    if text.count(main_marker) != 1:
        raise ValueError("Expected exactly one initial main element")
    begin = text.index(main_marker) + len(main_marker)
    end = text.index("</main>", begin)
    text = text[:begin] + '<section id="android-loading"><h1>આનંદવન · Anandvan</h1><p>ડેમો પોર્ટલ · Demo portal</p><noscript>JavaScript જરૂરી છે · JavaScript is required.</noscript></section>' + text[end:]

    if source.resolve() == (out / "index.html").resolve() or out.resolve() == WEB.resolve():
        raise ValueError("Output directory must not overwrite the source index.html")
    assets = portal_assets()
    validate_output(out, assets)
    html_bytes = len(text.encode("utf-8"))
    if html_bytes > 1_000_000:
        raise ValueError(f"Android HTML: {html_bytes:,} bytes exceeds 1,000,000 bytes")
    out.mkdir(parents=True, exist_ok=True)
    (out / "fonts").mkdir(exist_ok=True)
    (out / "art").mkdir(exist_ok=True)
    # Do not accidentally package the old, uncompressed font after an incremental build.
    (out / "fonts" / "NotoSansGujarati.ttf").unlink(missing_ok=True)
    for filename, data in assets.items():
        (out / filename).write_bytes(data)
    with (out / "index.html").open("w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    print(f"Android portal assets: {out} ({html_bytes:,} HTML bytes)")
    print(f"Artwork: {sum(len(assets[f'art/{name}']) for name in ART_LIMITS):,} / {ART_TOTAL_LIMIT:,} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=Path("index.html"))
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    prepare(args.source, args.out)
