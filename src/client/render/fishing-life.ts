/** Visual life for fishing. Every function here only draws: it never reads
 *  or writes a rule, timer, input, or reward. The goal is that waiting for a
 *  bite feels like watching a pond instead of watching a progress bar, and
 *  that the big moments (lepas, nyantol, landed) have a soft, readable shape.
 *
 *  The helpers at the bottom (drawSweetRipple, drawHeartPip, drawAimBar's
 *  optional band) are the handoff for "Mancing Hidup": Tepat Riak and Goda
 *  Ikan can call them without touching any of this drawing code again. */

import { Blend } from '../engine/batch';
import { C, col01 } from '../art/palette';
import { textWidth } from '../art/font';
import type { RippleKind } from '../art/fishing';
import type { FishState } from '../game/fishing';
import type { Draw } from './draw';

export interface FishingFxView {
  state: FishState;
  /** Seconds inside the current fishing state. */
  t: number;
  /** World clock in seconds (drives ambient loops). */
  time: number;
  bobber: { x: number; y: number } | null;
  rain: number;
  night: number;
  districtId: string | null;
  escapeKind: string;
  escapeT: number;
  reserveBurstT: number;
  fishOffsetX: number;
  fishOffsetY: number;
  /** True while the Goda Ikan reply window is open; the gold reply ripple
   *  takes over from the small ambient rings. */
  godaArmed: boolean;
}

