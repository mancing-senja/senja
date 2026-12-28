#!/usr/bin/env node
/* Playwright check + evidence exporter for Pixel Skill Lab 02 (Dermaga Senja).
 * Run: node tools/skill-lab-check.mjs
 * Local Node static server only; no external network, no runtime asset files.
 */
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const LAB = join(ROOT, 'labs', 'pixel-skill-lab');
const SHOTS = process.env.LAB_SHOTS_DIR || join(LAB, 'screenshots');
const EXPORTS = join(LAB, 'exports');
if (!existsSync(join(LAB, 'index.html'))) {
  console.error('Lab not found at', LAB);
  process.exit(2);
}
for (const dir of [SHOTS, join(SHOTS, 'tiles'), EXPORTS, join(EXPORTS, 'tiles'), join(EXPORTS, 'wav')]) await mkdir(dir, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml',
};
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/') rel = '/index.html';
    const file = resolve(join(LAB, rel));
    if (!file.startsWith(LAB) || !existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  } catch (err) {
    res.writeHead(500); res.end(String(err));
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const LAB_URL = 'http://127.0.0.1:' + server.address().port + '/';

let failures = 0;
let passes = 0;
function check(name, ok, detail = '') {
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (!ok && detail ? '  (' + detail + ')' : ''));
  if (ok) passes++; else failures++;
}
const saveDataUrl = async (file, dataUrl) => {
  const idx = dataUrl.indexOf(',');
  await writeFile(file, Buffer.from(dataUrl.slice(idx + 1), 'base64'));
};
const waitReady = (page) => page.waitForFunction(() => window.__lab && window.__lab.ready === true, null, { timeout: 45000 });
const waitMode = (page, mode, timeout = 6000) => page.waitForFunction((m) => window.__lab.game.mode === m, mode, { timeout });
const watchErrors = (page, arr) => {
  page.on('pageerror', (e) => arr.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') arr.push('console: ' + m.text()); });
};

let browser;
try {
  browser = await chromium.launch();

  // ============================================================ desktop
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const page = await desktop.newPage();
  const problems = [];
  watchErrors(page, problems);
  await page.goto(LAB_URL, { waitUntil: 'domcontentloaded' });
  await waitReady(page);
  await page.waitForTimeout(450);

  check('lab loads with zero page or console errors', problems.length === 0, problems.join(' | '));

  const basics = await page.evaluate(() => {
    const nonEmpty = (cv) => {
      const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
      let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
      return n;
    };
    const world = document.getElementById('world-canvas');
    const d = world.getContext('2d').getImageData(0, 0, world.width, world.height).data;
    let opaque = 0;
    const hist = new Set();
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] >= 128) { opaque++; hist.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]); }
    return {
      cards: document.querySelectorAll('.char-card').length,
      cardPixels: [...document.querySelectorAll('.char-card canvas')].map(nonEmpty),
      sfxButtons: document.querySelectorAll('.sfx-btn').length,
      paletteSize: window.__lab.paletteSize,
      worldColors: window.__lab.state.worldColors,
      worldFilled: { opaque, colors: hist.size },
      gates: window.__lab.gates(),
      allGatesOk: Object.values(window.__lab.gates()).every((g) => g.ok),
    };
  });
  check('four character cards render non-empty pixel canvases', basics.cards === 4 && basics.cardPixels.every((n) => n > 400), JSON.stringify(basics.cardPixels));
  check('ten SFX buttons are present', basics.sfxButtons === 10, String(basics.sfxButtons));
  check('locked palette has 39 colours', basics.paletteSize === 39, String(basics.paletteSize));
  check('world canvas is full and palette-locked (<= 39 colours)', basics.worldFilled.opaque > 140000 && basics.worldColors <= 39 && basics.worldColors >= 12, JSON.stringify(basics.worldFilled) + ' colors=' + basics.worldColors);
  check('all eight live gates pass', basics.allGatesOk, JSON.stringify(basics.gates));

  const lightDusk = await page.evaluate(() => ({ stats: window.__lab.lightStats(), lamp: window.__lab.getLightAt(16, 9), far: window.__lab.getLightAt(1, 4) }));
  const luma = (a) => 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  check('computed lantern light is measurably brighter and warmer than ambient', lightDusk.stats.lampGainPct >= 15 && lightDusk.stats.warmRatio >= 1.05 && luma(lightDusk.lamp) > luma(lightDusk.far), JSON.stringify(lightDusk));
  await page.locator('#world-canvas').screenshot({ path: join(SHOTS, 'world-senja.png') });
  await page.click('#mood-btn');
  await page.waitForTimeout(280);
  const lightNight = await page.evaluate(() => ({ mood: window.__lab.state.mood, stats: window.__lab.lightStats(), pressed: document.getElementById('mood-btn').getAttribute('aria-pressed') }));
  check('mood toggle recomputes night ambient and keeps lamp pools', lightNight.mood === 'malam' && lightNight.pressed === 'true' && lightNight.stats.ambient[0] < lightDusk.stats.ambient[0] - 0.2 && lightNight.stats.lampGainPct > 80, JSON.stringify(lightNight));
  await page.locator('#world-canvas').screenshot({ path: join(SHOTS, 'world-malam.png') });
  await page.click('#mood-btn');
  await page.waitForTimeout(220);

  await page.click('[data-char-mode="silhouette"]');
  check('silhouette QA mode toggles on', await page.evaluate(() => window.__lab.state.charMode === 'silhouette'));
  await page.click('[data-char-mode="normal"]');
  await page.click('.char-card[data-char="tomo"]');
  check('clicking a card selects the world character', await page.evaluate(() => window.__lab.state.activeChar === 'tomo'));
  await page.click('.char-card[data-char="awan"]');
  const walkAudits = await page.evaluate(() => [...document.querySelectorAll('.char-card')].map((c) => ({ id: c.dataset.char, ...window.__lab.walkAudit(c.dataset.char) })));
  check('all four actors hold 16-frame walk baseline with no duplicate poses', walkAudits.every((w) => w.ok && w.cells === 16 && w.base === 31), JSON.stringify(walkAudits));

  await page.click('#sheet-btn');
  const sheetOpen = await page.evaluate(() => {
    const dlg = document.getElementById('sheet-dialog');
    const c = document.getElementById('walk-sheet');
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
    return { open: dlg.open, walkPixels: n };
  });
  check('character sheet dialog opens with a painted walk sheet', sheetOpen.open && sheetOpen.walkPixels > 1200, JSON.stringify(sheetOpen));
  await page.waitForTimeout(120);
  await page.locator('#sheet-dialog').screenshot({ path: join(SHOTS, 'sheet-dialog.png'), timeout: 15000 });
  await page.click('#sheet-close');

  await page.evaluate(() => { window.__lab.resetGame(true); window.__lab.teleportToSpot(0); });
  const x0 = await page.evaluate(() => window.__lab.game.player.x);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowRight');
  const x1 = await page.evaluate(() => ({ x: window.__lab.game.player.x, dir: window.__lab.game.player.dir }));
  check('keyboard ArrowRight walks the actor on the dock', x1.x > x0 + 6 && x1.dir === 'right', JSON.stringify({ x0, x1 }));
  const x1b = x1.x;
  await page.locator('.dbtn[data-move="left"]').dispatchEvent('pointerdown', { pointerId: 1, pointerType: 'mouse', button: 0 });
  await page.waitForTimeout(500);
  await page.locator('.dbtn[data-move="left"]').dispatchEvent('pointerup', { pointerId: 1, pointerType: 'mouse', button: 0 });
  const x2 = await page.evaluate(() => window.__lab.game.player.x);
  check('D-pad hold walks the actor left', x2 < x1b - 5, JSON.stringify({ x1b, x2 }));

  // full cast -> bite -> Tepat Riak -> card flow
  await page.evaluate(() => { window.__lab.resetGame(true); window.__lab.teleportToSpot(0); });
  const nearPrompt = await page.evaluate(() => document.getElementById('game-prompt').textContent);
  check('spawn/teleport near ripple starts ready to cast', /Riak emas di depan/.test(nearPrompt), nearPrompt);
  await page.click('#cast-btn');
  const casting = await page.evaluate(() => ({ mode: window.__lab.game.mode, status: document.getElementById('audio-status').textContent }));
  check('LEMPAR starts casting and plays the cast cue', casting.mode === 'casting' && /Lempar/.test(casting.status), JSON.stringify(casting));
  await page.evaluate(() => window.__lab.completeWait());
  await waitMode(page, 'aim');
  const aimInfo = await page.evaluate(() => ({ btn: document.getElementById('cast-btn').textContent, prompt: document.getElementById('game-prompt').textContent }));
  check('waiting ends in TARIK! aim state', aimInfo.btn === 'TARIK!' && /TARIK!/.test(aimInfo.prompt), JSON.stringify(aimInfo));
  await page.evaluate(() => { window.__lab.setPower(window.__lab.game.center); document.getElementById('cast-btn').click(); });
  await page.waitForTimeout(60);
  const hitInfo = await page.evaluate(() => ({ mode: window.__lab.game.mode, hitstopCount: window.__lab.game.hitstopCount, hitstopSpent: window.__lab.game.hitstopSpent, exact: window.__lab.game.exact, attempts: window.__lab.game.attempts }));
  check('centred release is a TEPAT hit with hitstop triggered', (hitInfo.mode === 'reel' || hitInfo.mode === 'card') && hitInfo.hitstopCount === 1 && hitInfo.exact === 1 && hitInfo.attempts === 1, JSON.stringify(hitInfo));
  await page.waitForTimeout(110);
  const hitSpent = await page.evaluate(() => ({ spent: window.__lab.game.hitstopSpent, ticks: window.__lab.game.hitstopTicks }));
  check('hitstop holds the simulation for exactly 3 logged ticks', hitSpent.spent === 3 && hitSpent.ticks === 0, JSON.stringify(hitSpent));
  await waitMode(page, 'card');
  const cardInfo = await page.evaluate(() => ({
    mode: window.__lab.game.mode, book: window.__lab.game.book.slice(), hidden: document.getElementById('catch-card').hidden,
    name: document.getElementById('card-name').textContent, grade: document.getElementById('card-grade').textContent,
    meta: document.getElementById('card-meta').textContent, stats: document.getElementById('game-stats').textContent,
  }));
  check('catch reveals a living card and adds it to the book', cardInfo.hidden === false && cardInfo.book.length === 1 && cardInfo.grade === 'TEPAT' && cardInfo.name.length > 2 && /Kartu 1\/6/.test(cardInfo.stats), JSON.stringify(cardInfo));
  await page.locator('#world-canvas').screenshot({ path: join(SHOTS, 'world-card.png') });

  await page.click('#cast-btn');
  await page.waitForTimeout(80);
  const afterClose = await page.evaluate(() => ({ mode: window.__lab.game.mode, spot: window.__lab.game.spotIndex, hidden: document.getElementById('catch-card').hidden }));
  check('taking the card hides it and advances to the next ripple', afterClose.mode === 'explore' && afterClose.spot === 1 && afterClose.hidden === true, JSON.stringify(afterClose));
  await page.click('#cast-btn');
  const walking = await page.evaluate(() => ({ autoPath: window.__lab.game.autoPath.length, pending: window.__lab.game.pendingCast }));
  check('LEMPAR from afar auto-walks toward the next ripple', walking.autoPath > 0 && walking.pending === true, JSON.stringify(walking));
  await page.waitForFunction(() => ['casting', 'waiting', 'aim'].includes(window.__lab.game.mode), null, { timeout: 6000 });
  const autoDone = await page.evaluate(() => ({ mode: window.__lab.game.mode, spot: window.__lab.game.spotIndex }));
  check('auto-walk reaches the next ripple and starts casting', autoDone.spot === 1 && ['casting', 'waiting', 'aim'].includes(autoDone.mode), JSON.stringify(autoDone));

  // persistence across reload
  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitReady(page);
  await page.waitForTimeout(350);
  const persisted = await page.evaluate(() => ({ book: window.__lab.game.book.slice(), hud: document.getElementById('hud-cards').textContent, gates: Object.values(window.__lab.gates()).every((g) => g.ok) }));
  check('card book persists across reload', persisted.book.length === 1 && /Kartu 1\/6/.test(persisted.hud) && persisted.gates, JSON.stringify(persisted));

  // miss keeps everything, 3 catches cycle spots and fill book
  await page.evaluate(() => { window.__lab.resetGame(true); window.__lab.teleportToSpot(0); });
  await page.evaluate(() => { window.__lab.primaryAction(); window.__lab.completeWait(); });
  await waitMode(page, 'aim');
  const missRes = await page.evaluate(() => {
    window.__lab.releaseAim(0.02);
    return { res: window.__lab.game.lastResult, misses: window.__lab.game.misses, book: window.__lab.game.book.length, prompt: document.getElementById('game-prompt').textContent, mode: window.__lab.game.mode };
  });
  check('miss is gentle and keeps cards/progress', missRes.res === 'miss' && missRes.misses === 1 && missRes.book === 0 && missRes.mode === 'miss' && /Meleset/.test(missRes.prompt) && /aman/.test(missRes.prompt), JSON.stringify(missRes));
  await waitMode(page, 'explore', 2500);
  await page.evaluate(() => window.__lab.resetGame(true));
  for (let i = 0; i < 3; i++) {
    await page.evaluate((idx) => { window.__lab.teleportToSpot(idx); window.__lab.primaryAction(); window.__lab.completeWait(); }, i);
    await waitMode(page, 'aim');
    await page.evaluate(() => window.__lab.releaseAim(window.__lab.game.center));
    await waitMode(page, 'card');
    if (i < 2) { await page.click('#cast-btn'); await page.waitForTimeout(60); }
  }
  const three = await page.evaluate(() => ({ book: window.__lab.game.book.slice(), catches: window.__lab.game.catches, attempts: window.__lab.game.attempts, exact: window.__lab.game.exact, misses: window.__lab.game.misses, mode: window.__lab.game.mode, stats: document.getElementById('game-stats').textContent }));
  check('three centred catches fill the book (unique species) and cycle ripples', three.catches === 3 && three.book.length >= 2 && three.book.length <= 3 && three.attempts === 3 && three.exact === 3 && three.misses === 0 && three.mode === 'card', JSON.stringify(three));

  // SFX metrics + variants + live controls
  const sfx = await page.evaluate(() => ({ metrics: window.__lab.sfxMetrics(), variants: window.__lab.sfxVariants() }));
  const mvals = Object.entries(sfx.metrics);
  check('all 10 SFX measured offline', mvals.length === 10, 'got ' + mvals.length);
  const worstPeak = Math.max(...mvals.map(([, m]) => m.peakDb));
  const clipped = mvals.reduce((n, [, m]) => n + m.clipped, 0);
  const minShare = Math.min(...mvals.map(([, m]) => m.speakerShare));
  const maxAttack = Math.max(...mvals.map(([, m]) => m.attackMs));
  const minCent = Math.min(...mvals.map(([, m]) => m.centroidHz));
  const maxCent = Math.max(...mvals.map(([, m]) => m.centroidHz));
  check('every SFX peak stays under -1 dBFS with zero clipped samples', worstPeak <= -1 && clipped === 0, 'worst ' + worstPeak + ' clipped ' + clipped);
  check('every SFX keeps >=35% energy above 400 Hz', minShare >= 35, 'min ' + minShare + '%');
  check('every SFX onset attack is <=60 ms and centroid in 200..6500 Hz', maxAttack <= 60 && minCent >= 200 && maxCent <= 6500, 'attack ' + maxAttack + ' centroid ' + minCent + '..' + maxCent);
  const vEntries = Object.entries(sfx.variants);
  check('repeated cues have 3 variants that differ audibly in waveform', vEntries.length === 2 && vEntries.every(([, v]) => v.variants === 3 && v.minDiffPct >= 5), JSON.stringify(sfx.variants));
  await page.click('.sfx-btn[data-sfx="plop"]');
  await page.waitForTimeout(40);
  const play1 = await page.evaluate(() => ({ last: window.__lab.sfxRuntime().last, status: document.getElementById('audio-status').textContent, playing: document.querySelector('.sfx-btn[data-sfx="plop"]').classList.contains('is-playing') }));
  await page.waitForTimeout(180);
  await page.click('.sfx-btn[data-sfx="plop"]');
  await page.waitForTimeout(40);
  const play2 = await page.evaluate(() => window.__lab.sfxRuntime().last);
  check('clicking a sound plays, updates status and round-robins variants', play1.last && play1.last.id === 'plop' && /Pelampung/.test(play1.status) && play1.playing && play1.last.variant === 0 && play2.variant === 1, JSON.stringify({ play1, play2 }));
  await page.evaluate(() => { const v = document.getElementById('vol'); v.value = '35'; v.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.click('#mute-btn');
  const audioUi = await page.evaluate(() => ({ runtime: window.__lab.sfxRuntime(), out: document.getElementById('vol-out').textContent, muted: document.getElementById('mute-btn').getAttribute('aria-pressed') }));
  check('volume slider and mute control update the mixer', audioUi.runtime.volume === 35 && audioUi.out === '35%' && audioUi.runtime.muted === true && audioUi.muted === 'true', JSON.stringify(audioUi));
  await page.click('#mute-btn');

  const uiAudit = await page.evaluate(() => ({ ns: window.__lab.auditNineSlice(), contrast: window.__lab.uiContrast(), fx: window.__lab.fxStats(), level: window.__lab.levelStats() }));
  check('9-slice corners stay exact across 110/180/250 widths with uniform centre', uiAudit.ns.ok && uiAudit.ns.rows.length === 3 && uiAudit.ns.rows.every((r) => r.cornerOk && r.edgeOk && r.centerColors === 1), JSON.stringify(uiAudit.ns));
  check('UI icon colours keep at least 3:1 contrast on panel field', uiAudit.contrast.min >= 3, String(uiAudit.contrast.min));
  check('all four VFX sheets end empty and peak at contact frame 2', uiAudit.fx.ok && uiAudit.fx.rows.every((r) => r.peak === 2 && r.lastPx === 0), JSON.stringify(uiAudit.fx.rows.map((r) => [r.id, r.peak, r.lastPx])));
  check('level is fully connected with reachable goal and three fishing spots', uiAudit.level.ok && uiAudit.level.reachable === uiAudit.level.total && uiAudit.level.goalSteps === 14 && uiAudit.level.spotsOk, JSON.stringify(uiAudit.level));

  // reset to clean state, capture evidence + exports
  await page.evaluate(() => { window.__lab.resetGame(true); window.__lab.teleportToSpot(0); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(SHOTS, 'desktop.png'), fullPage: true, timeout: 25000 });
  await saveDataUrl(join(EXPORTS, 'characters-sheet.png'), await page.evaluate(() => window.__lab.exportCharacterSheet()));
  await saveDataUrl(join(SHOTS, 'characters-sheet.png'), await page.evaluate(() => window.__lab.exportCharacterSheet()));
  await saveDataUrl(join(EXPORTS, 'walk-awan.png'), await page.evaluate(() => window.__lab.exportWalkSheet('awan')));
  await saveDataUrl(join(SHOTS, 'walk-awan.png'), await page.evaluate(() => window.__lab.exportWalkSheet('awan')));
  await saveDataUrl(join(EXPORTS, 'walk-all.png'), await page.evaluate(() => window.__lab.exportWalkAll()));
  await saveDataUrl(join(EXPORTS, 'panel.png'), await page.evaluate(() => window.__lab.exportPanelTexture()));
  await saveDataUrl(join(EXPORTS, 'fx-sheet.png'), await page.evaluate(() => window.__lab.exportFxSheet()));
  await saveDataUrl(join(SHOTS, 'fx-sheet.png'), await page.evaluate(() => window.__lab.exportFxSheet()));
  await writeFile(join(EXPORTS, 'fx.json'), JSON.stringify(await page.evaluate(() => window.__lab.exportFxMeta()), null, 2) + '\n');
  await writeFile(join(EXPORTS, 'level.map'), await page.evaluate(() => window.__lab.exportLevelMap()));
  for (const name of ['water', 'grass', 'sand', 'dock', 'stone', 'flower']) {
    const d = await page.evaluate((n) => window.__lab.exportTilePng(n), name);
    await saveDataUrl(join(EXPORTS, 'tiles', name + '.png'), d);
    await saveDataUrl(join(SHOTS, 'tiles', name + '.png'), d);
  }
  const sfxIds = Object.keys(sfx.metrics);
  for (const id of sfxIds) {
    const w = await page.evaluate((i) => window.__lab.exportSfxWav(i), id);
    if (w) await saveDataUrl(join(EXPORTS, 'wav', w.name), w.dataUrl);
  }
  check('exported 10 WAV, 6 tiles, walk/VFX/UI sheets and level map from the live build', sfxIds.length === 10 && existsSync(join(EXPORTS, 'wav', 'reward.wav')) && existsSync(join(EXPORTS, 'fx-sheet.png')));
  check('desktop run ends with zero page errors', problems.length === 0, problems.join(' | '));
  await desktop.close();

  // ============================================================ phone portrait
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const mp = await phone.newPage();
  const mproblems = [];
  watchErrors(mp, mproblems);
  await mp.goto(LAB_URL, { waitUntil: 'domcontentloaded' });
  await waitReady(mp);
  await mp.waitForTimeout(350);
  const mobile = await mp.evaluate(() => {
    const vis = [...document.querySelectorAll('button')].filter((b) => b.offsetParent !== null);
    const boxes = vis.map((b) => b.getBoundingClientRect());
    return {
      over: document.documentElement.scrollWidth - window.innerWidth,
      scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
      minTarget: Math.min(...boxes.map((b) => Math.min(b.width, b.height))),
      cards: document.querySelectorAll('.char-card').length,
      worldW: document.getElementById('world-canvas').getBoundingClientRect().width,
    };
  });
  check('phone layout has no horizontal overflow', mobile.over === 0 && mobile.scrollW <= mobile.innerW + 1, JSON.stringify(mobile));
  check('phone button targets are at least 44 px', mobile.minTarget >= 44, String(mobile.minTarget));
  const px0 = await mp.evaluate(() => window.__lab.game.player.x);
  await mp.locator('.dbtn[data-move="right"]').tap();
  await mp.waitForTimeout(140);
  const px1 = await mp.evaluate(() => window.__lab.game.player.x);
  check('phone D-pad tap nudges the actor', px1 > px0 + 3, JSON.stringify({ px0, px1 }));
  await mp.evaluate(() => { window.__lab.resetGame(true); window.__lab.teleportToSpot(0); });
  await mp.locator('#cast-btn').tap();
  const mCast = await mp.evaluate(() => window.__lab.game.mode);
  await mp.evaluate(() => window.__lab.completeWait());
  await waitMode(mp, 'aim');
  await mp.evaluate(() => { window.__lab.setPower(window.__lab.game.center); document.getElementById('cast-btn').click(); });
  await waitMode(mp, 'card');
  const mCard = await mp.evaluate(() => ({ mode: window.__lab.game.mode, hidden: document.getElementById('catch-card').hidden, book: window.__lab.game.book.length }));
  check('phone tap starts casting and a centred tap catches a card', mCast === 'casting' && mCard.hidden === false && mCard.book === 1, JSON.stringify({ mCast, mCard }));
  await mp.evaluate(() => { window.__lab.resetGame(true); window.__lab.teleportToSpot(0); });
  await mp.waitForTimeout(250);
  await mp.screenshot({ path: join(SHOTS, 'mobile.png'), fullPage: true, timeout: 25000 });
  check('phone run has zero page errors', mproblems.length === 0, mproblems.join(' | '));
  await phone.close();

  // ============================================================ phone landscape
  const land = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const lp = await land.newPage();
  const lproblems = [];
  watchErrors(lp, lproblems);
  await lp.goto(LAB_URL, { waitUntil: 'domcontentloaded' });
  await waitReady(lp);
  await lp.waitForTimeout(350);
  const landscape = await lp.evaluate(() => {
    const btn = document.getElementById('cast-btn').getBoundingClientRect();
    return { over: document.documentElement.scrollWidth - window.innerWidth, castMin: Math.min(btn.width, btn.height), worldW: document.getElementById('world-canvas').getBoundingClientRect().width };
  });
  check('phone landscape has no horizontal overflow and 44 px cast target', landscape.over === 0 && landscape.castMin >= 44, JSON.stringify(landscape));
  await lp.screenshot({ path: join(SHOTS, 'mobile-landscape.png'), fullPage: true, timeout: 25000 });
  check('phone landscape has zero page errors', lproblems.length === 0, lproblems.join(' | '));
  await land.close();

  // ============================================================ reduced motion
  const reduced = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const rp = await reduced.newPage();
  const rproblems = [];
  watchErrors(rp, rproblems);
  await rp.goto(LAB_URL, { waitUntil: 'domcontentloaded' });
  await waitReady(rp);
  await rp.waitForTimeout(300);
  const rm0 = await rp.evaluate(() => ({ reduced: window.__lab.state.prefersReduced }));
  await rp.evaluate(() => { window.__lab.resetGame(true); window.__lab.teleportToSpot(0); window.__lab.primaryAction(); window.__lab.completeWait(); });
  await waitMode(rp, 'aim');
  await rp.evaluate(() => window.__lab.releaseAim(window.__lab.game.center));
  await waitMode(rp, 'card');
  const rm1 = await rp.evaluate(() => ({ mode: window.__lab.game.mode, book: window.__lab.game.book.length, gate: window.__lab.gates().loop.ok }));
  check('reduced-motion keeps the loop readable without errors', rm0.reduced === true && rm1.mode === 'card' && rm1.book === 1 && rm1.gate, JSON.stringify({ rm0, rm1 }));
  check('reduced-motion run has zero page errors', rproblems.length === 0, rproblems.join(' | '));
  await reduced.close();

  console.log('\n' + passes + ' PASS, ' + failures + ' FAIL');
  if (failures === 0) console.log('Skill Lab check OK.');
  else console.log('Skill Lab check FAILED (' + failures + ').');
  process.exitCode = failures ? 1 : 0;
} catch (err) {
  console.error('CHECK CRASHED:', err && err.stack ? err.stack : err);
  process.exitCode = 2;
} finally {
  if (browser) await browser.close().catch(() => {});
  server.close();
}
