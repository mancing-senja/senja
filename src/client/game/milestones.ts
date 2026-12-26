/** Collection milestones.
 *
 *  The journal already remembers every species and its best grade; these
 *  thresholds turn that quiet record into a few moments worth noticing. A
 *  new angler gets a small nod for their first fish, and a collector gets a
 *  clear ladder all the way to eighty species.
 *
 *  Treasure and junk (anything worth six coins or less) are logged like any
 *  other catch but never count toward milestones. Rewards are paid once per
 *  browser and stored in localStorage, the same way tackle and NPC memories
 *  already survive offline sessions without needing a server schema change. */

import { SPECIES } from './fishing';
import { grantBaitCasts, type BaitId } from './shop';
import type { LogEntry } from './farm';

export interface Milestone {
  id: string;
  scope: 'species' | 'grade' | 'clean';
  /** Short line for the toast, e.g. "5 spesies" or "3 ikan Epik+". */
  label: string;
  threshold: number;
  gradeTier?: number;
  coins: number;
  bait?: { id: BaitId; casts: number };
  title?: string;
}

export const MILESTONES: readonly Milestone[] = [
  // Species ladder — the shape of the collection.
  { id: 'spesies:1', scope: 'species', label: 'spesies pertama', threshold: 1, coins: 50, title: 'Pemancing Baru' },
  { id: 'spesies:5', scope: 'species', label: '5 spesies', threshold: 5, coins: 150, bait: { id: 'cacing', casts: 6 }, title: 'Pengenal Air' },
  { id: 'spesies:10', scope: 'species', label: '10 spesies', threshold: 10, coins: 350, title: 'Penjaga Dermaga' },
  { id: 'spesies:20', scope: 'species', label: '20 spesies', threshold: 20, coins: 800, bait: { id: 'serangga', casts: 6 }, title: 'Pencari Arus' },
  { id: 'spesies:35', scope: 'species', label: '35 spesies', threshold: 35, coins: 1500, bait: { id: 'udang', casts: 5 }, title: 'Pembaca Danau' },
  { id: 'spesies:50', scope: 'species', label: '50 spesies', threshold: 50, coins: 2500, bait: { id: 'kilau', casts: 4 }, title: 'Penjelajah Empat Rasa' },
  { id: 'spesies:65', scope: 'species', label: '65 spesies', threshold: 65, coins: 4000, bait: { id: 'kilau', casts: 4 }, title: 'Pemburu Senja' },
  { id: 'spesies:80', scope: 'species', label: '80 spesies', threshold: 80, coins: 8000, title: 'Legenda Lembah' },

  // Grade ladder — bestGrade ever landed, counted per species.
  { id: 'grade:1:10', scope: 'grade', label: '10 ikan Bagus+', threshold: 10, gradeTier: 1, coins: 200 },
  { id: 'grade:1:40', scope: 'grade', label: '40 ikan Bagus+', threshold: 40, gradeTier: 1, coins: 800 },
  { id: 'grade:1:80', scope: 'grade', label: '80 ikan Bagus+', threshold: 80, gradeTier: 1, coins: 2000 },
  { id: 'grade:2:5', scope: 'grade', label: '5 ikan Langka+', threshold: 5, gradeTier: 2, coins: 300 },
  { id: 'grade:2:25', scope: 'grade', label: '25 ikan Langka+', threshold: 25, gradeTier: 2, coins: 1200 },
  { id: 'grade:2:60', scope: 'grade', label: '60 ikan Langka+', threshold: 60, gradeTier: 2, coins: 3000 },
  { id: 'grade:3:3', scope: 'grade', label: '3 ikan Epik+', threshold: 3, gradeTier: 3, coins: 500 },
  { id: 'grade:3:15', scope: 'grade', label: '15 ikan Epik+', threshold: 15, gradeTier: 3, coins: 2000 },
  { id: 'grade:3:40', scope: 'grade', label: '40 ikan Epik+', threshold: 40, gradeTier: 3, coins: 5000 },
  { id: 'grade:4:1', scope: 'grade', label: 'ikan Legendaris pertama', threshold: 1, gradeTier: 4, coins: 800 },
  { id: 'grade:4:5', scope: 'grade', label: '5 ikan Legendaris+', threshold: 5, gradeTier: 4, coins: 3000 },
  { id: 'grade:4:15', scope: 'grade', label: '15 ikan Legendaris+', threshold: 15, gradeTier: 4, coins: 8000 },
  { id: 'grade:5:1', scope: 'grade', label: 'ikan Mitos pertama', threshold: 1, gradeTier: 5, coins: 1500 },
  { id: 'grade:5:5', scope: 'grade', label: '5 ikan Mitos+', threshold: 5, gradeTier: 5, coins: 6000 },
  { id: 'grade:5:20', scope: 'grade', label: '20 ikan Mitos+', threshold: 20, gradeTier: 5, coins: 15000 },

  // Landing mastery — distinct fish ever brought ashore with a "mulus"
  // landing. Rapi landings do not count, so this rewards clean control.
  { id: 'mulus:10', scope: 'clean', label: '10 ikan landing Mulus', threshold: 10, coins: 300 },
  { id: 'mulus:40', scope: 'clean', label: '40 ikan landing Mulus', threshold: 40, coins: 1200 },
  { id: 'mulus:80', scope: 'clean', label: '80 ikan landing Mulus', threshold: 80, coins: 3000 },
];

