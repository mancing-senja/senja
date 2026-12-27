/** Music for Senja.
 *
 *  Four small, composed themes live here — one per district mood — all
 *  synthesised from oscillators and noise so no audio files ship with the
 *  game. Each theme is a real tune: chords, a hand-written melody, a bass
 *  line, a broken-chord arpeggio, and a percussion pattern kept in a compact
 *  text notation (`E5/2 G5/2` = E5 for two eighth notes). The scheduler walks
 *  the patterns on the audio clock, never on requestAnimationFrame.
 *
 *  The arrangement follows the world: sunrise opens the filters and brings
 *  the drums in, dusk is the fullest arrangement (this is a game called
 *  Senja, after all), rain muffles the highs and thins the percussion, and
 *  night strips the kit back to pad, bass and a few soft notes. District
 *  changes are a genuine two-band crossfade: the old theme keeps playing
 *  while its bus fades out and the new one fades in over it.
 *
 *  Everything is deterministic apart from a few milliseconds of timing
 *  jitter on the melodic voices, so the same evening sounds the same every
 *  time you walk down to the pier. */

export type Mood = 'pastoral' | 'medieval' | 'cyber' | 'fantasy';

const LOOKAHEAD_MS = 100;
const SCHEDULE_AHEAD = 0.65;
const CROSSFADE = 1.8;

// ---------------------------------------------------------------- notation

type Quality =
  | 'maj' | 'maj7' | 'm' | 'm7' | '7' | '6' | '7sus4'
  | 'sus2' | 'sus4' | '5' | 'm9' | 'add9';

const QUALITIES: Record<Quality, number[]> = {
  maj: [0, 4, 7],
  maj7: [0, 4, 7, 11],
  m: [0, 3, 7],
  m7: [0, 3, 7, 10],
  '7': [0, 4, 7, 10],
  '6': [0, 4, 7, 9],
  '7sus4': [0, 5, 7, 10],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  '5': [0, 7, 12],
  m9: [0, 3, 7, 10, 14],
  add9: [0, 4, 7, 14],
};

interface Chord {
  /** Bass root, MIDI note (C4 = 60). */
  root: number;
  /** Closed voicing, MIDI notes, root first. */
  tones: number[];
  /** Semitones to the chord's characteristic third/sus tone. */
  third: number;
}

