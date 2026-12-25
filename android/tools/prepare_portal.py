#!/usr/bin/env python3
"""Generate a standalone Android portal asset without modifying the website.

Usage:
  python3 android/tools/prepare_portal.py --source index.html --out <directory>
"""
import argparse
import re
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
PROFILE_CSS_LIMIT = 50_000


def app_version():
    """The one version number, as declared for the APK itself."""
    found = re.findall(r"^\s*versionName '([0-9A-Za-z.\-]+)'$",
                       (ANDROID / "app" / "build.gradle").read_text(encoding="utf-8"), re.M)
    if len(found) != 1:
        raise ValueError("Expected one versionName in app/build.gradle")
    return found[0]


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


def compact_profile_css(css):
    """Drop standalone developer comments and line indentation in the APK only."""
    # An escaped newline can continue a quoted CSS string. Preserve such input
    # verbatim rather than altering indentation or interpreting comment markers.
    if re.search(r"\\\r?\n", css):
        return css
    # Keep inline comments, all declaration values, and separating newlines.
    css = re.sub(r"^[ \t]*/\*(?:[^*]|\*(?!/))*\*/[ \t]*$", "", css,
                 flags=re.MULTILINE)
    css = re.sub(r"^[ \t]+", "", css, flags=re.MULTILINE)
    return re.sub(r"\n{2,}", "\n", css)


def scope_storage(text):
    """Rewrite known storage accesses exactly; reject unreviewed storage calls."""
    # Shared constants keep all use sites (including storage-event matching) scoped.
    for name, base in (("KEY", "anandvan.v1"), ("SKEY", "anandvan.session"),
                       ("BRAND_KEY", "anandvan.brand"), ("TOUR_SNAP", "anandvan.tourSnap")):
        marker = f"{name} = '{base}'"
        text = replace_once(text, marker, f"{name} = BhulkuSchool.key('{base}')")
    for method, base in (("setItem", "av.saver"), ("getItem", "av.saver"),
                         ("removeItem", "av.saver"), ("getItem", "av.tab"),
                         ("setItem", "av.tab"), ("getItem", "anandvan.drawn"),
                         ("setItem", "anandvan.drawn")):
        marker = f"sessionStorage.{method}('{base}'"
        text = replace_once(text, marker, f"sessionStorage.{method}(BhulkuSchool.key('{base}')")

    # Freeze the storage call inventory so a newly introduced direct key, clear(),
    # or other unscoped shared call cannot silently ship in an Android build.
    expected = {
        ("localStorage", "getItem", "SKEY"): 1,
        ("localStorage", "setItem", "SKEY"): 1,
        ("localStorage", "getItem", "KEY"): 1,
        ("localStorage", "setItem", "KEY"): 1,
        # copy of unreadable saved data; DAMAGED_KEY is derived from the school-scoped KEY
        ("localStorage", "setItem", "DAMAGED_KEY"): 1,
        ("localStorage", "removeItem", "DAMAGED_KEY"): 1,
        ("localStorage", "getItem", "BRAND_KEY"): 1,
        ("localStorage", "setItem", "BRAND_KEY"): 1,
        ("localStorage", "removeItem", "BRAND_KEY"): 1,
        ("localStorage", "getItem", "TOUR_SNAP"): 3,
        ("localStorage", "setItem", "TOUR_SNAP"): 1,
        ("localStorage", "removeItem", "TOUR_SNAP"): 1,
    }
    for method, base in (("setItem", "av.saver"), ("getItem", "av.saver"),
                         ("removeItem", "av.saver"), ("getItem", "av.tab"),
                         ("setItem", "av.tab"), ("getItem", "anandvan.drawn"),
                         ("setItem", "anandvan.drawn")):
        expected[("sessionStorage", method, f"BhulkuSchool.key('{base}')")] = 1
    actual = {}
    for store, method, key in re.findall(
        r"\b(localStorage|sessionStorage)\s*\.\s*(\w+)\s*\(\s*(BhulkuSchool\.key\('[^']+'\)|[^,)]*)",
        text,
    ):
        call = (store, method, key.strip())
        actual[call] = actual.get(call, 0) + 1
    if actual != expected:
        raise ValueError(f"Shared storage call inventory changed: {actual!r}")
    # Beyond the call inventory, the shared build has exactly three privacy
    # text mentions and one documented brand-key expression. Reject additional
    # references too (e.g. a bracket access or a new Storage alias).
    mentions = len(re.findall(r"\b(?:localStorage|sessionStorage)\b", text))
    if mentions != sum(expected.values()) + 4:
        raise ValueError("Unreviewed shared storage reference")
    return text


