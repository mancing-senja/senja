/** The character creator.
 *
 *  Nine choices, packed into the integer `art/custom.ts` defines. The screen
 *  exists because thirteen million appearances are worth nothing if there is
 *  no way to pick one.
 *
 *  **The preview does not go through the atlas.** Everything else in the game
 *  is baked into one texture at boot, which is why it is fast and why nothing
 *  looks like an asset flip — but it also means changing an appearance costs a
 *  whole rebake. Rebaking on every arrow press would make the creator feel
 *  broken even if it were fast enough, because the response would be a stutter
 *  instead of a change.
 *
 *  So the preview is drawn as rectangles, straight from the generated
 *  PixelCanvas: 16x24 pixels at 5x is under four hundred rects, which the
 *  batcher does not notice. The atlas is only touched once, on confirm.
 *
 *  Every change is visible immediately and nothing is committed until Enter,
 *  so a player can wander through the whole space and back out unchanged. */

import { view } from '../engine/view';
import { Blend } from '../engine/batch';
import { C } from '../art/palette';
import { textWidth } from '../art/font';
import type { Draw } from '../render/draw';
import type { Input } from '../engine/input';
import { PixelCanvas } from '../art/canvas';
import { CH_H, CH_W, framesForLooks } from '../art/character';
import { MAX_NAME_LEN } from '../../shared/constants';
import {
  NAME_POOL, OPTION_COUNT, lookFromCode, packLook, randomCode, unpackLook,
  type Choices,
} from '../art/custom';

/** The rows, in the order they are offered.
 *
 *  Hair before clothes, and skin before hair, because that is the order people
 *  build a character in: body, then head, then what it is wearing. Offering
 *  garment first means every later choice is made against a body you have not
 *  decided on yet.
 */
const ROWS: ReadonlyArray<readonly [keyof Choices, string]> = [
  ['skin', 'kulit'],
  ['hair', 'warna rambut'],
  ['hairStyle', 'gaya rambut'],
  ['head', 'tutup kepala'],
  ['headCol', 'warna topi'],
  ['garment', 'pakaian'],
  ['shirt', 'warna atasan'],
  ['pants', 'celana'],
  ['boot', 'sepatu'],
  ['lower', 'bawahan'],
];


/** What the creator hands back on confirm. The name is separate from the
 *  packed code because it is a string, and stuffing it into an integer to keep
 *  one return value would be a worse trade than two fields. */
export interface Made {
  code: number;
  name: string;
}

export class Creator {
  open = false;
  private choices: Choices;
  private name_ = '';
  /** True while the name field has the keyboard. */
  private typing = false;
  private caret = 0;
  private row = 0;
  /** Cached preview frame, rebuilt only when a choice actually changes. */
  private frame: PixelCanvas | null = null;
  private turn = 0;

