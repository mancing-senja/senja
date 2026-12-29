---
name: pixel-art-forge
description: "Set and enforce a pixel-art visual system: locked palette, value planes, computed light, form/material, tile seams, VFX budgets, stretch-safe 9-slice UI kits, and asset audits. Use when choosing art direction, drawing tiles or scenes, fixing flat lighting, palette drift, speckle, blurry pseudo-pixel art, or auditing PNG sheets. Not for character animation or level flow; use character or level forge. Triggers: art bible, palet, warna, tileset, seam, lighting, 9-slice, kontras, audit gambar."
example-prompt: "Bikin art bible pixel 32 warna untuk dermaga danau senja, gambar tileset 16x16 dan panel 9-slice yang lolos audit palet, seam, dan stretch."
version: "2.0.0"
---

# Pixel Art Forge

Aim for one coherent visual system that reads at native resolution: value and
silhouette first, light and colour second, detail last. The brief always wins
over a generic style rule.

## 1. Inspect and lock the art bible

Before drawing, record in `docs/ART-BIBLE.md` or the repo's art doc:

- **Camera and view:** top-down, three-quarter, or side; one light direction;
  horizon and depth planes.
- **Grid:** native resolution, whole-number display scale, tile size (16x16
  default), actor cell (24x32 or 32x48), portrait cell (64x64), outline width.
- **Palette:** 16 to 48 named colours grouped by role: ink/shadow, mid, light,
  accent. Keep 2 to 4 shades per material; state hue bias, for example cool
  violet shadows and warm amber highlights.
- **Shape language:** round and soft for safe/cozy, angular for danger or old
  stone; one landmark silhouette readable from two screens away.
- **Motion and light:** whole-pixel steps, gentle idle, short flashes, no
  shimmer on large surfaces; ambient level plus key/emissive lights.
- **Forbidden:** unlisted hex colours, anti-aliased edges, blurred gradients,
  photoreal texture, copied characters or logos.

## 2. Compose with planes, form, material, and light

A frame is a stack of depth planes, not one flat painting.

- **Planes:** far, mid, play, foreground. Give each a value range and detail
  budget: about 70% calm, 30% detail, and calm is never empty. Background
  light stays rigid to its layer when the camera moves.
- **Form:** every mass larger than about 2.5% of the frame shows a lit side and
  a shade side. A flat fill gives light nothing to model.
- **Material:** 2 to 4 ramp steps; marks follow structure (plank seam, moss on
  the north face, chip at a corner). Clusters are 2 px or wider; isolated
  specks stay rare and deliberate.
- **Light:** compute ambient plus key plus emissive pools, then snap the result
  to the locked palette. A lamp is an emissive fixture with a real pool landing
  on a surface; glow is a small halo, never a painted ring. Accents stay under
  about 10% of the frame.
- **Value first:** convert to grayscale. Foreground, play plane, and background
  must separate; a dark actor on dark water is a bug.

## 3. Palette and code-generated workflow

- Draw only from the locked palette. Recolour variants by palette swap, not by
  inventing new colours.
- Outlines use the darkest material colour, not pure black; large surfaces do
  not use pure white.
- **Procedural art:** build a small pixel buffer with primitives, palette
  roles, and seeded randomness; preview at 3x to 6x nearest-neighbor; inspect
  every iteration; share parts across a family (base + palette swap + accessory).
- **Complex organic subjects:** never draw a detailed face, creature, or
  vehicle purely from imagination. Use an approved reference or rough, reduce
  it to shapes and 3 to 5 values, redraw clean pixels, then look again. Do not
  trace or ship copyrighted reference art.
- **AI images as raw material:** only with permission and budget; downscale
  nearest-neighbor, quantize to the palette, clean stray pixels, reject fake
  checkerboard transparency and baked text.

## 4. Tiles and world rhythm

A tile only matters next to its neighbours. Fix the contract before drawing:

- tile grid, size, projection/camera pitch, footprint, foot anchor, and light
  direction; keep them identical for the whole set.
- flat ground gets even, level lighting with no per-tile gradient or cast
  shadow; directional shading belongs to things that stand up.
- Test every tile in a 3x3 repeat at game zoom. Run
  `scripts/pixel_art_audit.py tile.png --seam --max-seam 1.6`.
- Vary placement with a seed; edge transitions follow material adjacency, not
  random masks. Keep one big silhouette per screen, 2 to 4 medium props, and
  clusters of small decor.
