/** Neo-Cozy Afterglow surface tiles.
 *
 *  The old ground was built from per-pixel noise, which reads as gravel at
 *  1x and as visual static at 4x. This set keeps the same 16x16 grid and
 *  tileable seams, but paints in bigger, calmer clusters: emerald lawns with
 *  grouped blades and tiny flowers, terracotta paths, honey-teak planks,
 *  lavender stone slabs, wet indigo neon streets and bioluminescent grove
 *  loam. Everything stays inside the shared palette by construction. */

import { BAYER4, PixelCanvas, Rng, tileNoise, valueNoise } from './canvas';
import { C } from './palette';

function wrapSet(c: PixelCanvas, x: number, y: number, col: number): void {
  c.set(((x % 16) + 16) % 16, ((y % 16) + 16) % 16, col);
}

function bayer(x: number, y: number): number {
  return BAYER4[(y & 3) * 4 + (x & 3)] / 16;
}

/** Two-tone ordered transition; `t` 0 picks a, 1 picks b. */
function blendPixel(a: number, b: number, t: number, x: number, y: number): number {
  return t > bayer(x, y) ? b : a;
}

// ---------------------------------------------------------------- grass

export function makeNeoGrassTile(seed: number, tone: 0 | 1 | 2): PixelCanvas {
  const rng = new Rng(seed * 5381 + 17 + tone * 977);
  const c = new PixelCanvas(16, 16);
  const shift = (tone - 1) * 0.075;

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      // Two tileable octaves: broad sunlit patches plus smaller clump
      // variation. Soft Bayer edges keep the patches painterly instead of
      // contour-mapped.
      const broad = tileNoise(x, y, 16, 0.125, 61 + seed * 17);
      const fine = tileNoise(x, y, 16, 0.31, 113 + seed * 29);
      const v = broad * 0.74 + fine * 0.26 + shift;
      let col: number;
      if (v < 0.34) col = C.Forest;
      else if (v < 0.43) col = blendPixel(C.Forest, C.GrassDk, (v - 0.34) / 0.09, x, y);
      else if (v < 0.58) col = C.GrassDk;
      else if (v < 0.69) col = blendPixel(C.GrassDk, C.Grass, (v - 0.58) / 0.11, x, y);
      else if (tone === 2 && v > 0.78) col = blendPixel(C.Grass, C.GrassLt, (v - 0.78) / 0.14, x, y);
      else col = C.Grass;
      c.set(x, y, col);
    }
  }

  // Grouped blade tufts. Each tuft is a little 3-5 pixel sprout rather than
  // a single speck, so the field reads as grass at 4x zoom.
  const tufts = tone === 0 ? rng.int(3, 4) : tone === 1 ? rng.int(5, 6) : rng.int(7, 8);
  for (let i = 0; i < tufts; i++) {
    const x = rng.int(0, 15);
    const y = rng.int(2, 15);
    const tall = rng.chance(0.45) ? 2 : 1;
    wrapSet(c, x, y, C.Grass);
    wrapSet(c, x, y - 1, C.GrassLt);
    if (tall === 2) wrapSet(c, x, y - 2, C.GrassLt);
    wrapSet(c, x - 1, y, C.GrassDk);
    wrapSet(c, x + 1, y, C.Grass);
    if (rng.chance(0.5)) wrapSet(c, x + 2, y - 1, C.GrassDk);
    if (rng.chance(0.35)) wrapSet(c, x - 1, y - 1, C.Grass);
  }

  // A few dew pixels and tiny wildflowers only on the sunniest tone; too
  // many turns a calm lawn into confetti.
  if (tone === 2) {
    if (rng.chance(0.55)) {
      const fx = rng.int(2, 13);
      const fy = rng.int(2, 13);
      wrapSet(c, fx, fy, rng.chance(0.5) ? C.White : C.Lemon);
      if (rng.chance(0.6)) wrapSet(c, fx + 1, fy, C.Petal);
      wrapSet(c, fx, fy + 1, C.GrassLt);
    }
    for (let i = 0; i < 2; i++) wrapSet(c, rng.int(0, 15), rng.int(0, 15), C.GrassLt);
  } else if (tone === 1 && rng.chance(0.35)) {
    wrapSet(c, rng.int(2, 13), rng.int(2, 13), C.White);
  }
  return c;
}

