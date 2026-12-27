/** Neo-Cozy Afterglow conversation portraits (64x64).
 *
 *  Big expressive anime eyes with multi-tone irises and catchlights, layered
 *  hair with a shine band, soft blush, streetwear collars and small
 *  accessories. Built from the same Look record as the walkabout sprite, so
 *  the person in the dialogue box is unmistakably the one on the dock. */

import { PixelCanvas, Rng } from './canvas';
import { C } from './palette';
import type { Look } from './character';
import type { Mood } from './portrait';

export const NEO_PT_W = 64;
export const NEO_PT_H = 64;
const OUT = C.InkDeep;
const CLEAR = 255;

const LIGHTER: Record<number, number> = {
  [C.InkDeep]: C.Ink, [C.Ink]: C.Slate, [C.Slate]: C.SlateLt, [C.SlateLt]: C.Mist,
  [C.Mist]: C.Pale, [C.Pale]: C.White,
  [C.ForestDp]: C.Forest, [C.Forest]: C.GrassDk, [C.GrassDk]: C.Grass,
  [C.Grass]: C.GrassLt, [C.GrassLt]: C.LeafLt,
  [C.WaterDp]: C.Water, [C.Water]: C.WaterSh, [C.WaterSh]: C.WaterBr, [C.WaterBr]: C.Foam,
  [C.Dusk]: C.Purple, [C.Purple]: C.ArcaneLt, [C.Rose]: C.Coral, [C.Red]: C.Coral,
  [C.Amber]: C.SunGlow, [C.Orange]: C.Amber, [C.Wood]: C.Sand, [C.WoodDk]: C.Wood,
  [C.WoodDp]: C.WoodDk, [C.CyberSlate]: C.CyberSteel, [C.CyberSteel]: C.SkyNeon,
  [C.SunGlow]: C.Lemon,
};

function lighter(col: number, fallback = C.White): number {
  return LIGHTER[col] ?? fallback;
}

const EYES: Record<string, number> = {
  petani: C.SkyNeon, nelayan: C.Aqua, pedagang: C.HotPink, pemuda: C.Jade,
  gadis: C.PinkGlow, tetua: C.BlueGlow, kurir: C.Tangerine, penjaga: C.NeonCyan,
  peramu: C.AcidMint, anak: C.SunGlow, perantau: C.VioletGlow, teknisi: C.NeonMint,
};

function eyeColour(lk: Look, seed: number): number {
  return EYES[lk.id] ?? [C.SkyNeon, C.Aqua, C.HotPink, C.AcidMint, C.VioletGlow, C.Tangerine][seed % 6];
}

function hairColours(lk: Look): [number, number, number] {
  const sh = lk.hairSh === lk.hair ? C.InkDeep : lk.hairSh;
  return [sh, lk.hair, lk.hairHi];
}

function tp(c: PixelCanvas, x: number, y: number, col: number): void { c.set(x, y, col); }
function hl(c: PixelCanvas, x: number, y: number, w: number, col: number): void { c.hline(x, y, w, col); }
function vl(c: PixelCanvas, x: number, y: number, h: number, col: number): void { c.vline(x, y, h, col); }
function rc(c: PixelCanvas, x: number, y: number, w: number, h: number, col: number): void { c.rect(x, y, w, h, col); }

function accessory(lk: Look): 'backpack' | 'headphones' | 'clip' | 'bow' | 'glasses' | 'none' {
  if (lk.id === 'teknisi') return 'headphones';
  if (lk.id === 'tetua' || lk.id === 'pedagang') return 'glasses';
  if (lk.id === 'kurir' || lk.id === 'anak' || lk.id === 'gadis' || lk.id === 'pemuda') return 'backpack';
  if (lk.head === 'bare') {
    if (lk.hairStyle === 'tied') return 'bow';
    if (lk.hairStyle === 'bob') return 'clip';
  }
  return 'none';
}

// ---------------------------------------------------------------- hair back

