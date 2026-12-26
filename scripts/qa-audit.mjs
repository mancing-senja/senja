#!/usr/bin/env node
/** Senja QA audit: desktop, phone emulation, solo/offline, room, persistence.
 *
 *  Runs against the built game (dist/). By default it starts its own room
 *  server and two Vite preview servers on loopback ports, one with a room
 *  server and one without (to exercise solo play), using
 *  SENJA_DISABLE_PERSISTENCE=1 so no test profile reaches production.
 *
 *    npm run build
 *    node scripts/qa-audit.mjs
 *
 *  Options:
 *    --url <url>        use an existing online preview instead of spawning one
 *    --solo-url <url>   use an existing room-less preview for solo tests
 *    --out <dir>        evidence directory (default qa-out)
 *    --soft             always exit 0 (for triage while bugs are open)
 *
 *  Exit code is 1 when any check fails. Warnings/info never fail the run.
 *
 *  The headless browser here renders through SwiftShader (no GPU), so frame
 *  rate and boot timings are recorded as information only; they are not a
 *  substitute for measuring on a real laptop or phone. */

import { chromium } from 'playwright';
import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { createHash } from 'node:crypto';
import {
  existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync, openSync, closeSync,
} from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const OUT = resolve(ROOT, opt('--out', process.env.QA_OUT || 'qa-out'));
const SHOTS = join(OUT, 'screenshots');
mkdirSync(SHOTS, { recursive: true });

const PORT = Number(process.env.QA_PORT || 4391);
const ROOM_PORT = Number(process.env.QA_ROOM_PORT || 8791);
const SOLO_PORT = Number(process.env.QA_SOLO_PORT || 4392);
const DEAD_ROOM_PORT = Number(process.env.QA_DEAD_ROOM_PORT || 8798);
let ONLINE_URL = opt('--url', process.env.QA_URL || '');
let SOLO_URL = opt('--solo-url', process.env.QA_SOLO_URL || '');
if (!ONLINE_URL) ONLINE_URL = `http://127.0.0.1:${PORT}/`;
if (!SOLO_URL) SOLO_URL = `http://127.0.0.1:${SOLO_PORT}/`;

if (!existsSync(join(ROOT, 'dist', 'index.html'))) {
  console.error('dist/ belum ada. Jalankan `npm run build` dulu.');
  process.exit(2);
}

const children = [];
function killChildren() {
  for (const c of children) {
    try { process.kill(-c.pid, 'SIGTERM'); } catch { try { c.kill('SIGTERM'); } catch { /* gone */ } }
  }
}
process.on('exit', killChildren);
process.on('SIGINT', () => { killChildren(); process.exit(130); });

function portFree(port) {
  return new Promise((res) => {
    const s = net.createServer();
    s.once('error', () => res(false));
    s.once('listening', () => s.close(() => res(true)));
    s.listen(port, '127.0.0.1');
  });
}
function portOpen(port, host = '127.0.0.1') {
  return new Promise((res) => {
    const s = net.connect({ port, host });
    s.once('connect', () => { s.destroy(); res(true); });
    s.once('error', () => res(false));
    setTimeout(() => { s.destroy(); res(false); }, 500);
  });
}
async function waitFor(fn, timeoutMs = 20000, everyMs = 150) {
  const t0 = Date.now();
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() - t0 > timeoutMs) return null;
    await sleep(everyMs);
  }
}
function spawnLogged(name, cmd, cmdArgs, env) {
  const logPath = join(OUT, `${name}.log`);
  const fd = openSync(logPath, 'w');
  const child = spawn(cmd, cmdArgs, {
    cwd: ROOT,
    env: { ...process.env, ...env },
    stdio: ['ignore', fd, fd],
    detached: true,
  });
  closeSync(fd);
  children.push(child);
  return child;
}
const NPX = process.platform === 'win32' ? 'npx.cmd' : 'npx';

async function ensureServers() {
  if (!opt('--url', '') && !process.env.QA_URL) {
    for (const [label, port] of [['preview', PORT], ['room', ROOM_PORT]]) {
      if (!(await portFree(port))) throw new Error(`Port ${port} (${label}) sedang dipakai. Set QA_PORT/QA_ROOM_PORT atau pakai --url.`);
    }
    spawnLogged('server-room', NPX, ['tsx', 'src/server/index.ts'], {
      SENJA_PORT: String(ROOM_PORT), SENJA_DISABLE_PERSISTENCE: '1',
    });
    const roomUp = await waitFor(() => portOpen(ROOM_PORT), 15000, 200);
    if (!roomUp) throw new Error('Server room tidak siap.');
    spawnLogged('server-preview', NPX, ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
      SENJA_PORT: String(ROOM_PORT),
    });
    const up = await waitFor(async () => { try { return (await fetch(ONLINE_URL)).ok; } catch { return false; } }, 15000, 200);
    if (!up) throw new Error('Preview online tidak siap.');
  }
  if (!opt('--solo-url', '') && !process.env.QA_SOLO_URL) {
    if (!(await portFree(SOLO_PORT))) throw new Error(`Port ${SOLO_PORT} (solo) sedang dipakai. Set QA_SOLO_PORT atau pakai --solo-url.`);
    spawnLogged('server-solo', NPX, ['vite', 'preview', '--port', String(SOLO_PORT), '--strictPort', '--host', '127.0.0.1'], {
      SENJA_PORT: String(DEAD_ROOM_PORT), // nothing listens here: the client must fall back to solo
    });
    const up = await waitFor(async () => { try { return (await fetch(SOLO_URL)).ok; } catch { return false; } }, 15000, 200);
    if (!up) throw new Error('Preview solo tidak siap.');
  }
}

// ---------------------------------------------------------------------------
// Results

const results = [];
let GROUP = '';
const counts = { pass: 0, fail: 0, warn: 0, info: 0 };
function setGroup(name) { GROUP = name; console.log(`\n== ${name} ==`); }
function record(status, name, detail = '') {
  results.push({ group: GROUP, name, status, detail });
  counts[status]++;
  const tag = status.toUpperCase().padEnd(4);
  console.log(`  [${tag}] ${name}${detail ? ` :: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}` : ''}`);
}
const pass = (n, d) => record('pass', n, d);
const fail = (n, d) => record('fail', n, d);
const warn = (n, d) => record('warn', n, d);
const info = (n, d) => record('info', n, d);
const expect = (name, cond, detail) => (cond ? pass(name, detail) : fail(name, detail));
function brief(v, max = 220) {
  const s = typeof v === 'string' ? v : JSON.stringify(v);
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

// ---------------------------------------------------------------------------
// Browser helpers

function initScript(opts) {
  const { seed = {}, name, fakeClock = false, roster = false } = opts || {};
  if (name) localStorage.setItem('senja.name', name);
  for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
  if (fakeClock) {
    const realNow = Date.now.bind(Date);
    window.__fakeAdvance = 0;
    Date.now = () => realNow() + window.__fakeAdvance;
  }
  if (roster) {
    window.__roster = [];
    window.addEventListener('senja:players', (e) => { window.__roster = e.detail; });
  }
  // Wrap AudioContext so the audit can confirm one is created and running
  // after the first gesture without changing how the game makes sound.
  const RealAC = window.AudioContext || window.webkitAudioContext;
  if (RealAC) {
    const Wrapped = function (...a) {
      const ctx = new RealAC(...a);
      (window.__qaAudio = window.__qaAudio || []).push(ctx);
      return ctx;
    };
    Wrapped.prototype = RealAC.prototype;
    window.AudioContext = Wrapped;
    if (window.webkitAudioContext) window.webkitAudioContext = Wrapped;
  }
}

const SESSION = { 'senja.face': '1234567', 'senja.look': '3' };

async function newSession(browser, opts = {}) {
  const {
    viewport = { width: 1280, height: 720 }, touch = false, mobile = false,
    deviceScaleFactor = 1, seed = {}, name = 'Vera QA', fakeClock = false,
    roster = false, url = ONLINE_URL, boot = true, throttle = true,
  } = opts;
  const ctx = await browser.newContext({
    viewport, hasTouch: touch, isMobile: mobile, deviceScaleFactor,
  });
  const page = await ctx.newPage();
  const bag = {
    consoleErrors: [], warnings: [], pageErrors: [], badResponses: [],
    requests: [], requestOrigins: new Set(), wsCount: 0, wsSent: [], wsRecv: [],
  };
  page.on('console', (m) => {
    if (m.type() === 'error') bag.consoleErrors.push(m.text());
    else if (m.type() === 'warning') bag.warnings.push(m.text());
  });
  page.on('pageerror', (e) => bag.pageErrors.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) bag.badResponses.push({ status: r.status(), url: r.url() }); });
  page.on('request', (r) => {
    bag.requests.push(r.url());
    try { bag.requestOrigins.add(new URL(r.url()).origin); } catch { /* data: etc. */ }
  });
  page.on('websocket', (ws) => {
    bag.wsCount++;
    ws.on('framesent', (f) => bag.wsSent.push(String(f.payload)));
    ws.on('framereceived', (f) => bag.wsRecv.push(String(f.payload)));
  });
  if (Object.keys(seed).length || name || fakeClock || roster) {
    await page.addInitScript(initScript, { seed, name, fakeClock, roster });
  }
  const session = { ctx, page, bag, timings: {} };
  if (boot) await bootSession(session, url, throttle);
  return session;
}

async function bootSession(s, url, throttle = true) {
  const t0 = Date.now();
  await s.page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await s.page.waitForFunction(() => !!window.__dbg, null, { timeout: 45000 });
  s.timings.tDbg = Date.now() - t0;
  await s.page.waitForFunction(() => !document.getElementById('veil'), null, { timeout: 45000 }).catch(() => {});
  s.timings.tVeil = Date.now() - t0;
  await s.page.waitForTimeout(350);
  if (throttle) {
    // Software rendering makes every real frame cost ~0.5s, which queues up
    // page.evaluate calls. Tests drive the simulation through __step/__snap
    // instead, so let the rAF loop tick only rarely after boot.
    await s.page.evaluate(() => {
      window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 2500);
    });
  }
}

