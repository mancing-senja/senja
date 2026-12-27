/** Neo-Cozy Afterglow actors.
 *
 *  A modern chibi proportion (24x32) with a bigger head, layered hair with a
 *  visible highlight band, large expressive eyes, oversized cozy streetwear
 *  and small accessories (hood ears, hair clips, headphones, backpacks,
 *  sneakers). Drawn procedurally from the same Look record as before, so the
 *  creator, villagers, remote players and portraits all keep agreeing.
 *
 *  Collision, feet anchor and game logic are untouched: the sprite still
 *  stands on `a.x/a.y`, only its visual footprint is richer. */

import { PixelCanvas } from './canvas';
import { C } from './palette';
import type { Dir, Look, Pose } from './character';

export const NEO_CH_W = 24;
export const NEO_CH_H = 32;
const OUT = C.InkDeep;

type Mode = 'idle' | 'walk' | 'blink' | 'hold' | 'pull' | 'tend0' | 'tend1' | 'talk';

interface Spec {
  bob: number;
  headBob: number;
  stride: number;
  armSwing: number;
  mode: Mode;
}

function specFor(pose: Pose): Spec {
  switch (pose) {
    case 'idle2': return { bob: 1, headBob: 0, stride: 0, armSwing: 0, mode: 'idle' };
    case 'blink': return { bob: 0, headBob: 0, stride: 0, armSwing: 0, mode: 'blink' };
    case 'walk0': return { bob: 0, headBob: 0, stride: 0.15, armSwing: 0.15, mode: 'walk' };
    case 'walk1': return { bob: -1, headBob: 0, stride: 1, armSwing: -1, mode: 'walk' };
    case 'walk2': return { bob: 0, headBob: 0, stride: -0.15, armSwing: -0.15, mode: 'walk' };
    case 'walk3': return { bob: -1, headBob: 0, stride: -1, armSwing: 1, mode: 'walk' };
    case 'hold': return { bob: 0, headBob: 0, stride: 0, armSwing: 0, mode: 'hold' };
    case 'pull': return { bob: -1, headBob: -1, stride: 0, armSwing: 0, mode: 'pull' };
    case 'tend0': return { bob: 0, headBob: 1, stride: 0, armSwing: 0, mode: 'tend0' };
    case 'tend1': return { bob: -1, headBob: 0, stride: 0, armSwing: 0, mode: 'tend1' };
    case 'talk': return { bob: 0, headBob: 1, stride: 0, armSwing: 0, mode: 'talk' };
    default: return { bob: 0, headBob: 0, stride: 0, armSwing: 0, mode: 'idle' };
  }
}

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

function eyeColour(lk: Look): number {
  return EYES[lk.id] ?? (lk.hairHi === C.White ? C.SkyNeon : lighter(lk.hairHi, C.SkyNeon));
}

function accessory(lk: Look): 'backpack' | 'headphones' | 'clip' | 'bow' | 'none' {
  if (lk.id === 'teknisi') return 'headphones';
  if (lk.id === 'kurir' || lk.id === 'anak' || lk.id === 'gadis' || lk.id === 'pemuda') return 'backpack';
  if (lk.head === 'bare') {
    if (lk.hairStyle === 'tied') return 'bow';
    if (lk.hairStyle === 'bob') return 'clip';
  }
  return 'none';
}

function tp(c: PixelCanvas, x: number, y: number, col: number): void { c.set(x, y, col); }
function hl(c: PixelCanvas, x: number, y: number, w: number, col: number): void { c.hline(x, y, w, col); }
function vl(c: PixelCanvas, x: number, y: number, h: number, col: number): void { c.vline(x, y, h, col); }
function rc(c: PixelCanvas, x: number, y: number, w: number, h: number, col: number): void { c.rect(x, y, w, h, col); }

// ---------------------------------------------------------------- hair helpers

function hairColours(lk: Look): [number, number, number] {
  // shade, base, shine
  const sh = lk.hairSh === lk.hair ? C.InkDeep : lk.hairSh;
  return [sh, lk.hair, lk.hairHi];
}

function drawHairBack(c: PixelCanvas, lk: Look, dy: number, side = false): void {
  const [sh, base, hi] = hairColours(lk);
  if (side) {
    if (lk.hairStyle === 'bob' || lk.hairStyle === 'tied') {
      // flowing back hair behind the head and shoulders
      rc(c, 4, 6 + dy, 7, 10, sh);
      rc(c, 5, 5 + dy, 6, 12, base);
      rc(c, 6, 15 + dy, 4, 3, base);
      rc(c, 5, 17 + dy, 3, 2, sh);
      if (lk.hairStyle === 'tied') {
        rc(c, 3, 8 + dy, 3, 11, base);
        rc(c, 2, 11 + dy, 3, 6, base);
        tp(c, 2, 17 + dy, sh); tp(c, 3, 16 + dy, sh);
        rc(c, 5, 7 + dy, 2, 2, lk.trim); // hair tie
      }
      hl(c, 5, 9 + dy, 4, hi);
    }
    return;
  }
  if (lk.hairStyle === 'bob') {
    rc(c, 4, 3 + dy, 16, 12, base);
    rc(c, 5, 2 + dy, 14, 15, base);
    rc(c, 4, 14 + dy, 3, 3, base); rc(c, 17, 14 + dy, 3, 3, base);
    rc(c, 4, 16 + dy, 2, 2, sh); rc(c, 18, 16 + dy, 2, 2, sh);
    hl(c, 5, 4 + dy, 13, hi);
    rc(c, 4, 13 + dy, 16, 2, sh);
  } else if (lk.hairStyle === 'tied') {
    rc(c, 15, 4 + dy, 5, 11, base);
    rc(c, 17, 9 + dy, 4, 10, base);
    rc(c, 18, 15 + dy, 3, 5, sh);
    rc(c, 16, 6 + dy, 2, 2, lk.trim);
    hl(c, 17, 8 + dy, 3, hi);
  } else if (lk.hairStyle === 'short') {
    rc(c, 5, 4 + dy, 14, 8, base);
    rc(c, 4, 7 + dy, 2, 5, base); rc(c, 18, 7 + dy, 2, 4, base);
  } else {
    rc(c, 5, 4 + dy, 14, 6, base);
    rc(c, 4, 7 + dy, 2, 3, sh); rc(c, 18, 7 + dy, 2, 3, sh);
  }
}

