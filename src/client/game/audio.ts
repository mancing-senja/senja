/** Everything you hear in Senja is synthesised at runtime. No audio files
 *  ship with the game.
 *
 *  The class is the audio director: three mix buses (music, effects,
 *  ambience) feed one gentle limiter, and every bus has its own volume
 *  stored in localStorage. Ambience is a stack of continuous layers that
 *  follow where you are — lake water and moving current, wind, rain, leaves,
 *  village murmur, indoor room tone, and a small signature drone per genre
 *  district — plus sparse one-shots (birds by day, crickets and frogs at
 *  night, rain drips, wind chimes).
 *
 *  Effects are short synthesised gestures built from the same palette:
 *  kalimba plucks, soft bells, filtered noise and warm thumps. The old
 *  `blip(freq, dur, gain)` API still exists because the fishing state
 *  machine calls it directly; it now plays a soft pluck instead of a raw
 *  triangle beep, so every existing cue inherits the new timbre. */

import { Music, type Mood } from './music';

export type { Mood };
export type Surface = 'grass' | 'dirt' | 'stone' | 'wood' | 'water';
export type VolumeKind = 'music' | 'sfx' | 'ambience';
export type FanfareKind = 'guide' | 'milestone' | 'order' | 'day' | 'season';

export interface AudioSettings {
  /** 0..1, scaled onto the music bus. */
  music: number;
  /** 0..1, scaled onto the effects bus. */
  sfx: number;
  /** 0..1, scaled onto the ambience bus. */
  ambience: number;
  muted: boolean;
}

export interface AudioScene {
  /** Dominant district genre, if any. */
  genre?: Mood;
  /** 0..1 confidence of that genre at the player's position. */
  weight?: number;
  indoors?: boolean;
  /** 0..1 proximity to water (shore, pier, boat). */
  nearWater?: number;
  /** 0..1 moving water (river, river mouth). */
  flow?: number;
  /** 'semi' | 'panas' | 'gugur' | 'dingin'. */
  season?: string;
}

const SETTINGS_KEY = 'senja.audio.v1';
const DEFAULT_SETTINGS: AudioSettings = { music: 0.8, sfx: 0.9, ambience: 0.75, muted: false };
const MASTER_GAIN = 0.9;
const MUSIC_BUS = 0.8;
const SFX_BUS = 0.9;
const AMB_BUS = 0.9;
const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16];
const CHIME_ROOT = 523.25; // C5

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function clampVol(v: unknown, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
}

/** MIDI note number to Hz (A4 = 69 = 440 Hz). */
function hz(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}

interface AmbienceNodes {
  out: GainNode;
  waterGain: GainNode;
  waterLp: BiquadFilterNode;
  flowGain: GainNode;
  windGain: GainNode;
  rainGain: GainNode;
  rainLp: BiquadFilterNode;
  leavesGain: GainNode;
  villageGain: GainNode;
  roomGain: GainNode;
  droneMedieval: GainNode;
  humCyber: GainNode;
  shimmerFantasy: GainNode;
}

export class Audio {
  /** The band. Ambience tells you where you are; this tells you how the
   *  place feels. */
  readonly music = new Music();

  muted = false;
  private settings: AudioSettings = { ...DEFAULT_SETTINGS };

  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private ambBus: GainNode | null = null;
  private whiteBuf: AudioBuffer | null = null;
  private brownBuf: AudioBuffer | null = null;
  private amb: AmbienceNodes | null = null;
  private started = false;
  private probeBuf: Float32Array<ArrayBuffer> | null = null;
  private paramTargets = new WeakMap<AudioParam, number>();

  private nextBird = 2.2;
  private nextCricket = 1.4;
  private nextFrog = 5;
  private nextChime = 7;
  private nextDrip = 0.5;
  private stepTimer = 0;
  private reelTimer = 0;
  private creakTimer = 0;
  private scene: AudioScene = {
    genre: 'pastoral', weight: 1, indoors: false, nearWater: 0.55, flow: 0, season: 'semi',
  };

  constructor() {
    this.loadSettings();
    this.muted = this.settings.muted;
  }

  // ------------------------------------------------------------ settings

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  setVolume(kind: VolumeKind, value: number): void {
    this.settings[kind] = clamp01(value);
    this.applyBusGains();
    this.saveSettings();
  }

  /** Returns the new muted state. */
  toggleMute(): boolean {
    this.settings.muted = !this.settings.muted;
    this.muted = this.settings.muted;
    this.music.setMuted(this.muted);
    this.applyMaster(0.08);
    this.saveSettings();
    return this.muted;
  }

  setMuted(m: boolean): void {
    if (this.settings.muted === m) return;
    this.toggleMute();
  }

  private loadSettings(): void {
    try {
      const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null') as Partial<AudioSettings> | null;
      if (!raw || typeof raw !== 'object') return;
      this.settings = {
        music: clampVol(raw.music, DEFAULT_SETTINGS.music),
        sfx: clampVol(raw.sfx, DEFAULT_SETTINGS.sfx),
        ambience: clampVol(raw.ambience, DEFAULT_SETTINGS.ambience),
        muted: raw.muted === true,
      };
    } catch {
      this.settings = { ...DEFAULT_SETTINGS };
    }
  }

