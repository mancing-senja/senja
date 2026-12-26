/** Deterministic gameplay progression checks.
 *
 *  Run with: npx tsx tools/gameplay-check.ts
 *
 *  Covers the parts of paket desain v2 that live in pure modules and local
 *  clients: rebalanced tables, Pemulihan Lembah, Malam Lampion, order quotes
 *  and settlement, emergency seeds and milestones. It needs no browser and
 *  never talks to Supabase or the room server. */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// --- small browser stubs so client gameplay modules can load in Node ---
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

// Start with the best gear fully broken so the service cap is exercised.
memory.set('senja.tackle', JSON.stringify({
  rod: 4, line: 2, hook: 2,
  condition: { rod: 0, line: 0, hook: 0 },
}));

const {
  VALLEY_TIERS, VALLEY_MAX_POINTS, acceptedDonation, addValleyPoints, dayOfSeasonNumber,
  discountedPrice, districtFisheryId, donateToValley, emptyValleyView, fisheryLabel,
  hasDermagaTerang, hasLapakRamai, hasLembahPulih, isLampionWindow,
  lampionOrderCoins, sanitizeValleyView, unlockedPlotCount, valleyTier,
} = await import('../src/shared/progression');
const { CROP_DATA, cropStageMs } = await import('../src/shared/crops');
const { CROP_INFO, Farm } = await import('../src/client/game/farm');
const shop = await import('../src/client/game/shop');
const orders = await import('../src/client/game/orders');
const milestones = await import('../src/client/game/milestones');
const fishing = await import('../src/client/game/fishing');
const { SEASONS } = await import('../src/client/world/season');
const { buildSpots } = await import('../src/client/world/spots');
const { DISTRICTS } = await import('../src/client/world/districts');
const { gradeById } = await import('../src/client/game/grade');

const checks: string[] = [];
function ok(name: string, fn: () => void | Promise<void>) {
  fn();
  checks.push(name);
}
function close(a: number, b: number, eps = 1e-9): boolean {
  return Math.abs(a - b) <= eps;
}

ok('pemulihan tiers, cap, and discounts', () => {
  assert.deepEqual(VALLEY_TIERS.map((t) => t.points), [100, 400, 1200, 3000]);
  assert.equal(valleyTier(0), 0);
  assert.equal(valleyTier(99), 0);
  assert.equal(valleyTier(100), 1);
  assert.equal(valleyTier(399), 1);
  assert.equal(valleyTier(400), 2);
  assert.equal(valleyTier(1199), 2);
  assert.equal(valleyTier(1200), 3);
  assert.equal(valleyTier(2999), 3);
  assert.equal(valleyTier(3000), 4);
  assert.equal(unlockedPlotCount(1199), 12);
  assert.equal(unlockedPlotCount(1200), 16);
  assert.equal(hasDermagaTerang(399), false);
  assert.equal(hasDermagaTerang(400), true);
  assert.equal(hasLembahPulih(2999), false);
  assert.equal(hasLembahPulih(3000), true);
  assert.equal(hasLapakRamai(100), true);

  const examples: Array<[number, number]> = [
    [24, 22], [18, 16], [70, 63], [96, 86], [700, 630], [2800, 2520],
  ];
  for (const [base, expected] of examples) {
    assert.equal(discountedPrice(base, false), base);
    assert.equal(discountedPrice(base, true), expected, `${base} discounted`);
  }

  let v = emptyValleyView();
  let out = donateToValley(v, 'Ayu', 100);
  assert.equal(out.accepted, 100);
  assert.equal(out.pointsAdded, 10);
  assert.equal(out.tierAfter, 0);
  v = out.view;
  out = donateToValley(v, 'Ayu', 500);
  v = out.view;
  assert.equal(v.points, 60);
  assert.equal(v.contributors[0].coins, 600);
  assert.equal(v.contributors[0].points, 60);
  // Only 100/500/2000 coin gifts are valid.
  assert.equal(acceptedDonation(60, 250), 0);
  // Clamp to the 3000 point cap: 240 points remain, 2000 coins is too much.
  const nearCap = { points: 2760, contributors: [] };
  assert.equal(acceptedDonation(2760, 2000), 2000);
  assert.equal(acceptedDonation(2760, 100), 100);
  const at2950 = { points: 2950, contributors: [] };
  assert.equal(acceptedDonation(2950, 100), 100, '10 more points still fit');
  const at2995 = { points: 2995, contributors: [] };
  assert.equal(acceptedDonation(2995, 100), 50, 'last gift is clamped to the 5 remaining points');
  const capped = donateToValley(at2995, 'Bima', 100);
  assert.equal(capped.accepted, 50);
  assert.equal(capped.pointsAdded, 5);
  assert.equal(capped.view.points, VALLEY_MAX_POINTS);
  assert.equal(capped.unlocked?.id, 'lembah_pulih');
  assert.equal(addValleyPoints({ points: 2990, contributors: [] }, 45).pointsAdded, 10);
  assert.equal(sanitizeValleyView({ points: -5, contributors: [{ name: '<x>', coins: 0 }] }).points, 0);
  assert.equal(nearCap.points, 2760);
});

