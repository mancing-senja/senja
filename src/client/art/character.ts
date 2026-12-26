/** The characters.
 *
 *  One authored body per facing, then everything that makes a person look
 *  like a *different* person — hair, headwear, outfit, skin, colours — is
 *  applied on top in code. That way twelve distinct villagers cost one
 *  sprite of authoring each direction rather than thirty-six, and adding a
 *  thirteenth is a row of data.
 *
 *  Animation, and the rule behind all of it: a character standing
 *  perfectly rigid is the thing that makes a world look switched off.
 *
 *  Walk is four frames — legs, a one-pixel torso bob, and arms swinging
 *  opposite the legs. Arms held rigid at the sides are the clearest tell
 *  that a sprite is a paper doll being slid across the ground, and one
 *  pixel of counter-swing is enough to read at sixteen pixels wide.
 *
 *  Idle breathes on a slow two-frame cycle and blinks every few seconds.
 *  Working swings a tool on two beats. Talking nods, faster than the
 *  breath so the two never look like the same animation. */

import { PixelCanvas, TRANSPARENT } from './canvas';
import { C, HAIR_TONES, SKIN_TONES } from './palette';
import type { GarmentId } from './garment';

export const CH_W = 16;
export const CH_H = 24;

/** Marker colours in the authored art, swapped per look at bake time. */
const M_HAT = C.Amber;      // 'n'
const M_HAT_SH = C.Wood;    // '8'
const M_SKIN = C.Skin;      // '6'
const M_SKIN_SH = C.SkinSh; // '7'
const M_HAIR = C.WoodDk;    // '9'
const M_SHIRT = C.WaterSh;  // 'j'
const M_SHIRT_DIM = C.Water;// 'i'
const M_TRIM = C.White;     // 'v' — collar
const M_PANTS = C.Slate;    // '2'
const M_BOOT = C.WoodDp;    // 'a'

/** Rows 19..22 are the leg block that the walk cycle swaps out. */
const LEGS_TOP = 19;
/** Rows of the face, used to place eyes and the blink. */
const EYE_ROW = 9;

const FRONT = [
  '................',
  '.....888888.....',
  '....nnnnnnnn....',
  '....nnnnnnnn....',
  '...n88nnnn88n...',
  '.nnnnnnnnnnnnnn.',
  '.88888888888888.',
  '...9966666699...',
  '...9666666669...',
  '...9606666069...',
  '...9666666669...',
  '....66666666....',
  '......7777......',
  '...jjjjjjjjjj...',
  '..jjjvvvvvvjjj..',
  '..6jjjjjjjjjj6..',
  '..6jjjjjjjjjj6..',
  '..6iiiiiiiiii6..',
  '...aaaaaaaaaa...',
  '....22222222....',
  '....222..222....',
  '....222..222....',
  '....aaa..aaa....',
  '................',
];

const BACK = [
  '................',
  '.....888888.....',
  '....nnnnnnnn....',
  '....nnnnnnnn....',
  '...n88nnnn88n...',
  '.nnnnnnnnnnnnnn.',
  '.88888888888888.',
  '...9999999999...',
  '...9999999999...',
  '...9999999999...',
  '...9999999999...',
  '....99999999....',
  '......7777......',
  '...jjjjjjjjjj...',
  '...jjjjjjjjjj...',
  '..6jjjjjjjjjj6..',
  '..6jjjjjjjjjj6..',
  '..6iiiiiiiiii6..',
  '...aaaaaaaaaa...',
  '....22222222....',
  '....222..222....',
  '....222..222....',
  '....aaa..aaa....',
  '................',
];

const SIDE = [
  '................',
  '....888888......',
  '...nnnnnnnn.....',
  '...nnnnnnnn.....',
  '..n88nnnn88.....',
  '.nnnnnnnnnnnn...',
  '.888888888888...',
  '...99666666.....',
  '...99606666.....',
  '...996666666....',
  '...99666666.....',
  '....777777......',
  '......7777......',
  '....jjjjjjjj....',
  '....jjvvvvjj....',
  '....jjjjjjjj6...',
  '....jjjjjjjj6...',
  '....iiiiiiii....',
  '....aaaaaaaa....',
  '....22222222....',
  '....222..222....',
  '....222..222....',
  '....aaa..aaa....',
  '................',
];

