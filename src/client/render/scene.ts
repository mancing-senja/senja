/** Draws the world: ground, props, entities, and the small living details
 *  (sway, fireflies, rain) that decide whether a static pixel map feels
 *  like a place or a screenshot. */

import { MAP_H, MAP_W, TILE } from '../../shared/constants';
import { view } from '../engine/view';
import { valueNoise } from '../art/canvas';
import { C } from '../art/palette';
import { VARIANTS } from '../art/atlas';
import {
  EDGE_FULL, SPIRIT_WATER_TINT, isWaterEdgePixel, opaqueEdgeSpriteName,
  shallowBankSpriteName, waterBaseSpriteName, waterEdgeVariant,
  type OpaqueWaterStyle, type ShallowBank,
} from '../art/water-edge';
import {
  Tile, edgeWaterUnderlay, isWater, tileAt, waterEdgeMaskAt,
  type EdgeLandNeighbour, type Prop, type WorldMap,
} from '../world/map';
import type { Lighting } from '../world/lighting';
import { Blend } from '../engine/batch';
import type { Draw } from './draw';

export interface Renderable {
  /** Sort key — the y of the object's feet. */
  y: number;
  draw: () => void;
}

const CANOPY_SPLIT = 0.55;

export function drawGround(
  d: Draw, map: WorldMap, camX: number, camY: number, time: number, L: Lighting,
): void {
  const tx0 = Math.max(0, Math.floor(camX / TILE) - 1);
  const ty0 = Math.max(0, Math.floor(camY / TILE) - 1);
  const tx1 = Math.min(MAP_W, Math.ceil((camX + view.w) / TILE) + 1);
  const ty1 = Math.min(MAP_H, Math.ceil((camY + view.h) / TILE) + 1);

  for (let ty = ty0; ty < ty1; ty++) {
    for (let tx = tx0; tx < tx1; tx++) {
      const i = ty * MAP_W + tx;
      if (i < 0 || i >= map.tiles.length) continue;
      const t = map.tiles[i] as Tile;
      const v = map.variant[i];
      const x = tx * TILE;
      const y = ty * TILE;

      switch (t) {
        case Tile.Water:
          break; // the sky/water shader already owns these pixels
        case Tile.River: {
          // The shader's flat far-water reads fine as river water; what it
          // lacks is a current. Streaks drifting downstream supply it.
          const drift = (time * 22 + tx * 7) % 16;
          d.rect(x, y, TILE, TILE, C.WaterSh, 0.16);
          for (let k = 0; k < 2; k++) {
            const sy = (y + drift + k * 8) % (y + TILE) + (y - (y % TILE));
            d.rect(x + 2 + ((tx * 5 + k * 7) % 10), sy, 4, 1, C.Foam, 0.22);
          }
          // River joins the same bank-mask family as Shallow (both continue
          // into deep water and docks), so its natural banks round off too.
          drawShallowBank(d, map, tx, ty, x, y, i);
          break;
        }
        case Tile.Swamp:
        case Tile.Spirit:
          // Opaque water is drawn by a baked partial-fill mask. Edge tiles
          // put the neighbouring bank tile underneath so the cut-away
          // corners reveal land, not the sky shader. Full tiles use the
          // matching centre piece; all three share one fill texture.
          drawOpaqueWater(d, map, tx, ty, t === Tile.Spirit ? 'spirit' : 'swamp', x, y, i);
          break;
        case Tile.Cobble:
          d.sprite(`cobble${v % VARIANTS.cobble}`, x, y);
          break;
        case Tile.Concrete:
          d.sprite(`concrete${v % VARIANTS.concrete}`, x, y);
          break;
        case Tile.Grate:
          d.sprite('grate', x, y);
          break;
        case Tile.Grove:
          d.sprite(`grove${v % VARIANTS.grove}`, x, y);
          break;
        case Tile.Shallow: {
          // A translucent lightening over the shader water, breathing
          // slowly so the waterline never looks like a hard cut. When this
          // shallow tile borders land, a bank overlay paints the rounded
          // cut-out corner while the shader stays visible over open water.
          const pulse = 0.5 + 0.5 * Math.sin(time * 0.9 + tx * 0.6);
          d.rect(x, y, TILE, TILE, C.Foam, 0.10 + pulse * 0.07);
          drawShallowBank(d, map, tx, ty, x, y, i);
          break;
        }
        case Tile.Sand:
          d.sprite(`sand${v % VARIANTS.sand}`, x, y);
          break;
        case Tile.Dirt:
        case Tile.Plot:
          // Plots get the plain soil here; the raised bed is drawn on top
          // as one object per plot so its furrows line up across tiles.
          d.sprite(`dirt${v % VARIANTS.dirt}`, x, y);
          break;
        case Tile.Dock:
          d.sprite(`dockv${v % VARIANTS.dock}`, x, y);
          break;
        default:
          // Large soft patches of light and shade across the field, from a
          // low-frequency noise. Uniform grass is what makes a big lawn
          // look like a placeholder.
          d.sprite(grassSpriteName(tx, ty, v), x, y);
          break;
      }
    }
  }

  // Pool surface, swamp glints, and shoreline lips are painted in world
  // space so the eye never catches a tile seam. The old purple grass fringe
  // that used to hide the Spirit pool's tile staircase is gone: the mask
  // itself now cuts the curved bank.
  if (tx1 > 60 && tx0 < 112 && ty1 > 66 && ty0 < 99) {
    drawSpiritPool(d, map, tx0, tx1, ty0, ty1, time);
  }
  drawSwampMotion(d, map, tx0, tx1, ty0, ty1, time);
  drawShoreLips(d, map, tx0, tx1, ty0, ty1);

  // The pier's own shadow on the water. Without it the planks look like a
  // sticker laid on the lake instead of a structure standing above it.
  for (let ty = ty0; ty < ty1; ty++) {
    for (let tx = tx0; tx < tx1; tx++) {
      if ((map.tiles[ty * MAP_W + tx] as Tile) !== Tile.Dock) continue;
      const x = tx * TILE;
      const y = ty * TILE;
      if (isWater(tileAt(map, tx, ty + 1))) {
        d.rect(x + 1, y + TILE, TILE, 3, C.InkDeep, 0.30);
        d.rect(x + 2, y + TILE + 3, TILE, 2, C.InkDeep, 0.16);
      }
      if (isWater(tileAt(map, tx + 1, ty))) {
        d.rect(x + TILE, y + 2, 3, TILE, C.InkDeep, 0.26);
      }
      if (isWater(tileAt(map, tx - 1, ty))) {
        d.rect(x - 2, y + 2, 2, TILE, C.InkDeep, 0.16);
      }
    }
  }

  // Ragged grass fringe wherever soil or sand borders the field. This is
  // what removes the rectangles from every dirt patch on the map.
  for (let ty = ty0; ty < ty1; ty++) {
    for (let tx = tx0; tx < tx1; tx++) {
      const i = ty * MAP_W + tx;
      const t = map.tiles[i] as Tile;
      // Cobble and grove edges get the same ragged grass overlap as soil,
      // so no district ends on a straight tile boundary.
      if (t !== Tile.Dirt && t !== Tile.Plot && t !== Tile.Sand
        && t !== Tile.Cobble && t !== Tile.Grove) continue;
      const v = map.variant[i] % VARIANTS.fringe;
      const x = tx * TILE;
      const y = ty * TILE;
      if (grassy(map, tx, ty - 1)) d.sprite(`fringe0_${v}`, x, y);
      if (grassy(map, tx + 1, ty)) d.sprite(`fringe1_${(v + 1) % VARIANTS.fringe}`, x, y);
      if (grassy(map, tx, ty + 1)) d.sprite(`fringe2_${(v + 2) % VARIANTS.fringe}`, x, y);
      if (grassy(map, tx - 1, ty)) d.sprite(`fringe3_${(v + 3) % VARIANTS.fringe}`, x, y);
    }
  }

  // Planting beds, one sprite per 2x1 plot.
  for (const plot of map.plots) {
    const x = plot.tx * TILE;
    const y = plot.ty * TILE;
    if (x < camX - 40 || x > camX + view.w + 40 || y < camY - 40 || y > camY + view.h + 40) continue;
    d.sprite(`bed${plot.i % 3}`, x, y - 2);
  }

  // Animated foam on the lake columns that still meet the shader directly:
  // the quay wall and any built edge. Ordinary sand/grass lakefronts now
  // carry their own broken foam in the shallow bank mask, so painting the
  // old straight tile-row line over them would cut across the rounded bank.
  for (let tx = tx0; tx < tx1 && tx < map.shore.length; tx++) {
    const row = map.shore[tx];
    if (tileAt(map, tx, row - 1) !== Tile.Water) continue;
    const wob = Math.sin(time * 1.3 + tx * 0.8) * 1.5;
    const y = row * TILE + wob;
    d.rect(tx * TILE, y, TILE, 1, C.Foam, 0.32 + 0.18 * Math.sin(time * 2 + tx));
    d.rect(tx * TILE, y + 1, TILE, 1, C.WaterBr, 0.18);
  }

  void L;
}

