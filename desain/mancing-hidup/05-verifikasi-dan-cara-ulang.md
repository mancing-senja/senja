# Verifikasi dan Cara Mengulang

**Status:** Verifikasi paket desain per 27 Des 2026 · Gagas
**Basis:** worktree `senja-kerja/wt-gagas`, branch `design/mancing-rileks` (basis `origin/main` `cb8b71e`).

Tidak ada kode produksi yang diubah di paket ini. Semua perubahan ada di `desain/mancing-hidup/` dan satu baris penunjuk di `desain/README.md`.

## 1. Yang sudah dijalankan

| Perintah | Hasil |
|---|---|
| `python3 desain/mancing-hidup/alat/model-mancing-hidup.py --cetak` | Lolos. Menulis ulang `tabel/parameter-mancing-hidup.json` dan `tabel/model-mancing-hidup.csv` (150 baris data). Ringkasan: pita 0,16 = 32% bar; peluang mencoba desktop 99,3%, HP 83,3%; dampak koin/menit nyantai +0,00%, sesekali HP +2,99–3,94%, aktif HP +5,46–7,25%, aktif desktop +7,31–9,76%, batas atas +9,84%; opsi kalibrasi hemat maks +6,71%; 56 frasa unik dari 57 slot, 3–15 karakter, 0 em dash; simulasi 20 tangkapan campuran rata-rata 14,5 julukan berbeda (min 10). |
| `npm run typecheck` | Lolos, exit 0 (`tsc --noEmit`). |
| `npm run build` | Lolos, exit 0 (75 modul, chunk utama 552,44 kB; peringatan ukuran chunk >500 kB sudah ada sebelumnya, bukan dari paket ini). |
| `npm run fight` | Lolos, `all good`; angka simulasi yang dikutip di dokumen 01 (grade Mitos 7,1–19,0 dtk; keberhasilan 63–100% pada jeda 180 ms). |
| Pemeriksaan Markdown (skrip lokal) | 0 masalah tabel, 0 em dash, 0 karakter CJK. |
| Pemeriksaan jumlah & panjang julukan di JSON | 57 slot, 56 unik, panjang 8–15 karakter (batas ≤15 terpenuhi), duplikat lintas kolam: `Murid Sabar` (dicatat untuk Tinta). |
| `git status` sebelum commit | Hanya `desain/mancing-hidup/` (untracked) dan `desain/README.md` (modified). |

## 2. Yang belum dijalankan atau belum bisa diklaim

| Hal | Alasan |
|---|---|
| `npm run check:mancing` | Skrip ada di worktree kerja Pixel (`wt-mancing-hidup`, belum di-commit, tidak boleh disentuh Gagas). Belum dijalankan dari paket ini. |
| Uji Playwright Mancing Hidup | Belum dibuat; daftar uji ada di `03-balancing-ritme-dan-kriteria.md` bagian 7 untuk Vera/Pixel. |
| `npm run check:gameplay`, `npm run check:ui`, `npm run smoke` | Tidak dijalankan untuk paket dokumen ini karena tidak ada kode permainan yang berubah. Tetap wajib dijalankan di branch prototipe sebelum merge. |
| Playtest manusia (internal atau eksternal) | Belum ada; menunggu Pixel/Sari dan izin pemilik (KEP-S-011). |
| Waktu nyata per tangkapan | Belum diukur Vera; model memakai asumsi 13,85 dtk tetap dari `desain/04`. |

## 3. Cara membuat ulang tabel model

```bash
cd desain/mancing-hidup/alat
python3 model-mancing-hidup.py --cetak
```

Keluaran:
- `desain/mancing-hidup/tabel/parameter-mancing-hidup.json` (semua konstanta, tabel peluang, kolam julukan, KPI, opsi kalibrasi).
- `desain/mancing-hidup/tabel/model-mancing-hidup.csv` (150 baris: 5 kebijakan × 10 perairan × 3 waktu; kolom `delta_persen` adalah kenaikan koin per menit terhadap baseline).

Model membaca `desain/alat/spesies-repo-a69eb9c.json` untuk 80 ikan (id, ukuran, `fight`) dan menyalin konstanta prototipe secara manual dari snapshot 27 Des 2026. Bila Pixel mengubah konstanta di `fishing.ts`, perbarui blok konstanta di bagian atas skrip lalu jalankan ulang; angka di dokumen `02`–`04` perlu disesuaikan.

## 4. Cara cek cepat kesesuaian dokumen dengan model

1. Cocokkan angka Tepat Riak dan Goda di `README.md` serta `02-spesifikasi-tiga-lapis.md` dengan `tabel/parameter-mancing-hidup.json` bagian `tepat_riak` dan `goda_ikan`.
2. Cocokkan tabel dampak koin di `03-balancing-ritme-dan-kriteria.md` dengan `tabel/model-mancing-hidup.csv` (baris `waktu=malam`, `spot=dermaga|teluk|tanjung|lubuk`).
3. Cocokkan daftar frasa di `02` bagian 3.2 dengan `kartu_hidup.kolam_prototipe` di JSON. Bila Tinta mengganti frasa, perbarui keduanya dan jalankan model untuk memastikan panjang ≤15 dan tidak ada duplikat baru.
4. Setelah prototipe dirakit, Vera menjalankan `npm run check:mancing` dan uji Playwright bagian 7 dokumen `03`; hasilnya dicatat di `docs/QA.md` atau laporan QA, bukan di dokumen desain ini.

## 5. Berkas paket

| Berkas | Baris | Keterangan |
|---|---:|---|
| `README.md` | 70 | Ringkasan, angka kunci, keputusan, serah terima. |
| `01-diagnosis-dan-pilar.md` | 96 | Diagnosis dari kode & simulasi, pilar, tangga keterlibatan, yang tidak diubah. |
| `02-spesifikasi-tiga-lapis.md` | 304 | Spesifikasi P0 dan P1, aturan, tepi, cue, teks. |
| `03-balancing-ritme-dan-kriteria.md` | 192 | Model, kalibrasi, ritme sesi, kriteria lulus, rencana uji, risiko. |
| `04-catatan-prototipe-dan-handoff.md` | 81 | Review prototipe, perbaikan P0, peta hook, pembagian peran, keputusan. |
| `05-verifikasi-dan-cara-ulang.md` | dokumen ini | Perintah, hasil, batas, cara ulang. |
| `tabel/parameter-mancing-hidup.json` | 516 | Parameter mesin & KPI. |
| `tabel/model-mancing-hidup.csv` | 151 | 1 header + 150 baris model. |
| `alat/model-mancing-hidup.py` | 616 | Model & validator. |
