import json
import os
import stat
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from bundle_output import write_bundle


class BundleOutputTests(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.output = Path(directory.name) / "export.json"
        self.output.write_text("previous complete export", encoding="utf-8")

    def test_replaces_previous_bundle_and_keeps_the_json_format(self):
        bundle = {"sha256": "test-checksum", "records": [{"id": "synthetic"}]}
        write_bundle(self.output, bundle)
        self.assertEqual(self.output.read_text(), json.dumps(bundle, indent=2, sort_keys=True))
        if os.name == "posix":
            self.assertEqual(stat.S_IMODE(self.output.stat().st_mode), 0o600)

    def test_failed_serialization_keeps_previous_export(self):
        with self.assertRaises(TypeError):
            write_bundle(self.output, {"records": ["first row", object()]})
        self.assert_previous_export_only()

    def test_failed_replace_keeps_previous_export(self):
        with patch("bundle_output.os.replace", side_effect=OSError("simulated failure")):
            with self.assertRaises(OSError):
                write_bundle(self.output, {"records": []})
        self.assert_previous_export_only()

    def assert_previous_export_only(self):
        self.assertEqual(self.output.read_text(), "previous complete export")
        self.assertEqual(list(self.output.parent.iterdir()), [self.output])
