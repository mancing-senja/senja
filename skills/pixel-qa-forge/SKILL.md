---
name: pixel-qa-forge
description: "Plan and run evidence-driven QA for pixel games and AI skills: baseline and build-look-fix rounds, static/logic/artifact/browser/deploy checks, realistic and near-miss evals, bug reproduction cards, and release gates. Use when auditing a build, verifying desktop and phone layouts, writing skill evals, or deciding whether a slice is ready to merge or deploy. Not for implementing game features or art direction. Triggers: QA game, cek build, cek rilis, audit, quality gate, eval skill, trigger near-miss, bug browser, HP, Playwright."
example-prompt: "Susun dan jalankan quality gate untuk game pixel: baseline, Playwright desktop dan HP, audit gambar/audio/peta, eval skill, cek tanpa error, lalu tulis bukti dan sisa risiko."
version: "2.0.0"
---

# Pixel QA Forge

Verification is a product feature. A green build is not proof that a game is
readable, fair, or finished. Work up an evidence ladder from cheap logic checks
to real-browser and human checks, and report skipped rungs honestly.

## 1. Baseline and evidence ladder

Before changing code or art, capture a baseline: current commit, failing
checks, one native-size screenshot, and the exact command that produced it.
After each change, run the cheapest check that can falsify the claim:

1. **Static:** typecheck, build, syntax compile, lint, skill validator,
   eval-dataset schema check. Catches broken structure.
2. **Deterministic logic:** unit/simulation checks on rules, balance, save
   migrations, reachability, hysteresis, and edge cases. No rendering.
3. **Artifact audits:** exported PNG sheets, tiles, 9-slice texture, VFX sheet
   plus metadata, WAV files, and ASCII map. These run in seconds and catch
   palette drift, baseline drift, empty tails, clipping, unreachable goals.
4. **Real browser:** open the built app at desktop, phone portrait, and phone
   landscape sizes; drive keyboard and touch; test reduced motion; assert zero
   page/console errors; export the audited artifacts from the running build.
5. **Integration and deploy:** verify room/server or static site responses, no
   writes to production persistence, clean logs, and live browser smoke.
6. **Human playtest:** 3 to 5 non-authors first; label everything before that
   as internal evidence. Only humans confirm fun, comfort, or audio pleasantness.

Do not replace a lower rung with a higher claim. A passing palette count does
not prove a scene looks good, and a passing Playwright run does not prove fun.

## 2. Build-look-fix rounds

A first working version is a blockout, not the deliverable.

- Timebox look rounds (every 3 to 8 minutes), one visual change per round,
  compare at native game scale on the real background, keep what is better and
  revert what is worse.
- Stop adding at roughly 80% of the budget; reserve the last 20% for capture,
  checks, and handoff. A final capture must be taken after the last change.
- If two rounds bring no visible gain, stop and write what was tried. Do not
  pad the loop with "one more tweak" that cannot be seen at 1x.
- Baseline, round screenshots, and final evidence live in the repo; scratch
  and raw temp logs are deleted after use.

## 3. Test design that can fail

- Every assertion names an observable outcome: a count, a pixel bound, a state
  transition, a DOM value, a response code, or a file property.
- Include negative paths: empty sheets, hidden goals, silent audio, blocked
  storage, reduced motion, tiny screens, missing network, and repeated taps.
- Use realistic skill evals: prompts typed casually, including indirect
  symptoms and near-misses that share words with a neighbour skill. Validate
  schema, unique ids, expected skills, and minimum coverage per skill.
- **Routing honesty:** a lexical/TF-IDF heuristic checks that descriptions
  contain distinct vocabulary. It is not a model judge. If no independent
  model judge was run, write "heuristic routing check only" and never quote it
  as model accuracy.
- Test the real generator: export WAVs from the browser's synth, sheets from
  the live drawing functions, and the map from the running world. Hand-made
  fixtures hide integration bugs.
- Never write to production databases or persistence during tests. Use a
  disabled-persistence flag, isolated ports, temp data dirs, and unique keys.
- Shared hosts get slow: record timeouts or skipped checks as unverified; do
  not turn a timeout into a pass. Kill only your own stale servers/browsers.

## 4. Bug reproduction card

Use `references/bug-card-template.md`. Start from the narrowest known failure,
record build, device class, input, settings, steps, expected versus actual, and
state before/after. Separate quitting, crashing, completing, and going idle.
Attach a screenshot, trace, or failing assert. If only code reading is
available, label it "traced" not "reproduced".

For visual bugs, hold pose, camera, time, seed, and exposure stable. Compare
background, effects, and composite separately. For audio bugs, inspect the
waveform and event count; test one real hit, two real hits, and muted.

## 5. Release gate

Run the checklist in `references/qa-gate.md` and write a short evidence table
in the repo:

| Claim | Check run | Result | Evidence path | Not covered |
|---|---|---|---|---|

A release report is not ready if it omits the "Not covered" column. Mark live
versus draft links, static versus multiplayer endpoints, and the exact date of
deploy checks.

## 6. Skills and tooling

When the task is to create or revise skills:

```bash
python3 skills/scripts/validate_skills.py
python3 skills/evals/run_trigger_evals.py --check --heuristic
```

The validator checks frontmatter, description length and trigger clauses,
section count, line budget, relative links, script references, source URL
count, em dash hygiene, placeholder words, secret patterns, and eval dataset
coverage. Scripts compile in memory, so no `__pycache__` lands in the repo.

## Red flags

- "Works on my machine" with no command, commit, screenshot, or log.
- First working version declared finished; no look round, no follow-up.
- Timeout or flaky browser run reported as pass.
- Tests that modify production state, use real player data, or leave servers.
- Claims of "fun", "relaxing", or "sounds good" without human evidence.
- A trigger eval number from a heuristic router described as model accuracy.
- Only happy paths; no empty, repeated, blocked, tiny-screen, or reduced-motion case.

## Reference files

- `references/qa-gate.md` - release checklist and report template.
- `references/bug-card-template.md` - reproducible bug card and visual/audio notes.
- `references/sources.md` - public research notes and links.
- Family validator: `../scripts/validate_skills.py`.
- Trigger eval harness: `../evals/run_trigger_evals.py`.
