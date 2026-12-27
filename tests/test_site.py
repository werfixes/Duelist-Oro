"""Запуск із кореня через python -B -m unittest discover -s tests."""
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import check_site
import site_server


@patch.object(site_server.Handler, "log_message", lambda *args: None)
class SiteTests(unittest.TestCase):
    def test_catalog_and_assets(self):
        self.assertIn("passive-tree", {m["id"] for m in site_server.modules()})
        self.assertTrue(site_server.DOCS.keys() <= site_server.library().keys())
        check_site.check()

    def test_missing_script(self):
        original = site_server.inside

        def without_script(base, name):
            if name == "modules/passive-tree/tree.js":
                return None
            return original(base, name)

        with patch.object(site_server, "inside", without_script):
            with self.assertRaisesRegex(AssertionError, "tree[.]js.*404"):
                check_site.check()

    def test_report_name(self):
        name = "Звіт №1 #07.md"
        with patch.object(site_server, "library", return_value={name: "BUILD.md"}), \
             patch.object(check_site, "library", site_server.library):
            check_site.check()

    def test_cancelled_download(self):
        from unittest.mock import Mock

        handler = Mock(path="/app.js", headers={"Host": "127.0.0.1:8787"})
        handler.server.server_port = 8787
        handler.wfile.write.side_effect = ConnectionAbortedError()
        site_server.Handler.serve(handler, True)
        handler.wfile.write.assert_called_once()
        self.assertIs(handler.close_connection, True)

    def test_build_copy(self):
        name = "Duelist-Oro.build"
        source = ROOT / "build" / "passive-tree" / name
        download = site_server.SITE / "modules" / "passive-tree" / name
        self.assertEqual(source.read_bytes(), download.read_bytes())
