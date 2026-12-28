# Release gate checklist

Use only the rows that apply, but mark every applicable row as pass, fail, or
not run with a reason. Record commit, date, command, and evidence path.

## Structure and logic
- [ ] Typecheck and production build pass on the exact commit under review.
- [ ] Rules/balance/save/simulation checks pass; negative cases included.
- [ ] Skill structure validator passes if skills changed.
- [ ] Eval dataset schema passes; heuristic and/or model-judge method named.

## Artifacts
- [ ] Character/cast sheet: palette count, alpha, luma range, anchor drift, duplicates.
- [ ] Tile set: every tile passes seam metric and 3x3 inspection.
- [ ] 9-slice texture: slice audit passes; 120/200/300 px previews inspected.
- [ ] VFX sheet: metadata matches measured peak/contact frame; last frame empty.
- [ ] Level map: start/goal walkable, connected, within path budget, landmarks visible.
- [ ] WAV exports: peak <= -1 dBFS, zero clips, speaker share >= 35%, attack/centroid bounds.

## Browser and devices
- [ ] Desktop viewport: zero page/console errors, primary loop completes.
- [ ] Phone portrait and landscape: zero horizontal overflow, touch targets >= 44 px.
- [ ] Keyboard and touch both complete the primary action.
- [ ] Reduced-motion emulation keeps state readable without pulse/shake.
- [ ] Reload/persistence check passes or localStorage absence is explained.
- [ ] Screenshots captured at native pixel scale, no stale pre-change capture.

## Integration and deploy
- [ ] Tests use disabled persistence, isolated ports, and no production writes.
- [ ] Live endpoint returns expected status and smoke action passes on the same day.
- [ ] Static solo versus multiplayer/tunnel endpoints labeled separately.
- [ ] No leftover test servers, browsers, or background processes owned by this run.

## Human evidence
- [ ] Audio audition note exists or "not auditioned" is stated.
- [ ] Playtest note exists or "no human playtest yet" is stated.
- [ ] Claims of fun/relaxing/alive are marked hypothesis until human data exists.

## Report template

| Claim | Check run | Result | Evidence path | Not covered |
|---|---|---|---|---|
| Example: palette locked | pixel_art_audit.py | 35 colors <= 48 | exports/audit.log | display color calibration |
