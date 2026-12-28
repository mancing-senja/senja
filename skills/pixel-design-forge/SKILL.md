---
name: pixel-design-forge
description: "Design and tune a small game loop that is fun, readable, and relaxing when appropriate: pillars, optional mastery, forgiving feedback, juice budgets, HUD hierarchy, first-five-minutes onboarding, balance simulation, and a lean human playtest. Use when designing core loops, cozy/relaxed play, game feel, UI/HUD flow, onboarding, or deciding whether a mechanic is fun or just busywork."
example-prompt: "Rancang loop mancing santai 5 menit pertama: satu tombol, lapisan opsional tanpa hukuman, HUD satu baris, lalu ukur keberhasilan lewat simulasi dan 6 pertanyaan playtest."
---

# Pixel Design Forge

Design the feeling first, then the systems. A small loop that is clear,
forgiving, and rewarding in the first minute beats a large feature list that
nobody understands.

## 1. One-sentence fantasy and loop

Write before building:

- **Fantasy:** "I am a tired angler watching a living lake at dusk."
- **Loop:** `notice cue → choose / act → immediate feedback → reward or twist →
  next reason to act`. If any arrow is missing, fix that before art polish.
- **First 5 minutes:** arrive, understand the one verb, get one clear success,
  meet one surprise, see one reason to return.
- **20-minute shape:** repeat the loop with variation (new fish/spot/weather/
  visitor), not more buttons.
- **Scope:** one loop for P0; list P1 ideas and park them until data exists.

## 2. Pillars and anti-pillars

Pick at most three pillars (for example: calm, curious, generous) and one
anti-pillar ("never punish a missed tap", "no timer"). Every feature must
serve a pillar; if it only adds scope, cut it. When two features compete for
the same button or HUD strip, the one serving the core verb wins.

## 3. Optional mastery (fun without pressure)

Make the core loop complete on its own. Optional layers may add texture,
faster tempo, or a small head start, but must never:

- be the only way to progress, unlock a region, or avoid a loss;
- punish a miss with lost currency, lost bait, or a forced restart;
- require faster reflexes as difficulty rises, or hide information behind
  color alone;
- shift rewards so much that skipping feels like a mistake.

Useful pattern: **telegraph → response → modest bonus → forgive miss** (Tepat
Riak, Goda Ikan). The player who ignores the layer gets the normal outcome. Test
the "ignore everything" path explicitly and keep it within roughly 10% of the
active player's reward rate when the layer is optional.

## 4. Feel and juice budget

- Every input gets visible feedback within 100 ms: motion, number, particle,
  sound, or text. Redundant channels help, but keep them quiet.
- Build impact in three beats: anticipation → contact (1 to 3 frames) →
  dissipation (longer settle).
- Spend the loudest flash, shake, or fanfare on the rarest moment. Common taps
  stay tiny. Use trauma-based shake that decays, not constant vibration.
- Squash/stretch and bob go on the visual child; gameplay position and
  collision stay deterministic.
- Respect `prefers-reduced-motion`: disable shake/rapid pulse, keep state
  information visible.
- Reward sound rises; neutral miss falls gently. Never buzz shame at a tired
  player.

## 5. UI, HUD, and input rules

- One primary instruction at a time, in plain player language. First-time
  players should never wonder what the button does.
- Three HUD zones maximum: state/clock, goal/status, current context. Hide
  tutorial hints and room labels while a timing bar or card needs the strip.
- Text on canvas needs a dark backing/shadow and should be code-native; body
  text at least 7 px tall in game units, readable on a 844x390 phone.
- State uses color + shape + text/icon, never color alone. Touch targets at
  least 44 px; keep primary buttons away from the phone's bottom corners or
  safe-area insets.
- Let button captions follow state when the same key does different things
  (LEMPAR → GODA → TARIK! → TAHAN → LANJUT), but keep IDs and key bindings.
- Pause/panel layers must trap input; closing restores the world cleanly.

## 6. Onboarding and recovery

- Teach by doing: a short non-blocking checklist, one prompt at a time, and a
  first success that appears within a few minutes.
- For the first run, shorten waits, pick safe spawn choices, and guarantee the
  player sees the unique joy of the game before any complexity.
- For mistakes, show why in one short line and let the player retry instantly
  with no menu maze. Recovery is part of the feel.
- Save progress locally/early; never lose a catch because of a reload.

## 7. Prove the design

1. **Pure rules checks:** lock the numbers (timing windows, rewards, caps) in
   data and run unit/simulation checks. Assert optional layers cannot reduce
   the normal outcome and caps hold.
2. **No-skill path:** simulate or play the loop while ignoring all optional
   mechanics. Confirm it still reaches rewards and progresses.
3. **First-minute path:** browser-test fresh start → first success → card/save
   → reload, on desktop and phone viewport.
4. **Balance table:** compare minimum, average, and maximum reward/time for
   ignoring vs occasional vs active play; keep assumptions written down.
5. **Human playtest (3 to 5 internal first):** 8 questions, 15 minutes:
   1. What do you do here? (comprehension)
   2. Did it feel alive or flat?
   3. Did it feel relaxing or tense?
   4. Did you want another turn?
   5. Did anything feel forced or like a chore?
   6. What was confusing?
   7. When did you feel bored or lost?
   8. Would you send this link to a friend? Why?
   Record paraphrased answers, not just average scores. External participants
   need the owner's permission. Until then label claims as hypotheses.

## Red flags

- Adding a new button, bar, currency, or penalty to create fun.
- A first minute that is empty waiting, or one that breaks the player's gear.
- Hidden rules, unclear "why did I fail", or failure without a retry path.
- HUD clutter competing with the core object; text over bright water.
- Balancing by vibes without a table or a run-away-free simulation.
- Calling a game "relaxing/fun" after only bot tests.

## Reference files

- `references/playtest-card.md` — printable 8-question card.
- `references/sources.md` — research notes.
