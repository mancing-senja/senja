#!/usr/bin/env python3
"""Validate and optionally run Pixel Forge trigger evals.

--check validates the dataset offline against skills/*/SKILL.md.
--heuristic scores descriptions with a transparent TF-IDF word-overlap router.
It is a sanity check that descriptions contain distinct vocabulary, NOT a model
judge. A real model judge can be wired later without changing the dataset.
"""
from __future__ import annotations

import argparse
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path

KINDS = ("should", "near-miss", "combo", "none")
REQUIRED = {"id", "prompt", "expected", "kind"}
STOP = set("""
a an the and or for to of in on with without from by is are be this that it its as at into
gue gua gue mau bikin buat yang dan di ke dari ini itu ada atau sama biar nggak gak ga
cara gimana bagaimana tolong bantu deh kayak pas terus lalu juga masih udah sudah bisa
aku saya kita kita punya pakai pake dalam luar atas bawah saja aja tuh sih kok setup
""".split())


def parse_frontmatter(text: str) -> dict[str, str]:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return {}
    fields: dict[str, str] = {}
    i = 1
    while i < len(lines) and lines[i].strip() != "---":
        m = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", lines[i])
        i += 1
        if not m:
            continue
        key, val = m.group(1), m.group(2).strip()
        if val in {">", "|", ">-", "|-", ">+", "|+"}:
            block = []
            while i < len(lines) and lines[i].strip() != "---" and (not lines[i].strip() or lines[i][:1] in " \t"):
                if lines[i].strip():
                    block.append(lines[i].strip())
                i += 1
            val = " ".join(block)
        fields[key] = val.strip().strip('"').strip("'")
    return fields


def load_skills(root: Path) -> dict[str, dict[str, str]]:
    skills = {}
    for path in sorted((root / "skills").glob("*/SKILL.md")):
        fm = parse_frontmatter(path.read_text(encoding="utf-8"))
        name = fm.get("name") or path.parent.name
        skills[name] = {"description": fm.get("description", ""), "path": str(path.relative_to(root))}
    return skills


def validate(data: object, skills: dict[str, dict[str, str]]) -> tuple[list[str], list[str]]:
    problems: list[str] = []
    if not isinstance(data, list):
        return ["top level must be a JSON list"], []
    seen: set[str] = set()
    should = Counter()
    near = Counter()
    for idx, item in enumerate(data):
        if not isinstance(item, dict):
            problems.append(f"item {idx}: must be an object")
            continue
        missing = REQUIRED - set(item)
        if missing:
            problems.append(f"item {idx}: missing {sorted(missing)}")
            continue
        extra = set(item) - REQUIRED - {"notes"}
        if extra:
            problems.append(f"item {idx}: unknown fields {sorted(extra)}")
        item_id = item["id"]
        if not isinstance(item_id, str) or not item_id:
            problems.append(f"item {idx}: empty id")
            continue
        if item_id in seen:
            problems.append(f"{item_id}: duplicate id")
        seen.add(item_id)
        if item["kind"] not in KINDS:
            problems.append(f"{item_id}: bad kind {item['kind']!r}")
        if not isinstance(item["prompt"], str) or len(item["prompt"].strip()) < 8:
            problems.append(f"{item_id}: prompt too short")
        expected = item["expected"]
        if not isinstance(expected, list) or any(not isinstance(x, str) for x in expected):
            problems.append(f"{item_id}: expected must be a list of skill names")
            continue
        for name in expected:
            if name not in skills:
                problems.append(f"{item_id}: unknown skill {name!r}")
        target = item_id.split(".", 1)[0]
        if item["kind"] in ("should", "near-miss") and target not in skills:
            problems.append(f"{item_id}: id prefix {target!r} is not a skill")
        if item["kind"] == "should":
            should[target] += 1
            if target not in expected:
                problems.append(f"{item_id}: should item must expect {target}")
        if item["kind"] == "near-miss":
            near[target] += 1
            if target in expected:
                problems.append(f"{item_id}: near-miss must not expect its own skill {target}")
        if item["kind"] == "combo" and len(expected) < 2:
            problems.append(f"{item_id}: combo needs at least 2 expected skills")
        if item["kind"] == "none" and expected:
            problems.append(f"{item_id}: none item must expect []")
    for name in skills:
        if should[name] < 3:
            problems.append(f"{name}: only {should[name]} should prompts (<3)")
        if near[name] < 1:
            problems.append(f"{name}: only {near[name]} near-miss prompts (<1)")
    return problems, []


