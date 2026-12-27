/** Actor sprites, redrawn at 32x48.
 *
 *  The old cast was authored as 16x24 strings: readable at a distance, but
 *  a face was two dots, hair was a cap, and every outfit was a recoloured
 *  rectangle. These are drawn as layered chibi figures instead — oversized
 *  anime heads, big expressive eyes, hair with a crown highlight, and
 *  clothes that actually show sleeves, hoods, pockets, pleats and sneakers.
 *
 *  Everything still comes from the same `Look` record (so twelve presets and
 *  every custom character keep working) and the same 78-colour palette.
 *  The feet stay on row 46, matching the old ground contact point, and the
 *  pose contract is unchanged: idle, idle2, blink, walk0..3, hold, pull,
 *  tend0, tend1, talk. */

import { PixelCanvas, TRANSPARENT } from './canvas';
import { C } from './palette';
import type { Dir, HairStyle, Look, Pose } from './character';

export const ACTOR_W = 32;
export const ACTOR_H = 48;

const FOOT_ROW = 46;

// ---------------------------------------------------------------- helpers

type Rows = readonly string[];

function rect(c: PixelCanvas, x: number, y: number, w: number, h: number, col: number): void {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) c.set(x + i, y + j, col);
}

function hline(c: PixelCanvas, x0: number, x1: number, y: number, col: number): void {
  for (let x = x0; x <= x1; x++) c.set(x, y, col);
}

function vline(c: PixelCanvas, x: number, y0: number, y1: number, col: number): void {
  for (let y = y0; y <= y1; y++) c.set(x, y, col);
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

function stamp(c: PixelCanvas, rows: Rows, ox: number, oy: number, map: Record<string, number>): void {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let i = 0; i < row.length; i++) {
      const col = map[row[i]];
      if (col === undefined) continue;
      c.set(ox + i, oy + r, col);
    }
  }
}

/** One step darker inside the same family. Used for cloth folds and trouser
 *  shadows where a Look only carries a single colour. */
const DEEP: ReadonlyMap<number, number> = new Map<number, number>([
  [C.InkDeep, C.InkDeep], [C.Ink, C.InkDeep], [C.Slate, C.Ink], [C.SlateLt, C.Slate],
  [C.Mist, C.SlateLt], [C.Pale, C.Mist], [C.White, C.Pale],
  [C.ForestDp, C.ForestDp], [C.Forest, C.ForestDp], [C.GrassDk, C.Forest], [C.Grass, C.GrassDk],
  [C.GrassLt, C.Grass], [C.LeafLt, C.GrassLt],
  [C.WaterDp, C.Ink], [C.Water, C.WaterDp], [C.WaterSh, C.Water], [C.WaterBr, C.WaterSh],
  [C.Foam, C.WaterBr],
  [C.Wood, C.WoodDk], [C.WoodDk, C.WoodDp], [C.WoodDp, C.WoodDp],
  [C.Amber, C.Wood], [C.SunGlow, C.Amber], [C.Lantern, C.SunGlow],
  [C.Rose, C.Red], [C.Red, C.Banner], [C.Purple, C.Dusk], [C.Dusk, C.Ink],
  [C.NeonCyan, C.WaterSh], [C.NeonMagenta, C.Red], [C.NeonMint, C.WaterBr],
  [C.Arcane, C.Dusk], [C.ArcaneLt, C.Arcane],
]);

function deep(col: number): number {
  return DEEP.get(col) ?? C.Ink;
}

/** A pale highlight one step up for cloth and hair accents. */
const UP: ReadonlyMap<number, number> = new Map<number, number>([
  [C.Ink, C.Slate], [C.Slate, C.SlateLt], [C.SlateLt, C.Mist], [C.Mist, C.Pale], [C.Pale, C.White],
  [C.Forest, C.GrassDk], [C.GrassDk, C.Grass], [C.Grass, C.GrassLt], [C.GrassLt, C.LeafLt],
  [C.WoodDk, C.Wood], [C.Wood, C.Amber], [C.Amber, C.SunGlow],
  [C.Water, C.WaterSh], [C.WaterSh, C.WaterBr], [C.WaterBr, C.Foam],
  [C.Red, C.Rose], [C.Dusk, C.Purple], [C.Purple, C.ArcaneLt],
]);

function up(col: number): number {
  return UP.get(col) ?? C.White;
}

/** Dark ink outline around the finished silhouette. One pixel, hard alpha,
 *  the way the reference sheets frame their characters. */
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

// ---------------------------------------------------------------- palettes

/** Five iris ramps, picked deterministically per look. [shadow, iris, lit]. */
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

// ---------------------------------------------------------------- pose state

interface PoseState {
  /** Lifts the upper body (negative = up). */
  bob: number;
  /** 0 neutral, 1 left leg forward, -1 right leg forward. */
  stride: number;
  /** Arm swing sign on the leading side. */
  armSwing: number;
  eyesClosed: boolean;
  headNod: number;
  /** 0 none, 1 holding rod, 2 pulling hard. */
  armRaise: number;
  /** 0 none, 1/2 tool strike. */
  work: number;
}

function stateFor(pose: Pose): PoseState {
  const base: PoseState = {
    bob: 0, stride: 0, armSwing: 0, eyesClosed: false, headNod: 0, armRaise: 0, work: 0,
  };
  switch (pose) {
    case 'idle2': return { ...base, bob: 1 };
    case 'blink': return { ...base, eyesClosed: true };
    case 'walk1': return { ...base, bob: -1, stride: 1, armSwing: 1 };
    case 'walk3': return { ...base, bob: -1, stride: -1, armSwing: -1 };
    case 'walk0':
    case 'walk2': return { ...base, stride: pose === 'walk0' ? 0 : 0 };
    case 'hold': return { ...base, armRaise: 1 };
    case 'pull': return { ...base, bob: 1, armRaise: 2 };
    case 'tend0': return { ...base, bob: 1, work: 1 };
    case 'tend1': return { ...base, bob: 3, work: 2 };
    case 'talk': return { ...base, headNod: 1 };
    default: return base;
  }
}

// ---------------------------------------------------------------- shoes/legs

