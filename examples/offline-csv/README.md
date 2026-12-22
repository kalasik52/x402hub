# Offline CSV → JSON

Try this small data-cleaning task locally. It is not a hosted API response or a marketplace integration. Only Python's standard library is used.

From the repository root, with Python 3.8 or later installed:

```sh
python3 -I examples/offline-csv/csv_to_json.py
python3 -I examples/offline-csv/csv_to_json.py "my data.csv"
python3 -I examples/offline-csv/test_csv_to_json.py
```

On Windows use `py -3 -I` instead of `python3 -I`. Omit the input path for the bundled sample. Use `-` for standard input. JSON is written to standard output as UTF-8. Invalid input returns exit code 2 with a diagnostic on standard error and no partial JSON.

Three data rows in [sample.csv](./sample.csv) produce these two records:

```json
[
  {"sku": "001", "name": "Mug, blue", "price": "15.50"},
  {"sku": "002", "name": "Notebook \"A5\"", "price": "07.00"}
]
```

UTF-8 CSV (optional BOM), comma separator, double-quoted fields, doubled quote escaping, and embedded newlines use Python's CSV reader in strict mode. The header must contain unique, non-blank names. Blank records are ignored; empty fields in a row are preserved. Deduplication compares the **entire row**, keeping the first occurrence and file order. All values remain strings: no loss of leading zeros and no conversion to floats. A header with no records produces `[]`. The demo accepts files up to 2 MiB; Python's CSV field-size limit also applies.
