# Laporan Progres 01 Senja (LAP-SENJA-01)

**Disusun oleh:** Rani (Produser) · **Tanggal snapshot:** 26 Desember 2026, 20.15 WIB
**Basis:** `main@6795e03` · **Branch laporan:** `docs/manajemen-1.0` (worktree `senja-kerja/wt-rani`)
**Status:** Laporan kerja untuk Pixel dan pemilik. Semua klaim di bawah menunjuk bukti yang bisa dibuka.

## 1. Ringkasan

- **`main@6795e03` sudah playable** dan berisi Fishing Gameplay V2, Pesanan Warga versi dasar, Langkah Koleksi, Panduan Hari Pertama, simpan lokal kebun/keranjang, lembar MENU HP, seni #6/#7, konten cerita gelombang pertama, dan paket desain Gagas.
- **7 branch sudah ber-commit dengan bukti:** `qa/v2-audit` (Vera), `feat/dunia-simpan` (Dika), `feat/shore-autotile` (Arka), `content/cerita-1.0` (Tinta), `feat/audio-v2` (Nada), `feat/lembah-progresi` (Bima), `feat/district-5` (Bumi). Belum ada yang di-push atau di-merge ke `main`.
- **1 pekerjaan belum di-commit:** perbaikan UI/UX Rupa di `wt-rupa` (10 file saat snapshot, +839/-297 baris; masih bertambah sampai di-commit).
- **QA baseline `main@6795e03`:** 92 lulus, 2 gagal, 8 peringatan, 14 info. Dua kegagalan adalah BUG-001 (mode uji percakapan NPC masih aktif) dan BUG-002 (`senja.day` non-numerik membuat game macet di layar muat). Keduanya sudah diperbaiki di branch Dika, tetapi **belum diverifikasi di `main`**.
- **Belum 1.0.** Integrasi belum jalan, BUG-003 belum diputuskan, uji perangkat nyata dan playtest manusia belum ada, dan Vercel masih menyajikan bundle lama `index-UX5TD7o4.js`.

**Posisi gerbang:** R0 (audit dan arah) selesai. R1 (integrasi inti) belum mulai. R2 (perbaikan dan bukti) belum. R3 (playtest dan rilis) belum.

## 2. Kontribusi per divisi

