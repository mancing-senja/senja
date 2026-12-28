---
name: pixel-game-forge
description: "Build, improve, or audit an original pixel-art game with an AI agent from first idea to verified playable slice. Covers scoping one strong loop, locking palette/scale, routing visual/character/SFX/design craft, rejecting AI slop, proving the build with real checks and screenshots, and shipping to GitHub. Use when starting a pixel game, turning an idea into a playable prototype, or reviewing whether a pixel game actually feels finished."
example-prompt: "Bikin vertical slice game pixel cozy satu layar yang bisa dimainkan dalam 3 menit, pakai Pixel Forge, lengkap dengan karakter, SFX, UI, bukti screenshot, dan check otomatis."
---

# Pixel Game Forge

A good AI-made pixel game is not a pile of generated assets. It is one small,
readable loop that looks intentional, feels fair, and is proven in the actual
build. This skill is the router and final quality gate for the Pixel Forge
family.

## Skill family

Load the sibling skill that matches the job, and only the depth you need:

| Need | Skill |
|---|---|
| Visual direction, palette, tiles, VFX, pixel-art QA | `pixel-art-forge` |
| Cast design, sprites, portraits, animation, roster readability | `pixel-character-forge` |
| SFX, extra sound cues, mix, WebAudio synthesis, audio checks | `pixel-sfx-forge` |
| Core loop, cozy/fun pacing, juice, HUD, onboarding, playtest | `pixel-design-forge` |

## Non-negotiable outcome

- The game is playable in under 60 seconds after opening, with no terminal,
  account, paid API, or network required unless the brief explicitly asks.
- Every pixel and sound is original or properly licensed, and follows the
  project's own art and audio bible.
- A first-time player can tell what to do, what happened, and what to try next
  without reading a manual.
- The finished claim is backed by checks run on the actual build.

## Workflow

### 1. Inspect before inventing

Read the repo, existing screenshots, palette, controls, tests, and open issues.
Find what already works; do not redesign a coherent style for novelty.
Write a five-line brief in the repo (or the task note if no repo exists yet):

1. **Fantasy:** one sentence a player would repeat to a friend.
2. **Verb and object:** what the player does most, and to what.
3. **Feedback:** what they see and hear within 100 ms.
4. **Why return:** the one reason to press play again.
5. **Scope:** one screen or one district, one loop, a 3-minute first run.

If the brief cannot fit in five lines, cut features before writing code.

### 2. Lock the technical frame

Record these in `docs/PIXEL-FRAME.md` or the project's art doc:

- Internal resolution and integer scale (start with 320x180, 480x270, or
  640x360; never scale pixels by fractions).
- Tile size (16x16 default), actor size (24x32 or 32x48 chibi default), portrait
  size (64x64 or 96x96), font cell (7 px tall minimum).
- One palette of 16 to 48 colors with named roles; nearest-neighbor filtering.
- Target inputs: keyboard and touch; offline behavior; frame-rate/delta clamp;
  save key and version.

Changing the frame later is a migration, not a detail. Keep it written down.

### 3. Build the smallest joyful slice first

Build one loop end to end before breadth: title/entry, one meaningful choice,
one readable outcome, one reward, and a clean restart. A vertical slice with
one polished action beats five unfinished systems.

- Prefer code-generated art and runtime-synthesized sound when the project is
  offline or asset-light; keep generation deterministic and seeded.
- Put gameplay numbers in data or a pure module so they can be simulated
  without rendering.
- No dead placeholder gray boxes in a handoff. Temporary blockout is fine while
  collaborating, but label it and replace it before calling it done.
- Keep the new joy optional if the core loop already works; do not add a
  currency, stamina bar, battle pass, or punishment to make it feel bigger.

### 4. Apply the four craft gates

- **Visual:** one palette, 2 to 4 shades per material, value first, one clear
  shape per object, no filler noise. If something is complex and organic, use
  a reference or approved seed instead of drawing blind.
- **Character:** silhouette readable in one second, one role, one memorable
  twist, stable anchor across frames, no copied named characters.
- **Sound:** layered transient/body/tail, warm rise for positive outcomes,
  soft fall for neutral endings, no harsh buzzer, mixed under a limiter, and
  loud enough to survive a phone speaker.
- **Design/UI:** one primary instruction at a time, feedback for every input,
  forgiveness for mistakes, readable HUD, touch targets of at least 44 px.

### 5. Prove it on the real build

A feature is not done because the code exists. Run the cheapest checks that
can falsify it:

- **Logic:** typecheck/build plus deterministic unit or simulation checks for
  rules, balance, save/load, and edge cases.
- **Browser:** open the built app in a real browser; drive keyboard and touch;
  assert no console errors; capture desktop and phone screenshots.
- **Visual:** look at native-size screenshots, not only zoomed sprites. Check
  silhouette, text fit, overlap, palette count, and animation anchors.
- **Audio:** inspect envelope/level metrics and confirm no clipping; a human
  must listen before claiming it sounds good.
- **Playtest:** run the 8-question protocol in `pixel-design-forge` with 3 to 5
  people. Until then label "fun", "relaxing", or "alive" as a hypothesis.

### 6. Ship with GitHub as the primary store

- Commit the result, decisions, and short evidence to GitHub. Keep scratch,
  raw logs, and temporary files out of the repo and delete them after use.
- Never commit API keys, tokens, credentials, or private player data.
- Do not leave test servers or browsers running.
- Report: what works, live link or commit, what was tested, what was not
  tested, and the next smallest step. Do not bury unverified claims.

## AI-slop red flags (stop and fix)

| Smell | Fix |
|---|---|
| Noisy dither or confetti everywhere | Remove marks without a material cause; leave calm negative space |
| Palette drifts per asset | Lock hex roles and audit every sheet |
| Blurry "pixel-style" AI image | Redraw on the pixel grid, quantize, nearest scale |
| 10 shallow systems, no loop | Cut to one loop; deepen feedback and recovery |
| Generic purple glass UI on every screen | Style from the game's world; text must stay readable |
| First minute punishes or confuses | Generous timing, clear prompt, free retry |
| Loud harsh sound for mistakes | Soft neutral fall; reserve alert sounds for opportunity |
| Claims of fun with no data | Run the playtest or label the claim as hypothesis |

## Definition of done

- [ ] Five-line brief and technical frame are written in the repo.
- [ ] One complete loop works from fresh start through restart.
- [ ] Palette, sprite anchors, and UI fit pass the native-size screenshot.
- [ ] Every SFX has a purpose, safe level, and phone-speaker check.
- [ ] Automated checks and browser smoke pass on the merged build.
- [ ] Docs, evidence summary, and open risks are committed to GitHub.
- [ ] Scratch files and test processes are cleaned up.

See `references/sources.md` for the public research this skill condenses.