// ---------------------------------------------------------------- earth

export function makeNeoDirtTile(seed: number, tilled: boolean): PixelCanvas {
  const rng = new Rng(seed * 2654435761 + 41);
  const c = new PixelCanvas(16, 16);
  if (tilled) {
    // Turned beds: a deep plum-brown base with two clean sunlit ridges.
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const n = tileNoise(x, y, 16, 0.24, 71 + seed * 13);
        c.set(x, y, n > 0.58 ? C.WoodDp : C.Ink);
      }
    }
    for (let y = 1; y < 16; y += 4) {
      c.hline(0, y, 16, C.Wood);
      c.hline(0, y + 1, 16, C.WoodDp);
      c.hline(0, y + 2, 16, C.Clay);
      c.hline(0, y + 3, 16, C.Ink);
    }
    for (let i = 0; i < 4; i++) c.set(rng.int(0, 15), rng.int(0, 15), C.Wood);
    return c;
  }

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const broad = tileNoise(x, y, 16, 0.16, 43 + seed * 9);
      const fine = valueNoise((x + seed * 16) * 0.42, (y + seed * 16) * 0.42, 27);
      const v = broad * 0.72 + fine * 0.28;
      let col: number;
      if (v < 0.32) col = C.WoodDp;
      else if (v < 0.44) col = blendPixel(C.WoodDp, C.WoodDk, (v - 0.32) / 0.12, x, y);
      else if (v < 0.62) col = C.WoodDk;
      else if (v < 0.74) col = blendPixel(C.WoodDk, C.Wood, (v - 0.62) / 0.12, x, y);
      else col = C.Wood;
      c.set(x, y, col);
    }
  }
  // Warm packed-earth glints and a couple of tiny pebbles.
  for (let i = 0; i < 5; i++) wrapSet(c, rng.int(0, 15), rng.int(0, 15), C.Sand);
  for (let i = 0; i < rng.int(2, 3); i++) {
    const px = rng.int(1, 13);
    const py = rng.int(1, 13);
    wrapSet(c, px, py, C.SlateLt);
    wrapSet(c, px + 1, py, C.Mist);
    wrapSet(c, px, py + 1, C.Slate);
  }
  return c;
}

export function makeNeoSandTile(seed: number): PixelCanvas {
  const c = new PixelCanvas(16, 16);
  const rng = new Rng(seed * 9173 + 3);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = tileNoise(x, y, 16, 0.15, 53 + seed * 7);
      // Soft wind ripples, tileable because the phase completes 2 cycles.
      const ripple = 0.5 + 0.5 * Math.sin((y / 16) * Math.PI * 4 + (x / 16) * Math.PI * 2 + seed);
      const v = n * 0.72 + ripple * 0.28;
      let col: number;
      if (v < 0.34) col = C.Sand;
      else if (v < 0.46) col = blendPixel(C.Sand, C.SandLt, (v - 0.34) / 0.12, x, y);
      else if (v < 0.70) col = C.SandLt;
      else col = blendPixel(C.SandLt, C.Peach, (v - 0.70) / 0.18, x, y);
      c.set(x, y, col);
    }
  }
  for (let i = 0; i < 2; i++) wrapSet(c, rng.int(0, 15), rng.int(0, 15), C.Cream);
  if (rng.chance(0.35)) {
    const fx = rng.int(3, 12);
    const fy = rng.int(3, 12);
    wrapSet(c, fx, fy, C.Coral);
    wrapSet(c, fx + 1, fy, C.Peach);
  }
  return c;
}

// ---------------------------------------------------------------- dock