  private saveSettings(): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch { /* private mode or full storage: settings stay in memory */ }
  }

  private applyBusGains(): void {
    const now = this.ctx?.currentTime ?? 0;
    if (this.musicBus) this.musicBus.gain.setTargetAtTime(this.settings.music * MUSIC_BUS, now, 0.04);
    if (this.sfxBus) this.sfxBus.gain.setTargetAtTime(this.settings.sfx * SFX_BUS, now, 0.04);
    if (this.ambBus) this.ambBus.gain.setTargetAtTime(this.settings.ambience * AMB_BUS, now, 0.04);
  }

  private applyMaster(tc = 0.08): void {
    if (!this.master || !this.ctx) return;
    const now = this.ctx.currentTime;
    const g = this.master.gain;
    if (typeof g.cancelAndHoldAtTime === 'function') {
      g.cancelAndHoldAtTime(now);
    } else {
      const v = g.value;
      g.cancelScheduledValues(now);
      g.setValueAtTime(v, now);
    }
    g.setTargetAtTime(this.muted ? 0.0001 : MASTER_GAIN, now, tc);
  }

  // -------------------------------------------------------------- lifecycle

  /** Must be called from a user gesture or the context stays suspended. */
  start(): void {
    if (this.started) return;
    const Ctor = window.AudioContext
      ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    this.started = true;

    const ctx = new Ctor();
    this.ctx = ctx;
    if (ctx.state === 'suspended') void ctx.resume();
    // Mobile browsers suspend or interrupt the context after a call, a
    // notification shade pull, or a long background stay. `kick` in main.ts
    // only fires once, so resume on any later gesture or tab return too.
    const wake = (): void => { if (ctx.state === 'suspended') void ctx.resume(); };
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

    // A gentle limiter sits at the very end. With three buses plus
    // overlapping foley it is the difference between a busy evening and a
    // clipped one; it is slow enough not to pump.
    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -13;
    this.limiter.knee.value = 20;
    this.limiter.ratio.value = 4.5;
    this.limiter.attack.value = 0.004;
    this.limiter.release.value = 0.22;
    this.limiter.connect(ctx.destination);

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.limiter.connect(this.analyser);

    this.master = ctx.createGain();
    this.master.gain.value = 0.0001;
    this.master.connect(this.limiter);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = this.settings.music * MUSIC_BUS;
    this.musicBus.connect(this.master);

    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = this.settings.sfx * SFX_BUS;
    this.sfxBus.connect(this.master);

    this.ambBus = ctx.createGain();
    this.ambBus.gain.value = this.settings.ambience * AMB_BUS;
    this.ambBus.connect(this.master);

    this.whiteBuf = makeNoise(ctx, 'white', 1.6);
    this.brownBuf = makeNoise(ctx, 'brown', 3);
    this.amb = this.buildAmbience(ctx);
    this.music.start(ctx, this.musicBus);

    // Fade in rather than starting at full volume in the player's ears.
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(0.0001, now);
    if (!this.muted) this.master.gain.linearRampToValueAtTime(MASTER_GAIN, now + 1.8);
  }

  /** Which band is playing. Set from the district the player is in. */
  setMood(m: Mood): void {
    this.music.setMood(m);
  }

  /** Updates the arrangement modifiers based on the clock label. */
  setTimeOfDay(label: string): void {
    this.music.setTimeOfDay(label);
  }

  /** Advances ambience mixing and the sparse ambient one-shots. The old
   *  three-argument call still works; `scene` opts into the richer layers. */
  update(dt: number, night: number, rain: number, scene?: AudioScene): void {
    const ctx = this.ctx;
    if (!ctx) return;
    if (scene) this.scene = scene;
    const s = this.scene;

    this.music.setNight(night);
    this.music.setWeather(rain);

    const amb = this.amb;
    if (amb) {
      const now = ctx.currentTime;
      const indoors = s.indoors ? 1 : 0;
      const open = 1 - indoors * 0.82;
      const nearWater = clamp01(s.nearWater ?? 0.55);
      const flow = clamp01(s.flow ?? 0);
      const genre = s.genre ?? 'pastoral';
      const weight = clamp01(s.weight ?? 1);

      let wPast = 1, wMed = 0, wCyber = 0, wFant = 0;
      if (genre === 'pastoral') {
        wPast = 0.35 + 0.65 * weight;
      } else {
        if (genre === 'medieval') wMed = weight;
        else if (genre === 'cyber') wCyber = weight;
        else wFant = weight;
        wPast = 1 - weight * 0.8;
      }

      const day = 1 - clamp01(night);
      this.glide(amb.waterGain.gain, (0.03 + 0.13 * nearWater) * (0.22 + 0.78 * open) * (1 + rain * 0.5), now, 1.4);
      this.glide(amb.waterLp.frequency, 400 + 200 * flow + 160 * nearWater, now, 1.6, 8);
      this.glide(amb.flowGain.gain, flow * 0.13 * open * (1 + rain * 0.35), now, 1.2);
      this.glide(amb.windGain.gain, (0.035 + 0.045 * rain + 0.02 * (1 - nearWater)) * (0.25 + 0.75 * open), now, 1.5);
      this.glide(amb.rainGain.gain, rain * (indoors ? 0.075 : 0.17) * (1 + 0.15 * flow), now, 0.9);
      this.glide(amb.rainLp.frequency, indoors ? 1400 : 3200, now, 0.8, 30);
      this.glide(amb.leavesGain.gain, open * (0.018 + 0.045 * wFant + 0.02 * wPast + 0.05 * rain) * (0.45 + 0.55 * day), now, 1.3);
      this.glide(amb.villageGain.gain, wPast * open * 0.05 * (0.4 + 0.6 * day), now, 1.5);
      this.glide(amb.roomGain.gain, indoors * 0.045, now, 0.9);
      this.glide(amb.droneMedieval.gain, wMed * open * 0.036, now, 1.4);
      this.glide(amb.humCyber.gain, wCyber * open * 0.055, now, 1.2);
      this.glide(amb.shimmerFantasy.gain, wFant * open * 0.034, now, 1.5);

      this.tickAmbientOneShots(now, dt, night, rain, open, nearWater, wFant, genre);
    }
  }

  /** Smooth a parameter toward a target without stacking automation events. */
  private glide(param: AudioParam, value: number, now: number, tc: number, eps = 0.0004): void {
    const last = this.paramTargets.get(param);
    const tol = Math.max(eps, Math.abs(value) * 0.01);
    if (last !== undefined && Math.abs(last - value) <= tol) return;
    param.setTargetAtTime(Math.max(0.0001, value), now, tc);
    this.paramTargets.set(param, value);
  }

  private buildAmbience(ctx: AudioContext): AmbienceNodes {
    const out = ctx.createGain();
    out.gain.value = 1;
    const ambBus = this.ambBus;
    if (ambBus) out.connect(ambBus);

    const white = this.whiteBuf;
    const brown = this.brownBuf;
    const loop = (buf: AudioBuffer | null): AudioBufferSourceNode => {
      const s = ctx.createBufferSource();
      if (buf) s.buffer = buf;
      s.loop = true;
      s.start();
      return s;
    };
    const lfo = (freq: number, amount: number, param: AudioParam): void => {
      const o = ctx.createOscillator();
      o.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = amount;
      o.connect(g).connect(param);
      o.start();
    };

    // --- lake bed: brown-ish noise, gently swept
    const waterHp = ctx.createBiquadFilter();
    waterHp.type = 'highpass';
    waterHp.frequency.value = 110;
    const waterLp = ctx.createBiquadFilter();
    waterLp.type = 'lowpass';
    waterLp.frequency.value = 480;
    waterLp.Q.value = 0.6;
    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.0001;
    loop(brown).connect(waterHp).connect(waterLp).connect(waterGain).connect(out);
    lfo(0.07, 150, waterLp.frequency);

    // --- moving water: brighter band-limited noise for rivers and mouths
    const flowBp = ctx.createBiquadFilter();
    flowBp.type = 'bandpass';
    flowBp.frequency.value = 1250;
    flowBp.Q.value = 0.7;
    const flowGain = ctx.createGain();
    flowGain.gain.value = 0.0001;
    loop(white).connect(flowBp).connect(flowGain).connect(out);
    lfo(0.37, 170, flowBp.frequency);

    // --- wind: band-limited brown noise with a slow breath inside
    const windBp = ctx.createBiquadFilter();
    windBp.type = 'bandpass';
    windBp.frequency.value = 560;
    windBp.Q.value = 0.85;
    const windBreath = ctx.createGain();
    windBreath.gain.value = 0.75;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.0001;
    loop(brown).connect(windBp).connect(windBreath).connect(windGain).connect(out);
    lfo(0.045, 0.22, windBreath.gain);

    // --- rain: band-limited white noise, muffled when indoors
    const rainHp = ctx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 520;
    const rainLp = ctx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 3200;
    rainLp.Q.value = 0.5;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.0001;
    loop(white).connect(rainHp).connect(rainLp).connect(rainGain).connect(out);

    // --- leaves: high foliage hiss with gusts
    const leafHp = ctx.createBiquadFilter();
    leafHp.type = 'highpass';
    leafHp.frequency.value = 2500;
    const leafBreath = ctx.createGain();
    leafBreath.gain.value = 0.8;
    const leavesGain = ctx.createGain();
    leavesGain.gain.value = 0.0001;
    loop(white).connect(leafHp).connect(leafBreath).connect(leavesGain).connect(out);
    lfo(0.11, 0.25, leafBreath.gain);

    // --- village murmur: a low band of brown noise, far-away voices
    const villageBp = ctx.createBiquadFilter();
    villageBp.type = 'bandpass';
    villageBp.frequency.value = 360;
    villageBp.Q.value = 0.55;
    const villageGain = ctx.createGain();
    villageGain.gain.value = 0.0001;
    loop(brown).connect(villageBp).connect(villageGain).connect(out);
    lfo(0.23, 0.012, villageGain.gain);

    // --- indoor room tone: very low, close, no top end
    const roomLp = ctx.createBiquadFilter();
    roomLp.type = 'lowpass';
    roomLp.frequency.value = 260;
    const roomGain = ctx.createGain();
    roomGain.gain.value = 0.0001;
    loop(brown).connect(roomLp).connect(roomGain).connect(out);

    // --- district signatures: each genre gets a quiet tonal bed so the
    // district is audible before the band has crossfaded.
    const makeDrone = (): { vca: GainNode; tone: GainNode } => {
      const vca = ctx.createGain();
      vca.gain.value = 0.0001;
      vca.connect(out);
      const tone = ctx.createGain();
      tone.gain.value = 1;
      tone.connect(vca);
      return { vca, tone };
    };
    const addSine = (dest: AudioNode, freq: number, gain: number, type: OscillatorType = 'sine'): void => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gain;
      o.connect(g).connect(dest);
      o.start();
    };

    const med = makeDrone();
    addSine(med.tone, 110, 0.5);
    addSine(med.tone, 164.81, 0.32);
    addSine(med.tone, 220, 0.24);
    lfo(0.08, 0.18, med.tone.gain);

    const cyber = makeDrone();
    addSine(cyber.tone, 110, 0.42);
    addSine(cyber.tone, 111.4, 0.3);
    addSine(cyber.tone, 165, 0.24, 'triangle');
    const buzzBp = ctx.createBiquadFilter();
    buzzBp.type = 'bandpass';
    buzzBp.frequency.value = 2400;
    buzzBp.Q.value = 2.2;
    const buzzG = ctx.createGain();
    buzzG.gain.value = 0.05;
    loop(white).connect(buzzBp).connect(buzzG).connect(cyber.tone);
    lfo(0.31, 0.035, cyber.tone.gain);

    const fant = makeDrone();
    addSine(fant.tone, 587.33, 0.34);
    addSine(fant.tone, 880, 0.24);
    addSine(fant.tone, 1318.51, 0.14);
    addSine(fant.tone, 1479.98, 0.07);
    lfo(0.13, 0.16, fant.tone.gain);

    return {
      out, waterGain, waterLp, flowGain, windGain, rainGain, rainLp,
      leavesGain, villageGain, roomGain,
      droneMedieval: med.vca, humCyber: cyber.vca, shimmerFantasy: fant.vca,
    };
  }

  private tickAmbientOneShots(
    now: number, dt: number, night: number, rain: number,
    open: number, nearWater: number, wFant: number, genre: Mood,
  ): void {
    const dest = this.amb?.out;
    if (!dest || this.muted || open < 0.25) {
      // Hold every timer above zero so leaving a quiet room (or unmuting)
      // never fires four one-shots in the same frame.
      this.nextBird = Math.max(this.nextBird, 1.6);
      this.nextCricket = Math.max(this.nextCricket, 1.4);
      this.nextFrog = Math.max(this.nextFrog, 3.5);
      this.nextChime = Math.max(this.nextChime, 5);
      this.nextDrip = Math.max(this.nextDrip, 2);
      return;
    }

    // Birds by day. More in the morning, fewer in rain, a little busier in
    // the grove where everything else is quiet.
    this.nextBird -= dt;
    if (this.nextBird <= 0) {
      if (night < 0.36 && rain < 0.4 && open > 0.5) {
        this.birdCall(dest);
        const morning = night < 0.12;
        const base = morning ? 1.4 + Math.random() * 2.6 : 3.2 + Math.random() * 5.2;
        this.nextBird = base * (1 - wFant * 0.25) * (1 + rain * 0.8);
      } else {
        this.nextBird = 1.5 + Math.random();
      }
    }

    // Crickets own the night, unless it is pouring.
    this.nextCricket -= dt;
    if (this.nextCricket <= 0) {
      if (night > 0.46 && rain < 0.42 && open > 0.55) {
        this.cricket(dest);
        this.nextCricket = 0.42 + Math.random() * 1.25;
      } else {
        this.nextCricket = 1.3;
      }
    }

    // Frogs only near the water, after dark, in dry spells.
    this.nextFrog -= dt;
    if (this.nextFrog <= 0) {
      if (night > 0.4 && rain < 0.5 && nearWater > 0.35 && Math.random() < 0.8) {
        this.frog(dest);
        this.nextFrog = 2.8 + Math.random() * 6.5;
      } else {
        this.nextFrog = 4 + Math.random() * 3;
      }
    }

    // Wind chimes: rare in the village, generous in the grove, silent under
    // heavy rain.
    this.nextChime -= dt;
    if (this.nextChime <= 0) {
      if (rain < 0.55) {
        const count = genre === 'fantasy' || Math.random() < wFant ? 2 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2);
        this.chimes(dest, count, now);
        this.nextChime = genre === 'fantasy' ? 5.5 + Math.random() * 7 : 10 + Math.random() * 15;
      } else {
        this.nextChime = 6;
      }
    }

    // Rain drips from the eaves.
    this.nextDrip -= dt;
    if (this.nextDrip <= 0) {
      if (rain > 0.14) {
        if (Math.random() < 0.75) this.drip(dest, rain);
        this.nextDrip = 0.18 + Math.random() * 0.7;
      } else {
        this.nextDrip = 0.8;
      }
    }
  }

  // ------------------------------------------------------------ ambience voices

  private birdCall(dest: AudioNode): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.03;
    const kind = Math.floor(Math.random() * 4);
    if (kind === 0) {
      const base = 2300 + Math.random() * 700;
      for (let i = 0; i < 3; i++) {
        this.o({
          f: base * (1 + i * 0.06), f1: base * (1.2 + i * 0.06),
          t: t + i * 0.085, dur: 0.07, gain: 0.03, attack: 0.006, hold: 0.02, dest,
        });
      }
    } else if (kind === 1) {
      const base = 3000 + Math.random() * 700;
      this.o({ f: base, f1: base * 0.78, t, dur: 0.13, gain: 0.03, attack: 0.012, hold: 0.05, dest });
      this.o({ f: base * 0.9, f1: base * 0.7, t: t + 0.2, dur: 0.12, gain: 0.026, attack: 0.012, hold: 0.04, dest });
    } else if (kind === 2) {
      const base = 3200 + Math.random() * 800;
      for (let i = 0; i < 5; i++) {
        this.o({ f: base, f1: base * 0.86, t: t + i * 0.038, dur: 0.032, gain: 0.018, attack: 0.004, hold: 0.012, dest });
      }
    } else {
      const base = 500 + Math.random() * 70;
      this.o({ f: base, f1: base * 0.94, t, dur: 0.3, gain: 0.022, attack: 0.06, hold: 0.16, dest });
      this.o({ f: base * 0.95, f1: base * 0.88, t: t + 0.42, dur: 0.34, gain: 0.018, attack: 0.07, hold: 0.18, dest });
    }
  }

  private cricket(dest: AudioNode): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    const base = 4300 + Math.random() * 800;
    const groups = 1 + Math.floor(Math.random() * 2);
    for (let g = 0; g < groups; g++) {
      for (let i = 0; i < 3; i++) {
        this.o({
          f: base, t: t + g * 0.22 + i * 0.052, dur: 0.035, gain: 0.011,
          type: 'square', attack: 0.004, hold: 0.012, dest,
        });
      }
    }
  }

  private frog(dest: AudioNode): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    const base = 82 + Math.random() * 22;
    const n = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) {
      this.o({
        f: base, f1: base * 0.8, t: t + i * 0.17, dur: 0.11, gain: 0.036,
        type: 'triangle', attack: 0.02, hold: 0.05, dest,
      });
    }
  }

  private chimes(dest: AudioNode, count: number, now: number): void {
    let t = now + 0.02;
    for (let i = 0; i < count; i++) {
      const semi = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
      this.bell(CHIME_ROOT * Math.pow(2, semi / 12), t, 1.8, 0.026, dest);
      t += 0.11 + Math.random() * 0.08;
    }
  }

  private drip(dest: AudioNode, rain: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    const f = 1100 + Math.random() * 900;
    const g = 0.011 + rain * 0.012;
    this.o({ f, f1: f * 0.62, t, dur: 0.07, gain: g, attack: 0.002, hold: 0.015, dest });
    this.o({ f: f * 1.7, f1: f * 1.1, t: t + 0.045, dur: 0.05, gain: g * 0.5, attack: 0.002, hold: 0.012, dest });
  }

  // ---------------------------------------------------------- primitives

  private o(opts: {
    f: number; f1?: number; t?: number; dur: number; gain: number;
    type?: OscillatorType; attack?: number; hold?: number; dest?: AudioNode | null;
  }): void {
    const ctx = this.ctx;
    const out = opts.dest ?? this.sfxBus;
    if (!ctx || !out || opts.gain <= 0.00005) return;
    const t = opts.t ?? ctx.currentTime;
    const attack = Math.min(opts.attack ?? 0.005, opts.dur * 0.5);
    const hold = Math.max(attack, Math.min(opts.hold ?? opts.dur * 0.4, opts.dur - 0.015));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(opts.gain, t + attack);
    g.gain.setValueAtTime(opts.gain, t + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
    g.connect(out);
    const osc = ctx.createOscillator();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(20, opts.f), t);
    if (opts.f1 !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.f1), t + opts.dur);
    osc.connect(g);
    osc.start(t);
    osc.stop(t + opts.dur + 0.03);
  }

  private n(opts: {
    t?: number; dur: number; gain: number; type?: BiquadFilterType;
    f: number; f1?: number; q?: number; attack?: number; dest?: AudioNode | null;
    buf?: AudioBuffer | null;
  }): void {
    const ctx = this.ctx;
    const out = opts.dest ?? this.sfxBus;
    const buf = opts.buf ?? this.whiteBuf;
    if (!ctx || !out || !buf || opts.gain <= 0.00005) return;
    const t = opts.t ?? ctx.currentTime;
    const dur = opts.dur;
    const attack = Math.min(opts.attack ?? 0.004, dur * 0.5);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const off = Math.random() * Math.max(0, buf.duration - dur - 0.04);
    src.start(t, off, dur + 0.04);
    const flt = ctx.createBiquadFilter();
    flt.type = opts.type ?? 'bandpass';
    flt.frequency.setValueAtTime(Math.max(20, opts.f), t);
    flt.Q.value = opts.q ?? 0.9;
    if (opts.f1 !== undefined) flt.frequency.exponentialRampToValueAtTime(Math.max(20, opts.f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(opts.gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt).connect(g).connect(out);
  }

  /** Soft kalimba/pluck used for UI, pickups, and the legacy blip(). */
  private pluck(freq: number, t: number, dur: number, gain: number, dest: AudioNode | null = null, bright = 0): void {
    const ctx = this.ctx;
    const out = dest ?? this.sfxBus;
    if (!ctx || !out || gain <= 0.00005) return;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain * 0.3), t + Math.min(0.12, dur * 0.45));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(out);
    const add = (type: OscillatorType, f: number, level: number): void => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = f;
      if (level === 1) {
        osc.connect(g);
      } else {
        const og = ctx.createGain();
        og.gain.value = level;
        osc.connect(og).connect(g);
      }
      osc.start(t);
      osc.stop(t + dur + 0.03);
    };
    add('triangle', freq, 1);
    add('sine', freq * 2.004, 0.26 + bright * 0.14);
    add('sine', freq * 3, 0.05 + bright * 0.04);
  }

  private bell(freq: number, t: number, dur: number, gain: number, dest: AudioNode | null = null): void {
    const ctx = this.ctx;
    const out = dest ?? this.sfxBus;
    if (!ctx || !out || gain <= 0.00005) return;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(out);
    const add = (f: number, level: number, ratio: number): void => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const og = ctx.createGain();
      og.gain.value = level;
      const env = ctx.createGain();
      env.gain.setValueAtTime(1, t);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur * ratio);
      osc.connect(og).connect(env).connect(g);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    };
    add(freq, 1, 1);
    add(freq * 2.01, 0.2, 0.6);
    add(freq * 3.0, 0.06, 0.4);
  }

  /** Two-coin clink; pitch shifts the pair. */
  private coin(t: number, gain: number, base = 2093): void {
    this.bell(base, t, 0.16, gain);
    this.bell(base * 1.335, t + 0.006, 0.13, gain * 0.6);
    this.n({ t, dur: 0.02, gain: gain * 0.5, type: 'highpass', f: 4200, attack: 0.001 });
  }

  // ---------------------------------------------------------------- sfx (legacy API kept)

  /** Soft pitched cue. Kept for the fishing state machine, which uses the
   *  pitch to say what happened; the timbre is now a kalimba pluck. */
  blip(freq: number, dur: number, gain = 0.15): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.pluck(freq, ctx.currentTime, Math.max(0.11, dur * 2.2), gain * 0.82, null, 0.2);
  }

  /** Rod whoosh and line whip. */
  cast(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.n({ t, dur: 0.28, gain: 0.16, type: 'bandpass', f: 420, f1: 2400, q: 1.1, attack: 0.04 });
    this.o({ t, dur: 0.22, f: 520, f1: 180, gain: 0.045, type: 'triangle', attack: 0.02, hold: 0.05 });
    this.n({ t: t + 0.18, dur: 0.05, gain: 0.04, type: 'bandpass', f: 2800, q: 1.5, attack: 0.002 });
  }

  /** The bobber hitting the water: pitched drop, splash, and a droplet. */
  plop(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.o({ t, dur: 0.16, f: 780, f1: 170, gain: 0.25, attack: 0.002, hold: 0.02 });
    this.n({ t, dur: 0.14, gain: 0.075, type: 'bandpass', f: 900, f1: 400, q: 0.8 });
    this.o({ t: t + 0.05, dur: 0.1, f: 1150, f1: 620, gain: 0.045, attack: 0.002, hold: 0.02 });
  }

  /** Fish takes the hook: duck the band, then a bright two-note bell. */
  bite(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.music.duckFor(2.2);
    this.plop();
    const t = ctx.currentTime + 0.03;
    this.bell(hz(88), t, 0.42, 0.115); // E6
    this.bell(hz(95), t + 0.09, 0.5, 0.095); // B6
    this.o({ t, dur: 0.08, f: 140, f1: 90, gain: 0.085, type: 'triangle', attack: 0.004, hold: 0.02 });
  }

  /** Landing fanfare. Common: four rising notes. Rare: a longer run with a
   *  warm chord underneath and a shimmer on top. */
  catchJingle(rare: boolean): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    if (!rare) {
      const notes = [72, 76, 79, 84];
      notes.forEach((n, i) => {
        const at = t + i * 0.085;
        this.pluck(hz(n), at, 0.62, 0.12, null, 0.3);
        this.bell(hz(n + 12), at, 0.5, 0.035);
      });
      return;
    }
    const melody = [72, 76, 79, 84, 88, 91, 96];
    melody.forEach((n, i) => {
      const at = t + i * 0.075;
      this.pluck(hz(n), at, 0.72, 0.115, null, 0.35);
      this.bell(hz(n + 12), at, 0.7, 0.035);
    });
    // Warm bed under the run: C4 + G4 open fifth on soft triangles.
    this.o({ t, dur: 1.15, f: hz(60), gain: 0.06, type: 'triangle', attack: 0.08, hold: 0.5 });
    this.o({ t, dur: 1.15, f: hz(67), gain: 0.045, type: 'triangle', attack: 0.1, hold: 0.5 });
    this.bell(hz(96), t + 0.7, 1.0, 0.05);
    this.bell(hz(100), t + 0.86, 0.9, 0.035);
  }

  /** Composed stings for milestones and daily beats. Each is an original
   *  C-major/pentatonic gesture so they sit beside catchJingle without
   *  sounding like a slot machine. */
  fanfare(kind: FanfareKind): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    const run = (notes: number[], spacing: number, dur = 0.6, gain = 0.1): void => {
      notes.forEach((n, i) => {
        const at = t + i * spacing;
        this.pluck(hz(n), at, dur, gain, null, 0.3);
        this.bell(hz(n + 12), at, dur * 0.8, 0.03);
      });
    };
    if (kind === 'guide') {
      run([67, 72, 76, 79, 84], 0.095, 0.66, 0.1);
      this.o({ t: t + 0.36, dur: 0.95, f: hz(72), gain: 0.055, type: 'triangle', attack: 0.05, hold: 0.4 });
      this.bell(hz(96), t + 0.44, 0.9, 0.045);
    } else if (kind === 'milestone') {
      this.o({ t, dur: 1.4, f: hz(48), gain: 0.07, type: 'triangle', attack: 0.04, hold: 0.6 });
      run([72, 76, 79, 84, 88, 91, 96], 0.085, 0.8, 0.1);
      [72, 76, 79, 84].forEach((n) => {
        this.o({ t: t + 0.62, dur: 1.25, f: hz(n), gain: 0.038, type: 'sine', attack: 0.06, hold: 0.55 });
      });
      this.bell(hz(100), t + 0.86, 1.1, 0.045);
    } else if (kind === 'order') {
      run([79, 84], 0.11, 0.6, 0.1);
      this.coin(t + 0.22, 0.06, 2637);
      this.bell(hz(91), t + 0.24, 0.7, 0.045);
    } else if (kind === 'season') {
      run([72, 76, 79, 84, 88], 0.118, 0.95, 0.085);
      this.bell(hz(96), t + 0.58, 1.3, 0.04);
    } else {
      // 'day': two soft bells, a page turning on the calendar.
      this.bell(hz(79), t, 0.9, 0.06);
      this.bell(hz(84), t + 0.16, 1.1, 0.055);
    }
  }

  // ---------------------------------------------------------------- sfx (world)

  till(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.o({ t, dur: 0.13, f: 150, f1: 70, gain: 0.2, type: 'sine', attack: 0.003, hold: 0.03 });
    this.n({ t, dur: 0.17, gain: 0.13, type: 'lowpass', f: 950, f1: 280, q: 0.7, attack: 0.004 });
    this.n({ t: t + 0.045, dur: 0.06, gain: 0.045, type: 'bandpass', f: 1800, q: 1.2, attack: 0.003 });
    this.o({ t, dur: 0.045, f: 340, f1: 200, gain: 0.055, type: 'triangle', attack: 0.002, hold: 0.012 });
  }

  plant(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.pluck(hz(76), t, 0.32, 0.095, null, 0.25);
    this.pluck(hz(81), t + 0.075, 0.36, 0.085, null, 0.25);
    this.n({ t: t + 0.03, dur: 0.06, gain: 0.045, type: 'lowpass', f: 700, q: 0.7, attack: 0.006 });
  }

  water(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.n({ t, dur: 0.44, gain: 0.085, type: 'bandpass', f: 1500, f1: 2600, q: 0.8, attack: 0.06 });
    this.n({ t, dur: 0.34, gain: 0.028, type: 'highpass', f: 4200, q: 0.7, attack: 0.05 });
    const drops: Array<[number, number]> = [[0.08, 920], [0.2, 1140], [0.31, 840]];
    for (const [dt, f] of drops) {
      this.o({ t: t + dt, dur: 0.08, f, f1: f * 0.58, gain: 0.045, attack: 0.002, hold: 0.02 });
    }
  }

  harvest(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.n({ t, dur: 0.13, gain: 0.06, type: 'bandpass', f: 2600, q: 0.9, attack: 0.012 });
    this.pluck(hz(76), t + 0.01, 0.42, 0.09, null, 0.3);
    this.pluck(hz(81), t + 0.07, 0.45, 0.085, null, 0.3);
    this.pluck(hz(84), t + 0.13, 0.5, 0.075, null, 0.3);
    this.o({ t, dur: 0.07, f: 120, f1: 82, gain: 0.06, type: 'sine', attack: 0.004, hold: 0.02 });
  }

  pickup(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.pluck(hz(79), t, 0.24, 0.08, null, 0.25);
    this.pluck(hz(84), t + 0.055, 0.3, 0.075, null, 0.25);
    this.n({ t: t + 0.01, dur: 0.025, gain: 0.03, type: 'bandpass', f: 2400, q: 1.4, attack: 0.002 });
  }

  sell(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.coin(t, 0.065, 2093);
    this.coin(t + 0.075, 0.06, 2349);
    this.coin(t + 0.15, 0.055, 2637);
    this.pluck(hz(84), t + 0.23, 0.42, 0.07, null, 0.3);
  }

  buy(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.coin(t, 0.06, 1568);
    this.coin(t + 0.065, 0.055, 1976);
    this.pluck(hz(72), t + 0.02, 0.3, 0.06, null, 0.15);
    this.pluck(hz(79), t + 0.14, 0.34, 0.07, null, 0.25);
  }

  /** One or two syllables of villager speech. `pitch` (about 0.75..1.35)
   *  gives each villager a recognisable voice without recording anyone. */
  talk(pitch = 1): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    const syllables = 2 + Math.floor(Math.random() * 2);
    const base = (228 + Math.random() * 46) * pitch;
    for (let i = 0; i < syllables; i++) {
      const f = base * (0.92 + Math.random() * 0.3);
      const at = t + i * (0.085 + Math.random() * 0.025);
      this.o({ f, f1: f * (0.9 + Math.random() * 0.22), t: at, dur: 0.085, gain: 0.055, type: 'triangle', attack: 0.008, hold: 0.03 });
      this.o({ f: f * 2.01, f1: f * 1.84, t: at, dur: 0.07, gain: 0.018, type: 'sine', attack: 0.01, hold: 0.02 });
      this.n({ t: at - 0.005, dur: 0.022, gain: 0.022, type: 'bandpass', f: 1900, q: 1.2, attack: 0.003 });
    }
  }

  uiMove(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.pluck(hz(84), ctx.currentTime, 0.085, 0.04, null, 0.1);
  }

  uiConfirm(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.pluck(hz(79), t, 0.2, 0.06, null, 0.25);
    this.pluck(hz(84), t + 0.055, 0.26, 0.062, null, 0.25);
  }

  uiBack(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.pluck(hz(79), t, 0.2, 0.052, null, 0.15);
    this.pluck(hz(74), t + 0.055, 0.24, 0.05, null, 0.15);
  }

  uiOpen(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.n({ t, dur: 0.14, gain: 0.032, type: 'bandpass', f: 700, f1: 1800, q: 0.9, attack: 0.03 });
    this.pluck(hz(76), t + 0.03, 0.24, 0.055, null, 0.2);
    this.bell(hz(79), t + 0.05, 0.32, 0.026);
  }

  uiClose(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.n({ t, dur: 0.12, gain: 0.028, type: 'bandpass', f: 1500, f1: 500, q: 0.9, attack: 0.02 });
    this.pluck(hz(76), t, 0.2, 0.048, null, 0.15);
    this.pluck(hz(72), t + 0.05, 0.22, 0.046, null, 0.15);
  }

  /** Non-harsh "no": a muted double wood knock rather than a buzzer. */
  error(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.o({ t, dur: 0.1, f: 196, f1: 150, gain: 0.075, type: 'triangle', attack: 0.004, hold: 0.03 });
    this.o({ t: t + 0.11, dur: 0.11, f: 165, f1: 124, gain: 0.065, type: 'triangle', attack: 0.004, hold: 0.03 });
  }

  /** Picking up or closing a lore fragment: a page rustle and a soft bell. */
  lore(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.n({ t, dur: 0.17, gain: 0.048, type: 'bandpass', f: 2000, f1: 3200, q: 0.9, attack: 0.02 });
    this.bell(hz(79), t + 0.06, 0.4, 0.036);
    this.pluck(hz(72), t + 0.06, 0.3, 0.04, null, 0.15);
  }

  door(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.o({ t, dur: 0.09, f: 115, f1: 74, gain: 0.11, type: 'sine', attack: 0.003, hold: 0.025 });
    this.o({ t: t + 0.02, dur: 0.16, f: 250, f1: 320, gain: 0.028, type: 'triangle', attack: 0.03, hold: 0.06 });
    this.n({ t, dur: 0.1, gain: 0.04, type: 'bandpass', f: 520, q: 0.8, attack: 0.01 });
  }

  boat(on: boolean): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.o({ t, dur: 0.09, f: 150, f1: 92, gain: 0.08, type: 'triangle', attack: 0.004, hold: 0.02 });
    this.n({ t: t + 0.02, dur: 0.28, gain: on ? 0.06 : 0.045, type: 'bandpass', f: 520, f1: 900, q: 0.7, attack: 0.04 });
    if (on) this.o({ t: t + 0.12, dur: 0.1, f: 700, f1: 480, gain: 0.035, attack: 0.003, hold: 0.02 });
  }

  /** A fishing reel tick and, at high tension, a quiet line creak. Driven by
   *  main.ts from the reel state so fishing.ts need not know about it. */
  updateReel(dt: number, reeling: boolean, tension: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    if (this.muted) return;
    if (!reeling) {
      this.reelTimer = Math.min(this.reelTimer, 0.05);
      this.creakTimer = Math.min(this.creakTimer, 0.25);
      return;
    }
    const t = Math.max(0, Math.min(1, tension));
    this.reelTimer -= dt;
    if (this.reelTimer <= 0) {
      const at = ctx.currentTime + 0.01;
      this.n({ t: at, dur: 0.014, gain: 0.016, type: 'bandpass', f: 3400, q: 2.2, attack: 0.001 });
      this.o({ t: at, dur: 0.016, f: 880 + t * 160, f1: 700, gain: 0.008, type: 'triangle', attack: 0.001, hold: 0.006 });
      this.reelTimer = 0.13 - t * 0.05 + Math.random() * 0.015;
    }
    if (t > 0.72) {
      this.creakTimer -= dt;
      if (this.creakTimer <= 0) {
        const at = ctx.currentTime + 0.01;
        this.o({ t: at, dur: 0.17, f: 98, f1: 72, gain: 0.024, type: 'triangle', attack: 0.03, hold: 0.07 });
        this.n({ t: at, dur: 0.18, gain: 0.012, type: 'bandpass', f: 430, q: 1.2, attack: 0.05 });
        this.creakTimer = 0.45 + Math.random() * 0.45;
      }
    }
  }

  /** Soft failure cue when a hooked fish throws the hook or breaks free. */
  escape(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    const notes = [79, 74, 67];
    notes.forEach((n, i) => {
      this.pluck(hz(n), t + i * 0.09, 0.42, 0.075 - i * 0.012, null, 0.1);
    });
    this.n({ t: t + 0.05, dur: 0.22, gain: 0.05, type: 'bandpass', f: 900, f1: 380, q: 0.8, attack: 0.01 });
  }

  /** Tackle failure: a short crack and a slack line falling away. */
  snap(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    this.n({ t, dur: 0.045, gain: 0.14, type: 'highpass', f: 1800, q: 0.8, attack: 0.001 });
    this.n({ t, dur: 0.17, gain: 0.07, type: 'bandpass', f: 800, f1: 260, q: 1.1, attack: 0.004 });
    this.o({ t, dur: 0.2, f: 600, f1: 140, gain: 0.07, type: 'triangle', attack: 0.003, hold: 0.05 });
    this.o({ t: t + 0.08, dur: 0.12, f: 110, f1: 70, gain: 0.08, type: 'sine', attack: 0.004, hold: 0.03 });
  }

  // -------------------------------------------------------------- footsteps

  /** Call once per frame after the player has moved. Cadence depends on
   *  surface; the sound is played only when the stride timer fires. */
  updateFootsteps(dt: number, moving: boolean, surface: Surface): void {
    const ctx = this.ctx;
    if (!ctx) return;
    if (!moving) {
      this.stepTimer = Math.min(this.stepTimer, 0.06);
      return;
    }
    this.stepTimer -= dt;
    if (this.stepTimer > 0) return;
    this.footstep(surface);
    const stride: Record<Surface, number> = { grass: 0.29, dirt: 0.31, stone: 0.27, wood: 0.25, water: 0.35 };
    this.stepTimer = stride[surface] * (0.92 + Math.random() * 0.16);
  }

  private footstep(surface: Surface): void {
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const t = ctx.currentTime + 0.008;
    const v = 0.9 + Math.random() * 0.2;
    if (surface === 'grass') {
      this.n({ t, dur: 0.075, gain: 0.038 * v, type: 'bandpass', f: 650 + Math.random() * 120, q: 0.7, attack: 0.012 });
      this.n({ t, dur: 0.03, gain: 0.014 * v, type: 'highpass', f: 2300, q: 0.7, attack: 0.006 });
    } else if (surface === 'dirt') {
      this.n({ t, dur: 0.085, gain: 0.042 * v, type: 'lowpass', f: 520, q: 0.7, attack: 0.01 });
      this.o({ t, dur: 0.05, f: 90, f1: 68, gain: 0.03 * v, type: 'sine', attack: 0.004, hold: 0.015 });
    } else if (surface === 'stone') {
      this.n({ t, dur: 0.035, gain: 0.034 * v, type: 'bandpass', f: 1450, q: 1.2, attack: 0.003 });
      this.o({ t, dur: 0.03, f: 240 + Math.random() * 30, f1: 170, gain: 0.026 * v, type: 'triangle', attack: 0.002, hold: 0.01 });
    } else if (surface === 'wood') {
      this.o({ t, dur: 0.07, f: 132, f1: 86, gain: 0.06 * v, type: 'sine', attack: 0.003, hold: 0.02 });
      this.n({ t, dur: 0.035, gain: 0.028 * v, type: 'bandpass', f: 880, q: 1.1, attack: 0.003 });
    } else {
      // Water / boat: a tiny lapping push instead of a step.
      this.n({ t, dur: 0.16, gain: 0.045 * v, type: 'bandpass', f: 480, f1: 880, q: 0.7, attack: 0.03 });
      this.o({ t: t + 0.02, dur: 0.08, f: 640 + Math.random() * 120, f1: 420, gain: 0.022 * v, attack: 0.004, hold: 0.02 });
    }
  }

  // ---------------------------------------------------------------- debug

  /** Latest RMS/peak seen at the limiter output. Used by the Playwright
   *  audio checks to prove each bus actually makes sound and never clips. */
  probeLevel(): { rms: number; peak: number } {
    const an = this.analyser;
    if (!an) return { rms: 0, peak: 0 };
    if (!this.probeBuf || this.probeBuf.length !== an.fftSize) this.probeBuf = new Float32Array(an.fftSize);
    an.getFloatTimeDomainData(this.probeBuf);
    let sum = 0;
    let peak = 0;
    for (let i = 0; i < this.probeBuf.length; i++) {
      const v = this.probeBuf[i];
      sum += v * v;
      const a = Math.abs(v);
      if (a > peak) peak = a;
    }
    return { rms: Math.sqrt(sum / this.probeBuf.length), peak };
  }

  debugInfo(): {
    started: boolean; state: string; settings: AudioSettings;
    music: ReturnType<Music['debugInfo']>; scene: AudioScene;
    level: { rms: number; peak: number };
  } {
    return {
      started: this.started,
      state: this.ctx?.state ?? 'none',
      settings: this.getSettings(),
      music: this.music.debugInfo(),
      scene: { ...this.scene },
      level: this.probeLevel(),
    };
  }
}

function makeNoise(ctx: BaseAudioContext, kind: 'white' | 'brown', seconds: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  if (kind === 'white') {
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  } else {
    // Brown noise: integrated white, which sits much better under a scene
    // than raw white hiss.
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      d[i] = last * 3.5;
    }
  }
  return buf;
}
