---
name: pixel-art-forge
description: "Set a pixel-art visual direction and enforce it: palette roles, value-first shapes, native-size readability, tile seams, lighting/VFX, code-generated sprite batches, and asset audits. Use when designing or polishing pixel visuals, tiles, backgrounds, VFX, icons, or auditing a pixel game for palette drift, filler noise, and blurry pseudo-pixel art."
example-prompt: "Bikin art bible pixel 24 warna untuk game hutan senja, lalu buat tile rumput/air/dermaga 16x16 dan sprite props yang lolos audit palet dan seam."
---

# Pixel Art Forge

Aim for one coherent visual system that reads at native resolution, not a
collection of pretty images. Value and silhouette first, color second, detail
last.

## 1. Inspect and lock the art bible

Before drawing, record in `docs/ART-BIBLE.md` (or the repo's art doc):

- **View and camera:** top-down or three-quarter; light direction; horizon.
- **Grid:** native resolution, integer scale, tile size (16x16 default), actor
  (24x32 or 32x48), portrait (64x64), outline thickness.
- **Palette:** 16 to 48 named colors grouped into roles: ink/shadow, mid,
  light, accent. Keep 2 to 4 shades per material. Define hue bias (e.g. cool
  violet shadows, warm peach highlights).
- **Shape language:** round and soft for safe/cozy, angular for danger/old
  stone; tile landmarks that must be recognized from two screens away.
- **Motion:** gentle idle, 1 px walk bob, short flashes; no constant shimmer
  on large surfaces.
- **Forbidden:** unlisted hex colors, anti-aliased edges, blurred gradients,
  photoreal texture, copied characters or logos.

## 2. Make the picture read without color

1. **Value first:** convert the scene to grayscale. Foreground, midground, and
   background should separate; a dark character on dark water is a bug.
2. **One big shape, one supporting detail:** a tree is a crown + trunk before
   leaves; a stall is an awning + counter before 12 bottles. A prop smaller
   than 24 px at game scale gets one idea only.
3. **Cluster detail, leave air:** group texture marks; keep 40 to 60% of a
   surface calm. Every mark needs a cause you can name (plank seam, rain
   streak, moss on the north face, chip at a corner).
4. **No filler noise:** do not sprinkle random pixels or dither on walls,
   grass, or UI "to add texture". On faces at an angle, marks follow the face.

## 3. Palette discipline

- Draw only from the locked palette. Recolor variants by palette swap, not a
  new set of colors.
- Accents (neon, gold, warning) stay under about 10% of a scene. A warm light
  source gets a cool shadow, not a second rainbow.
- Dark outlines use the darkest material color, not pure black; highlights use
  the lightest ramp step. Avoid pure white on large surfaces.
- Run `scripts/pixel_art_audit.py` on exported sheets:
  `python scripts/pixel_art_audit.py sheet.png --max-colors 48 --expect-size 1024x512 --json`.

## 4. Code-generated or reference-led workflow

- **Procedural/code art:** build a tiny pixel buffer with primitives, palette
  roles, and seeded randomness; render 4x or 6x previews with nearest-neighbor
  scaling; inspect the preview every iteration. Generate families from shared
  parts (base + palette swap + accessory), not 40 unrelated one-offs.
- **Complex organic subjects:** do not draw a dragon, face, or detailed
  vehicle purely from imagination. Ask for or find a reference/rough, reduce
  it to shapes and 3 to 5 values, redraw clean pixels, then look again. Never
  trace or ship copyrighted reference art; references are for study only.
- **AI images as raw material:** only with permission and budget; downscale
  with nearest-neighbor, quantize to the palette, clean stray pixels, and
  never accept fake checkerboard transparency or baked text.

## 5. Tiles, props, and world rhythm

- Test every tile in a 3x3 repeat at the game's zoom, not as a single tile.
  Run the seam metric: `python scripts/pixel_art_audit.py tile.png --seam`.
- Vary variant placement with a seed; avoid one eye-catching landmark repeated
  every tile. Edge transitions follow the tile's material, not a random mask.
- Props have a stable foot anchor and a shadow that matches the light
  direction. Do not bake collision or interaction prompts into the art.
- Keep a landmark hierarchy: one large silhouette per screen, 2 to 4 medium
  props, clusters of small decor. Cap micro-decor that reads as visual noise.

## 6. VFX and lighting budget

- Build an effect in three beats: **anticipation** (wind-up), **contact**
  (1 to 3 frames, brightest), **dissipation** (long, slower fade or particles).
- Spend the biggest flash, shake, and particle bursts only on rare/high-value
  moments. A common tap gets a small, clean response.
- Particles inherit motion and color from the object that caused them. Avoid
  full-screen additive glow that hides UI or gameplay information.
- Respect reduced motion: replace shake/pulse with a static highlight when
  `prefers-reduced-motion` is on.
- Check VFX on top of the busiest real background, not a black canvas.

## 7. Deliver and prove

- Produce a contact sheet or sheet PNG in the repo plus one native-scale
  screenshot over the real game background.
- Run palette/alpha/size audit and inspect results. Record palette and
  provenance in the repo, not in chat memory.
- If an asset fails, fix the source or generator, not only the preview.

## Red flags

- More than 48 unique colors in a small sheet, or 4+ shades per material.
- Pillow-shaded soft gradients or blurry "pixel style" edges.
- Every tile has a bright flower, every wall is speckled, every screen is
  neon glass.
- Details only readable when zoomed 8x; UI text baked into sprites.
- Character reads as a colored blob in grayscale or silhouette.

## Reference files

- `scripts/pixel_art_audit.py` — size, palette count, alpha, luma range, top
  colors, and optional tile seam metric.
- `references/art-bible-template.md` — copy into a project.
- `references/sources.md` — public research notes and links.
