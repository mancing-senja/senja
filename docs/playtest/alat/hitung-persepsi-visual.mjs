#!/usr/bin/env node
/**
 * Hitung ringkasan uji persepsi visual Senja dari CSV mentah.
 * Tanpa dependensi. Node 22+.
 *
 * Pemakaian:
 *   node docs/playtest/alat/hitung-persepsi-visual.mjs <folder-data> [--out <berkas.md>]
 *
 * Alat ini hanya menghitung angka dan membandingkan dengan ambang usulan di
 * docs/playtest/08-uji-persepsi-visual.md. Keputusan akhir tetap ditulis manusia.
 */

import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const args = process.argv.slice(2);
let outPath = null;
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') {
    outPath = args[++i];
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log('Pemakaian: node hitung-persepsi-visual.mjs <folder-data> [--out <berkas.md>]');
    process.exit(0);
  } else {
    positional.push(args[i]);
  }
}
if (positional.length !== 1) {
  console.error('Pemakaian: node hitung-persepsi-visual.mjs <folder-data> [--out <berkas.md>]');
  process.exit(2);
}
const dataDir = resolve(positional[0]);
if (!existsSync(dataDir) || !statSync(dataDir).isDirectory()) {
  console.error(`Folder data tidak ditemukan: ${dataDir}`);
  process.exit(2);
}

// ---------------------------------------------------------------- CSV parser
function parseCSV(text) {
  const src = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else field += ch;
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(field); field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  if (rows.length === 0) return [];
  const header = rows.shift().map((h) => h.trim().toLowerCase());
  return rows.map((r) => {
    const obj = {};
    header.forEach((h, idx) => { obj[h] = (r[idx] ?? '').trim(); });
    return obj;
  });
}

function loadCSV(name, required = false) {
  const path = join(dataDir, name);
  if (!existsSync(path)) {
    if (required) {
      console.error(`Berkas wajib tidak ada: ${name}`);
      process.exit(2);
    }
    return null;
  }
  return parseCSV(readFileSync(path, 'utf8'));
}

// ---------------------------------------------------------------- utilities
const EXPECTED_LAYERS = ['01-desa', '02-neon', '03-rimbun', '04-dialog', '05-karakter', '06-ui'];
const RATING_METRICS = ['modern_1_7', 'pixel_1_7', 'cozy_1_7', 'premium_1_7', 'ingin_main_1_7'];

