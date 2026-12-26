/** Guards the partial-fill water edge system (#10).
 *
 *  Pure data checks: no browser needed. Run with `npm run check:water`.
 *  Verifies the 47-mask set, shape invariants, palette purity, that opaque
 *  masks never leak transparent pixels inside the water shape, that shallow
 *  banks fill every cut-out pixel while leaving open water transparent, and
 *  that every water edge on the real generated map resolves to a sprite the
 *  atlas actually bakes. */

import { PixelCanvas, TRANSPARENT } from '../src/client/art/canvas';
import { PALETTE } from '../src/client/art/palette';
import {
  EDGE_E, EDGE_EDGE_MASKS, EDGE_FULL, EDGE_MASKS, EDGE_N, EDGE_NE, EDGE_NW,
  EDGE_S, EDGE_SE, EDGE_SW, EDGE_W, SHALLOW_BANKS, WATER_EDGE_VARIANTS,
  isWaterEdgePixel, makeOpaqueEdgeTile, makeShallowBankTile, makeWaterBaseTile,
  opaqueEdgeSpriteName, shallowBankSpriteName, waterBaseSpriteName,
  waterEdgeShape, waterEdgeVariant, type OpaqueWaterStyle, type ShallowBank,
  type WaterEdgeStyle,
} from '../src/client/art/water-edge';
import {
  Tile, buildMap, edgeWaterUnderlay, tileAt, waterEdgeConnected,
  waterEdgeMaskAt, waterEdgeStyle,
} from '../src/client/world/map';

const problems: string[] = [];
function check(ok: boolean, message: string): void {
  if (!ok && problems.length < 60) problems.push(message);
}

function paletteClean(c: PixelCanvas): boolean {
  for (const v of c.px) {
    if (v !== TRANSPARENT && (v < 0 || v >= PALETTE.length)) return false;
  }
  return true;
}

// --- mask set and geometry ------------------------------------------------

check(EDGE_MASKS.length === 47, `expected 47 canonical masks, got ${EDGE_MASKS.length}`);
check(EDGE_EDGE_MASKS.length === 46, `expected 46 edge masks, got ${EDGE_EDGE_MASKS.length}`);
check(EDGE_MASKS.includes(EDGE_FULL), 'full mask missing from EDGE_MASKS');
check(!EDGE_EDGE_MASKS.includes(EDGE_FULL), 'full mask must not have an edge sprite');

for (const mask of EDGE_EDGE_MASKS) {
  const sides = mask & EDGE_FULL;
  const notches = mask & (EDGE_NE | EDGE_SE | EDGE_SW | EDGE_NW);
  // A notch bit is only meaningful when both sides touching that corner are
  // open water; canonicalEdgeMask guarantees it.
  check(!(notches & EDGE_NE) || ((sides & EDGE_N) !== 0 && (sides & EDGE_E) !== 0), `mask ${mask}: NE notch without open sides`);
  check(!(notches & EDGE_SE) || ((sides & EDGE_E) !== 0 && (sides & EDGE_S) !== 0), `mask ${mask}: SE notch without open sides`);
  check(!(notches & EDGE_SW) || ((sides & EDGE_S) !== 0 && (sides & EDGE_W) !== 0), `mask ${mask}: SW notch without open sides`);
  check(!(notches & EDGE_NW) || ((sides & EDGE_W) !== 0 && (sides & EDGE_N) !== 0), `mask ${mask}: NW notch without open sides`);
}

const styles: readonly WaterEdgeStyle[] = ['shallow', 'swamp', 'spirit'];
const opaqueStyles: readonly OpaqueWaterStyle[] = ['spirit', 'swamp'];

