/** The local player controller, plus the interpolated stand-ins for
 *  everyone else in the room. */

import { PLAYER_SPEED, TILE } from '../../shared/constants';
import type { Facing, PlayerAction, PlayerState } from '../../shared/protocol';
import { CH_H, CH_W, type Pose, charKey } from '../art/character';
import { C } from '../art/palette';
import { Blend } from '../engine/batch';
import type { Input } from '../engine/input';
import { isWalkable, isWater, tileAt, Tile, type WorldMap } from '../world/map';
import { walkableI, type Interior } from '../world/interior';
import type { Draw } from '../render/draw';
import { textWidth } from '../art/font';
import type { Lighting } from '../world/lighting';
import {
  aiThoughtFor, observeThoughtNpc, observeThoughtPlayer, type ThoughtActorSnapshot,
} from './ai-thoughts';

/** Collision box at the feet, not the whole sprite — walking behind a tree
 *  should be possible, walking through its trunk should not. */
const FOOT_W = 8;
const FOOT_H = 5;
const BUBBLE_MAX_W = 108;
const BUBBLE_MAX_LINES = 3;

/** Display names stay friendly and are allowed to collide. Only while two
 * players with the same name share a room do remote name tags gain a tiny
 * connection suffix, so nobody has to permanently become "Dimas42" just
 * because another Dimas happens to be fishing tonight. */