ok('Malam Lampion window and payout helpers', () => {
  assert.equal(dayOfSeasonNumber(0), 1);
  assert.equal(dayOfSeasonNumber(6), 7);
  assert.equal(dayOfSeasonNumber(7), 1);
  assert.equal(dayOfSeasonNumber(13), 7);
  assert.equal(isLampionWindow(6, 0.65), false);
  assert.equal(isLampionWindow(6, 0.66), true);
  assert.equal(isLampionWindow(6, 0.75), true);
  assert.equal(isLampionWindow(6, 0.86), true);
  assert.equal(isLampionWindow(6, 0.861), false);
  assert.equal(isLampionWindow(5, 0.75), false);
  assert.equal(isLampionWindow(13, 0.8), true);
  assert.equal(lampionOrderCoins(63), 90);
  assert.equal(lampionOrderCoins(124), 185);
  assert.equal(lampionOrderCoins(150), 225);
  assert.equal(lampionOrderCoins(320), 480);
});

ok('rebalanced gear, bait, crops and service cap', () => {
  assert.deepEqual(shop.RODS.map((r) => r.cost), [0, 700, 2800, 8500, 19000]);
  assert.deepEqual(shop.RODS.map((r) => r.waitMul), [1, 0.86, 0.74, 0.64, 0.55]);
  assert.deepEqual(shop.RODS.map((r) => r.strength), [1.10, 1.62, 2.30, 2.95, 3.60]);
  assert.deepEqual(shop.RODS.map((r) => r.shockAbsorb), [0.18, 0.28, 0.38, 0.48, 0.58]);
  assert.deepEqual(shop.LINES.map((l) => l.cost), [0, 450, 1600]);
  assert.deepEqual(shop.HOOKS.map((h) => h.cost), [0, 400, 1400]);
  assert.deepEqual(shop.BAITS.map((b) => b.cost), [24, 18, 70, 96]);
  assert.equal(shop.repairCost(), 2000, 'top set service is capped at 2000');
  assert.equal(CROP_DATA.cabai.seed, 28);
  assert.equal(CROP_DATA.labu.sell, 176);
  for (const [id, info] of Object.entries(CROP_INFO)) {
    assert.equal(info.seed, CROP_DATA[id].seed);
    assert.equal(info.sell, CROP_DATA[id].sell);
  }
  assert.equal(cropStageMs('cabai'), 66667);
  assert.equal(cropStageMs('jagung'), 66667);
  assert.equal(cropStageMs('tomat'), 100000);
  assert.equal(cropStageMs('labu'), 133333);
});