function drawHairFront(c: PixelCanvas, lk: Look, dy: number): void {
  const [sh, base, hi] = hairColours(lk);
  switch (lk.hairStyle) {
    case 'short': {
      // spiky, airy short hair with an ahoge tuft
      hl(c, 7, 2 + dy, 10, base);
      hl(c, 6, 3 + dy, 12, base);
      rc(c, 5, 4 + dy, 14, 3, base);
      // fringe spikes over the forehead
      for (const [x, y, w] of [[7, 6, 2], [10, 7, 3], [14, 6, 3], [6, 7, 2]] as Array<[number, number, number]>) {
        rc(c, x, y + dy, w, 2, base);
      }
      rc(c, 5, 6 + dy, 2, 5, base); rc(c, 17, 6 + dy, 2, 4, base);
      tp(c, 8, 1 + dy, base); tp(c, 9, 1 + dy, base); tp(c, 9, 2 + dy, hi);
      hl(c, 7, 4 + dy, 9, hi);
      tp(c, 16, 4 + dy, hi);
      rc(c, 5, 10 + dy, 1, 3, sh); rc(c, 18, 9 + dy, 1, 3, sh);
      break;
    }
    case 'bob': {
      // rounded helmet bob with straight fringe and curled side locks
      hl(c, 7, 2 + dy, 10, base);
      hl(c, 6, 3 + dy, 12, base);
      rc(c, 5, 4 + dy, 14, 4, base);
      rc(c, 4, 7 + dy, 3, 7, base); rc(c, 17, 7 + dy, 3, 7, base);
      rc(c, 4, 8 + dy, 1, 5, sh); rc(c, 19, 8 + dy, 1, 5, sh);
      rc(c, 7, 7 + dy, 2, 3, base); rc(c, 10, 7 + dy, 2, 2, base);
      rc(c, 13, 7 + dy, 2, 2, base); rc(c, 15, 7 + dy, 2, 4, base);
      rc(c, 4, 13 + dy, 3, 2, base); rc(c, 17, 13 + dy, 3, 2, base);
      hl(c, 6, 4 + dy, 12, hi);
      tp(c, 17, 4 + dy, C.White);
      tp(c, 5, 5 + dy, hi);
      break;
    }
    case 'tied': {
      // side ponytail with an accent ribbon
      hl(c, 7, 2 + dy, 10, base);
      rc(c, 6, 3 + dy, 12, 4, base);
      rc(c, 5, 6 + dy, 2, 6, base); rc(c, 17, 6 + dy, 2, 5, base);
      // swept fringe
      rc(c, 7, 6 + dy, 4, 2, base); rc(c, 13, 6 + dy, 4, 2, base);
      rc(c, 11, 7 + dy, 2, 2, base);
      hl(c, 6, 4 + dy, 11, hi);
      rc(c, 18, 5 + dy, 3, 2, C.HotPink);
      rc(c, 20, 6 + dy, 2, 8, base); rc(c, 21, 10 + dy, 2, 5, sh);
      tp(c, 20, 8 + dy, hi);
      break;
    }
    default: { // crop
      hl(c, 7, 2 + dy, 10, base);
      hl(c, 6, 3 + dy, 12, base);
      rc(c, 5, 4 + dy, 14, 3, sh);
      rc(c, 8, 4 + dy, 8, 2, base);
      rc(c, 8, 6 + dy, 3, 2, base); rc(c, 13, 6 + dy, 3, 2, base);
      rc(c, 5, 6 + dy, 2, 3, sh); rc(c, 17, 6 + dy, 2, 3, sh);
      hl(c, 9, 3 + dy, 6, hi);
      break;
    }
  }

  // Baubles that sit on the hair itself.
  const acc = accessory(lk);
  if (lk.head === 'bare') {
    if (acc === 'clip') {
      rc(c, 17, 5 + dy, 2, 2, C.Lemon);
      tp(c, 16, 5 + dy, C.White);
    } else if (acc === 'bow') {
      rc(c, 17, 4 + dy, 3, 2, C.HotPink);
      tp(c, 16, 5 + dy, C.Sakura); tp(c, 20, 5 + dy, C.Sakura);
    }
  }
}

function drawHeadgear(c: PixelCanvas, lk: Look, dy: number): void {
  const acc = accessory(lk);
  if (lk.head === 'hat') {
    // wide-brim straw hat, warm and storybook
    rc(c, 5, 1 + dy, 6, 2, lk.headCol);
    rc(c, 4, 2 + dy, 9, 3, lk.headCol);
    hl(c, 4, 4 + dy, 9, lk.headSh);
    rc(c, 2, 5 + dy, 20, 2, lk.headCol);
    hl(c, 2, 6 + dy, 20, lk.headSh);
    rc(c, 6, 3 + dy, 8, 1, C.HotPink);
    hl(c, 5, 2 + dy, 5, lighter(lk.headCol, C.Sand));
    tp(c, 16, 5 + dy, lighter(lk.headCol, C.Sand));
    return;
  }
  if (lk.head === 'cap') {
    rc(c, 6, 1 + dy, 12, 2, lk.headCol);
    rc(c, 5, 2 + dy, 14, 3, lk.headCol);
    hl(c, 5, 2 + dy, 10, lighter(lk.headCol, C.Mist));
    rc(c, 4, 5 + dy, 16, 2, lk.headSh);
    rc(c, 5, 6 + dy, 14, 1, lk.headCol);
    tp(c, 11, 3 + dy, lk.trim); tp(c, 12, 3 + dy, lk.trim);
    tp(c, 12, 4 + dy, lk.trim);
    return;
  }
  if (lk.head === 'hood') {
    // Oversized hood with soft animal ears — the cozy internet mascot shape.
    const main = lk.shirt;
    const dark = lk.shirtDim;
    const light = lighter(lk.shirt, lk.trim);
    rc(c, 5, 1 + dy, 4, 3, main); rc(c, 15, 1 + dy, 4, 3, main);
    tp(c, 6, 1 + dy, light); tp(c, 17, 1 + dy, light);
    rc(c, 4, 2 + dy, 16, 2, main);
    rc(c, 3, 4 + dy, 3, 9, main); rc(c, 18, 4 + dy, 3, 9, main);
    rc(c, 3, 11 + dy, 2, 3, dark); rc(c, 19, 11 + dy, 2, 3, dark);
    hl(c, 5, 3 + dy, 14, light);
    tp(c, 6, 2 + dy, C.PinkGlow); tp(c, 17, 2 + dy, C.PinkGlow);
    // drawstrings down the chest
    rc(c, 10, 16 + dy, 1, 4, C.White); rc(c, 13, 16 + dy, 1, 4, C.White);
    tp(c, 10, 20 + dy, lk.trim); tp(c, 13, 20 + dy, lk.trim);
    return;
  }
  if (acc === 'headphones') {
    // headphones band + glowing cups
    rc(c, 7, 0 + dy, 10, 2, C.SlateLt);
    rc(c, 5, 1 + dy, 2, 3, C.SlateLt); rc(c, 17, 1 + dy, 2, 3, C.SlateLt);
    rc(c, 3, 5 + dy, 3, 5, C.Slate); rc(c, 18, 5 + dy, 3, 5, C.Slate);
    rc(c, 4, 6 + dy, 1, 3, C.NeonCyan); rc(c, 19, 6 + dy, 1, 3, C.NeonMint);
    tp(c, 5, 7 + dy, C.SkyNeon); tp(c, 18, 7 + dy, C.SkyNeon);
  }
}

