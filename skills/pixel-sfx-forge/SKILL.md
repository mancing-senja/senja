---
name: pixel-sfx-forge
description: "Design and synthesize original game sound effects that stay warm, informative, and safe: event palette, material-led layers, round-robin variants, WebAudio buses, event sync, phone-speaker checks, and objective WAV audits. Use when adding or fixing SFX, UI sounds, cast/bite/reward cues, pixel/chiptune audio, clipping, harsh misses, or an audio mix without paid models or sample packs. Not for full music composition. Triggers: sfx pixel, WebAudio, suara game, suara gagal, ukur audio, audio clipping, mix."
example-prompt: "Bikin 10 SFX pixel cozy untuk dermaga (pilih, lempar, percik, pelampung 3 varian, tarik, dapat ikan, meleset) pakai WebAudio, ukur peak/attack/centroid/energi >400 Hz, dan siapkan halaman audisi."
version: "2.0.0"
---

# Pixel SFX Forge

Sound is information and mood. A good cue tells the player what happened,
answers within 100 ms, shares one warm material palette, and stays clean on a
phone speaker. Design first; synthesise second. An AI cannot hear, so
measurements gate timing and safety while a human approves pleasantness.

## 1. Brief and sound palette

Write a table in the repo before coding:

| Event | Role | How often | Max length | Material / feeling | Variants |
|---|---|---|---|---|---|
| hover / move | tiny orientation | very often | 30 to 70 ms | soft wood tick | 2 to 3 |
| confirm | positive start | often | 80 to 180 ms | two-note rise | 2 |
| cast / plop | physical action | often | 80 to 250 ms | air + water drop | 3 to 4 |
| splash | bigger contact | occasional | 200 to 400 ms | water burst + low body | 2 |
| alert / bite | notice now | occasional | 120 to 260 ms | warm bright figure | 1 to 2 |
| reward | earned success | rare | 300 to 700 ms | rising arpeggio + tail | 1 |
| neutral miss | try again, no shame | occasional | 120 to 240 ms | soft two-note fall | 2 |
| card / reveal | collection beat | occasional | 150 to 280 ms | paper tick + chime | 2 |

Shared palette decisions: warm/bright/soft or cold/mechanical; common key or
interval; dry intimate UI versus wet world; mono for positioned cues, stereo
for ambience. One shared gesture or interval makes the family read as a system.

## 2. Choose the source honestly

- **Recorded world sounds** (water, wood, footsteps, animals) are strongest
  when the style is realistic: use CC0 or licensed recordings, cut on the
  transient, fade ends 3 to 10 ms, and record file, author, page, and licence
  in `SOURCES.md`.
- **Intentional retro/chiptune style** is the allowed exception: pure synthesis
  is the art direction. State that it is a synth approximation, not a field
  recording.
- **Interface, reward, and magic cues** may be pure synthesis: oscillators,
  FM, filtered noise, short modal rings.
- Do not use a paid audio model or download copyrighted packs without explicit
  approval and recorded licence. No secrets or API keys in code.
- Never take audio from other games, films, or videos.

## 3. Build every cue as a material-led stack

| Layer | Job | Typical length | How |
|---|---|---|---|
| Transient | snap, click, contact | 2 to 20 ms | tiny noise burst / click / fast envelope |
| Body | material, pitch, character | 50 to 400 ms | sine/triangle/FM tone or band-pass noise |
| Low | weight | 100 ms to 1.5 s | falling sine thump or low-pass rumble |
| Tail | space, reward, distance | 100 ms to 2 s | delayed repeats, soft noise, ringing partials |

Rules:

- **Material is in the decay.** Short bright decay = wood/tick; longer glassy
  ring = glass; a heavy iron hit does not keep a long pitched ring unless it is
  a bell.
- **Size is pitch and time.** Larger objects sit lower and settle slower.
- **Force is loudness plus brightness.** A hard hit has a shorter, brighter
  transient, not just more gain.
- **Align layers.** Start transient and body within about 5 ms of each other;
  only the tail may arrive later. From about 20 ms apart they sound like two
  hits.
- **Water is bubbles plus noise.** A drop is a fast falling sine "bloop" plus a
  tiny high splash; a splash is band-passed noise that swells after contact.
- **Leave silence.** A short quiet beat before a big reward or alert makes it
  land harder than extra volume.
- Keep a 1 to 5 ms attack and a release ramp on every gain so cues never click.
- Sequence only when the action needs it (cast whoosh before plop, three-note
  bite with a longer last note).

