#!/usr/bin/env python3
"""Audit a code-drawn VFX contact sheet and optional metadata.

Checks uniform cells, per-row frame count, an empty tail frame (one-shots must end
empty), a measurable brightness peak, the declared contact frame, and palette size.

Examples:
  python pixel_vfx_audit.py fx-sheet.png --cell 96x64 --cols 8 --meta fx.json --json
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

try:
    from PIL import Image
except Exception as exc:  # pragma: no cover
    print(f"Pillow is required: {exc}", file=sys.stderr)
    sys.exit(2)


def luma(p: tuple[int, int, int]) -> float:
    return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]


def parse_pair(text: str) -> tuple[int, int]:
    w, h = text.lower().split("x", 1)
    return int(w), int(h)


def audit(path: Path, args: argparse.Namespace) -> dict:
    im = Image.open(path).convert("RGBA")
    cw, ch = parse_pair(args.cell)
    cols = args.cols
    rows = args.rows if args.rows is not None else im.height // ch
    problems: list[str] = []
    meta = None
    if args.meta:
        meta_path = Path(args.meta)
        if not meta_path.exists():
            problems.append(f"metadata not found: {meta_path}")
        else:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            if list(meta.get("cell", [])) != [cw, ch]:
                problems.append(f"meta cell {meta.get('cell')} != {[cw, ch]}")
            if meta.get("cols") != cols:
                problems.append(f"meta cols {meta.get('cols')} != {cols}")
            effects = meta.get("effects", [])
            if len(effects) != rows:
                problems.append(f"meta has {len(effects)} effects but sheet has {rows} rows")

    expected = (cw * cols, ch * rows)
    if im.size != expected:
        problems.append(f"size {im.width}x{im.height} != {expected[0]}x{expected[1]}")

    all_colors: set[tuple[int, int, int]] = set()
    effects_meta = []
    if meta and isinstance(meta.get("effects"), list):
        effects_meta = meta["effects"]
    row_reports = []

    for r in range(rows):
        row_meta = next((e for e in effects_meta if e.get("row") == r), None)
        frames_declared = row_meta.get("frames", cols) if row_meta else cols
        empty_last = row_meta.get("emptyLast", args.require_empty_last) if row_meta else args.require_empty_last
        non_empty = 0
        brightness: list[float] = []
        opaque_counts: list[int] = []
        for c in range(cols):
            cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            pixels = list(cell.get_flattened_data()) if hasattr(cell, "get_flattened_data") else list(cell.getdata())
            opaque = [p for p in pixels if p[3] >= 128]
            for p in opaque:
                all_colors.add((p[0], p[1], p[2]))
            opaque_counts.append(len(opaque))
            score = sum(luma((p[0], p[1], p[2])) for p in opaque)
            brightness.append(round(score, 1))
            if opaque:
                non_empty += 1
        peak_frame = max(range(frames_declared), key=lambda i: brightness[i]) if frames_declared > 0 else None
        last_frame = frames_declared - 1
        if frames_declared > cols:
            problems.append(f"row {r}: meta frames {frames_declared} > cols {cols}")
        if non_empty < args.min_nonempty:
            problems.append(f"row {r}: only {non_empty} non-empty frames (< {args.min_nonempty})")
        if empty_last:
            if last_frame < 0 or opaque_counts[last_frame] != 0:
                problems.append(f"row {r}: last frame {last_frame} is not empty ({opaque_counts[last_frame]} opaque px)")
            if peak_frame == last_frame:
                problems.append(f"row {r}: peak brightness sits on empty last frame")
        if row_meta and row_meta.get("contactFrame") is not None:
            expected_peak = int(row_meta["contactFrame"])
            offset = abs(peak_frame - expected_peak) if peak_frame is not None else 999
            if offset > args.max_peak_offset:
                problems.append(
                    f"row {r}: measured peak frame {peak_frame} != declared contactFrame {expected_peak}"
                )
        if row_meta and row_meta.get("fps") and row_meta.get("duration"):
            expected_frames = round(float(row_meta["duration"]) * float(row_meta["fps"])) + 1
            if abs(expected_frames - frames_declared) > 1:
                problems.append(
                    f"row {r}: duration*fps implies {expected_frames} frames, meta says {frames_declared}"
                )
        row_reports.append({
            "row": r,
            "id": row_meta.get("id") if row_meta else None,
            "declared_frames": frames_declared,
            "non_empty": non_empty,
            "peak_frame": peak_frame,
            "contact_frame": row_meta.get("contactFrame") if row_meta else None,
            "last_frame_opaque": opaque_counts[last_frame] if 0 <= last_frame < cols else None,
            "brightness": brightness[:frames_declared],
        })

    if len(all_colors) > args.max_colors:
        problems.append(f"{len(all_colors)} unique colors > {args.max_colors}")
    if not all_colors:
        problems.append("sheet has no opaque pixels")

    return {
        "file": str(path),
        "size": f"{im.width}x{im.height}",
        "cell": f"{cw}x{ch}",
        "cols": cols,
        "rows": rows,
        "unique_colors": len(all_colors),
        "effects": row_reports,
        "problems": problems,
        "ok": not problems,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("file")
    parser.add_argument("--cell", required=True)
    parser.add_argument("--cols", type=int, required=True)
    parser.add_argument("--rows", type=int, default=None)
    parser.add_argument("--meta", default=None)
    parser.add_argument("--require-empty-last", action="store_true")
    parser.add_argument("--min-nonempty", type=int, default=3)
    parser.add_argument("--max-peak-offset", type=int, default=0)
    parser.add_argument("--max-colors", type=int, default=48)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    path = Path(args.file)
    if not path.exists():
        report = {"file": args.file, "ok": False, "problems": ["file not found"]}
    else:
        try:
            report = audit(path, args)
        except Exception as exc:
            report = {"file": args.file, "ok": False, "problems": [f"cannot audit VFX sheet: {exc}"]}

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        mark = "PASS" if report.get("ok") else "FAIL"
        print(
            f"{mark} {report.get('file')} size={report.get('size')} grid={report.get('cols')}x{report.get('rows')} "
            f"colors={report.get('unique_colors')}"
        )
        for e in report.get("effects", []):
            print(
                f"     row {e['row']} {e.get('id') or ''} peak={e.get('peak_frame')} "
                f"declared={e.get('contact_frame')} nonempty={e.get('non_empty')} last_px={e.get('last_frame_opaque')}"
            )
        for problem in report.get("problems", []):
            print(f"     - {problem}")
    return 0 if report.get("ok") else 1


if __name__ == "__main__":
    raise SystemExit(main())