function drawHairBack(c: PixelCanvas, lk: Look): void {
  const [sh, base] = hairColours(lk);
  switch (lk.hairStyle) {
    case 'bob':
      c.disc(32, 25, 21, 21, base);
      rc(c, 11, 25, 42, 19, base);
      rc(c, 11, 42, 42, 3, sh);
      rc(c, 10, 26, 4, 16, sh);
      rc(c, 50, 26, 4, 16, sh);
      break;
    case 'tied':
      c.disc(32, 24, 19, 18, base);
      // high side ponytail bundled off the right shoulder
      rc(c, 48, 21, 8, 20, base);
      rc(c, 52, 32, 8, 20, base);
      rc(c, 55, 44, 5, 11, sh);
      rc(c, 47, 22, 4, 4, C.HotPink);
      tp(c, 49, 25, C.Sakura);
      break;
    case 'short':
      c.disc(32, 23, 19, 16, base);
      rc(c, 14, 22, 36, 12, base);
      rc(c, 12, 28, 4, 8, sh); rc(c, 48, 28, 4, 8, sh);
      break;
    default: // crop
      c.disc(32, 23, 18, 14, sh);
      c.disc(32, 21, 17, 12, base);
      break;
  }
}

function drawHoodBack(c: PixelCanvas, lk: Look): void {
  if (lk.head !== 'hood') return;
  const main = lk.shirt;
  const dark = lk.shirtDim;
  // big outer hood with soft animal ears
  c.disc(13, 8, 5, 5, main); c.disc(50, 8, 5, 5, main);
  c.disc(32, 25, 27, 24, main);
  c.disc(32, 27, 21, 21, dark);
  // clear the opening where the face and hair will sit
  c.disc(32, 27, 17, 18, CLEAR);
}

// ---------------------------------------------------------------- outfit

function drawBust(c: PixelCanvas, lk: Look, rng: Rng): void {
  const gMain = lk.shirt;
  const gSh = lk.shirtDim;
  const gLt = lighter(gMain, lk.trim);
  const acc = accessory(lk);

  // rounded shoulders and chest cropped by the bottom edge
  for (let y = 46; y < 64; y++) {
    const t = (y - 46) / 17;
    const half = Math.round(15 + t * 13);
    for (let x = 32 - half; x <= 32 + half - 1; x++) {
      const shade = (x - (32 - half)) / (half * 2);
      let col = gMain;
      if (shade < 0.16) col = gLt === gMain ? gMain : gLt;
      else if (shade > 0.8) col = gSh;
      const fold = Math.sin((x - 32) * 0.5 + y * 0.22 + rng.next() * 0.05);
      if (fold > 0.86 && col === gMain) col = gSh;
      c.set(x, y, col);
    }
  }

  if (acc === 'backpack') {
    for (let i = 0; i < 5; i++) {
      rc(c, 16 + i, 49 + i, 3, 22 - i, C.HotPink);
      rc(c, 45 - i, 49 + i, 3, 22 - i, C.HotPink);
      vl(c, 17 + i, 50 + i, 16 - i, C.PinkGlow);
      vl(c, 45 - i, 50 + i, 16 - i, C.PinkGlow);
    }
    rc(c, 17, 58, 4, 3, C.SunGlow); rc(c, 43, 58, 4, 3, C.SunGlow);
  }

  switch (lk.outfit) {
    case 'hoodie': {
      // thick hood folds hugging the neck, then two drawstrings
      rc(c, 14, 46, 11, 5, gSh); rc(c, 39, 46, 11, 5, gSh);
      rc(c, 16, 45, 8, 3, gMain); rc(c, 40, 45, 8, 3, gMain);
      hl(c, 16, 45, 8, gLt === gMain ? gMain : gLt);
      hl(c, 40, 45, 8, gLt === gMain ? gMain : gLt);
      rc(c, 25, 47, 6, 4, gSh);
      rc(c, 37, 47, 6, 4, gSh);
      rc(c, 27, 51, 2, 12, C.White); rc(c, 35, 51, 2, 12, C.White);
      rc(c, 27, 61, 2, 2, C.SlateLt); rc(c, 35, 61, 2, 2, C.SlateLt);
      tp(c, 27, 52, C.Pale); tp(c, 35, 52, C.Pale);
      break;
    }
    case 'jacket': {
      // open jacket over a tee, lapels and zip glints
      const tee = lk.trim;
      for (let y = 46; y < 64; y++) {
        const half = Math.max(2, Math.round((y - 42) * 0.5));
        rc(c, 32 - half, y, half * 2, 1, tee);
        for (let k = 0; k < 3; k++) {
          tp(c, 32 - half - k, y, k === 0 ? gSh : gMain);
          tp(c, 32 + half - 1 + k, y, k === 0 ? gLt === gMain ? gMain : gLt : gSh);
        }
        if (y > 48 && y % 3 === 0) tp(c, 32, y, C.Gold);
      }
      // collar wings
      rc(c, 16, 46, 8, 4, gSh); rc(c, 40, 46, 8, 4, gSh);
      tp(c, 23, 47, gLt === gMain ? C.White : gLt);
      rc(c, 30, 47, 4, 2, C.GoldLt);
      break;
    }
    case 'tunic': {
      // mandarin collar with gold embroidery and front placket
      rc(c, 23, 46, 18, 3, C.Gold);
      rc(c, 24, 47, 16, 2, gSh);
      rc(c, 23, 48, 18, 2, gMain);
      rc(c, 31, 50, 2, 14, gSh);
      for (let y = 52; y < 64; y += 4) {
        rc(c, 30, y, 4, 2, C.Gold);
        tp(c, 31, y, C.GoldLt); tp(c, 32, y, C.GoldLt);
      }
      tp(c, 21, 57, C.Gold); tp(c, 42, 57, C.Gold);
      hl(c, 22, 46, 20, C.SlateLt);
      break;
    }
    default: {
      // tee: ribbed collar and a small chest print
      rc(c, 24, 46, 16, 3, lk.trim);
      hl(c, 25, 48, 14, gSh);
      rc(c, 38, 53, 7, 7, C.HotPink);
      tp(c, 40, 55, C.Lemon); tp(c, 41, 55, C.Lemon); tp(c, 42, 56, C.Lemon);
      tp(c, 41, 57, C.Lemon);
      hl(c, 12, 51, 8, gSh);
      hl(c, 44, 50, 8, gSh);
      break;
    }
  }
}

