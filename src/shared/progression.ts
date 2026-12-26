/** Pemulihan Lembah, Malam Lampion, and shared economy helpers.
 *
 *  Dependency-free on purpose: the client uses these functions for prompts,
 *  panels, order rewards and the solo fallback, while the room server uses the
 *  same thresholds to validate donations and unlock the extra garden beds. */

export const FARM_BASE_PLOT_COUNT = 12;
export const FARM_EXTRA_PLOT_COUNT = 4;
export const FARM_TOTAL_PLOT_COUNT = FARM_BASE_PLOT_COUNT + FARM_EXTRA_PLOT_COUNT;

export const VALLEY_MAX_POINTS = 3000;
export const VALLEY_DONATION_AMOUNTS = [100, 500, 2000] as const;
export const VALLEY_COINS_PER_POINT = 10;

export type ValleyTierId = 'lapak_ramai' | 'dermaga_terang' | 'kebun_berbunga' | 'lembah_pulih';

export interface ValleyTierDef {
  tier: 1 | 2 | 3 | 4;
  id: ValleyTierId;
  label: string;
  points: number;
  blurb: string;
}

export const VALLEY_TIERS: readonly ValleyTierDef[] = [
  {
    tier: 1, id: 'lapak_ramai', label: 'Lapak Ramai', points: 100,
    blurb: 'Diskon 10% di kios pancing dan papan bibit.',
  },
  {
    tier: 2, id: 'dermaga_terang', label: 'Dermaga Terang', points: 400,
    blurb: 'Ikan bernilai 70+ di Dermaga Tua lebih sering menggigit.',
  },
  {
    tier: 3, id: 'kebun_berbunga', label: 'Kebun Berbunga', points: 1200,
    blurb: 'Empat petak kebun baru terbuka.',
  },
  {
    tier: 4, id: 'lembah_pulih', label: 'Lembah Pulih', points: 3000,
    blurb: 'Pesta Raya saat Malam Lampion: ikan 90+ x1,5.',
  },
];

export interface ValleyContributor {
  name: string;
  coins: number;
  points: number;
}

/** What the client needs to draw the valley panel. Online it comes from the
 *  server; offline it is stored per room in localStorage. */
export interface ValleyView {
  points: number;
  contributors: ValleyContributor[];
}

export function emptyValleyView(): ValleyView {
  return { points: 0, contributors: [] };
}

/** Highest unlocked tier for a point total: 0, 1, 2, 3 or 4. */
export function valleyTier(points: number): 0 | 1 | 2 | 3 | 4 {
  let tier: 0 | 1 | 2 | 3 | 4 = 0;
  for (const def of VALLEY_TIERS) {
    if (points >= def.points) tier = def.tier;
  }
  return tier;
}

export function valleyTierDef(tier: number): ValleyTierDef | null {
  return VALLEY_TIERS.find((d) => d.tier === tier) ?? null;
}

export function nextValleyTier(points: number): ValleyTierDef | null {
  return VALLEY_TIERS.find((d) => points < d.points) ?? null;
}

export function clampValleyPoints(points: number): number {
  if (!Number.isFinite(points)) return 0;
  return Math.max(0, Math.min(VALLEY_MAX_POINTS, Math.floor(points)));
}

/** How many coins a donation can actually use right now. Keeps the last
 *  donation from overshooting the 3000 point cap. */
export function acceptedDonation(points: number, amount: number): number {
  const allowed = new Set<number>(VALLEY_DONATION_AMOUNTS);
  if (!allowed.has(amount)) return 0;
  const remaining = Math.max(0, VALLEY_MAX_POINTS - clampValleyPoints(points));
  return Math.min(amount, remaining * VALLEY_COINS_PER_POINT);
}

function cleanContributors(list: unknown): ValleyContributor[] {
  if (!Array.isArray(list)) return [];
  const byName = new Map<string, ValleyContributor>();
  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    const name = typeof r.name === 'string'
      ? r.name.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 24)
      : '';
    if (!name) continue;
    const coins = Math.max(0, Math.min(1_000_000, Math.floor(Number(r.coins) || 0)));
    if (coins <= 0) continue;
    const prev = byName.get(name);
    if (prev) prev.coins += coins;
    else byName.set(name, { name, coins, points: Math.floor(coins / VALLEY_COINS_PER_POINT) });
    if (byName.size >= 64) break;
  }
  return [...byName.values()]
    .map((c) => ({ ...c, points: Math.floor(c.coins / VALLEY_COINS_PER_POINT) }))
    .sort((a, b) => b.coins - a.coins || a.name.localeCompare(b.name))
    .slice(0, 24);
}

/** Accepts either the wire/local shape or an older/corrupt store and returns
 *  a safe view. Contributors are always derived from coins so a tampered
 *  points field cannot disagree with the leaderboard. */
export function sanitizeValleyView(value: unknown): ValleyView {
  if (!value || typeof value !== 'object') return emptyValleyView();
  const raw = value as Record<string, unknown>;
  return {
    points: clampValleyPoints(Number(raw.points)),
    contributors: cleanContributors(raw.contributors),
  };
}

export interface ValleyMutation {
  view: ValleyView;
  accepted: number;
  pointsAdded: number;
  tierBefore: number;
  tierAfter: number;
  unlocked: ValleyTierDef | null;
}

