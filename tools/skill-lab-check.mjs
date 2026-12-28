#!/usr/bin/env node
/* Playwright check + evidence capture for labs/pixel-skill-lab.
 * Run: node tools/skill-lab-check.mjs
 * Uses a local Node static server; no external network, no dependencies beyond Playwright.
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
if (!existsSync(join(LAB, 'index.html'))) {
  console.error('Lab not found at', LAB);
  process.exit(2);
}
await mkdir(SHOTS, { recursive: true });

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
const port = server.address().port;
const LAB_URL = `http://127.0.0.1:${port}/`;

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail ? `  (${detail})` : ''}`);
  if (!ok) failures++;
}

let browser;
try {
  browser = await chromium.launch();
  // ---------------- desktop
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const page = await desktop.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  await page.goto(LAB_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__lab && window.__lab.ready);
  await page.waitForFunction(() => Object.keys(window.__lab.sfxMetrics()).length === 8, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(700);

  check('lab loads without page or console errors', problems.length === 0, problems.join(' | '));
  const basics = await page.evaluate(() => ({
    title: document.title,
    cards: document.querySelectorAll('.char-card').length,
    sfxButtons: document.querySelectorAll('.sfx-btn').length,
    paletteSize: window.__lab.paletteSize,
    canvasFilled: [...document.querySelectorAll('.char-card canvas')].map((cv) => {
      const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
      let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++;
      return n;
    }),
    worldFilled: (() => {
      const cv = document.getElementById('world-canvas');
      const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
      const cols = new Set(); let filled = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 20) filled++;
        cols.add(`${d[i]},${d[i + 1]},${d[i + 2]}`);
      }
      return { filled, colors: cols.size };
    })(),
  }));
  check('four character cards render non-empty pixel canvases', basics.cards === 4 && basics.canvasFilled.every((n) => n > 400), JSON.stringify(basics.canvasFilled));
  check('eight SFX buttons are present', basics.sfxButtons === 8);
  check('locked palette has 16..48 colours', basics.paletteSize >= 16 && basics.paletteSize <= 48, String(basics.paletteSize));
  check('world canvas is painted with a compact palette', basics.worldFilled.filled > 50000 && basics.worldFilled.colors <= 60, JSON.stringify(basics.worldFilled));

  // character QA toggles
  await page.click('[data-char-mode="silhouette"]');
  const sil = await page.evaluate(() => ({
    on: document.querySelector('[data-char-mode="silhouette"]').classList.contains('is-on'),
    active: window.__lab.state.charMode,
  }));
  check('silhouette QA mode toggles on', sil.on && sil.active === 'silhouette', JSON.stringify(sil));
  await page.click('[data-char-mode="normal"]');
  await page.click('.char-card[data-char="tomo"]');
  check('clicking a card selects the world character', await page.evaluate(() => window.__lab.state.activeChar === 'tomo'));
  await page.click('.char-card[data-char="awan"]');

  // SFX metrics from the same generators rendered offline
  await page.waitForFunction(() => Object.keys(window.__lab.sfxMetrics()).length === 8, null, { timeout: 20000 }).catch(() => {});
  const metrics = await page.evaluate(() => window.__lab.sfxMetrics());
  const mvals = Object.entries(metrics);
  check('all 8 SFX measured offline', mvals.length === 8, `got ${mvals.length}`);
  if (mvals.length === 8) {
    const worstPeak = Math.max(...mvals.map(([, m]) => m.peakDb));
    const minShare = Math.min(...mvals.map(([, m]) => m.speakerShare));
    const clipped = mvals.reduce((n, [, m]) => n + m.clipped, 0);
    check('SFX peaks stay under -1 dBFS', worstPeak <= -1, `worst ${worstPeak.toFixed(2)} dBFS`);
    check('SFX have no clipped samples', clipped === 0, `clipped ${clipped}`);
    check('every SFX keeps >=35% energy at 400 Hz+', minShare >= 35, `min ${minShare}% (${mvals.map(([id, m]) => `${id}:${m.speakerShare}`).join(', ')})`);
    console.log('      SFX metrics:', mvals.map(([id, m]) => `${id} ${m.dur}s peak ${m.peakDb.toFixed(1)}dB rms ${m.rmsDb.toFixed(1)}dB >=400Hz ${m.speakerShare}%`).join(' | '));
    const gateOk = await page.evaluate(() => document.getElementById('gate-sfx').closest('.gate').classList.contains('is-ok'));
    check('quality gate marks audio as passing', gateOk);
  }

  // live audio click
  await page.click('.sfx-btn[data-sfx="plop"]');
  await page.waitForTimeout(50);
  const live = await page.evaluate(() => ({
    status: document.getElementById('audio-status').textContent,
    playing: document.querySelector('.sfx-btn[data-sfx="plop"]').classList.contains('is-playing'),
  }));
  check('clicking a sound plays and updates status', /Pelampung/.test(live.status) && live.playing, JSON.stringify(live));

  // loop: hit, full 3/3, then forgiving miss
  const loop1 = await page.evaluate(() => {
    window.__lab.resetLoop();
    document.getElementById('loop-btn').click();
    window.__lab.setPower(window.__lab.loops.center);
    return { phase: window.__lab.loops.phase, power: window.__lab.loops.power };
  });
  check('primary button starts aiming', loop1.phase === 'aim');
  await page.evaluate(() => document.getElementById('loop-btn').click());
  let l = await page.evaluate(() => ({ ...window.__lab.loops }));
  check('releasing inside the golden band is a hit', l.hits === 1 && l.attempts === 1 && l.lastResult === 'hit', JSON.stringify(l));
  // keyboard Space path for the remaining two hits
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press('Space');
    await page.evaluate(() => { window.__lab.setPower(window.__lab.loops.center + 0.08 * (window.__lab.loops.dir || 1)); });
    await page.keyboard.press('Space');
  }
  l = await page.evaluate(() => ({ ...window.__lab.loops, btn: document.getElementById('loop-btn').textContent }));
  check('three hits complete the loop and offer replay', l.hits === 3 && l.attempts === 3 && l.btn === 'MAIN LAGI', JSON.stringify(l));
  // miss path: no penalty, hits unchanged
  await page.evaluate(() => { window.__lab.resetLoop(); document.getElementById('loop-btn').click(); window.__lab.setPower(0.02); });
  await page.evaluate(() => document.getElementById('loop-btn').click());
  l = await page.evaluate(() => ({ ...window.__lab.loops, msg: document.getElementById('loop-msg').textContent }));
  check('a miss keeps progress and gives gentle feedback', l.hits === 0 && l.attempts === 1 && l.lastResult === 'miss' && /Nggak apa-apa/.test(l.msg), JSON.stringify(l));

  // sheet modal + exports
  const sheetData = await page.evaluate(() => window.__lab.exportCharacterSheet());
  await writeFile(join(SHOTS, 'characters-sheet.png'), Buffer.from(sheetData.split(',')[1], 'base64'));
  const tileDir = join(SHOTS, 'tiles');
  await mkdir(tileDir, { recursive: true });
  for (const name of ['grass', 'sand', 'dock', 'stone', 'water']) {
    const data = await page.evaluate((n) => window.__lab.exportTilePng(n), name);
    await writeFile(join(tileDir, `${name}.png`), Buffer.from(data.split(',')[1], 'base64'));
  }
  await page.click('#sheet-btn');
  const dlgOpen = await page.evaluate(() => document.getElementById('sheet-dialog').open === true);
  check('character sheet dialog opens', dlgOpen);
  await page.evaluate(() => document.getElementById('sheet-dialog').close());
  await page.waitForTimeout(250);
  await page.screenshot({ path: join(SHOTS, 'desktop.png'), fullPage: true, timeout: 20000 });

  // world night toggle + final no-error check
  await page.click('#mood-btn');
  check('mood toggle switches to night', await page.evaluate(() => window.__lab.state.mood === 'malam'));
  await page.click('#mood-btn');
  check('desktop run ends with no page errors', problems.length === 0, problems.join(' | '));
  await desktop.close();

  // ---------------- phone
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const mp = await phone.newPage();
  const mproblems = [];
  mp.on('pageerror', (e) => mproblems.push(e.message));
  await mp.goto(LAB_URL, { waitUntil: 'domcontentloaded' });
  await mp.waitForFunction(() => window.__lab && window.__lab.ready);
  await mp.waitForFunction(() => Object.keys(window.__lab.sfxMetrics()).length === 8, null, { timeout: 30000 }).catch(() => {});
  await mp.waitForTimeout(700);
  const mobile = await mp.evaluate(() => {
    const over = [...document.querySelectorAll('button, .char-card, .sfx-btn, .primary')]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1); }).length;
    const targets = [...document.querySelectorAll('button')].map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0).map((r) => Math.min(r.width, r.height));
    return { over, minTarget: Math.min(...targets), scrollW: document.documentElement.scrollWidth, innerW: innerWidth };
  });
  check('phone layout has no horizontal overflow', mobile.over === 0 && mobile.scrollW <= mobile.innerW + 1, JSON.stringify(mobile));
  check('phone touch targets are at least 44 px', mobile.minTarget >= 44, String(mobile.minTarget));
  await mp.locator('#loop-btn').tap();
  const maim = await mp.evaluate(() => window.__lab.loops.phase);
  const mhit = await mp.evaluate(() => {
    window.__lab.setPower(window.__lab.loops.center);
    window.__lab.releaseAim(window.__lab.loops.center);
    return { hits: window.__lab.loops.hits, res: window.__lab.loops.lastResult, btn: document.getElementById('loop-btn').textContent };
  });
  check('phone tap starts aiming and a centred release hits', maim === 'aim' && mhit.hits === 1 && mhit.res === 'hit' && mhit.btn === 'COBA LAGI', JSON.stringify({ maim, ...mhit }));
  await mp.screenshot({ path: join(SHOTS, 'mobile.png'), fullPage: true, timeout: 20000 });
  check('phone run has no page errors', mproblems.length === 0, mproblems.join(' | '));

  await phone.close();
} catch (err) {
  failures++;
  console.error('skill-lab check crashed:', err.stack || err.message);
} finally {
  await browser?.close();
  await new Promise((ok) => server.close(ok));
}
console.log(failures ? `\nSkill Lab check FAILED (${failures}).` : '\nSkill Lab check OK.');
process.exit(failures ? 1 : 0);