function drawNeck(c: PixelCanvas, lk: Look): void {
  rc(c, 27, 40, 10, 10, lk.skinSh);
  rc(c, 29, 40, 6, 7, lk.skin);
  vl(c, 35, 41, 7, lk.skinSh);
  hl(c, 29, 44, 6, lk.skinSh);
}

// ---------------------------------------------------------------- head

// Half-width of the face per row, y=18..42. Soft round cheeks and a small
// pointed chin, 26px at its widest inside a 64px frame.
const FACE_W = [
  9, 11, 12, 13, 13, 13, 13, 13, 13, 13,
  13, 13, 13, 13, 13, 13, 12, 12, 12, 11,
  11, 10, 9, 7, 4,
];
const FACE_TOP = 18;

function drawHead(c: PixelCanvas, lk: Look): void {
  for (let y = FACE_TOP; y <= 42; y++) {
    const half = FACE_W[y - FACE_TOP];
    for (let x = 32 - half; x <= 32 + half - 1; x++) {
      let col = lk.skin;
      const left = x - (32 - half);
      const right = (32 + half - 1) - x;
      if (left <= 1) col = lk.skinLt;
      else if (right <= 1) col = lk.skinSh;
      if (y >= 40) col = y === 42 || x > 34 ? lk.skinSh : col;
      c.set(x, y, col);
    }
  }
  // ears
  c.disc(17, 31, 2.2, 3.6, lk.skin);
  c.disc(46, 31, 2.2, 3.6, lk.skin);
  tp(c, 16, 31, lk.skinSh); tp(c, 49, 31, lk.skinSh);
  tp(c, 18, 31, lk.skinSh); tp(c, 47, 31, lk.skinSh);
  // soft cheek light and shade dither
  for (let y = 33; y <= 38; y++) for (let x = 20; x <= 25; x++) {
    if ((x + y) % 2 === 0) tp(c, x, y, lk.skinLt);
  }
  for (let y = 34; y <= 39; y++) for (let x = 40; x <= 45; x++) {
    if ((x + y) % 2 === 0) tp(c, x, y, lk.skinSh);
  }
  // chin shadow under the lower lip
  tp(c, 31, 41, lk.skinSh); tp(c, 32, 41, lk.skinSh); tp(c, 33, 41, lk.skinSh);
}

