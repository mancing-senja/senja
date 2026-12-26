/** The buildings inside the keep.
 *
 *  The yard was a flat expanse of cobble with a wall around it, which read
 *  as a car park with battlements. What a fortress actually is, visually,
 *  is a *stack* of masses at different heights: wall, gatehouse, hall,
 *  tower. These are the two missing middle pieces.
 *
 *  Same stone language as the walls and towers throughout — ashlar courses,
 *  violet-leaning shadow, moss on the shaded side — so the hall reads as
 *  part of the fortress rather than as a cottage that wandered in. */

import { BAYER4, PixelCanvas, Rng, TRANSPARENT, valueNoise } from './canvas';
import { C } from './palette';

/** The great hall: the mass that fills the middle of the yard. */
export function makeKeepHall(seed: number): PixelCanvas {
  const rng = new Rng(seed * 5303 + 17);
  const w = 78;
  const h = 76;
  const c = new PixelCanvas(w, h);
  const roofH = 26;
  const groundY = h - 1;

  // --- walls: fitted ashlar, lit from the left
  for (let y = roofH; y <= groundY; y++) {
    for (let x = 5; x < w - 5; x++) {
      const row = ((y - roofH) / 5) | 0;
      const seam = (y - roofH) % 5 === 0 || (x + row * 3) % 9 === 0;
      const n = valueNoise(x * 0.4, y * 0.4, seed);
      let col = seam ? C.StoneShadow : n > 0.62 ? C.StoneLt : n > 0.3 ? C.Stone : C.StoneDk;
      if (x < w * 0.28 && col === C.Stone) col = C.StoneLt;
      if (x > w * 0.74 && col === C.StoneLt) col = C.Stone;
      if (x > w * 0.86) col = C.StoneDk;
      c.set(x, y, col);
    }
  }

  // Buttresses. The thing that makes a stone box read as load-bearing.
  for (const bx of [5, Math.round(w * 0.42), w - 9]) {
    for (let y = roofH + 4; y <= groundY; y++) {
      const flare = y > groundY - 8 ? 1 : 0;
      for (let i = -flare; i < 4 + flare; i++) {
        c.set(bx + i, y, i <= 0 ? C.StoneLt : i >= 3 ? C.StoneShadow : C.Stone);
      }
    }
    c.hline(bx - 1, roofH + 3, 6, C.StonePale);
  }

  // --- roof: steep and tiled, with a ridge cap
  for (let y = 0; y <= roofH; y++) {
    const t = y / roofH;
    const half = Math.round(t * (w / 2 - 2)) + 4;
    for (let x = Math.round(w / 2 - half); x <= Math.round(w / 2 + half); x++) {
      const row = (y / 3) | 0;
      const stagger = (row % 2) * 2;
      let col = row % 2 === 0 ? C.Dusk : C.Purple;
      if ((x + stagger) % 6 === 0) col = C.InkDeep;
      if (y % 3 === 0) col = C.Rose;
      if (x > w * 0.68 && col === C.Dusk) col = C.Purple;
      c.set(x, y, col);
    }
  }
  for (let x = Math.round(w / 2 - 5); x <= Math.round(w / 2 + 5); x++) c.set(x, 0, C.Rose);
  for (let x = 2; x < w - 2; x++) {
    c.set(x, roofH, C.StoneShadow);
    c.set(x, roofH + 1, C.StoneDk);
  }
  // Eaves shadow thrown down the wall.
  for (let x = 5; x < w - 5; x++) {
    for (let k = 2; k <= 4; k++) {
      if (c.get(x, roofH + k) === TRANSPARENT) continue;
      if (BAYER4[((roofH + k) & 3) * 4 + (x & 3)] / 16 < 1 - (k - 1) * 0.3) {
        c.set(x, roofH + k, C.StoneShadow);
      }
    }
  }

  // --- arched doorway, set deep into the wall
  const dx = Math.round(w * 0.5) - 8;
  const dy = groundY - 26;
  c.rect(dx - 2, dy - 2, 20, 28, C.StoneShadow);
  c.rect(dx, dy, 16, 26, C.StoneDk);
  for (let y = 0; y < 9; y++) {
    const half = Math.round(Math.sqrt(Math.max(0, 81 - (9 - y) * (9 - y))));
    for (let x = 8 - half; x <= 7 + half; x++) c.set(dx + x, dy + y, C.InkDeep);
  }
  c.rect(dx + 1, dy + 8, 14, 17, C.InkDeep);
  // Door leaves with iron banding.
  c.rect(dx + 2, dy + 9, 12, 15, C.WoodDp);
  c.vline(dx + 8, dy + 9, 15, C.InkDeep);
  for (let y = dy + 11; y < dy + 23; y += 4) c.hline(dx + 2, y, 12, C.Slate);
  c.set(dx + 6, dy + 16, C.Gold);
  c.set(dx + 10, dy + 16, C.Gold);
  for (let k = 0; k < 3; k++) {
    c.hline(dx - 3 - k, groundY - k, 22 + k * 2, k === 0 ? C.StoneLt : C.Stone);
  }

  // --- tall lancet windows either side, lit because somebody still lives here
  for (const wx of [Math.round(w * 0.22), Math.round(w * 0.74)]) {
    const wy = roofH + 12;
    c.rect(wx - 1, wy - 1, 9, 24, C.StoneShadow);
    c.rect(wx, wy, 7, 22, C.InkDeep);
    for (let y = 0; y < 5; y++) {
      const half = Math.round(Math.sqrt(Math.max(0, 16 - (4 - y) * (4 - y))));
      for (let x = 3 - half; x <= 3 + half; x++) c.set(wx + x, wy + y, C.StoneDk);
    }
    if (rng.chance(0.7)) {
      c.rect(wx + 1, wy + 6, 5, 15, C.Amber);
      c.rect(wx + 1, wy + 6, 5, 4, C.Lantern);
      c.vline(wx + 3, wy + 6, 15, C.WoodDp);
    }
  }

  // --- weathering: moss up the shaded side, and one long crack
  for (let i = 0; i < rng.int(10, 20); i++) {
    const mx = rng.int(w - 14, w - 6);
    const my = rng.int(roofH + 4, groundY);
    if (c.get(mx, my) !== TRANSPARENT) c.set(mx, my, C.Forest);
  }
  let crackX = rng.int(12, w - 14);
  for (let y = roofH + 6; y < groundY - 6; y++) {
    if (c.get(crackX, y) !== TRANSPARENT) c.set(crackX, y, C.StoneShadow);
    if (rng.chance(0.3)) crackX += rng.chance(0.5) ? 1 : -1;
  }

  c.outline(C.InkDeep, false);
  return c;
}