const step = (page, n = 1) => page.evaluate((n) => window.__step(n), n);
const dbg = (page) => page.evaluate(() => window.__dbg());
const snapFrame = (page) => page.evaluate(() => window.__snap());
async function press(page, key, steps = 1) {
  await page.keyboard.press(key);
  if (steps) await step(page, steps);
  await page.waitForTimeout(25);
}
async function tp(page, tx, ty) {
  await page.evaluate(([x, y]) => window.__tp(x, y), [tx, ty]);
  await step(page, 2);
  await page.waitForTimeout(25);
}
async function shot(page, name) {
  await snapFrame(page);
  const path = join(SHOTS, name);
  await page.screenshot({ path });
  return path;
}
async function waitForOnline(page, timeoutMs = 12000) {
  const ok = await waitFor(async () => (await dbg(page)).net === 'online', timeoutMs, 150);
  return !!ok;
}
function shortHash(buf) { return createHash('sha1').update(buf).digest('hex').slice(0, 10); }

// ---------------------------------------------------------------------------
// Static checks

function staticChecks() {
  setGroup('0. Statis & artefak build');
  try {
    const commit = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
    const subject = spawnSync('git', ['log', '-1', '--pretty=%s'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
    info('Commit yang diuji', `${commit} ${subject}`);
    const status = spawnSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
    if (status && !flag('--dirty-ok')) info('Worktree berubah (wajar saat QA menulis skrip ini)', status.split('\n').slice(0, 4).join(' | '));

    const assetDir = join(ROOT, 'dist', 'assets');
    const assets = readdirSync(assetDir).filter((f) => f.endsWith('.js') || f.endsWith('.css'));
    let bytes = 0;
    let urls = [];
    for (const f of assets) {
      const text = readFileSync(join(assetDir, f), 'utf8');
      bytes += Buffer.byteLength(text);
      urls = urls.concat([...text.matchAll(/https?:\/\/[A-Za-z0-9./_%?=&:-]+/g)].map((m) => m[0]));
    }
    expect('Bundle tidak merujuk domain eksternal', urls.length === 0, urls.slice(0, 5));
    info('Ukuran bundel (mentah)', `${assets.join(', ')} = ${(bytes / 1024).toFixed(1)} KB`);

    const html = readFileSync(join(ROOT, 'dist', 'index.html'), 'utf8');
    expect('Tidak ada skrip/CDN eksternal di index.html', !/(src|href)=["']https?:/i.test(html));

    const indexSrc = readFileSync(join(ROOT, 'index.html'), 'utf8');
    const canvasTag = indexSrc.match(/<canvas[^>]*>/i)?.[0] || '';
    if (!/aria-label|role=/.test(canvasTag)) {
      warn('Aksesibilitas: canvas game tanpa label peran', canvasTag || '(tag canvas tidak ditemukan)');
    }
    info('Petunjuk aksesibilitas DOM', 'Tombol sentuh punya teks/aria-label; isi canvas (HUD, dialog, panel) tidak terbaca pembaca layar.');
  } catch (err) {
    fail('Pemeriksaan statis selesai', err.message);
  }
}

// ---------------------------------------------------------------------------
// 1. Fresh desktop visitor: creator, movement, reload

async function freshCreatorGroup(browser) {
  setGroup('1. Desktop pemain baru (pembuat karakter & mulai)');
  const s = await newSession(browser, { name: '', seed: {}, boot: false });
  try {
    await bootSession(s, ONLINE_URL);
    const page = s.page;
    expect('Boot tanpa error halaman', s.bag.pageErrors.length === 0, s.bag.pageErrors.slice(0, 2));
    expect('Boot tanpa console.error', s.bag.consoleErrors.length === 0, s.bag.consoleErrors.slice(0, 2));
    await shot(page, 'd00-pembuat-karakter.png');
    const initialName = await page.evaluate(() => localStorage.getItem('senja.name') || '');
    expect('Nama awal disarankan otomatis', initialName.length > 0, initialName);

    // Row 0 is the name input: Enter starts typing. Clear the suggestion,
    // type a name, finish typing, move through the 10 appearance rows and
    // confirm with Enter.
    await press(page, 'Enter', 1);
    for (let i = 0; i < initialName.length; i++) await press(page, 'Backspace', 1);
    await page.keyboard.type('Vera', { delay: 10 });
    await press(page, 'Enter', 1);
    for (let i = 0; i < 10; i++) await press(page, 'ArrowDown', 1);
    const beforeConfirm = await dbg(page);
    await press(page, 'Enter', 2);
    await page.waitForTimeout(600);
    await step(page, 4);
    const after = await page.evaluate(() => ({
      face: localStorage.getItem('senja.face'), name: localStorage.getItem('senja.name'),
      look: localStorage.getItem('senja.look'),
    }));
    expect('Konfirmasi pembuat karakter menyimpan nama', after.name === 'Vera', after.name);
    expect('Konfirmasi menyimpan kode wajah kustom', /^\d+$/.test(after.face || ''), after.face);
    expect('Layar pembuat karakter tertutup dan dunia mulai', Number.isFinite(beforeConfirm.px) && after.face !== null, brief(after));
    await shot(page, 'd01-dunia-setelah-karakter.png');

    const x0 = (await dbg(page)).px;
    await page.keyboard.down('d'); await step(page, 20); await page.keyboard.up('d'); await step(page, 1);
    const x1 = (await dbg(page)).px;
    expect('Pemain bisa bergerak setelah membuat karakter', x1 > x0 + 5, `px ${x0} -> ${x1}`);

    // Reload: the creator must not reappear; movement must work immediately.
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !!window.__dbg, null, { timeout: 45000 });
    await page.waitForTimeout(500);
    await page.evaluate(() => { window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 2500); });
    await step(page, 2);
    const r0 = (await dbg(page)).px;
    await page.keyboard.down('d'); await step(page, 20); await page.keyboard.up('d'); await step(page, 1);
    const r1 = (await dbg(page)).px;
    const ls = await page.evaluate(() => ({ face: localStorage.getItem('senja.face'), name: localStorage.getItem('senja.name') }));
    expect('Muat ulang: karakter tersimpan, pembuat tidak muncul lagi', ls.name === 'Vera' && ls.face === after.face && r1 > r0 + 5, `px ${r0} -> ${r1}, ${brief(ls)}`);
    await shot(page, 'd02-muat-ulang-langsung-jalan.png');
    expect('Tidak ada error halaman sepanjang alur', s.bag.pageErrors.length === 0, s.bag.pageErrors.slice(0, 2));
  } finally {
    await s.ctx.close();
  }
}

// ---------------------------------------------------------------------------
// 2. Desktop online core loop

async function desktopCoreGroup(browser) {
  setGroup('2. Desktop online: gerak, hari, panel, NPC, memancing, pesanan, toko, kebun, simpan');
  const roomHash = '#qa' + Math.random().toString(36).slice(2, 8).padEnd(6, '0');
  const s = await newSession(browser, {
    seed: SESSION, name: 'Vera QA', url: ONLINE_URL + roomHash,
  });
  const page = s.page;
  try {
    const online = await waitForOnline(page);
    expect('Masuk room online', online, brief({ net: (await dbg(page)).net, room: (await dbg(page)).room, hash: roomHash }));
    if (!online) return;
    await step(page, 2);
    let d = await dbg(page);
    const room = d.room;
    info('Waktu boot headless (info, software render)', brief(s.timings));
    expect('State awal pemain baru', d.coins === 30 && d.basket === 0 && d.guide.step === 'sapa_warga' && d.orders.length === 3,
      brief({ coins: d.coins, basket: d.basket, guide: d.guide, orders: d.orders.map((o) => o.kind) }));
    expect('Dunia punya 7 spot & 12 petak kebun', await page.evaluate(() => window.__map().spots.length === 7 && window.__map().plots.length === 12));
    await shot(page, 'd03-dunia-online.png');

    // --- movement + collision on the dock edge
    const m0 = await dbg(page);
    await page.keyboard.down('ArrowRight'); await step(page, 20); await page.keyboard.up('ArrowRight'); await step(page, 1);
    const m1 = await dbg(page);
    await page.keyboard.down('ArrowLeft'); await step(page, 20); await page.keyboard.up('ArrowLeft'); await step(page, 1);
    const m2 = await dbg(page);
    expect('Gerak panah kanan/kiri menggerakkan pemain', m1.px > m0.px + 5 && m2.px < m1.px - 5, `px ${m0.px} -> ${m1.px} -> ${m2.px}`);
    await tp(page, 75.5, 5.2);
    await page.keyboard.down('w'); await step(page, 60); await page.keyboard.up('w'); await step(page, 1);
    const c1 = await dbg(page);
    await page.keyboard.down('w'); await step(page, 40); await page.keyboard.up('w'); await step(page, 1);
    const c2 = await dbg(page);
    expect('Ujung dermaga menahan pemain (tidak tembus ke air)', Math.abs(c2.py - c1.py) < 0.6 && c1.py >= 44 && c1.py <= 60,
      `py ${m2.py} (awal) -> ${c1.py} (60 langkah) -> ${c2.py} (40 langkah lagi)`);
    await page.keyboard.down('s'); await step(page, 30); await page.keyboard.up('s'); await step(page, 1);
    const c3 = await dbg(page);
    expect('Pemain bisa berjalan kembali menjauh dari tepi', c3.py > c2.py + 3, `py ${c2.py} -> ${c3.py}`);

    // --- audio context after gestures
    const audio = await page.evaluate(() => ({
      count: (window.__qaAudio || []).length,
      states: (window.__qaAudio || []).map((c) => c.state),
    }));
    if (audio.count > 0 && audio.states.some((x) => x === 'running')) pass('AudioContext dibuat dan berjalan setelah gestur', brief(audio));
    else warn('AudioContext belum berjalan di headless', brief(audio));

    // --- lighting at three times of day (the room clock itself follows the
    // server in online mode; the local clock is verified in the solo group)
    await page.evaluate(() => window.__snap(0.34, 1)); await page.screenshot({ path: join(SHOTS, 'd04-pagi.png') });
    await page.evaluate(() => window.__snap(0.63, 1)); await page.screenshot({ path: join(SHOTS, 'd05-sore.png') });
    await page.evaluate(() => window.__snap(0.86, 1)); await page.screenshot({ path: join(SHOTS, 'd06-malam.png') });
    await page.evaluate(() => window.__setTime(0.3)); await step(page, 1);
    pass('Tangkapan layar pencahayaan pagi/sore/malam diambil', 'd04-pagi.png, d05-sore.png, d06-malam.png');

    // --- panels (rendered to canvas; screenshots are the evidence)
    for (const [key, file] of [['h', 'd07-bantuan.png'], ['j', 'd08-jurnal.png'], ['k', 'd09-peta.png'], ['o', 'd10-pesanan.png'], ['b', 'd11-papan.png']]) {
      await press(page, key, 1);
      await shot(page, file);
      await press(page, key, 1);
    }
    expect('Panel H/J/K/O/B terbuka tanpa error', s.bag.pageErrors.length === 0, s.bag.pageErrors.slice(0, 2));

    // --- NPC conversation + regression check for the repeat-test switch
    const npcs = await page.evaluate(() => window.__npcs());
    d = await dbg(page);
    const npc = npcs.map((n) => ({ ...n, dist: Math.hypot(n.x - d.px, n.y - d.py) })).sort((a, b) => a.dist - b.dist)[0];
    const mindBefore = await page.evaluate((name) => {
      try {
        const arr = JSON.parse(localStorage.getItem('senja.minds.v1') || '[]');
        const hit = Array.isArray(arr) ? (arr.find((m) => m && m.id === 'tarno') || arr.find((m) => Array.isArray(m.memories) && m.memories.some((x) => x && x.subject === name))) : null;
        return hit ? { id: hit.id, met: hit.met, lastDay: hit.lastDay } : null;
      } catch { return null; }
    }, 'Vera QA');
    await page.evaluate(([x, y]) => window.__tp(x, y), [npc.x / 16, npc.y / 16 + 0.9]);
    await step(page, 2);
    await press(page, 'e', 2);
    await page.waitForTimeout(700);
    await step(page, 6);
    d = await dbg(page);
    const talkedOk = d.guide.done.includes('sapa_warga');
    expect(`Ngobrol dengan ${npc.name} memicu panduan langkah 1`, talkedOk, brief(d.guide));
    await shot(page, 'd12-dialog-npc.png');
    const npcTalkCalls1 = s.bag.requests.filter((u) => u.includes('/api/npc-talk')).length;
    const mindAfter1 = await page.evaluate((name) => {
      try {
        const arr = JSON.parse(localStorage.getItem('senja.minds.v1') || '[]');
        const hit = Array.isArray(arr) ? (arr.find((m) => m && m.id === 'tarno') || arr.find((m) => Array.isArray(m.memories) && m.memories.some((x) => x && x.subject === name))) : null;
        return hit ? { id: hit.id, met: hit.met, lastDay: hit.lastDay } : null;
      } catch { return null; }
    }, 'Vera QA');
    // Wait out the dialogue hold and talk to the same NPC again on the same day.
    await step(page, 470);
    await press(page, 'e', 2);
    await page.waitForTimeout(700);
    await step(page, 4);
    const npcTalkCalls2 = s.bag.requests.filter((u) => u.includes('/api/npc-talk')).length;
    if (npcTalkCalls1 === 1) pass('Percakapan NPC memanggil /api/npc-talk sekali', '1 panggilan');
    else info('Panggilan /api/npc-talk setelah ngobrol pertama', npcTalkCalls1);
    const repeatOk = npcTalkCalls2 === npcTalkCalls1 && mindAfter1 && mindAfter1.met >= 1;
    expect('NPC: batas 1 percakapan per hari & hubungan (met) tercatat [regresi BUG-001]', !!repeatOk,
      brief({ panggilanPertama: npcTalkCalls1, panggilanKedua: npcTalkCalls2, sebelum: mindBefore, sesudah: mindAfter1 }));
    if (!repeatOk) warn('BUG-001: mode uji NPC_AI_REPEAT_TESTING masih true di main', 'Percakapan kedua di hari yang sama tetap memanggil AI dan met/lastDay tidak disimpan.');

    // --- first fish: deterministic seam (real cast/reel is exercised in group 2b)
    const fishMsg = await page.evaluate(() => window.__catch('wader', 'biasa')); await step(page, 3);
    d = await dbg(page);
    expect('Tangkapan pertama lewat jalur handleCatch (ikan, jurnal, tonggak, panduan)',
      d.basket === 1 && Object.keys(d.journal).length === 1 && d.milestones.includes('spesies:1') && d.guide.done.includes('lepas_kail') && d.coins === 80,
      brief({ fishMsg, basket: d.basket, journal: Object.keys(d.journal), milestones: d.milestones, coins: d.coins, guide: d.guide.done }));
    await shot(page, 'd13-tangkapan-pertama.png');

    // --- daily order: catch the requested fish (test seam) and hand it in
    d = await dbg(page);
    const order0 = d.orders[0];
    await page.evaluate(([id]) => window.__catch(id, 'biasa'), [order0.speciesId]); await step(page, 3);
    d = await dbg(page);
    const coinsBeforeOrder = d.coins, basketBeforeOrder = d.basket;
    expect('Pesanan 0 siap setelah ikan yang diminta masuk keranjang', d.orders[0].ready === true, order0.request);
    await press(page, 'o', 1);
    await shot(page, 'd14-pesanan-siap-setor.png');
    await press(page, '1', 3);
    d = await dbg(page);
    expect('Setor pesanan 1: selesai, koin & keranjang berubah benar',
      d.orders[0].done === true && d.coins === coinsBeforeOrder + order0.coins && d.basket === basketBeforeOrder - 1,
      brief({ done: d.orders[0].done, coins: `${coinsBeforeOrder}->${d.coins} (+${order0.coins})`, basket: `${basketBeforeOrder}->${d.basket}` }));
    await press(page, 'o', 1); // close orders

    // --- seed sign: buy one tomato seed
    const seedPos = await page.evaluate(() => { const m = window.__map(); const p = m.props.find((p) => p.kind === 'sign' && p.role === 'seed') || m.props.find((p) => p.kind === 'sign'); return { x: p.x, y: p.y }; });
    await tp(page, Math.floor(seedPos.x / 16), Math.floor(seedPos.y / 16) + 1);
    await step(page, 2);
    const coinsBeforeSeed = (await dbg(page)).coins;
    const seedsBefore = JSON.parse(await page.evaluate(() => localStorage.getItem('senja.farm.v1') || '{}')).seeds || {};
    await press(page, 'e', 3);
    d = await dbg(page);
    const farmAfterSeed = JSON.parse(await page.evaluate(() => localStorage.getItem('senja.farm.v1') || '{}'));
    expect('Beli bibit di papan bibit: koin berkurang, stok bibit bertambah',
      d.coins === coinsBeforeSeed - 10 && (farmAfterSeed.seeds?.tomat ?? 0) === (seedsBefore.tomat ?? 0) + 1 && d.guide.done.includes('beli_bibit'),
      brief({ coins: `${coinsBeforeSeed}->${d.coins}`, tomat: `${seedsBefore.tomat}->${farmAfterSeed.seeds?.tomat}`, guide: d.guide.done }));

    // --- tackle presets (R/F/T/Y work anywhere; buying at the stall is in group 2c)
    const beforePresets = await dbg(page);
    await press(page, 'r', 1);
    const afterBaitCycle = await dbg(page);
    expect('R: ganti jenis umpan', afterBaitCycle.bait.label !== beforePresets.bait.label, `${beforePresets.bait.label} -> ${afterBaitCycle.bait.label}`);
    await press(page, 'f', 1);
    const afterDrag = await dbg(page);
    expect('F: ganti drag reel', afterDrag.drag.label !== beforePresets.drag.label, `${beforePresets.drag.label} -> ${afterDrag.drag.label}`);
    await press(page, 't', 1);
    const afterAction = await dbg(page);
    expect('T: ganti rod action', afterAction.action.label !== beforePresets.action.label, `${beforePresets.action.label} -> ${afterAction.action.label}`);
    await press(page, 'y', 1);
    const afterHook = await dbg(page);
    expect('Y: ganti ukuran kail', afterHook.hookSize.label !== beforePresets.hookSize.label, `${beforePresets.hookSize.label} -> ${afterHook.hookSize.label}`);

    // --- shared plot: till, plant, water (server is authoritative when online)
    const plots = await page.evaluate(() => window.__map().plots);
    const p0 = plots[0];
    await tp(page, p0.tx + 1, p0.ty + 1);
    await press(page, 'e', 3);
    let plot = await page.evaluate(() => window.__plots()[0]);
    const waitPlot = async (want) => {
      for (let i = 0; i < 60; i++) {
        const st = await page.evaluate(() => window.__plots()[0]);
        if (want(st)) return st;
        await step(page, 2); await page.waitForTimeout(60);
      }
      return page.evaluate(() => window.__plots()[0]);
    };
    plot = await waitPlot((p) => p && p.stage === 0);
    expect('Cangkul petak di server room', plot?.stage === 0, brief(plot));
    await press(page, 'e', 3);
    plot = await waitPlot((p) => p && p.crop === 'tomat' && p.stage === 1);
    expect('Tanam bibit tomat di petak', plot?.crop === 'tomat' && plot?.stage === 1, brief(plot));
    await press(page, 'e', 3);
    plot = await waitPlot((p) => p && p.watered === true);
    d = await dbg(page);
    expect('Siram petak & panduan tanam-siram selesai', plot?.watered === true && d.guide.done.includes('tanam_siram'), brief({ plot, guide: d.guide.done }));
    await shot(page, 'd17-kebun-ditanam.png');

    // --- lore marker
    const marker = await page.evaluate(() => { const m = window.__map().props.find((p) => p.lore === 'rawa-tanda') || window.__map().props.find((p) => p.lore); return { x: m.x, y: m.y, id: m.lore }; });
    await tp(page, Math.floor(marker.x / 16), Math.floor(marker.y / 16));
    await press(page, 'e', 2);
    d = await dbg(page);
    const loreStore = await page.evaluate(() => localStorage.getItem('senja.lore.v1') || '');
    expect('Baca catatan sejarah: tersimpan & panduan tercentang', loreStore.includes(marker.id) && d.guide.done.includes('baca_prasasti'), brief({ marker: marker.id, loreStore: loreStore.slice(0, 80), guide: d.guide.done }));
    await shot(page, 'd18-catatan-sejarah.png');
    await press(page, 'e', 1); // close note

    // --- sell the remaining basket at the crate -> finishes the first-day guide
    const cratePos = await page.evaluate(() => { const m = window.__map(); const p = m.props.find((p) => p.kind === 'crate' && p.role === 'sell') || m.props.find((p) => p.kind === 'crate'); return { x: p.x, y: p.y }; });
    await tp(page, Math.floor(cratePos.x / 16), Math.floor(cratePos.y / 16) + 1);
    await step(page, 2);
    const beforeSell = await dbg(page);
    await press(page, 'e', 4);
    d = await dbg(page);
    expect('Jual hasil di keranjang desa: koin naik, keranjang kosong, panduan selesai',
      d.basket === 0 && d.coins > beforeSell.coins && d.guide.finished === true && d.guide.done.length === 6,
      brief({ coins: `${beforeSell.coins}->${d.coins}`, basket: d.basket, guide: d.guide }));
    await shot(page, 'd19-panduan-selesai.png');

    // --- persistence across reload
    d = await dbg(page);
    const tackleBefore = await page.evaluate(() => localStorage.getItem('senja.tackle'));
    const farmBefore = await page.evaluate(() => localStorage.getItem('senja.farm.v1'));
    const loreBefore = await page.evaluate(() => localStorage.getItem('senja.lore.v1'));
    const before = {
      coins: d.coins, basket: d.basket, journal: Object.keys(d.journal).sort(), milestones: [...d.milestones].sort(),
      guide: d.guide, title: d.title, bait: d.bait, drag: d.drag.id, action: d.action.id, hook: d.hookSize.id,
      orders: d.orders.map((o) => ({ slot: o.slot, kind: o.kind, done: o.done, ready: o.ready })),
      tackle: tackleBefore, farm: farmBefore, lore: loreBefore,
    };
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !!window.__dbg, null, { timeout: 45000 });
    await page.waitForTimeout(400);
    await page.evaluate(() => { window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 2500); });
    const onlineAfter = await waitForOnline(page);
    await step(page, 3);
    d = await dbg(page);
    const after = {
      coins: d.coins, basket: d.basket, journal: Object.keys(d.journal).sort(), milestones: [...d.milestones].sort(),
      guide: d.guide, title: d.title, bait: d.bait, drag: d.drag.id, action: d.action.id, hook: d.hookSize.id,
      orders: d.orders.map((o) => ({ slot: o.slot, kind: o.kind, done: o.done, ready: o.ready })),
      tackle: await page.evaluate(() => localStorage.getItem('senja.tackle')),
      farm: await page.evaluate(() => localStorage.getItem('senja.farm.v1')),
      lore: await page.evaluate(() => localStorage.getItem('senja.lore.v1')),
    };
    expect('Muat ulang halaman: room tersambung lagi', onlineAfter && d.room === room, brief({ room: d.room, expected: room }));
    expect('Muat ulang halaman: state persis sama (koin, jurnal, panduan, pesanan, tackle, kebun, lore)',
      JSON.stringify(before) === JSON.stringify(after),
      brief({ coins: `${before.coins}->${after.coins}`, guide: after.guide?.done?.length, orders: after.orders, journal: after.journal, milestones: after.milestones, bait: after.bait }));
    await shot(page, 'd20-setelah-muat-ulang.png');

    // --- error & network summary for this whole session
    const httpBad = s.bag.badResponses.filter((r) => !r.url.includes('/api/npc-talk'));
    const consoleBad = s.bag.consoleErrors.filter((t) => !/npc-talk|404 \(Not Found\)/.test(t));
    expect('Tidak ada pageerror di alur utama', s.bag.pageErrors.length === 0, s.bag.pageErrors.slice(0, 3));
    expect('Tidak ada HTTP error selain endpoint NPC AI lokal', httpBad.length === 0, httpBad.slice(0, 4));
    expect('Tidak ada console.error tak terduga', consoleBad.length === 0, consoleBad.slice(0, 4));
    const origins = [...s.bag.requestOrigins];
    expect('Semua permintaan hanya ke origin game (tanpa domain luar)', origins.length === 1 && origins[0] === new URL(ONLINE_URL).origin, origins);
    expect('Koneksi WebSocket room aktif', s.bag.wsCount >= 1 && s.bag.wsSent.some((f) => f.includes('"t":"join"')), brief({ ws: s.bag.wsCount, sent: s.bag.wsSent.length, recv: s.bag.wsRecv.length }));
    const npc404 = s.bag.badResponses.filter((r) => r.url.includes('/api/npc-talk'));
    if (npc404.length) {
      warn('Endpoint /api/npc-talk tidak tersedia di preview lokal (404), fallback dialog tetap jalan',
        `${npc404.length} panggilan 404; deploy Vercel punya fungsi api/npc-talk.ts, build self-host tidak.`);
    }
    info('Ringkasan jaringan sesi', brief({ requests: s.bag.requests.length, origins, wsSent: s.bag.wsSent.length, wsRecv: s.bag.wsRecv.length, consoleErrors: s.bag.consoleErrors.length, badResponses: s.bag.badResponses.length }));
  } finally {
    await s.ctx.close();
  }
}

