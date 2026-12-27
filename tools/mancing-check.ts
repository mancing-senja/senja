/** Pure checks for the Mancing Hidup helpers.
 *
 *  The full loop is exercised in the browser by scripts/mancing-check.mjs;
 *  this fast Node check protects the tuning rules that must never regress:
 *  a reply never fails the fish, the bonus is capped, the golden cast band
 *  stays inside the power bar, and every catch epithet fits the card. */

import assert from 'node:assert/strict';

// Small browser stubs so the client fishing module can load in Node, matching
// tools/gameplay-check.ts.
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

const {
  EPITHET_POOLS, GODA_WINDOW, SPECIES, SWEET_POWER_TOL, epithetFor, godaBonusFor, sweetBand, sweetPowerFor,
} = await import('../src/client/game/fishing');
const { GRADES } = await import('../src/client/game/grade');
const { STYLES } = await import('../src/client/game/fight');
const { Farm } = await import('../src/client/game/farm');

let checks = 0;
function ok(name: string, fn: () => void): void {
  fn();
  checks++;
  console.log(`ok - ${name}`);
}

ok('goda bonus is bounded and never needs a perfect run to be useful', () => {
  assert.equal(GODA_WINDOW, 0.85);
  assert.equal(godaBonusFor(0, 2), 0);
  assert.equal(godaBonusFor(1, 2), 1);
  assert.equal(godaBonusFor(1, 4), 1 / 3);
  assert.equal(godaBonusFor(3, 4), 1);
  assert.equal(godaBonusFor(99, 4), 1, 'extra taps cannot stack past the cap');
  assert.equal(godaBonusFor(-5, 4), 0, 'negative values clamp to zero');
});

ok('Tepat Riak band stays inside the bar and is generous', () => {
  const mid = sweetBand(0.5);
  assert.ok(Math.abs(mid.lo - (0.5 - SWEET_POWER_TOL)) < 1e-9);
  assert.ok(Math.abs(mid.hi - (0.5 + SWEET_POWER_TOL)) < 1e-9);
  assert.ok(mid.active);
  // Band centres are clamped before drawing, so even a ripple at the far
  // edge of reach keeps the full 32% width on the bar.
  assert.equal(SWEET_POWER_TOL, 0.16);
  assert.equal(sweetPowerFor(0), SWEET_POWER_TOL);
  assert.equal(sweetPowerFor(1), 1 - SWEET_POWER_TOL);
  for (const p of [0, 0.05, 0.3, 0.5, 0.77, 0.99, 1]) {
    const band = sweetBand(sweetPowerFor(p));
    assert.ok(band.lo >= 0 && band.hi <= 1);
    assert.ok(Math.abs((band.hi - band.lo) - SWEET_POWER_TOL * 2) < 1e-9, `band shrunk at ${p}`);
  }
  assert.ok(SWEET_POWER_TOL * 2 >= 0.25, 'band covers at least a quarter of the bar');
});

ok('catch epithets fit the 15-character card column', () => {
  assert.equal(GRADES.length, 6);
  const styleIds: string[] = Object.keys(STYLES);
  for (const fish of SPECIES) {
    for (const grade of GRADES) {
      for (const quality of ['kasar', 'rapi', 'mulus'] as const) {
        for (const opts of [
          {},
          { sweet: true },
          { godaPerfect: true },
          { rain: 0.8 },
          { styleId: styleIds[SPECIES.indexOf(fish) % styleIds.length] },
        ]) {
          const name = epithetFor(fish, fish.maxCm, grade, quality, opts);
          assert.ok(name.length >= 3, `epithet too short for ${fish.id}`);
          assert.ok(name.length <= 15, `epithet too long for ${fish.id}: ${name} (${name.length})`);
          assert.ok(!name.includes('—'), 'no em dash in game copy');
        }
      }
    }
  }
});

ok('epithet table has 56+ unique, short, gentle phrases', () => {
  const all = Object.values(EPITHET_POOLS).flat() as string[];
  assert.ok(all.length >= 56, `expected at least 56 phrases, got ${all.length}`);
  assert.equal(new Set(all).size, all.length, 'no phrase may appear in two pools');
  for (const phrase of all) {
    assert.ok(phrase.length >= 3 && phrase.length <= 15, `bad length: ${phrase} (${phrase.length})`);
    assert.ok(!phrase.includes('—'), `em dash in ${phrase}`);
    assert.equal(phrase, phrase.trim());
  }
});

ok('epithets are deterministic and earned conditions change the card', () => {
  const fish = SPECIES.find((s) => s.id === 'lele')!;
  const gold = GRADES.find((g: { id: string }) => g.id === 'legendaris')!;
  assert.equal(
    epithetFor(fish, fish.maxCm, gold, 'mulus', { godaPerfect: true }),
    epithetFor(fish, fish.maxCm, gold, 'mulus', { godaPerfect: true }),
  );
  const pool = new Set([
    epithetFor(fish, fish.maxCm, gold, 'mulus', { godaPerfect: true }),
    epithetFor(fish, fish.maxCm, gold, 'mulus', { sweet: true }),
    epithetFor(fish, fish.maxCm, gold, 'mulus', { rain: 0.9 }),
    epithetFor(fish, fish.maxCm, gold, 'mulus', {}),
  ]);
  assert.ok(pool.size >= 3, 'different earned conditions produce different kinds of epithets');
});

ok('basket keeps optional epithet through save and old saves still load', () => {
  memory.clear();
  localStorage.setItem('senja.farm.v1', JSON.stringify({
    coins: 123,
    basket: [
      { s: 'wader', cm: 10, coins: 8, perfect: false, quality: 'rapi', qualityScore: 0.7, grade: 'biasa', epithet: 'Si Mungil' },
      { s: 'wader', cm: 8, coins: 6, perfect: false, quality: 'kasar', qualityScore: 0.3, grade: 'biasa' },
    ],
  }));
  const loaded = new Farm();
  assert.equal(loaded.basket.length, 2);
  assert.equal(loaded.basket[0].epithet, 'Si Mungil');
  assert.equal(loaded.basket[1].epithet, undefined);
  loaded.saveLocal();
  const raw = JSON.parse(localStorage.getItem('senja.farm.v1') || '{}');
  assert.equal(raw.basket[0].epithet, 'Si Mungil');
  assert.equal('epithet' in raw.basket[1], false, 'old entries stay clean without an epithet');
});

console.log(`\n${checks} Mancing Hidup checks passed.`);