def prepare(source: Path, out: Path):
    text = source.read_text(encoding="utf-8")
    if text.count("<style>") != 1 or text.count("</style>") != 1:
        raise ValueError("Expected one shared style block")
    start, end = text.index("<style>")+7, text.index("</style>")
    text = text[:start] + compact_profile_css(text[start:end]) + text[end:]
    enterprise_js = (WEB / "enterprise.js").read_text(encoding="utf-8")
    profile_js = replace_once((WEB / "profile.js").read_text(encoding="utf-8"), "__APP_VERSION__", app_version())
    picker_js = (WEB / "picker.js").read_text(encoding="utf-8")
    profile_css = compact_profile_css((WEB / "profile.css").read_text(encoding="utf-8")).encode("utf-8")
    if not profile_css.strip() or len(profile_css) > PROFILE_CSS_LIMIT:
        raise ValueError(f"Android CSS must be nonempty and at most {PROFILE_CSS_LIMIT:,} bytes")

    # Embed the profile at the end of the shared classic script, after the
    # existing render/lock hooks, but before the app's boot function executes.
    boot = "(function boot() {"

    # No remote stylesheet, font or preconnect requests in the Android asset.
    start_marker = "<script>/* V11-09 data-saver: decides before first paint; fonts are only injected when the saver is off */"
    if text.count(start_marker) != 1:
        raise ValueError("Could not find the shared data-saver script")
    begin = text.index(start_marker)
    end = text.index("</script>", begin) + len("</script>")
    text = text[:begin] + text[end:]
    text = scope_storage(text)
    text = replace_once(text, boot, profile_js + "\n" + picker_js + "\n" + boot)

    # School-specific default identity and receipt checks. Preserve Anandvan
    # defaults and check-code salt exactly for existing installations.
    text = replace_once(text,
        "const BRAND_DEFAULT = { name: 'આનંદવન પ્રાથમિક શાળા', nameEn: 'Anandvan Primary School', place: 'વિસનગર', accent: '#2D3B7A' };",
        "const BRAND_DEFAULT = { name: BhulkuSchool.active.gu, nameEn: BhulkuSchool.active.en, place: BhulkuSchool.active.place, accent: BhulkuSchool.active.accent };")
    text = replace_once(text, "const SCHOOL_SALT = 'anandvan-demo-1978';",
        "const SCHOOL_SALT = BhulkuSchool.active.id + '-demo-1978';")
    # Only fresh alternate-campus seeds get alternate fictional metadata.
    # Do not rewrite saved records or the original Anandvan seed.
    text = replace_once(text,
        "  /* sections: Std 1–8 only (no Balvatika), two divisions each. Total 412 */",
        "  if (BhulkuSchool.active.id !== 'anandvan') {\n"
        "    const campus = BhulkuSchool.active;\n"
        "    Object.assign(d.school, { name: campus.gu, nameEn: campus.en, "
        "trust: campus.gu.replace('પ્રાથમિક શાળા','કેળવણી મંડળ'), "
        "address: campus.place + ' · કાલ્પનિક ડેમો કેમ્પસ', "
        "email: 'office@' + campus.id + '.example', udise: 'DEMO-' + campus.id.toUpperCase() });\n"
        "  }\n"
        "  /* sections: Std 1–8 only (no Balvatika), two divisions each. Total 412 */")
    # Insert before the scoped data-saver script and all portal boot code.
    text = text[:begin] + "<script>\n" + enterprise_js + """
(function () {
  var m = 'auto';
  try { var o = JSON.parse(localStorage.getItem(BhulkuSchool.key('anandvan.session')) || '{}'); if (o && /^(auto|on|off)$/.test(o.dataSaver)) m = o.dataSaver; } catch (e) {}
  var c = navigator.connection || {};
  document.documentElement.setAttribute('data-saver', m === 'on' || (m === 'auto' && !!c.saveData) ? 'on' : 'off');
  document.documentElement.setAttribute('data-saver-mode', m);
})();
</script>""" + text[begin:]
    text = replace_once(text, "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;", "style-src 'self' 'unsafe-inline';")
    text = replace_once(text, "font-src https://fonts.gstatic.com;", "font-src 'self' data:;")
    # Same stylesheet order and relative font/art URLs, no inline profile duplication.
    # Retain the hidden-control safety rule even if the required sheet cannot load.
    text = replace_once(text, "</head>",
        '<link rel="preload" href="fonts/NotoSansGujarati.woff2" as="font" type="font/woff2" crossorigin>\n'
        '<style>html[data-android-portal] [hidden] { display: none !important; }</style>\n'
        '<link rel="stylesheet" href="profile.css">\n</head>')
    text = replace_once(text, '<html lang="gu">', '<html lang="gu" data-android-portal="true">')
    text = replace_once(text, '<body data-role="visitor">', '<body data-role="chooser">')

    # Prevent even a pre-boot/failed-JS visitor homepage from appearing.
    main_marker = '<main id="main" tabindex="-1">'
    if text.count(main_marker) != 1:
        raise ValueError("Expected exactly one initial main element")
    begin = text.index(main_marker) + len(main_marker)
    end = text.index("</main>", begin)
    text = text[:begin] + '<section id="android-loading"><h1>Bhulku</h1><p>ડેમો પોર્ટલ · Demo portal</p><noscript>JavaScript જરૂરી છે · JavaScript is required.</noscript></section>' + text[end:]

    if source.resolve() == (out / "index.html").resolve() or out.resolve() == WEB.resolve():
        raise ValueError("Output directory must not overwrite the source index.html")
    assets = portal_assets()
    assets["profile.css"] = profile_css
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
    print(f"Android portal assets: {out} ({html_bytes:,} HTML bytes; {len(profile_css):,} CSS bytes)")
    print(f"Artwork: {sum(len(assets[f'art/{name}']) for name in ART_LIMITS):,} / {ART_TOTAL_LIMIT:,} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=Path("index.html"))
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    prepare(args.source, args.out)