function drawEyes(c: PixelCanvas, lk: Look, mood: Mood, seed: number): void {
  const iris = eyeColour(lk, seed);
  const irisLt = lighter(iris, C.White);
  const irisDk = C.Plum;
  const lash = C.InkDeep;
  const brow = hairColours(lk)[0];

  const drawOne = (cx0: number, side: -1 | 1): void => {
    // 8 wide x 7 tall eye box
    const x0 = cx0 - 4;
    const y0 = 28;
    // sclera
    rc(c, x0 + 1, y0 + 1, 6, 5, C.White);
    rc(c, x0, y0 + 2, 8, 3, C.White);
    // iris 5x5 with top shade, bright lower crescent and dark pupil
    for (let iy = 0; iy < 5; iy++) {
      for (let ix = 0; ix < 5; ix++) {
        const dx = ix - 2;
        const dy = iy - 2;
        if (dx * dx + dy * dy > 7.2) continue;
        let col = iris;
        if (iy <= 1) col = irisDk;
        else if (iy >= 3 && dx <= 0) col = irisLt;
        if (ix === 2 && iy === 2) col = C.InkDeep;
        if (ix === 1 && iy === 3) col = irisLt;
        c.set(x0 + 2 + ix, y0 + 1 + iy, col);
      }
    }
    // big upper catchlight + tiny lower sparkle
    rc(c, x0 + 2, y0 + 1, 2, 2, C.White);
    tp(c, x0 + 5, y0 + 4, C.White);
    // upper lash line with a soft wing at the outer corner
    hl(c, x0, y0, 8, lash);
    hl(c, x0 + 1, y0 - 1, 6, lash);
    if (side === -1) {
      tp(c, x0 - 1, y0 + 1, lash); tp(c, x0 - 1, y0 + 2, lash);
    } else {
      tp(c, x0 + 8, y0 + 1, lash); tp(c, x0 + 8, y0 + 2, lash);
    }
    // lower lid and a tiny lash hint
    hl(c, x0 + 2, y0 + 6, 4, lk.skinSh);
    // brow
    const browY = 24;
    hl(c, x0 + 1, browY, 6, brow);
    if (mood === 'cold') {
      if (side === -1) { tp(c, x0 + 1, browY + 1, brow); tp(c, x0 + 6, browY - 1, brow); }
      else { tp(c, x0 + 6, browY + 1, brow); tp(c, x0 + 1, browY - 1, brow); }
    } else if (mood === 'warm') {
      if (side === -1) tp(c, x0 + 1, browY - 1, brow);
      else tp(c, x0 + 6, browY - 1, brow);
    }
  };
  drawOne(24, -1);
  drawOne(40, 1);

  if (mood === 'warm') {
    // lifted lower lids soften the gaze into a smile
    hl(c, 21, 34, 5, lk.skinLt); hl(c, 38, 34, 5, lk.skinLt);
  } else if (mood === 'cold') {
    hl(c, 21, 27, 8, lash); hl(c, 37, 27, 8, lash);
  }
}

