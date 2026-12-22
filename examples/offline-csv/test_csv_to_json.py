"""Run from the repository root: python3 -I examples/offline-csv/test_csv_to_json.py"""
import json
import subprocess
import sys
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().with_name("csv_to_json.py")


def run(data=None):
    cmd = [sys.executable, "-I", str(SCRIPT)]
    if data is not None:
        cmd.append("-")
    return subprocess.run(cmd, input=data, capture_output=True, timeout=10)


class TestDemo(unittest.TestCase):
    def records(self, data=None):
        proc = run(data)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertFalse(proc.stderr)
        return json.loads(proc.stdout)

    def rejected(self, data):
        proc = run(data)
        self.assertEqual(proc.returncode, 2)
        self.assertFalse(proc.stdout, "no partial JSON")
        self.assertIn(b"CSV error:", proc.stderr)

    def test_bundled_example(self):
        self.assertEqual(self.records(), [
            {"sku": "001", "name": "Mug, blue", "price": "15.50"},
            {"sku": "002", "name": 'Notebook "A5"', "price": "07.00"},
        ])

    def test_only_exact_rows_are_duplicates(self):
        self.assertEqual(self.records(b"a,b\n1,2\n1,3\n1,2\n"), [{"a": "1", "b": "2"}, {"a": "1", "b": "3"}])

    def test_bom_unicode_embedded_newline(self):
        data = '\ufeffid,label\r\n1,"Кофе,\r\nчай"\r\n'.encode()
        self.assertEqual(self.records(data), [{"id": "1", "label": "Кофе,\r\nчай"}])

    def test_empty_field_vs_blank_record(self):
        self.assertEqual(self.records(b"a,b\n\nx,\n"), [{"a": "x", "b": ""}])

    def test_header_only(self):
        self.assertEqual(self.records(b"x,y\n"), [])

    def test_bad_width_after_valid_row(self):
        self.rejected(b"a,b\n1,2\n3\n")

    def test_too_many_columns(self):
        self.rejected(b"a,b\n1,2,3\n")

    def test_unclosed_quote(self):
        self.rejected(b'a,b\n1,"unfinished\n')

    def test_duplicate_headers(self):
        self.rejected(b"a,a\n1,2\n")

    def test_missing_header_name(self):
        self.rejected(b"a, \n1,2\n")

    def test_empty_file(self):
        self.rejected(b"")

    def test_invalid_utf8(self):
        self.rejected(b"n\n\xff\n")

    def test_over_limit(self):
        self.rejected(b"x" * (2 * 1024 * 1024 + 1))


if __name__ == "__main__":
    unittest.main(verbosity=2)
