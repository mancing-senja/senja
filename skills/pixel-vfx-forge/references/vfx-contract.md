# VFX contract worksheet

| Field | Value |
|---|---|
| Effect id | |
| Trigger event | |
| Anchor (local px) | |
| Canvas (px) | |
| Frames / fps / duration | |
| Contact frame | |
| Draw layers (behind/front) | |
| Palette roles | |
| Max particles / bright core px | |
| Shake / hitstop | |
| Reduced-motion fallback | |

## Frame strip plan

| Frame | Time | Beat | Expected silhouette | Check |
|---:|---:|---|---|---|
| 0 | 0.000 | windup | gather/contract | readable at 1x |
| 1 | 0.083 | windup | strongest pre-contact | not brighter than frame 2 |
| 2 | 0.167 | contact | bright core + clear shape | peak brightness here |
| 3 | 0.250 | recovery | expanding ring / falling drops | lower value than 2 |
| 4 | 0.333 | recovery | secondary sparks | core shrinking |
| 5 | 0.417 | recovery | sparse tail | still on palette |
| 6 | 0.500 | recovery | last trace | low coverage |
| 7 | 0.583 | empty | nothing | 0 opaque pixels |

## Live checks

- Trigger once, contact matches gameplay event tick.
- Effect removes itself at duration.
- Busiest stack stays under palette/particle budget and does not overlap HUD.
- Reduced motion shows a static highlight instead of shake/pulse.
- Export sheet and live frames come from the same function.