function drawMouth(c: PixelCanvas, lk: Look, mood: Mood): void {
  const lip = C.WoodDp;
  // tiny nose shadow + highlight
  tp(c, 32, 35, lk.skinSh); tp(c, 33, 35, lk.skinSh);
  tp(c, 32, 34, lk.skinLt);
  if (mood === 'warm') {
    hl(c, 29, 38, 6, lip);
    tp(c, 28, 37, lip); tp(c, 35, 37, lip);
    hl(c, 30, 39, 4, lk.skinSh);
    tp(c, 31, 39, C.Coral); tp(c, 32, 39, C.Coral);
  } else if (mood === 'cold') {
    hl(c, 29, 39, 6, lip);
    tp(c, 28, 40, lip); tp(c, 35, 40, lip);
  } else {
    hl(c, 30, 38, 4, lip);
    tp(c, 32, 39, lk.skinSh);
  }
  // blush dither on both cheeks
  for (const [xa, xb] of [[19, 24], [40, 45]] as Array<[number, number]>) {
    for (let x = xa; x <= xb; x++) {
      tp(c, x, 35 + (x % 2), C.Peach);
      if (x % 2 === 0) tp(c, x, 36, C.PinkGlow === lk.skin ? C.Peach : C.Peach);
    }
  }
}

// ---------------------------------------------------------------- hair front

function drawHairFront(c: PixelCanvas, lk: Look, rng: Rng): void {
  const [sh, base, hi] = hairColours(lk);

  // crown: covers top of head down to y~25, leaving forehead and eyes clear
  switch (lk.hairStyle) {
    case 'short':
      c.disc(32, 17, 19, 10, base);
      rc(c, 14, 20, 36, 5, base);
      for (const [x, y, w] of [[24, 7, 5], [31, 5, 6], [39, 7, 5], [14, 15, 4], [50, 15, 4]] as Array<[number, number, number]>) {
        c.disc(x, y, w * 0.6, 2.6, base);
      }
      rc(c, 12, 23, 5, 12, base); rc(c, 47, 23, 5, 11, base);
      break;
    case 'bob':
      c.disc(32, 17, 20, 11, base);
      rc(c, 12, 20, 40, 5, base);
      rc(c, 11, 23, 6, 20, base); rc(c, 47, 23, 6, 20, base);
      rc(c, 12, 42, 5, 3, sh); rc(c, 47, 42, 5, 3, sh);
      break;
    case 'tied':
      c.disc(32, 17, 19, 11, base);
      rc(c, 13, 20, 38, 5, base);
      rc(c, 12, 23, 4, 10, base); rc(c, 48, 23, 4, 9, base);
      break;
    default: // crop
      c.disc(32, 17, 19, 9, base);
      rc(c, 14, 20, 36, 4, base);
      rc(c, 12, 23, 4, 7, sh); rc(c, 48, 23, 4, 6, sh);
      break;
  }

  // glossy shine band across the crown, dithered and only over hair pixels
  for (let y = 8; y <= 25; y++) {
    for (let x = 12; x < 52; x++) {
      const dx = (x - 32) / 20;
      const dy = (y - 17) / 10.5;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r < 0.7 || r > 1.02) continue;
      const here = c.get(x, y);
      if (here !== base && here !== sh) continue;
      if ((x + y) % 2 === 0 && y < 22) tp(c, x, y, hi);
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = 15 + rng.int(0, 34);
    const y = 12 + Math.round(Math.abs(x - 32) * 0.2);
    hl(c, x, y, 2, hi);
    tp(c, x + 2, y + 1, hi);
  }

  // bangs: chunky layered tips stopping above the brows (y<=25)
  if (lk.hairStyle === 'bob') {
    rc(c, 16, 23, 8, 3, base); rc(c, 25, 23, 5, 2, base);
    rc(c, 30, 23, 6, 3, base); rc(c, 37, 23, 5, 2, base);
    rc(c, 42, 23, 7, 3, base);
    vl(c, 24, 23, 2, sh); vl(c, 35, 23, 2, sh); vl(c, 41, 23, 2, sh);
    tp(c, 20, 25, hi); tp(c, 32, 25, hi); tp(c, 46, 25, hi);
  } else if (lk.hairStyle === 'tied') {
    rc(c, 15, 23, 10, 3, base); rc(c, 25, 23, 8, 2, base);
    rc(c, 33, 23, 6, 3, base); rc(c, 39, 23, 10, 3, base);
    vl(c, 26, 23, 2, sh); vl(c, 33, 23, 2, sh); vl(c, 41, 23, 2, sh);
    tp(c, 19, 25, hi); tp(c, 29, 24, hi); tp(c, 45, 25, hi);
  } else if (lk.hairStyle === 'crop') {
    rc(c, 15, 23, 10, 2, base); rc(c, 27, 23, 7, 2, base);
    rc(c, 37, 23, 10, 2, base);
    vl(c, 24, 23, 2, sh); vl(c, 36, 23, 2, sh);
  } else {
    rc(c, 15, 23, 8, 3, base); rc(c, 24, 23, 6, 2, base);
    rc(c, 30, 23, 6, 3, base); rc(c, 37, 23, 6, 2, base);
    rc(c, 43, 23, 6, 3, base);
    vl(c, 23, 23, 2, sh); vl(c, 30, 23, 2, sh); vl(c, 37, 23, 2, sh); vl(c, 43, 23, 2, sh);
    tp(c, 18, 25, hi); tp(c, 28, 24, hi); tp(c, 32, 25, hi); tp(c, 45, 25, hi);
  }

  // side locks framing the face
  if (lk.hairStyle !== 'bob') {
    rc(c, 12, 27, 4, 9, sh); rc(c, 48, 27, 4, 8, sh);
    tp(c, 14, 34, base); tp(c, 49, 33, base);
  }
}

