#!/usr/bin/env python3
"""Validate the Pixel Forge skill family: structure, links, scripts, secrets, evals.

Run from anywhere:
  python3 skills/scripts/validate_skills.py
  python3 skills/scripts/validate_skills.py --json
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import re
import sys
from pathlib import Path

EM_DASH = "\u2014"
SECRET_PATTERNS = [
    re.compile(r"sb_publishable_[A-Za-z0-9_-]{8,}"),
    re.compile(r"sk-[A-Za-z0-9]{20,}"),
    re.compile(r"ghp_[A-Za-z0-9]{20,}"),
    re.compile(r"AKIA[0-9A-Z]{16}"),
    re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
]
LINK_RE = re.compile(r"\[[^\]]*\]\((?!https?://|#|mailto:)([^)]+)\)")
URL_RE = re.compile(r"https?://[^\s)>`]+")


def parse_frontmatter(text: str) -> tuple[dict[str, str], int]:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return {}, 0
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
    return fields, i + 1


def load_eval_module(root: Path):
    path = root / "skills" / "evals" / "run_trigger_evals.py"
    spec = importlib.util.spec_from_file_location("run_trigger_evals", path)
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(mod)
    return mod


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=str(Path(__file__).resolve().parents[2]))
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    root = Path(args.root)
    problems: list[str] = []
    skills_report = []

    skill_dirs = sorted(p for p in (root / "skills").iterdir() if p.is_dir() and (p / "SKILL.md").is_file())
    if len(skill_dirs) < 8:
        problems.append(f"only {len(skill_dirs)} skills found; expected at least 8")
    names = set()
    for d in skill_dirs:
        rel = str(d.relative_to(root))
        fm, body_start = parse_frontmatter((d / "SKILL.md").read_text(encoding="utf-8"))
        name = fm.get("name", "")
        desc = fm.get("description", "")
        if name != d.name:
            problems.append(f"{rel}: frontmatter name {name!r} != folder {d.name!r}")
        if name in names:
            problems.append(f"{rel}: duplicate skill name {name}")
        names.add(name)
        if not (60 <= len(desc) <= 700):
            problems.append(f"{rel}: description length {len(desc)} outside 60..700")
        if not fm.get("example-prompt"):
            problems.append(f"{rel}: missing example-prompt")
        for must in ("Use when", "Not for"):
            if must.lower() not in desc.lower():
                problems.append(f"{rel}: description should state '{must}'")
        text = (d / "SKILL.md").read_text(encoding="utf-8")
        lines = text.splitlines()
        if len(lines) > 260:
            problems.append(f"{rel}: SKILL.md has {len(lines)} lines (>260); move detail to references/")
        if len(re.findall(r"^## ", text, re.M)) < 4:
            problems.append(f"{rel}: SKILL.md needs at least 4 level-2 sections")
        if EM_DASH in text:
            problems.append(f"{rel}: contains an em dash")
        for pat in SECRET_PATTERNS:
            if pat.search(text):
                problems.append(f"{rel}: looks like a secret token")
        for target in LINK_RE.findall(text):
            clean = target.split("#", 1)[0].strip()
            if clean and not (d / clean).exists():
                problems.append(f"{rel}: broken relative link {target}")
        for ref in re.findall(r"`(scripts/[A-Za-z0-9_./-]+)`", text):
            if not (d / ref).exists():
                problems.append(f"{rel}: referenced script missing: {ref}")
        sources = d / "references" / "sources.md"
        if not sources.exists():
            problems.append(f"{rel}: missing references/sources.md")
        else:
            src_text = sources.read_text(encoding="utf-8")
            urls = URL_RE.findall(src_text)
            if len(set(urls)) < 4:
                problems.append(f"{rel}: references/sources.md has only {len(set(urls))} distinct URLs (<4)")
            if EM_DASH in src_text:
                problems.append(f"{rel}: sources.md contains an em dash")
        for py in sorted((d / "scripts").glob("*.py")) if (d / "scripts").is_dir() else []:
            try:
                compile(py.read_text(encoding="utf-8"), str(py), "exec")
            except SyntaxError as exc:
                problems.append(f"{rel}: script syntax error {py.name}: {exc}")
        skills_report.append({
            "name": name, "dir": rel, "lines": len(lines), "description_chars": len(desc),
            "has_scripts": bool(list((d / "scripts").glob("*.py"))) if (d / "scripts").is_dir() else False,
            "ok": True,
        })

    # Common eval dataset validation.
    try:
        mod = load_eval_module(root)
        skills = mod.load_skills(root)
        data = json.loads((root / "skills" / "evals" / "triggers.json").read_text(encoding="utf-8"))
        eval_problems, _ = mod.validate(data, skills)
        problems.extend(f"evals: {p}" for p in eval_problems)
        eval_count = len(data)
    except Exception as exc:
        problems.append(f"evals: cannot validate dataset: {exc}")
        eval_count = 0

    # Check for common placeholder words.
    for md in (root / "skills").rglob("*.md"):
        txt = md.read_text(encoding="utf-8")
        if EM_DASH in txt:
            problems.append(f"{md.relative_to(root)}: contains an em dash")
        if re.search(r"\b(TODO|FIXME|TBD)\b", txt):
            problems.append(f"{md.relative_to(root)}: placeholder word TODO/FIXME/TBD")

    report = {
        "root": str(root), "skill_count": len(skill_dirs), "eval_count": eval_count,
        "skills": skills_report, "problems": problems, "ok": not problems,
    }
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        for s in skills_report:
            print(
                f"PASS skill {s['name']} lines={s['lines']} desc={s['description_chars']}ch "
                f"scripts={'yes' if s['has_scripts'] else 'no'}"
            )
        print(f"{'PASS' if not problems else 'FAIL'} skill family: {len(skill_dirs)} skills, {eval_count} eval prompts, {len(problems)} problem(s)")
        for p in problems:
            print(f"     - {p}")
    return 0 if not problems else 1


if __name__ == "__main__":
    raise SystemExit(main())
