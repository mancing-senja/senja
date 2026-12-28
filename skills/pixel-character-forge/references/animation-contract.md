# Animation and sheet contract

## Walk cycle, four frames per direction

| Frame | Pose | Grounded foot | Useful body cue |
|---|---|---|---|
| 0 | Contact A: near leg forward | baseline row | shoulders counter-rotate 1 px |
| 1 | Passing A: legs pass | baseline row | torso bob 1 px on the visual child only |
| 2 | Contact B: far leg forward | baseline row | arm swing opposite frame 0 |
| 3 | Passing B: legs pass | baseline row | torso bob 1 px; distinct from frame 1 |

Direction order is recorded once (for example down, left, right, up) and never
reordered between exports. Mirror only when the costume is symmetric; a bag,
lantern, or eye patch needs its own opposite side.

## Logical pose table

| Pose | Ticks at 60 Hz | Gameplay note |
|---|---:|---|
| idle | 30 to 60 per loop | eyes blink on a non-gameplay timer |
| walk contact | 4 to 6 | visual only, collision stays on the grid/AABB |
| cast windup | 4 to 6 | face target, play whoosh; no projectile yet |
| cast contact | 2 to 3 | release line/particle on the exact tick |
| recover | 8 to 16 | can be shortened for repeat casts |
| catch pose | 6 to 10 | holds under hitstop, then settles |

Hitstop holds the actor's current pose for the affected actor. UI continues to
animate; buffered input resolves after the hold. If a pose holds several ticks,
an attack hitbox still fires only on its authored active tick and never repeats
merely because the pose is held.

## Sheet audit CLI

```bash
python3 scripts/pixel_sheet_audit.py walk.png --cell 24x32 --cols 4 --rows 4 --directions 4 --max-anchor-drift 0 --require-motion
```

Exit code 0 means: exact grid, no empty cells, no adjacent duplicates, baseline
drift within tolerance, palette within cap. It does not prove the walk looks
good; inspect the exported sheet at 1x and 4x.