// ---------------------------------------------------------------- front actor

function drawFront(c: PixelCanvas, lk: Look, sp: Spec): void {
  const dy = sp.bob;
  const hy = dy + sp.headBob;
  const [hairSh] = hairColours(lk);
  const gMain = lk.shirt;
  const gSh = lk.shirtDim;
  const gLt = lighter(gMain, lk.trim);
  const acc = accessory(lk);

  drawHairBack(c, lk, hy);
  // backpack peeking behind the shoulders
  if (acc === 'backpack') {
    rc(c, 4, 18 + dy, 3, 6, C.HotPink);
    rc(c, 17, 18 + dy, 3, 6, C.HotPink);
    rc(c, 4, 22 + dy, 3, 2, C.SunGlow);
    rc(c, 17, 22 + dy, 3, 2, C.SunGlow);
  }

  // --- legs & shoes (anchored to the ground, body bobs above)
  const legTop = 24 + dy;
  const liftL = sp.stride > 0.5 ? 1 : 0;
  const liftR = sp.stride < -0.5 ? 1 : 0;
  if (lk.lower === 'rok') {
    // pleated skirt in the trouser colour, short socks + trainers
    rc(c, 8, legTop, 8, 2, lk.pants);
    rc(c, 7, legTop + 2, 10, 2, lk.pants);
    hl(c, 7, legTop + 3, 10, lk.shirtDim === gSh ? gSh : lighter(lk.pants, lk.trim));
    for (const x of [9, 12, 15]) tp(c, x, legTop + 2, lk.shirtDim);
    rc(c, 9, legTop + 4, 2, 3 - liftL, lk.skin);
    rc(c, 13, legTop + 4, 2, 3 - liftR, lk.skin);
    tp(c, 10, legTop + 6, lk.skinSh); tp(c, 14, legTop + 6, lk.skinSh);
    // shoes
    rc(c, 8, 29, 4, 2, lk.boot); rc(c, 12, 29, 4, 2, lk.boot);
    hl(c, 8, 29, 4, lighter(lk.boot, C.White)); hl(c, 12, 29, 4, lighter(lk.boot, C.White));
    hl(c, 8, 30, 4, C.White); hl(c, 12, 30, 4, C.White);
    tp(c, 9, 30, C.Coral); tp(c, 13, 30, C.Coral);
  } else {
    // relaxed streetwear trousers
    rc(c, 8, legTop, 8, 2, lk.pants);
    const lLen = 5 - liftL;
    const rLen = 5 - liftR;
    rc(c, 9, legTop + 1, 3, lLen, lk.pants);
    rc(c, 12, legTop + 1, 3, rLen, lk.pants);
    rc(c, 9, legTop + 2, 1, 3, lighter(lk.pants, lk.trim)); // crease light
    rc(c, 14, legTop + 1, 1, rLen, C.InkDeep === lk.pants ? C.Slate : darkerHint(lk.pants));
    // cuffs and trainers
    rc(c, 8, 29 - liftL, 4, 2, lk.boot);
    rc(c, 12, 29 - liftR, 4, 2, lk.boot);
    if (liftL === 0) { hl(c, 8, 29, 4, lighter(lk.boot, C.White)); hl(c, 8, 30, 4, C.White); }
    if (liftR === 0) { hl(c, 12, 29, 4, lighter(lk.boot, C.White)); hl(c, 12, 30, 4, C.White); }
    if (liftL) { hl(c, 8, 28, 4, lighter(lk.boot, C.White)); tp(c, 9, 30, C.White); }
    if (liftR) { hl(c, 12, 28, 4, lighter(lk.boot, C.White)); tp(c, 13, 30, C.White); }
    tp(c, 9, 30, C.Coral); tp(c, 13, 30, C.Coral);
  }

  // --- torso
  const ty = 16 + dy;
  const bottom = lk.outfit === 'tunic' ? 26 + dy : 24 + dy;
  rc(c, 8, ty, 8, 2, gMain);
  rc(c, 7, ty + 1, 10, bottom - ty - 2, gMain);
  rc(c, 8, bottom - 1, 8, 1, gMain);
  // light on the left, shade on the right and hem
  rc(c, 8, ty + 1, 2, bottom - ty - 2, gLt === gMain ? gMain : gLt);
  rc(c, 15, ty + 1, 2, bottom - ty - 2, gSh);
  hl(c, 8, bottom - 1, 8, gSh);

  if (lk.outfit === 'hoodie') {
    // hood bunch, pocket and strings
    rc(c, 8, ty, 8, 2, gSh);
    rc(c, 11, ty, 2, 2, gMain);
    hl(c, 9, 20 + dy, 6, gSh);
    rc(c, 9, 21 + dy, 1, 2, gSh); rc(c, 14, 21 + dy, 1, 2, gSh);
    tp(c, 10, ty + 2, C.White); tp(c, 13, ty + 2, C.White);
    tp(c, 10, ty + 4, C.White); tp(c, 13, ty + 4, C.White);
  } else if (lk.outfit === 'jacket') {
    // open jacket revealing a tee, lapels and zip shine
    rc(c, 10, ty + 1, 4, bottom - ty - 2, lk.trim);
    rc(c, 10, ty + 1, 1, bottom - ty - 2, gLt);
    hl(c, 11, ty + 1, 1, gSh);
    for (let y = ty + 2; y < bottom - 1; y += 2) tp(c, 12, y, C.Gold);
    tp(c, 8, ty + 1, gLt); tp(c, 15, ty + 1, gSh);
    rc(c, 7, ty + 1, 2, 2, gSh); rc(c, 15, ty + 1, 2, 2, gSh);
    hl(c, 8, bottom - 1, 8, gSh);
  } else if (lk.outfit === 'tunic') {
    // belt + front split
    hl(c, 8, ty + 6, 8, lk.headSh === gSh ? C.Gold : C.Gold);
    tp(c, 12, ty + 6, C.GoldLt);
    rc(c, 12, ty + 7, 1, bottom - ty - 7, gSh);
    hl(c, 8, bottom - 1, 8, gLt === gMain ? gSh : gLt);
  } else {
    // tee with trim collar and tiny chest emblem
    tp(c, 11, ty, lk.trim); tp(c, 12, ty, lk.trim);
    rc(c, 12, ty + 4, 2, 2, C.HotPink);
    tp(c, 13, ty + 4, C.Lemon);
    hl(c, 8, bottom - 1, 8, gSh);
  }
  if (acc === 'backpack') {
    // straps over the shoulders
    rc(c, 8, ty, 1, 6, C.HotPink);
    rc(c, 15, ty, 1, 6, C.HotPink);
    tp(c, 8, ty + 5, C.SunGlow); tp(c, 15, ty + 5, C.SunGlow);
  }

  // --- arms
  const sleeveEnd = lk.outfit === 'shirt' ? 20 : 22;
  const handY = lk.outfit === 'shirt' ? 21 : 23;
  const swingL = sp.armSwing > 0.4 ? -1 : sp.armSwing < -0.4 ? 1 : 0;
  const swingR = -swingL;
  const arm = (side: -1 | 1): void => {
    const x = side === -1 ? 4 : 17;
    const handX = side === -1 ? 5 : 18;
    if (sp.mode === 'pull') {
      // both arms raised, hands above shoulders
      rc(c, x, 14 + dy, 2, 5, gMain);
      rc(c, x, 14 + dy, 1, 5, side === -1 ? gLt : gSh);
      rc(c, handX, 13 + dy, 2, 2, lk.skin);
      tp(c, handX, 13 + dy, lk.skinLt);
      return;
    }
    if (sp.mode === 'hold' && side === 1) {
      // right arm bent up, holding the rod grip
      rc(c, 16, 16 + dy, 2, 4, gMain);
      rc(c, 17, 17 + dy, 2, 3, gMain);
      rc(c, 18, 15 + dy, 2, 2, lk.skin);
      tp(c, 19, 15 + dy, lk.skinLt);
      return;
    }
    if ((sp.mode === 'tend0' || sp.mode === 'tend1') && side === 1) {
      // tool arm swings down (tend0) or high (tend1)
      if (sp.mode === 'tend0') {
        rc(c, 16, 17 + dy, 2, 4, gMain);
        rc(c, 18, 20 + dy, 2, 2, lk.skin);
        tp(c, 19, 21 + dy, lk.skinLt);
      } else {
        rc(c, 16, 15 + dy, 2, 3, gMain);
        rc(c, 18, 13 + dy, 2, 3, lk.skin);
        tp(c, 19, 13 + dy, lk.skinLt);
      }
      return;
    }
    const lift = side === -1 ? swingL : swingR;
    const top = 17 + dy + (lift < 0 ? -1 : 0);
    const len = sleeveEnd - 17 + (lift > 0 ? -1 : 0);
    rc(c, x, top, 2, len, gMain);
    rc(c, x, top, 1, len, side === -1 ? gLt : gSh);
    rc(c, handX, handY + dy + (lift > 0 ? -1 : 0), 2, 2, lk.skin);
    tp(c, handX, handY + dy + (lift > 0 ? -1 : 0), lk.skinLt);
  };
  arm(-1); arm(1);

  // --- neck & head
  rc(c, 11, 15 + hy, 2, 2, lk.skinSh);
  // ears
  tp(c, 7, 10 + hy, lk.skin); tp(c, 7, 11 + hy, lk.skinSh);
  tp(c, 16, 10 + hy, lk.skin); tp(c, 16, 11 + hy, lk.skinSh);
  // face
  rc(c, 8, 6 + hy, 8, 8, lk.skin);
  rc(c, 9, 14 + hy, 6, 1, lk.skin);
  rc(c, 10, 15 + hy, 4, 1, lk.skin);
  // soft cheek light/shade
  vl(c, 8, 8 + hy, 5, lk.skinLt);
  vl(c, 15, 8 + hy, 6, lk.skinSh);
  hl(c, 10, 15 + hy, 4, lk.skinSh);
  tp(c, 9, 15 + hy, lk.skinSh); tp(c, 14, 15 + hy, lk.skinSh);

  drawHairFront(c, lk, hy);

  // --- face features
  const iris = eyeColour(lk);
  const closed = sp.mode === 'blink' || (sp.mode === 'talk' && sp.headBob > 0 && false);
  const eyeRow = 9 + hy;
  const drawEye = (x: number): void => {
    if (closed) {
      hl(c, x, eyeRow + 1, 3, OUT);
      tp(c, x + 1, eyeRow + 2, lk.skinSh);
      tp(c, x + 2, eyeRow + 2, lk.skinSh);
      return;
    }
    // upper lash + lid shadow
    hl(c, x, eyeRow, 3, OUT);
    tp(c, x, eyeRow - 1, hairSh);
    // sclera / catchlight and iris
    tp(c, x, eyeRow + 1, C.White);
    tp(c, x + 1, eyeRow + 1, iris);
    tp(c, x + 2, eyeRow + 1, iris);
    // lower row: bright iris left, deep pupil centre, shade right
    tp(c, x, eyeRow + 2, lighter(iris, C.White));
    tp(c, x + 1, eyeRow + 2, C.InkDeep);
    tp(c, x + 2, eyeRow + 2, iris);
    // lower lid hint
    tp(c, x + 1, eyeRow + 3, lk.skinSh);
  };
  drawEye(8);
  drawEye(13);
  // brows
  hl(c, 8, eyeRow - 2, 2, hairSh === lk.skin ? C.Slate : hairSh);
  hl(c, 14, eyeRow - 2, 2, hairSh === lk.skin ? C.Slate : hairSh);
  // blush & nose
  tp(c, 8, eyeRow + 3, C.Peach);
  tp(c, 15, eyeRow + 3, C.Peach);
  tp(c, 12, eyeRow + 2, lk.skinSh);
  // mouth
  if (sp.mode === 'talk') {
    rc(c, 11, 13 + hy, 2, 2, C.WoodDp);
    tp(c, 11, 14 + hy, C.Coral);
  } else if (sp.mode === 'pull' || sp.mode === 'tend1') {
    rc(c, 11, 13 + hy, 2, 1, C.WoodDp);
  } else {
    hl(c, 11, 13 + hy, 2, C.WoodDp);
    tp(c, 10, 12 + hy, lk.skinSh); tp(c, 13, 12 + hy, lk.skinSh);
  }
  // tiny shine on the nose
  tp(c, 12, 11 + hy, C.White);

  drawHeadgear(c, lk, hy);
  drawHairBackEdge(c, lk, hy);
}