// ---------------------------------------------------------------------------
// 2b. Real fishing: cast, wait, bite, strike and reel with the v2 state machine.
// Each attempt gets a fresh profile because a lost fight can break starter
// gear, which the game (correctly) then refuses to cast with until serviced.

async function fishingGroup(browser) {
  setGroup('2b. Memancing nyata: lempar, tunggu, strike, reel (alat awal)');
  const summaries = [];
  let anyBite = false, anyReel = false, landed = null, brokenGear = false;
  for (let attempt = 1; attempt <= 4 && !landed; attempt++) {
    const s = await newSession(browser, { seed: SESSION, name: 'Vera QA', url: SOLO_URL });
    const page = s.page;
    try {
      await page.waitForTimeout(600); await step(page, 2);
      await tp(page, 75.5, 5.2);
      await page.evaluate(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', bubbles: true }));
        for (let i = 0; i < 7; i++) window.__step(1);
        window.dispatchEvent(new KeyboardEvent('keyup', { key: 'w', bubbles: true }));
        window.__step(1);
      });
      const cast = await page.evaluate(() => {
        const send = (type, key) => window.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
        send('keydown', ' '); for (let i = 0; i < 22; i++) window.__step(1); send('keyup', ' '); window.__step(2);
        const seen = [window.__dbg().fishing];
        for (let i = 0; i < 1700; i++) {
          window.__step(2);
          const f = window.__dbg().fishing;
          if (seen[seen.length - 1] !== f) seen.push(f);
          if (f === 'bite' || f === 'miss' || f === 'idle') return { state: f, seen, steps: (i + 1) * 2 };
        }
        return { state: window.__dbg().fishing, seen, steps: 3400, timeout: true };
      });
      if (cast.state !== 'bite') { summaries.push({ attempt, cast: cast.state, seen: cast.seen, landed: false }); continue; }
      anyBite = true;
      if (!existsSync(join(SHOTS, 'f01-ikan-menggigit.png'))) await shot(page, 'f01-ikan-menggigit.png');
      const reel = await page.evaluate(() => {
        const send = (type, key) => window.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
        send('keydown', ' '); window.__step(1); send('keyup', ' '); window.__step(1);
        if (window.__dbg().fishing !== 'reel') return { struck: window.__dbg().fishing, outcome: window.__dbg().fishing, steps: 0 };
        const hist = []; let held = false; let outcome = 'timeout'; let steps = 0; let fcd = 0; let style = ''; const marks = [];
        for (let i = 0; i < 7200; i++) {
          const st = window.__dbg();
          if (st.fishing !== 'reel') { outcome = st.fishing; steps = i; break; }
          const r = st.reel; if (!style) style = r.style; hist.push(r.target);
          const delayed = hist.length > 11 ? hist[hist.length - 11] : r.target;
          let want = r.tension < delayed && r.tension < 0.93;
          if (r.tension <= 0.04) want = true;
          if (r.tension >= 0.96) want = false;
          if (want !== held) { send(want ? 'keydown' : 'keyup', ' '); held = want; }
          // A simple player model: follow the drag hint the game shows
          // ("F: drag ..."), and loosen early when the line slips hard.
          if (fcd <= 0) {
            let target = null;
            const adv = r.dragAdvice || '';
            if (adv.includes('longgar')) target = 'longgar';
            else if (adv.includes('seimbang')) target = 'seimbang';
            else if (adv.includes('kencang')) target = 'kencang';
            const shock = !!r.escape || r.dragSlip > 0.4 || (r.warning || '').includes('drag');
            if (!target && shock && st.drag.id !== 'longgar' && r.dragSlip > 0.35) target = 'longgar';
            if (target && target !== st.drag.id) { send('keydown', 'f'); send('keyup', 'f'); fcd = 4; }
          }
          fcd--;
          if (i % 400 === 0) marks.push({ i, phase: r.phase, prog: +r.progress.toFixed(2), t: +r.tension.toFixed(2), load: +r.load.toFixed(2), hold: +r.hookHold.toFixed(2), drag: st.drag.id });
          window.__step(1);
        }
        if (held) send('keyup', ' ');
        if (outcome === 'timeout') steps = 7200;
        const fin = window.__dbg();
        return { struck: true, outcome, steps, style, marks, gear: fin.gear, basket: fin.basket, species: Object.keys(fin.journal), final: fin.fishing, dragEnd: fin.drag.id };
      });
      if (reel.struck === true || reel.struck === 'reel') anyReel = true;
      const gear = reel.gear || (await dbg(page)).gear;
      if (gear && (gear.rod <= 0 || gear.line <= 0 || gear.hook <= 0)) brokenGear = true;
      const isLanded = reel.basket > 0 || reel.outcome === 'card';
      if (isLanded) {
        landed = { attempt, style: reel.style, steps: reel.steps, species: reel.species, gear, dragEnd: reel.dragEnd };
        await step(page, 30);
        await shot(page, 'f02-hasil-tangkapan.png');
      }
      summaries.push({ attempt, castStates: cast.seen, struck: reel.struck, style: reel.style, outcome: reel.outcome, steps: reel.steps, gear, landed: !!isLanded, species: reel.species });
    } finally { await s.ctx.close(); }
  }
  expect('Memancing nyata mencapai fase gigitan (cast -> wait -> nibble -> bite)', anyBite, brief(summaries));
  expect('Memancing nyata mencapai fase tarik (strike -> reel)', anyReel, brief(summaries));
  expect('Memancing nyata mendaratkan ikan dengan alat awal (maks 4 percobaan)', !!landed, brief({ landed, attempts: summaries }));
  if (brokenGear) {
    warn('Keseimbangan V2: alat awal patah pada sebagian percobaan memancing di Dermaga Tua',
      brief(summaries.filter((x) => x.gear && (x.gear.rod <= 0 || x.gear.line <= 0 || x.gear.hook <= 0))));
  }
  info('Ringkasan percobaan memancing nyata', brief(summaries, 600));
}