/** Grass tone and sprite name are shared by the tile loop and by bank
 *  underlays, so a cut-out corner shows exactly the grass its neighbour
 *  would have drawn. */
function grassToneAt(tx: number, ty: number): 0 | 1 | 2 {
  const patch = valueNoise(tx * 0.075, ty * 0.075, 131)
    + (valueNoise(tx * 1.7, ty * 1.7, 17) - 0.5) * 0.13;
  return patch > 0.60 ? 2 : patch > 0.38 ? 1 : 0;
}

function grassSpriteName(tx: number, ty: number, v: number): string {
  return `grass${grassToneAt(tx, ty)}_${v % VARIANTS.grass}`;
}

/** Opaque water tile: the baked centre piece for open water, or a rounded
 *  edge mask over the adjacent land texture for a bank tile. */
function drawOpaqueWater(
  d: Draw, map: WorldMap, tx: number, ty: number,
  style: OpaqueWaterStyle, x: number, y: number, i: number,
): void {
  const mask = waterEdgeMaskAt(map, tx, ty, style);
  const ev = waterEdgeVariant(map.variant[i], tx, ty);
  // Dusk is lifted toward the old violet pool base without leaving the
  // palette: the sprite is baked from palette colours and tinted on draw.
  const opts = style === 'spirit'
    ? { tint: [
        d.ambient[0] * SPIRIT_WATER_TINT[0],
        d.ambient[1] * SPIRIT_WATER_TINT[1],
        d.ambient[2] * SPIRIT_WATER_TINT[2],
      ] as [number, number, number] }
    : {};
  if (mask === EDGE_FULL) {
    d.sprite(waterBaseSpriteName(style, ev), x, y, opts);
    return;
  }
  const bank = edgeWaterUnderlay(map, tx, ty, style);
  if (bank) drawLandUnderlay(d, bank, x, y);
  d.sprite(opaqueEdgeSpriteName(style, mask, ev), x, y, opts);
}

/** Paints the land texture of a neighbouring tile into the water tile's
 *  own square. The edge mask covers all but the cut-away corner, so the
 *  result is a continuous bank instead of a transparent hole down to the
 *  sky shader. */
function drawLandUnderlay(d: Draw, bank: EdgeLandNeighbour, x: number, y: number): void {
  const v = bank.variant;
  switch (bank.tile) {
    case Tile.Sand:
      d.sprite(`sand${v % VARIANTS.sand}`, x, y);
      break;
    case Tile.Dirt:
    case Tile.Plot:
      d.sprite(`dirt${v % VARIANTS.dirt}`, x, y);
      break;
    case Tile.Grove:
      d.sprite(`grove${v % VARIANTS.grove}`, x, y);
      break;
    case Tile.Cobble:
      d.sprite(`cobble${v % VARIANTS.cobble}`, x, y);
      break;
    case Tile.Concrete:
      d.sprite(`concrete${v % VARIANTS.concrete}`, x, y);
      break;
    case Tile.Grate:
      d.sprite('grate', x, y);
      break;
    case Tile.Dock:
      d.sprite(`dockv${v % VARIANTS.dock}`, x, y);
      break;
    default:
      d.sprite(grassSpriteName(bank.tx, bank.ty, v), x, y);
      break;
  }
}

/** Shallow bank mask. The baked overlay paints the cut-out land and a
 *  broken foam rim; shader water stays visible everywhere else. */
function drawShallowBank(
  d: Draw, map: WorldMap, tx: number, ty: number, x: number, y: number, i: number,
): void {
  const mask = waterEdgeMaskAt(map, tx, ty, 'shallow');
  if (mask === EDGE_FULL) return;
  const bank = edgeWaterUnderlay(map, tx, ty, 'shallow');
  if (!bank) return;
  // Stone quays, keep walls and their steps stay straight on purpose: a
  // grass cut-out in front of a dressed wall reads like a hole. They simply
  // keep the hard tile edge, while natural river/lakefronts get the curve.
  if (bank.tile === Tile.Cobble || bank.tile === Tile.Concrete || bank.tile === Tile.Grate) {
    return;
  }
  const ev = waterEdgeVariant(map.variant[i], tx, ty);
  const type: ShallowBank = bank.tile === Tile.Sand
    ? `s${bank.variant % 3}` as ShallowBank
    : 'g1';
  d.sprite(shallowBankSpriteName(type, mask, ev), x, y);
}

/** Swamp motion: a few slow mossy glints per pool. They are clipped by the
 *  same mask as the water surface, so no sparkle ever floats over a bank. */
