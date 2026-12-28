#!/usr/bin/env python3
"""Audit an ASCII tile map: reachability, path length, connectivity, landmarks and sight.

Pure standard library. Coordinates are zero-based x,y with (0,0) at the top-left.

Examples:
  python level_audit.py level.map --walk GSDFP --start 10,9 --goal 14,2 --landmark 4,0 --landmark 16,9
  python level_audit.py level.map --walk . --start 0,0 --goal 4,0 --require-connected --json
"""
from __future__ import annotations

import argparse
import json
from collections import deque
from pathlib import Path

DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))


def parse_xy(text: str) -> tuple[int, int]:
    x, y = text.split(",", 1)
    return int(x), int(y)


def line_of_sight(rows: list[str], a: tuple[int, int], b: tuple[int, int], see_through: set[str]) -> bool:
    """Bresenham-ish grid ray: intermediate cells must be transparent (or the target)."""
    x0, y0 = a
    x1, y1 = b
    dx, dy = abs(x1 - x0), abs(y1 - y0)
    sx = 1 if x0 < x1 else -1
    sy = 1 if y0 < y1 else -1
    err = dx - dy
    x, y = x0, y0
    steps = 0
    while not (x == x1 and y == y1) and steps < 500:
        steps += 1
        e2 = 2 * err
        if e2 > -dy:
            err -= dy
            x += sx
        if e2 < dx:
            err += dx
            y += sy
        if (x, y) == (x1, y1):
            return True
        if 0 <= y < len(rows) and 0 <= x < len(rows[0]) and rows[y][x] not in see_through:
            return False
    return True


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("map_file")
    parser.add_argument("--walk", default="GSDFP", help="characters that are walkable")
    parser.add_argument("--start", required=True, help="x,y")
    parser.add_argument("--goal", action="append", default=[], help="x,y (repeatable)")
    parser.add_argument("--landmark", action="append", default=[], help="x,y (repeatable)")
    parser.add_argument("--see-through", default="GSDFPW", help="characters light / sight passes through")
    parser.add_argument("--require-connected", action="store_true")
    parser.add_argument("--max-path-steps", type=int, default=None)
    parser.add_argument("--min-landmarks", type=int, default=0)
    parser.add_argument("--min-landmarks-visible", type=int, default=0)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    problems: list[str] = []
    path = Path(args.map_file)
    rows: list[str] = []
    if not path.exists():
        problems.append(f"map file not found: {path}")
    else:
        rows = [line.rstrip("\n") for line in path.read_text(encoding="utf-8").splitlines() if line.strip() != ""]
        if not rows:
            problems.append("map is empty")
        elif len({len(r) for r in rows}) != 1:
            problems.append(f"rows have different lengths: {sorted(set(len(r) for r in rows))}")

    report: dict = {"file": str(path), "ok": False, "problems": problems}
    if problems:
        if args.json:
            print(json.dumps(report, indent=2))
        else:
            for p in problems:
                print(f"FAIL {p}")
        return 1

    height, width = len(rows), len(rows[0])
    walkable = set(args.walk)
    see_through = set(args.see_through)
    start = parse_xy(args.start)
    goals = [parse_xy(g) for g in args.goal]
    landmarks = [parse_xy(v) for v in args.landmark]

    def cell_at(p: tuple[int, int]) -> str | None:
        x, y = p
        if 0 <= x < width and 0 <= y < height:
            return rows[y][x]
        return None

    if cell_at(start) not in walkable:
        problems.append(f"start {start} is not walkable ({cell_at(start)!r})")
    for g in goals:
        if cell_at(g) not in walkable:
            problems.append(f"goal {g} is not walkable ({cell_at(g)!r})")
    if len(landmarks) < args.min_landmarks:
        problems.append(f"only {len(landmarks)} landmarks < required {args.min_landmarks}")

    dist: dict[tuple[int, int], int] = {}
    prev: dict[tuple[int, int], tuple[int, int] | None] = {}
    if cell_at(start) in walkable:
        q = deque([start])
        dist[start] = 0
        prev[start] = None
        while q:
            x, y = q.popleft()
            for dx, dy in DIRS:
                nx, ny = x + dx, y + dy
                if 0 <= nx < width and 0 <= ny < height and rows[ny][nx] in walkable and (nx, ny) not in dist:
                    dist[(nx, ny)] = dist[(x, y)] + 1
                    prev[(nx, ny)] = (x, y)
                    q.append((nx, ny))

    walkable_cells = [(x, y) for y in range(height) for x in range(width) if rows[y][x] in walkable]
    total_walkable = len(walkable_cells)
    reachable = len(dist)
    islands = 0
    seen: set[tuple[int, int]] = set()
    for cell in walkable_cells:
        if cell in seen:
            continue
        islands += 1
        q = deque([cell])
        seen.add(cell)
        while q:
            x, y = q.popleft()
            for dx, dy in DIRS:
                nx, ny = x + dx, y + dy
                if 0 <= nx < width and 0 <= ny < height and (nx, ny) not in seen and rows[ny][nx] in walkable:
                    seen.add((nx, ny))
                    q.append((nx, ny))

    if args.require_connected and reachable != total_walkable:
        problems.append(f"only {reachable}/{total_walkable} walkable cells reachable from start; {islands} island(s)")

    goal_reports = []
    for g in goals:
        d = dist.get(g)
        if d is None:
            problems.append(f"goal {g} is unreachable from start {start}")
        if d is not None and args.max_path_steps is not None and d > args.max_path_steps:
            problems.append(f"goal {g} needs {d} steps (> {args.max_path_steps})")
        goal_reports.append({"goal": list(g), "steps": d, "reachable": d is not None})

    landmark_reports = []
    visible_count = 0
    key_nodes = [start] + [g for g in goals if g in dist]
    for lm in landmarks:
        near = any(abs(lm[0] - x) + abs(lm[1] - y) <= 2 for (x, y) in dist)
        if not near:
            problems.append(f"landmark {lm} has no reachable walkable cell within 2 steps")
        visible_from = []
        for node in key_nodes:
            if line_of_sight(rows, node, lm, see_through | {cell_at(lm) or ""}):
                visible_from.append(list(node))
        if visible_from:
            visible_count += 1
        landmark_reports.append({"pos": list(lm), "char": cell_at(lm), "visible_from": visible_from, "near_reachable": near})
    if visible_count < args.min_landmarks_visible:
        problems.append(f"only {visible_count} landmarks visible from start/goals (< {args.min_landmarks_visible})")

    # Dead ends among reachable walkable cells (degree 1) excluding start/goals.
    protect = {start, *goals}
    dead_ends = 0
    branch_cells = 0
    for (x, y) in dist:
        degree = sum(1 for dx, dy in DIRS if 0 <= x + dx < width and 0 <= y + dy < height and (x + dx, y + dy) in dist)
        if degree >= 3:
            branch_cells += 1
        if degree == 1 and (x, y) not in protect:
            dead_ends += 1

    report.update({
        "size": f"{width}x{height}",
        "walkable_cells": total_walkable,
        "reachable_cells": reachable,
        "islands": islands,
        "goals": goal_reports,
        "dead_ends": dead_ends,
        "branch_cells": branch_cells,
        "landmarks": landmark_reports,
        "landmarks_visible": visible_count,
        "problems": problems,
        "ok": not problems,
    })

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        mark = "PASS" if report["ok"] else "FAIL"
        print(
            f"{mark} {report['file']} size={report['size']} walkable={reachable}/{total_walkable} "
            f"islands={islands} dead_ends={dead_ends} branch={branch_cells} landmarks_visible={visible_count}"
        )
        for g in goal_reports:
            print(f"     goal {tuple(g['goal'])} steps={g['steps']}")
        for problem in problems:
            print(f"     - {problem}")
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