// ---------------------------------------------------------------------------
// 2c. Tackle stall: a fresh room starts at an early hour, before villagers
// wander in front of the stall (they take priority over the shop prompt).

async function shopGroup(browser) {
  setGroup('2c. Kios pancing: beli umpan (Q pindah tab, E beli)');
  let done = false;
  const tries = [];
  for (let attempt = 1; attempt <= 2 && !done; attempt++) {
    const s = await newSession(browser, {
      seed: SESSION, name: 'Vera QA', url: ONLINE_URL + '#sk' + Math.random().toString(36).slice(2, 8),
    });
    const page = s.page;
    try {
      const online = await waitForOnline(page);
      if (!online) { tries.push({ attempt, error: 'tidak online' }); continue; }
      await step(page, 2);
      const stand = await page.evaluate(() => {
        const m = window.__map();
        const stall = m.props.find((p) => p.kind === 'stall');
        if (!stall) return null;
        const npcs = window.__npcs();
        const offsets = [[-14, -10], [14, -10], [-14, 8], [14, 8], [-10, 14], [10, 14], [0, -16], [-16, -2], [16, -2]];
        for (const [dx, dy] of offsets) {
          const px = stall.x + dx, py = stall.y + dy;
          if (Math.hypot(dx, dy) > 29) continue;
          if (npcs.some((n) => Math.hypot(n.x - px, n.y - py) < 34)) continue;
          if (m.props.some((p) => p.lore && Math.hypot(p.x - px, p.y - py) < 32)) continue;
          return { tx: px / 16, ty: py / 16, dx, dy, npcDist: Math.min(...npcs.map((n) => Math.round(Math.hypot(n.x - px, n.y - py)))) };
        }
        return null;
      });
      if (!stand) { tries.push({ attempt, error: 'tidak ada titik berdiri yang bebas NPC' }); continue; }
      await page.evaluate(([x, y]) => window.__tp(x, y), [stand.tx, stand.ty]);
      await step(page, 2); await page.waitForTimeout(40);
      const guard = await page.evaluate(() => { const d = window.__dbg(); return { px: d.px, py: d.py, nearNpc: window.__npcs().filter((n) => Math.hypot(n.x - d.px, n.y - d.py) < 27).map((n) => n.name) }; });
      if (guard.nearNpc.length) { tries.push({ attempt, stand, guard, error: 'NPC lewat dekat kios' }); continue; }
      for (let i = 0; i < 3; i++) await press(page, 'q', 1); // rod -> line -> hook -> bait
      const before = await dbg(page);
      await press(page, 'e', 3);
      await page.waitForTimeout(80);
      const after = await dbg(page);
      const ok = after.bait.casts >= before.bait.casts + 6 && after.coins <= before.coins - 12;
      tries.push({ attempt, stand, guard, before: { bait: before.bait, coins: before.coins }, after: { bait: after.bait, coins: after.coins }, ok });
      if (ok) {
        done = true;
        await shot(page, 't01-kios-pancing.png');
      }
    } finally { await s.ctx.close(); }
  }
  expect('Kios: Q ke tab umpan lalu E membeli umpan (casts +6, koin -12)', done, brief(tries));
  if (!done) info('Detail percobaan kios', brief(tries, 500));
}

