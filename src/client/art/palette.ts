/** One curated 78-colour palette for the whole game.
 *
 *  Everything — sprites, generated foliage, UI, shader output — is quantised
 *  to these ramps. A single shared palette is the cheapest way to make
 *  hand-authored and code-generated art look like they came from the same
 *  hand, which is the difference between "cozy" and "asset flip".
 *
 *  Ramps are ordered dark → light so generators can shade by index arithmetic.
 */

export const PALETTE: readonly string[] = [
  // --- 0-31: the pastoral core. Indices are frozen; every generator and
  // shader refers to them by number, so the mood of the valley can be
  // retuned from this one table without touching a sprite.
  // 0-5  ink & mist (deep violet shadows, cool daylight haze)
  '#141126', '#231d40', '#3a3468', '#5b5b9a', '#8f97cf', '#cfd9f7',
  // 6-10 skin & wood (warm honey timber, legacy skin markers)
  '#ffd9b8', '#e7a583', '#c58e62', '#895a43', '#5a382d',
  // 11-16 greens (emerald valleys with lime sunlit tips)
  '#125a4a', '#1f7a57', '#379c68', '#63c37d', '#a2e68c', '#e2faa2',
  // 17-21 water (clear turquoise: deep, mid, shallow, bright, foam)
  '#113a6b', '#1b5f99', '#2c8fc6', '#5bcbe6', '#bdf6f2',
  // 22-27 sky & sunset (peach gold, coral, sakura, violet)
  '#fff0b0', '#ffbf70', '#ff885c', '#ff5e8a', '#8f5bdc', '#4a3684',
  // 28-31 accents (lantern glow, fire, rose red, warm white)
  '#fff2ad', '#ff9a45', '#ff5470', '#fff8f0',

  // --- 32-39: medieval. Moonlit stone with violet-blue shadows and three
  // saturated accents kept for banners, heraldry, and gilding.
  '#252347', '#3e3c6b', '#646394', '#9699c8', '#d3daf7',
  '#e24466', '#447fe4', '#ffc857',

  // --- 40-45: cyberpunk. Inky purple-blue hulls; the neon is three
  // luminous tubes meant for signage, trim and wet-street glow.
  '#0b0a24', '#181b47', '#2d3574',
  '#3ef4ff', '#ff3d9e', '#7dffc4',

  // --- 46-47: arcane. Electric violet for crystal, rune and spirit bloom.
  '#8a4dff', '#d2abff',

  // --- 48-59: skin. Three authored four-step ranges whose shadows shift
  // toward rose instead of mud: fair, tan, deep.
  '#fff0dc', '#ffd9bd', '#f0ad92', '#c5796c',
  '#ffe2bd', '#f4bd8a', '#d68e64', '#a05f47',
  '#ecb88d', '#c98a5b', '#9c603f', '#6c3c2e',

  // --- 60-77: hair. Six authored three-step ranges (shade, base, shine):
  // black, brown, auburn, blonde, ash, and dyed pink.
  '#1a1630', '#332b58', '#6e66b8',
  '#492a27', '#7d4733', '#cb8758',
  '#5f2626', '#9c3f34', '#ea7c58',
  '#b47b36', '#f1c15c', '#fff2a2',
  '#444a70', '#7b82ae', '#c6cdf0',
  '#a12f68', '#f04f96', '#ffa8d4',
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