/** Two trainers, toes pointing forward, white sole and laces. */
function drawShoesFront(c: PixelCanvas, lk: Look, stride: number, skirt: boolean): void {
  const boot = lk.boot;
  const bootSh = deep(boot);
  const sole = lumaLow(boot) ? C.Pale : C.Slate;
  const lace = lumaLow(boot) ? C.Pale : C.InkDeep;
  // Left and right foot; stepping foot lifts a row and slides outward.
  const feet: Array<[number, number, number]> = [
    [9, stride > 0 ? -1 : 0, stride > 0 ? -1 : 0],
    [17, stride < 0 ? -1 : 0, stride < 0 ? 1 : 0],
  ];
  for (const [fx, jump, side] of feet) {
    const y = FOOT_ROW - 3 + jump;
    const x = fx + side;
    rect(c, x, y, 6, 3, boot);
    rect(c, x + 1, y - 1, 4, 1, boot);       // cuff / instep
    hline(c, x + 1, x + 3, y - 1, lace);      // laces
    hline(c, x, x + 5, y + 2, sole);          // sole
    c.set(x + 5, y + 1, bootSh);
    c.set(x, y + 2, sole);
    c.set(x + 5, y + 2, sole);
    if (skirt) hline(c, x + 1, x + 4, y - 2, C.White); // ankle sock
  }
  void bootSh;
}

function lumaLow(col: number): boolean {
  // Boot is "dark" unless it is one of the pale options; contrasting sole.
  return col === C.Pale || col === C.Mist || col === C.White || col === C.SunGlow || col === C.Lantern;
}

function drawLegsFront(c: PixelCanvas, lk: Look, st: PoseState): void {
  const skirt = lk.lower === 'rok';
  const pants = lk.pants;
  const pantsSh = deep(pants);
  const skin = lk.skin;
  const skinSh = lk.skinSh;
  const y0 = 38;
  for (const side of [-1, 1]) {
    const lift = st.stride !== 0 && ((side < 0 && st.stride > 0) || (side > 0 && st.stride < 0)) ? -1 : 0;
    if (skirt) {
      // Bare thigh, ribbed white sock, then the trainer below.
      const lx = side < 0 ? 10 : 18;
      rect(c, lx, y0, 4, 4 + lift, skin);
      vline(c, side < 0 ? lx : lx + 3, y0, y0 + 1 + lift, skinSh);
      hline(c, lx, lx + 3, y0 + 2 + lift, C.White);
      hline(c, lx, lx + 3, y0 + 3 + lift, C.Mist);
    } else {
      const lx = side < 0 ? 10 : 17;
      rect(c, lx, y0, 5, 6 + lift, pants);
      vline(c, side < 0 ? lx + 4 : lx, y0, y0 + 5 + lift, pantsSh);
      hline(c, lx, lx + 4, y0 + 5 + lift, pantsSh);
      c.set(lx + 2, y0 + 2, pantsSh);
      c.set(lx + 1, y0 + 4, pantsSh); // cuff fold
    }
  }
  drawShoesFront(c, lk, st.stride, skirt);
}

function drawSkirtFront(c: PixelCanvas, lk: Look, bob: number, stride: number): void {
  const col = lk.pants;
  const sh = deep(col);
  const hi = up(col);
  const top = 33 + bob;
  const widths = [15, 16, 18, 19, 20];
  for (let i = 0; i < widths.length; i++) {
    const y = top + i;
    const w = widths[i];
    const half = w / 2;
    const x0 = Math.round(16 - half);
    const x1 = Math.round(16 + half) - 1;
    const scale = 0.62 + i * 0.1;
    for (let x = x0; x <= x1; x++) {
      let cc = col;
      // Box pleats fan out from the waist toward the hem.
      for (const base of [-6, -2, 2, 6]) {
        if (x === Math.round(16 + base * scale)) cc = sh;
      }
      if (x >= x1 - 1) cc = sh;
      if (i === widths.length - 1 && (x & 1) === 0) cc = sh;
      c.set(x, y, cc);
    }
    // Final hem row: soft wave with a couple of lit folds on the left.
    if (i === widths.length - 1) {
      c.set(x0 + 1, y, hi);
      c.set(x0 + 4, y, hi);
    }
  }
  hline(c, 11, 20, top, hi);
  if (stride !== 0) c.set(stride > 0 ? 8 : 23, top + 2, C.InkDeep);
}

