"""Android portal packaging regression tests (Python standard library only)."""
import gzip
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
ANDROID = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ANDROID / "tools"))
import prepare_portal as generator


class PortalPackagingTest(unittest.TestCase):
    source = ANDROID.parent / "index.html"
    expected = {
        "index.html", "profile.css", "fonts/NotoSansGujarati.woff2",
        "fonts/OFL.txt", "art/school-welcome.webp", "art/campus-roles.webp",
        "art/campus-scenes.webp", "art/bhulku-logo.webp",
    }

    def snapshot(self, directory):
        return {f.relative_to(directory).as_posix(): f.read_bytes()
                for f in directory.rglob("*") if f.is_file()}

    def test_deterministic_assets_and_stylesheet_order(self):
        original = self.source.read_bytes()
        with tempfile.TemporaryDirectory() as temp:
            a, b = Path(temp) / "a", Path(temp) / "b"
            generator.prepare(self.source, a)
            generator.prepare(self.source, b)
            files = self.snapshot(a)
            self.assertEqual(set(files), self.expected)
            self.assertEqual(files["art/bhulku-logo.webp"], generator.BRAND_LOGO.read_bytes())
            self.assertEqual(files, self.snapshot(b))
            html = files["index.html"]
            self.assertIn(generator.app_version().encode() + b"</p>", html)
            self.assertNotIn(b"__APP_VERSION__", html)
            css = files["profile.css"]
            expected_css = generator.compact_profile_css(
                (generator.WEB / "profile.css").read_text(encoding="utf-8")
            ).encode("utf-8")
            self.assertEqual(css, expected_css)
            self.assertNotIn(css, html)
            link = b'<link rel="stylesheet" href="profile.css">'
            self.assertEqual(html.count(link), 1)
            self.assertLess(html.index(b"</style>"), html.index(link))
            self.assertLess(html.index(b'<link rel="preload" href="fonts/NotoSansGujarati.woff2"'),
                            html.index(link))
            self.assertLess(html.index(link), html.index(b"</head>"))
            self.assertIn(b"html[data-android-portal] [hidden] { display: none !important; }", html)
            self.assertIn(b"style-src 'self' 'unsafe-inline';", html)
            self.assertIn(b'url("fonts/NotoSansGujarati.woff2")', css)
            self.assertIn(b'url("art/campus-roles.webp")', css)
            self.assertIn(b'url("art/campus-scenes.webp")', css)
            self.assertLessEqual(len(html), 1_000_000)
            self.assertGreater(len(css), 0)
            self.assertLessEqual(len(css), 50_000)
            self.assertLessEqual(sum(len(gzip.compress(files[name], compresslevel=9, mtime=0))
                                     for name in ("index.html", "profile.css")), 300 * 1024)
            self.assertLessEqual(sum(map(len, files.values())), 2 * 1024 * 1024)
        self.assertEqual(self.source.read_bytes(), original)

    def test_missing_empty_or_oversized_stylesheet_rejected(self):
        with tempfile.TemporaryDirectory() as temp:
            web = Path(temp) / "web"
            out = Path(temp) / "out"
            shutil.copytree(generator.WEB, web)
            with patch.object(generator, "WEB", web):
                css = web / "profile.css"
                css.unlink()
                with self.assertRaises(FileNotFoundError):
                    generator.prepare(self.source, out)
                self.assertFalse(out.exists())
                css.write_bytes(b" ")
                with self.assertRaisesRegex(ValueError, "CSS"):
                    generator.prepare(self.source, out)
                self.assertFalse(out.exists())
                css.write_bytes(b".test{color:red;}" * 4_000)
                with self.assertRaisesRegex(ValueError, "CSS"):
                    generator.prepare(self.source, out)
                self.assertFalse(out.exists())

    def test_unexpected_output_and_stale_font(self):
        with tempfile.TemporaryDirectory() as temp:
            out = Path(temp) / "out"
            generator.prepare(self.source, out)
            stale = out / "fonts/NotoSansGujarati.ttf"
            stale.write_bytes(b"old uncompressed font")
            generator.prepare(self.source, out)
            self.assertFalse(stale.exists())
            extra = out / "unexpected.css"
            extra.write_bytes(b"extra")
            with self.assertRaisesRegex(ValueError, "Unexpected output entry"):
                generator.prepare(self.source, out)
            self.assertTrue(extra.is_file())
            extra.unlink()
            self.assertEqual(set(self.snapshot(out)), self.expected)

    def test_output_stylesheet_symlink_rejected(self):
        with tempfile.TemporaryDirectory() as temp:
            out = Path(temp) / "out"
            out.mkdir()
            target = Path(temp) / "target.css"
            target.write_bytes(b"do not overwrite")
            try:
                (out / "profile.css").symlink_to(target)
            except (NotImplementedError, OSError):
                self.skipTest("platform does not permit symlinks")
            with self.assertRaisesRegex(ValueError, "Unexpected output symlink"):
                generator.prepare(self.source, out)
            self.assertEqual(target.read_bytes(), b"do not overwrite")


if __name__ == "__main__":
    unittest.main()