const LEGS_FRONT = [
  ['....22222222....', '....222..222....', '....222..222....', '....aaa..aaa....'],
  ['.....2222222....', '.....222.222....', '.....222.222....', '.....aa..aaa....'],
  ['....22222222....', '....222..222....', '....222..222....', '....aaa..aaa....'],
  ['....2222222.....', '....222.222.....', '....222.222.....', '....aaa..aa.....'],
];

const LEGS_SIDE = [
  ['....22222222....', '....222..222....', '....222..222....', '....aaa..aaa....'],
  ['...222222222....', '...22...2222....', '...22....222....', '...aa....aaa....'],
  ['....22222222....', '....22222222....', '....222222......', '....aaaaaa......'],
  ['....22222222....', '....2222..22....', '....222....2....', '....aaa...aa....'],
];

/** A skirt, derived from the trouser frames rather than drawn beside them.
 *
 *  Deriving keeps the two in step: the trousers already carry the walk cycle's
 *  leg positions for all four phases, and a hand-drawn skirt set would have to
 *  be corrected every time one of those changed. So the hem is a flared row
 *  laid over the top, and the legs below it are the trouser shapes in skin.
 *
 *  This is what "gender" can actually mean on a sixteen-pixel sprite. There is
 *  no face to change and no figure to reshape — the readable difference is the
 *  silhouette below the waist, and hair and clothing carry the rest. Offering
 *  the pieces beats offering a flag that quietly picks them for you. */
function skirtFrom(legs: readonly string[][]): string[][] {
  return legs.map((frame) => {
    const [, a, b, boots] = frame;
    // Flared one pixel past the hips on each side, in the trouser colour, so
    // the skirt reads as its own garment rather than as shorts.
    const hem = '...2222222222...';
    const skin = (row: string): string => row.replace(/2/g, '6');
    return [hem, skin(a), skin(b), boots];
  });
}

const SKIRT_FRONT = skirtFrom(LEGS_FRONT);
const SKIRT_SIDE = skirtFrom(LEGS_SIDE);

export type Pose =
  | 'idle' | 'idle2' | 'blink'
  | 'walk0' | 'walk1' | 'walk2' | 'walk3'
  | 'hold' | 'pull'
  | 'tend0' | 'tend1'
  | 'talk';

export const POSES: Pose[] = [
  'idle', 'idle2', 'blink', 'walk0', 'walk1', 'walk2', 'walk3', 'hold', 'pull',
  'tend0', 'tend1', 'talk',
];

export type Dir = 'front' | 'back' | 'side';

// ---------------------------------------------------------------- looks

export type HeadGear = 'hat' | 'hood' | 'cap' | 'bare';
export type HairStyle = 'short' | 'bob' | 'tied' | 'crop';
export type Outfit = 'shirt' | 'jacket' | 'hoodie' | 'tunic';
export type Lower = 'celana' | 'rok';

export interface Look {
  id: string;
  /** Lit, base, shade, deep. Four, because two cannot describe a face. */
  skinLt: number;
  skin: number;
  skinSh: number;
  skinDp: number;
  hair: number;
  hairSh: number;
  /** The highlight band across the crown. */
  hairHi: number;
  hairStyle: HairStyle;
  head: HeadGear;
  headCol: number;
  headSh: number;
  /** Trousers or a skirt. The one silhouette choice the world sprite is big
   *  enough to show. */
  lower: Lower;
  outfit: Outfit;
  /** What the portrait dresses them in. The world sprite is sixteen pixels
   *  wide and cannot tell a cardigan from a coat, so it keeps `outfit`. */
  garment: GarmentId;
  shirt: number;
  shirtDim: number;
  trim: number;
  pants: number;
  boot: number;
}

/** Skin now comes from the palette's own skin ranges rather than from the
 *  wood ramp it used to share. Sharing that ramp meant the darker two thirds
 *  of the cast were drawn in plank brown and every shadow on every face ran
 *  toward mud — wood gets darker, skin gets *redder*. */