for (const style of styles) {
  for (let v = 0; v < WATER_EDGE_VARIANTS; v++) {
    const full = waterEdgeShape(style, EDGE_FULL, v);
    check(full.every((p) => p === 1), `${style} v${v}: full shape should be 16x16 water`);
  }
  for (const mask of EDGE_EDGE_MASKS) {
    for (let v = 0; v < WATER_EDGE_VARIANTS; v++) {
      const shape = waterEdgeShape(style, mask, v);
      let pixels = 0;
      for (const p of shape) pixels += p;
      check(pixels > 0 && pixels < 256, `${style} mask ${mask} v${v}: degenerate shape (${pixels}px)`);
      check(isWaterEdgePixel(style, mask, v, 8, 8) === (shape[8 * 16 + 8] === 1), `${style} mask ${mask} v${v}: pixel lookup drift`);

      // Side invariants: a land side is cut away at the boundary; an open
      // side still reaches the tile edge somewhere (except corner notches).
      const sideOpen = (bit: number, coords: Array<[number, number]>): void => {
        const open = (mask & bit) !== 0;
        const wet = coords.filter(([x, y]) => shape[y * 16 + x] === 1).length;
        check(open ? wet > 0 : wet === 0, `${style} mask ${mask} v${v}: side ${bit} should be ${open ? 'open' : 'closed'}`);
      };
      sideOpen(EDGE_N, Array.from({ length: 16 }, (_, x) => [x, 0]));
      sideOpen(EDGE_S, Array.from({ length: 16 }, (_, x) => [x, 15]));
      sideOpen(EDGE_W, Array.from({ length: 16 }, (_, y) => [0, y]));
      sideOpen(EDGE_E, Array.from({ length: 16 }, (_, y) => [15, y]));

      // Every notch cuts the corner pixel; a full tile keeps it.
      for (const [bit, x, y] of [
        [EDGE_NE, 15, 0], [EDGE_SE, 15, 15], [EDGE_SW, 0, 15], [EDGE_NW, 0, 0],
      ] as const) {
        if (mask & bit) check(shape[y * 16 + x] === 0, `${style} mask ${mask} v${v}: notch ${bit} missed corner ${x},${y}`);
      }
    }
  }
}

// --- sprite bakes ---------------------------------------------------------

const baked = new Set<string>();
for (const style of opaqueStyles) {
  for (let v = 0; v < WATER_EDGE_VARIANTS; v++) {
    const name = waterBaseSpriteName(style, v);
    baked.add(name);
    const base = makeWaterBaseTile(style, v);
    check(base.w === 16 && base.h === 16, `${name}: wrong size`);
    check(base.px.every((p) => p !== TRANSPARENT), `${name}: base tile has holes`);
    check(paletteClean(base), `${name}: off-palette pixel`);
  }
  for (const mask of EDGE_EDGE_MASKS) {
    for (let v = 0; v < WATER_EDGE_VARIANTS; v++) {
      const name = opaqueEdgeSpriteName(style, mask, v);
      baked.add(name);
      const tile = makeOpaqueEdgeTile(style, mask, v);
      const shape = waterEdgeShape(style, mask, v);
      check(tile.w === 16 && tile.h === 16, `${name}: wrong size`);
      check(paletteClean(tile), `${name}: off-palette pixel`);
      let leaks = 0;
      let holes = 0;
      for (let i = 0; i < 256; i++) {
        if (shape[i]) {
          if (tile.px[i] === TRANSPARENT) holes++;
        } else if (tile.px[i] !== TRANSPARENT) {
          leaks++;
        }
      }
      check(holes === 0, `${name}: ${holes} transparent pixels inside water shape`);
      check(leaks === 0, `${name}: ${leaks} water pixels outside shape`);
    }
  }
}

let foamPixels = 0;
let bankSprites = 0;
for (const bank of SHALLOW_BANKS) {
  for (const mask of EDGE_EDGE_MASKS) {
    for (let v = 0; v < WATER_EDGE_VARIANTS; v++) {
      const name = shallowBankSpriteName(bank, mask, v);
      baked.add(name);
      bankSprites++;
      const tile = makeShallowBankTile(mask, v, bank);
      const shape = waterEdgeShape('shallow', mask, v);
      check(tile.w === 16 && tile.h === 16, `${name}: wrong size`);
      check(paletteClean(tile), `${name}: off-palette pixel`);
      let missingLand = 0;
      let strayWater = 0;
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const i = y * 16 + x;
          const opaque = tile.px[i] !== TRANSPARENT;
          if (!shape[i]) {
            if (!opaque) missingLand++;
            continue;
          }
          if (tile.px[i] === 0 || tile.px[i] === 21) foamPixels++;
          if (!opaque) continue;
          // Inside water, only the 1px rim hugging land may be opaque.
          const touchesLand =
            (y > 0 && shape[i - 16] === 0) || (y < 15 && shape[i + 16] === 0)
            || (x > 0 && shape[i - 1] === 0) || (x < 15 && shape[i + 1] === 0);
          if (!touchesLand) strayWater++;
        }
      }
      check(missingLand === 0, `${name}: ${missingLand} unfilled land pixels in shallow cut-out`);
      check(strayWater === 0, `${name}: ${strayWater} opaque pixels away from shallow bank rim`);
    }
  }
}

check(foamPixels > 0, 'shallow banks have no foam/highlight pixels at all');
check(baked.size === 4 + EDGE_EDGE_MASKS.length * WATER_EDGE_VARIANTS * (opaqueStyles.length + SHALLOW_BANKS.length), 'baked sprite name collision');
check(bankSprites === SHALLOW_BANKS.length * EDGE_EDGE_MASKS.length * WATER_EDGE_VARIANTS, 'bank sprite count mismatch');