export interface AimBand {
  /** Centre of the golden release band, 0..1. */
  center: number;
  /** Half-width of the band, 0..1. */
  tol: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** Half the sprite height per ripple kind, so every ring is centred on the
 *  same waterline regardless of which mood's sprite is drawn. */
const RING_HALF: Record<RippleKind, number> = { small: 5, calm: 7, big: 8, gold: 7, kilau: 7, burst: 9 };

function ringAt(
  d: Draw, kind: RippleKind, frame: number, x: number, centerY: number,
  alpha: number, tint?: C, add = false,
): void {
  if (alpha <= 0.01) return;
  const opts: { alpha: number; tint?: [number, number, number]; blend?: Blend } = { alpha };
  if (tint !== undefined) {
    opts.tint = col01(tint);
    if (add) opts.blend = Blend.Add;
  }
  d.spriteFoot(`ripple_${kind}${Math.max(0, Math.min(3, frame))}`, x, centerY + RING_HALF[kind], opts);
}

/** Four or five small drops thrown up in a shallow arc. `t` is seconds since
 *  the splash started; after ~0.6s the drops are gone. */
function droplets(d: Draw, x: number, waterY: number, t: number, count: number, strength: number): void {
  for (let i = 0; i < count; i++) {
    const phase = (t * 1.8 + i / count) % 1;
    if (phase < 0.04) continue;
    const side = i % 2 === 0 ? -1 : 1;
    const spread = 2 + (i % 4) * 1.7;
    const px = Math.round(x + side * spread * phase * 2.1);
    const py = Math.round(waterY - 1 - (3.0 + (i % 3) * 1.1) * phase + 5.0 * phase * phase);
    const a = Math.max(0, 1 - phase) * 0.85 * strength;
    d.rect(px, py, 1, 1, i % 3 === 0 ? C.White : C.Foam, a);
    if (phase < 0.4 && i % 4 === 0) d.rect(px, py + 1, 1, 1, C.CyanSoft, a * 0.65);
  }
}

/** A quiet silhouette gliding under the surface. It never circles the float
 *  and never reacts to the line: this is the pond being inhabited, not a
 *  bite tell. */
function shadowFish(d: Draw, x: number, y: number, dir: 1 | -1, alpha: number, time: number): void {
  if (alpha <= 0.01) return;
  const bx = Math.round(x);
  const by = Math.round(y);
  const wig = Math.round(Math.sin(time * 2.1 + x * 0.17));
  // A slightly larger silhouette so it reads as a fish and not a smudge on
  // the water: 8 px nose to tail, darker back, soft belly.
  d.rect(bx - 3 * dir, by - 1, 4, 1, C.WaterDp, alpha);
  d.rect(bx - 4 * dir, by, 8, 1, C.InkDeep, alpha * 0.95);
  d.rect(bx - 3 * dir, by + 1, 4, 1, C.WaterDp, alpha);
  d.rect(bx + 4 * dir, by, 1, 1, C.WaterDp, alpha * 0.85);
  d.rect(bx + 2 * dir, by - 2, 2, 1, C.WaterDp, alpha * 0.8); // dorsal fin
  d.rect(bx - 6 * dir, by - 1 + wig, 2, 1, C.WaterDp, alpha * 0.85);
  d.rect(bx - 5 * dir, by, 1, 1, C.WaterDp, alpha);
  d.rect(bx - 6 * dir, by + 1 - wig, 2, 1, C.WaterDp, alpha * 0.85);
}

function dragonfly(d: Draw, v: FishingFxView, bx: number, by: number): void {
  const a = v.time * 1.12 + 0.7;
  const x = Math.round(bx + Math.sin(a) * 13 + Math.sin(a * 2.1) * 3.6);
  const y = Math.round(by - 17 + Math.cos(a * 1.5) * 3.2);
  const dir = Math.cos(a) * 10 + Math.cos(a * 2.1) * 6.9 >= 0 ? 1 : -1;
  const body = v.districtId === 'neon' ? C.HotPink
    : v.districtId === 'rimbun' ? C.AcidMint
      : v.districtId === 'benteng' ? C.StonePale : C.IceCyan;
  const wing = Math.sin(v.time * 34) > 0 ? C.Cream : C.Pale;
  // Tail: four trailing pixels with a slight droop.
  d.rect(x - dir, y + 1, 1, 1, body, 0.95);
  d.rect(x - dir * 2, y + 1, 1, 1, body, 0.85);
  d.rect(x - dir * 3, y + 2, 1, 1, body, 0.7);
  d.rect(x - dir * 4, y + 2, 1, 1, body, 0.5);
  // Thorax and bright head.
  d.rect(x, y, 1, 2, body, 0.98);
  d.rect(x + dir, y, 2, 1, C.Cream, 0.9);
  d.rect(x + dir, y + 1, 1, 1, body, 0.95);
  // Two pairs of wings that flicker, the way a real damselfly does.
  const beat = Math.sin(v.time * 34);
  if (beat > -0.35) {
    d.rect(x - 2, y - 1, 3, 1, wing, 0.82);
    d.rect(x + 1, y - 1, 3, 1, wing, 0.68);
    if (beat > 0.4) {
      d.rect(x - 2, y, 2, 1, wing, 0.4);
      d.rect(x + 2, y + 1, 2, 1, wing, 0.4);
    }
  }
}

/** World-space ambience around the float. Called before the bobber so every
 *  ring and shadow sits on the water, under the float. */
export function drawFishingAmbient(d: Draw, v: FishingFxView): void {
  const b = v.bobber;
  if (!b) return;
  const bx = Math.round(b.x);
  const by = Math.round(b.y);
  const wl = by + 6;
  const state = v.state;
  // During nibble and omen the incidental life holds its breath: the pond
  // goes quiet so the small ripple cues read as the fish's attention. It is
  // a deliberate bit of visual directing, not a rule.
  const calm = state === 'wait';
  const accent = v.districtId === 'neon' ? C.IceCyan
    : v.districtId === 'rimbun' ? C.AcidMint
      : v.districtId === 'benteng' ? C.StonePale : C.Aqua;

  // Background fish crossing the pond. Slow and never in a hurry: they are
  // scenery, not a hint, and they only swim while the water is at rest.
  if (calm) {
    for (let i = 0; i < 2; i++) {
      const cycle = (v.time * (0.058 + i * 0.009) + i * 0.47 + 0.14) % 1;
      const alpha = Math.sin(cycle * Math.PI);
      if (alpha < 0.08) continue;
      const dir: 1 | -1 = i === 0 ? 1 : -1;
      const span = 70;
      const sx = bx + dir * (-span / 2 + cycle * span);
      const sy = wl + 10 + i * 4 + Math.sin(cycle * Math.PI * 2 + i * 1.8) * 2.4;
      shadowFish(d, sx, sy, dir, alpha * 0.36, v.time);
    }
  }

  // Small bubbles rising beside the float.
  if (calm) {
    for (let i = 0; i < 3; i++) {
      const ph = (v.time * 0.27 + i * 0.37 + bx * 0.013) % 1;
      const a = Math.sin(ph * Math.PI) * 0.78;
      if (a <= 0.02) continue;
      const x = Math.round(bx + [-10, 5, 11][i] + Math.sin(v.time * 0.7 + i * 2.1) * 1.6);
      const y = Math.round(wl - ph * 11);
      if (ph > 0.55) {
        d.rect(x, y, 2, 2, C.CyanSoft, a * 0.8);
        d.rect(x, y, 1, 1, C.Foam, a);
      } else {
        d.rect(x, y, 1, 1, C.Foam, a);
      }
    }
  }

  // State-shaped ripples.
  if (state === 'wait') {
    if (v.t < 1.15) {
      // Landing rings: fast at first, then letting go.
      const p = Math.min(1, v.t / 1.15);
      ringAt(d, 'calm', Math.min(3, Math.floor(p * 4)), bx, by, (1 - p) * 0.92 + 0.12);
      if (p < 0.62) {
        const p2 = p / 0.62;
        ringAt(d, 'burst', Math.min(3, Math.floor(p2 * 4)), bx, by, (1 - p2) * 0.72);
      }
    }
    for (let k = 0; k < 2; k++) {
      const ph = ((v.time + 0.3 + k * 1.3) % 2.6) / 2.6;
      ringAt(d, 'calm', Math.min(3, Math.floor(ph * 4)), bx, by, ((1 - ph) * 0.52 + 0.06) * (k === 0 ? 1 : 0.72));
    }
  } else if (state === 'cast') {
    // Water shaking off the float in flight.
    for (let i = 0; i < 3; i++) {
      const ph = (v.time * 4.5 + i * 0.31) % 1;
      const a = (1 - ph) * 0.55;
      d.rect(
        Math.round(bx - 2 + Math.sin(v.time * 12 + i * 2.1) * 2.2),
        Math.round(by + 2 + ph * 5), 1, 1, C.Foam, a,
      );
    }
  } else if (state === 'nibble') {
    // While the Goda Ikan reply window is open, drawSweetRipple paints the
    // gold reply ripple; the small ambient rings step aside so the two do
    // not compete for the same patch of water.
    if (!v.godaArmed) {
      for (let k = 0; k < 2; k++) {
        const ph = (v.time * 1.65 + k * 0.5) % 1;
        ringAt(d, k === 0 ? 'calm' : 'small', Math.min(3, Math.floor(ph * 4)), bx, by,
          ((1 - ph) * 0.74 + 0.18) * (k === 0 ? 1 : 0.8));
      }
    }
  } else if (state === 'omen') {
    const ph = (v.time * 0.5 + 0.15) % 1;
    ringAt(d, 'calm', Math.min(3, Math.floor(ph * 4)), bx, by, (1 - ph) * 0.42 + 0.06);
  } else if (state === 'bite') {
    const cyc = (v.t % 0.55) / 0.55;
    ringAt(d, 'burst', Math.min(3, Math.floor(cyc * 4)), bx, by, (1 - cyc) * 0.9 + 0.12);
  } else if (state === 'reel') {
    const ph = (v.time * 1.9) % 1;
    ringAt(d, 'burst', Math.min(3, Math.floor(ph * 4)), bx, by, (1 - ph) * 0.42 + 0.06);
    if (v.escapeT > 0 && v.escapeKind === 'dive') {
      ringAt(d, 'burst', 2, bx, by, 0.4);
    }
  }

  // A damselfly by day, fireflies by night. Both stay above the waterline
  // and ignore input; rain shoos the fly away.
  if (calm) {
    if (v.night > 0.55) {
      for (let i = 0; i < 3; i++) {
        const a = v.time * 0.62 + i * 2.1;
        const x = Math.round(bx + Math.cos(a) * (13 + i * 3) + Math.sin(a * 2.3 + i) * 2);
        const y = Math.round(by - 16 + Math.sin(a * 1.4 + i) * 3.6);
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(v.time * 2.4 + i * 1.7));
        d.sprite('glow16', x - 8, y - 8, {
          alpha: 0.18 * tw, tint: col01(C.GoldLt), blend: Blend.Add,
        });
        d.rect(x, y, 1, 1, i === 1 ? C.Lemon : C.GoldLt, 0.55 + 0.4 * tw);
      }
    } else if (v.rain < 0.5) {
      dragonfly(d, v, bx, by);
    }
  }

