/** The lake's voice during fishing — the sound half of Mancing Hidup.
 *
 *  Every cue here is additive: it never changes a rule, never punishes a
 *  missed window, and never uses an error buzzer. The layers are:
 *
 *  - Tepat Riak: a soft water-glass fifth that swells as the power marker
 *    nears the golden band, one quiet tick on entering it, and a rising
 *    four-note ripple when the cast lands in the band.
 *  - Goda Ikan: each bobber dip gets a low rounded "tup" and a marimba call;
 *    each reply answers a step higher, and a full combo resolves into a warm
 *    C-add9 chord. Tapping early is a damped "thup", never a failure sound.
 *  - Omen (Mitos): a deep bowl and a long shimmer inhale under the 1.25 s
 *    omen, so the lake announces a legendary take before the bell does.
 *  - Reel: the rod line "sings" a low fifth in C. In the groove (tension
 *    close to the fish's target) it is pure and clear; drifting high bends
 *    it sharp, drifting low bends it flat and adds a slow beat. Reel clicks
 *    slow down as the fish tires. Surges get a water splash; entering
 *    "tired"/"spent" gets two soft falling marimba notes.
 *  - Kartu Hidup: once the landing jingle has run, a short coda chosen by
 *    the catch's epithet (sparkling for Tepat Riak, playful for Si Penasaran,
 *    low and round for Si Paling Gede, and so on).
 *  - Focus: while a cast/fight/card is on screen the district music steps
 *    back to 76% (it keeps playing), and ambience carries the lake.
 *
 *  All of it is synthesised at runtime on the existing effects bus, so the
 *  volume panel, mute key and limiter apply without any new plumbing. The
 *  state machine (`stepFishingAudio`) is pure and testable without audio
 *  hardware; `FishingAudio` is the WebAudio voice that plays its events.
 *
 *  The state is read from the public `fishing.state`, `fishing.reel`,
 *  `fishing.lastCatch` and `fishing.cardT` read-outs, so fishing.ts does not
 *  need to know this module exists. */

import type { Audio } from './audio';

export type SurgeKind = 'run' | 'jump' | 'dive' | 'shake' | 'roll' | 'counter' | 'reserve';
export type CodaKind = 'sweet' | 'goda' | 'big' | 'rain' | 'legend' | 'small' | 'default';

/** The fields of the fishing state read-out this module listens to. */
export interface FishingReelView {
  tension: number;
  target: number;
  phase: string;
  escape: string;
  counter: number;
  reserve: number;
  godaCombo: number;
  godaMax: number;
  godaWindow: number;
  godaArmed: boolean;
  godaBonus?: number;
  sweetActive: boolean;
  sweetPower: number;
  sweetTol: number;
  sweetHit: boolean;
  aimPower: number;
}

export interface FishingCatchView {
  epithet?: string;
  species?: { value: number };
  grade?: { tier: number };
}

export interface FishingView {
  state: string;
  reel: FishingReelView;
  lastCatch: FishingCatchView | null;
  cardT?: number;
}

export type FishingEvent =
  | { type: 'focus'; on: boolean }
  | { type: 'aimStart' }
  | { type: 'aimGuide'; active: boolean; closeness: number; inBand: boolean }
  | { type: 'sweetTick' }
  | { type: 'sweetRipple' }
  | { type: 'sweetLand' }
  | { type: 'dip'; step: number }
  | { type: 'reply'; combo: number; max: number; full: boolean }
  | { type: 'hush' }
  | { type: 'settle' }
  | { type: 'omen' }
  | { type: 'hook'; full: boolean; sweet: boolean }
  | { type: 'surge'; kind: SurgeKind }
  | { type: 'phase'; phase: 'tired' | 'spent' }
  | { type: 'escape' }
  | { type: 'letGo' }
  | { type: 'coda'; kind: CodaKind; rare: boolean };

/** Pure conductor state: enough to detect every edge in the fishing flow. */
export interface FishingTrack {
  prevState: string;
  dipCount: number;
  lastCombo: number;
  prevArmed: boolean;
  godaFull: boolean;
  prevEscape: string;
  prevCounter: boolean;
  prevReserve: boolean;
  prevPhase: string;
  inBand: boolean;
  sweetArmed: boolean;
  codaDone: boolean;
  focus: boolean;
}

export function createFishingTrack(): FishingTrack {
  return {
    prevState: 'idle',
    dipCount: 0,
    lastCombo: 0,
    prevArmed: false,
    godaFull: false,
    prevEscape: '',
    prevCounter: false,
    prevReserve: false,
    prevPhase: 'fresh',
    inBand: false,
    sweetArmed: false,
    codaDone: false,
    focus: false,
  };
}