const num = (v) => {
  if (v === undefined || v === null) return NaN;
  const s = String(v).trim().replace(',', '.');
  if (s === '') return NaN;
  return Number(s);
};
const truthy = (v) => ['1', 'ya', 'y', 'true', 'yes'].includes(String(v ?? '').trim().toLowerCase());
const falsy = (v) => ['0', 'tidak', 'n', 'false', 'no'].includes(String(v ?? '').trim().toLowerCase());
const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : NaN);
const median = (arr) => {
  const a = arr.filter(Number.isFinite).sort((x, y) => x - y);
  if (!a.length) return NaN;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
const fmt = (n, digits = 1) => {
  if (!Number.isFinite(n)) return '-';
  return n.toFixed(digits).replace('.', ',');
};
const signed = (n, digits = 1) => {
  if (!Number.isFinite(n)) return '-';
  const s = fmt(Math.abs(n), digits);
  if (n > 0) return `+${s}`;
  if (n < 0) return `-${s}`;
  return '0,0';
};
const pct = (a, b) => (b > 0 ? fmt((a / b) * 100, 1) + '%' : '-');
const md = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();

// ---------------------------------------------------------------- load data
const pesertaRaw = loadCSV('peserta.csv', true);
const penilaianRaw = loadCSV('penilaian.csv', true) || [];
const pilihanRaw = loadCSV('pilihan.csv', true) || [];
const kuesionerRaw = loadCSV('kuesioner-visual.csv') || [];

const warnings = [];
const peserta = new Map();
for (const row of pesertaRaw) {
  const id = (row.peserta_id || '').trim();
  if (!id) continue;
  if (peserta.has(id)) warnings.push(`peserta_id ganda di peserta.csv: ${id} (baris terakhir dipakai)`);
  peserta.set(id, {
    id,
    gelombang: (row.gelombang || '').trim().toLowerCase(),
    perangkat: row.perangkat || '',
    valid: !falsy(row.valid),
    catatan: row.catatan || '',
  });
}
if (peserta.size === 0) {
  console.error('peserta.csv tidak berisi peserta_id yang valid.');
  process.exit(2);
}

const validAll = [...peserta.values()].filter((p) => p.valid);
const eksternal = validAll.filter((p) => p.gelombang === 'eksternal');
const internal = validAll.filter((p) => p.gelombang === 'internal');
const pakaiEksternal = eksternal.length > 0;
const fokus = pakaiEksternal ? eksternal : validAll;
const fokusIds = new Set(fokus.map((p) => p.id));
const labelFokus = pakaiEksternal ? 'peserta eksternal valid' : 'semua peserta valid (belum ada data eksternal)';

for (const list of [penilaianRaw, pilihanRaw, kuesionerRaw]) {
  for (const row of list) {
    const id = (row.peserta_id || '').trim();
    if (id && !peserta.has(id)) warnings.push(`peserta_id tidak dikenal di peserta.csv: ${id} (baris diabaikan)`);
  }
}

// ---------------------------------------------------------------- penilaian
const seenRating = new Set();
const ratings = [];
for (const row of penilaianRaw) {
  const id = (row.peserta_id || '').trim();
  const layer = (row.layer || '').trim();
  const versi = (row.versi || '').trim().toLowerCase();
  if (!fokusIds.has(id)) continue;
  if (!layer) { warnings.push(`penilaian tanpa layer untuk ${id} (diabaikan)`); continue; }
  if (!['baru', 'lama'].includes(versi)) { warnings.push(`versi tidak dikenal untuk ${id}/${layer}: ${row.versi || '(kosong)'} (diabaikan)`); continue; }
  const key = `${id}|${layer}|${versi}`;
  if (seenRating.has(key)) warnings.push(`penilaian ganda untuk ${id}/${layer}/${versi} (baris terakhir dipakai)`);
  seenRating.add(key);
  const rec = { id, layer, versi };
  for (const m of RATING_METRICS) {
    const v = num(row[m]);
    if (Number.isFinite(v)) {
      if (v < 1 || v > 7) { warnings.push(`nilai ${m} di luar 1..7 untuk ${id}/${layer}/${versi}: ${row[m]} (diabaikan)`); rec[m] = NaN; }
      else rec[m] = v;
    } else rec[m] = NaN;
  }
  ratings.push(rec);
}
// dedupe last-wins
const ratingMap = new Map();
for (const r of ratings) ratingMap.set(`${r.id}|${r.layer}|${r.versi}`, r);
const ratingsBersih = [...ratingMap.values()];

function nilai(versi, metric) {
  return ratingsBersih
    .filter((r) => fokusIds.has(r.id) && r.versi === versi && Number.isFinite(r[metric]))
    .map((r) => r[metric]);
}

const stat = {};
for (const versi of ['lama', 'baru']) {
  stat[versi] = {};
  for (const m of RATING_METRICS) {
    const vals = nilai(versi, m);
    stat[versi][m] = { n: vals.length, mean: mean(vals), median: median(vals) };
  }
}
const diffMean = (m) => (Number.isFinite(stat.baru[m].mean) && Number.isFinite(stat.lama[m].mean) ? stat.baru[m].mean - stat.lama[m].mean : NaN);

// peserta dengan rata-rata pixel versi baru <= 3
const pixelPerPeserta = new Map();
for (const r of ratingsBersih) {
  if (!fokusIds.has(r.id) || r.versi !== 'baru' || !Number.isFinite(r.pixel_1_7)) continue;
  if (!pixelPerPeserta.has(r.id)) pixelPerPeserta.set(r.id, []);
  pixelPerPeserta.get(r.id).push(r.pixel_1_7);
}
const pixelRendah = [...pixelPerPeserta.values()].filter((a) => a.length > 0 && mean(a) <= 3.0).length;
const pixelPesertaDenom = pixelPerPeserta.size;

// ---------------------------------------------------------------- pilihan paksa
const pilihan = [];
for (const row of pilihanRaw) {
  const id = (row.peserta_id || '').trim();
  if (!fokusIds.has(id)) continue;
  const layer = (row.layer || '').trim();
  const p = (row.pilihan || '').trim().toLowerCase();
  if (!['baru', 'lama', 'seri'].includes(p)) {
    warnings.push(`pilihan tidak dikenal untuk ${id}/${layer || '?'}: ${row.pilihan || '(kosong)'} (diabaikan)`);
    continue;
  }
  pilihan.push({ id, layer, pilihan: p, alasan: row.alasan || '' });
}
const pilihanLayer = new Map();
for (const p of pilihan) {
  if (!pilihanLayer.has(p.layer)) pilihanLayer.set(p.layer, { baru: 0, lama: 0, seri: 0 });
  pilihanLayer.get(p.layer)[p.pilihan]++;
}
const urutanLayer = [...new Set([...EXPECTED_LAYERS.filter((l) => pilihanLayer.has(l) || ratingsBersih.some((r) => r.layer === l)), ...pilihanLayer.keys(), ...ratingsBersih.map((r) => r.layer)])];

let totalBaru = 0, totalLama = 0, totalSeri = 0;
for (const c of pilihanLayer.values()) { totalBaru += c.baru; totalLama += c.lama; totalSeri += c.seri; }
const totalPilihanNonSeri = totalBaru + totalLama;
const persenPilihanBaru = totalPilihanNonSeri > 0 ? (totalBaru / totalPilihanNonSeri) * 100 : NaN;

const pilihanPerPeserta = new Map();
for (const p of pilihan) {
  if (!pilihanPerPeserta.has(p.id)) pilihanPerPeserta.set(p.id, { baru: 0, lama: 0, seri: 0 });
  pilihanPerPeserta.get(p.id)[p.pilihan]++;
}
const pesertaMayoritasBaru = [...pilihanPerPeserta.values()].filter((c) => (c.baru + c.lama) >= 4 && c.baru >= 4).length;
const pesertaPilihanDenom = [...pilihanPerPeserta.values()].filter((c) => (c.baru + c.lama) >= 4).length;

// ---------------------------------------------------------------- kuesioner
const kues = new Map();
for (const row of kuesionerRaw) {
  const id = (row.peserta_id || '').trim();
  if (!fokusIds.has(id)) continue;
  if (kues.has(id)) warnings.push(`kuesioner ganda untuk ${id} (baris terakhir dipakai)`);
  const parse01 = (v) => {
    if (truthy(v)) return 1;
    if (falsy(v)) return 0;
    return NaN;
  };
  const parse17 = (v) => {
    const n = num(v);
    return Number.isFinite(n) && n >= 1 && n <= 7 ? n : NaN;
  };
  kues.set(id, {
    id,
    paham: parse01(row.paham_genre_1_0),
    ketemu: parse01(row.ketemu_karakter_1_0),
    kustom: parse17(row.pilihan_kustom_1_7),
    ganti: parse17(row.ingin_ganti_1_7),
    kesan: row.kesan_pertama || '',
    lama: row.bagian_paling_lama || '',
    ubah: row.satu_perubahan || '',
  });
}
const kuesArr = [...kues.values()];
const kuesPaham = kuesArr.filter((k) => k.paham === 1).length;
const kuesPahamDenom = kuesArr.filter((k) => Number.isFinite(k.paham)).length;
const kuesKetemu = kuesArr.filter((k) => k.ketemu === 1).length;
const kuesKetemuDenom = kuesArr.filter((k) => Number.isFinite(k.ketemu)).length;
const medKustom = median(kuesArr.map((k) => k.kustom));
const medGanti = median(kuesArr.map((k) => k.ganti));

// ---------------------------------------------------------------- verdict
const verdict = [];
const addVerdict = (kode, nama, ambang, hasil, status) => verdict.push({ kode, nama, ambang, hasil, status });

if (totalPilihanNonSeri > 0) {
  addVerdict('V1a', 'Pilihan paksa versi baru', 'Minimal 70% pilihan jatuh ke versi baru',
    `${pct(totalBaru, totalPilihanNonSeri)} pilihan baru (${totalBaru}/${totalPilihanNonSeri}; seri ${totalSeri})`,
    persenPilihanBaru >= 70 ? 'MEMENUHI' : 'BELUM MEMENUHI');
} else {
  addVerdict('V1a', 'Pilihan paksa versi baru', 'Minimal 70% pilihan jatuh ke versi baru', 'Belum ada data pilihan', 'BELUM ADA DATA');
}

const medModernBaru = stat.baru.modern_1_7.median;
const dModern = diffMean('modern_1_7');
if (Number.isFinite(medModernBaru) && Number.isFinite(dModern)) {
  addVerdict('V1b', 'Skor modern', 'Median baru minimal 5,0 dan selisih rata-rata minimal +0,8',
    `median baru ${fmt(medModernBaru)}; selisih rata-rata ${signed(dModern)} (baru ${fmt(stat.baru.modern_1_7.mean)} vs lama ${fmt(stat.lama.modern_1_7.mean)})`,
    medModernBaru >= 5 && dModern >= 0.8 ? 'MEMENUHI' : 'BELUM MEMENUHI');
} else {
  addVerdict('V1b', 'Skor modern', 'Median baru minimal 5,0 dan selisih rata-rata minimal +0,8', 'Data penilaian modern belum lengkap', 'BELUM ADA DATA');
}

const medPixelBaru = stat.baru.pixel_1_7.median;
if (Number.isFinite(medPixelBaru) && pixelPesertaDenom > 0) {
  const persenRendah = (pixelRendah / pixelPesertaDenom) * 100;
  addVerdict('V2', 'Tetap terasa pixel', 'Median baru minimal 6,0; maksimal 20% peserta rata-rata 3 atau kurang',
    `median baru ${fmt(medPixelBaru)}; peserta rata-rata <=3: ${pixelRendah}/${pixelPesertaDenom} (${pct(pixelRendah, pixelPesertaDenom)})`,
    medPixelBaru >= 6 && persenRendah <= 20 ? 'MEMENUHI' : 'BELUM MEMENUHI');
} else {
  addVerdict('V2', 'Tetap terasa pixel', 'Median baru minimal 6,0; maksimal 20% peserta rata-rata 3 atau kurang', 'Data penilaian pixel belum lengkap', 'BELUM ADA DATA');
}

const medCozyBaru = stat.baru.cozy_1_7.median;
const meanCozyBaru = stat.baru.cozy_1_7.mean;
const meanCozyLama = stat.lama.cozy_1_7.mean;
if (Number.isFinite(medCozyBaru) && Number.isFinite(meanCozyBaru) && Number.isFinite(meanCozyLama)) {
  addVerdict('V3', 'Cozy tidak hilang', 'Median baru minimal 5,0; rata-rata baru minimal rata-rata lama - 0,2',
    `median baru ${fmt(medCozyBaru)}; rata-rata baru ${fmt(meanCozyBaru)} vs lama ${fmt(meanCozyLama)} (${signed(meanCozyBaru - meanCozyLama)})`,
    medCozyBaru >= 5 && meanCozyBaru >= meanCozyLama - 0.2 ? 'MEMENUHI' : 'BELUM MEMENUHI');
} else {
  addVerdict('V3', 'Cozy tidak hilang', 'Median baru minimal 5,0; rata-rata baru minimal rata-rata lama - 0,2', 'Data penilaian cozy belum lengkap', 'BELUM ADA DATA');
}

const medMainBaru = stat.baru.ingin_main_1_7.median;
const meanMainBaru = stat.baru.ingin_main_1_7.mean;
const meanMainLama = stat.lama.ingin_main_1_7.mean;
if (Number.isFinite(medMainBaru) && Number.isFinite(meanMainBaru) && Number.isFinite(meanMainLama)) {
  addVerdict('V4', 'Ingin main', 'Median baru minimal 5,0; rata-rata baru minimal sama dengan versi lama',
    `median baru ${fmt(medMainBaru)}; rata-rata baru ${fmt(meanMainBaru)} vs lama ${fmt(meanMainLama)} (${signed(meanMainBaru - meanMainLama)})`,
    medMainBaru >= 5 && meanMainBaru >= meanMainLama ? 'MEMENUHI' : 'BELUM MEMENUHI');
} else {
  addVerdict('V4', 'Ingin main', 'Median baru minimal 5,0; rata-rata baru minimal sama dengan versi lama', 'Data penilaian ingin main belum lengkap', 'BELUM ADA DATA');
}

if (kuesPahamDenom > 0 && kuesKetemuDenom > 0) {
  const persenPaham = (kuesPaham / kuesPahamDenom) * 100;
  const persenKetemu = (kuesKetemu / kuesKetemuDenom) * 100;
  addVerdict('V5', 'Keterbacaan', 'Minimal 80% paham genre dan minimal 80% menemukan karakter',
    `paham genre ${pct(kuesPaham, kuesPahamDenom)} (${kuesPaham}/${kuesPahamDenom}); menemukan karakter ${pct(kuesKetemu, kuesKetemuDenom)} (${kuesKetemu}/${kuesKetemuDenom})`,
    persenPaham >= 80 && persenKetemu >= 80 ? 'MEMENUHI' : 'BELUM MEMENUHI');
} else {
  addVerdict('V5', 'Keterbacaan', 'Minimal 80% paham genre dan minimal 80% menemukan karakter', 'Data kuesioner visual belum lengkap', 'BELUM ADA DATA');
}

if (Number.isFinite(medKustom) && Number.isFinite(medGanti)) {
  addVerdict('V6', 'Karakter dan kustomisasi', 'Median pilihan kustom minimal 5,0 dan median ingin ganti minimal 5,0',
    `pilihan kustom ${fmt(medKustom)}; ingin ganti ${fmt(medGanti)}`,
    medKustom >= 5 && medGanti >= 5 ? 'MEMENUHI' : 'BELUM MEMENUHI');
} else {
  addVerdict('V6', 'Karakter dan kustomisasi', 'Median pilihan kustom minimal 5,0 dan median ingin ganti minimal 5,0', 'Data kuesioner visual belum lengkap', 'BELUM ADA DATA');
}

const adaData = verdict.some((v) => v.status !== 'BELUM ADA DATA');
const semuaLulus = verdict.length > 0 && verdict.every((v) => v.status === 'MEMENUHI');
let putusan;
if (!adaData) {
  putusan = 'BELUM ADA DATA YANG CUKUP';
} else if (!pakaiEksternal) {
  putusan = `INDIKATIF INTERNAL: ${semuaLulus ? 'semua ambang terpenuhi di data internal' : 'belum semua ambang terpenuhi di data internal'}. Belum ada peserta eksternal valid, jadi ini bukan putusan lulus rilis.`;
} else if (eksternal.length < 6) {
  putusan = `INDIKATIF: data eksternal baru ${eksternal.length} peserta valid (minimal 6). ${semuaLulus ? 'Semua ambang terpenuhi secara angka sementara' : 'Belum semua ambang terpenuhi'}, tetapi belum cukup untuk putusan resmi.`;
} else {
  putusan = `Putusan kuantitatif sementara: ${semuaLulus ? 'MEMENUHI SEMUA AMBANG' : 'BELUM MEMENUHI SEMUA AMBANG'}. Tetap baca bersama alasan pilihan, jawaban terbuka, dan temuan keterbacaan.`;
}

// ---------------------------------------------------------------- output
const lines = [];
lines.push('# Ringkasan Uji Persepsi Visual Senja');
lines.push('');
lines.push(`- Folder data: \`${dataDir}\``);
lines.push(`- Berkas peserta: ${pesertaRaw.length} baris; valid: ${validAll.length} (internal ${internal.length}, eksternal ${eksternal.length}; tidak valid ${peserta.size - validAll.length})`);
lines.push(`- Fokus perhitungan: **${labelFokus}** (${fokus.length} peserta)`);
lines.push(`- Pilihan paksa: ${totalBaru + totalLama + totalSeri} baris; penilaian: ${ratingsBersih.length} baris; kuesioner: ${kuesArr.length} baris`);
lines.push(`- **${putusan}**`);
if (pakaiEksternal && eksternal.length < 6) lines.push('- Catatan: ambang resmi butuh minimal 6 peserta eksternal valid. Jalankan putaran eksternal sesuai izin pemilik (KEP-S-011).');
if (!pakaiEksternal) lines.push('- Catatan: data internal hanya petunjuk arah. Jangan menulis "lolos" untuk rilis dari data ini.');
lines.push('');

lines.push('## 1. Ambang usulan (hipotesis)');
lines.push('');
lines.push('| Kode | Kriteria | Ambang | Hasil | Status |');
lines.push('|---|---|---|---|---|');
for (const v of verdict) {
  lines.push(`| ${v.kode} | ${v.nama} | ${v.ambang} | ${v.hasil} | ${v.status} |`);
}
lines.push('');

lines.push('## 2. Pilihan paksa: versi baru vs lama');
lines.push('');
lines.push(`- Rasio pilihan baru: **${pct(totalBaru, totalPilihanNonSeri)}** (baru ${totalBaru}, lama ${totalLama}, seri ${totalSeri})`);
lines.push(`- Peserta dengan minimal 4 pilihan baru: ${pesertaMayoritasBaru}/${pesertaPilihanDenom} (${pct(pesertaMayoritasBaru, pesertaPilihanDenom)})`);
lines.push('');
lines.push('| Layer | Baru | Lama | Seri | % baru dari non-seri |');
lines.push('|---|---:|---:|---:|---:|');
for (const layer of urutanLayer) {
  const c = pilihanLayer.get(layer);
  if (!c) { lines.push(`| ${md(layer)} | - | - | - | - |`); continue; }
  lines.push(`| ${md(layer)} | ${c.baru} | ${c.lama} | ${c.seri} | ${pct(c.baru, c.baru + c.lama)} |`);
}
lines.push('');

lines.push('## 3. Rata-rata dan median penilaian (1 sampai 7)');
lines.push('');
lines.push('| Skala | Lama: rata-rata | Lama: median | Baru: rata-rata | Baru: median | Selisih rata-rata | n baru |');
lines.push('|---|---:|---:|---:|---:|---:|---:|');
const skalaNama = {
  modern_1_7: 'Modern atau keren',
  pixel_1_7: 'Terasa pixel',
  cozy_1_7: 'Cozy atau santai',
  premium_1_7: 'Premium atau terawat',
  ingin_main_1_7: 'Ingin main',
};
for (const m of RATING_METRICS) {
  lines.push(`| ${skalaNama[m]} | ${fmt(stat.lama[m].mean)} | ${fmt(stat.lama[m].median)} | ${fmt(stat.baru[m].mean)} | ${fmt(stat.baru[m].median)} | ${signed(diffMean(m))} | ${stat.baru[m].n} |`);
}
lines.push('');

lines.push('## 4. Kuesioner visual');
lines.push('');
lines.push(`- Paham genre atau suasana: ${kuesPaham}/${kuesPahamDenom} (${pct(kuesPaham, kuesPahamDenom)})`);
lines.push(`- Menemukan karakter pemain dalam 3 detik: ${kuesKetemu}/${kuesKetemuDenom} (${pct(kuesKetemu, kuesKetemuDenom)})`);
lines.push(`- Median pilihan kustomisasi: ${fmt(medKustom)}; median ingin ganti penampilan: ${fmt(medGanti)}`);
lines.push('');
lines.push('| Peserta | Kesan pertama | Bagian paling lama | Satu perubahan |');
lines.push('|---|---|---|---|');
if (kuesArr.length === 0) {
  lines.push('| - | Belum ada data | - | - |');
} else {
  for (const k of kuesArr) lines.push(`| ${md(k.id)} | ${md(k.kesan) || '-'} | ${md(k.lama) || '-'} | ${md(k.ubah) || '-'} |`);
}
lines.push('');

lines.push('## 5. Catatan dan batas');
lines.push('');
lines.push('- Ambang di bagian 1 adalah usulan hipotesis dari `docs/riset/tren-visual-pixel-2026-12.md`, belum tervalidasi.');
lines.push('- Alat tidak menilai kualitas seni, alasan pilihan, atau temuan aksesibilitas. Baca jawaban terbuka dan catat penghenti keras secara manual.');
lines.push('- Putusan akhir tetap milik Sari, Pixel, dan pemilik.');
if (warnings.length) {
  lines.push('');
  lines.push(`**Peringatan data (${warnings.length}):**`);
  const uniqueWarnings = [...new Set(warnings)];
  for (const w of uniqueWarnings.slice(0, 30)) lines.push(`- ${w}`);
  if (uniqueWarnings.length > 30) lines.push(`- dan ${uniqueWarnings.length - 30} peringatan lain`);
}
lines.push('');

const out = lines.join('\n');
if (outPath) {
  writeFileSync(outPath, out, 'utf8');
  console.log(`Laporan ditulis ke ${outPath}`);
} else {
  console.log(out);
}