function drawTorso(c: PixelCanvas, lk: Look, bob: number, dir: Dir, _st: PoseState): void {
  const shirt = lk.shirt;
  const dim = lk.shirtDim;
  const trim = lk.trim;
  const long = lk.outfit === 'tunic';
  const top = 27 + bob;
  // A skirt sits higher than a trouser hem so it reads as its own garment
  // below the top instead of a sliver hidden behind it.
  const hem = (lk.lower === 'rok' && !long ? 33 : long ? 40 : 37) + bob;

  // Torso silhouette: shoulders 16 px wide, slight waist taper.
  for (let y = top; y <= hem; y++) {
    const t = (y - top) / Math.max(1, hem - top);
    const half = y < top + 3 ? 8 : y > hem - 2 ? 7 : 7 - Math.round(t * 0.4);
    for (let x = 16 - half; x <= 16 + half - 1; x++) {
      let col = shirt;
      const nx = (x - 16) / half;
      if (nx > 0.34) col = dim;
      if (dir === 'back' && nx > 0.55) col = dim;
      c.set(x, y, col);
    }
  }

  if (lk.outfit === 'hoodie') {
    // Hood bunched behind the neck, ribbed hem, drawstrings and pouch.
    hline(c, 9, 22, top, dim);
    hline(c, 7, 24, top + 1, dim);
    hline(c, 6, 9, top + 2, dim);
    hline(c, 22, 25, top + 2, dim);
    if (dir !== 'back') {
      // Drawstrings: two pale cords with little tips.
      vline(c, 13, top + 1, top + 5, trim);
      vline(c, 18, top + 1, top + 5, trim);
      c.set(13, top + 6, trim);
      c.set(18, top + 6, trim);
      // Kangaroo pocket.
      hline(c, 11, 20, hem - 3, dim);
      vline(c, 11, hem - 3, hem - 1, dim);
      vline(c, 20, hem - 3, hem - 1, dim);
    } else {
      // Hood drape down the back.
      hline(c, 11, 20, top + 1, dim);
      hline(c, 10, 21, top + 2, dim);
      hline(c, 11, 20, top + 8, dim);
      vline(c, 16, top + 2, top + 9, dim);
    }
    hline(c, 9, 22, hem, dim);
  } else if (lk.outfit === 'jacket') {
    // Open jacket over an inner tee, zip line, collar lapels.
    const inner = trim;
    for (let y = top; y <= hem; y++) {
      const w = y < top + 2 ? 2 : 2;
      for (let x = 16 - w; x <= 16 + w - 1; x++) c.set(x, y, inner);
    }
    vline(c, 13, top, hem, dim);
    vline(c, 18, top, hem, dim);
    // Zip teeth.
    for (let y = top; y <= hem; y += 2) c.set(16, y, C.Ink);
    // Collar.
    hline(c, 10, 21, top, dim);
    c.set(11, top + 1, inner);
    c.set(20, top + 1, inner);
    if (lk.garment === 'puffer') {
      for (let y = top + 3; y < hem; y += 3) {
        hline(c, 7, 24, y, dim);
      }
    } else if (lk.garment === 'varsity') {
      hline(c, 8, 23, top + 2, trim);
      hline(c, 8, 23, hem - 2, trim);
    } else if (lk.garment === 'trench') {
      // Longer coat and belt.
      for (let y = hem + 1; y <= hem + 4; y++) {
        hline(c, 9, 22, y, y === hem + 4 ? dim : shirt);
      }
      hline(c, 9, 22, top + 8, C.WoodDp);
      c.set(16, top + 8, C.Gold);
    } else if (lk.garment === 'overshirt' || lk.garment === 'flannel') {
      for (let x = 9; x <= 22; x += 4) vline(c, x, top + 2, hem - 1, dim);
    }
    if (dir === 'back') {
      // Back yoke + seam; no inner column visible from behind.
      for (let y = top; y <= hem; y++) {
        for (let x = 14; x <= 17; x++) c.set(x, y, x > 16 ? dim : shirt);
      }
      hline(c, 9, 22, top + 4, dim);
      vline(c, 16, top + 4, hem, dim);
    }
  } else if (lk.outfit === 'tunic') {
    // Long hem with belt, gold buckle, V collar.
    hline(c, 9, 22, top + 8, C.WoodDp);
    c.set(15, top + 8, C.Gold);
    c.set(16, top + 8, C.Amber);
    for (let i = 0; i < 4; i++) {
      c.set(14 - i, top + i, trim);
      c.set(17 + i, top + i, trim);
    }
    if (lk.garment === 'batik') {
      for (let y = top + 2; y < top + 8; y += 2) {
        for (let x = 10 + (y % 4 === 0 ? 0 : 1); x <= 21; x += 3) c.set(x, y, dim);
      }
    }
    hline(c, 9, 22, hem, dim);
    if (dir === 'back') {
      hline(c, 10, 21, top + 1, dim);
      vline(c, 16, top + 1, hem, dim);
    }
  } else {
    // Plain shirt: collar and a short placket.
    hline(c, 11, 20, top, trim);
    vline(c, 15, top + 1, top + 3, dim);
    vline(c, 16, top + 1, top + 3, dim);
    for (let y = top + 1; y < hem; y += 4) {
      // subtle horizontal ribbing
      hline(c, 9, 22, y, dim);
    }
    hline(c, 9, 22, hem, dim);
  }

  // Generic cloth fold lines on the shaded side; keeps the torso from
  // reading as a flat card.
  if (dir !== 'back') {
    c.set(20, top + 5, dim);
    c.set(20, top + 6, dim);
    c.set(11, top + 9, up(shirt));
  }
  if (lk.garment === 'cardigan' && lk.outfit === 'hoodie') {
    // An open knit layer over the hoodie: pale inner edge and buttons.
    vline(c, 12, top + 1, hem, trim);
    vline(c, 19, top + 1, hem, trim);
    for (let y = top + 3; y < hem; y += 3) c.set(12, y, C.Gold);
  }
  void long;
}

function drawArms(c: PixelCanvas, lk: Look, _dir: Dir, bob: number, st: PoseState): void {
  const shirt = lk.shirt;
  const dim = lk.shirtDim;
  const skin = lk.skin;
  const skinSh = lk.skinSh;
  const top = 28 + bob;
  const sleeveLong = lk.outfit !== 'shirt';
  const sides: Array<-1 | 1> = [-1, 1];
  for (const s of sides) {
    const raised = st.armRaise > 0 && s === 1;
    if (raised) {
      // Rod arm: bent up at the side, hand near the shoulder.
      const hy = top - (st.armRaise === 2 ? 8 : 6);
      rect(c, 23, hy, 3, 6, shirt);
      vline(c, 23, hy, hy + 5, dim);
      rect(c, 24, hy - 2, 3, 3, skin);
      c.set(26, hy, skinSh);
      continue;
    }
    const x = s < 0 ? 6 : 23;
    const swing = st.armSwing * s > 0 ? 1 : st.armSwing * s < 0 ? -1 : 0;
    const armTop = top - 1 + swing;
    const len = sleeveLong ? 8 : 4;
    // Shoulder/sleeve column, 3 px wide.
    rect(c, x, armTop, 3, len, shirt);
    vline(c, s < 0 ? x : x + 2, armTop, armTop + len - 1, dim);
    if (st.work > 0) {
      // Reach toward the tool.
      const drop = st.work === 2 ? 2 : 0;
      hline(c, s < 0 ? x - 1 : x + 1, s < 0 ? x + 1 : x + 3, armTop + len + drop, shirt);
      rect(c, s < 0 ? x - 1 : x + 2, armTop + len + 1 + drop, 2, 2, skin);
      c.set(s < 0 ? x - 1 : x + 3, armTop + len + 2 + drop, skinSh);
    } else {
      // Hand peeks from the sleeve.
      rect(c, x, armTop + len, 3, 2, skin);
      c.set(s < 0 ? x : x + 2, armTop + len + 1, skinSh);
      if (sleeveLong) {
        hline(c, x, x + 2, armTop + len - 1, dim); // cuff
      }
    }
  }
  if (st.work > 0) {
    // A hoe / staff angled down into the soil.
    const drop = st.work === 2 ? 3 : 1;
    for (let i = 0; i < 11; i++) {
      const tx = 10 + Math.round(i * 0.9);
      const ty = 42 + drop - Math.round(i * 0.85);
      c.set(tx, ty, C.WoodDk);
      c.set(tx + 1, ty, C.Wood);
    }
    rect(c, 20, 33 + drop, 4, 2, C.Slate);
    c.set(23, 32 + drop, C.Mist);
  }
}

// ---------------------------------------------------------------- face

