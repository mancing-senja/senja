#!/usr/bin/env python3
"""Audit a uniform-cell pixel sprite sheet: grid, baseline anchor, duplicates, palette.

Requires Pillow. Checks every frame cell for content, measures the lowest opaque row
(foot baseline) and bottom-foot horizontal centre, rejects adjacent duplicate poses
inside a row, and counts palette colours across the whole sheet.

Examples:
  python pixel_sheet_audit.py walk.png --cell 24x32 --cols 4 --rows 4 --directions 4
  python pixel_sheet_audit.py cast.png --cell 24x32 --cols 6 --rows 2 --max-anchor-drift 1 --json
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

try:
    from PIL import Image
except Exception as exc:  # pragma: no cover
    print(f"Pillow is required: {exc}", file=sys.stderr)
    sys.exit(2)


def parse_pair(text: str) -> tuple[int, int]:
    w, h = text.lower().split("x", 1)
    return int(w), int(h)


def audit(path: Path, args: argparse.Namespace) -> dict:
    im = Image.open(path).convert("RGBA")
    cw, ch = parse_pair(args.cell)
    cols = args.cols
    rows = args.rows if args.rows is not None else im.height // ch
    problems: list[str] = []
    expected_size = (cw * cols, ch * rows)
    if im.size != expected_size:
        problems.append(f"size {im.width}x{im.height} != grid {expected_size[0]}x{expected_size[1]}")
    if args.directions is not None and rows != args.directions:
        problems.append(f"rows {rows} != expected directions {args.directions}")

    all_colors: set[tuple[int, int, int]] = set()
    row_reports = []
    baseline_values: list[int] = []
    duplicate_cells = 0
    empty_cells = 0

    for r in range(rows):
        hashes: list[str | None] = []
        foot_rows: list[int | None] = []
        foot_xs: list[float | None] = []
        row_colors: set[tuple[int, int, int]] = set()
        for c in range(cols):
            box = (c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)
            cell = im.crop(box)
            data = cell.tobytes()
            pixels = list(cell.get_flattened_data()) if hasattr(cell, "get_flattened_data") else list(cell.getdata())
            opaque = [(i % cw, i // cw, p) for i, p in enumerate(pixels) if p[3] >= 128]
            if not opaque:
                empty_cells += 1
                hashes.append(None)
                foot_rows.append(None)
                foot_xs.append(None)
                continue
            for _, _, p in opaque:
                row_colors.add((p[0], p[1], p[2]))
                all_colors.add((p[0], p[1], p[2]))
            rows_with = [y for _, y, _ in opaque]
            foot = max(rows_with)
            bottom_xs = [x for x, y, _ in opaque if y >= foot - 1]
            foot_rows.append(foot)
            foot_xs.append(round(sum(bottom_xs) / len(bottom_xs), 2))
            baseline_values.append(foot)
            h = hashlib.sha1(data).hexdigest()[:12]
            hashes.append(h)
        for c in range(1, cols):
            if hashes[c] is not None and hashes[c] == hashes[c - 1]:
                duplicate_cells += 1
                problems.append(f"row {r}: frame {c} is identical to frame {c - 1}")
        present = [v for v in foot_rows if v is not None]
        drift = (max(present) - min(present)) if present else 0
        if drift > args.max_anchor_drift:
            problems.append(f"row {r}: baseline drift {drift}px > {args.max_anchor_drift}px")
        if args.expect_foot_row is not None:
            for c, v in enumerate(foot_rows):
                if v is not None and v != args.expect_foot_row:
                    problems.append(f"row {r} frame {c}: foot row {v} != {args.expect_foot_row}")
        row_reports.append({
            "row": r,
            "foot_rows": foot_rows,
            "foot_x_bottom_centre": foot_xs,
            "baseline_drift_px": drift,
            "colors": len(row_colors),
        })

    if empty_cells > 0 and not args.allow_empty:
        problems.append(f"{empty_cells} empty frame cell(s)")
    if len(all_colors) > args.max_colors:
        problems.append(f"{len(all_colors)} unique colors > {args.max_colors}")
    if len(all_colors) < args.min_colors:
        problems.append(f"only {len(all_colors)} unique colors < {args.min_colors}")
    if duplicate_cells == 0 and args.require_motion and rows > 0 and cols < 2:
        problems.append("require-motion needs at least 2 columns")

    return {
        "file": str(path),
        "size": f"{im.width}x{im.height}",
        "cell": f"{cw}x{ch}",
        "cols": cols,
        "rows": rows,
        "unique_colors": len(all_colors),
        "empty_cells": empty_cells,
        "duplicate_adjacent_cells": duplicate_cells,
        "baseline_rows": row_reports,
        "problems": problems,
        "ok": not problems,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("file")
    parser.add_argument("--cell", required=True, help="WxH, e.g. 24x32")
    parser.add_argument("--cols", type=int, required=True)
    parser.add_argument("--rows", type=int, default=None)
    parser.add_argument("--directions", type=int, default=None)
    parser.add_argument("--max-anchor-drift", type=int, default=0)
    parser.add_argument("--expect-foot-row", type=int, default=None)
    parser.add_argument("--max-colors", type=int, default=48)
    parser.add_argument("--min-colors", type=int, default=3)
    parser.add_argument("--allow-empty", action="store_true")
    parser.add_argument("--require-motion", action="store_true", help="non-empty distinct poses are expected")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    path = Path(args.file)
    if not path.exists():
        report = {"file": args.file, "ok": False, "problems": ["file not found"]}
    else:
        try:
            report = audit(path, args)
        except Exception as exc:
            report = {"file": args.file, "ok": False, "problems": [f"cannot audit sheet: {exc}"]}

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        mark = "PASS" if report.get("ok") else "FAIL"
        print(
            f"{mark} {report.get('file')} size={report.get('size')} grid={report.get('cols')}x{report.get('rows')} "
            f"colors={report.get('unique_colors')} empty={report.get('empty_cells')} "
            f"dupes={report.get('duplicate_adjacent_cells')}"
        )
        for row in report.get("baseline_rows", []):
            print(f"     row {row['row']} foot_rows={row['foot_rows']} drift={row['baseline_drift_px']}")
        for problem in report.get("problems", []):
            print(f"     - {problem}")
    return 0 if report.get("ok") else 1


if __name__ == "__main__":
    raise SystemExit(main())