const NOTE_SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function midi(name: string): number {
  const m = /^([A-G])(#?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`bad note: ${name}`);
  const oct = Number(m[3]);
  return (oct + 1) * 12 + NOTE_SEMI[m[1]] + (m[2] ? 1 : 0);
}

function mtof(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}

function ch(rootName: string, q: Quality): Chord {
  const root = midi(rootName);
  const intervals = QUALITIES[q];
  return {
    root,
    tones: intervals.map((i) => root + i),
    third: intervals[1] ?? 7,
  };
}

/** One melodic note on the sixteenth-note grid. Lengths in the source are
 *  written in eighth notes because that is the unit a person counts. */
interface NoteEv {
  step: number;
  midi: number;
  len: number;
  vel: number;
}

/** Parses one bar: `E5/2 G5/1 r/1 ...` — note names (or `r` for a rest)
 *  followed by a length in eighth notes. A bar should total eight eighths. */
function parseBar(src: string | null | undefined): NoteEv[] {
  if (!src) return [];
  const out: NoteEv[] = [];
  let cursor = 0;
  for (const tok of src.trim().split(/\s+/)) {
    if (!tok) continue;
    const [name, lenStr] = tok.split('/');
    const eighths = Number(lenStr ?? 1);
    if (!Number.isFinite(eighths) || eighths <= 0) throw new Error(`bad length: ${tok}`);
    const len = Math.round(eighths * 2);
    if (name !== 'r' && name !== '-') {
      out.push({ step: cursor, midi: midi(name), len, vel: 1 });
    }
    cursor += len;
  }
  return out;
}

type BassTone = 'r' | '3' | '5' | '8';
interface BassStep {
  /** Sixteenth-note offset inside the bar. */
  s: number;
  tone: BassTone;
  /** Length in sixteenth notes. */
  d: number;
  v: number;
}

function bassPitch(c: Chord, tone: BassTone): number {
  switch (tone) {
    case 'r': return c.root;
    case '3': return c.root + c.third;
    case '5': return c.root + 7;
    case '8': return c.root + 12;
  }
}

/** Extends the chord up two octaves so an arpeggio index can climb without
 *  needing a second chord table. */
function arpPitch(c: Chord, idx: number): number {
  const n = c.tones.length;
  const i = ((idx % n) + n) % n;
  const oct = Math.floor(idx / n);
  return c.tones[i] + 24 + oct * 12;
}

/** 16-step drum pattern: `x` full, `o` medium, `-` ghost, `.` rest. */
function p16(src: string): number[] {
  const map: Record<string, number> = { X: 1, x: 0.85, o: 0.55, '-': 0.32, '.': 0 };
  const out = new Array<number>(16).fill(0);
  for (let i = 0; i < Math.min(16, src.length); i++) out[i] = map[src[i]] ?? 0;
  return out;
}

// ---------------------------------------------------------------- themes

type VoiceInst = 'kalimba' | 'harp' | 'lute' | 'flute' | 'pulse' | 'bell';
type PadInst = 'warm' | 'strings' | 'saw' | 'glass';
type BassInst = 'tri' | 'saw' | 'soft';
type DrumKit = 'soft' | 'frame' | 'electro';

interface Perc {
  kick?: number[];
  snare?: number[];
  hat?: number[];
  shaker?: number[];
  rim?: number[];
}

interface Theme {
  bpm: number;
  bars: number;
  /** Base cutoff of the theme's tone filter, Hz. */
  tone: number;
  /** Reverb send as a fraction of the dry signal. */
  wet: number;
  chords: Chord[];
  melody: string[];
  counter?: (string | null)[];
  lead: VoiceInst;
  counterInst?: VoiceInst;
  arpInst: VoiceInst;
  padInst: PadInst;
  bassInst: BassInst;
  leadGain: number;
  counterGain: number;
  arpGain: number;
  padGain: number;
  bassGain: number;
  drumGain: number;
  kit: DrumKit;
  arp: number[];
  arpDiv: 8 | 16;
  bass: BassStep[];
  perc?: Perc;
  /** Dotted-eighth echo on the lead, for the neon side of the lake. */
  echo?: boolean;
}

const A2 = 'A2', C3 = 'C3', D2 = 'D2', E2 = 'E2', F2 = 'F2', G2 = 'G2';

// --- Pastoral: "Kolam Sore", 24 bars at 72 BPM = 80 seconds a lap.
// A sings the main motif, B opens it up over Am/Em, A' returns with a
// second flute line underneath. Progression leans on maj7 and 6 chords so
// it never quite lands, which is the point of an evening off.
const PASTORAL: Theme = {
  bpm: 72,
  bars: 24,
  tone: 5200,
  wet: 0.24,
  chords: [
    ch(C3, 'maj7'), ch(A2, 'm7'), ch(F2, 'maj7'), ch(G2, '6'),
    ch(C3, 'maj7'), ch(E2, 'm7'), ch(F2, 'maj7'), ch(G2, '7sus4'),
    ch(A2, 'm7'), ch(E2, 'm7'), ch(F2, 'maj7'), ch(C3, 'maj7'),
    ch(A2, 'm7'), ch(D2, 'm7'), ch(F2, 'maj7'), ch(G2, '7'),
    ch(C3, 'maj7'), ch(A2, 'm7'), ch(F2, 'maj7'), ch(G2, '6'),
    ch(C3, 'maj7'), ch(E2, 'm7'), ch(F2, 'maj7'), ch(G2, '7sus4'),
  ],
  melody: [
    'E5/2 G5/2 B5/1 A5/1 G5/2',
    'E5/2 G5/2 A5/2 G5/1 E5/1',
    'F5/2 A5/2 C6/2 A5/1 F5/1',
    'D5/2 G5/2 B5/2 A5/1 G5/1',
    'E5/1 G5/1 B5/2 A5/1 G5/1 E5/2',
    'D5/2 G5/2 B5/1 G5/1 E5/2',
    'F5/1 A5/1 C6/2 A5/1 G5/1 F5/2',
    'D5/1 G5/1 C6/2 B5/1 A5/1 G5/2',
    'A4/2 C5/2 E5/2 D5/1 C5/1',
    'B4/2 D5/2 G5/2 E5/1 D5/1',
    'C5/2 F5/2 A5/2 G5/1 F5/1',
    'E5/2 G5/2 C6/1 B5/1 G5/2',
    'A5/1 G5/1 E5/2 C5/1 E5/1 A5/2',
    'F5/2 A5/2 D6/1 C6/1 A5/2',
    'A5/1 G5/1 F5/2 E5/1 F5/1 A5/2',
    'D5/2 G5/2 B5/1 A5/1 G5/2',
    'E5/1 G5/1 B5/2 A5/1 G5/1 B5/2',
    'C5/1 E5/1 G5/2 A5/1 G5/1 E5/2',
    'F5/1 A5/1 C6/2 A5/1 G5/1 F5/2',
    'D5/1 G5/1 B5/2 A5/1 G5/1 D5/2',
    'E5/2 G5/1 B5/1 A5/1 G5/1 E5/2',
    'D5/2 G5/2 B5/1 A5/1 G5/2',
    'A5/1 C6/1 A5/1 G5/1 F5/2 E5/1 F5/1',
    'D5/2 G5/2 C6/2 r/2',
  ],
  counter: [
    null, null, null, null, null, null, null, null,
    'E4/8', 'D4/8', 'A4/4 C5/4', 'G4/8',
    'C5/4 E5/4', 'D4/8', 'A4/4 C5/4', 'B4/4 D5/4',
    'G4/8', 'E4/8', 'A4/8', 'G4/8',
    'E4/4 G4/4', 'G4/8', 'A4/4 F4/4', 'D5/4 G4/4',
  ],
  lead: 'kalimba',
  counterInst: 'flute',
  arpInst: 'kalimba',
  padInst: 'warm',
  bassInst: 'tri',
  leadGain: 0.088,
  counterGain: 0.038,
  arpGain: 0.03,
  padGain: 0.05,
  bassGain: 0.105,
  drumGain: 0.85,
  kit: 'soft',
  arp: [0, -1, 1, 2, -1, 3, -1, 2],
  arpDiv: 8,
  bass: [
    { s: 0, tone: 'r', d: 6, v: 1 },
    { s: 6, tone: '5', d: 2, v: 0.66 },
    { s: 8, tone: 'r', d: 4, v: 0.82 },
    { s: 12, tone: '5', d: 2, v: 0.6 },
    { s: 14, tone: '3', d: 2, v: 0.5 },
  ],
  perc: {
    kick: p16('x.......o.......'),
    snare: p16('....x.......x...'),
    shaker: p16('o.x.o.x.o.x.o.x.'),
    rim: p16('..o.........o...'),
  },
};

// --- Medieval: "Benteng Lama", 16 bars at 66 BPM = 58 seconds.
// A dorian with open-fifth chords and a drone-like pad. The lute melody
// circles A and E; the B half brightens through F and D before coming home.
const MEDIEVAL: Theme = {
  bpm: 66,
  bars: 16,
  tone: 4200,
  wet: 0.2,
  chords: [
    ch(A2, '5'), ch(G2, '5'), ch(A2, '5'), ch(E2, '5'),
    ch(F2, 'maj'), ch(C3, 'maj'), ch(G2, 'maj'), ch(A2, '5'),
    ch(D2, '5'), ch(F2, 'maj'), ch(C3, 'maj'), ch(G2, 'maj'),
    ch(A2, '5'), ch(F2, 'maj'), ch(G2, 'maj'), ch(A2, '5'),
  ],
  melody: [
    'A4/2 C5/2 E5/2 D5/1 C5/1',
    'B4/2 D5/2 G5/2 E5/2',
    'A4/1 C5/1 E5/2 A5/2 G5/1 E5/1',
    'B4/2 E5/2 G5/2 E5/2',
    'A4/2 C5/2 F5/2 E5/2',
    'G4/2 C5/2 E5/2 D5/2',
    'D5/2 G5/2 B5/2 A5/2',
    'A5/2 E5/2 C5/2 A4/2',
    'D5/2 F#5/2 A5/2 F#5/2',
    'C5/2 F5/2 A5/2 F5/2',
    'E5/2 G5/2 C6/2 B5/2',
    'D5/2 G5/2 B5/2 A5/2',
    'A4/2 C5/2 E5/2 A5/2',
    'C5/2 F5/2 E5/2 C5/2',
    'D5/2 B4/2 D5/2 G5/2',
    'A5/2 E5/2 C5/2 r/2',
  ],
  counter: [
    null, null, null, null, null, null, null, null,
    'D4/8', 'F4/8', 'E4/8', 'D4/8',
    'E4/8', 'F4/8', 'G4/8', 'E4/8',
  ],
  lead: 'lute',
  counterInst: 'flute',
  arpInst: 'lute',
  padInst: 'strings',
  bassInst: 'tri',
  leadGain: 0.095,
  counterGain: 0.036,
  arpGain: 0.028,
  padGain: 0.034,
  bassGain: 0.115,
  drumGain: 0.9,
  kit: 'frame',
  arp: [0, -1, -1, 1, -1, -1, 2, -1],
  arpDiv: 8,
  bass: [
    { s: 0, tone: 'r', d: 6, v: 1 },
    { s: 8, tone: '5', d: 4, v: 0.78 },
    { s: 12, tone: 'r', d: 4, v: 0.66 },
  ],
  perc: {
    kick: p16('x...o...x...o...'),
    rim: p16('....x.......x...'),
    shaker: p16('..o...o...o...o.'),
  },
};

// --- Cyber: "Dermaga Neon", 24 bars at 84 BPM = 68.5 seconds.
// Minor synth-pop with a driving saw bass, a pulse-wave lead with a dotted
// delay, and a 16th-note chip arpeggio. A, B, then A with a higher answer.
const CYBER: Theme = {
  bpm: 84,
  bars: 24,
  tone: 3800,
  wet: 0.15,
  chords: [
    ch(A2, 'm7'), ch(F2, 'maj7'), ch(C3, 'maj7'), ch(G2, '6'),
    ch(A2, 'm7'), ch(F2, 'maj7'), ch(D2, 'm7'), ch(E2, 'm7'),
    ch(F2, 'maj7'), ch(G2, '6'), ch(A2, 'm7'), ch(A2, 'm7'),
    ch(F2, 'maj7'), ch(G2, '6'), ch(D2, 'm7'), ch(E2, 'm7'),
    ch(A2, 'm7'), ch(F2, 'maj7'), ch(C3, 'maj7'), ch(G2, '6'),
    ch(A2, 'm7'), ch(F2, 'maj7'), ch(D2, 'm7'), ch(E2, 'm7'),
  ],
  melody: [
    'A4/2 C5/2 E5/2 D5/1 C5/1',
    'F4/2 A4/2 C5/2 E5/1 D5/1',
    'E5/2 G5/2 C6/1 B5/1 G5/2',
    'D5/2 G5/2 B5/2 A5/1 G5/1',
    'A5/1 G5/1 E5/2 C5/2 D5/1 E5/1',
    'F5/2 E5/1 C5/1 A4/2 C5/2',
    'D5/2 F5/2 A5/2 G5/1 F5/1',
    'E5/2 G5/2 B5/1 A5/1 G5/2',
    'F5/2 A5/2 C6/2 A5/2',
    'G5/2 B5/2 D6/2 B5/2',
    'E5/2 A5/2 C6/2 B5/1 A5/1',
    'A5/2 E5/2 C5/2 D5/1 E5/1',
    'F5/2 A5/2 C6/2 D6/2',
    'D6/2 B5/2 G5/2 A5/2',
    'F5/2 A5/2 D6/1 C6/1 A5/2',
    'B5/2 G5/2 E5/2 r/2',
    'A4/2 E5/2 A5/2 G5/1 E5/1',
    'F4/2 C5/2 F5/2 E5/1 C5/1',
    'E5/2 G5/2 C6/2 B5/1 G5/1',
    'D5/2 G5/2 B5/2 D6/1 B5/1',
    'A5/2 C6/2 B5/1 A5/1 E5/2',
    'F5/2 A5/2 C6/2 A5/2',
    'D5/2 F5/2 A5/2 D6/2',
    'E5/2 B5/2 G5/2 E5/2',
  ],
  lead: 'pulse',
  arpInst: 'pulse',
  padInst: 'saw',
  bassInst: 'saw',
  leadGain: 0.075,
  counterGain: 0,
  arpGain: 0.025,
  padGain: 0.032,
  bassGain: 0.11,
  drumGain: 0.85,
  kit: 'electro',
  echo: true,
  arp: [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 3, 2],
  arpDiv: 16,
  bass: [
    { s: 0, tone: 'r', d: 2, v: 1 },
    { s: 2, tone: 'r', d: 2, v: 0.6 },
    { s: 4, tone: '8', d: 2, v: 0.8 },
    { s: 6, tone: 'r', d: 2, v: 0.6 },
    { s: 8, tone: 'r', d: 2, v: 0.95 },
    { s: 10, tone: 'r', d: 2, v: 0.6 },
    { s: 12, tone: '8', d: 2, v: 0.8 },
    { s: 14, tone: '5', d: 2, v: 0.68 },
  ],
  perc: {
    kick: p16('x...x...x...x...'),
    snare: p16('....x.......x...'),
    hat: p16('.o.o.o.o.o.o.o.o'),
  },
};

// --- Fantasy: "Rimbun Cahaya", 16 bars at 60 BPM = 64 seconds.
// F lydian colour (the B natural over F), harp arpeggios, a breathy flute
// and a glass pad. No drums: the space is the instrument.
const FANTASY: Theme = {
  bpm: 60,
  bars: 16,
  tone: 6000,
  wet: 0.42,
  chords: [
    ch(F2, 'maj7'), ch(A2, 'm7'), ch(G2, 'sus2'), ch(C3, 'maj7'),
    ch(F2, 'maj7'), ch(A2, 'm7'), ch(D2, 'm7'), ch(G2, 'sus4'),
    ch(A2, 'm7'), ch(E2, 'm7'), ch(F2, 'maj7'), ch(C3, 'maj7'),
    ch(D2, 'm7'), ch(A2, 'm7'), ch(F2, 'maj7'), ch(G2, 'sus4'),
  ],
  melody: [
    'A4/2 C5/2 E5/2 A5/2',
    'A5/1 G5/1 E5/2 C5/2 E5/2',
    'D5/2 G5/2 A5/2 G5/1 A5/1',
    'E5/2 G5/2 B5/2 G5/2',
    'C5/2 E5/2 A5/2 G5/2',
    'E5/2 A5/2 C6/2 B5/1 A5/1',
    'D5/2 F5/2 A5/2 C6/2',
    'D5/2 G5/2 C6/2 r/2',
    'E5/2 A5/2 B5/1 A5/1 E5/2',
    'B4/2 E5/2 G5/2 B5/2',
    'A5/2 G5/1 F5/1 E5/2 C5/2',
    'G5/2 E5/2 C5/2 E5/2',
    'F5/2 A5/2 D6/2 C6/1 A5/1',
    'A5/2 E5/2 C5/2 E5/2',
    'F5/2 A5/2 C6/2 A5/2',
    'G5/2 D5/2 C5/2 r/2',
  ],
  counter: [
    null, null, null, null, null, null, null, null,
    'C6/4 r/4', 'B5/4 r/4', 'A5/4 r/4', 'G5/4 r/4',
    'A5/4 r/4', 'E5/4 r/4', 'C6/4 r/4', 'D6/4 r/4',
  ],
  lead: 'flute',
  counterInst: 'bell',
  arpInst: 'harp',
  padInst: 'glass',
  bassInst: 'soft',
  leadGain: 0.072,
  counterGain: 0.03,
  arpGain: 0.03,
  padGain: 0.046,
  bassGain: 0.095,
  drumGain: 0,
  kit: 'soft',
  arp: [0, -1, 1, -1, 2, -1, 3, -1, 4, -1, 3, -1, 2, -1, 1, -1],
  arpDiv: 16,
  bass: [
    { s: 0, tone: 'r', d: 10, v: 1 },
    { s: 10, tone: '5', d: 2, v: 0.5 },
    { s: 12, tone: 'r', d: 4, v: 0.66 },
  ],
};

export const THEMES: Record<Mood, Theme> = {
  pastoral: PASTORAL,
  medieval: MEDIEVAL,
  cyber: CYBER,
  fantasy: FANTASY,
};

interface ParsedTheme {
  melody: NoteEv[][];
  counter: NoteEv[][];
}

const PARSED: Record<Mood, ParsedTheme> = {
  pastoral: parseTheme(PASTORAL),
  medieval: parseTheme(MEDIEVAL),
  cyber: parseTheme(CYBER),
  fantasy: parseTheme(FANTASY),
};

function parseTheme(t: Theme): ParsedTheme {
  return {
    melody: t.melody.map(parseBar),
    counter: (t.counter ?? []).map(parseBar),
  };
}

// ---------------------------------------------------------------- arrangement

interface Arrangement {
  bpm: number;
  lead: number;
  counter: number;
  arp: number;
  pad: number;
  bass: number;
  drums: number;
  tone: number;
}

function arrangementFor(label: string, night: number, rain: number): Arrangement {
  let a: Arrangement;
  switch (label) {
    case 'subuh':
      a = { bpm: 1.04, lead: 0.85, counter: 0.8, arp: 0.72, pad: 1.05, bass: 0.95, drums: 0.45, tone: 1.0 };
      break;
    case 'pagi':
      a = { bpm: 1.05, lead: 1.0, counter: 0.9, arp: 0.95, pad: 0.95, bass: 1.0, drums: 0.85, tone: 1.05 };
      break;
    case 'siang':
      a = { bpm: 1.0, lead: 0.95, counter: 0.85, arp: 0.9, pad: 0.9, bass: 0.95, drums: 0.9, tone: 1.0 };
      break;
    case 'sore':
      a = { bpm: 0.98, lead: 1.0, counter: 1.0, arp: 0.95, pad: 1.0, bass: 1.0, drums: 0.95, tone: 0.98 };
      break;
    case 'senja':
      a = { bpm: 0.96, lead: 1.05, counter: 1.0, arp: 1.0, pad: 1.05, bass: 1.0, drums: 0.9, tone: 0.95 };
      break;
    case 'magrib':
      a = { bpm: 0.93, lead: 0.9, counter: 0.9, arp: 0.75, pad: 1.05, bass: 1.0, drums: 0.5, tone: 0.86 };
      break;
    case 'malam':
      a = { bpm: 0.88, lead: 0.72, counter: 0.7, arp: 0.5, pad: 1.1, bass: 0.95, drums: 0.0, tone: 0.72 };
      break;
    case 'dini hari':
      a = { bpm: 0.86, lead: 0.62, counter: 0.6, arp: 0.42, pad: 1.1, bass: 0.9, drums: 0.0, tone: 0.66 };
      break;
    default:
      a = { bpm: 1.0, lead: 0.95, counter: 0.85, arp: 0.9, pad: 0.95, bass: 0.95, drums: 0.85, tone: 1.0 };
  }
  if (rain > 0.01) {
    const r = Math.min(1, rain);
    a.bpm *= 1 - 0.02 * r;
    a.lead *= 1 - 0.15 * r;
    a.counter *= 1 - 0.1 * r;
    a.arp *= 1 - 0.25 * r;
    a.drums *= 1 - 0.35 * r;
    a.tone *= 1 - 0.28 * r;
  }
  // The lighting label changes in eight steps; night itself is continuous.
  // Letting it bend the tone slightly keeps dusk and dawn from snapping.
  a.tone *= 1 - 0.18 * Math.max(0, Math.min(1, night));
  return a;
}

// ---------------------------------------------------------------- synthesis helpers

const pulseWaves = new WeakMap<BaseAudioContext, Map<number, PeriodicWave>>();

/** Pulse-wave timbre (the 8-bit lead/bass staple). A PeriodicWave lets us
 *  get 25% and 12.5% duty cycles out of a single oscillator. */
function pulseWave(ctx: BaseAudioContext, duty: number): PeriodicWave {
  let bank = pulseWaves.get(ctx);
  if (!bank) { bank = new Map(); pulseWaves.set(ctx, bank); }
  const cached = bank.get(duty);
  if (cached) return cached;
  const n = 40;
  const real = new Float32Array(n);
  const imag = new Float32Array(n);
  for (let k = 1; k < n; k++) {
    const a = 2 * Math.PI * k * duty;
    real[k] = (2 * Math.sin(a)) / (Math.PI * k);
    imag[k] = (2 * (1 - Math.cos(a))) / (Math.PI * k);
  }
  const wave = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  bank.set(duty, wave);
  return wave;
}

/** Freezes a parameter at its current value before a new ramp. Without this,
 *  cancelScheduledValues during a fade snaps back to the pre-ramp value. */
function holdParam(param: AudioParam, now: number): void {
  if (typeof param.cancelAndHoldAtTime === 'function') {
    param.cancelAndHoldAtTime(now);
  } else {
    const v = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(v, now);
  }
}

function makeWhite(ctx: BaseAudioContext, seconds = 1.5): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function impulse(ctx: BaseAudioContext, seconds: number, decay: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
  }
  return buf;
}

// ---------------------------------------------------------------- one mood band

/** A single mood's band: tone filter, fade gain, and a sequencer that keeps
 *  time for that mood alone. Two of these overlap during a crossfade so the
 *  music never cuts. */
class MoodPlayer {
  private input: GainNode;
  private tone: BiquadFilterNode;
  private fade: GainNode;
  private step = 0;
  private nextTime: number;
  private stopping = false;
  private stopAt = Infinity;
  dead = false;

  constructor(
    private ctx: AudioContext,
    private mood: Mood,
    destination: AudioNode,
    reverbIn: AudioNode,
    private white: AudioBuffer,
    initial: Arrangement,
  ) {
    const theme = THEMES[mood];
    this.input = ctx.createGain();
    this.input.gain.value = 1;
    this.tone = ctx.createBiquadFilter();
    this.tone.type = 'lowpass';
    this.tone.Q.value = 0.45;
    this.tone.frequency.value = Math.max(300, theme.tone * initial.tone);
    this.fade = ctx.createGain();
    this.fade.gain.value = 0.0001;
    this.input.connect(this.tone).connect(this.fade).connect(destination);
    const wet = ctx.createGain();
    wet.gain.value = theme.wet;
    this.fade.connect(wet).connect(reverbIn);

    const now = ctx.currentTime;
    this.fade.gain.cancelScheduledValues(now);
    this.fade.gain.setValueAtTime(0.0001, now);
    this.fade.gain.linearRampToValueAtTime(1, now + CROSSFADE);
    this.nextTime = now + 0.06;
  }

  /** Fades the band out and stops scheduling new notes. */
  stop(now: number): void {
    if (this.stopping) return;
    this.stopping = true;
    this.stopAt = now + CROSSFADE;
    holdParam(this.fade.gain, now);
    this.fade.gain.linearRampToValueAtTime(0.0001, this.stopAt);
  }

  tick(now: number, arr: Arrangement): void {
    if (this.stopping && now >= this.stopAt) {
      this.dead = true;
      return;
    }
    const theme = THEMES[this.mood];
    this.tone.frequency.setTargetAtTime(
      Math.max(300, theme.tone * arr.tone), now, 0.5,
    );
    if (arr.bpm <= 0.1) return;
    const stepDur = 60 / (theme.bpm * arr.bpm) / 4;
    const horizon = Math.min(now + SCHEDULE_AHEAD, this.stopAt);
    while (this.nextTime < horizon) {
      this.scheduleStep(this.step, this.nextTime, arr, stepDur);
      this.nextTime += stepDur;
      this.step++;
    }
  }

  private scheduleStep(step: number, when: number, arr: Arrangement, stepDur: number): void {
    const theme = THEMES[this.mood];
    const parsed = PARSED[this.mood];
    const bar = Math.floor(step / 16) % theme.bars;
    const s = step % 16;
    const chord = theme.chords[bar];
    const jitter = (Math.random() - 0.5) * 0.008;

    if (s === 0) {
      const barDur = stepDur * 16;
      const padGain = theme.padGain * arr.pad;
      if (padGain > 0.001) {
        for (let i = 0; i < chord.tones.length; i++) {
          // Upper chord tones sit a touch lower so the pad stays warm.
          const weight = i === chord.tones.length - 1 ? 0.8 : 1;
          this.pad(theme.padInst, chord.tones[i], when, barDur, padGain * weight);
        }
      }
    }

    for (const b of theme.bass) {
      if (b.s !== s) continue;
      const gain = theme.bassGain * b.v * arr.bass;
      if (gain > 0.001) this.bass(theme.bassInst, bassPitch(chord, b.tone), when, stepDur * b.d, gain);
    }

    for (const n of parsed.melody[bar]) {
      if (n.step !== s) continue;
      const gain = theme.leadGain * n.vel * arr.lead;
      if (gain <= 0.001) continue;
      this.voice(theme.lead, n.midi, when + jitter, stepDur * n.len, gain);
      if (theme.echo) {
        // Dotted-eighth echo at a third of the level: enough to widen the
        // quay at night without smearing the tune.
        this.voice(theme.lead, n.midi, when + stepDur * 3 + jitter, stepDur * n.len, gain * 0.32);
      }
    }

    const counter = parsed.counter[bar];
    if (counter && theme.counterInst) {
      for (const n of counter) {
        if (n.step !== s) continue;
        const gain = theme.counterGain * n.vel * arr.counter;
        if (gain > 0.001) this.voice(theme.counterInst, n.midi, when + jitter, stepDur * n.len, gain);
      }
    }

    if (theme.arp.length) {
      const stride = theme.arpDiv === 16 ? 1 : 2;
      if (s % stride === 0) {
        const idx = theme.arp[Math.floor(step / stride) % theme.arp.length];
        if (idx >= 0) {
          const gain = theme.arpGain * arr.arp * (s % 4 === 0 ? 1 : 0.72);
          if (gain > 0.001) {
            const len = stepDur * (theme.arpDiv === 16 ? 1.4 : 2.4);
            this.voice(theme.arpInst, arpPitch(chord, idx), when + jitter, len, gain);
          }
        }
      }
    }

    const perc = theme.perc;
    const drums = arr.drums * theme.drumGain;
    if (perc && drums > 0.02) {
      const k = perc.kick?.[s] ?? 0;
      const sn = perc.snare?.[s] ?? 0;
      const h = perc.hat?.[s] ?? 0;
      const sh = perc.shaker?.[s] ?? 0;
      const r = perc.rim?.[s] ?? 0;
      if (k > 0) this.kick(when, k * 0.16 * drums, theme.kit);
      if (sn > 0) this.snare(when, sn * 0.05 * drums, theme.kit);
      if (h > 0) this.hat(when, h * 0.022 * drums);
      if (sh > 0) this.shaker(when, sh * 0.022 * drums);
      if (r > 0) this.rim(when, r * 0.032 * drums);
    }
  }

  // -------------------------------------------------------------- voices

  private noise(
    when: number, dur: number, gain: number, type: BiquadFilterType,
    f0: number, f1 = 0, q = 1, attack = 0.004,
  ): void {
    if (gain <= 0.00005) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.white;
    const maxOff = Math.max(0, this.white.duration - dur - 0.03);
    src.start(when, Math.random() * maxOff, dur + 0.03);
    const flt = this.ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.setValueAtTime(Math.max(20, f0), when);
    flt.Q.value = q;
    if (f1 > 0) flt.frequency.exponentialRampToValueAtTime(Math.max(20, f1), when + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(gain, when + Math.min(attack, dur * 0.5));
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(flt).connect(g).connect(this.input);
  }

  private osc(
    type: OscillatorType, f: number, when: number, stop: number,
    gain: number, dest: AudioNode, detune = 0,
  ): OscillatorNode {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.detune.value = detune;
    if (gain === 1) {
      o.connect(dest);
    } else {
      const g = this.ctx.createGain();
      g.gain.value = gain;
      o.connect(g).connect(dest);
    }
    o.start(when);
    o.stop(stop);
    return o;
  }

  private voice(inst: VoiceInst, note: number, when: number, dur: number, gain: number): void {
    const ctx = this.ctx;
    const f = mtof(note);
    const g = ctx.createGain();
    g.connect(this.input);
    const stopAt = (t: number, extra = 0.05): number => t + extra;

    if (inst === 'kalimba') {
      const ring = Math.max(0.45, Math.min(1.35, dur * 1.7));
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(gain, when + 0.006);
      g.gain.exponentialRampToValueAtTime(gain * 0.26, when + 0.17);
      g.gain.exponentialRampToValueAtTime(0.0001, when + ring);
      this.osc('triangle', f, when, stopAt(when, ring), 1, g);
      this.osc('sine', f * 2.004, when, stopAt(when, ring), 0.3, g);
      this.osc('sine', f * 3.99, when, stopAt(when, ring), 0.06, g);
      this.noise(when, 0.016, gain * 0.3, 'bandpass', 3200, 0, 1.3, 0.002);
    } else if (inst === 'harp') {
      const ring = Math.max(0.9, Math.min(2.2, dur * 2.2));
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(gain * 0.9, when + 0.01);
      g.gain.exponentialRampToValueAtTime(gain * 0.34, when + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, when + ring);
      this.osc('sine', f, when, stopAt(when, ring), 1, g);
      this.osc('triangle', f * 2.001, when, stopAt(when, ring), 0.24, g);
      this.osc('sine', f * 3, when, stopAt(when, ring), 0.08, g);
    } else if (inst === 'lute') {
      const ring = Math.max(0.42, Math.min(1.0, dur * 1.4));
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(gain, when + 0.004);
      g.gain.exponentialRampToValueAtTime(gain * 0.22, when + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, when + ring);
      this.osc('triangle', f, when, stopAt(when, ring), 1, g);
      const saw = ctx.createOscillator();
      saw.type = 'sawtooth';
      saw.frequency.value = f;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = Math.min(2400, f * 3.2);
      const sg = ctx.createGain();
      sg.gain.value = 0.24;
      saw.connect(lp).connect(sg).connect(g);
      saw.start(when);
      saw.stop(stopAt(when, ring));
      this.noise(when, 0.014, gain * 0.22, 'bandpass', 2400, 0, 1.2, 0.002);
    } else if (inst === 'flute') {
      const hold = Math.max(dur * 0.86, 0.22);
      const release = 0.22;
      const end = when + hold + release;
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(gain * 0.86, when + 0.07);
      g.gain.linearRampToValueAtTime(gain, when + Math.min(0.24, hold * 0.5));
      g.gain.setValueAtTime(gain * 0.92, when + hold);
      g.gain.linearRampToValueAtTime(0.0001, end);
      const o1 = this.osc('sine', f, when, stopAt(end), 1, g);
      const o2 = this.osc('triangle', f * 1.001, when, stopAt(end), 0.24, g);
      // A slow vibrato that eases in after the attack: enough to read as
      // breath, not so much that it sounds like a synthesised siren.
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 5.1;
      const lg = ctx.createGain();
      lg.gain.setValueAtTime(0, when);
      lg.gain.linearRampToValueAtTime(5.5, when + 0.24);
      lfo.connect(lg);
      lg.connect(o1.detune);
      lg.connect(o2.detune);
      lfo.start(when);
      lfo.stop(stopAt(end));
      this.noise(when, Math.min(0.4, hold + 0.12), gain * 0.22, 'bandpass', Math.min(6000, f * 2.2), 0, 1.5, 0.07);
    } else if (inst === 'pulse') {
      const hold = Math.max(dur * 0.8, 0.13);
      const end = when + hold + 0.16;
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(gain, when + 0.008);
      g.gain.linearRampToValueAtTime(gain * 0.62, when + Math.min(0.22, hold));
      g.gain.setValueAtTime(gain * 0.62, when + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      const o = ctx.createOscillator();
      o.setPeriodicWave(pulseWave(ctx, 0.25));
      o.frequency.value = f;
      o.connect(g);
      o.start(when);
      o.stop(stopAt(end));
    } else {
      // Bell: glassy partials for the grove and the B-section counter line.
      const ring = Math.max(1.1, Math.min(2.6, dur * 2.2));
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(gain, when + 0.008);
      g.gain.exponentialRampToValueAtTime(gain * 0.3, when + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, when + ring);
      this.osc('sine', f, when, stopAt(when, ring), 1, g);
      this.osc('sine', f * 2.756, when, stopAt(when, ring), 0.16, g);
      this.osc('sine', f * 5.404, when, stopAt(when, ring), 0.05, g);
    }
  }

  private bass(inst: BassInst, note: number, when: number, dur: number, gain: number): void {
    const ctx = this.ctx;
    const f = mtof(note);
    const g = ctx.createGain();
    g.connect(this.input);
    const hold = Math.max(dur * 0.82, 0.14);

    if (inst === 'saw') {
      const end = when + hold + 0.1;
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(gain, when + 0.008);
      g.gain.linearRampToValueAtTime(gain * 0.58, when + Math.min(0.16, hold));
      g.gain.setValueAtTime(gain * 0.58, when + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      const saw = ctx.createOscillator();
      saw.type = 'sawtooth';
      saw.frequency.value = f;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 1.7;
      lp.frequency.setValueAtTime(620, when);
      lp.frequency.exponentialRampToValueAtTime(260, when + Math.min(0.2, hold));
      const sg = ctx.createGain();
      sg.gain.value = 0.72;
      saw.connect(lp).connect(sg).connect(g);
      saw.start(when);
      saw.stop(when + hold + 0.14);
      this.osc('sine', f, when, when + hold + 0.14, 0.55, g);
      return;
    }

    if (inst === 'soft') {
      const end = when + hold + 0.28;
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(gain, when + 0.035);
      g.gain.linearRampToValueAtTime(gain * 0.74, when + Math.max(0.2, hold * 0.6));
      g.gain.setValueAtTime(gain * 0.74, when + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      this.osc('sine', f, when, when + hold + 0.32, 1, g);
      this.osc('triangle', f * 2, when, when + hold + 0.32, 0.16, g);
      return;
    }

    // Triangle bass with a sine underneath for weight on small speakers.
    const end = when + hold + 0.16;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gain, when + 0.014);
    g.gain.linearRampToValueAtTime(gain * 0.72, when + Math.max(0.2, hold * 0.62));
    g.gain.setValueAtTime(gain * 0.72, when + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    this.osc('triangle', f, when, when + hold + 0.2, 1, g);
    this.osc('sine', f, when, when + hold + 0.2, 0.42, g);
  }

  private pad(inst: PadInst, note: number, when: number, barDur: number, gain: number): void {
    const ctx = this.ctx;
    const f = mtof(note);
    const g = ctx.createGain();
    g.connect(this.input);
    const attack = inst === 'glass' ? 0.8 : inst === 'warm' ? 0.45 : 0.28;
    const release = inst === 'glass' ? 1.1 : inst === 'warm' ? 0.8 : 0.55;
    const end = when + barDur + release;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gain, when + attack);
    g.gain.setValueAtTime(gain, when + barDur * 0.86);
    g.gain.linearRampToValueAtTime(0.0001, end);

    if (inst === 'warm') {
      this.osc('triangle', f, when, end + 0.05, 0.5, g, -5);
      this.osc('triangle', f, when, end + 0.05, 0.5, g, 5);
      this.osc('sine', f * 0.5, when, end + 0.05, 0.35, g);
    } else if (inst === 'strings') {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = Math.min(1500, f * 4.5);
      lp.Q.value = 0.7;
      const sg = ctx.createGain();
      sg.gain.value = 0.5;
      lp.connect(sg).connect(g);
      this.osc('sawtooth', f, when, end + 0.05, 1, lp, -6);
      this.osc('sawtooth', f, when, end + 0.05, 1, lp, 6);
    } else if (inst === 'saw') {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 820;
      lp.Q.value = 1.2;
      const sg = ctx.createGain();
      sg.gain.value = 0.42;
      lp.connect(sg).connect(g);
      this.osc('sawtooth', f, when, end + 0.05, 1, lp, -7);
      this.osc('sawtooth', f, when, end + 0.05, 1, lp, 7);
    } else {
      this.osc('sine', f, when, end + 0.05, 1, g);
      this.osc('sine', f * 2.002, when, end + 0.05, 0.16, g, 4);
      this.osc('sine', f * 3, when, end + 0.05, 0.04, g);
    }
  }

  private kick(when: number, gain: number, kit: DrumKit): void {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'sine';
    const g = ctx.createGain();
    const dur = kit === 'electro' ? 0.24 : 0.2;
    const hi = kit === 'frame' ? 96 : kit === 'electro' ? 140 : 118;
    const lo = kit === 'frame' ? 54 : kit === 'electro' ? 42 : 48;
    o.frequency.setValueAtTime(hi, when);
    o.frequency.exponentialRampToValueAtTime(lo, when + dur * 0.55);
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gain, when + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g).connect(this.input);
    o.start(when);
    o.stop(when + dur + 0.03);
    if (kit === 'electro') this.noise(when, 0.02, gain * 0.25, 'highpass', 2600, 0, 0.7, 0.002);
  }

  private snare(when: number, gain: number, kit: DrumKit): void {
    if (kit === 'electro') {
      this.noise(when, 0.13, gain * 1.1, 'bandpass', 1900, 1400, 0.6, 0.003);
      const o = this.ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(210, when);
      o.frequency.exponentialRampToValueAtTime(150, when + 0.07);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain * 0.45, when);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.09);
      o.connect(g).connect(this.input);
      o.start(when);
      o.stop(when + 0.11);
    } else {
      const f = kit === 'frame' ? 880 : 1750;
      this.noise(when, kit === 'frame' ? 0.075 : 0.11, gain, 'bandpass', f, 0, 0.8, 0.004);
      if (kit === 'soft') this.noise(when, 0.05, gain * 0.4, 'lowpass', 220, 0, 0.6, 0.004);
    }
  }

  private hat(when: number, gain: number): void {
    this.noise(when, 0.045, gain, 'highpass', 6800, 0, 0.8, 0.003);
  }

  private shaker(when: number, gain: number): void {
    this.noise(when, 0.06, gain, 'bandpass', 5000, 0, 1.2, 0.014);
  }

  private rim(when: number, gain: number): void {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1180, when);
    o.frequency.exponentialRampToValueAtTime(840, when + 0.025);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.035);
    o.connect(g).connect(this.input);
    o.start(when);
    o.stop(when + 0.05);
    this.noise(when, 0.018, gain * 0.5, 'bandpass', 2600, 0, 1.5, 0.002);
  }

  dispose(): void {
    try {
      this.input.disconnect();
      this.tone.disconnect();
      this.fade.disconnect();
    } catch { /* already torn down */ }
  }
}

// ---------------------------------------------------------------- public facade

export class Music {
  private ctx: AudioContext | null = null;
  private sum: GainNode | null = null;
  private output: GainNode | null = null;
  private revIn: GainNode | null = null;
  private white: AudioBuffer | null = null;
  private timer: number | null = null;
  private players: MoodPlayer[] = [];
  private current: MoodPlayer | null = null;

  private mood: Mood = 'pastoral';
  private target: Mood = 'pastoral';
  private targetTimeLabel = 'siang';
  private night = 0;
  private rain = 0;
  private duckUntil = 0;
  private muted = false;
  /** Fishing focus: the band steps back while keeping the tune going. */
  private focus = false;
  private arr: Arrangement = arrangementFor('siang', 0, 0);

  start(ctx: AudioContext, destination: AudioNode): void {
    if (this.ctx) return;
    this.ctx = ctx;

    this.sum = ctx.createGain();
    this.sum.gain.value = 0.9;
    this.output = ctx.createGain();
    this.output.gain.value = this.muted ? 0 : this.focus ? 0.76 : 1;
    this.sum.connect(this.output).connect(destination);

    const convolver = ctx.createConvolver();
    convolver.buffer = impulse(ctx, 2.8, 2.6);
    this.revIn = ctx.createGain();
    this.revIn.gain.value = 1;
    const revOut = ctx.createGain();
    revOut.gain.value = 0.9;
    this.revIn.connect(convolver).connect(revOut).connect(this.sum);

    this.white = makeWhite(ctx);
    this.arr = arrangementFor(this.targetTimeLabel, this.night, this.rain);
    this.mood = this.target;
    const first = new MoodPlayer(ctx, this.mood, this.sum, this.revIn, this.white, this.arr);
    this.players = [first];
    this.current = first;
    this.nextTick();
    this.timer = window.setInterval(() => this.nextTick(), LOOKAHEAD_MS);
  }

  stop(): void {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }

  /** Switches theme with a real crossfade: the outgoing band keeps playing
   *  for a moment while both fade through each other. */
  setMood(m: Mood): void {
    if (m === this.target) return;
    this.target = m;
    if (!this.ctx || !this.sum || !this.revIn || !this.white) return;
    const now = this.ctx.currentTime;
    const next = new MoodPlayer(this.ctx, m, this.sum, this.revIn, this.white, this.arr);
    this.players.push(next);
    this.current?.stop(now);
    this.current = next;
    this.mood = m;
  }

  setNight(n: number): void {
    this.night = Math.max(0, Math.min(1, n));
  }

  setTimeOfDay(label: string): void {
    this.targetTimeLabel = label;
  }

  setWeather(rain: number): void {
    this.rain = Math.max(0, Math.min(1, rain));
  }

  /** Pulls the music down for a moment — used when a fish bites, so the
   *  hook lands in a gap rather than under a chord. */
  duckFor(seconds: number): void {
    if (!this.ctx) return;
    this.duckUntil = this.ctx.currentTime + seconds;
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (!this.ctx || !this.output) return;
    const now = this.ctx.currentTime;
    holdParam(this.output.gain, now);
    this.output.gain.setTargetAtTime(m ? 0 : this.focus ? 0.76 : 1, now, 0.06);
  }

  /** Steps the band back to 76% while a cast, fight or card is on screen.
   *  Unlike duckFor() this never cuts the tune: the lake comes forward, the
   *  district keeps playing underneath, and the mix returns on idle. */
  setFocus(on: boolean): void {
    if (this.focus === on) return;
    this.focus = on;
    if (!this.ctx || !this.output) return;
    const now = this.ctx.currentTime;
    const base = this.focus ? 0.76 : 1;
    const ducking = now < this.duckUntil;
    const want = this.muted ? 0 : ducking ? 0.38 * base : base;
    holdParam(this.output.gain, now);
    this.output.gain.setTargetAtTime(want, now, 0.16);
  }

  /** Plain read-out for the debug hook and tests. */
  debugInfo(): {
    mood: Mood; target: Mood; players: number; bpm: number; drums: number;
    tone: number; label: string; focus: boolean;
  } {
    return {
      mood: this.mood,
      target: this.target,
      players: this.players.length,
      bpm: THEMES[this.mood].bpm * this.arr.bpm,
      drums: this.arr.drums,
      tone: this.arr.tone,
      label: this.targetTimeLabel,
      focus: this.focus,
    };
  }

  private nextTick(): void {
    const ctx = this.ctx;
    if (!ctx || !this.output) return;
    const target = arrangementFor(this.targetTimeLabel, this.night, this.rain);
    const a = this.arr;
    const k = 0.12;
    a.bpm += (target.bpm - a.bpm) * k;
    a.lead += (target.lead - a.lead) * k;
    a.counter += (target.counter - a.counter) * k;
    a.arp += (target.arp - a.arp) * k;
    a.pad += (target.pad - a.pad) * k;
    a.bass += (target.bass - a.bass) * k;
    a.drums += (target.drums - a.drums) * k;
    a.tone += (target.tone - a.tone) * k;

    const now = ctx.currentTime;
    const ducking = now < this.duckUntil;
    const base = this.focus ? 0.76 : 1;
    const want = this.muted ? 0 : ducking ? 0.38 * base : base;
    this.output.gain.setTargetAtTime(want, now, 0.07);

    for (const p of this.players) p.tick(now, a);
    if (this.players.some((p) => p.dead)) {
      const alive: MoodPlayer[] = [];
      for (const p of this.players) {
        if (p.dead) p.dispose();
        else alive.push(p);
      }
      this.players = alive;
    }
  }
}

/** Test helper: returns bars whose melodic/counter totals are not eight
 *  eighths, so a typo in the score fails a check instead of shifting a tune. */
export function auditThemes(): string[] {
  const issues: string[] = [];
  for (const mood of Object.keys(THEMES) as Mood[]) {
    const t = THEMES[mood];
    if (t.chords.length !== t.bars) issues.push(`${mood}: chords ${t.chords.length} vs bars ${t.bars}`);
    if (t.melody.length !== t.bars) issues.push(`${mood}: melody ${t.melody.length} vs bars ${t.bars}`);
    if (t.counter && t.counter.length !== t.bars) issues.push(`${mood}: counter ${t.counter.length} vs bars ${t.bars}`);
    const check = (kind: string, bars: (string | null | undefined)[]): void => {
      bars.forEach((bar, i) => {
        if (!bar) return;
        let total = 0;
        for (const tok of bar.trim().split(/\s+/)) {
          const [name, len] = tok.split('/');
          const e = Number(len ?? 1);
          if (!Number.isFinite(e) || e <= 0) issues.push(`${mood} ${kind} bar ${i + 1}: bad token ${tok}`);
          if (name !== 'r' && name !== '-') {
            try { midi(name); } catch { issues.push(`${mood} ${kind} bar ${i + 1}: bad note ${name}`); }
          }
          total += e;
        }
        if (Math.abs(total - 8) > 1e-6) issues.push(`${mood} ${kind} bar ${i + 1}: ${total} eighths, want 8`);
      });
    };
    check('melody', t.melody);
    if (t.counter) check('counter', t.counter);
  }
  return issues;
}
