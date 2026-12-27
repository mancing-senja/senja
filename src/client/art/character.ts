/** The characters.
 *
 *  Twelve authored looks and one shared contract. A `Look` describes a
 *  person as colours and a handful of silhouette choices; the layered chibi
 *  renderer in `actor.ts` turns that record into a 32x48 sprite for every
 *  facing and pose, and the portrait generator uses the same record so the
 *  face in a conversation always matches the figure in the field.
 *
 *  Walk is four frames: legs alternate, the upper body bobs one pixel, and
 *  the arms counter-swing. Idle breathes on a slow two-frame cycle and blinks
 *  every few seconds; working swings a tool on two beats; talking nods.
 *
 *  Index doubles as the network hue, so remote players keep the same person
 *  across clients. Custom appearances take slots above the presets. */

import type { PixelCanvas } from './canvas';
import { C, HAIR_TONES, SKIN_TONES } from './palette';
import type { GarmentId } from './garment';
import { renderActor } from './actor';

export const CH_W = 32;
export const CH_H = 48;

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
  /** Trousers or a skirt: the silhouette choice the actor and portrait
   *  both show. */
  lower: Lower;
  outfit: Outfit;
  /** The detailed garment (cardigan, puffer, trench, ...). The actor uses
   *  it for folds and trims; the portrait dresses them in it directly. */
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

function poseCanvas(dir: Dir, pose: Pose, lk: Look): PixelCanvas {
  // The layered chibi renderer lives in actor.ts; character.ts keeps the
  // look table, the custom-character contract, and the frame keys.
  return renderActor(lk, dir, pose);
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
  // No modulo here. Custom appearances are baked at slot LOOK_COUNT (12)
  // and read back from the same key; folding 12 to 0 let a custom avatar
  // overwrite preset 0, which dressed Pak Umar in the player's own look.
  // Remote hues are already clamped to the preset table on the wire.
  return `ch_${look}_${dir}_${pose}`;
}

/** Swatch used by the community board and the roster. */
export function lookColour(i: number): number {
  return LOOKS[i % LOOK_COUNT].shirt;
}
