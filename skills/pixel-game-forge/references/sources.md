# Sources for pixel-game-forge

Accessed 28 December 2026. These sources informed the workflow; wording and
checklists here are original paraphrases.

## Round 1 sources

- Anthropic, Skill authoring best practices:
  https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices
  Concise SKILL.md, progressive disclosure, concrete descriptions, test with
  representative requests.
- gamedev-skills/awesome-gamedev-agent-skills:
  https://github.com/gamedev-skills/awesome-gamedev-agent-skills
  Router pattern, playable Game Loop, trigger evals, native-scale checks.
- twglhk/gamedev-agent-skills:
  https://github.com/twglhk/gamedev-agent-skills
  One craft per skill with numbers and a check.
- owoevan-dev/sfx-skill:
  https://github.com/owoevan-dev/sfx-skill
  Design before synthesis, layered sound, honest human audition.
- crsolver/claude-pxl:
  https://github.com/crsolver/claude-pxl
  Pixel art as code, preview every iteration, every mark needs a cause.
- mankidev/codixel:
  https://github.com/mankidev/codixel
  Reference-led organic subjects, silhouette and preview checks.
- SummerEngine/summer pixel-art skill:
  https://github.com/SummerEngine/summer/blob/main/library/skills/pixel-art/SKILL.md
  Pixel anchor, nearest filtering, reject pseudo-pixel art.

## Round 2 GitHub and directory survey

- xikhar/pixelcore:
  https://github.com/xikhar/pixelcore
  Frames as layers/planes/forms/materials, computed light snapped to palette,
  measurable checks, timeboxed build-look-fix rounds, reference comparison,
  motion in whole pixels on held steps. Method paraphrased; no engine copied.
- patch-gg/pixelfx:
  https://github.com/patch-gg/pixelfx
  Effects as code in colour and light buffers, windup/contact/recovery acts,
  deterministic seeds, contact sheets, one-shot ends empty.
- layerai/skills (layer-pixel-art, layer-game-ui, layer-tilesets):
  https://github.com/layerai/skills
  Grid and palette as numbers, whole cycle in one sheet, fixed canvas and
  bottom anchor, 9-slice plain centre and ornamented corners.
- Unity Technologies agent skills (configure-2d-pixel-perfect, sprite-editor):
  https://github.com/unity-technologies/skills
  Baseline before edits, restore point, pixel-perfect camera and sprite
  metadata discipline, cite docs version.
- cayden970207/nb3-pixel-craft:
  https://github.com/cayden970207/nb3-pixel-craft
  Layer/paper-doll separation, fixed slot extraction, 2-bone IK mannequins,
  living motion guide.
- ndragun92/gamedev-craft:
  https://github.com/ndragun92/gamedev-craft
  Realistic manual evaluation cases, state traces, hysteresis, warning
  thresholds from data, accessibility/reduced-effects tests.
- fagemx/gstack-game:
  https://github.com/fagemx/gstack-game
  Skill quality rubric, feedback chain beats, dead-time bands, review modes.
- jammyfu/open-game-skills:
  https://github.com/jammyfu/open-game-skills
  Pose cells mapped to logical ticks, hitboxes independent from sprites,
  hitstop holds pose without duplicate hits.
- Serion89/gamedev:
  https://github.com/Serion89/gamedev
  Loudness targets by platform, true peak, layer transient alignment, round
  robin variants, recording versus intentional chiptune exception.
- bianbianzhu/procedural-sfx:
  https://github.com/bianbianzhu/procedural-sfx
  Material-first recipes, event lists synced to animation constants, spectral
  metrics, masking report, single linear master gain.
- playableintelligence/game-creator (game-audio):
  https://github.com/playableintelligence/game-creator
  Zero-dependency WebAudio buses, lazy unlock, mute persistence, sequencer.
- skills.sh directory search results:
  https://www.skills.sh/search?q=pixel
  Snapshot on 28 Dec 2026 showing install counts for pixel, game, audio, and
  playtest skills; used to find popular public skills, not as quality proof.

## Cloud-vendor and platform skill repositories

- cloudflare/skills:
  https://github.com/cloudflare/skills
  Skills shipped with tests, validation scripts, and reference checks.
- vercel-labs/agent-skills:
  https://github.com/vercel-labs/agent-skills
  Package-level tests and fixtures around skill guidance.
- vercel-labs/skills:
  https://github.com/vercel-labs/skills
  Skill discovery CLI, validation scripts, sync and type-check tooling.
- google/skills:
  https://github.com/google/skills
  Scripted verification helpers attached to skills.
- microsoft/skills:
  https://github.com/microsoft/skills
  SKILL.md files paired with runnable snapshot, test, and report scripts.
- openai/skills:
  https://github.com/openai/skills
  Curated skill catalog with scripts, references, and template files.
- anthropics/skills:
  https://github.com/anthropics/skills
  Public Agent Skills collection, templates, evals, and spec.
- google-gemini/gemini-skills:
  https://github.com/google-gemini/gemini-skills
  Skills with inspectable helper scripts for media and API work.

## What was not copied

No code, sprites, palettes, audio, characters, or long instruction text was
copied from these repositories. The Pixel Forge skills and lab characters are
original; sources are cited as method influences.