## 4. Meaning, earcons, and kindness

- **Up for start/open/positive; down for close/end/neutral miss.** Never use a
  harsh buzzer for a mistake. A soft fall says "again" without shame.
- Pitched earcons sit in roughly 150 Hz to 5 kHz; notes in a short cue last at
  least 30 ms, longer figures at least 82.5 ms. Two-note rise for confirm,
  mirror fall for back.
- Keep rough flutter (30 to 150 Hz) for danger only; warm cues use clean
  intervals and gentle timbre (sine, triangle, soft square).
- Reserve the longest fanfare and densest tail for genuinely rare catches.
- The same event always uses the same cue family, so players learn it without
  reading text.

## 5. Events, variants, and WebAudio wiring

Write an event sheet before wiring sound (template in
`references/event-sheet-template.md`):

- **Event to cue table:** action/state, cue id, bus, priority, cooldown,
  variant count, whether it blocks another cue. Take timestamps from the same
  constants that drive animation and gameplay; do not retype frame numbers.
- **Round robin:** 3 to 4 takes for frequent cues, never the same take twice in
  a row, with small pitch (10 to 25 cents), duration (4 to 8%), and level
  variation. Variants must differ meaningfully, not just change one sample.
- **Voice cap and cooldown:** cap simultaneous voices per cue, drop quiet/far
  requests under pressure, and stop nodes after their duration.
- **Lazy unlock:** create or resume AudioContext on the first pointer, key, or
  touch. Queue a pending ambience/music loop if asked before unlock; drop late
  one-shots.
- **Buses:** route named groups (music, ambience, sfx, world, ui) through gain
  nodes into a master compressor/limiter, never straight to destination.
- **Slider curve:** map 0 to 1 through a curve (for example slider squared)
  so the midpoint feels like half volume; persist mute/volume separately from
  game saves.
- **Ducking:** during fishing/focus, lower music by 3 to 6 dB instead of
  stopping it; never duck for more than a beat on a single cue.
- **Small speaker:** a 120 Hz thump vanishes on a phone. Add an octave layer or
  mild harmonic so the cue still reads above 400 Hz.

See `references/webaudio-recipes.md` for copyable synth builders.

## 6. Mix targets

- **Priority order:** what threatens the player, what the player does,
  ambience, music; UI stays dry and immediate.
- **Loudness reference (defaults to tune):** roughly -16 to -18 LUFS on phones
  and handhelds, about -24 LUFS on console, one held value on PC. Keep true
  peak below -1 dBTP, limiter ceiling around -1 dBFS.
- **Relative classes:** taps short and quiet; confirmations mid; reward tails
  longer and slightly brighter; miss cues softer than reward.
- **Phone speaker share:** keep at least 35% of energy at 400 Hz and above
  (prefer 60%+ for melodic cues) and verify on a real phone if possible.
- **Overlap test:** play the busiest realistic stack (cast + plop + ripple +
  alert + reward tail) and confirm no clipping and no drowned primary cue.

## 7. Objective audits and evidence

```bash
python3 scripts/sfx_audit.py cue.wav --max-peak-dbfs -1 --min-speaker-share 40 --max-attack-ms 40 --json
python3 scripts/sfx_audit.py *.wav --min-centroid 250 --max-centroid 6000 --max-attack-ms 60
```

The audit reports duration, peak/RMS dBFS, clipped samples, DC offset, attack
time, spectral centroid, band shares, and speaker share. In the browser, render
the same generator through `OfflineAudioContext` and export WAV so the CLI
audits the real synth, not a hand-made fixture. Test in Playwright: first
gesture unlocks audio, mute/volume persists, overlapping cues stay under
ceiling, variants differ, and no page errors occur.

## Red flags

- Pure sine beeps with instant start/stop (clicks) or no body/tail.
- Every cue the same loudness and length; a common tap sounds like a boss win.
- Clipped peaks, DC offset, or almost all energy below 400 Hz.
- Error buzzer for neutral misses, or ten identical hits in a row.
- Synthesised "wind" or "footsteps" that sound cheap in a realistic art style.
- Paid model or sample packs added without permission or licence.
- Claiming a cue sounds good from RMS or centroid numbers alone.

## Reference files

- `scripts/sfx_audit.py` - stdlib WAV audit: level, clipping, attack, centroid, bands, speaker share.
- `references/event-sheet-template.md` - event, cue, bus, variant, and sync table.
- `references/webaudio-recipes.md` - oscillator and noise recipes.
- `references/sources.md` - research notes and links.
