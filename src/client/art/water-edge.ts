/** Partial-fill edge tiles for water.
 *
 *  Water used to be painted as whole 16px squares, so every pond, swamp and
 *  shoreline showed a staircase of tile corners. A shore lip drawn over the
 *  seam hides a pixel or two; it cannot hide a 16px step.
 *
 *  This module bakes the actual edge shapes into the atlas. A tile remembers
 *  which of its eight neighbours continue into water. Sides that stay open
 *  reach the tile edge; sides that meet land are cut back; a diagonal land
 *  neighbour between two open sides gets a rounded notch so peninsulas read
 *  as curves rather than square teeth. There are 47 distinct mask shapes
 *  under that rule (the classic 8-neighbour blob set).
 *
 *  Cut-away pixels stay transparent: opaque water draws its bank underneath,
 *  while the shallow lake bank paints land over the sky/water shader. The
 *  collision grid is untouched; this is purely a rendering concern. */
import { PixelCanvas } from './canvas';
import { C } from './palette';
import { makeGrassTile, makeSandTile } from './nature';

export const EDGE_N = 1;
export const EDGE_NE = 2;
export const EDGE_E = 4;
export const EDGE_SE = 8;
export const EDGE_S = 16;
export const EDGE_SW = 32;
export const EDGE_W = 64;
export const EDGE_NW = 128;

/** Shorthand for all four open sides with no corner notch: open water. */
export const EDGE_FULL = EDGE_N | EDGE_E | EDGE_S | EDGE_W;

/** How many wobble pieces are baked per mask. Two is enough to break up a
 *  long bank once the 47 corner/notch masks are combined; it also keeps the
 *  atlas cost modest (556 sprites including the shallow banks). */
export const WATER_EDGE_VARIANTS = 2;

export type OpaqueWaterStyle = 'spirit' | 'swamp';
export type WaterEdgeStyle = 'shallow' | OpaqueWaterStyle;

/** Land textures a shallow bank can reveal. The generated world only puts
 *  sand and grass on the lakefront; keeping the set explicit means a new
 *  bank material fails loudly instead of drawing an untextured corner. */
export type ShallowBank = 's0' | 's1' | 's2' | 'g1';
export const SHALLOW_BANKS: readonly ShallowBank[] = ['s0', 's1', 's2', 'g1'];

const SIZE = 16;
const styleSalt: Record<WaterEdgeStyle, number> = { shallow: 11, swamp: 47, spirit: 83 };
const cutBase: Record<WaterEdgeStyle, number> = { shallow: 4.0, swamp: 3.6, spirit: 3.7 };
const cornerBig: Record<WaterEdgeStyle, number> = { shallow: 9.4, swamp: 8.6, spirit: 9.0 };
// Keep the notch below 7.12px: two notches on the same open side must leave
// a water pixel on the tile boundary, or a one-tile channel pinches shut.
const notchBase: Record<WaterEdgeStyle, number> = { shallow: 7.0, swamp: 6.6, spirit: 6.8 };
const cornerJitter = [0, 0.36] as const;

/** Fixed bevel for a corner where only one side is land. Both tiles that
 *  meet along a continuing bank use the same radius, so their cut depths
 *  agree at the tile edge. */
const CORNER_SMALL = 3.2;

/** Canonical form of an 8-neighbour mask. Side bits always stay. A diagonal
 *  bit is kept only when both sides touching that corner are open water and
 *  the diagonal itself is land: that is the one case where the diagonal
 *  changes the painted shape (a rounded land corner, cut into the water). */
export function canonicalEdgeMask(bits: number): number {
  const n = (bits & EDGE_N) !== 0;
  const e = (bits & EDGE_E) !== 0;
  const s = (bits & EDGE_S) !== 0;
  const w = (bits & EDGE_W) !== 0;
  let out = bits & EDGE_FULL;
  if (n && e && !(bits & EDGE_NE)) out |= EDGE_NE;
  if (e && s && !(bits & EDGE_SE)) out |= EDGE_SE;
  if (s && w && !(bits & EDGE_SW)) out |= EDGE_SW;
  if (w && n && !(bits & EDGE_NW)) out |= EDGE_NW;
  return out;
}

