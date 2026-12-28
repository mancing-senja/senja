// Pure text checks for the Mancing Hidup fishing copy.
//
// Run with: npx tsx tools/mancing-text-check.ts
//
// Covers the parts that are easy to break by editing a single string:
// - every journal blurb fits the two lines the species sheet draws at 92px;
// - the 57 catch epithets stay unique, short, and dash-free;
// - Kabar Air covers all places and phases, stays one HUD line wide, and
//   never repeats the same line twice in a row;
// - every named villager has fishing lines, uses {f} only where a catch is
//   guaranteed, and those lines can actually surface through speak();
// - cast-less NPCs still fall back to the register fishing pools.

(globalThis as any).window = {
  addEventListener() {}, removeEventListener() {}, dispatchEvent() {},
  localStorage: { getItem() { return null; }, setItem() {} },
};
(globalThis as any).document = { addEventListener() {}, getElementById() { return null; } };
(globalThis as any).localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };

import { textWidth, wrapText } from '../src/client/art/font.ts';
import { WATER_KABAR, waterKabar, type WaterPhase } from '../src/client/game/water-kabar.ts';
import { CAST } from '../src/client/game/cast.ts';
import { makeMind, speak, witnessCatch, type TalkCtx } from '../src/client/game/dialogue.ts';
import { REGISTERS } from '../src/client/game/registers.ts';

const problems: string[] = [];
const ok = (cond: unknown, msg: string) => { if (!cond) problems.push(msg); };

const PHASES: WaterPhase[] = ['pagi', 'siang', 'senja', 'malam'];
const BLURB_W = 92;   // drawInspect column width
const KABAR_W = 196;  // widest measured existing HUD line is 179px; stay near it
const OWN_W = 525;    // longest existing cast line is ~526px with a full fish name
const WORST_FISH = 'Naga Nila Muda 110 senti';

