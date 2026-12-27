/** One curated 32-colour palette for the whole game.
 *
 *  Everything — sprites, generated foliage, UI, shader output — is quantised
 *  to these ramps. A single shared palette is the cheapest way to make
 *  hand-authored and code-generated art look like they came from the same
 *  hand, which is the difference between "cozy" and "asset flip".
 *
 *  Ramps are ordered dark → light so generators can shade by index arithmetic.
 */

export const PALETTE: readonly string[] = [
  // --- 0-31: Neo-Cozy Afterglow core. Indices are frozen so existing art,
  // UI and save-relevant colour ids still mean the same role; the hex values
  // are retuned toward jewel teals, vivid dusk pinks and deep indigo ink.
  // 0-5  ink & mist (outlines, night, fog)
  '#080b1c', '#11162e', '#202a52', '#3a4a82', '#7c91c9', '#c9d7f5',
  // 6-10 skin & wood
  '#ffd3ad', '#e29a72', '#c07a4e', '#8a4f3a', '#512c2b',
  // 11-16 greens
  '#0b3b3a', '#135c4d', '#1d8659', '#35b36a', '#7fe07a', '#d4f78b',
  // 17-21 water
  '#0a2a4d', '#0f4f7e', '#1a86b0', '#38d4d8', '#b2fff2',
  // 22-27 sky & sunset
  '#fff0b8', '#ffc172', '#ff8a5b', '#ff5c93', '#9a5cff', '#4a3f9e',
  // 28-31 accents
  '#fff7c9', '#ff7a4d', '#ff3f68', '#fffaf0',

  // --- 32-39: medieval. Violet-shadowed stone with saturated banner accents.
  '#1c1933', '#3b3558', '#5d5884', '#8884b0', '#c4c1e2',
  '#c92f57', '#2e6fe0', '#f5b84b',

  // --- 40-45: cyberpunk. Ink-blue base with electric neon strokes.
  '#070b1c', '#101c3a', '#22386a',
  '#22f4ff', '#ff3fb4', '#6bffd0',

  // --- 46-47: arcane. Electric violet and a bright bloom.
  '#8b4dff', '#d0a8ff',

  // --- 48-59: skin. Lit, base, shade, deep for fair, tan and deep tones.
  '#ffead6', '#fbd1b0', '#e3a588', '#b47163',
  '#fbd5ad', '#e8ae7f', '#c4805b', '#935547',
  '#e3a67a', '#bf7e57', '#92573c', '#63352f',

  // --- 60-77: hair. Shade, base, shine for six colour families.
  '#14162b', '#2b3158', '#606ca0',
  '#3d231c', '#6d412f', '#b57a56',
  '#57201a', '#953f2b', '#d9784c',
  '#8f5f2a', '#e0aa4f', '#ffe38c',
  '#3a405e', '#6d7696', '#b1bbd6',
  '#8f2e62', '#e04c8f', '#ff9cc9',

  // --- 78-111: Afterglow accents. Modern anime-dusk highlights, glass UI
  // tints and neon pops that sit on top of the core 78.
  '#ff7eb6', '#ffd1e3', '#aef7ff', '#39c6ff', '#7c5cff', '#c7a6ff',
  '#ffb347', '#ffe066', '#7dff9e', '#2ee6a8', '#ff5470', '#ff9a8b',
  '#f7e8ff', '#2a2358', '#3b2f7a', '#161335', '#fff4d6', '#e0a97a',
  '#f5c9a8', '#7a4b3a', '#1f6f78', '#63e6e2', '#0f9b8e', '#b8ff5c',
  '#ff4d4d', '#ffd23f', '#8d6bff', '#5b8cff', '#ff8fd8', '#d9c7ff',
  '#312b63', '#1c1840', '#ff6b9d', '#4de8ff',
];

/** Characters used in sprite string art. '.' is transparent. */
export const CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKL';

