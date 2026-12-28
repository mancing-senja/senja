#!/usr/bin/env python3
"""Audit a 9-slice UI texture for stretch safety and optionally render width previews.

Requires Pillow. Checks that the four corners are intact, the centre field and edge
middle bands are uniform enough to stretch without smearing ornaments or text, and
that slice insets fit the texture.

Examples:
  python ui_slice_audit.py panel.png --inset 8 --preview stretched.png --max-colors 48
  python ui_slice_audit.py panel.png --slice 8,10,8,10 --json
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


def parse_insets(text: str) -> tuple[int, int, int, int]:
    parts = [int(v.strip()) for v in text.split(",")]
    if len(parts) == 1:
        return (parts[0],) * 4
    if len(parts) == 4:
        return parts[0], parts[1], parts[2], parts[3]
    raise ValueError("slice must be one inset or four comma-separated insets: top,right,bottom,left")


def draw_nine_slice(tex: Image.Image, box: tuple[int, int, int, int], inset: tuple[int, int, int, int]) -> Image.Image:
    x, y, w, h = box
    sw, sh = tex.size
    t, r, b, l = inset
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    if w < l + r or h < t + b:
        # Too small for nine-slice: scale whole texture (caller reports it).
        return tex.resize((w, h), Image.Resampling.NEAREST)
    sx = [0, l, sw - r, sw]
    sy = [0, t, sh - b, sh]
    dx = [x, x + l, x + w - r, x + w]
    dy = [y, y + t, y + h - b, y + h]
    for row in range(3):
        for col in range(3):
            src = tex.crop((sx[col], sy[row], sx[col + 1], sy[row + 1]))
            tw, th = dx[col + 1] - dx[col], dy[row + 1] - dy[row]
            if tw <= 0 or th <= 0:
                continue
            if src.width == 0 or src.height == 0:
                continue
            out.paste(src.resize((tw, th), Image.Resampling.NEAREST), (dx[col], dy[row]))
    return out


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("file")
    parser.add_argument("--inset", type=int, default=None)
    parser.add_argument("--slice", default=None, help="top,right,bottom,left or one value")
    parser.add_argument("--max-colors", type=int, default=48)
    parser.add_argument("--max-center-colors", type=int, default=4)
    parser.add_argument("--preview", default=None)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    path = Path(args.file)
    problems: list[str] = []
    report: dict = {"file": args.file}
    if not path.exists():
        report.update({"ok": False, "problems": ["file not found"]})
    else:
        try:
            im = Image.open(path).convert("RGBA")
            inset = parse_insets(args.slice if args.slice else str(args.inset if args.inset is not None else 8))
            w, h = im.size
            t, r, b, l = inset
            if l + r >= w or t + b >= h:
                problems.append(f"insets {inset} do not fit texture {w}x{h}")
            px = im.load()

            def unique_colors(box: tuple[int, int, int, int]) -> int:
                x0, y0, x1, y1 = box
                cols = set()
                for yy in range(y0, y1):
                    for xx in range(x0, x1):
                        p = px[xx, yy]
                        if p[3] >= 128:
                            cols.add((p[0], p[1], p[2]))
                return len(cols)

            colors = set()
            for yy in range(h):
                for xx in range(w):
                    p = px[xx, yy]
                    if p[3] >= 128:
                        colors.add((p[0], p[1], p[2]))
            if len(colors) > args.max_colors:
                problems.append(f"{len(colors)} unique colors > {args.max_colors}")

            centre_colors = unique_colors((l, t, w - r, h - b))
            if centre_colors > args.max_center_colors:
                problems.append(
                    f"centre has {centre_colors} colors (> {args.max_center_colors}); stretching may smear detail"
                )

            mid_x0, mid_x1 = l, w - r
            mid_y0, mid_y1 = t, h - b
            edge_columns = {
                "top": [[px[xx, yy] for yy in range(0, t)] for xx in range(mid_x0, mid_x1)],
                "bottom": [[px[xx, yy] for yy in range(h - b, h)] for xx in range(mid_x0, mid_x1)],
            }
            edge_rows = {
                "left": [[px[xx, yy] for xx in range(0, l)] for yy in range(mid_y0, mid_y1)],
                "right": [[px[xx, yy] for xx in range(w - r, w)] for yy in range(mid_y0, mid_y1)],
            }
            for name, slices in edge_columns.items():
                if mid_x0 < mid_x1 and any(s != slices[0] for s in slices[1:]):
                    problems.append(f"{name} edge middle is not uniform along x; stretching would distort it")
            for name, slices in edge_rows.items():
                if mid_y0 < mid_y1 and any(s != slices[0] for s in slices[1:]):
                    problems.append(f"{name} edge middle is not uniform along y; stretching would distort it")

            corner_colors = {
                "tl": unique_colors((0, 0, l, t)),
                "tr": unique_colors((w - r, 0, w, t)),
                "bl": unique_colors((0, h - b, l, h)),
                "br": unique_colors((w - r, h - b, w, h)),
            }
            if any(v < 2 for v in corner_colors.values()):
                problems.append(f"corner ornament empty or flat: {corner_colors}")

            report.update({
                "size": f"{w}x{h}",
                "insets_trbl": list(inset),
                "unique_colors": len(colors),
                "centre_colors": centre_colors,
                "corner_colors": corner_colors,
            })

            if args.preview:
                scale = 2
                widths = [120, 200, 300]
                height = 64
                margin = 12
                total_w = sum(widths) + margin * (len(widths) + 1)
                canvas = Image.new("RGBA", (total_w, height + margin * 2), (13, 11, 28, 255))
                x = margin
                for dw in widths:
                    piece = draw_nine_slice(im, (x, margin, dw, height), inset)
                    canvas.alpha_composite(piece)
                    x += dw + margin
                preview_path = Path(args.preview)
                preview_path.parent.mkdir(parents=True, exist_ok=True)
                canvas.resize((canvas.width * scale, canvas.height * scale), Image.Resampling.NEAREST).save(preview_path)
                report["preview"] = str(preview_path)
        except Exception as exc:
            problems.append(f"cannot audit 9-slice: {exc}")
        report["problems"] = problems
        report["ok"] = not problems

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        mark = "PASS" if report.get("ok") else "FAIL"
        print(
            f"{mark} {report.get('file')} size={report.get('size')} insets={report.get('insets_trbl')} "
            f"colors={report.get('unique_colors')} centre_colors={report.get('centre_colors')}"
        )
        if report.get("preview"):
            print(f"     preview={report['preview']}")
        for problem in report.get("problems", []):
            print(f"     - {problem}")
    return 0 if report.get("ok") else 1


if __name__ == "__main__":
    raise SystemExit(main())