function drawSwampMotion(
  d: Draw, map: WorldMap, tx0: number, tx1: number, ty0: number, ty1: number, time: number,
): void {
  for (let ty = ty0; ty < ty1; ty++) {
    for (let tx = tx0; tx < tx1; tx++) {
      const i = ty * MAP_W + tx;
      if ((map.tiles[i] as Tile) !== Tile.Swamp) continue;
      const mask = waterEdgeMaskAt(map, tx, ty, 'swamp');
      const ev = waterEdgeVariant(map.variant[i], tx, ty);
      const x = tx * TILE;
      const y = ty * TILE;
      const h = (Math.imul(tx, 73856093) ^ Math.imul(ty, 19349663)) >>> 0;
      for (let k = 0; k < 2; k++) {
        const hh = (h + k * 7919) >>> 0;
        const px = 2 + ((hh >>> 3) % 11);
        const py = 2 + ((hh >>> 9) % 11);
        const drift = Math.round(Math.sin(time * 0.45 + (hh % 17)) * 1.4);
        const tw = 0.5 + 0.5 * Math.sin(time * (0.55 + k * 0.18) + (hh % 23));
        if (tw < 0.35) continue;
        const gx = px + drift;
        if (!isWaterEdgePixel('swamp', mask, ev, gx, py)) continue;
        const len = 2 + ((hh >>> 15) % 2);
        for (let j = 0; j < len; j++) {
          if (!isWaterEdgePixel('swamp', mask, ev, gx + j, py)) continue;
          const a = (tw - 0.35) * (k === 0 ? 0.42 : 0.28);
          d.rect(x + gx + j, y + py, 1, 1, k === 0 ? C.Forest : C.WaterSh, a);
        }
      }
    }
  }
}

/** Whether a water surface is painted at a world pixel. Uses the baked
 *  edge shape for bank tiles, so ripples and glints stop at the curved
 *  shoreline instead of running out onto land. */
function spiritSurfaceAtWorld(map: WorldMap, wx: number, wy: number): boolean {
  const tx = Math.floor(wx / TILE);
  const ty = Math.floor(wy / TILE);
  if (tileAt(map, tx, ty) !== Tile.Spirit) return false;
  const px = Math.floor(wx - tx * TILE);
  const py = Math.floor(wy - ty * TILE);
  if (px < 0 || py < 0 || px >= TILE || py >= TILE) return false;
  const i = ty * MAP_W + tx;
  const mask = waterEdgeMaskAt(map, tx, ty, 'spirit');
  if (mask === EDGE_FULL) return true;
  const ev = waterEdgeVariant(map.variant[i], tx, ty);
  return isWaterEdgePixel('spirit', mask, ev, px, py);
}

/** Fills a small world-space rectangle only on spirit water pixels. Used for
 *  soft depth dots, so their 2x2 footprints cannot bleed over a curved bank. */
function spiritRectClipped(
  d: Draw, map: WorldMap, x: number, y: number, w: number, h: number, col: number, alpha: number,
): void {
  for (let j = 0; j < h; j++) {
    for (let k = 0; k < w; k++) {
      if (spiritSurfaceAtWorld(map, x + k, y + j)) d.rect(x + k, y + j, 1, 1, col, alpha);
    }
  }
}

/** Still, luminous water for the grove pool. Everything here is placed in
 *  world pixels, not per tile: three soft depth rings, drifting glints,
 *  expanding ripples, and slow-twinkling lights. Each mark is clipped to
 *  the baked water mask, so effects stop at the curved bank instead of
 *  stepping onto the grove floor. */
function drawSpiritPool(
  d: Draw, map: WorldMap, tx0: number, tx1: number, ty0: number, ty1: number, time: number,
): void {
  const gx = map.landmarks.groveX;
  const gy = map.landmarks.groveY;
  const pcx = gx * TILE + 8;
  const pcy = gy * TILE + 8;
  const rx = 9.5 * TILE;
  const ry = 5.5 * TILE;

  // Soft depth: three low-alpha elliptical rings painted in world space so
  // the centre reads brighter than the rim without 16px tile steps.
  const breathe = 0.92 + 0.08 * Math.sin(time * 0.6);
  for (const [k, col, a] of [
    [0.92, C.Arcane, 0.16],
    [0.66, C.Arcane, 0.18],
    [0.42, C.ArcaneLt, 0.10],
  ] as Array<[number, number, number]>) {
    const steps = 36;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const px = Math.round(pcx + Math.cos(ang) * rx * k);
      const py = Math.round(pcy + Math.sin(ang) * ry * k);
      spiritRectClipped(d, map, px, py, 2, 2, col, a * breathe);
    }
  }

  // Glints and little wavelets, confined to the water surface so the bank
  // stays crisp.
  for (let ty = Math.max(ty0, gy - 7); ty <= Math.min(ty1 - 1, gy + 7); ty++) {
    for (let tx = Math.max(tx0, gx - 12); tx <= Math.min(tx1 - 1, gx + 12); tx++) {
      if (tileAt(map, tx, ty) !== Tile.Spirit) continue;
      const x = tx * TILE;
      const y = ty * TILE;
      const h = (Math.imul(tx, 73856093) ^ Math.imul(ty, 19349663)) >>> 0;
      // Two short drifting dashes per tile, different phases and speeds.
      for (let k = 0; k < 2; k++) {
        const hh = (h + k * 7919) >>> 0;
        const dashW = 3 + (hh % 3);
        const drift = (time * (2.2 + k * 0.7) + (hh % 29)) % (TILE + dashW);
        const dx = Math.round(-dashW + drift + Math.sin(time * 0.7 + hh) * 1.5);
        const dy = 2 + ((hh >>> 5) % 12);
        const x0 = Math.max(1, dx);
        const x1 = Math.min(15, dx + dashW);
        if (x1 - x0 >= 2) {
          const a = 0.16 + 0.12 * (0.5 + 0.5 * Math.sin(time * 0.9 + hh));
          const col = k === 0 ? C.ArcaneLt : C.NeonMint;
          for (let px = x0; px < x1; px++) {
            if (spiritSurfaceAtWorld(map, x + px, y + dy)) d.rect(x + px, y + dy, 1, 1, col, a);
          }
        }
      }
      // One slow twinkle per tile at a deterministic spot.
      const sx = 2 + ((h >>> 9) % 12);
      const sy = 2 + ((h >>> 15) % 12);
      const tw = 0.5 + 0.5 * Math.sin(time * (0.6 + ((h >>> 4) % 5) * 0.12) + (h % 17));
      if (tw > 0.72 && spiritSurfaceAtWorld(map, x + sx, y + sy)) {
        d.rect(x + sx, y + sy, 1, 1, tw > 0.9 ? C.Pale : C.NeonMint, 0.35 + (tw - 0.72) * 2.2);
      }
    }
  }

  // Three expanding rings, like slow dropped pebbles, clipped to the pool.
  for (let ring = 0; ring < 3; ring++) {
    const phase = ((time * 0.05 + ring / 3) % 1 + 1) % 1;
    const scale = 0.16 + phase * 0.82;
    const alpha = (1 - phase) * 0.42;
    if (alpha < 0.04) continue;
    const steps = 48;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const wob = Math.sin(a * 3 + time * 0.5 + ring) * 2.5;
      const px = Math.round(pcx + Math.cos(a) * (rx * scale + wob));
      const py = Math.round(pcy + Math.sin(a) * (ry * scale + wob * 0.5));
      const col = ring === 1 ? C.NeonMint : C.ArcaneLt;
      const w = i % 3 === 0 ? 2 : 1;
      for (let j = 0; j < w; j++) {
        if (spiritSurfaceAtWorld(map, px + j, py)) d.rect(px + j, py, 1, 1, col, alpha);
      }
    }
  }

  // Fireflies / stars hovering over the surface.
  for (let i = 0; i < 22; i++) {
    const hx = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const hy = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const u = hx - Math.floor(hx);
    const v = hy - Math.floor(hy);
    const a = u * Math.PI * 2;
    const rr = Math.sqrt(v) * 0.82;
    const px = Math.round(pcx + Math.cos(a) * rx * rr);
    const py = Math.round(pcy + Math.sin(a) * ry * rr);
    if (!spiritSurfaceAtWorld(map, px, py)) continue;
    const tw = 0.5 + 0.5 * Math.sin(time * (0.7 + (i % 4) * 0.17) + i * 1.9);
    if (tw < 0.35) continue;
    const lit = tw > 0.8;
    const col = i % 3 === 0 ? C.Pale : i % 3 === 1 ? C.NeonMint : C.ArcaneLt;
    d.rect(px, py, 1, 1, col, 0.2 + tw * 0.55);
    if (lit) {
      if (spiritSurfaceAtWorld(map, px - 1, py)) d.rect(px - 1, py, 1, 1, col, 0.22);
      if (spiritSurfaceAtWorld(map, px + 1, py)) d.rect(px + 1, py, 1, 1, col, 0.22);
      if (spiritSurfaceAtWorld(map, px, py - 1)) d.rect(px, py - 1, 1, 1, col, 0.22);
      if (spiritSurfaceAtWorld(map, px, py + 1)) d.rect(px, py + 1, 1, 1, col, 0.22);
    }
  }
}

