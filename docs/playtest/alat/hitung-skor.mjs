#!/usr/bin/env node
/**
 * Hitung ringkasan playtest Senja dari CSV mentah.
 * Tanpa dependensi. Node 22+.
 *
 * Pemakaian:
 *   node docs/playtest/alat/hitung-skor.mjs <folder-data> [--out <berkas.md>]
 *
 * Alat ini hanya menghitung angka dan membandingkan dengan ambang di
 * docs/playtest/05-skoring-dan-kriteria-lulus.md. Penilaian kualitatif dan
 * keputusan akhir tetap ditulis manusia.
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
    console.log('Pemakaian: node hitung-skor.mjs <folder-data> [--out <berkas.md>]');
    process.exit(0);
  } else {
    positional.push(args[i]);
  }
}
if (positional.length !== 1) {
  console.error('Pemakaian: node hitung-skor.mjs <folder-data> [--out <berkas.md>]');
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
const num = (v) => {
  if (v === undefined || v === null) return NaN;
  const s = String(v).trim().replace(',', '.');
  if (s === '') return NaN;
  return Number(s);
};
const truthy = (v) => ['1', 'ya', 'y', 'true', 'yes'].includes(String(v ?? '').trim().toLowerCase());
const falsy = (v) => ['0', 'tidak', 'n', 'false', 'no'].includes(String(v ?? '').trim().toLowerCase());
const has = (v) => v !== undefined && String(v).trim() !== '';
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
const pct = (a, b) => (b > 0 ? fmt((a / b) * 100, 1) + '%' : '-');

// ---------------------------------------------------------------- load data
const pesertaRaw = loadCSV('peserta.csv', true);
const tugasRaw = loadCSV('tugas.csv') || [];
const tangkapRaw = loadCSV('tangkap.csv') || [];
const hariRaw = loadCSV('hari1.csv') || [];
const kuesionerRaw = loadCSV('kuesioner.csv') || [];
const gearRaw = loadCSV('gear.csv') || [];

const warnings = [];
const peserta = pesertaRaw.map((p) => ({
  ...p,
  peserta_id: (p.peserta_id || '').trim(),
  gelombang: (p.gelombang || '').trim().toLowerCase(),
  valid: !falsy(p.valid),
})).filter((p) => p.peserta_id);
const validAll = peserta.filter((p) => p.valid);
const validIds = new Set(validAll.map((p) => p.peserta_id));
const eksternal = validAll.filter((p) => p.gelombang === 'eksternal');
const internal = validAll.filter((p) => p.gelombang === 'internal');
const useExt = eksternal.length > 0;
const fokus = useExt ? eksternal : validAll;
const fokusIds = new Set(fokus.map((p) => p.peserta_id));

const byId = (rows) => {
  const map = new Map();
  for (const r of rows) {
    const id = (r.peserta_id || '').trim();
    if (!id) continue;
    if (map.has(id)) warnings.push(`${id} muncul lebih dari sekali di salah satu tabel; baris terakhir dipakai.`);
    map.set(id, r);
  }
  return map;
};
const tugas = tugasRaw.filter((r) => validIds.has(r.peserta_id));
const tangkap = tangkapRaw.filter((r) => validIds.has(r.peserta_id));
const hariMap = byId(hariRaw);
const kuesMap = byId(kuesionerRaw);
const tugasFokus = tugas.filter((r) => fokusIds.has(r.peserta_id));
const tangkapFokus = tangkap.filter((r) => fokusIds.has(r.peserta_id));
const hariFokus = fokus.map((p) => hariMap.get(p.peserta_id)).filter(Boolean);
const kuesFokus = fokus.map((p) => kuesMap.get(p.peserta_id)).filter(Boolean);

// ---------------------------------------------------------------- ringkasan peserta
const countBy = (rows, key) => {
  const m = new Map();
  for (const r of rows) {
    const k = (r[key] || '(kosong)').trim().toLowerCase();
    m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};
const L = [];
L.push('# Ringkasan otomatis playtest Senja');
L.push('');
L.push(`- Folder data: \`${dataDir}\``);
L.push(`- Berkas peserta: ${peserta.length} baris; valid: ${validAll.length} (internal ${internal.length}, eksternal ${eksternal.length})`);
L.push(`- Sesi tidak valid: ${peserta.length - validAll.length}`);
L.push(`- Fokus perhitungan ambang: **${useExt ? 'peserta eksternal valid' : 'semua peserta valid (belum ada data eksternal)'}**`);
if (!useExt) {
  L.push('- **Catatan:** belum ada peserta eksternal valid. Ambang lulus resmi 1.0 belum bisa dinilai dari data ini.');
}
L.push('');

// ---------------------------------------------------------------- ambang utama
L.push('## 1. Ambang lulus utama');
L.push('');
if (!useExt) {
  L.push('Tidak ada peserta eksternal valid. Jalankan putaran eksternal minimal 6 peserta untuk menilai ambang.');
  L.push('');
} else {
  const n = eksternal.length;

  // K1 pesanan Hari 1
  const k1Rows = hariFokus.filter((r) => has(r.pesanan_selesai));
  const k1Pass = k1Rows.filter((r) => num(r.pesanan_selesai) >= 2).length;
  const k1Rate = k1Rows.length ? k1Pass / k1Rows.length : NaN;
  const k1Status = !k1Rows.length ? 'TIDAK ADA DATA' : k1Rate >= 0.8 ? 'LULUS' : 'BELUM LULUS';

  // K2 ingin lanjut
  const k2Rows = kuesFokus.filter((r) => Number.isFinite(num(r.ingin_lanjut)));
  const k2Pass = k2Rows.filter((r) => num(r.ingin_lanjut) >= 4).length;
  const k2Rate = k2Rows.length ? k2Pass / k2Rows.length : NaN;
  const k2Status = !k2Rows.length ? 'TIDAK ADA DATA' : k2Rate >= 0.8 ? 'LULUS' : 'BELUM LULUS';

  // K3 kehilangan data
  const k3Rows = hariFokus.filter((r) => has(r.hilang_data));
  const k3Loss = k3Rows.filter((r) => truthy(r.hilang_data)).length;
  const k3Status = !k3Rows.length ? 'TIDAK ADA DATA' : k3Loss === 0 ? 'LULUS' : 'BELUM LULUS';

  // K4 waktu tangkapan
  const dur = tangkapFokus.map((r) => num(r.durasi_detik)).filter((x) => Number.isFinite(x) && x > 0);
  const medDur = median(dur);
  let k4Status = 'TIDAK ADA DATA';
  if (Number.isFinite(medDur)) {
    if (medDur > 28) k4Status = 'ALARM (>28 dtk)';
    else if (medDur > 25) k4Status = 'DI ATAS TARGET (25-28 dtk)';
    else if (medDur < 15) k4Status = 'DI BAWAH TARGET (<15 dtk)';
    else k4Status = 'DALAM TARGET (15-25 dtk)';
  }

  const cukup = n >= 6;
  let verdict;
  if (!cukup) verdict = `BELUM CUKUP DATA (peserta eksternal valid ${n}, minimal 6)`;
  else if (k1Status === 'LULUS' && k2Status === 'LULUS' && k3Status === 'LULUS' && !k4Status.startsWith('ALARM')) {
    verdict = 'MEMENUHI AMBANG KUANTITATIF (cek manual: bug Blocker/Kritis dan temuan kualitatif)';
  } else {
    verdict = 'BELUM MEMENUHI AMBANG';
  }

  L.push(`**Putusan kuantitatif sementara:** ${verdict}`);
  L.push('');
  L.push('| Kriteria | Ambang | Hasil | Status |');
  L.push('|---|---|---|---|');
  L.push(`| K1 Pesanan Hari 1 | ≥80% selesai ≥2 dari 3 | ${k1Pass}/${k1Rows.length} = ${pct(k1Pass, k1Rows.length)} | ${k1Status} |`);
  L.push(`| K2 Ingin lanjut main | ≥80% nilai ≥4 dari 5 | ${k2Pass}/${k2Rows.length} = ${pct(k2Pass, k2Rows.length)} | ${k2Status} |`);
  L.push(`| K3 Kehilangan data | 0 kejadian | ${k3Loss} kejadian dari ${k3Rows.length} pelapor | ${k3Status} |`);
  L.push(`| K4 Median waktu per tangkapan | target 15-25 dtk; alarm >28 dtk | ${fmt(medDur)} dtk (n=${dur.length}) | ${k4Status} |`);
  L.push(`| Jumlah peserta eksternal valid | minimal 6 | ${n} | ${cukup ? 'CUKUP' : 'KURANG'} |`);
  L.push('');
}

// ---------------------------------------------------------------- peserta
L.push('## 2. Peserta');
L.push('');
L.push(`- Gelombang: ${countBy(validAll, 'gelombang').map(([k, v]) => `${k} ${v}`).join(', ') || '-'}`);
L.push(`- Perangkat utama: ${countBy(validAll, 'perangkat').map(([k, v]) => `${k} ${v}`).join(', ') || '-'}`);
L.push(`- Platform: ${countBy(validAll, 'platform').map(([k, v]) => `${k} ${v}`).join(', ') || '-'}`);
L.push('');

// ---------------------------------------------------------------- tugas
L.push('## 3. Hasil tugas (fokus: ' + (useExt ? 'eksternal' : 'semua valid') + ')');
L.push('');
const taskOrder = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8'];
const taskRows = tugasFokus.filter((r) => has(r.tugas) && has(r.status));
const taskKeys = [...new Set(taskRows.map((r) => r.tugas.trim()))];
taskKeys.sort((a, b) => {
  const ia = taskOrder.findIndex((t) => a.startsWith(t));
  const ib = taskOrder.findIndex((t) => b.startsWith(t));
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
});
if (!taskKeys.length) {
  L.push('Tidak ada data tugas.');
} else {
  L.push('| Tugas | Dicoba | Mandiri | Sukses total | Gagal | Tidak dicoba | Median waktu sukses (dtk) |');
  L.push('|---|---|---|---|---|---|---|');
  for (const key of taskKeys) {
    const rows = taskRows.filter((r) => r.tugas.trim() === key);
    const st = (r) => (r.status || '').trim().toLowerCase();
    const tried = rows.filter((r) => !['tidak_dicoba', 'tidak dicoba', ''].includes(st(r)));
    const mandiri = tried.filter((r) => st(r) === 'mandiri').length;
    const sukses = tried.filter((r) => ['mandiri', 'bantuan_verbal', 'bantuan_fisik'].includes(st(r))).length;
    const gagal = tried.filter((r) => st(r) === 'gagal').length;
    const tidak = rows.length - tried.length;
    const times = tried
      .filter((r) => ['mandiri', 'bantuan_verbal', 'bantuan_fisik'].includes(st(r)))
      .map((r) => num(r.waktu_detik))
      .filter((x) => Number.isFinite(x) && x > 0);
    L.push(`| ${key} | ${tried.length} | ${mandiri} (${pct(mandiri, tried.length)}) | ${sukses} (${pct(sukses, tried.length)}) | ${gagal} | ${tidak} | ${fmt(median(times))} |`);
  }
  const unknown = taskRows.filter((r) => !['mandiri', 'bantuan_verbal', 'bantuan_fisik', 'gagal', 'tidak_dicoba', 'tidak dicoba'].includes((r.status || '').trim().toLowerCase()));
  if (unknown.length) L.push(`\n**Peringatan:** ${unknown.length} baris punya status tidak dikenal (contoh: \`${unknown[0].status}\`).`);
}
L.push('');

// ---------------------------------------------------------------- tangkapan
L.push('## 4. Waktu tangkapan');
L.push('');
const durAll = tangkapFokus.map((r) => num(r.durasi_detik)).filter((x) => Number.isFinite(x) && x > 0);
if (!durAll.length) {
  L.push('Tidak ada data durasi tangkapan.');
} else {
  L.push(`- Jumlah pengukuran: ${durAll.length}`);
  L.push(`- Median: **${fmt(median(durAll))} dtk**; rata-rata: ${fmt(mean(durAll))} dtk; min: ${fmt(Math.min(...durAll))}; maks: ${fmt(Math.max(...durAll))}`);
  const per = new Map();
  for (const r of tangkapFokus) {
    const d = num(r.durasi_detik);
    if (!Number.isFinite(d) || d <= 0) continue;
    const id = r.peserta_id.trim();
    if (!per.has(id)) per.set(id, []);
    per.get(id).push(d);
  }
  L.push('');
  L.push('| Peserta | n | Median (dtk) | Min | Maks |');
  L.push('|---|---|---|---|---|');
  for (const [id, arr] of [...per.entries()].sort()) {
    L.push(`| ${id} | ${arr.length} | ${fmt(median(arr))} | ${fmt(Math.min(...arr))} | ${fmt(Math.max(...arr))} |`);
  }
}
L.push('');

// ---------------------------------------------------------------- ekonomi
L.push('## 5. Ekonomi sesi (Hari 1)');
L.push('');
const eco = hariFokus.filter((r) => has(r.koin_awal) && has(r.koin_akhir));
if (!eco.length) {
  L.push('Tidak ada data koin sesi.');
} else {
  const gains = eco.map((r) => num(r.koin_akhir) - num(r.koin_awal)).filter(Number.isFinite);
  const orders = hariFokus.map((r) => num(r.pesanan_selesai)).filter(Number.isFinite);
  const minutes = hariFokus.map((r) => num(r.menit_sesi)).filter(Number.isFinite);
  L.push(`- Median koin bertambah: **${fmt(median(gains))}** (rentang ${fmt(Math.min(...gains))} sampai ${fmt(Math.max(...gains))}, n=${gains.length})`);
  L.push(`- Target desain Hari 1 pemain baru: 1.300 sampai 2.000 koin`);
  L.push(`- Median pesanan selesai: ${fmt(median(orders))} dari 3 (n=${orders.length})`);
  if (minutes.length) L.push(`- Median durasi sesi: ${fmt(median(minutes))} menit (n=${minutes.length})`);
  const below800 = gains.filter((g) => g < 800).length;
  L.push(`- Sesi dengan koin bertambah di bawah 800: ${below800} dari ${gains.length}`);
}
L.push('');

// ---------------------------------------------------------------- kuesioner
L.push('## 6. Kuesioner');
L.push('');
const items = [
  ['ingin_lanjut', 'Ingin lanjut main'],
  ['mudah_paham', 'Mudah memahami mancing'],
  ['tahu_tujuan', 'Tahu tujuan berikutnya'],
  ['nyaman_kontrol', 'Kontrol nyaman'],
  ['santai', 'Merasa santai'],
  ['visual_enak', 'Tampilan enak dilihat'],
  ['suara_enak', 'Suara dan musik enak'],
  ['simpan_aman', 'Yakin progres tersimpan'],
  ['ingin_main_teman', 'Ingin main dengan teman'],
  ['rekomendasi_1_5', 'Akan merekomendasikan (1-5)'],
];
if (!kuesFokus.length) {
  L.push('Tidak ada data kuesioner.');
} else {
  L.push('| Item | n | Rata-rata | Median | Sebaran 1/2/3/4/5 |');
  L.push('|---|---|---|---|---|');
  for (const [key, label] of items) {
    const vals = kuesFokus
      .map((r) => {
        if (key === 'rekomendasi_1_5') {
          const nps = num(r.rekomendasi_0_10);
          return Number.isFinite(nps) ? Math.round((Math.min(10, Math.max(0, nps)) / 10) * 5 * 10) / 10 : NaN;
        }
        return num(r[key]);
      })
      .filter((x) => Number.isFinite(x) && x >= 1 && x <= 5);
    if (!vals.length) { L.push(`| ${label} | 0 | - | - | - |`); continue; }
    const dist = [1, 2, 3, 4, 5].map((k) => vals.filter((v) => Math.round(v) === k).length).join('/');
    L.push(`| ${label} | ${vals.length} | ${fmt(mean(vals), 2)} | ${fmt(median(vals), 2)} | ${dist} |`);
  }
  const npsVals = kuesFokus.map((r) => num(r.rekomendasi_0_10)).filter((x) => Number.isFinite(x));
  if (npsVals.length) {
    const prom = npsVals.filter((x) => x >= 9).length;
    const det = npsVals.filter((x) => x <= 6).length;
    const nps = Math.round(((prom - det) / npsVals.length) * 100);
    L.push('');
    L.push(`- Rekomendasi 0-10: n=${npsVals.length}, median ${fmt(median(npsVals))}; promotor (9-10) ${prom}; detraktor (0-6) ${det}; NPS sederhana ${nps} (hanya indikasi untuk sampel kecil).`);
  }
  const low = [];
  for (const [key, label] of items) {
    if (key === 'rekomendasi_1_5') continue;
    const vals = kuesFokus.map((r) => num(r[key])).filter((x) => Number.isFinite(x) && x >= 1 && x <= 5);
    if (vals.length && mean(vals) < 3.5) low.push(`${label} (${fmt(mean(vals), 2)})`);
  }
  L.push(`- Item dengan rata-rata di bawah 3,5: ${low.length ? low.join(', ') : 'tidak ada'}`);
}
L.push('');

// ---------------------------------------------------------------- gear
const gearTargets = {
  joran_serat: { label: 'Joran Serat', target: 1 },
  senar_kepang: { label: 'Senar Kepang', target: 2 },
  kail_tajam: { label: 'Kail Tajam', target: 2 },
  joran_danau: { label: 'Joran Danau', target: 4 },
  senar_danau: { label: 'Senar Danau', target: 5 },
  kail_lingkar: { label: 'Kail Lingkar', target: 5 },
  joran_senja: { label: 'Joran Senja', target: 8 },
  joran_lembah: { label: 'Joran Lembah', target: 14 },
  lembah_tahap_1: { label: 'Pemulihan Lembah tahap 1', target: 2 },
  lembah_tahap_2: { label: 'Pemulihan Lembah tahap 2', target: 5 },
  lembah_tahap_3: { label: 'Pemulihan Lembah tahap 3', target: 8 },
  lembah_tahap_4: { label: 'Pemulihan Lembah tahap 4', target: 14 },
};
const gearRows = gearRaw.filter((r) => fokusIds.has(r.peserta_id));
L.push('## 7. Waktu beli gear dan tahap Lembah (opsional)');
L.push('');
if (!gearRows.length) {
  L.push('Tidak ada data gear.csv. Bagian ini dilewati.');
} else {
  const reached = new Map();
  for (const r of gearRows) {
    const id = r.peserta_id.trim();
    const item = (r.item || '').trim().toLowerCase();
    const sesi = num(r.sesi_ke);
    if (!item || !Number.isFinite(sesi) || sesi <= 0) continue;
    if (!reached.has(item)) reached.set(item, new Map());
    const m = reached.get(item);
    if (!m.has(id) || sesi < m.get(id)) m.set(id, sesi);
  }
  L.push('| Item | Target median sesi | Tercapai (peserta) | Median sesi | Status |');
  L.push('|---|---|---|---|---|');
  for (const [key, def] of Object.entries(gearTargets)) {
    if (!reached.has(key)) continue;
    const vals = [...reached.get(key).values()];
    const med = median(vals);
    const status = med <= def.target ? 'DALAM TARGET' : 'DI ATAS TARGET';
    L.push(`| ${def.label} | ≤ ${def.target} | ${vals.length}/${fokus.length} | ${fmt(med)} | ${status} |`);
  }
  const unknownItems = [...reached.keys()].filter((k) => !(k in gearTargets));
  if (unknownItems.length) L.push(`\nItem tidak dikenal (diabaikan dari tabel): ${unknownItems.join(', ')}`);
  L.push('');
  L.push('Catatan: peserta yang belum mencapai item tidak dihitung nol; lihat kolom "Tercapai".');
}
L.push('');

// ---------------------------------------------------------------- penutup
if (warnings.length) {
  L.push('## Peringatan data');
  L.push('');
  for (const w of [...new Set(warnings)]) L.push(`- ${w}`);
  L.push('');
}
L.push('## Batas');
L.push('');
L.push('- Ringkasan ini hanya menghitung angka dari CSV. Validitas sesi, keparahan bug, dan temuan kualitatif harus diperiksa manual terhadap lembar observasi.');
L.push('- Sampel kecil (6 sampai 8 peserta) tidak boleh dipakai untuk klaim statistik publik.');
L.push('- Ambang resmi mengikuti `docs/playtest/05-skoring-dan-kriteria-lulus.md` dan `desain/04` bagian 11.');
L.push('');

const md = L.join('\n');
if (outPath) {
  writeFileSync(resolve(outPath), md, 'utf8');
  console.log(`Ringkasan ditulis ke ${resolve(outPath)}`);
} else {
  console.log(md);
}
