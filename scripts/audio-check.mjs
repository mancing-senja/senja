/** Audio check for Senja.
 *
 *  Run against a preview/dev server (`npm run build` then
 *  `npx vite preview --port 4191 --strictPort`) with:
 *
 *    node scripts/audio-check.mjs
 *
 *  Headless Chromium still renders WebAudio through a null sink, so the
 *  analyser at the limiter output gives real RMS/peak numbers. The script
 *  proves that: the three buses make sound independently, the four district
 *  themes cross-fade and stay audible, night removes drums without going
 *  silent, volume settings persist across reloads, and none of the audio
 *  hooks throw. It exits non-zero if a check fails. */

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const URL = process.env.AUDIO_URL ?? 'http://localhost:4191/';
const OUT = process.env.AUDIO_OUT ?? '/var/lib/openbot/OpenBot/Shared/studio-pixel/senja-kerja/bukti/nada';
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
// A small viewport keeps software WebGL cheap on busy CI boxes; the audio
// graph is identical at every window size.
const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
const problems = [];
page.on('console', (msg) => {
  if (msg.type() !== 'error') return;
  const text = msg.text();
  // This check runs the preview intentionally offline (SENJA_PORT=8795) so
  // __setTime drives the night test; the room socket failing is expected.
  if (/WebSocket connection to .*\/room.* failed/.test(text)) return;
  problems.push(`console.error: ${text}`);
});
page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));

await page.addInitScript(() => {
  // Skip the first-run character creator, as smoke.mjs does.
  if (!sessionStorage.getItem('audio-check-init')) {
    sessionStorage.setItem('audio-check-init', '1');
    localStorage.setItem('senja.face', '1234567');
    localStorage.setItem('senja.name', 'Tester');
    localStorage.setItem('senja.look', '3');
    localStorage.removeItem('senja.audio.v1');
  }
  // Software WebGL in headless Chromium is slow enough on a busy machine to
  // starve timers. Five frames a second is plenty for scene/ambience checks
  // and keeps the audio graph (which runs on its own clock) untouched.
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf(() => setTimeout(() => cb(performance.now()), 200));
});

