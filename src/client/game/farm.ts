/** The farm half of the loop: sell what you caught, buy seeds, plant them
 *  in the shared plots, water, wait, harvest.
 *
 *  Plots are shared by everyone in the room on purpose. Watering a plot
 *  somebody else planted, and finding your tomatoes grown while you were
 *  away, is most of the reason to be in a room together at all. */

import { CROP_STAGES, TILE } from '../../shared/constants';
import type { PlotState } from '../../shared/protocol';
import { C } from '../art/palette';
import '../art/crops-extra';
import { CROP_LOOKS } from '../art/props';
import { textWidth } from '../art/font';
import { Blend } from '../engine/batch';
import type { Draw } from '../render/draw';
import type { Renderable } from '../render/scene';
import type { WorldMap } from '../world/map';
import { speciesById, type Catch } from './fishing';
import { gradeById } from './grade';
import type { LocalPlayer } from './player';
import {
  addBait, baitCount, gearCondition, nextHook, nextLine, nextRod,
  repairAll, repairCost, selectedBait,
  upgradeHook, upgradeLine, upgradeRod,
} from './shop';

export const CROPS = Object.keys(CROP_LOOKS);

export const CROP_INFO: Record<string, { label: string; seed: number; sell: number }> = {
  tomat: { label: 'Tomat', seed: 10, sell: 26 },
  labu: { label: 'Labu', seed: 16, sell: 44 },
  terong: { label: 'Terong', seed: 13, sell: 34 },
  jagung: { label: 'Jagung', seed: 8, sell: 22 },
  cabai: { label: 'Cabai', seed: 7, sell: 19 },
  kacangpanjang: { label: 'Kacang Panjang', seed: 12, sell: 32 },
};

export interface Prompt {
  text: string;
  x: number;
  y: number;
}

export type FarmAction =
  | { kind: 'plot'; i: number; op: 'till' | 'plant' | 'water' | 'harvest'; crop?: string }
  | { kind: 'sell' }
  | { kind: 'buy'; crop?: string; shop?: 'rod' | 'line' | 'hook' | 'bait' | 'service' };

const REACH = 22;

export interface LogEntry {
  count: number;
  best: number;
  /** Highest grade tier ever landed of this species. */
  bestGrade: number;
  /** Landing quality tier: kasar 0, rapi 1, mulus 2. */
  bestQuality: number;
  /** Number of genuinely controlled "mulus" shore landings. */
  cleanCount: number;
}

/** Local mirror of the farm half of the profile. The server keeps coins and
 *  the journal when it is reachable; this keeps the basket, seeds, harvest
 *  and offline solo progress from vanishing whenever the tab closes. */
const LOCAL_KEY = 'senja.farm.v1';

interface SavedCatch {
  s: string;
  cm: number;
  coins: number;
  perfect: boolean;
  quality: string;
  qualityScore: number;
  grade: string;
  where?: string;
}

export class Farm {
  coins = 30;
  seeds: Record<string, number> = {
    tomat: 3, labu: 0, terong: 0, jagung: 2, cabai: 0, kacangpanjang: 0,
  };
  basket: Catch[] = [];
  harvested: Record<string, number> = {};
  selected = 0;
  /** Highest catch count already written to local storage; main.ts keeps
   *  player.caught in step with it so veteran detection and offline stats
   *  survive a reload. */
  savedCaught = 0;
  private shopSelected: 'rod' | 'line' | 'hook' | 'bait' | 'service' = 'rod';
  private promptMode: 'crop' | 'shop' = 'crop';

  constructor() {
    this.loadLocal();
  }

  /** Set each frame by `findPrompt`. */
  prompt: Prompt | null = null;
  private pendingAction: FarmAction | null = null;

  get selectedCrop(): string {
    return CROPS[this.selected % CROPS.length];
  }

  cycleCrop(): void {
    if (this.promptMode === 'shop') {
      const tabs: Array<'rod' | 'line' | 'hook' | 'bait' | 'service'> =
        ['rod', 'line', 'hook', 'bait', 'service'];
      const i = tabs.indexOf(this.shopSelected);
      this.shopSelected = tabs[(i + 1) % tabs.length];
      return;
    }
    this.selected = (this.selected + 1) % CROPS.length;
  }


