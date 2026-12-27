#!/usr/bin/env node
/**
 * Hitung ringkasan Uji Mancing Rileks Senja dari CSV mentah.
 * Tanpa dependensi. Node 22+.
 *
 * Pemakaian:
 *   node docs/playtest/alat/hitung-mancing-rileks.mjs <folder-data> [--out <berkas.md>]
 *
 * Alat ini hanya menghitung angka dan membandingkan dengan ambang usulan di
 * docs/playtest/09-uji-mancing-rileks.md. Keputusan akhir dibaca manusia
 * bersama alasan terbuka, catatan wawancara, dan temuan bug.
 */

import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
let outPath = null;
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') {
    outPath = args[++i];
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log('Pemakaian: node hitung-mancing-rileks.mjs <folder-data> [--out <berkas.md>]');
    process.exit(0);
  } else {
    positional.push(args[i]);
  }
}
if (positional.length !== 1) {
  console.error('Pemakaian: node hitung-mancing-rileks.mjs <folder-data> [--out <berkas.md>]');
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
const METRICS = [
  ['menyenangkan', 'Menyenangkan', 'tinggi'],
  ['terasa_hidup', 'Terasa hidup', 'tinggi'],
  ['santai', 'Santai', 'tinggi'],
  ['ingin_lagi', 'Ingin melempar lagi', 'tinggi'],
  ['membosankan', 'Membosankan', 'rendah'],
  ['wajib_mengejar', 'Merasa wajib mengejar', 'rendah'],
  ['usaha_mental', 'Usaha mental', 'rendah'],
  ['jelas', 'Jelas harus apa', 'tinggi'],
  ['otonomi', 'Otonomi', 'tinggi'],
  ['beda_tiap_tangkapan', 'Tangkapan terasa beda', 'tinggi'],
];
const METRIC_KEYS = METRICS.map(([key]) => key);
const PILIHAN_KEYS = ['lebih_hidup', 'lebih_santai', 'lebih_ingin_lagi', 'milih_setelah_kerja'];
const PILIHAN_LABELS = {
  lebih_hidup: 'Lebih hidup',
  lebih_santai: 'Lebih santai',
  lebih_ingin_lagi: 'Lebih ingin melempar lagi',
  milih_setelah_kerja: 'Pilihan setelah kerja',
};

const num = (v) => {
  if (v === undefined || v === null) return NaN;
  const s = String(v).trim().replace(',', '.');
  if (s === '') return NaN;
  return Number(s);
};
const truthy = (v) => ['1', 'ya', 'y', 'true', 'yes'].includes(String(v ?? '').trim().toLowerCase());
const falsy = (v) => ['0', 'tidak', 'n', 'false', 'no'].includes(String(v ?? '').trim().toLowerCase());
const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : NaN);
const pct = (a, b) => (b > 0 ? (a / b) * 100 : NaN);
const fmt = (n, digits = 1) => {
  if (!Number.isFinite(n)) return '-';
  return n.toFixed(digits).replace('.', ',');
};
const fmtPct = (n, digits = 1) => (Number.isFinite(n) ? `${fmt(n, digits)}%` : '-');
const signed = (n, digits = 1) => {
  if (!Number.isFinite(n)) return '-';
  const s = fmt(Math.abs(n), digits);
  if (n > 0) return `+${s}`;
  if (n < 0) return `-${s}`;
  return '0,0';
};
const md = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
const sortIds = (ids) => [...ids].sort((a, b) => a.localeCompare(b, 'id'));

// ---------------------------------------------------------------- load data
const pesertaRaw = loadCSV('peserta.csv', true) || [];
const penilaianRaw = loadCSV('penilaian.csv', true) || [];
const wawancaraRaw = loadCSV('wawancara.csv', true) || [];
const pilihanRaw = loadCSV('pilihan.csv') || [];

