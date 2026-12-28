# Sources for pixel-sfx-forge

Accessed 28 December 2026. Layer, meaning, and mixing rules are paraphrased.

## Round 1

- owoevan-dev/sfx-skill: https://github.com/owoevan-dev/sfx-skill
  Design before synthesis; transient/body/low/tail layers; material in decay;
  earcon rules; variants; loudness and true peak; phone speaker check; human
  audition decides pleasantness.
- gamedev-skills/awesome-gamedev-agent-skills (audio-design): https://github.com/gamedev-skills/awesome-gamedev-agent-skills
  Named buses, slider-squared gain, ducking under focus, SFX variation.
- Senja audio architecture: https://github.com/mancing-senja/senja/blob/main/docs/AUDIO.md
  Concrete WebAudio buses, limiter, runtime synthesis example.

## Round 2

- bianbianzhu/procedural-sfx: https://github.com/bianbianzhu/procedural-sfx
  Material-first recipes, event list synced to animation constants, numeric
  analysis (attack, ring, centroid, bands), variants, masking report, single
  linear master gain and loudness target.
- Serion89/gamedev (sound): https://github.com/Serion89/gamedev
  Real recordings for realistic styles, intentional chiptune/synth exception,
  layer start alignment within 5 ms, round robin 3 to 4 takes, loudness targets
  by platform, true peak, duck 3 to 6 dB, voice limiting.
- playableintelligence/game-creator (game-audio): https://github.com/playableintelligence/game-creator
  Zero-dependency WebAudio manager, lazy context, buses, mute persistence,
  step sequencer, mixing guide.
- xikhar/pixelcore (sound reference): https://github.com/xikhar/pixelcore
  Lazy AudioContext unlock, pending loops, voice caps and cooldowns, positional
  panning, positional attenuation, offline render sanity check.
- ndragun92/gamedev-craft (audio): https://github.com/ndragun92/gamedev-craft
  Compare waveform and event count, test one hit/two real hits/muted run,
  avoid duplicate cues for one event.
- fagemx/gstack-game (feel-pass feedback chains): https://github.com/fagemx/gstack-game
  Multi-channel impact confirmation, audio tied to the action beat.
- openai/skills: https://github.com/openai/skills
  Curated skill pattern with scripts, references, and templates.
- cloudflare/skills: https://github.com/cloudflare/skills
  Skills paired with validation scripts and reference checks.
- vercel-labs/skills: https://github.com/vercel-labs/skills
  Skill discovery and validation tooling.