  // Tiny glints drifting on the water near the float.
  if (calm) {
    for (let i = 0; i < 3; i++) {
      const tw = Math.sin(v.time * (1.15 + i * 0.37) + i * 2.4);
      if (tw < 0.55) continue;
      const x = Math.round(bx + [-16, 12, 20][i] + Math.sin(v.time * 0.5 + i) * 3);
      const y = Math.round(wl + [3, 7, -1][i]);
      d.rect(x, y, 1, 1, i === 1 ? C.Cream : accent, (tw - 0.55) * 1.05);
      if (tw > 0.88) {
        d.rect(x - 1, y, 1, 1, accent, 0.35);
        d.rect(x + 1, y, 1, 1, accent, 0.35);
      }
    }
  }
}

/** Front-of-float splashes and small sparkles. Called after the bobber. */
export function drawFishingCues(d: Draw, v: FishingFxView): void {
  const b = v.bobber;
  if (!b) return;
  const bx = Math.round(b.x);
  const wl = Math.round(b.y) + 6;
  if (v.state === 'bite') droplets(d, bx, wl, v.t, 7, 0.9);
  if (v.state === 'wait' && v.t < 0.72) droplets(d, bx, wl, v.t, 4, 0.55);
  if (v.state === 'reel' && v.reserveBurstT > 0) {
    for (let i = 0; i < 2; i++) {
      const ph = (v.time * 2 + i * 0.5) % 1;
      d.rect(Math.round(bx + (i ? 5 : -5)), Math.round(wl - 2 - ph * 5), 1, 1, C.CyanSoft, (1 - ph) * 0.5);
    }
  }
}