const SKINS: readonly (readonly C[])[] = SKIN_TONES;

/** Three tones each, and the third is the point: hair is read by its
 *  highlight band, and two tones cannot draw one. The old table had black
 *  hair as [InkDeep, Ink] — a near-black that takes no highlight at all and
 *  reads as a hole cut out of the head. */
const HAIRS: readonly (readonly C[])[] = HAIR_TONES;

/** Twelve looks, in modern casual clothes.
 *
 *  The cast used to be dressed for a costume drama — saturated red shirts,
 *  banner-blue tabards, neon cyan. Against the reference sheets that is the
 *  loudest thing wrong with it: those characters wear hoodies, sweaters,
 *  jackets, skirts and trainers, in tones a step or two off grey. Nobody
 *  who just got home from work is wearing a primary colour.
 *
 *  So: muted, low-saturation, and hoodie-forward. The saturated end of the
 *  palette is still there — it is just reserved for one accent per person
 *  rather than for whole garments.
 *
 *  Still deliberately spread across skin, hair, headwear and outfit so two
 *  villagers on screen never read as recolours of each other. Index doubles
 *  as the network "hue", so remote players show up wearing the right thing. */
export const LOOKS: Look[] = [
  // Black hoodie, khaki cargos, white trainers.
  look('petani', 0, 0, 'short', 'cap', C.WoodDk, C.WoodDp, 'hoodie', 'flannel', C.Ink, C.InkDeep, C.Wood, C.Pale),
  look('nelayan', 1, 2, 'crop', 'cap', C.Slate, C.InkDeep, 'jacket', 'overshirt', C.Forest, C.ForestDp, C.Ink, C.Pale),
  // Cream sweater over a dark skirt.
  look('pedagang', 0, 3, 'tied', 'bare', 0, 0, 'hoodie', 'knit', C.SunGlow, C.Amber, C.Slate, C.InkDeep, 'rok'),
  look('pemuda', 2, 1, 'short', 'hood', C.Slate, C.Ink, 'hoodie', 'hoodie', C.SlateLt, C.Slate, C.InkDeep, C.Ink),
  // Purple hoodie, cream skirt.
  look('gadis', 0, 4, 'bob', 'bare', 0, 0, 'hoodie', 'cardigan', C.Purple, C.Dusk, C.SunGlow, C.Pale, 'rok'),
  look('tetua', 1, 3, 'crop', 'bare', 0, 0, 'jacket', 'trench', C.Mist, C.Slate, C.WoodDk, C.WoodDp),
  look('kurir', 2, 1, 'crop', 'cap', C.WoodDk, C.WoodDp, 'jacket', 'varsity', C.Wood, C.WoodDk, C.Ink, C.Pale),
  look('penjaga', 0, 3, 'short', 'cap', C.Slate, C.Ink, 'jacket', 'puffer', C.WaterDp, C.Ink, C.Slate, C.InkDeep),
  // Green jacket over a pale hoodie.
  look('peramu', 1, 0, 'bob', 'hood', C.Forest, C.ForestDp, 'hoodie', 'cardigan', C.GrassDk, C.Forest, C.Ink, C.Pale),
  look('anak', 0, 2, 'short', 'bare', 0, 0, 'hoodie', 'knit', C.Pale, C.Mist, C.WaterDp, C.Pale),
  look('perantau', 2, 4, 'tied', 'hat', C.WoodDk, C.WoodDp, 'jacket', 'batik', C.Dusk, C.InkDeep, C.WoodDk, C.WoodDp),
  look('teknisi', 1, 1, 'crop', 'cap', C.CyberSlate, C.CyberVoid, 'hoodie', 'puffer', C.CyberSteel, C.CyberSlate, C.InkDeep, C.Slate),
];

function look(
  id: string, skinI: number, hairI: number, hairStyle: HairStyle,
  head: HeadGear, headCol: number, headSh: number,
  outfit: Outfit, garment: GarmentId, shirt: number, shirtDim: number,
  pants: number, boot: number, lower: Lower = 'celana',
): Look {
  const [skinLt, skin, skinSh, skinDp] = SKINS[skinI];
  const [hairSh, hair, hairHi] = HAIRS[hairI];
  return {
    id, skinLt, skin, skinSh, skinDp,
    hair, hairSh, hairHi, hairStyle, head, headCol, headSh,
    lower,
    outfit, garment, shirt, shirtDim,
    trim: C.White,
    pants, boot,
  };
}