/** Real fish only: the six oddities worth six coins or less are logged and
 *  sold, but asking a collector to count a rusty can as a species would be
 *  a small lie. */
const REAL_FISH = SPECIES.filter((s) => s.value >= 7);
export const FISH_SPECIES_COUNT = REAL_FISH.length;

const KEY = 'senja.milestones';

export function loadMilestones(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown;
    if (!Array.isArray(raw)) return [];
    const ids = new Set(MILESTONES.map((m) => m.id));
    return raw.filter((v): v is string => typeof v === 'string' && ids.has(v));
  } catch {
    return [];
  }
}

function saveMilestones(ids: string[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch { /* progress still lives in memory for this session */ }
}

export interface MilestoneProgress {
  species: number;
  total: number;
  /** Animals with bestGrade >= tier, indexed by tier 1..5. */
  grades: number[];
  /** Real fish landed at least once with a "mulus" landing. */
  clean: number;
}

export function milestoneProgress(log: Record<string, LogEntry>): MilestoneProgress {
  let species = 0;
  let clean = 0;
  const grades = [0, 0, 0, 0, 0, 0];
  for (const fish of REAL_FISH) {
    const entry = log[fish.id];
    if (!entry || entry.count <= 0) continue;
    species++;
    if ((entry.cleanCount ?? 0) > 0) clean++;
    for (let t = 1; t <= 5; t++) {
      if ((entry.bestGrade ?? 0) >= t) grades[t]++;
    }
  }
  return { species, total: REAL_FISH.length, grades, clean };
}

function reached(m: Milestone, p: MilestoneProgress): boolean {
  if (m.scope === 'species') return p.species >= m.threshold;
  if (m.scope === 'clean') return p.clean >= m.threshold;
  return p.grades[m.gradeTier ?? 0] >= m.threshold;
}

/** Checks every threshold, pays the ones reached for the first time, and
 *  returns them so the caller can show a toast. Coins are added directly;
 *  bait grants go through the tackle shop's clamped helper. */
export function collectMilestones(
  log: Record<string, LogEntry>, farm: { coins: number },
): Milestone[] {
  const claimed = new Set(loadMilestones());
  const progress = milestoneProgress(log);
  const gained: Milestone[] = [];
  for (const m of MILESTONES) {
    if (claimed.has(m.id) || !reached(m, progress)) continue;
    claimed.add(m.id);
    farm.coins += m.coins;
    if (m.bait) grantBaitCasts(m.bait.id, m.bait.casts);
    gained.push(m);
  }
  if (gained.length) saveMilestones([...claimed]);
  return gained;
}

/** Distinct real fish caught (treasures excluded). Used for the room board
 *  and the journal header so "80 ikan" never counts a rusty can. */
export function caughtFishSpecies(log: Record<string, LogEntry>): number {
  let count = 0;
  for (const fish of REAL_FISH) {
    if ((log[fish.id]?.count ?? 0) > 0) count++;
  }
  return count;
}

/** Latest collection title earned, or null before the first milestone. */
export function currentTitle(log: Record<string, LogEntry>): string | null {
  const claimed = new Set(loadMilestones());
  let title: string | null = null;
  for (const m of MILESTONES) {
    if (m.title && claimed.has(m.id)) title = m.title;
  }
  // A profile restored on a new browser has the log but not the local list;
  // derive the title from the log so it does not look empty.
  if (!title) {
    const p = milestoneProgress(log);
    for (const m of MILESTONES) {
      if (m.title && reached(m, p)) title = m.title;
    }
  }
  return title;
}