// ---------------------------------------------------------------------------
// 3. Solo / offline (no room server): full first-day guide, crop growth, 3 orders, reload

async function soloGroup(browser) {
  setGroup('3. Solo tanpa server room: panduan hari pertama, tumbuh-panen, 3 pesanan, siklus hari, muat ulang');
  const s = await newSession(browser, {
    seed: { ...SESSION }, name: 'Vera Solo', fakeClock: true, url: SOLO_URL,
  });
  const page = s.page;
  try {
    await page.waitForTimeout(900);
    await step(page, 3);
    let d = await dbg(page);
    expect('Tanpa server room, game tetap jalan (mode solo)', d.net !== 'online' && d.coins === 30, brief({ net: d.net, coins: d.coins }));
    await page.keyboard.down('d'); await step(page, 20); await page.keyboard.up('d'); await step(page, 1);
    const moved = await dbg(page);
    expect('Gerak tetap bekerja di mode solo', moved.px > d.px + 5, `px ${d.px} -> ${moved.px}`);
    const clock0 = (await dbg(page)).time;
    // 600 langkah = 10 detik simulasi = 0.00833 hari; __dbg membulatkan 3 desimal.
    await step(page, 600);
    const clock1 = (await dbg(page)).time;
    const expectedClock = 600 / 60 / 1200;
    expect('Jam dunia lokal maju sesuai simulasi (siklus hari 20 menit)', Math.abs((clock1 - clock0) - expectedClock) < 0.0011,
      `delta ${(clock1 - clock0).toFixed(5)} vs ${expectedClock.toFixed(5)}`);
    await shot(page, 's00-solo-dunia.png');

    // --- first-day guide: talk, catch, sell, buy, plant+water, read
    const npcs = await page.evaluate(() => window.__npcs());
    d = await dbg(page);
    const npc = npcs.map((n) => ({ ...n, dist: Math.hypot(n.x - d.px, n.y - d.py) })).sort((a, b) => a.dist - b.dist)[0];
    await page.evaluate(([x, y]) => window.__tp(x, y), [npc.x / 16, npc.y / 16 + 0.9]); await step(page, 2);
    await press(page, 'e', 2); await page.waitForTimeout(500); await step(page, 4);
    d = await dbg(page);
    expect('Solo: ngobrol dengan warga (langkah panduan 1)', d.guide.done.includes('sapa_warga'), brief(d.guide));

    d = await dbg(page);
    const orderFish = d.orders[0];
    const catchNow = await page.evaluate(([id]) => window.__catch(id, 'biasa'), [orderFish.speciesId]);
    await step(page, 3);
    d = await dbg(page);
    expect('Solo: dapat ikan pertama & tonggak koleksi', d.basket === 1 && d.milestones.includes('spesies:1') && d.guide.done.includes('lepas_kail'), brief({ fish: catchNow, coins: d.coins, guide: d.guide.done, milestones: d.milestones }));

    const cratePos = await page.evaluate(() => { const m = window.__map(); const p = m.props.find((p) => p.kind === 'crate' && p.role === 'sell') || m.props.find((p) => p.kind === 'crate'); return { x: p.x, y: p.y }; });
    await tp(page, Math.floor(cratePos.x / 16), Math.floor(cratePos.y / 16) + 1);
    const coinsBeforeSell = (await dbg(page)).coins;
    await press(page, 'e', 3);
    d = await dbg(page);
    expect('Solo: jual ikan di keranjang desa', d.basket === 0 && d.coins > coinsBeforeSell && d.guide.done.includes('jual_keranjang'), brief({ coins: `${coinsBeforeSell}->${d.coins}`, guide: d.guide.done }));

    const signPos = await page.evaluate(() => { const m = window.__map(); const p = m.props.find((p) => p.role === 'seed') || m.props.find((p) => p.kind === 'sign'); return { x: p.x, y: p.y }; });
    await tp(page, Math.floor(signPos.x / 16), Math.floor(signPos.y / 16) + 1);
    const coinsBeforeSeed = (await dbg(page)).coins;
    await press(page, 'e', 3);
    d = await dbg(page);
    expect('Solo: beli bibit di papan bibit', d.coins === coinsBeforeSeed - 10 && d.guide.done.includes('beli_bibit'), brief({ coins: `${coinsBeforeSeed}->${d.coins}`, guide: d.guide.done }));

    const plots = await page.evaluate(() => window.__map().plots);
    const p0 = plots[0];
    await tp(page, p0.tx + 1, p0.ty + 1);
    for (let i = 0; i < 3; i++) await press(page, 'e', 2);
    const plot0 = await page.evaluate(() => window.__plots()[0]);
    d = await dbg(page);
    expect('Solo: cangkul, tanam, siram (panduan tanam-siram)', plot0.stage === 1 && plot0.crop === 'tomat' && plot0.watered === true && d.guide.done.includes('tanam_siram'), brief({ plot0, guide: d.guide.done }));

    const marker = await page.evaluate(() => { const m = window.__map().props.find((p) => p.lore === 'rawa-tanda') || window.__map().props.find((p) => p.lore); return { x: m.x, y: m.y, id: m.lore }; });
    await tp(page, Math.floor(marker.x / 16), Math.floor(marker.y / 16));
    const beforeLore = await dbg(page);
    await press(page, 'e', 2);
    d = await dbg(page);
    expect('Solo: baca catatan sejarah & selesaikan panduan (hadiah +100 koin, +6 umpan)',
      d.guide.finished === true && d.coins === beforeLore.coins + 100 && d.bait.casts === beforeLore.bait.casts + 6,
      brief({ coins: `${beforeLore.coins}->${d.coins}`, bait: `${beforeLore.bait.casts}->${d.bait.casts}`, guide: d.guide }));
    await shot(page, 's01-panduan-selesai.png');
    await press(page, 'e', 1); // close the note

    // --- let the planted tomato grow with the fake clock; harvest it
    // (walk back to the plot first: E near the marker would only reopen the note)
    await tp(page, p0.tx + 1, p0.ty + 1);
    for (let stage = 0; stage < 3; stage++) {
      await page.evaluate(() => { window.__fakeAdvance += 100500; });
      await step(page, 4);
      if (stage < 2) await press(page, 'e', 2); // water the next stage
    }
    const grown = await page.evaluate(() => window.__plots()[0]);
    expect('Tanaman tumbuh 3 tahap setelah disiram (jam uji dipercepat)', grown.stage >= 4, brief(grown));
    await press(page, 'e', 3); // harvest
    const harvestedPlot = await page.evaluate(() => window.__plots()[0]);
    d = await dbg(page);
    const farmH = JSON.parse(await page.evaluate(() => localStorage.getItem('senja.farm.v1') || '{}'));
    expect('Panen tomat: petak kembali kosong, hasil masuk keranjang & catatan panen',
      harvestedPlot.crop === null && d.basket >= 1 && (farmH.harvested?.tomat ?? 0) >= 1,
      brief({ plot: harvestedPlot, basket: d.basket, harvested: farmH.harvested }));
    await shot(page, 's02-panen-tomat.png');

    // --- day rollover to an odd day: slot 2 becomes a grade request
    await page.evaluate(() => window.__setTime(0.999));
    await step(page, 160);
    d = await dbg(page);
    const dayLS = await page.evaluate(() => localStorage.getItem('senja.day'));
    const orders = d.orders;
    expect('Lewat tengah malam: hari berganti, pesanan harian baru muncul', dayLS === '1' && d.time < 0.05 && orders.length === 3, brief({ day: dayLS, time: d.time, orders: orders.map((o) => `${o.slot}:${o.kind}`) }));
    expect('Pesanan hari ganjil berisi ikan, panen, dan grade', orders[0].kind === 'fish' && orders[1].kind === 'crop' && orders[2].kind === 'grade', brief(orders.map((o) => `${o.slot}:${o.kind}:${o.minGrade ?? ''}:${o.count}`)));

    // --- finish all three daily orders
    const coinsBeforeOrders = d.coins, baitBeforeOrders = d.bait.casts;
    await page.evaluate(([id]) => window.__catch(id, 'biasa'), [orders[0].speciesId]); await step(page, 3);
    await press(page, 'o', 1);
    await step(page, 1);
    await press(page, '1', 3);
    d = await dbg(page);
    expect('Setor pesanan 0 (ikan)', d.orders[0].done === true, brief(d.orders[0]));

    // crop order: select that crop, buy `count` seeds, grow and harvest each
    const CROPS = ['tomat', 'labu', 'terong', 'jagung', 'cabai', 'kacangpanjang'];
    const cropId = orders[1].cropId, need = orders[1].count;
    const cropIdx = CROPS.indexOf(cropId);
    if (cropIdx < 0) {
      fail('Pesanan panen meminta tanaman yang dikenal', cropId);
    } else {
      for (let i = 0; i < cropIdx; i++) await press(page, 'q', 1);
      await tp(page, Math.floor(signPos.x / 16), Math.floor(signPos.y / 16) + 1);
      for (let i = 0; i < need; i++) await press(page, 'e', 2);
      const seedsNow = JSON.parse(await page.evaluate(() => localStorage.getItem('senja.farm.v1') || '{}')).seeds || {};
      expect(`Beli ${need} bibit ${cropId} untuk pesanan panen`, (seedsNow[cropId] ?? 0) >= need, brief({ cropId, seedStock: seedsNow[cropId] }));
      let unitsOk = 0;
      for (let unit = 0; unit < need; unit++) {
        const meta = plots[unit];
        await tp(page, meta.tx + 1, meta.ty + 1);
        let pl = await page.evaluate((u) => window.__plots()[u], unit);
        if (pl.stage === -1) { await press(page, 'e', 2); pl = await page.evaluate((u) => window.__plots()[u], unit); }
        if (!pl.crop) { await press(page, 'e', 2); pl = await page.evaluate((u) => window.__plots()[u], unit); }
        expect(`Petak ${unit} ditanami ${cropId}`, pl.crop === cropId, brief(pl));
        if (pl.watered !== true) await press(page, 'e', 2);
        for (let stage = 0; stage < 3; stage++) {
          await page.evaluate(() => { window.__fakeAdvance += 100500; });
          await step(page, 4);
          if (stage < 2) await press(page, 'e', 2);
        }
        await press(page, 'e', 3); // harvest
        pl = await page.evaluate((u) => window.__plots()[u], unit);
        if (pl.crop === null) unitsOk++;
      }
      d = await dbg(page);
      expect('Pesanan panen siap setelah semua hasil dipanen', unitsOk === need && d.orders[1].ready === true, brief({ unitsOk, need, orders1: d.orders[1] }));
    }
    await press(page, '2', 3);
    d = await dbg(page);
    expect('Setor pesanan 1 (panen)', d.orders[1].done === true, brief({ done: d.orders[1].done, coins: d.coins }));

    const gradeIds = ['biasa', 'bagus', 'langka', 'epik', 'legendaris', 'mitos'];
    const g = gradeIds[orders[2].minGrade ?? 1] || 'bagus';
    await page.evaluate(([grade]) => window.__catch('wader', grade), [g]); await step(page, 3);
    d = await dbg(page);
    expect('Pesanan grade siap setelah ikan bergrade cukup masuk keranjang', d.orders[2].ready === true, brief({ grade: g, status: d.orders[2].status }));
    await press(page, '3', 3);
    d = await dbg(page);
    const coinsDelta = d.coins - coinsBeforeOrders, baitDelta = d.bait.casts - baitBeforeOrders;
    const sumCoins = orders.reduce((n, o) => n + o.coins, 0);
    expect('Setor 3/3 pesanan: bonus koin & umpan diberikan', d.orders.every((o) => o.done) && coinsDelta >= sumCoins && baitDelta >= 6,
      brief({ orders: d.orders.map((o) => `${o.slot}:${o.done}`), coinsDelta, sumCoins, baitDelta }));
    await shot(page, 's03-tiga-pesanan-selesai.png');

    // --- reload solo: everything persisted
    d = await dbg(page);
    const before = {
      coins: d.coins, basket: d.basket, journal: Object.keys(d.journal).sort(), milestones: [...d.milestones].sort(),
      guide: d.guide, title: d.title, bait: d.bait, orders: d.orders.map((o) => ({ slot: o.slot, kind: o.kind, done: o.done, id: o.id })),
      farm: await page.evaluate(() => localStorage.getItem('senja.farm.v1')),
      tackle: await page.evaluate(() => localStorage.getItem('senja.tackle')),
      lore: await page.evaluate(() => localStorage.getItem('senja.lore.v1')),
    };
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !!window.__dbg, null, { timeout: 45000 });
    await page.waitForTimeout(500);
    await page.evaluate(() => { window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 2500); });
    await step(page, 4);
    d = await dbg(page);
    const after = {
      coins: d.coins, basket: d.basket, journal: Object.keys(d.journal).sort(), milestones: [...d.milestones].sort(),
      guide: d.guide, title: d.title, bait: d.bait, orders: d.orders.map((o) => ({ slot: o.slot, kind: o.kind, done: o.done, id: o.id })),
      farm: await page.evaluate(() => localStorage.getItem('senja.farm.v1')),
      tackle: await page.evaluate(() => localStorage.getItem('senja.tackle')),
      lore: await page.evaluate(() => localStorage.getItem('senja.lore.v1')),
    };
    expect('Muat ulang solo: koin, keranjang, panduan, pesanan selesai, tanaman, tackle tersimpan',
      JSON.stringify(before) === JSON.stringify(after),
      brief({ coins: `${before.coins}->${after.coins}`, orders: after.orders, guide: after.guide?.finished, basket: after.basket, journal: after.journal }));
    await shot(page, 's04-solo-setelah-muat-ulang.png');

    const expectedNet = /WebSocket|ERR_CONNECTION_REFUSED|npc-talk|404 \(Not Found\)/;
    const unexpected = s.bag.consoleErrors.filter((t) => !expectedNet.test(t));
    const badOther = s.bag.badResponses.filter((r) => !r.url.includes('/api/npc-talk'));
    expect('Solo: tanpa pageerror', s.bag.pageErrors.length === 0, s.bag.pageErrors.slice(0, 3));
    expect('Solo: tidak ada console error / HTTP error di luar kegagalan room & API yang memang tidak ada', unexpected.length === 0 && badOther.length === 0, brief({ unexpected: unexpected.slice(0, 3), badOther: badOther.slice(0, 3) }));
  } finally {
    await s.ctx.close();
  }
}