/** A gatehouse: two short towers with an arch and a half-dropped
 *  portcullis between them. */
export function makeGatehouse(seed: number): PixelCanvas {
  const rng = new Rng(seed * 9781 + 3);
  const w = 56;
  const h = 52;
  const c = new PixelCanvas(w, h);
  const groundY = h - 1;

  const drawTower = (x0: number): void => {
    for (let y = 6; y <= groundY; y++) {
      for (let i = 0; i < 16; i++) {
        const n = valueNoise((x0 + i) * 0.5, y * 0.5, seed);
        let col = n > 0.6 ? C.StoneLt : n > 0.3 ? C.Stone : C.StoneDk;
        if ((y - 6) % 5 === 0) col = C.StoneShadow;
        if (i === 0) col = C.StoneLt;
        if (i >= 14) col = C.StoneShadow;
        c.set(x0 + i, y, col);
      }
    }
    for (let i = 0; i < 4; i++) {
      const bx = x0 + i * 4;
      for (let y = 0; y < 6; y++) {
        for (let x = bx; x < bx + 3; x++) c.set(x, y, x < bx + 1 ? C.StoneLt : C.Stone);
      }
    }
    c.hline(x0, 6, 16, C.StonePale);
    c.hline(x0, 7, 16, C.StoneShadow);
    const sx = x0 + 7;
    for (let y = 16; y < 24; y++) c.set(sx, y, C.InkDeep);
  };

  drawTower(0);
  drawTower(w - 16);

  // The span between the towers.
  for (let y = 10; y <= groundY; y++) {
    for (let x = 16; x < w - 16; x++) {
      const n = valueNoise(x * 0.5, y * 0.5, seed + 3);
      c.set(x, y, (y - 10) % 5 === 0 ? C.StoneShadow : n > 0.55 ? C.Stone : C.StoneDk);
    }
  }

  // Archway, then the portcullis hanging half way down it.
  const aw = w - 32;
  const acx = w / 2;
  for (let y = 0; y < 12; y++) {
    const half = Math.round(Math.sqrt(Math.max(0, 144 - (12 - y) * (12 - y))) * (aw / 24));
    for (let x = acx - half; x <= acx + half; x++) c.set(x, groundY - 22 + y, C.InkDeep);
  }
  c.rect(acx - Math.round(aw / 2) + 2, groundY - 11, aw - 4, 11, C.InkDeep);
  for (let x = acx - Math.round(aw / 2) + 3; x < acx + Math.round(aw / 2) - 2; x += 3) {
    for (let y = groundY - 20; y < groundY - 12; y++) c.set(x, y, C.Slate);
  }
  for (let y = groundY - 20; y < groundY - 12; y += 3) {
    c.hline(acx - Math.round(aw / 2) + 3, y, aw - 6, C.SlateLt);
  }

  for (let i = 0; i < rng.int(6, 14); i++) {
    c.set(rng.int(1, w - 2), rng.int(groundY - 6, groundY), C.Forest);
  }

  c.outline(C.InkDeep, false);
  return c;
}

/** A milestone: a carved stone by the road with a distance on it. Small,
 *  but it is the object that tells you a road is a road and not a path
 *  somebody wore into the grass. */
export function makeMilestone(seed: number): PixelCanvas {
  const rng = new Rng(seed * 3121 + 7);
  const c = new PixelCanvas(12, 18);
  for (let y = 3; y < 18; y++) {
    const t = (y - 3) / 15;
    const half = Math.round(2.5 + t * 1.5);
    for (let x = 6 - half; x <= 6 + half; x++) {
      const nx = (x - 6) / half;
      const n = valueNoise(x * 0.8, y * 0.8, seed) - 0.5;
      const v = -nx * 0.6 + 0.3 + n * 0.5;
      c.set(x, y, v > 0.6 ? C.StoneLt : v > 0.2 ? C.Stone : C.StoneDk);
    }
  }
  // A rounded cap and two carved marks.
  c.disc(6, 4, 3, 2, C.StoneLt);
  for (let i = 0; i < 2; i++) c.hline(4, 8 + i * 3, 4, C.StoneShadow);
  if (rng.chance(0.5)) c.set(4, 15, C.Forest);
  c.outline(C.InkDeep, false);
  return c;
}

/** A cold campfire ring: stones, ash, one charred log. */
export function makeCampfire(): PixelCanvas {
  const c = new PixelCanvas(20, 14);
  // Ring of stones.
  for (let a = 0; a < 10; a++) {
    const ang = (a / 10) * Math.PI * 2;
    const x = Math.round(10 + Math.cos(ang) * 8);
    const y = Math.round(8 + Math.sin(ang) * 4.5);
    c.set(x, y, C.Stone);
    c.set(x, y - 1, C.StoneLt);
    c.set(x + 1, y, C.StoneDk);
  }
  // Ash and charcoal.
  c.disc(10, 8, 5.5, 3, C.Slate);
  c.disc(10, 8, 3.5, 2, C.InkDeep);
  // A log across it, burnt at one end.
  for (let i = 0; i < 9; i++) {
    c.set(6 + i, 8 - (i > 5 ? 1 : 0), i > 5 ? C.InkDeep : C.WoodDk);
  }
  c.outline(C.InkDeep, false);
  return c;
}