/** Round anime face, drawn before hair bangs cover the forehead. */
function drawFace(c: PixelCanvas, lk: Look, dir: Dir, cy0: number): void {
  const base = lk.skin;
  const lit = lk.skinLt;
  const sh = lk.skinSh;
  const dp = lk.skinDp;

  // Neck first.
  rect(c, 14, 25 + cy0, 4, 3, sh);
  hline(c, 14, 17, 25 + cy0, dp);

  if (dir === 'back') return;

  if (dir === 'side') {
    // Profile: skin oval shifted right (facing right), nose bump.
    const rows: Array<[number, number, number]> = [
      [8, 10, 21], [9, 9, 22], [10, 8, 23], [11, 8, 24], [12, 7, 24], [13, 7, 24],
      [14, 7, 24], [15, 7, 24], [16, 7, 24], [17, 7, 24], [18, 7, 24], [19, 7, 24],
      [20, 8, 24], [21, 8, 23], [22, 9, 23], [23, 10, 22], [24, 11, 21], [25, 13, 19],
    ];
    for (const [y, x0, x1] of rows) hline(c, x0, x1, y + cy0, base);
    // Nose tip poking past the profile.
    c.set(25, 18 + cy0, base);
    c.set(25, 19 + cy0, sh);
    // Ear on the near side.
    rect(c, 13, 17 + cy0, 2, 4, base);
    c.set(13, 19 + cy0, sh);
    // Shadow along the jaw and back of the face.
    for (let y = 20; y <= 24; y++) {
      const x1 = 23;
      c.set(x1, y + cy0, sh);
      if (y >= 22) c.set(x1 - 1, y + cy0, sh);
    }
    hline(c, 14, 19, 25 + cy0, sh);
    // Cheek highlight + blush.
    c.set(20, 20 + cy0, lit);
    c.set(21, 21 + cy0, C.Rose);
    c.set(22, 21 + cy0, C.Rose);
    return;
  }

  // Front-facing head: full cheeks, small chin, ears at the sides.
  const half: Array<[number, number]> = [
    [8, 5], [9, 7], [10, 8], [11, 9], [12, 9], [13, 9], [14, 9], [15, 9], [16, 9],
    [17, 9], [18, 9], [19, 9], [20, 9], [21, 9], [22, 8.5], [23, 8], [24, 6], [25, 3],
  ];
  for (let i = 0; i < half.length; i++) {
    const y = 8 + i;
    const w = half[i][1];
    hline(c, Math.round(16 - w), Math.round(16 + w - 1), y + cy0, base);
  }
  // Ears.
  rect(c, 6, 17 + cy0, 1, 3, base);
  rect(c, 25, 17 + cy0, 1, 3, sh);
  // Cel shadow down the right side and under the fringe.
  for (let y = 12; y <= 23; y++) {
    const w = half[y - 8][1];
    const xr = Math.round(16 + w - 1);
    c.set(xr, y + cy0, sh);
    if (y >= 16) c.set(xr - 1, y + cy0, sh);
    if (y >= 21) c.set(xr - 2, y + cy0, sh);
  }
  hline(c, 13, 18, 25 + cy0, sh);
  hline(c, 12, 19, 24 + cy0, sh);
  // Lit cheek / forehead patch.
  rect(c, 9, 12 + cy0, 2, 4, lit);
  hline(c, 8, 10, 21 + cy0, lit);
  // Soft blush.
  c.set(8, 21 + cy0, C.Rose);
  c.set(9, 21 + cy0, C.Rose);
  c.set(23, 21 + cy0, C.Rose);
  c.set(24, 21 + cy0, C.Rose);
}

function drawEyes(c: PixelCanvas, lk: Look, dir: Dir, cy0: number, st: PoseState, iris: readonly [number, number, number]): void {
  if (dir === 'back') return;
  const dark = deep(lk.hairSh);
  const skinSh = lk.skinSh;

  if (dir === 'side') {
    // Single eye near the front of the profile.
    const ex = 18;
    const ey = 16 + cy0 + st.headNod;
    if (st.eyesClosed) {
      hline(c, ex, ex + 3, ey + 2, C.InkDeep);
      c.set(ex + 4, ey + 2, C.InkDeep);
      c.set(ex + 4, ey + 1, C.InkDeep);
      hline(c, ex, ex + 3, ey + 3, skinSh);
      return;
    }
    // Brow
    hline(c, ex + 1, ex + 4, ey - 2, dark);
    // Lash / eye block 4 wide, 5 tall.
    const rows: Rows = [
      'EEEE',
      'WnII',
      'WIPI',
      'WILI',
      '.ss.',
    ];
    stamp(c, rows, ex, ey, {
      E: C.InkDeep, W: C.White, n: C.White, I: iris[1] as number, P: C.InkDeep,
      L: iris[2] as number, s: skinSh,
    });
    // Darken outer corner.
    c.set(ex + 4, ey, C.InkDeep);
    return;
  }

  // Front eyes. 6 px wide x 6 tall each, big and bright.
  const ey = 15 + cy0 + st.headNod;
  const browY = ey - 2;
  for (const ex of [8, 18]) {
    hline(c, ex + 1, ex + 4, browY, lk.hairSh);
    if (st.eyesClosed) {
      hline(c, ex, ex + 5, ey + 2, C.InkDeep);
      c.set(ex + 5, ey + 2, C.InkDeep);
      c.set(ex + 5, ey + 1, C.InkDeep);
      hline(c, ex + 1, ex + 4, ey + 3, skinSh);
      continue;
    }
    const map: Record<string, number> = {
      E: C.InkDeep,
      W: C.White,
      n: C.White,
      I: iris[1],
      e: iris[0],
      P: C.InkDeep,
      L: iris[2],
      s: skinSh,
    };
    const rows: Rows = [
      'EEEEEE', // upper lash
      'EWnIIe', // sclera, catchlight, shadowed iris top
      'EWIPIe', // pupil
      'WWIPIe', // outer white, pupil
      'WWILIW', // lit iris floor
      '.ssss.',
    ];
    stamp(c, rows, ex, ey, map);
    // Outer lash flick for a livelier eye shape.
    c.set(ex === 8 ? ex - 1 : ex + 5, ey + 1, C.InkDeep);
  }

  // Nose shadow and small mouth.
  c.set(15, 21 + cy0, lk.skinSh);
  c.set(16, 21 + cy0, lk.skinSh);
  hline(c, 15, 16, 23 + cy0, lk.skinDp);
  c.set(14, 22 + cy0, lk.skinSh);
  c.set(17, 22 + cy0, lk.skinSh);
}

// ---------------------------------------------------------------- hair