/** Small front strands over the hood/headgear edge so hair and clothes
 *  overlap instead of looking pasted on separate layers. */
function drawHairBackEdge(c: PixelCanvas, lk: Look, hy: number): void {
  if (lk.head !== 'hood') return;
  const [, base, hi] = hairColours(lk);
  rc(c, 6, 8 + hy, 1, 4, base);
  rc(c, 17, 8 + hy, 1, 4, base);
  tp(c, 6, 8 + hy, hi);
}

function darkerHint(col: number): number {
  const map: Record<number, number> = {
    [C.Pale]: C.Mist, [C.Mist]: C.SlateLt, [C.SunGlow]: C.Amber, [C.Amber]: C.Orange,
    [C.White]: C.Pale, [C.SlateLt]: C.Slate, [C.Slate]: C.Ink, [C.Forest]: C.ForestDp,
    [C.Grass]: C.GrassDk, [C.GrassDk]: C.Forest, [C.Purple]: C.Dusk, [C.Dusk]: C.Grape,
    [C.WaterDp]: C.Ink, [C.CyberSteel]: C.CyberSlate, [C.CyberSlate]: C.CyberVoid,
  };
  return map[col] ?? C.InkDeep;
}

// ---------------------------------------------------------------- back actor

function drawBack(c: PixelCanvas, lk: Look, sp: Spec): void {
  const dy = sp.bob;
  const hy = dy + sp.headBob;
  const [, hairBase, hairHi] = hairColours(lk);
  const [hairSh] = hairColours(lk);
  const gMain = lk.shirt;
  const gSh = lk.shirtDim;
  const gLt = lighter(gMain, lk.trim);
  const acc = accessory(lk);

  // hair behind the cape / hood
  if (lk.hairStyle === 'bob') {
    rc(c, 4, 8 + hy, 16, 8, hairBase);
    rc(c, 5, 15 + hy, 14, 2, hairSh);
    hl(c, 6, 10 + hy, 10, hairHi);
  } else if (lk.hairStyle === 'tied') {
    rc(c, 14, 5 + hy, 4, 10, hairBase);
    rc(c, 17, 9 + hy, 4, 9, hairBase);
    rc(c, 18, 16 + hy, 3, 4, hairSh);
    hl(c, 17, 8 + hy, 3, hairHi);
    rc(c, 15, 6 + hy, 2, 2, lk.trim);
  }

  if (acc === 'backpack') {
    // the whole backpack, because a backpack is the back-view hero
    rc(c, 6, 16 + dy, 12, 8, C.HotPink);
    rc(c, 5, 17 + dy, 14, 6, C.HotPink);
    hl(c, 6, 16 + dy, 12, C.PinkGlow);
    rc(c, 6, 22 + dy, 12, 2, C.Coral);
    rc(c, 8, 19 + dy, 8, 3, C.SunGlow);
    hl(c, 8, 19 + dy, 8, C.Lemon);
    tp(c, 11, 19 + dy, C.HotPink); tp(c, 12, 19 + dy, C.HotPink);
    tp(c, 12, 20 + dy, C.HotPink);
    rc(c, 11, 16 + dy, 2, 3, C.SunGlow);
    tp(c, 7, 22 + dy, C.SunGlow); tp(c, 16, 22 + dy, C.SunGlow);
  }

  // legs & shoes (same silhouette as front)
  const legTop = 24 + dy;
  const liftL = sp.stride > 0.5 ? 1 : 0;
  const liftR = sp.stride < -0.5 ? 1 : 0;
  if (lk.lower === 'rok') {
    rc(c, 8, legTop, 8, 2, lk.pants);
    rc(c, 7, legTop + 2, 10, 2, lk.pants);
    hl(c, 7, legTop + 3, 10, lighter(lk.pants, lk.trim));
    rc(c, 9, legTop + 4, 2, 3 - liftL, lk.skin);
    rc(c, 13, legTop + 4, 2, 3 - liftR, lk.skin);
    rc(c, 8, 29, 4, 2, lk.boot); rc(c, 12, 29, 4, 2, lk.boot);
    hl(c, 8, 30, 4, C.White); hl(c, 12, 30, 4, C.White);
  } else {
    rc(c, 8, legTop, 8, 2, lk.pants);
    rc(c, 9, legTop + 1, 3, 5 - liftL, lk.pants);
    rc(c, 12, legTop + 1, 3, 5 - liftR, lk.pants);
    vl(c, 11, legTop + 1, 4, darkerHint(lk.pants));
    rc(c, 8, 29 - liftL, 4, 2, lk.boot); rc(c, 12, 29 - liftR, 4, 2, lk.boot);
    if (liftL === 0) { hl(c, 8, 29, 4, lighter(lk.boot, C.White)); hl(c, 8, 30, 4, C.White); }
    if (liftR === 0) { hl(c, 12, 29, 4, lighter(lk.boot, C.White)); hl(c, 12, 30, 4, C.White); }
  }

  // torso back
  const ty = 16 + dy;
  const bottom = lk.outfit === 'tunic' ? 26 + dy : 24 + dy;
  rc(c, 8, ty, 8, 2, gMain);
  rc(c, 7, ty + 1, 10, bottom - ty - 2, gMain);
  rc(c, 8, bottom - 1, 8, 1, gMain);
  rc(c, 8, ty + 1, 2, bottom - ty - 2, gLt === gMain ? gMain : gLt);
  rc(c, 15, ty + 1, 2, bottom - ty - 2, gSh);
  hl(c, 8, bottom - 1, 8, gSh);
  if (!acc || acc !== 'backpack') {
    if (lk.outfit === 'hoodie') {
      rc(c, 8, ty, 8, 3, gSh);
      hl(c, 9, ty + 1, 6, gLt === gMain ? gMain : gLt);
      hl(c, 9, 21 + dy, 6, gSh);
    } else if (lk.outfit === 'jacket') {
      vl(c, 12, ty + 1, bottom - ty - 2, gSh);
      hl(c, 8, ty + 2, 8, gLt === gMain ? gSh : gLt);
      rc(c, 9, ty + 4, 6, 1, gSh);
    } else if (lk.outfit === 'tunic') {
      hl(c, 8, ty + 6, 8, C.Gold);
      tp(c, 12, ty + 6, C.GoldLt);
    }
  }

  // arms
  const swingL = sp.armSwing > 0.4 ? -1 : sp.armSwing < -0.4 ? 1 : 0;
  const swingR = -swingL;
  const armBack = (side: -1 | 1): void => {
    const x = side === -1 ? 4 : 17;
    const handX = side === -1 ? 5 : 18;
    const lift = side === -1 ? swingL : swingR;
    const top = 17 + dy + (lift < 0 ? -1 : 0);
    const len = (lk.outfit === 'shirt' ? 20 : 22) - 17 + (lift > 0 ? -1 : 0);
    rc(c, x, top, 2, len, gMain);
    rc(c, x, top, 1, len, side === -1 ? gLt === gMain ? gMain : gLt : gSh);
    rc(c, handX, (lk.outfit === 'shirt' ? 21 : 23) + dy + (lift > 0 ? -1 : 0), 2, 2, lk.skin);
  };
  armBack(-1); armBack(1);

  // head back & hair
  rc(c, 8, 6 + hy, 8, 9, lk.skinSh); // nape
  rc(c, 7, 4 + hy, 10, 11, hairBase);
  if (lk.hairStyle === 'short') {
    hl(c, 6, 5 + hy, 12, hairBase);
    hl(c, 7, 3 + hy, 10, hairBase);
    rc(c, 5, 8 + hy, 2, 5, hairBase); rc(c, 17, 8 + hy, 2, 5, hairBase);
    hl(c, 8, 4 + hy, 8, hairHi);
    rc(c, 7, 14 + hy, 10, 2, hairSh);
  } else if (lk.hairStyle === 'bob') {
    rc(c, 5, 4 + hy, 14, 11, hairBase);
    rc(c, 4, 8 + hy, 16, 7, hairBase);
    hl(c, 6, 5 + hy, 12, hairHi);
    rc(c, 5, 15 + hy, 14, 2, hairSh);
  } else if (lk.hairStyle === 'tied') {
    hl(c, 7, 3 + hy, 10, hairBase);
    rc(c, 6, 5 + hy, 12, 10, hairBase);
    rc(c, 16, 6 + hy, 3, 9, hairBase);
    hl(c, 8, 5 + hy, 8, hairHi);
  } else {
    rc(c, 7, 4 + hy, 10, 9, hairBase);
    rc(c, 5, 8 + hy, 2, 4, hairSh); rc(c, 17, 8 + hy, 2, 4, hairSh);
    hl(c, 9, 4 + hy, 6, hairHi);
    rc(c, 7, 13 + hy, 10, 1, hairSh);
  }
  // small hair curl peeking at the nape
  tp(c, 11, 15 + hy, hairSh); tp(c, 12, 15 + hy, hairSh);

  drawHeadgearBack(c, lk, hy);
}