export function makeNeoDockTile(seed: number, dir: 0 | 1): PixelCanvas {
  const rng = new Rng(seed * 4099 + 29 + dir * 131);
  const c = new PixelCanvas(16, 16);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const along = dir === 0 ? y : x;
      const across = dir === 0 ? x : y;
      const plank = Math.floor((across + 1) / 6);
      const inPlank = (across + 1) % 6;
      const seam = inPlank === 0;
      let col: number;
      if (seam) col = C.WoodDp;
      else {
        const grain = valueNoise((dir === 0 ? x : y) * 0.7 + seed * 5, (dir === 0 ? y : x) * 0.35, 17 + plank);
        const toneSel = (plank + seed) % 3;
        col = toneSel === 0 ? C.Wood : toneSel === 1 ? C.Sand : C.WoodDk;
        if (grain > 0.66) col = C.Wood;
        else if (grain < 0.24) col = C.WoodDk;
        // Soft top edge of each board catches the light.
        if (inPlank === 1) col = C.SandLt;
        if (inPlank === 2) col = C.Sand;
        // Gaps every 16px along the plank, staggered by plank row.
        const endGap = (along + plank * 5 + seed * 3) % 16 === 0;
        if (endGap) col = C.WoodDp;
      }
      c.set(x, y, col);
    }
  }
  // Nails: one dark pixel with a pale glint, two per plank end.
  for (let p = 0; p < 3; p++) {
    const across = 2 + p * 6;
    const alongA = (1 + p * 5 + seed * 3) % 16;
    const alongB = (alongA + 9) % 16;
    for (const a of [alongA, alongB]) {
      if (dir === 0) {
        c.set(across, a, C.WoodDk);
        c.set(across + 1, a, C.Wood);
      } else {
        c.set(a, across, C.WoodDk);
        c.set(a, across + 1, C.Wood);
      }
    }
  }
  // A couple of knots and sun-warmed grain lines.
  for (let i = 0; i < rng.int(1, 2); i++) {
    const kx = rng.int(2, 13);
    const ky = rng.int(2, 13);
    c.set(kx, ky, C.WoodDk);
    c.set(kx + 1, ky, C.Wood);
  }
  return c;
}

// ---------------------------------------------------------------- stone / neon

export function makeNeoCobbleTile(seed: number): PixelCanvas {
  const rng = new Rng(seed * 9973 + 7);
  const c = new PixelCanvas(16, 16);
  // Three big slabs per tile, same layout family as the old courtyard but
  // cleaner faces and a clearer top-left highlight on each stone.
  const pts: Array<[number, number, number]> = [];
  for (let i = 0; i < 3; i++) pts.push([rng.range(0, 16), rng.range(0, 16), rng.range(0.95, 1.18)]);

  const nearest = (x: number, y: number): { bi: number; second: number; best: number } => {
    let best = 1e9;
    let second = 1e9;
    let bi = 0;
    for (let i = 0; i < pts.length; i++) {
      const [px, py, w] = pts[i];
      const ddx = Math.min(Math.abs(x - px), 16 - Math.abs(x - px));
      const ddy = Math.min(Math.abs(y - py), 16 - Math.abs(y - py));
      const d = Math.hypot(ddx, ddy) / w;
      if (d < best) { second = best; best = d; bi = i; }
      else if (d < second) second = d;
    }
    return { bi, second, best };
  };

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const here = nearest(x, y);
      if (here.second - here.best < 0.86) {
        c.set(x, y, C.StoneShadow);
        continue;
      }
      const pal = here.bi === 0 ? [C.Stone, C.StoneLt, C.StonePale]
        : here.bi === 1 ? [C.Stone, C.StoneLt, C.StonePale]
        : [C.StoneDk, C.Stone, C.StoneLt];
      const n = valueNoise(x * 0.45 + seed * 2, y * 0.45, 31 + seed);
      // Catch the light on the upper-left edge of each slab.
      const up = nearest(x - 1, y - 1);
      const edgeLit = up.bi !== here.bi || up.second - up.best < 0.86;
      const down = nearest(x + 1, y + 1);
      const edgeShade = down.bi !== here.bi || down.second - down.best < 0.86;
      let col = (n + seed * 0.11) % 1 > 0.62 ? pal[1] : pal[0];
      if (edgeLit) col = pal[2];
      else if (edgeShade) col = C.StoneShadow === pal[0] ? C.StoneDk : pal[0];
      c.set(x, y, col);
    }
  }
  // A few tiny moss and flower specks in the mortar keep the courtyard
  // lived-in without turning the whole floor into a lawn.
  for (let i = 0; i < rng.int(2, 4); i++) {
    const mx = rng.int(1, 14);
    const my = rng.int(1, 14);
    if (c.get(mx, my) === C.StoneShadow) {
      c.set(mx, my, C.Forest);
      if (rng.chance(0.6)) c.set((mx + 1) % 16, my, C.GrassDk);
      if (rng.chance(0.35)) c.set(mx, (my + 1) % 16, C.Grass);
    }
  }
  if (rng.chance(0.3)) c.set(rng.int(2, 13), rng.int(2, 13), C.Petal);
  return c;
}

