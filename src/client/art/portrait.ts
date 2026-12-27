/** Conversation portraits, redrawn as anime-style 64x64 busts.
 *
 *  The old generator built a head from a profile table and stamped a small
 *  face on it. It was clean, but it read as a mannequin: a helmet of hair, a
 *  flat mask and shoulders like a trapezoid. These portraits use a larger
 *  head, big glossy eyes with a three-tone iris and catchlights, layered
 *  locks of hair drawn as tapered curves, and a garment pass shared with the
 *  world art. Still 64x64, still fully generated from `Look` records, and
 *  still three expressions per villager. */

import { PixelCanvas, TRANSPARENT } from './canvas';
import { C, RGB_PALETTE } from './palette';
import { LOOKS, LOOK_COUNT, type Look } from './character';
import { GARMENTS, clothFrom, drawGarment } from './garment';
import { wearFor, type Season } from '../world/season';

export const PORTRAIT_W = 64;
export const PORTRAIT_H = 64;

export type Mood = 'neutral' | 'warm' | 'cold';

// ---------------------------------------------------------------- helpers

function hline(c: PixelCanvas, x0: number, x1: number, y: number, col: number): void {
  for (let x = x0; x <= x1; x++) c.set(x, y, col);
}

function vline(c: PixelCanvas, x: number, y0: number, y1: number, col: number): void {
  for (let y = y0; y <= y1; y++) c.set(x, y, col);
}

function rect(c: PixelCanvas, x: number, y: number, w: number, h: number, col: number): void {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) c.set(x + i, y + j, col);
}

function ellipse(c: PixelCanvas, cx: number, cy: number, rx: number, ry: number, col: number): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) c.set(x, y, col);
    }
  }
}

function disc(c: PixelCanvas, cx: number, cy: number, r: number, col: number): void {
  const r2 = r * r;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) c.set(x, y, col);
    }
  }
}

/** A tapered lock of hair: a quadratic curve filled with a chain of discs,
 *  then shaded along its lower-right edge. This is what gives the hair
 *  direction and pointed tips instead of a round helmet. */
function lock(
  c: PixelCanvas,
  x0: number, y0: number, cx: number, cy: number, x1: number, y1: number,
  w0: number, w1: number, base: number, shade: number,
): void {
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    const r = w0 + (w1 - w0) * t;
    disc(c, x, y, r, base);
  }
  // Shade the lower-right flank only where this lock actually laid hair.
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    const r = (w0 + (w1 - w0) * t) * 0.72;
    for (let py = Math.floor(y - r); py <= Math.ceil(y + r); py++) {
      for (let px = Math.floor(x - r); px <= Math.ceil(x + r); px++) {
        const dx = px - (x + r * 0.42);
        const dy = py - (y + r * 0.28);
        if (dx * dx + dy * dy > r * r) continue;
        if (c.get(px, py) === base) c.set(px, py, shade);
      }
    }
  }
}

function outline(c: PixelCanvas): void {
  const src = c.px.slice();
  const w = c.w;
  const h = c.h;
  const at = (x: number, y: number): number =>
    x < 0 || y < 0 || x >= w || y >= h ? TRANSPARENT : src[y * w + x];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (at(x, y) !== TRANSPARENT) continue;
      if (at(x - 1, y) !== TRANSPARENT || at(x + 1, y) !== TRANSPARENT
        || at(x, y - 1) !== TRANSPARENT || at(x, y + 1) !== TRANSPARENT) {
        c.set(x, y, C.InkDeep);
      }
    }
  }
}

function luma(col: number): number {
  const p = RGB_PALETTE[col];
  return p.r * 0.299 + p.g * 0.587 + p.b * 0.114;
}

/** Garment ramps for `clothFrom`. Kept local so cloth shading never steps
 *  into neon by accident (CyberSteel stops at itself). */
const RAMPS: ReadonlyArray<readonly number[]> = [
  [C.InkDeep, C.Ink, C.Slate, C.SlateLt, C.Mist, C.Pale, C.White],
  [C.WoodDp, C.WoodDk, C.Wood, C.Amber, C.SunGlow, C.Lantern],
  [C.ForestDp, C.Forest, C.GrassDk, C.Grass, C.GrassLt, C.LeafLt],
  [C.WaterDp, C.Water, C.WaterSh, C.WaterBr, C.Foam],
  [C.Dusk, C.Purple, C.Rose, C.Red, C.Banner],
  [C.StoneShadow, C.StoneDk, C.Stone, C.StoneLt, C.StonePale],
  [C.CyberVoid, C.CyberSlate, C.CyberSteel],
  [C.Arcane, C.ArcaneLt],
];