function drawHeadgearBack(c: PixelCanvas, lk: Look, dy: number): void {
  const acc = accessory(lk);
  if (lk.head === 'hat') {
    rc(c, 5, 1 + dy, 6, 2, lk.headCol);
    rc(c, 4, 2 + dy, 9, 3, lk.headCol);
    hl(c, 4, 4 + dy, 9, lk.headSh);
    rc(c, 2, 5 + dy, 20, 2, lk.headCol);
    hl(c, 2, 6 + dy, 20, lk.headSh);
    rc(c, 6, 3 + dy, 8, 1, C.HotPink);
    hl(c, 5, 2 + dy, 5, lighter(lk.headCol, C.Sand));
    return;
  }
  if (lk.head === 'cap') {
    const col = lk.headCol;
    rc(c, 6, 1 + dy, 12, 2, col);
    rc(c, 5, 2 + dy, 14, 4, col);
    hl(c, 5, 2 + dy, 10, lighter(col, C.Mist));
    rc(c, 10, 3 + dy, 4, 3, lk.headSh);
    tp(c, 12, 4 + dy, lk.trim);
    return;
  }
  if (lk.head === 'hood') {
    const main = lk.shirt;
    const dark = lk.shirtDim;
    const light = lighter(lk.shirt, lk.trim);
    rc(c, 5, 1 + dy, 4, 3, main); rc(c, 15, 1 + dy, 4, 3, main);
    tp(c, 6, 1 + dy, light); tp(c, 17, 1 + dy, light);
    rc(c, 4, 2 + dy, 16, 3, main);
    rc(c, 3, 4 + dy, 18, 10, main);
    hl(c, 5, 3 + dy, 14, light);
    rc(c, 6, 6 + dy, 12, 6, dark);
    hl(c, 8, 13 + dy, 8, dark);
    tp(c, 6, 2 + dy, C.PinkGlow); tp(c, 17, 2 + dy, C.PinkGlow);
    return;
  }
  if (acc === 'headphones') {
    rc(c, 7, 0 + dy, 10, 2, C.SlateLt);
    rc(c, 5, 1 + dy, 2, 3, C.SlateLt); rc(c, 17, 1 + dy, 2, 3, C.SlateLt);
    rc(c, 3, 5 + dy, 3, 5, C.Slate); rc(c, 18, 5 + dy, 3, 5, C.Slate);
    rc(c, 4, 6 + dy, 1, 3, C.NeonCyan); rc(c, 19, 6 + dy, 1, 3, C.NeonMint);
  }
}

