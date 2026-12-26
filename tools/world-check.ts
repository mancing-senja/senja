/** Checks the solo world-save rules without a browser.
 *
 *  The world record is the only thing that makes an offline session continue
 *  across a reload, so its sanitizers are tested against every shape a
 *  damaged localStorage value can take. Run: npx tsx tools/world-check.ts */

import {
  CROP_STAGES, DAY_START, FARM_PLOT_COUNT,
} from '../src/shared/constants';
import type { PlotState } from '../src/shared/protocol';
import {
  MAX_WORLD_DAY, STAGE_MS, WORLD_KEY,
  advancePlotsWhileAway, buildWorldRecord, loadWorld, normalizeWorld,
  safeDay, safeTime, sanitizePlots, saveWorld,
  type WorldStorage,
} from '../src/client/world/world-save';
import { dayOfSeason, seasonForDay } from '../src/client/world/season';

let passed = 0;
let failed = 0;
function ok(name: string, cond: boolean, detail = ''): void {
  if (cond) {
    passed++;
    console.log(`  ok   ${name}`);
  } else {
    failed++;
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

class MemoryStorage implements WorldStorage {
  map = new Map<string, string>();
  getItem(key: string): string | null { return this.map.get(key) ?? null; }
  setItem(key: string, value: string): void { this.map.set(key, value); }
}
class BrokenStorage implements WorldStorage {
  getItem(): string | null { throw new Error('blocked'); }
  setItem(): void { throw new Error('quota'); }
}

function emptyPlot(i: number, now: number): PlotState {
  return { i, crop: null, stage: -1, watered: false, t: now, by: '' };
}

console.log('day & calendar sanitizers');
ok('safeDay rejects letters', safeDay('abc', 0) === 0);
ok('safeDay keeps integer days', safeDay('12.9') === 12);
ok('safeDay clamps negative days to zero', safeDay(-3, 9) === 0);
ok('safeDay caps runaway values', safeDay(1e12) === MAX_WORLD_DAY);
ok('safeDay uses fallback for Infinity', safeDay(Infinity, 4) === 4);
ok('safeDay treats empty text as missing', safeDay('', 7) === 7);
ok('safeTime falls back on garbage', safeTime('zzz') === DAY_START);
ok('safeTime wraps negative values', Math.abs(safeTime(-0.25) - 0.75) < 1e-9);
ok('safeTime wraps past one', Math.abs(safeTime(1.25) - 0.25) < 1e-9);
ok('seasonForDay(NaN) is semi', seasonForDay(Number.NaN).id === 'semi');
ok('dayOfSeason(NaN) is 1', dayOfSeason(Number.NaN) === 1);
ok('negative day stays in semi day 1', seasonForDay(-5).id === 'semi' && dayOfSeason(-5) === 1);
ok('day 6 is semi day 7', seasonForDay(6).id === 'semi' && dayOfSeason(6) === 7);
ok('day 7 turns to panas day 1', seasonForDay(7).id === 'panas' && dayOfSeason(7) === 1);
ok('day 28 wraps back to semi', seasonForDay(28).id === 'semi' && dayOfSeason(28) === 1);

console.log('plot sanitizer');
{
  const now = 1_800_000_000_000;
  const crops = new Set(['tomat', 'jagung', 'labu', 'terong', 'cabai', 'kacangpanjang']);
  const raw: unknown[] = [];
  raw[0] = { i: 99, crop: 'tomat', stage: 2, watered: true, t: now - 500, by: 'Tester' };
  raw[1] = { crop: 'jagung', stage: 99, watered: true, t: now - 1000 };
  raw[2] = { crop: 'kangkung', stage: 2, watered: true, t: now - 1000 };
  raw[3] = { crop: null, stage: 3, watered: true, t: now - 1000 };
  raw[4] = { crop: 'labu', stage: 0, watered: false, t: now - 1000 };
  raw[5] = { crop: null, stage: 4, watered: false, t: now - 1000 };
  raw[6] = 'not-a-plot';
  raw[7] = { crop: 'cabai', stage: 1, watered: true, t: now + 999_999, by: 'x'.repeat(60) };
  raw[9] = { crop: 'terong', stage: 1, watered: false, t: 'bad' };
  const plots = sanitizePlots(raw, { cropIds: crops, now });
  ok('always returns the full plot count', plots.length === FARM_PLOT_COUNT);
  ok('indices are rebuilt by position', plots.every((p, i) => p.i === i));
  ok('valid bed survives', plots[0].crop === 'tomat' && plots[0].stage === 2 && plots[0].watered && plots[0].by === 'Tester');
  ok('worded "99" stage clamps to harvest stage', plots[1].crop === 'jagung' && plots[1].stage === CROP_STAGES);
  ok('unknown crop is dropped', plots[2].crop === null && plots[2].stage === 0 && !plots[2].watered);
  ok('crop-less stage 3 becomes tilled empty', plots[3].crop === null && plots[3].stage === 0 && !plots[3].watered);
  ok('planted stage 0 becomes seedling stage 1', plots[4].crop === 'labu' && plots[4].stage === 1);
  ok('harvested bed stays tilled', plots[5].crop === null && plots[5].stage === 0);
  ok('malformed slot becomes fresh bed', plots[6].crop === null && plots[6].stage === -1 && !plots[6].watered);
  ok('future timestamp is clamped to now', plots[7].t === now);
  ok('long by-name is trimmed', plots[7].by.length === 24);
  ok('missing slot becomes fresh bed', plots[8].crop === null && plots[8].stage === -1);
  ok('valid later slot kept', plots[9].crop === 'terong' && plots[9].stage === 1);
  ok('empty crop drops stray by-name', sanitizePlots([{ crop: null, by: 'nobody' }], { now })[0].by === '');
  const shape = sanitizePlots([{ crop: 'TOMAT', stage: 1 }], { now })[0];
  ok('crop ids normalize case when no whitelist given', shape.crop === 'tomat');
  ok('non whitelist ids rejected when whitelist given', sanitizePlots([{ crop: 'kangkung', stage: 1 }], { now, cropIds: crops })[0].crop === null);
}

console.log('record validation & round trip');
{
  const now = 1_800_000_000_000;
  const st = new MemoryStorage();
  const plots = Array.from({ length: FARM_PLOT_COUNT }, (_, i) => emptyPlot(i, now));
  plots[2] = { i: 2, crop: 'tomat', stage: 1, watered: true, t: now - 4_000, by: 'Dika' };
  ok('save returns true', saveWorld(st, {
    day: 9, time: 0.73, rain: 0.5, rainTarget: 0.6, nextWeather: 88, plots,
  }, now));
  const raw = st.getItem(WORLD_KEY);
  ok('record is stored under versioned key', Boolean(raw) && JSON.parse(raw!).v === 1);
  const loaded = loadWorld(st, { now });
  ok('loaded record is present', loaded !== null);
  ok('day time and weather round-trip', loaded!.day === 9 && Math.abs(loaded!.time - 0.73) < 1e-9
    && loaded!.rain === 0.5 && loaded!.rainTarget === 0.6 && loaded!.nextWeather === 88);
  ok('savedAt is stamped', loaded!.savedAt === now);
  ok('plot survives round-trip', loaded!.plots[2].crop === 'tomat' && loaded!.plots[2].watered
    && loaded!.plots[2].by === 'Dika');
  ok('other plots stay empty', loaded!.plots.filter((p) => p.crop).length === 1);

  const garbage = new MemoryStorage();
  garbage.setItem(WORLD_KEY, '{"v":1,"day":"abc","time":"zzz","rain":9,"rainTarget":-3,"nextWeather":"x","plots":"oops","savedAt":"bad"}');
  const cleaned = loadWorld(garbage, { now });
  ok('NaN-ish record still loads', cleaned !== null);
  ok('bad day falls back to 0', cleaned!.day === 0);
  ok('bad time falls back to morning', cleaned!.time === DAY_START);
  ok('rain clamps to 0..1', cleaned!.rain === 1 && cleaned!.rainTarget === 0);
  ok('bad weather wait falls back to 70s', cleaned!.nextWeather === 70);
  ok('bad plots become fresh beds', cleaned!.plots.length === FARM_PLOT_COUNT && cleaned!.plots.every((p) => p.stage === -1));
  ok('bad savedAt falls back to now', cleaned!.savedAt === now);

  const broken = new MemoryStorage();
  broken.setItem(WORLD_KEY, '{not json');
  ok('broken JSON starts a fresh morning', loadWorld(broken, { now }) === null);
  ok('wrong version is ignored', normalizeWorld({ v: 2, day: 4 }, { now }) === null);
  ok('array is ignored', normalizeWorld([], { now }) === null);
  ok('null is ignored', normalizeWorld(null, { now }) === null);
  ok('undefined is ignored', normalizeWorld(undefined, { now }) === null);
  ok('missing key is ignored', loadWorld(new MemoryStorage(), { now }) === null);
  ok('blocked storage load returns null', loadWorld(new BrokenStorage(), { now }) === null);
  ok('blocked storage save returns false', saveWorld(new BrokenStorage(), {
    day: 1, time: 0.4, rain: 0, rainTarget: 0, nextWeather: 70, plots: [],
  }, now) === false);
  const built = buildWorldRecord({
    day: Number.NaN, time: Number.POSITIVE_INFINITY, rain: Number.NaN, rainTarget: -1,
    nextWeather: Number.NaN, plots: [], savedAt: Number.NaN,
  }, now);
  ok('build record never emits non-finite numbers', Object.values(built).every((v) => typeof v !== 'number' || Number.isFinite(v)));
}

console.log('offline crop catch-up');
{
  const now = 1_800_000_000_000;
  const plots: PlotState[] = Array.from({ length: FARM_PLOT_COUNT }, (_, i) => emptyPlot(i, now - STAGE_MS));
  plots[0] = { i: 0, crop: 'tomat', stage: 1, watered: true, t: now - STAGE_MS, by: 'Dika' };
  plots[1] = { i: 1, crop: 'jagung', stage: 1, watered: false, t: now - STAGE_MS, by: 'Dika' };
  plots[2] = { i: 2, crop: 'labu', stage: CROP_STAGES, watered: true, t: now - STAGE_MS, by: 'Dika' };
  plots[3] = { i: 3, crop: null, stage: 0, watered: true, t: now - STAGE_MS, by: '' };
  plots[4] = { i: 4, crop: 'cabai', stage: 1, watered: false, t: now - STAGE_MS, by: 'Dika' };

  ok('short absence does not advance a watered bed', advancePlotsWhileAway([{ ...plots[0] }], STAGE_MS - 1, now) === 0);
  const once = plots.map((p) => ({ ...p }));
  ok('one stage finishes after a full stage away', advancePlotsWhileAway(once, STAGE_MS, now) === 1);
  ok('the watered bed advanced one stage and dried', once[0].stage === 2 && !once[0].watered && once[0].t === now);
  ok('unwatered bed did not grow', once[1].stage === 1 && !once[1].watered);
  ok('ready crop stays ready', once[2].stage === CROP_STAGES);
  ok('empty tilled bed stays empty', once[3].crop === null && once[3].stage === 0);
  ok('a second long absence cannot grow another stage', advancePlotsWhileAway(once, STAGE_MS * 20, now) === 0
    && once[0].stage === 2);
  ok('zero elapsed time does nothing', advancePlotsWhileAway([{ ...plots[4] }], 0, now) === 0);
}

console.log(failed === 0
  ? `\nworld check OK — ${passed} checks`
  : `\n${failed} failed, ${passed} passed`);
process.exit(failed === 0 ? 0 : 1);