/** Every distinct shape the 8-neighbour rule can produce: 47 masks, the
 *  full tile included. Baking all of them keeps the sprite set independent
 *  of today's coastline. */
export const EDGE_MASKS: readonly number[] = (() => {
  const set = new Set<number>();
  for (let bits = 0; bits < 256; bits++) set.add(canonicalEdgeMask(bits));
  return [...set].sort((a, b) => a - b);
})();

/** The 46 masks that need an edge sprite. `EDGE_FULL` uses the centre tile. */
export const EDGE_EDGE_MASKS: readonly number[] = EDGE_MASKS.filter((m) => m !== EDGE_FULL);

const shapeCache = new Map<string, Uint8Array>();

function normalVariant(v: number): number {
  const n = WATER_EDGE_VARIANTS;
  return ((v % n) + n) % n;
}

/** 16x16 boolean mask: 1 where the water sprite is painted, 0 for the cut
 *  bank. The rounded cut is what bends the visible shoreline. */
export function waterEdgeShape(
  style: WaterEdgeStyle,
  canonicalMask: number,
  variant: number,
): Uint8Array {
  // Callers pass a mask already canonicalised from the 8-neighbour grid
  // (waterEdgeMaskAt does this once). Canonical masks drop diagonal-water
  // bits, so feeding one back through canonicalEdgeMask would mistake
  // those absent bits for land corners.
  const m = canonicalMask & 0xff;
  const v = normalVariant(variant);
  const key = `${style}:${m}:${v}`;
  const hit = shapeCache.get(key);
  if (hit) return hit;

  const shape = new Uint8Array(SIZE * SIZE);
  const landN = (m & EDGE_N) === 0;
  const landE = (m & EDGE_E) === 0;
  const landS = (m & EDGE_S) === 0;
  const landW = (m & EDGE_W) === 0;
  const notchNE = (m & EDGE_NE) !== 0;
  const notchSE = (m & EDGE_SE) !== 0;
  const notchSW = (m & EDGE_SW) !== 0;
  const notchNW = (m & EDGE_NW) !== 0;

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let inside = true;

      if (landN && py < edgeCut(style, 'N', x, v)) inside = false;
      if (inside && landS && SIZE - py < edgeCut(style, 'S', x, v)) inside = false;
      if (inside && landW && px < edgeCut(style, 'W', y, v)) inside = false;
      if (inside && landE && SIZE - px < edgeCut(style, 'E', y, v)) inside = false;

      if (inside && !cornerAllows(style, px, py, 0, 0, landN, landW, notchNW, 0, v)) inside = false;
      if (inside && !cornerAllows(style, px, py, SIZE, 0, landN, landE, notchNE, 1, v)) inside = false;
      if (inside && !cornerAllows(style, px, py, SIZE, SIZE, landS, landE, notchSE, 2, v)) inside = false;
      if (inside && !cornerAllows(style, px, py, 0, SIZE, landS, landW, notchSW, 3, v)) inside = false;

      if (inside) shape[y * SIZE + x] = 1;
    }
  }

  shapeCache.set(key, shape);
  return shape;
}

/** True when a local 0..15 pixel is painted water for this edge piece. */
export function isWaterEdgePixel(
  style: WaterEdgeStyle,
  canonicalMask: number,
  variant: number,
  px: number,
  py: number,
): boolean {
  if (px < 0 || py < 0 || px >= SIZE || py >= SIZE) return false;
  const m = canonicalMask & 0xff;
  if (m === EDGE_FULL) return true;
  return waterEdgeShape(style, m, variant)[py * SIZE + px] === 1;
}

