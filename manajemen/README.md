# Manajemen Proyek Senja 1.0

**Pemilik dokumen:** Rani (Produser, Studio Pixel) · **Status:** Draf kerja untuk Pixel, belum disahkan pemilik
**Basis:** `mancing-senja/senja` `main` @ `6795e03` · **Snapshot data:** 26 Desember 2026, 20.15 WIB
**Cabang:** `docs/manajemen-1.0` (worktree `senja-kerja/wt-rani`) · **Sifat:** dokumen saja, tidak menyentuh kode atau aset

Ini paket manajemen proyek untuk membawa **Senja** dari baseline `main@6795e03` ke rilis **1.0**. Isinya rencana induk, backlog, urutan integrasi, log keputusan, register risiko, dan laporan progres. Paket ini melanjutkan kerja Studio Pixel di repo Senja dan tidak memakai dokumen "Lembah Kecil" di `proyek-01/` (lihat `log-keputusan.md` KEP-S-001).

## Isi paket

| Dokumen | Isi | Untuk siapa |
|---|---|---|
| `rencana-induk-1.0.md` | Arah 1.0, lingkup masuk/keluar, milestone R0 sampai R3, gerbang lulus, kriteria rilis | Pixel, pemilik, semua divisi |
| `backlog-1.0.md` | Semua item kerja ber-ID, pemilik, prioritas, status, kriteria selesai, bukti | Semua divisi |
| `peta-integrasi-1.0.md` | Urutan merge branch, titik konflik per file, cek wajib tiap langkah | Pixel, Vera, Arka |
| `log-keputusan.md` | Keputusan yang sudah ditetapkan dan keputusan yang masih menunggu | Pixel, pemilik |
| `register-risiko.md` | 17 risiko aktif, tanda awal, mitigasi, pemilik | Pixel, Rani |
| `laporan-progres-01.md` | LAP-SENJA-01: status per divisi dan posisi terhadap definisi selesai | Pixel, pemilik |

## Posisi sekarang (satu menit)

- **`main@6795e03` sudah bisa dimainkan** dan memuat Fishing Gameplay V2, Pesanan Warga versi dasar, Langkah Koleksi, Panduan Hari Pertama, simpan lokal kebun/keranjang, lembar MENU HP, seni #6/#7, konten cerita gelombang pertama, serta paket desain Gagas.
- **7 branch sudah ber-commit dan punya bukti**, tinggal dirakit Pixel: `qa/v2-audit` (Vera), `feat/dunia-simpan` (Dika), `feat/shore-autotile` (Arka), `content/cerita-1.0` (Tinta), `feat/audio-v2` (Nada), `feat/lembah-progresi` (Bima), `feat/district-5` (Bumi, dokumen desain).
- **1 pekerjaan masih di working tree:** `feat/ui-ux-completion` (Rupa, belum di-commit).
- **QA baseline `main@6795e03`:** 92 lulus, 2 gagal, 8 peringatan, 14 info. Dua kegagalan adalah BUG-001 dan BUG-002, keduanya sudah diperbaiki di branch Dika tetapi belum diverifikasi di `main`.
- **Belum 1.0:** integrasi belum jalan, BUG-003 (alat awal bisa patah kurang dari 1,2 detik) belum diputuskan, uji perangkat nyata dan playtest manusia belum ada, dan Vercel masih menyajikan bundle lama `index-UX5TD7o4.js`, bukan `main@6795e03`.

## Cara pakai

1. **Pixel** cukup membaca `rencana-induk-1.0.md`, `peta-integrasi-1.0.md`, dan bagian "Keputusan menunggu" di `log-keputusan.md`.
2. **Pemilik divisi** mengecek item miliknya di `backlog-1.0.md`. Status hanya berubah ke `Selesai` bila ada bukti yang bisa dibuka (log, screenshot, commit, atau hasil cek).
3. **Vera** memakai `peta-integrasi-1.0.md` dan kriteria rilis di `rencana-induk-1.0.md` sebagai daftar cek gerbang.
4. **Rani** memperbarui paket tiap gelombang kerja. Koreksi keputusan lewat entri baru di `log-keputusan.md`, bukan dengan menghapus entri lama.

## Arti label

- **Status backlog:** `Selesai`, `Siap merge`, `Dikerjakan`, `Menunggu keputusan`, `Belum`, `Ditunda`.
- **Prioritas:** `P0` wajib untuk gerbang 1.0; `P1` penting, boleh setelah 1.0; `P2` opsional.
- **Gelombang:** `R0` audit dan arah (sudah lewat), `R1` integrasi inti, `R2` perbaikan dan bukti, `R3` playtest dan rilis.
- **Klaim:** semua angka di paket ini berasal dari repo, branch, atau bukti tim yang tertulis di `laporan-progres-01.md`. Estimasi waktu adalah asumsi dan ditandai.

## Batas paket ini

- Rani tidak menulis kode atau aset. Tidak ada perubahan pada `src/`, `public/`, `tools/`, `scripts/`, atau `desain/`.
- Paket ini tidak memberi izin push, merge, deploy, playtest eksternal, atau rilis publik. Itu keputusan Pixel dan pemilik.
- Semua usulan urutan dan prioritas di sini berstatus usulan sampai dicatat sebagai keputusan di `log-keputusan.md`.

## Addendum 27 Desember 2026: Rasa Mancing (Fun tapi Rileks)

Arahan pemilik 27 Desember 2026 meminta cara membuat gameplay mancing terasa fun tapi rileks, dengan semua divisi ikut bekerja sesuai jobdesk. Paket khususnya ada di folder [`mancing-rileks/`](mancing-rileks/README.md):

- Rencana produk dan gerbang G0 sampai G3: `mancing-rileks/rencana-rasa-mancing.md`
- 27 item backlog `MR-01` sampai `MR-27`: `mancing-rileks/backlog-rasa-mancing.md`
- Cara mengukur rasa dengan M1 sampai M13 dan uji tambahan: `mancing-rileks/ukur-rasa-mancing.md`
- 14 risiko dan 11 keputusan (1 ditetapkan, 10 menunggu): `mancing-rileks/risiko-dan-keputusan.md`

Snapshot addendum ini memakai `main@0de6c58` per 27 Desember 2026, 20.35 WIB, saat Mancing Hidup P0 (Tepat Riak, Goda Ikan, Kartu Hidup), Lagu Danau, dan Air yang Hidup sudah di `main`; PR #71 (teks), #72 (Napas Ikan), dan #73 (dock HUD) masih terbuka. Paket 1.0 di atas tetap berlaku untuk lingkup rilis; addendum ini hanya memperdalam rasa mancing.