/** Ragged land lip wherever a walkable tile meets shader water: the lake
 *  and the river. Shallow, Swamp and Spirit banks now use their own baked
 *  edge masks, so drawing the old overlay there too would double the bank
 *  and put a straight rim on top of a curved one. */
function drawShoreLips(
  d: Draw, map: WorldMap, tx0: number, tx1: number, ty0: number, ty1: number,
): void {
  for (let ty = ty0; ty < ty1; ty++) {
    for (let tx = tx0; tx < tx1; tx++) {
      const i = ty * MAP_W + tx;
      const t = map.tiles[i] as Tile;
      const mat = shoreMaterial(t);
      if (!mat) continue;
      const v = (map.variant[i] + tx + ty) % VARIANTS.shore;
      const x = tx * TILE;
      const y = ty * TILE;
      if (needsShoreLip(tileAt(map, tx, ty - 1))) d.sprite(`shore_${mat}_0_${v}`, x, y - 4);
      if (needsShoreLip(tileAt(map, tx + 1, ty))) d.sprite(`shore_${mat}_1_${(v + 1) % VARIANTS.shore}`, x + 10, y);
      if (needsShoreLip(tileAt(map, tx, ty + 1))) d.sprite(`shore_${mat}_2_${(v + 2) % VARIANTS.shore}`, x, y + 10);
      if (needsShoreLip(tileAt(map, tx - 1, ty))) d.sprite(`shore_${mat}_3_${(v + 3) % VARIANTS.shore}`, x - 4, y);
    }
  }
}

function needsShoreLip(t: Tile): boolean {
  // Open lake deep water is the only surface left on the old land-side lip;
  // Shallow, River, Swamp and Spirit banks all carry their own baked mask.
  return t === Tile.Water;
}

function shoreMaterial(t: Tile): 'earth' | 'grass' | 'stone' | 'concrete' | 'grove' | null {
  switch (t) {
    case Tile.Sand:
    case Tile.Dirt:
    case Tile.Plot:
      return 'earth';
    case Tile.Grass:
    case Tile.Blocked:
      return 'grass';
    case Tile.Cobble:
      return 'stone';
    case Tile.Concrete:
      return 'concrete';
    case Tile.Grove:
      return 'grove';
    default:
      return null;
  }
}

function grassy(map: WorldMap, tx: number, ty: number): boolean {
  if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return false;
  const t = map.tiles[ty * MAP_W + tx] as Tile;
  return t === Tile.Grass || t === Tile.Blocked;
}

/** Props sway by drawing the top of the sprite offset by a pixel. Whole-
 *  sprite jitter looks like a glitch; splitting canopy from trunk reads as
 *  wind. */
