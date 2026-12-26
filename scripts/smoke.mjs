/** Boot smoke test.
 *
 *  Typecheck and build both pass happily while a sprite generator throws at
 *  runtime, because all of the art is produced when the game boots rather
 *  than when it compiles. That class of bug reaches a player without ever
 *  touching CI unless something actually starts the thing.
 *
 *  So: serve the built game, open it in headless Chromium, wait for the
 *  first frame, and fail on any console error or uncaught exception. */

import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

// Defaults match CI. Override both on shared dev boxes so a smoke run never
// kills or queues behind someone else's preview/server on 4173/8787.
const PORT = Number(process.env.SENJA_SMOKE_PORT ?? process.env.SMOKE_PORT ?? 4173);
const ROOM_PORT = process.env.SENJA_PORT ?? '8787';
const GAME_URL = `http://localhost:${PORT}/`;
// Spawn the local Node entry points directly instead of `npx`: the npx
// wrapper is an extra shell whose child process survived kill() on Linux,
// leaving orphan preview/server processes holding stdout open. Direct Node
// children terminate cleanly in both CI and a developer terminal.
const VITE_BIN = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));
const TSX_BIN = fileURLToPath(new URL('../node_modules/tsx/dist/cli.mjs', import.meta.url));

// The room server has to be up too. Without it the client falls back to
// solo play, which is correct behaviour but means the smoke test would
// never touch the proxy — and the proxy is exactly the piece that breaks
// silently and only shows up when somebody tries to invite a friend.
const room = spawn(
  process.execPath,
  [TSX_BIN, 'src/server/index.ts'],
  {
    stdio: 'inherit',
    // Exercise the full room protocol without creating anonymous CI rows in
    // the production Supabase project.
    env: { ...process.env, SENJA_DISABLE_PERSISTENCE: '1', SENJA_PORT: ROOM_PORT },
  },
);

const preview = spawn(
  process.execPath,
  [VITE_BIN, 'preview', '--port', String(PORT), '--strictPort'],
  {
    stdio: 'inherit',
    // Vite reads SENJA_PORT when it builds the /room proxy config.
    env: { ...process.env, SENJA_PORT: ROOM_PORT },
  },
);

/** Stops one child and waits for its exit, escalating to SIGKILL after 1.5s. */
function stop(child) {
  return new Promise((resolve) => {
    if (!child || child.exitCode !== null) return resolve();
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL'); } catch { /* already gone */ }
      resolve();
    }, 1500);
    child.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
    try { child.kill('SIGTERM'); } catch { clearTimeout(timer); resolve(); }
  });
}

let browser;
let failed = false;

