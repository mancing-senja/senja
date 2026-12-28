# Light, planes, and UI stretch checklist

## Frame as planes

| Plane | Job | Typical coverage | Check |
|---|---|---|---|
| Far | sky, far bank, haze | under 25% | value spread stays narrow, dark anchors remain |
| Mid | buildings, tree line, shore | 10 to 25% | reads behind play plane, no noisy detail |
| Play | walkable tiles, actors, interactables | main area | first two actionable things separate at 3:1 |
| Foreground | reeds, canopy edge, frame breaks | under 20% | never covers the HUD or prompt |

Calm/detail: aim for roughly 70% calm area and 30% clustered detail. Specks
(single-pixel stars, sparks, glints) stay under about 0.15% of the frame.

## Computed light pass

1. Draw the unlit base frame from the locked palette.
2. Compute ambient plus each key/emissive pool from distance and line of sight.
3. Quantize visibility into 2 to 4 steps for pixel bands, avoiding soft
   gradients across large tiles.
4. Multiply/tint each base pixel, then snap the result to the nearest locked
   palette colour. Cache results for speed.
5. Add emissive cores only where a real fixture exists and something can
   receive the light.
6. Compare near-lamp, mid, shadow-behind-blocker, and night/dusk samples. If a
   lamp adds no measurable warmth or brightness, it is decoration, not light.

## 9-slice contract

- Corners: ornament, bevel, rivet, leaf, or knot only inside the inset square.
- Edges: uniform straight bands along the stretch axis, no mid-edge emblem.
- Centre: one flat colour or one evenly repeating texture, no text.
- Rendering: draw corners 1:1, repeat or stretch edges, fill centre; keep the
  destination size integer to avoid shimmer.

`ui_slice_audit.py` fails when the centre has too many colours, an edge middle
varies along its stretch axis, a corner is empty, or palette exceeds the cap.
The preview shows 120, 200, and 300 px widths side by side.