// ---------------------------------------------------------------------------
// 4. Phone emulation: touch layout, creator via LEMPAR, D-pad, sheet, kecil, portrait

async function mobileGroup(browser) {
  setGroup('4. HP (emulasi sentuh): kontrol, lembar MENU, 667x375, potret');
  const s = await newSession(browser, {
    viewport: { width: 844, height: 390 }, touch: true, mobile: true, deviceScaleFactor: 2,
    seed: {}, name: '', url: SOLO_URL,
  });
  const page = s.page;
  try {
    await page.waitForTimeout(600);
    await step(page, 2);
    expect('Kelas touch aktif di perangkat sentuh', await page.evaluate(() => document.body.classList.contains('touch')));
    const layout = await page.evaluate(() => {
      const box = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), disp: cs.display, fs: cs.fontSize }; };
      const ids = ['t-up', 't-down', 't-left', 't-right', 't-menu', 't-map', 't-log', 't-help', 't-act', 't-cast'];
      const out = {}; for (const id of ids) out[id] = box('#' + id);
      return { vw: innerWidth, vh: innerHeight, scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight, body: document.body.className, out };
    });
    expect('Tata letak HP lanskap 844x390 tanpa guliran halaman', layout.scrollW <= layout.vw && layout.scrollH <= layout.vh, brief({ vw: layout.vw, vh: layout.vh, scrollW: layout.scrollW, scrollH: layout.scrollH }));
    const visible = Object.entries(layout.out).every(([, b]) => b && b.w > 0 && b.h > 0 && b.x >= 0 && b.y >= 0 && b.x + b.w <= layout.vw + 1 && b.y + b.h <= layout.vh + 1);
    expect('Semua tombol sentuh utama terlihat di dalam layar', visible, brief(layout.out));
    const big = layout.out['t-act'], castBtn = layout.out['t-cast'], dpad = layout.out['t-up'];
    expect('Tombol besar AKSI/LEMPAR & D-pad cukup besar', big.w >= 56 && big.h >= 56 && castBtn.w >= 64 && castBtn.h >= 64 && dpad.w >= 44 && dpad.h >= 44,
      brief({ act: `${big.w}x${big.h}`, cast: `${castBtn.w}x${castBtn.h}`, dpad: `${dpad.w}x${dpad.h}` }));
    const smallTargets = Object.entries(layout.out).filter(([id, b]) => id !== 't-act' && id !== 't-cast' && (b.w < 44 || b.h < 44)).map(([id, b]) => `${id}=${b.w}x${b.h}`);
    if (smallTargets.length) warn('Aksesibilitas sentuh: sebagian tombol sekunder lebih kecil dari 44 px', smallTargets.join(', '));
    await shot(page, 'm00-pembuat-karakter-hp.png');

    // LEMPAR dispatches Space, which confirms the creator with the suggested
    // name and a random look. This is how a phone player starts playing.
    await page.locator('#t-cast').tap();
    await step(page, 2); await page.waitForTimeout(400); await step(page, 3);
    const started = await page.evaluate(() => ({ face: localStorage.getItem('senja.face'), name: localStorage.getItem('senja.name') }));
    expect('HP pemain baru: tap LEMPAR memulai game dari pembuat karakter', !!started.face && !!started.name, brief(started));
    let d = await dbg(page);
    const x0 = d.px;
    await shot(page, 'm01-dunia-hp.png');

    // Hold the right D-pad button with real CDP touch events.
    const cdp = await s.ctx.newCDPSession(page);
    const b = await page.locator('#t-right').boundingBox();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2, id: 1 }] });
    await step(page, 30);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await step(page, 2); await page.waitForTimeout(80);
    d = await dbg(page);
    expect('D-pad sentuh menggerakkan pemain (tahan kanan)', d.px > x0 + 5, `px ${x0} -> ${d.px}`);

    // MENU sheet
    await page.locator('#t-menu').tap(); await page.waitForTimeout(150);
    const sheet = await page.evaluate(() => {
      const r = document.getElementById('t-sheet').getBoundingClientRect();
      return {
        cls: document.body.className, expanded: document.getElementById('t-menu').getAttribute('aria-expanded'),
        box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
        keys: [...document.querySelectorAll('#t-sheet .tkey')].map((e) => { const q = e.getBoundingClientRect(); return { k: e.dataset.key, w: Math.round(q.width), h: Math.round(q.height), inView: q.top >= 0 && q.left >= 0 && q.bottom <= innerHeight + 0.5 && q.right <= innerWidth + 0.5 }; }),
      };
    });
    const sheetOk = sheet.cls.includes('sheet-open') && sheet.expanded === 'true' && sheet.keys.length === 14 && sheet.keys.every((k) => k.inView) && sheet.box.x >= 0 && sheet.box.y >= 0 && sheet.box.x + sheet.box.w <= 844 && sheet.box.y + sheet.box.h <= 390;
    expect('Lembar MENU terbuka: 14 tombol di dalam layar 844x390', sheetOk, brief({ box: sheet.box, keys: sheet.keys.length, allInView: sheet.keys.every((k) => k.inView), cls: sheet.cls }));
    await shot(page, 'm02-lembar-menu.png');
    const bait0 = (await dbg(page)).bait.label;
    await page.locator('#t-sheet .tkey[data-key="r"]').tap(); await step(page, 1); await page.waitForTimeout(150);
    const bait1 = (await dbg(page)).bait.label;
    const closed = await page.evaluate(() => !document.body.classList.contains('sheet-open'));
    expect('Tap UMPAN di lembar MENU mengganti umpan dan menutup lembar', bait0 !== bait1 && closed, `${bait0} -> ${bait1}, closed=${closed}`);

    // Open the orders panel via the sheet (keydown event is synchronous)
    await page.locator('#t-menu').tap(); await page.waitForTimeout(80);
    await page.locator('#t-sheet .tkey[data-key="o"]').tap(); await step(page, 2);
    await shot(page, 'm03-pesanan-lewat-menu.png');
    await page.locator('#t-map').tap(); await step(page, 1); await shot(page, 'm04-peta-hp.png'); await page.locator('#t-map').tap(); await step(page, 1);
    await page.locator('#t-log').tap(); await step(page, 1); await shot(page, 'm05-jurnal-hp.png'); await page.locator('#t-log').tap(); await step(page, 1);
    await page.locator('#t-help').tap(); await step(page, 1); await shot(page, 'm06-bantuan-hp.png'); await page.locator('#t-help').tap(); await step(page, 1);
    expect('Tombol PETA, JURNAL, ? dapat ditekan tanpa error', s.bag.pageErrors.length === 0, s.bag.pageErrors.slice(0, 2));

    // Small phone landscape
    await page.setViewportSize({ width: 667, height: 375 }); await page.waitForTimeout(300); await step(page, 2);
    const smallWorld = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight }));
    expect('Layar kecil 667x375: dunia pas tanpa guliran', smallWorld.sw <= smallWorld.iw && smallWorld.sh <= smallWorld.ih, brief(smallWorld));
    await page.locator('#t-menu').tap(); await page.waitForTimeout(120);
    const smallSheet = await page.evaluate(() => {
      const r = document.getElementById('t-sheet').getBoundingClientRect();
      const keys = [...document.querySelectorAll('#t-sheet .tkey')].map((e) => { const q = e.getBoundingClientRect(); return { k: e.dataset.key, inView: q.top >= 0 && q.left >= 0 && q.bottom <= innerHeight + 0.5 && q.right <= innerWidth + 0.5, w: Math.round(q.width), h: Math.round(q.height) }; });
      return { box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, allIn: keys.every((k) => k.inView), count: keys.length, keyH: [...new Set(keys.map((k) => k.h))] };
    });
    expect('Layar kecil 667x375: lembar MENU muat seluruhnya', smallSheet.allIn && smallSheet.box.x >= 0 && smallSheet.box.y >= 0 && smallSheet.box.x + smallSheet.box.w <= 667 && smallSheet.box.y + smallSheet.box.h <= 375, brief(smallSheet));
    await shot(page, 'm07-lembar-menu-kecil.png');
    if (smallSheet.keyH.some((h) => h < 44)) warn('Tombol lembar MENU tinggi 34 CSS px (< 44 px) di layar kecil', `tinggi=${smallSheet.keyH.join('/')}`);

    // Portrait: the rotate overlay owns the screen
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(300);
    const portrait = await page.evaluate(() => {
      const rot = document.getElementById('rotate'); const cs = getComputedStyle(rot); const touch = getComputedStyle(document.getElementById('touch'));
      const r = rot.getBoundingClientRect();
      return { rotateDisp: cs.display, touchDisp: touch.display, text: rot.innerText.replace(/\s+/g, ' ').trim(), w: Math.round(r.width), h: Math.round(r.height) };
    });
    expect('Mode potret: layar "putar HP ke landscape" tampil, kontrol sentuh disembunyikan', portrait.rotateDisp === 'grid' && portrait.touchDisp === 'none' && /landscape/i.test(portrait.text), brief(portrait));
    await snapFrame(page); await page.screenshot({ path: join(SHOTS, 'm08-potret.png') });

    expect('HP: tanpa pageerror', s.bag.pageErrors.length === 0, s.bag.pageErrors.slice(0, 2));
    const unexpected = s.bag.consoleErrors.filter((t) => !/WebSocket|ERR_CONNECTION_REFUSED/.test(t));
    expect('HP: tidak ada console.error di luar kegagalan room solo', unexpected.length === 0, unexpected.slice(0, 3));
  } finally {
    await s.ctx.close();
  }
}

