/** Solo world persistence.
 *
 *  The room server owns the clock, the weather and the shared plots while a
 *  player is online. Offline there was no such owner: closing the tab reset
 *  the clock to morning, rerolled the weather and wiped every local farm bed.
 *  A day is twenty real minutes, so no solo player ever reached midnight and
 *  came back to the same valley.
 *
 *  This module is the offline world keeper. It stores the minimum that makes
 *  a session continuous — day, time of day, weather state and the local farm
 *  plots — in one versioned localStorage record. Everything read back is
 *  treated as untrusted text: a damaged save falls back to a fresh morning
 *  rather than freezing the boot on `seasonForDay(NaN)`.
 *
 *  Kept free of DOM and game imports so the sanitizers can be checked in Node
 *  with a fake storage object (see tools/world-check.ts). */

import { CROP_STAGES, DAY_LENGTH_S, DAY_START, FARM_PLOT_COUNT } from '../../shared/constants';
import type { PlotState } from '../../shared/protocol';

export const WORLD_KEY = 'senja.world.v1';
export const WORLD_VERSION = 1;
export const MAX_WORLD_DAY = 1_000_000;
/** Seconds between weather rolls, matching the solo simulation in main.ts. */
export const WEATHER_ROLL_MIN_S = 120;
export const WEATHER_ROLL_MAX_S = 320;
export const WEATHER_FIRST_ROLL_S = 70;

/** One watered crop stage takes this long in both the room server and solo. */
export const STAGE_MS = (DAY_LENGTH_S * 1000) / 12;

export interface WorldSave {
  v: typeof WORLD_VERSION;
  day: number;
  /** Normalized time of day, 0..1. */
  time: number;
  /** Current eased rain amount, 0..1. */
  rain: number;
  /** Slow weather target the renderer eases toward. */
  rainTarget: number;
  /** Seconds left before the next weather roll. */
  nextWeather: number;
  plots: PlotState[];
  /** Wall-clock ms when the record was written, for offline crop catch-up. */
  savedAt: number;
}

export interface WorldState {
  day: number;
  time: number;
  rain: number;
  rainTarget: number;
  nextWeather: number;
  plots: readonly PlotState[];
  savedAt?: number;
}

/** Storage surface used here. `localStorage` satisfies it; tests pass a map. */
export interface WorldStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function numeric(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return Number.NaN;
}

/** Whole in-game days: finite, non-negative, integer, capped. `NaN` from a
 *  damaged `senja.day` becomes the fallback instead of poisoning the season. */
export function safeDay(value: unknown, fallback = 0): number {
  const n = numeric(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(MAX_WORLD_DAY, Math.floor(n)));
}

/** Normalized clock: finite, wrapped into [0, 1). */
export function safeTime(value: unknown, fallback = DAY_START): number {
  const n = numeric(value);
  if (!Number.isFinite(n)) return fallback;
  return ((n % 1) + 1) % 1;
}

