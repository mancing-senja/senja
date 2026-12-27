/** Buku Kartu: one saved "best card" memory per species, per browser.
 *
 *  P0 Mancing Hidup gives every catch an earned epithet, but the card lives
 *  only for the few seconds it is on screen. This book keeps the best one
 *  for each fish so the journal can show where, when and in what weather it
 *  was caught. It is a keepsake, not a currency, score or leaderboard: the
 *  only reward for a better card is a nicer memory.
 *
 *  Stored separately from the server profile and the farm mirror on purpose.
 *  Old saves stay readable, rooms never send card data, and losing this key
 *  only clears the keepsakes. Every field read from localStorage is treated
 *  as untrusted text, in the same spirit as world-save.ts. */

import { fisheryLabel } from '../../shared/progression';

export const CARD_BOOK_KEY = 'senja.kartu.v1';
export const CARD_BOOK_VERSION = 1 as const;
/** A little above the 86 species in the roster; anything past this is junk. */
export const CARD_BOOK_MAX = 120;
export const CARD_EPITHET_MAX = 15;
export const CARD_PLACE_MAX = 24;

export const CARD_PHASES = ['pagi', 'siang', 'senja', 'malam'] as const;
export type CardPhase = (typeof CARD_PHASES)[number];

export const CARD_QUALITIES = ['kasar', 'rapi', 'mulus'] as const;
export type CardQuality = (typeof CARD_QUALITIES)[number];

export interface BestCard {
  /** Earned catch-card nickname, at most 15 characters like the card itself. */
  epithet: string;
  /** Length in cm. Integer, matching rollCatchSize(). */
  cm: number;
  /** Grade tier 0..5; labels and colours stay in grade.ts. */
  gradeTier: number;
  quality: CardQuality;
  /** Fishery id from Catch.where; displayed through placeWord(). */
  where: string;
  phase: CardPhase;
  /** Rain at the moment of the catch, 0..1. */
  rain: number;
  /** Season label at the catch ("Semi", "Panas", ...). */
  season: string;
  /** In-game day counter when the card was earned. */
  day: number;
  /** Wall-clock milliseconds, for stable ordering/debugging only. */
  savedAt: number;
}

export interface CardInput {
  speciesId: string;
  epithet: string;
  cm: number;
  gradeTier: number;
  quality: string;
  where?: string;
  phase: string;
  rain: number;
  season: string;
  day: number;
  now?: number;
}

/** Minimal slice of Storage; lets Node tests pass a tiny map-backed stub. */
export interface CardStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): CardStorage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function clampNum(v: unknown, lo: number, hi: number, fallback: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(lo, Math.min(hi, n));
}

function cleanText(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function cleanSpeciesId(v: unknown): string {
  if (typeof v !== 'string') return '';
  const id = v.trim();
  if (id === '__proto__' || id === 'prototype' || id === 'constructor') return '';
  return /^[a-z0-9_-]{1,48}$/i.test(id) ? id : '';
}

function asQuality(v: unknown): CardQuality | null {
  return v === 'kasar' || v === 'rapi' || v === 'mulus' ? v : null;
}

function asPhase(v: unknown): CardPhase {
  return v === 'pagi' || v === 'siang' || v === 'senja' || v === 'malam' ? v : 'pagi';
}

export function qualityRank(q: CardQuality): number {
  return q === 'mulus' ? 2 : q === 'rapi' ? 1 : 0;
}

/** Best card ordering: grade first, then size, then landing quality.
 *  Ties keep the earlier memory, so the book never churns on equal catches.
 *  `current === undefined` always accepts the first card. */
export function isBetterCard(candidate: BestCard, current: BestCard | undefined): boolean {
  if (!current) return true;
  if (candidate.gradeTier !== current.gradeTier) return candidate.gradeTier > current.gradeTier;
  if (candidate.cm !== current.cm) return candidate.cm > current.cm;
  return qualityRank(candidate.quality) > qualityRank(current.quality);
}

/** One clean card from untrusted JSON. Returns null when the two fields that
 *  make it a memory (species and epithet) are unusable. */
export function sanitizeCard(raw: unknown, speciesId: string): BestCard | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const id = cleanSpeciesId(speciesId);
  if (!id) return null;
  const epithet = cleanText(r.epithet, CARD_EPITHET_MAX);
  if (!epithet) return null;
  const quality = asQuality(r.quality);
  if (!quality) return null;
  const where = cleanText(r.where, CARD_PLACE_MAX);
  const season = cleanText(r.season, 16);
  return {
    epithet,
    cm: Math.round(clampNum(r.cm, 0, 999, 0)),
    gradeTier: Math.round(clampNum(r.gradeTier, 0, 5, 0)),
    quality,
    where,
    phase: asPhase(r.phase),
    rain: clampNum(r.rain, 0, 1, 0),
    season,
    day: Math.floor(clampNum(r.day, 0, 1e7, 0)),
    savedAt: Math.floor(clampNum(r.savedAt, 0, 8.64e15, 0)),
  };
}