const duplicatePlayerNames = new Set<string>();
window.addEventListener('senja:players', (e) => {
  const players = (e as CustomEvent<Array<{ name: string }>>).detail;
  duplicatePlayerNames.clear();
  if (!Array.isArray(players)) return;
  const counts = new Map<string, number>();
  for (const p of players) {
    const key = String(p?.name ?? '').trim().toLowerCase();
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  for (const [name, count] of counts) if (count > 1) duplicatePlayerNames.add(name);
});

export interface Actor {
  x: number;
  y: number;
  facing: Facing;
  action: PlayerAction['kind'];
  name: string;
  /** Index into LOOKS — which character this is, not just what colour. */
  hue: number;
  /** Seconds of accumulated walk animation. */
  animT: number;
  /** Per-character phase offset, so idles are not synchronised. */
  idleSeed: number;
  bobber: { x: number; y: number } | null;
  /** True while this actor has a line on screen. Only villagers set it. */
  talking?: boolean;
  /** Short-lived world-space text. Chat and NPC intent share one renderer. */
  bubbleText?: string;
  bubbleT?: number;
  bubbleKind?: 'chat' | 'thought';
  /** NPCs can opt into line rendering without changing the main render loop. */
  autoFishingLine?: boolean;
  /** Optional live line feel. Remote/NPC anglers fall back to a relaxed line. */
  fishingTension?: number;
  fishingRodAngle?: number;
  fishingDragSlip?: number;
  boat?: boolean;
}

export class LocalPlayer implements Actor {
  x: number;
  y: number;
  facing: Facing = 'up';
  action: PlayerAction['kind'] = 'idle';
  animT = 0;
  idleSeed = Math.random() * 10;
  bobber: { x: number; y: number } | null = null;
  fishingTension = 0.35;
  fishingRodAngle = 0.35;
  fishingDragSlip = 0;
  bubbleText = '';
  bubbleT = 0;
  bubbleKind: 'chat' | 'thought' = 'chat';
  coins = 0;
  caught = 0;
  /** Set by the fishing system to lock movement during a cast. */
  locked = false;
  boat = false;

  constructor(public name: string, public hue: number, map: WorldMap) {
    this.x = map.spawnX;
    this.y = map.spawnY;
    // Net.chat emits immediately, so the sender sees their words over their
    // own head even offline and before the room server echoes them to the log.
    window.addEventListener('senja:local-chat', (e) => {
      const text = cleanBubbleText((e as CustomEvent<string>).detail);
      if (!text) return;
      this.bubbleText = text;
      this.bubbleKind = 'chat';
      this.bubbleT = bubbleDuration(text);
    });
  }

  update(dt: number, input: Input, map: WorldMap): void {
    this.tickBubble(dt);
    if (this.locked) {
      this.animT = 0;
      return;
    }

    const a = input.axis();
    if (a.x === 0 && a.y === 0) {
      this.action = 'idle';
      this.animT = 0;
      return;
    }

    this.action = 'walk';
    this.animT += dt;

    // Facing prefers the dominant axis, and sticks to the horizontal when
    // moving diagonally — reads better with only three sprite directions.
    if (Math.abs(a.x) > 0.01) this.facing = a.x > 0 ? 'right' : 'left';
    else if (a.y !== 0) this.facing = a.y > 0 ? 'down' : 'up';

    const step = (this.boat ? PLAYER_SPEED * 1.5 : PLAYER_SPEED) * dt;
    this.moveAxis(map, a.x * step, 0);
    this.moveAxis(map, 0, a.y * step);
  }

  /** Same controller, different collision source. Interiors are their own
   *  small map, so they cannot share `canStand`. */
  updateIndoors(dt: number, input: Input, it: Interior): void {
    this.tickBubble(dt);
    const a = input.axis();
    if (a.x === 0 && a.y === 0) {
      this.action = 'idle';
      this.animT = 0;
      return;
    }
    this.action = 'walk';
    this.animT += dt;
    if (Math.abs(a.x) > 0.01) this.facing = a.x > 0 ? 'right' : 'left';
    else if (a.y !== 0) this.facing = a.y > 0 ? 'down' : 'up';

    const step = PLAYER_SPEED * dt;
    for (const [dx, dy] of [[a.x * step, 0], [0, a.y * step]] as const) {
      if (dx === 0 && dy === 0) continue;
      const nx = this.x + dx;
      const ny = this.y + dy;
      if (canStandIn(it, nx, ny)) {
        this.x = nx;
        this.y = ny;
      }
    }
  }

  private tickBubble(dt: number): void {
    if (this.bubbleT <= 0) return;
    this.bubbleT = Math.max(0, this.bubbleT - dt);
    if (this.bubbleT === 0) this.bubbleText = '';
  }

  /** Axis-separated movement so sliding along a wall feels smooth rather
   *  than sticking at corners. */
  private moveAxis(map: WorldMap, dx: number, dy: number): void {
    if (dx === 0 && dy === 0) return;
    const nx = this.x + dx;
    const ny = this.y + dy;
    if (canStand(map, nx, ny, this.boat)) {
      this.x = nx;
      this.y = ny;
      return;
    }
    // Try a reduced step so approaching a wall does not stop short of it.
    for (const f of [0.5, 0.25]) {
      const px = this.x + dx * f;
      const py = this.y + dy * f;
      if (canStand(map, px, py, this.boat)) {
        this.x = px;
        this.y = py;
        return;
      }
    }
  }
}

export function canStandIn(it: Interior, x: number, y: number): boolean {
  const l = Math.floor((x - FOOT_W / 2) / TILE);
  const r = Math.floor((x + FOOT_W / 2 - 1) / TILE);
  const t = Math.floor((y - FOOT_H) / TILE);
  const b = Math.floor((y - 1) / TILE);
  for (let ty = t; ty <= b; ty++) {
    for (let tx = l; tx <= r; tx++) {
      if (!walkableI(it, tx, ty)) return false;
    }
  }
  return true;
}

export function canStand(map: WorldMap, x: number, y: number, boat = false): boolean {
  const l = Math.floor((x - FOOT_W / 2) / TILE);
  const r = Math.floor((x + FOOT_W / 2 - 1) / TILE);
  const t = Math.floor((y - FOOT_H) / TILE);
  const b = Math.floor((y - 1) / TILE);
  for (let ty = t; ty <= b; ty++) {
    for (let tx = l; tx <= r; tx++) {
      const tile = tileAt(map, tx, ty);
      if (boat) {
        if (!isWater(tile) && tile !== Tile.Dock) return false;
      } else {
        if (!isWalkable(map, tx, ty)) return false;
      }
    }
  }
  return true;
}

/** A remote player. Positions arrive at the server tick rate; everything
 *  between ticks is interpolated so nobody teleports. */
export class RemotePlayer implements Actor {
  x: number;
  y: number;
  private tx: number;
  private ty: number;
  facing: Facing = 'down';
  action: PlayerAction['kind'] = 'idle';
  animT = 0;
  idleSeed = Math.random() * 10;
  bobber: { x: number; y: number } | null = null;
  coins = 0;
  caught = 0;
  boat = false;
  /** Fades in on join and out on leave. */
  fade = 0;
  leaving = false;

  constructor(public id: string, public name: string, public hue: number, s: PlayerState) {
    this.x = this.tx = s.x;
    this.y = this.ty = s.y;
    this.facing = s.facing;
    this.action = s.action;
  }

  applySnapshot(s: PlayerState): void {
    this.tx = s.x;
    this.ty = s.y;
    this.facing = s.facing;
    this.action = s.action;
    this.bobber = s.bobber;
    this.coins = s.coins;
    this.caught = s.caught;
    this.boat = s.boat ?? false;
  }

  update(dt: number): void {
    // Exponential smoothing, frame-rate independent.
    const k = 1 - Math.pow(0.0005, dt);
    const moved = Math.hypot(this.tx - this.x, this.ty - this.y);
    this.x += (this.tx - this.x) * k;
    this.y += (this.ty - this.y) * k;
    if (this.action === 'walk' || moved > 0.6) this.animT += dt;
    else this.animT = 0;
    this.fade = this.leaving
      ? Math.max(0, this.fade - dt * 2.5)
      : Math.min(1, this.fade + dt * 3);
  }
}

/** Exported so a test can assert which pose an actor is actually in —
 *  reading that off a screenshot of a sixteen-pixel sprite is guesswork. */
export function poseOf(a: Actor, clock: number): Pose {
  return poseFor(a, clock);
}

function poseFor(a: Actor, clock: number): Pose {
  switch (a.action) {
    case 'cast':
    case 'wait':
      return 'hold';
    case 'reel':
      return 'pull';
    case 'tend': {
      // A slow two-beat swing, offset per character so a row of villagers
      // working the plots does not move as one machine.
      const beat = (clock * 1.6 + a.idleSeed) % 2;
      return beat < 1.2 ? 'tend0' : 'tend1';
    }
    case 'walk': {
      const f = Math.floor(a.animT * 8) % 4;
      return (['walk0', 'walk1', 'walk2', 'walk3'] as const)[f];
    }
    default: {
      const phase = clock + a.idleSeed;
      // Mid-sentence, the head nods. A villager who talks without moving
      // reads as a vending machine — and the nod is faster than the breath,
      // so the two never look like the same animation.
      if (a.talking) return Math.floor(phase * 3.2) % 2 === 0 ? 'idle' : 'talk';
      // Standing still is still animated. A slow breath, plus a blink on a
      // per-character offset so a crowd never blinks in unison.
      const blinkCycle = 4.4 + (a.idleSeed % 2.6);
      if (phase % blinkCycle < 0.13) return 'blink';
      return Math.floor(phase * 0.7) % 2 === 0 ? 'idle' : 'idle2';
    }
  }
}

function dirFor(f: Facing): { dir: 'front' | 'back' | 'side'; flip: boolean } {
  if (f === 'up') return { dir: 'back', flip: false };
  if (f === 'down') return { dir: 'front', flip: false };
  return { dir: 'side', flip: f === 'left' };
}

/** A name is a social label, not an account identifier. The local player is
 * explicitly marked, and duplicate remote names get a temporary room number
 * derived from their connection id. The suffix disappears again when the
 * collision does, and is never written to the saved profile. */
function actorNameLabel(a: Actor): { text: string; mine: boolean } {
  if (a instanceof LocalPlayer) return { text: `${a.name} (kamu)`, mine: true };
  if (a instanceof RemotePlayer && duplicatePlayerNames.has(a.name.trim().toLowerCase())) {
    const short = a.id.replace(/^p/, '') || a.id.slice(-2);
    return { text: `${a.name} · ${short}`, mine: false };
  }
  return { text: a.name, mine: false };
}

export function drawActor(
  d: Draw, a: Actor, L: Lighting, clock: number, alpha = 1, showName = true,
): void {
  const { dir, flip } = dirFor(a.facing);
  const pose = poseFor(a, clock);
  const key = charKey(a.hue, dir, pose);
  const x = Math.round(a.x - CH_W / 2);
  const y = Math.round(a.y - CH_H);

  if (a.autoFishingLine && a.bobber) drawFishingLine(d, a, clock);

  // Contact shadow plus a cast shadow leaning away from the sun. The
  // contact patch is what stops the character floating; the cast shadow is
  // what ties them to the time of day.
  const shadowA = (0.26 + (1 - L.night) * 0.22) * alpha;
  d.castShadow(a.x, a.y - 1, 11, 6, L.sunX, L.sunY, shadowA * 0.75);
  d.sprite('shadow', a.x - 8, a.y - 5, { tint: [0, 0, 0], flat: true, alpha: shadowA });

  if (a.boat) {
    const by = a.y - 1 + Math.sin(clock * 2 + a.x) * 1;
    // Water ripple / wake behind the boat
    d.rect(x - 16, by + 2, 32, 6, C.WaterBr, alpha * 0.4);
    
    // Draw the new pixel-art rowboat sprite
    // The sprite is 32x24. To center it on the player's feet (x, a.y), 
    // we offset by -16 for x and -12 for y.
    d.sprite('rowboat', x - 16, by - 12, { alpha });
  }

  d.sprite(key, x, y + (a.boat ? -3 + Math.sin(clock * 2 + a.x) * 1 : 0), { flipX: flip, alpha });

  // Warm rim on the sunlit side at dawn and dusk.
  if (L.rim > 0.3) {
    d.sprite(key, x - 1, y, {
      flipX: flip,
      tint: [L.sunColor[0], L.sunColor[1], L.sunColor[2]],
      alpha: alpha * (L.rim - 0.3) * 0.5,
      blend: Blend.Add,
      flat: true,
    });
  }

  const label = actorNameLabel(a);
  if (label.mine) {
    observeThoughtPlayer(a.x, a.y);
  } else {
    const thoughtNpc = thoughtSnapshot(a);
    if (thoughtNpc) observeThoughtNpc(thoughtNpc);
  }

  const showLabel = (showName || label.mine) && Boolean(label.text);
  if (showLabel) {
    // Labels are queued and painted after every world sprite. Drawn inline
    // with the actor, a house or tree with a taller y-sort key painted over
    // the name and cut "Nadia (kamu)" in half whenever she stood beside a
    // doorway.
    pendingLabels.push({ text: label.text, x: a.x, y: y - 10, mine: label.mine, alpha });
  }

  drawActorBubble(d, a, y - (showLabel ? 20 : 10), alpha);
}

interface PendingLabel {
  text: string;
  x: number;
  y: number;
  mine: boolean;
  alpha: number;
}

let pendingLabels: PendingLabel[] = [];

/** Clear the name-label queue once per frame, before actors are drawn. */
export function beginActorLabels(): void {
  pendingLabels = [];
}

/** Paint the queued name tags above the world, still below the HUD.
 *
 *  Two actors standing close enough to talk also share a label baseline.
 *  Without collision handling "Mbah Tarno" and "Tester (kamu)" merge into
 *  one unreadable word. The local player's tag keeps its anchor row and
 *  other tags step up or down a row until they no longer overlap. */
export function drawActorLabels(d: Draw): void {
  if (pendingLabels.length === 0) return;
  const placed: Array<{ x: number; y: number; w: number; h: number }> = [];
  const ordered = [...pendingLabels].sort((a, b) => Number(b.mine) - Number(a.mine));
  const collides = (x: number, y: number, w: number, h: number): boolean =>
    placed.some((r) => x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + h > r.y);
  for (const l of ordered) {
    const w = textWidth(l.text);
    const nx = Math.round(l.x - w / 2);
    let ny = l.y;
    for (const off of [0, -9, 9, -18, 18, -27, 27]) {
      if (!collides(nx - 2, l.y + off - 1, w + 4, 9)) {
        ny = l.y + off;
        break;
      }
    }
    const box = { x: nx - 2, y: ny - 1, w: w + 4, h: 9 };
    placed.push(box);
    d.rect(box.x, box.y, box.w, box.h, C.InkDeep, 0.48 * l.alpha);
    d.text(l.text, nx, ny, l.mine ? C.Lantern : C.White, l.alpha);
  }
  pendingLabels = [];
}

function thoughtSnapshot(a: Actor): ThoughtActorSnapshot | null {
  if (a.bubbleKind !== 'thought') return null;
  const raw = a as Actor & {
    mind?: { id?: string; register?: string };
    scheduleState?: { phase?: string; rainAdjusted?: boolean };
    activity?: string;
    goal?: string;
    destination?: string;
  };
  const id = raw.mind?.id;
  const register = raw.mind?.register;
  const phase = raw.scheduleState?.phase;
  if (!id || (register !== 'cozy' && register !== 'medieval' && register !== 'cyber' && register !== 'fantasy')) return null;
  if (phase !== 'pagi' && phase !== 'siang' && phase !== 'senja' && phase !== 'malam') return null;
  if (!raw.activity || !raw.goal || !raw.destination) return null;
  return {
    id,
    name: a.name,
    register,
    phase,
    rainAdjusted: raw.scheduleState?.rainAdjusted === true,
    activity: raw.activity,
    goal: raw.goal,
    destination: raw.destination,
    x: a.x,
    y: a.y,
  };
}

function drawActorBubble(d: Draw, a: Actor, anchorY: number, alpha: number): void {
  const localText = cleanBubbleText(a.bubbleText);
  const localT = Number(a.bubbleT ?? 0);
  const meta = thoughtSnapshot(a);
  const ai = meta ? aiThoughtFor(meta.id) : null;

  // Intent thoughts — AI or deterministic fallback — all pass through the
  // shared crowd queue. That means walking into five villagers produces one
  // readable inner voice at a time instead of five simultaneous bubbles.
  // Concrete reactions such as a fresh catch stay immediate because they
  // describe something that just visibly happened rather than idle intent.
  const concreteReaction = a.bubbleKind === 'thought' && /\bdapat\b/i.test(localText);
  const queuedIntent = Boolean(meta && a.bubbleKind === 'thought' && !concreteReaction);
  if (queuedIntent && !ai) return;

  const text = cleanBubbleText(queuedIntent ? ai?.text : localText);
  const t = queuedIntent ? Number(ai?.seconds ?? 0) : localT;
  const kind = queuedIntent ? 'thought' : a.bubbleKind;
  if (!text || t <= 0) return;

  const lines = wrapBubble(text);
  if (!lines.length) return;
  const w = Math.max(...lines.map(textWidth));
  const h = lines.length * 8;
  const x = Math.round(a.x - w / 2);
  const y = Math.round(anchorY - h - 4);
  const fade = Math.min(1, t / 0.35) * alpha;

  d.rect(x - 4, y - 3, w + 8, h + 6, C.InkDeep, 0.88 * fade);
  d.rect(x - 3, y - 2, w + 6, h + 4, C.White, 0.12 * fade);
  for (let i = 0; i < lines.length; i++) {
    d.text(lines[i], x, y + i * 8, kind === 'thought' ? C.Pale : C.White, fade);
  }

  if (kind === 'thought') {
    d.rect(a.x - 2, anchorY - 2, 3, 3, C.InkDeep, 0.82 * fade);
    d.rect(a.x + 2, anchorY + 2, 2, 2, C.InkDeep, 0.72 * fade);
  } else {
    d.rect(a.x - 2, anchorY - 3, 4, 4, C.InkDeep, 0.85 * fade);
  }
}

function wrapBubble(raw: string): string[] {
  const words = raw.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (!line || textWidth(next) <= BUBBLE_MAX_W) {
      line = next;
      continue;
    }
    lines.push(line);
    line = word;
    if (lines.length >= BUBBLE_MAX_LINES) break;
  }
  if (lines.length < BUBBLE_MAX_LINES && line) lines.push(line);
  if (lines.length === BUBBLE_MAX_LINES && words.join(' ') !== lines.join(' ')) {
    let last = lines[BUBBLE_MAX_LINES - 1];
    while (last.length > 1 && textWidth(`${last}...`) > BUBBLE_MAX_W) last = last.slice(0, -1);
    lines[BUBBLE_MAX_LINES - 1] = `${last.trimEnd()}...`;
  }
  return lines;
}