export const LOOK_COUNT = LOOKS.length;

// ---------------------------------------------------------------- assembly

function base(dir: Dir): string[] {
  return dir === 'front' ? FRONT : dir === 'back' ? BACK : SIDE;
}

/** Replaces the straw hat with whatever this character actually wears. */
function applyHead(c: PixelCanvas, dir: Dir, lk: Look): void {
  if (lk.head === 'hat') {
    // Only the hat block carries these markers; swapping globally would
    // also catch a custom shirt or trousers that happens to use Wood/Amber.
    for (let y = 0; y <= 8; y++) {
      for (let x = 0; x < CH_W; x++) {
        const v = c.get(x, y);
        if (v === M_HAT) c.set(x, y, lk.headCol);
        else if (v === M_HAT_SH) c.set(x, y, lk.headSh);
      }
    }
    return;
  }

  // Strip the authored hat entirely, then rebuild.
  for (let y = 0; y <= 6; y++) {
    for (let x = 0; x < CH_W; x++) {
      const v = c.get(x, y);
      if (v === M_HAT || v === M_HAT_SH) c.set(x, y, TRANSPARENT);
    }
  }

  const wide = dir === 'side' ? [3, 12] : [3, 12];

  if (lk.head === 'bare') {
    // A skull of hair sitting on top of the head.
    for (let y = 4; y <= 6; y++) {
      for (let x = wide[0]; x <= wide[1]; x++) {
        const edge = y === 4 && (x <= wide[0] + 1 || x >= wide[1] - 1);
        if (edge) continue;
        c.set(x, y, y === 4 ? lk.hair : lk.hair);
      }
    }
    c.hline(wide[0] + 1, 3, wide[1] - wide[0] - 1, lk.hair);
    c.hline(wide[0] + 2, 3, 3, lk.hairSh);
    return;
  }

  if (lk.head === 'cap') {
    for (let y = 3; y <= 5; y++) {
      for (let x = wide[0] + 1; x <= wide[1] - 1; x++) c.set(x, y, lk.headCol);
    }
    c.hline(wide[0] + 1, 3, wide[1] - wide[0] - 1, lk.headCol);
    c.hline(wide[0], 6, wide[1] - wide[0] + 1, lk.headSh);
    // Peak, forward only.
    if (dir === 'front') c.hline(4, 7, 8, lk.headSh);
    else if (dir === 'side') c.hline(6, 7, 7, lk.headSh);
    return;
  }

  // Hood: sits back off the face and wraps the neck.
  for (let y = 3; y <= 7; y++) {
    for (let x = 2; x <= 13; x++) {
      const inFace = dir !== 'back' && y >= 6 && x >= 4 && x <= 11;
      if (inFace) continue;
      c.set(x, y, y <= 4 ? lk.headSh : lk.headCol);
    }
  }
  c.set(2, 8, lk.headCol);
  c.set(13, 8, lk.headCol);
  c.set(2, 9, lk.headSh);
  c.set(13, 9, lk.headSh);
}

/** Hair that shows below the headwear, and the silhouette that gives each
 *  character their shape from behind. */