  /** What has been caught at least once, and the biggest of each. The log
   *  is the reason to keep casting once coins stop mattering. */
  log: Record<string, LogEntry> = {};

  addCatch(c: Catch): void {
    this.basket.push(c);
    const e = this.log[c.species.id] ?? {
      count: 0, best: 0, bestGrade: 0, bestQuality: 0, cleanCount: 0,
    };
    e.count++;
    e.best = Math.max(e.best, c.cm);
    // The best grade ever landed, so the journal can show the species at
    // its finest rather than always at its plainest.
    e.bestGrade = Math.max(e.bestGrade ?? 0, c.grade.tier);
    const qualityTier = c.quality === 'mulus' ? 2 : c.quality === 'rapi' ? 1 : 0;
    e.bestQuality = Math.max(e.bestQuality ?? 0, qualityTier);
    if (c.quality === 'mulus') e.cleanCount = (e.cleanCount ?? 0) + 1;
    this.log[c.species.id] = e;
    this.saveLocal();
  }

  /** Writes the local mirror. Pass the player's catch counter so it stays in
   *  sync; callers that only touch the farm can omit it. */
  saveLocal(caught?: number): void {
    if (typeof caught === 'number' && Number.isFinite(caught)) {
      this.savedCaught = Math.max(this.savedCaught, Math.max(0, Math.floor(caught)));
    }
    try {
      const basket: SavedCatch[] = this.basket.slice(-64).map((c) => ({
        s: c.species.id, cm: c.cm, coins: c.coins, perfect: c.perfect,
        quality: c.quality, qualityScore: c.qualityScore, grade: c.grade.id,
        ...(c.where ? { where: c.where } : {}),
      }));
      localStorage.setItem(LOCAL_KEY, JSON.stringify({
        coins: this.coins, caught: this.savedCaught, seeds: this.seeds,
        harvested: this.harvested, basket, log: this.log,
      }));
    } catch { /* private mode or full storage: game continues in memory */ }
  }

  private loadLocal(): void {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? 'null') as Record<string, unknown> | null;
      if (!raw || typeof raw !== 'object') return;
      const num = (v: unknown, lo: number, hi: number, fallback: number): number => {
        const n = Number(v);
        return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fallback;
      };
      if (Number.isFinite(Number(raw.coins))) this.coins = Math.max(0, Math.floor(Number(raw.coins)));
      this.savedCaught = Math.max(0, Math.floor(num(raw.caught, 0, 1e7, 0)));