/** A transmission pylon. Reads as infrastructure at a glance, which is
 *  exactly what the walk toward the neon district needs. */
export function makePylon(seed: number): PixelCanvas {
  const rng = new Rng(seed * 1487 + 11);
  const w = 26;
  const h = 64;
  const c = new PixelCanvas(w, h);
  const cx = w >> 1;

  // Splayed lattice legs.
  for (let y = 14; y < h; y++) {
    const t = (y - 14) / (h - 14);
    const half = Math.round(2 + t * 8);
    c.set(cx - half, y, C.CyberSteel);
    c.set(cx + half, y, C.CyberSlate);
    if (y % 5 === 0) for (let x = cx - half; x <= cx + half; x++) c.set(x, y, C.CyberSlate);
    if (y % 9 === 0) {
      for (let i = 0; i <= half * 2; i++) c.set(cx - half + i, y - (i >> 1), C.InkDeep);
    }
  }
  // Cross arms.
  for (const [ay, len] of [[8, 11], [16, 9]] as const) {
    c.hline(cx - len, ay, len * 2 + 1, C.CyberSteel);
    c.hline(cx - len, ay + 1, len * 2 + 1, C.InkDeep);
    for (const ix of [cx - len, cx, cx + len]) {
      c.set(ix, ay - 1, C.Slate);
      c.set(ix, ay - 2, C.SlateLt);
    }
  }
  // Cables sagging off toward the next pylon.
  for (let x = 0; x < w; x++) {
    const sag = Math.round(Math.sin((x / w) * Math.PI) * 3);
    c.setUnder(x, 6 + sag, C.InkDeep);
  }
  if (rng.chance(0.5)) c.set(cx, 2, C.NeonMagenta);
  c.outline(C.InkDeep, false);
  return c;
}

// ================================================================ yard life
//
// The hall and gatehouse gave the keep its big masses, but the courtyard
// between them was still a flat cobble field. These generators fill it with
// the working parts of a fortress: a timber stable against the wall, the
// roofless chapel, the stair up to the wall-walk, and the small clutter of
// people who actually live here. They follow the same stone language as the
// hall: violet-leaning shadow, highlight only on the lit side, moss on the
// shaded foot, and a dark + light line wherever two planes meet.

/** A lean-to stable built against the curtain wall: ashlar back, plank roof,
 *  two timber stalls, one horse, hay and a bucket. */