export function makeNeoConcreteTile(seed: number): PixelCanvas {
  const rng = new Rng(seed * 5051 + 13);
  const c = new PixelCanvas(16, 16);
  // Wet indigo street slabs: low-frequency sheen, calm base, thin cyan or
  // pink hints that read as neon spill rather than painted asphalt.
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = tileNoise(x, y, 16, 0.14, 83 + seed * 11);
      const t = n * 0.85 + bayer(x, y) * 0.18;
      let col: number;
      if (t < 0.42) col = C.CyberVoid;
      else if (t < 0.56) col = blendPixel(C.CyberVoid, C.CyberSlate, (t - 0.42) / 0.14, x, y);
      else if (t < 0.78) col = C.CyberSlate;
      else col = blendPixel(C.CyberSlate, C.CyberSteel, (t - 0.78) / 0.16, x, y);
      c.set(x, y, col);
    }
  }
  // One thin pour seam on some variants, broken up so tiling never grids.
  if (seed % 2 === 0) {
    for (let x = 1; x < 15; x++) if ((x * 3 + seed) % 5 !== 0) c.set(x, 0, C.CyberSteel);
  } else {
    for (let y = 1; y < 15; y++) if ((y * 2 + seed) % 4 !== 0) c.set(15, y, C.CyberSteel);
  }
  // Neon spill glints: only on half the variants, so the wet street still
  // glitters without turning into a repeating starfield.
  const glint = seed % 3 === 0 ? C.NeonCyan : seed % 3 === 1 ? C.NeonMagenta : C.NeonMint;
  if (seed % 2 === 1) {
    const gx = rng.int(2, 12);
    const gy = rng.int(2, 13);
    c.set(gx, gy, glint);
    c.set(gx + 1, gy, C.CyberSteel);
  }
  // A couple of wet highlights and subtle aggregate.
  c.set(rng.int(1, 14), rng.int(1, 14), C.CyberSteel);
  c.set(rng.int(1, 14), rng.int(1, 14), C.CyberSlate);
  return c;
}

export function makeNeoGroveTile(seed: number): PixelCanvas {
  const c = new PixelCanvas(16, 16);
  const rng = new Rng(seed * 7717 + 43);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = tileNoise(x, y, 16, 0.15, 67 + seed * 13);
      const fine = valueNoise((x + seed * 16) * 0.4, (y + seed * 16) * 0.4, 71);
      const v = n * 0.68 + fine * 0.32;
      let col: number;
      if (v < 0.32) col = C.Void;
      else if (v < 0.44) col = blendPixel(C.Void, C.ForestDp, (v - 0.32) / 0.12, x, y);
      else if (v < 0.62) col = C.ForestDp;
      else if (v < 0.74) col = blendPixel(C.ForestDp, C.Forest, (v - 0.62) / 0.12, x, y);
      else if (v < 0.86) col = C.Forest;
      else col = blendPixel(C.Forest, C.TealDeep, (v - 0.86) / 0.12, x, y);
      c.set(x, y, col);
    }
  }
  // Mossy clumps: grouped 3-4px patches rather than per-pixel static.
  for (let i = 0; i < rng.int(2, 4); i++) {
    const x = rng.int(0, 15);
    const y = rng.int(0, 15);
    wrapSet(c, x, y, C.TealDeep);
    wrapSet(c, x + 1, y, C.TealDeep);
    wrapSet(c, x, y + 1, C.Forest);
    if (rng.chance(0.5)) wrapSet(c, x + 1, y + 1, C.Forest);
  }
  // One luminous root thread on alternating variants only, so the glow reads
  // as magic threading through the loam instead of wallpaper.
  if (seed % 2 === 0) {
    let x = rng.int(0, 15);
    let y = rng.int(0, 15);
    const len = rng.int(4, 6);
    for (let k = 0; k < len; k++) {
      wrapSet(c, x, y, k === 0 || k === len - 1 ? C.Arcane : C.TealDeep);
      if (k === (len >> 1)) wrapSet(c, x + 1, y, C.Aqua);
      x += 1;
      y += k % 2 === 0 ? 1 : 0;
    }
  }
  // Tiny glowing spores on the moss (very sparse).
  if (rng.chance(0.7)) wrapSet(c, rng.int(0, 15), rng.int(0, 15), rng.chance(0.5) ? C.NeonMint : C.Lavender);
  return c;
}

