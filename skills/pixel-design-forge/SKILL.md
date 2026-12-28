---
name: pixel-design-forge
description: "Design and tune a small game loop that feels fun, readable, and relaxing when appropriate: pillars, optional mastery, 4-beat feedback chains, hysteresis, juice budgets, onboarding, balance simulation, and lean human playtest. Use when designing or fixing core loops, cozy pacing, game feel, HUD flow, first five minutes, or deciding whether a mechanic is fun or busywork. Not for map geometry or QA tooling. Triggers: loop game, game feel, cozy, santai, seru tapi rileks, lapisan opsional, tanpa hukuman, feedback, HUD, onboarding, juice, playtest."
example-prompt: "Rancang loop mancing santai 5 menit pertama: satu tombol, lapisan opsional tanpa hukuman, feedback 4 beat, HUD satu pesan, lalu ukur lewat simulasi dan 8 pertanyaan playtest."
version: "2.0.0"
---

# Pixel Design Forge

Design the feeling first, then the systems. A small loop that is clear,
forgiving, and rewarding in the first minute beats a large feature list that
nobody understands. Separate what is measured from what is still a hypothesis.

## 1. One-sentence fantasy and loop

Write before building:

- **Fantasy:** "I am a tired angler watching a living lake at dusk."
- **Loop:** notice cue, choose or act, immediate feedback, reward or twist,
  next reason to act. If any arrow is missing, fix that before art polish.
- **First 5 minutes:** arrive, understand the one verb, get one clear success,
  meet one surprise, see one reason to return.
- **20-minute shape:** repeat the loop with variation (new fish, spot, weather,
  visitor), not more buttons.
- **Scope:** one loop for the first slice; park P1 ideas until data exists.

## 2. Pillars and anti-pillars

Pick at most three pillars (for example calm, curious, generous) and one
anti-pillar ("never punish a missed tap", "no timer"). Every feature serves a
pillar; if it only adds scope, cut it. When two features compete for the same
button or HUD strip, the one serving the core verb wins.

## 3. Optional mastery without pressure

Make the core loop complete on its own. Optional layers may add texture,
tempo, or a small head start, but must never:

- be the only way to progress, unlock a region, or avoid a loss;
- punish a miss with lost currency, lost bait, or a forced restart;
- require faster reflexes as difficulty rises, or hide information behind
  colour alone;
- shift rewards so much that skipping feels like a mistake.

Useful pattern: **telegraph, response, modest bonus, forgive miss** (Tepat
Riak, Goda Ikan). Test the "ignore everything" path explicitly and keep it
within roughly 10% of the active player's reward rate when the layer is
optional. If players feel forced to chase the golden band, lower the bonus,
not the difficulty.

## 4. Feedback chains and juice budget

Every satisfying action follows four beats (details in
`references/feedback-and-state.md`):

1. **Anticipation:** input acknowledged within 100 ms; windup 2 to 10 frames.
2. **Action:** the shortest beat, 1 to 5 frames, distinct pose/motion.
3. **Impact:** 3 to 8 frames: one bright core, audio, target reaction, optional
   hitstop (light 0.04 to 0.05 s, heavy 0.075 to 0.09 s, never additive when
   overlapping; take the longest).
4. **Resolution:** 5 to 15 frames back to neutral, enough to breathe.

Budget rules:

- Spend the loudest flash, shake, or fanfare on the rarest moment. Common taps
  stay tiny. Drive shake from trauma squared on smooth noise that decays; skip
  shake when a menu is open or off screen.
- Squash, bob, and lift go on the visual child; gameplay position and collision
  stay deterministic on the logical tick.
- Respect `prefers-reduced-motion`: disable shake/rapid pulse and keep state
  information visible via shape, highlight, and text.
- Reward sound rises; neutral miss falls gently. Never buzz shame at a tired
  player.
- Avoid dead time: more than about 20 frames (0.33 s at 60 Hz) with no input and
  no visible change is a candidate for a small anticipation cue or shorter
  wait, unless the brief explicitly wants quiet watching.

## 5. State signals and hysteresis

- For a warning that fires near a threshold, use two thresholds: enter at or
  below danger, exit at or above recovery, retain state inside the band. Initial
  load, max changes, death, and respawn need explicit behavior.
- Fire the warning once on entry, not every tick inside the band. Align bar,
  marker, sound, and optional haptics with one confirmed event.
- Derive thresholds from real traces. If most hits remove a small share, a
  warning at a fixed high percentage may only appear on the fatal blow.
- Never use flashing as the only channel; cap flashes at 2 to 3 per second and
  honour reduced motion.
- Write the transition sequence down and turn it into a deterministic test
  (for example values 26, 20, 22, 19, 25 give off, on, on, on, off).

## 6. Onboarding, HUD, and input

- One primary instruction at a time, in plain player language. First-time
  players should never wonder what the button does.
- Three HUD zones maximum: state/clock, immediate prompt, reward/collection.
  On small screens, hide secondary strips before shrinking text below its
  minimum readable height.
- Find the first moment a new player can fail; give enough lead time and a
  forgiving retry. A forgiving miss keeps progress and returns to ready.
- Touch targets at least 44 px, keyboard focus visible, essential marks at 3:1
  contrast against their real background, no unintended overlap at supported
  sizes.
- Screen-edge or off-screen cues point toward unseen goals without revealing
  intentional secrets.

## 7. Balance simulation and playtest

Before asking humans, simulate the loop with real constants:

- Run an "ignore optional" profile and an "active" profile; compare reward rate,
  wait time, attempts per success, and time to first success.
- Keep session length and scope honest: a 3-minute first run, a 20-minute
  curve, and a clear stop point.
- **Playtest protocol:** ask 3 to 5 people outside the implementer first. Use
  the 8-question card in `references/playtest-card.md`. Ask them to complete a
  goal without explaining the intended solution.
- Separate quitting, crashing, completing, going idle, and returning later.
  Record build, device, input scheme, settings, steps, and observed state.
- Never write "fun", "relaxing", or "alive" as a public fact until players
  confirm it. Label model judgments, internal tests, and hypotheses clearly.

## 8. Realistic decision cases

Use cases like these to test judgment before trusting a design:

| Situation | Weak answer | Strong answer |
|---|---|---|
| Turn-based poison flashes red every tick | Lower flash opacity | Replay the trace, show one transition plus a persistent marker, define reset |
| Players skip the timing layer | Raise its bonus | Compute ignore vs active paths; keep skip viable, cap reward gap, lower pressure |
| Testers quit at room 3 | Add checkpoints everywhere | Separate difficulty, confusion, and boredom; find the first failing readability beat |
| Hint interrupts scenery watching | Make hint bigger | Distinguish sightseeing from repeated failed attempts; include a deliberate no-hint case |
| A miss costs bait and currency | Add a "you can do it" toast | Remove the loss, keep a soft cue, return to ready; optional bonus stays optional |

## Red flags

- First minute punishes, confuses, or hides the primary verb.
- Optional layer becomes mandatory or moves more than about 10% of rewards.
- Ten systems, no loop; a new currency or stamina bar to fake depth.
- Constant shake, pulse, or flashing; reward cue reused for common taps.
- Claiming "fun" from a simulation or a single author playthrough.
- HUD covers play space; text shrinks instead of secondary info hiding.

## Reference files

- `references/feedback-and-state.md` - 4-beat chain, dead-time table, hysteresis, juice budget.
- `references/playtest-card.md` - 8 questions and observation sheet.
- `references/sources.md` - public research notes and links.
