---
name: pixel-sfx-forge
description: "Design and synthesize original game sound effects that feel warm, informative, and safe: event palette, transient/body/tail layering, earcons, variants, WebAudio recipes, bus/limiter levels, phone-speaker checks, and objective audio audits. Use when adding or fixing SFX, UI sounds, cast/bite/reward cues, pixel/chiptune audio, or reviewing an audio mix without paid models or downloaded sound packs."
example-prompt: "Bikin 6 SFX pixel cozy untuk game mancing (pilih, lempar, pelampung, tarik, dapat ikan, meleset) pakai WebAudio offline, lalu ukur peak/RMS/energi >400 Hz dan buat halaman audisi."
---

# Pixel SFX Forge

Sound is information and mood. A good SFX tells the player what happened,
answers within 100 ms, shares one warm material palette with the rest of the
game, and stays clean on a phone speaker. Design first; synthesise second.

## 1. Brief and sound palette

Write a short table in the repo before coding:

| Event | Role | Frequency | Max length | Material / feeling |
|---|---|---|---|---|
| tap / hover | tiny orientation | very often | 25 to 60 ms | soft wood tick |
| confirm | positive start | often | 80 to 180 ms | two-note rise |
| cast / plop | physical action | often | 80 to 180 ms | air + water drop |
| alert / bite | notice this now | occasional | 120 to 250 ms | warm bright figure |
| reward | earned success | rare | 300 to 600 ms | rising arpeggio + tail |
| neutral miss | try again, no shame | occasional | 120 to 220 ms | soft two-note fall |

Shared palette decisions: warm/bright/soft or cold/mechanical; common key or
interval; dry intimate UI vs wet world; mono for positioned cues, stereo for
ambience. A family that shares one gesture or interval reads as one system.

## 2. Choose the source honestly

- **World-made sounds** (water, wood, footsteps, animals) are best from real
  recordings or careful physical layers. If the project is offline-only with
  no recordings, say that the sounds are synthesised approximations.
- **Interface, reward, and magic cues** may be pure synthesis: oscillators,
  FM, filtered noise, short modal rings.
- Do not generate audio with a paid model or download copyrighted packs without
  explicit approval and a recorded licence. No secrets or API keys in code.
- An AI cannot hear. Measurements prove length, level, brightness and clipping;
  only a human listener can approve whether it sounds pleasant.

## 3. Build every cue as layers

| Layer | Job | Typical length | How |
|---|---|---|---|
| Transient | snap, click, contact | 2 to 20 ms | tiny noise burst / hard click / fast envelope |
| Body | material, pitch, character | 50 to 400 ms | sine/triangle/FM tone or band-pass noise |
| Low | weight | 100 ms to 1.5 s | falling sine thump or low-pass rumble |
| Tail | space, reward, distance | 100 ms to 2 s | delayed repeats, soft noise, ringing partials |

Rules:

- **Material is in the decay.** Short bright decay = wood/tick; longer glassy
  ring = glass; no long pitched ring for heavy iron unless it is a bell.
- **Size is pitch and time.** Larger objects sit lower and speak/settle slower.
- **Force is loudness plus brightness**, not just volume. A hard hit has a
  shorter, brighter transient.
- **Water is bubbles + noise.** A drop is a fast falling sine "bloop" plus a
  tiny high splash; a splash is band-passed noise that swells after contact.
- **Sequence when needed.** A cast whoosh before a plop; a three-note alert
  with the first note slightly louder and the last note longer.
- Keep a tiny attack (1 to 5 ms) and release ramp on every gain envelope so
  cues never click from abrupt starts/stops.

## 4. Meaning, earcons, and kindness

- **Up for start/open/positive; down for close/end/neutral miss.** Never use a
  harsh buzzer for a player mistake. A soft fall says "again" without shame.
- Pitched earcons sit in 150 Hz to 5 kHz; a note in a one/two-note cue lasts at
  least 30 ms, a longer figure at least 82.5 ms. Two-note rise for confirm,
  mirror fall for back.
- Keep attention-grabbing rough flutter (30 to 150 Hz) for danger only; warm
  cues use clean intervals and gentle timbre (sine, triangle, soft square).
- Reward tails can be brighter/longer, but reserve the longest fanfare for
  genuinely rare catches so common events stay light.

## 5. WebAudio pattern (offline, no assets)

Use one shared audio context and master limiter; create each voice with its
own oscillators/gains so overlapping cues never steal each other's envelopes.
See `references/webaudio-recipes.md` for copyable build functions for tick,
two-note confirm, whoosh, water plop, alert figure, reward arpeggio, and gentle
miss. Always:

1. Resume the context on the first user gesture.
2. Connect voices through the SFX bus, not straight to `destination`.
3. Apply a short attack/release envelope and stop nodes after their duration.
4. Cap simultaneous voices and vary repeated sounds by 10 to 25 cents and 4 to
   8% duration; avoid machine-gun exact repeats.
5. Keep the limiter ceiling around -1 dBFS and master gain moderate; test with
   several cues overlapping.

## 6. Mix rules

- Route named groups: music, ambience, sfx, UI. Map a 0 to 1 slider through a
  curve (`slider * slider`) so the middle feels like half volume.
- During fishing/important focus, duck music gently (for example -3 to -6 dB)
  rather than stopping it. Never let a single cue duck for more than a beat.
- Mono small-speaker rule: a 120 Hz thump can vanish on a phone. Add an
  octave layer or mild saturation/harmonic so the cue still reads above 400 Hz.
- Check the peak-to-loudness balance: a click alone is thin, a wall of noise
  is fatiguing. Reward cues can be denser than taps.

## 7. Objective checks

- Run `python scripts/sfx_audit.py cue.wav --max-peak-dbfs -1 --min-speaker-share 40`.
- Record for each cue: duration, peak dBFS, RMS dBFS, clipped samples (must be
  0), DC offset, energy share below/above 400 Hz.
- In the browser, render the same generator in an `OfflineAudioContext` and
  show a small waveform/envelope plus numbers; then let a human audition the
  live page.
- Test: first user gesture unlocks audio, no console errors, overlapping cues
  do not clip, rapid repeat stays below the voice cap, mute/volume works.

## 8. Handoff and honesty

Ship the sound table, generator code, audit numbers, and an audition page or
link in GitHub. State what was synthesized versus recorded. Do not claim
"enak didengar" until a person has listened on phone and headphones. If a
recording is needed later, mark the current synth cue as a timing placeholder.

## Red flags

- Pure sine beeps with instant start/stop (clicks) or no body/tail.
- Every cue is the same loudness/length; a common tap sounds like a boss win.
- Clipped peaks, DC offset, or all energy below 400 Hz.
- Error buzzer for neutral misses, or 10 identical hits in a row.
- Paid model or sample packs added without permission/licence.
- Claiming audio quality from RMS numbers alone.

## Reference files

- `scripts/sfx_audit.py` — stdlib WAV audit: peak, RMS, clipping, DC offset,
  band energy, >400 Hz share.
- `references/webaudio-recipes.md` — compact oscillator/noise recipes.
- `references/sources.md` — research notes.