const CODA_WORDS: Record<Exclude<CodaKind, 'default'>, readonly string[]> = {
  sweet: ['Tepat Riak', 'Bintang Riak', 'Jago Lempar', 'Si Presisi'],
  goda: ['Si Penasaran', 'Ahli Goda', 'Teman Curiga', 'Rajin Nyapa'],
  big: ['Si Paling Gede', 'Raksasa Hati', 'Moyang Kolam', 'Raja Tepi'],
  rain: ['Kawan Hujan', 'Anak Gerimis', 'Si Bibir Basah'],
  legend: ['Hadiah Senja', 'Tamu Langit', 'Legenda Pulang', 'Bintang Malam'],
  small: ['Si Mungil', 'Kecil Berani', 'Saku Danau', 'Anak Baru'],
};

/** Pick the card coda from the earned epithet. Kept local instead of
 *  importing EPITHET_POOLS so this module never pulls fishing.ts into the
 *  audio import graph; unknown or missing epithets fall back to a gentle
 *  kalimba turn. */
export function codaKindFor(epithet: string | undefined): CodaKind {
  if (!epithet) return 'default';
  for (const kind of Object.keys(CODA_WORDS) as Array<Exclude<CodaKind, 'default'>>) {
    if (CODA_WORDS[kind].includes(epithet)) return kind;
  }
  return 'default';
}

function surgeKindFor(label: string): SurgeKind {
  const s = label.toLowerCase();
  if (s.includes('lompat')) return 'jump';
  if (s.includes('selam') || s.includes('dive')) return 'dive';
  if (s.includes('headshake')) return 'shake';
  if (s.includes('roll')) return 'roll';
  return 'run';
}

/** Pure edge detector. Call once per frame after fishing.update() and emit
 *  each returned event to the voice (or a test sink). */
export function stepFishingAudio(
  track: FishingTrack,
  view: FishingView,
  pressed: boolean,
  emit: (ev: FishingEvent) => void,
): void {
  const st = view.state;
  const r = view.reel;
  const prev = track.prevState;

  // Focus: the band steps back whenever a cast, fight, card or miss is up.
  const wantFocus = st !== 'idle';
  if (wantFocus !== track.focus) {
    track.focus = wantFocus;
    emit({ type: 'focus', on: wantFocus });
  }

  // --- Tepat Riak: aim guide and release
  if (st === 'aim') {
    if (prev !== 'aim') {
      emit({ type: 'aimStart' });
      track.inBand = false;
      track.sweetArmed = false;
      track.lastCombo = 0;
      track.dipCount = 0;
      track.prevArmed = false;
      track.godaFull = false;
    }
    let closeness = 0;
    let inBand = false;
    if (r.sweetActive) {
      const dist = Math.abs(r.aimPower - r.sweetPower);
      const tol = Math.max(0.01, r.sweetTol);
      inBand = dist <= tol + 1e-6;
      closeness = Math.max(0, Math.min(1, 1 - dist / (tol * 2.6)));
    }
    emit({ type: 'aimGuide', active: r.sweetActive, closeness, inBand });
    if (inBand && !track.inBand) emit({ type: 'sweetTick' });
    track.inBand = inBand;
  } else if (prev === 'aim' || track.inBand) {
    emit({ type: 'aimGuide', active: false, closeness: 0, inBand: false });
    track.inBand = false;
  }

  if (prev === 'aim' && st === 'cast' && r.sweetHit) {
    emit({ type: 'sweetRipple' });
    track.sweetArmed = true;
  }
  if (prev === 'cast' && st === 'wait' && track.sweetArmed) {
    emit({ type: 'sweetLand' });
    track.sweetArmed = false;
  }

  // --- Goda Ikan: call on each dip, answer on each reply
  if (st === 'nibble') {
    const fromNibble = prev === 'nibble';
    if (!fromNibble) {
      track.dipCount = 0;
      track.lastCombo = 0;
      track.prevArmed = false;
      track.godaFull = false;
    }
    const combo = r.godaCombo;
    const max = Math.max(1, r.godaMax);
    let replied = false;
    if (combo > track.lastCombo) {
      replied = true;
      const full = combo >= max;
      if (full) track.godaFull = true;
      emit({ type: 'reply', combo, max, full });
      track.lastCombo = combo;
    }
    const armed = r.godaArmed && r.godaWindow > 0;
    if (armed && !track.prevArmed) {
      track.dipCount++;
      emit({ type: 'dip', step: track.dipCount });
    } else if (track.prevArmed && !armed && !replied && !pressed) {
      emit({ type: 'settle' });
    }
    // Only a tap made while already in the nibble state has been processed
    // by fishing.ts this frame; on the entry frame it is simply ignored.
    if (fromNibble && pressed && !replied) emit({ type: 'hush' });
    track.prevArmed = armed;
  } else if (prev === 'nibble') {
    track.prevArmed = false;
  }

  // --- Omen
  if (st === 'omen' && prev !== 'omen') emit({ type: 'omen' });

  // --- Hook
  if (st === 'reel' && prev !== 'reel') {
    track.prevEscape = '';
    track.prevCounter = false;
    track.prevReserve = false;
    track.prevPhase = r.phase;
    if (prev === 'bite') {
      emit({ type: 'hook', full: track.godaFull, sweet: r.sweetHit });
    }
    track.godaFull = false;
  }

  // --- Reel: surges and fish energy
  if (st === 'reel') {
    const esc = r.escape || '';
    if (esc && esc !== track.prevEscape) emit({ type: 'surge', kind: surgeKindFor(esc) });
    track.prevEscape = esc;
    const counter = r.counter > 0;
    if (counter && !track.prevCounter) emit({ type: 'surge', kind: 'counter' });
    track.prevCounter = counter;
    const reserve = r.reserve > 0;
    if (reserve && !track.prevReserve) emit({ type: 'surge', kind: 'reserve' });
    track.prevReserve = reserve;
    if (r.phase !== track.prevPhase) {
      if (r.phase === 'tired' || r.phase === 'spent') {
        emit({ type: 'phase', phase: r.phase });
      }
      track.prevPhase = r.phase;
    }
  }

  // --- Misses: falling notes, never a buzzer
  if (prev === 'reel' && st === 'miss') {
    emit({ type: 'escape' });
  } else if (st === 'miss' && prev !== 'miss' && prev !== 'reel') {
    emit({ type: 'letGo' });
  }

  // --- Kartu Hidup: coda once the landing jingle has had its say
  if (st === 'card') {
    if (prev !== 'card') track.codaDone = false;
    const tier = view.lastCatch?.grade?.tier ?? 0;
    const value = view.lastCatch?.species?.value ?? 0;
    const rare = tier >= 2 || value >= 40;
    const at = rare ? 0.72 : 0.46;
    if (!track.codaDone && (view.cardT ?? 1) >= at) {
      emit({ type: 'coda', kind: codaKindFor(view.lastCatch?.epithet), rare });
      track.codaDone = true;
    }
  }

  track.prevState = st;
}