/** The cast power bar, rebuilt as a small glass widget. If `band` is given,
 *  it draws the golden Tepat Riak window and flips the prompt to "lepas
 *  sekarang!" while the marker sits inside it. */
export function drawAimBar(d: Draw, cx: number, y: number, power: number, band?: AimBand): void {
  const w = 88;
  const h = 8;
  const x = Math.round(cx - w / 2);
  const p = clamp01(power);

  // Glass shell.
  d.rect(x - 4, y - 4, w + 8, h + 10, C.InkDeep, 0.45);
  d.rect(x - 3, y - 3, w + 6, h + 8, C.PanelDeep, 0.9);
  d.frameRect(x - 3, y - 3, w + 6, h + 8, C.SlateLt, 0.32);
  d.rect(x - 2, y - 2, w + 4, 1, C.Cream, 0.32);

  // Track.
  d.rect(x, y, w, h, C.InkDeep, 0.94);
  d.frameRect(x, y, w, h, C.Slate, 0.8);
  for (const k of [0.25, 0.5, 0.75]) {
    d.rect(x + Math.round(w * k), y + h - 3, 1, 3, C.Mist, 0.32);
  }

  const inside = band !== undefined && Math.abs(p - band.center) <= band.tol;
  if (band) {
    const lo = x + Math.round(w * clamp01(band.center - band.tol));
    const hi = x + Math.round(w * clamp01(band.center + band.tol));
    const bw = Math.max(3, hi - lo);
    d.rect(lo, y, bw, h, C.Gold, 0.94);
    d.rect(lo, y, bw, 1, C.White, 0.88);
    d.rect(lo, y + h - 1, bw, 1, C.Amber, 0.92);
    d.rect(lo, y - 2, 1, h + 4, C.Lemon, 0.95);
    d.rect(hi - 1, y - 2, 1, h + 4, C.Lemon, 0.95);
  }

  // Fill: tangerine on the low side, honey gold in the upper half, with a
  // single sheen pixel every eight so the fill glows rather than sits flat.
  const fw = Math.round(w * p);
  for (let i = 0; i < fw; i++) {
    const f = i / w;
    const col = inside ? C.Lemon : f > 0.72 ? C.Lemon : f > 0.36 ? C.Amber : C.Tangerine;
    d.rect(x + i, y + 1, 1, h - 2, col, 0.95);
    d.rect(x + i, y + 1, 1, 1, C.Cream, 0.32);
    if (i % 8 === 0) d.rect(x + i, y + 1, 1, h - 2, C.Cream, 0.22);
  }

  // Tip marker: a white spark with a soft gold halo.
  const tx = Math.max(x, Math.min(x + w - 2, x + Math.round(w * p) - 1));
  d.rect(tx - 1, y, 1, h, inside ? C.GoldLt : C.Lemon, 0.62);
  d.rect(tx + 2, y, 1, h, inside ? C.GoldLt : C.Lemon, 0.62);
  d.rect(tx, y - 1, 2, h + 2, C.White, 0.98);

  // Prompt chip.
  const prompt = band ? (inside ? 'lepas sekarang!' : 'lepas di pita emas') : 'lepas buat lempar';
  const tw = textWidth(prompt);
  const px = Math.round(cx - tw / 2);
  const py = y - 16;
  d.rect(px - 6, py - 2, tw + 12, 11, C.InkDeep, 0.62);
  d.frameRect(px - 6, py - 2, tw + 12, 11, inside ? C.Gold : C.SlateLt, inside ? 0.72 : 0.3);
  d.text(prompt, px, py, inside ? C.Lemon : C.Cream, 0.96);
}