export const enum C {
  InkDeep = 0, Ink = 1, Slate = 2, SlateLt = 3, Mist = 4, Pale = 5,
  Skin = 6, SkinSh = 7, Wood = 8, WoodDk = 9, WoodDp = 10,
  ForestDp = 11, Forest = 12, GrassDk = 13, Grass = 14, GrassLt = 15, LeafLt = 16,
  WaterDp = 17, Water = 18, WaterSh = 19, WaterBr = 20, Foam = 21,
  SunGlow = 22, Amber = 23, Orange = 24, Rose = 25, Purple = 26, Dusk = 27,
  Lantern = 28, Fire = 29, Red = 30, White = 31,

  // medieval
  StoneShadow = 32, StoneDk = 33, Stone = 34, StoneLt = 35, StonePale = 36,
  Banner = 37, BannerBlue = 38, Gold = 39,

  // cyberpunk
  CyberVoid = 40, CyberSlate = 41, CyberSteel = 42,
  NeonCyan = 43, NeonMagenta = 44, NeonMint = 45,

  // fantasy
  Arcane = 46, ArcaneLt = 47,

  // skin — lit, base, shade, deep
  FairLt = 48, Fair = 49, FairSh = 50, FairDp = 51,
  TanLt = 52, Tan = 53, TanSh = 54, TanDp = 55,
  DeepLt = 56, DeepTone = 57, DeepSh = 58, DeepDp = 59,

  // hair — shade, base, shine
  HairBlackSh = 60, HairBlack = 61, HairBlackHi = 62,
  HairBrownSh = 63, HairBrown = 64, HairBrownHi = 65,
  HairAuburnSh = 66, HairAuburn = 67, HairAuburnHi = 68,
  HairBlondeSh = 69, HairBlonde = 70, HairBlondeHi = 71,
  HairAshSh = 72, HairAsh = 73, HairAshHi = 74,
  HairDyedSh = 75, HairDyed = 76, HairDyedHi = 77,

  // neo afterglow accents (78-111)
  Sakura = 78, Petal = 79, IceCyan = 80, SkyNeon = 81, UltraViolet = 82,
  Lavender = 83, Tangerine = 84, Lemon = 85, AcidMint = 86, Jade = 87,
  Coral = 88, Peach = 89, Glass = 90, Plum = 91, Grape = 92, Void = 93,
  Cream = 94, Sand = 95, SandLt = 96, Clay = 97, TealDeep = 98, Aqua = 99,
  Emerald = 100, LimeNeon = 101, RedNeon = 102, GoldLt = 103,
  VioletGlow = 104, BlueGlow = 105, PinkGlow = 106, MistViolet = 107,
  Panel = 108, PanelDeep = 109, HotPink = 110, CyanSoft = 111,
}

/** The three skin ranges, lit → deep. Index by tone, never by arithmetic
 *  across ranges: stepping from `FairDp` to `TanLt` is a hue jump, not a
 *  shade. */
export const SKIN_TONES: readonly (readonly C[])[] = [
  [C.FairLt, C.Fair, C.FairSh, C.FairDp],
  [C.TanLt, C.Tan, C.TanSh, C.TanDp],
  [C.DeepLt, C.DeepTone, C.DeepSh, C.DeepDp],
];

/** The six hair ranges, shade → shine. */
export const HAIR_TONES: readonly (readonly C[])[] = [
  [C.HairBlackSh, C.HairBlack, C.HairBlackHi],
  [C.HairBrownSh, C.HairBrown, C.HairBrownHi],
  [C.HairAuburnSh, C.HairAuburn, C.HairAuburnHi],
  [C.HairBlondeSh, C.HairBlonde, C.HairBlondeHi],
  [C.HairAshSh, C.HairAsh, C.HairAshHi],
  [C.HairDyedSh, C.HairDyed, C.HairDyedHi],
];

export interface RGB {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export const RGB_PALETTE: readonly RGB[] = PALETTE.map(hexToRgb);

/** Normalized 0..1 triple, for passing a palette colour to a shader. */
export function col01(i: C | number): [number, number, number] {
  const c = RGB_PALETTE[i];
  return [c.r / 255, c.g / 255, c.b / 255];
}

/** Maps a palette char back to its index; -1 for transparent. */
export function charToIndex(ch: string): number {
  if (ch === '.' || ch === ' ') return -1;
  return CHARS.indexOf(ch);
}