function cleanBubbleText(value: unknown): string {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120)
    : '';
}

function bubbleDuration(text: string): number {
  return Math.max(3.2, Math.min(6.5, 2.5 + text.length / 24));
}

/** Rod and line, drawn from the hand to the bobber. Pure geometry — no
 *  sprite needed, and it means the line can sag correctly at any angle. */
export function drawFishingLine(d: Draw, a: Actor, time: number): void {
  if (!a.bobber) return;
  const hand = handPos(a);
  const bx = a.bobber.x;
  const by = a.bobber.y;

  const tension = Math.max(0, Math.min(1, a.fishingTension ?? 0.35));
  const rodAngle = Math.max(0, Math.min(1, a.fishingRodAngle ?? 0.35));
  const dragSlip = Math.max(0, Math.min(1, a.fishingDragSlip ?? 0));

  // Rod follows live pressure. A lifted rod reaches a little farther and the
  // tip rises; lowering for reel recovery visibly drops it again.
  const ang = Math.atan2(by - hand.y, bx - hand.x);
  const rodLen = 11 + rodAngle * 2.5;
  const rx = hand.x + Math.cos(ang) * rodLen;
  const ry = hand.y + Math.sin(ang) * rodLen - (2.5 + rodAngle * 3.5);

  // Rod: a dark shadow stroke, a warm wood body and a single honey highlight
  // near the grip so it reads as varnished cane instead of a brown stick.
  plot(d, hand.x, hand.y + 1, rx, ry + 1, C.InkDeep, 0.45);
  plot(d, hand.x, hand.y, rx, ry, C.WoodDk, 0.95);
  plot(d, hand.x + 0.4, hand.y - 0.2, rx, ry - 0.2, C.Wood, 0.75);
  const midX = hand.x + (rx - hand.x) * 0.45;
  const midY = hand.y + (ry - hand.y) * 0.45;
  d.rect(Math.round(midX), Math.round(midY), 1, 1, C.Amber, 0.8);
  // Reel seat / guide ring: two cool pixels near the grip catch the sky.
  d.rect(Math.round(hand.x + (rx - hand.x) * 0.16), Math.round(hand.y + (ry - hand.y) * 0.16), 1, 1, C.Cream, 0.8);
  d.rect(Math.round(rx), Math.round(ry), 1, 1, C.Lemon, 0.8);

  // Tight line straightens; slack bows. Drag slip adds a tiny travelling
  // vibration so the reel can be read in-world before the warning text lands.
  const sag = 5.8 - tension * 4.2 + dragSlip * 1.4
    + Math.sin(time * (1.7 + dragSlip * 4)) * (0.55 + dragSlip * 0.9);
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = rx + (bx - rx) * t;
    const y = ry + (by - ry) * t + Math.sin(t * Math.PI) * sag;
    // Shadow thread sits one pixel below, then the bright line over it.
    d.rect(x, y + 1, 1, 1, C.InkDeep, 0.22);
    // Line colour tells the story before the HUD does: slack is misty, a
    // healthy hold is cream, high tension warms to lemon, and the last few
    // percent blush coral. Never a flashing alarm, only a temperature.
    const lineCol = tension <= 0.08 ? C.Mist
      : tension >= 0.94 ? C.Coral
        : tension >= 0.72 ? C.Lemon : C.Cream;
    d.rect(x, y, 1, 1, lineCol, 0.58);
    // A tiny bead of light travels down the line toward the float, showing
    // which way the water is pulling without adding any UI.
    if (i === Math.floor((time * 2.2) % (steps + 1))) {
      d.rect(x, y, 1, 1, C.White, 0.8);
    }
  }
}

export function handPos(a: Actor): { x: number; y: number } {
  const up = a.facing === 'up';
  const side = a.facing === 'left' || a.facing === 'right';
  const dx = side ? (a.facing === 'right' ? 5 : -5) : 5;
  return { x: a.x + dx, y: a.y - (up ? 15 : 14) };
}

/** Mirrored copy of a character in the water — used when someone is
 *  standing out on the pier. */
export function drawActorReflection(d: Draw, a: Actor, time: number): void {
  const { dir, flip } = dirFor(a.facing);
  const key = charKey(a.hue, dir, poseFor(a, time));
  d.reflection(key, a.x, a.y, time, 0.3, 0.58, flip);
}

function plot(d: Draw, x0: number, y0: number, x1: number, y1: number, col: C, alpha = 1): void {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    d.rect(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 1, 1, col, alpha);
  }
}