export function safeUnit(value: unknown, fallback = 0): number {
  const n = numeric(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

function safeWeatherWait(value: unknown, fallback = WEATHER_FIRST_ROLL_S): number {
  const n = numeric(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(WEATHER_ROLL_MAX_S * 2, n));
}

function finiteTimestamp(value: unknown, fallback: number): number {
  const n = numeric(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.floor(n);
}

/** Rebuilds a complete, consistent plot list. Missing, extra or malformed
 *  entries become fresh empty beds so indices never shift. */
export function sanitizePlots(
  raw: unknown,
  options: { cropIds?: ReadonlySet<string>; now?: number } = {},
): PlotState[] {
  const now = options.now ?? Date.now();
  const source = Array.isArray(raw) ? raw : [];
  const plots: PlotState[] = [];
  for (let i = 0; i < FARM_PLOT_COUNT; i++) {
    const value = source[i];
    const item = value && typeof value === 'object' && !Array.isArray(value)
      ? value as Record<string, unknown>
      : null;

    let crop: string | null = null;
    if (item && typeof item.crop === 'string') {
      const id = item.crop.trim().toLowerCase();
      const shapeOk = /^[a-z][a-z0-9_]{0,15}$/.test(id);
      if (shapeOk && (!options.cropIds || options.cropIds.has(id))) crop = id;
    }

    let stage = item ? Math.floor(numeric(item.stage)) : -1;
    if (!Number.isFinite(stage)) stage = crop ? 1 : -1;
    let watered = Boolean(item?.watered);
    if (crop === null) {
      // Untilled is -1, tilled-but-empty is 0. A crop-less bed can be neither
      // planted nor watered, so clamp it to one of those two resting states.
      stage = stage < 0 ? -1 : 0;
      watered = false;
    } else {
      stage = Math.max(1, Math.min(CROP_STAGES, stage));
    }

    const t = finiteTimestamp(item?.t, now);
    // A timestamp in the future would make a bed grow instantly after the
    // clock is fixed; clamp it to now.
    const by = typeof item?.by === 'string'
      ? item.by.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 24)
      : '';
    plots.push({
      i,
      crop,
      stage,
      watered,
      t: Math.min(t, now),
      by: crop === null ? '' : by,
    });
  }
  return plots;
}

/** Validates a parsed record. Returns null when nothing trustworthy is there
 *  so the caller can begin a clean morning. */
export function normalizeWorld(
  raw: unknown,
  options: { cropIds?: ReadonlySet<string>; now?: number } = {},
): WorldSave | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const value = raw as Record<string, unknown>;
  if (value.v !== WORLD_VERSION) return null;
  const now = options.now ?? Date.now();

  const day = safeDay(value.day, 0);
  const time = safeTime(value.time, DAY_START);
  const rain = safeUnit(value.rain, 0);
  const rainTarget = safeUnit(value.rainTarget, 0);
  const nextWeather = safeWeatherWait(value.nextWeather, WEATHER_FIRST_ROLL_S);
  const savedAt = finiteTimestamp(value.savedAt, now);

  return {
    v: WORLD_VERSION,
    day,
    time,
    rain,
    rainTarget,
    nextWeather,
    plots: sanitizePlots(value.plots, { cropIds: options.cropIds, now }),
    savedAt,
  };
}

/** Reads `senja.world.v1`. Throws nothing: private mode, full storage and
 *  corrupted JSON all mean "start a fresh morning". */
export function loadWorld(
  storage: WorldStorage,
  options: { cropIds?: ReadonlySet<string>; now?: number } = {},
): WorldSave | null {
  try {
    const text = storage.getItem(WORLD_KEY);
    if (!text) return null;
    return normalizeWorld(JSON.parse(text) as unknown, options);
  } catch {
    return null;
  }
}

export function buildWorldRecord(input: WorldState, now = Date.now()): WorldSave {
  return {
    v: WORLD_VERSION,
    day: safeDay(input.day, 0),
    time: safeTime(input.time, DAY_START),
    rain: safeUnit(input.rain, 0),
    rainTarget: safeUnit(input.rainTarget, 0),
    nextWeather: safeWeatherWait(input.nextWeather, WEATHER_FIRST_ROLL_S),
    plots: sanitizePlots(input.plots, { now }),
    savedAt: finiteTimestamp(input.savedAt, now),
  };
}

/** Writes the record. Returns false when storage refuses the write. */
export function saveWorld(
  storage: WorldStorage,
  input: WorldState,
  now = Date.now(),
): boolean {
  try {
    storage.setItem(WORLD_KEY, JSON.stringify(buildWorldRecord(input, now)));
    return true;
  } catch {
    return false;
  }
}

/** Advances beds that were already watered when the tab closed. Mirrors the
 *  server rule: a finished stage dries the bed, so being away can finish the
 *  current stage but never grow a fresh one for free. Returns beds advanced. */
export function advancePlotsWhileAway(
  plots: PlotState[],
  elapsedMs: number,
  now = Date.now(),
  stageMs = STAGE_MS,
): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0 || !(stageMs > 0)) return 0;
  let advanced = 0;
  for (const p of plots) {
    if (!p.crop || p.stage < 1 || p.stage >= CROP_STAGES) continue;
    if (!p.watered) continue;
    if (elapsedMs < stageMs) continue;
    p.stage++;
    p.watered = false;
    p.t = now;
    advanced++;
  }
  return advanced;
}
