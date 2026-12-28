/** Pixel chrome for the fishing-moment HUD ("Dock").
 *
 *  Pure presentation shared by the aim bar, wait notes, Goda prompt, reel
 *  panel and catch card. No fishing rule, timer or payoff lives here: these
 *  helpers only draw glassy cut-corner cards, chips and clips so every
 *  fishing state speaks the same calm visual language and never overlaps
 *  itself or the phone's touch buttons. */

import { textWidth } from '../art/font';
import { C } from '../art/palette';
import type { Draw } from '../render/draw';

/** Widest the dock may grow. At the common landscape phone sizes the gap
 *  between the D-pad and the cast cluster is wider than this, so the centred
 *  dock never sits underneath a thumb button. */
export const DOCK_MAX_W = 214;
/** Breathing room between the dock and the bottom edge of the canvas. */
export const DOCK_BOTTOM = 8;

let reducedCache: boolean | null = null;

/** True when the player asked the OS for less motion. Cached because this
 *  is read every frame. Only decorative pulses obey it; bars and prompts
 *  stay fully readable. */
export function prefersReducedMotion(): boolean {
  if (reducedCache !== null) return reducedCache;
  try {
    reducedCache = typeof matchMedia === 'function'
      && matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    reducedCache = false;
  }
  return reducedCache;
}

/** Rectangle with stepped pixel corners (1px or 2px per side). */
export function cutRect(
  d: Draw, x: number, y: number, w: number, h: number,
  c: C | number, alpha = 1, cut = 2,
): void {
  if (w <= 0 || h <= 0) return;
  const k = Math.max(0, Math.min(cut, Math.floor(w / 2), Math.floor(h / 2)));
  if (k === 0) {
    d.rect(x, y, w, h, c, alpha);
    return;
  }
  for (let i = 0; i < k; i++) {
    const inset = k - i;
    const ww = w - inset * 2;
    if (ww <= 0) continue;
    d.rect(x + inset, y + i, ww, 1, c, alpha);
    d.rect(x + inset, y + h - 1 - i, ww, 1, c, alpha);
  }
  const midH = h - k * 2;
  if (midH > 0) d.rect(x, y + k, w, midH, c, alpha);
}

/** Stepped outline matching cutRect. */
export function cutFrame(
  d: Draw, x: number, y: number, w: number, h: number,
  c: C | number, alpha = 1, cut = 2,
): void {
  const k = Math.max(0, Math.min(cut, Math.floor(w / 2), Math.floor(h / 2)));
  if (k === 0) {
    d.frameRect(x, y, w, h, c, alpha);
    return;
  }
  for (let i = 0; i < k; i++) {
    const inset = k - i;
    d.rect(x + inset, y + i, w - inset * 2, 1, c, alpha);
    d.rect(x + inset, y + h - 1 - i, w - inset * 2, 1, c, alpha);
  }
  d.rect(x, y + k, 1, h - k * 2, c, alpha);
  d.rect(x + w - 1, y + k, 1, h - k * 2, c, alpha);
}

/** Trims text to a pixel width with a trailing ellipsis-style dot. */
export function clipText(text: string, px: number): string {
  if (textWidth(text) <= px) return text;
  let out = text;
  while (out.length > 1 && textWidth(`${out}.`) > px) out = out.slice(0, -1);
  return `${out.trimEnd()}.`;
}

/** A calm indigo dock card: stepped corners, luminous rim, dark glass body,
 *  top spectrum rail and a soft halo when something wants attention. */
export function dockCard(
  d: Draw, x: number, y: number, w: number, h: number,
  o: { accent: C | number; alpha?: number; halo?: number; fill?: C | number },
): void {
  const a = o.alpha ?? 1;
  const accent = o.accent;
  const halo = o.halo ?? 0;
  const cut = h >= 18 && w >= 28 ? 2 : 1;
  if (halo > 0) {
    cutRect(d, x - 2, y - 2, w + 4, h + 4, accent, 0.10 * halo * a, 3);
    cutRect(d, x - 1, y - 1, w + 2, h + 2, accent, 0.16 * halo * a, 3);
  }
  cutRect(d, x + 2, y + 3, w, h, C.Void, 0.34 * a, cut);
  cutRect(d, x + 1, y + 2, w, h, C.InkDeep, 0.38 * a, cut);
  cutRect(d, x, y, w, h, accent, 0.80 * a, cut);
  cutRect(d, x + 1, y + 1, w - 2, h - 2, o.fill ?? C.PanelDeep, Math.min(1, 0.96 * a), cut);
  // cool glass wash toward the top
  const wash = Math.min(6, h - 4);
  for (let i = 0; i < wash; i++) {
    const k = 1 - i / wash;
    d.rect(x + 3, y + 2 + i, w - 6, 1, C.Panel, 0.26 * k * a);
  }
  // top rail: accent -> violet -> pink
  const span = w - 8;
  if (span >= 6) {
    const r1 = Math.round(span * 0.58);
    const r2 = Math.round(span * 0.24);
    d.rect(x + 4, y, r1, 1, accent, 0.96 * a);
    d.rect(x + 4 + r1, y, r2, 1, C.VioletGlow, 0.88 * a);
    d.rect(x + 4 + r1 + r2, y, span - r1 - r2, 1, C.PinkGlow, 0.9 * a);
  }
  d.rect(x + 3, y + 2, w - 6, 1, C.White, 0.16 * a);
  d.rect(x + 3, y + h - 3, w - 6, 1, C.Void, 0.32 * a);
  d.rect(x + 2, y + 2, 1, 1, C.White, 0.55 * a);
}

/** Centred copy label (used for the rare-fish ribbon and the card hint).
 *  Returns the chip width. */
export function dockTag(
  d: Draw, cx: number, y: number, text: string,
  o: { fg: C | number; accent: C | number; bg?: C | number; alpha?: number; h?: number; padX?: number },
): number {
  const h = o.h ?? 11;
  const pad = o.padX ?? 5;
  const w = textWidth(text) + pad * 2;
  const a = o.alpha ?? 1;
  const x = Math.round(cx - w / 2);
  cutRect(d, x, y, w, h, o.bg ?? C.PanelDeep, 0.98 * a, 2);
  cutFrame(d, x, y, w, h, o.accent, 0.9 * a, 2);
  d.rect(x + 2, y + 1, w - 4, 1, C.White, 0.18 * a);
  d.textCentered(text, Math.round(cx), y + Math.floor((h - 7) / 2), o.fg, undefined, a);
  return w;
}

/** Four-point pixel sparkle for tiny celebratory accents. */
export function sparkle(
  d: Draw, x: number, y: number, color: C | number, alpha = 1, size = 1,
): void {
  const a = Math.max(0, Math.min(1, alpha));
  if (a <= 0) return;
  d.rect(x - size, y, size * 2 + 1, 1, color, a);
  d.rect(x, y - size, 1, size * 2 + 1, color, a);
  d.rect(x, y, 1, 1, C.White, a * 0.9);
}