const warnings = [];
const peserta = new Map();
for (const row of pesertaRaw) {
  const id = (row.peserta_id || '').trim();
  if (!id) continue;
  if (peserta.has(id)) warnings.push(`peserta_id ganda di peserta.csv: ${id} (baris terakhir dipakai)`);
  const gelombang = (row.gelombang || '').trim().toLowerCase();
  if (!['internal', 'eksternal'].includes(gelombang)) {
    warnings.push(`gelombang tidak dikenali untuk ${id}: "${gelombang || '(kosong)'}"`);
  }
  if (row.valid === '' || row.valid === undefined) warnings.push(`kolom valid kosong untuk ${id}; dianggap tidak valid`);
  peserta.set(id, {
    id,
    gelombang,
    perangkat: row.perangkat || '',
    urutan_build: (row.urutan_build || '').trim().toLowerCase(),
    valid: row.valid !== '' && row.valid !== undefined && !falsy(row.valid),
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
const tidakValid = [...peserta.values()].filter((p) => !p.valid);
if (fokus.length === 0) {
  console.error('Tidak ada peserta valid yang bisa dihitung.');
  process.exit(2);
}

// ---------------------------------------------------------------- penilaian
const penilaian = new Map(); // `${id}|${build}` -> metric map
for (const row of penilaianRaw) {
  const id = (row.peserta_id || '').trim();
  if (!id) continue;
  const build = (row.build || '').trim().toLowerCase();
  if (!['lama', 'baru'].includes(build)) {
    if (peserta.has(id)) warnings.push(`build tidak dikenali untuk ${id}: "${row.build || '(kosong)'}"`);
    continue;
  }
  const key = `${id}|${build}`;
  if (penilaian.has(key)) warnings.push(`penilaian ganda untuk ${id} build ${build} (baris terakhir dipakai)`);
  const scores = {};
  for (const metric of METRIC_KEYS) {
    const value = num(row[metric]);
    if (!Number.isFinite(value)) {
      scores[metric] = NaN;
      if (row[metric] !== '' && row[metric] !== undefined) {
        warnings.push(`nilai ${metric} tidak valid untuk ${id} build ${build}: "${row[metric]}"`);
      }
      continue;
    }
    if (value < 1 || value > 5) {
      warnings.push(`nilai ${metric} di luar 1-5 untuk ${id} build ${build}: ${row[metric]} (diabaikan)`);
      scores[metric] = NaN;
    } else {
      scores[metric] = value;
    }
  }
  penilaian.set(key, scores);
}

const rowsFor = (ids, build) => sortIds(ids)
  .map((id) => penilaian.get(`${id}|${build}`))
  .filter(Boolean);

const focusIds = [...fokusIds];
const oldRows = rowsFor(focusIds, 'lama');
const newRows = rowsFor(focusIds, 'baru');
const hasOld = oldRows.length > 0;

if (newRows.length === 0) {
  console.error('Tidak ada baris penilaian build baru untuk peserta fokus.');
  process.exit(2);
}
if (newRows.length < fokus.length) {
  const missing = focusIds.filter((id) => !penilaian.has(`${id}|baru`));
  warnings.push(`penilaian build baru kurang untuk: ${missing.join(', ')}`);
}
if (hasOld && oldRows.length < fokus.length) {
  const missing = focusIds.filter((id) => !penilaian.has(`${id}|lama`));
  if (missing.length) warnings.push(`penilaian build lama kurang untuk: ${missing.join(', ')}`);
}

function valuesFor(rows, metric) {
  return rows.map((r) => r[metric]).filter((v) => Number.isFinite(v));
}
function summaryFor(rows) {
  const out = {};
  for (const metric of METRIC_KEYS) {
    const vals = valuesFor(rows, metric);
    out[metric] = {
      n: vals.length,
      mean: mean(vals),
      min: vals.length ? Math.min(...vals) : NaN,
      max: vals.length ? Math.max(...vals) : NaN,
      ge4: vals.filter((v) => v >= 4).length,
      le2: vals.filter((v) => v <= 2).length,
    };
  }
  return out;
}
const sumOld = summaryFor(oldRows);
const sumNew = summaryFor(newRows);

// ---------------------------------------------------------------- wawancara
const wawancara = new Map();
for (const row of wawancaraRaw) {
  const id = (row.peserta_id || '').trim();
  if (!id) continue;
  if (wawancara.has(id)) warnings.push(`wawancara ganda untuk ${id} (baris terakhir dipakai)`);
  const parseBit = (col) => {
    const raw = row[col];
    if (raw === '' || raw === undefined) return NaN;
    if (truthy(raw)) return 1;
    if (falsy(raw)) return 0;
    warnings.push(`nilai ${col} tidak dikenali untuk ${id}: "${raw}" (diabaikan)`);
    return NaN;
  };
  const qRaw = row.pertanyaan_lempar1;
  let qCount = NaN;
  if (qRaw !== '' && qRaw !== undefined) {
    const q = num(qRaw);
    if (Number.isInteger(q) && q >= 0) qCount = q;
    else warnings.push(`pertanyaan_lempar1 tidak valid untuk ${id}: "${qRaw}" (diabaikan)`);
  }
  wawancara.set(id, {
    momen_spesifik: parseBit('momen_spesifik'),
    pernah_lewat_pita: parseBit('pernah_lewat_pita'),
    pernah_lewat_goda: parseBit('pernah_lewat_goda'),
    bingung_setelah_lempar2: parseBit('bingung_setelah_lempar2'),
    pertanyaan_lempar1: qCount,
    catatan: row.catatan || '',
  });
}
const fokusWawancara = focusIds.map((id) => wawancara.get(id)).filter(Boolean);
if (fokusWawancara.length < fokus.length) {
  const missing = focusIds.filter((id) => !wawancara.has(id));
  warnings.push(`wawancara belum ada untuk: ${missing.join(', ')}`);
}

// ---------------------------------------------------------------- pilihan
const pilihan = new Map();
for (const row of pilihanRaw) {
  const id = (row.peserta_id || '').trim();
  if (!id) continue;
  if (pilihan.has(id)) warnings.push(`pilihan ganda untuk ${id} (baris terakhir dipakai)`);
  const obj = { alasan: row.alasan || '' };
  for (const key of PILIHAN_KEYS) {
    const val = (row[key] || '').trim().toLowerCase();
    if (val === '') {
      obj[key] = '';
    } else if (['baru', 'lama', 'seri'].includes(val)) {
      obj[key] = val;
    } else {
      obj[key] = '';
      if (peserta.has(id)) warnings.push(`${key} tidak dikenali untuk ${id}: "${row[key]}" (diabaikan)`);
    }
  }
  pilihan.set(id, obj);
}
const fokusPilihan = focusIds.map((id) => ({ id, ...(pilihan.get(id) || {}) })).filter((r) => pilihan.has(r.id));
const comparativeIds = fokus.filter((p) => ['lama_baru', 'baru_lama'].includes(p.urutan_build)).map((p) => p.id);
if (comparativeIds.length > 0 && fokusPilihan.length === 0) {
  warnings.push('peserta mode perbandingan ada, tetapi pilihan.csv belum diisi');
}

function pilihanDistribution(key) {
  const dist = { baru: 0, lama: 0, seri: 0, kosong: 0 };
  for (const row of fokusPilihan) {
    const val = row[key];
    if (val === 'baru' || val === 'lama' || val === 'seri') dist[val]++;
    else dist.kosong++;
  }
  return dist;
}

// ---------------------------------------------------------------- thresholds
const checks = [];
function addCheck(code, name, applicable, result, pass, detail) {
  checks.push({ code, name, applicable, result, pass, detail });
}
const EPS = 1e-9;

// M1
{
  const s = sumNew.terasa_hidup;
  const o = sumOld.terasa_hidup;
  const vals = valuesFor(newRows, 'terasa_hidup');
  const evaluable = vals.length > 0;
  const relOk = !hasOld || !Number.isFinite(o.mean) || s.mean > o.mean;
  const pass = evaluable && s.mean >= 4.0 - EPS && vals.every((v) => v > 2) && relOk;
  const detail = evaluable
    ? `baru ${fmt(s.mean)}; min ${fmt(s.min, 0)}; tidak ada <=2: ${vals.every((v) => v > 2) ? 'ya' : 'tidak'}${hasOld && Number.isFinite(o.mean) ? `; lama ${fmt(o.mean)}` : ''}`
    : 'data terasa_hidup build baru belum ada';
  addCheck('M1', 'Lebih hidup', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass, detail);
}

// M2
{
  const s = sumNew.santai;
  const o = sumOld.santai;
  const vals = valuesFor(newRows, 'santai');
  const evaluable = vals.length > 0;
  const drop = hasOld && Number.isFinite(o.mean) ? o.mean - s.mean : NaN;
  const relOk = !hasOld || !Number.isFinite(drop) || drop <= 0.3 + EPS;
  const pass = evaluable && s.mean >= 4.0 - EPS && relOk;
  const detail = evaluable
    ? `baru ${fmt(s.mean)}${Number.isFinite(drop) ? `; turun ${fmt(drop)} dari lama ${fmt(o.mean)}` : ''}`
    : 'data santai build baru belum ada';
  addCheck('M2', 'Santai tidak turun', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass, detail);
}

// M3
{
  const s = sumNew.ingin_lagi;
  const pct45 = pct(s.ge4, s.n);
  const evaluable = s.n > 0;
  const pass = evaluable && s.mean >= 4.0 - EPS && pct45 >= 70 - EPS;
  addCheck('M3', 'Ingin melempar lagi', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass,
    evaluable ? `rata-rata ${fmt(s.mean)}; nilai 4-5 ${fmtPct(pct45)} (${s.ge4}/${s.n})` : 'data belum ada');
}

// M4
{
  const s = sumNew.wajib_mengejar;
  const pct12 = pct(s.le2, s.n);
  const evaluable = s.n > 0;
  const pass = evaluable && s.mean <= 2.5 + EPS && pct12 >= 80 - EPS;
  addCheck('M4', 'Tidak merasa wajib', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass,
    evaluable ? `rata-rata ${fmt(s.mean)}; nilai 1-2 ${fmtPct(pct12)} (${s.le2}/${s.n})` : 'data belum ada');
}

// M5
{
  const s = sumNew.usaha_mental;
  const evaluable = s.n > 0;
  const pass = evaluable && s.mean <= 2.5 + EPS;
  addCheck('M5', 'Usaha mental rendah', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass,
    evaluable ? `rata-rata ${fmt(s.mean)}` : 'data belum ada');
}

// M6
{
  const rows = fokusWawancara.filter((w) => Number.isFinite(w.momen_spesifik));
  const hits = rows.filter((w) => w.momen_spesifik === 1).length;
  const evaluable = rows.length > 0;
  const pass = evaluable && pct(hits, rows.length) >= 80 - EPS;
  addCheck('M6', 'Momen diingat', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass,
    evaluable ? `momen spesifik ${hits}/${rows.length} (${fmtPct(pct(hits, rows.length))})` : 'data wawancara belum ada');
}

// M7
{
  const rows = fokusWawancara.filter((w) => Number.isFinite(w.pernah_lewat_pita) || Number.isFinite(w.pernah_lewat_goda));
  const pita = rows.filter((w) => w.pernah_lewat_pita === 1).length;
  const goda = rows.filter((w) => w.pernah_lewat_goda === 1).length;
  const either = rows.filter((w) => w.pernah_lewat_pita === 1 || w.pernah_lewat_goda === 1).length;
  const evaluable = rows.length > 0;
  const pass = evaluable && pct(either, rows.length) >= 20 - EPS;
  addCheck('M7', 'Lapisan bisa dilewati', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass,
    evaluable ? `lewat pita atau goda ${either}/${rows.length} (${fmtPct(pct(either, rows.length))}); pita ${pita}; goda ${goda}` : 'data wawancara belum ada');
}

// M8
{
  const rows = fokusWawancara.filter((w) => Number.isFinite(w.bingung_setelah_lempar2) && Number.isFinite(w.pertanyaan_lempar1));
  const complete = rows.length === fokus.length && fokus.length > 0;
  const evaluable = complete;
  const bingung = rows.filter((w) => w.bingung_setelah_lempar2 === 1).length;
  const lebihDari1 = rows.filter((w) => w.pertanyaan_lempar1 > 1).length;
  const maxQ = rows.length ? Math.max(...rows.map((w) => w.pertanyaan_lempar1)) : NaN;
  const pass = evaluable && bingung === 0 && lebihDari1 === 0;
  addCheck('M8', 'Tidak bingung', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass,
    evaluable ? `bingung setelah lempar ke-2: ${bingung}; peserta dengan >1 pertanyaan di lempar pertama: ${lebihDari1}; maks pertanyaan ${maxQ}`
      : `data wawancara lengkap untuk semua peserta fokus belum ada (${rows.length}/${fokus.length})`);
}

// M9
{
  const s = sumNew.menyenangkan;
  const o = sumOld.menyenangkan;
  const evaluable = s.n > 0;
  const relOk = !hasOld || !Number.isFinite(o.mean) || s.mean >= o.mean - 0.3 - EPS;
  const pass = evaluable && s.mean >= 4.0 - EPS && relOk;
  addCheck('M9', 'Menyenangkan', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass,
    evaluable ? `baru ${fmt(s.mean)}${hasOld && Number.isFinite(o.mean) ? `; lama ${fmt(o.mean)}` : ''}` : 'data menyenangkan build baru belum ada');
}

// M10
{
  const s = sumNew.membosankan;
  const evaluable = s.n > 0;
  const pass = evaluable && s.mean <= 2.0 + EPS;
  addCheck('M10', 'Tidak membosankan', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass,
    evaluable ? `rata-rata ${fmt(s.mean)}` : 'data belum ada');
}

// M11
{
  const s = sumNew.otonomi;
  const evaluable = s.n > 0;
  const pass = evaluable && s.mean >= 4.0 - EPS;
  addCheck('M11', 'Otonomi', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass,
    evaluable ? `rata-rata ${fmt(s.mean)}` : 'data belum ada');
}

// M12
{
  const s = sumNew.beda_tiap_tangkapan;
  const evaluable = s.n > 0;
  const pass = evaluable && s.mean >= 3.5 - EPS;
  addCheck('M12', 'Tangkapan terasa berbeda', true, pass ? 'MEMENUHI' : (evaluable ? 'BELUM' : 'TIDAK BISA DINILAI'), pass,
    evaluable ? `rata-rata ${fmt(s.mean)}` : 'data belum ada');
}

// M13
{
  const modeComparatif = comparativeIds.length > 0;
  const dist = pilihanDistribution('milih_setelah_kerja');
  const totalPilih = dist.baru + dist.lama;
  const applicable = modeComparatif || pilihanRaw.length > 0;
  let status, pass, detail;
  if (!applicable) {
    status = 'TIDAK BERLAKU';
    pass = false;
    detail = 'Mode B satu build tanpa pilihan paksa';
  } else if (totalPilih === 0) {
    status = 'TIDAK BISA DINILAI';
    pass = false;
    detail = `belum ada pilihan baru/lama (seri ${dist.seri}, kosong ${dist.kosong})`;
  } else {
    const shareBaru = (dist.baru / totalPilih) * 100;
    pass = shareBaru >= 60 - EPS;
    status = pass ? 'MEMENUHI' : 'BELUM';
    detail = `memilih baru ${dist.baru}, lama ${dist.lama}, seri ${dist.seri}; porsi baru di antara yang memilih ${fmtPct(shareBaru)}`;
  }
  addCheck('M13', 'Pilihan setelah kerja', applicable, status, pass, detail);
}

// Overall status
const applicableChecks = checks.filter((c) => c.applicable);
const evaluableChecks = applicableChecks.filter((c) => !['TIDAK BISA DINILAI', 'TIDAK BERLAKU'].includes(c.result));
const passCount = evaluableChecks.filter((c) => c.pass).length;
const allPass = evaluableChecks.length === applicableChecks.length && applicableChecks.length > 0 && applicableChecks.every((c) => c.pass);
let statusHeadline;
let statusNote;
if (!pakaiEksternal) {
  statusHeadline = `INDIKATIF INTERNAL: ${passCount}/${applicableChecks.length} ambang usulan terpenuhi`;
  statusNote = 'Belum ada peserta eksternal valid. Hasil tidak boleh disebut putusan lulus rilis.';
} else if (eksternal.length < 6) {
  statusHeadline = `BELUM CUKUP: baru ${eksternal.length} peserta eksternal valid (minimal 6)`;
  statusNote = allPass
    ? `${passCount}/${applicableChecks.length} ambang usulan terpenuhi, tetapi sampel eksternal belum cukup untuk putusan resmi.`
    : `${passCount}/${applicableChecks.length} ambang usulan terpenuhi; sampel eksternal juga belum cukup.`;
} else {
  statusHeadline = allPass
    ? `MEMENUHI SEMUA AMBANG USULAN (${passCount}/${applicableChecks.length})`
    : `BELUM MEMENUHI SEMUA AMBANG USULAN (${passCount}/${applicableChecks.length})`;
  statusNote = 'Ambang masih hipotesis. Baca bersama alasan terbuka, catatan wawancara, dan temuan bug sebelum menyimpulkan.';
}

// ---------------------------------------------------------------- render
const lines = [];
lines.push('# Ringkasan Uji Mancing Rileks Senja', '');
lines.push(`- Folder data: \`${dataDir}\``);
lines.push(`- Berkas peserta: ${peserta.size} baris; valid: ${validAll.length} (internal ${internal.length}, eksternal ${eksternal.length}; tidak valid ${tidakValid.length})`);
lines.push(`- Fokus perhitungan: **${pakaiEksternal ? 'peserta eksternal valid' : 'semua peserta valid (belum ada eksternal)'}** (${fokus.length} peserta)`);
lines.push(`- Baris penilaian terbaca di fokus: build baru ${newRows.length}, build lama ${oldRows.length}`);
if (warnings.length) {
  lines.push(`- Peringatan data (${warnings.length}):`);
  for (const w of warnings) lines.push(`  - ${md(w)}`);
} else {
  lines.push('- Peringatan data: 0');
}
lines.push(`- **Status: ${statusHeadline}.** ${statusNote}`);
lines.push('', '## Rata-rata per build (skala 1 sampai 5)', '');
lines.push('| Ukuran | Arah baik | Lama | Baru | Selisih baru - lama |');
lines.push('|---|---|---:|---:|---:|');
for (const [key, label, arah] of METRICS) {
  const o = sumOld[key];
  const n = sumNew[key];
  const diff = hasOld && Number.isFinite(o.mean) && Number.isFinite(n.mean) ? signed(n.mean - o.mean) : '-';
  lines.push(`| ${label} (\`${key}\`) | ${arah} | ${fmt(o.mean)} (n=${o.n}) | ${fmt(n.mean)} (n=${n.n}) | ${diff} |`);
}
lines.push('', '## Ambang usulan', '');
lines.push('| Kode | Nama | Hasil data fokus | Status |');
lines.push('|---|---|---|---|');
for (const c of checks) {
  lines.push(`| ${c.code} | ${c.name} | ${md(c.detail)} | **${c.result}** |`);
}
if (fokusPilihan.length > 0) {
  lines.push('', '## Pilihan paksa', '');
  lines.push('| Pertanyaan | Baru | Lama | Seri | Kosong |');
  lines.push('|---|---:|---:|---:|---:|');
  for (const key of PILIHAN_KEYS) {
    const d = pilihanDistribution(key);
    lines.push(`| ${PILIHAN_LABELS[key]} | ${d.baru} | ${d.lama} | ${d.seri} | ${d.kosong} |`);
  }
}
lines.push('', '## Catatan', '');
lines.push(`- Ambang usulan belum tervalidasi ke pemain. ${statusNote}`);
lines.push('- Alat tidak menilai kualitas alasan terbuka, bug, atau keparahan temuan. Itu dibaca manual dari `pilihan.csv` dan `wawancara.csv`.');
lines.push('- Jangan memakai baris peserta dengan `valid=0` atau build yang salah sebagai dasar putusan.');
lines.push('');
const output = lines.join('\n');

if (outPath) {
  writeFileSync(outPath, output, 'utf8');
  console.log(`Ringkasan ditulis ke ${outPath}`);
} else {
  process.stdout.write(output);
}