/** Back mass behind the face, plus style-specific tails. */
/** Back mass behind the face, plus style-specific tails. */
function drawHairBack(c: PixelCanvas, lk: Look, dir: Dir, cy0: number): void {
  const hair = lk.hair;
  const sh = lk.hairSh;
  const hi = lk.hairHi;
  const style: HairStyle = lk.hairStyle;

  if (dir === 'back') {
    // A rounded back-of-head mass, then the shape each style leaves below it.
    ellipse(c, 16, 11 + cy0, 13.5, 10.5, hair);
    if (style === 'bob') {
      for (let y = 12; y <= 25; y++) {
        const t = (y - 12) / 13;
        const half = Math.round(13 - t * t * 5);
        hline(c, 16 - half, 15 + half, y + cy0, hair);
      }
      // Flipped ends curling outward at the jaw.
      hline(c, 3, 6, 24 + cy0, hair);
      hline(c, 25, 28, 24 + cy0, sh);
      c.set(2, 23 + cy0, sh);
      c.set(29, 23 + cy0, sh);
    } else if (style === 'short') {
      for (let y = 12; y <= 19; y++) {
        const t = (y - 12) / 7;
        const half = Math.round(12 - t * 4);
        for (let x = 16 - half; x < 16 + half; x++) {
          if (y >= 18 && (x + y) % 3 === 0) continue; // jagged tips
          c.set(x, y + cy0, hair);
        }
      }
      for (const x of [7, 10, 13, 16, 19, 22, 25]) c.set(x, 20 + cy0, hair);
      // Tuft on the crown.
      c.set(16, 1 + cy0, hair);
      c.set(17, 2 + cy0, hair);
      c.set(18, 1 + cy0, hair);
    } else if (style === 'crop') {
      for (let y = 12; y <= 17; y++) {
        const t = (y - 12) / 5;
        const half = Math.round(12 - t * 3.5);
        hline(c, 16 - half, 15 + half, y + cy0, hair);
      }
      hline(c, 8, 23, 18 + cy0, hair);
    } else {
      // Tied: taper at the nape, then a long wavy ponytail over the back.
      for (let y = 12; y <= 20; y++) {
        const t = (y - 12) / 8;
        const half = Math.round(12.5 - t * 4.5);
        hline(c, 16 - half, 15 + half, y + cy0, hair);
      }
      const tail: Array<[number, number, number]> = [
        [19, 12, 4], [20, 13, 5], [21, 14, 5], [21, 15, 6], [21, 16, 6], [21, 17, 6],
        [20, 18, 6], [20, 19, 6], [20, 20, 6], [19, 21, 6], [19, 22, 6], [19, 23, 6],
        [18, 24, 6], [18, 25, 5], [18, 26, 5], [17, 27, 5], [17, 28, 5], [17, 29, 4],
        [16, 30, 4], [16, 31, 4], [16, 32, 3], [16, 33, 3], [16, 34, 2],
      ];
      for (const [x, y, w] of tail) {
        hline(c, x, x + w - 1, y + cy0, hair);
        c.set(x + w - 1, y + cy0, sh);
        if (w >= 5) c.set(x + 1, y + cy0, sh);
      }
      // Tie.
      rect(c, 19, 11 + cy0, 5, 2, C.Red);
      c.set(20, 11 + cy0, C.Rose);
      c.set(21, 11 + cy0, C.Rose);
      // Lit strand down the tail.
      for (let y = 17; y <= 31; y += 3) {
        const x = 21 - Math.floor((y - 16) / 5);
        if (c.get(x, y + cy0) === hair) c.set(x, y + cy0, hi);
      }
    }
    // Shade the right side of the head mass and draw strand lines.
    for (let y = 2; y <= 27; y++) {
      for (let x = 0; x < 32; x++) {
        if (c.get(x, y + cy0) === hair && x > 22) c.set(x, y + cy0, sh);
      }
    }
    for (const [dx, len] of [[-8, 9], [-4, 11], [1, 12], [6, 10], [10, 7]] as Array<[number, number]>) {
      for (let i = 0; i < len; i++) {
        const x = 16 + dx + Math.round((dx / 9) * i * 0.3);
        const y = 13 + i + cy0;
        const v = c.get(x, y);
        if (v === hair || v === sh) c.set(x, y, i % 4 === 0 ? hi : sh);
      }
    }
    // Crown shine, three broken arcs.
    hline(c, 6, 10, 5 + cy0, hi);
    hline(c, 7, 9, 6 + cy0, hi);
    hline(c, 14, 19, 4 + cy0, hi);
    hline(c, 15, 18, 5 + cy0, hi);
    hline(c, 22, 26, 6 + cy0, hi);
    return;
  }

  if (dir === 'front') {
    // The face will cover the middle; keep a soft crown and side volume.
    ellipse(c, 16, 11 + cy0, 13.5, 10.5, hair);
    if (style === 'tied') {
      // Tail peeking from behind the right shoulder.
      const pts: Array<[number, number, number]> = [
        [24, 14, 4], [25, 15, 4], [25, 16, 5], [26, 17, 4], [26, 18, 4], [26, 19, 4],
        [25, 20, 4], [25, 21, 4], [25, 22, 4], [24, 23, 4], [24, 24, 4], [23, 25, 4],
        [23, 26, 3], [23, 27, 3], [23, 28, 2],
      ];
      for (const [x, y, w] of pts) {
        hline(c, x, x + w - 1, y + cy0, hair);
        c.set(x + w - 1, y + cy0, sh);
      }
      rect(c, 24, 13 + cy0, 3, 2, C.Red);
      c.set(25, 13 + cy0, C.Rose);
    }
    return;
  }

  // Side view: hair mass on the back half of the head.
  ellipse(c, 14, 11 + cy0, 12, 10.5, hair);
  if (style === 'tied') {
    const pts: Array<[number, number, number]> = [
      [5, 12, 4], [3, 13, 5], [2, 14, 5], [2, 15, 5], [2, 16, 5], [2, 17, 5],
      [2, 18, 5], [2, 19, 5], [3, 20, 5], [3, 21, 4], [3, 22, 4], [4, 23, 4],
      [4, 24, 4], [4, 25, 3], [5, 26, 3], [5, 27, 3], [5, 28, 2],
    ];
    for (const [x, y, w] of pts) {
      hline(c, x, x + w - 1, y + cy0, hair);
      c.set(x + w - 1, y + cy0, sh);
    }
    rect(c, 6, 11 + cy0, 3, 2, C.Red);
  }
}