export function propRenderable(d: Draw, p: Prop, time: number, L: Lighting): Renderable {
  return {
    y: p.y,
    draw: () => {
      switch (p.kind) {
        case 'tree': {
          const name = `tree${p.variant % VARIANTS.tree}`;
          const f = d.frame(name);
          if (!f) return;
          // A long shadow leaning away from the sun is most of what makes
          // the world feel lit rather than merely coloured.
          d.castShadow(p.x, p.y - 1, f.w * 0.55, 9, L.sunX, L.sunY, 0.36 * (1 - L.night * 0.55));
          const split = Math.round(f.h * CANOPY_SPLIT);
          const sway = Math.round(Math.sin(time * 0.7 + p.x * 0.05) * 1.2);
          const x = p.x - f.w / 2;
          const y = p.y - f.h;
          d.sprite(name, x + sway, y, { clip: { x: 0, y: 0, w: f.w, h: split } });
          d.sprite(name, x, y + split, { clip: { x: 0, y: split, w: f.w, h: f.h - split } });
          break;
        }
        case 'bush':
        case 'tallgrass':
        case 'reed':
        case 'flower': {
          const set = p.kind === 'bush' ? VARIANTS.bush
            : p.kind === 'reed' ? VARIANTS.reed
            : p.kind === 'tallgrass' ? VARIANTS.tallgrass
            : VARIANTS.flower;
          const name = `${p.kind}${p.variant % set}`;
          const f = d.frame(name);
          if (!f) return;
          if (p.kind === 'bush') {
            d.castShadow(p.x, p.y - 1, f.w * 0.6, 5, L.sunX, L.sunY, 0.22 * (1 - L.night * 0.6));
          }
          const sway = Math.round(Math.sin(time * 1.4 + p.x * 0.09 + p.y * 0.03) * 1.1);
          d.sprite(name, p.x - f.w / 2 + sway, p.y - f.h);
          break;
        }
        case 'pebbles': {
          const name = `pebbles${p.variant % VARIANTS.pebbles}`;
          d.spriteFoot(name, p.x, p.y);
          break;
        }
        // --- district props. Tall stone and steel get the same cast
        // shadow treatment as trees so they sit in the same world.
        case 'tower':
        case 'wallseg':
        case 'antenna':
        case 'spirittree': {
          const set = p.kind === 'tower' ? VARIANTS.tower
            : p.kind === 'wallseg' ? VARIANTS.wallseg
            : p.kind === 'antenna' ? VARIANTS.antenna
            : VARIANTS.spirittree;
          const name = `${p.kind}${p.variant % set}`;
          const f = d.frame(name);
          if (!f) return;
          d.castShadow(p.x, p.y - 1, f.w * 0.6, 8, L.sunX, L.sunY, 0.30 * (1 - L.night * 0.6));
          if (p.kind === 'spirittree') {
            const sway = Math.round(Math.sin(time * 0.6 + p.x * 0.05) * 1.1);
            const split = Math.round(f.h * CANOPY_SPLIT);
            d.sprite(name, p.x - f.w / 2 + sway, p.y - f.h, { clip: { x: 0, y: 0, w: f.w, h: split } });
            d.sprite(name, p.x - f.w / 2, p.y - f.h + split, { clip: { x: 0, y: split, w: f.w, h: f.h - split } });
          } else {
            d.spriteFoot(name, p.x, p.y);
          }
          break;
        }
        case 'banner':
        case 'sign':
        case 'mushroom':
        case 'crystal':
        case 'rune': {
          const set = p.kind === 'banner' ? VARIANTS.banner
            : p.kind === 'sign' ? VARIANTS.sign
            : p.kind === 'mushroom' ? VARIANTS.mushroom
            : p.kind === 'crystal' ? VARIANTS.crystal
            : VARIANTS.rune;
          const name = `${p.kind}${p.variant % set}`;
          const f = d.frame(name);
          if (!f) return;
          // Banners hang and stir; everything else is rigid.
          const sway = p.kind === 'banner'
            ? Math.round(Math.sin(time * 1.1 + p.x * 0.07) * 1.2)
            : 0;
          d.sprite(name, p.x - f.w / 2 + sway, p.y - f.h);
          break;
        }
        case 'plaque':
        case 'terminal':
        case 'tablet':
        case 'notice': {
          const name = `${p.kind}${p.variant % VARIANTS.marker}`;
          const f = d.frame(name);
          if (!f) return;
          d.castShadow(p.x, p.y - 1, f.w * 0.7, 4, L.sunX, L.sunY, 0.24 * (1 - L.night * 0.6));
          d.spriteFoot(name, p.x, p.y);
          break;
        }
        case 'ruinwall': {
          const name = `wallseg${p.variant % VARIANTS.wallseg}`;
          const f = d.frame(name);
          if (!f) return;
          d.castShadow(p.x, p.y - 1, f.w * 0.6, 7, L.sunX, L.sunY, 0.28 * (1 - L.night * 0.6));
          d.spriteFoot(name, p.x, p.y);
          break;
        }
        case 'milestone':
        case 'campfire':
        case 'pylon': {
          const f = d.frame(p.kind);
          if (!f) return;
          d.castShadow(p.x, p.y - 1, f.w * 0.6, 5, L.sunX, L.sunY, 0.26 * (1 - L.night * 0.6));
          d.spriteFoot(p.kind, p.x, p.y);
          break;
        }
        case 'keephall':
        case 'gatehouse':
        case 'stable':
        case 'chapelruin': {
          const f = d.frame(p.kind);
          if (!f) return;
          d.castShadow(p.x, p.y - 2, f.w * 0.6, 12, L.sunX, L.sunY, 0.30 * (1 - L.night * 0.55));
          d.spriteFoot(p.kind, p.x, p.y);
          break;
        }
        case 'wallstairs': {
          const f = d.frame(p.kind);
          if (!f) return;
          d.castShadow(p.x, p.y - 2, f.w * 0.5, 7, L.sunX, L.sunY, 0.26 * (1 - L.night * 0.55));
          d.spriteFoot(p.kind, p.x, p.y);
          break;
        }
        case 'torch':
        case 'pipe':
        case 'chainfence': {
          d.spriteFoot(p.kind, p.x, p.y);
          break;
        }
        case 'lily': {
          const name = `lily${p.variant % VARIANTS.lily}`;
          const f = d.frame(name);
          if (!f) return;
          const bob = Math.round(Math.sin(time * 0.8 + p.x * 0.07) * 1.0);
          d.sprite(name, p.x - f.w / 2, p.y - f.h + bob);
          break;
        }
        case 'rock': {
          const name = `rock${p.variant % VARIANTS.rock}`;
          const f = d.frame(name);
          if (f) d.castShadow(p.x, p.y - 1, f.w * 0.7, 4, L.sunX, L.sunY, 0.24 * (1 - L.night * 0.6));
          d.spriteFoot(name, p.x, p.y);
          break;
        }
        case 'cabin': {
          const f = d.frame('cabin');
          if (f) d.castShadow(p.x, p.y - 2, f.w * 0.6, 14, L.sunX, L.sunY, 0.26 * (1 - L.night * 0.6));
          d.spriteFoot('cabin', p.x, p.y);
          break;
        }
        case 'block':
        case 'tank': {
          const set = p.kind === 'block' ? VARIANTS.block : VARIANTS.tank;
          const name = `${p.kind}${p.variant % set}`;
          const f = d.frame(name);
          if (!f) return;
          if (p.kind === 'block') {
            d.castShadow(p.x, p.y - 1, f.w * 0.7, 10, L.sunX, L.sunY, 0.34 * (1 - L.night * 0.5));
          }
          d.spriteFoot(name, p.x, p.y);
          break;
        }
        case 'house': {
          const name = `house${p.variant % VARIANTS.house}`;
          const f = d.frame(name);
          if (f) d.castShadow(p.x, p.y - 2, f.w * 0.6, 12, L.sunX, L.sunY, 0.26 * (1 - L.night * 0.6));
          d.spriteFoot(name, p.x, p.y);
          break;
        }
        case 'deadtree': {
          const name = `deadtree${p.variant % VARIANTS.deadtree}`;
          const f = d.frame(name);
          if (!f) return;
          const sway = Math.round(Math.sin(time * 0.5 + p.x * 0.04) * 0.9);
          d.sprite(name, p.x - f.w / 2 + sway, p.y - f.h);
          break;
        }
        default: {
          const f = d.frame(p.kind);
          if (f) d.castShadow(p.x, p.y - 1, f.w * 0.7, 4, L.sunX, L.sunY, 0.2 * (1 - L.night * 0.6));
          d.spriteFoot(p.kind, p.x, p.y);
          break;
        }
      }
    },
  };
}

/** Neon smearing down wet concrete.
 *
 *  This is the single detail that makes a cyberpunk street read as one: the
 *  ground is not lit by the sign, it *carries* the sign — a soft vertical
 *  column of the same hue, blurred and dimmer, running down from every
 *  emitter. Cheap to draw, and it does more than any amount of extra
 *  geometry. */
export function drawNeonWash(d: Draw, map: WorldMap, camX: number, camY: number, time: number): void {
  for (const p of map.props) {
    if (p.kind !== 'sign' && p.kind !== 'antenna') continue;
    if (p.x < camX - 60 || p.x > camX + view.w + 60) continue;
    if (p.y < camY - 80 || p.y > camY + view.h + 90) continue;

    const hue: [number, number, number] = p.kind === 'antenna'
      ? [1.0, 0.35, 0.65]
      : p.variant % 3 === 0 ? [0.15, 0.85, 1.0]
      : p.variant % 3 === 1 ? [1.0, 0.30, 0.65]
      : [0.55, 1.0, 0.82];

    // The wash only lands where there is actually wet ground under it.
    const tx = Math.floor(p.x / TILE);
    const startTy = Math.floor(p.y / TILE);
    const flicker = 0.82 + 0.18 * Math.sin(time * 7.3 + p.x * 0.9) * Math.sin(time * 2.1 + p.y);

    for (let k = 0; k < 4; k++) {
      const ty = startTy + k;
      const t = map.tiles[ty * MAP_W + tx] as Tile;
      if (t !== Tile.Concrete && t !== Tile.Grate) break;
      // Widens and fades with distance, and wobbles a little so it reads as
      // a reflection on water rather than as a painted stripe.
      // Falls off fast. A long even column reads as a laser beam; a short
      // one that dies within a few tiles reads as light on wet ground.
      const fade = Math.pow(1 - k / 4, 1.5) * 0.26 * flicker;
      const wob = Math.sin(time * 1.4 + k * 0.8 + p.x * 0.05) * (k * 0.5);
      const w = 6 + k * 4;
      d.rectRGB(p.x - w / 2 + wob, ty * TILE, w, TILE, hue[0], hue[1], hue[2], fade);
    }
  }
}

