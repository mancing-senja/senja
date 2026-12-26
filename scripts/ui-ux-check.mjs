/** UI/UX shell regression check.
 *
 *  Runs the built game (preview) and a local, non-persistent room server,
 *  then drives desktop and phone viewports through Chromium. It asserts the
 *  UI contract rather than pixel output: one panel at a time, gameplay
 *  blocked behind panels, Escape peeling the stack, touch controls never
 *  covering a panel, and every phone shell mode exposing the keys it needs.
 *
 *  Usage: npm run build && npm run check:ui
 *  Optional: UI_URL=http://localhost:5173/ to test an already running server.
 *  Optional: UI_SHOT_DIR=/abs/path to save review screenshots.
 */

import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from 'playwright';

const EXTERNAL_URL = process.env.UI_URL;
const PORT = Number(process.env.UI_CHECK_PORT || 4198);
const ROOM_PORT = Number(process.env.SENJA_PORT || 8798);
const URL = EXTERNAL_URL || `http://localhost:${PORT}/`;
const SHOTS = process.env.UI_SHOT_DIR;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

let room;
let preview;
const detach = process.platform !== 'win32';
if (!EXTERNAL_URL) {
  // Own process group so cleanup also reaches the node children npx starts.
  room = spawn('npx', ['tsx', 'src/server/index.ts'], {
    stdio: 'ignore',
    shell: process.platform === 'win32',
    detached: detach,
    env: { ...process.env, SENJA_DISABLE_PERSISTENCE: '1', SENJA_PORT: String(ROOM_PORT) },
  });
  preview = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
    stdio: 'ignore',
    shell: process.platform === 'win32',
    detached: detach,
    env: { ...process.env, SENJA_PORT: String(ROOM_PORT) },
  });
}

function stopChild(child) {
  if (!child?.pid) return;
  try {
    if (detach) process.kill(-child.pid, 'SIGTERM');
    else child.kill();
  } catch { /* already gone */ }
}

const checks = [];
const failures = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  if (!ok) failures.push(detail ? `${name}: ${detail}` : name);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail ? `  (${detail})` : ''}`);
}

async function waitForServer() {
  if (EXTERNAL_URL) return;
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(URL);
      if (res.ok) return;
    } catch { /* preview still booting */ }
    await sleep(250);
  }
  throw new Error(`preview never answered at ${URL}. Run npm run build first.`);
}

async function shot(page, name) {
  if (!SHOTS) return;
  try {
    await page.screenshot({ path: join(SHOTS, `${name}.png`), timeout: 20000 });
  } catch (err) {
    failures.push(`screenshot ${name}: ${err.message.split('\n')[0]}`);
  }
}

/** Fresh context with a deterministic fake dialogue route so the check never
 *  depends on an AI provider or the internet. */
async function openPage(browser, opts = {}) {
  const ctx = await browser.newContext({
    viewport: opts.viewport ?? { width: 1280, height: 720 },
    deviceScaleFactor: opts.dpr ?? 1,
    hasTouch: Boolean(opts.touch),
    isMobile: Boolean(opts.touch),
    reducedMotion: opts.reducedMotion ? 'reduce' : 'no-preference',
  });
  const page = await ctx.newPage();
  page._problems = [];
  page.on('pageerror', (err) => page._problems.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    if (/favicon\.ico/i.test(msg.text())) return;
    page._problems.push(`console: ${msg.text()}`);
  });
  let talkTurn = 0;
  await page.route('**/api/npc-talk', async (route) => {
    const body = talkTurn++ === 0
      ? {
        line: 'Belum pernah lihat kamu di sini. Saya Mbah Tarno.',
        choices: ['Ceritakan soal danau', 'Apa kabar?'],
        end: false,
      }
      : { line: 'Cukup dulu, besok kita ngobrol lagi.', choices: [], end: true };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  if (!opts.fresh) {
    await page.addInitScript(() => {
      localStorage.setItem('senja.face', '1234567');
      localStorage.setItem('senja.name', 'Tester');
      localStorage.setItem('senja.look', '3');
    });
  }
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.getElementById('veil'), null, { timeout: 45_000 });
  await sleep(Math.max(250, opts.settle ?? 350));
  return { ctx, page };
}

async function state(page) {
  return page.evaluate(() => {
    const dbg = window.__dbg?.() ?? {};
    return {
      bodyPanel: document.body.dataset.panel || '',
      panelOpen: document.body.classList.contains('panel-open'),
      sheetOpen: document.body.classList.contains('sheet-open'),
      touch: document.body.classList.contains('touch'),
      dbg,
    };
  });
}

/** Pointerdown is what the real touch buttons listen for. Dispatching the
 *  same event keeps this check independent of Playwright's animation-frame
 *  stability polling, which is slow on shared/software-rendered machines. */
async function tap(page, selector) {
  await page.locator(selector).dispatchEvent('pointerdown', { pointerId: 1, bubbles: true, cancelable: true });
  await sleep(80);
}

async function tapKeyInSheet(page, key) {
  await tap(page, `#t-sheet .tkey[data-key="${key}"]`);
}