/** Front bangs, side locks and shine. */
function drawHairFront(c: PixelCanvas, lk: Look, dir: Dir, cy0: number): void {
  if (dir === 'back') return;
  const hair = lk.hair;
  const sh = lk.hairSh;
  const hi = lk.hairHi;
  const style = lk.hairStyle;

  if (dir === 'front') {
    // Each style owns a fringe silhouette: clumps as [x0, x1, tipRow].
    const clumps: Array<[number, number, number]> = style === 'crop'
      ? [[6, 11, 12], [11, 16, 11], [16, 21, 11], [21, 26, 12]]
      : style === 'short'
        ? [[4, 9, 14], [8, 13, 12], [11, 16, 14], [15, 20, 13], [19, 24, 14], [23, 28, 12]]
        : style === 'bob'
          ? [[4, 9, 14], [8, 13, 13], [12, 16, 12], [16, 20, 13], [19, 24, 14], [23, 28, 14]]
          : [[4, 9, 13], [8, 13, 14], [12, 16, 12], [17, 22, 14], [21, 26, 13], [25, 28, 13]];
    for (let x = 2; x <= 29; x++) {
      let tip = 8;
      for (const [x0, x1, t] of clumps) if (x >= x0 && x <= x1) tip = Math.max(tip, t);
      for (let y = 2; y <= tip; y++) c.set(x, y + cy0, hair);
    }
    // Dark part / strand lines following each clump.
    for (const [x0, x1, tip] of clumps) {
      const mid = Math.round((x0 + x1) / 2);
      for (let y = 5; y <= tip - 1; y++) {
        const x = mid + Math.round(((y - 5) / Math.max(1, tip - 5)) * (mid < 16 ? -1 : 1));
        if (c.get(x, y + cy0) === hair) c.set(x, y + cy0, sh);
      }
      c.set(mid, tip + cy0, sh);
    }
    // A light part on the left sweeps the fringe off the forehead.
    for (let y = 4; y <= 9; y++) c.set(11 + Math.round((y - 4) * 0.3), y + cy0, hi);

    // Side locks framing the face.
    const lockBottom = style === 'bob' ? 24 : style === 'tied' ? 21 : style === 'crop' ? 17 : 16;
    for (const side of [-1, 1]) {
      for (let y = 8; y <= lockBottom; y++) {
        const k = (y - 8) / Math.max(1, lockBottom - 8);
        const outer = side < 0 ? 3 - Math.round(k * (style === 'bob' ? 1 : 0)) : 28 + Math.round(k * (style === 'bob' ? 1 : 0));
        for (let i = 0; i < 3; i++) {
          const x = side < 0 ? outer + i : outer - i;
          if (x < 0 || x > 31) continue;
          c.set(x, y + cy0, i === (side < 0 ? 2 : 0) ? sh : hair);
        }
      }
      const tipX = side < 0 ? 4 : 27;
      c.set(tipX, lockBottom + 1 + cy0, sh);
      // A shine pixel on the lit lock.
      if (side < 0) c.set(4, 11 + cy0, hi);
    }

    // Crown shine: three broken arcs.
    hline(c, 6, 10, 5 + cy0, hi);
    hline(c, 7, 9, 6 + cy0, hi);
    hline(c, 14, 19, 4 + cy0, hi);
    hline(c, 15, 18, 5 + cy0, hi);
    hline(c, 22, 26, 6 + cy0, hi);
    return;
  }

  // Side view: swept bangs over the forehead, one side lock in front of the ear.
  const clumps: Array<[number, number, number]> = [[8, 14, 13], [13, 18, 12], [17, 23, 14]];
  for (const [x0, x1, tip] of clumps) {
    for (let x = x0; x <= x1; x++) {
      const t = Math.abs((x - (x0 + x1) / 2) / Math.max(1, (x1 - x0) / 2));
      const ty = Math.round(tip - t * 2);
      for (let y = 3; y <= ty; y++) c.set(x, y + cy0, hair);
    }
    const mid = Math.round((x0 + x1) / 2);
    for (let y = 6; y <= tip - 1; y++) {
      if (c.get(mid, y + cy0) === hair) c.set(mid, y + cy0, sh);
    }
  }
  for (let y = 8; y <= 20; y++) {
    const x = 8 - Math.round((y - 8) * 0.12);
    for (let i = 0; i < 3; i++) c.set(x + i, y + cy0, i === 2 ? sh : hair);
  }
  hline(c, 9, 14, 5 + cy0, hi);
  hline(c, 15, 19, 4 + cy0, hi);
  hline(c, 20, 23, 6 + cy0, hi);
  hline(c, 9, 11, 9 + cy0, hi);
}

