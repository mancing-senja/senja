# Bug card

- **Id / title:**
- **Build / commit / date:**
- **Device class / browser / viewport / input:**
- **Settings:** (reduced motion, mute, persistence flag, seed)
- **Severity:** blocker / major / minor / note

## Steps
1.
2.
3.

## Expected

## Actual

## State trace
| Step | State before | Event | State after | Presentation time |
|---|---|---|---|---|

## Evidence
- Screenshot / video / trace:
- Failing command or assertion:
- Log excerpt (trimmed):

## Scope check
- [ ] Reproduced twice
- [ ] Traced only (no live repro)
- [ ] Needs hardware / human review
- [ ] Root cause confirmed independently

## Smallest next test

## Visual bugs addendum
Hold pose, camera, time, seed, and exposure stable. Inspect background, effects,
and final composite separately. Compare at native game scale and grayscale.

## Audio bugs addendum
Compare source waveform and event count. Test one real event, two real events,
and a muted run. Check bus routing, voice cap, and overlap clipping.
