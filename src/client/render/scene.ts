/** Draws the world: ground, props, entities, and the small living details
 *  (sway, fireflies, rain) that decide whether a static pixel map feels
 *  like a place or a screenshot. */

import { MAP_H, MAP_W, TILE } from '../../shared/constants';
import { view } from '../engine/view';
import { valueNoise } from '../art/canvas';
import { C } from '../art/palette';
import { VARIANTS } from '../art/atlas';
import { Tile, isWater, tileAt, type Prop, type WorldMap } from '../world/map';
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
          break;
        }
        case Tile.Swamp: {
          // Still, dark, and slightly green. Nothing moves here on purpose.
          d.rect(x, y, TILE, TILE, C.ForestDp, 0.55);
          d.rect(x, y, TILE, TILE, C.InkDeep, 0.22);
          const n = valueNoise(tx * 0.6, ty * 0.6 + time * 0.05, 23);
          if (n > 0.72) d.rect(x + ((tx * 3) % 12), y + ((ty * 5) % 12), 3, 1, C.Forest, 0.5);
          break;
        }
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
        case Tile.Spirit: {
          // The pool is painted opaque so the lake shader does not turn it
          // back into ordinary blue water. The old per-tile bands made a
          // flat striped slab; the depth glow, drifting ripples and sparkles
          // are now painted in world space after the tile loop (see
          // drawSpiritPool), so nothing lines up with the 16px grid.
          d.rect(x, y, TILE, TILE, C.CyberVoid, 1);
          d.rect(x, y, TILE, TILE, C.Arcane, 0.46);
          break;
        }
        case Tile.Shallow: {
          // A translucent lightening over the shader water, breathing
          // slowly so the waterline never looks like a hard cut.
          const pulse = 0.5 + 0.5 * Math.sin(time * 0.9 + tx * 0.6);
          d.rect(x, y, TILE, TILE, C.Foam, 0.10 + pulse * 0.07);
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
          d.sprite(`dock${tx % 3 === 0 ? 'v' : 'v'}${v % VARIANTS.dock}`, x, y);
          break;
        default: {
          // Large soft patches of light and shade across the field, from a
          // low-frequency noise. Uniform grass is what makes a big lawn
          // look like a placeholder.
          // Jittering the threshold per tile breaks the boundary between
          // tones into a ragged edge instead of a straight line of tiles.
          const patch = valueNoise(tx * 0.075, ty * 0.075, 131)
            + (valueNoise(tx * 1.7, ty * 1.7, 17) - 0.5) * 0.13;
          const tone = patch > 0.60 ? 2 : patch > 0.38 ? 1 : 0;
          d.sprite(`grass${tone}_${v % VARIANTS.grass}`, x, y);
          break;
        }
      }
    }
  }

  // Pool surface and shoreline lips, both in world space so the eye never
  // catches a tile seam. Drawn before the ragged fringe pass, which then
  // finishes the banks and dirt patches on top.
  if (tx1 > 60 && tx0 < 112 && ty1 > 66 && ty0 < 99) {
    drawSpiritPool(d, map, tx0, tx1, ty0, ty1, time);
  }
  drawShoreLips(d, map, tx0, tx1, ty0, ty1);

  // The spirit pool's bank. Its outline is an ellipse quantised to tiles,
  // which shows as a staircase unless something breaks the edge up. The
  // grass fringes already have the right raggedness, so they get reused as
  // a silhouette and flood-filled with the pool's own colour.
  for (let ty = ty0; ty < ty1; ty++) {
    for (let tx = tx0; tx < tx1; tx++) {
      if ((map.tiles[ty * MAP_W + tx] as Tile) !== Tile.Grove) continue;
      const v = map.variant[ty * MAP_W + tx] % VARIANTS.fringe;
      const x = tx * TILE;
      const y = ty * TILE;
      const opts = { flat: true, tint: [0.37, 0.21, 0.64] as [number, number, number], alpha: 0.85 };
      if (tileAt(map, tx, ty - 1) === Tile.Spirit) d.sprite(`fringe0_${v}`, x, y, opts);
      if (tileAt(map, tx + 1, ty) === Tile.Spirit) d.sprite(`fringe1_${(v + 1) % VARIANTS.fringe}`, x, y, opts);
      if (tileAt(map, tx, ty + 1) === Tile.Spirit) d.sprite(`fringe2_${(v + 2) % VARIANTS.fringe}`, x, y, opts);
      if (tileAt(map, tx - 1, ty) === Tile.Spirit) d.sprite(`fringe3_${(v + 3) % VARIANTS.fringe}`, x, y, opts);
    }
  }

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

  // Foam line right where land meets water, animated per column.
  for (let tx = tx0; tx < tx1 && tx < map.shore.length; tx++) {
    const row = map.shore[tx];
    const wob = Math.sin(time * 1.3 + tx * 0.8) * 1.5;
    const y = row * TILE + wob;
    d.rect(tx * TILE, y, TILE, 1, C.Foam, 0.32 + 0.18 * Math.sin(time * 2 + tx));
    d.rect(tx * TILE, y + 1, TILE, 1, C.WaterBr, 0.18);
  }

  void L;
}

/** Still, luminous water for the grove pool. Everything here is placed in
 *  world pixels, not per tile: one soft additive depth glow, a handful of
 *  drifting glints inside each water tile, expanding elliptical ripples and
 *  slow-twinkling pinpricks of light. */
