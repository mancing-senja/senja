---
name: pixel-vfx-forge
description: "Design code-drawn pixel VFX and timed effect sheets: colour plus light buffers, windup/contact/recovery beats, hitstop, deterministic seeds, particle budgets, reduced-motion fallback, and contact-sheet audits. Use when making splashes, ripples, sparkles, pickups, impact bursts, cast effects, or fixing effects that look like stickers or hide the HUD. Not for full character animation or sound design. Triggers: vfx pixel, efek, splash, riak, particle, ripple, windup, hitstop, contact sheet."
example-prompt: "Bikin 4 efek pixel code-only untuk dermaga (cast, rippleHit, catch, miss) dengan windup, contact frame, recovery, sheet 8 frame, metadata, dan audit peak/empty tail."
version: "2.0.0"
---

# Pixel VFX Forge

Effects are timed acts drawn on the same pixel grid as the game. They are not
stickers sprinkled over a scene. Build each effect as a deterministic function
of time and anchor, render a contact sheet, look at it on the real background,
and refine.

## 1. Effect brief and anchor

Write before coding:

- **Event:** what gameplay fact triggers it (cast release, bobber contact,
  timing hit, catch, neutral miss).
- **Anchor:** feet/impact point/base in local pixels; x right, y down, 1 unit =
  1 px. Directional effects face right unless the brief says otherwise.
- **Layers:** draw behind actor/foreground versus in front.
- **Size and duration:** canvas, frame count, fps, and the frame where contact
  lands. A one-shot ends completely empty at `t = duration`.
- **Budget:** one bright core, max particle count, whether shake is allowed.
- **Reduced motion:** the static or low-motion replacement.

## 2. Two buffers and deterministic time

- **Colour buffer:** opaque or clearly translucent pixels from the locked
  palette. Shapes, debris, rings, droplets, silhouettes.
- **Light buffer:** sparse bright pixels that sit on top of the colour buffer
  or add a small glow near the core. Keep it small; never full-screen.
- **Determinism:** use a seeded RNG for every random offset, angle, sparkle,
  and particle lifetime. Never call `Math.random()` or `Date` inside the draw.
- **Held pixel steps:** evaluate at a fixed tick or integer frame; no sub-pixel
  motion that shimmers, no per-frame noise that boils. Loops are pure functions
  of time and close cleanly; one-shots fade to zero.
- **Palette:** export frames use the locked palette only; the audit checks the
  whole sheet colour count.

## 3. Three-beat act and hitstop

| Beat | Frames (at 12 fps) | Visual job | Gameplay hook |
|---|---|---|---|
| Windup | 0 to 1 | contract, gather, charge, line arcs | telegraph starts at input/commit |
| Contact | 2 | brightest core, 1 frame | freezes world briefly if hitstop applies |
| Recovery | 3 to 6 | rings expand, droplets fall, sparks fade | returns control / closes card |
| Empty tail | 7 | draws nothing | effect removal is safe |

- **Actor body:** if an effect implies a cast or swing, the actor's windup pose
  starts before contact; freeze actor and effect on the same contact tick;
  resume without skipping to idle.
- **Hitstop:** hold the affected actor's pose for 0.04 to 0.05 s on a light
  hit (longer only for rare heavy moments). UI and VFX continue; buffered input
  resolves after the hold. Take the longest simultaneous stop, never add them.
- **No duplicate hits:** holding a contact pose for several ticks never repeats
  the gameplay hit.

## 4. Pixel VFX craft rules

- **Read the silhouette first.** Before particles, the first contact frame
  must read as a clear shape (ring, star, burst, droplet fan) at 1x on the
  busiest real background.
- **One bright core per event.** A 2 to 4 px core with a few bright pixels
  beats a 30 px filled bloom. Secondary sparks sit lower in value.
- **Motion inherits cause.** Splash droplets fan away from the impact point
  and fall with gravity; ripples expand horizontally faster than vertically on
  a top-down water plane; sparkles drift along the cast arc.
- **Clusters, not confetti.** Group particles into 2 to 4 px clusters; avoid
  single-pixel noise outside brief glints. Cap specks well under 1% of pixels.
- **Respect the world.** Splash alone without a water ring looks like a
  sticker; pair cast whoosh with a later plop ring; let reward bursts land
  near the actor/card rather than the screen centre.
- **Never hide information.** No full-screen flash on common taps, no additive
  wall over HUD/prompt, no shake while a modal card is open.

## 5. Export sheet and metadata

Generate the sheet from the same frame function used live, with metadata
written next to it:

```json
{
  "cell": [96, 64], "cols": 8, "rows": 4,
  "effects": [
    {"id": "cast", "row": 0, "frames": 8, "fps": 12, "duration": 0.667,
     "contactFrame": 2, "pivot": [48, 40], "emptyLast": true}
  ]
}
```

Audit the exported PNG and metadata:

```bash
python3 scripts/pixel_vfx_audit.py fx-sheet.png --cell 96x64 --cols 8 --meta fx.json --require-empty-last --max-colors 48 --json
```

The audit verifies grid size, declared vs measured peak/contact frame, non-empty
frames, an empty tail frame, duration/fps consistency, and palette cap. A
sheet that passes can still look bad: inspect the contact sheet at 1x and 3x
and on top of the real scene.

## 6. Browser checks and handoff

In the real build test:

- Trigger each effect once and confirm its contact frame appears on the
  expected tick/input, and that it removes itself after duration.
- Stack the busiest realistic sequence (cast, splash, hit, catch burst) and
  confirm no clipped pixels, no frame drop, no UI overlap.
- Emulate reduced motion and confirm the static fallback still communicates
  state.
- Record sheet path, metadata, audit log, and one native-size screenshot on
  the real background in the repo.

## 7. Video lessons (not yet tested in production)

Read the [video lessons pack](../../docs/riset/pelajaran-video-pixel-2026-12.md),
water and atmosphere sections. This is source understanding, not a mandatory
recipe.

- 2D water: layers from shallow to deep tint, intentionally broken 1 px shore
  foam, scrolling detail, and thresholded-noise whitecaps; quantize all of it
  to the palette.
- Atmosphere: stepped cloud shadows anchored to world coordinates, not the
  camera; light shafts start as transparent stepped planes in two palette
  colours, not ray marching.
- Test three frames: no effect, light effect, heavy effect; effects must not
  cover sprites or HUD.

## Red flags

- A single-frame particle explosion with no windup or recovery.
- Filled glow blobs, full-screen flashes, or effects covering the prompt/HUD.
- `Math.random()` per frame causing boiling; last frame not empty.
- Peak brightness on the wrong frame or after contact has passed.
- Hitstop skips to idle, eats buffered input, or fires the hit twice.
- Effect exported only as a contact sheet while the live build uses other code.

## Reference files

- [Video lessons pack](../../docs/riset/pelajaran-video-pixel-2026-12.md) - AI-readable summary of seven videos.
- `scripts/pixel_vfx_audit.py` - contact-sheet and metadata audit.
- `references/vfx-contract.md` - frame, timing, and budget worksheet.
- `references/sources.md` - public research notes and links.
