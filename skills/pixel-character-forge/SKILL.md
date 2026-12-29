---
name: pixel-character-forge
description: "Design original pixel-art casts, sprites, portraits, rigs, and sprite-sheet animation that read in one second and hold their anchor between frames. Use when creating a player character, NPC roster, enemy, 24x32 walk cycle, 64x64 portrait, layered outfit rig, or auditing foot baseline drift, duplicate poses, and palette jitter. Not for tilesets, maps, or VFX sheets. Triggers: karakter, 4 arah, animasi jalan, sprite sheet, walk cycle, portrait, baseline, cast."
example-prompt: "Rancang 4 karakter pixel asli untuk desa danau: siluet beda, walk cycle 4 arah 4 frame, portret 64x64, lalu audit baseline, duplikat pose, dan palet."
version: "2.0.0"
---

# Pixel Character Forge

Characters are the player's handhold in the world. A good cast reads as black
silhouettes, shares one visual system, and moves without the face, feet, or
outfit sliding around.

## 1. Read the roster and pick a slot

- Line up silhouettes of the existing cast. Note body sizes, shape families,
  colour families, and jobs that are missing.
- Write the new character's job in one word (fisher, guard, courier, healer,
  trickster) and three tone words, most important first.
- One character = one silhouette family + one big readable trait + one
  memorable twist. If two characters can swap costumes without anyone noticing,
  redesign one.

## 2. Concept before costume detail

Fill these in order, even for tiny sprites:

1. **Proven archetype:** the quick fantasy the player buys in one sentence.
2. **One twist:** source, cost, person, inversion, gap, or world. It changes how
   the character looks or acts, not just the caption.
3. **Appearance first:** posture, body size, hair/head shape, and the single
   trait visible from two screens away (wide straw hat, round headphones, tower
   helm with scarf, leaf cap with lantern).
4. **Two or three colours with a job:** base outfit, contrast accent, one small
   signal colour. Stay inside the art bible palette.
5. **Hidden life:** one ordinary habit or worry for dialogue or idle animation.
   It must not overwrite the silhouette.
6. **Originality check:** no copied costume, emblem, face, or name from a
   reference sheet. References are for proportions and feeling only.

## 3. Lock the sprite and sheet contract

Record in the art/character doc before drawing sheets:

- **Cell:** 24x32 or 32x48 actor, 64x64 or 96x96 portrait, 16x16 icon. All
  frames share the exact cell, grid, palette, and scale.
- **Anchor:** feet rest on one bottom row in every frame (for example row 31 of
  32). The bottom-foot horizontal centre stays inside a tolerance you record.
  Mirror side views only when the costume is symmetric enough; otherwise draw
  the opposite side.
- **Proportions:** head roughly 40 to 50% of actor height; eyes 2 to 3 px with
  one catchlight; blush 1 to 2 px; outline 1 px in darkest material colour.
- **Layers and pivots:** back layer (hair/hood/cape/bag), legs/shoes, torso and
  arms, head, front layer (bangs/hat/scarf/tool). Rotating limbs use pivots,
  not a fresh guess each frame. Paper-doll outfits reuse the same body stack;
  small 2-bone IK helpers are fine when a limb or pet has a clear joint.
- **Whole-cycle sheet:** draw the whole walk cycle together so frames share one
  grid, palette, and ground line. Four frames are contact A, passing A,
  contact B, passing B, not four variations of one leg.

## 4. Poses, logical ticks, and hitstop

- Map each cell to a **pose plus duration in logical ticks**. Sheet FPS is not
  simulation frequency; a contact pose can hold several ticks.
- Keep hitboxes/hurtboxes on the gameplay timeline, independent from the drawn
  sprite. Smears, flashes, and palette swaps never change gameplay volumes
  unless they are authored as gameplay data.
- For an action: windup pose before the active contact tick, bright contact
  pose on the same tick as the hit, settle pose after. Hitstop holds the
  current pose for the affected actor while UI and input buffering keep
  moving; resuming must not skip to idle or duplicate a hit.
- Idle: 2 frames plus an occasional blink is enough. Walk: 4 frames per
  direction, 1 px torso bob only on passing poses, grounded foot never lifts
  below the baseline. Do not add a frame that cannot be told apart at 1x.
- Under reduced motion, swap bob/shake for a static pose while keeping state
  clear through shape or highlight.

## 5. Portraits and expression

- A portrait is for emotion, not costume trivia. Crop to face and shoulders;
  eyes and mouth sit in the upper half.
- Give every character a distinct eye shape and brow rhythm. Three moods
  (neutral, warm, cold) must change brows, eyelids, and mouth, not just tint
  the background.
- Strong hair shapes first, one broken highlight band, then one accessory.
  Avoid five tiny ornaments fighting the face.

## 6. Audit the sheet and the cast

Export the sheet from the running generator, then run:

```bash
python3 scripts/pixel_sheet_audit.py walk.png --cell 24x32 --cols 4 --rows 4 --directions 4 --max-anchor-drift 0 --require-motion
python3 scripts/pixel_sheet_audit.py cast.png --cell 24x32 --cols 8 --rows 3 --allow-empty --max-anchor-drift 1
```

The audit checks grid size, empty cells, adjacent duplicate poses, per-row
baseline drift, bottom-foot centre, and palette count. Combine it with six
human-viewable checks in `references/animation-contract.md`:

- **One-second read:** at native game size on the real background, a stranger
  guesses the job and points to the big trait.
- **Black lineup:** fill every cast member black; no two share a silhouette.
- **Grayscale:** character separates from ground and from other cast.
- **Palette:** run `pixel_art_audit.py sheet.png --max-colors 48 --require-alpha`.
- **Motion strip:** inspect every frame at 1x for popping outline, foot slide,
  eye jitter, or missing accessory.
- **Roster originality:** no duplicate colour family or copied named character.

## 7. Video lessons (not yet tested in production)

Read the [video lessons pack](../../docs/riset/pelajaran-video-pixel-2026-12.md),
character section. This is understanding from one tutorial, not proof of play.

- Volume ideation: 6 to 18 fast one-colour silhouettes with varied
  proportions, including legless forms; give each an ellipse shadow on a
  separate layer.
- Shade with two values and one light direction before colour and small
  accents.
- Score and record animation cost before choosing a shape; floating bodies and
  separate props are cheaper to animate.
- Copy candidates before risky experiments; split animated parts into layers;
  rejected candidates can become NPCs or variants.

## Red flags

- Drawing detailed faces or hair purely from imagination without iteration.
- Looking at an 8x zoom instead of game scale; ten accessories on a 24x32 body.
- Every character uses the same eye shape and neutral mouth.
- Adjacent walk frames identical, a floating foot, or baseline drifting by 2 px.
- Redesigning the body while moving, so collision and anchors drift.
- Hitbox active on a different tick than the visible contact pose.

## Reference files

- [Video lessons pack](../../docs/riset/pelajaran-video-pixel-2026-12.md) - AI-readable summary of seven videos.
- `scripts/pixel_sheet_audit.py` - grid, baseline, duplicate-pose, and palette audit.
- `references/character-card-template.md` - per-character production card.
- `references/animation-contract.md` - walk table, logical tick table, hitstop rules.
- `references/sources.md` - public design and sprite research notes.