export function makeStable(seed: number): PixelCanvas {
  const rng = new Rng(seed * 7717 + 19);
  const w = 72;
  const h = 62;
  const c = new PixelCanvas(w, h);
  const floorY = h - 3;

  // --- stone back wall, visible through the open top of the stalls.
  for (let y = 18; y <= floorY; y++) {
    for (let x = 7; x <= 64; x++) {
      const row = (y - 18) / 5 | 0;
      const seam = (y - 18) % 5 === 0 || (x + row * 4) % 9 === 0;
      const n = valueNoise(x * 0.4, y * 0.4, seed + 3);
      let col = seam ? C.StoneShadow : n > 0.64 ? C.Stone : n > 0.3 ? C.StoneDk : C.StoneShadow;
      // Darker inside the stalls so the horse and hay read in front of it.
      if (x > 10 && x < 64 && y > 21) {
        if (col === C.Stone) col = C.StoneDk;
        if (col === C.StoneDk && y > 34) col = C.StoneShadow;
      }
      c.set(x, y, col);
    }
  }

  // --- shed roof: narrower at the ridge, overhanging the eave.
  for (let y = 4; y <= 18; y++) {
    const t = (y - 4) / 14;
    const half = Math.round(26 + t * 9);
    for (let x = 36 - half; x <= 36 + half; x++) {
      const row = (y - 4) / 3 | 0;
      const seam = (y - 4) % 3 === 0 || (x + row * 5) % 9 === 0;
      const n = valueNoise(x * 0.45, y * 0.5, seed + 11);
      let col = seam ? C.WoodDp : row % 2 === 0 ? C.WoodDk : C.Wood;
      if (n > 0.74 && !seam) col = C.Skin;
      if (x < 22 && col === C.Wood) col = C.Skin;
      if (x > 54 && col !== C.WoodDp) col = C.WoodDk;
      c.set(x, y, col);
    }
    // Warm ridge cap.
    if (y === 4 || y === 5) {
      for (let x = 36 - half; x <= 36 + half; x++) c.set(x, y, y === 4 ? C.SunGlow : C.Skin);
    }
  }
  // Eave board and the shadow it throws onto the stalls.
  c.hline(2, 18, 69, C.WoodDk);
  c.hline(3, 19, 66, C.WoodDp);
  for (let x = 9; x <= 63; x++) {
    if (x % 3 === 0) c.set(x, 20, C.StoneShadow);
    if (x % 4 === 1) c.set(x, 21, C.StoneShadow);
  }

  // --- timber frame: posts, tie beam and a half-height front rail.
  const post = (px: number): void => {
    c.rect(px, 19, 5, floorY - 19, C.Wood);
    c.vline(px, 19, floorY - 19, C.Skin);
    c.vline(px + 1, 19, floorY - 19, C.Wood);
    c.vline(px + 3, 19, floorY - 19, C.WoodDk);
    c.vline(px + 4, 19, floorY - 19, C.WoodDp);
    // Stone plinth at the foot.
    c.rect(px - 1, floorY - 3, 7, 4, C.StoneDk);
    c.hline(px - 1, floorY - 3, 7, C.StoneLt);
    c.rect(px, floorY, 5, 1, C.StoneShadow);
    if (rng.chance(0.6)) c.set(px + rng.int(0, 4), floorY, C.Forest);
  };
  post(3);
  post(33);
  post(64);
  // Tie beam across the stalls.
  c.rect(5, 35, 62, 4, C.WoodDk);
  c.hline(5, 35, 62, C.Skin);
  c.hline(5, 36, 62, C.Wood);
  c.hline(5, 38, 62, C.WoodDp);
  for (const bx of [18, 48]) {
    c.rect(bx, 35, 2, 4, C.WoodDp);
    c.set(bx, 39, C.WoodDp);
  }

  // --- horse in the left stall, facing the yard.
  // Barrel and rump.
  c.disc(18, 47, 9, 7, C.Wood);
  c.disc(18, 45, 7, 4, C.Skin);
  c.disc(16, 41, 6, 3, C.Wood);
  for (let y = 47; y <= 54; y++) for (let x = 10; x <= 26; x++) {
    const n = valueNoise(x * 0.5, y * 0.5, seed + 23);
    if (n > 0.7 && c.get(x, y) === C.Wood) c.set(x, y, C.Skin);
    if (n < 0.28 && y > 49) c.set(x, y, C.WoodDk);
  }
  // Legs and hooves.
  for (const lx of [12, 16, 22, 26]) {
    c.rect(lx, 53, 3, 5, lx < 19 ? C.WoodDk : C.Wood);
    c.vline(lx, 53, 5, C.WoodDk);
    c.hline(lx, 58, 3, C.InkDeep);
  }
  // Neck, head and ears.
  for (let y = 25; y <= 43; y++) {
    const t = (y - 25) / 18;
    const x0 = Math.round(24 + t * 1.5);
    const x1 = Math.round(29 + t * 3);
    for (let x = x0; x <= x1; x++) c.set(x, y, x >= x1 - 1 ? C.WoodDk : C.Wood);
  }
  c.disc(29, 29, 4.5, 4, C.Wood);
  c.rect(30, 30, 4, 4, C.Wood);       // muzzle
  c.rect(32, 31, 2, 3, C.Skin);       // soft nose
  c.set(33, 33, C.WoodDp);            // nostril
  // Ears.
  c.set(25, 24, C.Wood); c.set(25, 23, C.Wood); c.set(25, 22, C.WoodDk);
  c.set(28, 23, C.Wood); c.set(28, 22, C.Wood); c.set(28, 21, C.WoodDk);
  // White blaze, eye, forelock and mane.
  c.vline(29, 25, 5, C.Pale);
  c.set(27, 27, C.InkDeep);
  c.set(27, 26, C.Pale);
  c.set(26, 24, C.WoodDp); c.set(27, 25, C.WoodDp); c.set(29, 24, C.WoodDp);
  for (let y = 26; y <= 40; y += 2) {
    const mx = Math.round(23 + ((y - 26) / 14) * 2);
    c.set(mx, y, C.WoodDp);
    c.set(mx - 1, y + 1, C.InkDeep);
  }
  // Tail.
  for (let k = 0; k < 8; k++) {
    c.set(9 - (k > 4 ? 1 : 0), 44 + k, k % 2 === 0 ? C.WoodDp : C.InkDeep);
  }
  // Halter.
  c.hline(30, 31, 4, C.BannerBlue);
  c.set(27, 31, C.SlateLt);
  c.line(27, 31, 25, 36, C.BannerBlue);

  // --- right stall: hay mound and a pail.
  for (let y = 45; y <= floorY; y++) {
    for (let x = 40; x <= 59; x++) {
      const nx = (x - 49.5) / 10;
      const ny = (floorY - y) / 9;
      if (nx * nx + ny * ny > 1.05) continue;
      const n = valueNoise(x * 0.55, y * 0.4, seed + 31);
      const col = n > 0.68 ? C.SunGlow : n > 0.38 ? C.Amber : C.Wood;
      c.set(x, y, col);
    }
  }
  // Straw hanging over the front.
  for (let i = 0; i < 16; i++) {
    const sx = 40 + rng.int(0, 19);
    const sy = floorY - rng.int(0, 3);
    c.vline(sx, sy, rng.int(1, 3), rng.chance(0.5) ? C.SunGlow : C.WoodDk);
  }
  // Pail: staves, hoop and water.
  c.rect(58, 48, 7, 10, C.WoodDk);
  c.vline(58, 48, 10, C.Wood);
  c.vline(64, 48, 10, C.WoodDp);
  c.hline(58, 49, 7, C.SlateLt);
  c.hline(58, 55, 7, C.Slate);
  c.hline(59, 47, 5, C.WaterSh);
  c.set(60, 46, C.Skin); c.set(62, 46, C.Skin);
  c.set(61, 46, C.Wood); c.set(61, 45, C.Wood);

  // --- straw and grit on the floor.
  for (let i = 0; i < 20; i++) {
    const sx = rng.int(7, 64);
    const sy = rng.int(floorY - 1, floorY + 1);
    if (c.get(sx, sy) === TRANSPARENT) c.set(sx, sy, rng.chance(0.6) ? C.WoodDk : C.Amber);
  }
  // Moss preferring the shaded right post and the foot of the back wall.
  for (let i = 0; i < 9; i++) {
    const mx = rng.int(54, 67);
    const my = rng.int(floorY - 2, floorY + 1);
    if (c.get(mx, my) !== TRANSPARENT) c.set(mx, my, rng.chance(0.5) ? C.Forest : C.GrassDk);
  }

  c.outline(C.InkDeep, false);
  return c;
}