/** "Mancing Hidup" handoff: a glowing target ripple, or one of the P1 ripple
 *  moods. Pure drawing; the caller decides where and when. */
export function drawSweetRipple(
  d: Draw, x: number, y: number, time: number,
  kind: RippleKind = 'gold', alpha = 1,
): void {
  const pulse = 0.58 + 0.34 * Math.sin(time * 4.6);
  const tint = kind === 'gold' || kind === 'small' ? C.Lemon
    : kind === 'big' ? C.GoldLt
      : kind === 'kilau' ? C.PinkGlow
        : kind === 'burst' ? C.IceCyan : C.Aqua;
  d.sprite('glow32', Math.round(x - 16), Math.round(y - 16), {
    alpha: (0.15 + 0.10 * pulse) * alpha,
    tint: col01(tint),
    blend: Blend.Add,
  });
  const f1 = Math.floor((time * 2.6) % 4);
  const f2 = Math.floor((time * 2.6 + 2) % 4);
  const footY = Math.round(y + RING_HALF[kind]);
  // The halo is additive so it lifts off the water; the rings keep their own
  // palette colours with normal alpha, because an additive yellow ring over
  // blue water washes out to pale cyan and stops reading as gold.
  d.spriteFoot(`ripple_${kind}${f1}`, x, footY, {
    alpha: (0.72 + 0.24 * pulse) * alpha,
  });
  d.spriteFoot(`ripple_${kind}${f2}`, x, footY, {
    alpha: (0.28 + 0.2 * (1 - pulse)) * alpha,
  });
  const r = 6 + Math.sin(time * 4.6) * 1.4;
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + time * 0.25;
    d.rect(
      Math.round(x + Math.cos(ang) * r),
      Math.round(y + Math.sin(ang) * r * 0.62),
      1, 1, kind === 'gold' || kind === 'small' ? C.Lemon : kind === 'big' ? C.GoldLt : C.IceCyan, (0.5 + 0.35 * pulse) * alpha,
    );
  }
}

export const HEART_PIP_STEP = 10;

/** One heart pip for Goda Ikan: 0 empty, 1 half, 2 full; pass `gold` to
 *  light up a full pip when the whole row is complete. Nine pixels wide;
 *  place at x + i * HEART_PIP_STEP. */
export function drawHeartPip(
  d: Draw, x: number, y: number, fill: 0 | 1 | 2, alpha = 1, gold = false,
): void {
  const key = gold && fill > 0 ? 'heart_gold' : `heart${Math.max(0, Math.min(2, fill))}`;
  d.sprite(key, Math.round(x), Math.round(y), { alpha });
}