// ---------------------------------------------------------------- headgear

function drawHeadgear(c: PixelCanvas, lk: Look): void {
  const acc = accessory(lk);
  if (lk.head === 'hat') {
    const col = lk.headCol;
    const dark = lk.headSh;
    const light = lighter(col, C.Sand);
    // dome crown
    c.disc(32, 10, 15, 10, col);
    rc(c, 17, 10, 30, 9, col);
    for (let x = 19; x < 45; x++) tp(c, x, 8 + Math.round(Math.abs(x - 31) / 7), light);
    // ribbon
    hl(c, 17, 18, 30, C.HotPink);
    hl(c, 17, 19, 30, C.Coral);
    rc(c, 35, 18, 4, 2, C.Lemon);
    // wide brim
    c.disc(32, 22, 29, 5, col);
    for (let y = 17; y <= 27; y++) {
      for (let x = 3; x < 61; x++) {
        if (c.get(x, y) !== col) continue;
        const dy = (y - 22) / 5;
        if (dy > 0.35) c.set(x, y, dark);
        else if ((x + y) % 6 === 0) c.set(x, y, light);
      }
    }
  } else if (lk.head === 'cap') {
    const col = lk.headCol;
    const dark = lk.headSh;
    const light = lighter(col, C.Mist);
    c.disc(32, 14, 17, 12, col);
    rc(c, 15, 12, 34, 9, col);
    for (let x = 18; x < 36; x++) tp(c, x, 9 + Math.round(Math.abs(x - 26) / 5), light);
    vl(c, 32, 5, 15, dark);
    hl(c, 16, 20, 32, dark);
    // brim pointing forward
    c.disc(38, 23, 19, 3.6, dark);
    hl(c, 20, 21, 24, col);
    for (let x = 24; x < 52; x += 3) tp(c, x, 22, light);
    // logo badge
    rc(c, 26, 13, 4, 3, C.White);
    tp(c, 27, 14, C.HotPink); tp(c, 28, 14, C.HotPink);
  } else if (lk.head === 'hood') {
    const main = lk.shirt;
    const dark = lk.shirtDim;
    const light = lighter(main, lk.trim);
    // ears and rim highlights; volume was painted behind the head
    c.disc(13, 8, 5, 5, main); c.disc(50, 8, 5, 5, main);
    c.disc(13, 8, 2.4, 2.4, C.PinkGlow); c.disc(50, 8, 2.4, 2.4, C.PinkGlow);
    tp(c, 11, 5, light); tp(c, 52, 5, light);
    for (let y = 12; y <= 39; y += 2) {
      tp(c, 8 + (y % 4 === 0 ? 1 : 0), y, light);
      tp(c, 55 - (y % 4 === 0 ? 1 : 0), y, main);
    }
    for (let y = 15; y <= 39; y += 2) {
      tp(c, 15, y, dark); tp(c, 48, y, dark);
    }
    // drawstrings over the chest
    rc(c, 25, 50, 2, 12, C.White); rc(c, 37, 50, 2, 12, C.White);
    rc(c, 25, 61, 2, 2, C.SlateLt); rc(c, 37, 61, 2, 2, C.SlateLt);
  } else if (acc === 'headphones') {
    // headband + glowing ear cups
    for (let x = 13; x <= 50; x++) {
      const dx = (x - 32) / 19;
      const y = Math.round(13 - Math.sqrt(Math.max(0, 1 - dx * dx)) * 9);
      vl(c, x, y - 2, 4, C.SlateLt);
      tp(c, x, y - 3, C.Mist);
    }
    rc(c, 6, 24, 10, 15, C.Slate);
    rc(c, 48, 24, 10, 15, C.Slate);
    rc(c, 8, 27, 5, 9, C.NeonCyan);
    rc(c, 51, 27, 5, 9, C.NeonMint);
    rc(c, 9, 29, 2, 5, C.White); rc(c, 53, 29, 2, 5, C.White);
    hl(c, 6, 24, 10, C.SlateLt); hl(c, 48, 24, 10, C.SlateLt);
  }
}