// ---------------------------------------------------------------- side actor

function drawSide(c: PixelCanvas, lk: Look, sp: Spec): void {
  // Facing right; the renderer mirrors for left.
  const dy = sp.bob;
  const hy = dy + sp.headBob;
  const [, hairBase, hairHi] = hairColours(lk);
  const [hairSh] = hairColours(lk);
  const gMain = lk.shirt;
  const gSh = lk.shirtDim;
  const gLt = lighter(gMain, lk.trim);
  const acc = accessory(lk);

  drawHairBack(c, lk, hy, true);

  if (acc === 'backpack') {
    rc(c, 4, 17 + dy, 5, 7, C.HotPink);
    hl(c, 4, 17 + dy, 5, C.PinkGlow);
    rc(c, 4, 21 + dy, 5, 2, C.SunGlow);
    tp(c, 5, 20 + dy, C.SunGlow);
  }

  // legs: front (right) and back (left) stride
  const legTop = 24 + dy;
  const stride = sp.stride;
  const frontX = 12 + Math.round(stride * 2);
  const backX = 9 - Math.round(stride * 2);
  const frontLift = stride > 0.5 ? 1 : 0;
  if (lk.lower === 'rok') {
    rc(c, 8, legTop, 8, 2, lk.pants);
    rc(c, 8, legTop + 2, 9, 2, lk.pants);
    hl(c, 8, legTop + 3, 9, lighter(lk.pants, lk.trim));
    rc(c, backX + 1, legTop + 4, 2, 3, lk.skinSh);
    rc(c, frontX + 1, legTop + 4, 2, 3 - frontLift, lk.skin);
    rc(c, backX, 29, 4, 2, lk.boot);
    rc(c, frontX, 29 - frontLift, 4, 2, lk.boot);
    hl(c, frontX, 30, 4, C.White); hl(c, backX, 29, 4, lighter(lk.boot, C.White));
  } else {
    rc(c, 8, legTop, 8, 2, lk.pants);
    rc(c, backX + 1, legTop + 1, 3, 5, darkerHint(lk.pants));
    rc(c, frontX + 1, legTop + 1, 3, 5 - frontLift, lk.pants);
    vl(c, frontX + 1, legTop + 2, 3, lighter(lk.pants, lk.trim));
    rc(c, backX, 29, 4, 2, darkerHint(lk.boot));
    rc(c, frontX, 29 - frontLift, 4, 2, lk.boot);
    hl(c, frontX, 29 - frontLift, 4, lighter(lk.boot, C.White));
    hl(c, frontX, 30 - frontLift, 4, C.White);
  }

  // torso (narrower in profile)
  const ty = 16 + dy;
  const bottom = lk.outfit === 'tunic' ? 25 + dy : 24 + dy;
  rc(c, 9, ty, 7, 2, gMain);
  rc(c, 9, ty + 1, 7, bottom - ty - 2, gMain);
  rc(c, 10, ty + 1, 1, bottom - ty - 2, gLt === gMain ? gMain : gLt);
  rc(c, 15, ty + 1, 1, bottom - ty - 2, gSh);
  hl(c, 9, bottom - 1, 7, gSh);
  if (lk.outfit === 'hoodie') {
    rc(c, 9, ty, 7, 2, gSh);
    rc(c, 12, 20 + dy, 3, 2, gSh);
    tp(c, 13, ty + 2, C.White); tp(c, 13, ty + 4, C.White);
  } else if (lk.outfit === 'jacket') {
    rc(c, 14, ty + 1, 2, bottom - ty - 2, lk.trim);
    tp(c, 14, ty + 2, C.Gold); tp(c, 14, ty + 4, C.Gold);
  } else if (lk.outfit === 'tunic') {
    hl(c, 9, ty + 6, 7, C.Gold);
  }

  // arm nearest the camera
  const armX = 12;
  const handY = lk.outfit === 'shirt' ? 21 : 23;
  if (sp.mode === 'pull') {
    rc(c, armX, 14 + dy, 2, 5, gMain);
    rc(c, armX, 13 + dy, 2, 2, lk.skin);
  } else if (sp.mode === 'hold') {
    rc(c, armX + 1, 17 + dy, 3, 3, gMain);
    rc(c, armX + 3, 15 + dy, 2, 2, lk.skin);
    tp(c, armX + 4, 15 + dy, lk.skinLt);
  } else if (sp.mode === 'tend0' || sp.mode === 'tend1') {
    if (sp.mode === 'tend0') {
      rc(c, armX + 1, 17 + dy, 3, 4, gMain);
      rc(c, armX + 4, 21 + dy, 2, 2, lk.skin);
    } else {
      rc(c, armX + 1, 15 + dy, 2, 3, gMain);
      rc(c, armX + 3, 13 + dy, 2, 3, lk.skin);
    }
  } else {
    const swing = Math.round(sp.armSwing * 1.4);
    rc(c, armX + 1 + swing, 17 + dy, 2, (lk.outfit === 'shirt' ? 3 : 5), gMain);
    tp(c, armX + 1, 17 + dy, gSh);
    rc(c, armX + 1 + swing, handY + dy, 2, 2, lk.skin);
    tp(c, armX + 2 + swing, handY + dy, lk.skinLt);
  }

  // neck
  rc(c, 11, 15 + hy, 3, 2, lk.skinSh);
  // head profile
  rc(c, 10, 6 + hy, 6, 8, lk.skin);
  rc(c, 16, 10 + hy, 1, 2, lk.skin); // nose bridge
  tp(c, 16, 11 + hy, lk.skinLt);
  rc(c, 12, 14 + hy, 4, 1, lk.skin);
  rc(c, 12, 15 + hy, 3, 1, lk.skinSh);
  vl(c, 15, 8 + hy, 5, lk.skinSh);
  tp(c, 11, 10 + hy, lk.skinSh); // ear
  tp(c, 11, 11 + hy, lk.skin);

  // hair silhouette: crown, bang, flowing back
  hl(c, 8, 2 + hy, 9, hairBase);
  rc(c, 7, 3 + hy, 11, 4, hairBase);
  rc(c, 6, 6 + hy, 3, 8, hairBase);
  rc(c, 9, 6 + hy, 3, 2, hairBase); // side lock in front of ear
  rc(c, 12, 5 + hy, 5, 3, hairBase); // fringe over forehead
  rc(c, 13, 7 + hy, 4, 1, hairBase);
  tp(c, 15, 8 + hy, hairBase);
  if (lk.hairStyle === 'short') {
    tp(c, 9, 1 + hy, hairBase); tp(c, 10, 1 + hy, hairBase);
    rc(c, 5, 7 + hy, 2, 4, hairBase);
    rc(c, 6, 12 + hy, 2, 2, hairSh);
  } else if (lk.hairStyle === 'crop') {
    rc(c, 7, 3 + hy, 9, 2, hairBase);
    rc(c, 6, 6 + hy, 2, 3, hairSh);
    rc(c, 7, 10 + hy, 2, 2, hairSh);
  } else if (lk.hairStyle === 'tied') {
    // high side ponytail catching the wind
    rc(c, 5, 5 + hy, 4, 3, hairBase);
    rc(c, 3, 7 + hy, 4, 6, hairBase);
    rc(c, 2, 11 + hy, 3, 5, hairBase);
    tp(c, 2, 16 + hy, hairSh);
    rc(c, 6, 6 + hy, 2, 2, C.HotPink);
  }
  hl(c, 9, 4 + hy, 7, hairHi);
  tp(c, 15, 5 + hy, hairHi);
  rc(c, 7, 12 + hy, 2, 3, hairSh);

  // face features (profile)
  const iris = eyeColour(lk);
  const eyeRow = 9 + hy;
  if (sp.mode === 'blink') {
    hl(c, 13, eyeRow + 1, 2, OUT);
  } else {
    hl(c, 13, eyeRow, 2, OUT);
    tp(c, 13, eyeRow + 1, C.White);
    tp(c, 14, eyeRow + 1, iris);
    tp(c, 13, eyeRow + 2, iris);
    tp(c, 14, eyeRow + 2, C.InkDeep);
    tp(c, 13, eyeRow - 1, hairSh);
  }
  tp(c, 12, eyeRow + 3, C.Peach); // blush
  if (sp.mode === 'talk') rc(c, 15, 13 + hy, 1, 2, C.WoodDp);
  else hl(c, 15, 13 + hy, 1, C.WoodDp);

  // headgear profile
  if (lk.head === 'hat') {
    rc(c, 8, 1 + hy, 8, 2, lk.headCol);
    rc(c, 7, 2 + hy, 9, 3, lk.headCol);
    hl(c, 7, 4 + hy, 9, lk.headSh);
    rc(c, 4, 5 + hy, 18, 2, lk.headCol);
    hl(c, 4, 6 + hy, 18, lk.headSh);
    rc(c, 9, 3 + hy, 7, 1, C.HotPink);
    hl(c, 8, 2 + hy, 5, lighter(lk.headCol, C.Sand));
  } else if (lk.head === 'cap') {
    rc(c, 8, 1 + hy, 9, 2, lk.headCol);
    rc(c, 7, 2 + hy, 10, 3, lk.headCol);
    hl(c, 7, 2 + hy, 8, lighter(lk.headCol, C.Mist));
    rc(c, 14, 5 + hy, 7, 2, lk.headSh);
    rc(c, 15, 5 + hy, 5, 1, lk.headCol);
    tp(c, 15, 3 + hy, lk.trim);
  } else if (lk.head === 'hood') {
    const main = lk.shirt;
    const dark = lk.shirtDim;
    const light = lighter(lk.shirt, lk.trim);
    rc(c, 7, 1 + hy, 5, 3, main); tp(c, 8, 1 + hy, light);
    rc(c, 6, 2 + hy, 9, 2, main);
    rc(c, 5, 4 + hy, 4, 9, main);
    rc(c, 6, 9 + hy, 3, 4, dark);
    rc(c, 10, 2 + hy, 9, 2, main);
    tp(c, 18, 3 + hy, main);
    hl(c, 10, 3 + hy, 8, light);
    tp(c, 8, 2 + hy, C.PinkGlow);
    rc(c, 13, 16 + hy, 1, 4, C.White);
  } else if (acc === 'headphones') {
    rc(c, 9, 0 + hy, 7, 2, C.SlateLt);
    rc(c, 7, 1 + hy, 2, 3, C.SlateLt);
    rc(c, 10, 5 + hy, 3, 5, C.Slate);
    rc(c, 11, 6 + hy, 1, 3, C.NeonCyan);
  }
}

// ---------------------------------------------------------------- entry

export function drawNeoCharacter(lk: Look, dir: Dir, pose: Pose): PixelCanvas {
  const c = new PixelCanvas(NEO_CH_W, NEO_CH_H);
  const sp = specFor(pose);
  if (dir === 'front') drawFront(c, lk, sp);
  else if (dir === 'back') drawBack(c, lk, sp);
  else drawSide(c, lk, sp);
  c.outline(OUT, false);
  return c;
}