/** Turns whatever was in storage into a safe species -> card map. */
export function sanitizeCardBook(raw: unknown): Record<string, BestCard> {
  const out: Record<string, BestCard> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const root = raw as Record<string, unknown>;
  if (root.v !== CARD_BOOK_VERSION) return out;
  const cards = root.cards;
  if (!cards || typeof cards !== 'object' || Array.isArray(cards)) return out;
  let kept = 0;
  for (const [key, value] of Object.entries(cards as Record<string, unknown>)) {
    if (kept >= CARD_BOOK_MAX) break;
    if (key === '__proto__' || key === 'prototype' || key === 'constructor') continue;
    const card = sanitizeCard(value, key);
    if (!card) continue;
    out[key] = card;
    kept++;
  }
  return out;
}

export function loadCardBook(storage: CardStorage | null = defaultStorage()): Record<string, BestCard> {
  try {
    const text = storage?.getItem(CARD_BOOK_KEY);
    if (!text) return {};
    return sanitizeCardBook(JSON.parse(text));
  } catch {
    return {};
  }
}

/** Writes the book; returns false instead of throwing when storage is full
 *  or blocked, because a keepsake must never interrupt a catch. */
export function saveCardBook(
  cards: Record<string, BestCard>,
  storage: CardStorage | null = defaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(CARD_BOOK_KEY, JSON.stringify({ v: CARD_BOOK_VERSION, cards }));
    return true;
  } catch {
    return false;
  }
}

export function weatherWord(rain: number): string {
  const r = clampNum(rain, 0, 1, 0);
  return r >= 0.55 ? 'hujan' : r >= 0.12 ? 'gerimis' : 'cerah';
}

/** Friendly place name for a stored fishery id. The default open-lake spot
 *  ("kolam") reads as Danau, matching the journal language. */
export function placeWord(where: string): string {
  const id = cleanText(where, CARD_PLACE_MAX);
  if (!id || id === 'kolam') return 'Danau';
  return fisheryLabel(id);
}

export class CardBook {
  cards: Record<string, BestCard>;

  constructor(private storage: CardStorage | null = defaultStorage()) {
    this.cards = loadCardBook(this.storage);
  }

  get size(): number {
    return Object.keys(this.cards).length;
  }

  best(speciesId: string): BestCard | undefined {
    return this.cards[speciesId];
  }

  /** Records a catch as a candidate card. Returns true only when it became
   *  the new best for that species (first catch counts). Keeping the book in
   *  memory works even if the storage write is refused. */
  record(input: CardInput): boolean {
    const speciesId = cleanSpeciesId(input.speciesId);
    if (!speciesId) return false;
    const quality = asQuality(input.quality);
    if (!quality) return false;
    const candidate: BestCard = {
      epithet: cleanText(input.epithet, CARD_EPITHET_MAX),
      cm: Math.round(clampNum(input.cm, 0, 999, 0)),
      gradeTier: Math.round(clampNum(input.gradeTier, 0, 5, 0)),
      quality,
      where: cleanText(input.where ?? '', CARD_PLACE_MAX),
      phase: asPhase(input.phase),
      rain: clampNum(input.rain, 0, 1, 0),
      season: cleanText(input.season, 16),
      day: Math.floor(clampNum(input.day, 0, 1e7, 0)),
      savedAt: Math.floor(clampNum(input.now ?? Date.now(), 0, 8.64e15, 0)),
    };
    if (!candidate.epithet) return false;
    if (!isBetterCard(candidate, this.cards[speciesId])) return false;
    const next = { ...this.cards, [speciesId]: candidate };
    // Guard against an id that collides with Object.prototype plumbing even
    // after the regex above; defineProperty keeps the map clean.
    Object.defineProperty(next, speciesId, {
      value: candidate, enumerable: true, writable: true, configurable: true,
    });
    this.cards = next;
    saveCardBook(this.cards, this.storage);
    return true;
  }

  save(): boolean {
    return saveCardBook(this.cards, this.storage);
  }
}