const audioInfo = () => page.evaluate(() => window.__audio());
const setSlider = (id, value) => page.evaluate(([sid, v]) => {
  const el = document.getElementById(sid);
  el.value = String(v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}, [id, value]);

const sample = (ms = 3000, step = 200) => page.evaluate(async ({ ms, step }) => {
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
  return { avg: Number(avg.toFixed(4)), max: Number(Math.max(...rms).toFixed(4)), peak: Number(peak.toFixed(4)) };
}, { ms, step });

await page.goto(URL, { waitUntil: 'load' });
await page.waitForFunction(() => !document.getElementById('veil'), null, { timeout: 60000, polling: 150 });
await page.mouse.click(240, 135);
await sleep(2400);

// 1. Started and playing a full pastoral arrangement.
let info = await audioInfo();
check(info.started && info.state === 'running', 'AudioContext berjalan setelah gestur', `${info.state}`);
check(info.music.mood === 'pastoral', 'Tema awal pastoral', info.music.mood);
const pa = await sample(2600);
check(pa.avg > 0.004, 'Musik + ambience terdengar (pastoral)', `avgRms=${pa.avg} maxRms=${pa.max} peak=${pa.peak}`);
check(pa.peak < 0.99, 'Tidak clipping di limiter', `peak=${pa.peak}`);
await page.screenshot({ path: `${OUT}/01-pastoral.png` });

// 2. Panel volume, bus isolation, persistence.
await page.keyboard.press('u');
await sleep(250);
info = await audioInfo();
check(info.panelOpen === true, 'Panel volume terbuka dengan U');
const panelVisible = await page.isVisible('#audio-panel');
check(panelVisible, 'Panel volume terlihat');
const sliders = await page.evaluate(() => ['ap-music', 'ap-sfx', 'ap-amb'].map((id) => document.getElementById(id).value));
check(sliders.join(',') === '80,90,75', 'Nilai awal slider 80/90/75', sliders.join(','));
await page.screenshot({ path: `${OUT}/02-panel-volume.png` });

// Mute music only: ambience must still be audible.
await setSlider('ap-music', 0);
await sleep(1000);
const ambOnly = await sample(1800);
check(ambOnly.avg > 0.001, 'Bus alam tetap berbunyi saat musik 0', `avgRms=${ambOnly.avg}`);
// Now zero ambience too: near silence (no effects are triggered here).
await setSlider('ap-amb', 0);
await sleep(1000);
const silent = await sample(1400);
check(silent.avg < Math.max(0.0008, ambOnly.avg * 0.25), 'Bus terpisah: musik 0 + alam 0 senyap', `avgRms=${silent.avg} vs ${ambOnly.avg}`);
// SFX bus on its own: with music and ambience at zero, force a rare catch.
// Its landing jingle plus milestone fanfare last over two seconds, so the
// measurement is not at the mercy of a slow headless timer.
await setSlider('ap-sfx', 100);
const catchMsg = await page.evaluate(() => window.__catch('lele', 'mitos'));
mark(`__catch: ${catchMsg}`);
const sfxOnly = await sample(1400, 100);
check(sfxOnly.peak > 0.01 || sfxOnly.avg > 0.002, 'Bus efek berbunyi sendiri (jingle + fanfare)', `avgRms=${sfxOnly.avg} maxRms=${sfxOnly.max} peak=${sfxOnly.peak}`);
// Restore defaults and check persistence.
await setSlider('ap-music', 80);
await setSlider('ap-sfx', 90);
await setSlider('ap-amb', 75);
await setSlider('ap-music', 55);
let stored = await page.evaluate(() => JSON.parse(localStorage.getItem('senja.audio.v1') ?? 'null'));
check(stored && Math.abs(stored.music - 0.55) < 1e-6, 'Volume tersimpan ke localStorage', JSON.stringify(stored));
mark('sebelum reload');
// The shared build box can be under heavy load from other agents' browsers;
// give the reload and veil fade generous headroom instead of flaking.
await page.reload({ waitUntil: 'load', timeout: 60000 });
mark('setelah reload load');
await page.waitForFunction(() => !document.getElementById('veil'), null, { timeout: 60000, polling: 150 });
mark('setelah veil hilang');
info = await audioInfo();
check(Math.abs(info.settings.music - 0.55) < 1e-6, 'Volume bertahan setelah reload', String(info.settings.music));
check(info.started === false, 'Belum mulai sebelum gestur setelah reload');
await page.mouse.click(240, 135);
await sleep(2000);
// Set back to defaults through the panel, then close with Escape.
await page.keyboard.press('u');
await sleep(200);
await setSlider('ap-music', 80);
await setSlider('ap-sfx', 90);
await setSlider('ap-amb', 75);
await page.keyboard.press('Escape');
await sleep(250);
info = await audioInfo();
check(info.panelOpen === false, 'Panel volume tertutup dengan Escape');

mark('bagian 2 selesai, mulai distrik');
// 3. District themes: crossfade, all four audible.
const marks = await page.evaluate(() => window.__map().landmarks);
const districts = [
  ['medieval', 'keep', marks.keepX, marks.keepY + 3],
  ['cyber', 'quay', marks.quayX, marks.quayY + 2],
  ['fantasy', 'grove', marks.groveX, marks.groveY + 2],
  ['pastoral', 'village', marks.villageX, marks.villageY + 2],
];
const moodLevels = {};
for (const [mood, label, tx, ty] of districts) {
  await page.evaluate(([x, y]) => window.__tp(x, y), [tx, ty]);
  await sleep(3200);
  info = await audioInfo();
  const lv = await sample(2800);
  moodLevels[mood] = lv;
  check(info.music.mood === mood, `Tema ${mood} aktif di ${label}`, `${info.music.mood} / players=${info.music.players}`);
  check(lv.avg > 0.004, `Tema ${mood} terdengar`, `avgRms=${lv.avg} maxRms=${lv.max} peak=${lv.peak}`);
  await page.screenshot({ path: `${OUT}/03-${mood}.png` });
}
const settledPlayers = await page.evaluate(async () => {
  const wait = (t) => new Promise((r) => setTimeout(r, t));
  for (let i = 0; i < 40; i++) {
    const n = window.__audio().music.players;
    if (n === 1) return 1;
    await wait(200);
  }
  return window.__audio().music.players;
});
check(settledPlayers === 1, 'Band lama dilepas setelah crossfade', `players=${settledPlayers}`);

// 4. Day/night arrangement, night still audible, no drums. The music tick
// runs every 100 ms; poll instead of assuming a fixed number of ticks on a
// busy CI box.
await page.evaluate(() => window.__setTime(0.95));
const nightRes = await page.evaluate(async () => {
  const wait = (t) => new Promise((r) => setTimeout(r, t));
  let a = window.__audio();
  for (let i = 0; i < 40; i++) {
    if ((a.music.label === 'malam' || a.music.label === 'dini hari') && a.music.drums < 0.1) {
      return { ok: true, drums: a.music.drums, label: a.music.label };
    }
    await wait(250);
    a = window.__audio();
  }
  return { ok: false, drums: a.music.drums, label: a.music.label };
});
check(nightRes.ok, 'Malam menipiskan drum', `drums=${nightRes.drums.toFixed(3)} label=${nightRes.label}`);
const nightLv = await sample(2200);
check(nightLv.avg > 0.003, 'Malam tetap terdengar', `avgRms=${nightLv.avg}`);
await page.screenshot({ path: `${OUT}/04-malam.png` });
await page.evaluate(() => window.__setTime(0.32));
const morningRes = await page.evaluate(async () => {
  const wait = (t) => new Promise((r) => setTimeout(r, t));
  let a = window.__audio();
  for (let i = 0; i < 40; i++) {
    if (a.music.label === 'pagi' && a.music.drums > 0.6) {
      return { ok: true, drums: a.music.drums, label: a.music.label };
    }
    await wait(250);
    a = window.__audio();
  }
  return { ok: false, drums: a.music.drums, label: a.music.label };
});
check(morningRes.ok, 'Pagi mengembalikan drum', `drums=${morningRes.drums.toFixed(3)} label=${morningRes.label}`);

// 5. Game hooks: walking, panels, farming, NPC. None may throw.
await page.keyboard.down('d');
await sleep(900);
await page.keyboard.up('d');
for (const key of ['h', 'h', 'j', 'j', 'o', 'o', 'b', 'b', 'k', 'k']) {
  await page.keyboard.press(key);
  await sleep(120);
}
// Farm: the prompt's plot centre is one tile right and one tile down from
// the plot's stored corner, so stand there and press E for till/plant/water.
const plot = await page.evaluate(() => window.__map().plots[0]);
await page.evaluate(([x, y]) => window.__tp(x, y), [plot.tx + 1, plot.ty + 1]);
await sleep(400);
for (let i = 0; i < 3; i++) {
  await page.keyboard.press('e');
  await sleep(650);
}
const plotState = await page.evaluate(() => window.__plots()[0]);
check(plotState.stage >= 1, 'Aksi kebun (cangkul/tanam/siram) jalan', JSON.stringify(plotState));
// Talk to the nearest NPC if we can stand beside one.
const npc = await page.evaluate(() => window.__npcs()[0]);
await page.evaluate(([x, y]) => window.__tp(x, y), [Math.round(npc.x / 16), Math.round(npc.y / 16) + 1]);
await sleep(300);
await page.keyboard.press('e');
await sleep(500);
// Mute toggle via M, then back on.
await page.keyboard.press('m');
await sleep(300);
check((await audioInfo()).settings.muted === true, 'M membisukan suara');
await page.keyboard.press('m');
await sleep(1200);
info = await audioInfo();
check(info.settings.muted === false && info.state === 'running', 'M menyalakan suara lagi');
const finalLv = await sample(1800);
check(finalLv.avg > 0.003, 'Suara kembali setelah unmute', `avgRms=${finalLv.avg}`);

check(problems.length === 0, 'Tidak ada error console/pageerror', problems.join(' | ').slice(0, 300));

await browser.close();

console.log(notes.join('\n'));
console.log('\nRingkasan level RMS (avg / max / peak):');
for (const [mood, lv] of Object.entries(moodLevels)) console.log(`  ${mood.padEnd(9)} ${lv.avg} / ${lv.max} / ${lv.peak}`);
console.log(`\n${failures.length === 0 ? 'SEMUA LOLOS' : `GAGAL: ${failures.join(', ')}`}`);
if (failures.length) process.exit(1);
