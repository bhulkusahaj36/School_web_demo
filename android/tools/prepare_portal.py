#!/usr/bin/env python3
"""Generate a standalone Android portal asset without modifying the website.

Usage:
  python3 android/tools/prepare_portal.py --source index.html --out <directory>
"""
import argparse
from pathlib import Path
import shutil


ANDROID = Path(__file__).resolve().parents[1]
WEB = ANDROID / "web"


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
    for filename in ("NotoSansGujarati.woff2", "OFL.txt"):
        if not (WEB / "fonts" / filename).is_file():
            raise FileNotFoundError(WEB / "fonts" / filename)
    artwork = WEB / "art" / "school-welcome.webp"
    if not artwork.is_file():
        raise FileNotFoundError(artwork)
    out.mkdir(parents=True, exist_ok=True)
    (out / "fonts").mkdir(exist_ok=True)
    (out / "art").mkdir(exist_ok=True)
    shutil.copyfile(artwork, out / "art" / artwork.name)
    # Do not accidentally package the old, uncompressed font after an incremental build.
    (out / "fonts" / "NotoSansGujarati.ttf").unlink(missing_ok=True)
    for filename in ("NotoSansGujarati.woff2", "OFL.txt"):
        shutil.copyfile(WEB / "fonts" / filename, out / "fonts" / filename)
    with (out / "index.html").open("w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    print(f"Android portal assets: {out} ({len(text.encode('utf-8')):,} HTML bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=Path("index.html"))
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    prepare(args.source, args.out)