function applyHair(c: PixelCanvas, dir: Dir, lk: Look): void {
  if (lk.head === 'hood') return; // nothing shows under a hood

  const sh = lk.hairSh;
  // One lit strand wherever hair is actually exposed: the highlight band is
  // the single cue that separates hair from a cloth cap at this size.
  const lit = (x: number, y: number): void => {
    if (c.get(x, y) === lk.hair) c.set(x, y, lk.hairHi);
  };

  switch (lk.hairStyle) {
    case 'bob': {
      // Chin-length bob with a flipped tip: frames the jaw, full at the back.
      for (let y = 7; y <= 12; y++) {
        c.set(3, y, y >= 11 ? sh : lk.hair);
        c.set(12, y, sh);
      }
      c.set(2, 12, lk.hair);
      c.set(3, 13, sh);
      c.set(13, 12, sh);
      c.set(12, 13, sh);
      if (dir === 'back') {
        for (let y = 8; y <= 12; y++) {
          for (let x = 4; x <= 11; x++) c.set(x, y, y >= 11 ? sh : lk.hair);
        }
        c.set(3, 11, lk.hair);
        c.set(12, 11, sh);
        c.set(4, 13, sh);
        c.set(11, 13, sh);
      }
      lit(3, 8);
      lit(4, 8);
      break;
    }
    case 'tied': {
      // A tail falling behind the shoulder, with its tie where it gathers.
      const gather = dir === 'side' ? 3 : 13;
      const dirOut = dir === 'side' ? -1 : 1;
      for (let y = 8; y <= 14; y++) {
        c.set(gather, y, lk.hair);
        c.set(gather + dirOut, y + 1, sh);
      }
      c.set(gather, 8, C.Rose);
      if (dir === 'back') {
        for (let y = 9; y <= 12; y++) {
          for (let x = 4; x <= 11; x++) c.set(x, y, y >= 11 ? sh : lk.hair);
        }
      }
      for (let y = 7; y <= 9; y++) {
        c.set(3, y, y === 9 ? sh : lk.hair);
        c.set(12, y, sh);
      }
      lit(3, 8);
      lit(gather, 10);
      break;
    }
    case 'crop': {
      // Close cut: a clean rim above the ears and a short back.
      for (let y = 7; y <= 9; y++) {
        c.set(3, y, y === 9 ? sh : lk.hair);
        c.set(12, y, sh);
      }
      if (dir === 'back') {
        for (let y = 7; y <= 10; y++) {
          for (let x = 4; x <= 11; x++) c.set(x, y, y === 10 ? sh : lk.hair);
        }
      }
      lit(3, 7);
      break;
    }
    default: {
      // Short and tousled: a notched fringe over the brow plus short
      // sideburns. The previous default here drew long hair down to the
      // shoulders, which turned every short-haired character into the same
      // curtain as the tied/bob styles.
      if (dir === 'back') {
        for (let y = 8; y <= 11; y++) {
          for (let x = 5; x <= 10; x++) c.set(x, y, y === 11 ? sh : lk.hair);
        }
        c.set(4, 9, lk.hair);
        c.set(11, 9, sh);
      } else {
        c.set(4, 7, lk.hair);
        c.set(5, 7, lk.hair);
        c.set(6, 7, sh);
        c.set(7, 7, lk.hair);
        c.set(9, 7, lk.hair);
        c.set(10, 7, sh);
        c.set(11, 7, sh);
        for (let y = 8; y <= 9; y++) {
          c.set(3, y, lk.hair);
          c.set(12, y, sh);
        }
        c.set(3, 10, sh);
      }
      lit(4, 8);
      lit(6, 7);
      break;
    }
  }

  // Crown highlight: broken, not a full headband. Under a hat or cap the
  // crown is covered, so only the exposed locks receive it.
  if (lk.head === 'bare') {
    if (dir === 'back') {
      lit(5, 5); lit(6, 5); lit(8, 4); lit(9, 5);
    } else if (dir === 'front') {
      lit(5, 5); lit(6, 4); lit(9, 5); lit(10, 5);
    } else {
      lit(6, 4); lit(7, 4); lit(8, 5);
    }
  }
}

