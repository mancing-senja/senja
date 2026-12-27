/** Small procedural art pieces that make fishing feel alive without touching
 *  its rules: ripple rings in six moods, and heart pips for the "Goda Ikan"
 *  handoff. (The glossy float itself lives in props.ts as makeBobber.)
 *
 *  Everything is generated from the shared 112-colour palette so it sits in
 *  the same Afterglow look as the world. The ripples are deliberately drawn
 *  as 1px hollow rings with broken late frames: a solid disc reads as a UI
 *  button, an opening ring reads as water relaxing outward. */

import { PixelCanvas } from './canvas';
import { C } from './palette';

/** Ripple moods for both the ambient layer and the Mancing Hidup handoff.
 *
 *  `small`, `calm`, `big` and `kilau` follow Gagas' P1 table for the four
 *  "rasa riak" (Kecil, Tenang, Besar, Kilau). `gold` is the P0 prototype's
 *  golden Tepat Riak target, and `burst` is the fast ice-white impact ring
 *  used by bites, landings and reel wakes. */
export type RippleKind = 'small' | 'calm' | 'big' | 'gold' | 'kilau' | 'burst';

const RIPPLE_SIZE: Record<RippleKind, readonly [number, number, number, number]> = {
  // w, h, startRadiusX, endRadiusX
  small: [18, 9, 1.6, 7.2],
  calm: [28, 14, 2.0, 12.0],
  big: [34, 16, 2.2, 14.5],
  gold: [30, 14, 2.0, 12.5],
  kilau: [30, 14, 2.0, 12.0],
  burst: [38, 18, 2.4, 16.5],
};

function drawnRippleRing(
  c: PixelCanvas, cx: number, cy: number, rx: number, ry: number,
  highlight: C, body: C, frame: number, gapSeed: number, thin = false,
): void {
  const steps = Math.max(36, Math.ceil(rx * 9));
  for (let a = 0; a < steps; a++) {
    const ang = (a / steps) * Math.PI * 2;
    // Late frames break into arcs so the ring reads as fading foam rather
    // than a hard geometric circle. The gap pattern is stable per frame so
    // it does not shimmer while it expands.
    if (frame >= 2) {
      const bucket = (a * 13 + frame * 7 + gapSeed * 11) % 17;
      if (frame === 2 && bucket < 4) continue;
      if (frame === 3 && bucket < 8) continue;
    }
    const x = Math.round(cx + Math.cos(ang) * rx);
    const y = Math.round(cy + Math.sin(ang) * ry);
    if (x < 0 || y < 0 || x >= c.w || y >= c.h) continue;
    const lit = Math.sin(ang) < -0.25 && Math.cos(ang) < 0.35 && !thin;
    if (c.get(x, y) !== 255) continue;
    c.set(x, y, lit ? highlight : body);
  }
}