// --- real map coverage ----------------------------------------------------

const map = buildMap();
const counts: Record<string, { total: number; edge: number; full: number; hardWall: number }> = {
  shallow: { total: 0, edge: 0, full: 0, hardWall: 0 },
  river: { total: 0, edge: 0, full: 0, hardWall: 0 },
  swamp: { total: 0, edge: 0, full: 0, hardWall: 0 },
  spirit: { total: 0, edge: 0, full: 0, hardWall: 0 },
};
const seenMasks: Record<string, Set<number>> = { shallow: new Set(), swamp: new Set(), spirit: new Set() };

for (let ty = 0; ty < 150; ty++) {
  for (let tx = 0; tx < 280; tx++) {
    const t = tileAt(map, tx, ty);
    const style = waterEdgeStyle(t);
    if (!style) continue;
    const label = t === Tile.River && style === 'shallow' ? 'river' : style;
    const bucket = counts[label];
    check(Boolean(bucket), `unexpected edge style ${label}`);
    if (!bucket) continue;
    bucket.total++;
    const i = ty * 280 + tx;
    const mask = waterEdgeMaskAt(map, tx, ty, style);
    check(mask === waterEdgeMaskAt(map, tx, ty, style), `mask cache drift at ${tx},${ty}`);
    check(EDGE_MASKS.includes(mask), `${label} ${tx},${ty}: mask ${mask} is not in EDGE_MASKS`);
    seenMasks[style].add(mask);
    const ev = waterEdgeVariant(map.variant[i], tx, ty);

    if (mask === EDGE_FULL) {
      bucket.full++;
      if (style !== 'shallow') {
        check(baked.has(waterBaseSpriteName(style, ev)), `${style} ${tx},${ty}: missing base sprite`);
      }
      continue;
    }
    bucket.edge++;
    const bank = edgeWaterUnderlay(map, tx, ty, style);
    check(bank !== null, `${label} ${tx},${ty}: edge tile has no land underlay`);
    if (!bank) continue;

    if (style === 'shallow') {
      if (bank.tile === Tile.Cobble || bank.tile === Tile.Concrete || bank.tile === Tile.Grate) {
        // Man-made walls keep a straight edge on purpose.
        bucket.hardWall++;
      } else {
        const type: ShallowBank = bank.tile === Tile.Sand
          ? `s${bank.variant % 3}` as ShallowBank
          : 'g1';
        check(SHALLOW_BANKS.includes(type), `${label} ${tx},${ty}: no shallow bank for bank tile ${bank.tile}`);
        check(baked.has(shallowBankSpriteName(type, mask, ev)), `${label} ${tx},${ty}: missing bank sprite ${type}/${mask}/${ev}`);
      }
    } else {
      check(baked.has(opaqueEdgeSpriteName(style, mask, ev)), `${style} ${tx},${ty}: missing edge sprite ${mask}/${ev}`);
    }
  }
}

// Every water style must actually get edge coverage; otherwise the bake
// could silently stop matching world generation.
for (const style of styles) {
  const edgeCount = style === 'shallow'
    ? counts.shallow.edge + counts.river.edge
    : counts[style].edge;
  check(edgeCount > 0, `${style}: map generated no edge tiles`);
  check(seenMasks[style].size > 0, `${style}: no masks exercised`);
}

// Sanity on connectivity semantics that the masks rely on.
check(waterEdgeConnected('shallow', Tile.Water), 'shallow must continue into deep water');
check(waterEdgeConnected('shallow', Tile.Dock), 'shallow must continue under docks');
check(!waterEdgeConnected('swamp', Tile.Shallow), 'swamp must not merge with lake water');
check(!waterEdgeConnected('spirit', Tile.Grove), 'spirit must not merge with grove ground');

if (problems.length) {
  console.error(`Water edge check FAILED (${problems.length} problem${problems.length === 1 ? '' : 's'}):`);
  for (const p of problems) console.error(' -', p);
  process.exit(1);
}

console.log('Water edge check OK');
console.log(`  masks: ${EDGE_MASKS.length} canonical (${EDGE_EDGE_MASKS.length} edge sprites + full tile)`);
console.log(`  sprites validated: ${baked.size} (${bankSprites} shallow bank pieces, ${foamPixels} foam pixels)`);
for (const label of ['shallow', 'river', 'swamp', 'spirit'] as const) {
  const c = counts[label];
  console.log(`  ${label}: ${c.total} tiles (${c.edge} edge, ${c.full} open, ${c.hardWall} hard-wall fallback)`);
}
for (const style of styles) {
  console.log(`  ${style} masks used on map: ${[...seenMasks[style]].sort((a, b) => a - b).join(', ')}`);
}
