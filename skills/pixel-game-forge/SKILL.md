---
name: pixel-game-forge
description: "Build, improve, or audit an original pixel-art game with an AI agent from idea to verified playable slice. Use when starting a pixel game, scoping a vertical slice, routing art/character/SFX/design/level/VFX/QA craft, rejecting AI slop, or deciding whether a build is finished. Not for non-game apps, marketing pages, or engine-only API setup. Triggers: bikin game pixel, mulai proyek game pixel, skill game pixel, urutan skill, vertical slice, audit game pixel, rilis demo."
example-prompt: "Bikin vertical slice game pixel cozy satu layar yang bisa dimainkan dalam 3 menit, pakai Pixel Forge, lengkap dengan karakter, SFX, UI, bukti screenshot, dan check otomatis."
version: "2.0.0"
---

# Pixel Game Forge

A good AI-made pixel game is one small, readable loop that looks intentional,
feels fair, and is proven in the actual build. This skill is the router, the
workflow, and the final release gate for the Pixel Forge family.

## Skill family

Load only the sibling craft that matches the job. Each has its own "Not for"
line so near-misses stay out.

| Need | Skill | Not for |
|---|---|---|
| Visual system, palette, planes/light, tiles, UI kit, art audits | `pixel-art-forge` | Character sheets, level flow |
| Cast, sprites, portraits, walk cycles, sheet anchors, logical ticks | `pixel-character-forge` | Tilesets, HUD layout |
| SFX, events, variants, WebAudio, buses, phone-speaker checks | `pixel-sfx-forge` | Full music composition |
| Core loop, optional mastery, feel, onboarding, playtest design | `pixel-design-forge` | Map geometry, QA tooling |
| Map layout, blockout, wayfinding, reachability, map audit | `pixel-level-forge` | General game design docs |
| Code-drawn effects, windup/contact/recovery, hitstop, VFX sheets | `pixel-vfx-forge` | Full character animation |
| Evidence ladder, browser checks, skill evals, release gate | `pixel-qa-forge` | Writing game features |

## Non-negotiable outcome

- Playable within 60 seconds of opening, with no terminal, account, paid API,
  or network required unless the brief explicitly asks for it.
- Every pixel, sprite, sound, and line of text is original or properly licensed
  and follows the project's own art, audio, and text bible.
- A first-time player can tell what to do, what happened, and what to try next
  without reading a manual.
- Every "done", "fun", "relaxing", or "alive" claim is tied to a fresh check on
  the actual build. Human feelings stay hypotheses until humans play.

## Workflow

### 1. Inspect and capture a baseline

Read the repo, existing screenshots, palette, controls, tests, and open issues.
Before changing anything, record the current build's baseline: one native-size
screenshot, the failing checks, and the loop's step count. Keep a known-good
reference so you can tell whether a later edit improved or hurt the frame. Do
not redesign a coherent style for novelty.

Write a five-line brief in the repo (or task note if no repo exists):

1. **Fantasy:** one sentence a player would repeat to a friend.
2. **Verb and object:** what the player does most, and to what.
3. **Feedback:** what they see and hear within 100 ms.
4. **Why return:** the one reason to press play again.
5. **Scope:** one screen or one district, one loop, a three-minute first run.

If the brief cannot fit in five lines, cut features before writing code.

### 2. Lock the technical frame

Record these in `docs/PIXEL-FRAME.md` or the project's art doc:

- Internal resolution and whole-number scale (start with 320x180, 480x270,
  640x360, or 448x320 for a 16x16 tile lab). No fractional pixel scaling.
- Tile size (16x16 default), actor cell (24x32 or 32x48), portrait (64x64),
  minimum font cell (7 px tall), outline width.
- One locked palette of 16 to 48 colours with named roles; nearest-neighbor
  filtering; light direction and ambient/key balance.
- One fixed logical tick (for example 60 Hz), held animation steps, and how
  hitstop/slow motion pauses updates while UI keeps moving.
- Inputs: keyboard and touch; offline behavior; delta clamp; save key and
  version; reduced-motion behavior.

Changing the frame later is a migration, not a detail. Keep it written down.

### 3. Build the smallest joyful slice first

Build one loop end to end before breadth: entry, one meaningful choice, one
readable outcome, one reward, and a clean restart. A vertical slice with one
polished action beats five unfinished systems.

- Prefer runtime-generated art and synthesized sound when the project must be
  offline or asset-light; seed all generation and keep it deterministic.
- Put rules and numbers in pure modules so balance can be simulated without
  rendering.
- No placeholder gray boxes in a handoff. Label temporary blockout, then
  replace it before calling the work done.
- Keep optional layers optional: never add a stamina bar, streak penalty, or
  currency sink to make a small loop feel bigger.

### 4. Apply the craft gates

- **Visual:** one palette, planes with value separation, 2 to 4 shades per
  material, one clear shape per object, computed light instead of painted
  halos, clusters instead of speckle. Check `pixel-art-forge`.