/** The ruined chapel: a gable end still half standing, a rose window with
 *  a bite knocked out of it, a broken lancet and rubble at the foot. */
export function makeChapelRuin(seed: number): PixelCanvas {
  const rng = new Rng(seed * 4127 + 7);
  const w = 72;
  const h = 84;
  const c = new PixelCanvas(w, h);
  const groundY = h - 6;
  const x0 = 7;
  const x1 = 64;
  const peakX = 27;
  const peakY = 7;

  // The left gable slope survives almost intact. The right slope breaks off
  // past the rose window into coarse torn steps: a roofline that is mostly
  // straight is what tells the eye "ruined chapel" instead of "jagged rock".
  const topAt = (x: number): number => {
    if (x <= peakX) return Math.round((peakY + (peakX - x) * 0.92) / 2) * 2;
    if (x <= 50) return Math.round((peakY + (x - peakX) * 1.0) / 2) * 2;
    const step = Math.floor((x - 50) / 4);
    const chip = ((x * 5 + seed) % 7 === 0) ? 2 : 0;
    return 31 + step * 2 + chip;
  };
  const inWall = (x: number, y: number): boolean =>
    x >= x0 && x <= x1 && y >= topAt(x) && y < groundY;

  // --- wall body, five stone values with violet-leaning seams.
  for (let x = x0; x <= x1; x++) {
    const top = topAt(x);
    for (let y = top; y < groundY; y++) {
      const row = (y / 5) | 0;
      const seam = y % 5 === 0 || (x + row * 5) % 10 === 0;
      const n = valueNoise(x * 0.38, y * 0.38, seed + 3);
      const lit = x < 21 ? 0.26 : x > 52 ? -0.24 : 0;
      let col: number;
      if (seam) col = C.StoneShadow;
      else if (n + lit > 0.72) col = C.StoneLt;
      else if (n + lit > 0.43) col = C.Stone;
      else if (n + lit > 0.22) col = C.StoneDk;
      else col = C.StoneShadow;
      c.set(x, y, col);
    }
    // Catch light on the broken top edge.
    c.set(x, top, C.StonePale);
    if (top + 1 < groundY) c.set(x, top + 1, C.StoneLt);
    // Dark lip on the broken right edge.
    if (x === x1) for (let y = top; y < groundY; y++) c.set(x, y, C.StoneShadow);
  }
  // A couple of missing blocks bitten out of the gable shoulder.
  for (const [nx, nw, nd] of [[45, 4, 4], [53, 3, 3]] as const) {
    for (let x = nx; x < nx + nw; x++) {
      for (let y = topAt(x); y < topAt(x) + nd; y++) c.set(x, y, TRANSPARENT);
    }
  }

  // --- buttress on the left, carrying the wall that still stands.
  for (let y = 27; y < groundY; y++) {
    for (let x = 3; x <= 10; x++) {
      const seam = (y - 27) % 5 === 0;
      let col = seam ? C.StoneShadow : x <= 5 ? C.StoneLt : x <= 7 ? C.Stone : x <= 9 ? C.StoneDk : C.StoneShadow;
      if (y === 27 || y === 28) col = y === 27 ? C.StonePale : C.StoneLt;
      c.set(x, y, col);
    }
  }
  for (let k = 0; k < 4; k++) {
    c.hline(3 + k, 25 + k, 8 - k, k === 0 ? C.StonePale : C.StoneLt);
    c.set(10 - k, 25 + k, C.StoneShadow);
  }

  // --- rose window, set high in the gable. Dark leaded glass inside a
  // stone ring; a wedge in the upper right is simply gone (sky shows through).
  const rx = 30;
  const ry = 24;
  const rOuter = 12;
  for (let y = ry - 18; y <= ry + 18; y++) {
    for (let x = rx - 18; x <= rx + 18; x++) {
      if (!inWall(x, y)) continue;
      const dx = x - rx;
      const dy = y - ry;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // The missing wedge: wall and tracery are torn out to the sky.
      if (r < 15.5 && ang > -1.2 && ang < -0.3) {
        const edge = 13.4 - Math.abs(ang + 0.75) * 1.6 + (valueNoise(x * 0.5, y * 0.5, seed + 17) - 0.5) * 2.2;
        if (r < edge) c.set(x, y, TRANSPARENT);
        continue;
      }
      if (r > rOuter) continue;
      if (r > rOuter - 2.5) {
        // Outer stone ring, lit on the upper-left, falling to stone shadow.
        const light = dx + dy;
        c.set(x, y, light < -5 ? C.StonePale : light < 1 ? C.StoneLt : light < 7 ? C.Stone : C.StoneShadow);
        continue;
      }
      // Tracery: eight spokes, an inner ring and the hub.
      const spoke = Math.abs(((ang + Math.PI * 2 + Math.PI / 8) % (Math.PI / 4)) - Math.PI / 8) < 0.08;
      const innerRing = r > 5.2 && r < 6.5;
      const hub = r < 2.5;
      if (hub) {
        c.set(x, y, dx < 0 ? C.StoneLt : C.StoneDk);
      } else if (spoke || innerRing) {
        c.set(x, y, dx < 0 ? C.StoneLt : C.StoneDk);
      } else {
        // Leaded glass panes: mostly deep blue, a few surviving coloured
        // fragments so the window still reads as glass rather than a hole.
        const pane = Math.floor(((ang + Math.PI) / (Math.PI / 4)) + r / 4.5);
        const fleck = (x * 3 + y * 5 + pane * 7 + seed) % 17;
        let col: number = fleck < 2 ? C.WaterDp : C.Ink;
        if (fleck === 3) col = C.WaterSh;
        else if (fleck === 6) col = C.Rose;
        else if (fleck === 10) col = C.Dusk;
        c.set(x, y, col);
      }
    }
  }
  // Stone sill under the rose window.
  c.hline(rx - 13, ry + 13, 26, C.StoneShadow);
  c.hline(rx - 12, ry + 14, 24, C.StoneLt);
  c.hline(rx - 11, ry + 15, 22, C.StoneShadow);

  // --- broken lancet window in the left wall, still holding dark glass.
  for (let y = 47; y <= 67; y++) {
    const half = y < 51 ? Math.max(0, y - 46) : 2;
    for (let x = 16 - half; x <= 16 + half; x++) {
      if (y === 47 || x === 16 - half) c.set(x, y, C.StoneLt);
      else if (x === 16 + half) c.set(x, y, C.StoneShadow);
      else if (y > 62) c.set(x, y, C.WaterSh);
      else c.set(x, y, C.InkDeep);
    }
  }
  c.hline(13, 68, 7, C.StonePale);
  c.hline(14, 69, 7, C.StoneShadow);

  // --- a fracture running from the torn shoulder toward the base.
  let fx = 48;
  for (let y = 39; y < groundY - 12; y++) {
    if ((y & 1) === 0) c.set(fx, y, C.StoneShadow);
    if (rng.chance(0.26)) fx += rng.chance(0.5) ? 1 : -1;
  }

  // --- moss on the shaded side and along the footing, not uniformly.
  for (let i = 0; i < 28; i++) {
    const mx = rng.int(33, x1);
    const my = rng.int(groundY - 24, groundY - 1);
    if (!inWall(mx, my)) continue;
    c.set(mx, my, rng.chance(0.45) ? C.Forest : rng.chance(0.5) ? C.ForestDp : C.GrassDk);
    if (rng.chance(0.35) && inWall(mx + 1, my)) c.set(mx + 1, my, C.GrassDk);
  }
  // Ivy climbing the buttress.
  for (let y = groundY - 1; y > 44; y--) {
    const ix = 5 + Math.round(Math.sin(y * 0.45) * 1.6);
    c.set(ix, y, y % 3 === 0 ? C.Forest : C.ForestDp);
    if (y % 4 === 0) c.set(ix + 1, y, C.GrassDk);
  }

  // --- fallen blocks around the foot.
  const rubble: Array<[number, number, number, number]> = [
    [8, groundY - 5, 9, 5], [19, groundY - 3, 6, 4], [43, groundY - 4, 8, 5],
    [53, groundY - 6, 10, 6], [64, groundY - 3, 6, 4],
  ];
  for (const [bx, by, bw, bh] of rubble) {
    c.rect(bx, by, bw, bh, C.Stone);
    c.hline(bx, by, bw, C.StonePale);
    c.vline(bx, by, bh, C.StoneLt);
    c.hline(bx, by + bh - 1, bw, C.StoneShadow);
    c.vline(bx + bw - 1, by, bh, C.StoneDk);
    if (rng.chance(0.6)) c.set(bx + rng.int(1, bw - 2), by, C.Forest);
  }
  for (let i = 0; i < 14; i++) {
    const gx = rng.int(6, 68);
    const gy = groundY + rng.int(0, 3);
    c.set(gx, gy, rng.chance(0.5) ? C.GrassDk : C.Forest);
  }

  c.outline(C.InkDeep, false);
  return c;
}