/** One of four expanding ripple rings. */
export function makeFishingRipple(kind: RippleKind, frame: number): PixelCanvas {
  const [w, h, r0, r1] = RIPPLE_SIZE[kind];
  const c = new PixelCanvas(w, h);
  const cx = w / 2 - 0.5;
  const cy = h / 2 - 0.5;
  const p = (frame + 0.5) / 4;
  const rx = r0 + (r1 - r0) * p;
  const ry = Math.max(0.9, rx * 0.42);

  switch (kind) {
    case 'small':
      // Riak Kecil: thin double lemon rings. Compact and quick, but still
      // two rings so the silhouette reads as a ripple rather than a dot.
      drawnRippleRing(c, cx, cy, rx, ry, C.Cream, C.Lemon, frame, 1);
      drawnRippleRing(c, cx, cy, rx * 0.56, ry * 0.56, C.GoldLt, C.Gold, frame, 4, true);
      break;
    case 'calm':
      // Riak Tenang: one slow aqua ring with a whisper of an inner echo.
      drawnRippleRing(c, cx, cy, rx, ry, C.Foam, C.CyanSoft, frame, 2);
      break;
    case 'big':
      // Riak Besar: thick gold rings, slow pulse, small sparkle flecks.
      drawnRippleRing(c, cx, cy, rx, ry, C.Cream, C.GoldLt, frame, 3);
      drawnRippleRing(c, cx, cy, rx * 0.6, ry * 0.6, C.Lemon, C.Amber, frame, 6);
      if (frame >= 1) {
        for (const [fx, fy] of [[-0.65, -0.4], [0.62, -0.5], [0.1, 0.75]] as Array<[number, number]>) {
          const x = Math.round(cx + fx * rx);
          const y = Math.round(cy + fy * ry * 1.6);
          if (x >= 0 && y >= 0 && x < w && y < h) c.set(x, y, C.White);
        }
      }
      break;
    case 'kilau': {
      // Riak Kilau: a ring split into pastel rainbow arcs with a cross of
      // star sparkles. The star is the shape cue for colour-blind players.
      const cols = [C.PinkGlow, C.Lemon, C.AcidMint, C.IceCyan, C.Lavender];
      const steps = 52;
      for (let a = 0; a < steps; a++) {
        if (frame >= 2 && ((a * 11 + frame * 5) % 9) < (frame === 2 ? 3 : 5)) continue;
        const ang = (a / steps) * Math.PI * 2;
        const seg = Math.floor(((ang / (Math.PI * 2)) + 0.08) * 10) % cols.length;
        const x = Math.round(cx + Math.cos(ang) * rx);
        const y = Math.round(cy + Math.sin(ang) * ry);
        if (x >= 0 && y >= 0 && x < w && y < h) c.set(x, y, cols[seg]);
      }
      if (frame === 1 || frame === 2) {
        for (let k = 0; k < 3; k++) {
          const ang = k * (Math.PI * 2 / 3) + 0.5 + frame * 0.2;
          const x = Math.round(cx + Math.cos(ang) * rx * 0.72);
          const y = Math.round(cy + Math.sin(ang) * ry * 0.72);
          if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) continue;
          c.set(x, y, C.White);
          c.set(x - 1, y, cols[(k + frame) % cols.length]);
          c.set(x + 1, y, cols[(k + 1 + frame) % cols.length]);
          c.set(x, y - 1, cols[(k + 2 + frame) % cols.length]);
          c.set(x, y + 1, cols[(k + 3 + frame) % cols.length]);
        }
      }
      break;
    }
    case 'burst':
      // Fast impact ring: ice white double ring with droplets.
      drawnRippleRing(c, cx, cy, rx, ry, C.IceCyan, C.Foam, frame, 3);
      drawnRippleRing(c, cx, cy, rx * 0.58, ry * 0.58, C.CyanSoft, C.Aqua, frame, 6);
      if (frame >= 2) {
        // Tiny foam flecks thrown out with the bigger ring.
        const flecks: Array<[number, number]> = [[-0.75, -0.35], [0.7, -0.45], [0.15, -0.9], [-0.35, 0.55]];
        for (const [fx, fy] of flecks) {
          const x = Math.round(cx + fx * rx);
          const y = Math.round(cy + fy * ry * 1.6);
          if (x >= 0 && y >= 0 && x < w && y < h) c.set(x, y, C.White);
        }
      }
      break;
    case 'gold': {
      drawnRippleRing(c, cx, cy, rx, ry, C.White, C.Lemon, frame, 4);
      if (frame >= 1) drawnRippleRing(c, cx, cy, rx * 0.58, ry * 0.58, C.GoldLt, C.Amber, frame - 1, 7, true);
      // Four small sparkle crosses riding the ring, brighter near the
      // middle of the expansion. This is the visual signature of Tepat Riak.
      if (frame === 1 || frame === 2) {
        for (let k = 0; k < 4; k++) {
          const ang = k * Math.PI / 2 + 0.45 + frame * 0.35;
          const x = Math.round(cx + Math.cos(ang) * rx * 1.12);
          const y = Math.round(cy + Math.sin(ang) * ry * 1.3);
          if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue;
          c.set(x, y, C.White);
          if (frame === 2) {
            c.set(x - 1, y, C.Lemon);
            c.set(x + 1, y, C.Lemon);
            c.set(x, y - 1, C.Lemon);
            c.set(x, y + 1, C.Lemon);
          }
        }
      }
      break;
    }
  }
  return c;
}

/** 7x6 heart silhouette used by Goda Ikan pips. Empty, half or full; the
 *  full heart can also be drawn in gold for a completed curiosity row. */
const HEART_ROWS = [
  '.##.##.',
  '#######',
  '#######',
  '.#####.',
  '..###..',
  '...#...',
] as const;

export function makeHeartPip(fill: 0 | 1 | 2, gold = false): PixelCanvas {
  const c = new PixelCanvas(9, 8);
  const ox = 1;
  const oy = 1;
  const inside = (x: number, y: number): boolean =>
    y >= 0 && y < HEART_ROWS.length && x >= 0 && x < 7 && HEART_ROWS[y][x] === '#';
  for (let y = 0; y < HEART_ROWS.length; y++) {
    for (let x = 0; x < 7; x++) {
      if (!inside(x, y)) continue;
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      let col: C = C.HotPink;
      if (fill === 0) {
        col = edge ? C.PinkGlow : C.Plum;
      } else if (fill === 1) {
        if (x <= 2) col = (x === 1 && y === 1) ? C.Petal : C.HotPink;
        else col = edge ? C.PinkGlow : C.Plum;
        if (x === 3 && y <= 2) col = C.PinkGlow;
      } else if (gold) {
        // Completed Goda row: warm honey with a white glint.
        col = edge ? C.GoldLt : C.Lemon;
        if ((x === 1 && y === 0) || (x === 2 && y === 1)) col = C.White;
        if (x >= 4 && y >= 2) col = C.SunGlow;
        if (edge && y >= 3) col = C.Amber;
      } else {
        col = C.HotPink;
        if ((x === 1 && y === 0) || (x === 2 && y === 1)) col = C.Cream;
        if (x >= 4 && y >= 2) col = C.Sakura;
        if (edge && y >= 3) col = C.RedNeon;
      }
      c.set(ox + x, oy + y, col);
    }
  }
  c.outline(C.InkDeep, false);
  return c;
}
