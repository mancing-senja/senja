/** Daily villager orders.
 *
 *  Three small, deterministic requests per room and in-game day: one fish,
 *  one harvest, and one excuse to visit a corner of the lake. Everyone in
 *  the same room sees the same list without the server having to generate
 *  it. Claims are stored locally for solo play and mirrored through the room
 *  server while online so two anglers cannot hand in the same order twice.
 *
 *  Rewards follow paket desain v2: coins and Poin Lembah, plus one bonus for
 *  a clean 3/3 sweep. During Malam Lampion the coins are multiplied by 1.5
 *  (rounded down to the nearest 5) and the points gain +5. */

import { CROP_INFO, type Farm } from './farm';
import { SPECIES, type Catch } from './fishing';
import { grantBaitCasts } from './shop';
import { FISHERIES, lampionOrderCoins } from '../../shared/progression';

export type OrderKind = 'fish' | 'crop' | 'grade' | 'place';

export interface DailyOrder {
  id: string;
  slot: 0 | 1 | 2;
  kind: OrderKind;
  npcId: string;
  npcName: string;
  speciesId?: string;
  cropId?: string;
  count: number;
  minGrade?: number;
  gradeLabel?: string;
  spotId?: string;
  spotLabel?: string;
  /** Coins after the current Lampion multiplier, if any. */
  coins: number;
  /** Poin Lembah after the current Lampion bonus, if any. */
  points: number;
  /** One-line request shown in the panel. */
  request: string;
  /** What the villager remembers receiving. */
  subject: string;
  done: boolean;
  doneBy: string;
}

export interface OrderView extends DailyOrder {
  ready: boolean;
  /** Why it cannot be handed in yet, or a prompt to hand it in. */
  status: string;
}

interface NpcRef { id: string; name: string }

/** Outdoor villagers, matching the ids in npc.ts so a delivered order can
 *  leave a gift memory in that person's mind. Sari is omitted because the
 *  name would read like the player's own character in test rooms. */
const VILLAGERS: readonly NpcRef[] = [
  { id: 'umar', name: 'Pak Umar' },
  { id: 'rini', name: 'Bu Rini' },
  { id: 'joko', name: 'Joko' },
  { id: 'tarno', name: 'Mbah Tarno' },
  { id: 'ika', name: 'Ika' },
  { id: 'wahyu', name: 'Wahyu' },
  { id: 'nur', name: 'Nur' },
  { id: 'bagas', name: 'Bagas' },
  { id: 'lastri', name: 'Lastri' },
  { id: 'dara', name: 'Dara' },
  { id: 'darto', name: 'Pak Darto' },
  { id: 'maya', name: 'Maya' },
  { id: 'raka', name: 'Raka' },
  { id: 'gerald', name: 'Gerald' },
  { id: 'maret', name: 'Bunda Maret' },
  { id: 'darun', name: 'Darun' },
  { id: 'vex', name: 'Vex' },
  { id: 'noor', name: 'Noor' },
  { id: 'kiran', name: 'Kiran' },
  { id: 'ambu', name: 'Ambu' },
  { id: 'siul', name: 'Siul' },
  { id: 'lengan', name: 'Ki Lengan' },
];

// Request lines sit under the villager's name in the orders panel, so they
// do not repeat the name. Every combination below is kept under 270 px at
// the pixel font's width (the panel clips at 276 px) so the reason is never
// cut off with an ellipsis.
const FISH_REASONS = [
  'hidangan malam', 'stok warung', 'oleh-oleh keluarga',
  'bahan sup', 'bekal dibakar', 'bekal besok pagi',
];
const CROP_REASONS = [
  'stok dapur', 'bahan rujak', 'bekal mancing', 'kiriman tetangga',
];
const GRADE_REASONS = [
  'pameran desa', 'masakan istimewa', 'pengin lihat ikan bagus',
];
const PLACE_REASONS = [
  'pengin tahu rasa airnya', 'buat cerita pos ronda', 'penasaran isinya',
];