/** A flight of stone stairs up to the wall-walk, flanked by ashlar
 *  banisters and capped by a crenellated landing. */
export function makeWallStairs(seed: number): PixelCanvas {
  const rng = new Rng(seed * 2333 + 5);
  const w = 48;
  const h = 70;
  const c = new PixelCanvas(w, h);
  const cx = 24;
  const topY = 18;
  const botY = h - 4;

  // --- sloped banisters on both sides of the stair.
  for (let y = topY; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const outer = Math.round(8 + t * 15);
    // Left banister.
    for (let k = 0; k < 5; k++) {
      const x = cx - outer + k;
      const seam = (y % 5 === 0) || ((y / 5 | 0) % 2 === 0 && k === 2);
      let col = seam ? C.StoneShadow : k === 0 ? C.StoneLt : k <= 2 ? C.Stone : k === 3 ? C.StoneDk : C.StoneShadow;
      if (y === topY) col = k === 0 ? C.StonePale : C.StoneLt;
      c.set(x, y, col);
    }
    // Right banister.
    for (let k = 0; k < 5; k++) {
      const x = cx + outer - k;
      const seam = (y % 5 === 0) || ((y / 5 | 0) % 2 === 0 && k === 2);
      let col = seam ? C.StoneShadow : k === 4 ? C.StoneLt : k >= 2 ? C.Stone : k === 1 ? C.StoneDk : C.StoneShadow;
      if (y === topY) col = k === 4 ? C.StonePale : C.StoneLt;
      c.set(x, y, col);
    }
  }

  // --- the steps: each tread catches light, each riser falls into shade.
  const steps = 12;
  for (let i = 0; i < steps; i++) {
    const y0 = topY + i * 4;
    const half = 4 + Math.round((i / (steps - 1)) * 11);
    for (let x = cx - half; x <= cx + half; x++) {
      c.set(x, y0, C.StonePale);
      c.set(x, y0 + 1, i % 3 === 0 ? C.Stone : C.StoneLt);
      c.set(x, y0 + 2, C.StoneDk);
      c.set(x, y0 + 3, C.StoneShadow);
      // Worn dip in the middle of every few treads.
      if ((x + i * 3) % 9 === 0) c.set(x, y0 + 2, C.Stone);
    }
    // Dark reveal between stair and banister.
    c.set(cx - half - 1, y0 + 1, C.StoneShadow);
    c.set(cx + half + 1, y0 + 2, C.StoneShadow);
  }

  // --- landing and crenellated parapet at the top.
  for (let y = 8; y < topY + 2; y++) {
    for (let x = 10; x <= 38; x++) {
      const seam = y % 5 === 0 || (x + (y / 5 | 0) * 4) % 8 === 0;
      let col = seam ? C.StoneShadow : x < 15 ? C.StoneLt : x > 33 ? C.StoneDk : C.Stone;
      c.set(x, y, col);
    }
  }
  for (const [mx0, mx1] of [[10, 15], [20, 28], [33, 38]] as const) {
    c.rect(mx0, 3, mx1 - mx0 + 1, 6, C.Stone);
    c.hline(mx0, 3, mx1 - mx0 + 1, C.StonePale);
    c.hline(mx0, 4, mx1 - mx0 + 1, C.StoneLt);
    c.vline(mx0, 3, 6, C.StoneLt);
    c.vline(mx1, 4, 5, C.StoneDk);
    c.hline(mx0, 8, mx1 - mx0 + 1, C.StoneShadow);
  }
  // A slit window in the landing wall.
  c.rect(23, 10, 2, 5, C.InkDeep);
  c.vline(22, 9, 7, C.StoneLt);
  c.vline(25, 10, 5, C.StoneShadow);

  // --- moss on the shaded right banister and in the stair joints.
  for (let i = 0; i < 14; i++) {
    const my = rng.int(topY + 8, botY);
    const t = (my - topY) / (botY - topY);
    const outer = Math.round(8 + t * 15);
    const mx = cx + outer - rng.int(0, 2);
    if (c.get(mx, my) !== TRANSPARENT) c.set(mx, my, rng.chance(0.5) ? C.Forest : C.GrassDk);
  }
  for (let i = 0; i < 5; i++) {
    const my = topY + rng.int(1, steps - 1) * 4 + 3;
    c.set(cx + rng.int(-5, 5), my, C.ForestDp);
  }
  // Small weeds at the foot.
  for (let i = 0; i < 6; i++) {
    const gx = cx - 22 + rng.int(0, 44);
    c.set(gx, botY + rng.int(0, 2), rng.chance(0.5) ? C.GrassDk : C.Forest);
  }

  c.outline(C.InkDeep, false);
  return c;
}