// ------------------------------------------------------------------ synth

/** MIDI note number to Hz (A4 = 69 = 440 Hz). */
function hz(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}

interface ToneOpts {
  type?: OscillatorType;
  f1?: number;
  attack?: number;
  hold?: number;
  lp?: number;
  q?: number;
}

interface NoiseOpts {
  type?: BiquadFilterType;
  f: number;
  f1?: number;
  q?: number;
  attack?: number;
  brown?: boolean;
}

interface SwellOpts {
  f: number;
  f1?: number;
  q?: number;
  brown?: boolean;
}

export interface FishingDebug {
  focus: boolean;
  mode: string;
  aim: { active: boolean; closeness: number; inBand: boolean };
  line: { active: boolean; closeness: number };
  coda: CodaKind | '';
  last: string;
  counts: Record<string, number>;
}

/** WebAudio voice plus per-frame conductor. Owned by `Audio` so the effects
 *  bus, limiter and volume settings apply to everything it plays. */
export class FishingAudio {
  private readonly track = createFishingTrack();
  private ctx: AudioContext | null = null;
  private sfx: AudioNode | null = null;
  private white: AudioBuffer | null = null;
  private brown: AudioBuffer | null = null;

  private guideGain: GainNode | null = null;
  private guidePart: GainNode | null = null;
  private guideFilter: BiquadFilterNode | null = null;
  private guideOsc1: OscillatorNode | null = null;
  private guideOsc2: OscillatorNode | null = null;
  private lineGain: GainNode | null = null;
  private lineOsc1: OscillatorNode | null = null;
  private lineOsc2: OscillatorNode | null = null;
  private targets = new WeakMap<AudioParam, number>();

  private reelTimer = 0;
  private creakTimer = 0;

  private debug: FishingDebug = {
    focus: false,
    mode: 'idle',
    aim: { active: false, closeness: 0, inBand: false },
    line: { active: false, closeness: 0 },
    coda: '',
    last: '',
    counts: {},
  };

  constructor(private readonly director: Audio) {}

  /** Called once from Audio.start() with the live context and effects bus. */
  attach(ctx: AudioContext, sfx: AudioNode, white: AudioBuffer, brown: AudioBuffer): void {
    if (this.ctx) return;
    this.ctx = ctx;
    this.sfx = sfx;
    this.white = white;
    this.brown = brown;

    // Aim guide: G4 + D5 open fifth, plus a G5 octave partial that only
    // appears inside the golden band. Lowpassed to read as water glass.
    const guideFilter = ctx.createBiquadFilter();
    guideFilter.type = 'lowpass';
    guideFilter.frequency.value = 900;
    guideFilter.Q.value = 0.6;
    const guideGain = ctx.createGain();
    guideGain.gain.value = 0.0001;
    const trem = ctx.createGain();
    trem.gain.value = 0.72;
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 5.8;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.28;
    lfo.connect(lfoDepth).connect(trem.gain);
    lfo.start();
    const voice = (freq: number, type: OscillatorType, level: number): { osc: OscillatorNode; gain: GainNode } => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = level;
      osc.connect(gain).connect(guideFilter);
      osc.start();
      return { osc, gain };
    };
    const g1 = voice(hz(67), 'sine', 0.7);
    const g2 = voice(hz(74), 'sine', 0.5);
    const part = voice(hz(79), 'triangle', 1);
    part.gain.gain.value = 0.0001;
    guideFilter.connect(guideGain).connect(trem).connect(sfx);
    this.guideGain = guideGain;
    this.guidePart = part.gain;
    this.guideFilter = guideFilter;
    this.guideOsc1 = g1.osc;
    this.guideOsc2 = g2.osc;

