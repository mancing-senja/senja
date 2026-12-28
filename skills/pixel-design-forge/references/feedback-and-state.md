# Feedback chains, state signals, and budget

## 4-beat model

| Beat | Job | Typical length | Healthy signal | Missing feels like |
|---|---|---|---|---|
| Anticipation | acknowledge input, telegraph | 2 to 10 frames | small windup, input feedback under 100 ms | action from nowhere |
| Action | do the thing | 1 to 5 frames | distinct pose/motion, active tick | input eaten |
| Impact | confirm contact | 3 to 8 frames | one bright core, sound, target reaction | "did that work?" |
| Resolution | return to neutral | 5 to 15 frames | recovery, settle, UI update | machine-gun or stuck |

Hitstop defaults: light hit 0.04 to 0.05 s, heavy 0.075 to 0.09 s, kill up to
0.12 s. Take the longest overlapping stop, never add them. Freeze the rules and
zero the accumulator afterwards so nothing catches up in a burst; keep UI and
buffered input alive. In network play, keep rules running and freeze only the
local attacker view.

## Dead-time table

| No input and no engaging change | Verdict |
|---|---|
| 0 to 5 frames | normal texture |
| 6 to 20 frames | watch closely; a blink, bob, or soft ambience can carry it |
| 21 to 60 frames | long for an action loop unless the brief is quiet watching |
| 60+ frames | needs a clear anticipation cue or a shorter wait |

## Resource warning hysteresis

Example defaults only. Enter danger at 20, exit at 25:

- sequence 26, 20, 22, 19, 25 gives off, on, on, on, off.
- alarm plays once on entry.
- initial load, maximum, death, and respawn each get a defined state.

Cap flashes at 2 to 3 per second and provide a motion-free channel.

## Juice strength ladder

| Moment | Flash | Shake | Particles | Sound |
|---|---|---|---|---|
| hover / step | none | none | 0 to 2 px | tiny tick |
| common cast / tap | small highlight | none | 3 to 6 | short cue |
| timing hit | 1 frame core | tiny or none | 6 to 12 | confirm + world cue |
| rare catch | 1 to 2 frame core | short decay | 12 to 24 | arpeggio + tail |

Only one channel needs to be loud; the rest support it. Check the busiest real
frame with HUD visible.