/** Adds a donation in coins. Returns a new view; does not touch the wallet. */
export function donateToValley(view: ValleyView, name: string, coins: number): ValleyMutation {
  const accepted = acceptedDonation(view.points, coins);
  const next: ValleyView = {
    points: view.points,
    contributors: view.contributors.map((c) => ({ ...c })),
  };
  const tierBefore = valleyTier(next.points);
  if (accepted <= 0) {
    return { view: next, accepted: 0, pointsAdded: 0, tierBefore, tierAfter: tierBefore, unlocked: null };
  }
  const pointsAdded = accepted / VALLEY_COINS_PER_POINT;
  next.points = clampValleyPoints(next.points + pointsAdded);
  const who = (name || 'pemancing').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 24) || 'pemancing';
  const existing = next.contributors.find((c) => c.name === who);
  if (existing) existing.coins += accepted;
  else next.contributors.push({ name: who, coins: accepted, points: 0 });
  next.contributors = cleanContributors(next.contributors);
  const tierAfter = valleyTier(next.points);
  return {
    view: next,
    accepted,
    pointsAdded,
    tierBefore,
    tierAfter,
    unlocked: tierAfter > tierBefore ? valleyTierDef(tierAfter) : null,
  };
}

/** Adds points earned by orders. Used directly by the solo fallback; the
 *  online room server performs the same clamp. */
export function addValleyPoints(view: ValleyView, points: number): { view: ValleyView; pointsAdded: number; tierBefore: number; tierAfter: number; unlocked: ValleyTierDef | null } {
  const before = clampValleyPoints(view.points);
  const tierBefore = valleyTier(before);
  const after = clampValleyPoints(before + Math.max(0, Math.floor(points)));
  const tierAfter = valleyTier(after);
  return {
    view: { points: after, contributors: view.contributors.map((c) => ({ ...c })) },
    pointsAdded: after - before,
    tierBefore,
    tierAfter,
    unlocked: tierAfter > tierBefore ? valleyTierDef(tierAfter) : null,
  };
}

// --------------------------------------------------------------- benefits

/** Lapak Ramai: 10% off rods, lines, hooks, baits and seeds. Rounded once at
 *  the till so a 24 coin bait costs 22 and a 700 coin rod costs 630. */
export function discountedPrice(base: number, active: boolean): number {
  if (!active) return Math.max(1, Math.round(base));
  return Math.max(1, Math.round(base * 0.9));
}

export function hasLapakRamai(points: number): boolean {
  return valleyTier(points) >= 1;
}

export function hasDermagaTerang(points: number): boolean {
  return valleyTier(points) >= 2;
}

export function unlockedPlotCount(points: number): number {
  return valleyTier(points) >= 3 ? FARM_TOTAL_PLOT_COUNT : FARM_BASE_PLOT_COUNT;
}

export function hasLembahPulih(points: number): boolean {
  return valleyTier(points) >= 4;
}

// ---------------------------------------------------------- Malam Lampion

export const LAMPION_DAY = 7;
export const LAMPION_START = 0.66;
export const LAMPION_END = 0.86;
export const LAMPION_FISH_ID = 'ikanlentera';
export const LAMPION_FISH_MUL = 3;
export const PESTA_RAYA_MIN_VALUE = 90;
export const PESTA_RAYA_MUL = 1.5;
export const DERMAGA_TERANG_MIN_VALUE = 70;
export const DERMAGA_TERANG_MUL = 1.25;

/** Mirrors `dayOfSeason(dayCount)` in season.ts without importing the client
 *  season module (which pulls palette and garment art). `dayCount` is the
 *  zero-based completed-days counter used by the rest of the game. */
export function dayOfSeasonNumber(dayCount: number): number {
  return (((Math.floor(dayCount) % 7) + 7) % 7) + 1;
}

/** True during dusk on day 7 of any season. The start and end are inclusive
 *  so a player landing on the boundary never sees a one-frame gap. */
export function isLampionWindow(dayCount: number, time: number): boolean {
  if (dayOfSeasonNumber(dayCount) !== LAMPION_DAY) return false;
  return time >= LAMPION_START && time <= LAMPION_END;
}

/** Lampion order payout: x1.5 rounded down to the nearest 5 coins. */
export function lampionOrderCoins(baseCoins: number): number {
  return Math.floor((Math.max(0, baseCoins) * 1.5) / 5) * 5;
}

/** Fishery identifiers used by villager place orders and `Catch.where`.
 *  The three district pools are their own fisheries on top of the seven
 *  named spots. */
export type FisheryId =
  | 'dermaga' | 'teluk' | 'tanjung' | 'muara' | 'sungai' | 'rawa' | 'lubuk'
  | 'parit' | 'neon' | 'rimbun' | 'kolam';

export const FISHERIES: readonly { id: FisheryId; label: string }[] = [
  { id: 'dermaga', label: 'Dermaga Tua' },
  { id: 'teluk', label: 'Teluk Eceng' },
  { id: 'tanjung', label: 'Tanjung Batu' },
  { id: 'muara', label: 'Muara Sungai' },
  { id: 'sungai', label: 'Sungai Bening' },
  { id: 'rawa', label: 'Rawa Teduh' },
  { id: 'lubuk', label: 'Lubuk Dalam' },
  { id: 'parit', label: 'Parit Benteng Lama' },
  { id: 'neon', label: 'Dermaga Neon' },
  { id: 'rimbun', label: 'Kolam Rimbun Cahaya' },
];

export function fisheryLabel(id: string): string {
  return FISHERIES.find((f) => f.id === id)?.label ?? id;
}

/** Maps a genre district to the fishery that lives in its water. */
export function districtFisheryId(districtId: string | null | undefined): FisheryId | null {
  if (districtId === 'benteng') return 'parit';
  if (districtId === 'neon') return 'neon';
  if (districtId === 'rimbun') return 'rimbun';
  return null;
}