/** Puddles on the neon quay. Decals drawn with the ground, before the
 *  backdrop and the y-sorted props, so feet and crates always sit on top. */
export function drawPuddles(d: Draw, map: WorldMap, camX: number, camY: number): void {
  for (const p of map.props) {
    if (p.kind !== 'puddle') continue;
    if (p.x < camX - 40 || p.x > camX + view.w + 40) continue;
    if (p.y < camY - 20 || p.y > camY + view.h + 30) continue;
    d.spriteFoot(`puddle${p.variant % VARIANTS.puddle}`, p.x, p.y);
  }
}

/** Distant cyberpunk towers for the neon quay. Drawn as a backdrop layer
 *  after the ground and before the y-sorted props, so they sit behind the
 *  near blocks without ever sorting over the player. Their haze is baked
 *  into the sprite palette, not a runtime blur. */
export function drawFarTowers(d: Draw, map: WorldMap, camX: number, camY: number): void {
  for (const p of map.props) {
    if (p.kind !== 'farblock') continue;
    if (p.x < camX - 90 || p.x > camX + view.w + 90) continue;
    // Towers run up to ~290 px tall; cull only when the whole silhouette is
    // outside the viewport.
    if (p.y < camY - 20 || p.y - 300 > camY + view.h) continue;
    const name = `farblock${p.variant % VARIANTS.farblock}`;
    d.spriteFoot(name, p.x, p.y);
  }
}

/** Anything standing in or over the water gets a mirrored copy. Drawn as a
 *  separate pass under the props, so reflections never sit on top of the
 *  things casting them. */
export function drawReflections(d: Draw, map: WorldMap, camX: number, camY: number, time: number): void {
  for (const p of map.props) {
    if (p.x < camX - 60 || p.x > camX + view.w + 60) continue;
    if (p.y < camY - 80 || p.y > camY + view.h + 80) continue;

    // The reflection lands below the object, so what matters is whether
    // *that* is open water — not whether the object itself is on a plank.
    const tx = Math.floor(p.x / TILE);
    const below = tileAt(map, tx, Math.floor(p.y / TILE) + 1);
    if (!isWater(below)) continue;

    let name: string | null = null;
    switch (p.kind) {
      case 'dockpost': name = 'dockpost'; break;
      case 'lantern': name = 'lantern'; break;
      case 'reed': name = `reed${p.variant % VARIANTS.reed}`; break;
      default: name = null;
    }
    if (!name) continue;
    d.reflection(name, p.x, p.y, time, 0.34);
  }
}

/** Warm pools of light under lanterns and cabin windows, drawn additively
 *  once the sun is low. */
export interface Lamp {
  x: number;
  y: number;
  /** Reach in world pixels. */
  r: number;
  col: [number, number, number];
}

/** The lamps close enough to matter, nearest first.
 *
 *  This mirrors drawLampLight, which paints the *halo* — the glow you see
 *  in the air. This one supplies the light that actually falls on things.
 *  Both are needed and they are not the same effect: a halo with no lit
 *  surfaces reads as a sticker, and lit surfaces with no halo read as a
 *  world with no atmosphere.
 *
 *  Capped at eight because that is what the shader takes, and sorted so
 *  the eight it gets are the ones the player can see nearest. */
export function collectLamps(
  map: WorldMap, camX: number, camY: number, night: number,
): Lamp[] {
  const out: Lamp[] = [];
  if (night <= 0.02) return out;
  const cx = camX + view.w / 2;
  const cy = camY + view.h / 2;
  // Anything beyond this cannot reach the screen even at full radius.
  const range = Math.max(view.w, view.h) * 0.75 + 80;

  for (const p of map.props) {
    let r = 0;
    let col: [number, number, number] = [1, 0.72, 0.36];
    switch (p.kind) {
      case 'lantern': r = 62; break;
      case 'torch': r = 54; col = [1, 0.55, 0.22]; break;
      case 'cabin':
      case 'house': r = 56; col = [1, 0.78, 0.44]; break;
      case 'sign': r = 58; col = [0.35, 0.9, 1]; break;
      case 'crystal': r = 56; col = [0.7, 0.5, 1]; break;
      case 'mushroom': r = 34; col = [0.5, 1, 0.8]; break;
      default: continue;
    }
    const dx = p.x - cx;
    const dy = p.y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 > range * range) continue;
    // Lamps hang above the ground they light.
    out.push({ x: p.x, y: p.y - 12, r, col: scaleCol(col, night) });
    (out[out.length - 1] as Lamp & { d2: number }).d2 = d2;
  }

  out.sort((a, b) => (a as Lamp & { d2: number }).d2 - (b as Lamp & { d2: number }).d2);
  return out.slice(0, 8);
}

function scaleCol(c: [number, number, number], k: number): [number, number, number] {
  // Low, and it has to stay low. drawLampLight already paints the halo —
  // the glow hanging in the air — and this pass only has to reveal the
  // shading on the surfaces the lamp reaches. At 0.58 the two stacked and
  // every house at night blew out to a white blob: a hole burned in the
  // picture rather than a lit window.
  const s = k * 0.26;
  return [c[0] * s, c[1] * s, c[2] * s];
}

export function drawLampLight(d: Draw, map: WorldMap, time: number, L: Lighting): void {
  const strength = L.night;

  // The grove pool is a light source of its own: a wide violet halo over
  // the bank and a tighter mint core so the surrounding loam and trees pick
  // up the colour instead of leaving the pool as an isolated purple decal.
  const poolX = map.landmarks.groveX * TILE + 8;
  const poolY = map.landmarks.groveY * TILE + 8;
  const flick = 0.88 + 0.12 * Math.sin(time * 0.7);
  d.sprite('glow64', poolX - 150, poolY - 96, {
    dw: 300, dh: 192, tint: [0.50, 0.28, 1.0], alpha: 0.13 * flick,
    blend: Blend.Add, flat: true,
  });
  d.sprite('glow64', poolX - 70, poolY - 44, {
    dw: 140, dh: 88, tint: [0.25, 0.9, 0.75], alpha: 0.06 * flick,
    blend: Blend.Add, flat: true,
  });

  for (const p of map.props) {
    const flicker = 0.88 + 0.12 * Math.sin(time * 3.1 + p.x * 0.4) * Math.sin(time * 1.7 + p.y * 0.2);
    let size = 32;
    let tint: [number, number, number] = [1, 0.82, 0.5];
    let power = 0.55;
    let lift = 20;
    let always = false;

    switch (p.kind) {
      case 'lantern': break;
      case 'cabin':
      case 'house': size = 64; break;
      case 'torch':
        size = 32;
        tint = [1, 0.62, 0.28];
        power = 0.62;
        lift = 14;
        break;
      case 'sign':
        // Signs burn day and night — that is what makes the district read
        // as a city rather than as a village with odd decorations. The halo
        // stays small: the light that sells it is the wash on the ground,
        // not a bloom the size of the sign itself.
        size = 16;
        power = 0.34;
        lift = 14;
        always = true;
        tint = p.variant % 3 === 0 ? [0.15, 0.9, 1.0]
          : p.variant % 3 === 1 ? [1.0, 0.32, 0.68]
          : [0.58, 1.0, 0.84];
        break;
      case 'mushroom':
        size = 16; tint = [0.55, 1.0, 0.8]; power = 0.5; lift = 6; always = true;
        break;
      case 'crystal':
        size = 32; tint = [0.72, 0.52, 1.0]; power = 0.42; lift = 10; always = true;
        break;
      case 'rune':
        size = 32; tint = [0.62, 0.36, 1.0]; power = 0.38; lift = 14; always = true;
        break;
      case 'spirittree':
        size = 64; tint = [0.6, 0.85, 1.0]; power = 0.32; lift = 30; always = true;
        break;
      default:
        continue;
    }

    const amount = always ? Math.max(0.35, strength) : strength;
    d.sprite(`glow${size}`, p.x - size / 2, p.y - lift - size / 2, {
      tint,
      alpha: amount * power * flicker,
      blend: Blend.Add,
    });
  }
}