ok('farm wallet, discount at the till, and emergency seeds', () => {
  memory.delete('senja.farm.v1');
  const farm = new Farm();
  assert.equal(farm.coins, 90);
  assert.equal(farm.seeds.tomat, 3);
  assert.equal(farm.seeds.jagung, 2);

  // Fresh farm starts with 90 coins; buy one Cacing at Lapak Ramai price 22.
  farm.discountActive = true;
  assert.equal(farm.price(24), 22);
  assert.equal(farm.price(96), 86);
  const before = farm.coins;
  assert.equal(farm.apply({ kind: 'buy', shop: 'bait' }), true);
  assert.equal(farm.coins, before - 22);
  assert.equal(shop.baitCount('cacing'), 6);

  // Seed purchase uses the discounted price once (Tomat 40 -> 36).
  farm.coins = 500;
  const tomatBefore = farm.seeds.tomat;
  assert.equal(farm.apply({ kind: 'buy', crop: 'tomat' }), true);
  assert.equal(farm.coins, 464);
  assert.equal(farm.seeds.tomat, tomatBefore + 1);

  // Emergency seeds: all seeds empty, coins < 28, once per in-game day.
  for (const crop of Object.keys(farm.seeds)) farm.seeds[crop] = 0;
  farm.coins = 10;
  farm.setDay(7);
  assert.equal(farm.apply({ kind: 'buy', crop: 'cabai', emergency: true }), true);
  assert.equal(farm.seeds.cabai, 2);
  assert.equal(farm.coins, 10);
  assert.equal(farm.apply({ kind: 'buy', crop: 'cabai', emergency: true }), false);
  // Once the gifted seeds are planted and the stock is empty again, the
  // next in-game day can grant the emergency pack again.
  farm.seeds.cabai = 0;
  farm.setDay(8);
  assert.equal(farm.apply({ kind: 'buy', crop: 'cabai', emergency: true }), true);
  assert.equal(farm.seeds.cabai, 2);
  assert.equal(farm.coins, 10);
});

ok('orders: 28 days x 3 rooms are valid, deterministic and distinct NPCs', () => {
  memory.clear();
  const farm = new Farm();
  const roomA = new Set<string>();
  const roomB = new Set<string>();
  for (const room of ['alpha', 'beta', 'gamma']) {
    for (let day = 0; day < 28; day++) {
      const list = orders.ordersFor(room, day, farm);
      assert.equal(list.length, 3);
      assert.equal(new Set(list.map((o) => o.npcId)).size, 3, 'NPCs are distinct');
      assert.deepEqual(
        list.map((o) => o.request),
        orders.ordersFor(room, day, farm).map((o) => o.request),
        'deterministic',
      );
      assert.deepEqual(list.map((o) => o.slot), [0, 1, 2]);
      assert.equal(list[0].kind, 'fish');
      assert.equal(list[1].kind, 'crop');
      assert.equal(list[2].kind, day % 2 === 1 ? 'grade' : 'place');
      assert.ok(list[0].coins > 0 && list[0].points === 20);
      assert.ok(list[1].points === 20);
      if (list[2].kind === 'grade') {
        assert.equal(list[2].points, day % 3 === 0 ? 45 : 30);
      } else {
        assert.equal(list[2].points, 25);
        assert.ok(['dermaga', 'teluk', 'tanjung', 'muara', 'sungai', 'rawa', 'lubuk', 'parit', 'neon', 'rimbun']
          .includes(list[2].spotId ?? ''));
      }
      const fish = fishing.speciesById(list[0].speciesId ?? '');
      assert.ok(fish, 'fish order references a real species');
      assert.ok(fish!.value >= 7 && fish!.value <= 100);
      assert.equal(list[0].coins, Math.round(fish!.value * 1.6) + 12);
      const crop = CROP_DATA[list[1].cropId ?? ''];
      assert.ok(crop, 'crop order references a buyable crop');
      assert.equal(list[1].count, crop.sell >= 120 ? 1 : 2);
      assert.equal(list[1].coins, Math.round(crop.sell * 1.5 * list[1].count) + 10);
      if (room === 'alpha') roomA.add(`${list[0].speciesId}:${list[1].cropId}:${list[2].request}`);
      if (room === 'beta') roomB.add(`${list[0].speciesId}:${list[1].cropId}:${list[2].request}`);
    }
  }
  assert.ok([...roomA].some((x) => !roomB.has(x)), 'different rooms get different orders');
});

function catchFor(speciesId: string, gradeId: string, where: string): any {
  const species = fishing.speciesById(speciesId)!;
  return {
    species,
    cm: Math.round((species.minCm + species.maxCm) / 2),
    coins: species.value * 2,
    perfect: gradeId === 'mulus',
    quality: 'rapi',
    qualityScore: 0.7,
    grade: gradeById(gradeId as any),
    where,
  };
}

