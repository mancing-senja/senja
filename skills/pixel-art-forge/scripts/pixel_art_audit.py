#!/usr/bin/env python3
"""Audit pixel-art PNGs for size, palette, alpha, value structure, speckle and seams.

Requires Pillow. Exits 1 when a requested constraint fails.

Examples:
  python pixel_art_audit.py sheet.png --max-colors 48 --expect-size 1040x560
  python pixel_art_audit.py actor.png --require-alpha --max-colors 24 --json
  python pixel_art_audit.py grass.png --seam --max-seam 1.6
  python pixel_art_audit.py scene.png --max-isolated-pct 8 --min-luma-range 24
"""
from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from pathlib import Path

try:
    from PIL import Image
except Exception as exc:  # pragma: no cover - environment guard
    print(f"Pillow is required: {exc}", file=sys.stderr)
    sys.exit(2)


def luma(r: int, g: int, b: int) -> float:
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def color_dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
    return (abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])) / 3.0


def seam_ratio(im: Image.Image, axis: str) -> float | None:
    """Compare wrapped edge steps with interior neighbour steps.

    Values near 1.0 mean the wrapped edge looks like any other row/column pair.
    A large ratio (> 1.6) suggests a visible repeat seam.
    """
    w, h = im.size
    px = im.convert("RGBA").load()

    def diff(a: tuple[int, int, int, int], b: tuple[int, int, int, int]) -> float:
        if a[3] < 128 or b[3] < 128:
            return 0.0
        return color_dist(a, b)

    if axis == "x":
        if w < 3:
            return None
        edge = sum(diff(px[w - 1, y], px[0, y]) for y in range(h)) / max(1, h)
        inner = sum(
            diff(px[x, y], px[x + 1, y]) for y in range(h) for x in range(w - 1)
        ) / max(1, h * (w - 1))
    else:
        if h < 3:
            return None
        edge = sum(diff(px[x, h - 1], px[x, 0]) for x in range(w)) / max(1, w)
        inner = sum(
            diff(px[x, y], px[x, y + 1]) for x in range(w) for y in range(h - 1)
        ) / max(1, w * (h - 1))
    if inner < 0.05:
        return 0.0 if edge < 0.05 else 99.0
    return edge / inner


def structure_metrics(im: Image.Image) -> dict:
    """Measure dark share, edge density and isolated speckle on the opaque mask."""
    w, h = im.size
    px = im.convert("RGBA").load()
    opaque = [[px[x, y][3] >= 128 for x in range(w)] for y in range(h)]
    total = sum(sum(row) for row in opaque)
    if total == 0:
        return {"dark_share_pct": 0.0, "edge_density_pct": 0.0, "isolated_pct": 0.0}

    dark = 0
    isolated = 0
    for y in range(h):
        for x in range(w):
            if not opaque[y][x]:
                continue
            p = px[x, y]
            if luma(p[0], p[1], p[2]) < 32:
                dark += 1
            neighbours = []
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if 0 <= nx < w and 0 <= ny < h and opaque[ny][nx]:
                    neighbours.append((px[nx, ny][0], px[nx, ny][1], px[nx, ny][2]))
            if not neighbours:
                isolated += 1
            elif all(color_dist((p[0], p[1], p[2]), q) >= 24 for q in neighbours):
                isolated += 1

    edges = 0
    pairs = 0
    for y in range(h):
        for x in range(w):
            if not opaque[y][x]:
                continue
            p = (px[x, y][0], px[x, y][1], px[x, y][2])
            for nx, ny in ((x + 1, y), (x, y + 1)):
                if nx < w and ny < h and opaque[ny][nx]:
                    pairs += 1
                    q = (px[nx, ny][0], px[nx, ny][1], px[nx, ny][2])
                    if color_dist(p, q) >= 24:
                        edges += 1
    return {
        "dark_share_pct": round(100.0 * dark / total, 1),
        "edge_density_pct": round(100.0 * edges / max(1, pairs), 1),
        "isolated_pct": round(100.0 * isolated / total, 1),
    }