/** Clean fitted masonry for keep walls: large blocks, cool violet shadows,
 *  a lit top-left edge and moss in the joints. */
export function makeNeoMasonryTile(seed: number): PixelCanvas {
  const rng = new Rng(seed * 4241 + 3);
  const c = new PixelCanvas(16, 16);
  c.fill(C.StoneShadow);
  for (let row = 0; row < 4; row++) {
    const y = row * 4;
    const offset = (row % 2) * 4;
    for (let i = 0; i < 4; i++) {
      const x = (offset + i * 4) % 16;
      for (let by = y + 1; by < y + 4; by++) {
        for (let bx = x + 1; bx < x + 4; bx++) {
          const n = valueNoise(bx * 0.55 + seed * 2, by * 0.55 + row, 31 + seed);
          let col = C.StoneDk;
          if (n > 0.55) col = C.Stone;
          if (n > 0.82) col = C.StoneLt;
          c.set(bx % 16, by, col);
        }
      }
      // top-left rim light
      c.set((x + 1) % 16, y + 1, C.StoneLt);
      c.set((x + 2) % 16, y + 1, C.Stone);
      c.set((x + 1) % 16, y + 2, C.Stone);
      // bottom-right shade
      c.set((x + 3) % 16, y + 3, C.StoneDk);
    }
  }
  for (let i = 0; i < rng.int(1, 3); i++) {
    const mx = rng.int(0, 15);
    const my = rng.int(0, 15);
    if (c.get(mx, my) === C.StoneShadow) c.set(mx, my, rng.chance(0.5) ? C.Forest : C.TealDeep);
  }
  return c;
}

/** All swapped-in surface frames, keyed by atlas name. */
export function buildNeoSurfaces(): Map<string, PixelCanvas> {
  const out = new Map<string, PixelCanvas>();
  for (let tone = 0; tone < 3; tone++) {
    for (let i = 0; i < 6; i++) out.set(`grass${tone}_${i}`, makeNeoGrassTile(i + 1, tone as 0 | 1 | 2));
  }
  for (let i = 0; i < 3; i++) {
    out.set(`dirt${i}`, makeNeoDirtTile(i + 1, false));
    out.set(`till${i}`, makeNeoDirtTile(i + 1, true));
    out.set(`sand${i}`, makeNeoSandTile(i + 1));
    out.set(`dockv${i}`, makeNeoDockTile(i + 1, 0));
    out.set(`dockh${i}`, makeNeoDockTile(i + 1, 1));
  }
  for (let i = 0; i < 4; i++) {
    out.set(`cobble${i}`, makeNeoCobbleTile(i + 1));
    out.set(`concrete${i}`, makeNeoConcreteTile(i + 1));
    out.set(`grove${i}`, makeNeoGroveTile(i + 1));
  }
  for (let i = 0; i < 3; i++) out.set(`masonry${i}`, makeNeoMasonryTile(i + 1));
  return out;
}