/** A stacked woodpile with a chopping stump and an axe buried in it. */
export function makeFirewood(seed: number): PixelCanvas {
  const rng = new Rng(seed * 8123 + 7);
  const c = new PixelCanvas(40, 27);

  // --- log ends, stacked pyramid-wise. Each end has a dark bark rim, one
  // lighter face ring and a dark heart; the highlight is a crescent on the
  // upper-left only, so the stack reads as rounds of wood and not boulders.
  const log = (lx: number, ly: number, r: number): void => {
    for (let y = Math.floor(ly - r); y <= Math.ceil(ly + r); y++) {
      for (let x = Math.floor(lx - r); x <= Math.ceil(lx + r); x++) {
        const dx = x - lx;
        const dy = y - ly;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let col: number;
        if (d > r - 1.05) {
          col = dx + dy < -0.3 ? C.WoodDk : C.WoodDp;          // bark rim
        } else if (d > r - 2.0) {
          col = dx + dy < -0.6 ? C.Wood : C.WoodDk;            // shadowed cut edge
        } else if (d > 1.2) {
          col = dx + dy < -0.7 ? C.Skin : dx + dy > 1.2 ? C.WoodDk : C.Wood;
        } else {
          col = C.WoodDk;                                       // heart
        }
        c.set(x, y, col);
      }
    }
    // One small crack from the heart toward the bark.
    c.set(Math.round(lx + r * 0.42), Math.round(ly + r * 0.2), C.WoodDp);
  };
  log(5.0, 20.5, 4.2);
  log(12.8, 20.5, 4.2);
  log(20.6, 20.5, 4.2);
  log(8.9, 13.6, 4.2);
  log(16.7, 13.6, 4.2);
  log(12.8, 7.0, 4.2);

  // --- chopping stump on the right.
  const sx = 31.5;
  for (let y = 12; y <= 25; y++) {
    const half = 4 + Math.round((y - 12) / 13);
    for (let x = Math.round(sx - half); x <= Math.round(sx + half); x++) {
      const col = x < sx - half + 2 ? C.WoodDk : x > sx + half - 2 ? C.WoodDp : (y % 3 === 0 ? C.WoodDk : C.Wood);
      c.set(x, y, col);
    }
  }
  // Cut face on top, with growth rings.
  c.disc(sx, 12, 5.5, 2.6, C.Skin);
  c.disc(sx, 12, 4.2, 1.7, C.SunGlow);
  c.disc(sx, 12, 2.5, 0.9, C.Skin);
  c.set(sx - 1, 12, C.WoodDk); c.set(sx + 1, 12, C.WoodDk);
  // Bark roots.
  c.set(sx - 5, 25, C.WoodDp); c.set(sx + 5, 25, C.WoodDk);
  // Axe: handle slanting out of the cut, head catching the light.
  for (let k = 0; k < 9; k++) {
    c.set(Math.round(sx - 1 + (k >> 1)), 11 - k, k < 5 ? C.Skin : C.Wood);
    c.set(Math.round(sx + (k >> 1)), 11 - k, C.WoodDp);
  }
  const hx = Math.round(sx);
  c.rect(hx + 1, 1, 5, 4, C.Slate);
  c.hline(hx + 1, 1, 5, C.StonePale);
  c.vline(hx + 5, 1, 4, C.SlateLt);
  c.rect(hx, 2, 2, 3, C.SlateLt);
  c.set(hx + 3, 4, C.CyberVoid);

  // --- chips and straw around the foot.
  for (let i = 0; i < 12; i++) {
    const cx = rng.int(1, 38);
    const cy = rng.int(24, 26);
    if (c.get(cx, cy) === TRANSPARENT) c.set(cx, cy, rng.chance(0.5) ? C.Wood : C.Amber);
  }
  for (let i = 0; i < 4; i++) c.set(rng.int(2, 22), 26, C.SunGlow);

  c.outline(C.InkDeep, false);
  return c;
}