async function main() {
  const m = await import('../src/client/game/fishing.ts');

  // 1) Journal blurbs: all entries must fit two lines.
  const clipped: string[] = [];
  let maxBlurbW = 0;
  for (const sp of m.SPECIES) {
    const lines = wrapText(sp.blurb, BLURB_W);
    maxBlurbW = Math.max(maxBlurbW, textWidth(sp.blurb));
    if (lines.length > 2) clipped.push(`${sp.id} (${lines.length} lines): ${sp.blurb}`);
    ok(!sp.blurb.includes('—'), `em dash in blurb ${sp.id}`);
    ok(sp.blurb.trim() === sp.blurb && sp.blurb.length > 0, `blank/padded blurb ${sp.id}`);
  }
  ok(m.SPECIES.length === 86, `expected 86 species entries, got ${m.SPECIES.length}`);
  ok(clipped.length === 0, `blurbs clipped >2 lines at ${BLURB_W}px: ${clipped.join('; ')}`);

  // 2) Existing 57 catch epithets remain valid and unique.
  const epithets: string[] = [];
  for (const pool of Object.values(m.EPITHET_POOLS) as string[][]) epithets.push(...pool);
  ok(epithets.length === 57, `expected 57 epithets, got ${epithets.length}`);
  ok(new Set(epithets).size === 57, 'epithets not unique');
  ok(epithets.every((e) => e.length <= 15 && !e.includes('—')), 'epithet over 15 chars or has em dash');

  // 3) Kabar Air.
  const places = Object.keys(WATER_KABAR);
  const expectedPlaces = ['kolam', 'dermaga', 'teluk', 'tanjung', 'muara', 'sungai', 'rawa', 'lubuk', 'benteng', 'neon', 'rimbun'];
  ok(JSON.stringify([...places].sort()) === JSON.stringify([...expectedPlaces].sort()), `kabar places mismatch: ${places}`);
  const kabarLines: string[] = [];
  let maxKabarW = 0, worstKabar = '';
  for (const [place, set] of Object.entries(WATER_KABAR)) {
    ok(set.base.length === 4, `${place}: base ${set.base.length}`);
    ok(set.rain.length === 2, `${place}: rain ${set.rain.length}`);
    for (const ph of PHASES) {
      const s = set.byPhase[ph];
      ok(typeof s === 'string' && s.length > 0, `${place}: missing phase ${ph}`);
      if (s) {
        const w = textWidth(s);
        if (w > maxKabarW) { maxKabarW = w; worstKabar = `${place}/${ph}: ${s}`; }
        ok(w <= KABAR_W, `kabar too wide (${w}px, max ${KABAR_W}): ${s}`);
        ok(!s.includes('—'), `em dash in kabar: ${s}`);
        ok(s === s.toLowerCase(), `kabar not lowercase: ${s}`);
      }
    }
    for (const l of [...set.base, ...Object.values(set.byPhase), ...set.rain]) {
      kabarLines.push(l);
      ok(!l.includes('—'), `em dash in kabar: ${l}`);
      ok(textWidth(l) <= KABAR_W, `kabar too wide (${textWidth(l)}px): ${l}`);
    }
  }
  ok(kabarLines.length === 110, `expected 110 kabar lines, got ${kabarLines.length}`);
  ok(new Set(kabarLines).size === 110, 'duplicate kabar lines');

  let maxPool = 0;
  for (const place of expectedPlaces) {
    for (const ph of PHASES) for (const rain of [0, 0.1, 0.25, 0.9]) {
      const got: string[] = [];
      for (let i = 0; i < 9; i++) {
        const l = waterKabar({ place, phase: ph, rain, seq: i });
        ok(typeof l === 'string' && l.length > 0, `empty kabar for ${place}/${ph}`);
        got.push(l);
      }
      maxPool = Math.max(maxPool, new Set(got).size);
      for (let i = 1; i < got.length; i++) ok(got[i] !== got[i - 1], `kabar repeats consecutively ${place}/${ph}: ${got[i]}`);
    }
  }
  ok(waterKabar({ place: 'tidak-ada', phase: 'pagi', rain: 0, seq: 0 }) === WATER_KABAR.kolam.base[0], 'unknown place fallback broken');

  // 4) Cast fishing pools.
  const ids = Object.keys(CAST);
  ok(ids.length === 23, `expected 23 cast entries, got ${ids.length}`);
  let fishCount = 0, talkCount = 0, maxOwnW = 0, worstOwn = '';
  for (const id of ids) {
    const own = CAST[id].own;
    ok(Array.isArray(own.fish) && own.fish.length >= 2, `${id}: fish pool too small`);
    ok(Array.isArray(own.fishTalk) && own.fishTalk.length >= 2, `${id}: fishTalk pool too small`);
    for (const l of own.fish) {
      fishCount++;
      ok(l.includes('{f}'), `${id}: own.fish line lacks {f}: ${l}`);
      ok(!l.includes('—'), `${id}: em dash in fish line: ${l}`);
      ok(!/\{(p|s|v)\}/.test(l), `${id}: unexpected placeholder in fish line: ${l}`);
      const filled = l.replace(/\{f\}/g, WORST_FISH);
      const w = textWidth(filled);
      if (w > maxOwnW) { maxOwnW = w; worstOwn = `${id}: ${filled}`; }
      ok(w <= OWN_W, `${id}: fish line too wide (${w}px): ${filled}`);
    }
    for (const l of own.fishTalk) {
      talkCount++;
      ok(!l.includes('{f}'), `${id}: fishTalk must not need a catch: ${l}`);
      ok(!l.includes('—'), `${id}: em dash in fishTalk: ${l}`);
      ok(!/\{(p|s|v)\}/.test(l), `${id}: unexpected placeholder in fishTalk: ${l}`);
      const w = textWidth(l);
      if (w > maxOwnW) { maxOwnW = w; worstOwn = `${id}: ${l}`; }
      ok(w <= OWN_W, `${id}: fishTalk too wide (${w}px): ${l}`);
    }
  }
  ok(fishCount === 46, `expected 46 own.fish lines, got ${fishCount}`);
  ok(talkCount === 49, `expected 49 own.fishTalk lines, got ${talkCount}`);
  const allOwn = ids.flatMap((id) => [...CAST[id].own.fish, ...CAST[id].own.fishTalk]);
  ok(new Set(allOwn).size === allOwn.length, 'duplicate villager fishing lines');

  // 5) Dialogue surfaces: named villagers use own fishing pools, cast-less
  //    NPCs keep register pools, and no response grows beyond 5 wrapped rows.
  const baseCtx: TalkCtx = {
    day: 12, time: 0.52, phase: 'siang', rain: 0.4, place: 'Dermaga Tua',
    playerName: 'Tester', lastCatch: { label: 'Naga Nila Muda', cm: 110 }, recordCm: 110,
    recordLabel: 'Naga Nila Muda', species: 9, coins: 40, others: 0,
  };
  const fishText = `${baseCtx.lastCatch!.label} ${baseCtx.lastCatch!.cm} senti`;
  let genericHit = false;
  for (let i = 0; i < 180; i++) {
    const reg = ['cozy', 'medieval', 'cyber', 'fantasy'][i % 4] as keyof typeof REGISTERS;
    const g = makeMind(`tamu-${i}`, 'Tamu', 100 + i, reg);
    g.met = 3; g.lastDay = 0;
    for (let k = 0; k < 8; k++) {
      const line = speak(g, { ...baseCtx, day: 1 + k * 3, rain: k % 2 ? 0.6 : 0, lastCatch: k % 2 ? baseCtx.lastCatch : null });
      const R = REGISTERS[reg];
      const source = k % 2 ? R.fishRecent.map((t) => t.replace('{f}', fishText)) : R.fishGeneral;
      if (source.some((t) => line.includes(t))) genericHit = true;
      for (const id of ids) {
        for (const l of CAST[id].own.fish) {
          if (line.includes(l.replace('{f}', fishText))) problems.push(`cast line leaked for cast-less NPC: ${id}`);
        }
      }
    }
  }
  ok(genericHit, 'cast-less NPC never used register fishing pool');

  const missed: string[] = [];
  let maxRows = 0, worstRows = '';
  const phaseFor = (t: number): TalkCtx['phase'] => t < 0.28 ? 'malam' : t < 0.45 ? 'pagi' : t < 0.66 ? 'siang' : t < 0.86 ? 'senja' : 'malam';
  for (const id of ids) {
    const reg = id === 'gerald' || id === 'maret' || id === 'darun' ? 'medieval'
      : id === 'vex' || id === 'noor' || id === 'kiran' ? 'cyber'
        : id === 'ambu' || id === 'siul' || id === 'lengan' ? 'fantasy' : 'cozy';
    const mind = makeMind(id, 'Nama', ids.indexOf(id) + 1, reg);
    const seen = new Set<string>();
    const own = CAST[id].own;
    for (let d = 0; d < 60; d++) {
      for (const step of [0.1, 0.25, 0.4, 0.55, 0.7, 0.82, 0.93]) {
        const ctx: TalkCtx = { ...baseCtx, day: d, time: step, phase: phaseFor(step), lastCatch: step > 0.3 && step < 0.8 ? baseCtx.lastCatch : null };
        for (let rep = 0; rep < 2; rep++) {
          mind.met = 3; mind.lastDay = d;
          const line = speak(mind, ctx);
          const rows = wrapText(line, 260).length;
          if (rows > maxRows) { maxRows = rows; worstRows = `${id}: ${line}`; }
          for (const l of own.fish) if (line.includes(l.replace('{f}', fishText))) seen.add(l);
          for (const l of own.fishTalk) if (line.includes(l)) seen.add(l);
        }
      }
    }
    for (const l of [...own.fish, ...own.fishTalk]) if (!seen.has(l)) missed.push(`${id}: ${l}`);
  }
  ok(missed.length === 0, `own fishing lines never surfaced: ${missed.join(' | ')}`);
  ok(maxRows <= 5, `dialogue response grew past 5 wrapped rows (${maxRows}): ${worstRows}`);

  // Memory callbacks are included in this wider stress check: with record,
  // rare and gift memories active, a response must still fit 5 wrapped rows.
  let stressRows = 0;
  for (const id of ids) {
    const mind = makeMind(id, 'Nama', 7, 'cozy');
    witnessCatch(mind, 12, 'Naga Nila Muda', 110, true, true);
    for (let k = 0; k < 80; k++) {
      mind.met = 3; mind.lastDay = 0;
      const t = (k * 0.033) % 1;
      const line = speak(mind, { ...baseCtx, day: 20 + k, time: t, phase: phaseFor(t), rain: (k % 4) * 0.3 });
      stressRows = Math.max(stressRows, wrapText(line, 260).length);
    }
  }
  ok(stressRows <= 5, `dialogue response with memories grew past 5 wrapped rows (${stressRows})`);

  console.log(JSON.stringify({
    ok: problems.length === 0,
    blurbs: { count: m.SPECIES.length, clipped: clipped.length, maxWidth: maxBlurbW, maxLines: 2 },
    epithets: { count: epithets.length, unique: new Set(epithets).size },
    kabar: { places: places.length, lines: kabarLines.length, unique: new Set(kabarLines).size, maxWidth: maxKabarW, worst: worstKabar, maxPool },
    cast: { villagers: ids.length, fish: fishCount, fishTalk: talkCount, maxOwnWidth: maxOwnW, worstOwn, maxRows, stressRows },
    problems,
  }, null, 2));
  if (problems.length) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