- Props have a stable foot anchor and a shadow matching the light direction.
  Do not bake collision or interaction prompts into the art.

## 5. Stretch-safe UI kits (9-slice)

- Put ornament, rivets, leaves, or bevels in the four corners only. Keep the
  centre plain or evenly textured, and bake no text into the texture.
- Use 9-slice only for elements that resize; icons, portraits, and fixed
  badges keep their exact size.
- Design icons at their smallest rendered size (for example 16x16 or 32x32)
  with heavier strokes and fewer elements; audit essential marks for at least
  3:1 contrast against their real background.
- Generate the texture from the same locked palette, export it, and run
  `scripts/ui_slice_audit.py panel.png --inset 8 --preview stretched.png`.
  Inspect the 120, 200, and 300 px previews; corners must stay pixel-exact and
  the centre must not smear.

## 6. VFX and lighting budget

- Build effects in three beats: **windup** (telegraph), **contact** (1 to 3
  frames, brightest), **dissipation** (longer, slower fade). Use
  `pixel-vfx-forge` and its `pixel_vfx_audit.py` for code-drawn effects.
- One bright core per event. Spend the biggest flash, shake, and particle
  burst on rare/high-value moments; a common tap gets a small, clean response.
- Particles inherit motion and colour from their cause. Never let additive
  glow cover the HUD or gameplay information.
- Respect reduced motion: replace shake/pulse with a static highlight.
- Check VFX on the busiest real background, never on a black canvas alone.

## 7. Audit, fix, and prove

Run these on the exported sheet or the canvas pixels from the running build:

```bash
python3 scripts/pixel_art_audit.py sheet.png --max-colors 48 --expect-size 1040x560 --max-isolated-pct 12
python3 scripts/pixel_art_audit.py tiles/*.png --expect-size 16x16 --max-colors 12 --seam --max-seam 1.6
python3 scripts/ui_slice_audit.py panel.png --inset 8 --preview stretched.png --max-colors 48
```

`pixel_art_audit.py` reports size, palette count, alpha, luma range, structure
(dark share, edge density, isolated speckle), top colours, and seams. If a
check fails, fix the generator or source art, not only the preview. Record
palette and provenance in the repo, not in chat memory.

## 8. Video lessons (not yet tested in production)

Read the [video lessons pack](../../docs/riset/pelajaran-video-pixel-2026-12.md)
and [JSON index](../../docs/riset/pelajaran-video-pixel-2026-12.json) when
choosing art direction. This is source understanding, not proof of play.

- Tileset: blockout form and depth first, one light direction, 2 to 4 values
  per material, a plain anchor tile, test seams with the actor, and wall
  shadows on their own layer.
- Selective outline: outline actors and important objects, let backgrounds
  separate by value; outer silhouette and inner crease have different jobs;
  lines share the art grid.
- Water: five layers (scene colour, depth tint, shore foam, scrolling detail,
  surface foam); depth drives tint, distortion, and foam; fake refraction with
  noise; keep shore foam intentionally broken.
- Atmosphere: world-anchored cloud shadows in stepped bands, not blur; 2D
  light shafts start as transparent stepped planes; compare no effect, light
  effect, and heavy effect.
- Palette: two-stage point sampling; test CIE Lab or OKLab against weighted
  RGB distance; keep palette as swappable data.
- Camera: float position for logic, rounded position for drawing; add a
  residual-shift presentation layer only if pixel stepping proves annoying;
  no global blur or dither.

## Red flags

- Flat cut-out scenes with no lit/shade side or depth planes.
- More than 48 colours, 4+ shades per material, or palette drift per frame.
- Pillow-shaded gradients, blurry "pixel-style" edges, or per-frame pixel boil.
- Every tile has a bright flower, every wall is speckled, every screen is
  neon glass.
- A 9-slice button with a centred emblem, gradient, or text that smears.
- Details only readable at 8x zoom; labels baked into sprites.
- A lamp halo painted as a flat circle with no surface to land on.

## Reference files

- [Video lessons pack](../../docs/riset/pelajaran-video-pixel-2026-12.md) - AI-readable summary of seven videos.
- `scripts/pixel_art_audit.py` - palette, size, alpha, value/speckle, seam audit.
- `scripts/ui_slice_audit.py` - 9-slice stretch-safety audit and preview.
- `references/art-bible-template.md` - copy into a project.
- `references/light-and-planes.md` - concrete layer, light, and UI checklist.
- `references/sources.md` - public research notes and links.