      if (raw.seeds && typeof raw.seeds === 'object') {
        for (const crop of CROPS) {
          const n = (raw.seeds as Record<string, unknown>)[crop];
          if (n !== undefined) this.seeds[crop] = Math.floor(num(n, 0, 9999, this.seeds[crop] ?? 0));
        }
      }
      if (raw.harvested && typeof raw.harvested === 'object') {
        this.harvested = {};
        for (const crop of CROPS) {
          const n = Math.floor(num((raw.harvested as Record<string, unknown>)[crop], 0, 9999, 0));
          if (n > 0) this.harvested[crop] = n;
        }
      }
      if (raw.log && typeof raw.log === 'object' && !Array.isArray(raw.log)) {
        this.log = {};
        for (const [id, value] of Object.entries(raw.log as Record<string, unknown>)) {
          if (!value || typeof value !== 'object' || !speciesById(id)) continue;
          const e = value as Record<string, unknown>;
          const entry: LogEntry = {
            count: Math.floor(num(e.count, 0, 1e7, 0)),
            best: num(e.best, 0, 999, 0),
            bestGrade: Math.floor(num(e.bestGrade, 0, 5, 0)),
            bestQuality: Math.floor(num(e.bestQuality, 0, 2, 0)),
            cleanCount: Math.floor(num(e.cleanCount, 0, 1e7, 0)),
          };
          if (entry.count > 0) this.log[id] = entry;
        }
      }
      if (Array.isArray(raw.basket)) {
        this.basket = [];
        for (const item of raw.basket.slice(-64)) {
          if (!item || typeof item !== 'object') continue;
          const c = item as Partial<SavedCatch>;
          const species = typeof c.s === 'string' ? speciesById(c.s) : undefined;
          if (!species) continue;
          const quality = c.quality === 'mulus' ? 'mulus' : c.quality === 'rapi' ? 'rapi' : 'kasar';
          this.basket.push({
            species,
            cm: num(c.cm, species.minCm, species.maxCm, species.minCm),
            coins: Math.floor(num(c.coins, 0, 1e6, 1)),
            perfect: c.perfect === true,
            quality,
            qualityScore: num(c.qualityScore, 0, 1, quality === 'mulus' ? 0.9 : quality === 'rapi' ? 0.65 : 0.3),
            grade: gradeById(typeof c.grade === 'string' ? (c.grade as Parameters<typeof gradeById>[0]) : 'biasa'),
            ...(typeof c.where === 'string' ? { where: c.where.slice(0, 24) } : {}),
          });
        }
      }
    } catch { /* corrupt save: start clean rather than crash the boot */ }
  }

  get basketValue(): number {
    let v = 0;
    for (const c of this.basket) v += c.coins;
    for (const [crop, n] of Object.entries(this.harvested)) {
      v += (CROP_INFO[crop]?.sell ?? 10) * n;
    }
    return v;
  }

  get basketCount(): number {
    let n = this.basket.length;
    for (const v of Object.values(this.harvested)) n += v;
    return n;
  }

  /** Works out what the player is standing next to and what pressing E
   *  would do there. Returns the action without performing it. */
  findPrompt(p: LocalPlayer, map: WorldMap, plots: PlotState[]): FarmAction | null {
    this.prompt = null;
    this.pendingAction = null;
    this.promptMode = 'crop';

    // --- shop counter: the crate outside the cabin. Match the tagged role
    // rather than the first crate in the y-sorted prop list.
    const crate = map.props.find((pr) => pr.kind === 'crate' && pr.role === 'sell')
      ?? map.props.find((pr) => pr.kind === 'crate');
    if (crate && near(p, crate.x, crate.y, 26)) {
      if (this.basketCount > 0) {
        this.prompt = { text: `[E] jual ${this.basketCount} — ${this.basketValue} koin`, x: crate.x, y: crate.y - 20 };
        this.pendingAction = { kind: 'sell' };
      } else {
        this.prompt = { text: 'keranjang kosong', x: crate.x, y: crate.y - 20 };
      }
      return this.pendingAction;
    }

    // --- village stall: optional fishing conveniences, never requirements
    const stall = map.props.find((pr) => pr.kind === 'stall');
    if (stall && near(p, stall.x, stall.y, 30)) {
      this.promptMode = 'shop';
      if (this.shopSelected === 'rod') {
        const next = nextRod();
        if (next) {
          this.prompt = {
            text: `[E] ${next.label} ${next.cost} koin  [Q] berikut`,
            x: stall.x, y: stall.y - 30,
          };
          this.pendingAction = { kind: 'buy', shop: 'rod' };
        } else {
          this.prompt = { text: 'joran maksimal  [Q] berikut', x: stall.x, y: stall.y - 30 };
        }
      } else if (this.shopSelected === 'line') {
        const next = nextLine();
        if (next) {
          this.prompt = {
            text: `[E] ${next.label} ${next.cost} koin  [Q] berikut`,
            x: stall.x, y: stall.y - 30,
          };
          this.pendingAction = { kind: 'buy', shop: 'line' };
        } else {
          this.prompt = { text: 'senar maksimal  [Q] berikut', x: stall.x, y: stall.y - 30 };
        }
      } else if (this.shopSelected === 'hook') {
        const next = nextHook();
        if (next) {
          this.prompt = {
            text: `[E] ${next.label} ${next.cost} koin  [Q] berikut`,
            x: stall.x, y: stall.y - 30,
          };
          this.pendingAction = { kind: 'buy', shop: 'hook' };
        } else {
          this.prompt = { text: 'kail maksimal  [Q] berikut', x: stall.x, y: stall.y - 30 };
        }
      } else if (this.shopSelected === 'bait') {
        const bait = selectedBait();
        const have = baitCount(bait.id);
        if (have >= 60) {
          this.prompt = {
            text: `${bait.label} penuh (${have})  [R] jenis  [Q] berikut`,
            x: stall.x, y: stall.y - 30,
          };
        } else {
          this.prompt = {
            text: `[E] ${bait.label} ${bait.casts}x ${bait.cost} · sisa ${have}  [R] jenis [Q] berikut`,
            x: stall.x, y: stall.y - 30,
          };
          this.pendingAction = { kind: 'buy', shop: 'bait' };
        }
      } else {
        const c = gearCondition();
        const cost = repairCost();
        const status = `J${Math.round(c.rod)} S${Math.round(c.line)} K${Math.round(c.hook)}`;
        if (cost <= 0) {
          this.prompt = {
            text: `alat prima · ${status}  [Q] berikut`,
            x: stall.x, y: stall.y - 30,
          };
        } else {
          this.prompt = {
            text: `[E] servis ${cost} koin · ${status}  [Q] berikut`,
            x: stall.x, y: stall.y - 30,
          };
          this.pendingAction = { kind: 'buy', shop: 'service' };
        }
      }
      return this.pendingAction;
    }

    // --- seed sign by the plots (tagged so quay mast signs do not win the
    // lookup just because they sit higher on the map).
    const sign = map.props.find((pr) => pr.kind === 'sign' && pr.role === 'seed')
      ?? map.props.find((pr) => pr.kind === 'sign');
    if (sign && near(p, sign.x, sign.y, 24)) {
      const crop = this.selectedCrop;
      const info = CROP_INFO[crop];
      this.prompt = {
        text: `[E] beli bibit ${info.label} ${info.seed}  [Q] ganti`,
        x: sign.x, y: sign.y - 22,
      };
      this.pendingAction = { kind: 'buy', crop };
      return this.pendingAction;
    }

    // --- plots
    let best: { i: number; d: number; tx: number; ty: number } | null = null;
    for (const plot of map.plots) {
      const cx = plot.tx * TILE + TILE;
      const cy = plot.ty * TILE + TILE;
      const d = Math.hypot(p.x - cx, p.y - cy);
      if (d < REACH && (!best || d < best.d)) best = { i: plot.i, d, tx: plot.tx, ty: plot.ty };
    }
    if (!best) return null;

    const st = plots[best.i];
    const px = best.tx * TILE + TILE;
    const py = best.ty * TILE;
    if (!st || st.stage === -1) {
      this.prompt = { text: '[E] cangkul', x: px, y: py };
      this.pendingAction = { kind: 'plot', i: best.i, op: 'till' };
    } else if (!st.crop) {
      const crop = this.selectedCrop;
      const have = this.seeds[crop] ?? 0;
      if (have > 0) {
        this.prompt = { text: `[E] tanam ${CROP_INFO[crop].label} (${have})  [Q] ganti`, x: px, y: py };
        this.pendingAction = { kind: 'plot', i: best.i, op: 'plant', crop };
      } else {
        this.prompt = { text: `bibit ${CROP_INFO[crop].label} habis  [Q] ganti`, x: px, y: py };
      }
    } else if (st.stage >= CROP_STAGES) {
      this.prompt = { text: `[E] panen ${CROP_INFO[st.crop]?.label ?? st.crop}`, x: px, y: py };
      this.pendingAction = { kind: 'plot', i: best.i, op: 'harvest', crop: st.crop };
    } else if (!st.watered) {
      this.prompt = { text: '[E] siram', x: px, y: py };
      this.pendingAction = { kind: 'plot', i: best.i, op: 'water' };
    } else {
      this.prompt = { text: `${CROP_INFO[st.crop]?.label ?? st.crop} lagi tumbuh`, x: px, y: py };
    }
    return this.pendingAction;
  }

  /** Applies the local half of an action. The server owns plot state, so
   *  planting only spends the seed here and the plot updates when the
   *  server echoes it back. */
  apply(a: FarmAction): boolean {
    let ok = false;
    switch (a.kind) {
      case 'sell': {
        if (this.basketCount === 0) return false;
        this.coins += this.basketValue;
        this.basket = [];
        this.harvested = {};
        ok = true;
        break;
      }
      case 'buy': {
        if (a.shop === 'rod') {
          const next = nextRod();
          if (!next || this.coins < next.cost) return false;
          this.coins -= next.cost;
          upgradeRod();
          ok = true;
        } else if (a.shop === 'line') {
          const next = nextLine();
          if (!next || this.coins < next.cost) return false;
          this.coins -= next.cost;
          upgradeLine();
          ok = true;
        } else if (a.shop === 'hook') {
          const next = nextHook();
          if (!next || this.coins < next.cost) return false;
          this.coins -= next.cost;
          upgradeHook();
          ok = true;
        } else if (a.shop === 'bait') {
          const bait = selectedBait();
          if (baitCount(bait.id) >= 60 || this.coins < bait.cost) return false;
          this.coins -= bait.cost;
          addBait();
          ok = true;
        } else if (a.shop === 'service') {
          const cost = repairCost();
          if (cost <= 0 || this.coins < cost) return false;
          this.coins -= cost;
          repairAll();
          ok = true;
        } else {
          const info = a.crop ? CROP_INFO[a.crop] : undefined;
          if (!info || !a.crop || this.coins < info.seed) return false;
          this.coins -= info.seed;
          this.seeds[a.crop] = (this.seeds[a.crop] ?? 0) + 1;
          ok = true;
        }
        break;
      }
      case 'plot': {
        if (a.op === 'plant') {
          const crop = a.crop!;
          if ((this.seeds[crop] ?? 0) <= 0) return false;
          this.seeds[crop]--;
        }
        if (a.op === 'harvest' && a.crop) this.collect(a.crop);
        ok = true;
        break;
      }
    }
    if (ok) this.saveLocal();
    return ok;
  }

  /** Called when the server confirms a harvest that this player triggered. */
  collect(crop: string): void {
    this.harvested[crop] = (this.harvested[crop] ?? 0) + 1;
    this.saveLocal();
  }

  /** Crops are entities, not tiles — they need to y-sort against players. */
  renderables(d: Draw, map: WorldMap, plots: PlotState[], time: number): Renderable[] {
    const out: Renderable[] = [];
    for (const plot of map.plots) {
      const st = plots[plot.i];
      if (!st || !st.crop || st.stage < 1) continue;
      const stage = Math.min(CROP_STAGES, st.stage);
      const name = `crop_${st.crop}_${stage}`;
      const x = plot.tx * TILE + TILE;
      const y = plot.ty * TILE + TILE + 2;
      const sway = Math.sin(time * 1.1 + plot.i) * 0.8;
      out.push({
        y,
        draw: () => {
          // Damp soil reads as watered without needing a second tileset.
          if (st.watered) {
            d.rect(plot.tx * TILE, plot.ty * TILE, TILE * 2, TILE, C.WaterDp, 0.18);
          }
          // A ready crop gets a faint halo so it is findable across the field.
          if (stage >= CROP_STAGES) {
            const pulse = 0.35 + 0.25 * Math.sin(time * 2.2 + plot.i);
            d.sprite('glow32', x - 16, y - 24, {
              tint: [1, 0.9, 0.6], alpha: pulse * 0.35, blend: Blend.Add,
            });
          }
          d.spriteFoot(name, x + sway, y);
        },
      });
    }
    return out;
  }

  drawPrompt(d: Draw): void {
    if (!this.prompt) return;
    const w = textWidth(this.prompt.text);
    const x = Math.round(this.prompt.x - w / 2);
    const y = Math.round(this.prompt.y - 6);
    d.rect(x - 3, y - 2, w + 6, 11, C.InkDeep, 0.6);
    d.frameRect(x - 3, y - 2, w + 6, 11, C.Slate, 0.5);
    d.text(this.prompt.text, x, y, C.White);
  }
}

function near(p: LocalPlayer, x: number, y: number, r: number): boolean {
  return Math.hypot(p.x - x, p.y - y) < r;
}