/** The 41 fish that paket desain v2 lists as fair daily requests: base value
 *  <= 100 and a best-habitat chance of at least 3.5%. Keeping the list
 *  explicit means a later data edit cannot quietly ask for a fish that only
 *  appears once in a blue moon. */
export const ORDERABLE_FISH_IDS: ReadonlySet<string> = new Set([
  'bader', 'nilem', 'sepatsiam', 'sepat', 'beunteur', 'waderpari', 'paray',
  'wader', 'seluang', 'kelabau', 'gurame', 'jelawat', 'sunfish', 'tawes',
  'nila', 'koibenteng', 'hampalaraja', 'duskeel', 'jambal', 'emberkoi',
  'hampala', 'lais', 'ikankabel', 'ikanstatik', 'ikanakar', 'toman',
  'belutparit', 'lelemenara', 'sisikembun', 'kromsirip', 'sidatmuda', 'sili',
  'lelemail', 'betikapi', 'lelebulan', 'ikankaca', 'baung', 'moonperch',
  'udanggalah', 'gabus', 'lele',
]);

/** FNV-1a. Small, fast and identical on every client; the same string always
 *  gives the same order list, which is what makes reloads feel fair. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(list: readonly T[], seed: string): T {
  return list[hash(seed) % list.length];
}

function roomKey(room: string): string {
  return (room || 'solo').trim().toLowerCase() || 'solo';
}

function orderableFish(): typeof SPECIES {
  return SPECIES.filter((s) => ORDERABLE_FISH_IDS.has(s.id));
}

interface BaseOrder extends Omit<DailyOrder, 'done' | 'doneBy' | 'coins' | 'points'> {
  baseCoins: number;
  basePoints: number;
}

let cacheKey = '';
let cacheBase: BaseOrder[] = [];

/** The three orders for a room on a given in-game day. Deterministic. */
function baseOrders(room: string, day: number): BaseOrder[] {
  const key = `${roomKey(room)}:${day}`;
  if (key === cacheKey) return cacheBase;

  const seed = key;
  const n = VILLAGERS.length;
  const pickNpc = (salt: string, avoid: Set<string>): NpcRef => {
    const start = hash(`${seed}:${salt}`) % n;
    for (let k = 0; k < n; k++) {
      const candidate = VILLAGERS[(start + k) % n];
      if (!avoid.has(candidate.id)) return candidate;
    }
    return VILLAGERS[start];
  };
  const npc0 = pickNpc('npc:0', new Set());
  const npc1 = pickNpc('npc:1', new Set([npc0.id]));
  const npc2 = pickNpc('npc:2', new Set([npc0.id, npc1.id]));

  const out: BaseOrder[] = [];

  // Slot 0 — one fish. Grade and size do not matter, the basket entry does.
  const fish = pick(orderableFish(), `${seed}:fish`);
  out.push({
    id: `${seed}:0`, slot: 0, kind: 'fish',
    npcId: npc0.id, npcName: npc0.name,
    speciesId: fish.id, count: 1,
    baseCoins: Math.round(fish.value * 1.6) + 12,
    basePoints: 20,
    request: `Butuh 1 ${fish.label} buat ${pick(FISH_REASONS, `${seed}:fr`)}.`,
    subject: fish.label,
  });

  // Slot 1 — one harvest. Cheap crops ask for two, pricier ones for one.
  // The threshold follows the rebalanced sell prices: >= 120 asks for one.
  const crops = Object.keys(CROP_INFO);
  const crop = pick(crops, `${seed}:crop`);
  const info = CROP_INFO[crop];
  const count = info.sell >= 120 ? 1 : 2;
  out.push({
    id: `${seed}:1`, slot: 1, kind: 'crop',
    npcId: npc1.id, npcName: npc1.name,
    cropId: crop, count,
    baseCoins: Math.round(info.sell * 1.5 * count) + 10,
    basePoints: 20,
    request: `Minta ${count} ${info.label} segar buat ${pick(CROP_REASONS, `${seed}:cr`)}.`,
    subject: info.label,
  });

  // Slot 2 — alternates by day: a grade request on odd days, a place
  // request on even days. Place orders cover all ten fisheries, including
  // the three district pools.
  if (day % 2 === 1) {
    const rare = day % 3 === 0;
    const tier = rare ? 2 : 1;
    out.push({
      id: `${seed}:2`, slot: 2, kind: 'grade',
      npcId: npc2.id, npcName: npc2.name,
      minGrade: tier, gradeLabel: rare ? 'Langka' : 'Bagus', count: 1,
      baseCoins: rare ? 320 : 160,
      basePoints: rare ? 45 : 30,
      request: `Cari 1 ikan ${rare ? 'Langka' : 'Bagus'} ke atas buat ${pick(GRADE_REASONS, `${seed}:gr`)}.`,
      subject: `ikan ${rare ? 'Langka' : 'Bagus'}`,
    });
  } else {
    const spot = pick(FISHERIES, `${seed}:spot`);
    out.push({
      id: `${seed}:2`, slot: 2, kind: 'place',
      npcId: npc2.id, npcName: npc2.name,
      spotId: spot.id, spotLabel: spot.label, count: 1,
      baseCoins: 140,
      basePoints: 25,
      request: `Mau 1 ikan dari ${spot.label}, ${pick(PLACE_REASONS, `${seed}:pr`)}.`,
      subject: `ikan ${spot.label}`,
    });
  }

  cacheKey = key;
  cacheBase = out;
  return out;
}