/** Deterministic per-tile variant so neighbouring edge tiles do not share a
 *  wobble and a long bank does not look stamped. */
export function waterEdgeVariant(tileVariant: number, tx: number, ty: number): number {
  return ((tileVariant + tx * 5 + ty * 3) % WATER_EDGE_VARIANTS + WATER_EDGE_VARIANTS)
    % WATER_EDGE_VARIANTS;
}

export function waterBaseSpriteName(style: OpaqueWaterStyle, variant: number): string {
  return `wbase_${style}_${normalVariant(variant)}`;
}

export function opaqueEdgeSpriteName(
  style: OpaqueWaterStyle,
  mask: number,
  variant: number,
): string {
  return `wedge_${style}_${mask & 0xff}_${normalVariant(variant)}`;
}

/** Sand and grass banks use different prefixes so the seasonal foliage
 *  recolour touches only the grass ones. */
export function shallowBankSpriteName(
  bank: ShallowBank,
  mask: number,
  variant: number,
): string {
  const prefix = bank[0] === 's' ? 'wbanks' : 'wbankg';
  return `${prefix}_${bank}_${mask & 0xff}_${normalVariant(variant)}`;
}

/** Depth cut from one side, in pixels. The wobble fades to zero at the
 *  corners so tiles sharing a continuing bank meet at the same inset. */
function edgeCut(
  style: WaterEdgeStyle,
  side: 'N' | 'E' | 'S' | 'W',
  along: number,
  variant: number,
): number {
  const t = along / (SIZE - 1);
  const fade = Math.min(1, Math.sin(Math.PI * t) * 1.7);
  const sideIndex = side === 'N' ? 0 : side === 'E' ? 1 : side === 'S' ? 2 : 3;
  const phase = variant * 1.73 + sideIndex * 2.11 + styleSalt[style] * 0.13;
  const wobble = Math.sin(t * Math.PI * 2.05 + phase) * 0.62
    + Math.sin(t * Math.PI * 4.4 + phase * 1.63) * 0.28;
  return cutBase[style] + wobble * Math.max(0, fade);
}

function cornerAllows(
  style: WaterEdgeStyle,
  px: number,
  py: number,
  cx: number,
  cy: number,
  landA: boolean,
  landB: boolean,
  notch: boolean,
  cornerIndex: number,
  variant: number,
): boolean {
  let r: number;
  if (landA && landB) {
    // Outer water corner: both sides meet land, so the pond's own corner
    // gets the large round.
    r = cornerBig[style] + cornerJitter[(variant + cornerIndex) % cornerJitter.length];
  } else if (landA || landB) {
    // One side open, one side land: small shared bevel that lets a bank
    // cross the tile seam without a step.
    r = CORNER_SMALL;
  } else if (notch) {
    // Inner corner: a diagonal land tile pushes a rounded bite into this
    // otherwise open water corner.
    r = notchBase[style] - (variant % 2) * 0.28;
  } else {
    return true;
  }
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy >= r * r;
}

// ------------------------------------------------------------ sprite bakes

/** Full-tile centre for opaque water. Edge tiles paint the same fill inside
 *  their mask, so interior and edged water join without a visible patch. */
export function makeWaterBaseTile(style: OpaqueWaterStyle, variant = 0): PixelCanvas {
  const fill = opaqueWaterFill(style, variant);
  const c = new PixelCanvas(SIZE, SIZE);
  for (let i = 0; i < fill.length; i++) c.px[i] = fill[i];
  return c;
}

/** Opaque partial tile for Spirit and Swamp. Every pixel inside the shape
 *  is painted; everything outside stays transparent for the bank underlay. */