def tokens(text: str) -> list[str]:
    raw = re.findall(r"[a-zA-Z0-9]+", text.lower())
    out = []
    for tok in raw:
        tok = tok.strip(".-+")
        if len(tok) < 3 or tok in STOP:
            continue
        if tok.endswith("nya") and len(tok) > 5:
            tok = tok[:-3]
        out.append(tok)
    return out


def heuristic_select(prompt: str, skills: dict[str, dict[str, str]], threshold: float = 0.055, max_pick: int = 4) -> list[str]:
    # Heuristic ignores the "Not for" clause because a bag-of-words router cannot parse negation.
    docs = {name: set(tokens(re.sub(r"Not for[^.]*\.", " ", meta["description"]))) for name, meta in skills.items()}
    df = Counter()
    for toks in docs.values():
        df.update(toks)
    n = max(1, len(docs))
    idf = {tok: math.log(1 + n / freq) for tok, freq in df.items()}
    ptoks = set(tokens(prompt))
    if not ptoks:
        return []
    scored = []
    for name, dtoks in docs.items():
        overlap = ptoks & dtoks
        if not overlap:
            scored.append((0.0, name))
            continue
        score = sum(idf.get(t, 1.0) for t in overlap) / math.sqrt(max(1, len(ptoks)) * max(1, len(dtoks)))
        scored.append((score, name))
    scored.sort(reverse=True)
    top = scored[0][0]
    if top < threshold:
        return []
    picked = [name for score, name in scored if score >= max(threshold, top * 0.60)][:max_pick]
    return sorted(picked)


def score_item(item: dict, picked: list[str]) -> bool:
    exp = set(item["expected"])
    got = set(picked) - {"pixel-game-forge"} if False else set(picked)
    if item["kind"] in ("should", "combo"):
        return exp.issubset(got)
    if item["kind"] == "near-miss":
        target = item["id"].split(".", 1)[0]
        return target not in got and exp.issubset(got)
    return len(got) == 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=str(Path(__file__).resolve().parents[2]))
    parser.add_argument("--evals", default=str(Path(__file__).resolve().parent / "triggers.json"))
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--heuristic", action="store_true")
    parser.add_argument("--threshold", type=float, default=0.055)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    root = Path(args.root)
    skills = load_skills(root)
    data = json.loads(Path(args.evals).read_text(encoding="utf-8"))
    problems, _ = validate(data, skills)
    if problems:
        for p in problems:
            print(f"FAIL {p}")
        print(f"Eval dataset invalid: {len(problems)} problem(s)")
        return 1
    print(f"PASS eval dataset: {len(data)} prompts across {len(skills)} skills")
    kinds = Counter(item["kind"] for item in data)
    print("     kinds: " + ", ".join(f"{k}={kinds[k]}" for k in KINDS))
    if not args.heuristic:
        return 0

    rows = []
    passed = 0
    tp = fp = fn = 0
    for item in data:
        picked = heuristic_select(item["prompt"], skills, threshold=args.threshold)
        ok = score_item(item, picked)
        passed += int(ok)
        exp = set(item["expected"])
        got = set(picked)
        tp += len(exp & got)
        fp += len(got - exp)
        fn += len(exp - got)
        rows.append({
            "id": item["id"], "kind": item["kind"], "ok": ok,
            "expected": sorted(exp), "picked": picked, "prompt": item["prompt"],
        })
    rate = passed / len(data)
    precision = tp / max(1, tp + fp)
    recall = tp / max(1, tp + fn)
    by_kind = {k: round(sum(1 for r in rows if r["kind"] == k and r["ok"]) / max(1, kinds[k]), 3) for k in KINDS}
    print(
        f"HEURISTIC router: pass {passed}/{len(data)} ({rate:.1%}) "
        f"precision={precision:.3f} recall={recall:.3f} by_kind={by_kind}"
    )
    for row in rows:
        if not row["ok"]:
            print(f"  MISS {row['id']} [{row['kind']}] picked={row['picked']} expected={row['expected']} :: {row['prompt']}")
    if args.json:
        print(json.dumps({"pass": passed, "total": len(data), "rate": rate, "precision": precision, "recall": recall, "by_kind": by_kind, "rows": rows}, indent=2))
    return 0 if passed / len(data) >= 0.85 else 1


if __name__ == "__main__":
    raise SystemExit(main())