function drawSpiritPool(
  d: Draw, map: WorldMap, tx0: number, tx1: number, ty0: number, ty1: number, time: number,
): void {
  const gx = map.landmarks.groveX;
  const gy = map.landmarks.groveY;
  const pcx = gx * TILE + 8;
  const pcy = gy * TILE + 8;
  const rx = 9.5 * TILE;
  const ry = 5.5 * TILE;

  // Soft depth: three low-alpha elliptical bands painted in world space so
  // the centre reads brighter than the rim without 16px tile steps. (A
  // stretched glow sprite was tried first and its 4x4 dither became a
  // checkerboard at this size.)
  const breathe = 0.92 + 0.08 * Math.sin(time * 0.6);
  for (const [k, col, a] of [
    [0.92, C.Arcane, 0.16],
    [0.66, C.Arcane, 0.18],
    [0.42, C.ArcaneLt, 0.10],
  ] as Array<[number, number, number]>) {
    const steps = 36;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const px = pcx + Math.cos(ang) * rx * k;
      const py = pcy + Math.sin(ang) * ry * k;
      if (tileAt(map, Math.floor(px / TILE), Math.floor(py / TILE)) !== Tile.Spirit) continue;
      d.rect(Math.round(px), Math.round(py), 2, 2, col, a * breathe);
    }
  }

  // Glints and little wavelets, confined to the water tiles so the bank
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
          d.rect(x + x0, y + dy, x1 - x0, 1, k === 0 ? C.ArcaneLt : C.NeonMint, a);
        }
      }
      // One slow twinkle per tile at a deterministic spot.
      const sx = 2 + ((h >>> 9) % 12);
      const sy = 2 + ((h >>> 15) % 12);
      const tw = 0.5 + 0.5 * Math.sin(time * (0.6 + ((h >>> 4) % 5) * 0.12) + (h % 17));
      if (tw > 0.72) {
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
      const px = pcx + Math.cos(a) * (rx * scale + wob);
      const py = pcy + Math.sin(a) * (ry * scale + wob * 0.5);
      if (tileAt(map, Math.floor(px / TILE), Math.floor(py / TILE)) !== Tile.Spirit) continue;
      d.rect(Math.round(px), Math.round(py), i % 3 === 0 ? 2 : 1, 1,
        ring === 1 ? C.NeonMint : C.ArcaneLt, alpha);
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
    const tw = 0.5 + 0.5 * Math.sin(time * (0.7 + (i % 4) * 0.17) + i * 1.9);
    if (tw < 0.35) continue;
    const lit = tw > 0.8;
    const col = i % 3 === 0 ? C.Pale : i % 3 === 1 ? C.NeonMint : C.ArcaneLt;
    d.rect(px, py, 1, 1, col, 0.2 + tw * 0.55);
    if (lit) {
      d.rect(px - 1, py, 1, 1, col, 0.22);
      d.rect(px + 1, py, 1, 1, col, 0.22);
      d.rect(px, py - 1, 1, 1, col, 0.22);
      d.rect(px, py + 1, 1, 1, col, 0.22);
    }
  }

  // A breathing lit rim where the pool meets the grove bank.
  const pulse = 0.5 + 0.5 * Math.sin(time * 0.8);
  for (let ty = Math.max(ty0, gy - 7); ty <= Math.min(ty1 - 1, gy + 7); ty++) {
    for (let tx = Math.max(tx0, gx - 12); tx <= Math.min(tx1 - 1, gx + 12); tx++) {
      if (tileAt(map, tx, ty) !== Tile.Spirit) continue;
      const x = tx * TILE;
      const y = ty * TILE;
      if (tileAt(map, tx, ty - 1) !== Tile.Spirit) {
        d.rect(x, y, TILE, 1, C.ArcaneLt, 0.35 + pulse * 0.25);
        d.rect(x, y + 1, TILE, 1, C.NeonMint, 0.10 + pulse * 0.14);
      }
      if (tileAt(map, tx, ty + 1) !== Tile.Spirit) d.rect(x, y + TILE - 1, TILE, 1, C.Arcane, 0.65);
      if (tileAt(map, tx - 1, ty) !== Tile.Spirit) {
        d.rect(x, y, 1, TILE, C.ArcaneLt, 0.40 + pulse * 0.18);
        d.rect(x + 1, y, 1, TILE, C.NeonMint, 0.08 + pulse * 0.10);
      }
      if (tileAt(map, tx + 1, ty) !== Tile.Spirit) d.rect(x + TILE - 1, y, 1, TILE, C.Arcane, 0.65);
    }
  }
}

/** Ragged land lip wherever a walkable tile meets the lake, river or swamp.
 *  The map itself stays a tile grid (collision has to), but the painted
 *  shoreline no longer steps in clean 16px blocks: each bank tile overlaps
 *  the water with a wavy, material-coloured edge plus a broken foam line. */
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
      if (isLakeWater(tileAt(map, tx, ty - 1))) d.sprite(`shore_${mat}_0_${v}`, x, y - 4);
      if (isLakeWater(tileAt(map, tx + 1, ty))) d.sprite(`shore_${mat}_1_${(v + 1) % VARIANTS.shore}`, x + 10, y);
      if (isLakeWater(tileAt(map, tx, ty + 1))) d.sprite(`shore_${mat}_2_${(v + 2) % VARIANTS.shore}`, x, y + 10);
      if (isLakeWater(tileAt(map, tx - 1, ty))) d.sprite(`shore_${mat}_3_${(v + 3) % VARIANTS.shore}`, x - 4, y);
    }
  }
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

function isLakeWater(t: Tile): boolean {
  return t === Tile.Water || t === Tile.Shallow || t === Tile.River
    || t === Tile.Swamp || t === Tile.Spirit;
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
  kind: 'firefly' | 'rain' | 'splash' | 'mote' | 'leaf' | 'spark' | 'smoke' | 'bird';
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
      }
    }
  }
}
