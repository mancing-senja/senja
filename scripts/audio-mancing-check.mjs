/** Browser check for the Mancing Hidup sound layer (fishing-audio.ts).
 *
 *  Run against a preview of the build:
 *
 *    npm run build
 *    SENJA_PORT=8795 npx vite preview --port 4191 --strictPort &
 *    node scripts/audio-mancing-check.mjs
 *
 *  Two deterministic halves, both driven by window.__step() so the check
 *  finishes in seconds even on a busy box while real WebAudio nodes keep
 *  playing on their own clock:
 *
 *  1. A real cast from the dock: aim -> Tepat Riak -> wait -> early tap ->
 *     Goda -> full combo -> bite -> hook, then a deterministic reel fight
 *     (`__fight('wader', 'biasa')`) through to the catch card and its coda.
 *     (The reel half uses the debug fight so a random heavy fish cannot
 *     fail the audio check.)
 *  2. Effects-bus isolation: music and ambience at zero, proving the reel
 *     line voice and the card coda are audible on their own. */

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const URL = process.env.AUDIO_URL ?? 'http://localhost:4191/';
const OUT = process.env.AUDIO_OUT ?? '/var/lib/openbot/OpenBot/Shared/studio-pixel/senja-kerja/bukti/nada/mancing';
mkdirSync(OUT, { recursive: true });