| Divisi / Agen | Hasil | Branch / commit | Status | Bukti |
|---|---|---|---|---|
| Pixel (Ketua, integrasi) | `main@6795e03`: merge PR #63 Fishing Gameplay V2 dan PR #64 polish HUD/touch; integrasi Pesanan, Milestone, Panduan, simpan lokal, MENU HP, cerita, seni, desain | `main` @ `6795e03` | Sudah di `main` | `CHANGELOG.md`, `git log`, `senja-kerja/bukti/pixel/` |
| Gagas (Desain sistem) | Paket desain Senja v2: audit ekonomi, 3 pilar, core loop, spesifikasi sistem, tabel balancing, matriks habitat 86 tangkapan | `design/v2-balance` @ `a6456b1`, merge `435d6f9` | Sudah di `main` sebagai peta jalan | `desain/README.md` dan 5 dokumen, `desain/tabel/matriks-habitat-86.csv` |
| Palet (Seni pixel) | Halaman Benteng Lama (#6) dan Dermaga Neon (#7): kandang, kapel runtuh, tangga tembok, sumur, gerobak; 6 profil blok, gang, puddle neon, menara latar | `art/keep-quay-district5` @ `e9efe98`, merge `c2b5628` | Sudah di `main` | `senja-kerja/bukti/palet/` (8 pasang before/after) |
| Nada (Suara) | Audio v2: 4 tema adaptif (Pastoral, Medieval, Cyber, Fantasy), crossfade, adaptasi jam/hujan, ambience berlapis, SFX baru, panel volume Musik/Efek/Alam | `feat/audio-v2` @ `39a8c97` (basis `e6ba207`) | Siap merge, belum di-push | `senja-kerja/bukti/nada/` (`HASIL.md`, `audio-check.log`, 7 berkas PNG); 24 cek PASS |
| Tinta (Cerita) | Cerita 1.0: 4 catatan baru (total 28), suara kanon tiap warga, teks pesanan dipendekkan agar muat panel 276 px | `content/cerita-1.0` @ `fc7fe17` | Siap merge, belum di-push | `senja-kerja/bukti/tinta/verifikasi.json` (28 lore unik), 7 screenshot |
| Bima (Gameplay) | Progresi Lembah 4 tahap, Malam Lampion, rebalance V2 (5 joran, 6 tanaman, 10 perairan, biteMul), Pesanan server + Poin Lembah, milestone mulus | `feat/lembah-progresi` @ `9a7c8ad` | Siap merge dengan keputusan, belum di-push | `senja-kerja/bukti/bima/RINGKASAN.md`, `check-gameplay.log` 9/9, log WS/offline/snapshot/mobile, 13 screenshot |
| Dika (Dunia & simpan) | Simpan dunia solo (`senja.world.v1`), jam warga sinkron, wajah kustom bertahan, clamp dt, tutup BUG-001 dan BUG-002 | `feat/dunia-simpan` @ `7111000` | Siap merge, belum di-push | `senja-kerja/bukti/dika/CATATAN.md`, `check:world` 62 cek, `HASIL-VERIFIKASI.txt` 60/60, 9 screenshot |
| Arka (Arsitektur) | Autotile tepi air #10: 47 mask 8-tetangga, 556 sprite, riak air dipotong per piksel, cache per peta, smoke port terisolasi | `feat/shore-autotile` @ `c5051eb` | Siap merge, belum di-push | `senja-kerja/bukti/arka/CATATAN.md`, 5 PNG before dan 8 PNG final, `check:water` lolos |
| Bumi (Desain dunia) | Paket desain dunia v1.0: atlas, audit tata ruang, 36 POI, 8 rute, 26 baris dekor Lembah, 3 ruang eksplorasi, konsep Pelabuhan Kabut | `feat/district-5` @ `71aaeef` | Siap merge sebagai dokumen, belum di-push | `senja-kerja/bukti/bumi/CATATAN.md`, `validasi-tapak.log` 0 error, 5 peta PNG |
| Rupa (UI/UX) | Perbaikan modal menjeda input dunia, notifikasi tidak menabrak dialog, nama pemain tidak tumpuk, tombol HP dan MENU tidak mengunci panel, fokus dan reduced motion | `feat/ui-ux-completion` (belum di-commit, 10 file saat snapshot 20.15 WIB) | Sedang dikerjakan | `senja-kerja/bukti/rupa/before/` dan `after/` (screenshot) |
| Vera (QA) | Suite QA end-to-end `npm run qa` (grup 1 sampai 6), laporan QA baseline, 5 temuan | `qa/v2-audit` @ `9402637` | Siap merge, belum di-push | `senja-kerja/bukti/vera/LAPORAN-QA.md`, `qa-audit.log`, 92 lulus, 2 gagal, 8 peringatan, 14 info |
| Sari (Riset & playtest) | Belum ada hasil untuk Senja. Riset lama `proyek-01/riset/riset-pembanding.md` milik proyek Lembah Kecil dan tidak berlaku otomatis | - | Belum mulai untuk Senja | - |
| Rani (Produser) | Paket manajemen 1.0: rencana induk, backlog 40 item, peta integrasi, log keputusan, 17 risiko, laporan ini | `docs/manajemen-1.0` | Siap ditinjau Pixel | `manajemen/` di branch ini, `senja-kerja/bukti/rani/CATATAN.md` |

## 3. Posisi terhadap definisi selesai desain

Acuan: `desain/02-pilar-core-loop-dan-definisi-selesai.md` bagian 6 dan `desain/04-balancing-dan-tabel-angka.md` bagian 11.

### A. Sistem

| Target desain | Status per snapshot | Bukti / catatan |
|---|---|---|
| Rebalance V2 terpasang | Di branch Bima, belum di `main` | `feat/lembah-progresi` @ `9a7c8ad`; `check:gameplay` 9/9 |
| Pesanan Warga 3 per hari per room, offline dan server | Sebagian: versi dasar ada di `main`; klaim server, Poin Lembah, 41 ikan layak ada di branch Bima | QA `s02`, `s03`; `bukti/bima/RINGKASAN.md` |
| Milestone Catatan 80 ikan dan grade | Sebagian: 23 tonggak di `main`; 26 tonggak dan milestone mulus di branch Bima | QA `f02`; branch Bima |
| Panduan Hari Pertama 6 langkah | Ada di `main` | QA `s01`, `d19` (6/6, hadiah masuk) |
| Pemulihan Lembah 4 tahap dengan hadiah terlihat dan progres per room | Di branch Bima; dekor/audio tahap belum; progres room hanya di memori server | `bukti/bima/` E2E offline, WS, snapshot, mobile |
| Malam Lampion tiap hari ke-7 | Di branch Bima; dekor dan audio festival belum | `bukti/bima/` |
| Simpan-muat memuat keranjang, bibit, hasil panen, tackle, memori NPC, milestone, panduan | Sebagian: kebun/keranjang di `main`; dunia dan jam warga di branch Dika; room (Lembah, klaim) di memori; sinkron penuh lintas perangkat belum | QA `d20`, `s04`; `bukti/dika/`; catatan Bima |
| Papan komunitas: pesanan, progres Lembah, sorotan musim, 80 ikan terpisah dari 6 temuan | Sebagian: papan statistik ada di `main`; hitungan terpisah dan progres Lembah di branch Bima; Sorotan Musim (P2) belum | README; branch Bima; backlog BL-039 |

### B. Konten

| Target desain | Status per snapshot | Bukti / catatan |
|---|---|---|
| 80 ikan + 6 temuan, tiap ikan punya rumah dan peluang terbaik minimal 2% | Spesies lengkap di `main`; matriks habitat dan peluang baru di branch Bima | README; `desain/05`; `check:gameplay` |
| 7 spot + 3 perairan distrik | 7 spot di `main`; 10 perairan di branch Bima | README; `bukti/bima/RINGKASAN.md` |
| 6 tanaman dengan peran dan waktu tumbuh berbeda | 4 tanaman di `main`; 6 tanaman di branch Bima | `farm.ts`; `src/shared/crops.ts` di branch Bima |
| 5 joran, 3 senar, 3 kail, 4 umpan, 4 tahap, 1 festival, 4 musim | 3 joran di `main`; 5 joran, 4 tahap, 1 festival di branch Bima; 3 senar, 3 kail, 4 umpan, 4 musim sudah di `main` | `shop.ts`; branch Bima |
| 22 warga pemberi pesanan, minimal 16 lore, teks tersedia offline | 22 warga pemberi pesanan dan 24 lore di `main`; 28 lore, suara kanon warga, teks pesanan di branch Tinta | `orders.ts`; README; `bukti/tinta/verifikasi.json` |

### C. Bukti

| Target desain | Status per snapshot | Bukti / catatan |
|---|---|---|
| Tidak ada bug Blocker/Kritis, 0 error konsol, 10 menit offline | Belum: QA baseline 92 lulus, 2 gagal; BUG-001/002 diperbaiki di branch Dika; BUG-003 belum; uji offline 10 menit belum | `bukti/vera/LAPORAN-QA.md` |
| Kriteria lulus `03` dan `04` terpenuhi dengan bukti Vera/Sari | Belum: sebagian cek otomatis ada; simulasi 28 hari dan playtest belum | `desain/04` bagian 11 |
| Playtest eksternal minimal 6 pemain | Belum; butuh izin pemilik dan instrumen Sari untuk Senja | Belum ada jadwal |

## 4. Yang sudah terverifikasi dan yang belum

**Terverifikasi di `main@6795e03` (bukti Vera, `qa-out/results.json`):**

- Boot, pembuat karakter, gerak, siklus hari, panel H/J/K/O/B, dialog NPC dengan fallback lokal.
- Memancing V2 nyata: lempar, tunggu, gigitan, strike, reel, landing, kartu hasil, jurnal, tonggak pertama, panduan.
- Kios pancing pindah tab dan beli umpan; Pesanan 3/3 di hari ganjil; kebun cangkul, tanam, siram, tumbuh, panen, jual, sinkron room.
- Panduan 6/6 dan hadiah; simpan-muat online dan solo; HP emulasi 844x390 dan 667x375; room 2 pemain dan chat; data lokal rusak tetap boot aman.
- `typecheck`, `build`, `fight` lolos di `6795e03`; 0 pageerror di alur utama.

**Terverifikasi di branch (bukti pemilik branch, belum diuji di `main` hasil integrasi):**

- Dika: `check:world` 62 cek, 60/60 uji browser, 9 screenshot, dua kali berturut-turut.
- Arka: `check:water` lolos (47 mask, 556 sprite), smoke terisolasi lolos, 13 berkas PNG (5 before, 8 final).
- Bima: `check:gameplay` 9/9, E2E server WS, offline, snapshot, mobile, 15 screenshot, dan smoke lolos.
- Nada: `audio-check.mjs` 24 PASS, panel volume, crossfade, 7 berkas PNG.
- Tinta: 28 lore unik, 4 lore baru, verifikasi dialog 4 warga dan panel pesanan.
- Bumi: validasi tapak 0 error untuk 14 tapak, 36 POI, 8 rute, 26 dekor, 3 ruang; 5 peta PNG.
- Vera: suite QA 92 lulus, 2 gagal (BUG-001, BUG-002), 8 peringatan, 14 info; eksperimen BUG-003.
- Rupa: screenshot before/after untuk layar desktop dan HP (22 sesudah, 19 sebelum); belum ada log build/smoke yang dilaporkan.

**Belum terverifikasi atau tidak diklaim:**

- `main` hasil integrasi dan `npm run qa` ulang setelah merge.
- Perbaikan BUG-001 dan BUG-002 di `main` (baru ada di branch Dika).
- BUG-003, BUG-004, BUG-005 belum diputuskan atau ditutup.
- Perangkat Android atau iOS nyata, Safari/WebKit, Firefox, fps 60, panas/baterai.
- Kualitas audio menurut telinga manusia di speaker HP.
- Playtest manusia internal dan eksternal.
- Progres room setelah restart server.
- Deploy Vercel yang menyajikan build `main@6795e03` atau lebih baru (masih `index-UX5TD7o4.js`).
- Simpan-muat lintas perangkat lewat profil Supabase untuk seluruh state.

## 5. Keputusan yang menunggu

| ID | Hal | Pemutus | Rekomendasi Rani |
|---|---|---|---|
| KEP-S-004 | Urutan integrasi R1 | Pixel | Setujui urutan di `peta-integrasi-1.0.md` |
| KEP-S-005 | Rebalance V2 dan sistem P1 Bima masuk 1.0 | Pixel, Gagas | Ya, merge setelah Dika, Nada, Tinta |
| KEP-S-006 | Perbaikan BUG-003 | Gagas, Pixel | Saran drag lebih jelas, patah pertama jadi peringatan, `fight-check` memodelkan beban |
| KEP-S-007 | Simpan progres room | Arka, Pixel | Supabase bila cepat; kalau tidak, nyatakan batas rilis |
| KEP-S-008 | Target deploy dan NPC AI | Arka, Pixel, pemilik | Vercel dengan kunci API, atau self-host tanpa 404 |
| KEP-S-009 | Default volume audio | Pixel | Setujui 80/90/75 |
| KEP-S-010 | Lingkup dunia P1/P2 | Pixel, pemilik | Tunda setelah 1.0 |
| KEP-S-011 | Perangkat nyata dan izin playtest eksternal | Pemilik | Beri izin dan akses perangkat |
| KEP-S-012 | Kriteria rilis 1.0 | Pixel | Setujui daftar di rencana induk bagian 6 |

Rinci di `log-keputusan.md`.

## 6. Langkah berikutnya

1. **R1, Pixel:** putuskan KEP-S-004, mulai merge sesuai `peta-integrasi-1.0.md`; minta Rupa commit `feat/ui-ux-completion`; minta Vera menyiapkan QA ulang.
2. **R2, Pixel dan pemilik:** jawab KEP-S-005 sampai KEP-S-009; setelah merge, Vera jalankan `npm run qa` penuh dan uji perangkat; Pixel picu deploy Vercel segar dan verifikasi URL.
3. **R3, Sari dan Vera:** siapkan instrumen playtest Senja, minta izin pemilik untuk playtest eksternal, lalu rilis 1.0 setelah kriteria di rencana induk tercentang.
4. **Rani:** memperbarui backlog, risiko, dan laporan ini setelah R1 selesai atau saat ada keputusan baru.

## 7. Serah terima

- **Tujuan:** memberi Pixel dan pemilik gambaran utuh kondisi Senja dan rencana menuju 1.0.
- **Masukan:** `main@6795e03`, 7 branch ber-commit, 1 working tree Rupa, bukti di `senja-kerja/bukti/*`, `desain/`, issue GitHub `mancing-senja/senja`.
- **Hasil:** `manajemen/README.md`, `rencana-induk-1.0.md`, `backlog-1.0.md`, `peta-integrasi-1.0.md`, `log-keputusan.md`, `register-risiko.md`, dan laporan ini di branch `docs/manajemen-1.0`.
- **Catatan/batas:** dokumen saja; tidak ada kode atau aset yang diubah; tidak ada branch yang di-push atau di-merge; angka snapshot berlaku 26 Desember 2026, 20.15 WIB.
- **Langkah cek:** buka `manajemen/README.md`, lalu cocokkan angka di laporan dengan `git log --oneline main` dan folder `senja-kerja/bukti/`.
