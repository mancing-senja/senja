import { MAP_H, MAP_W, TILE } from '../../shared/constants';
import { C } from '../art/palette';
import type { Draw } from '../render/draw';
import { view } from '../engine/view';
import { DISTRICTS } from '../world/districts';
import { EAST_OUTPOST, SOUTH_OUTPOST } from '../world/map';
import { observedPlayerPosition } from './ai-thoughts';
import { textWidth } from '../art/font';

interface Mark {
  label: string;
  tx: number;
  ty: number;
  col: C;
  dx?: number;
  dy?: number;
}

/** Hand-map landmarks. They deliberately point to regions, not every secret
 * spot or NPC: enough to stop getting lost without turning exploration into
 * a checklist/GPS. */
const MARKS: Mark[] = [
  { label: 'Kampung Danau', tx: 92, ty: 22, col: C.Lantern },
  { label: 'Dermaga', tx: 74, ty: 20, col: C.Foam },
  { label: 'Kebun', tx: 86, ty: 38, col: C.GrassLt },
  { label: 'Benteng Lama', tx: 18, ty: 30, col: C.StonePale },
  { label: 'Dermaga Neon', tx: 158, ty: 26, col: C.NeonCyan },
  { label: 'Rimbun Cahaya', tx: 84, ty: 82, col: C.ArcaneLt },
  { label: 'Pos Timur', tx: EAST_OUTPOST.cx, ty: EAST_OUTPOST.cy, col: C.Amber },
  { label: 'Kampung Selatan', tx: SOUTH_OUTPOST.cx, ty: SOUTH_OUTPOST.cy, col: C.GrassLt },
];

interface Rect { x: number; y: number; w: number; h: number; }

function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** Picks a label corner around a mark that stays inside the map and does
 *  not collide with the legend, another label, or a marker pip. The old
 *  hand-tuned dx/dy pairs put "Kampung Danau" straight through "Benteng
 *  Lama" because the two points are only ~10px apart on this projection. */
function placeLabel(
  label: string, px: number, py: number, mx: number, my: number, mw: number, mh: number,
  taken: Rect[],
): Rect {
  const w = textWidth(label);
  const h = 7;
  const pad = 2;
  const candidates: Array<[number, number]> = [
    [px + 5, py - 4],                 // right
    [px - w - 5, py - 4],             // left
    [px + 5, py - 12],                // up-right
    [px - w - 5, py - 12],            // up-left
    [px - Math.round(w / 2), py + 5], // below
    [px - Math.round(w / 2), py - 13],// above
    [px + 4, py + 5],                 // down-right
    [px - w - 4, py + 5],             // down-left
    [px + 11, py - 18],
    [px - w - 11, py - 18],
    [px - Math.round(w / 2), py + 13],
    [px - Math.round(w / 2), py - 21],
    [px + 12, py + 11],
    [px - w - 12, py + 11],
  ];
  const fits = (r: Rect): boolean =>
    r.x >= mx + 3 && r.y >= my + 2
    && r.x + r.w <= mx + mw - 3 && r.y + r.h <= my + mh - 3;

  for (const [cx, cy] of candidates) {
    const r: Rect = { x: Math.round(cx), y: Math.round(cy), w, h };
    if (!fits(r)) continue;
    const block: Rect = { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 };
    if (taken.some((o) => overlaps(block, o))) continue;
    return r;
  }
  // Last resort: clip into the map rather than drawing over the border.
  return {
    x: Math.max(mx + 3, Math.min(mx + mw - w - 3, Math.round(px + 5))),
    y: Math.max(my + 2, Math.min(my + mh - h - 3, Math.round(py - 4))),
    w, h,
  };
}

