# Sources for pixel-qa-forge

Accessed 28 December 2026. Rules are paraphrased; examples are not copied.

- xikhar/pixelcore (process, checks): https://github.com/xikhar/pixelcore
  Build-look-fix rounds with a clock, stop adding near the end, baseline and
  final capture after last change, passing checks are not the goal if the frame
  misses the brief, one operator/region/motion at a time, fresh-eyes review.
- gamedev-skills/awesome-gamedev-agent-skills (evals): https://github.com/gamedev-skills/awesome-gamedev-agent-skills
  Trigger eval dataset with should, near-miss, combo, none prompts; offline
  schema check; optional judge command; report precision/recall and limits.
- fagemx/gstack-game (skill-review, completion protocol): https://github.com/fagemx/gstack-game
  15-dimension skill rubric, stop gates, completion status, fresh-eyes review.
- ndragun92/gamedev-craft (evaluations, playtesting): https://github.com/ndragun92/gamedev-craft
  Realistic manual evaluation cases, separate measured from proposed, state
  traces, reproducible playtest observations, label traced versus reproduced.
- unity-technologies/skills (configure-2d-pixel-perfect): https://github.com/unity-technologies/skills
  Baseline before edits, restore point, do only what is asked, verification
  code stays out of production.
- cloudflare/skills: https://github.com/cloudflare/skills
  Skills shipped with tests and validation scripts.
- vercel-labs/skills: https://github.com/vercel-labs/skills
  Skill CLI validation and type-check tooling.
- google/skills: https://github.com/google/skills
  Scripted verification helpers attached to skills.
- microsoft/skills: https://github.com/microsoft/skills
  Skills paired with runnable snapshot, test, and report scripts.
- openai/skills: https://github.com/openai/skills
  Curated catalog with scripts, references, and templates.
- anthropics/skills: https://github.com/anthropics/skills
  Public skills repository, templates, eval examples, and spec.