function shift(col: number, n: number): number {
  for (const ramp of RAMPS) {
    const i = ramp.indexOf(col);
    if (i < 0) continue;
    return ramp[Math.min(ramp.length - 1, Math.max(0, i + n))];
  }
  return col;
}

const IRIS: ReadonlyArray<readonly [C, C, C]> = [
  [C.WoodDp, C.Amber, C.Gold],
  [C.WaterDp, C.WaterSh, C.Foam],
  [C.ForestDp, C.GrassDk, C.GrassLt],
  [C.Dusk, C.Purple, C.ArcaneLt],
  [C.Banner, C.Red, C.Rose],
];

function hashLook(lk: Look): number {
  let h = 2166136261;
  const s = `${lk.id}:${lk.hair}:${lk.shirt}:${lk.skin}:${lk.skinLt}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hashId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// ---------------------------------------------------------------- face

/** Skin silhouette [y, x0, x1] of the head. Round cheeks and a small blunt
 *  chin — the anime-chibi shape, not a square mask. */
const FACE: ReadonlyArray<readonly [number, number, number]> = [
  [10, 26, 38], [11, 23, 41], [12, 21, 43], [13, 20, 44], [14, 19, 45],
  [15, 19, 45], [16, 18, 46], [17, 18, 46], [18, 17, 46], [19, 17, 46],
  [20, 17, 46], [21, 17, 46], [22, 17, 46], [23, 17, 46], [24, 17, 46],
  [25, 17, 46], [26, 17, 46], [27, 17, 46], [28, 17, 46], [29, 17, 46],
  [30, 17, 46], [31, 17, 46], [32, 17, 46], [33, 18, 45], [34, 18, 45],
  [35, 19, 44], [36, 20, 43], [37, 22, 42], [38, 23, 41], [39, 25, 39],
  [40, 27, 38], [41, 29, 36],
];

function drawHead(c: PixelCanvas, lk: Look): void {
  const base = lk.skin;
  const lit = lk.skinLt;
  const sh = lk.skinSh;
  const dp = lk.skinDp;

  // Ears peeking beyond the hair line.
  rect(c, 15, 25, 3, 7, base);
  c.set(15, 27, sh); c.set(15, 29, sh); c.set(16, 30, dp);
  rect(c, 46, 24, 3, 7, sh);
  c.set(47, 26, dp); c.set(48, 27, sh);

  for (const [y, x0, x1] of FACE) {
    for (let x = x0; x <= x1; x++) {
      let col = base;
      // Cel shade down the far cheek.
      if (x >= 42 + Math.max(0, 30 - y) * 0.12) col = sh;
      if (y >= 37) col = sh;
      if (y >= 35 && x >= 34) col = dp;
      c.set(x, y, col);
    }
  }
  // Under the fringe: the forehead lives in hair shadow.
  for (const [y, x0, x1] of FACE) {
    if (y < 19 || y > 22) continue;
    for (let x = x0; x <= x1; x++) {
      if (c.get(x, y) === base) c.set(x, y, y <= 20 ? sh : base);
    }
  }
  // Jaw/chin shadow and a soft lit patch on the near cheek.
  hline(c, 26, 38, 40, sh);
  hline(c, 28, 36, 41, dp);
  rect(c, 21, 25, 3, 4, lit);
  c.set(21, 29, lit); c.set(22, 29, lit);
  c.set(23, 20, lit); c.set(24, 20, lit);
  // Blush: two soft pixels on each cheek, placed low and outboard.
  for (const bx of [20, 21, 22, 41, 42]) {
    if (c.get(bx, 32) === base || c.get(bx, 32) === sh) c.set(bx, 32, C.Rose);
  }
  c.set(21, 33, C.Rose);
  c.set(42, 33, C.Rose);

  // Nose: a two-pixel bracket shadow, never an outline.
  c.set(31, 32, sh);
  c.set(31, 33, sh);
  c.set(32, 33, dp);
  c.set(30, 31, lit);
}

/** 9x8 eye (near) and 8x8 (far). Keys: E lash, W sclera, e/I/L iris
 *  shadow/base/lit, P pupil, n catchlight, s lower lid shadow. */
const EYE_NEAR: readonly string[] = [
  '.EEEEEEE.',
  'EEEEEEEEE',
  'EWenIIeWW',
  'EWInIIIWW',
  'EWIIPPIWW',
  'EWIIPPIWW',
  '.WILLLIW.',
  '..sssss..',
];
const EYE_FAR: readonly string[] = [
  '.EEEEEE.',
  'EEEEEEEE',
  'EWenIIeW',
  'EWInIIIW',
  'EWIPPIIW',
  'EWIPPIIW',
  '.WILLIW.',
  '..ssss..',
];

function drawEyes(c: PixelCanvas, lk: Look, mood: Mood, iris: readonly [C, C, C]): void {
  const lash = shift(lk.hairSh, -1) === lk.hairSh ? lk.hairSh : shift(lk.hairSh, -1);
  const map: Record<string, number> = {
    E: lash === lk.hairSh ? C.InkDeep : lash,
    W: C.White,
    e: iris[0],
    I: iris[1],
    L: iris[2],
    P: C.InkDeep,
    n: C.White,
    s: lk.skinSh,
  };
  const stamp = (rows: readonly string[], ox: number, oy: number): void => {
    for (let r = 0; r < rows.length; r++) {
      for (let i = 0; i < rows[r].length; i++) {
        const col = map[rows[r][i]];
        if (col === undefined) continue;
        c.set(ox + i, oy + r, col);
      }
    }
  };
  stamp(EYE_NEAR, 20, 22);
  stamp(EYE_FAR, 36, 22);

  // Brows: thin, high, shaped by the mood.
  const brow = C.InkDeep;
  if (mood === 'neutral') {
    hline(c, 21, 27, 18, brow);
    c.set(20, 19, brow);
    hline(c, 37, 43, 18, brow);
    c.set(43, 19, brow);
  } else if (mood === 'warm') {
    hline(c, 21, 26, 18, brow);
    c.set(20, 19, brow);
    c.set(27, 17, brow);
    c.set(37, 17, brow);
    hline(c, 38, 42, 18, brow);
    c.set(43, 19, brow);
  } else {
    hline(c, 20, 26, 18, brow);
    c.set(27, 19, brow);
    c.set(37, 19, brow);
    hline(c, 38, 43, 18, brow);
  }

  // A tiny dusting of shadow under each eye keeps the lower lid from
  // melting into the cheek on pale skin.
  c.set(24, 30, lk.skinSh);
  c.set(39, 30, lk.skinSh);

  // Mouth.
  const lip = lk.skinDp;
  if (mood === 'neutral') {
    hline(c, 29, 32, 36, lip);
    c.set(30, 37, lk.skinSh);
  } else if (mood === 'warm') {
    c.set(28, 35, lip);
    c.set(33, 35, lip);
    hline(c, 29, 32, 36, lip);
    c.set(30, 36, C.Rose);
    c.set(31, 36, C.Rose);
    hline(c, 30, 31, 37, C.Rose);
    c.set(29, 37, lip);
    c.set(32, 37, lip);
    // Extra blush.
    c.set(19, 32, C.Rose);
    c.set(43, 32, C.Rose);
  } else {
    hline(c, 29, 32, 36, lip);
    c.set(28, 37, lip);
    c.set(33, 37, lip);
    c.set(30, 37, lk.skinSh);
    c.set(31, 37, lk.skinSh);
  }
}

// ---------------------------------------------------------------- hair

function hairShine(c: PixelCanvas, lk: Look): void {
  const hi = lk.hairHi;
  const hair = lk.hair;
  const sh = lk.hairSh;
  const put = (x: number, y: number): void => {
    const v = c.get(x, y);
    if (v === hair || v === sh) c.set(x, y, hi);
  };
  // Three broken arcs following the crown.
  for (const [x0, x1] of [[16, 22], [25, 30], [32, 38], [41, 47]] as Array<[number, number]>) {
    for (let x = x0; x <= x1; x++) {
      const t = (x - 32) / 25;
      const y = Math.round(21 - 18.5 * Math.sqrt(Math.max(0, 1 - t * t)) + 2);
      put(x, y);
      if (x >= x0 + 1 && x <= x1 - 2) put(x, y + 1);
    }
  }
  // A little glint on the outer locks.
  put(14, 22); put(15, 21);
}

function drawBackHair(c: PixelCanvas, lk: Look): void {
  const hair = lk.hair;
  const sh = lk.hairSh;
  const style = lk.hairStyle;

  // A common rounded mass behind the head.
  const rx = style === 'bob' ? 21 : style === 'crop' ? 17 : 19;
  const ry = style === 'crop' ? 15 : 18;
  ellipse(c, 32, style === 'crop' ? 18 : 21, rx, ry, hair);

  if (style === 'short') {
    lock(c, 20, 14, 10, 15, 6, 24, 4, 1, hair, sh);
    lock(c, 44, 14, 54, 15, 58, 23, 4, 1, hair, sh);
    lock(c, 26, 9, 22, 5, 18, 3, 3.5, 1, hair, sh);
    lock(c, 32, 8, 34, 2, 38, 0, 3.5, 1, hair, sh);
    lock(c, 39, 9, 45, 5, 48, 4, 3.5, 1, hair, sh);
    lock(c, 18, 18, 14, 24, 14, 31, 3, 1, hair, sh);
    lock(c, 46, 18, 50, 24, 50, 31, 3, 1, hair, sh);
  } else if (style === 'bob') {
    lock(c, 17, 14, 7, 24, 8, 36, 6, 3, hair, sh);
    lock(c, 48, 14, 58, 24, 56, 38, 6, 3, hair, sh);
    lock(c, 9, 33, 6, 42, 13, 47, 4, 1.5, hair, sh);
    lock(c, 56, 35, 58, 43, 51, 48, 4, 1.5, hair, sh);
    // Crown volume tufts.
    lock(c, 22, 12, 15, 10, 10, 14, 4, 1.5, hair, sh);
    lock(c, 42, 12, 49, 10, 54, 14, 4, 1.5, hair, sh);
  } else if (style === 'tied') {
    // Long ponytail sweeping out to the right and down over the shoulder.
    lock(c, 46, 12, 60, 14, 57, 28, 5, 3, hair, sh);
    lock(c, 47, 13, 62, 25, 56, 43, 5.5, 3, hair, sh);
    lock(c, 48, 15, 58, 34, 50, 53, 5, 2.5, hair, sh);
    lock(c, 49, 17, 54, 32, 54, 47, 3.7, 2, hair, sh);
    lock(c, 18, 15, 11, 22, 11, 31, 3.5, 1.2, hair, sh);
    // Ahoge.
    lock(c, 31, 7, 34, 0, 39, 2, 2, 0.8, hair, sh);
    // Ribbon where the tail gathers.
    rect(c, 45, 11, 5, 3, C.Red);
    c.set(46, 11, C.Rose); c.set(47, 11, C.Rose);
    c.set(44, 10, C.Banner); c.set(50, 10, C.Banner);
  } else {
    // Crop: close-trimmed with a few nape tufts.
    lock(c, 18, 20, 15, 24, 16, 29, 2.6, 1, hair, sh);
    lock(c, 46, 20, 49, 24, 48, 29, 2.6, 1, hair, sh);
  }

  // Shade the right half of the mass behind the face.
  for (let y = 0; y < 42; y++) {
    for (let x = 33; x < 64; x++) {
      if (c.get(x, y) === hair && x > 41 + Math.max(0, 22 - y) * 0.35) c.set(x, y, sh);
    }
  }
}

function drawFrontHair(c: PixelCanvas, lk: Look): void {
  const hair = lk.hair;
  const sh = lk.hairSh;
  const style = lk.hairStyle;

  if (style === 'short') {
    lock(c, 25, 8, 19, 11, 14, 18, 4.5, 1.2, hair, sh);
    lock(c, 27, 7, 22, 12, 19, 21, 4.5, 1.2, hair, sh);
    lock(c, 30, 7, 27, 13, 25, 21, 4.2, 1, hair, sh);
    lock(c, 34, 7, 34, 12, 33, 20, 3.6, 1, hair, sh);
    lock(c, 37, 7, 40, 12, 41, 21, 4.2, 1, hair, sh);
    lock(c, 41, 8, 46, 12, 48, 20, 4.2, 1.2, hair, sh);
    lock(c, 20, 10, 14, 16, 11, 24, 3.5, 1, hair, sh);
    lock(c, 44, 10, 50, 16, 53, 24, 3.5, 1, hair, sh);
    lock(c, 31, 6, 32, 12, 32, 22, 2.6, 0.7, hair, sh);
  } else if (style === 'bob') {
    lock(c, 25, 7, 20, 12, 16, 20, 4.5, 1.4, hair, sh);
    lock(c, 28, 7, 24, 13, 21, 21, 4.2, 1.2, hair, sh);
    lock(c, 31, 7, 29, 12, 28, 19, 3.8, 1.2, hair, sh);
    lock(c, 34, 7, 36, 12, 37, 21, 4.0, 1.2, hair, sh);
    lock(c, 38, 7, 42, 12, 44, 20, 4.2, 1.2, hair, sh);
    lock(c, 42, 8, 48, 13, 51, 21, 4.2, 1.2, hair, sh);
    // Face-framing curtains in front of the shoulders.
    lock(c, 19, 12, 12, 24, 12, 42, 4.5, 2.2, hair, sh);
    lock(c, 46, 12, 52, 24, 52, 42, 4.5, 2.2, hair, sh);
    lock(c, 12, 41, 13, 47, 18, 48, 3, 1, hair, sh);
    lock(c, 52, 41, 51, 47, 46, 48, 3, 1, hair, sh);
    lock(c, 31, 7, 32, 13, 32, 23, 2.8, 0.8, hair, sh);
  } else if (style === 'tied') {
    lock(c, 24, 8, 18, 12, 14, 20, 4.5, 1.2, hair, sh);
    lock(c, 27, 7, 22, 13, 18, 22, 4.2, 1.2, hair, sh);
    lock(c, 30, 7, 28, 13, 24, 21, 3.8, 1.1, hair, sh);
    lock(c, 34, 7, 36, 13, 38, 21, 3.8, 1.1, hair, sh);
    lock(c, 38, 7, 43, 12, 46, 21, 4, 1.2, hair, sh);
    lock(c, 41, 8, 47, 13, 50, 22, 4, 1.2, hair, sh);
    lock(c, 18, 13, 13, 24, 13, 36, 3.8, 1.5, hair, sh);
    lock(c, 46, 13, 51, 24, 51, 36, 3.8, 1.5, hair, sh);
    // A long lock slipping forward over the right shoulder.
    lock(c, 47, 15, 55, 26, 52, 40, 3.5, 1.4, hair, sh);
    lock(c, 31, 6, 32, 12, 32, 22, 2.6, 0.7, hair, sh);
  } else {
    lock(c, 24, 8, 20, 11, 18, 18, 4, 1, hair, sh);
    lock(c, 28, 8, 25, 12, 23, 19, 3.8, 1, hair, sh);
    lock(c, 32, 8, 31, 12, 30, 18, 3.4, 0.9, hair, sh);
    lock(c, 36, 8, 39, 12, 40, 19, 3.6, 1, hair, sh);
    lock(c, 40, 8, 45, 11, 47, 18, 3.6, 1, hair, sh);
    lock(c, 19, 14, 17, 20, 17, 26, 2.6, 0.9, hair, sh);
    lock(c, 46, 14, 48, 20, 48, 26, 2.6, 0.9, hair, sh);
  }

  // Shade the inner edge of the fringe against the forehead.
  for (let x = 13; x <= 51; x++) {
    for (let y = 18; y <= 22; y++) {
      if (c.get(x, y) === hair && c.get(x, y + 1) !== TRANSPARENT && y >= 20) {
        const below = c.get(x, y + 2);
        if (below !== hair && below !== sh) c.set(x, y, sh);
      }
    }
  }

  hairShine(c, lk);

  // A small gold clip for the longer styles, always on the lit side.
  if (lk.hairStyle === 'bob' || lk.hairStyle === 'tied') {
    const cx = 47;
    const cy = 23;
    c.set(cx, cy, C.Gold);
    c.set(cx + 1, cy, C.SunGlow);
    c.set(cx - 1, cy, C.SunGlow);
    c.set(cx, cy - 1, C.SunGlow);
    c.set(cx, cy + 1, C.Gold);
  }
}

// ---------------------------------------------------------------- headgear

function drawHeadgear(c: PixelCanvas, lk: Look): void {
  if (lk.head === 'bare') return;
  const col = lk.headCol;
  const sh = lk.headSh;
  const hi = shift(col, 1);

  if (lk.head === 'cap') {
    // Rounded crown with stitched panels.
    const half = [10, 14, 17, 19, 20, 21, 21, 21, 21, 20, 19, 17, 14, 11];
    for (let i = 0; i < half.length; i++) {
      const y = 3 + i;
      const hw = half[i];
      for (let x = 32 - hw; x <= 32 + hw; x++) {
        let cc = col;
        if (x > 37) cc = sh;
        if (x < 20) cc = hi;
        c.set(x, y, cc);
      }
    }
    // Panel seams and button.
    vline(c, 32, 3, 16, sh);
    vline(c, 25, 5, 15, sh);
    vline(c, 39, 5, 15, sh);
    rect(c, 31, 2, 3, 2, col);
    c.set(31, 2, hi);
    // Curved peak sweeping forward-left.
    for (let x = 8; x <= 42; x++) {
      const nx = (x - 25) / 17;
      const y = Math.round(16 + Math.abs(nx) * 2.2);
      c.set(x, y, col);
      c.set(x, y + 1, sh);
      if (x < 26) c.set(x, y - 1, hi);
    }
    hline(c, 12, 37, 19, shift(sh, -1));
    return;
  }

  if (lk.head === 'hat') {
    // Wide sun hat: tall crown, ribbon, sweeping brim.
    const half = [8, 11, 13, 14, 14, 14, 14, 13, 12];
    for (let i = 0; i < half.length; i++) {
      const y = 1 + i;
      const hw = half[i];
      for (let x = 32 - hw; x <= 32 + hw; x++) {
        let cc = col;
        if (x > 38) cc = sh;
        if (x < 24) cc = hi;
        c.set(x, y, cc);
      }
    }
    // Ribbon band.
    hline(c, 19, 45, 12, C.Red);
    hline(c, 19, 45, 13, C.Banner);
    hline(c, 19, 45, 14, C.Red);
    // Brim.
    for (let x = 3; x <= 60; x++) {
      const nx = (x - 32) / 29;
      const y = Math.round(15 + nx * nx * 4);
      c.set(x, y, nx < -0.15 ? hi : col);
      c.set(x, y + 1, col);
      c.set(x, y + 2, sh);
      if (nx > 0.2) c.set(x, y + 3, shift(sh, -1));
    }
    // A blossom pinned to the ribbon.
    rect(c, 46, 11, 2, 2, C.White);
    c.set(47, 11, C.Gold);
    c.set(45, 12, C.Rose);
    c.set(48, 13, C.LeafLt);
    return;
  }

  // Hood: a plush shell around a round face opening, folds and drawstrings.
  const ocx = 31;
  const ocy = 28;
  const orx = 20;
  const ory = 21;
  const inside = (x: number, y: number, grow = 0): boolean => {
    const dx = (x - ocx) / (orx + grow);
    const dy = (y - ocy) / (ory + grow);
    return dx * dx + dy * dy <= 1;
  };
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const dx = (x - 32) / 27;
      const dy = (y - 24) / 25;
      const r = dx * dx + dy * dy;
      const onDrape = y >= 43 && Math.abs(x - 32) <= Math.min(31, 18 + (y - 43));
      if (r > 1 && !onDrape) continue;
      if (inside(x, y)) continue; // face and bangs show through
      let cc = col;
      if (inside(x, y, 2)) {
        cc = dx + (y - 28) / 40 < -0.25 ? C.White : shift(sh, -1);
      } else if (dx > 0.35) cc = sh;
      else if (dx < -0.45) cc = hi;
      c.set(x, y, cc);
    }
  }
  // Fold marks + drawstrings below the chin.
  for (const [x, y] of [[10, 40], [11, 42], [52, 41], [51, 43], [14, 50], [49, 52]] as Array<[number, number]>) {
    if (c.get(x, y) === col || c.get(x, y) === sh) c.set(x, y, shift(sh, -1));
  }
  // Drawstrings: white cords with little tipped ends.
  vline(c, 27, 51, 58, C.White);
  vline(c, 37, 51, 58, C.White);
  c.set(27, 59, C.Mist);
  c.set(37, 59, C.Mist);
  hline(c, 26, 38, 50, shift(sh, -1));
  // Little knot at the throat.
  rect(c, 31, 54, 2, 2, C.White);
  c.set(32, 55, C.Mist);
}

// ---------------------------------------------------------------- bust

const BUST_HALF: readonly number[] = [
  11, 15, 18, 21, 23, 25, 26, 27, 28, 28, 29, 29, 29, 30, 30, 30, 30, 30, 30, 30,
];

function drawNeckAndBust(c: PixelCanvas, lk: Look, season?: Season): void {
  const [skinSh, skinDp] = [lk.skinSh, lk.skinDp];
  // Neck column.
  rect(c, 27, 40, 11, 9, lk.skin);
  vline(c, 37, 41, 49, skinSh);
  hline(c, 27, 37, 41, skinSh);
  hline(c, 28, 36, 42, skinSh);
  hline(c, 29, 35, 43, skinDp);
  c.set(30, 40, skinSh);

  // Base torso shading, then the shared garment painter.
  const base = lk.shirt;
  const dim = lk.shirtDim;
  const top = 45;
  for (let y = top; y < PORTRAIT_H; y++) {
    const half = BUST_HALF[Math.min(BUST_HALF.length - 1, y - top)];
    const t = (y - top) / (PORTRAIT_H - top);
    for (let x = 32 - half; x <= 32 + half; x++) {
      const nx = (x - 32) / half;
      let cc = base;
      if (nx < -0.5 + t * 0.15) cc = shift(base, 1);
      else if (nx > 0.35 - t * 0.1) cc = dim;
      c.set(x, y, cc);
    }
  }
  // Cast shadow from the head onto the chest.
  for (let y = top; y < top + 5; y++) {
    const half = BUST_HALF[y - top];
    for (let x = 32 - Math.round(half * 0.55); x <= 32 + Math.round(half * 0.4); x++) {
      const v = c.get(x, y);
      if (v === base) c.set(x, y, dim);
      else if (v === dim) c.set(x, y, shift(dim, -1));
    }
  }
  const wearing = season ? wearFor(season, hashId(lk.id)) : lk.garment;
  const inner = luma(lk.shirt) < 110 ? C.Mist : C.Slate;
  const cloth = clothFrom(lk.shirt, lk.shirtDim, lk.trim, inner, lk.skinSh, lk.skinDp, shift);
  drawGarment(c, GARMENTS[wearing], cloth, 32, top, PORTRAIT_H, (y) => {
    if (y < top) return 0;
    return BUST_HALF[Math.min(BUST_HALF.length - 1, y - top)];
  });
}

// ---------------------------------------------------------------- assembly

export function makePortrait(
  lk: Look, mood: Mood, seed: number, season?: Season,
): PixelCanvas {
  const c = new PixelCanvas(PORTRAIT_W, PORTRAIT_H);
  const iris = IRIS[hashLook(lk) % IRIS.length];
  void seed;

  drawBackHair(c, lk);
  drawNeckAndBust(c, lk, season);
  drawHead(c, lk);
  drawEyes(c, lk, mood, iris);
  drawFrontHair(c, lk);
  drawHeadgear(c, lk);
  outline(c);
  return c;
}

export interface PortraitFrame {
  look: number;
  mood: Mood;
  canvas: PixelCanvas;
}

export function buildPortraits(season?: Season): PortraitFrame[] {
  const out: PortraitFrame[] = [];
  const moods: Mood[] = ['neutral', 'warm', 'cold'];
  for (let i = 0; i < LOOK_COUNT; i++) {
    for (const mood of moods) {
      out.push({
        look: i, mood, canvas: makePortrait(LOOKS[i], mood, i + 1, season),
      });
    }
  }
  return out;
}

export function portraitKey(look: number, mood: Mood): string {
  return `pt_${look % LOOK_COUNT}_${mood}`;
}