def audit_file(path: Path, args: argparse.Namespace) -> dict:
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    pixels = list(im.get_flattened_data()) if hasattr(im, "get_flattened_data") else list(im.getdata())
    opaque = [(r, g, b) for r, g, b, a in pixels if a >= 128]
    colors = Counter(opaque)
    unique = len(colors)
    transparent_pct = round(100.0 * (len(pixels) - len(opaque)) / max(1, len(pixels)), 2)
    problems: list[str] = []

    if args.expect_size:
        try:
            ew, eh = (int(v) for v in args.expect_size.lower().split("x", 1))
        except ValueError:
            ew, eh = -1, -1
        if (ew, eh) != (w, h):
            problems.append(f"size {w}x{h} != expected {args.expect_size}")

    if not opaque:
        problems.append("image has no opaque pixels")
    if args.require_alpha and all(a >= 250 for _, _, _, a in pixels):
        problems.append("no transparent pixels (alpha channel is fully opaque)")
    if args.min_colors is not None and unique < args.min_colors:
        problems.append(f"only {unique} colors (< {args.min_colors})")
    if args.max_colors is not None and unique > args.max_colors:
        problems.append(f"{unique} unique colors (> {args.max_colors})")

    lumas = [luma(*c) for c in opaque]
    luma_range = [round(min(lumas), 1), round(max(lumas), 1)] if lumas else [0, 0]
    if opaque and luma_range[1] - luma_range[0] < args.min_luma_range:
        problems.append(
            f"luma range {luma_range[1] - luma_range[0]:.1f} < {args.min_luma_range}"
        )

    structure = structure_metrics(im)
    if args.max_isolated_pct is not None and structure["isolated_pct"] > args.max_isolated_pct:
        problems.append(
            f"isolated speckle {structure['isolated_pct']}% > {args.max_isolated_pct}%"
        )
    if args.min_edge_density is not None and structure["edge_density_pct"] < args.min_edge_density:
        problems.append(
            f"edge density {structure['edge_density_pct']}% < {args.min_edge_density}%"
        )
    if args.max_dark_share is not None and structure["dark_share_pct"] > args.max_dark_share:
        problems.append(
            f"dark share {structure['dark_share_pct']}% > {args.max_dark_share}%"
        )

    top = [
        {"hex": "#%02x%02x%02x" % c, "share": round(100.0 * n / len(opaque), 1)}
        for c, n in colors.most_common(8)
    ]

    seams = None
    if args.seam:
        rx = seam_ratio(im, "x")
        ry = seam_ratio(im, "y")
        seams = {"x": None if rx is None else round(rx, 2), "y": None if ry is None else round(ry, 2)}
        for axis, value in seams.items():
            if value is not None and value > args.max_seam:
                problems.append(f"seam {axis} ratio {value} > {args.max_seam}")

    return {
        "file": str(path),
        "size": f"{w}x{h}",
        "unique_colors": unique,
        "transparent_pct": transparent_pct,
        "luma_range": luma_range,
        "structure": structure,
        "top_colors": top,
        "seams": seams,
        "problems": problems,
        "ok": not problems,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("files", nargs="+", help="PNG files to audit")
    parser.add_argument("--max-colors", type=int, default=None)
    parser.add_argument("--min-colors", type=int, default=2)
    parser.add_argument("--expect-size", default=None, help="WxH, e.g. 64x64")
    parser.add_argument("--require-alpha", action="store_true")
    parser.add_argument("--min-luma-range", type=float, default=18.0)
    parser.add_argument("--max-isolated-pct", type=float, default=None)
    parser.add_argument("--min-edge-density", type=float, default=None)
    parser.add_argument("--max-dark-share", type=float, default=None)
    parser.add_argument("--seam", action="store_true", help="test wrapped edge continuity")
    parser.add_argument("--max-seam", type=float, default=1.6)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    reports = []
    for raw in args.files:
        path = Path(raw)
        if not path.exists():
            reports.append({"file": raw, "ok": False, "problems": ["file not found"]})
            continue
        try:
            reports.append(audit_file(path, args))
        except Exception as exc:  # keep auditing the rest of the batch
            reports.append({"file": raw, "ok": False, "problems": [f"cannot read image: {exc}"]})

    failed = [r for r in reports if not r["ok"]]
    if args.json:
        print(json.dumps(reports, indent=2))
    else:
        for r in reports:
            mark = "PASS" if r["ok"] else "FAIL"
            st = r.get("structure", {})
            print(
                f"{mark} {r['file']} size={r.get('size')} colors={r.get('unique_colors')} "
                f"luma={r.get('luma_range')} isolated={st.get('isolated_pct')}% "
                f"edges={st.get('edge_density_pct')}%"
            )
            if r.get("seams"):
                print(f"     seams={r['seams']}")
            for problem in r.get("problems", []):
                print(f"     - {problem}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
