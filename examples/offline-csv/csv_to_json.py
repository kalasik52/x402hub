"""Convert a small UTF-8 CSV into JSON records without network access (Python 3.8+)."""
import argparse
import csv
import io
import json
import sys
from pathlib import Path

SAMPLE = Path(__file__).with_name("sample.csv")
MAX_BYTES = 2 * 1024 * 1024


def convert(stream):
    raw = stream.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        raise ValueError("input exceeds 2 MiB")
    reader = csv.reader(io.StringIO(raw.decode("utf-8-sig"), newline=""), strict=True)
    names = next(reader, None)
    if not names or any(not name.strip() for name in names):
        raise ValueError("expected a non-empty header for each column")
    if len(set(names)) != len(names):
        raise ValueError("duplicate header names")
    output, seen = [], set()
    for row in reader:
        if not row:
            continue
        if len(row) != len(names):
            raise ValueError(f"line {reader.line_num}: expected {len(names)} columns, got {len(row)}")
        key = tuple(row)
        if key not in seen:
            seen.add(key)
            output.append(dict(zip(names, row)))
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", nargs="?", help="local UTF-8 CSV path; '-' reads stdin; omitted uses sample.csv")
    args = parser.parse_args()
    try:
        if args.input == "-":
            result = convert(sys.stdin.buffer)
        else:
            with Path(args.input or SAMPLE).open("rb") as stream:
                result = convert(stream)
    except (csv.Error, OSError, ValueError) as exc:
        print(f"CSV error: {exc}", file=sys.stderr)
        return 2
    sys.stdout.buffer.write((json.dumps(result, ensure_ascii=False, indent=2) + "\n").encode("utf-8"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