// ------------------------------------------------------------------ particles

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  kind: 'firefly' | 'rain' | 'splash' | 'mote' | 'leaf' | 'spark' | 'smoke' | 'bird'
    | 'spore' | 'neon' | 'ember' | 'pollen';
  seed: number;
}

export class Particles {
  private items: Particle[] = [];
  private acc = 0;

  spawnSplash(x: number, y: number, n = 6): void {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 12 + Math.random() * 26;
      this.items.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s * 0.5 - 22,
        life: 0, maxLife: 0.45 + Math.random() * 0.3,
        kind: 'splash', seed: Math.random(),
      });
    }
  }

  /** Chimney smoke. Emitted by the renderer for every roof on screen, so
   *  the village looks occupied rather than abandoned. */
  spawnSmoke(x: number, y: number): void {
    this.items.push({
      x, y,
      vx: -3 - Math.random() * 4,
      vy: -7 - Math.random() * 5,
      life: 0, maxLife: 3.5 + Math.random() * 2,
      kind: 'smoke', seed: Math.random() * 100,
    });
  }

  spawnBird(camX: number, camY: number): void {
    const dir = Math.random() < 0.5 ? 1 : -1;
    this.items.push({
      x: dir > 0 ? camX - 20 : camX + view.w + 20,
      y: camY + 10 + Math.random() * 60,
      vx: dir * (26 + Math.random() * 16),
      vy: -2 + Math.random() * 4,
      life: 0, maxLife: 26,
      kind: 'bird', seed: Math.random() * 100,
    });
  }

  spawnSpark(x: number, y: number, n = 10): void {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 10 + Math.random() * 30;
      this.items.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 10,
        life: 0, maxLife: 0.6 + Math.random() * 0.5,
        kind: 'spark', seed: Math.random(),
      });
    }
  }

  /** What drifts through the air, and how much. Set by the frame from the
   *  season: petals in spring, near nothing in the heat, leaves in autumn,
   *  and a cold drift in winter. */
  air: { kind: 'petal' | 'haze' | 'leaf' | 'mist'; rate: number } =
    { kind: 'leaf', rate: 1 };

  /** District-scoped drift: bioluminescent spores in the grove, cyan/magenta
   *  sparks in the neon quay, warm embers around the keep, golden pollen
   *  over the meadow. Purely decorative, set by the frame from the player's
   *  district. */
  biome: 'pastoral' | 'medieval' | 'cyber' | 'fantasy' | '' = '';

  update(dt: number, camX: number, camY: number, L: Lighting, rain: number): void {
    // --- ambient spawners, budgeted per second and tied to the weather
    this.acc += dt;
    if (this.acc > 0.05) {
      this.acc = 0;
      if (L.night > 0.35 && rain < 0.3 && this.count('firefly') < 46) {
        this.items.push({
          x: camX + Math.random() * view.w,
          y: camY + view.h * 0.35 + Math.random() * view.h * 0.7,
          vx: 0, vy: 0,
          life: 0, maxLife: 6 + Math.random() * 6,
          kind: 'firefly', seed: Math.random() * 100,
        });
      }
      if (L.night < 0.3 && rain < 0.2 && this.count('mote') < 30) {
        this.items.push({
          x: camX + Math.random() * view.w,
          y: camY + Math.random() * view.h,
          vx: 4 + Math.random() * 6, vy: -1 - Math.random() * 3,
          life: 0, maxLife: 4 + Math.random() * 4,
          kind: 'mote', seed: Math.random() * 100,
        });
      }
      if (rain > 0.05) {
        const n = Math.ceil(rain * 7);
        for (let i = 0; i < n; i++) {
          this.items.push({
            x: camX + Math.random() * (view.w + 60) - 30,
            y: camY - 8,
            vx: -34, vy: 260 + Math.random() * 90,
            life: 0, maxLife: 1.2,
            kind: 'rain', seed: Math.random(),
          });
        }
      }
      if (L.night < 0.5 && Math.random() < 0.02 && this.count('bird') < 4) {
        this.spawnBird(camX, camY);
      }
      if (this.biome === 'fantasy' && this.count('spore') < 38 && Math.random() < 0.22) {
        this.items.push({
          x: camX + Math.random() * view.w,
          y: camY + 24 + Math.random() * (view.h - 24),
          vx: 0, vy: 0,
          life: 0, maxLife: 5 + Math.random() * 5,
          kind: 'spore', seed: Math.random() * 100,
        });
      }
      if (this.biome === 'cyber' && this.count('neon') < 34 && Math.random() < 0.20) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        this.items.push({
          x: camX + Math.random() * view.w,
          y: camY + Math.random() * view.h,
          vx: dir * (7 + Math.random() * 12), vy: (Math.random() - 0.5) * 4,
          life: 0, maxLife: 3.5 + Math.random() * 3.5,
          kind: 'neon', seed: Math.random() * 100,
        });
      }
      if (this.biome === 'medieval' && this.count('ember') < 20 && Math.random() < 0.10) {
        this.items.push({
          x: camX + Math.random() * view.w,
          y: camY + view.h * 0.55 + Math.random() * view.h * 0.45,
          vx: 0, vy: 0,
          life: 0, maxLife: 3 + Math.random() * 3,
          kind: 'ember', seed: Math.random() * 100,
        });
      }
      if (this.biome === 'pastoral' && L.night < 0.45 && this.count('pollen') < 28 && Math.random() < 0.12) {
        this.items.push({
          x: camX + Math.random() * view.w,
          y: camY + 20 + Math.random() * (view.h - 20),
          vx: 2 + Math.random() * 5, vy: -1 - Math.random() * 2,
          life: 0, maxLife: 5 + Math.random() * 4,
          kind: 'pollen', seed: Math.random() * 100,
        });
      }
      // The season's own drift. Same particle, different weight and fall —
      // a petal is slower and wanders more than a leaf, and cold air barely
      // moves at all.
      const cap = Math.round(8 * this.air.rate);
      if (rain < 0.2 && Math.random() < 0.18 * this.air.rate && this.count('leaf') < cap) {
        const slow = this.air.kind === 'petal' ? 0.55
          : this.air.kind === 'mist' ? 0.35 : 1;
        this.items.push({
          x: camX + Math.random() * view.w,
          y: camY - 6,
          vx: (-6 - Math.random() * 8) * slow,
          vy: (9 + Math.random() * 7) * slow,
          life: 0, maxLife: 7 / slow,
          kind: 'leaf', seed: Math.random() * 100,
        });
      }
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.items.splice(i, 1);
        continue;
      }
      switch (p.kind) {
        case 'firefly': {
          const t = p.life;
          p.x += Math.sin(t * 1.3 + p.seed) * 9 * dt;
          p.y += Math.cos(t * 0.9 + p.seed * 1.7) * 7 * dt;
          break;
        }
        case 'mote':
          p.x += p.vx * dt;
          p.y += (p.vy + Math.sin(p.life * 2 + p.seed) * 4) * dt;
          break;
        case 'leaf':
          p.x += (p.vx + Math.sin(p.life * 2.2 + p.seed) * 14) * dt;
          p.y += p.vy * dt;
          break;
        case 'rain':
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          break;
        case 'splash':
          p.vy += 150 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          break;
        case 'spark':
          p.vy += 40 * dt;
          p.vx *= 0.94;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          break;
        case 'smoke':
          // Rises, slows, and drifts with the wind as it thins out.
          p.vy *= 0.985;
          p.x += (p.vx + Math.sin(p.life * 1.4 + p.seed) * 5) * dt;
          p.y += p.vy * dt;
          break;
        case 'bird':
          p.x += p.vx * dt;
          p.y += (p.vy + Math.sin(p.life * 1.1 + p.seed) * 6) * dt;
          break;
        case 'spore':
          p.x += Math.sin(p.life * 0.85 + p.seed) * 6 * dt;
          p.y -= (3.5 + (p.seed % 4)) * dt;
          break;
        case 'neon':
          p.x += (p.vx + Math.sin(p.life * 2.4 + p.seed) * 4) * dt;
          p.y += (p.vy + Math.cos(p.life * 1.7 + p.seed) * 4) * dt;
          break;
        case 'ember':
          p.x += Math.sin(p.life * 2.1 + p.seed) * 9 * dt;
          p.y -= (10 + (p.seed % 9)) * dt;
          break;
        case 'pollen':
          p.x += (p.vx + Math.sin(p.life * 1.2 + p.seed) * 5) * dt;
          p.y += (p.vy + Math.cos(p.life * 1.6 + p.seed) * 3) * dt;
          break;
      }
      // Cull anything that has drifted well off-camera.
      if (p.x < camX - 80 || p.x > camX + view.w + 80 || p.y > camY + view.h + 80) {
        this.items.splice(i, 1);
      }
    }
  }

  private count(kind: Particle['kind']): number {
    let n = 0;
    for (const p of this.items) if (p.kind === kind) n++;
    return n;
  }

  draw(d: Draw, L: Lighting): void {
    for (const p of this.items) {
      const t = p.life / p.maxLife;
      const fade = Math.min(1, Math.min(t * 6, (1 - t) * 6));
      switch (p.kind) {
        case 'firefly': {
          const blink = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(p.life * 2.1 + p.seed)), 3);
          const a = fade * blink * L.night;
          d.sprite('glow16', p.x - 8, p.y - 8, {
            tint: [1, 0.95, 0.55], alpha: a * 0.5, blend: Blend.Add,
          });
          d.rect(p.x, p.y, 1, 1, C.Lantern, a);
          break;
        }
        case 'mote':
          d.rect(p.x, p.y, 1, 1, C.SunGlow, fade * 0.5);
          break;
        case 'leaf':
          // Coloured by what is in the air rather than always amber: an
          // amber fleck falling through a spring canopy reads as ash.
          d.rect(
            p.x, p.y,
            this.air.kind === 'mist' ? 3 : 2, 1,
            this.air.kind === 'petal' ? C.Rose
              : this.air.kind === 'mist' ? C.Pale
                : this.air.kind === 'haze' ? C.SunGlow : C.Amber,
            fade * (this.air.kind === 'mist' ? 0.4 : 0.75),
          );
          break;
        case 'rain':
          d.rect(p.x, p.y, 1, 4, C.Pale, 0.32 * fade);
          break;
        case 'splash':
          d.rect(p.x, p.y, 1, 1, C.Foam, fade);
          break;
        case 'spark':
          d.rect(p.x, p.y, 1, 1, p.seed > 0.5 ? C.Lantern : C.White, fade);
          break;
        case 'smoke': {
          const grow = 1 + t * 2.5;
          d.rect(p.x, p.y, Math.round(grow), Math.round(grow), C.Mist, fade * 0.30 * (1 - t * 0.5));
          break;
        }
        case 'bird': {
          // Two pixels flapping. At this scale that is a whole bird.
          const flap = Math.sin(p.life * 9 + p.seed) > 0 ? 0 : 1;
          const dir = p.vx > 0 ? 1 : -1;
          d.rect(p.x, p.y, 1, 1, C.Ink, fade * 0.8);
          d.rect(p.x - dir, p.y - flap, 1, 1, C.Ink, fade * 0.8);
          d.rect(p.x + dir, p.y - flap, 1, 1, C.Ink, fade * 0.8);
          break;
        }
        case 'spore': {
          const cyan = p.seed > 50;
          const pulse = 0.45 + 0.55 * Math.pow(Math.max(0, Math.sin(p.life * 1.9 + p.seed)), 2);
          const a = fade * pulse * (0.45 + 0.55 * L.night);
          d.sprite('glow16', p.x - 8, p.y - 8, {
            tint: cyan ? [0.35, 1.0, 0.85] : [0.72, 0.55, 1.0],
            alpha: a * (0.50 + 0.35 * L.night), blend: Blend.Add,
          });
          d.rect(p.x, p.y, 1, 1, cyan ? C.NeonMint : C.Lavender, a);
          break;
        }
        case 'neon': {
          const pink = p.seed > 50;
          const flick = 0.45 + 0.55 * Math.pow(Math.max(0, Math.sin(p.life * 4.0 + p.seed * 2.0)), 2);
          const a = fade * flick;
          d.sprite('glow16', p.x - 8, p.y - 8, {
            tint: pink ? [1.0, 0.35, 0.72] : [0.25, 0.92, 1.0],
            alpha: a * 0.55, blend: Blend.Add,
          });
          d.rect(p.x, p.y, 2, 1, pink ? C.HotPink : C.CyanSoft, a);
          break;
        }
        case 'ember': {
          const flick = 0.55 + 0.45 * Math.sin(p.life * 6 + p.seed);
          const a = fade * Math.max(0.2, flick) * (0.55 + 0.45 * L.night);
          d.sprite('glow16', p.x - 8, p.y - 8, {
            tint: [1.0, 0.52, 0.25], alpha: a * 0.45, blend: Blend.Add,
          });
          d.rect(p.x, p.y, 1, 1, C.Tangerine, a);
          break;
        }
        case 'pollen':
          d.rect(p.x, p.y, 1, 1, p.seed > 50 ? C.Lemon : C.White, fade * 0.55);
          break;
      }
    }
  }
}