// ---------------------------------------------------------------- catch card
/** Thin pixel ellipse arc in HUD space, for the catch-card medallion. */
function pondArc(d: Draw, cx: number, cy: number, rx: number, ry: number, col: C, alpha: number): void {
  if (alpha <= 0.015) return;
  const steps = 46;
  let lastX = -999;
  let lastY = -999;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2 + 0.25;
    const x = Math.round(cx + Math.cos(a) * rx);
    const y = Math.round(cy + Math.sin(a) * ry);
    if (x === lastX && y === lastY) continue;
    lastX = x; lastY = y;
    // Gaps on the lower-right keep the arc feeling like a ripple, not a UI ring.
    if (Math.cos(a) > 0.35 && Math.sin(a) > 0.15 && (i % 5) < 2) continue;
    d.rect(x, y, 1, 1, col, alpha);
  }
}

export interface CatchCardArt {
  x: number; y: number; w: number; h: number;
  /** Centre of the fish medallion. */
  cx: number; cy: number;
  t: number;
  a: number;
  accent: C;
  styleId: string;
  epithet?: string;
}

/** Draw after the card panel, before the fish and text: water medallion,
 *  pose motes, coral corner details and the ribbon behind an earned epithet. */
export function drawCatchCardBack(d: Draw, f: CatchCardArt): void {
  const { x, y, w, h, cx, cy, t, a, accent } = f;

  // Inner bevel: a pale falloff at the top and a quiet inner line.
  d.rect(x + 2, y + 2, w - 4, 1, C.White, 0.22 * a);
  d.rect(x + 2, y + 2, 1, h - 4, C.White, 0.10 * a);
  d.frameRect(x + 2, y + 2, w - 4, h - 4, C.SlateLt, 0.22 * a);

  // Divider between medallion and text column.
  d.rect(x + 50, y + 7, 1, h - 14, C.SlateLt, 0.24 * a);
  d.rect(x + 50, y + 9, 1, 6, C.Cream, 0.22 * a);

  // Water medallion: a soft glow, one calm pond ellipse, and a ripple
  // expanding through it. Drawn as 1px arcs in HUD space instead of scaling
  // an atlas sprite up 2x, which made chunky brackets around the fish.
  const pondY = cy + 9;
  d.sprite('glow32', cx - 16, cy - 9, {
    tint: col01(accent), alpha: 0.28 * a, blend: Blend.Add,
  });
  pondArc(d, cx, pondY, 17, 7.2, C.CyanSoft, 0.40 * a);
  pondArc(d, cx, pondY, 11, 4.6, C.Aqua, 0.34 * a);
  const rp = (t * 0.62 + 0.08) % 1;
  pondArc(d, cx, pondY, 6 + rp * 15, (6 + rp * 15) * 0.42, C.IceCyan, (1 - rp) * 0.58 * a);
  if (rp < 0.5) {
    pondArc(d, cx, pondY, 6 + rp * 2 * 14, (6 + rp * 2 * 14) * 0.42, C.Foam, (0.5 - rp) * 0.5 * a);
  }
  // Two tiny sparkles resting on the water's edge.
  const gl = Math.max(0, Math.sin(t * 2.4));
  if (gl > 0.2) {
    d.rect(cx - 14, pondY - 2, 1, 1, C.White, gl * 0.6 * a);
    d.rect(cx + 13, pondY + 2, 1, 1, C.Lemon, gl * 0.5 * a);
  }

  // Pose motes per fighting style: each fish earns its own little motion.
  const spark = t * 2.2;
  switch (f.styleId) {
    case 'lincah':
    case 'lari': {
      // Two brisk streaks behind the tail.
      for (let i = 0; i < 2; i++) {
        const len = 4 + Math.round(2 * Math.abs(Math.sin(spark + i)));
        d.rect(x + 5, cy - 4 + i * 8, len, 1, i === 0 ? C.IceCyan : C.CyanSoft, 0.55 * a);
      }
      break;
    }
    case 'menyelam':
    case 'mengendap': {
      // Slow bubbles lifting from the pond floor.
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.55 + i * 0.31) % 1;
        const bx = cx + 8 + i * 5 + Math.round(Math.sin(ph * 6 + i) * 1.5);
        const by = cy + 10 - Math.round(ph * 15);
        const al = Math.sin(ph * Math.PI) * 0.6 * a;
        d.rect(bx, by, ph > 0.55 ? 2 : 1, ph > 0.55 ? 2 : 1, C.CyanSoft, al);
        d.rect(bx, by, 1, 1, C.Foam, al);
      }
      break;
    }
    case 'menggetar': {
      // A tiny quiver waveform either side of the fish.
      for (let i = 0; i < 3; i++) {
        const off = Math.round(Math.sin(spark * 2.2 + i * 1.4) * 1.5);
        d.rect(x + 3 + i * 2, cy - 2 + off + i * 2, 1, 1, C.Petal, 0.6 * a);
        d.rect(cx + 15 + off, cy - 6 + i * 4, 1, 1, C.PinkGlow, 0.6 * a);
      }
      break;
    }
    default: {
      // Tenang: a couple of drifting motes and a soft petal.
      for (let i = 0; i < 2; i++) {
        const ph = (t * 0.4 + i * 0.5) % 1;
        const px = cx - 14 + i * 28 + Math.round(Math.sin(ph * 5 + i) * 2);
        const py = cy - 8 + Math.round(ph * 10);
        d.rect(px, py, 1, 1, i === 0 ? C.Lemon : C.Petal, 0.55 * a);
      }
      break;
    }
  }

  // Corner gems: one warm point top-left, one accent point bottom-right.
  d.rect(x + 3, y + 3, 2, 2, C.Cream, 0.55 * a);
  d.rect(x + w - 5, y + h - 5, 2, 2, accent, 0.75 * a);
  d.rect(x + w - 8, y + 3, 1, 1, accent, 0.5 * a);
  d.rect(x + 3, y + h - 4, 1, 1, C.Cream, 0.35 * a);

  // Epithet ribbon background. The text itself is drawn by drawCard on top.
  if (f.epithet) {
    const ew = textWidth(f.epithet);
    const rw = Math.min(w - 58, Math.max(36, ew + 18));
    const rx = x + 52;
    const ry = y + 14;
    d.rect(rx, ry, rw, 11, C.Plum, 0.78 * a);
    d.rect(rx, ry, 2, 11, C.HotPink, 0.92 * a);
    d.rect(rx + 2, ry, rw - 4, 1, C.PinkGlow, 0.55 * a);
    d.rect(rx + 2, ry + 10, rw - 4, 1, C.RedNeon, 0.45 * a);
    d.rect(rx + rw - 2, ry, 2, 11, C.RedNeon, 0.68 * a);
    // Four-point star at the ribbon's left, so the name reads as an award.
    d.rect(rx + 6, ry + 5, 3, 1, C.Lemon, 0.95 * a);
    d.rect(rx + 7, ry + 3, 1, 5, C.Lemon, 0.95 * a);
    d.rect(rx + 7, ry + 4, 1, 3, C.White, 0.9 * a);
  }
}