const failures = [];
const notes = [];
const check = (ok, label, detail = '') => {
  const line = `${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  (${detail})` : ''}`;
  notes.push(line);
  console.log(line);
  if (!ok) failures.push(label);
};
const mark = (text) => console.log(`  · ${text}`);

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const problems = [];
page.on('console', (msg) => {
  if (msg.type() !== 'error') return;
  const text = msg.text();
  if (/WebSocket connection to .*\/room.* failed/.test(text)) return;
  problems.push(`console.error: ${text}`);
});
page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));

await page.addInitScript(() => {
  localStorage.setItem('senja.face', '1234567');
  localStorage.setItem('senja.name', 'Tester');
  localStorage.setItem('senja.look', '3');
  localStorage.removeItem('senja.audio.v1');
  localStorage.removeItem('senja.farm.v1');
  // Freeze requestAnimationFrame so __step() drives the simulation while
  // WebAudio keeps its own real clock (same harness as the Mancing Hidup
  // evidence runs).
  const orig = window.requestAnimationFrame.bind(window);
  window.__rafFrozen = false;
  window.__rafPending = null;
  window.requestAnimationFrame = (cb) => {
    if (window.__rafFrozen) { window.__rafPending = cb; return 0; }
    return orig(cb);
  };
  window.__freeze = () => { window.__rafFrozen = true; };
  window.__render = () => {
    const cb = window.__rafPending;
    if (!cb) return false;
    window.__rafPending = null;
    cb(performance.now());
    return true;
  };
});

const audioInfo = () => page.evaluate(() => window.__audio());
const sample = (ms = 1200, step = 100) => page.evaluate(async ({ ms, step }) => {
  const wait = (t) => new Promise((r) => setTimeout(r, t));
  const rms = [];
  let peak = 0;
  const n = Math.max(2, Math.floor(ms / step));
  for (let i = 0; i < n; i++) {
    await wait(step);
    const a = window.__audio();
    rms.push(a.level.rms);
    if (a.level.peak > peak) peak = a.level.peak;
  }
  const avg = rms.reduce((a, b) => a + b, 0) / Math.max(1, rms.length);
  return {
    avg: Number(avg.toFixed(4)),
    max: Number(Math.max(...rms).toFixed(4)),
    peak: Number(peak.toFixed(4)),
  };
}, { ms, step });
const setSlider = (id, value) => page.evaluate(([sid, v]) => {
  const el = document.getElementById(sid);
  el.value = String(v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}, [id, value]);

await page.goto(URL, { waitUntil: 'load' });
await page.waitForFunction(() => !document.getElementById('veil'), null, { timeout: 60000, polling: 150 });
await page.mouse.click(480, 270);
await sleep(2200);
await page.evaluate(() => window.__freeze());
await sleep(200);

let info = await audioInfo();
check(info.started && info.state === 'running', 'AudioContext berjalan setelah gestur', info.state);
check(info.music.focus === false && info.fishing.focus === false, 'Fokus musik normal sebelum mancing');

// ---------------------------------------------------------------- real cast
const aim = await page.evaluate(() => {
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const step = (n = 1) => window.__step(n);
  window.__setTime(0.74);
  window.__tp(74.5, 6);
  step(4);
  key('keydown', 'ArrowUp'); step(4); key('keyup', 'ArrowUp'); step(1);
  key('keydown', ' ');
  let f = window.__fish();
  let a = window.__audio();
  let guard = 0;
  let sawGuide = false;
  let sawBand = false;
  let maxClose = 0;
  while (guard < 400) {
    step(1);
    f = window.__fish();
    a = window.__audio();
    if (f.state === 'aim' && a.fishing.aim.active) {
      sawGuide = true;
      if (a.fishing.aim.closeness > maxClose) maxClose = a.fishing.aim.closeness;
      if (a.fishing.aim.inBand) sawBand = true;
      if (a.fishing.aim.inBand && Math.abs(f.reel.aimPower - f.reel.sweetPower) < 0.025) break;
    }
    guard++;
  }
  window.__render();
  return {
    state: f.state,
    power: Number(f.reel.aimPower.toFixed(2)),
    sweetPower: Number(f.reel.sweetPower.toFixed(2)),
    sawGuide,
    sawBand,
    maxClose: Number(maxClose.toFixed(2)),
    events: a.fishing.counts,
    focus: a.music.focus,
    fishingFocus: a.fishing.focus,
    tick: a.fishing.last,
    guard,
  };
});
mark(`aim: ${JSON.stringify(aim)}`);
check(aim.state === 'aim' && aim.sawGuide && aim.focus && aim.fishingFocus,
  'Aim menyalakan fokus musik dan panduan riak', `focus=${aim.focus} guide=${aim.sawGuide}`);
check(aim.sawBand && aim.maxClose >= 0.7 && (aim.events.sweetTick ?? 0) >= 1,
  'Panduan riak memuncak di pita emas', `close=${aim.maxClose} tick=${aim.events.sweetTick ?? 0}`);
await page.screenshot({ path: `${OUT}/01-panduan-riak.png`, timeout: 20000 });

const cast = await page.evaluate(() => {
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const step = (n = 1) => window.__step(n);
  const fish = () => window.__fish();
  key('keyup', ' ');
  step(1);
  let f = fish();
  const sweetHit = f.reel.sweetHit;
  const afterCast = window.__audio().fishing;
  let guard = 0;
  while (guard < 160 && f.state === 'cast') { step(1); f = fish(); guard++; }
  const afterWait = window.__audio().fishing;
  return { sweetHit, state: f.state, afterCast, afterWait };
});
check(cast.sweetHit === true && (cast.afterCast.counts.sweetRipple ?? 0) >= 1,
  'Tepat Riak: ripple berbunyi saat lempar di pita', `sweetHit=${cast.sweetHit} ripple=${cast.afterCast.counts.sweetRipple ?? 0}`);
check(cast.state === 'wait' && (cast.afterWait.counts.sweetLand ?? 0) >= 1,
  'Tepat Riak: chime mendarat saat pelampung jatuh', `state=${cast.state} land=${cast.afterWait.counts.sweetLand ?? 0}`);

// Early tap in nibble should hush, never miss. Then answer every dip.
const goda = await page.evaluate(() => {
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const step = (n = 1) => window.__step(n);
  const press = (k) => { key('keydown', k); step(1); key('keyup', k); };
  const fish = () => window.__fish();
  let f = fish();
  let guard = 0;
  while (guard < 1400 && f.state !== 'nibble') { step(1); f = fish(); guard++; }
  const atNibble = f.state;
  // One early tap before the float has dipped: soft hush, still nibbling.
  press(' ');
  f = fish();
  const afterEarly = { state: f.state, hush: window.__audio().fishing.counts.hush ?? 0 };
  let sawFull = false;
  let lastReply = '';
  guard = 0;
  while (guard < 1600 && f.state === 'nibble') {
    step(1);
    f = fish();
    guard++;
    if (f.state === 'nibble' && f.reel.godaArmed && f.reel.godaWindow > 0.08) {
      press(' ');
      f = fish();
      const fg = window.__audio().fishing;
      if (fg.last.startsWith('reply:')) lastReply = fg.last;
      if (lastReply.endsWith(':full')) sawFull = true;
    }
  }
  // Small chance the fish was an omen (Mitos); step through it.
  if (f.state === 'omen') { step(60); f = fish(); }
  return {
    atNibble, afterEarly, state: f.state, sawFull, lastReply,
    events: window.__audio().fishing.counts,
  };
});
mark(`goda: ${JSON.stringify(goda)}`);
check(goda.atNibble === 'nibble' && goda.afterEarly.state === 'nibble' && goda.afterEarly.hush >= 1
  && (goda.events.letGo ?? 0) === 0,
  'Tap terlalu awal = hush lembut, bukan miss', `state=${goda.afterEarly.state} hush=${goda.afterEarly.hush}`);
check((goda.events.dip ?? 0) >= 1 && (goda.events.reply ?? 0) >= 1 && goda.sawFull,
  'Goda: dip memanggil, balasan menjawab, kombo penuh berbunyi', `dip=${goda.events.dip ?? 0} reply=${goda.events.reply ?? 0} full=${goda.sawFull}`);
check(goda.state === 'bite', 'Ikan lanjut menggigit sendiri', goda.state);

// Hook on the real bite. Capture the cue on the exact hook frame: a heavy
// fish can fire its first run right after, which would overwrite `last`.
const hook = await page.evaluate(() => {
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const step = (n = 1) => window.__step(n);
  step(4);
  key('keydown', ' ');
  step(1);
  key('keyup', ' ');
  const f = window.__fish();
  const a = window.__audio();
  return { state: f.state, info: a.fishing, focus: a.music.focus };
});
check(hook.state === 'reel' && (hook.info.counts.hook ?? 0) === 1 && hook.info.last.startsWith('hook:full:sweet')
  && hook.focus === true,
  'Kail kena: hook penuh + tepat riak berbunyi, fokus tetap', `${hook.info.last} focus=${hook.focus}`);

// ------------------------------------------- deterministic reel + card coda
const reelStart = await page.evaluate(() => {
  const step = (n = 1) => window.__step(n);
  const msg = window.__fight('wader', 'biasa');
  step(6);
  window.__render();
  const f = window.__fish();
  const a = window.__audio();
  return { msg, state: f.state, line: a.fishing.line, focus: a.music.focus, counts: { ...a.fishing.counts } };
});
mark(`__fight: ${reelStart.msg} / ${JSON.stringify(reelStart.line)}`);
check(reelStart.state === 'reel' && reelStart.line.active && reelStart.focus === true,
  'Reel: garis bernyanyi aktif dan fokus tetap', `line=${reelStart.line.active} focus=${reelStart.focus}`);
await page.screenshot({ path: `${OUT}/02-garis-reel.png`, timeout: 20000 });

// Sample realtime audio while the line voice is live (simulation frozen on reel).
const lineSample = await sample(1400, 100);
check(lineSample.avg > 0.002, 'Musik tetap terdengar saat fokus mancing', `avgRms=${lineSample.avg} maxRms=${lineSample.max}`);
check(lineSample.peak < 0.99, 'Tidak clipping saat line voice + musik', `peak=${lineSample.peak}`);

const reelRun = await page.evaluate(() => {
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const step = (n = 1) => window.__step(n);
  const fish = () => window.__fish();
  let down = false, guard = 0, f = fish();
  let maxClose = 0, sawLine = false;
  const ticks0 = window.__audio().fishing.counts.ticks ?? 0;
  for (guard = 0; guard < 1400; guard++) {
    f = fish();
    if (f.state !== 'reel') break;
    const a = window.__audio().fishing;
    if (a.line.active) sawLine = true;
    if (a.line.closeness > maxClose) maxClose = a.line.closeness;
    const r = f.reel;
    const desired = r.progress > 0.84 ? Math.max(0.25, Math.min(0.78, r.target)) : r.target;
    const want = r.tension < desired - 0.012;
    if (want && !down) { key('keydown', ' '); down = true; }
    else if (!want && down) { key('keyup', ' '); down = false; }
    step(1);
  }
  if (down) key('keyup', ' ');
  f = fish();
  window.__render();
  const a = window.__audio().fishing;
  return {
    state: f.state, guard, sawLine, maxClose: Number(maxClose.toFixed(2)),
    ticks: (a.counts.ticks ?? 0) - ticks0, events: a.counts, last: a.last,
    miss: f.reel.miss, progress: Number(f.reel.progress.toFixed(2)),
    focus: window.__audio().music.focus, coda: a.coda,
  };
});
mark(`reel: ${JSON.stringify(reelRun)}`);
check(reelRun.sawLine && reelRun.maxClose >= 0.6 && reelRun.ticks >= 2,
  'Garis bernyanyi aktif dan klik reel berjalan', `line=${reelRun.sawLine} close=${reelRun.maxClose} ticks=${reelRun.ticks}`);
check(reelRun.state === 'card',
  'Reel selesai mendarat ke Kartu Hidup', `state=${reelRun.state} progress=${reelRun.progress} miss=${reelRun.miss || '-'}`);

const coda = await page.evaluate(() => {
  const step = (n = 1) => window.__step(n);
  const before = window.__audio().fishing.counts.coda ?? 0;
  const f0 = window.__fish();
  if (f0.state === 'card') step(48); // past the 0.46 s common and 0.72 s rare delays
  window.__render();
  const a = window.__audio();
  return {
    state: window.__fish().state, fishing: a.fishing, focus: a.music.focus,
    codaDelta: (a.fishing.counts.coda ?? 0) - before,
  };
});
check(coda.state === 'card' && coda.codaDelta === 1 && coda.fishing.coda !== '',
  'Kartu Hidup: coda julukan berbunyi sekali', `coda=${coda.fishing.coda} last=${coda.fishing.last}`);
await page.screenshot({ path: `${OUT}/03-kartu-coda.png`, timeout: 20000 });

const afterCard = await page.evaluate(() => {
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const step = (n = 1) => window.__step(n);
  const before = window.__audio().fishing.counts.unfocus ?? 0;
  key('keydown', ' '); step(1); key('keyup', ' ');
  step(2);
  const f = window.__fish();
  const a = window.__audio();
  return {
    state: f.state, focus: a.music.focus, fishingFocus: a.fishing.focus,
    unfocusDelta: (a.fishing.counts.unfocus ?? 0) - before,
  };
});
check(afterCard.state === 'idle' && afterCard.focus === false && afterCard.fishingFocus === false && afterCard.unfocusDelta >= 1,
  'Fokus musik padam setelah kartu ditutup', `state=${afterCard.state} focus=${afterCard.focus} unfocus=${afterCard.unfocusDelta}`);

// --------------------------------------------------- SFX isolated (no music/ambience)
await page.keyboard.press('u');
await sleep(200);
await setSlider('ap-music', 0);
await setSlider('ap-amb', 0);
await page.keyboard.press('Escape');
await sleep(500);

const fightStart = await page.evaluate(() => {
  const step = (n = 1) => window.__step(n);
  const msg = window.__fight('lele', 'mitos');
  step(8);
  const a = window.__audio().fishing;
  return { msg, last: a.last, line: a.line, counts: a.counts };
});
mark(`__fight: ${fightStart.msg} / ${JSON.stringify(fightStart.line)}`);
const lineOnly = await sample(1500, 100);
check(lineOnly.avg > 0.0008 && lineOnly.peak > 0.004,
  'Bus efek saja: line voice + klik reel terdengar', `avgRms=${lineOnly.avg} peak=${lineOnly.peak}`);

const codaOnly = await page.evaluate(() => {
  const step = (n = 1) => window.__step(n);
  window.__catch('gabus', 'mitos');
  step(46);
  window.__render();
  const a = window.__audio().fishing;
  return { last: a.last, coda: a.coda, state: window.__fish().state };
});
mark(`__catch coda: ${JSON.stringify(codaOnly)}`);
await sleep(150);
const codaSample = await sample(1300, 100);
check((codaOnly.last.startsWith('coda:') || codaOnly.coda !== '') && codaSample.peak > 0.004,
  'Bus efek saja: coda kartu terdengar', `last=${codaOnly.last} avgRms=${codaSample.avg} peak=${codaSample.peak}`);

// Restore defaults so no stray settings leak into the profile.
await page.keyboard.press('u');
await sleep(200);
await setSlider('ap-music', 80);
await setSlider('ap-sfx', 90);
await setSlider('ap-amb', 75);
await page.keyboard.press('Escape');

const allPeak = Math.max(lineSample.peak, codaSample.peak);
check(allPeak < 0.99, 'Puncak semua sampel jauh di bawah clipping', `peak=${allPeak}`);
check(problems.length === 0, 'Tidak ada error console/pageerror', problems.join(' | ').slice(0, 300));

await browser.close();
console.log(notes.join('\n'));
console.log(`\n${failures.length === 0 ? 'SEMUA LOLOS' : `GAGAL: ${failures.join(', ')}`}`);
if (failures.length) process.exit(1);
