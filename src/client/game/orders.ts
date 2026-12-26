/** Daily villager orders.
 *
 *  Senja has a lake full of fish and a garden full of crops, but until now
 *  nothing asked the player to go looking for a particular one. These three
 *  orders are the day's small, gentle direction: one fish, one harvest, and
 *  one excuse to visit a corner of the map.
 *
 *  The list is deterministic per room code and in-game day, so everyone in
 *  the same room sees the same three requests without the server having to
 *  send anything. Completion is stored locally per room/day for now; the
 *  reward is paid by the client, which matches how coins, the basket and the
 *  farm already work. No AI is involved and the game stays playable offline. */

import { CROP_INFO, type Farm } from './farm';
import { SPECIES, type Catch } from './fishing';
import { grantBaitCasts } from './shop';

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
  coins: number;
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

/** Fish that can reasonably be asked for: not junk, not treasure, and not
 *  the handful of trophy species whose base value puts them out of reach of
 *  a casual afternoon. */
function orderableFish(): typeof SPECIES {
  return SPECIES.filter((s) => s.value >= 8 && s.value <= 90);
}

const SPOTS: readonly { id: string; label: string }[] = [
  { id: 'dermaga', label: 'Dermaga Tua' },
  { id: 'teluk', label: 'Teluk Eceng' },
  { id: 'tanjung', label: 'Tanjung Batu' },
  { id: 'muara', label: 'Muara Sungai' },
  { id: 'sungai', label: 'Sungai Bening' },
  { id: 'rawa', label: 'Rawa Teduh' },
  { id: 'lubuk', label: 'Lubuk Dalam' },
];

interface BaseOrder extends Omit<DailyOrder, 'done' | 'doneBy'> {}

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
    coins: Math.round(fish.value * 1.6) + 12,
    request: `Butuh 1 ${fish.label} buat ${pick(FISH_REASONS, `${seed}:fr`)}.`,
    subject: fish.label,
  });

  // Slot 1 — one harvest. Cheap crops ask for two, pricier ones for one.
  const crops = Object.keys(CROP_INFO);
  const crop = pick(crops, `${seed}:crop`);
  const info = CROP_INFO[crop];
  const count = info.sell >= 40 ? 1 : 2;
  out.push({
    id: `${seed}:1`, slot: 1, kind: 'crop',
    npcId: npc1.id, npcName: npc1.name,
    cropId: crop, count,
    coins: Math.round(info.sell * 1.5 * count) + 10,
    request: `Minta ${count} ${info.label} segar buat ${pick(CROP_REASONS, `${seed}:cr`)}.`,
    subject: info.label,
  });

  // Slot 2 — alternates by day: a grade request on odd days, a place
  // request on even days. Both are deliberately loose so any good session
  // can satisfy them without a checklist.
  if (day % 2 === 1) {
    const rare = day % 3 === 0;
    const tier = rare ? 2 : 1;
    out.push({
      id: `${seed}:2`, slot: 2, kind: 'grade',
      npcId: npc2.id, npcName: npc2.name,
      minGrade: tier, gradeLabel: rare ? 'Langka' : 'Bagus', count: 1,
      coins: rare ? 320 : 160,
      request: `Cari 1 ikan ${rare ? 'Langka' : 'Bagus'} ke atas buat ${pick(GRADE_REASONS, `${seed}:gr`)}.`,
      subject: `ikan ${rare ? 'Langka' : 'Bagus'}`,
    });
  } else {
    const spot = pick(SPOTS, `${seed}:spot`);
    out.push({
      id: `${seed}:2`, slot: 2, kind: 'place',
      npcId: npc2.id, npcName: npc2.name,
      spotId: spot.id, spotLabel: spot.label, count: 1,
      coins: 140,
      request: `Mau 1 ikan dari ${spot.label}, ${pick(PLACE_REASONS, `${seed}:pr`)}.`,
      subject: `ikan ${spot.label}`,
    });
  }

  cacheKey = key;
  cacheBase = out;
  return out;
}

const STORE_KEY = 'senja.orders';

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

/** Which basket entry would satisfy this order, or -1. */
function matchingCatch(order: BaseOrder, basket: Catch[]): number {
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

/** Current orders with completion and readiness filled in for the HUD. */
export function ordersFor(room: string, day: number, farm: Farm): OrderView[] {
  const store = loadStore();
  return baseOrders(room, day).map((o) => {
    const doneBy = store.claims[o.id] ?? '';
    const done = doneBy.length > 0;
    const ready = !done && isReady(o, farm);
    return {
      ...o,
      done, doneBy, ready,
      status: done
        ? `selesai - oleh ${doneBy}`
        : ready
          ? `siap disetor - tekan ${o.slot + 1}`
          : whyNot(o, farm),
    };
  });
}

export interface SubmitResult {
  ok: boolean;
  message: string;
  /** NPC id and item name for the gift memory, when a hand-in succeeded. */
  gift?: { npcId: string; subject: string };
  /** True when this hand-in also completed all three orders for the day. */
  bonus?: boolean;
}

/** Hands in one order. Consumes exactly one matching basket entry or the
 *  requested harvest count, pays the reward, and marks the day complete. */
export function submitOrder(
  room: string, day: number, farm: Farm, slot: number, playerName: string,
): SubmitResult {
  const store = loadStore();
  const base = baseOrders(room, day).find((o) => o.slot === slot);
  if (!base) return { ok: false, message: 'pesanan tidak ada' };
  if (store.claims[base.id]) {
    return { ok: false, message: `sudah disetor ${store.claims[base.id]}` };
  }
  if (base.kind === 'crop') {
    const have = farm.harvested[base.cropId ?? ''] ?? 0;
    if (have < base.count) return { ok: false, message: whyNot(base, farm) };
    farm.harvested[base.cropId!] = have - base.count;
    if (farm.harvested[base.cropId!] <= 0) delete farm.harvested[base.cropId!];
  } else {
    const index = matchingCatch(base, farm.basket);
    if (index < 0) return { ok: false, message: whyNot(base, farm) };
    farm.basket.splice(index, 1);
  }

  const who = (playerName || 'pemancing').slice(0, 24);
  store.claims[base.id] = who;
  farm.coins += base.coins;

  const allDone = baseOrders(room, day).every((o) => Boolean(store.claims[o.id]));
  let bonus = false;
  if (allDone && !store.bonuses.includes(base.id.split(':').slice(0, -1).join(':'))) {
    const dayId = base.id.split(':').slice(0, -1).join(':');
    store.bonuses.push(dayId);
    farm.coins += 30;
    grantBaitCasts('cacing', 6);
    bonus = true;
  }
  saveStore(store);

  return {
    ok: true,
    message: bonus
      ? `pesanan ${base.npcName} selesai - +${base.coins} koin - bonus 3/3: +30 koin, +6 umpan cacing`
      : `pesanan ${base.npcName} selesai - +${base.coins} koin`,
    gift: { npcId: base.npcId, subject: base.subject },
    bonus,
  };
}