try {
  // Wait for the preview server to answer rather than sleeping a fixed
  // amount — CI machines vary wildly in how fast that is.
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(GAME_URL);
      if (res.ok) break;
    } catch {
      // not up yet
    }
    await sleep(500);
    if (i === 59) throw new Error('preview server never came up');
  }

  browser = await chromium.launch();
  const page = await browser.newPage();

  // Migration fixture: players from fishing v1 can already have generic
  // bait charges in localStorage. The new typed-bait inventory must preserve
  // those casts instead of silently deleting a purchase.
  await page.addInitScript(() => {
    localStorage.setItem('senja.tackle', JSON.stringify({
      rod: 1, line: 0, hook: 0, baitCasts: 7,
    }));
    // Gameplay smoke should boot as a returning player. With no saved face
    // the first-run character creator intentionally pauses world updates,
    // which would make keyboard fight checks test the creator instead.
    localStorage.setItem('senja.face', '0');
    localStorage.setItem('senja.name', 'CI Pemancing');
  });

  const problems = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(`console.error: ${msg.text()}`);
  });
  page.on('pageerror', (err) => problems.push(`uncaught: ${err.message}`));

  await page.goto(GAME_URL, { waitUntil: 'load' });

  // The boot veil is removed only after the first frame is drawn, which
  // means the atlas built and the shaders compiled.
  await page.waitForFunction(() => !document.getElementById('veil'), null, {
    timeout: 30_000,
  });

  // Let a second of frames run so per-frame work gets exercised too.
  await sleep(1000);

  // Sanity: the canvas has a real size and the world actually generated.
  const info = await page.evaluate(() => {
    const c = document.getElementById('game');
    const map = window.__map ? window.__map() : null;
    const dbg = window.__dbg ? window.__dbg() : null;
    return {
      w: c?.width ?? 0,
      h: c?.height ?? 0,
      props: map ? map.props.length : 0,
      spots: map ? map.spots.length : 0,
      net: dbg ? dbg.net : 'unknown',
      bait: dbg ? dbg.bait : null,
      gear: dbg ? dbg.gear : null,
      drag: dbg ? dbg.drag : null,
      action: dbg ? dbg.action : null,
      hookSize: dbg ? dbg.hookSize : null,
      weather: dbg ? dbg.weather : null,
      lineFeel: dbg ? dbg.lineFeel : null,
      hazardSpot: map ? map.spots.find((s) => s.id === 'tanjung') : null,
    };
  });

  if (info.w < 64 || info.h < 64) problems.push(`canvas too small: ${info.w}x${info.h}`);
  if (info.props < 100) problems.push(`world looks empty: ${info.props} props`);
  if (info.spots < 1) problems.push('no fishing spots generated');
  if (!info.bait || info.bait.id !== 'cacing' || info.bait.casts !== 7) {
    problems.push(`legacy bait migration failed: ${JSON.stringify(info.bait)}`);
  }
  if (!info.gear || info.gear.rod !== 100 || info.gear.line !== 100 || info.gear.hook !== 100) {
    problems.push(`legacy tackle condition migration failed: ${JSON.stringify(info.gear)}`);
  }
  if (!info.drag || info.drag.id !== 'seimbang') {
    problems.push(`legacy drag migration failed: ${JSON.stringify(info.drag)}`);
  }
  if (!info.action || info.action.id !== 'medium') {
    problems.push(`legacy rod action migration failed: ${JSON.stringify(info.action)}`);
  }
  if (!info.hookSize || info.hookSize.id !== 'sedang') {
    problems.push(`legacy hook size migration failed: ${JSON.stringify(info.hookSize)}`);
  }
  if (
    !info.hazardSpot
    || typeof info.hazardSpot.abrasion !== 'number'
    || typeof info.hazardSpot.cover !== 'number'
    || typeof info.hazardSpot.current !== 'number'
  ) {
    problems.push(`fishing spot hazard model missing: ${JSON.stringify(info.hazardSpot)}`);
  }
  // A direct catch uses the real landing/card callback. It should record the
  // new landing mastery fields in the journal without needing a long manual fight.
  const masteryInfo = await page.evaluate(() => {
    const start = window.__catch ? window.__catch('wader', 'biasa') : 'missing';
    const dbg = window.__dbg ? window.__dbg() : null;
    return { start, journal: dbg ? dbg.journal : null, fishing: dbg ? dbg.fishing : null };
  });
  const waderLog = masteryInfo.journal ? masteryInfo.journal.wader : null;
  if (
    !waderLog
    || waderLog.bestQuality !== 2
    || !(waderLog.cleanCount >= 1)
  ) {
    problems.push(`landing mastery journal invalid: ${JSON.stringify(masteryInfo)}`);
  }
  // Daily orders, collection milestones, and the first-day guide: the catch
  // above should have ticked "lepas_kail", paid the first-species milestone,
  // and left three order cards available for the room/day.
  const progressInfo = await page.evaluate(() => {
    const d = window.__dbg ? window.__dbg() : null;
    return d ? { guide: d.guide, orders: d.orders, milestones: d.milestones, title: d.title } : null;
  });
  if (!progressInfo || !progressInfo.guide || !progressInfo.guide.done.includes('lepas_kail')) {
    problems.push(`first-day guide did not record first catch: ${JSON.stringify(progressInfo)}`);
  }
  if (!progressInfo || !Array.isArray(progressInfo.orders) || progressInfo.orders.length !== 3) {
    problems.push(`daily orders missing: ${JSON.stringify(progressInfo && progressInfo.orders)}`);
  }
  if (!progressInfo || !Array.isArray(progressInfo.milestones) || !progressInfo.milestones.includes('spesies:1')) {
    problems.push(`first species milestone not awarded: ${JSON.stringify(progressInfo && progressInfo.milestones)}`);
  }

  // Exercise the richer reel state, not just boot. A chosen fight should
  // start with real line off the spool and expose the new landing/run state.
  const fightInfo = await page.evaluate(() => {
    const start = window.__fight ? window.__fight('wader', 'biasa') : 'missing';
    const dbg = window.__dbg ? window.__dbg() : null;
    return { start, reel: dbg ? dbg.reel : null };
  });
  if (
    !fightInfo.reel
    || !Number.isFinite(fightInfo.reel.lineOut)
    || !(fightInfo.reel.lineOut > 0)
    || fightInfo.reel.landing !== 0
    || !(fightInfo.reel.hookHold > 0)
    || typeof fightInfo.reel.pump !== 'number'
    || typeof fightInfo.reel.recovery !== 'number'
    || typeof fightInfo.reel.rodAngle !== 'number'
    || typeof fightInfo.reel.counter !== 'number'
    || typeof fightInfo.reel.phase !== 'string'
    || typeof fightInfo.reel.reserve !== 'number'
    || typeof fightInfo.reel.landingControl !== 'number'
    || typeof fightInfo.reel.feeding !== 'string'
    || typeof fightInfo.reel.hookFit !== 'number'
    || !(fightInfo.reel.hookFit > 0)
    || typeof fightInfo.reel.habitat !== 'number'
    || !Number.isFinite(fightInfo.reel.fishX)
    || !Number.isFinite(fightInfo.reel.fishY)
    || typeof fightInfo.reel.rain !== 'number'
    || typeof fightInfo.reel.waterCurrent !== 'number'
    || typeof fightInfo.reel.turbidity !== 'number'
    || typeof fightInfo.reel.castLane !== 'string'
    || typeof fightInfo.reel.escape !== 'string'
    || typeof fightInfo.reel.dragAdvice !== 'string'
    || typeof fightInfo.reel.highStick !== 'number'
    || typeof fightInfo.reel.sideLoad !== 'number'
    || typeof fightInfo.reel.nibbleClarity !== 'number'
    || typeof fightInfo.reel.weatherCue !== 'string'
  ) {
    problems.push(`advanced fight state invalid: ${JSON.stringify(fightInfo)}`);
  }

  // F is the existing drag key. During a fight it should now cycle the reel
  // preset live rather than being ignored until the fish is gone.
  const dragBefore = await page.evaluate(() => window.__dbg ? window.__dbg().drag?.id : null);
  const dragAfter = await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f' }));
    if (window.__step) window.__step(1);
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'f' }));
    return window.__dbg ? window.__dbg().drag?.id : null;
  });
  if (!dragBefore || !dragAfter || dragBefore === dragAfter) {
    problems.push(`live drag adjustment failed: ${dragBefore} -> ${dragAfter}`);
  }

  // Multiplayer reaches the room server through the /room proxy. If this
  // regresses, solo play still works and nothing else in CI would notice.
  if (!info.weather || typeof info.weather.rain !== 'number') {
    problems.push(`weather debug state missing: ${JSON.stringify(info.weather)}`);
  }
  if (
    !info.lineFeel
    || typeof info.lineFeel.tension !== 'number'
    || typeof info.lineFeel.rodAngle !== 'number'
    || typeof info.lineFeel.dragSlip !== 'number'
    || typeof info.lineFeel.highStick !== 'number'
    || typeof info.lineFeel.sideLoad !== 'number'
  ) {
    problems.push(`line feel debug state missing: ${JSON.stringify(info.lineFeel)}`);
  }
  if (info.net !== 'online') problems.push(`room socket not connected (net=${info.net})`);

  if (problems.length) {
    failed = true;
    console.error('\nSmoke test failed:');
    for (const p of problems) console.error(`  - ${p}`);
  } else {
    console.log(`\nSmoke test OK — ${info.w}x${info.h}, ${info.props} props, ${info.spots} spots.`);
  }
} catch (err) {
  failed = true;
  console.error(`\nSmoke test failed: ${err.message}`);
} finally {
  await browser?.close();
  await Promise.all([stop(preview), stop(room)]);
}

process.exit(failed ? 1 : 0);