/** Draw after the fish and text: soft foreground sparkles and a little wave
 *  flourish along the bottom edge. Kept thin so it never fights the text. */
export function drawCatchCardFront(d: Draw, f: CatchCardArt): void {
  const { x, y, w, h, cx, cy, t, a, accent } = f;
  // Two glitter points around the medal, out of phase with each other.
  for (let i = 0; i < 2; i++) {
    const tw = Math.max(0, Math.sin(t * 2.6 + i * 2.1));
    if (tw < 0.35) continue;
    const px = Math.round(cx + (i === 0 ? -15 : 15));
    const py = Math.round(cy + (i === 0 ? -8 : 7));
    d.rect(px, py, 1, 1, C.White, tw * 0.8 * a);
    if (tw > 0.75) {
      d.rect(px - 1, py, 1, 1, C.Lemon, 0.5 * a);
      d.rect(px + 1, py, 1, 1, C.Lemon, 0.5 * a);
      d.rect(px, py - 1, 1, 1, C.Lemon, 0.5 * a);
      d.rect(px, py + 1, 1, 1, C.Lemon, 0.5 * a);
    }
  }
  // A tiny wave run near the lower-left edge.
  const wob = Math.round(Math.sin(t * 1.8) * 1);
  d.rect(x + 6, y + h - 7 + wob, 8, 1, accent, 0.32 * a);
  d.rect(x + 18, y + h - 7 - wob, 5, 1, C.IceCyan, 0.30 * a);
  d.rect(x + 8, y + h - 4, 4, 1, C.CyanSoft, 0.22 * a);
  d.rect(x + w - 18, y + h - 3, 10, 1, C.Cream, 0.16 * a);
}
