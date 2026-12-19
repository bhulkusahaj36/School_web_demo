#!/usr/bin/env python3
"""Reproduce the bundled lossless WOFF2 from its licensed upstream TTF.
Development-only: requires fontTools[woff], including Brotli.
The Android build uses the checked-in WOFF2; it needs no font compiler.
"""
from pathlib import Path
from fontTools.ttLib import TTFont

font_dir = Path(__file__).resolve().parents[1] / "web" / "fonts"
source = font_dir / "NotoSansGujarati.ttf"
output = font_dir / "NotoSansGujarati.woff2"
original = TTFont(source, recalcTimestamp=False)
original.flavor = "woff2"
original.save(output)
converted = TTFont(output)
assert original.getGlyphOrder() == converted.getGlyphOrder()
assert original.getBestCmap() == converted.getBestCmap()
assert [(a.axisTag, a.minValue, a.defaultValue, a.maxValue) for a in original["fvar"].axes] == [
    (a.axisTag, a.minValue, a.defaultValue, a.maxValue) for a in converted["fvar"].axes
]
print(f"{source.stat().st_size:,} -> {output.stat().st_size:,} bytes; {len(converted.getGlyphOrder())} glyphs")
