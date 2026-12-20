#!/usr/bin/env python3
"""Convert datasets/scenarios.jsonl to Apache Parquet with an explicit schema."""

import json
import sys
from pathlib import Path
import pyarrow as pa
import pyarrow.parquet as pq


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("Usage: jsonl_to_parquet.py <input.jsonl> <output.parquet>")

    src = Path(sys.argv[1])
    dst = Path(sys.argv[2])

    rows = [json.loads(line) for line in src.read_text(encoding="utf-8").splitlines() if line.strip()]
    if not rows:
        raise SystemExit("No rows found in input JSONL.")

    schema = pa.schema(
        [
            ("row_id", pa.string()),
            ("scenario_id", pa.string()),
            ("module_id", pa.string()),
            ("module_slug", pa.string()),
            ("module_title", pa.string()),
            ("locale", pa.string()),
            ("drill_type", pa.string()),
            ("audience", pa.string()),
            ("difficulty", pa.string()),
            ("unesco_dimensions", pa.list_(pa.string())),
            ("title", pa.string()),
            ("context", pa.string()),
            ("question", pa.string()),
            ("material_source_origin", pa.string()),
            ("material_json", pa.string()),
            ("options_json", pa.string()),
            ("correct_option_id", pa.string()),
            ("explanation", pa.string()),
            ("verification_steps", pa.list_(pa.string())),
            ("grounded_in_event", pa.string()),
            ("grounded_in_url", pa.string()),
            ("verified_at", pa.string()),
            ("references_json", pa.string()),
            ("license", pa.string()),
        ]
    )

    table = pa.Table.from_pylist(rows, schema=schema)
    pq.write_table(table, dst, compression="zstd")
    print(f"Wrote {table.num_rows} rows to {dst} ({dst.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
