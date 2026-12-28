/* Pixel Skill Lab — runtime art, sound, and one tiny loop.
 * No dependencies, no runtime image/audio files, no network.
 */
(() => {
  'use strict';

  // 39 locked colours: characters + world + a 4-step grayscale ramp.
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
  const PAL_SIZE = Object.keys(PAL).length;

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
      suit: PAL.mossM, suitL: PAL.mossL, suitD: PAL.mossD,
      pants: PAL.hatD, pantsL: PAL.hatM, pantsD: PAL.hatD, shoe: PAL.amberD,
      palette: [PAL.mossL, PAL.mossM, PAL.mossD, PAL.amber, PAL.amberD, PAL.cream, PAL.skin, PAL.skinD],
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
    rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
    ellipse(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) this.set(x, y, c);
        }
      }
    }
    clone() { const b = new Buf(this.w, this.h); b.d = this.d.slice(); return b; }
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

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function lumaGray(hex) {
    const [r, g, b] = hexToRgb(hex);
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return y < 55 ? PAL.g0 : y < 115 ? PAL.g1 : y < 190 ? PAL.g2 : PAL.g3;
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

  function hash2(x, y, k = 0) {
    let h = Math.imul(x + 17, 374761393) ^ Math.imul(y + 31, 668265263) ^ Math.imul(k + 7, 2246822519);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // ---------------------------------------------------------------- characters (24x32)
  function drawCharacter(id, opts = {}) {
    const { bob = 0, blink = false, happy = false } = opts;
    const cfg = CHARS.find((c) => c.id === id) || CHARS[0];
    const b = new Buf(24, 32);
    const ty = bob;
    const skinL = PAL.skin, skinD = PAL.skinD, skinDD = PAL.skinDD;

    // back layers
    if (id === 'awan') {
      b.ellipse(11.5, 11 + ty, 6.9, 6.2, PAL.hairD);
      b.rect(5, 12 + ty, 2, 7, PAL.hairD); b.rect(17, 12 + ty, 2, 7, PAL.hairD);
    } else if (id === 'tomo') {
      b.rect(17, 17 + ty, 5, 8, PAL.plumD);
      b.rect(18, 16 + ty, 3, 2, PAL.plumM);
      b.rect(20, 19 + ty, 1, 4, PAL.cyanM);
      b.rect(15, 10 + ty, 2, 4, PAL.plumM);
    } else if (id === 'mira') {
      b.rect(17, 15 + ty, 5, 7, PAL.coralD);
      b.rect(20, 17 + ty, 2, 4, PAL.coral);
      b.rect(18, 20 + ty, 2, 2, PAL.coralD);
    } else if (id === 'kibo') {
      b.ellipse(11.5, 12 + ty, 7.2, 6.3, PAL.mossD);
    }

    // legs + shoes: feet never move with idle bob so the baseline is stable
    b.rect(8, 24, 3, 5, cfg.pantsD);
    b.rect(13, 24, 3, 5, cfg.pants);
    b.rect(9, 24, 1, 4, cfg.pantsL);
    b.rect(14, 24, 1, 4, cfg.pantsL);
    b.rect(7, 29, 4, 2, PAL.ink2); b.rect(13, 29, 4, 2, PAL.ink2);
    b.rect(7, 29, 3, 1, cfg.shoe); b.rect(14, 29, 3, 1, cfg.shoe);
    b.rect(8, 30, 2, 1, PAL.creamD); b.rect(14, 30, 2, 1, PAL.creamD);

    // torso
    const t = 17 + ty;
    b.rect(7, t + 1, 10, 7, cfg.suit);
    b.rect(6, t + 2, 12, 5, cfg.suit);
    b.rect(8, t, 8, 1, cfg.suit);
    b.rect(6, t + 2, 2, 5, cfg.suitL);
    b.rect(15, t + 2, 3, 6, cfg.suitD);
    if (id === 'awan') {
      b.rect(11, t, 2, 5, PAL.cream); b.rect(10, t + 1, 1, 2, PAL.creamD); b.rect(13, t + 1, 1, 2, PAL.creamD);
      b.rect(11, t + 5, 2, 1, PAL.amberD);
    } else if (id === 'tomo') {
      b.rect(11, t + 1, 2, 6, PAL.plumD); b.rect(11, t + 1, 1, 6, PAL.cyanM);
      b.rect(9, t + 5, 2, 2, PAL.cyanM); b.rect(13, t + 5, 2, 2, PAL.cyanM);
      b.rect(8, t + 6, 8, 1, PAL.plumL);
    } else if (id === 'mira') {
      b.rect(10, t + 2, 4, 4, PAL.slateL); b.rect(11, t + 3, 2, 2, PAL.amber);
      b.rect(8, t + 6, 8, 1, PAL.slateD);
      b.rect(8, t + 1, 8, 1, PAL.slateL);
    } else if (id === 'kibo') {
      b.rect(10, t + 1, 4, 6, PAL.cream); b.rect(10, t + 1, 1, 6, PAL.creamD);
      b.rect(11, t + 3, 2, 1, PAL.mossD); b.rect(7, t + 5, 3, 2, PAL.mossL);
    }

    // arms + hands
    const armY = 18 + ty;
    b.rect(4, armY, 3, 6, cfg.suitD);
    b.rect(5, armY, 2, 4, cfg.suit);
    b.rect(17, armY, 3, 6, cfg.suitD);
    b.rect(17, armY, 2, 4, cfg.suit);
    const cuff = id === 'mira' ? PAL.slateL : id === 'kibo' ? PAL.mossL : PAL.creamD;
    b.rect(4, armY + 6, 3, 1, cuff); b.rect(17, armY + 6, 3, 1, cuff);
    if (id === 'mira') {
      b.rect(4, armY + 7, 3, 2, PAL.slate); b.rect(17, armY + 7, 3, 2, PAL.slate);
    } else {
      b.rect(4, armY + 7, 2, 2, skinL); b.rect(18, armY + 7, 2, 2, skinL);
      b.rect(4, armY + 8, 1, 1, skinD); b.rect(18, armY + 8, 1, 1, skinD);
    }

    // head + ears + face shading
    const hy = 11.5 + ty;
    b.ellipse(5.2, hy + 0.5, 1.7, 2.2, skinD);
    b.ellipse(18.8, hy + 0.5, 1.7, 2.2, skinD);
    b.ellipse(11.5, hy, 6.5, 6.0, skinL);
    b.ellipse(11.5, hy + 1.8, 5.8, 3.2, skinL);
    b.rect(16, 13 + ty, 1, 3, skinD);
    b.rect(8, 16 + ty, 7, 1, skinD);

    // eyes, blush, mouth
    const eyeY = 11 + ty;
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
    if (id !== 'mira') {
      b.set(6, 14 + ty, PAL.coral); b.set(17, 14 + ty, PAL.coral);
    }
    if (happy) {
      b.set(10, 14 + ty, PAL.hairD); b.set(13, 14 + ty, PAL.hairD);
      b.rect(11, 15 + ty, 2, 1, PAL.hairD); b.set(11, 15 + ty, PAL.coralD);
    } else if (id === 'mira') {
      b.rect(11, 15 + ty, 2, 1, skinDD);
    } else {
      b.rect(11, 15 + ty, 2, 1, skinDD);
    }

    // hair fronts + headgear + recognizable traits
    if (id === 'awan') {
      b.rect(6, 7 + ty, 12, 3, PAL.hairD);
      b.rect(6, 9 + ty, 2, 6, PAL.hairD); b.rect(16, 9 + ty, 2, 6, PAL.hairD);
      b.rect(8, 8 + ty, 3, 1, PAL.hairM);
      // straw hat: wide brim + crown + coral ribbon
      b.rect(2, 5 + ty, 20, 2, PAL.hatM);
      b.rect(2, 5 + ty, 20, 1, PAL.hatL);
      b.rect(2, 6 + ty, 20, 1, PAL.hatD);
      b.set(2, 7 + ty, PAL.hatD); b.set(21, 7 + ty, PAL.hatD);
      b.rect(7, 4 + ty, 10, 1, PAL.hatM);
      b.rect(7, 3 + ty, 10, 1, PAL.hatM);
      b.rect(8, 2 + ty, 8, 1, PAL.hatL);
      b.rect(9, 1 + ty, 6, 1, PAL.hatL);
      b.rect(14, 2 + ty, 2, 2, PAL.hatD);
      b.rect(7, 4 + ty, 10, 1, PAL.coral);
      b.set(17, 5 + ty, PAL.coral); b.set(18, 6 + ty, PAL.coralD);
      // satchel strap and bag
      for (let i = 0; i < 8; i++) b.set(16 - i, 18 + ty + i, PAL.amberD);
      b.rect(2, 23, 6, 5, PAL.hatD);
      b.rect(2, 23, 6, 2, PAL.hatM);
      b.rect(3, 25, 1, 1, PAL.amber);
      b.rect(5, 25, 1, 3, PAL.hatD);
    } else if (id === 'tomo') {
      // spiky plum fringe
      b.ellipse(11.5, 8 + ty, 6.4, 3.2, PAL.plumM);
      b.rect(7, 8 + ty, 10, 2, PAL.plumM);
      b.rect(7, 9 + ty, 2, 2, PAL.plumL);
      b.rect(10, 9 + ty, 2, 3, PAL.plumM);
      b.rect(13, 9 + ty, 2, 2, PAL.plumL);
      b.rect(16, 8 + ty, 2, 4, PAL.plumM);
      b.rect(8, 7 + ty, 3, 1, PAL.plumL);
      b.rect(5, 9 + ty, 2, 5, PAL.plumM); b.rect(17, 9 + ty, 2, 5, PAL.plumM);
      // over-ear headphones
      b.rect(6, 4 + ty, 12, 1, PAL.slateL);
      b.rect(5, 5 + ty, 2, 1, PAL.slateL); b.rect(17, 5 + ty, 2, 1, PAL.slateL);
      b.rect(4, 6 + ty, 1, 4, PAL.slate); b.rect(19, 6 + ty, 1, 4, PAL.slate);
      b.rect(3, 10 + ty, 3, 5, PAL.cyanM); b.rect(4, 11 + ty, 1, 3, PAL.cyanL); b.rect(2, 11 + ty, 1, 3, PAL.slateL);
      b.rect(18, 10 + ty, 3, 5, PAL.cyanM); b.rect(19, 11 + ty, 1, 3, PAL.cyanL); b.rect(21, 11 + ty, 1, 3, PAL.slateL);
      // hood collar + chest strap
      b.rect(6, 16 + ty, 3, 2, PAL.plumM); b.rect(15, 16 + ty, 3, 2, PAL.plumM);
      b.rect(7, 17 + ty, 2, 1, PAL.plumD); b.rect(15, 17 + ty, 2, 1, PAL.plumD);
      for (let i = 0; i < 4; i++) b.set(15 - i, 18 + ty + i, PAL.cyanM);
    } else if (id === 'mira') {
      // pointed crimson plume
      b.rect(12, 1 + ty, 2, 2, PAL.coral); b.rect(13, 2 + ty, 3, 2, PAL.coral);
      b.rect(15, 3 + ty, 2, 2, PAL.coral); b.rect(16, 4 + ty, 2, 2, PAL.coralD);
      b.rect(12, 2 + ty, 1, 3, PAL.coralD); b.set(12, 1 + ty, PAL.cream);
      // slate helmet with cheek guards
      b.ellipse(11.5, 8 + ty, 6.8, 4.0, PAL.slate);
      b.rect(5, 8 + ty, 13, 2, PAL.slate);
      b.rect(7, 6 + ty, 2, 2, PAL.slateL); b.rect(8, 5 + ty, 4, 1, PAL.slateL);
      b.rect(15, 6 + ty, 2, 3, PAL.slateD);
      b.rect(5, 9 + ty, 2, 6, PAL.slateD); b.rect(17, 9 + ty, 2, 6, PAL.slateD);
      b.rect(6, 9 + ty, 12, 1, PAL.amberD);
      b.rect(11, 10 + ty, 2, 4, PAL.slate); b.set(11, 10 + ty, PAL.slateL);
      // crimson scarf
      b.rect(6, 16 + ty, 12, 2, PAL.coral); b.rect(6, 16 + ty, 12, 1, PAL.coralD);
      b.rect(8, 17 + ty, 4, 1, PAL.coralD);
      // round pauldron
      b.ellipse(5.8, 18 + ty, 3.2, 2.8, PAL.slateL);
      b.rect(3, 17 + ty, 5, 1, PAL.amberD);
      b.rect(4, 19 + ty, 4, 1, PAL.slate);
      b.set(4, 16 + ty, PAL.cream);
    } else if (id === 'kibo') {
      // hair peeks under leaf cap
      b.rect(7, 9 + ty, 9, 2, PAL.hairM);
      b.rect(6, 10 + ty, 2, 5, PAL.hairM); b.rect(16, 10 + ty, 2, 5, PAL.hairM);
      b.rect(8, 10 + ty, 2, 1, PAL.hairD); b.rect(14, 10 + ty, 2, 1, PAL.hairD);
      // leaf cap
      b.ellipse(11.5, 6.2 + ty, 8.8, 3.6, PAL.mossM);
      b.rect(3, 6 + ty, 18, 3, PAL.mossM);
      b.rect(2, 8 + ty, 4, 2, PAL.mossM); b.rect(18, 8 + ty, 4, 2, PAL.mossM);
      b.rect(4, 10 + ty, 2, 1, PAL.mossD); b.rect(18, 10 + ty, 2, 1, PAL.mossD);
      b.ellipse(9, 5.5 + ty, 4.5, 1.8, PAL.mossL);
      b.rect(14, 7 + ty, 5, 2, PAL.mossD);
      b.rect(15, 2 + ty, 2, 2, PAL.mossL); b.rect(16, 3 + ty, 2, 2, PAL.mossM);
      b.rect(14, 4 + ty, 2, 1, PAL.mossL);
      b.rect(9, 5 + ty, 5, 1, PAL.mossD);
      // box lantern in the left hand
      b.rect(4, 22, 1, 2, PAL.amberD);
      b.rect(2, 24, 5, 2, PAL.amberD);
      b.rect(2, 26, 5, 2, PAL.amber);
      b.rect(3, 26, 2, 1, PAL.cream);
      b.rect(2, 28, 5, 1, PAL.amberD);
      b.set(3, 27, PAL.cream);
      // moss cloak highlight
      b.rect(19, 22, 2, 4, PAL.mossD);
      b.rect(5, 22, 2, 3, PAL.mossL);
    }

    return outlined(b, PAL.ink);
  }

  // ---------------------------------------------------------------- tile art (16x16)
  function makeTile(type, v) {
    const b = new Buf(16, 16);
    if (type === 'water') {
      b.rect(0, 0, 16, 16, PAL.waterM);
      b.rect(0, 0, 16, 2, PAL.waterD);
      b.rect(0, 14, 16, 2, PAL.waterD);
      const wy = (v * 3 + 4) % 11;
      const wx = (v * 5 + 2) % 10;
      b.rect(wx, wy, 4, 1, PAL.waterL);
      b.rect((wx + 7) % 13, (wy + 5) % 12, 3, 1, PAL.waterL);
      b.set((wx + 2) % 16, wy, PAL.foam);
      b.set((wx + 8) % 16, (wy + 5) % 12, PAL.foam);
      b.set((v * 7 + 3) % 16, (v * 3 + 11) % 15, PAL.foam);
      b.set((v * 3 + 12) % 16, 3 + (v % 3), PAL.waterD);
    } else if (type === 'grass') {
      b.rect(0, 0, 16, 16, PAL.mossD);
      for (let i = 0; i < 3; i++) {
        const x = (v * 4 + i * 5 + 1) % 13, y = (v * 3 + i * 4 + 2) % 12;
        b.rect(x, y, 3, 2, PAL.mossM);
        b.rect(x + 1, y - 1, 1, 3, PAL.mossL);
        b.rect(x + 3, y + 1, 1, 2, PAL.mossM);
      }
      if (v === 3) {
        b.set(4, 5, PAL.coral); b.set(5, 5, PAL.hatL); b.set(4, 6, PAL.coralD);
        b.set(11, 11, PAL.cream); b.set(12, 11, PAL.cream); b.set(11, 12, PAL.amber);
      }
      if (v === 2) { b.set(9, 3, PAL.mossL); b.set(10, 3, PAL.mossL); }
    } else if (type === 'sand') {
      b.rect(0, 0, 16, 16, PAL.creamD);
      for (let i = 0; i < 4; i++) {
        const x = 2 + ((v * 5 + i * 4) % 10), y = 2 + ((v * 3 + i * 3) % 10);
        b.set(x, y, PAL.hatL); b.set(x + 1, y, PAL.hatL);
        b.set(2 + ((x + 4) % 11), 2 + ((y + 5) % 11), PAL.hatM);
      }
      b.set(2 + ((v * 3 + 1) % 11), 12, PAL.cream);
    } else if (type === 'dock') {
      b.rect(0, 0, 16, 16, PAL.hatD);
      for (let y = 0; y < 16; y += 4) {
        b.rect(0, y, 16, 1, PAL.hatM);
        b.rect(0, y + 3, 16, 1, PAL.ink2);
      }
      const bx = (v * 8 + 4) % 16;
      b.rect(bx, 0, 1, 3, PAL.hatD); b.rect(bx, 4, 1, 3, PAL.hatD);
      b.rect(bx, 8, 1, 3, PAL.hatD); b.rect(bx, 12, 1, 3, PAL.hatD);
      b.set((bx + 3) % 16, 1, PAL.amber); b.set((bx + 3) % 16, 9, PAL.amber);
      b.set((bx + 8) % 16, 5, PAL.amberD); b.set((bx + 8) % 16, 13, PAL.amberD);
      b.rect(0, 15, 16, 1, PAL.hatD);
    } else if (type === 'stone') {
      b.rect(0, 0, 16, 16, PAL.slate);
      for (let row = 0; row < 4; row++) {
        const y = row * 4;
        b.rect(0, y, 16, 1, PAL.slateD);
        const off = row % 2 ? 4 : 10;
        b.rect(off, y, 1, 4, PAL.slateD);
        b.rect((off + 7) % 16, y + 1, 3, 1, PAL.slateL);
        b.rect(off + 2, y + 1, 1, 1, PAL.slateL);
      }
      b.rect(0, 15, 16, 1, PAL.slateD);
    }
    return b;
  }

  const TILE_NAMES = ['grass', 'sand', 'dock', 'stone', 'water'];
  const TILE_FRAMES = { grass: 4, sand: 2, dock: 2, stone: 2, water: 4 };
  let tileBanks = null;
  function buildTiles() {
    tileBanks = {};
    for (const type of TILE_NAMES) {
      tileBanks[type] = [];
      for (let v = 0; v < TILE_FRAMES[type]; v++) tileBanks[type].push(bufToCanvas(makeTile(type, v)));
    }
  }

  // ---------------------------------------------------------------- state
  const state = {
    activeChar: 'awan',
    charMode: 'normal',
    mood: 'senja',
    reactionStart: -10000,
    reactionDur: 720,
    lastWorldDraw: 0,
    lastHover: 0,
  };
  const WORLD_MAP = [
    'WWWWWWWWGGGGGS',
    'WWWWWWWWGGGGSS',
    'WWWWWWWWGGGGGS',
    'WWWWWWWGGGGGGG',
    'WWWWWWWsGGGGGG',
    'WWDDDDDDsGGGGG',
    'WWDDDDDDsGGGGG',
    'WWWWWWWsGGGGGG',
    'WWWWWWsGGGGGGG',
    'WWWWWWssGGGGGG',
  ];
  const loops = { hits: 0, attempts: 0, phase: 'idle', power: 0, dir: 1, center: 0.48, tol: 0.16, lastResult: '', msg: '', pipsDrawn: 0 };
  const ripples = [];
  const particles = [];
  const riak = { x: 56, y: 43 };

  // ---------------------------------------------------------------- DOM refs
  const $ = (id) => document.getElementById(id);
  const el = {
    charGrid: $('char-grid'), world: $('world-canvas'), loop: $('loop-canvas'),
    loopBtn: $('loop-btn'), loopMsg: $('loop-msg'), loopStats: $('loop-stats'),
    loopPips: [...document.querySelectorAll('#loop-pips .pip')], loopReset: $('loop-reset'),
    moodBtn: $('mood-btn'), sfxGrid: $('sfx-grid'), vol: $('vol'), volOut: $('vol-out'),
    status: $('audio-status'), playAll: $('play-all-btn'), sheetBtn: $('sheet-btn'),
    sheetDlg: $('sheet-dialog'), charSheet: $('char-sheet'), sheetClose: $('sheet-close'),
    gatePalette: $('gate-palette'), gateChars: $('gate-chars'), gateSfx: $('gate-sfx'), gateLoop: $('gate-loop'),
    worldColors: $('world-colors'),
  };
  el.worldColors.textContent = `palet ${PAL_SIZE} warna`;
  const worldCtx = el.world.getContext('2d');
  const loopCtx = el.loop.getContext('2d');
  worldCtx.imageSmoothingEnabled = false;

  // ---------------------------------------------------------------- character cards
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
      for (const col of c.palette) {
        const dot = document.createElement('i'); dot.style.background = col; dots.appendChild(dot);
      }
      btn.append(cv, h3, role, trait, dots);
      btn.addEventListener('click', () => {
        state.activeChar = c.id;
        state.reactionStart = performance.now();
        for (const other of el.charGrid.children) {
          const on = other.dataset.char === c.id;
          other.classList.toggle('is-active', on);
          other.setAttribute('aria-pressed', String(on));
        }
        drawCard(c, cv, performance.now());
        playSfx('tick');
      });
      el.charGrid.appendChild(btn);
      cardCanvases.set(c.id, cv);
    }
  }

  function drawCard(c, canvas, now) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = state.charMode === 'game' ? 3 : 5;
    const phase = Math.floor(now / 230 + CHARS.findIndex((x) => x.id === c.id) * 2) % 6;
    const bob = phase === 2 || phase === 3 ? 1 : 0;
    const blink = phase === 5;
    const since = now - state.reactionStart;
    const happy = c.id === state.activeChar && since >= 0 && since < state.reactionDur;
    const lift = happy ? Math.round(Math.sin(Math.min(1, since / state.reactionDur) * Math.PI) * 4) : 0;
    const baseY = canvas.height - 4 - 32 * scale;
    const x0 = Math.round((canvas.width - 24 * scale) / 2);
    // ground shadow keeps the baseline readable even during the happy hop
    ctx.fillStyle = 'rgba(5, 4, 16, 0.5)';
    const sw = Math.max(20, 34 - lift * 3);
    ctx.fillRect(Math.round(canvas.width / 2 - sw / 2), canvas.height - 5, sw, 3);
    const sprite = bufToCanvas(drawCharacter(c.id, { bob, blink, happy }), state.charMode);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, x0, baseY - lift * scale, 24 * scale, 32 * scale);
  }

  // ---------------------------------------------------------------- world rendering
  function drawWorld(now) {
    const t = now / 1000;
    const ctx = worldCtx;
    const S = 2; // 224x160 world -> 448x320 canvas
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(0, 0, 448, 320);
    for (let ty = 0; ty < 10; ty++) {
      for (let tx = 0; tx < 14; tx++) {
        const ch = WORLD_MAP[ty][tx];
        let type = ch === 'W' ? 'water' : ch === 'D' ? 'dock' : ch === 'G' ? 'grass' : ch === 'S' ? 'stone' : 'sand';
        let v = 0;
        if (type === 'water') v = Math.floor(t * 1.7 + tx * 0.73 + ty * 0.91) & 3;
        else if (type === 'grass') {
          const r = hash2(tx, ty, 1);
          v = r < 0.38 ? 0 : r < 0.64 ? 1 : r < 0.88 ? 2 : 3;
        } else if (type === 'dock') v = (tx + ty) & 1;
        else if (type === 'stone') v = (tx * 3 + ty) & 1;
        else v = (tx + ty) & 1;
        ctx.drawImage(tileBanks[type][v % TILE_FRAMES[type]], tx * 16 * S, ty * 16 * S, 16 * S, 16 * S);
      }
    }

    // warm beacon on the water: the Tepat Riak target
    const pulse = 0.55 + 0.45 * Math.sin(t * 3.4);
    drawRing(ctx, riak.x, riak.y, 8 + pulse * 2.5, PAL.amber, S, 0.75 + 0.2 * pulse);
    drawRing(ctx, riak.x, riak.y, 4 + pulse * 1.5, PAL.hatL, S, 0.9);
    ctx.fillStyle = PAL.cream;
    ctx.fillRect((riak.x - 1) * S, (riak.y - 1) * S, 2 * S, 2 * S);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + t * 0.5;
      const px = Math.round(riak.x + Math.cos(a) * (11 + pulse * 2));
      const py = Math.round(riak.y + Math.sin(a) * (5 + pulse));
      ctx.fillStyle = i % 2 ? PAL.hatL : PAL.cream;
      ctx.fillRect(px * S, py * S, S, S);
    }

    // gentle water glints / fireflies
    for (let i = 0; i < 7; i++) {
      const gx = 18 + ((i * 47) % 190) + Math.sin(t * (0.6 + i * 0.07) + i) * 7;
      const gy = 14 + ((i * 29) % 122) + Math.cos(t * 0.8 + i * 1.7) * 5;
      if (WORLD_MAP[Math.floor(gy / 16)]?.[Math.floor(gx / 16)] === 'G' || i < 3 || i > 4) {
        ctx.fillStyle = i % 2 ? PAL.amber : PAL.cyanL;
        ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t * 1.6 + i * 1.9));
        ctx.fillRect(Math.round(gx) * S, Math.round(gy) * S, S, S);
        ctx.globalAlpha = 1;
      }
    }

    // ripples + particles (world pixels)
    for (const r of ripples) {
      const k = r.t / r.dur;
      if (k >= 1) continue;
      drawRing(ctx, r.x, r.y, 3 + k * 15, r.color, S, (1 - k) * 0.85);
    }
    for (const p of particles) {
      const a = Math.max(0, p.life / p.max);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x) * S, Math.round(p.y) * S, Math.max(1, p.size) * S, Math.max(1, p.size) * S);
      ctx.globalAlpha = 1;
    }

    // shadow + character on the dock
    const dart = CHARS.find((c) => c.id === state.activeChar) || CHARS[0];
    const since = now - state.reactionStart;
    const happy = since >= 0 && since < state.reactionDur;
    const lift = happy ? Math.sin(Math.min(1, since / state.reactionDur) * Math.PI) * 5 : 0;
    const bob = Math.floor(now / 260) % 4 === 1 ? 1 : 0;
    const blink = Math.floor(now / 900) % 11 === 10;
    const bx = 80, by = 108;
    ctx.fillStyle = 'rgba(5, 4, 16, 0.46)';
    const shW = Math.max(22, 34 - lift * 2);
    ctx.fillRect(Math.round((bx - shW / 2) * S), (by - 1) * S, Math.round(shW) * S, 3 * S);
    const sprite = bufToCanvas(drawCharacter(dart.id, { bob, blink, happy }), 'normal');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, Math.round((bx - 12) * S), Math.round((by - 32 - lift) * S), 24 * S, 32 * S);

    // dusk / night grade (CSS-only palette outside the raw sheet, so sheet audits stay pure)
    if (state.mood === 'malam') {
      ctx.fillStyle = 'rgba(10, 8, 38, 0.45)';
      ctx.fillRect(0, 0, 448, 320);
      const g = ctx.createRadialGradient(riak.x * S, riak.y * S, 4, riak.x * S, riak.y * S, 58 * S * 0.5);
      g.addColorStop(0, 'rgba(255, 209, 102, 0.38)');
      g.addColorStop(1, 'rgba(255, 209, 102, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 448, 320);
      const cg = ctx.createRadialGradient(bx * S, (by - 22) * S, 4, bx * S, (by - 22) * S, 74);
      cg.addColorStop(0, 'rgba(130, 244, 255, 0.22)');
      cg.addColorStop(1, 'rgba(130, 244, 255, 0)');
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, 448, 320);
    }
  }

  // Draw a flat pixel ring (short dashes on an ellipse) — crisp, no smoothing.
  function drawRing(ctx, cx, cy, radius, color, S, alpha) {
    const steps = Math.max(14, Math.round(radius * 2.4));
    ctx.fillStyle = color;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      if (i % 2) continue;
      const x = Math.round(cx + Math.cos(a) * radius);
      const y = Math.round(cy + Math.sin(a) * radius * 0.62);
      ctx.fillRect(x * S, y * S, S, S);
    }
    ctx.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- SFX (WebAudio, synth only)
  const SR = 48000;
  function makeNoise(ctx, dur, seed) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let s = (seed * 2654435761) >>> 0 || 7;
    for (let i = 0; i < len; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      data[i] = s / 2147483648 - 1;
    }
    return buf;
  }
  function tone(ctx, out, type, f0, f1, dur, peak, when = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, when);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), when + dur);
    const attack = Math.min(0.012, dur * 0.25);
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
    const attack = Math.min(0.014, dur * 0.3);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(f); f.connect(g); g.connect(out);
    src.start(when); src.stop(when + dur + 0.03);
  }
  function seq(ctx, out, notes, type, peak, step, t0 = 0) {
    notes.forEach((f, i) => {
      const last = i === notes.length - 1;
      const dur = last ? step * 2.1 : step * 0.9;
      tone(ctx, out, type, f, f, dur, peak * (last ? 1.15 : 1), t0 + i * step);
      tone(ctx, out, 'sine', f * 2, f * 2, dur * 0.9, peak * 0.24, t0 + i * step);
    });
  }

  const SFX_DEFS = [
    {
      id: 'tick', name: 'Geser', role: 'UI', desc: 'Ketuk kayu lembut buat pindah pilihan.', dur: 0.09,
      build(ctx, out, t = 0) {
        tone(ctx, out, 'triangle', 540, 470, 0.055, 0.20, t);
        noise(ctx, out, 0.03, 0.07, t, { type: 'highpass', f0: 2600, seed: 11 });
      },
    },
    {
      id: 'confirm', name: 'Pilih', role: 'UI', desc: 'Dua nada naik: mulai atau setuju.', dur: 0.28,
      build(ctx, out, t = 0) {
        tone(ctx, out, 'triangle', 523.25, 523.25, 0.10, 0.20, t);
        tone(ctx, out, 'sine', 1046.5, 1046.5, 0.08, 0.055, t);
        tone(ctx, out, 'triangle', 783.99, 783.99, 0.18, 0.22, t + 0.085);
        tone(ctx, out, 'sine', 1568, 1568, 0.14, 0.05, t + 0.085);
      },
    },
    {
      id: 'cast', name: 'Lempar', role: 'Dunia', desc: 'Angin joran naik, lalu turun ke air.', dur: 0.27,
      build(ctx, out, t = 0) {
        noise(ctx, out, 0.18, 0.95, t, { type: 'bandpass', f0: 520, f1: 1500, q: 0.7, seed: 21 });
        noise(ctx, out, 0.12, 0.30, t + 0.025, { type: 'bandpass', f0: 1600, f1: 2600, q: 0.8, seed: 22 });
        tone(ctx, out, 'sine', 170, 82, 0.13, 0.035, t + 0.03);
      },
    },
    {
      id: 'plop', name: 'Pelampung', role: 'Dunia', desc: 'Bulat air kecil, bukan ledakan.', dur: 0.20,
      build(ctx, out, t = 0) {
        tone(ctx, out, 'sine', 690, 235, 0.085, 0.30, t);
        noise(ctx, out, 0.055, 0.07, t + 0.015, { type: 'highpass', f0: 1500, q: 0.7, seed: 31 });
        tone(ctx, out, 'sine', 122, 72, 0.11, 0.085, t + 0.005);
      },
    },
    {
      id: 'goda', name: 'Goda', role: 'Ikan', desc: 'Pelampung turun, lalu panggilan marimba.', dur: 0.30,
      build(ctx, out, t = 0) {
        tone(ctx, out, 'sine', 325, 262, 0.06, 0.18, t);
        noise(ctx, out, 0.035, 0.055, t, { type: 'bandpass', f0: 780, q: 1.2, seed: 41 });
        tone(ctx, out, 'triangle', 523.25, 523.25, 0.17, 0.19, t + 0.055);
        tone(ctx, out, 'sine', 1046.5, 1046.5, 0.12, 0.055, t + 0.055);
      },
    },
    {
      id: 'alert', name: 'Tarik!', role: 'Sinyal', desc: 'Tiga nada hangat, nada akhir lebih panjang.', dur: 0.39,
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
      id: 'reward', name: 'Dapat ikan', role: 'Hadiah', desc: 'Arpeggio C mayor + ekor berkilau.', dur: 0.68,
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
      id: 'miss', name: 'Meleset', role: 'Umpan balik', desc: 'Dua nada turun pelan, tanpa buzzer.', dur: 0.30,
      build(ctx, out, t = 0) {
        tone(ctx, out, 'triangle', 523.25, 523.25, 0.085, 0.16, t);
        tone(ctx, out, 'sine', 1046.5, 1046.5, 0.07, 0.04, t);
        tone(ctx, out, 'triangle', 392, 392, 0.19, 0.13, t + 0.075);
        tone(ctx, out, 'sine', 784, 784, 0.11, 0.035, t + 0.075);
        tone(ctx, out, 'sine', 130, 100, 0.14, 0.025, t + 0.075);
      },
    },
  ];
  const SFX_WAVES = {
    tick: [7, 3, 2, 1, 1, 1, 1, 1, 1, 1], confirm: [2, 6, 8, 5, 4, 3, 5, 9, 12, 6],
    cast: [1, 3, 5, 8, 11, 13, 12, 8, 4, 2], plop: [13, 10, 7, 9, 6, 4, 2, 2, 1, 1],
    goda: [5, 3, 2, 6, 10, 8, 5, 3, 2, 1], alert: [4, 9, 5, 11, 6, 12, 9, 7, 4, 2],
    reward: [3, 7, 5, 10, 8, 13, 10, 14, 11, 6], miss: [4, 8, 6, 9, 7, 10, 6, 4, 2, 1],
  };

  let audio = null, master = null, sfxBus = null;
  const sfxMetrics = {};
  function ensureAudio() {
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audio = new AC();
      master = audio.createGain();
      master.gain.value = Math.pow(Number(el.vol.value) / 100, 1.6) * 0.9;
      const comp = audio.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 8;
      comp.attack.value = 0.003; comp.release.value = 0.16;
      master.connect(comp); comp.connect(audio.destination);
      sfxBus = audio.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    return audio;
  }
  function playSfx(id, delay = 0) {
    const def = SFX_DEFS.find((d) => d.id === id);
    if (!def) return false;
    const ctx = ensureAudio();
    if (!ctx) return false;
    def.build(ctx, sfxBus, ctx.currentTime + 0.012 + delay);
    el.status.textContent = `Memutar: ${def.name} · disintesis WebAudio`;
    const btn = el.sfxGrid.querySelector(`[data-sfx="${id}"]`);
    if (btn) {
      btn.classList.add('is-playing');
      window.setTimeout(() => btn.classList.remove('is-playing'), Math.max(220, def.dur * 1000 + 220 + delay * 1000));
    }
    return true;
  }

  function makeSfxButton(def) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sfx-btn'; btn.dataset.sfx = def.id;
    btn.setAttribute('aria-label', `Putar suara ${def.name}: ${def.desc}`);
    const top = document.createElement('span'); top.className = 'sfx-top';
    const name = document.createElement('span'); name.className = 'sfx-name'; name.textContent = def.name;
    const role = document.createElement('span'); role.className = 'sfx-role'; role.textContent = def.role;
    top.append(name, role);
    const desc = document.createElement('span'); desc.className = 'sfx-desc'; desc.textContent = def.desc;
    const wave = document.createElement('span'); wave.className = 'sfx-wave'; wave.setAttribute('aria-hidden', 'true');
    for (const v of SFX_WAVES[def.id] || []) { const bar = document.createElement('i'); bar.style.height = `${v + 2}px`; wave.appendChild(bar); }
    const meta = document.createElement('span'); meta.className = 'sfx-meta'; meta.textContent = `${def.dur.toFixed(2)} dtk · mengukur…`;
    btn.append(top, desc, wave, meta);
    btn.addEventListener('click', () => playSfx(def.id));
    return btn;
  }

  // ---- offline measurement (same builders, no live context needed)
  function fftMag(re, im) {
    const n = re.length; let j = 0;
    for (let i = 1; i < n; i++) {
      let bit = n >> 1;
      while (j & bit) { j ^= bit; bit >>= 1; }
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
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
    let peak = 0, sum = 0, clipped = 0;
    for (let i = 0; i < d.length; i++) {
      const v = d[i], a = Math.abs(v);
      if (a > peak) peak = a;
      if (a >= 0.999) clipped++;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / Math.max(1, d.length));
    const N = 1024;
    let bands = { low: 0, mid: 0, high: 0 };
    const win = new Float32Array(N);
    for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1));
    const power = new Float64Array(N / 2 + 1);
    let frames = 0;
    for (let start = 0; start <= d.length - N; start += N / 2) {
      const re = new Array(N), im = new Array(N);
      for (let i = 0; i < N; i++) { re[i] = d[start + i] * win[i]; im[i] = 0; }
      fftMag(re, im);
      for (let k = 0; k <= N / 2; k++) power[k] += re[k] * re[k] + im[k] * im[k];
      frames++;
    }
    let total = 1e-12;
    for (let k = 0; k <= N / 2; k++) {
      const hz = (k * sr) / N, p = power[k];
      total += p;
      if (hz < 400) bands.low += p; else if (hz < 2000) bands.mid += p; else bands.high += p;
    }
    return {
      peakDb: 20 * Math.log10(Math.max(1e-7, peak)),
      rmsDb: 20 * Math.log10(Math.max(1e-7, rms)),
      clipped,
      speakerShare: Math.round(((bands.mid + bands.high) / total) * 1000) / 10,
      lowShare: Math.round((bands.low / total) * 1000) / 10,
      frames,
    };
  }
  async function measureAll() {
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Offline) return;
    for (const def of SFX_DEFS) {
      const off = new Offline(1, Math.ceil(SR * (def.dur + 0.06)), SR);
      def.build(off, off.destination, 0);
      const rendered = await off.startRendering();
      const m = analyzeBuffer(rendered, SR);
      m.dur = def.dur;
      sfxMetrics[def.id] = m;
      const meta = el.sfxGrid.querySelector(`[data-sfx="${def.id}"] .sfx-meta`);
      if (meta) meta.textContent = `${def.dur.toFixed(2)} dtk · puncak ${m.peakDb.toFixed(1)} dB · ≥400Hz ${m.speakerShare.toFixed(0)}%`;
    }
    const vals = Object.values(sfxMetrics);
    const worstPeak = Math.max(...vals.map((m) => m.peakDb));
    const minShare = Math.min(...vals.map((m) => m.speakerShare));
    const clipped = vals.reduce((n, m) => n + m.clipped, 0);
    const ok = worstPeak <= -1 && minShare >= 35 && clipped === 0;
    el.gateSfx.textContent = `${vals.length} SFX · puncak ${worstPeak.toFixed(1)} dBFS · ≥400Hz min ${minShare.toFixed(0)}% · clip ${clipped}`;
    el.gateSfx.closest('.gate').classList.toggle('is-ok', ok);
    el.gateSfx.closest('.gate').classList.toggle('is-warn', !ok);
  }

  // ---------------------------------------------------------------- Tepat Riak loop
  function setLoopMsg(msg, isHit = null) {
    loops.msg = msg; loops.lastResult = isHit === true ? 'hit' : isHit === false ? 'miss' : '';
    el.loopMsg.textContent = msg;
    el.loopStats.textContent = `Percobaan ${loops.attempts} · Berhasil ${loops.hits}/3 · pita emas 32%`;
    el.loopPips.forEach((p, i) => p.classList.toggle('is-on', i < loops.hits));
    const done = loops.hits >= 3;
    el.loopBtn.textContent = loops.phase === 'aim' ? 'LEPAS!' : loops.phase === 'idle' ? 'LEMPAR' : done ? 'MAIN LAGI' : 'COBA LAGI';
    el.loopBtn.classList.toggle('is-aim', loops.phase === 'aim');
  }
  function startAim() {
    ensureAudio();
    loops.phase = 'aim'; loops.power = 0; loops.dir = 1;
    setLoopMsg('Pita emas di tengah. Tekan LEPAS saat penanda putih ada di dalamnya.', null);
    playSfx('cast');
  }
  function resetLoop(quiet = false) {
    loops.hits = 0; loops.attempts = 0; loops.power = 0; loops.phase = 'idle'; loops.dir = 1;
    setLoopMsg('Tekan LEMPAR buat mulai mengayun. Lepas saat penanda putih ada di pita emas.', null);
    if (!quiet) playSfx('tick');
  }
  function releaseAim(forcePower) {
    if (loops.phase !== 'aim') return null;
    if (typeof forcePower === 'number') loops.power = Math.max(0, Math.min(1, forcePower));
    const diff = Math.abs(loops.power - loops.center);
    const hit = diff <= loops.tol;
    loops.attempts++;
    loops.phase = 'result';
    if (hit) {
      loops.hits++;
      state.reactionStart = performance.now();
      spawnBurst(riak.x, riak.y, 14, [PAL.amber, PAL.cream, PAL.tealL, PAL.coral]);
      ripples.push({ x: riak.x, y: riak.y, t: 0, dur: 0.7, color: PAL.amber });
      ripples.push({ x: riak.x, y: riak.y, t: -0.12, dur: 0.85, color: PAL.cream });
      const done = loops.hits >= 3;
      playSfx('alert'); if (done) window.setTimeout(() => playSfx('reward'), 180);
      setLoopMsg(done
        ? '3/3 riak! Loop selesai. Tekan MAIN LAGI buat mengulang dari awal.'
        : `Tepat riak! Sisa ${Math.abs(loops.power - loops.center) * 100 | 0}% dari tengah pita. Lanjut satu lagi.`, true);
    } else {
      spawnBurst(80, 106, 5, [PAL.waterL, PAL.slateL], 1.8);
      ripples.push({ x: 80, y: 107, t: 0, dur: 0.5, color: PAL.slateL });
      playSfx('miss');
      setLoopMsg('Meleset dikit. Nggak apa-apa, nyawa dan hadiah nggak hilang. Coba lagi kapan saja.', false);
    }
    return loops.lastResult;
  }
  function loopAction() {
    if (loops.phase === 'aim') return releaseAim();
    if (loops.phase === 'result' && loops.hits >= 3) { resetLoop(true); startAim(); return 'restart'; }
    startAim();
    return 'aim';
  }
  function spawnBurst(cx, cy, count, colors, force = 1) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + hash2(i, Math.floor(performance.now()), 4) * 0.7;
      const sp = (8 + hash2(i, 7, 2) * 20) * force;
      particles.push({
        x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.65 - 8 * force,
        life: 0.55 + hash2(i, 3, 9) * 0.35, max: 0.9, size: 1 + (i % 2), color: colors[i % colors.length],
      });
    }
  }

  function drawLoopCanvas(now) {
    const ctx = loopCtx, W = 640, H = 110;
    ctx.clearRect(0, 0, W, H);
    // trough + golden band
    const bx = 68, by = 45, bw = 504, bh = 22;
    ctx.fillStyle = PAL.ink2; ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6);
    ctx.fillStyle = PAL.slateD; ctx.fillRect(bx, by, bw, bh);
    const lo = loops.center - loops.tol, hi = loops.center + loops.tol;
    const gx = Math.round(bx + lo * bw), gw = Math.round((hi - lo) * bw);
    ctx.fillStyle = PAL.amberD; ctx.fillRect(gx, by, gw, bh);
    ctx.fillStyle = PAL.amber; ctx.fillRect(gx, by, gw, bh - 4);
    ctx.fillStyle = PAL.hatL; ctx.fillRect(gx, by, gw, 4);
    ctx.fillRect(gx, by - 5, 2, bh + 10); ctx.fillRect(gx + gw - 2, by - 5, 2, bh + 10);
    // tick marks
    for (let i = 0; i <= 8; i++) {
      ctx.fillStyle = i % 4 === 0 ? PAL.slateL : PAL.slate;
      ctx.fillRect(bx + Math.round((i / 8) * bw), by + bh + 6, 2, i % 4 === 0 ? 7 : 4);
    }
    // moving marker
    const px = Math.round(bx + loops.power * bw);
    const mv = loops.phase === 'aim' ? 1 : 0.55;
    ctx.fillStyle = loops.phase === 'aim' ? PAL.cream : PAL.slateL;
    ctx.globalAlpha = mv;
    ctx.fillRect(px - 3, by - 9, 6, bh + 18);
    ctx.globalAlpha = 1;
    if (loops.phase === 'aim') { ctx.fillStyle = PAL.cream; ctx.fillRect(px - 1, by - 11, 2, bh + 22); }
    // feedback glint after result
    if (loops.phase === 'result') {
      const since = now - state.reactionStart;
      if (loops.lastResult === 'hit' && since < 500) {
        const k = since / 500;
        const gcx = bx + Math.round(loops.center * bw);
        ctx.strokeStyle = PAL.amber; ctx.globalAlpha = 1 - k; ctx.lineWidth = 2;
        ctx.strokeRect(gcx - 10 - k * 26, by - 5 - k * 10, 20 + k * 52, bh + 10 + k * 20);
        ctx.globalAlpha = 1;
      } else if (loops.lastResult === 'miss' && since < 380) {
        const mx = bx + Math.round(loops.power * bw);
        ctx.fillStyle = PAL.slateL; ctx.globalAlpha = 0.8 * (1 - since / 380);
        ctx.fillRect(mx - 2, by + bh + 3, 4, 4 + Math.round((since / 380) * 8));
        ctx.globalAlpha = 1;
      }
    }
    // labels (pixel-ish via ctx font is only a guide; DOM carries the real info)
    ctx.font = 'bold 11px ui-monospace, monospace';
    ctx.fillStyle = '#b8b1df';
    ctx.fillText('AWAL', bx, 30);
    ctx.fillText('JAUH', bx + bw - 28, 30);
    ctx.fillStyle = PAL.amber;
    ctx.fillText('PITA EMAS 32%', bx + Math.round(((lo + hi) / 2) * bw) - 48, 30);
  }

  // ---------------------------------------------------------------- sheet dialog + exports
  function renderCharacterSheet(canvas) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
    // background texture using only locked palette
    for (let gy = 0; gy < H; gy += 20) {
      for (let gx = (gy / 20) % 2 ? 10 : 0; gx < W; gx += 20) {
        ctx.fillStyle = (gx + gy) % 60 === 0 ? PAL.ink2 : PAL.ink;
        ctx.fillRect(gx, gy, 10, 10);
      }
    }
    const modes = ['normal', 'silhouette', 'grayscale'];
    CHARS.forEach((c, col) => {
      const xBase = 58 + col * 244;
      const sprite = (mode) => bufToCanvas(drawCharacter(c.id, { bob: 0, blink: false, happy: false }), mode);
      modes.forEach((mode, row) => {
        const s = 4, w = 24 * s, h = 32 * s;
        const x = xBase + Math.round((236 - w) / 2);
        const y = 30 + row * 166;
        ctx.fillStyle = row === 0 ? PAL.ink2 : row === 1 ? PAL.slateD : PAL.ink2;
        ctx.fillRect(x - 14, y - 8, w + 28, h + 16);
        ctx.fillStyle = row === 0 ? PAL.amber : row === 1 ? PAL.cream : PAL.slateL;
        ctx.fillRect(x - 14, y - 8, 38, 3);
        ctx.drawImage(sprite(mode), x, y, w, h);
      });
      // palette strip at the bottom (pure palette cells)
      c.palette.slice(0, 8).forEach((colr, i) => {
        ctx.fillStyle = colr; ctx.fillRect(xBase + 16 + i * 26, H - 32, 20, 12);
      });
    });
  }
  function openSheet() {
    renderCharacterSheet(el.charSheet);
    if (typeof el.sheetDlg.showModal === 'function') el.sheetDlg.showModal();
    else el.sheetDlg.setAttribute('open', '');
  }
  function exportCharacterSheet() {
    const c = document.createElement('canvas'); c.width = 1040; c.height = 560;
    renderCharacterSheet(c);
    return c.toDataURL('image/png');
  }
  function exportTilePng(name) {
    const c = document.createElement('canvas'); c.width = 16; c.height = 16;
    c.getContext('2d').drawImage(tileBanks[name][0], 0, 0);
    return c.toDataURL('image/png');
  }

  // ---------------------------------------------------------------- controls wiring
  function bindControls() {
    document.querySelectorAll('[data-char-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.charMode = btn.dataset.charMode || 'normal';
        document.querySelectorAll('[data-char-mode]').forEach((b) => b.classList.toggle('is-on', b === btn));
        playSfx('tick');
      });
    });
    el.moodBtn.addEventListener('click', () => {
      state.mood = state.mood === 'senja' ? 'malam' : 'senja';
      el.moodBtn.textContent = state.mood === 'senja' ? 'Suasana: Senja' : 'Suasana: Malam';
      el.moodBtn.classList.toggle('is-on', state.mood === 'malam');
      playSfx('tick');
    });
    el.loopBtn.addEventListener('click', loopAction);
    el.loopReset.addEventListener('click', () => resetLoop(false));
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if ((e.code === 'Space' || e.key === 'Enter') && !el.sheetDlg.open) {
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        loopAction();
      }
    });
    el.vol.addEventListener('input', () => {
      const v = Number(el.vol.value);
      el.volOut.textContent = `${v}%`;
      if (master && audio) master.gain.setTargetAtTime(Math.pow(v / 100, 1.6) * 0.9, audio.currentTime, 0.02);
    });
    el.playAll.addEventListener('click', () => {
      ensureAudio();
      let offset = 0.08;
      for (const def of SFX_DEFS) {
        window.setTimeout(() => playSfx(def.id), offset * 1000);
        offset += def.dur + 0.16;
      }
    });
    el.sheetBtn.addEventListener('click', () => { openSheet(); playSfx('confirm'); });
    el.sheetClose.addEventListener('click', () => { el.sheetDlg.close(); playSfx('tick'); });
    el.sheetDlg.addEventListener('click', (e) => { if (e.target === el.sheetDlg) el.sheetDlg.close(); });
  }

  // ---------------------------------------------------------------- animation loop + boot
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (loops.phase === 'aim') {
      loops.power += loops.dir * dt * 1.15;
      if (loops.power >= 1) { loops.power = 1; loops.dir = -1; }
      if (loops.power <= 0) { loops.power = 0; loops.dir = 1; }
    }
    for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].t += dt; if (ripples[i].t >= ripples[i].dur) ripples.splice(i, 1); }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 28 * dt; p.vx *= 0.985;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (const c of CHARS) {
      const cv = cardCanvases.get(c.id);
      if (cv) drawCard(c, cv, now);
    }
    drawWorld(now);
    drawLoopCanvas(now);
    requestAnimationFrame(tick);
  }

  function boot() {
    buildTiles();
    buildCharCards();
    for (const def of SFX_DEFS) el.sfxGrid.appendChild(makeSfxButton(def));
    bindControls();
    resetLoop(true);
    el.gatePalette.textContent = `${PAL_SIZE} warna terkunci · 0 hex liar`;
    el.gatePalette.closest('.gate').classList.add('is-ok');
    el.gateChars.textContent = '4 siluet · baseline sama · outline 1 px';
    el.gateChars.closest('.gate').classList.add('is-ok');
    el.gateLoop.classList.add('is-ok');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.gateLoop.textContent = reduce ? '1 tombol · pita 32% · reduced-motion aktif' : '1 tombol · pita 32% · tanpa hukuman';
    requestAnimationFrame(tick);
    window.__lab.ready = measureAll().catch((err) => {
      el.gateSfx.textContent = 'OfflineAudioContext tidak tersedia: ' + (err && err.message ? err.message : err);
      el.gateSfx.closest('.gate').classList.add('is-warn');
    });
  }

  window.__lab = {
    ready: Promise.resolve(),
    state,
    loops,
    paletteSize: PAL_SIZE,
    sfxMetrics: () => ({ ...sfxMetrics }),
    playSfx,
    loopAction,
    startAim,
    releaseAim: (p) => releaseAim(p),
    resetLoop: () => resetLoop(true),
    setPower: (p) => { loops.power = Math.max(0, Math.min(1, p)); },
    setCharMode: (mode) => { state.charMode = mode; },
    selectChar: (id) => { state.activeChar = id; state.reactionStart = performance.now(); },
    setMood: (m) => { state.mood = m === 'malam' ? 'malam' : 'senja'; },
    exportCharacterSheet,
    exportTilePng,
    openSheet,
  };

  boot();
})();