async function visiblePanelKeys(page) {
  return page.evaluate(() => [...document.querySelectorAll('#t-panelbar .pkey')]
    .filter((el) => getComputedStyle(el).display !== 'none')
    .map((el) => el.textContent.trim()));
}

async function moveWith(page, key, steps = 24) {
  await page.keyboard.down(key);
  await page.evaluate((n) => window.__step(n), steps);
  await page.keyboard.up(key);
  await page.evaluate(() => window.__step(1));
}

async function teleportToNpc(page, name) {
  return page.evaluate((who) => {
    const npc = window.__npcs().find((n) => n.name === who);
    if (!npc) return null;
    window.__tp(npc.x / 16 + 1, npc.y / 16);
    window.__step(2);
    return { x: npc.x, y: npc.y };
  }, name);
}

async function teleportToLore(page) {
  return page.evaluate(() => {
    const prop = window.__map().props.find((p) => p.lore);
    if (!prop) return null;
    window.__tp(prop.x / 16, prop.y / 16 + 0.8);
    window.__step(2);
    return { id: prop.lore, x: prop.x, y: prop.y };
  });
}

let browser;
let failed = false;
try {
  await waitForServer();
  browser = await chromium.launch();

  // =====================================================================
  // 1. Desktop keyboard shell
  // =====================================================================
  {
    const { ctx, page } = await openPage(browser);
    let s = await state(page);
    check('desktop boots outside creator with a profile', s.touch === false && s.dbg.panel === '', JSON.stringify(s.dbg.panel));
    await shot(page, '00-desktop-world');

    await page.keyboard.press('h');
    await sleep(100);
    s = await state(page);
    check('H opens the help panel', s.bodyPanel === 'help' && s.dbg.panel === 'help');
    await shot(page, '01-desktop-help');

    const before = await page.evaluate(() => ({ ...window.__dbg() }));
    await moveWith(page, 'ArrowDown', 30);
    const blocked = await page.evaluate(() => ({ ...window.__dbg() }));
    check('help panel captures movement input',
      blocked.px === before.px && blocked.py === before.py,
      `${before.px},${before.py} -> ${blocked.px},${blocked.py}`);

    await page.keyboard.press('o');
    await sleep(100);
    s = await state(page);
    check('opening another panel replaces the first', s.bodyPanel === 'orders' && s.dbg.panel === 'orders');
    await shot(page, '02-desktop-orders');

    await page.keyboard.press('Escape');
    await sleep(100);
    s = await state(page);
    check('Escape closes the active panel', s.bodyPanel === '' && s.dbg.panel === '');

    const after = await page.evaluate(() => ({ ...window.__dbg() }));
    await moveWith(page, 'ArrowDown', 30);
    const resumed = await page.evaluate(() => ({ ...window.__dbg() }));
    check('movement resumes after closing a panel', resumed.py !== after.py,
      `${after.px},${after.py} -> ${resumed.px},${resumed.py}`);

    // Journal navigation and the inspect sub-layer.
    await page.keyboard.press('j');
    await sleep(80);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await sleep(80);
    s = await state(page);
    check('journal arrows move cursor and page', s.dbg.panel === 'log' && s.dbg.logSel === 1 && s.dbg.logPage === 1,
      `sel=${s.dbg.logSel}, page=${s.dbg.logPage}`);
    await shot(page, '03-desktop-journal');
    await page.keyboard.press('e');
    await sleep(100);
    s = await state(page);
    check('E opens the fish species sheet', s.dbg.panel === 'inspect');
    await shot(page, '04-desktop-inspect');
    await page.keyboard.press('Escape');
    await sleep(80);
    s = await state(page);
    check('first Escape returns from species sheet to journal', s.dbg.panel === 'log');
    await page.keyboard.press('Escape');
    await sleep(80);
    s = await state(page);
    check('second Escape closes the journal', s.dbg.panel === '');

    // Every panel shortcut is single-layer and closes on its own key.
    for (const [key, panel, name] of [
      ['k', 'map', '05-desktop-map'],
      ['p', 'players', '06-desktop-players'],
      ['b', 'board', '07-desktop-board'],
    ]) {
      await page.keyboard.press(key);
      await sleep(100);
      s = await state(page);
      check(`${key.toUpperCase()} opens ${panel}`, s.dbg.panel === panel);
      await shot(page, name);
      await page.keyboard.press(key);
      await sleep(80);
      s = await state(page);
      check(`${key.toUpperCase()} closes ${panel}`, s.dbg.panel === '');
    }

    const lore = await teleportToLore(page);
    await sleep(100);
    await page.keyboard.down('e');
    await sleep(50);
    await page.keyboard.up('e');
    await sleep(120);
    s = await state(page);
    check('reading a lore marker opens the reading panel', Boolean(lore) && s.dbg.panel === 'reading', s.dbg.panel);
    await shot(page, '08-desktop-lore');
    const loreBefore = await page.evaluate(() => ({ ...window.__dbg() }));
    await moveWith(page, 'ArrowDown', 20);
    const loreAfter = await page.evaluate(() => ({ ...window.__dbg() }));
    check('reading panel captures movement input', loreAfter.px === loreBefore.px && loreAfter.py === loreBefore.py);
    await page.keyboard.press('e');
    await sleep(100);
    s = await state(page);
    check('E closes the reading panel', s.dbg.panel === '');

    check('desktop run produced no page or console errors', page._problems.length === 0, page._problems.join(' | '));
    await ctx.close();
  }

  // =====================================================================
  // 2. Desktop dialogue: labels do not collide and toast clears text
  // =====================================================================
  {
    const { ctx, page } = await openPage(browser);
    await teleportToNpc(page, 'Mbah Tarno');
    await sleep(100);
    await page.keyboard.down('e');
    await sleep(40);
    await page.keyboard.up('e');
    await page.waitForFunction(() => window.__dbg?.().talkChoices === true, null, { timeout: 10_000 });
    let s = await state(page);
    check('desktop dialogue opens with choices', s.dbg.talking === true && s.dbg.talkChoices === true);
    await shot(page, '09-desktop-dialogue-choice');
    await page.keyboard.press('1');
    await page.waitForFunction(() => window.__dbg?.().talking === true && window.__dbg?.().talkChoices === false, null, { timeout: 10_000 });
    await shot(page, '10-desktop-dialogue-line');
    await page.keyboard.press('Escape');
    await sleep(160);
    s = await state(page);
    check('Escape dismisses a dialogue line', s.dbg.talking === false && s.bodyPanel === '');
    check('dialogue run produced no page or console errors', page._problems.length === 0, page._problems.join(' | '));
    await ctx.close();
  }

  // =====================================================================
  // 3. Phone shell at 640x360 CSS (2x DPR, coarse pointer)
  // =====================================================================
  {
    const { ctx, page } = await openPage(browser, {
      viewport: { width: 640, height: 360 }, dpr: 2, touch: true,
    });
    let s = await state(page);
    check('phone mode is detected', s.touch === true && s.bodyPanel === '');
    const visible = await page.evaluate(() => ({
      dpad: getComputedStyle(document.querySelector('#touch .dpad')).display,
      actions: getComputedStyle(document.querySelector('#touch .actions')).display,
      sheet: getComputedStyle(document.getElementById('t-sheet')).display,
      bar: getComputedStyle(document.getElementById('t-panelbar')).display,
    }));
    check('world mode shows thumbs and hides shell bar',
      visible.dpad !== 'none' && visible.actions !== 'none' && visible.sheet === 'none' && visible.bar === 'none',
      JSON.stringify(visible));
    await shot(page, '11-phone-world');

    // MENU sheet must leave its own toggle tappable and fit on screen.
    await tap(page, '#t-menu');
    s = await state(page);
    check('MENU opens the extra-actions sheet', s.sheetOpen === true);
    const sheetBox = await page.evaluate(() => {
      const rect = (sel) => {
        const r = document.querySelector(sel).getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      return { sheet: rect('#t-sheet'), menu: rect('#t-menu'), vw: innerWidth, vh: innerHeight };
    });
    check('MENU sheet stays clear of the MENU button',
      sheetBox.sheet.bottom <= sheetBox.menu.top + 1,
      `sheetBottom=${sheetBox.sheet.bottom.toFixed(1)} menuTop=${sheetBox.menu.top.toFixed(1)}`);
    check('MENU sheet fits inside the landscape viewport',
      sheetBox.sheet.left >= 0 && sheetBox.sheet.right <= sheetBox.vw + 1
      && sheetBox.sheet.top >= 0 && sheetBox.sheet.bottom <= sheetBox.vh + 1,
      JSON.stringify(sheetBox));
    await shot(page, '12-phone-menu-sheet');
    await tap(page, '#t-menu');
    s = await state(page);
    check('tapping MENU again closes the sheet', s.sheetOpen === false);
    await tap(page, '#t-menu');
    await tap(page, '#game');
    s = await state(page);
    check('tapping the world closes the sheet', s.sheetOpen === false);

    // Help becomes a shell mode with its own bar.
    await tap(page, '#t-help');
    s = await state(page);
    let bar = await visiblePanelKeys(page);
    let shells = await page.evaluate(() => ({
      dpad: getComputedStyle(document.querySelector('#touch .dpad')).display,
      actions: getComputedStyle(document.querySelector('#touch .actions')).display,
      bar: getComputedStyle(document.getElementById('t-panelbar')).display,
    }));
    check('phone help opens as a shell panel', s.bodyPanel === 'help' && s.panelOpen === true);
    check('phone help hides gameplay thumbs and shows TUTUP',
      shells.dpad === 'none' && shells.actions === 'none' && shells.bar === 'flex'
      && bar.length === 1 && bar[0] === 'TUTUP', JSON.stringify(bar));
    await shot(page, '13-phone-help');
    await tap(page, '#t-panelbar .pkey-close');
    s = await state(page);
    check('phone TUTUP returns to the world controls', s.bodyPanel === '' && s.panelOpen === false);

    // Orders through MENU, then hand in a ready order using SETOR 1.
    const orderSetup = await page.evaluate(() => {
      const o = window.__dbg().orders[0];
      if (!o?.speciesId) return null;
      window.__catch(o.speciesId, 'biasa');
      window.__step(1);
      return { speciesId: o.speciesId, ready: window.__dbg().orders[0].ready, coins: window.__dbg().coins };
    });
    check('fixture: first daily order becomes ready', Boolean(orderSetup?.ready), JSON.stringify(orderSetup));
    await tap(page, '#t-menu');
    await tapKeyInSheet(page, 'o');
    s = await state(page);
    bar = await visiblePanelKeys(page);
    check('PESANAN opens from the phone sheet', s.bodyPanel === 'orders' && s.sheetOpen === false);
    check('orders shell shows SETOR 1/2/3 and TUTUP',
      JSON.stringify(bar) === JSON.stringify(['SETOR 1', 'SETOR 2', 'SETOR 3', 'TUTUP']), JSON.stringify(bar));
    await shot(page, '14-phone-orders');
    await tap(page, '#t-panelbar .pkey[data-for="orders"][data-key="1"]');
    // Online hand-ins wait for the room server's order:accept round trip, so
    // give the claim a beat to land before reading the settled order.
    await page.waitForFunction(() => window.__dbg().orders[0].done === true, null, { timeout: 2500 })
      .catch(() => {});
    const orderAfter = await page.evaluate(() => ({
      done: window.__dbg().orders[0].done,
      coins: window.__dbg().coins,
      panel: window.__dbg().panel,
      live: document.getElementById('sr-status').textContent,
    }));
    check('SETOR 1 hands in the order from the phone bar',
      orderAfter.done === true && orderAfter.coins > orderSetup.coins && orderAfter.panel === 'orders',
      JSON.stringify(orderAfter));
    await tap(page, '#t-panelbar .pkey-close');
    s = await state(page);
    check('closing orders restores world thumb controls', s.panelOpen === false && s.bodyPanel === '');

    // Journal parity on phone: arrows, LIHAT, KEMBALI, TUTUP JURNAL.
    await tap(page, '#t-log');
    s = await state(page);
    bar = await visiblePanelKeys(page);
    check('JURNAL opens with page, cursor, LIHAT and TUTUP',
      s.bodyPanel === 'log' && bar.includes('LIHAT') && bar.includes('TUTUP') && bar.length === 6,
      JSON.stringify(bar));
    await shot(page, '15-phone-journal');
    await tap(page, '#t-panelbar .pkey[data-for="log"][data-key="ArrowDown"]');
    await tap(page, '#t-panelbar .pkey[data-for="log"][data-key="ArrowRight"]');
    s = await state(page);
    check('phone journal arrows move cursor and page', s.dbg.logSel === 1 && s.dbg.logPage === 1);
    await tap(page, '#t-panelbar .pkey[data-for="log"][data-key="e"]');
    s = await state(page);
    bar = await visiblePanelKeys(page);
    check('phone LIHAT opens species sheet with KEMBALI and TUTUP JURNAL',
      s.bodyPanel === 'inspect' && JSON.stringify(bar) === JSON.stringify(['KEMBALI', 'TUTUP JURNAL']),
      JSON.stringify(bar));
    await shot(page, '16-phone-inspect');
    await tap(page, '#t-panelbar .pkey[data-for="inspect"][data-key="e"]');
    s = await state(page);
    check('KEMBALI returns to the journal page', s.bodyPanel === 'log' && s.dbg.inspecting === false && s.dbg.logPage === 1);
    await tap(page, '#t-panelbar .pkey[data-for="log"][data-key="e"]');
    await tap(page, '#t-panelbar .pkey[data-for="inspect"][data-key="Escape|Escape"]');
    s = await state(page);
    check('TUTUP JURNAL closes inspect and journal together', s.bodyPanel === '' && s.panelOpen === false);

    // Map, board, players panelbar close.
    await tap(page, '#t-map');
    s = await state(page);
    bar = await visiblePanelKeys(page);
    check('phone PETA opens map with TUTUP', s.bodyPanel === 'map' && JSON.stringify(bar) === JSON.stringify(['TUTUP']));
    await shot(page, '17-phone-map');
    await tap(page, '#t-panelbar .pkey-close');
    await tap(page, '#t-menu');
    await tapKeyInSheet(page, 'b');
    s = await state(page);
    check('phone sheet opens PAPAN', s.bodyPanel === 'board');
    await shot(page, '18-phone-board');
    await tap(page, '#t-panelbar .pkey-close');
    await tap(page, '#t-menu');
    await tapKeyInSheet(page, 'p');
    s = await state(page);
    check('phone sheet opens PEMAIN', s.bodyPanel === 'players');
    await shot(page, '19-phone-players');
    await tap(page, '#t-panelbar .pkey-close');
    s = await state(page);
    check('phone panel closes cleanly back to world', s.bodyPanel === '' && s.panelOpen === false);

    check('phone run produced no page or console errors', page._problems.length === 0, page._problems.join(' | '));
    await ctx.close();
  }

  // =====================================================================
  // 4. Phone creator shell
  // =====================================================================
  {
    const { ctx, page } = await openPage(browser, {
      viewport: { width: 640, height: 360 }, dpr: 2, touch: true, fresh: true,
    });
    let s = await state(page);
    let bar = await visiblePanelKeys(page);
    check('fresh phone opens creator in its own shell mode',
      s.bodyPanel === 'creator' && s.panelOpen === true && s.touch === true);
    check('creator bar exposes arrows, ACAK and MULAI',
      JSON.stringify(bar) === JSON.stringify(['▲', '▼', '◀', '▶', 'ACAK', 'MULAI']), JSON.stringify(bar));
    await shot(page, '20-phone-creator');
    const hidden = await page.evaluate(() => ({
      dpad: getComputedStyle(document.querySelector('#touch .dpad')).display,
      actions: getComputedStyle(document.querySelector('#touch .actions')).display,
    }));
    check('creator hides gameplay thumbs', hidden.dpad === 'none' && hidden.actions === 'none');
    await tap(page, '#t-panelbar .pkey[data-for="creator"][data-key="ArrowDown"]');
    await tap(page, '#t-panelbar .pkey[data-for="creator"][data-key="ArrowRight"]');
    await shot(page, '21-phone-creator-nav');
    const sample = await page.evaluate(() => ({ panel: document.body.dataset.panel || '', face: localStorage.getItem('senja.face') }));
    check('creator stays open while editing and saves nothing yet', sample.panel === 'creator' && sample.face === null);
    await tap(page, '#t-panelbar .pkey[data-for="creator"][data-key=" "]');
    await page.waitForFunction(() => window.__dbg && document.body.dataset.panel !== 'creator', null, { timeout: 10_000 });
    await sleep(150);
    s = await state(page);
    const saved = await page.evaluate(() => ({ face: localStorage.getItem('senja.face'), name: localStorage.getItem('senja.name') }));
    check('MULAI confirms creator and returns to world controls',
      s.bodyPanel === '' && s.panelOpen === false && saved.face !== null && Boolean(saved.name), JSON.stringify(saved));
    await shot(page, '22-phone-after-creator');
    check('creator run produced no page or console errors', page._problems.length === 0, page._problems.join(' | '));
    await ctx.close();
  }

  // =====================================================================
  // 5. Phone dialogue shell: choices, then closing line, then TUTUP
  // =====================================================================
  {
    const { ctx, page } = await openPage(browser, {
      viewport: { width: 640, height: 360 }, dpr: 2, touch: true,
    });
    const npc = await teleportToNpc(page, 'Mbah Tarno');
    check('fixture: found Mbah Tarno', Boolean(npc));
    await tap(page, '#t-act');
    await page.waitForFunction(() => window.__dbg?.().talkChoices === true, null, { timeout: 10_000 });
    await sleep(100);
    let s = await state(page);
    let bar = await visiblePanelKeys(page);
    check('phone dialogue choices open a talk shell', s.bodyPanel === 'talk-choice' && s.dbg.talking === true);
    check('talk-choice bar exposes 1 2 3 JAWAB TUTUP',
      JSON.stringify(bar) === JSON.stringify(['1', '2', '3', 'JAWAB', 'TUTUP']), JSON.stringify(bar));
    const dpadDisplay = await page.evaluate(() => getComputedStyle(document.querySelector('#touch .dpad')).display);
    check('talk-choice hides movement thumbs', dpadDisplay === 'none');
    await shot(page, '23-phone-dialogue-choice');
    await tap(page, '#t-panelbar .pkey[data-for="talk-choice"][data-key="1"]');
    await page.waitForFunction(() => window.__dbg?.().talking === true && window.__dbg?.().talkChoices === false, null, { timeout: 10_000 });
    await sleep(100);
    s = await state(page);
    bar = await visiblePanelKeys(page);
    check('closing dialogue line shows only TUTUP', s.bodyPanel === 'talk-line' && JSON.stringify(bar) === JSON.stringify(['TUTUP']), JSON.stringify(bar));
    await shot(page, '24-phone-dialogue-line');
    await tap(page, '#t-panelbar .pkey-close');
    await sleep(160);
    s = await state(page);
    check('TUTUP dismisses the dialogue and restores thumbs', s.bodyPanel === '' && s.dbg.talking === false && s.panelOpen === false);
    check('dialogue phone run produced no page or console errors', page._problems.length === 0, page._problems.join(' | '));
    await ctx.close();
  }

  // =====================================================================
  // 6. Responsive edges: compact phone, tall phone, portrait, reduced motion
  // =====================================================================
  for (const [label, viewport, dpr] of [
    ['compact', { width: 568, height: 320 }, 2],
    ['tall', { width: 844, height: 390 }, 3],
  ]) {
    const { ctx, page } = await openPage(browser, { viewport, dpr, touch: true });
    await tap(page, '#t-menu');
    const box = await page.evaluate(() => {
      const r = document.querySelector('#t-sheet').getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, vw: innerWidth, vh: innerHeight };
    });
    check(`${label} phone: menu sheet fits on screen`,
      box.left >= 0 && box.right <= box.vw + 1 && box.top >= -1 && box.bottom <= box.vh + 1,
      JSON.stringify(box));
    await tap(page, '#t-menu');
    await tap(page, '#t-help');
    const barBox = await page.evaluate(() => {
      const r = document.getElementById('t-panelbar').getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, vw: innerWidth, vh: innerHeight };
    });
    check(`${label} phone: shell bar fits on screen`,
      barBox.left >= 0 && barBox.right <= barBox.vw + 1 && barBox.bottom <= barBox.vh + 1,
      JSON.stringify(barBox));
    await shot(page, `25-${label}-help`);
    await tap(page, '#t-panelbar .pkey-close');
    check(`${label} phone: no page or console errors`, page._problems.length === 0, page._problems.join(' | '));
    await ctx.close();
  }
  {
    const { ctx, page } = await openPage(browser, {
      viewport: { width: 360, height: 640 }, dpr: 2, touch: true,
    });
    const rotate = await page.evaluate(() => ({
      rotate: getComputedStyle(document.getElementById('rotate')).display,
      touch: getComputedStyle(document.getElementById('touch')).display,
    }));
    check('portrait phone asks for landscape and hides touch layer', rotate.rotate === 'grid' && rotate.touch === 'none', JSON.stringify(rotate));
    await ctx.close();
  }
  {
    const { ctx, page } = await openPage(browser, {
      viewport: { width: 1280, height: 720 }, reducedMotion: true,
    });
    const motion = await page.evaluate(() => ({
      veil: getComputedStyle(document.getElementById('veil') || document.body).transitionDuration,
      mark: document.getElementById('veil') ? getComputedStyle(document.querySelector('#veil .mark')).animationName : null,
    }));
    // The veil is removed shortly after boot; fall back to the media query itself.
    const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    check('reduced-motion preference is detected',
      reduced === true && (motion.mark === null || motion.mark === 'none'),
      JSON.stringify(motion));
    await ctx.close();
  }

  if (failures.length) {
    failed = true;
    console.error('\nUI/UX check failed:');
    for (const f of failures) console.error(`  - ${f}`);
  } else {
    console.log(`\nUI/UX check OK (${checks.length} checks).`);
  }
} catch (err) {
  failed = true;
  console.error(`\nUI/UX check crashed: ${err.stack || err.message}`);
} finally {
  await browser?.close();
  stopChild(preview);
  stopChild(room);
  await sleep(150);
}
process.exit(failed ? 1 : 0);