function drawHeadgear(c: PixelCanvas, lk: Look, dir: Dir, cy0: number): void {
  if (lk.head === 'bare') return;
  const col = lk.headCol;
  const sh = lk.headSh;
  const hi = up(col);

  if (lk.head === 'hat') {
    // Wide-brim sun hat: dome crown, ribbon, sweeping brim.
    ellipse(c, 16, 8 + cy0, 9, 6, col);
    if (dir === 'back') {
      for (let x = 2; x <= 29; x++) {
        const nx = (x - 16) / 14;
        const y = Math.round(9 + cy0 + nx * nx * 2);
        c.set(x, y, col);
        c.set(x, y + 1, sh);
        if (nx < -0.1) c.set(x, y - 1, hi);
      }
      hline(c, 12, 19, 12 + cy0, sh);
      hline(c, 8, 12, 5 + cy0, hi);
    } else {
      // Ribbon.
      hline(c, 8, 23, 11 + cy0, C.Red);
      hline(c, 9, 22, 12 + cy0, C.Banner);
      // Brim: wide, dipping slightly at the sides.
      for (let x = 1; x <= 30; x++) {
        const nx = (x - 16) / 15;
        const y = Math.round(10 + cy0 + nx * nx * 3);
        c.set(x, y, col);
        c.set(x, y + 1, sh);
        if (nx < -0.15) c.set(x, y - 1, hi);
      }
      // A small straw-flower accent on the ribbon.
      c.set(22, 10 + cy0, C.LeafLt);
      c.set(23, 10 + cy0, C.White);
      c.set(10, 5 + cy0, hi);
    }
    return;
  }
  if (lk.head === 'cap') {
    // Baseball cap with a curved peak.
    ellipse(c, 16, 8 + cy0, 10.5, 7, col);
    vline(c, 16, 2 + cy0, 8 + cy0, sh);
    vline(c, 11, 4 + cy0, 8 + cy0, sh);
    vline(c, 21, 4 + cy0, 8 + cy0, sh);
    c.set(16, 1 + cy0, col);
    hline(c, 8, 12, 5 + cy0, hi);
    if (dir === 'front') {
      for (let x = 5; x <= 26; x++) {
        const nx = (x - 16) / 11;
        const y = Math.round(10 + cy0 + nx * nx * 1.4);
        c.set(x, y, col);
        c.set(x, y + 1, sh);
      }
      hline(c, 15, 17, 9 + cy0, sh);
    } else if (dir === 'side') {
      for (let x = 16; x <= 30; x++) {
        const t = (x - 16) / 14;
        const y = Math.round(9 + cy0 + t * 2);
        c.set(x, y, col);
        c.set(x, y + 1, sh);
        c.set(x, y + 2, deep(sh));
      }
      hline(c, 8, 14, 7 + cy0, hi);
    } else {
      // Snapback gap at the back.
      hline(c, 13, 18, 9 + cy0, sh);
      c.set(15, 9 + cy0, col);
      c.set(16, 9 + cy0, col);
      hline(c, 18, 22, 5 + cy0, hi);
    }
    return;
  }

  // Hood: a plush cloth shell around a round face opening.
  if (dir === 'back') {
    ellipse(c, 16, 14.5 + cy0, 15.2, 13.8, col);
    for (let y = 22 + cy0; y <= 32 + cy0; y++) {
      const half = Math.min(15, Math.round(11 + (y - (22 + cy0)) * 0.5));
      hline(c, 16 - half, 15 + half, y, col);
    }
    for (let y = 0; y <= 35; y++) {
      for (let x = 0; x < 32; x++) {
        if (c.get(x, y + cy0) !== col) continue;
        const nx = (x - 16) / 15;
        if (nx > 0.42) c.set(x, y + cy0, sh);
        if (nx * nx + Math.pow((y - 15) / 15, 2) > 0.86 && nx > 0.2) c.set(x, y + cy0, deep(sh));
      }
    }
    // Back seam and folded cloth under the crown.
    vline(c, 16, 3 + cy0, 12 + cy0, sh);
    for (const [x, y] of [[11, 14], [12, 15], [13, 16], [19, 14], [20, 15], [21, 16], [12, 22], [13, 23], [19, 22], [20, 23]] as Array<[number, number]>) {
      if (c.get(x, y + cy0) === col || c.get(x, y + cy0) === sh) c.set(x, y + cy0, deep(sh));
    }
    hline(c, 7, 11, 6 + cy0, hi);
    hline(c, 20, 23, 5 + cy0, hi);
    return;
  }

  const front = dir === 'front';
  const ox = front ? 16 : 14.5;
  const oy = 14.6 + cy0;
  const orx = front ? 15.4 : 15;
  const ory = 13.8;
  const cx = front ? 16 : 17;
  const cy = 17.2 + cy0;
  const rx = front ? 11.4 : 10.4;
  const ry = 11.2;
  const inOpen = (x: number, y: number): boolean => {
    const a = (x - cx) / rx;
    const b = (y - cy) / ry;
    return a * a + b * b <= 1;
  };
  for (let y = 0; y <= 35; y++) {
    const wy = y + cy0;
    if (wy < 0 || wy >= ACTOR_H) continue;
    for (let x = 0; x < ACTOR_W; x++) {
      const a = (x - ox) / orx;
      const b = (wy - oy) / ory;
      let inside = a * a + b * b <= 1;
      if (wy >= 22 + cy0) {
        const half = front ? Math.min(15, 11 + (wy - (22 + cy0)) * 0.5)
          : Math.min(13, 10 + (wy - (22 + cy0)) * 0.45);
        inside = inside || (front ? Math.abs(x - 16) <= half : x >= 2 && x <= 14 + half);
      }
      if (!inside) continue;
      if (inOpen(x, wy)) continue;
      const nx = (x - 16) / 15;
      let cc = nx > 0.42 ? sh : col;
      if (nx < -0.5) cc = hi;
      c.set(x, wy, cc);
    }
  }
  // Thick rolled rim around the opening, lit upper-left, dark lower-right.
  for (let y = 0; y < ACTOR_H; y++) {
    for (let x = 0; x < ACTOR_W; x++) {
      const a = (x - cx) / (rx + 0.4);
      const b = (y - cy) / (ry + 0.4);
      const r = a * a + b * b;
      if (r <= 1 || r > 1.30) continue;
      const v = c.get(x, y);
      if (v === TRANSPARENT) continue;
      if (a + b < -0.1) c.set(x, y, hi);
      else c.set(x, y, deep(sh));
    }
  }
  // Drawstrings hanging from the neckline.
  const sy = 28 + cy0;
  hline(c, 12, 19, sy, C.White);
  vline(c, 13, sy + 1, sy + 3, C.White);
  vline(c, 18, sy + 1, sy + 3, C.White);
  c.set(13, sy + 4, C.Mist);
  c.set(18, sy + 4, C.Mist);
}

function renderFront(c: PixelCanvas, lk: Look, st: PoseState, iris: readonly [number, number, number], dir: Dir): void {
  const bob = st.bob;
  const cy0 = bob + st.headNod;

  if (dir === 'back') {
    // Back view: hair sits over the collar and shoulders, so it is drawn
    // after the outfit; the neck gap only exists for short cuts.
    drawLegsFront(c, lk, st);
    if (lk.lower === 'rok') drawSkirtFront(c, lk, bob, st.stride);
    drawTorso(c, lk, bob, 'back', st);
    drawArms(c, lk, 'back', bob, st);
    rect(c, 14, 25 + cy0, 4, 2, lk.skinSh);
    hline(c, 14, 17, 25 + cy0, lk.skinDp);
    // Collar band bridges neck and shoulders so the back view never shows
    // a floating skin stub above the shirt.
    hline(c, 12, 19, 26 + cy0, lk.shirtDim);
    c.set(13, 26 + cy0, deep(lk.shirtDim));
    c.set(18, 26 + cy0, deep(lk.shirtDim));
    drawHairBack(c, lk, 'back', cy0);
    drawHeadgear(c, lk, 'back', cy0);
    return;
  }

  drawHairBack(c, lk, dir, cy0);
  drawLegsFront(c, lk, st);
  if (lk.lower === 'rok') drawSkirtFront(c, lk, bob, st.stride);
  drawTorso(c, lk, bob, dir, st);
  drawArms(c, lk, dir, bob, st);
  drawFace(c, lk, dir, cy0);
  drawEyes(c, lk, dir, cy0, st, iris);
  drawHairFront(c, lk, dir, cy0);
  drawHeadgear(c, lk, dir, cy0);
}