  constructor(code: number, name: string, private input: Input) {
    this.choices = unpackLook(code);
    this.name_ = clean(name) || NAME_POOL[0];

    // Typed names need the raw keys, which `Input` deliberately does not give
    // out — it reports a set of held keys, not a stream of characters. So the
    // field listens on `window` while it has focus, exactly as the chat box
    // does, and `input.capture` keeps the game's own bindings from firing at
    // the same time.
    window.addEventListener('keydown', (e) => {
      if (!this.open || !this.typing) return;
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === 'Tab') {
        this.stopTyping();
        e.preventDefault();
        return;
      }
      if (e.key === 'Backspace') {
        this.name_ = this.name_.slice(0, -1);
        e.preventDefault();
        return;
      }
      // One printable character at a time. Letters, digits, space and a few
      // marks people put in names; nothing that could confuse the renderer or
      // arrive at another player as a control code.
      if (e.key.length === 1 && /[A-Za-z0-9 ._-]/.test(e.key)
        && this.name_.length < MAX_NAME_LEN) {
        this.name_ += e.key;
      }
      e.preventDefault();
    });
  }

  get name(): string {
    return clean(this.name_) || NAME_POOL[0];
  }

  private startTyping(): void {
    this.typing = true;
    this.input.capture(true);
  }

  private stopTyping(): void {
    this.typing = false;
    this.input.capture(false);
  }

  get code(): number {
    return packLook(this.choices);
  }

  show(): void {
    this.open = true;
    this.row = 0;
    this.frame = null;
    this.stopTyping();
  }

  /** Returns the chosen code once, on the frame the player confirms. */
  update(dt: number, input: Input): Made | null {
    if (!this.open) return null;
    this.turn += dt;

    // Row 0 is the name; the appearance rows follow it. The name sits at the
    // top because it is the first thing anyone decides and the only choice
    // here that other players will actually read.
    // While the name field has focus every key is a character, so nothing
    // below this runs — otherwise typing "was" would walk the cursor through
    // three rows on the way.
    if (this.typing) {
      this.caret += dt;
      return null;
    }

    const total = ROWS.length + 1;
    if (input.pressed('arrowdown', 's')) this.row = (this.row + 1) % total;
    if (input.pressed('arrowup', 'w')) this.row = (this.row + total - 1) % total;

    const right = input.pressed('arrowright', 'd');
    const left = input.pressed('arrowleft', 'a');
    if (this.row === 0) {
      // Enter on the name row starts typing rather than confirming, so the
      // obvious key does the obvious thing when the cursor is on a text field.
      if (input.pressed('enter')) {
        this.startTyping();
        return null;
      }
      if (right || left) {
        // The arrows still cycle the suggestion pool, for anyone who would
        // rather pick than type.
        const at = NAME_POOL.indexOf(this.name);
        const step = right ? 1 : NAME_POOL.length - 1;
        this.name_ = NAME_POOL[((at < 0 ? 0 : at) + step) % NAME_POOL.length];
      }
    } else {
      const key = ROWS[this.row - 1][0];
      const count = OPTION_COUNT[key];
      if (right) {
        this.choices[key] = (this.choices[key] + 1) % count;
        this.frame = null;
      }
      if (left) {
        this.choices[key] = (this.choices[key] + count - 1) % count;
        this.frame = null;
      }
    }
    if (input.pressed('r')) {
      this.choices = unpackLook(randomCode());
      this.name_ = NAME_POOL[Math.floor(Math.random() * NAME_POOL.length)];
      this.frame = null;
    }
    if (input.pressed('enter', ' ')) {
      this.open = false;
      return { code: this.code, name: this.name };
    }
    return null;
  }

  private build(): PixelCanvas {
    if (this.frame) return this.frame;
    const look = lookFromCode(this.code, 'preview');
    // One frame is all the preview needs, but `framesForLooks` is the only
    // path that produces a character, and reaching past it into the private
    // pose builder would mean a second place that has to stay in step with
    // how a character is assembled.
    const front = framesForLooks([look]).find(
      (f) => f.dir === 'front' && f.pose === 'idle',
    );
    this.frame = front ? front.canvas : new PixelCanvas(CH_W, CH_H);
    return this.frame;
  }

  draw(d: Draw): void {
    if (!this.open) return;

    // --- full-screen showroom backdrop: midnight indigo fading into plum,
    // a low sun glow and scattered star pixels.
    const H = view.h;
    const W = view.w;
    d.rect(0, 0, W, H, C.Void, 1);
    const bands: Array<[number, number, number]> = [
      [0.18, C.Ink, 0.9], [0.34, C.InkDeep, 0.85], [0.50, C.PanelDeep, 0.9],
      [0.64, C.Plum, 0.85], [0.78, C.Grape, 0.8], [0.92, C.Dusk, 0.75],
    ];
    for (let i = 0; i < bands.length; i++) {
      const [t, col, a] = bands[i];
      const y0 = Math.round(t * H);
      const y1 = i + 1 < bands.length ? Math.round(bands[i + 1][0] * H) : H;
      d.rect(0, y0, W, y1 - y0, col, a);
    }
    // soft horizon sun behind the stage
    const stageCx = Math.round(W * 0.24);
    d.sprite('glow64', stageCx - 92, Math.round(H * 0.5) - 86, {
      dw: 184, dh: 172, tint: [1.0, 0.38, 0.62], alpha: 0.32, blend: Blend.Add, flat: true,
    });
    d.sprite('glow64', stageCx - 70, Math.round(H * 0.62) - 60, {
      dw: 140, dh: 120, tint: [0.25, 0.82, 1.0], alpha: 0.26, blend: Blend.Add, flat: true,
    });
    // deterministic stars
    for (let i = 0; i < 46; i++) {
      const sx = (i * 97 + 13) % W;
      const sy = 4 + ((i * 53 + 7) % Math.max(20, Math.round(H * 0.52)));
      const tw = 0.35 + 0.45 * (((i * 37) % 11) / 10);
      d.rect(sx, sy, 1, 1, i % 5 === 0 ? C.CyanSoft : i % 3 === 0 ? C.PinkGlow : C.Glass, tw * 0.55);
    }

    const cx = Math.round(W / 2);
    d.textCentered('BIKIN KARAKTER', cx, 10, C.Lantern, C.InkDeep);
    d.rect(cx - 44, 19, 88, 1, C.HotPink, 0.9);
    d.rect(cx - 22, 20, 44, 1, C.CyanSoft, 0.9);
    const touch = document.body.classList.contains('touch');
    d.textCentered(
      this.typing
        ? 'ketik nama  ·  enter/esc selesai ngetik'
        : touch
          ? 'tombol panah pilih baris · kiri/kanan ubah nilai'
          : 'wasd/panah pilih  ·  enter di nama buat ngetik  ·  r acak',
      cx, 24, C.MistViolet, C.InkDeep, 0.9,
    );

    // --- the character, drawn pixel by pixel rather than from the atlas
    const canvas = this.build();
    const lx = Math.round(W * 0.45);
    const lw = W - lx - 12;
    const availW = Math.max(56, lx - 20);
    const availH = Math.max(70, H - 84);
    const scale = Math.max(2, Math.min(5, Math.floor(availW / canvas.w), Math.floor(availH / canvas.h)));
    const pw = canvas.w * scale;
    const ph = canvas.h * scale;
    const px = Math.round(stageCx - pw / 2);
    const py = Math.max(34, Math.round(H * 0.5 - ph / 2) + 2);

    // neon stage disc + ring under the character
    const footY = Math.min(H - 30, py + ph - 3);
    for (let row = 0; row < 7; row++) {
      const half = Math.round((pw * 0.62) * Math.sin((row + 1) / 8 * Math.PI));
      d.rect(stageCx - half, footY - 3 + row * 2, half * 2, 2, row < 2 ? C.CyanSoft : row < 5 ? C.Panel : C.VioletGlow, row < 2 ? 0.75 : 0.55);
    }
    d.rect(stageCx - Math.round(pw * 0.55), footY - 5, Math.round(pw * 1.1), 1, C.White, 0.55);
    d.rect(stageCx - Math.round(pw * 0.42), footY + 11, Math.round(pw * 0.84), 1, C.HotPink, 0.65);

    for (let y = 0; y < canvas.h; y++) {
      for (let x = 0; x < canvas.w; x++) {
        const v = canvas.get(x, y);
        if (v === 255) continue;
        d.rect(px + x * scale, py + y * scale, scale, scale, v);
      }
    }

    // --- glass options board (tighter rhythm on short phone viewports)
    const compact = H < 210;
    const rowStep = compact ? 9 : 10;
    const panelY = compact ? 29 : 31;
    const panelH = Math.min(H - 50, compact ? 110 : 124);
    d.panel(lx - 10, panelY, lw + 20, panelH, 0.96, C.CyanSoft);

    // --- the rows
    let ly = compact ? 33 : 38;
    {
      const here = this.row === 0;
      if (here) {
        d.rect(lx - 4, ly - 2, lw + 8, 11, C.Panel, 0.92);
        d.rect(lx - 4, ly - 2, 2, 11, C.HotPink, 1);
        d.rect(lx - 2, ly - 2, lw + 6, 1, C.MistViolet, 0.35);
      }
      d.text('nama', lx, ly, here ? C.White : C.Mist, here ? 1 : 0.75);
      const blink = this.typing && (this.caret % 1) < 0.55 ? '_' : '';
      const n = (this.typing ? this.name_ : this.name) + blink;
      const nx = lx + lw - textWidth(n) - 10;
      if (this.typing) d.rect(nx - 3, ly - 2, textWidth(n) + 8, 11, C.Ink, 0.9);
      d.text(n, nx, ly, C.Lantern, here ? 1 : 0.8);
      if (here && !this.typing) {
        d.text('<', nx - 10, ly, C.CyanSoft, 0.95);
        d.text('>', lx + lw - 6, ly, C.CyanSoft, 0.95);
      }
      ly += rowStep + 1;
    }

    for (let i = 0; i < ROWS.length; i++) {
      const [key, label] = ROWS[i];
      const here = i + 1 === this.row;
      const count = OPTION_COUNT[key];
      const value = this.choices[key];

      if (here) {
        d.rect(lx - 4, ly - 2, lw + 8, 11, C.Panel, 0.92);
        d.rect(lx - 4, ly - 2, 2, 11, C.HotPink, 1);
        d.rect(lx - 2, ly - 2, lw + 6, 1, C.MistViolet, 0.35);
      }
      d.text(label, lx, ly, here ? C.White : C.Mist, here ? 1 : 0.75);

      const pipX = lx + lw - count * 5 - 14;
      for (let p = 0; p < count; p++) {
        const on = p === value;
        d.rect(pipX + p * 5, ly + 1, 4, 5, on ? C.CyanSoft : C.Slate, on ? 1 : 0.8);
        if (on) d.rect(pipX + p * 5, ly + 1, 4, 1, C.White, 0.85);
      }
      if (here) {
        d.text('<', pipX - 8, ly, C.CyanSoft, 0.95);
        d.text('>', lx + lw - 10, ly, C.CyanSoft, 0.95);
      }
      ly += rowStep;
    }

    // --- bottom hint on a glass pill
    const code = `kode ${this.code.toString(36)}`;
    if (touch) {
      d.text(code, W - textWidth(code) - 8, 8, C.MistViolet, 0.85);
    } else {
      const startHint = this.typing
        ? 'enter / esc selesai ngetik'
        : 'turun ke bawah, lalu enter / spasi buat mulai';
      const hw = Math.min(W - 16, textWidth(startHint) + 18);
      d.panel(Math.round(cx - hw / 2), H - 28, hw, 15, 0.92, C.GoldLt);
      d.textCentered(startHint, cx, H - 24, C.Lantern, C.InkDeep, 0.98);
      d.text(code, W - textWidth(code) - 8, H - 11, C.MistViolet, 0.85);
    }
  }
}

/** Trims a typed name down to what the protocol and the renderer will take. */
function clean(s: string): string {
  return s.replace(/[^A-Za-z0-9 ._-]/g, '').trim().slice(0, MAX_NAME_LEN);
}