- **Character:** silhouette readable in one second, one role plus one twist,
  stable foot baseline, 4-frame contact/passing walk, logical pose ticks,
  no copied named character. Check `pixel-character-forge`.
- **Sound:** material-led layers within 5 ms, 3 to 4 round-robin variants for
  frequent cues, distinct UI/world/reward buses, phone-speaker energy, limiter
  ceiling under -1 dBFS. Check `pixel-sfx-forge`.
- **Design and level:** one primary action, a 4-beat feedback chain, optional
  mastery without punishment, readable landmarks, reachable goals, no dead
  ends that trap return routes. Check `pixel-design-forge` and
  `pixel-level-forge`.
- **VFX:** windup, bright contact frame, longer recovery; one core per event;
  sheet ends empty; reduced-motion fallback. Check `pixel-vfx-forge`.
- **UI:** one primary instruction, 44 px touch targets, 3:1 contrast for
  essential marks, no unintended overlap at supported sizes.

### 5. Run build-look-fix rounds and prove it

A first working version is a blockout, not the deliverable. Work in short
rounds: build one change, look at native-size output on the real background,
keep what is visibly better, revert what is worse, then run the cheapest check
that can falsify the claim.

- **Logic:** typecheck/build and deterministic unit or simulation checks for
  rules, balance, save/load, edge cases, and reachability.
- **Artifacts:** run palette/seam/speckle audits on sheets and tiles, sheet
  anchor and duplicate audits on walk cycles, VFX sheet/metadata audit, 9-slice
  stretch audit, WAV level/attack/centroid/speaker checks, and ASCII map
  reachability audit.
- **Real browser:** drive keyboard and touch at desktop, phone portrait, and
  phone landscape sizes; assert zero console errors; test reduced motion;
  capture screenshots and export the audited sheets from the running build.
- **Skill evals:** validate skill structure and trigger prompts offline. A
  lexical router check is a sanity check, not a model judge; say which method
  produced any routing number.

Full evidence ladder and release checklist: `pixel-qa-forge`.

### 6. Ship with GitHub as the primary store

- Commit the result, decisions, and short evidence summary to GitHub. Keep raw
  logs and temporary files out of the repo unless they are small reproducible
  evidence; delete scratch after use.
- Never commit API keys, tokens, credentials, or private player data.
- Stop test servers and browsers when done; leave ports and processes clean.
- Report: what works, live link or commit, what was tested, what was not
  tested, and the next smallest step. Do not bury unverified claims.

## AI-slop red flags (stop and fix)

| Smell | Fix |
|---|---|
| Flat cut-out masses, no light or form | Add value planes and one computed key light; audit grayscale |
| Painted halo around every lamp | Give each emissive a real pool on a surface; keep accents under 10% |
| Noisy dither or confetti everywhere | Remove marks without a material cause; leave 70% calm |
| Palette drifts per asset or frame | Lock hex roles; audit every sheet and the final canvas |
| Blurry "pixel-style" AI image | Redraw on the pixel grid, quantize, nearest scale |
| Sprite feet slide or bob between frames | Fix baseline/anchor, 4-frame contact-passing, audit anchor drift |
| 10 shallow systems, no loop | Cut to one loop; deepen feedback and recovery |
| Optional layer becomes mandatory | Keep the ignore path within about 10% reward and free of loss |
| Every cue same loudness or machine-gun repeat | Use buses, 3 to 4 variants, cooldowns, short tails |
| Generic purple glass UI on every screen | Style from the game world; plain centre for 9-slice stretch |
| First minute punishes or confuses | Generous timing, clear prompt, free retry |
| Flashy VFX hides the HUD | Lower particle budget, keep one bright core and a static fallback |
| Claims of fun with no data | Run a playtest or label the claim as hypothesis |

## Definition of done

- [ ] Five-line brief, technical frame, and baseline evidence are in the repo.
- [ ] One complete loop works from fresh start through restart and replay.
- [ ] Palette, anchor, lighting, VFX, UI stretch, and level reachability checks pass.
- [ ] Every SFX has a purpose, measured safe level, variants where repeated, and a human audition note or explicit "not auditioned".
- [ ] Browser checks pass at desktop and phone sizes with zero page errors.
- [ ] Skill validator and eval dataset validation pass when skills changed.
- [ ] Docs, evidence summary, and open risks are committed to GitHub.
- [ ] Scratch files and test processes are cleaned up.

## Reference files

- [Video lessons pack](../../docs/riset/pelajaran-video-pixel-2026-12.md) - AI-readable summary of seven videos and [JSON index](../../docs/riset/pelajaran-video-pixel-2026-12.json) for cross-craft use.
- `references/rubric.md` - 12-point quality rubric for skills and builds.
- `references/sources.md` - public research behind this workflow, including
  cloud-vendor skill repositories and the second-round GitHub survey.
- Family evals: `../evals/triggers.json`, `../evals/run_trigger_evals.py`.
- Structure validator: `../scripts/validate_skills.py`.
