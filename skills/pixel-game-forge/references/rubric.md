# Pixel Forge Skill Rubric

Score every dimension 0 to 2. Total is 24. This is a design review tool for a
skill or a game slice, not a substitute for running the build.

- **0** missing or misleading
- **1** present but vague, untested, or easy to game
- **2** concrete, bounded, and paired with a check

Grades: 20-24 production-ready; 15-19 usable with named gaps; 10-14 draft;
0-9 skeleton.

| # | Dimension | 2 looks like |
|---|---|---|
| 1 | Trigger description | Says what it does, when to use it, when NOT to use it, and names neighbours |
| 2 | Entry posture | One sentence fixes the working stance (measure first, brief always wins, no claim without evidence) |
| 3 | Mode routing | Explicit modes or entry checks; does not mix review-only with edit work |
| 4 | Flow externalization | Phases, gates, and a written artifact the next skill or reviewer can read |
| 5 | Stop gates | Clear conditions that block "done" (empty sheet tail, unreachable goal, clip, overlap) |
| 6 | Recovery | What to do after a failed check or interrupted run: baseline, smallest revert, rerun |
| 7 | Gotchas | Failure modes specific to this craft, not generic advice |
| 8 | Quantitative rigor | Measurable thresholds or formulas with units; no invented precision |
| 9 | Domain benchmarks | Reference ranges marked as defaults to tune, never universal laws |
| 10 | Progressive disclosure | SKILL.md under 260 lines; detail in references/; scripts only when they add a falsifiable check |
| 11 | Helper code | Executable auditors or tests with documented CLI and exit codes |
| 12 | Output and handoff | Writes evidence into the repo, names upstream inputs, and points to the next craft gate |

## How to use

1. Score the skill before and after a revision. Record the evidence for any
   score of 2.
2. A skill that scores 24 can still produce a bad game if nobody runs it. Apply
   the same rubric to the resulting build's brief, evidence log, and screenshots.
3. Keep one line per gap with the cheapest next action.