const STORE_KEY = 'senja.orders';
const BONUS_POINTS = 25;

interface OrderStore {
  claims: Record<string, string>;
  bonuses: string[];
}

function loadStore(): OrderStore {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORE_KEY) ?? '{}') as Partial<OrderStore>;
    const claims: Record<string, string> = {};
    if (parsed.claims && typeof parsed.claims === 'object') {
      for (const [k, v] of Object.entries(parsed.claims)) {
        if (typeof v === 'string') claims[k] = v.slice(0, 24);
        if (Object.keys(claims).length >= 180) break;
      }
    }
    const bonuses = Array.isArray(parsed.bonuses)
      ? parsed.bonuses.filter((b): b is string => typeof b === 'string').slice(-60)
      : [];
    return { claims, bonuses };
  } catch {
    return { claims: {}, bonuses: [] };
  }
}

function saveStore(store: OrderStore): void {
  try {
    // Keep the file bounded: old days are never needed again.
    const keys = Object.keys(store.claims);
    for (const k of keys.slice(0, Math.max(0, keys.length - 150))) delete store.claims[k];
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch { /* storage is a convenience, never a hard requirement */ }
}

function dayId(room: string, day: number): string {
  return `${roomKey(room)}:${day}`;
}

/** Which basket entry would satisfy this order, or -1. */
function matchingCatch(order: Pick<BaseOrder, 'kind' | 'speciesId' | 'minGrade' | 'spotId'>, basket: Catch[]): number {
  for (let i = 0; i < basket.length; i++) {
    const c = basket[i];
    // Junk and treasure are never a successful villager errand.
    if (c.species.value < 7) continue;
    if (order.kind === 'fish' && c.species.id === order.speciesId) return i;
    if (order.kind === 'grade' && c.grade.tier >= (order.minGrade ?? 0)) return i;
    if (order.kind === 'place' && c.where === order.spotId) return i;
  }
  return -1;
}

function whyNot(order: BaseOrder, farm: Farm): string {
  if (order.kind === 'crop') {
    const have = farm.harvested[order.cropId ?? ''] ?? 0;
    return `panen ${CROP_INFO[order.cropId ?? '']?.label ?? '?'} kurang (${have}/${order.count})`;
  }
  if (order.kind === 'grade') {
    return `belum ada ikan ${order.gradeLabel} ke atas di keranjang`;
  }
  if (order.kind === 'place') {
    return `belum ada ikan dari ${order.spotLabel} di keranjang`;
  }
  const fish = order.speciesId ? SPECIES.find((s) => s.id === order.speciesId) : undefined;
  return `belum ada ${fish?.label ?? 'ikan'} di keranjang`;
}

function isReady(order: BaseOrder, farm: Farm): boolean {
  if (order.kind === 'crop') {
    return (farm.harvested[order.cropId ?? ''] ?? 0) >= order.count;
  }
  return matchingCatch(order, farm.basket) >= 0;
}

/** Applies the Lampion payout rules to one base order. */
function resolvedReward(base: BaseOrder, lampion: boolean): { coins: number; points: number } {
  return {
    coins: lampion ? lampionOrderCoins(base.baseCoins) : base.baseCoins,
    points: base.basePoints + (lampion ? 5 : 0),
  };
}

/** Current orders with completion and readiness filled in for the HUD. */
export function ordersFor(
  room: string, day: number, farm: Farm, opts: { lampion?: boolean } = {},
): OrderView[] {
  const store = loadStore();
  const lampion = opts.lampion === true;
  return baseOrders(room, day).map((o) => {
    const doneBy = store.claims[o.id] ?? '';
    const done = doneBy.length > 0;
    const ready = !done && isReady(o, farm);
    const reward = resolvedReward(o, lampion);
    const { baseCoins: _bc, basePoints: _bp, ...rest } = o;
    return {
      ...rest,
      coins: reward.coins,
      points: reward.points,
      done, doneBy, ready,
      status: done
        ? `selesai - oleh ${doneBy}`
        : ready
          ? `siap disetor - tekan ${o.slot + 1}`
          : whyNot(o, farm),
    };
  });
}

/** A quote is everything needed to request or settle one hand-in. It is
 *  computed before the basket is touched so a rejected server claim never
 *  consumes the player's fish. */
export interface OrderQuote {
  ok: boolean;
  message: string;
  room: string;
  day: number;
  slot: number;
  coins: number;
  /** Points including the 3/3 bonus, and the Lampion +5 when active. */
  points: number;
  bonus: boolean;
  gift?: { npcId: string; subject: string };
  npcName: string;
}

export function quoteOrder(
  room: string, day: number, farm: Farm, slot: number,
  opts: { lampion?: boolean } = {},
): OrderQuote {
  const base = baseOrders(room, day).find((o) => o.slot === slot);
  if (!base) {
    return { ok: false, message: 'pesanan tidak ada', room, day, slot, coins: 0, points: 0, bonus: false, npcName: '' };
  }
  const store = loadStore();
  const empty = (message: string): OrderQuote => ({
    ok: false, message, room, day, slot, coins: 0, points: 0, bonus: false, npcName: base.npcName,
  });
  if (store.claims[base.id]) return empty(`sudah disetor ${store.claims[base.id]}`);
  if (!isReady(base, farm)) return empty(whyNot(base, farm));

  const reward = resolvedReward(base, opts.lampion === true);
  const allOthersDone = baseOrders(room, day)
    .filter((o) => o.slot !== slot)
    .every((o) => Boolean(store.claims[o.id]));
  const bonus = allOthersDone && !store.bonuses.includes(dayId(room, day));
  return {
    ok: true,
    message: 'siap',
    room, day, slot,
    coins: reward.coins,
    points: reward.points + (bonus ? BONUS_POINTS : 0),
    bonus,
    gift: { npcId: base.npcId, subject: base.subject },
    npcName: base.npcName,
  };
}

export interface SubmitResult {
  ok: boolean;
  message: string;
  /** NPC id and item name for the gift memory, when a hand-in succeeded. */
  gift?: { npcId: string; subject: string };
  /** True when this hand-in also completed all three orders for the day. */
  bonus?: boolean;
  /** Poin Lembah from this order, including bonus and Lampion. */
  points: number;
  /** Coins paid for this order. */
  coins: number;
}

/** Records a claim in the local mirror. Online, this is called when the room
 *  server broadcasts the accepted claim (or the join snapshot); offline it is
 *  called just before settling a local hand-in. */
export function recordOrderClaim(room: string, day: number, slot: number, who: string): boolean {
  const base = baseOrders(room, day).find((o) => o.slot === slot);
  if (!base) return false;
  const store = loadStore();
  if (store.claims[base.id]) return false;
  const cleanWho = (who || 'pemancing').slice(0, 24);
  store.claims[base.id] = cleanWho;
  saveStore(store);
  return true;
}

export interface SharedClaim {
  day: number;
  slot: number;
  who: string;
}

/** Replaces the local claim mirror for one room/day with the server's list.
 *  Called on join so a browser that still remembers a previous server run
 *  does not keep stale done marks. */
export function syncOrderClaims(room: string, day: number, claims: SharedClaim[]): void {
  const store = loadStore();
  const prefix = `${dayId(room, day)}:`;
  for (const key of Object.keys(store.claims)) {
    if (key.startsWith(prefix)) delete store.claims[key];
  }
  for (const claim of claims) {
    if (claim.day !== day) continue;
    const base = baseOrders(room, day).find((o) => o.slot === claim.slot);
    if (!base) continue;
    store.claims[base.id] = String(claim.who || 'pemancing').slice(0, 24);
  }
  saveStore(store);
}

/** Consumes the basket item or harvest for a quoted order and pays its coins.
 *  Points are paid by the caller (solo) or by the room server (online), so
 *  this function deliberately never touches the valley. */
export function settleOrder(
  room: string, day: number, farm: Farm, slot: number,
  _playerName: string, quote: OrderQuote,
): SubmitResult {
  const base = baseOrders(room, day).find((o) => o.slot === slot);
  if (!base || !quote.ok) return { ok: false, message: quote.message || 'pesanan tidak ada', points: 0, coins: 0 };
  if (base.kind === 'crop') {
    const have = farm.harvested[base.cropId ?? ''] ?? 0;
    if (have < base.count) {
      return { ok: false, message: whyNot(base, farm), points: 0, coins: 0 };
    }
    farm.harvested[base.cropId!] = have - base.count;
    if (farm.harvested[base.cropId!] <= 0) delete farm.harvested[base.cropId!];
  } else {
    const index = matchingCatch(base, farm.basket);
    if (index < 0) return { ok: false, message: whyNot(base, farm), points: 0, coins: 0 };
    farm.basket.splice(index, 1);
  }

  farm.coins += quote.coins;

  const store = loadStore();
  let bonus = false;
  const bid = dayId(room, day);
  if (quote.bonus && !store.bonuses.includes(bid)) {
    store.bonuses.push(bid);
    // Design v2: a 3/3 sweep gives +25 Poin Lembah and one pack of Udang
    // Sungai (5 casts), instead of the old 30 coins and cacing.
    grantBaitCasts('udang', 5);
    bonus = true;
  }
  saveStore(store);

  return {
    ok: true,
    message: bonus
      ? `pesanan ${base.npcName} selesai - +${quote.coins} koin, +${quote.points} poin - bonus 3/3: +25 poin & 5 umpan udang`
      : `pesanan ${base.npcName} selesai - +${quote.coins} koin, +${quote.points} poin`,
    gift: { npcId: base.npcId, subject: base.subject },
    bonus,
    points: quote.points,
    coins: quote.coins,
  };
}

/** Solo/offline hand-in: quote, claim locally, consume, pay. Online play uses
 *  quoteOrder + a server claim + settleOrder so a duplicate claim never eats
 *  a player's fish. */
export function submitOrder(
  room: string, day: number, farm: Farm, slot: number, playerName: string,
  opts: { lampion?: boolean } = {},
): SubmitResult {
  const quote = quoteOrder(room, day, farm, slot, opts);
  if (!quote.ok) return { ok: false, message: quote.message, points: 0, coins: 0 };
  recordOrderClaim(room, day, slot, playerName);
  return settleOrder(room, day, farm, slot, playerName, quote);
}