function applyOutfit(c: PixelCanvas, dir: Dir, lk: Look): void {
  // Sleeves. The base art left the arm bare; hoodies, jackets and tunics
  // cover it to the wrist so only the hand shows, while a plain shirt keeps
  // a short sleeve. This is the difference between "person in a dark jacket"
  // and "paper doll with two tan sticks at its sides".
  const long = lk.outfit !== 'shirt';
  if (dir === 'side') {
    c.set(12, 13, lk.shirt);
    c.set(12, 14, lk.shirt);
    if (long) {
      c.set(12, 15, lk.shirtDim);
      c.set(12, 16, lk.skin);
    } else {
      c.set(12, 15, lk.skin);
      c.set(12, 16, lk.skinSh);
    }
  } else {
    for (const armX of [2, 13]) {
      c.set(armX, 15, lk.shirt);
      c.set(armX, 16, long ? lk.shirtDim : lk.skin);
      if (long) c.set(armX, 17, lk.skin);
    }
  }

  // The base art's six-pixel trim bar across row 14 read as a white stripe
  // painted on every chest. Narrow it to a collar point, then let each
  // garment put its own detail there.
  for (const x of [5, 6, 9, 10]) c.set(x, 14, lk.shirt);
  switch (lk.outfit) {
    case 'jacket': {
      // An open front with a zip line and darker lapels below the collar.
      for (let y = 14; y <= 17; y++) {
        c.set(7, y, lk.shirtDim);
        c.set(8, y, lk.trim);
      }
      if (dir !== 'back') {
        c.set(6, 14, lk.shirtDim);
        c.set(9, 14, lk.shirtDim);
      }
      break;
    }
    case 'hoodie': {
      // A bunched hood behind the neck and a pocket seam.
      for (let x = 4; x <= 11; x++) c.set(x, 12, lk.shirtDim);
      c.set(3, 13, lk.shirtDim);
      c.set(12, 13, lk.shirtDim);
      for (let x = 5; x <= 10; x++) c.set(x, 17, lk.shirtDim);
      break;
    }
    case 'tunic': {
      // Longer hem plus a belt, which also shortens the visible legs.
      for (let x = 3; x <= 12; x++) {
        c.set(x, 18, lk.shirt);
        c.set(x, 19, lk.shirtDim);
      }
      for (let x = 4; x <= 11; x++) c.set(x, 17, C.WoodDp);
      c.set(8, 17, C.Gold);
      break;
    }
    default:
      // Plain shirt: a short placket under the two-pixel collar.
      c.set(7, 15, lk.shirtDim);
      c.set(8, 15, lk.shirtDim);
      break;
  }
}

/** Lifts the arm on the side the rod is held. */
function raiseArm(c: PixelCanvas, dir: Dir, pull: boolean, lk: Look): void {
  const lift = pull ? 4 : 3;
  const armX = dir === 'side' ? 12 : 13;
  const from = 15;
  const to = dir === 'side' ? 16 : 17;
  for (let y = from; y <= to; y++) c.set(armX, y, TRANSPARENT);
  const y0 = from - lift;
  const long = lk.outfit !== 'shirt';
  c.set(armX, y0, lk.skin);
  c.set(armX, y0 + 1, long ? lk.shirt : lk.skin);
  c.set(armX, y0 + 2, long ? lk.shirtDim : lk.skinSh);
  if (dir !== 'side') c.set(armX - 1, y0, lk.skinSh);
}

/** Arms swing when the legs do.
 *
 *  The walk cycle used to move nothing but the legs and the torso's
 *  one-pixel bob, and arms held rigid at the sides is the single clearest
 *  tell that a sprite is a paper doll being slid across the ground. Real
 *  gait swings the arms *opposite* the legs, and even one pixel of that is
 *  enough to read at sixteen pixels wide.
 *
 *  `phase` is -1, 0 or +1 — the leading arm's direction on this frame. */
function walkArms(c: PixelCanvas, dir: Dir, phase: number, lk: Look): void {
  if (phase === 0) return;
  const long = lk.outfit !== 'shirt';

  if (dir === 'side') {
    // Seen from the side the swing is horizontal: the visible arm travels
    // in front of the body and back behind it.
    const from = 12;
    const to = from + phase;
    for (let y = 14; y <= 16; y++) c.set(from, y, TRANSPARENT);
    c.set(to, 14, lk.shirt);
    c.set(to, 15, long ? lk.shirtDim : lk.skin);
    c.set(to, 16, lk.skin);
    // The shoulder stays put, so a pixel of sleeve bridges the gap.
    if (phase > 0) c.set(from, 13, lk.shirt);
    return;
  }

  // Face on, the swing reads as the hands rising and falling — and they
  // have to move in opposite directions, or it is a shrug, not a walk.
  const cols: Array<[number, number]> = [[2, phase], [13, -phase]];
  for (const [x, d] of cols) {
    for (let y = 15; y <= 17; y++) c.set(x, y, TRANSPARENT);
    if (long) {
      c.set(x, 15 + d, lk.shirt);
      c.set(x, 16 + d, lk.shirtDim);
      c.set(x, 17 + d, lk.skin);
    } else {
      c.set(x, 15 + d, lk.shirt);
      c.set(x, 16 + d, lk.skin);
      c.set(x, 17 + d, lk.skinSh);
    }
  }
}