// ---------------------------------------------------------------------------
// 5. Multiplayer room: join, roster, shared plot, chat, leave

async function multiplayerGroup(browser) {
  setGroup('5. Room multipemain: gabung, daftar pemain, petak bersama, chat, keluar');
  const room = 'mpqa' + Math.random().toString(36).slice(2, 7);
  const A = await newSession(browser, { seed: SESSION, name: 'Vera QA', roster: true, url: ONLINE_URL + '#' + room, boot: false });
  let B;
  try {
    await bootSession(A, ONLINE_URL + '#' + room);
    B = await newSession(browser, { seed: SESSION, name: 'Teman QA', roster: true, url: ONLINE_URL + '#' + room });
    const pageA = A.page, pageB = B.page;
    const joined = await waitFor(async () => {
      const a = await dbg(pageA), b = await dbg(pageB);
      return a.net === 'online' && b.net === 'online' && a.peers >= 1 && b.peers >= 1;
    }, 15000, 150);
    await step(pageA, 2); await step(pageB, 2);
    const a = await dbg(pageA), b = await dbg(pageB);
    const rosterA = await pageA.evaluate(() => window.__roster || []);
    const rosterB = await pageB.evaluate(() => window.__roster || []);
    expect('Dua pemain bergabung ke room yang sama', !!joined && a.room === room && b.room === room && a.peers === 1 && b.peers === 1, brief({ a: { room: a.room, peers: a.peers }, b: { room: b.room, peers: b.peers } }));
    expect('Daftar pemain di HUD memuat kedua nama', rosterA.some((r) => r.name === 'Teman QA') && rosterB.some((r) => r.name === 'Vera QA'), brief({ rosterA, rosterB }));
    await pageB.evaluate(() => window.__tp(79, 6.6)); await step(pageB, 5); await pageA.waitForTimeout(250); await step(pageA, 3);
    await shot(pageA, 'mp00-dua-pemain.png');

    // Shared plot: A tills, B must see the server broadcast.
    const p0 = (await pageA.evaluate(() => window.__map().plots))[0];
    await pageA.evaluate(([x, y]) => window.__tp(x, y), [p0.tx + 1, p0.ty + 1]); await step(pageA, 2);
    await pageA.keyboard.press('e'); await step(pageA, 2);
    let shared = null;
    for (let i = 0; i < 60; i++) {
      const pa = await pageA.evaluate(() => window.__plots()[0]);
      const pb = await pageB.evaluate(() => window.__plots()[0]);
      if (pa && pb && pa.stage === 0 && pb.stage === 0) { shared = { A: pa, B: pb }; break; }
      await step(pageA, 2); await step(pageB, 2); await pageA.waitForTimeout(70);
    }
    expect('Petak kebun bersama: cangkulan A tersinkron ke B', !!shared, brief(shared));
    await step(pageB, 2);

    // Chat: A sends, B's socket receives the feed frame.
    await pageA.keyboard.press('Enter'); await step(pageA, 1); await pageA.waitForTimeout(100);
    await pageA.keyboard.type('halo dari QA', { delay: 15 });
    await pageA.keyboard.press('Enter'); await step(pageA, 2);
    const chatFrame = await waitFor(async () => B.bag.wsRecv.find((f) => f.includes('"t":"feed"') && f.includes('"tone":"chat"') && f.includes('halo dari QA')), 5000, 100);
    expect('Chat A terkirim dan diterima WebSocket B', !!chatFrame, brief(chatFrame || B.bag.wsRecv.slice(-2)));
    await step(pageB, 30); await step(pageA, 10);
    await shot(pageB, 'mp01-chat-diterima.png');

    // B leaves: A's roster empties.
    await B.ctx.close(); B = null;
    const left = await waitFor(async () => {
      await step(pageA, 4); await pageA.waitForTimeout(70);
      return (await dbg(pageA)).peers === 0;
    }, 8000, 120);
    expect('Pemain keluar: daftar pemain A kembali sendiri', !!left, brief(await dbg(pageA).then((x) => ({ peers: x.peers, roster: null }))));
    expect('Room: tanpa pageerror', A.bag.pageErrors.length === 0 && A.bag.badResponses.length === 0, brief({ err: A.bag.pageErrors.slice(0, 2), bad: A.bag.badResponses.slice(0, 2) }));
  } finally {
    if (B) await B.ctx.close().catch(() => {});
    await A.ctx.close();
  }
}

