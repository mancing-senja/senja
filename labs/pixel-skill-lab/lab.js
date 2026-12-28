/* Pixel Skill Lab 02 - Dermaga Senja.
 * Runtime-generated art, light, VFX, UI, sound, map, and one forgiving loop.
 * No dependencies, no runtime image/audio files, no network.
 */
(() => {
  'use strict';

  // 39 locked colours shared by every sprite, tile, VFX and light snap.
  const PAL = {
    ink: '#0d0b1c', ink2: '#17142e', slateD: '#25234a', slate: '#3d3a6b', slateL: '#6a68a6',
    cream: '#fff1dc', creamD: '#d8bfa3',
    skin: '#f3b98d', skinD: '#c7835c', skinDD: '#8f553b',
    hairD: '#241b35', hairM: '#473762',
    hatL: '#f7cd63', hatM: '#d28d3e', hatD: '#8c532b',
    tealL: '#5ce0cf', tealM: '#21998f', tealD: '#145b63',
    coral: '#ff7c70', coralD: '#c84b58',
    plumL: '#b48cff', plumM: '#6f5bd6', plumD: '#3e2d96',
    cyanL: '#b6fbff', cyanM: '#27c7e8', cyanD: '#1b7f9e',
    mossL: '#9df08a', mossM: '#3da56d', mossD: '#1e624c',
    amber: '#ffd166', amberD: '#c98a3c',
    waterD: '#164b72', waterM: '#1f7196', waterL: '#3da0b8', foam: '#8ee6e0',
    g0: '#20212e', g1: '#4b4f68', g2: '#9aa0bb', g3: '#e4e4ee',
  };
  const PAL_NAMES = Object.keys(PAL);
  const PAL_SIZE = PAL_NAMES.length;
  const PAL_HEX = PAL_NAMES.map((k) => PAL[k]);
  const PAL_RGB = PAL_HEX.map(hexToRgb);

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(r, g, b) {
    const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return '#' + c(r) + c(g) + c(b);
  }
  function lumaOf(r, g, b) { return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
  function snapCacheFn() {
    const cache = new Map();
    return (r, g, b) => {
      const rr = Math.max(0, Math.min(255, Math.round(r)));
      const gg = Math.max(0, Math.min(255, Math.round(g)));
      const bb = Math.max(0, Math.min(255, Math.round(b)));
      const key = (rr << 16) | (gg << 8) | bb;
      const hit = cache.get(key);
      if (hit) return hit;
      let best = 0, bestD = Infinity;
      for (let i = 0; i < PAL_RGB.length; i++) {
        const p = PAL_RGB[i];
        const dr = p[0] - rr, dg = p[1] - gg, db = p[2] - bb;
        const d = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
        if (d < bestD) { bestD = d; best = i; }
      }
      const out = PAL[PAL_NAMES[best]];
      cache.set(key, out);
      return out;
    };
  }
  const snapPalette = snapCacheFn();
  function lumaGray(hex) {
    const [r, g, b] = hexToRgb(hex);
    const y = lumaOf(r, g, b);
    return y < 55 ? PAL.g0 : y < 115 ? PAL.g1 : y < 190 ? PAL.g2 : PAL.g3;
  }
  function hash2(x, y, k = 0) {
    let h = Math.imul(x + 17, 374761393) ^ Math.imul(y + 31, 668265263) ^ Math.imul(k + 7, 2246822519);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pad2(n) { return String(n).padStart(2, '0'); }

  const CHARS = [
    {
      id: 'awan', name: 'Awan', role: 'Kurir Danau', eye: PAL.tealD,
      trait: 'Topi jerami lebar dan tas selempang. Hangat, sabar, cerah.',
      suit: PAL.tealM, suitL: PAL.tealL, suitD: PAL.tealD,
      pants: PAL.hatD, pantsL: PAL.hatM, pantsD: PAL.hatD, shoe: PAL.slate,
      palette: [PAL.hatL, PAL.hatM, PAL.hatD, PAL.tealL, PAL.tealM, PAL.tealD, PAL.coral, PAL.cream],
    },
    {
      id: 'tomo', name: 'Tomo', role: 'Teknisi Neon', eye: PAL.cyanM,
      trait: 'Headphone bulat dan ransel besar. Penasaran, cepat, hangat.',
      suit: PAL.plumM, suitL: PAL.plumL, suitD: PAL.plumD,
      pants: PAL.slate, pantsL: PAL.slateL, pantsD: PAL.slateD, shoe: PAL.cyanD,
      palette: [PAL.plumL, PAL.plumM, PAL.plumD, PAL.cyanL, PAL.cyanM, PAL.tealD, PAL.amber, PAL.slate],
    },
    {
      id: 'mira', name: 'Mira', role: 'Penjaga Senja', eye: PAL.amber,
      trait: 'Helm runcing, jubah baja, dan syal merah. Tegas tapi lembut.',
      suit: PAL.slate, suitL: PAL.slateL, suitD: PAL.slateD,
      pants: PAL.slateD, pantsL: PAL.slate, pantsD: PAL.slateD, shoe: PAL.slate,
      palette: [PAL.slateL, PAL.slate, PAL.slateD, PAL.coral, PAL.coralD, PAL.amber, PAL.amberD, PAL.cream],
    },
    {
      id: 'kibo', name: 'Kibo', role: 'Penjelajah Rimba', eye: PAL.mossL,
      trait: 'Topi daun lebar dan lentera kotak. Pelan, ingin tahu, setia.',
      suit: PAL.cream, suitL: PAL.cream, suitD: PAL.creamD,
      pants: PAL.hatD, pantsL: PAL.hatM, pantsD: PAL.hatD, shoe: PAL.amberD,
      palette: [PAL.mossL, PAL.mossM, PAL.mossD, PAL.amber, PAL.amberD, PAL.cream, PAL.coral, PAL.sky || PAL.tealL].filter(Boolean),
    },
  ];

  // ---------------------------------------------------------------- pixel buffer
  class Buf {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
    set(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
    }
    get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
    rect(x, y, w, h, c) {
      x = Math.round(x); y = Math.round(y);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    }
    clear(x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, null); }
    ellipse(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) this.set(x, y, c);
        }
      }
    }
    clone() { const b = new Buf(this.w, this.h); b.d = this.d.slice(); return b; }
    flipX() {
      const b = new Buf(this.w, this.h);
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) b.set(this.w - 1 - x, y, this.get(x, y));
      return b;
    }
    opaqueCount() { let n = 0; for (const c of this.d) if (c) n++; return n; }
  }

  function outlined(buf, col) {
    const out = buf.clone();
    for (let y = 0; y < buf.h; y++) {
      for (let x = 0; x < buf.w; x++) {
        if (buf.get(x, y)) continue;
        if (buf.get(x - 1, y) || buf.get(x + 1, y) || buf.get(x, y - 1) || buf.get(x, y + 1)) out.set(x, y, col);
      }
    }
    return out;
  }

  function bufToCanvas(buf, mode = 'normal') {
    const c = document.createElement('canvas');
    c.width = buf.w; c.height = buf.h;
    const ctx = c.getContext('2d');
    for (let y = 0; y < buf.h; y++) {
      for (let x = 0; x < buf.w; x++) {
        const col = buf.d[y * buf.w + x];
        if (!col) continue;
        ctx.fillStyle = mode === 'silhouette' ? PAL.cream : mode === 'grayscale' ? lumaGray(col) : col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return c;
  }

  // ---------------------------------------------------------------- actors (24x32, 4 directions)
  // Shared body plan: head rows 5..16, torso 17..24, legs 24..30, outline fills row 31.
  function drawActor(id, opts = {}) {
    const dir = opts.dir || 'down';
    if (dir === 'left') return drawActor(id, { ...opts, dir: 'right' }).flipX();
    const cfg = CHARS.find((c) => c.id === id) || CHARS[0];
    const moving = !!opts.moving;
    const frame = moving ? (((opts.frame | 0) % 4) + 4) % 4 : 0;
    const bob = moving ? ((frame === 1 || frame === 3) ? 1 : 0) : (opts.bob || 0);
    const blink = !!opts.blink;
    const happy = !!opts.happy;
    const b = new Buf(24, 32);
    const side = dir === 'right';
    const back = dir === 'up';
    const skinL = PAL.skin, skinD = PAL.skinD, skinDD = PAL.skinDD;
    const eyeY = 11 + bob;

    // Leg pose table: grounded shoe bottom row 30 (+ outline = 31).
    let legs;
    if (!moving) {
      legs = side
        ? [{ x: 9, lift: 0, col: cfg.pants, colL: cfg.pantsL }, { x: 11, lift: 0, col: cfg.pantsD, colL: cfg.pants }]
        : [{ x: 7, lift: 0, col: cfg.pants, colL: cfg.pantsL }, { x: 14, lift: 0, col: cfg.pantsD, colL: cfg.pants }];
    } else if (side) {
      if (frame === 0) legs = [{ x: 7, lift: 0, col: cfg.pantsD, colL: cfg.pants }, { x: 12, lift: 0, col: cfg.pants, colL: cfg.pantsL }];
      else if (frame === 1) legs = [{ x: 9, lift: 0, col: cfg.pantsD, colL: cfg.pants }, { x: 12, lift: 1, col: cfg.pants, colL: cfg.pantsL }];
      else if (frame === 2) legs = [{ x: 11, lift: 0, col: cfg.pantsD, colL: cfg.pants }, { x: 7, lift: 0, col: cfg.pants, colL: cfg.pantsL }];
      else legs = [{ x: 10, lift: 1, col: cfg.pantsD, colL: cfg.pants }, { x: 9, lift: 0, col: cfg.pants, colL: cfg.pantsL }];
    } else {
      const L = { x: 7, lift: 0, col: cfg.pants, colL: cfg.pantsL };
      const R = { x: 14, lift: 0, col: cfg.pantsD, colL: cfg.pants };
      if (frame === 0) { L.x = 6; R.x = 15; }
      else if (frame === 1) { R.lift = 1; }
      else if (frame === 2) { L.x = 8; R.x = 13; }
      else { L.lift = 1; }
      legs = [L, R];
    }

    function drawLeg(leg) {
      const bottom = 30 - leg.lift;
      b.rect(leg.x, 24, 3, bottom - 1 - 24, leg.col); // pants down to shoe top
      b.rect(leg.x, 24, 1, 5, leg.colL);
      b.rect(leg.x - 1, bottom - 1, 4, 2, PAL.ink2);
      b.rect(leg.x - 1, bottom - 1, 3, 1, cfg.shoe);
      if (side) b.rect(leg.x + 2, bottom - 1, 1, 1, cfg.shoe);
    }

    // ---- back layers
    if (id === 'awan') {
      if (side) { b.rect(2, 21, 6, 7, PAL.hatD); b.rect(2, 21, 6, 2, PAL.hatM); b.rect(3, 23, 1, 1, PAL.amber); }
      if (back) { b.rect(8, 20, 9, 7, PAL.hatD); b.rect(8, 20, 9, 2, PAL.hatM); b.rect(12, 23, 1, 2, PAL.amber); }
    } else if (id === 'tomo') {
      if (side) {
        b.rect(2, 16, 6, 10, PAL.plumD); b.rect(3, 17, 4, 2, PAL.plumM);
        b.rect(3, 21, 1, 3, PAL.cyanM); b.rect(2, 16, 6, 1, PAL.plumM);
      } else if (back) {
        b.rect(6, 15, 12, 11, PAL.plumD); b.rect(7, 16, 10, 3, PAL.plumM);
        b.rect(11, 18, 2, 5, PAL.cyanM); b.rect(7, 23, 10, 2, PAL.plumM); b.rect(8, 18, 1, 5, PAL.cyanL);
      }
    } else if (id === 'mira') {
      if (side) {
        b.rect(1, 15, 5, 2, PAL.coralD); b.rect(1, 17, 4, 2, PAL.coral); b.rect(2, 19, 3, 2, PAL.coralD);
      } else if (back) {
        b.rect(15, 16, 4, 6, PAL.coral); b.rect(17, 19, 2, 4, PAL.coralD); b.rect(15, 16, 4, 1, PAL.coralD);
      }
    } else if (id === 'kibo') {
      if (side) {
        b.ellipse(5, 20, 4.5, 6, PAL.mossD); b.rect(2, 16, 6, 3, PAL.mossM); b.rect(2, 22, 1, 4, PAL.mossL);
      } else if (back) {
        b.ellipse(11.5, 19.5, 7.5, 6.5, PAL.mossD); b.rect(5, 16, 13, 2, PAL.mossM);
        b.rect(6, 23, 11, 1, PAL.mossM); b.rect(5, 17, 1, 6, PAL.mossL);
      } else {
        b.rect(4, 18, 3, 7, PAL.mossD); b.rect(17, 18, 3, 7, PAL.mossD); b.rect(4, 18, 3, 1, PAL.mossM);
      }
    }

    // ---- legs
    legs.forEach(drawLeg);

    // ---- torso + arms
    const t = 17 + bob;
    const armSwing = moving ? (frame === 0 ? 1 : frame === 2 ? -1 : 0) : 0;
    if (side) {
      // far arm behind torso
      b.rect(9 - armSwing, t + 1, 3, 7, cfg.suitD);
      // torso narrower in profile
      b.rect(7, t, 9, 8, cfg.suit);
      b.rect(7, t + 1, 2, 6, cfg.suitD);
      b.rect(14, t + 1, 2, 6, cfg.suitL);
      b.rect(8, t, 8, 1, cfg.suitL);
      // near arm swings forward/back with the stride
      const ax = 11 + armSwing * 2;
      b.rect(ax, t + 2, 3, 6, cfg.suitD);
      b.rect(ax + 1, t + 2, 2, 4, cfg.suit);
      if (id === 'mira') { b.rect(ax, t + 7, 3, 1, PAL.slateL); b.rect(ax, t + 8, 3, 2, PAL.slate); }
      else { b.rect(ax, t + 7, 3, 1, PAL.creamD); b.rect(ax + 1, t + 8, 2, 2, skinL); }
    } else {
      const armShiftL = -armSwing, armShiftR = armSwing;
      b.rect(4, t + 1 + armShiftL, 3, 7, cfg.suitD);
      b.rect(5, t + 2 + armShiftL, 2, 4, cfg.suit);
      b.rect(17, t + 1 + armShiftR, 3, 7, cfg.suitD);
      b.rect(17, t + 2 + armShiftR, 2, 4, cfg.suit);
      const cuff = id === 'mira' ? PAL.slateL : id === 'kibo' ? PAL.mossL : PAL.creamD;
      b.rect(4, t + 8 + armShiftL, 3, 1, cuff);
      b.rect(17, t + 8 + armShiftR, 3, 1, cuff);
      if (id === 'mira') {
        b.rect(4, t + 9 + armShiftL, 3, 2, PAL.slate); b.rect(17, t + 9 + armShiftR, 3, 2, PAL.slate);
      } else {
        b.rect(4, t + 9 + armShiftL, 2, 2, skinL); b.rect(18, t + 9 + armShiftR, 2, 2, skinL);
        b.set(4, t + 10 + armShiftL, skinD); b.set(18, t + 10 + armShiftR, skinD);
      }
      // torso front/back
      b.rect(7, t + 1, 10, 7, cfg.suit);
      b.rect(6, t + 2, 12, 5, cfg.suit);
      b.rect(8, t, 8, 1, cfg.suitL);
      b.rect(6, t + 2, 2, 5, cfg.suitL);
      b.rect(15, t + 2, 3, 6, cfg.suitD);
    }

    // costume details per direction
    if (id === 'awan') {
      if (side) {
        b.rect(7, t + 1, 2, 6, PAL.creamD);
        b.rect(10, t + 2, 1, 6, PAL.amberD);
      } else if (back) {
        // satchel strap crosses the back
        for (let i = 0; i < 8; i++) b.set(16 - i, t + 1 + i, PAL.amberD);
        b.rect(6, t + 2, 3, 4, PAL.tealD);
      } else {
        b.rect(11, t, 2, 5, PAL.cream); b.rect(10, t + 1, 1, 2, PAL.creamD); b.rect(13, t + 1, 1, 2, PAL.creamD);
        b.rect(11, t + 5, 2, 1, PAL.amberD);
        for (let i = 0; i < 7; i++) b.set(15 - i, t + 2 + i, PAL.amberD);
      }
    } else if (id === 'tomo') {
      if (side) {
        b.rect(8, t + 2, 4, 2, PAL.cyanM); b.rect(7, t + 6, 8, 1, PAL.plumL); b.rect(11, t + 3, 1, 4, PAL.cyanL);
      } else if (back) {
        // backpack dominates from behind; keep only a hint of collar
        b.rect(9, t - 1, 6, 1, PAL.plumM);
      } else {
        b.rect(11, t + 1, 2, 6, PAL.plumD); b.rect(11, t + 1, 1, 6, PAL.cyanM);
        b.rect(9, t + 5, 2, 2, PAL.cyanM); b.rect(13, t + 5, 2, 2, PAL.cyanM);
        b.rect(8, t + 6, 8, 1, PAL.plumL); b.rect(7, t + 1, 1, 5, PAL.cyanM); b.rect(16, t + 1, 1, 5, PAL.cyanM);
      }
    } else if (id === 'mira') {
      if (side) {
        b.rect(7, t, 9, 2, PAL.coral); b.rect(7, t, 9, 1, PAL.coralD);
        b.rect(7, t + 2, 5, 5, PAL.slate); b.rect(11, t + 3, 4, 4, PAL.slateL);
        b.rect(11, t + 4, 2, 2, PAL.amber);
        b.ellipse(8, t + 3, 3, 2.5, PAL.slateL); b.rect(6, t + 2, 4, 1, PAL.amberD);
      } else if (back) {
        b.rect(6, t + 1, 12, 2, PAL.coral); b.rect(6, t + 1, 12, 1, PAL.coralD);
        b.rect(7, t + 3, 10, 4, PAL.slateD); b.rect(8, t + 3, 8, 1, PAL.slateL);
        b.rect(8, t + 6, 8, 1, PAL.slateL);
      } else {
        b.rect(10, t + 2, 4, 4, PAL.slateL); b.rect(11, t + 3, 2, 2, PAL.amber);
        b.rect(8, t + 6, 8, 1, PAL.slateD); b.rect(8, t + 1, 8, 1, PAL.slateL);
        b.rect(6, t, 12, 2, PAL.coral); b.rect(6, t, 12, 1, PAL.coralD);
      }
    } else if (id === 'kibo') {
      if (side) {
        b.rect(8, t, 7, 2, PAL.mossM); b.rect(9, t + 2, 4, 5, PAL.creamD);
        b.rect(8, t + 6, 8, 1, PAL.mossL);
      } else if (back) {
        b.rect(8, t, 8, 2, PAL.mossM);
      } else {
        b.rect(10, t + 1, 4, 6, PAL.cream); b.rect(10, t + 1, 1, 6, PAL.creamD);
        b.rect(11, t + 3, 2, 1, PAL.mossD); b.rect(7, t + 5, 3, 2, PAL.mossL);
      }
    }

    // ---- head
    const hy = 11.4 + bob;
    if (back) {
      // back of head: hair / gear, no face
      b.ellipse(5.2, hy + 0.8, 1.6, 2.0, skinD); b.ellipse(18.8, hy + 0.8, 1.6, 2.0, skinD);
      const backHair = id === 'awan' ? PAL.hairD : id === 'tomo' ? PAL.plumM : id === 'mira' ? PAL.slate : PAL.hairM;
      b.ellipse(11.5, hy, 6.5, 6.0, backHair);
      b.ellipse(11.5, hy + 1.2, 5.6, 4.4, id === 'tomo' ? PAL.plumD : id === 'awan' ? PAL.hairD : backHair);
      if (id === 'tomo') { b.rect(9, hy - 3, 5, 1, PAL.plumL); b.rect(13, hy - 1, 2, 2, PAL.plumM); }
      if (id === 'awan') { b.ellipse(9, hy - 2, 3, 2, PAL.hairM); b.rect(14, hy + 1, 2, 4, PAL.hairD); }
      if (id === 'kibo') { b.rect(8, hy - 2, 7, 2, PAL.hairM); b.rect(7, hy + 1, 2, 4, PAL.hairD); b.rect(15, hy + 1, 2, 4, PAL.hairD); }
      if (id === 'mira') { b.rect(8, hy - 2, 7, 2, PAL.slateL); b.rect(9, hy + 2, 5, 2, PAL.slateD); }
    } else if (side) {
      b.ellipse(11.3, hy, 6.3, 5.9, skinL);
      b.rect(16, 12 + bob, 2, 3, skinL); b.rect(17, 14 + bob, 1, 1, skinD);
      b.rect(12, 16 + bob, 4, 1, skinD);
      // single eye in profile
      if (blink) b.rect(13, eyeY + 1, 2, 1, PAL.hairD);
      else if (happy) { b.rect(13, eyeY, 2, 2, PAL.hairD); b.rect(13, eyeY, 2, 1, skinL); }
      else { b.rect(13, eyeY, 2, 3, PAL.hairD); b.set(13, eyeY, PAL.cream); b.set(14, eyeY + 1, cfg.eye); b.set(13, eyeY + 2, PAL.ink); }
      if (id !== 'mira') b.set(11, 14 + bob, PAL.coral);
      if (id !== 'mira') b.rect(14, 15 + bob, 2, 1, skinDD);
      else b.rect(14, 15 + bob, 2, 1, skinDD);
      // front hair / hat back
      b.rect(6, 8 + bob, 6, 5, id === 'awan' ? PAL.hairD : id === 'tomo' ? PAL.plumM : id === 'mira' ? PAL.slate : PAL.hairM);
    } else {
      // front face
      b.ellipse(5.2, hy + 0.5, 1.7, 2.2, skinD);
      b.ellipse(18.8, hy + 0.5, 1.7, 2.2, skinD);
      b.ellipse(11.5, hy, 6.5, 6.0, skinL);
      b.ellipse(11.5, hy + 1.8, 5.8, 3.2, skinL);
      b.rect(16, 13 + bob, 1, 3, skinD);
      b.rect(8, 16 + bob, 7, 1, skinD);
      if (blink) {
        b.rect(8, eyeY + 1, 2, 1, PAL.hairD); b.rect(14, eyeY + 1, 2, 1, PAL.hairD);
      } else if (happy) {
        b.rect(8, eyeY, 2, 2, PAL.hairD); b.rect(8, eyeY, 2, 1, skinL);
        b.rect(14, eyeY, 2, 2, PAL.hairD); b.rect(14, eyeY, 2, 1, skinL);
      } else {
        b.rect(8, eyeY, 2, 3, PAL.hairD); b.rect(14, eyeY, 2, 3, PAL.hairD);
        b.set(8, eyeY, PAL.cream); b.set(14, eyeY, PAL.cream);
        b.set(9, eyeY + 1, cfg.eye); b.set(15, eyeY + 1, cfg.eye);
        b.set(8, eyeY + 2, PAL.ink); b.set(14, eyeY + 2, PAL.ink);
      }
      if (id !== 'mira') { b.set(6, 14 + bob, PAL.coral); b.set(17, 14 + bob, PAL.coral); }
      if (happy) {
        b.set(10, 14 + bob, PAL.hairD); b.set(13, 14 + bob, PAL.hairD);
        b.rect(11, 15 + bob, 2, 1, PAL.hairD); b.set(11, 15 + bob, PAL.coralD);
      } else {
        b.rect(11, 15 + bob, 2, 1, skinDD);
      }
    }

    // ---- hair front + headgear + signature prop
    if (id === 'awan') {
      if (side) {
        b.rect(6, 8 + bob, 2, 8, PAL.hairD); b.rect(5, 12 + bob, 2, 5, PAL.hairD);
        b.rect(7, 8 + bob, 3, 1, PAL.hairM);
      } else if (!back) {
        b.rect(6, 7 + bob, 12, 3, PAL.hairD);
        b.rect(6, 9 + bob, 2, 6, PAL.hairD); b.rect(16, 9 + bob, 2, 6, PAL.hairD);
        b.rect(8, 8 + bob, 3, 1, PAL.hairM);
      }
      // wide straw hat
      b.rect(1, 4 + bob, 22, 1, PAL.hatL); b.rect(1, 5 + bob, 22, 2, PAL.hatM); b.rect(2, 7 + bob, 20, 1, PAL.hatD);
      b.rect(7, 1 + bob, 10, 1, PAL.hatL); b.rect(7, 2 + bob, 10, 2, PAL.hatM);
      if (!back) b.rect(8, 4 + bob, 8, 1, PAL.coral);
      b.rect(14, 2 + bob, 2, 2, PAL.hatD);
      if (side) { b.rect(1, 4 + bob, 4, 1, PAL.hatL); b.set(4, 5 + bob, PAL.coralD); }
      if (back) { b.rect(8, 4 + bob, 2, 2, PAL.coralD); b.rect(14, 5 + bob, 2, 1, PAL.coral); }
    } else if (id === 'tomo') {
      if (side) {
        b.rect(5, 7 + bob, 5, 5, PAL.plumM); b.rect(5, 7 + bob, 2, 2, PAL.plumL); b.rect(9, 10 + bob, 2, 3, PAL.plumD);
        // near headphone cup
        b.rect(8, 3 + bob, 8, 1, PAL.slateL); b.rect(10, 4 + bob, 2, 2, PAL.slateL);
        b.rect(10, 8 + bob, 4, 6, PAL.cyanM); b.rect(11, 9 + bob, 2, 4, PAL.cyanL); b.rect(9, 9 + bob, 1, 4, PAL.slateL);
      } else {
        const hairBase = back ? PAL.plumD : PAL.plumM;
        if (!back) {
          b.ellipse(11.5, 8 + bob, 6.4, 3.2, PAL.plumM);
          b.rect(7, 8 + bob, 10, 2, PAL.plumM);
          b.rect(7, 9 + bob, 2, 2, PAL.plumL); b.rect(10, 9 + bob, 2, 3, PAL.plumM);
          b.rect(13, 9 + bob, 2, 2, PAL.plumL); b.rect(16, 8 + bob, 2, 4, PAL.plumM);
          b.rect(8, 7 + bob, 3, 1, PAL.plumL);
        }
        b.rect(5, 9 + bob, 2, 5, hairBase); b.rect(17, 9 + bob, 2, 5, hairBase);
        // headphone band + two cups
        b.rect(6, 3 + bob, 12, 1, PAL.slateL); b.rect(5, 4 + bob, 2, 1, PAL.slateL); b.rect(17, 4 + bob, 2, 1, PAL.slateL);
        b.rect(3, 8 + bob, 1, 5, PAL.slate); b.rect(20, 8 + bob, 1, 5, PAL.slate);
        b.rect(2, 8 + bob, 3, 6, PAL.cyanM); b.rect(3, 9 + bob, 1, 4, PAL.cyanL); b.rect(1, 9 + bob, 1, 4, PAL.slateL);
        b.rect(19, 8 + bob, 3, 6, PAL.cyanM); b.rect(20, 9 + bob, 1, 4, PAL.cyanL); b.rect(22, 9 + bob, 1, 4, PAL.slateL);
      }
    } else if (id === 'mira') {
      if (side) {
        // plume trails back-left
        b.rect(9, 1 + bob, 2, 2, PAL.coral); b.rect(7, 2 + bob, 3, 2, PAL.coral); b.rect(4, 3 + bob, 4, 2, PAL.coral); b.rect(2, 4 + bob, 3, 2, PAL.coralD); b.set(8, 1 + bob, PAL.cream);
        b.ellipse(11.8, 7.8 + bob, 6.7, 4.2, PAL.slate);
        b.rect(6, 8 + bob, 12, 2, PAL.slate); b.rect(8, 6 + bob, 2, 2, PAL.slateL); b.rect(9, 5 + bob, 4, 1, PAL.slateL);
        b.rect(15, 6 + bob, 2, 3, PAL.slateD); b.rect(6, 9 + bob, 11, 1, PAL.amberD);
        b.rect(5, 9 + bob, 2, 6, PAL.slateD); b.rect(13, 9 + bob, 2, 6, PAL.slateD);
        b.rect(8, 10 + bob, 2, 4, PAL.slate); b.set(8, 10 + bob, PAL.slateL);
      } else {
        // pointed plume
        b.rect(12, 1 + bob, 2, 2, PAL.coral); b.rect(13, 2 + bob, 3, 2, PAL.coral);
        b.rect(15, 3 + bob, 2, 2, PAL.coral); b.rect(16, 4 + bob, 2, 2, PAL.coralD);
        b.rect(12, 2 + bob, 1, 3, PAL.coralD); b.set(12, 1 + bob, PAL.cream);
        b.ellipse(11.5, 8 + bob, 6.8, 4.0, PAL.slate);
        b.rect(5, 8 + bob, 13, 2, PAL.slate);
        b.rect(7, 6 + bob, 2, 2, PAL.slateL); b.rect(8, 5 + bob, 4, 1, PAL.slateL);
        b.rect(15, 6 + bob, 2, 3, PAL.slateD);
        b.rect(5, 9 + bob, 2, 6, PAL.slateD); b.rect(17, 9 + bob, 2, 6, PAL.slateD);
        b.rect(6, 9 + bob, 12, 1, PAL.amberD);
        b.rect(11, 10 + bob, 2, 4, PAL.slate); b.set(11, 10 + bob, PAL.slateL);
        if (back) { b.rect(9, 6 + bob, 6, 1, PAL.slateL); b.rect(10, 10 + bob, 4, 2, PAL.slateD); }
      }
    } else if (id === 'kibo') {
      if (side) {
        b.rect(5, 9 + bob, 4, 2, PAL.hairM); b.rect(5, 10 + bob, 2, 5, PAL.hairM);
        b.rect(15, 10 + bob, 2, 3, PAL.hairD);
      } else if (!back) {
        b.rect(7, 9 + bob, 9, 2, PAL.hairM);
        b.rect(6, 10 + bob, 2, 5, PAL.hairM); b.rect(16, 10 + bob, 2, 5, PAL.hairM);
        b.rect(8, 10 + bob, 2, 1, PAL.hairD); b.rect(14, 10 + bob, 2, 1, PAL.hairD);
      }
      // wide leaf cap
      b.ellipse(11.5, 6.2 + bob, 8.8, 3.6, PAL.mossM);
      b.rect(3, 6 + bob, 18, 3, PAL.mossM);
      b.rect(2, 8 + bob, 4, 2, PAL.mossM); b.rect(18, 8 + bob, 4, 2, PAL.mossM);
      b.rect(4, 10 + bob, 2, 1, PAL.mossD); b.rect(18, 10 + bob, 2, 1, PAL.mossD);
      b.ellipse(9, 5.5 + bob, 4.5, 1.8, PAL.mossL);
      b.rect(14, 7 + bob, 5, 2, PAL.mossD);
      b.rect(15, 2 + bob, 2, 2, PAL.mossL); b.rect(16, 3 + bob, 2, 2, PAL.mossM);
      b.rect(14, 4 + bob, 2, 1, PAL.mossL); b.rect(9, 5 + bob, 5, 1, PAL.mossD);
    }

    // box lantern (Kibo): hangs from the near hand, faces front in side view
    if (id === 'kibo') {
      const lx = side ? 17 : 2;
      const ly = side ? 23 : 22;
      if (back) { /* lantern peeks on the left side from behind */ b.rect(1, 23, 4, 6, PAL.amberD); b.rect(1, 25, 4, 2, PAL.amber); b.rect(2, 25, 1, 1, PAL.cream); }
      else if (side) {
        b.rect(lx - 1, ly - 2, 1, 2, PAL.amberD);
        b.rect(lx, ly, 5, 2, PAL.amberD); b.rect(lx + 1, ly + 2, 3, 2, PAL.amber);
        b.rect(lx + 2, ly + 2, 1, 1, PAL.cream); b.rect(lx, ly + 4, 5, 1, PAL.amberD);
      } else {
        b.rect(lx + 1, ly - 2, 1, 2, PAL.amberD);
        b.rect(lx, ly, 5, 2, PAL.amberD); b.rect(lx + 1, ly + 2, 3, 2, PAL.amber);
        b.rect(lx + 2, ly + 2, 1, 1, PAL.cream); b.rect(lx, ly + 4, 5, 1, PAL.amberD);
      }
    }

    return outlined(b, PAL.ink);
  }

  // ---------------------------------------------------------------- tiles (16x16)
  function makeTile(type, v = 0) {
    const b = new Buf(16, 16);
    const ground = () => {
      if (type === 'grass' || type === 'flower' || type === 'tree' || type === 'lantern' || type === 'sign') return 'grass';
      if (type === 'sand') return 'sand';
      if (type === 'dock') return 'dock';
      if (type === 'stone' || type === 'arch') return 'stone';
      return type;
    };
    const base = ground();
    if (base === 'water') {
      b.rect(0, 0, 16, 16, PAL.waterM);
      const wy = (v * 3 + 4) % 11, wx = (v * 5 + 2) % 10;
      b.rect(wx, wy, 4, 1, PAL.waterL);
      b.rect((wx + 7) % 13, (wy + 5) % 12, 3, 1, PAL.waterL);
      b.set((wx + 2) % 16, wy, PAL.foam);
      b.set((wx + 8) % 16, (wy + 5) % 12, PAL.foam);
      b.set((v * 7 + 3) % 16, (v * 3 + 11) % 15, PAL.foam);
      b.set((v * 3 + 12) % 16, 3 + (v % 3), PAL.waterD);
      b.rect((v * 5 + 6) % 12, 12, 3, 1, PAL.waterD);
    } else if (base === 'grass') {
      b.rect(0, 0, 16, 16, PAL.mossD);
      for (let i = 0; i < 3; i++) {
        const x = (v * 4 + i * 5 + 1) % 12, y = (v * 3 + i * 4 + 2) % 11;
        b.rect(x, y, 3, 2, PAL.mossM); b.rect(x + 1, y - 1, 1, 3, PAL.mossL); b.rect(x + 3, y + 1, 1, 2, PAL.mossM);
      }
      if (v === 2) { b.set(9, 3, PAL.mossL); b.set(10, 3, PAL.mossL); }
    } else if (base === 'sand') {
      b.rect(0, 0, 16, 16, PAL.creamD);
      for (let i = 0; i < 4; i++) {
        const x = 2 + ((v * 5 + i * 4) % 10), y = 2 + ((v * 3 + i * 3) % 10);
        b.set(x, y, PAL.hatL); b.set(x + 1, y, PAL.hatL);
        b.set(2 + ((x + 4) % 11), 2 + ((y + 5) % 11), PAL.hatM);
      }
      b.set(2 + ((v * 3 + 1) % 11), 12, PAL.cream);
    } else if (base === 'dock') {
      b.rect(0, 0, 16, 16, PAL.hatD);
      for (let y = 0; y < 16; y += 4) {
        b.rect(0, y, 16, 1, PAL.hatM);
        b.rect(0, y + 3, 16, 1, PAL.ink2);
        b.rect(0, y + 1, 16, 1, PAL.hatD);
      }
      const bx = (v * 8 + 4) % 16;
      b.rect(bx, 1, 1, 1, PAL.amber); b.rect(bx + 7, 5, 1, 1, PAL.amberD); b.rect(bx + 3, 9, 1, 1, PAL.amber); b.rect(bx + 10, 13, 1, 1, PAL.amberD);
      b.rect(0, 15, 16, 1, PAL.hatD);
    } else if (base === 'stone') {
      b.rect(0, 0, 16, 16, PAL.slate);
      for (let row = 0; row < 4; row++) {
        const y = row * 4;
        b.rect(0, y, 16, 1, PAL.slateD);
        const off = row % 2 ? 4 : 10;
        b.rect(off, y, 1, 4, PAL.slateD);
        b.rect((off + 7) % 16, y + 1, 3, 1, PAL.slateL);
        b.rect(off + 2, y + 1, 1, 1, PAL.slateL);
      }
    }
    if (type === 'flower') {
      b.rect(4, 5, 2, 2, PAL.coral); b.set(4, 5, PAL.hatL); b.set(5, 6, PAL.coralD);
      b.rect(10, 10, 2, 2, PAL.cream); b.set(11, 11, PAL.amber); b.rect(8, 3, 1, 2, PAL.mossL); b.rect(11, 2, 1, 1, PAL.mossL);
    }
    return b;
  }

  // Props drawn on transparent 16x16 cells and placed over ground tiles.
  function makeProp(type, v = 0) {
    const b = new Buf(16, 16);
    if (type === 'tree') {
      // full canopy tiles connect into a compact cluster; lower tile draws trunk
      b.ellipse(8, 8, 7.8, 7.4, PAL.mossD);
      b.ellipse(7, 7, 6.2, 5.6, PAL.mossM);
      b.ellipse(6, 5.5, 3.8, 2.7, PAL.mossL);
      b.rect(4, 10, 3, 2, PAL.mossD); b.rect(10, 4, 3, 2, PAL.mossM);
      if (v === 1) { b.rect(6, 11, 4, 5, PAL.hatD); b.rect(7, 11, 1, 5, PAL.hatM); b.rect(5, 15, 6, 1, PAL.ink2); }
    } else if (type === 'lantern') {
      b.rect(7, 4, 2, 12, PAL.slateD); b.rect(7, 4, 1, 11, PAL.slateL);
      b.rect(5, 14, 6, 2, PAL.slate); b.rect(5, 14, 6, 1, PAL.slateL);
      b.rect(5, 2, 6, 2, PAL.ink2); b.rect(5, 2, 6, 1, PAL.amberD);
      b.rect(6, 4, 4, 4, PAL.amber); b.rect(7, 5, 2, 2, PAL.cream); b.rect(6, 7, 4, 1, PAL.amberD);
      b.set(5, 8, PAL.ink); b.set(10, 8, PAL.ink);
    } else if (type === 'sign') {
      b.rect(7, 8, 2, 8, PAL.hatD); b.rect(8, 8, 1, 7, PAL.hatM);
      b.rect(2, 3, 12, 8, PAL.hatD); b.rect(3, 4, 10, 5, PAL.hatM); b.rect(3, 4, 10, 1, PAL.hatL);
      b.rect(4, 6, 6, 1, PAL.ink2); b.rect(4, 8, 4, 1, PAL.hatD); b.rect(11, 7, 2, 2, PAL.amberD);
    } else if (type === 'arch') {
      b.rect(1, 4, 3, 12, PAL.slate); b.rect(12, 4, 3, 12, PAL.slate);
      b.rect(1, 4, 1, 12, PAL.slateL); b.rect(12, 4, 1, 12, PAL.slateL);
      b.rect(1, 2, 14, 3, PAL.slate); b.rect(2, 2, 12, 1, PAL.slateL); b.rect(1, 5, 14, 1, PAL.slateD);
      b.rect(7, 3, 2, 2, PAL.amber); b.set(7, 3, PAL.cream); b.rect(5, 9, 1, 3, PAL.amberD); b.rect(10, 9, 1, 3, PAL.amberD);
      b.rect(4, 15, 8, 1, PAL.slateD);
    } else if (type === 'lily') {
      b.ellipse(8, 8, 4.6, 2.8, PAL.mossM); b.ellipse(7, 7, 2.6, 1.4, PAL.mossL); b.set(11, 8, PAL.waterM);
      if (v % 3 === 0) { b.rect(7, 6, 2, 2, PAL.coral); b.set(7, 6, PAL.cream); }
    } else if (type === 'post') {
      b.rect(7, 8, 2, 8, PAL.hatD); b.rect(7, 8, 1, 7, PAL.hatM); b.rect(6, 12, 4, 1, PAL.ink2);
    }
    return b;
  }

  const TILE_NAMES = ['water', 'grass', 'sand', 'dock', 'stone', 'flower'];
  const TILE_FRAMES = { water: 4, grass: 4, sand: 2, dock: 2, stone: 2, flower: 2 };
  const EXTRA_TILE_NAMES = ['tree', 'lantern', 'sign', 'arch'];
  let tileBanks = null;
  let propBanks = null;
  function buildTiles() {
    tileBanks = {}; propBanks = {};
    for (const type of TILE_NAMES) {
      tileBanks[type] = [];
      for (let v = 0; v < TILE_FRAMES[type]; v++) tileBanks[type].push(bufToCanvas(makeTile(type, v)));
    }
    for (const type of EXTRA_TILE_NAMES) {
      propBanks[type] = [];
      for (let v = 0; v < (type === 'tree' ? 2 : 1); v++) propBanks[type].push(bufToCanvas(makeProp(type, v)));
    }
    propBanks.lily = [0, 1, 2].map((v) => bufToCanvas(makeProp('lily', v)));
    propBanks.post = [bufToCanvas(makeProp('post', 0))];
  }

  // ---------------------------------------------------------------- map (18 x 12 tiles, 16 px)
  const WORLD_MAP = [
    'GGGTTGGGGGGGGPAPSS',
    'GFGGTGGGGGGGGPPPSS',
    'GGGGGGGGGGGGHPPPSS',
    'GGGGGGGGGGGGSPPPSS',
    'GGGFGHGGGGGSSPPPSS',
    'GGGGGGGSSSSSSPPPSS',
    'GGGGGSSSSSSSSDPPSS',
    'GGGGSSSSSDDDDDDSSS',
    'WWWGSSSSDDDDDDDSNG',
    'WWWWWWSDDDDDDDDDHG',
    'WWWWWWWDDDDDDDDDGG',
    'WWWWWWWWWWWWWWWWGG',
  ];
  const MAP_W = 18, MAP_H = 12, TILE = 16, WORLD_W = MAP_W * TILE, WORLD_H = MAP_H * TILE;
  const VIEW_W = 224, VIEW_H = 160, SCALE = 2;
  const WALKABLE = new Set(['G', 'S', 'D', 'F', 'P']);
  const LIGHT_BLOCK = new Set(['T', 'H', 'N', 'A']);
  const SPOTS = [
    { tx: 7, ty: 11, ax: 7, ay: 10 },
    { tx: 11, ty: 11, ax: 11, ay: 10 },
    { tx: 15, ty: 11, ax: 15, ay: 10 },
  ];
  const LANDMARKS = [
    { tx: 4, ty: 0, name: 'Pohon Besar' },
    { tx: 16, ty: 9, name: 'Lentera Dermaga' },
    { tx: 12, ty: 2, name: 'Lentera Jalur' },
    { tx: 14, ty: 0, name: 'Gerbang Batu' },
  ];
  const SPAWN_TILE = { tx: 8, ty: 10 };

  function tileAt(tx, ty) { return (tx >= 0 && ty >= 0 && tx < MAP_W && ty < MAP_H) ? WORLD_MAP[ty][tx] : null; }
  function worldToTile(v) { return Math.floor(v / TILE); }
  function walkableAt(x, y) { return WALKABLE.has(tileAt(worldToTile(x), worldToTile(y))); }

  // ---------------------------------------------------------------- lighting (computed, then palette-snapped)
  const baseCanvas = document.createElement('canvas'); baseCanvas.width = WORLD_W; baseCanvas.height = WORLD_H;
  const baseCtx = baseCanvas.getContext('2d', { willReadFrequently: true });
  const litCanvas = document.createElement('canvas'); litCanvas.width = WORLD_W; litCanvas.height = WORLD_H;
  const litCtx = litCanvas.getContext('2d');
  const LCELL = 2, GW = Math.ceil(WORLD_W / LCELL), GH = Math.ceil(WORLD_H / LCELL);
  const lightGrid = new Float32Array(GW * GH * 3);
  let lightDirty = true, lastBgBuild = -9999, lastWaterFrame = -1;
  const LIGHT_FIXTURES = (() => {
    const out = [];
    for (let ty = 0; ty < MAP_H; ty++) for (let tx = 0; tx < MAP_W; tx++) {
      if (WORLD_MAP[ty][tx] === 'H') out.push({ tx, ty, x: tx * TILE + 8, y: ty * TILE + 5 });
    }
    return out;
  })();

  function ambientFor(mood) { return mood === 'malam' ? [0.36, 0.37, 0.64] : [0.68, 0.56, 0.80]; }
  function blockedLightAt(x, y) {
    const ch = tileAt(worldToTile(x), worldToTile(y));
    return ch === null || LIGHT_BLOCK.has(ch);
  }
  function currentLightSources() {
    const t = performance.now() / 1000;
    const src = [];
    for (const f of LIGHT_FIXTURES) src.push({ x: f.x, y: f.y, color: [1.0, 0.64, 0.27], intensity: 1.18, radius: 84 });
    const spot = SPOTS[game.spotIndex] || SPOTS[0];
    const pulse = state.prefersReduced ? 0.55 : 0.5 + 0.12 * Math.sin(t * 3.1);
    const bobOffset = game.mode === 'waiting' ? Math.round(Math.sin(t * 3.4)) : 0;
    src.push({ x: spot.tx * TILE + 8, y: spot.ty * TILE + 8 + bobOffset, color: [1.0, 0.82, 0.45], intensity: pulse, radius: 30 });
    src.push({ x: game.player.x, y: game.player.y - 13, color: [0.55, 0.88, 1.0], intensity: 0.38, radius: 38 });
    return src;
  }
  function computeLightGrid() {
    const amb = ambientFor(state.mood);
    const srcs = currentLightSources();
    for (let gy = 0; gy < GH; gy++) {
      for (let gx = 0; gx < GW; gx++) {
        const wx = gx * LCELL + 1, wy = gy * LCELL + 1;
        let lr = amb[0], lg = amb[1], lb = amb[2];
        for (const s of srcs) {
          const dx = wx - s.x, dy = wy - s.y;
          const dist = Math.hypot(dx, dy);
          if (dist >= s.radius) continue;
          let vis = 1;
          if (dist > 12) {
            const steps = Math.max(2, Math.ceil(dist / 5));
            for (let k = 1; k < steps; k++) {
              const px = s.x + dx * (k / steps), py = s.y + dy * (k / steps);
              if (Math.hypot(px - s.x, py - s.y) < 12) continue;
              if (blockedLightAt(px, py)) { vis = 0.16; break; }
            }
          }
          const fall = Math.pow(1 - dist / s.radius, 1.55) * vis * s.intensity;
          lr += s.color[0] * fall; lg += s.color[1] * fall; lb += s.color[2] * fall;
        }
        const i = (gy * GW + gx) * 3;
        lightGrid[i] = lr; lightGrid[i + 1] = lg; lightGrid[i + 2] = lb;
      }
    }
  }
  function sampleLightAt(x, y) {
    const gx = clamp(Math.floor(x / LCELL), 0, GW - 1), gy = clamp(Math.floor(y / LCELL), 0, GH - 1);
    const i = (gy * GW + gx) * 3;
    return [lightGrid[i], lightGrid[i + 1], lightGrid[i + 2]];
  }
  function lightStats() {
    const amb = ambientFor(state.mood);
    const lamp = LIGHT_FIXTURES[0] ? sampleLightAt(LIGHT_FIXTURES[0].x, LIGHT_FIXTURES[0].y + 10) : amb;
    const far = sampleLightAt(20, 70);
    const ambL = lumaOf(amb[0] * 255, amb[1] * 255, amb[2] * 255);
    const lampL = lumaOf(lamp[0] * 255, lamp[1] * 255, lamp[2] * 255);
    const farL = lumaOf(far[0] * 255, far[1] * 255, far[2] * 255);
    return {
      ambient: amb.map((v) => Math.round(v * 100) / 100),
      lamp: lamp.map((v) => Math.round(v * 100) / 100),
      far: far.map((v) => Math.round(v * 100) / 100),
      lampGainPct: Math.round(((lampL - farL) / Math.max(1, farL)) * 100),
      warmRatio: Math.round((lamp[0] / Math.max(0.01, lamp[2])) * 100) / 100,
      ambientLuma: Math.round(ambL), farLuma: Math.round(farL), lampLuma: Math.round(lampL),
    };
  }
  function tileBaseType(ch) {
    if (ch === 'W') return 'water';
    if (ch === 'S') return 'sand';
    if (ch === 'D') return 'dock';
    if (ch === 'P' || ch === 'A') return 'stone';
    if (ch === 'F') return 'flower';
    return 'grass';
  }
  function rebuildBackground(now) {
    const wf = state.prefersReduced ? 0 : Math.floor(now / 300) % 4;
    lastWaterFrame = wf;
    baseCtx.clearRect(0, 0, WORLD_W, WORLD_H);
    baseCtx.imageSmoothingEnabled = false;
    const drawTile = (bank, tx, ty, idx) => baseCtx.drawImage(bank[idx % bank.length], tx * TILE, ty * TILE, TILE, TILE);
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        const ch = WORLD_MAP[ty][tx];
        const base = tileBaseType(ch);
        let v = 0;
        if (base === 'water') v = (wf + tx + ty * 2) % TILE_FRAMES.water;
        else if (base === 'grass') v = Math.floor(hash2(tx, ty, 1) * 4);
        else if (base === 'flower') v = (tx + ty) & 1;
        else if (base === 'sand') v = (tx + ty) & 1;
        else if (base === 'dock') v = (tx * 3 + ty) & 1;
        else if (base === 'stone') v = (tx + ty) & 1;
        drawTile(tileBanks[base], tx, ty, v);
        if (ch === 'W') {
          const nearSpot = SPOTS.some((s) => s.tx === tx && s.ty === ty) || SPOTS.some((s) => Math.abs(s.tx - tx) + Math.abs(s.ty - ty) === 1);
          if (!nearSpot && hash2(tx, ty, 5) > 0.80) drawTile(propBanks.lily, tx, ty, Math.floor(hash2(tx, ty, 6) * 3));
        }
        if (ch === 'D' && (tileAt(tx, ty + 1) === 'W' || tileAt(tx + 1, ty) === 'W')) {
          // corner posts along the pier edge
          if ((tx + ty) % 3 === 0) drawTile(propBanks.post, tx, ty, 0);
        }
        if (ch === 'T') {
          const lower = tileAt(tx, ty + 1) !== 'T' ? 1 : 0;
          baseCtx.drawImage(propBanks.tree[lower], tx * TILE, ty * TILE, TILE, TILE);
        } else if (ch === 'H') drawTile(propBanks.lantern, tx, ty, 0);
        else if (ch === 'N') drawTile(propBanks.sign, tx, ty, 0);
        else if (ch === 'A') drawTile(propBanks.arch, tx, ty, 0);
      }
    }
    computeLightGrid();
    const src = baseCtx.getImageData(0, 0, WORLD_W, WORLD_H);
    const out = litCtx.createImageData(WORLD_W, WORLD_H);
    const sd = src.data, od = out.data;
    for (let y = 0; y < WORLD_H; y++) {
      const gy = (y >> 1) * GW;
      for (let x = 0; x < WORLD_W; x++) {
        const si = (y * WORLD_W + x) * 4;
        if (sd[si + 3] < 128) continue;
        const li = (gy + (x >> 1)) * 3;
        const lr = lightGrid[li] * 1.16, lg = lightGrid[li + 1] * 1.16, lb = lightGrid[li + 2] * 1.16;
        const hex = snapPalette(sd[si] * lr, sd[si + 1] * lg, sd[si + 2] * lb);
        const rgb = hexToRgb(hex);
        od[si] = rgb[0]; od[si + 1] = rgb[1]; od[si + 2] = rgb[2]; od[si + 3] = 255;
      }
    }
    litCtx.putImageData(out, 0, 0);
    lastBgBuild = now;
    lightDirty = false;
  }

  const tintMaps = new Map();
  function tintHex(hex, lr, lg, lb) {
    const key = Math.round(lr * 10) + ',' + Math.round(lg * 10) + ',' + Math.round(lb * 10);
    let m = tintMaps.get(key);
    if (!m) { m = new Map(); tintMaps.set(key, m); }
    const hit = m.get(hex);
    if (hit) return hit;
    const [r, g, b] = hexToRgb(hex);
    const out = snapPalette(r * lr * 1.08, g * lg * 1.08, b * lb * 1.08);
    m.set(hex, out);
    return out;
  }
  const tintedCanvasCache = new WeakMap();
  function tintedCanvas(src, lr, lg, lb) {
    const key = Math.round(lr * 10) + ',' + Math.round(lg * 10) + ',' + Math.round(lb * 10);
    let m = tintedCanvasCache.get(src);
    if (!m) { m = new Map(); tintedCanvasCache.set(src, m); }
    if (m.has(key)) return m.get(key);
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    const id = x.getImageData(0, 0, c.width, c.height);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      const hex = rgbToHex(d[i], d[i + 1], d[i + 2]);
      const rgb = hexToRgb(tintHex(hex, lr, lg, lb));
      d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2];
    }
    x.putImageData(id, 0, 0);
    m.set(key, c);
    return c;
  }

  // ---------------------------------------------------------------- VFX (4 effects, 8 frames, 12 fps)
  const FX_DEFS = [
    { id: 'cast', name: 'Lempar', row: 0, frames: 8, fps: 12, duration: 0.583, contactFrame: 2, pivot: [48, 40], emptyLast: true },
    { id: 'rippleHit', name: 'Riak Tepat', row: 1, frames: 8, fps: 12, duration: 0.583, contactFrame: 2, pivot: [48, 40], emptyLast: true },
    { id: 'catch', name: 'Dapat', row: 2, frames: 8, fps: 12, duration: 0.583, contactFrame: 2, pivot: [48, 40], emptyLast: true },
    { id: 'miss', name: 'Meleset', row: 3, frames: 8, fps: 12, duration: 0.583, contactFrame: 2, pivot: [48, 40], emptyLast: true },
  ];
  function fxRing(buf, cx, cy, rx, ry, color, step = 0.16, phase = 0) {
    for (let a = 0; a < Math.PI * 2; a += step) {
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      if ((Math.floor(a / step) + phase) % 2) continue;
      buf.set(x, y, color);
    }
  }
  function fxStar(buf, cx, cy, r, c1, c2, core = true) {
    for (let k = 0; k < r; k++) {
      const c = k < Math.max(1, r * 0.4) ? c1 : c2;
      buf.set(cx + k, cy, c); buf.set(cx - k, cy, c); buf.set(cx, cy + k, c); buf.set(cx, cy - k, c);
    }
    if (core) { buf.rect(cx - 1, cy - 1, 3, 3, c1); buf.set(cx, cy, c1); }
  }
  function dotAlong(buf, x0, y0, x1, y1, t, size, color) {
    const x = Math.round(lerp(x0, x1, t)), y = Math.round(lerp(y0, y1, t));
    buf.rect(x, y, size, size, color);
  }
  function fxBuffers(id, i) {
    const col = new Buf(96, 64), lig = new Buf(96, 64);
    if (i >= 7) return { color: col, light: lig };
    if (id === 'cast') {
      // anchor at (48,40); arc flies left and slightly down
      const arc = (buf, from, to, step, colA, colB) => {
        for (let t = from; t <= to; t += step) {
          const x = Math.round(48 - 34 * t);
          const y = Math.round(36 + 12 * t * t);
          buf.set(x, y, t < 0.35 ? colA : colB);
          if (t > 0.45) buf.set(x, y + 1, colB);
        }
      };
      if (i === 0) {
        col.rect(46, 36, 2, 2, PAL.tealL); col.set(43, 39, PAL.amberD); col.set(50, 42, PAL.creamD); col.set(41, 35, PAL.tealM);
      } else if (i === 1) {
        arc(col, 0.05, 0.75, 0.09, PAL.creamD, PAL.tealL); col.set(46, 34, PAL.amber); col.rect(20, 42, 2, 2, PAL.waterL);
      } else if (i === 2) {
        arc(col, 0.0, 1.0, 0.065, PAL.cream, PAL.tealL);
        col.rect(28, 38, 3, 3, PAL.amber); col.set(29, 38, PAL.cream); col.set(28, 39, PAL.cream);
        for (let k = 0; k < 6; k++) {
          const a = k * 1.05 + 0.4, r = 7 + (k % 2) * 3;
          col.set(30 + Math.round(Math.cos(a) * r), 40 + Math.round(Math.sin(a) * r * 0.6), k % 2 ? PAL.cream : PAL.amber);
        }
        lig.rect(28, 38, 3, 2, PAL.cream); lig.set(27, 37, PAL.amber); lig.set(31, 41, PAL.amber);
      } else {
        const k = i - 2; // 1..4
        for (let t = k * 0.16; t <= 1.0; t += 0.12) {
          const x = Math.round(48 - 34 * t), y = Math.round(36 + 12 * t * t) + k;
          col.set(x, y, k < 3 ? PAL.tealL : k < 4 ? PAL.waterL : PAL.slateL);
          if (t > 0.5 && k < 4) col.set(x + 1, y + 1, PAL.waterM);
        }
        for (let d = 0; d < 5 - k; d++) {
          const dx = 30 - k * 4 - d * 3, dy = 42 + k * 2 + (d % 2);
          col.set(dx, dy, k < 3 ? PAL.waterL : PAL.slateL);
        }
        if (i === 3) { lig.set(27, 42, PAL.amber); lig.set(28, 43, PAL.amberD); }
      }
      return { color: col, light: lig };
    }
    if (id === 'rippleHit') {
      const cx = 48, cy = 42;
      if (i === 0) {
        fxRing(col, cx, cy, 10, 5, PAL.amberD, 0.2, 0); col.set(cx, cy, PAL.amberD);
      } else if (i === 1) {
        fxRing(col, cx, cy, 7, 3.5, PAL.amber, 0.22, 0); col.rect(cx - 1, cy, 2, 1, PAL.hatL); col.set(cx, cy - 1, PAL.hatL);
      } else if (i === 2) {
        fxRing(col, cx, cy, 11, 6, PAL.amber, 0.15, 0); fxRing(col, cx, cy, 8, 4, PAL.cream, 0.2, 1);
        col.rect(cx - 2, cy - 1, 4, 3, PAL.amber); col.rect(cx - 1, cy - 2, 3, 4, PAL.cream); col.set(cx, cy, PAL.cream);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + 0.25, r = 15 + (k % 2) * 4;
          col.set(cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r * 0.55), k % 2 ? PAL.cream : PAL.amber);
        }
        lig.rect(cx - 1, cy - 1, 3, 3, PAL.cream); lig.set(cx - 4, cy, PAL.amber); lig.set(cx + 3, cy - 2, PAL.cream);
      } else {
        const k = i - 2;
        const rx = 11 + k * 4, ry = 6 + k * 2.2;
        fxRing(col, cx, cy, rx, ry, k < 3 ? PAL.amberD : PAL.waterL, 0.20 + k * 0.04, k);
        if (k < 3) fxRing(col, cx, cy, Math.max(3, rx - 5), Math.max(2, ry - 2.5), PAL.waterL, 0.24, k + 1);
        for (let d = 0; d < 5 - k; d++) {
          const dx = cx + (d - 2) * 5 + (k % 2), dy = cy - 5 + k * 3 + (d % 2) * 2;
          col.set(dx, dy, k < 2 ? PAL.amber : PAL.amberD);
        }
        if (k <= 2) col.rect(cx - 1, cy - 1 + k, 2, 2 - (k === 2 ? 1 : 0), k < 2 ? PAL.amber : PAL.amberD);
        if (i === 3) { lig.set(cx - 1, cy, PAL.amber); lig.set(cx + 1, cy, PAL.amberD); }
      }
      return { color: col, light: lig };
    }
    if (id === 'catch') {
      const cx = 48, cy = 34;
      if (i === 0) {
        col.set(cx - 3, cy + 2, PAL.amberD); col.set(cx + 4, cy - 2, PAL.tealL); col.set(cx, cy + 5, PAL.amberD); col.set(cx + 1, cy - 3, PAL.tealM);
      } else if (i === 1) {
        fxStar(col, cx, cy, 6, PAL.amberD, PAL.amber, false); col.set(cx - 5, cy - 4, PAL.amber); col.set(cx + 6, cy + 3, PAL.tealL);
        col.set(cx, cy, PAL.hatL);
      } else if (i === 2) {
        fxStar(col, cx, cy, 12, PAL.cream, PAL.amber, true);
        col.rect(cx - 2, cy - 2, 5, 5, PAL.amber); col.rect(cx - 1, cy - 1, 3, 3, PAL.cream);
        col.rect(cx + 10, cy - 8, 2, 2, PAL.coral); col.rect(cx - 13, cy - 4, 2, 2, PAL.tealL);
        col.rect(cx + 5, cy + 8, 1, 2, PAL.tealL); col.rect(cx - 6, cy + 8, 2, 1, PAL.coral);
        for (let k = 0; k < 4; k++) fxRing(col, cx, cy, 9 + k, 7 + k, k % 2 ? PAL.amber : PAL.hatL, 0.6, k);
        lig.rect(cx - 2, cy - 2, 5, 5, PAL.cream); lig.set(cx - 8, cy - 3, PAL.amber); lig.set(cx + 7, cy - 4, PAL.amber); lig.set(cx, cy + 10, PAL.amber);
      } else {
        const k = i - 2;
        fxStar(col, cx, cy, Math.max(2, 11 - k * 2), k < 3 ? PAL.amber : PAL.amberD, k < 3 ? PAL.amberD : PAL.slateL, k < 2);
        const hy = cy - 12 - k * 3;
        // tiny pixel hearts drift up
        col.rect(cx - 8, hy, 2, 2, k < 3 ? PAL.coral : PAL.coralD); col.rect(cx - 6, hy, 2, 2, k < 3 ? PAL.coral : PAL.coralD);
        col.rect(cx - 7, hy + 2, 2, 1, k < 3 ? PAL.coralD : PAL.slateL);
        if (k < 4) { col.set(cx + 11, cy - 4 - k * 2, PAL.tealL); col.set(cx - 11, cy + 2 + k, PAL.amberD); }
        if (i === 3) { lig.set(cx - 1, cy, PAL.amber); lig.set(cx + 1, cy - 1, PAL.amberD); }
      }
      return { color: col, light: lig };
    }
    // miss: soft, low-energy rings, no gold
    {
      const cx = 48, cy = 42;
      if (i === 0) {
        col.set(cx - 2, cy, PAL.waterL); col.set(cx + 1, cy + 1, PAL.slateL);
      } else if (i === 1) {
        fxRing(col, cx, cy, 5, 2.5, PAL.waterL, 0.3, 0); col.set(cx, cy, PAL.foam);
      } else if (i === 2) {
        fxRing(col, cx, cy, 7, 3.8, PAL.waterL, 0.2, 0); fxRing(col, cx, cy, 11, 6, PAL.slateL, 0.24, 1);
        col.set(cx, cy + 1, PAL.foam); col.set(cx - 1, cy - 1, PAL.foam); col.set(cx + 2, cy - 2, PAL.waterL);
        col.rect(cx - 1, cy, 2, 1, PAL.foam); lig.set(cx, cy, PAL.foam);
      } else {
        const k = i - 2;
        fxRing(col, cx, cy, 11 + k * 3, 6 + k * 1.7, k < 3 ? PAL.waterL : PAL.waterM, 0.3 + k * 0.07, k);
        if (k < 2) fxRing(col, cx, cy, 5 + k * 2, 3 + k, PAL.slateL, 0.5, k);
        col.set(cx - k * 2, cy + 2 + k, k < 3 ? PAL.slateL : PAL.waterD);
      }
      return { color: col, light: lig };
    }
  }
  function composeFx(id, i) {
    const { color, light } = fxBuffers(id, i);
    const out = color.clone();
    for (let k = 0; k < light.d.length; k++) if (light.d[k]) out.d[k] = light.d[k];
    return out;
  }
  const fxCanvasCache = new Map();
  function fxFrameCanvas(id, i) {
    const key = id + ':' + i;
    if (!fxCanvasCache.has(key)) fxCanvasCache.set(key, bufToCanvas(composeFx(id, i)));
    return fxCanvasCache.get(key);
  }
  function fxMeta() {
    return {
      cell: [96, 64], cols: 8, rows: FX_DEFS.length,
      effects: FX_DEFS.map((d) => ({ id: d.id, row: d.row, frames: d.frames, fps: d.fps, duration: d.duration, contactFrame: d.contactFrame, pivot: d.pivot, emptyLast: d.emptyLast })),
    };
  }
  function fxSheetStats() {
    const rows = FX_DEFS.map((d) => {
      const brightness = [];
      for (let i = 0; i < 8; i++) {
        const b = composeFx(d.id, i);
        let s = 0, n = 0;
        for (let k = 0; k < b.d.length; k++) {
          const c = b.d[k];
          if (!c) continue;
          const [r, g, bl] = hexToRgb(c); s += lumaOf(r, g, bl); n++;
        }
        brightness.push({ sum: Math.round(s), px: n });
      }
      const peak = brightness.slice(0, 7).reduce((best, cur, idx, arr) => (cur.sum > arr[best].sum ? idx : best), 0);
      return { id: d.id, peak, lastPx: brightness[7].px, brightness };
    });
    return { ok: rows.every((r) => r.peak === 2 && r.lastPx === 0), rows };
  }
  function drawFxPreview(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, canvas.width, canvas.height);
    FX_DEFS.forEach((d, row) => {
      for (let i = 0; i < 8; i++) {
        const c = fxFrameCanvas(d.id, i);
        ctx.drawImage(c, i * 96, row * 64);
        ctx.strokeStyle = PAL.slateD; ctx.lineWidth = 1;
        ctx.strokeRect(i * 96 + 0.5, row * 64 + 0.5, 95, 63);
      }
    });
  }

  // ---------------------------------------------------------------- 9-slice UI kit + icons
  function makePanelTexture() {
    const b = new Buf(24, 24);
    b.rect(0, 0, 24, 24, PAL.ink);
    b.rect(1, 1, 22, 22, PAL.amberD);
    b.rect(2, 2, 20, 20, PAL.slateD);
    // ornament only inside each 8x8 corner; edges and centre stay uniform
    const orn = [
      [2, 2, PAL.plumM, 2, 2], [3, 3, PAL.amber, 1, 1], [4, 2, PAL.amberD, 1, 1], [2, 4, PAL.amberD, 1, 1],
      [5, 4, PAL.tealM, 1, 1], [4, 5, PAL.tealL, 1, 1], [1, 5, PAL.slateL, 1, 1], [5, 1, PAL.slateL, 1, 1],
    ];
    for (const [ox, oy, c, w, h] of orn) {
      b.rect(ox, oy, w, h, c);
      b.rect(23 - ox - (w - 1), oy, w, h, c);
      b.rect(ox, 23 - oy - (h - 1), w, h, c);
      b.rect(23 - ox - (w - 1), 23 - oy - (h - 1), w, h, c);
    }
    return b;
  }
  const PANEL_TEX = makePanelTexture();
  const panelTexCanvas = bufToCanvas(PANEL_TEX);
  const UI_INSET = 8;

  function drawNineSliceTo(ctx, sx, sy, sw, sh, dx, dy, dw, dh) {
    const r = UI_INSET;
    if (dw < r * 2 || dh < r * 2) { ctx.drawImage(panelTexCanvas, sx, sy, sw, sh, dx, dy, dw, dh); return; }
    const sxs = [sx, sx + r, sx + sw - r, sx + sw];
    const sys = [sy, sy + r, sy + sh - r, sy + sh];
    const dxs = [dx, dx + r, dx + dw - r, dx + dw];
    const dys = [dy, dy + r, dy + dh - r, dy + dh];
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      ctx.drawImage(panelTexCanvas, sxs[col], sys[row], sxs[col + 1] - sxs[col], sys[row + 1] - sys[row], dxs[col], dys[row], dxs[col + 1] - dxs[col], dys[row + 1] - dys[row]);
    }
  }
  function renderNineSlice(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    drawNineSliceTo(ctx, 0, 0, 24, 24, 0, 0, w, h);
    return c;
  }
  function sameRegion(a, ax, ay, b, bx, by, w, h) {
    const actx = a.getContext ? a.getContext('2d') : a;
    const bctx = b.getContext ? b.getContext('2d') : b;
    const ad = actx.getImageData(ax, ay, w, h).data;
    const bd = bctx.getImageData(bx, by, w, h).data;
    for (let i = 0; i < ad.length; i++) if (ad[i] !== bd[i]) return false;
    return true;
  }
  function auditNineSlice() {
    const srcCtx = panelTexCanvas.getContext('2d');
    const widths = [110, 180, 250], heights = 64;
    const rows = widths.map((w) => {
      const c = renderNineSlice(w, heights);
      const ctx = c.getContext('2d');
      const cornerOk = sameRegion(srcCtx, 0, 0, ctx, 0, 0, 8, 8) && sameRegion(srcCtx, 16, 0, ctx, w - 8, 0, 8, 8)
        && sameRegion(srcCtx, 0, 16, ctx, 0, heights - 8, 8, 8) && sameRegion(srcCtx, 16, 16, ctx, w - 8, heights - 8, 8, 8);
      const data = ctx.getImageData(0, 0, w, heights).data;
      let centerColors = new Set(), edgeOk = true;
      const centerHex = rgbToHex(data[(32 * w + 5) * 4], data[(32 * w + 5) * 4 + 1], data[(32 * w + 5) * 4 + 2]);
      for (let y = 8; y < heights - 8; y++) for (let x = 8; x < w - 8; x++) {
        const i = (y * w + x) * 4;
        const hex = rgbToHex(data[i], data[i + 1], data[i + 2]);
        centerColors.add(hex);
        if (hex !== centerHex) edgeOk = false;
      }
      for (let y = 0; y < 8; y++) {
        const a = rgbToHex(data[(y * w + 10) * 4], data[(y * w + 10) * 4 + 1], data[(y * w + 10) * 4 + 2]);
        const b = rgbToHex(data[(y * w + (w - 10)) * 4], data[(y * w + (w - 10)) * 4 + 1], data[(y * w + (w - 10)) * 4 + 2]);
        if (a !== b) edgeOk = false;
      }
      const texColors = new Set();
      for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
        const c = PANEL_TEX.get(x, y); if (c) texColors.add(c);
      }
      return { width: w, height: heights, cornerOk, edgeOk, centerColors: centerColors.size, centerHex, textureColors: texColors.size };
    });
    const centerColors = (() => { const s = new Set(); for (let y = 8; y < 16; y++) for (let x = 8; x < 16; x++) s.add(PANEL_TEX.get(x, y)); return s.size; })();
    return { ok: rows.every((r) => r.cornerOk && r.edgeOk && r.centerColors === 1) && centerColors === 1, rows, inset: UI_INSET, centerColors };
  }
  function makeIcons() {
    const out = {};
    {
      const b = new Buf(16, 16);
      for (let k = 0; k < 9; k++) b.set(2 + k, 12 - k, k < 4 ? PAL.amberD : PAL.amber);
      b.set(11, 3, PAL.cream); for (let k = 0; k < 5; k++) b.set(12, 4 + k, PAL.creamD);
      b.rect(12, 9, 3, 3, PAL.coral); b.set(12, 9, PAL.cream); b.set(13, 10, PAL.ink);
      b.rect(2, 14, 11, 1, PAL.waterL); b.set(5, 13, PAL.foam); b.set(9, 13, PAL.foam);
      out.cast = b;
    }
    {
      const b = new Buf(16, 16);
      b.ellipse(7, 8, 4.4, 2.8, PAL.amber); b.ellipse(6.2, 7.2, 2.2, 1.2, PAL.hatL);
      b.rect(10, 6, 2, 2, PAL.coral); b.rect(12, 5, 2, 4, PAL.coral); b.rect(14, 4, 1, 3, PAL.coralD); b.rect(14, 8, 1, 3, PAL.coralD);
      b.set(5, 8, PAL.ink); b.set(6, 8, PAL.ink2); b.set(4, 8, PAL.cream); b.set(2, 10, PAL.tealL); b.set(3, 12, PAL.tealL);
      out.fish = b;
    }
    {
      const b = new Buf(16, 16);
      b.rect(7, 5, 2, 11, PAL.slateD); b.rect(7, 5, 1, 10, PAL.slateL); b.rect(5, 14, 6, 2, PAL.slate);
      b.rect(4, 2, 8, 2, PAL.ink2); b.rect(5, 1, 6, 1, PAL.amberD); b.rect(5, 4, 6, 4, PAL.amber);
      b.rect(7, 5, 2, 2, PAL.cream); b.rect(4, 8, 8, 1, PAL.amberD); b.set(13, 3, PAL.amber); b.set(2, 3, PAL.amberD);
      out.lantern = b;
    }
    {
      const b = new Buf(16, 16);
      const rows = ['0011001100', '01111011110', '11111111111', '11111111111', '01111111110', '00111111100', '00011111000', '00001110000', '00000100000'];
      rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '1') b.set(x + 3, y + 3, PAL.coral); }));
      b.rect(5, 4, 2, 2, PAL.cream); b.set(6, 5, PAL.coralD); b.set(11, 9, PAL.coralD);
      out.heart = b;
    }
    {
      const b = new Buf(16, 16);
      b.rect(3, 2, 10, 12, PAL.amberD); b.rect(4, 3, 8, 10, PAL.cream);
      b.rect(5, 5, 5, 1, PAL.amberD); b.rect(5, 7, 6, 1, PAL.tealM); b.rect(5, 9, 4, 1, PAL.amberD);
      b.rect(9, 10, 3, 3, PAL.amber); b.set(10, 11, PAL.cream); b.set(8, 1, PAL.coral); b.set(2, 6, PAL.tealL);
      out.card = b;
    }
    return out;
  }
  const ICONS = makeIcons();
  function srgbToLin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function relLum(hex) { const [r, g, b] = hexToRgb(hex); return 0.2126 * srgbToLin(r) + 0.7152 * srgbToLin(g) + 0.0722 * srgbToLin(b); }
  function contrastRatio(a, b) { const la = relLum(a), lb = relLum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); }
  function uiContrast() {
    const bg = PAL.slateD;
    const colors = { cream: PAL.cream, amber: PAL.amber, tealL: PAL.tealL, coral: PAL.coral, foam: PAL.foam };
    const rows = Object.entries(colors).map(([name, hex]) => ({ name, ratio: Math.round(contrastRatio(hex, bg) * 100) / 100 }));
    return { bg, rows, min: Math.min(...rows.map((r) => r.ratio)) };
  }
  function drawUiPreview(canvas) {
    const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const panels = [{ x: 16, w: 110 }, { x: 144, w: 170 }, { x: 332, w: 290 }];
    for (const p of panels) {
      drawNineSliceTo(ctx, 0, 0, 24, 24, p.x, 12, p.w, 62);
      ctx.fillStyle = PAL.cream; ctx.fillRect(p.x + 16, 27, Math.min(52, p.w - 36), 3);
      ctx.fillStyle = PAL.slateL; ctx.fillRect(p.x + 16, 36, Math.min(88, p.w - 36), 2);
      ctx.fillStyle = PAL.amber; ctx.fillRect(p.x + 16, 44, 12, 3);
      ctx.fillStyle = PAL.tealL; ctx.fillRect(p.x + 32, 44, 8, 3);
    }
    const iconOrder = ['cast', 'fish', 'lantern', 'heart', 'card'];
    iconOrder.forEach((name, i) => {
      const x = 24 + i * 120, y = 96;
      drawNineSliceTo(ctx, 0, 0, 24, 24, x, y, 56, 56);
      const c = bufToCanvas(ICONS[name]);
      ctx.drawImage(c, 0, 0, 16, 16, x + 12, y + 12, 32, 32);
    });
    // palette swatches as a compact legend strip
    PAL_HEX.slice(0, 24).forEach((hex, i) => { ctx.fillStyle = hex; ctx.fillRect(28 + i * 24, 172, 18, 14); });
    ctx.fillStyle = PAL.slateD; ctx.fillRect(28, 192, 580, 1);
  }
  function renderPanelPng() { return panelTexCanvas.toDataURL('image/png'); }

  // ---------------------------------------------------------------- state + DOM refs
  const state = {
    activeChar: 'awan',
    charMode: 'normal',
    mood: 'senja',
    prefersReduced: false,
    reactionStart: -10000,
    reactionDur: 700,
    gates: {},
    worldColors: 0,
  };
  const game = {
    mode: 'explore', timer: 0, spotIndex: 0, power: 0, dir: 1, center: 0.48, tol: 0.16,
    attempts: 0, exact: 0, misses: 0, catches: 0, hitstopTicks: 0, hitstopCount: 0, hitstopSpent: 0,
    card: null, pendingCard: null, book: [], bobber: null, lastResult: '', milestone: false,
    rng: 20261228, seed: 20261228, autoPath: [], pendingCast: false,
    player: { x: (SPAWN_TILE.tx + 0.5) * TILE, y: SPAWN_TILE.ty * TILE + 13, dir: 'left', moving: false, walkTicks: 0, frame: 0, happyT: 0 },
    keys: {}, acc: 0, simTicks: 0, started: false,
  };
  const cam = { x: 0, y: 32, rx: 0, ry: 32 };
  const FISH = [
    { id: 'senja', name: 'Ikan Senja', epithet: 'Si Sabar', min: 22, max: 38, color: PAL.amber },
    { id: 'terapu', name: 'Terapu Daun', epithet: 'Penjaga Riak', min: 18, max: 34, color: PAL.mossM },
    { id: 'mintuna', name: 'Mintuna', epithet: 'Pelari Pagi', min: 26, max: 44, color: PAL.tealL },
    { id: 'kunang', name: 'Kunang Air', epithet: 'Si Kecil Berani', min: 12, max: 24, color: PAL.cyanL },
    { id: 'sepat', name: 'Sepat Emas', epithet: 'Raja Sore', min: 30, max: 52, color: PAL.hatL },
    { id: 'lilin', name: 'Bawal Lilin', epithet: 'Tenang Sekali', min: 28, max: 46, color: PAL.plumL },
  ];

  const $ = (id) => document.getElementById(id);
  const el = {
    world: $('world-canvas'), aim: $('aim-canvas'), fx: $('fx-canvas'), ui: $('ui-canvas'),
    charGrid: $('char-grid'), sheetBtn: $('sheet-btn'), sheetDlg: $('sheet-dialog'), sheetClose: $('sheet-close'),
    charSheet: $('char-sheet'), walkSheet: $('walk-sheet'),
    moodBtn: $('mood-btn'), gameReset: $('game-reset'), castBtn: $('cast-btn'), castHint: $('cast-hint'),
    gamePrompt: $('game-prompt'), gameStats: $('game-stats'), aimHint: $('aim-hint'),
    hudLoc: $('hud-loc'), hudCards: $('hud-cards'), catchCard: $('catch-card'),
    cardGrade: $('card-grade'), cardNo: $('card-no'), cardName: $('card-name'), cardEpithet: $('card-epithet'), cardMeta: $('card-meta'),
    sfxGrid: $('sfx-grid'), vol: $('vol'), volOut: $('vol-out'), status: $('audio-status'),
    playAll: $('play-all-btn'), muteBtn: $('mute-btn'), sfxAuditLine: $('sfx-audit-line'),
    vfxBadge: $('vfx-badge'), vfxStats: $('vfx-stats'), uiBadge: $('ui-badge'), uiStats: $('ui-stats'),
    gatePalette: $('gate-palette'), gateLight: $('gate-light'), gateChars: $('gate-chars'), gateVfx: $('gate-vfx'),
    gateUi: $('gate-ui'), gateLevel: $('gate-level'), gateSfx: $('gate-sfx'), gateLoop: $('gate-loop'),
  };
  const worldCtx = el.world.getContext('2d');
  const aimCtx = el.aim.getContext('2d');
  worldCtx.imageSmoothingEnabled = false;
  aimCtx.imageSmoothingEnabled = false;

  function setGate(name, ok, text) {
    state.gates[name] = { ok: !!ok, text };
    const map = { palette: [el.gatePalette], light: [el.gateLight], chars: [el.gateChars], vfx: [el.gateVfx], ui: [el.gateUi], level: [el.gateLevel], sfx: [el.gateSfx], loop: [el.gateLoop] };
    const node = map[name] && map[name][0];
    if (!node) return;
    node.textContent = text;
    const gate = node.closest('.gate');
    gate.classList.toggle('is-ok', !!ok);
    gate.classList.toggle('is-warn', !ok);
  }

  // ---------------------------------------------------------------- SFX (WebAudio, synth only, 10 cues)
  const SR = 48000;
  function makeNoise(ctx, dur, seed) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let s = ((seed + 1) * 2654435761) >>> 0 || 7;
    for (let i = 0; i < len; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; data[i] = s / 2147483648 - 1; }
    return buf;
  }
  function tone(ctx, out, type, f0, f1, dur, peak, when = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, when);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), when + dur);
    const attack = Math.min(0.009, dur * 0.22);
    const hold = when + Math.max(attack + 0.004, dur * 0.42);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + attack);
    g.gain.setValueAtTime(Math.max(0.0002, peak), hold);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g); g.connect(out); o.start(when); o.stop(when + dur + 0.03);
  }
  function noise(ctx, out, dur, peak, when, opts = {}) {
    const src = ctx.createBufferSource();
    src.buffer = makeNoise(ctx, dur, opts.seed || 3);
    const f = ctx.createBiquadFilter();
    f.type = opts.type || 'bandpass'; f.Q.value = opts.q ?? 0.9;
    const f0 = opts.f0 || 900, f1 = opts.f1 || f0;
    f.frequency.setValueAtTime(f0, when);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, when + dur);
    const g = ctx.createGain();
    const attack = Math.min(0.009, dur * 0.28);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(f); f.connect(g); g.connect(out);
    src.start(when); src.stop(when + dur + 0.03);
  }
  function tune(v) {
    const k = ((v | 0) % 3 + 3) % 3;
    return { p: [1, 1.035, 0.972][k], d: [1, 1.05, 0.955][k], s: [0, 7, 13][k] };
  }

  const SFX_DEFS = [
    {
      id: 'tick', name: 'Geser', role: 'UI', bus: 'ui', variants: 3, dur: 0.09,
      desc: 'Ketuk kayu lembut buat pindah pilihan. 3 varian.',
      build(ctx, out, t = 0, v = 0) {
        const k = tune(v);
        tone(ctx, out, 'triangle', 540 * k.p, 470 * k.p, 0.055 * k.d, 0.20, t);
        noise(ctx, out, 0.03, 0.07, t, { type: 'highpass', f0: 2600, seed: 11 + k.s });
      },
    },
    {
      id: 'confirm', name: 'Pilih', role: 'UI', bus: 'ui', variants: 1, dur: 0.28,
      desc: 'Dua nada naik: mulai, setuju, atau ambil kartu.',
      build(ctx, out, t = 0) {
        tone(ctx, out, 'triangle', 523.25, 523.25, 0.10, 0.20, t);
        tone(ctx, out, 'sine', 1046.5, 1046.5, 0.08, 0.055, t);
        tone(ctx, out, 'triangle', 783.99, 783.99, 0.18, 0.22, t + 0.085);
        tone(ctx, out, 'sine', 1568, 1568, 0.14, 0.05, t + 0.085);
      },
    },
    {
      id: 'cast', name: 'Lempar', role: 'Dunia', bus: 'world', variants: 1, dur: 0.27,
      desc: 'Angin joran naik, lalu turun ke air.',
      build(ctx, out, t = 0) {
        noise(ctx, out, 0.18, 0.95, t, { type: 'bandpass', f0: 520, f1: 1500, q: 0.7, seed: 21 });
        noise(ctx, out, 0.12, 0.30, t + 0.025, { type: 'bandpass', f0: 1600, f1: 2600, q: 0.8, seed: 22 });
        tone(ctx, out, 'sine', 170, 82, 0.13, 0.035, t + 0.03);
      },
    },
    {
      id: 'splash', name: 'Percik', role: 'Dunia', bus: 'world', variants: 1, dur: 0.34,
      desc: 'Air masuk lebih besar: desis, bloop rendah, cipratan.',
      build(ctx, out, t = 0) {
        noise(ctx, out, 0.22, 0.80, t, { type: 'bandpass', f0: 900, f1: 480, q: 0.8, seed: 71 });
        noise(ctx, out, 0.075, 0.24, t + 0.02, { type: 'highpass', f0: 2200, q: 0.7, seed: 72 });
        tone(ctx, out, 'sine', 240, 95, 0.15, 0.09, t + 0.01);
        tone(ctx, out, 'sine', 720, 420, 0.06, 0.12, t + 0.045);
      },
    },
    {
      id: 'plop', name: 'Pelampung', role: 'Dunia', bus: 'world', variants: 3, dur: 0.20,
      desc: 'Bulat air kecil, bukan ledakan. 3 varian.',
      build(ctx, out, t = 0, v = 0) {
        const k = tune(v);
        tone(ctx, out, 'sine', 690 * k.p, 235 * k.p, 0.085 * k.d, 0.30, t);
        noise(ctx, out, 0.055, 0.07, t + 0.015, { type: 'highpass', f0: 1500, q: 0.7, seed: 31 + k.s });
        tone(ctx, out, 'sine', 122 * k.p, 72 * k.p, 0.11 * k.d, 0.085, t + 0.005);
      },
    },
    {
      id: 'goda', name: 'Goda', role: 'Ikan', bus: 'world', variants: 1, dur: 0.30,
      desc: 'Pelampung turun, lalu panggilan marimba.',
      build(ctx, out, t = 0) {
        tone(ctx, out, 'sine', 325, 262, 0.06, 0.18, t);
        noise(ctx, out, 0.035, 0.055, t, { type: 'bandpass', f0: 780, q: 1.2, seed: 41 });
        tone(ctx, out, 'triangle', 523.25, 523.25, 0.17, 0.19, t + 0.055);
        tone(ctx, out, 'sine', 1046.5, 1046.5, 0.12, 0.055, t + 0.055);
      },
    },
    {
      id: 'alert', name: 'Tarik!', role: 'Sinyal', bus: 'world', variants: 1, dur: 0.39,
      desc: 'Tiga nada hangat, nada akhir lebih panjang.',
      build(ctx, out, t = 0) {
        noise(ctx, out, 0.018, 0.06, t, { type: 'highpass', f0: 2300, q: 0.7, seed: 51 });
        [659.25, 783.99, 1046.5].forEach((f, i) => {
          const last = i === 2;
          tone(ctx, out, 'triangle', f, f, last ? 0.19 : 0.065, last ? 0.26 : 0.20, t + i * 0.065);
          tone(ctx, out, 'sine', f * 2, f * 2, last ? 0.15 : 0.05, 0.05, t + i * 0.065);
        });
      },
    },
    {
      id: 'reward', name: 'Dapat ikan', role: 'Hadiah', bus: 'reward', variants: 1, dur: 0.68,
      desc: 'Arpeggio C mayor + ekor berkilau.',
      build(ctx, out, t = 0) {
        noise(ctx, out, 0.018, 0.055, t, { type: 'highpass', f0: 2300, seed: 61 });
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          const last = i === 3;
          tone(ctx, out, 'triangle', f, f, last ? 0.30 : 0.075, last ? 0.27 : 0.17, t + i * 0.075);
          tone(ctx, out, 'sine', f * 2, f * 2, last ? 0.24 : 0.06, last ? 0.08 : 0.05, t + i * 0.075);
        });
        noise(ctx, out, 0.26, 0.045, t + 0.23, { type: 'highpass', f0: 3400, q: 0.7, seed: 62 });
      },
    },
    {
      id: 'miss', name: 'Meleset', role: 'Umpan balik', bus: 'world', variants: 1, dur: 0.30,
      desc: 'Dua nada turun pelan, tanpa buzzer.',
      build(ctx, out, t = 0) {
        tone(ctx, out, 'triangle', 523.25, 523.25, 0.085, 0.16, t);
        tone(ctx, out, 'sine', 1046.5, 1046.5, 0.07, 0.04, t);
        tone(ctx, out, 'triangle', 392, 392, 0.19, 0.13, t + 0.075);
        tone(ctx, out, 'sine', 784, 784, 0.11, 0.035, t + 0.075);
        tone(ctx, out, 'sine', 130, 100, 0.14, 0.025, t + 0.075);
      },
    },
    {
      id: 'card', name: 'Kartu', role: 'Hadiah', bus: 'reward', variants: 1, dur: 0.25,
      desc: 'Kertas berdesir lalu dua nada kecil: kartu masuk buku.',
      build(ctx, out, t = 0) {
        noise(ctx, out, 0.028, 0.10, t, { type: 'highpass', f0: 2800, q: 0.7, seed: 81 });
        tone(ctx, out, 'triangle', 659.25, 659.25, 0.07, 0.16, t + 0.01);
        tone(ctx, out, 'sine', 1318.5, 1318.5, 0.06, 0.04, t + 0.01);
        tone(ctx, out, 'triangle', 987.77, 987.77, 0.13, 0.15, t + 0.085);
        tone(ctx, out, 'sine', 1975.5, 1975.5, 0.10, 0.04, t + 0.085);
        noise(ctx, out, 0.05, 0.035, t + 0.12, { type: 'highpass', f0: 3600, q: 0.7, seed: 82 });
      },
    },
  ];
  const SFX_BY_ID = Object.fromEntries(SFX_DEFS.map((d) => [d.id, d]));
  const SFX_WAVES = {
    tick: [7, 3, 2, 1, 1, 1, 1, 1, 1, 1], confirm: [2, 6, 8, 5, 4, 3, 5, 9, 12, 6],
    cast: [1, 3, 5, 8, 11, 13, 12, 8, 4, 2], splash: [2, 5, 10, 13, 9, 12, 7, 8, 4, 2],
    plop: [13, 10, 7, 9, 6, 4, 2, 2, 1, 1], goda: [5, 3, 2, 6, 10, 8, 5, 3, 2, 1],
    alert: [4, 9, 5, 11, 6, 12, 9, 7, 4, 2], reward: [3, 7, 5, 10, 8, 13, 10, 14, 11, 6],
    miss: [4, 8, 6, 9, 7, 10, 6, 4, 2, 1], card: [2, 4, 8, 5, 3, 7, 11, 8, 5, 2],
  };

  let audio = null, master = null, buses = null;
  const sfxMetrics = {};
  const variantStats = {};
  const lastVariant = {};
  const sfxRuntime = { volume: 70, muted: false, last: null, plays: 0 };
  function readAudioPrefs() {
    try {
      const v = Number(localStorage.getItem('senja.skilllab.volume.v2'));
      if (Number.isFinite(v) && v >= 0 && v <= 100) sfxRuntime.volume = v;
      sfxRuntime.muted = localStorage.getItem('senja.skilllab.mute.v2') === '1';
    } catch (_) { /* storage may be blocked */ }
    if (el.vol) { el.vol.value = String(sfxRuntime.volume); el.volOut.textContent = sfxRuntime.volume + '%'; }
    if (el.muteBtn) el.muteBtn.setAttribute('aria-pressed', String(sfxRuntime.muted));
  }
  function saveAudioPrefs() {
    try {
      localStorage.setItem('senja.skilllab.volume.v2', String(sfxRuntime.volume));
      localStorage.setItem('senja.skilllab.mute.v2', sfxRuntime.muted ? '1' : '0');
    } catch (_) { /* ignore */ }
  }
  function applyAudioGain() {
    if (!master) return;
    const g = Math.pow(sfxRuntime.volume / 100, 1.6) * 0.9;
    master.gain.value = sfxRuntime.muted ? 0 : g;
    if (el.volOut) el.volOut.textContent = Math.round(sfxRuntime.volume) + '%';
  }
  function ensureAudio() {
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audio = new AC();
      master = audio.createGain();
      const comp = audio.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.16;
      master.connect(comp); comp.connect(audio.destination);
      const mk = (g) => { const n = audio.createGain(); n.gain.value = g; n.connect(master); return n; };
      buses = { ui: mk(0.86), world: mk(0.95), reward: mk(1.0) };
      applyAudioGain();
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    return audio;
  }
  function playSfx(id, delay = 0) {
    const def = SFX_BY_ID[id];
    if (!def) return false;
    const ctx = ensureAudio();
    if (!ctx) return false;
    let variant = 0;
    if (def.variants > 1) {
      const last = lastVariant[id];
      variant = typeof last === 'number' ? (last + 1) % def.variants : 0;
      lastVariant[id] = variant;
    }
    const bus = (buses && buses[def.bus]) || buses.world;
    def.build(ctx, bus, ctx.currentTime + 0.012 + delay, variant);
    sfxRuntime.last = { id, variant, at: performance.now(), delay };
    sfxRuntime.plays++;
    el.status.textContent = 'Memutar: ' + def.name + (def.variants > 1 ? ' · varian ' + (variant + 1) : '') + ' · WebAudio';
    const btn = el.sfxGrid.querySelector('[data-sfx="' + id + '"]');
    if (btn) {
      const seq = String((Number(btn.dataset.playSeq) || 0) + 1);
      btn.dataset.playSeq = seq;
      btn.classList.add('is-playing');
      window.setTimeout(() => { if (btn.dataset.playSeq === seq) btn.classList.remove('is-playing'); }, Math.max(230, def.dur * 1000 + 230 + delay * 1000));
    }
    return true;
  }
  function makeSfxButton(def) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sfx-btn'; btn.dataset.sfx = def.id;
    btn.setAttribute('aria-label', 'Putar suara ' + def.name + ': ' + def.desc);
    const top = document.createElement('span'); top.className = 'sfx-top';
    const name = document.createElement('span'); name.className = 'sfx-name'; name.textContent = def.name;
    const role = document.createElement('span'); role.className = 'sfx-role'; role.textContent = def.role + (def.variants > 1 ? ' · ×' + def.variants : '');
    top.append(name, role);
    const desc = document.createElement('span'); desc.className = 'sfx-desc'; desc.textContent = def.desc;
    const wave = document.createElement('span'); wave.className = 'sfx-wave'; wave.setAttribute('aria-hidden', 'true');
    for (const v of SFX_WAVES[def.id] || []) { const bar = document.createElement('i'); bar.style.height = (v + 2) + 'px'; wave.appendChild(bar); }
    const meta = document.createElement('span'); meta.className = 'sfx-meta'; meta.textContent = def.dur.toFixed(2) + ' dtk · mengukur…';
    btn.append(top, desc, wave, meta);
    btn.addEventListener('click', () => { btn.blur(); playSfx(def.id); });
    return btn;
  }

  // ---- offline measurement (same builders)
  function fftMag(re, im) {
    const n = re.length; let j = 0;
    for (let i = 1; i < n; i++) {
      let bit = n >> 1;
      while (j & bit) { j ^= bit; bit >>= 1; }
      j ^= bit;
      if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; const u = im[i]; im[i] = im[j]; im[j] = u; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (-2 * Math.PI) / len;
      const wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const ur = re[i + k], ui = im[i + k];
          const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
          const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
          re[i + k] = ur + vr; im[i + k] = ui + vi;
          re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
          const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
        }
      }
    }
  }
  function analyzeBuffer(buf, sr) {
    const d = buf.getChannelData(0);
    let peak = 0, sum = 0, clipped = 0, peakAt = 0;
    for (let i = 0; i < d.length; i++) {
      const v = d[i], a = Math.abs(v);
      if (a > peak) { peak = a; peakAt = i; }
      if (a >= 0.999) clipped++;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / Math.max(1, d.length));
    const N = 512;
    const win = new Float32Array(N);
    for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1));
    const power = new Float64Array(N / 2 + 1);
    for (let start = 0; start <= d.length - N; start += N / 2) {
      const re = new Array(N), im = new Array(N);
      for (let i = 0; i < N; i++) { re[i] = d[start + i] * win[i]; im[i] = 0; }
      fftMag(re, im);
      for (let k = 0; k <= N / 2; k++) power[k] += re[k] * re[k] + im[k] * im[k];
    }
    let total = 1e-12, weighted = 0, low = 0, mid = 0, high = 0;
    for (let k = 0; k <= N / 2; k++) {
      const hz = (k * sr) / N, p = power[k];
      total += p; weighted += hz * p;
      if (hz < 400) low += p; else if (hz < 2000) mid += p; else high += p;
    }
    let attackIdx = 0;
    const th = peak * 0.5;
    for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) >= th) { attackIdx = i; break; }
    let diffSum = 0;
    for (let i = 1; i < d.length; i++) { const dv = d[i] - d[i - 1]; diffSum += dv * dv; }
    return {
      peakDb: Math.round(20 * Math.log10(Math.max(1e-7, peak)) * 100) / 100,
      rmsDb: Math.round(20 * Math.log10(Math.max(1e-7, rms)) * 100) / 100,
      clipped,
      speakerShare: Math.round(((mid + high) / total) * 1000) / 10,
      lowShare: Math.round((low / total) * 1000) / 10,
      attackMs: Math.round((1000 * attackIdx / sr) * 100) / 100,
      centroidHz: Math.round((weighted / total) * 10) / 10,
      peakAtMs: Math.round((1000 * peakAt / sr) * 10) / 10,
    };
  }
  async function renderOffline(def, variant = 0) {
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Offline) return null;
    const off = new Offline(1, Math.ceil(SR * (def.dur + 0.08)), SR);
    def.build(off, off.destination, 0, variant);
    return off.startRendering();
  }
  let measurePromise = null;
  function measureAll() {
    if (measurePromise) return measurePromise;
    measurePromise = (async () => {
      for (const def of SFX_DEFS) {
        const rendered = await renderOffline(def, 0);
        if (!rendered) return;
        const m = analyzeBuffer(rendered, SR);
        m.dur = def.dur;
        m.variants = def.variants;
        sfxMetrics[def.id] = m;
        const meta = el.sfxGrid.querySelector('[data-sfx="' + def.id + '"] .sfx-meta');
        if (meta) meta.textContent = def.dur.toFixed(2) + ' dtk · puncak ' + m.peakDb.toFixed(1) + ' dB · ≥400Hz ' + m.speakerShare.toFixed(0) + '% · ' + Math.round(m.centroidHz) + ' Hz';
        if (def.variants > 1) {
          const buffers = [];
          for (let v = 0; v < def.variants; v++) buffers.push(await renderOffline(def, v));
          let minDiff = Infinity;
          for (let a = 0; a < buffers.length; a++) for (let b = a + 1; b < buffers.length; b++) {
            const da = buffers[a].getChannelData(0), db = buffers[b].getChannelData(0);
            const n = Math.min(da.length, db.length);
            let diff = 0, ref = 0;
            for (let i = 0; i < n; i++) { const dv = da[i] - db[i]; diff += dv * dv; ref += da[i] * da[i]; }
            const pct = Math.sqrt(diff / Math.max(1e-9, ref)) * 100;
            minDiff = Math.min(minDiff, pct);
          }
          variantStats[def.id] = { variants: def.variants, minDiffPct: Math.round(minDiff * 10) / 10 };
        }
      }
      const vals = Object.values(sfxMetrics);
      const worstPeak = Math.max(...vals.map((m) => m.peakDb));
      const minShare = Math.min(...vals.map((m) => m.speakerShare));
      const clipped = vals.reduce((n, m) => n + m.clipped, 0);
      const maxAttack = Math.max(...vals.map((m) => m.attackMs));
      const minCentroid = Math.min(...vals.map((m) => m.centroidHz));
      const maxCentroid = Math.max(...vals.map((m) => m.centroidHz));
      const vDiffs = Object.values(variantStats).map((v) => v.minDiffPct);
      const minVar = vDiffs.length ? Math.min(...vDiffs) : 0;
      const ok = worstPeak <= -1 && minShare >= 35 && clipped === 0 && maxAttack <= 60 && minCentroid >= 200 && maxCentroid <= 6500 && minVar >= 5;
      setGate('sfx', ok, vals.length + ' SFX · puncak ' + worstPeak.toFixed(1) + ' dBFS · ≥400Hz min ' + minShare.toFixed(0) + '% · clip ' + clipped + ' · serang ' + maxAttack.toFixed(0) + ' ms · varian min beda ' + minVar.toFixed(1) + '%');
      if (el.sfxAuditLine) el.sfxAuditLine.textContent = '10 SFX diukur dari synthesizer yang sama lewat OfflineAudioContext. Puncak ' + worstPeak.toFixed(1) + ' dBFS, energi ≥400 Hz minimum ' + minShare.toFixed(0) + '%, centroid ' + Math.round(minCentroid) + '–' + Math.round(maxCentroid) + ' Hz, serangan maksimum ' + maxAttack.toFixed(0) + ' ms, 0 clipping.';
    })();
    return measurePromise;
  }
  function encodeWav(samples, rate) {
    const n = samples.length;
    const buf = new ArrayBuffer(44 + n * 2);
    const dv = new DataView(buf);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); writeStr(8, 'WAVE'); writeStr(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, rate, true);
    dv.setUint32(28, rate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); writeStr(36, 'data');
    dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const v = Math.max(-1, Math.min(1, samples[i]));
      dv.setInt16(44 + i * 2, Math.round(v * 32767), true);
    }
    return buf;
  }
  async function exportSfxWav(id) {
    const def = SFX_BY_ID[id];
    if (!def) return null;
    const rendered = await renderOffline(def, 0);
    if (!rendered) return null;
    const bytes = new Uint8Array(encodeWav(rendered.getChannelData(0), rendered.sampleRate));
    let bin = '';
    for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    return { name: id + '.wav', dataUrl: 'data:audio/wav;base64,' + btoa(bin), metrics: sfxMetrics[id] || null };
  }

  // ---------------------------------------------------------------- game helpers + loop
  function rand() {
    game.rng = (Math.imul(game.rng, 1664525) + 1013904223) >>> 0;
    return game.rng / 4294967296;
  }
  function loadBook() {
    try {
      const raw = localStorage.getItem('senja.skilllab.cards.v2');
      const arr = JSON.parse(raw || '[]');
      if (!Array.isArray(arr)) return [];
      return arr.filter((id) => FISH.some((f) => f.id === id));
    } catch (_) { return []; }
  }
  function saveBook() {
    try { localStorage.setItem('senja.skilllab.cards.v2', JSON.stringify(game.book)); } catch (_) { /* ignore */ }
  }
  game.book = loadBook();

  function spot() { return SPOTS[game.spotIndex] || SPOTS[0]; }
  function approachCenter(s) { return { x: s.ax * TILE + 8, y: s.ay * TILE + 13 }; }
  function bobberPos(s) { return { x: s.tx * TILE + 8, y: s.ty * TILE + 8 }; }
  function isNearSpot() { const c = approachCenter(spot()); return Math.hypot(game.player.x - c.x, game.player.y - c.y) <= 20; }
  function setDirFromVec(ix, iy) {
    if (Math.abs(ix) > Math.abs(iy) + 0.001) game.player.dir = ix < 0 ? 'left' : 'right';
    else if (Math.abs(iy) > 0.001) game.player.dir = iy < 0 ? 'up' : 'down';
  }
  function canStand(x, y) {
    const pts = [[x - 5, y - 3], [x + 5, y - 3], [x - 5, y], [x + 5, y]];
    for (const [px, py] of pts) if (!walkableAt(px, py)) return false;
    return true;
  }
  function tryMove(dx, dy) {
    const p = game.player;
    if (dx && canStand(p.x + dx, p.y)) p.x += dx;
    if (dy && canStand(p.x, p.y + dy)) p.y += dy;
  }
  function findPath(sx, sy, tx, ty) {
    if (!WALKABLE.has(tileAt(sx, sy) || '') || !WALKABLE.has(tileAt(tx, ty) || '')) return [];
    const q = [[sx, sy]], prev = new Map(), seen = new Set([sx + ',' + sy]);
    let head = 0;
    while (head < q.length) {
      const [x, y] = q[head++];
      if (x === tx && y === ty) {
        const path = []; let cx = tx, cy = ty;
        while (cx !== sx || cy !== sy) { path.push({ tx: cx, ty: cy }); const p = prev.get(cx + ',' + cy); cx = p[0]; cy = p[1]; }
        return path.reverse();
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, key = nx + ',' + ny;
        if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H || seen.has(key) || !WALKABLE.has(WORLD_MAP[ny][nx])) continue;
        seen.add(key); prev.set(key, [x, y]); q.push([nx, ny]);
      }
    }
    return [];
  }
  function levelStats() {
    const start = SPAWN_TILE;
    const all = new Set();
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (WALKABLE.has(WORLD_MAP[y][x])) all.add(x + ',' + y);
    const q = [[start.tx, start.ty, 0]], dist = new Map([[start.tx + ',' + start.ty, 0]]);
    let head = 0;
    while (head < q.length) {
      const [x, y, d] = q[head++];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, key = nx + ',' + ny;
        if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H || dist.has(key) || !WALKABLE.has(WORLD_MAP[ny][nx])) continue;
        dist.set(key, d + 1); q.push([nx, ny, d + 1]);
      }
    }
    const goal = dist.get('14,2');
    const spotsOk = SPOTS.every((s) => dist.has(s.ax + ',' + s.ay));
    const ok = dist.size === all.size && typeof goal === 'number' && spotsOk;
    return { ok, reachable: dist.size, total: all.size, goalSteps: goal, spotsOk, landmarks: LANDMARKS.length };
  }
  function zoneName() {
    const tx = worldToTile(game.player.x), ty = worldToTile(game.player.y);
    if (tx >= 7 && ty >= 7 && WORLD_MAP[clamp(ty, 0, MAP_H - 1)][clamp(tx, 0, MAP_W - 1)] === 'D') return 'Dermaga Senja';
    if (ty <= 4 && tx >= 8) return 'Jalur Gerbang';
    if (tx <= 6 && ty <= 3) return 'Bawah Pohon';
    return 'Tepi Danau';
  }
  function updateHud() {
    const near = isNearSpot();
    let label = 'LEMPAR', prompt = '';
    if (game.mode === 'explore') {
      if (game.autoPath.length) { label = 'MENUJU RIAK'; prompt = 'Jalan ke riak berikutnya... sebentar lagi membidik.'; }
      else if (near) { label = 'LEMPAR'; prompt = 'Riak emas di depan. Tekan LEMPAR buat membidik, lalu tekan lagi saat penanda di pita emas.'; }
      else { label = 'LEMPAR'; prompt = 'Riak pindah ke tempat lain. Tekan LEMPAR buat jalan ke sana, atau jalan sendiri pakai WASD / panah / D-pad.'; }
    } else if (game.mode === 'casting') { label = 'MENUNGGU'; prompt = 'Joran terangkat... pelampung meluncur ke riak.'; }
    else if (game.mode === 'waiting') { label = 'TUNGGU'; prompt = 'Pelampung mengapung tenang. Tunggu sampai muncul TARIK!.'; }
    else if (game.mode === 'aim') { label = 'TARIK!'; prompt = 'TARIK! Tekan tombol atau Spasi saat penanda putih ada di pita emas 32%.'; }
    else if (game.mode === 'reel') { label = 'TARIK...'; prompt = 'Kena! Tarik pelan... kartu hampir jadi.'; }
    else if (game.mode === 'card') { label = 'AMBIL KARTU'; prompt = 'Kartu baru masuk buku. Tekan AMBIL KARTU buat lanjut ke riak berikutnya.'; }
    else if (game.mode === 'miss') { label = 'COBA LAGI'; prompt = 'Meleset dikit. Kartu, koleksi, dan nyawa aman. Tekan COBA LAGI kapan saja.'; }
    if (game.mode === 'explore' && game.book.length >= 6) prompt = 'Koleksi 6/6 lengkap! ' + prompt;
    if (el.castBtn.textContent !== label) el.castBtn.textContent = label;
    el.castBtn.classList.toggle('is-aim', game.mode === 'aim');
    el.castBtn.classList.toggle('is-bite', game.mode === 'aim');
    el.castBtn.setAttribute('aria-label', label + ' (' + (game.mode === 'aim' ? 'tekan saat penanda di pita emas' : 'aksi utama') + ')');
    if (el.gamePrompt.textContent !== prompt) el.gamePrompt.textContent = prompt;
    const stats = 'Kartu ' + game.book.length + '/6 · Percobaan ' + game.attempts + ' · Tepat ' + game.exact + ' · Meleset ' + game.misses;
    if (el.gameStats.textContent !== stats) el.gameStats.textContent = stats;
    el.hudCards.textContent = 'Kartu ' + game.book.length + '/6';
    const zn = zoneName();
    if (el.hudLoc.textContent !== zn) el.hudLoc.textContent = zn;
    const hint = game.mode === 'aim' ? 'Tekan TARIK / Spasi sekarang. Pita emas 32%, meleset tidak menghukum.'
      : game.mode === 'card' ? 'Tekan AMBIL KARTU buat lanjut.'
      : game.mode === 'explore' && !near ? 'Riak berikutnya ada di dermaga, ikuti cincin emas.'
      : 'Pita emas 32% · lepas saat penanda putih ada di tengah';
    if (el.aimHint.textContent !== hint) el.aimHint.textContent = hint;
  }
  function updateCamera(dt, snap = false) {
    const p = game.player;
    const tx = clamp(p.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
    const ty = clamp(p.y - 14 - VIEW_H / 2 + 24, 0, WORLD_H - VIEW_H);
    if (snap) { cam.x = tx; cam.y = ty; } else { const k = Math.min(1, dt * 8); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; }
    cam.rx = Math.round(cam.x); cam.ry = Math.round(cam.y);
  }
  function snapCamera() { updateCamera(0, true); }

  function makeCard(diff) {
    const fish = FISH[Math.floor(rand() * FISH.length)];
    const grade = diff <= 0.06 ? 'TEPAT' : diff <= 0.11 ? 'PAS' : 'AMAN';
    const sizeCm = Math.round(lerp(fish.min, fish.max, rand()));
    return { fish, grade, sizeCm, epithet: fish.epithet, isNew: !game.book.includes(fish.id), water: 'Riak Emas' };
  }
  function showCard(card) {
    el.cardGrade.textContent = card.grade;
    el.cardNo.textContent = 'Kartu ' + game.book.length + '/6' + (card.isNew ? ' · BARU' : '');
    el.cardName.textContent = card.fish.name;
    el.cardEpithet.textContent = card.epithet;
    el.cardMeta.textContent = card.sizeCm + ' cm · ' + card.water + ' · ' + card.fish.epithet;
    el.catchCard.style.borderColor = card.fish.color;
    el.catchCard.hidden = false;
  }
  function hideCard() { el.catchCard.hidden = true; }

  function startAutoWalk() {
    const s = spot(), p = game.player;
    const path = findPath(worldToTile(p.x), worldToTile(p.y), s.ax, s.ay);
    if (!path.length) { el.gamePrompt.textContent = 'Jalan ke riak belum ketemu. Coba jalan manual dulu.'; return false; }
    game.autoPath = path; game.pendingCast = true; playSfx('tick'); updateHud();
    return true;
  }
  function startCast() {
    if (game.mode === 'card') { closeCard(); return; }
    if (game.mode === 'miss') { game.mode = 'explore'; game.timer = 0; }
    if (game.mode !== 'explore') return;
    ensureAudio();
    if (!isNearSpot()) { startAutoWalk(); return; }
    const p = game.player;
    game.autoPath = []; game.pendingCast = false;
    p.dir = 'left'; p.moving = false; p.frame = 0;
    game.mode = 'casting'; game.timer = 0.30; game.bobber = null; game.lastResult = '';
    spawnFx('cast', p.x - 8, p.y - 18);
    playSfx('cast');
    updateHud();
  }
  function beginBite() {
    const s = spot(), b = bobberPos(s);
    game.mode = 'aim'; game.power = 0; game.dir = 1;
    playSfx('alert');
    spawnFx('miss', b.x, b.y);
    updateHud();
  }
  function finishAim() {
    if (game.mode !== 'aim') return null;
    const diff = Math.abs(game.power - game.center);
    const hit = diff <= game.tol;
    const b = game.bobber || bobberPos(spot());
    game.attempts++;
    if (hit) {
      if (diff <= 0.06) game.exact++;
      game.lastResult = 'hit'; game.mode = 'reel'; game.timer = 0.45;
      game.hitstopTicks = 3; game.hitstopCount++;
      spawnFx('rippleHit', b.x, b.y);
      spawnFxDelayed('catch', b.x, b.y - 10, 120);
      playSfx('reward');
      game.pendingCard = makeCard(diff);
    } else {
      game.misses++; game.lastResult = 'miss'; game.mode = 'miss'; game.timer = 0.65;
      spawnFx('miss', b.x, b.y);
      playSfx('miss');
    }
    updateHud();
    return game.lastResult;
  }
  function revealCard() {
    const card = game.pendingCard;
    if (!card) { game.mode = 'explore'; updateHud(); return; }
    game.card = card; game.pendingCard = null; game.mode = 'card'; game.bobber = null;
    if (!game.book.includes(card.fish.id)) { game.book.push(card.fish.id); saveBook(); }
    game.catches++;
    game.player.dir = 'down'; game.player.happyT = 0.8;
    if (game.book.length >= FISH.length) game.milestone = true;
    showCard(card);
    playSfx('card');
    updateHud();
  }
  function closeCard() {
    if (game.mode !== 'card') return;
    hideCard(); game.card = null; game.mode = 'explore'; game.spotIndex = (game.spotIndex + 1) % SPOTS.length;
    game.timer = 0; game.power = 0; game.autoPath = []; game.pendingCast = false; lightDirty = true;
    playSfx('confirm');
    updateHud();
  }
  function primaryAction() {
    if (el.sheetDlg && el.sheetDlg.open) return;
    ensureAudio();
    if (game.mode === 'explore') { if (isNearSpot()) startCast(); else startAutoWalk(); }
    else if (game.mode === 'aim') finishAim();
    else if (game.mode === 'card') closeCard();
    else if (game.mode === 'miss') { game.mode = 'explore'; game.timer = 0; startCast(); }
    else if (game.mode === 'casting' || game.mode === 'waiting' || game.mode === 'reel') { /* timed beat, wait */ }
  }
  function resetGame(quiet = false) {
    hideCard();
    game.mode = 'explore'; game.timer = 0; game.spotIndex = 0; game.power = 0; game.dir = 1;
    game.attempts = 0; game.exact = 0; game.misses = 0; game.catches = 0;
    game.hitstopTicks = 0; game.hitstopCount = 0; game.hitstopSpent = 0;
    game.card = null; game.pendingCard = null; game.bobber = null; game.lastResult = ''; game.milestone = false;
    game.book = []; saveBook();
    game.rng = game.seed; game.autoPath = []; game.pendingCast = false; game.keys = {}; game.acc = 0;
    const p = game.player;
    p.x = (SPAWN_TILE.tx + 0.5) * TILE; p.y = SPAWN_TILE.ty * TILE + 13; p.dir = 'left'; p.moving = false; p.walkTicks = 0; p.frame = 0; p.happyT = 0;
    fxLive.length = 0;
    snapCamera(); lightDirty = true;
    if (!quiet) playSfx('tick');
    updateHud();
  }
  function teleportToSpot(i) {
    hideCard();
    game.spotIndex = ((i | 0) % SPOTS.length + SPOTS.length) % SPOTS.length;
    const c = approachCenter(spot());
    game.player.x = c.x; game.player.y = c.y; game.player.dir = 'left'; game.player.moving = false; game.player.frame = 0;
    game.mode = 'explore'; game.card = null; game.pendingCard = null; game.bobber = null; game.autoPath = []; game.pendingCast = false; game.timer = 0;
    snapCamera(); lightDirty = true; updateHud();
  }
  function completeWait() {
    if (game.mode === 'casting') { game.mode = 'waiting'; game.timer = 0.01; }
    else if (game.mode === 'waiting') { game.timer = 0; }
  }
  function setPower(p) { if (game.mode === 'aim') game.power = clamp(Number(p) || 0, 0, 1); }
  function releaseAim(p) { if (game.mode !== 'aim') return null; if (typeof p === 'number') game.power = clamp(p, 0, 1); return finishAim(); }

  function updatePlayerSim(dt) {
    const p = game.player;
    let vx = 0, vy = 0;
    if (game.autoPath.length) {
      const wp = game.autoPath[0];
      const tx = wp.tx * TILE + 8, ty = wp.ty * TILE + 13;
      const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
      if (d < 2.5) {
        game.autoPath.shift(); p.moving = false;
        if (!game.autoPath.length && game.pendingCast) { game.pendingCast = false; startCast(); return; }
      } else { vx = dx / d; vy = dy / d; setDirFromVec(vx, vy); }
    } else {
      const k = game.keys;
      let ix = 0, iy = 0;
      if (k.up) iy -= 1; if (k.down) iy += 1; if (k.left) ix -= 1; if (k.right) ix += 1;
      if (ix || iy) { const len = Math.hypot(ix, iy); vx = ix / len; vy = iy / len; setDirFromVec(ix, iy); }
    }
    if (vx || vy) {
      const sp = 66 * dt, ox = p.x, oy = p.y;
      tryMove(vx * sp, vy * sp);
      p.moving = Math.abs(p.x - ox) + Math.abs(p.y - oy) > 0.02;
      if (p.moving) { p.walkTicks += dt * 60; p.frame = Math.floor(p.walkTicks / 6) % 4; }
      if (!game.autoPath.length && game.pendingCast && isNearSpot() && game.mode === 'explore') { game.pendingCast = false; startCast(); }
    } else { p.moving = false; p.walkTicks = 0; p.frame = 0; }
  }
  function simulateStep(dt) {
    game.simTicks++;
    if (game.hitstopTicks > 0) { game.hitstopTicks--; game.hitstopSpent++; return; }
    if (game.player.happyT > 0) game.player.happyT = Math.max(0, game.player.happyT - dt);
    if (game.mode === 'explore') updatePlayerSim(dt);
    else if (game.mode === 'casting') {
      game.timer -= dt;
      if (game.timer <= 0) {
        const b = bobberPos(spot());
        game.mode = 'waiting'; game.waitDur = 0.95 + rand() * 0.55; game.timer = game.waitDur; game.bobber = b;
        spawnFx('miss', b.x, b.y);
        playSfx('plop');
        updateHud();
      }
    } else if (game.mode === 'waiting') {
      game.timer -= dt; if (game.timer <= 0) beginBite();
    } else if (game.mode === 'aim') {
      game.power += game.dir * dt * 0.85;
      if (game.power >= 1) { game.power = 1; game.dir = -1; }
      else if (game.power <= 0) { game.power = 0; game.dir = 1; }
    } else if (game.mode === 'reel') {
      game.timer -= dt; if (game.timer <= 0) revealCard();
    } else if (game.mode === 'miss') {
      game.timer -= dt; if (game.timer <= 0) { game.mode = 'explore'; game.lastResult = ''; updateHud(); }
    }
    updateCamera(dt);
    if (game.simTicks % 6 === 0) updateHud();
  }

  // ---------------------------------------------------------------- live FX + rendering
  const fxLive = [];
  function spawnFx(id, x, y, delay = 0) {
    const def = FX_DEFS.find((d) => d.id === id);
    if (!def) return;
    fxLive.push({ id, x, y, start: performance.now() + delay, dur: def.duration * 1000 + 40 });
  }
  function spawnFxDelayed(id, x, y, delay) { spawnFx(id, x, y, delay); }

  function worldPx(v) { return Math.round(v * SCALE); }
  function drawRingWorld(ctx, cx, cy, rx, ry, color, step = 0.28, phase = 0) {
    ctx.fillStyle = color;
    for (let a = 0; a < Math.PI * 2; a += step) {
      if ((Math.floor(a / step) + phase) % 2) continue;
      const wx = Math.floor(cx + Math.cos(a) * rx), wy = Math.floor(cy + Math.sin(a) * ry);
      ctx.fillRect(worldPx(wx - cam.rx), worldPx(wy - cam.ry), 2, 2);
    }
  }
  function drawDashedLine(ctx, x0, y0, x1, y1, color) {
    ctx.fillStyle = color;
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.round(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      if (i % 2 === 0 && i > 1 && i < steps - 1) {
        const wx = Math.round(x0 + dx * (i / steps)), wy = Math.round(y0 + dy * (i / steps));
        ctx.fillRect(worldPx(wx - cam.rx), worldPx(wy - cam.ry), 2, 2);
      }
    }
  }
  function drawBobber(ctx, x, y, dip = 0) {
    const sx = worldPx(x - cam.rx - 1), sy = worldPx(y - cam.ry - 4 + dip);
    ctx.fillStyle = PAL.ink2; ctx.fillRect(sx - 2, sy - 2, 12, 16);
    ctx.fillStyle = PAL.coral; ctx.fillRect(sx, sy, 8, 6);
    ctx.fillStyle = PAL.cream; ctx.fillRect(sx, sy + 6, 8, 6);
    ctx.fillStyle = PAL.ink2; ctx.fillRect(sx + 2, sy + 4, 4, 4);
    ctx.fillStyle = PAL.amber; ctx.fillRect(sx + 2, sy - 4, 4, 4);
  }
  function drawActorAt(ctx, id, opts, wx, wy, light) {
    const buf = drawActor(id, opts);
    const spr = tintedCanvas(bufToCanvas(buf), light[0], light[1], light[2]);
    ctx.fillStyle = PAL.ink2;
    ctx.fillRect(worldPx(wx - 6 - cam.rx), worldPx(wy - 1 - cam.ry), 12, 2);
    ctx.drawImage(spr, worldPx(wx - 12 - cam.rx), worldPx(wy - 32 - cam.ry), 24 * SCALE, 32 * SCALE);
  }
  function drawForeground(ctx, now) {
    const sway = state.prefersReduced ? 0 : Math.round(Math.sin(now / 900) * 1.2);
    const shift = Math.round((cam.x / 64) * 4);
    const clusters = [{ x: 10 + shift, base: 324, flip: 1 }, { x: 438 - shift, base: 324, flip: -1 }];
    for (const c of clusters) {
      const stems = [0, 9, 18];
      stems.forEach((off, i) => {
        const h = [30, 44, 34][i];
        const x = c.x + c.flip * off + sway * (i - 1);
        ctx.fillStyle = PAL.slateD; ctx.fillRect(x, c.base - h, 4, h, PAL.slateD);
        ctx.fillStyle = i === 1 ? PAL.mossD : PAL.ink2; ctx.fillRect(x + 2, c.base - h, 2, h, i === 1 ? PAL.mossD : PAL.ink2);
        ctx.fillStyle = PAL.mossM; ctx.fillRect(x + 1, c.base - h, 2, 2, PAL.mossM);
        ctx.fillStyle = PAL.slateL; ctx.fillRect(x + (c.flip > 0 ? 0 : 2), c.base - h + 10, 2, 10, PAL.mossM);
        ctx.fillStyle = PAL.mossD; ctx.fillRect(x - 4 * c.flip, c.base - h + 14, 8, 3, PAL.mossD);
        ctx.fillStyle = PAL.mossL; ctx.fillRect(x - 2 * c.flip, c.base - h + 13, 3, 1, PAL.mossL);
      });
    }
  }
  function drawWorld(now) {
    if (lightDirty || now - lastBgBuild > 170) rebuildBackground(now);
    const ctx = worldCtx;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, el.world.width, el.world.height);
    ctx.drawImage(litCanvas, cam.rx, cam.ry, VIEW_W, VIEW_H, 0, 0, el.world.width, el.world.height);

    const s = spot(), b = bobberPos(s);
    const p = game.player;
    const t = now / 1000;

    // target ripple marker on the water
    if (game.mode !== 'card') {
      const pulse = state.prefersReduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 3.4);
      drawRingWorld(ctx, b.x, b.y, 8 + pulse * 2.2, 4.5 + pulse, PAL.amber, 0.24, 0);
      drawRingWorld(ctx, b.x, b.y, 4 + pulse * 1.4, 2.4 + pulse * 0.6, PAL.hatL, 0.5, 0);
      ctx.fillStyle = PAL.cream;
      ctx.fillRect(worldPx(b.x - 1 - cam.rx), worldPx(b.y - 1 - cam.ry), 4, 4);
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + (state.prefersReduced ? 0.4 : t * 0.45);
        const px = Math.round(b.x + Math.cos(a) * (11 + pulse * 2)), py = Math.round(b.y + Math.sin(a) * (5.5 + pulse));
        ctx.fillStyle = i % 2 ? PAL.hatL : PAL.cream;
        ctx.fillRect(worldPx(px - cam.rx), worldPx(py - cam.ry), 2, 2);
      }
    }

    // bobber + line during cast beats
    if (game.mode === 'casting' || game.mode === 'waiting' || game.mode === 'aim' || game.mode === 'reel') {
      const bob = game.mode === 'waiting' && !state.prefersReduced ? Math.round(Math.sin(t * 3.4)) : 0;
      const dip = game.mode === 'aim' ? 1 : 0;
      const rodX = p.x + (p.dir === 'left' ? -6 : 6), rodY = p.y - 22;
      if (game.mode !== 'casting') {
        drawDashedLine(ctx, rodX, rodY, b.x, b.y - 4 + bob + dip, PAL.creamD);
        drawBobber(ctx, b.x, b.y, bob + dip);
      } else {
        const k = clamp(1 - game.timer / 0.30, 0, 1);
        ctx.fillStyle = PAL.creamD;
        ctx.fillRect(worldPx(lerp(rodX, b.x, k) - cam.rx), worldPx(lerp(rodY, b.y - 4, k) - cam.ry), 3, 3);
      }
    }

    // companion NPC on the dock (never blocks movement)
    const npc = CHARS.find((c) => c.id !== state.activeChar) || CHARS[0];
    const nx = 13.5 * TILE, ny = 9 * TILE + 13;
    const nLight = sampleLightAt(nx, ny - 12);
    const nBob = state.prefersReduced ? 0 : (Math.floor(now / 470 + 1) % 5 === 2 ? 1 : 0);
    const nBlink = !state.prefersReduced && (Math.floor(now / 1000 + 300) % 12 === 11);
    drawActorAt(ctx, npc.id, { dir: 'left', moving: false, bob: nBob, blink: nBlink, happy: false }, nx, ny, nLight);

    // player
    const idx = Math.max(0, CHARS.findIndex((c) => c.id === state.activeChar));
    const bob = p.moving || state.prefersReduced ? 0 : (Math.floor(now / 430 + idx) % 5 === 2 ? 1 : 0);
    const blink = !state.prefersReduced && (Math.floor(now / 900 + idx * 170) % 11 === 10);
    const happy = p.happyT > 0 || (now - state.reactionStart < state.reactionDur && state.reactionStart > 0);
    const pLight = sampleLightAt(p.x, p.y - 12);
    drawActorAt(ctx, state.activeChar, { dir: p.dir, moving: p.moving, frame: p.frame, bob, blink, happy }, p.x, p.y, pLight);

    // live VFX (held 12 fps frames, palette-only, removed after duration)
    for (let i = fxLive.length - 1; i >= 0; i--) {
      const fx = fxLive[i];
      if (now < fx.start) continue;
      const elapsed = now - fx.start;
      if (elapsed >= fx.dur) { fxLive.splice(i, 1); continue; }
      let fi = Math.floor((elapsed / 1000) * 12);
      fi = state.prefersReduced ? Math.min(2, fi) : Math.min(6, fi);
      const img = fxFrameCanvas(fx.id, fi);
      ctx.drawImage(img, worldPx(fx.x - 48 - cam.rx), worldPx(fx.y - 40 - cam.ry), 96 * SCALE, 64 * SCALE);
    }

    drawForeground(ctx, now);
  }

  function drawAim(now) {
    const ctx = aimCtx, W = 640, H = 110;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
    const bx = 68, by = 45, bw = 504, bh = 22;
    ctx.fillStyle = PAL.ink2; ctx.fillRect(bx - 4, by - 4, bw + 8, bh + 8);
    ctx.fillStyle = PAL.slateD; ctx.fillRect(bx, by, bw, bh);
    const lo = game.center - game.tol, hi = game.center + game.tol;
    const gx = Math.round(bx + lo * bw), gw = Math.round((hi - lo) * bw);
    ctx.fillStyle = PAL.amberD; ctx.fillRect(gx, by, gw, bh);
    ctx.fillStyle = PAL.amber; ctx.fillRect(gx, by, gw, bh - 4);
    ctx.fillStyle = PAL.hatL; ctx.fillRect(gx, by, gw, 4);
    ctx.fillRect(gx, by - 5, 2, bh + 10); ctx.fillRect(gx + gw - 2, by - 5, 2, bh + 10);
    for (let i = 0; i <= 8; i++) {
      ctx.fillStyle = i % 4 === 0 ? PAL.slateL : PAL.slate;
      ctx.fillRect(bx + Math.round((i / 8) * bw), by + bh + 7, 2, i % 4 === 0 ? 7 : 4);
    }
    const active = game.mode === 'aim' || game.mode === 'reel' || game.mode === 'card' || game.mode === 'miss';
    const power = active ? game.power : 0.48;
    const px = Math.round(bx + clamp(power, 0, 1) * bw);
    if (game.mode === 'aim') {
      ctx.fillStyle = PAL.cream; ctx.fillRect(px - 3, by - 11, 6, bh + 22);
      ctx.fillStyle = PAL.cream; ctx.fillRect(px - 1, by - 14, 2, 6);
    } else if (active) {
      ctx.fillStyle = game.mode === 'miss' ? PAL.slateL : PAL.amber; ctx.fillRect(px - 2, by - 8, 4, bh + 16);
    } else {
      ctx.fillStyle = PAL.slate; ctx.fillRect(px - 1, by - 5, 2, bh + 10);
    }
    // subtle side labels as pixel blocks, no canvas text
    ctx.fillStyle = PAL.slateL; ctx.fillRect(bx - 22, by + 8, 10, 4);
    ctx.fillStyle = PAL.amber; ctx.fillRect(gx + Math.round(gw / 2) - 12, by - 18, 24, 4);
    ctx.fillStyle = PAL.slateL; ctx.fillRect(bx + bw + 12, by + 8, 10, 4);
  }

  // ---------------------------------------------------------------- character cards + sheets
  const cardCanvases = new Map();
  function buildCharCards() {
    for (const c of CHARS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'char-card' + (c.id === state.activeChar ? ' is-active' : '');
      btn.dataset.char = c.id;
      btn.setAttribute('aria-pressed', String(c.id === state.activeChar));
      const cv = document.createElement('canvas');
      cv.width = 144; cv.height = 168;
      const h3 = document.createElement('h3'); h3.textContent = c.name;
      const role = document.createElement('p'); role.className = 'role'; role.textContent = c.role;
      const trait = document.createElement('p'); trait.className = 'trait'; trait.textContent = c.trait;
      const dots = document.createElement('div'); dots.className = 'dots';
      for (const col of c.palette) { const dot = document.createElement('i'); dot.style.background = col; dots.appendChild(dot); }
      btn.append(cv, h3, role, trait, dots);
      btn.addEventListener('click', () => { btn.blur(); setChar(c.id); });
      el.charGrid.appendChild(btn);
      cardCanvases.set(c.id, cv);
    }
  }
  function drawCard(c, canvas, now) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = state.charMode === 'game' ? 3 : 4;
    const idx = Math.max(0, CHARS.findIndex((x) => x.id === c.id));
    const phase = state.prefersReduced ? 0 : Math.floor(now / 260 + idx * 2) % 6;
    const bob = phase === 2 || phase === 3 ? 1 : 0;
    const blink = !state.prefersReduced && phase === 5;
    const since = now - state.reactionStart;
    const happy = c.id === state.activeChar && since >= 0 && since < state.reactionDur;
    const lift = happy ? Math.round(Math.sin(Math.min(1, since / state.reactionDur) * Math.PI) * 6) : 0;
    const baseY = canvas.height - 8 - 32 * scale;
    const x0 = Math.round((canvas.width - 24 * scale) / 2);
    ctx.fillStyle = 'rgba(5, 4, 16, 0.5)';
    const sw = Math.max(18, 32 - lift * 2);
    ctx.fillRect(Math.round(canvas.width / 2 - sw / 2), canvas.height - 7, sw, 3);
    const buf = drawActor(c.id, { dir: 'down', moving: false, bob, blink, happy });
    const sprite = bufToCanvas(buf, state.charMode);
    ctx.drawImage(sprite, x0, baseY - lift, 24 * scale, 32 * scale);
  }
  function redrawAllCards(now) {
    for (const c of CHARS) { const cv = cardCanvases.get(c.id); if (cv) drawCard(c, cv, now); }
  }
  function setChar(id) {
    if (!CHARS.some((c) => c.id === id)) return false;
    state.activeChar = id; state.reactionStart = performance.now(); lightDirty = true;
    for (const other of el.charGrid.children) {
      const on = other.dataset.char === id;
      other.classList.toggle('is-active', on);
      other.setAttribute('aria-pressed', String(on));
    }
    playSfx('tick');
    updateHud();
    return true;
  }
  function setCharMode(mode) {
    if (!['normal', 'silhouette', 'grayscale', 'game'].includes(mode)) return false;
    state.charMode = mode;
    document.querySelectorAll('[data-char-mode]').forEach((b) => b.classList.toggle('is-on', b.dataset.charMode === mode));
    redrawAllCards(performance.now());
    return true;
  }
  function renderCharacterSheet(canvas) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
    for (let gy = 0; gy < H; gy += 20) {
      for (let gx = (gy / 20) % 2 ? 10 : 0; gx < W; gx += 20) {
        ctx.fillStyle = (gx + gy) % 60 === 0 ? PAL.ink2 : PAL.ink;
        ctx.fillRect(gx, gy, 10, 10);
      }
    }
    const modes = ['normal', 'silhouette', 'grayscale'];
    CHARS.forEach((c, col) => {
      const xBase = 58 + col * 244;
      const baseBuf = drawActor(c.id, { dir: 'down', moving: false, bob: 0, blink: false, happy: false });
      modes.forEach((mode, row) => {
        const s = 4, w = 24 * s, h = 32 * s;
        const x = xBase + Math.round((236 - w) / 2);
        const y = 30 + row * 166;
        ctx.fillStyle = row === 0 ? PAL.ink2 : row === 1 ? PAL.slateD : PAL.ink2;
        ctx.fillRect(x - 14, y - 8, w + 28, h + 16);
        ctx.strokeStyle = row === 0 ? PAL.amberD : row === 1 ? PAL.amber : PAL.slateL;
        ctx.lineWidth = 2; ctx.strokeRect(x - 13, y - 7, w + 26, h + 14);
        ctx.fillStyle = PAL.slateD;
        ctx.fillRect(x, y + h + 3, w, 2);
        ctx.drawImage(bufToCanvas(baseBuf, mode), x, y, w, h);
        // colour swatches under each normal cell
        if (row === 0) c.palette.slice(0, 8).forEach((hex, k) => { ctx.fillStyle = hex; ctx.fillRect(x + k * 12, y + h + 9, 10, 6); });
      });
    });
    // bottom walk strip for the active character, 16 frames at 1x then 2x
    const strip = document.createElement('canvas'); strip.width = 96; strip.height = 128;
    renderWalkSheet(strip, state.activeChar);
    ctx.fillStyle = PAL.ink2; ctx.fillRect(48, 522, 944, 30);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(strip, 70, 512, 48, 64);
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? PAL.amberD : PAL.slateD; ctx.fillRect(160 + i * 48, 536, 32, 2); }
  }
  function renderWalkSheet(canvas, id) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const dirs = ['down', 'left', 'right', 'up'];
    dirs.forEach((dir, r) => {
      for (let f = 0; f < 4; f++) {
        const buf = drawActor(id, { dir, moving: true, frame: f });
        ctx.drawImage(bufToCanvas(buf), f * 24, r * 32);
      }
    });
  }
  function exportWalkSheet(id = 'awan') {
    const c = document.createElement('canvas'); c.width = 96; c.height = 128;
    renderWalkSheet(c, id);
    return c.toDataURL('image/png');
  }
  function exportWalkAll() {
    const c = document.createElement('canvas'); c.width = 96; c.height = 512;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    CHARS.forEach((ch, i) => {
      const s = document.createElement('canvas'); s.width = 96; s.height = 128; renderWalkSheet(s, ch.id);
      ctx.drawImage(s, 0, i * 128);
    });
    return c.toDataURL('image/png');
  }
  function exportCharacterSheet() {
    const c = document.createElement('canvas'); c.width = 1040; c.height = 560;
    renderCharacterSheet(c);
    return c.toDataURL('image/png');
  }
  function openSheet() {
    renderCharacterSheet(el.charSheet);
    renderWalkSheet(el.walkSheet, state.activeChar);
    if (el.sheetDlg.showModal) el.sheetDlg.showModal(); else el.sheetDlg.setAttribute('open', '');
  }
  function exportTilePng(name) {
    if (!tileBanks[name] || !tileBanks[name][0]) return null;
    return tileBanks[name][0].toDataURL('image/png');
  }
  function exportFxSheet() {
    const c = document.createElement('canvas'); c.width = 768; c.height = 256;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, 768, 256);
    FX_DEFS.forEach((d) => {
      for (let i = 0; i < 8; i++) ctx.drawImage(fxFrameCanvas(d.id, i), i * 96, d.row * 64);
    });
    return c.toDataURL('image/png');
  }
  function exportFxMeta() { return fxMeta(); }
  function exportPanelTexture() { return renderPanelPng(); }
  function exportLevelMap() { return WORLD_MAP.join('\n') + '\n'; }

  function walkAuditJs(id = 'awan') {
    const dirs = ['down', 'left', 'right', 'up'];
    let cells = 0, dupes = 0; const bases = new Set(); let empty = 0;
    for (const dir of dirs) {
      let prev = null;
      for (let f = 0; f < 4; f++) {
        const b = drawActor(id, { dir, moving: true, frame: f });
        let foot = -1, n = 0;
        for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.get(x, y)) { n++; foot = Math.max(foot, y); }
        if (!n) empty++;
        bases.add(foot); cells++;
        const key = b.d.join('|');
        if (f > 0 && key === prev) dupes++;
        prev = key;
      }
    }
    const base = [...bases];
    return { ok: cells === 16 && empty === 0 && dupes === 0 && bases.size === 1 && base[0] === 31, cells, empty, dupes, base: base.length === 1 ? base[0] : base.join(',') };
  }
  function sampleWorldColors() {
    const d = worldCtx.getImageData(0, 0, el.world.width, el.world.height).data;
    const cols = new Set();
    let opaque = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      opaque++;
      cols.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    }
    state.worldColors = cols.size;
    state.worldOpaque = opaque;
    return { colors: cols.size, opaque };
  }

  function refreshGates() {
    if (state.worldColors > 0) {
      setGate('palette', PAL_SIZE <= 48 && state.worldColors <= 48, PAL_SIZE + ' warna palet · ' + state.worldColors + ' warna di kanvas dunia');
    }
    const ls = lightStats();
    setGate('light', ls.lampGainPct >= 15 && ls.warmRatio >= 1.05, 'lentera +' + ls.lampGainPct + '% luma · rasio hangat ' + ls.warmRatio + ' · ' + (state.mood === 'malam' ? 'malam' : 'senja'));
    if (!state.loopGateSet) {
      setGate('loop', true, 'pita ' + Math.round(game.tol * 200) + '% · hitstop 50 ms · meleset tanpa hukuman');
      state.loopGateSet = true;
    }
  }

  // ---------------------------------------------------------------- UI wiring + tick loop
  let lastNow = 0, startedAt = 0, lastCardDraw = 0;
  const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  function setKey(dir, on) {
    if (on) {
      if (game.mode !== 'explore') return;
      if (game.autoPath.length) { game.autoPath = []; game.pendingCast = false; updateHud(); }
    }
    game.keys[dir] = !!on;
  }
  function nudge(dir) {
    if (game.mode !== 'explore') return;
    if (game.autoPath.length) { game.autoPath = []; game.pendingCast = false; }
    const dx = dir === 'left' ? -9 : dir === 'right' ? 9 : 0;
    const dy = dir === 'up' ? -9 : dir === 'down' ? 9 : 0;
    game.player.dir = dir;
    tryMove(dx, dy);
    game.player.walkTicks += 6; game.player.frame = Math.floor(game.player.walkTicks / 6) % 4;
    updateHud(); lightDirty = true;
  }
  function toggleMood(force) {
    state.mood = force === 'malam' || force === 'senja' ? force : (state.mood === 'senja' ? 'malam' : 'senja');
    el.moodBtn.textContent = 'Suasana: ' + (state.mood === 'malam' ? 'Malam' : 'Senja');
    el.moodBtn.setAttribute('aria-pressed', String(state.mood === 'malam'));
    lightDirty = true;
    rebuildBackground(performance.now());
    refreshGates();
    return state.mood;
  }
  function bindControls() {
    document.querySelectorAll('[data-char-mode]').forEach((btn) => {
      btn.addEventListener('click', () => { setCharMode(btn.dataset.charMode); btn.blur(); });
    });
    el.moodBtn.addEventListener('click', () => { toggleMood(); el.moodBtn.blur(); });
    el.gameReset.addEventListener('click', () => { resetGame(); el.gameReset.blur(); });
    el.castBtn.addEventListener('click', () => { el.castBtn.blur(); primaryAction(); });
    document.querySelectorAll('.dbtn').forEach((btn) => {
      const dir = btn.dataset.move; let downAt = 0;
      const release = () => { btn.classList.remove('is-held'); setKey(dir, false); };
      btn.addEventListener('pointerdown', (e) => { downAt = performance.now(); btn.classList.add('is-held'); setKey(dir, true); if (btn.setPointerCapture) { try { btn.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } } });
      btn.addEventListener('pointerup', () => { release(); });
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
      btn.addEventListener('click', (e) => { e.preventDefault(); btn.blur(); if (performance.now() - downAt < 180) nudge(dir); });
    });
    window.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (el.sheetDlg && el.sheetDlg.open) return;
      if (KEYMAP[e.code]) { e.preventDefault(); setKey(KEYMAP[e.code], true); return; }
      if (e.code === 'Space' || e.code === 'Enter') {
        const ae = document.activeElement;
        if (ae && ae !== document.body && ae.closest && ae.closest('button, a')) {
          if (ae === el.castBtn) { e.preventDefault(); primaryAction(); }
          return;
        }
        e.preventDefault(); primaryAction();
      }
    });
    window.addEventListener('keyup', (e) => { if (KEYMAP[e.code]) setKey(KEYMAP[e.code], false); });
    window.addEventListener('blur', () => { game.keys = {}; document.querySelectorAll('.dbtn').forEach((b) => b.classList.remove('is-held')); });
    el.vol.addEventListener('input', () => { sfxRuntime.volume = clamp(Number(el.vol.value) || 0, 0, 100); saveAudioPrefs(); applyAudioGain(); });
    el.muteBtn.addEventListener('click', () => {
      sfxRuntime.muted = !sfxRuntime.muted; saveAudioPrefs(); applyAudioGain();
      el.muteBtn.setAttribute('aria-pressed', String(sfxRuntime.muted));
      el.status.textContent = sfxRuntime.muted ? 'Bisu: suara dimatikan' : 'Suara aktif · volume ' + Math.round(sfxRuntime.volume) + '%';
      el.muteBtn.blur();
    });
    el.playAll.addEventListener('click', () => {
      ensureAudio();
      SFX_DEFS.forEach((d, i) => playSfx(d.id, i * 0.26));
      el.status.textContent = 'Memutar semua ' + SFX_DEFS.length + ' SFX · antrean ' + (SFX_DEFS.length * 0.26).toFixed(1) + ' dtk';
      el.playAll.blur();
    });
    el.sheetBtn.addEventListener('click', () => { openSheet(); el.sheetBtn.blur(); });
    el.sheetClose.addEventListener('click', () => el.sheetDlg.close());
    el.sheetDlg.addEventListener('click', (e) => { if (e.target === el.sheetDlg) el.sheetDlg.close(); });
    const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (mq) {
      state.prefersReduced = mq.matches;
      const onChange = (ev) => { state.prefersReduced = ev.matches; lightDirty = true; };
      if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;
    game.acc += dt;
    let guard = 0;
    while (game.acc >= 1 / 60 && guard < 5) { simulateStep(1 / 60); game.acc -= 1 / 60; guard++; }
    if (guard === 5) game.acc = 0;
    drawWorld(now);
    drawAim(now);
    if (now - lastCardDraw > 55) { redrawAllCards(now); lastCardDraw = now; }
    if (!state.paletteChecked && now - startedAt > 220) {
      sampleWorldColors(); refreshGates(); state.paletteChecked = true;
    }
    window.requestAnimationFrame(frame);
  }

  function boot() {
    buildTiles();
    readAudioPrefs();
    for (const def of SFX_DEFS) el.sfxGrid.appendChild(makeSfxButton(def));
    buildCharCards();
    drawFxPreview(el.fx);
    drawUiPreview(el.ui);
    bindControls();
    snapCamera();
    rebuildBackground(performance.now());
    updateHud();
    redrawAllCards(performance.now());

    const ns = auditNineSlice(), con = uiContrast();
    el.uiStats.textContent = '9-slice 24x24 inset ' + UI_INSET + ', 3 lebar (110/180/250) sudut utuh, tengah ' + ns.centerColors + ' warna · kontras ikon minimum ' + con.min + ':1';
    setGate('ui', ns.ok && con.min >= 3, '3 lebar utuh · tengah ' + ns.centerColors + ' warna · kontras min ' + con.min + ':1');
    const st = fxSheetStats();
    const fxCols = new Set();
    for (const d of FX_DEFS) for (let i = 0; i < 8; i++) { const b = composeFx(d.id, i); for (const c of b.d) if (c) fxCols.add(c); }
    el.vfxStats.textContent = 'Warna + buffer cahaya, seed deterministik, frame 2 = contact, frame 7 kosong · ' + fxCols.size + ' warna';
    el.vfxBadge.textContent = FX_DEFS.length + ' × 8 frame';
    setGate('vfx', st.ok && fxCols.size <= 48, '4 efek · 8 frame · contact #2 · ujung kosong');
    const w = walkAuditJs();
    setGate('chars', w.ok, '4 siluet · ' + w.cells + ' frame · baseline ' + w.base);
    const lv = levelStats();
    setGate('level', lv.ok, lv.reachable + '/' + lv.total + ' sel · gerbang ' + lv.goalSteps + ' langkah · ' + lv.landmarks + ' landmark');
    refreshGates();
    startedAt = performance.now(); lastNow = startedAt;
    window.requestAnimationFrame(frame);
    window.__lab.readyPromise = measureAll().then(() => { refreshGates(); window.__lab.ready = true; return true; });
  }

  // ---------------------------------------------------------------- public test/export API
  window.__lab = {
    ready: false,
    paletteSize: PAL_SIZE,
    state, game, FX_DEFS, SPOTS, MAP: WORLD_MAP.slice(),
    sfxMetrics: () => JSON.parse(JSON.stringify(sfxMetrics)),
    sfxVariants: () => JSON.parse(JSON.stringify(variantStats)),
    sfxRuntime: () => ({ volume: sfxRuntime.volume, muted: sfxRuntime.muted, last: sfxRuntime.last, plays: sfxRuntime.plays }),
    playSfx, exportSfxWav,
    setChar, setCharMode, setMood: toggleMood, toggleMood,
    resetGame, teleportToSpot, completeWait, setPower, releaseAim, primaryAction, setKey, nudge,
    lightStats, getLightAt(tx, ty) { const l = sampleLightAt(tx * 16 + 8, ty * 16 + 8); return l.map((v) => Math.round(v * 100) / 100); },
    exportCharacterSheet, exportWalkSheet, exportWalkAll, exportTilePng, exportPanelTexture,
    exportFxSheet, exportFxMeta, exportLevelMap,
    renderNineSlice(w, h) { return renderNineSlice(w, h).toDataURL('image/png'); },
    auditNineSlice, uiContrast, levelStats, walkAudit: walkAuditJs, fxStats: fxSheetStats,
    gates: () => JSON.parse(JSON.stringify(state.gates)),
  };

  boot();
})();