export function makeOpaqueEdgeTile(
  style: OpaqueWaterStyle,
  mask: number,
  variant: number,
): PixelCanvas {
  const shape = waterEdgeShape(style, mask, variant);
  const fill = opaqueWaterFill(style, variant);
  const c = new PixelCanvas(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x;
      if (!shape[i]) continue;
      let col = fill[i];
      const outN = y > 0 && !shape[i - SIZE];
      const outS = y < SIZE - 1 && !shape[i + SIZE];
      const outW = x > 0 && !shape[i - 1];
      const outE = x < SIZE - 1 && !shape[i + 1];
      const h = hash2(x, y, mask * 31 + variant * 17 + (style === 'spirit' ? 5 : 29));

      if (style === 'spirit') {
        if (outS || outE) {
          // A dark lip under the glowing edge anchors the pool to its bank.
          col = C.CyberVoid;
        } else if (outN || outW) {
          // Light catches the top-left bank. Sparse mint and arcane pixels
          // keep the rim from reading as a flat neon outline.
          col = h % 13 === 0 ? C.NeonMint : h % 5 === 0 ? C.Arcane : C.ArcaneLt;
        }
      } else if (outS || outE) {
        col = C.InkDeep;
      } else if (outN || outW) {
        // Mossy bank lip: dark green with a few wet teal glints.
        col = h % 13 === 0 ? C.Forest : h % 4 === 0 ? C.WaterSh : C.ForestDp;
      }
      c.set(x, y, col);
    }
  }
  return c;
}

/** Shallow lake bank overlay. Water inside the shape stays transparent so
 *  the sky-water shader continues underneath; only the revealed land and a
 *  broken wet/foam rim are opaque. */
export function makeShallowBankTile(
  mask: number,
  variant: number,
  bank: ShallowBank,
): PixelCanvas {
  const shape = waterEdgeShape('shallow', mask, variant);
  const land = bankLandCanvas(bank);
  const c = new PixelCanvas(SIZE, SIZE);
  const isSand = bank[0] === 's';

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x;
      const inside = shape[i] === 1;
      const outN = y > 0 && shape[i - SIZE] === 0;
      const outS = y < SIZE - 1 && shape[i + SIZE] === 0;
      const outW = x > 0 && shape[i - 1] === 0;
      const outE = x < SIZE - 1 && shape[i + 1] === 0;
      const touchesWater = outN || outS || outW || outE;

      if (!inside) {
        // The cut-away part of the water tile becomes bank. The row that
        // meets the water is a shade wetter/darker than the sand or turf
        // behind it.
        let col = land.get(x, y);
        if (touchesWater) col = isSand ? C.WoodDk : C.ForestDp;
        c.set(x, y, col);
        continue;
      }

      // Water side: leave the shader visible except for a broken rim of
      // foam and shallow-water highlights hugging the bank.
      if (!touchesWater) continue;
      const h = hash2(x, y, mask * 19 + variant * 23 + (isSand ? 7 : 43));
      const litSide = outN || outW;
      if (litSide) {
        if (h % 8 < 3) c.set(x, y, C.Foam);
        else if (h % 8 < 5) c.set(x, y, C.WaterBr);
      } else if (h % 9 === 0) {
        c.set(x, y, C.Foam);
      } else if (h % 4 === 0) {
        c.set(x, y, C.WaterBr);
      }
    }
  }
  return c;
}

function bankLandCanvas(bank: ShallowBank): PixelCanvas {
  if (bank[0] === 's') return makeSandTile(Number(bank[1]) + 1);
  return makeGrassTile(2, 1);
}

// ------------------------------------------------------------- fill recipe

const fillCache = new Map<string, Uint8Array>();

/** Small sprite-space lift for the Spirit pool. Dusk is the closest palette
 *  entry to the old alpha-blended CyberVoid + Arcane base, but on its own it
 *  reads grey next to the neon glints. Multiplying by this tint (in Draw,
 *  after the day/night ambient) restores the violet saturation while every
 *  source pixel stays a palette colour. */
export const SPIRIT_WATER_TINT: readonly [number, number, number] = [1.22, 1.10, 1.32];