function drawAccessories(c: PixelCanvas, lk: Look): void {
  const acc = accessory(lk);
  if (lk.head === 'bare') {
    if (acc === 'bow') {
      rc(c, 48, 18, 9, 5, C.HotPink);
      rc(c, 50, 19, 5, 3, C.Sakura);
      tp(c, 47, 17, C.PinkGlow); tp(c, 57, 17, C.PinkGlow);
      tp(c, 47, 23, C.Coral); tp(c, 57, 23, C.Coral);
    } else if (acc === 'clip') {
      rc(c, 15, 18, 5, 2, C.Lemon);
      rc(c, 16, 17, 3, 4, C.GoldLt);
      tp(c, 17, 19, C.White);
      rc(c, 43, 21, 3, 2, C.HotPink);
    }
  }
  if (acc === 'glasses') {
    const frame = lk.id === 'tetua' ? C.Gold : C.SlateLt;
    // Clean rounded-rectangle frames around both eyes.
    for (const x0 of [16, 32]) {
      hl(c, x0 + 2, 27, 11, frame);
      hl(c, x0 + 2, 35, 11, frame);
      tp(c, x0 + 1, 28, frame); tp(c, x0 + 1, 34, frame);
      tp(c, x0 + 13, 28, frame); tp(c, x0 + 13, 34, frame);
      vl(c, x0, 29, 5, frame);
      vl(c, x0 + 14, 29, 5, frame);
      hl(c, x0 + 2, 28, 2, C.White);
    }
    hl(c, 30, 30, 2, frame);
    hl(c, 14, 30, 2, frame); hl(c, 46, 30, 2, frame);
  }
}

function cleanupEdges(c: PixelCanvas): void {
  for (const [x, y] of [[5, 48], [58, 48], [4, 47], [59, 47], [6, 49], [57, 49]] as Array<[number, number]>) {
    if (c.get(x, y) !== CLEAR) c.set(x, y, CLEAR);
  }
}

export function makeNeoPortrait(lk: Look, mood: Mood, seed: number): PixelCanvas {
  const rng = new Rng(seed * 7451 + 19);
  const c = new PixelCanvas(NEO_PT_W, NEO_PT_H);

  drawHairBack(c, lk);
  drawHoodBack(c, lk);
  drawBust(c, lk, rng);
  drawNeck(c, lk);
  drawHead(c, lk);
  drawEyes(c, lk, mood, seed);
  drawMouth(c, lk, mood);
  drawHairFront(c, lk, rng);
  drawHeadgear(c, lk);
  drawAccessories(c, lk);
  cleanupEdges(c);
  c.outline(OUT, false);
  return c;
}