// ---------------------------------------------------------------------------
// 6. Corrupt / foreign local data

async function storageRobustnessGroup(browser) {
  setGroup('6. Ketahanan data lokal rusak / versi asing');
  const valid = { ...SESSION, 'senja.name': 'Vera QA', 'senja.day': '2' };
  {
    const s = await newSession(browser, {
      seed: { ...valid, 'senja.day': 'abc' }, name: '', boot: false,
    });
    try {
      await bootSession(s, ONLINE_URL, false);
      await s.page.waitForTimeout(1500);
      const st = await s.page.evaluate(() => ({ veil: !!document.getElementById('veil'), fishing: window.__dbg ? window.__dbg().fishing : null }));
      const ok = s.bag.pageErrors.length === 0 && !st.veil;
      expect('senja.day rusak (bukan angka) tidak memacetkan boot [regresi BUG-002]', ok,
        brief({ veil: st.veil, pageErrors: s.bag.pageErrors.slice(0, 1), consoleErrors: s.bag.consoleErrors.slice(0, 1) }));
      if (!ok) warn('BUG-002: nilai senja.day non-numerik membuat boot gagal', 'Layar macet di "SENJA"; pageerror: ' + (s.bag.pageErrors[0] || '(lihat detail)') + '. Pemulihan: hapus data situs.');
      if (!ok) await s.page.screenshot({ path: join(SHOTS, 'x00-senja-day-rusak.png') }).catch(() => {});
    } finally { await s.ctx.close(); }
  }
  {
    const junk = {
      ...valid,
      'senja.farm.v1': '{bad json', 'senja.tackle': '{"rod":-3,"baits":[]}',
      'senja.orders': '[]', 'senja.guide': '{"done":"x"}', 'senja.lore.v1': '"oops"',
      'senja.milestones': '{"a":1}', 'senja.minds.v1': '[{}]', 'senja.minds.profile.v2': 'null',
      'senja.npcThoughts.ai.v1': 'garbage', 'senja.zoom': '999', 'senja.room': '<script>',
      'senja.token': 'bad token!', 'senja.face': 'abc', 'senja.look': 'abc',
    };
    const s = await newSession(browser, { seed: junk, name: '', boot: false });
    try {
      await bootSession(s, ONLINE_URL, false);
      await s.page.waitForTimeout(1200);
      const d = await s.page.evaluate(() => { try { const x = window.__dbg(); return { coins: x.coins, orders: x.orders?.length, guide: x.guide?.step }; } catch (e) { return { err: String(e) }; } });
      expect('Semua kunci localStorage lain rusak/asing: boot aman, state wajar, tanpa crash',
        s.bag.pageErrors.length === 0 && d.coins === 30 && d.orders === 3 && !d.err,
        brief({ state: d, pageErrors: s.bag.pageErrors.slice(0, 2) }));
    } finally { await s.ctx.close(); }
  }
  {
    const weirdShapes = {
      ...valid, 'senja.farm.v1': JSON.stringify({
        coins: 'abc', caught: -5, seeds: [1, 2, 3],
        basket: [{ s: 'wader', cm: 9999, coins: 'x' }, null, 5],
        log: { wader: { count: 999999999, best: 'NaN' }, bogus: { count: 3 } }, harvested: [],
      }),
      'senja.tackle': JSON.stringify({ rod: 99, line: -2, hook: 1.5, baits: { cacing: 'x' }, drag: 'nope', action: '??', hookSize: null }),
      'senja.orders': JSON.stringify({ claims: { a: 5 }, bonuses: 'x' }), 'senja.room': 'UPPERCASE ROOM!!',
    };
    const s = await newSession(browser, { seed: weirdShapes, name: '', boot: false });
    try {
      await bootSession(s, ONLINE_URL, false);
      await s.page.waitForTimeout(1000);
      const d = await s.page.evaluate(() => { try { const x = window.__dbg(); return { coins: x.coins, basket: x.basket, journal: Object.keys(x.journal || {}).length, title: x.title }; } catch (e) { return { err: String(e) }; } });
      expect('Bentuk data salah tipe (angka di luar batas, array, objek asing) ditangani tanpa crash',
        s.bag.pageErrors.length === 0 && !d.err && Number.isFinite(d.coins),
        brief({ state: d, pageErrors: s.bag.pageErrors.slice(0, 2) }));
    } finally { await s.ctx.close(); }
  }
}

// ---------------------------------------------------------------------------
// 7. Performance info (headless software renderer; numbers only, no pass/fail on fps)

async function perfGroup(browser) {
  setGroup('7. Performa & lingkungan (informasi, bukan gerbang lulus)');
  const s = await newSession(browser, { seed: SESSION, name: 'Vera QA', boot: false });
  try {
    await bootSession(s, ONLINE_URL, false); // keep real rAF for the fps sample
    await s.page.waitForTimeout(1000);
    const perf = await s.page.evaluate(async () => {
      const c = document.getElementById('game');
      const gl = c.getContext('webgl2');
      let renderer = null, vendor = null;
      if (gl) { const ext = gl.getExtension('WEBGL_debug_renderer_info'); if (ext) { renderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL); vendor = gl.getParameter(ext.UNMASKED_VENDOR_WEBGL); } }
      const mem = performance.memory ? { usedMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1), totalMB: +(performance.memory.totalJSHeapSize / 1048576).toFixed(1) } : null;
      const res = performance.getEntriesByType('resource').map((r) => ({ path: new URL(r.name).pathname, transferKB: +(r.transferSize / 1024).toFixed(1), decodedKB: +(r.decodedBodySize / 1024).toFixed(1) }));
      const fps = await new Promise((resolve) => { let n = 0; const st = performance.now(); function f(t) { n++; if (t - st < 3000) requestAnimationFrame(f); else resolve(+(n / ((t - st) / 1000)).toFixed(2)); } requestAnimationFrame(f); });
      const tStep = performance.now(); window.__step(600); window.__step(1); const stepMs = +((performance.now() - tStep) / 601).toFixed(2);
      const tSnap = performance.now(); window.__snap(); const snapMs = +(performance.now() - tSnap).toFixed(1);
      return { renderer, vendor, mem, res, fps, stepMs, snapMs, canvas: { w: c.width, h: c.height, cssW: c.style.width, cssH: c.style.height }, viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio, fov: window.__dbg().px } };
    });
    info('Lingkungan render', `${perf.renderer || 'tidak diketahui'} | viewport ${perf.viewport.w}x${perf.viewport.h} DPR ${perf.viewport.dpr} | canvas ${perf.canvas.w}x${perf.canvas.h}`);
    info('Boot headless (ms)', brief(s.timings));
    info('FPS headless (3 dtk, software rendering)', `${perf.fps} fps`);
    info('Biaya simulasi per langkah (600 langkah)', `${perf.stepMs} ms/langkah`);
    info('Biaya satu render sinkron __snap()', `${perf.snapMs} ms/frame`);
    info('Heap JS', brief(perf.mem));
    info('Resource yang dimuat saat boot', brief(perf.res));
    if (/SwiftShader|llvmpipe|software/i.test(perf.renderer || '')) {
      warn('Target FPS 60 tidak bisa disimpulkan dari lingkungan ini',
        'Renderer software (SwiftShader). Perlu ukur di laptop & HP nyata sebelum rilis; simulasi ~' + perf.stepMs + ' ms/langkah, render software ~' + perf.snapMs + ' ms/frame.');
    }
  } finally {
    await s.ctx.close();
  }
}

// ---------------------------------------------------------------------------
// Main

let browser;
try {
  await ensureServers();
  browser = await chromium.launch();
  const meta = {
    startedAt: new Date().toISOString(),
    node: process.version,
    playwright: JSON.parse(readFileSync(join(ROOT, 'node_modules', 'playwright', 'package.json'), 'utf8')).version,
    onlineUrl: ONLINE_URL,
    soloUrl: SOLO_URL,
  };
  staticChecks();
  await freshCreatorGroup(browser);
  await desktopCoreGroup(browser);
  await fishingGroup(browser);
  await shopGroup(browser);
  await soloGroup(browser);
  await mobileGroup(browser);
  await multiplayerGroup(browser);
  await storageRobustnessGroup(browser);
  await perfGroup(browser);
  writeFileSync(join(OUT, 'results.json'), JSON.stringify({ meta, counts, results }, null, 2));
  const lines = [
    `# Ringkasan audit QA Senja`,
    ``,
    `- Waktu: ${meta.startedAt}`,
    `- Lulus: ${counts.pass} | Gagal: ${counts.fail} | Peringatan: ${counts.warn} | Info: ${counts.info}`,
    ``,
    `## Gagal`,
    ...results.filter((r) => r.status === 'fail').map((r) => `- **${r.group}** — ${r.name}${r.detail ? `: ${typeof r.detail === 'string' ? r.detail : JSON.stringify(r.detail)}` : ''}`),
    ``,
    `## Peringatan`,
    ...results.filter((r) => r.status === 'warn').map((r) => `- **${r.group}** — ${r.name}${r.detail ? `: ${typeof r.detail === 'string' ? r.detail : JSON.stringify(r.detail)}` : ''}`),
    ``,
    `## Semua hasil`,
    ...results.map((r) => `- [${r.status}] ${r.group} — ${r.name}${r.detail ? ` :: ${typeof r.detail === 'string' ? r.detail : JSON.stringify(r.detail)}` : ''}`),
  ];
  writeFileSync(join(OUT, 'summary.md'), lines.join('\n') + '\n');
  console.log(`\nSUMMARY pass=${counts.pass} fail=${counts.fail} warn=${counts.warn} info=${counts.info}`);
  console.log(`Evidence: ${OUT}`);
  await browser.close();
  browser = null;
  killChildren();
  if (counts.fail > 0 && !flag('--soft')) process.exit(1);
  process.exit(0);
} catch (err) {
  console.error('QA audit error:', err);
  if (browser) await browser.close().catch(() => {});
  killChildren();
  process.exit(2);
}
