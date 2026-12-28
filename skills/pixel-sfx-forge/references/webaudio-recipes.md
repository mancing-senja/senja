# WebAudio recipes (no audio files)

All recipes assume a shared `AudioContext`, an SFX bus, and a master limiter.
Every gain uses a short attack and release ramp so there is no click.

```js
const ctx = new AudioContext();
const master = ctx.createDynamicsCompressor();
master.threshold.value = -14; master.knee.value = 18;
master.ratio.value = 8; master.attack.value = 0.003; master.release.value = 0.16;
master.connect(ctx.destination);
const sfx = ctx.createGain(); sfx.gain.value = 0.8; sfx.connect(master);

function tone(t, type, f0, f1, dur, gain, when = ctx.currentTime) {
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, when);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, when + dur);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(gain, when + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(g).connect(t); o.start(when); o.stop(when + dur + 0.02);
}

function noiseBurst(t, dur, gain, filterType, f0, f1, q = 0.8, when = ctx.currentTime) {
  const n = Math.floor(ctx.sampleRate * dur);
  const b = ctx.createBuffer(1, n, ctx.sampleRate); const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = b;
  const f = ctx.createBiquadFilter(); f.type = filterType; f.Q.value = q;
  f.frequency.setValueAtTime(f0, when);
  if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, when + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(gain, when + Math.min(0.012, dur * 0.25));
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  src.connect(f).connect(g).connect(t); src.start(when); src.stop(when + dur + 0.02);
}
```

## Recipe sketches

| Event | Stack |
|---|---|
| Soft UI tick | `tone(sfx,'triangle',540,470,0.045,0.10)` + 8 ms high-pass noise click at 0.04 |
| Confirm rise | triangle C5 (0.09 s), then G5 (0.14 s, last note longer); small triangle overtone |
| Cast whoosh | band-pass noise 420→1300 Hz over 0.18 s + low sine 160→80 Hz 0.16 s |
| Water plop | sine 680→230 Hz 0.09 s + tiny 0.03 s high-pass splash 0.10 + soft low sine 120→70 Hz 0.08 |
| Alert figure (bite) | E5 0.05 s, G5 0.05 s, C6 0.14 s, with last note 3 dB louder and a short tail |
| Reward arpeggio | C5, E5, G5, C6 at 70 ms steps, last note longer + soft shimmer noise 0.35 s |
| Gentle miss | soft triangle G4→E4 two notes, no noise transient, short 0.16 s tail |
| Low thump | sine 110→55 Hz 0.22 s + low-pass noise 300 Hz at 0.05 for weight |

Use two-note families for confirm/back (up vs down) so UI sounds share one
voice. Vary pitch by ±15 to 25 cents for repeated world cues; keep reward
intervals exact so the identity remains. Cap voices at 8 to 12 and route all
through the SFX bus.

To measure in a browser, recreate the same nodes in an `OfflineAudioContext`,
render to an `AudioBuffer`, then compute peak/RMS and band energy before drawing
the envelope. Do not block the first paint while doing so.
