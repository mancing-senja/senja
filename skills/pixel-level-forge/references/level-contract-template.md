# Level Contract: <name>

## Frame
- Logical tile size / visible tiles:
- Actor walk speed (tiles/s) / logical tick:
- World bounds / camera clamp:
- Light direction and ambient mood:

## Map legend
| Char | Name | Walkable | Blocks light | Interactive | Visual |
|---|---|---:|---:|---:|---|
| G | grass | yes | no | no | grass variants |
| S | sand / shore | yes | no | no | shore tiles |
| W | water | no | no | ripple target | animated water |
| D | dock | yes | no | no | planks, posts |
| P | stone path | yes | no | no | path |
| F | flower grass | yes | no | no | grass + flower |
| T | big tree | no | yes | no | trunk + canopy |
| H | lantern post | no | yes | no | post + warm pool |
| N | sign | no | yes | read | wooden sign |
| A | shrine arch | no | yes | no | stone arch |

## Routes and budgets
- Spawn:
- First interaction (target steps <= 3):
- Primary goal and max path steps:
- Optional nooks and why each is discoverable:
- Return route check after state change:

## Landmarks
| Pos x,y | Silhouette | Job | Expected visible from |
|---|---|---|---|

## Calm/detail and light
- Big silhouette per screen:
- Medium props (2 to 4):
- Light fixtures and pools:
- Foreground overlay safe area (never covers HUD/prompt):

## Evidence
- Map export path:
- Audit command and result:
- Browser walk/collision result:
- Screenshots:
