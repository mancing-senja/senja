/** Pure checks for the Mancing Hidup sound conductor.
 *
 *  Fast Node test, no browser or audio hardware: it feeds synthetic fishing
 *  snapshots into stepFishingAudio() and asserts which cues fire. The sound
 *  itself is checked in the browser by scripts/audio-mancing-check.mjs.
 *
 *  Run: npm run check:mancing-audio */

import assert from 'node:assert/strict';
import {
  codaKindFor,
  createFishingTrack,
  stepFishingAudio,
  type FishingEvent,
  type FishingReelView,
  type FishingTrack,
  type FishingView,
} from '../src/client/game/fishing-audio';

// Browser stubs so fishing.ts (imported for EPITHET_POOLS below) can load in Node.
(globalThis as unknown as { window: unknown }).window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => true,
};
const memory = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  get length() { return memory.size; },
  clear: () => memory.clear(),
  getItem: (key: string) => memory.get(key) ?? null,
  key: (index: number) => [...memory.keys()][index] ?? null,
  removeItem: (key: string) => { memory.delete(key); },
  setItem: (key: string, value: string) => { memory.set(key, String(value)); },
};
const { EPITHET_POOLS } = await import('../src/client/game/fishing');

function reel(over: Partial<FishingReelView> = {}): FishingReelView {
  return {
    tension: 0.5, target: 0.5, phase: 'fresh', escape: '', counter: 0, reserve: 0,
    godaCombo: 0, godaMax: 2, godaWindow: 0, godaArmed: false, godaBonus: 0,
    sweetActive: false, sweetPower: 0.5, sweetTol: 0.16, sweetHit: false, aimPower: 0.2,
    ...over,
  };
}

function view(
  state: string,
  over: Partial<FishingReelView> = {},
  extra: Partial<FishingView> = {},
): FishingView {
  return { state, reel: reel(over), lastCatch: null, cardT: 0, ...extra };
}

class Rig {
  readonly track: FishingTrack = createFishingTrack();
  events: FishingEvent[] = [];

  step(v: FishingView, pressed = false): FishingEvent[] {
    const out: FishingEvent[] = [];
    stepFishingAudio(this.track, v, pressed, (ev) => out.push(ev));
    this.events.push(...out);
    return out;
  }

  /** Discrete cues only; the per-frame aim guide is read separately. */
  cues(out: FishingEvent[]): FishingEvent[] {
    return out.filter((e) => e.type !== 'aimGuide');
  }
}

const results: string[] = [];
function check(label: string, fn: () => void): void {
  fn();
  results.push(`PASS  ${label}`);
}

// 1. Focus and the aim guide: swell, band tick once per entry, sweet ripple.
check('Fokus menyala saat aim dan padam saat idle', () => {
  const r = new Rig();
  assert.deepEqual(r.cues(r.step(view('idle'))), []);
  assert.deepEqual(r.cues(r.step(view('aim'))), [{ type: 'focus', on: true }, { type: 'aimStart' }]);
  r.step(view('aim'));
  assert.deepEqual(r.cues(r.step(view('idle'))), [{ type: 'focus', on: false }]);
});

check('Panduan riak: closeness naik, masuk pita = satu sweetTick, keluar-masuk lagi = tick lagi', () => {
  const r = new Rig();
  const a = r.step(view('aim', { sweetActive: true, sweetPower: 0.5, aimPower: 0.1 }));
  const g1 = a.find((e) => e.type === 'aimGuide');
  assert.ok(g1 && g1.type === 'aimGuide' && g1.active && !g1.inBand && g1.closeness < 0.5);
  const b = r.step(view('aim', { sweetActive: true, sweetPower: 0.5, aimPower: 0.42 }));
  const g2 = b.find((e) => e.type === 'aimGuide');
  assert.ok(g2 && g2.type === 'aimGuide' && g2.inBand && g2.closeness > 0.6);
  assert.deepEqual(r.cues(b), [{ type: 'sweetTick' }]);
  // Staying inside the band does not re-tick.
  const c = r.step(view('aim', { sweetActive: true, sweetPower: 0.5, aimPower: 0.45 }));
  assert.deepEqual(r.cues(c), []);
  // Leaving and re-entering ticks again.
  r.step(view('aim', { sweetActive: true, sweetPower: 0.5, aimPower: 0.9 }));
  const d = r.step(view('aim', { sweetActive: true, sweetPower: 0.5, aimPower: 0.5 }));
  assert.deepEqual(r.cues(d), [{ type: 'sweetTick' }]);
  // No ripple zone means the guide goes quiet.
  const off = r.step(view('aim', { sweetActive: false }));
  const g3 = off.find((e) => e.type === 'aimGuide');
  assert.ok(g3 && g3.type === 'aimGuide' && !g3.active && g3.closeness === 0);
});

check('Tepat Riak: hanya lempar di pita yang berbunyi ripple lalu sweetLand', () => {
  const r = new Rig();
  r.step(view('aim', { sweetActive: true, sweetPower: 0.6, aimPower: 0.6 }));
  r.step(view('aim', { sweetActive: true, sweetPower: 0.6, aimPower: 0.6 }));
  const out = r.cues(r.step(view('cast', { sweetHit: true })));
  assert.ok(out.some((e) => e.type === 'sweetRipple'));
  const land = r.cues(r.step(view('wait', { sweetHit: false })));
  assert.deepEqual(land, [{ type: 'sweetLand' }]);
  // A plain cast stays quiet.
  const q = new Rig();
  q.step(view('aim', { sweetActive: true, sweetPower: 0.6, aimPower: 0.1 }));
  assert.deepEqual(q.cues(q.step(view('cast', { sweetHit: false }))), []);
  assert.deepEqual(q.cues(q.step(view('wait'))), []);
});

// 2. Goda Ikan: call, answer, full combo, hush and settle.
check('Goda: dip memanggil, balasan menjawab naik, kombo penuh = full', () => {
  const r = new Rig();
  r.step(view('wait'));
  assert.deepEqual(r.cues(r.step(view('nibble', { godaArmed: false }))).filter((e) => e.type !== 'focus'), []);
  const dip1 = r.cues(r.step(view('nibble', { godaArmed: true, godaWindow: 0.8 })));
  assert.deepEqual(dip1, [{ type: 'dip', step: 1 }]);
  const rep1 = r.cues(r.step(view('nibble', { godaCombo: 1, godaMax: 2, godaArmed: false }), true));
  assert.deepEqual(rep1, [{ type: 'reply', combo: 1, max: 2, full: false }]);
  const dip2 = r.cues(r.step(view('nibble', { godaCombo: 1, godaMax: 2, godaArmed: true, godaWindow: 0.8 })));
  assert.deepEqual(dip2, [{ type: 'dip', step: 2 }]);
  const rep2 = r.cues(r.step(view('nibble', { godaCombo: 2, godaMax: 2, godaArmed: false }), true));
  assert.deepEqual(rep2, [{ type: 'reply', combo: 2, max: 2, full: true }]);
});

check('Goda: tap terlalu awal = hush lembut, bukan kegagalan', () => {
  const r = new Rig();
  r.step(view('nibble', { godaArmed: false }));
  const early = r.cues(r.step(view('nibble', { godaArmed: false }), true));
  assert.deepEqual(early, [{ type: 'hush' }]);
  // Entry frame tap is ignored by fishing.ts, so the sound stays quiet too.
  const q = new Rig();
  q.step(view('wait'));
  assert.deepEqual(q.cues(q.step(view('nibble', { godaArmed: false }), true)).filter((e) => e.type !== 'focus'), []);
});

check('Goda: jendela lewat = settle pelan, tanpa hukuman', () => {
  const r = new Rig();
  r.step(view('nibble', { godaArmed: true, godaWindow: 0.2 }));
  const gone = r.cues(r.step(view('nibble', { godaArmed: false, godaWindow: 0 })));
  assert.deepEqual(gone, [{ type: 'settle' }]);
  assert.ok(!r.events.some((e) => e.type === 'escape' || e.type === 'letGo'));
});

check('Goda: kombo sebagian lalu gigit = hook tanpa full', () => {
  const r = new Rig();
  r.step(view('nibble'));
  r.step(view('nibble', { godaArmed: true, godaWindow: 0.8, godaMax: 3 }));
  r.step(view('nibble', { godaCombo: 1, godaMax: 3, godaArmed: false }), true);
  r.step(view('bite', { godaCombo: 1, godaMax: 3 }));
  const hook = r.cues(r.step(view('reel', { godaBonus: 0.5, sweetHit: false })));
  assert.deepEqual(hook, [{ type: 'hook', full: false, sweet: false }]);
});

// 3. Omen and hook flags.
check('Omen Mitos memicu swell, lalu bite dan hook membawa full + sweet', () => {
  const r = new Rig();
  r.step(view('aim', { sweetActive: true, sweetPower: 0.5, aimPower: 0.5 }));
  r.step(view('aim', { sweetActive: true, sweetPower: 0.5, aimPower: 0.5 }));
  r.step(view('cast', { sweetHit: true }));
  r.step(view('wait'));
  r.step(view('nibble', { godaArmed: true, godaWindow: 0.8, godaMax: 2 }));
  r.step(view('nibble', { godaCombo: 1, godaMax: 2, godaArmed: false }), true);
  r.step(view('nibble', { godaCombo: 1, godaMax: 2, godaArmed: true, godaWindow: 0.8 }));
  r.step(view('nibble', { godaCombo: 2, godaMax: 2, godaArmed: false }), true);
  const omen = r.cues(r.step(view('omen', { godaCombo: 2, godaMax: 2, sweetHit: true })));
  assert.deepEqual(omen, [{ type: 'omen' }]);
  r.step(view('bite', { godaCombo: 2, godaMax: 2, sweetHit: true }));
  const hook = r.cues(r.step(view('reel', { godaCombo: 2, godaMax: 2, sweetHit: true, godaBonus: 1 })));
  assert.deepEqual(hook, [{ type: 'hook', full: true, sweet: true }]);
});

// 4. Reel edges: surges, phases, escape and letGo.
check('Reel: fase lelah, lompat, counter, reserve, lalu lepas = escape', () => {
  const r = new Rig();
  r.step(view('reel'));
  const tired = r.cues(r.step(view('reel', { phase: 'tired' })));
  assert.deepEqual(tired, [{ type: 'phase', phase: 'tired' }]);
  const spent = r.cues(r.step(view('reel', { phase: 'spent' })));
  assert.deepEqual(spent, [{ type: 'phase', phase: 'spent' }]);
  const jump = r.cues(r.step(view('reel', { phase: 'spent', escape: 'ikan lompat — turunkan tekanan' })));
  assert.deepEqual(jump, [{ type: 'surge', kind: 'jump' }]);
  // Same escape label next frame: no repeat.
  assert.deepEqual(r.cues(r.step(view('reel', { phase: 'spent', escape: 'ikan lompat — turunkan tekanan' }))), []);
  const counter = r.cues(r.step(view('reel', { phase: 'spent', escape: '', counter: 0.9 })));
  assert.deepEqual(counter, [{ type: 'surge', kind: 'counter' }]);
  const reserve = r.cues(r.step(view('reel', { phase: 'spent', escape: '', counter: 0, reserve: 1.2 })));
  assert.deepEqual(reserve, [{ type: 'surge', kind: 'reserve' }]);
  const lost = r.cues(r.step(view('miss', { phase: 'spent' })));
  assert.deepEqual(lost, [{ type: 'escape' }]);
  // A late bite that never hooked gets the softer letGo, not escape.
  const q = new Rig();
  q.step(view('bite'));
  assert.deepEqual(q.cues(q.step(view('miss'))), [{ type: 'letGo' }]);
});

// 5. Card coda.
check('Kartu: coda menunggu jingle lalu sekali saja, lambat untuk tangkapan langka', () => {
  const r = new Rig();
  const common = { epithet: 'Si Penasaran', grade: { tier: 1 }, species: { value: 20 } };
  r.step(view('reel'));
  r.step(view('card', {}, { lastCatch: common, cardT: 0.2 }));
  assert.deepEqual(r.cues(r.step(view('card', {}, { lastCatch: common, cardT: 0.3 }))), []);
  assert.deepEqual(r.cues(r.step(view('card', {}, { lastCatch: common, cardT: 0.5 }))), [
    { type: 'coda', kind: 'goda', rare: false },
  ]);
  assert.deepEqual(r.cues(r.step(view('card', {}, { lastCatch: common, cardT: 0.8 }))), []);
  const q = new Rig();
  const rare = { epithet: 'Tepat Riak', grade: { tier: 3 }, species: { value: 60 } };
  q.step(view('reel'));
  q.step(view('card', {}, { lastCatch: rare, cardT: 0.5 }));
  assert.deepEqual(q.cues(q.step(view('card', {}, { lastCatch: rare, cardT: 0.6 }))), []);
  assert.deepEqual(q.cues(q.step(view('card', {}, { lastCatch: rare, cardT: 0.75 }))), [
    { type: 'coda', kind: 'sweet', rare: true },
  ]);
});

check('Kartu: semua 57 julukan punya coda yang cocok', () => {
  const groups: Array<[string, string]> = [
    ['goda', 'Si Penasaran'], ['sweet', 'Tepat Riak'], ['rain', 'Kawan Hujan'],
    ['legend', 'Hadiah Senja'], ['big', 'Si Paling Gede'], ['small', 'Si Mungil'],
  ];
  for (const [pool, sample] of groups) {
    const phrases = (EPITHET_POOLS as Record<string, readonly string[]>)[pool];
    assert.ok(phrases && phrases.length > 0, `pool ${pool} ada`);
    assert.equal(codaKindFor(sample), pool === 'rain' ? 'rain' : pool);
    for (const p of phrases) {
      if (pool === 'goda' || pool === 'sweet' || pool === 'big' || pool === 'rain'
        || pool === 'legend' || pool === 'small') {
        assert.equal(codaKindFor(p), pool, `${p} → ${pool}`);
      }
    }
  }
  const all = Object.values(EPITHET_POOLS as Record<string, readonly string[]>).flat();
  assert.ok(all.length >= 57, `minimal 57 julukan (ada ${all.length})`);
  assert.equal(codaKindFor('Tidak Dikenal'), 'default');
  assert.equal(codaKindFor(undefined), 'default');
  // Spot checks for the non-coda pools falling back to the default turn.
  assert.equal(codaKindFor('Si Santai'), 'default');
  assert.equal(codaKindFor('Ahli Diam'), 'default');
});

console.log(results.join('\n'));
console.log(`\n${results.length} cek konduktor suara mancing lulus.`);
