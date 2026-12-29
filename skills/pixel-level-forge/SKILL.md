---
name: pixel-level-forge
description: "Design and audit top-down or 2D pixel levels: ASCII blockout, walkable map, landmark wayfinding, pacing rests, optional loops, lighting districts, and deterministic reachability checks. Use when laying out a district, dock, dungeon, room, or tile map, fixing players getting lost or stuck, or validating map connectivity and path length. Not for general game design docs or tileset seam audits. Triggers: level, map, peta, blockout, wayfinding, landmark, reachability, goal, cek map."
example-prompt: "Desain map dermaga danau 18x12 untuk game pixel top-down: spawn, jalur ke kuil, tiga landmark, titik mancing, hidden nook, lalu audit konektivitas dan panjang jalur."
version: "2.0.0"
---

# Pixel Level Forge

A level is a readable sequence of decisions, not a collision grid. Block out
the paths and landmarks first, prove them with a reachability check, then dress
with tiles, light, and decals without breaking the route.

## 1. Lock the level contract

Write a one-page contract before placing decor (template in
`references/level-contract-template.md`):

- **Camera and scale:** tile size, visible tiles, actor speed in tiles/second,
  logical tick, world bounds.
- **Map legend:** every ASCII character and whether it is walkable, blocking,
  water, overlay, or interactive. Collision never comes from a sprite pixel.
- **Spawn and goals:** where the player starts, the primary destination, the
  fishing/interaction spot, optional nooks, and the return route.
- **Landmarks:** one large silhouette, 2 to 4 medium props, clusters of small
  decor. Each landmark has a job: orient, attract, warn, or reward.
- **Rest beats:** at least one calm screen or quiet stretch between busy
  decisions; about 70% calm and 30% clustered detail.
- **Light districts:** where ambient changes and which fixtures own a pool.
- **Route budget:** expected steps from spawn to first action and to the far
  goal; record the limit so scope creep shows up as a failed check.

## 2. Blockout in ASCII first

Draw the whole map as equal-length rows of characters before drawing tiles:

- Mark water, land, paths, piers, blockers, and interaction tiles explicitly.
- Spawn within one or two steps of the first meaningful action so a new player
  does not wander before the loop starts.
- Make the primary route legible from the ground: a distinct material or value
  band, repeated directional cues, and landmarks visible from decision points.
- Preserve optional loops and shortcuts. A hidden nook should be discoverable
  from a visual hook, not from guessing the exact wall to walk into.
- Return routes matter: after a state change (gate opens, pier extends), check
  the way back, not only the way in.

## 3. Wayfinding and pacing

- **Landmark hierarchy:** one dominant silhouette per screen, 2 to 4 medium
  props, small decor clustered. Do not repeat the same eye-catching landmark
  every few tiles.
- **Light as guidance:** warm lamps at places of safety or interaction, cooler
  pools elsewhere, one meaning per colour family. Emissive fixtures must have
  something to land on.
- **Framing:** foreground reeds/canopy frame edges without covering the HUD,
  prompts, or fishing line; keep the play plane readable in grayscale.
- **Dead ends:** only keep a dead end when it pays off with a view, reward, or
  story beat. Otherwise connect it back or remove it.
- **Branches:** add a choice between two routes only when they differ in risk,
  time, or scenery. Branch cells in the audit show where decisions exist.
- **Landmark visibility:** check line-of-sight from spawn and goals to at least
  two landmarks on a first exploration screen.

## 4. Tile, prop, and overlay passes

Run the passes in order so each can be judged alone:

1. **Blockout pass:** ASCII map and collision only.
2. **Material pass:** ground tiles, edge transitions, flat ground lighting.
   Tiles live in `pixel-art-forge`; keep seam audits there.
3. **Prop pass:** anchor every prop to a tile; blockers stay readable by
   silhouette. Keep collision boxes separate from visual bounds.
4. **Light pass:** compute pools and shadows; verify a lit and shade side.
5. **Overlay pass:** reeds, canopy, decals, ripples, non-solid decoration.
6. **Polish pass:** seeded variant placement, one change at a time, compare
   native-size screenshots before and after.

## 5. Audit the map with a deterministic tool

```bash
python3 scripts/level_audit.py level.map --walk GSDFP --start 10,9 --goal 14,2 --goal 11,10 --landmark 4,0 --landmark 16,9 --landmark 12,2 --landmark 14,0 --require-connected --max-path-steps 30 --min-landmarks-visible 1 --json
```

The audit uses breadth-first search and grid line-of-sight. It fails when a
row has unequal length, start/goal is not walkable, a goal is unreachable, path
length exceeds the budget, disconnected islands exist, a landmark has no
reachable neighbour, or too few landmarks are visible from key nodes. It
reports reachable cells, islands, dead ends, branch cells, and steps to each
goal.

In the browser, also test walking through collision with keyboard/touch, sample
camera bounds to confirm no void edges, and check that the first interaction is
within arm's reach of spawn. Export the map from the running build so the audit
checks the real level, not a hand-copied fixture.

## 6. Handoff

Keep the map file, contract, and audit log in the repo. Name which parts are
blockout and which are final. If the level only has one route, say so and list
the optional loop you deliberately cut. Next, verify lighting/VFX on the map
with `pixel-art-forge` and playtest readability with `pixel-design-forge`.

## 7. Video lessons (not yet tested in production)

Read the [video lessons pack](../../docs/riset/pelajaran-video-pixel-2026-12.md),
tileset and water sections. This is source understanding, not proof of play.

- Tileset: block out ground with stepped cliff skirts that are not walkable,
  one light direction, 2 to 4 values per material, a plain anchor tile,
  mirrored or shifted variants, and wall shadows on a separate layer.
- Water: a 2D depth map separates shallow from deep and places foam at the
  shore; sky or sprite reflections suffice before a mirror camera.
- Test tiles at seams and on a real layout with an actor before adding
  variants.

## Red flags

- Decorating before paths, goals, and collision are proven.
- A map row off by one character, or walkable cells disconnected from spawn.
- A landmark placed where no key route can see it.
- Dead ends that punish a wrong guess with a long walk back.
- Props or reeds blocking the prompt, target ripple, or HUD safe area.
- A "shortcut" that bypasses the core loop or soft-locks a return route.

## Reference files

- [Video lessons pack](../../docs/riset/pelajaran-video-pixel-2026-12.md) - AI-readable summary of seven videos.
- `scripts/level_audit.py` - BFS reachability, path budget, connectivity, landmarks, dead ends.
- `references/level-contract-template.md` - map legend, route budget, landmark table.
- `references/sources.md` - public research notes and links.