/** A slow nod, for someone in the middle of saying something.
 *
 *  A villager who talks without moving reads as a vending machine. One
 *  pixel of head dip on a two-beat cycle is all it takes, and it costs two
 *  poses rather than a rig. */
function nod(c: PixelCanvas, dir: Dir, down: boolean): void {
  if (!down) return;
  // Everything above the collar drops a row. Copied top-down so a pixel is
  // never read after it has already been overwritten.
  for (let y = 12; y >= 0; y--) {
    for (let x = 0; x < CH_W; x++) {
      c.set(x, y + 1, c.get(x, y));
    }
  }
  for (let x = 0; x < CH_W; x++) c.set(x, 0, TRANSPARENT);
  void dir;
}

/** Both arms reach down and forward, and a tool shaft goes with them. The
 *  down-stroke pushes the hands lower and tilts the shaft — that swing is
 *  what turns "standing near a plot" into "working on it". */
function workArms(c: PixelCanvas, dir: Dir, down: boolean, lk: Look): void {
  const drop = down ? 3 : 1;
  const arms = dir === 'side' ? [12] : [2, 13];

  const long = lk.outfit !== 'shirt';
  for (const armX of arms) {
    // Clear the arm where it hangs in the base sprite.
    for (let y = 15; y <= 17; y++) c.set(armX, y, TRANSPARENT);
    c.set(armX, 15 + drop, long ? lk.shirt : lk.skin);
    c.set(armX, 16 + drop, long ? lk.shirtDim : lk.skin);
    c.set(armX, 17 + drop, long ? lk.skin : lk.skinSh);
  }

  // The tool: a shaft from the hands down to the soil, angled further over
  // on the down-stroke.
  const handX = dir === 'side' ? 12 : 13;
  const tilt = down ? 2 : 1;
  for (let k = 0; k < 5; k++) {
    c.set(handX + tilt + k, 17 + drop + k, C.WoodDk);
  }
  // Head of the tool.
  c.set(handX + tilt + 5, 22 + drop, C.Slate);
  c.set(handX + tilt + 4, 22 + drop, C.SlateLt);
}

/** Closes the eyes for one frame. Cheap, and the single most effective
 *  sign of life a standing character can give. */
function closeEyes(c: PixelCanvas, dir: Dir, lk: Look): void {
  if (dir === 'back') return;
  const cols = dir === 'side' ? [6] : [5, 10];
  for (const x of cols) {
    c.set(x, EYE_ROW, lk.skinSh);
    c.set(x, EYE_ROW - 1, lk.skin);
  }
}