ok('orders: lampion payout, offline hand-in, 3/3 bonus, and shared claims', () => {
  memory.clear();
  const farm = new Farm();
  const day = 2; // even: fish + crop + place => clean 3/3 setup
  const room = 'mabar';
  const base = orders.ordersFor(room, day, farm);
  const lampion = orders.ordersFor(room, day, farm, { lampion: true });
  for (let i = 0; i < 3; i++) {
    assert.equal(lampion[i].coins, Math.floor((base[i].coins * 1.5) / 5) * 5);
    assert.equal(lampion[i].points, base[i].points + 5);
  }

  // Hand in slot 0 offline.
  const fish0 = base[0].speciesId!;
  farm.basket.push(catchFor(fish0, 'biasa', 'dermaga'));
  const coins0 = farm.coins;
  const quote0 = orders.quoteOrder(room, day, farm, 0);
  assert.equal(quote0.ok, true);
  assert.equal(quote0.points, 20);
  const res0 = orders.submitOrder(room, day, farm, 0, 'Ayu');
  assert.equal(res0.ok, true);
  assert.equal(farm.coins, coins0 + base[0].coins);
  assert.equal(farm.basket.length, 0);
  assert.equal(orders.submitOrder(room, day, farm, 0, 'Ayu').ok, false, 'cannot hand in twice');

  // A server broadcast records other players' claims in the local mirror.
  assert.equal(orders.recordOrderClaim(room, day, 1, 'Bagas'), true);
  assert.equal(orders.recordOrderClaim(room, day, 1, 'Bagas'), false);

  // Slot 2 (place) now completes 3/3 and pays +25 points + 5 udang casts.
  const crop = base[1].cropId!;
  farm.harvested[crop] = base[1].count;
  const placeId = base[2].spotId!;
  farm.basket.push(catchFor('wader', 'biasa', placeId));
  const baitBefore = shop.baitCount('udang');
  const coinsBefore = farm.coins;
  const quote2 = orders.quoteOrder(room, day, farm, 2);
  assert.equal(quote2.ok, true);
  assert.equal(quote2.bonus, true);
  assert.equal(quote2.points, base[2].points + 25);
  const res2 = orders.submitOrder(room, day, farm, 2, 'Ayu');
  assert.equal(res2.ok, true);
  assert.equal(res2.bonus, true);
  assert.equal(res2.points, base[2].points + 25);
  assert.equal(farm.coins, coinsBefore + base[2].coins);
  assert.equal(shop.baitCount('udang'), baitBefore + 5);
  assert.equal(farm.basket.length, 0);
  assert.equal((farm.harvested[crop] ?? 0), base[1].count, 'slot 2 consumed the fish, not the crop');

  // Server snapshot replaces the local mirror for the room/day.
  orders.syncOrderClaims(room, day, [{ day, slot: 0, who: 'Nadia' }]);
  const synced = orders.ordersFor(room, day, farm);
  assert.equal(synced[0].done, true);
  assert.equal(synced[0].doneBy, 'Nadia');
  assert.equal(synced[1].done, false);
});