export function drawWorldMapPanel(
  d: Draw, options: { top?: number; touch?: boolean } = {},
): void {
  const w = 286;
  const h = 160;
  const x = Math.max(0, Math.round(view.w / 2 - w / 2));
  const y = options.top ?? Math.round(view.h / 2 - h / 2);
  const mx = x + 17;
  const my = y + 23;
  const mw = 252;
  const mh = 135;
  const sx = mw / MAP_W;
  const sy = mh / MAP_H;

  d.panel(x, y, w, h, 1, C.Lantern);
  d.text('PETA SENJA', x + 8, y + 7, C.Lantern);
  d.text('bukan GPS — cuma biar ga nyasar', x + 74, y + 7, C.Mist, 0.75);

  // Paper-like dark land. The northern waterline is intentionally stylised;
  // the actual coast still has to be discovered on foot.
  d.rect(mx - 2, my - 2, mw + 4, mh + 4, C.InkDeep, 0.98);
  d.rect(mx, my, mw, mh, C.ForestDp, 0.78);
  d.rect(mx, my, mw, Math.round(25 * sy), C.WaterDp, 0.96);
  d.rect(mx, my + Math.round(20 * sy), mw, Math.max(1, Math.round(3 * sy)), C.Water, 0.45);

  // A remembered river line and swamp hint are enough to orient north/south
  // without reproducing every generated shoreline tile.
  const riverX = mx + Math.round(130 * sx);
  d.rect(riverX, my + Math.round(20 * sy), Math.max(1, Math.ceil(sx * 2)), Math.round(47 * sy), C.Water, 0.8);
  d.rect(mx + Math.round(41 * sx), my + Math.round(54 * sy), Math.round(12 * sx), Math.round(10 * sy), C.WaterSh, 0.45);

  // Genre districts use the same palette language as the world itself.
  for (const dz of DISTRICTS) {
    const col = dz.genre === 'medieval' ? C.Stone
      : dz.genre === 'cyber' ? C.NeonCyan
      : C.Arcane;
    const rx = mx + Math.round(dz.tx0 * sx);
    const ry = my + Math.round(dz.ty0 * sy);
    const rw = Math.max(2, Math.round((dz.tx1 - dz.tx0 + 1) * sx));
    const rh = Math.max(2, Math.round((dz.ty1 - dz.ty0 + 1) * sy));
    d.rect(rx, ry, rw, rh, col, 0.22);
    d.rect(rx, ry, rw, 1, col, 0.75);
  }

  // Settlements outside the three genre districts.
  markArea(d, mx, my, sx, sy, EAST_OUTPOST.cx, EAST_OUTPOST.cy, EAST_OUTPOST.reach, C.Amber);
  markArea(d, mx, my, sx, sy, SOUTH_OUTPOST.cx, SOUTH_OUTPOST.cy, SOUTH_OUTPOST.reach, C.GrassLt);

  // The legend sits in the top-left corner of the map; reserve it before
  // placing any labels so nothing is drawn through it.
  const legendW = textWidth('utara / danau');
  const taken: Rect[] = [
    { x: 2, y: 2, w: legendW + 8, h: 12 },
    ...MARKS.map((m) => ({
      x: mx + Math.round(m.tx * sx) - 3,
      y: my + Math.round(m.ty * sy) - 3,
      w: 7,
      h: 7,
    })),
  ];

  for (const mark of MARKS) {
    const px = mx + Math.round(mark.tx * sx);
    const py = my + Math.round(mark.ty * sy);
    d.rect(px - 1, py - 1, 3, 3, mark.col, 0.95);
    const r = placeLabel(mark.label, px, py, mx, my, mw, mh, taken);
    taken.push({ x: r.x - 2, y: r.y - 2, w: r.w + 4, h: r.h + 4 });
    d.text(mark.label, r.x, r.y, mark.col, 0.9);
  }

  drawPlayerMark(d, mx, my, sx, sy);

  d.text('utara / danau', mx + 4, my + 4, C.Foam, 0.65);
  d.text(
    options.touch ? 'TUTUP di tombol bawah   titik kuning = kamu' : 'k / esc tutup   titik kuning = kamu',
    x + 8, y + h - 10, C.Mist, 0.78,
  );
}

function markArea(
  d: Draw, mx: number, my: number, sx: number, sy: number,
  tx: number, ty: number, reach: number, col: C,
): void {
  const x = mx + Math.round((tx - reach) * sx);
  const y = my + Math.round((ty - reach) * sy);
  const w = Math.max(3, Math.round(reach * 2 * sx));
  const h = Math.max(3, Math.round(reach * 2 * sy));
  d.rect(x, y, w, h, col, 0.14);
  d.rect(x, y, w, 1, col, 0.55);
}

function drawPlayerMark(d: Draw, mx: number, my: number, sx: number, sy: number): void {
  const pos = observedPlayerPosition();
  if (!pos) return;

  // The game's debug snapshot already knows whether the actor currently uses
  // interior coordinates. Hide the world marker indoors instead of lying and
  // placing the player in the far west of the overworld.
  const dbg = (window as unknown as { __dbg?: () => { indoors?: unknown } }).__dbg?.();
  if (dbg?.indoors) {
    d.text('kamu lagi di dalam bangunan', mx + 68, my + 121, C.Lantern, 0.85);
    return;
  }

  const tx = Math.max(0, Math.min(MAP_W - 1, pos.x / TILE));
  const ty = Math.max(0, Math.min(MAP_H - 1, pos.y / TILE));
  const px = mx + Math.round(tx * sx);
  const py = my + Math.round(ty * sy);
  const pulse = Math.floor(performance.now() / 280) % 2 === 0;
  if (pulse) d.rect(px - 3, py - 3, 7, 7, C.Lantern, 0.22);
  d.rect(px - 2, py - 2, 5, 5, C.InkDeep, 0.9);
  d.rect(px - 1, py - 1, 3, 3, C.Lantern, 1);
  d.rect(px, py, 1, 1, C.White, 1);
}