function renderSide(c: PixelCanvas, lk: Look, st: PoseState, iris: readonly [number, number, number]): void {
  const bob = st.bob;
  const cy0 = bob + st.headNod;
  const skirt = lk.lower === 'rok';
  const pants = lk.pants;
  const pantsSh = deep(pants);
  const shirt = lk.shirt;
  const dim = lk.shirtDim;
  const skin = lk.skin;

  // Back hair and tail.
  drawHairBack(c, lk, 'side', cy0);

  // Legs, side-on: stride splits the legs forward/back.
  const stride = st.stride;
  const legFrontX = 15 + (stride > 0 ? 2 : stride < 0 ? -2 : 0);
  const legBackX = 13 + (stride < 0 ? 2 : stride > 0 ? -2 : 0);
  const legPairs: Array<[number, number, number]> = [
    [legBackX, 0, -1],
    [legFrontX, 0, 1],
  ];
  for (const [lx, lift, layer] of legPairs) {
    const y0 = 38 + lift;
    if (skirt) {
      rect(c, lx, y0, 4, 4, skin);
      vline(c, layer < 0 ? lx : lx + 3, y0, y0 + 1, lk.skinSh);
      hline(c, lx, lx + 3, y0 + 2, C.White);
      hline(c, lx, lx + 3, y0 + 3, C.Mist);
    } else {
      rect(c, lx, y0, 4, 6, pants);
      vline(c, layer < 0 ? lx : lx + 3, y0, y0 + 5, pantsSh);
    }
    // Shoe points right, 6 px long.
    const sx = lx + (layer < 0 ? 0 : 1);
    const sy = FOOT_ROW - 3 + lift;
    const boot = lk.boot;
    const sole = lumaLow(boot) ? C.Slate : C.Pale;
    rect(c, sx, sy, 6, 3, boot);
    rect(c, sx + 1, sy - 1, 4, 1, boot);
    hline(c, sx, sx + 5, sy + 2, sole);
    c.set(sx + 5, sy + 1, deep(boot));
  }
  if (skirt) {
    // Skirt seen from the side: a flared panel with pleat shadows.
    const top = 33 + bob;
    const col = lk.pants;
    const sh = deep(col);
    const hi = up(col);
    const widths = [14, 15, 17, 18, 19];
    for (let i = 0; i < widths.length; i++) {
      const y = top + i;
      const x0 = Math.round(15 - widths[i] / 2);
      const x1 = Math.round(15 + widths[i] / 2);
      hline(c, x0, x1, y, col);
      const scale = 0.6 + i * 0.1;
      c.set(Math.round(15 - 3 * scale), y, sh);
      c.set(Math.round(15 + 2 * scale), y, sh);
      c.set(x1, y, sh);
      if (i === widths.length - 1) c.set(x0 + 1, y, hi);
    }
    hline(c, 10, 20, top, hi);
  }

  // Torso side-on, facing right.
  const top = 27 + bob;
  const hem = (lk.lower === 'rok' && lk.outfit !== 'tunic' ? 33 : lk.outfit === 'tunic' ? 40 : 37) + bob;
  for (let y = top; y <= hem; y++) {
    const x0 = 10 - (y < top + 2 ? 0 : 0);
    const x1 = 21 + (y < top + 3 ? 0 : 0);
    for (let x = x0; x <= x1; x++) {
      let col = shirt;
      if (x >= x1 - 2) col = dim;
      c.set(x, y, col);
    }
  }
  // Outfit details, side view.
  if (lk.outfit === 'hoodie') {
    rect(c, 7, top - 1, 6, 4, dim);            // hood behind the neck
    hline(c, 9, 21, hem, dim);
    c.set(14, top + 2, C.White);
    c.set(14, top + 3, C.White);
    hline(c, 12, 19, hem - 3, dim);
  } else if (lk.outfit === 'jacket') {
    vline(c, 20, top + 1, hem, C.White);       // zip / inner tee edge at the front
    vline(c, 19, top + 1, hem, dim);
    for (let y = top + 1; y <= hem; y += 2) c.set(20, y, C.White);
    hline(c, 12, 21, top, dim);
    if (lk.garment === 'puffer') for (let y = top + 3; y < hem; y += 3) hline(c, 10, 21, y, dim);
  } else if (lk.outfit === 'tunic') {
    hline(c, 10, 22, top + 8, C.WoodDp);
    c.set(20, top + 8, C.Gold);
    hline(c, 11, 20, top, lk.trim);
  } else {
    hline(c, 13, 21, top, lk.trim);
    for (let y = top + 2; y < hem; y += 4) hline(c, 10, 21, y, dim);
  }

  // Near arm hanging at the side; swings with the stride.
  const swing = st.armSwing * (st.stride >= 0 ? 1 : -1);
  const sleeveLong = lk.outfit !== 'shirt';
  if (st.armRaise > 0) {
    rect(c, 16, top - (st.armRaise === 2 ? 7 : 5), 4, 7, shirt);
    vline(c, 16, top - (st.armRaise === 2 ? 7 : 5), top, dim);
    rect(c, 18, top - (st.armRaise === 2 ? 9 : 7), 3, 3, skin);
  } else {
    const x = 14 + Math.round(swing * 1.5);
    const len = sleeveLong ? 8 : 4;
    rect(c, x, top + 1, 3, len, shirt);
    vline(c, x + 2, top + 1, top + len, dim);
    rect(c, x, top + 1 + len, 3, 2, skin);
    c.set(x + 2, top + 2 + len, lk.skinSh);
    if (st.work > 0) {
      // Tool angled into the soil.
      const drop = st.work === 2 ? 2 : 0;
      for (let i = 0; i < 10; i++) {
        c.set(17 + Math.round(i * 0.75), 43 + drop - i, C.WoodDk);
        c.set(18 + Math.round(i * 0.75), 43 + drop - i, C.Wood);
      }
      rect(c, 23, 33 + drop, 4, 2, C.Slate);
    }
  }

  // Head and face.
  drawFace(c, lk, 'side', cy0);
  drawEyes(c, lk, 'side', cy0, st, iris);
  drawHairFront(c, lk, 'side', cy0);
  drawHeadgear(c, lk, 'side', cy0);
}

export function renderActor(lk: Look, dir: Dir, pose: Pose): PixelCanvas {
  const c = new PixelCanvas(ACTOR_W, ACTOR_H);
  const st = stateFor(pose);
  const iris = IRIS[hashLook(lk) % IRIS.length];

  if (dir === 'side') {
    renderSide(c, lk, st, iris);
  } else {
    renderFront(c, lk, st, iris, dir);
  }
  outline(c);
  return c;
}