ok('milestones: 26 steps, mulus ladder, bait mix and one-time rewards', () => {
  assert.equal(milestones.MILESTONES.length, 26);
  assert.deepEqual(milestones.MILESTONES.find((m) => m.id === 'mulus:10')?.coins, 300);
  assert.deepEqual(milestones.MILESTONES.find((m) => m.id === 'mulus:40')?.coins, 1200);
  assert.deepEqual(milestones.MILESTONES.find((m) => m.id === 'mulus:80')?.coins, 3000);
  assert.deepEqual(milestones.MILESTONES.find((m) => m.id === 'spesies:5')?.bait, { id: 'cacing', casts: 6 });
  assert.deepEqual(milestones.MILESTONES.find((m) => m.id === 'spesies:20')?.bait, { id: 'serangga', casts: 6 });
  assert.deepEqual(milestones.MILESTONES.find((m) => m.id === 'spesies:35')?.bait, { id: 'udang', casts: 5 });

  memory.delete('senja.milestones');
  const real = fishing.SPECIES.filter((s) => s.value >= 7).slice(0, 10);
  const log: Record<string, any> = {};
  for (const fish of real) {
    log[fish.id] = { count: 1, best: fish.maxCm, bestGrade: 2, bestQuality: 2, cleanCount: 1 };
  }
  const farm = { coins: 0 };
  const gained = milestones.collectMilestones(log, farm);
  const ids = gained.map((m) => m.id);
  assert.ok(ids.includes('spesies:1'));
  assert.ok(ids.includes('spesies:5'));
  assert.ok(ids.includes('spesies:10'));
  assert.ok(ids.includes('grade:2:5'));
  assert.ok(ids.includes('mulus:10'));
  assert.ok(!ids.includes('grade:3:3'));
  assert.ok(farm.coins >= 50 + 150 + 350 + 300 + 300);
  assert.equal(milestones.collectMilestones(log, farm).length, 0, 'no double rewards');
  assert.equal(milestones.caughtFishSpecies(log), 10, '10 real fish');
  assert.equal(milestones.caughtFishSpecies({
    ...log,
    oldboot: { count: 5, best: 30, bestGrade: 0, bestQuality: 0, cleanCount: 0 },
    kaleng: { count: 2, best: 14, bestGrade: 0, bestQuality: 0, cleanCount: 0 },
  }), 10, 'treasures do not count as fish species');
  // Rapi landing only: no clean count, so no mulus milestone.
  memory.delete('senja.milestones');
  const rapiLog: Record<string, any> = {};
  for (const fish of real) {
    rapiLog[fish.id] = { count: 1, best: fish.maxCm, bestGrade: 1, bestQuality: 1, cleanCount: 0 };
  }
  const rapiGained = milestones.collectMilestones(rapiLog, { coins: 0 }).map((m) => m.id);
  assert.ok(!rapiGained.includes('mulus:10'));
});

ok('habitat tables, bite mul, district fisheries and fishing weights', () => {
  const spots = buildSpots({
    pierX: 1, pierY: 1, pointX: 1, pointY: 1, bayX: 1, bayY: 1, mouthX: 1, mouthY: 1,
    riverX: 1, riverY: 1, swampX: 1, swampY: 1, deepX: 1, deepY: 1,
  });
  const byId = Object.fromEntries(spots.map((s) => [s.id, s]));
  assert.equal(byId.teluk.biteMul, 0.70);
  assert.equal(byId.tanjung.biteMul, 1.15);
  assert.equal(byId.lubuk.biteMul, 1.25);
  assert.equal(byId.dermaga.mult.oldboot, 2.5);
  assert.equal(byId.teluk.mult.oldboot, 4);
  assert.equal(byId.lubuk.mult.oldboot, 0.15);
  assert.equal(byId.sungai.mult.lele, 1.2);
  assert.equal(DISTRICTS.find((d) => d.id === 'neon')?.fish.ikankabel, 3.0);
  assert.equal(DISTRICTS.find((d) => d.id === 'rimbun')?.fish.ikanlentera, 3.2);
  assert.equal(DISTRICTS.find((d) => d.id === 'benteng')?.fish.ikanperisai, 3.0);
  assert.equal(districtFisheryId('benteng'), 'parit');
  assert.equal(districtFisheryId('neon'), 'neon');
  assert.equal(districtFisheryId('rimbun'), 'rimbun');
  assert.equal(fisheryLabel('parit'), 'Parit Benteng Lama');

  // All 86 species still exist: 80 fish + 6 treasures.
  assert.equal(fishing.SPECIES.length, 86);
  const treasures = fishing.SPECIES.filter((s) => s.value < 7);
  assert.equal(treasures.length, 6);
  for (const t of treasures) {
    assert.ok(t.weight[0] >= 3.2, `${t.id} treasure weight is at least 3.2x the old baseline`);
  }

  const feeding = {
    id: 'normal' as const, label: 'normal', waitMul: 1, surfaceMul: 1,
    currentMul: 1, deepMul: 1, preferredBait: null,
  };
  const weightsFor = (spot: any, district: any, bonus: any) => fishing.speciesWeights(
    0.75, 0.5, spot, district, SEASONS.semi, null, 0, feeding, bonus,
  );
  const idx = (id: string) => fishing.SPECIES.findIndex((s) => s.id === id);
  const baseWeights = weightsFor(byId.dermaga, null, {});
  const lampionWeights = weightsFor(byId.dermaga, null, { lampion: true });
  const lentera = idx('ikanlentera');
  assert.ok(close(lampionWeights[lentera] / baseWeights[lentera], 3), 'Lampion x3 Ikan Lentera');
  assert.ok(lampionWeights[lentera] > 0, 'Lentera can appear outside Rimbun during Lampion');
  const pestaWeights = weightsFor(byId.dermaga, null, { lampion: true, pestaRaya: true });
  const naga = idx('naganila'); // value 190
  const wader = idx('wader'); // value 8
  assert.ok(close(pestaWeights[naga] / lampionWeights[naga], 1.5), 'Pesta Raya x1.5 for value >= 90');
  assert.ok(close(pestaWeights[wader] / lampionWeights[wader], 1), 'Pesta Raya leaves cheap fish alone');
  const dermagaWeights = weightsFor(byId.dermaga, null, { dermagaTerang: true });
  const telukWeights = weightsFor(byId.teluk, null, { dermagaTerang: true });
  const koi = idx('emberkoi'); // value 48 -> no Dermaga bonus
  const belida = idx('belida'); // value 76 -> Dermaga bonus
  assert.ok(close(dermagaWeights[belida] / baseWeights[belida], 1.25));
  assert.ok(close(dermagaWeights[koi] / baseWeights[koi], 1));
  assert.ok(close(telukWeights[belida] / weightsFor(byId.teluk, null, {})[belida], 1),
    'Dermaga Terang does not touch Teluk');

  // The 41 orderable fish also exist and are real fish, not treasure.
  const validOrderFish = new Set(fishing.SPECIES.filter((s) => s.value >= 7).map((s) => s.id));
  assert.ok(validOrderFish.has('ikankabel'));
  assert.ok(validOrderFish.has('belutparit'));
});