/** Two hand-balanced ripple layouts per opaque water style. The fill is
 *  deliberately sparse: short strokes repeat cleanly across tiles, while
 *  the world-space glints and ripples in scene.ts supply the large-scale
 *  variation so a 16px pattern never becomes visible wallpaper. */
const SPIRIT_STROKES: readonly { dark: ReadonlyArray<readonly [number, number, number]>; light: ReadonlyArray<readonly [number, number, number]> }[] = [
  {
    dark: [[2, 4, 3], [10, 11, 2]],
    light: [[8, 8, 3]],
  },
  {
    dark: [[6, 2, 2], [12, 13, 3]],
    light: [[2, 9, 3]],
  },
];

const SWAMP_STROKES: readonly { dark: ReadonlyArray<readonly [number, number, number]>; light: ReadonlyArray<readonly [number, number, number]>; moss: ReadonlyArray<readonly [number, number, number]> }[] = [
  {
    dark: [[2, 4, 4], [11, 12, 3]],
    light: [[9, 8, 3]],
    moss: [[5, 13, 2]],
  },
  {
    dark: [[7, 2, 3], [12, 14, 3]],
    light: [[3, 9, 3]],
    moss: [[10, 6, 2]],
  },
];

function opaqueWaterFill(style: OpaqueWaterStyle, variant: number): Uint8Array {
  const v = normalVariant(variant);
  const key = `${style}:${v}`;
  const hit = fillCache.get(key);
  if (hit) return hit;

  const fill = new Uint8Array(SIZE * SIZE);
  if (style === 'spirit') {
    // Smooth Dusk base with sparse ripple strokes. The violet lift happens
    // at draw time (SPIRIT_WATER_TINT), so the baked pixels stay clean
    // palette colours and the pool can still respond to day/night ambient.
    // A violet pool with tileable wave bands: dark troughs and lit crests
    // give the surface movement even before the world-space glints land.
    // Previously the fill was a single flat Dusk, which made the lake read
    // as a lavender slab next to the textured shore.
    fill.fill(C.Dusk);
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const wave = Math.sin((y / SIZE) * Math.PI * 2 + Math.sin((x / SIZE) * Math.PI * 2 + v * 1.7) * 1.25);
        const i = y * SIZE + x;
        if (wave > 0.80) fill[i] = ((x + y) % 5 === 0) ? C.ArcaneLt : C.Arcane;
        else if (wave < -0.82) fill[i] = C.CyberVoid;
        else if (wave > 0.45) fill[i] = hash2(x, y, v) % 6 === 0 ? C.Purple : C.Dusk;
      }
    }
    const strokes = SPIRIT_STROKES[v];
    for (const [x, y, len] of strokes.dark) paintStroke(fill, x, y, len, C.CyberVoid);
    for (const [x, y, len] of strokes.light) paintStroke(fill, x, y, len, C.ArcaneLt);
  } else {
    fill.fill(C.WaterDp);
    const strokes = SWAMP_STROKES[v];
    for (const [x, y, len] of strokes.dark) paintStroke(fill, x, y, len, C.InkDeep);
    for (const [x, y, len] of strokes.light) paintStroke(fill, x, y, len, C.Water);
    for (const [x, y, len] of strokes.moss) paintStroke(fill, x, y, len, C.ForestDp);
  }
  fillCache.set(key, fill);
  return fill;
}

/** Horizontal ripple stroke with wrap-around, so the tiled fill has no seam. */
function paintStroke(fill: Uint8Array, x: number, y: number, len: number, col: number): void {
  const yy = ((y % SIZE) + SIZE) % SIZE;
  for (let k = 0; k < len; k++) {
    const xx = (((x + k) % SIZE) + SIZE) % SIZE;
    fill[yy * SIZE + xx] = col;
  }
}

/** Tiny integer hash for deterministic pixel decisions. */
function hash2(x: number, y: number, seed: number): number {
  let n = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ Math.imul(seed + 1, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n ^ (n >>> 16)) >>> 0;
}
