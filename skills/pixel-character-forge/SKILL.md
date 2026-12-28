---
name: pixel-character-forge
description: "Design original pixel-art characters, cast rosters, chibi sprites, portraits, and animation frames that read in one second and never drift between frames. Use when creating or redesigning a player character, villagers/NPCs, enemies, portraits, actor sprite sheets, or checking that a cast is distinct at native game scale."
example-prompt: "Rancang 4 karakter pixel asli untuk game desa danau: siluet beda, 3 arah, idle + jalan, portret 64x64, lalu cek di skala game dan grayscale."
---

# Pixel Character Forge

Characters are the player's handhold in the world. A good cast is readable as
black silhouettes, shares one visual system, and moves without the face, feet,
or outfit sliding around.

## 1. Read the roster and pick a slot

- Line up silhouettes of the existing cast. Note body sizes, shapes, color
  families, and jobs that are missing.
- Write the new character's job in one word (fisher, guard, courier, healer,
  trickster) and three tone words, most important first.
- One character = one silhouette family + one big readable trait + one
  memorable twist. If two characters can swap costumes without anyone noticing,
  redesign one.

## 2. Concept before costume detail

Fill these in order, even for tiny sprites:

1. **Proven archetype:** the quick fantasy the player buys in one sentence.
2. **One twist:** source, cost, person, inversion, gap, or world. The twist must
   change how the character looks or acts, not just the caption.
3. **Appearance first:** posture, body size, hair/head shape, and the single
   trait visible from two screens away (straw hat, round headphones, tower
   shield, lantern staff).
4. **Two or three colors with a job:** base outfit, contrast accent, and one
   small signal color. Stay inside the art bible's palette.
5. **Hidden life after the look:** one ordinary habit or worry that can show
   up in dialogue or idle animation. It must not overwrite the silhouette.
6. **Originality check:** no copied costume, emblem, face, or name from a
   reference sheet. References are for proportions and feeling only.

## 3. Lock the sprite contract

Record in the art/character doc:

- Native canvas: 24x32 or 32x48 chibi actors, 64x64 or 96x96 portraits, 16x16
  icons/emotes.
- Head is roughly 40 to 50% of actor height; eyes are 2 to 3 px with one
  catchlight pixel; blush is 1 to 2 px, not a painted circle.
- Feet share one bottom baseline across every frame; shadow and collision box
  are separate from the visual body.
- Directions: front, back, side; mirror the side view only when hair/costume
  asymmetry allows it (or keep a dedicated opposite side).
- Poses: enough to cover idle, blink, walk, hold/cast, work, and talk; do not
  add a frame that cannot be distinguished at 1x.
- Outline: one pixel, darkest material color, not pure black. Use 2 to 4
  shades per material; keep hair shine as one broken band, not scattered dots.

## 4. Build from layered parts

Generate sprites from a small rig, not 500 unrelated grids:

1. Back layer: back hair, hood, cape, backpack, tail.
2. Legs and shoes: stable baseline, 1 px walk bob only.
3. Torso and arms: one big clothing shape; arms attach under the silhouette.
4. Head: skin oval, ears, eye whites/iris/catchlight, mouth, blush.
5. Front layer: bangs, side locks, hat, glasses, headphones, scarf, tool.

Reuse the same layer stack for every pose and every palette swap. Hair, hat,
and tool must not jitter by one pixel between frames unless intended. If a
pose rotates a limb, use a pivot point, not a fresh guess each frame.

## 5. Portraits and expression

- A portrait is for emotion, not extra costume trivia. Crop to face and
  shoulders; keep eyes and mouth in the upper half.
- Give every character a distinct eye shape and brow rhythm. Three moods
  (`neutral`, `warm`, `cold`) must change brows, eyelids, and mouth, not only
  tint the background.
- Strong hair shapes first, then one highlight band, then accessory. Avoid
  five tiny ornaments fighting the face.

## 6. Animation checks

- Make a frame strip or GIF; inspect every frame at native size, not only the
  hero frame. Confirm no popping outline, foot slide, eye jitter, or missing
  accessory.
- Idle: 2 frames + occasional blink is enough for a calm game.
- Walk: two contact/passing poses with a 1 px body bob; feet alternate but
  never sink below baseline.
- Action: anticipation (1 to 2 frames), contact, settle. Keep collision and
  timing outside the sprite so gameplay stays deterministic.
- Alternative motion: switch to a static pose under reduced-motion rather than
  removing state clarity.

## 7. Cast QA before showing anyone

Run all six checks:

- **One-second read:** at native game size on the real background, can a
  stranger guess the job and point to the big trait?
- **Black lineup:** fill every cast member black. No two should share the same
  silhouette.
- **Grayscale:** character still separates from ground and from each other.
- **Palette audit:** run `pixel_art_audit.py sheet.png --max-colors 48
  --require-alpha`.
- **Motion strip:** inspect every frame side by side; check baseline, eyes,
  accessories, outline.
- **Roster originality:** no duplicate color family or copied named character.

## Red flags

- Drawing detailed faces/hair purely from imagination without iteration or a
  reference; looking at the 8x zoom instead of the game scale.
- Ten accessories on a 24x32 body; eyes vanish below 4x.
- Every character uses the same neutral mouth and same eye shape.
- Multiple palettes per outfit; outline color changes between frames.
- Redesigning the body while moving, so collision and foot anchors drift.

## Reference files

- `references/character-card-template.md` — per-character production card.
- `references/sources.md` — design and pixel-sprite research notes.