// --- design package cross-check (present since the v2 design merge) ---
{
  const design = JSON.parse(readFileSync('desain/tabel/parameter-desain.json', 'utf8'));
  assert.equal(design.ekonomi.koin_awal, 90);
  assert.equal(design.malam_lampion.bobot_ikan_x, 3.0);
  const speciesIds = new Set(fishing.SPECIES.map((s) => s.id));
  for (const group of [design.habitat.tambahan_distrik, design.habitat.tambahan_spot]) {
    for (const [tableName, table] of Object.entries(group as Record<string, Record<string, number>>)) {
      for (const id of Object.keys(table)) {
        assert.ok(speciesIds.has(id), `${tableName} references unknown species ${id}`);
      }
    }
  }
  function csvCols(line: string): string[] {
    const out: string[] = [];
    let cur = '';
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quoted) {
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cur += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ',') { out.push(cur); cur = ''; }
      else cur += ch;
    }
    out.push(cur);
    return out;
  }
  const csv = readFileSync('desain/tabel/matriks-habitat-86.csv', 'utf8').trim().split(/\r?\n/).slice(1);
  const expected = new Set<string>();
  for (const line of csv) {
    const cols = csvCols(line);
    // id, nama, kategori, nilai_dasar, fase_puncak, habitat_utama_usulan,
    // boost_sekarang, boost_usulan, p_terbaik_sekarang, p_terbaik_usulan
    if (cols[2] === 'ikan' && Number(cols[3]) <= 100 && Number(cols[9]) >= 3.5) expected.add(cols[0]);
  }
  assert.equal(expected.size, 41);
  assert.deepEqual([...orders.ORDERABLE_FISH_IDS].sort(), [...expected].sort(),
    'order fish whitelist matches the 41 fair species in the design matrix');
  checks.push('design JSON + habitat matrix agree with the implemented tables');
}

for (const name of checks) console.log(`ok - ${name}`);
console.log(`\n${checks.length} gameplay checks passed.`);