    // Line voice: C4 + G4 through a gentle lowpass, kept running at zero
    // gain and faded in only while a fish is on the line.
    const lineFilter = ctx.createBiquadFilter();
    lineFilter.type = 'lowpass';
    lineFilter.frequency.value = 1050;
    lineFilter.Q.value = 0.6;
    const lineGain = ctx.createGain();
    lineGain.gain.value = 0.0001;
    const line = (freq: number, type: OscillatorType, level: number): OscillatorNode => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g).connect(lineFilter);
      osc.start();
      return osc;
    };
    const l1 = line(hz(60), 'triangle', 0.7);
    const l2 = line(hz(67), 'sine', 0.55);
    lineFilter.connect(lineGain).connect(sfx);
    this.lineGain = lineGain;
    this.lineOsc1 = l1;
    this.lineOsc2 = l2;
  }

  /** Call once per frame after fishing.update() with `input.pressed(' ')`. */
  update(dt: number, view: FishingView, pressed = false): void {
    stepFishingAudio(this.track, view, pressed, (ev) => this.receive(ev));
    this.debug.mode = view.state;
    this.updateReel(dt, view);
  }

  debugInfo(): FishingDebug {
    return {
      focus: this.debug.focus,
      mode: this.debug.mode,
      aim: { ...this.debug.aim },
      line: { ...this.debug.line },
      coda: this.debug.coda,
      last: this.debug.last,
      counts: { ...this.debug.counts },
    };
  }

  // ------------------------------------------------------------ conductor -> sound

  private handle(ev: Exclude<FishingEvent, { type: 'aimGuide' }>): void {
    const key = ev.type === 'focus' ? (ev.on ? 'focus' : 'unfocus') : ev.type;
    this.debug.counts[key] = (this.debug.counts[key] ?? 0) + 1;
  }

  private receive(ev: FishingEvent): void {
    if (ev.type === 'aimGuide') {
      this.setGuide(ev.active, ev.closeness, ev.inBand);
      return;
    }
    this.handle(ev);
    const now = this.ctx ? this.ctx.currentTime : null;
    switch (ev.type) {
      case 'focus':
        this.debug.focus = ev.on;
        this.debug.last = ev.on ? 'focus' : 'unfocus';
        this.director.music.setFocus(ev.on);
        return;
      case 'aimStart':
        this.debug.last = 'aimStart';
        if (now !== null) this.playAimStart(now + 0.005);
        return;
      case 'sweetTick':
        this.debug.last = 'sweetTick';
        if (now !== null) this.playSweetTick(now + 0.004);
        return;
      case 'sweetRipple':
        this.debug.last = 'sweetRipple';
        if (now !== null) this.playSweetRipple(now + 0.004);
        return;
      case 'sweetLand':
        this.debug.last = 'sweetLand';
        if (now !== null) this.playSweetLand(now + 0.004);
        return;
      case 'dip':
        this.debug.last = `dip:${ev.step}`;
        if (now !== null) this.playDip(ev.step, now + 0.004);
        return;
      case 'reply':
        this.debug.last = `reply:${ev.combo}${ev.full ? ':full' : ''}`;
        if (now !== null) this.playReply(ev.combo, ev.full, now + 0.004);
        return;
      case 'hush':
        this.debug.last = 'hush';
        if (now !== null) this.playHush(now + 0.004);
        return;
      case 'settle':
        this.debug.last = 'settle';
        if (now !== null) this.playSettle(now + 0.004);
        return;
      case 'omen':
        this.debug.last = 'omen';
        if (now !== null) this.playOmen(now + 0.004);
        return;
      case 'hook':
        this.debug.last = `hook${ev.full ? ':full' : ''}${ev.sweet ? ':sweet' : ''}`;
        if (now !== null) this.playHook(ev.full, ev.sweet, now + 0.004);
        return;
      case 'surge':
        this.debug.last = `surge:${ev.kind}`;
        if (now !== null) this.playSurge(ev.kind, now + 0.004);
        return;
      case 'phase':
        this.debug.last = `phase:${ev.phase}`;
        if (now !== null) this.playPhase(ev.phase, now + 0.004);
        return;
      case 'escape':
        this.debug.last = 'escape';
        this.director.escape();
        return;
      case 'letGo':
        this.debug.last = 'letGo';
        if (now !== null) this.playLetGo(now + 0.004);
        return;
      case 'coda':
        this.debug.coda = ev.kind;
        this.debug.last = `coda:${ev.kind}${ev.rare ? ':rare' : ''}`;
        if (now !== null) this.playCoda(ev.kind, now + 0.01);
        return;
    }
  }

  // ------------------------------------------------------------ continuous voices

  private glide(param: AudioParam, value: number, now: number, tc: number, eps = 0.0002): void {
    const last = this.targets.get(param);
    if (last !== undefined && Math.abs(last - value) <= Math.max(eps, Math.abs(value) * 0.01)) return;
    param.setTargetAtTime(value, now, tc);
    this.targets.set(param, value);
  }

  private setGuide(active: boolean, closeness: number, inBand: boolean): void {
    this.debug.aim.active = active;
    this.debug.aim.closeness = Number((active ? closeness : 0).toFixed(3));
    this.debug.aim.inBand = active && inBand;
    const ctx = this.ctx;
    if (!ctx || !this.guideGain || !this.guidePart || !this.guideFilter) return;
    const now = ctx.currentTime;
    const c = active ? Math.max(0, Math.min(1, closeness)) : 0;
    const gain = active ? Math.pow(c, 2) * 0.036 + (inBand ? 0.006 : 0) : 0.0001;
    const cents = active ? -18 + 30 * c : 0;
    this.glide(this.guideGain.gain, gain, now, 0.06);
    if (this.guideOsc1) this.glide(this.guideOsc1.detune, cents, now, 0.05, 0.5);
    if (this.guideOsc2) this.glide(this.guideOsc2.detune, cents, now, 0.05, 0.5);
    this.glide(this.guidePart.gain, active ? (inBand ? 0.55 : 0.18 * c) : 0.0001, now, 0.06);
    this.glide(this.guideFilter.frequency, 650 + 550 * c + (inBand ? 250 : 0), now, 0.08, 10);
  }

  private updateReel(dt: number, view: FishingView): void {
    const r = view.reel;
    const reeling = view.state === 'reel';
    const escaping = reeling && (!!r.escape || r.counter > 0 || r.reserve > 0);
    let closeness = 0;
    if (reeling) {
      const off = Math.min(1, Math.abs(r.tension - r.target) / 0.24);
      closeness = 1 - off;
    }
    this.debug.line.active = reeling;
    this.debug.line.closeness = Number(closeness.toFixed(3));

    const ctx = this.ctx;
    if (ctx && this.lineGain && this.lineOsc1 && this.lineOsc2) {
      const now = ctx.currentTime;
      const gain = reeling ? 0.012 + 0.03 * Math.pow(closeness, 1.5) : 0.0001;
      const cents = reeling ? Math.max(-55, Math.min(55, (r.tension - r.target) * 120)) : 0;
      const beat = reeling ? (1 - closeness) * 18 : 0;
      this.glide(this.lineGain.gain, gain, now, 0.12);
      this.glide(this.lineOsc1.detune, cents, now, 0.09, 0.5);
      this.glide(this.lineOsc2.detune, cents + beat, now, 0.09, 0.5);
    }

    if (reeling && !escaping) {
      this.reelTimer -= dt;
      if (this.reelTimer <= 0) {
        if (ctx) this.playTick(r.tension);
        this.debug.counts.ticks = (this.debug.counts.ticks ?? 0) + 1;
        const phaseMul = r.phase === 'spent' ? 0.76
          : r.phase === 'tired' ? 0.85
            : r.phase === 'working' ? 0.94 : 1;
        this.reelTimer = Math.max(0.07, 0.128 * phaseMul * (1.06 - r.tension * 0.22) + Math.random() * 0.012);
      }
    } else {
      this.reelTimer = Math.min(this.reelTimer, 0.05);
    }

    if (reeling && r.tension > 0.74) {
      this.creakTimer -= dt;
      if (this.creakTimer <= 0) {
        if (ctx) this.playCreak();
        this.debug.counts.creaks = (this.debug.counts.creaks ?? 0) + 1;
        this.creakTimer = 0.5 + Math.random() * 0.45;
      }
    } else {
      this.creakTimer = Math.min(this.creakTimer, 0.3);
    }
  }

  // ------------------------------------------------------------ synth helpers

  private tone(t: number, dur: number, freq: number, gain: number, opts: ToneOpts = {}): void {
    const ctx = this.ctx;
    const out = this.sfx;
    if (!ctx || !out || gain <= 0.00001) return;
    const attack = Math.min(opts.attack ?? 0.004, dur * 0.6);
    const end = Math.max(dur, attack + 0.02);
    const holdAt = Math.min(end - 0.005, attack + (opts.hold ?? Math.min(0.08, dur * 0.3)));
    const osc = ctx.createOscillator();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(20, freq), t);
    if (opts.f1 !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.setValueAtTime(gain, Math.max(t + attack + 0.001, holdAt));
    g.gain.exponentialRampToValueAtTime(0.0001, t + end);
    if (opts.lp !== undefined) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = opts.lp;
      f.Q.value = opts.q ?? 0.7;
      osc.connect(f).connect(g).connect(out);
    } else {
      osc.connect(g).connect(out);
    }
    osc.start(t);
    osc.stop(t + end + 0.04);
  }

  private noiseBurst(t: number, dur: number, gain: number, opts: NoiseOpts): void {
    const ctx = this.ctx;
    const out = this.sfx;
    const buf = opts.brown ? this.brown : this.white;
    if (!ctx || !out || !buf || gain <= 0.00001) return;
    const attack = Math.min(opts.attack ?? 0.004, dur * 0.8);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const off = Math.random() * Math.max(0, buf.duration - dur - 0.04);
    src.start(t, off, dur + 0.03);
    const flt = ctx.createBiquadFilter();
    flt.type = opts.type ?? 'bandpass';
    flt.frequency.setValueAtTime(Math.max(20, opts.f), t);
    flt.Q.value = opts.q ?? 0.9;
    if (opts.f1 !== undefined) flt.frequency.exponentialRampToValueAtTime(Math.max(20, opts.f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt).connect(g).connect(out);
  }

  private swell(t: number, dur: number, peakAt: number, gain: number, opts: SwellOpts): void {
    const ctx = this.ctx;
    const out = this.sfx;
    const buf = opts.brown ? this.brown : this.white;
    if (!ctx || !out || !buf || gain <= 0.00001) return;
    const peak = Math.max(0.02, Math.min(dur - 0.05, peakAt));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const off = Math.random() * Math.max(0, buf.duration - dur - 0.04);
    src.start(t, off, dur + 0.03);
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(Math.max(20, opts.f), t);
    flt.Q.value = opts.q ?? 1.2;
    if (opts.f1 !== undefined) flt.frequency.exponentialRampToValueAtTime(Math.max(20, opts.f1), t + peak);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + peak);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt).connect(g).connect(out);
  }

  /** Warm wooden mallet: sine body, 2x/4x partials, tiny stick noise. */
  private marimba(freq: number, t: number, dur: number, gain: number): void {
    this.tone(t, dur, freq, gain, { type: 'sine', attack: 0.004, hold: Math.min(0.035, dur * 0.25) });
    this.tone(t, Math.min(dur * 0.5, 0.22), freq * 2, gain * 0.11, { type: 'triangle', attack: 0.002, hold: 0.012 });
    this.tone(t, Math.min(dur * 0.4, 0.16), freq * 4, gain * 0.13, { type: 'sine', attack: 0.002, hold: 0.008 });
    this.noiseBurst(t, 0.018, gain * 0.2, { type: 'bandpass', f: Math.min(5200, freq * 2.4), q: 1.4, attack: 0.001 });
  }

  /** Water glass / small bell: inharmonic sine partials, soft attack. */
  private glass(freq: number, t: number, dur: number, gain: number): void {
    this.tone(t, dur, freq, gain, { type: 'sine', attack: 0.006, hold: Math.min(0.03, dur * 0.2) });
    this.tone(t, dur * 0.6, freq * 2.76, gain * 0.12, { type: 'sine', attack: 0.004, hold: 0.02 });
    this.tone(t, dur * 0.42, freq * 5.4, gain * 0.035, { type: 'sine', attack: 0.003, hold: 0.012 });
  }

  /** Water droplet: quick rising chirp. */
  private bloop(t: number, gain: number, base = 520): void {
    this.tone(t, 0.09, base, gain, { type: 'sine', f1: base * 2.15, attack: 0.003, hold: 0.012 });
    this.tone(t, 0.05, base * 0.5, gain * 0.35, { type: 'sine', attack: 0.002, hold: 0.012 });
  }

  /** Bobber dipping under: low rounded thup plus a wet noise puff. */
  private tup(t: number, gain: number, pitch = 1): void {
    this.tone(t, 0.16, 190 * pitch, gain, { type: 'sine', f1: 92 * pitch, attack: 0.005, hold: 0.03 });
    this.tone(t, 0.12, 95 * pitch, gain * 0.5, { type: 'triangle', f1: 122 * pitch, attack: 0.004, hold: 0.02 });
    this.noiseBurst(t, 0.12, gain * 0.55, { type: 'lowpass', f: 950, q: 0.7, attack: 0.008 });
  }

  private shimmer(t: number, dur: number, gain: number, bright = 4200): void {
    this.swell(t, dur, dur * 0.25, gain, { f: bright, f1: bright * 1.35, q: 1.6 });
  }

  // ------------------------------------------------------------ one-shots

  private playAimStart(t: number): void {
    this.noiseBurst(t, 0.22, 0.045, { type: 'bandpass', f: 700, f1: 2200, q: 1.0, attack: 0.05 });
    this.glass(hz(76), t + 0.02, 0.3, 0.022);
  }

  private playSweetTick(t: number): void {
    this.glass(hz(84), t, 0.42, 0.032);
    this.glass(hz(88), t + 0.015, 0.3, 0.016);
  }

  private playSweetRipple(t: number): void {
    [84, 88, 91, 96].forEach((n, i) => {
      this.glass(hz(n), t + i * 0.055, 0.55 - i * 0.05, 0.055 - i * 0.008);
    });
    this.shimmer(t + 0.05, 0.5, 0.024, 4600);
    this.bloop(t + 0.16, 0.022, 900);
  }

  private playSweetLand(t: number): void {
    this.glass(hz(91), t, 0.45, 0.036);
    this.glass(hz(96), t + 0.06, 0.5, 0.026);
    this.bloop(t + 0.02, 0.022, 760);
  }

  private playDip(step: number, t: number): void {
    const s = Math.max(1, Math.min(5, step));
    this.tup(t, 0.07, 1 - (s - 1) * 0.035);
    // A small lake pad under the kalimba call, so the dip lands in C.
    this.tone(t, 0.55, hz(48), 0.04, { type: 'triangle', attack: 0.05, hold: 0.12, lp: 520 });
    this.tone(t, 0.5, hz(55), 0.026, { type: 'triangle', attack: 0.06, hold: 0.1, lp: 600 });
    const call = [67, 69, 72, 74, 76][s - 1];
    this.marimba(hz(call), t + 0.01, 0.34, 0.05);
  }

  private playReply(combo: number, full: boolean, t: number): void {
    const idx = Math.max(0, Math.min(3, combo - 1));
    this.bloop(t, 0.036, 540 + idx * 55);
    const ans = [76, 79, 81, 84][idx];
    this.marimba(hz(ans), t + 0.008, 0.38, 0.06);
    this.glass(hz(ans + 12), t + 0.01, 0.3, 0.018);
    if (full) this.playFull(t + 0.08);
  }

  private playFull(t: number): void {
    // C add9, held lightly under the replies. Rewards a full curiosity
    // combo without a slot-machine flourish.
    [60, 64, 67, 72].forEach((n, i) => {
      this.tone(t, 1.05, hz(n), 0.046 - i * 0.005, { type: 'triangle', attack: 0.025, hold: 0.3, lp: 1500 });
    });
    this.marimba(hz(84), t + 0.1, 0.5, 0.042);
    this.glass(hz(84), t + 0.1, 0.7, 0.04);
    this.glass(hz(91), t + 0.19, 0.65, 0.032);
    this.shimmer(t + 0.05, 0.75, 0.03, 4800);
  }

  private playHush(t: number): void {
    // Early tap: a damped breath, the sound of "pelan...". No buzzer.
    this.noiseBurst(t, 0.14, 0.03, { type: 'bandpass', f: 620, f1: 360, q: 0.8, attack: 0.025, brown: true });
    this.marimba(hz(55), t, 0.2, 0.038);
  }

  private playSettle(t: number): void {
    this.tup(t, 0.028, 0.82);
    this.marimba(hz(60), t + 0.01, 0.26, 0.03);
  }

  private playOmen(t: number): void {
    // Mitos: the lake holds its breath. A deep bowl, a long shimmer inhale,
    // and two glass notes that arrive just before the bite bell at 1.25 s.
    this.tone(t, 1.9, hz(36), 0.11, { type: 'sine', attack: 0.16, hold: 0.25 });
    this.tone(t, 1.7, hz(43), 0.06, { type: 'sine', attack: 0.2, hold: 0.2 });
    this.tone(t, 1.5, hz(48), 0.035, { type: 'triangle', attack: 0.18, hold: 0.2, lp: 700 });
    this.swell(t, 1.3, 1.1, 0.05, { f: 2400, f1: 4600, q: 1.4 });
    this.glass(hz(79), t + 0.5, 0.9, 0.032);
    this.glass(hz(84), t + 0.92, 0.8, 0.036);
  }

  private playHook(full: boolean, sweet: boolean, t: number): void {
    this.noiseBurst(t, 0.16, 0.045, { type: 'bandpass', f: 600, f1: 2500, q: 1.2, attack: 0.02 });
    this.tone(t, 0.55, hz(60), 0.045, { type: 'triangle', attack: 0.015, hold: 0.12, lp: 1200 });
    this.tone(t, 0.55, hz(67), 0.032, { type: 'triangle', attack: 0.018, hold: 0.12, lp: 1200 });
    if (full) this.glass(hz(76), t + 0.03, 0.4, 0.03);
    if (sweet) this.glass(hz(79), t + 0.05, 0.4, 0.026);
  }

  private playSurge(kind: SurgeKind, t: number): void {
    const big = kind === 'reserve' ? 1.3 : kind === 'jump' ? 1.15 : kind === 'counter' ? 0.85 : 1;
    this.noiseBurst(t, 0.30, 0.06 * big, { type: 'bandpass', f: 1500, f1: 520, q: 0.8, attack: 0.012 });
    this.noiseBurst(t + 0.03, 0.26, 0.032 * big, { type: 'lowpass', f: 420, f1: 900, q: 0.7, attack: 0.04, brown: true });
    this.tone(t, 0.16, 128, 0.055 * big, { type: 'sine', f1: 78, attack: 0.004, hold: 0.03 });
    if (kind === 'jump' || kind === 'reserve') this.bloop(t + 0.12, 0.028, 420);
  }

  private playPhase(phase: 'tired' | 'spent', t: number): void {
    if (phase === 'tired') {
      this.marimba(hz(67), t, 0.36, 0.05);
      this.marimba(hz(64), t + 0.15, 0.42, 0.042);
      this.swell(t, 0.45, 0.18, 0.016, { f: 1400, f1: 700, q: 0.8 });
    } else {
      this.marimba(hz(64), t, 0.4, 0.042);
      this.marimba(hz(60), t + 0.17, 0.5, 0.04);
      this.tone(t + 0.17, 0.5, hz(48), 0.024, { type: 'triangle', attack: 0.05, hold: 0.12, lp: 600 });
      this.swell(t, 0.55, 0.22, 0.016, { f: 1100, f1: 520, q: 0.8 });
    }
  }

  private playLetGo(t: number): void {
    this.noiseBurst(t, 0.2, 0.028, { type: 'bandpass', f: 800, f1: 420, q: 0.7, attack: 0.03, brown: true });
    [67, 64, 62].forEach((n, i) => this.marimba(hz(n), t + i * 0.11, 0.36, 0.036));
  }

  private playCoda(kind: CodaKind, t: number): void {
    switch (kind) {
      case 'sweet':
        [84, 88, 91, 96].forEach((n, i) => {
          this.glass(hz(n), t + i * 0.055, 0.6 - i * 0.04, 0.046 - i * 0.005);
        });
        this.shimmer(t + 0.04, 0.5, 0.022, 4700);
        break;
      case 'goda':
        [76, 79, 81, 79].forEach((n, i) => {
          this.marimba(hz(n), t + i * 0.11, i === 3 ? 0.55 : 0.34, 0.052);
        });
        this.glass(hz(84), t + 0.34, 0.5, 0.03);
        break;
      case 'big':
        [48, 55, 60, 67].forEach((n, i) => {
          this.marimba(hz(n), t + i * 0.11, i === 3 ? 0.6 : 0.4, 0.065 - i * 0.004);
        });
        this.tone(t, 0.7, hz(36), 0.05, { type: 'sine', attack: 0.02, hold: 0.16 });
        this.tone(t, 0.25, 120, 0.05, { type: 'sine', f1: 70, attack: 0.006, hold: 0.05 });
        break;
      case 'rain':
        this.glass(hz(79), t, 0.55, 0.04);
        this.glass(hz(84), t + 0.14, 0.6, 0.036);
        this.bloop(t + 0.22, 0.026, 680);
        this.shimmer(t, 0.7, 0.024, 3800);
        break;
      case 'legend':
        [72, 76, 79, 84, 88].forEach((n, i) => {
          this.glass(hz(n), t + i * 0.075, 0.75 - i * 0.05, 0.046 - i * 0.004);
        });
        this.shimmer(t + 0.05, 0.85, 0.028, 5000);
        break;
      case 'small':
        this.marimba(hz(79), t, 0.32, 0.046);
        this.marimba(hz(84), t + 0.1, 0.45, 0.042);
        this.glass(hz(96), t + 0.16, 0.4, 0.022);
        break;
      default:
        [69, 72, 74, 76].forEach((n, i) => {
          this.marimba(hz(n), t + i * 0.095, i === 3 ? 0.5 : 0.32, 0.048);
        });
        this.glass(hz(79), t + 0.28, 0.45, 0.026);
    }
  }

  private playTick(tension: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const at = ctx.currentTime + 0.008;
    this.noiseBurst(at, 0.014, 0.014, { type: 'bandpass', f: 3200, q: 2.2, attack: 0.001 });
    this.tone(at, 0.018, 900 + tension * 140, 0.007, { type: 'triangle', f1: 720, attack: 0.001, hold: 0.006 });
  }

  private playCreak(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const at = ctx.currentTime + 0.01;
    this.tone(at, 0.17, 98, 0.02, { type: 'triangle', f1: 72, attack: 0.03, hold: 0.07 });
    this.noiseBurst(at, 0.18, 0.01, { type: 'bandpass', f: 430, q: 1.2, attack: 0.05 });
  }
}