function poseCanvas(dir: Dir, pose: Pose, lk: Look): PixelCanvas {
  const rows = base(dir);
  const skirt = lk.lower === 'rok';
  const legs = dir === 'side'
    ? (skirt ? SKIRT_SIDE : LEGS_SIDE)
    : (skirt ? SKIRT_FRONT : LEGS_FRONT);

  let legFrame = 0;
  let bob = 0;
  // Which way the leading arm is swinging. Zero on the contact frames,
  // where the legs are together and the arms pass the body.
  let swing = 0;
  switch (pose) {
    case 'walk0': legFrame = 0; bob = 0; swing = 0; break;
    case 'walk1': legFrame = 1; bob = -1; swing = 1; break;
    case 'walk2': legFrame = 2; bob = 0; swing = 0; break;
    case 'walk3': legFrame = 3; bob = -1; swing = -1; break;
    case 'talk': legFrame = 0; bob = 0; break;
    // The breath: the torso settles one pixel. Nothing else moves.
    case 'idle2': legFrame = 0; bob = 1; break;
    // Working: the whole torso drops as they bend to the ground and comes
    // back up. Two frames is enough — the arms do the rest.
    case 'tend0': legFrame = 0; bob = 1; break;
    case 'tend1': legFrame = 0; bob = 3; break;
    default: legFrame = 0; bob = 0;
  }

  const c = new PixelCanvas(CH_W, CH_H);

  for (let y = 0; y < LEGS_TOP; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      c.stamp(x, y + bob, [ch]);
    }
  }
  const legRows = legs[legFrame];
  for (let i = 0; i < legRows.length; i++) c.stamp(0, LEGS_TOP + i, [legRows[i]]);

  // Recolour the base art's marker pixels now, while only the base exists.
  // One pass over each pixel's original value: chaining replace() calls let
  // a colour written by one swap be mistaken for another marker (boot WoodDp
  // is 10, the boot marker; hair WoodDk is 9, the hair marker). That bug
  // turned a brown cap into hair with a pale boot-coloured band and could
  // repaint custom shirts whose colours shared a marker index. Draw passes
  // below use final palette indices directly.
  const swap = new Map<number, number>([
    [M_HAIR, lk.hair],
    [M_SHIRT, lk.shirt],
    [M_SHIRT_DIM, lk.shirtDim],
    [M_TRIM, lk.trim],
    [M_PANTS, lk.pants],
    [M_BOOT, lk.boot],
    [M_SKIN, lk.skin],
    [M_SKIN_SH, lk.skinSh],
  ]);
  for (let i = 0; i < c.px.length; i++) {
    const to = swap.get(c.px[i]);
    if (to !== undefined) c.px[i] = to;
  }

  // Dress before the pose-specific edits, so those edits can use the look's
  // own colours.
  applyHead(c, dir, lk);
  applyHair(c, dir, lk);
  applyOutfit(c, dir, lk);

  // Sneaker soles. One pale row turns the pair of dark stubs into trainers;
  // with a pale shoe the contrast is flipped so the sole still reads. Only
  // for trousers: the skirt frames spend their last row on the shoe itself
  // (one row tall), so repainting it as a sole would erase the shoe.
  if (lk.lower !== 'rok') {
    const sole = lk.boot === C.Pale ? C.Slate : C.Pale;
    for (let x = 0; x < CH_W; x++) {
      if (c.get(x, 22) === lk.boot) c.set(x, 22, sole);
    }
  }

  if (swing !== 0) walkArms(c, dir, swing, lk);
  if (pose === 'hold' || pose === 'pull') raiseArm(c, dir, pose === 'pull', lk);
  if (pose === 'tend0' || pose === 'tend1') workArms(c, dir, pose === 'tend1', lk);
  if (pose === 'blink') closeEyes(c, dir, lk);
  if (pose === 'talk') nod(c, dir, true);

  c.outline(C.InkDeep, false);
  return c;
}

export interface CharFrame {
  dir: Dir;
  pose: Pose;
  look: number;
  canvas: PixelCanvas;
}

export function buildCharacterFrames(): CharFrame[] {
  return framesForLooks(LOOKS);
}

/** Frames for an arbitrary set of looks, numbered from `first`.
 *
 *  Split out from `buildCharacterFrames` so a custom appearance can be baked
 *  without being a preset. The presets keep indices 0..LOOKS.length-1 and
 *  custom characters take slots above that, which is what lets an existing
 *  saved `hue` keep meaning the same person after this landed. */
export function framesForLooks(looks: readonly Look[], first = 0): CharFrame[] {
  const out: CharFrame[] = [];
  const dirs: Dir[] = ['front', 'back', 'side'];
  for (let i = 0; i < looks.length; i++) {
    for (const dir of dirs) {
      for (const pose of POSES) {
        out.push({ dir, pose, look: first + i, canvas: poseCanvas(dir, pose, looks[i]) });
      }
    }
  }
  return out;
}

export function charKey(look: number, dir: Dir, pose: Pose): string {
  return `ch_${look % LOOK_COUNT}_${dir}_${pose}`;
}

/** Swatch used by the community board and the roster. */
export function lookColour(i: number): number {
  return LOOKS[i % LOOK_COUNT].shirt;
}