/** A two-wheeled handcart, one wheel cracked and the other gone, resting on
 *  its shaft and a propping stone. */
export function makeCart(seed: number): PixelCanvas {
  const rng = new Rng(seed * 6101 + 11);
  const c = new PixelCanvas(42, 31);
  const groundY = 29;

  // --- cart bed, tilted down toward the broken corner (right).
  const topAt = (x: number): number => Math.round(10 + (x - 8) * 0.14);
  const bedH = 6;
  for (let x = 8; x <= 32; x++) {
    const ty = topAt(x);
    for (let k = 0; k < bedH; k++) {
      const y = ty + k;
      const seam = k === 0 || (x % 6 === 0);
      let col = seam ? C.WoodDp : (x + k) % 5 === 0 ? C.WoodDk : C.Wood;
      if (k === 1 && x < 25) col = C.Skin;
      if (x > 26) col = col === C.Wood ? C.WoodDk : col;
      c.set(x, y, col);
    }
    // Side boards below the bed, darker than the top planks.
    for (let k = 0; k < 5; k++) {
      const y = ty + bedH + k;
      const seam = k === 4 || (x + (k >> 1)) % 7 === 0;
      const col = seam ? C.WoodDp : k === 0 ? C.Wood : k < 3 ? C.WoodDk : C.WoodDp;
      c.set(x, y, col);
    }
  }
  // Top rail catch-light, only on the lit half.
  for (let x = 9; x <= 22; x++) c.set(x, topAt(x), C.SunGlow);
  // A broken slat sticking up at the far corner.
  for (let k = 0; k < 5; k++) c.set(31 + (k >> 1), topAt(31) - k, k === 4 ? C.Skin : C.WoodDk);
  // Hay peeking modestly over the left side: mostly straw-brown so it does
  // not swallow the cart silhouette as one bright loaf.
  for (let x = 12; x <= 17; x++) {
    for (let k = 1; k < 3; k++) {
      const y = topAt(x) - k;
      if (x - 12 + (k - 1) > 4) continue;
      const n = valueNoise(x * 0.6, y * 0.6, seed + 5);
      c.set(x, y, n > 0.62 ? C.Amber : n > 0.3 ? C.Wood : C.WoodDk);
    }
  }
  c.set(11, topAt(11) - 1, C.Amber);
  c.set(14, topAt(14) - 2, C.SunGlow);
  c.set(18, topAt(18) - 1, C.WoodDk);

  // --- intact wheel on the near side.
  const wx = 11;
  const wy = 20;
  c.disc(wx, wy, 7.5, 7.5, C.WoodDp);
  c.disc(wx, wy, 6.4, 6.4, C.WoodDk);
  c.disc(wx, wy, 5.2, 5.2, TRANSPARENT);
  // Spokes.
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2 + 0.2;
    c.line(wx, wy, wx + Math.round(Math.cos(ang) * 5), wy + Math.round(Math.sin(ang) * 5), a % 2 === 0 ? C.Wood : C.Skin);
  }
  c.disc(wx, wy, 2.2, 2.2, C.Stone);
  c.disc(wx, wy, 1.2, 1.2, C.StonePale);
  c.set(wx - 2, wy - 3, C.Skin);
  // Iron tire segments, with a missing bite out of the lower rim.
  for (let a = 0; a < 26; a++) {
    if (a > 7 && a < 12) continue;
    const ang = (a / 26) * Math.PI * 2;
    c.set(Math.round(wx + Math.cos(ang) * 7.2), Math.round(wy + Math.sin(ang) * 7.2), C.Slate);
  }

  // --- the far wheel is gone: a broken rim arc lies in the dust.
  for (let a = 0; a < 11; a++) {
    const ang = Math.PI * (0.05 + (a / 11) * 0.82);
    const bx = Math.round(34 + Math.cos(ang) * 5);
    const by = Math.round(25.5 - Math.sin(ang) * 3.4);
    c.set(bx, by, a % 3 === 0 ? C.Slate : C.WoodDk);
    c.set(bx, by + 1, C.Wood);
  }
  // Propping stone under the broken corner.
  c.rect(26, 22, 6, 5, C.Stone);
  c.hline(26, 22, 6, C.StonePale);
  c.vline(31, 23, 4, C.StoneShadow);
  c.hline(26, 26, 6, C.StoneShadow);

  // --- shaft planted in the ground, one snapped short.
  c.line(31, 15, 39, groundY, C.WoodDk);
  c.line(31, 14, 39, groundY - 1, C.Wood);
  c.line(32, 14, 39, groundY - 2, C.Skin);
  c.line(33, 16, 37, 22, C.WoodDk);
  c.set(39, groundY, C.WoodDp);
  c.set(40, groundY, C.WoodDk);

  // --- dust, chips and a little moss at the wheel.
  for (let i = 0; i < 10; i++) {
    const cx = rng.int(2, 40);
    const cy = rng.int(groundY - 1, groundY + 1);
    if (c.get(cx, cy) === TRANSPARENT) c.set(cx, cy, rng.chance(0.5) ? C.WoodDk : C.Amber);
  }
  for (let i = 0; i < 3; i++) c.set(rng.int(4, 8), groundY - i, C.Forest);

  c.outline(C.InkDeep, false);
  return c;
}
