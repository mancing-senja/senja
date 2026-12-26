# Backlog Senja 1.0

**Pemilik:** Rani · **Basis:** `main@6795e03` · **Snapshot:** 26 Desember 2026, 20.15 WIB
**Status:** Draf kerja untuk Pixel. Prioritas dan status `Selesai` menunggu pengesahan Pixel.

**Legenda:** `P0` wajib gerbang 1.0; `P1` penting setelah 1.0 kecuali diputuskan lain; `P2` opsional.
**Status:** `Selesai`, `Siap merge`, `Dikerjakan`, `Menunggu keputusan`, `Belum`, `Ditunda`.
**Aturan bukti:** status `Selesai` hanya sah bila ada commit dan path bukti yang bisa dibuka. Branch yang belum di-merge tetap `Siap merge`, bukan `Selesai`.

**Ringkasan 40 item:** 10 selesai di `main`, 7 siap dirakit, 2 sedang dikerjakan, 4 menunggu keputusan, 11 belum, 6 P1/P2 ditunda atau sebagian.

## A. Sudah masuk `main@6795e03`

| ID | Item | Pemilik | Pri | Status | Tergantung | Kriteria selesai dan bukti |
|---|---|---|---|---|---|---|
| BL-001 | Fishing Gameplay V2: nibble, hook timing, reel momentum, pump, drag, rod action, kail, 4 umpan, kondisi alat, cuaca, landing | Bima, Pixel | P0 | Selesai | - | PR #63 merge di `a69eb9c`; QA `f01`, `f02`, `t01`; `CHANGELOG.md` |
| BL-002 | Pesanan Warga versi dasar (3 per hari, ikan/panen/grade atau tempat), hadiah 3/3, memori hadiah warga | Pixel | P0 | Selesai (versi `main`) | - | commit `c50a3ca`, `291994b`; QA `s03` (3/3, delta koin 425, umpan +6); versi Poin Lembah dan klaim server ada di BL-016 |
| BL-003 | Langkah Koleksi 23 tonggak untuk 80 ikan asli, 6 temuan tidak dihitung spesies | Pixel | P0 | Selesai (versi `main`) | - | commit `291994b`; QA `f02` (tangkapan pertama, tonggak +50 koin); hitungan 80+6 di README |
| BL-004 | Panduan Hari Pertama 6 langkah, tidak memblokir, hadiah 100 koin + 6 umpan cacing | Pixel | P0 | Selesai | - | commit `291994b`; QA `s01`, `d19` (6/6, hadiah masuk) |
| BL-005 | Simpan lokal kebun, keranjang, koin, jurnal (`senja.farm.v1`), gabung dengan profil server | Pixel | P0 | Selesai | - | commit `ad53c3e`; QA `d20`, `s04` (identik setelah reload online dan solo) |
| BL-006 | Lembar MENU sentuh HP (14 tombol) dan panel bantuan ringkas 15 baris | Pixel | P0 | Selesai | - | commit `81c5228`; QA `m00` sampai `m08`, `d07`; ukuran 844x390 dan 667x375 tanpa gulir |
| BL-007 | Cerita gelombang 1: 24 catatan, 413 kalimat warga, semua penanda lore terjangkau | Tinta, Pixel | P0 | Selesai | - | commit `b72f95e`, `0cf0dba`; QA `d09`, `d12`, `d18`; dilanjutkan BL-014 |
| BL-008 | Seni #6 Halaman Benteng Lama dan #7 Dermaga Neon | Palet | P0 | Selesai di kode; issue GitHub belum ditutup | - | merge `c2b5628` (`e9efe98`); screenshot sebelum/sesudah di `senja-kerja/bukti/palet/`; issue #6 dan #7 masih OPEN (BL-029) |
| BL-009 | Paket desain sistem Senja v2: pilar, audit ekonomi, spesifikasi sistem, balancing, matriks habitat 86 | Gagas | P0 | Selesai sebagai peta jalan | - | merge `435d6f9`; `desain/README.md`, 5 dokumen, CSV 86 baris, JSON parameter; angka belum diuji di build |
| BL-010 | Dokumentasi baseline: README, CHANGELOG, `docs/ARCHITECTURE.md` | Pixel | P0 | Selesai untuk baseline | - | commit `6795e03`; wajib disinkronkan lagi setelah integrasi (BL-027) |

## B. Siap dirakit di R1 (punya commit dan bukti)

| ID | Item | Pemilik | Pri | Status | Tergantung | Kriteria selesai dan bukti |
|---|---|---|---|---|---|---|
| BL-011 | Suite QA end-to-end `qa/v2-audit` @ `9402637`: `npm run qa`, `docs/QA.md` | Vera | P0 | Siap merge | - | `npm run qa` jalan di `main`; baseline 92 lulus, 2 gagal (BUG-001/002), 8 peringatan, 14 info; log di `senja-kerja/bukti/vera/` |
| BL-012 | Simpan dunia solo, jam warga, wajah kustom, clamp `dt`, tutup BUG-001 dan BUG-002 (`feat/dunia-simpan` @ `7111000`) | Dika | P0 | Siap merge | Konflik kecil dengan Tinta di `npc-conversation.ts`; merge sebelum Bima dan Rupa | `check:world` 62 cek lolos; `verify-world.mjs` 60/60; 9 screenshot; setelah merge, QA grup 2 dan 6 lulus (BL-019) |
| BL-013 | Autotile tepi air #10: 47 mask 8-tetangga, 556 sprite, riak dipotong per piksel (`feat/shore-autotile` @ `c5051eb`) | Arka | P0 | Siap merge | - | `check:water` lolos; smoke terisolasi lolos; 8 screenshot sebelum/sesudah di `bukti/arka/`; tutup issue #10 setelah verifikasi |
| BL-014 | Cerita 1.0: 4 catatan baru (total 28), suara kanon warga, teks pesanan muat 276 px (`content/cerita-1.0` @ `fc7fe17`) | Tinta | P0 | Siap merge | Konflik dengan Bima di `orders.ts`; dengan Dika dan Rupa di `npc-conversation.ts` | 28 lore unik dan terjangkau; `verifikasi.json`; QA dialog dan panel pesanan setelah merge |
| BL-015 | Audio v2: 4 tema adaptif, crossfade, ambience berlapis, SFX baru, panel volume Musik/Efek/Alam (`feat/audio-v2` @ `39a8c97`) | Nada | P0 | Siap merge, default volume perlu persetujuan | Konflik di `main.ts`, `ui.ts`, `index.html`; merge sebelum Bima dan Rupa | `audio-check` 24/24; `auditThemes` lolos; typecheck/build/fight lolos; setujui default 80/90/75 dan tombol VOLUME; uji dengar manusia di R2 |
| BL-016 | Progresi Lembah 4 tahap, Malam Lampion, rebalance V2 (5 joran, 6 tanaman, 10 perairan), Pesanan server, milestone mulus (`feat/lembah-progresi` @ `9a7c8ad`) | Bima | P0 | Siap merge dengan keputusan | Konflik di `main.ts`, `ui.ts`, `index.html`, `map.ts`, `orders.ts`; merge setelah Dika, Nada, Tinta | `check:gameplay` 9/9; WS E2E, offline E2E, snapshot, mobile E2E lolos; setelah merge QA penuh; keputusan BL-021 dan BL-022 |
| BL-017 | UI/UX completion: modal menjeda input dunia, notifikasi tidak menabrak dialog, nama pemain tidak tumpuk, tombol HP dan MENU tidak mengunci panel | Rupa | P0 | Dikerjakan, belum di-commit | Merge terakhir setelah Bima dan Nada, lalu uji ulang panel Lembah dan volume | Commit dengan pesan jelas; typecheck/build/smoke lolos; screenshot sebelum/sesudah di `bukti/rupa/`; panel modal menghentikan input dunia dan tidak tertutup tombol |
| BL-018 | Paket desain dunia v1.0: atlas, 36 POI, 8 rute, dekor Lembah, 3 ruang eksplorasi, konsep Pelabuhan Kabut (`feat/district-5` @ `71aaeef`) | Bumi | P1 | Siap merge sebagai dokumen | - | Hanya dokumen dan data di `desain-dunia/`; validasi tapak 0 error; tidak mengubah kode produksi; usulan P0 dunia masuk BL-034 |

## C. Perbaikan, keputusan, dan bukti di R2

| ID | Item | Pemilik | Pri | Status | Tergantung | Kriteria selesai dan bukti |
|---|---|---|---|---|---|---|
| BL-019 | Verifikasi BUG-001 (switch uji NPC) dan BUG-002 (`senja.day` rusak) di `main` hasil integrasi | Vera | P0 | Belum (perbaikan ada di BL-012) | BL-011, BL-012, BL-024 | `npm run qa` grup 2 dan grup 6 lulus; `results.json` baru menunjukkan 0 gagal |
| BL-020 | BUG-003: alat awal bisa patah kurang dari 1,2 detik di Dermaga Tua saat ikan berat memberi beban 1,8 sampai 2,6 kali kapasitas | Gagas (keputusan), Bima (kode) | P0 | Menunggu keputusan Gagas dan Pixel | BL-016 | Pilihan tercatat di log; `tools/fight-check.ts` memodelkan beban alat; 4 percobaan lempar nyata dan QA grup 2b lulus; pemain baru tidak kehilangan alat tanpa peringatan yang terbaca |
| BL-021 | Penyimpanan progres room: Poin Lembah dan klaim pesanan hidup di memori server dan hilang saat restart | Arka, Pixel | P0 | Menunggu keputusan | BL-016 | Pilih satu: (a) dibiarkan sebagai batas rilis dan ditulis jelas, (b) simpan ke Supabase, (c) simpan ke file; QA restart sesuai pilihan |
| BL-022 | BUG-004: endpoint `/api/npc-talk` 404 di luar Vercel; tentukan target produksi (Vercel dengan kunci atau self-host) | Arka, Pixel | P0 | Menunggu keputusan | - | Satu jalur deploy resmi terdokumentasi; 0 error 404 di mode terpilih; AI live diuji dengan kunci bila diklaim jalan; fallback tetap jalan offline |
| BL-023 | BUG-005: target sentuh sekunder kecil (27 sampai 46 px), canvas tanpa label/alternatif, fokus dan gerak terbatas | Rupa | P1 | Dikerjakan sebagian | BL-017 | Target inti minimal 44 px bila layak; canvas punya label atau fallback; reduced motion dan fokus keyboard ada; batas yang tersisa ditulis di catatan rilis; jangan klaim "aksesibel" sebelum diaudit |
| BL-024 | Integrasi semua branch R1 ke `main` sesuai urutan, resolusi konflik tanpa kehilangan fitur | Pixel | P0 | Belum | BL-011 sampai BL-018 | `main` baru; tidak ada script, tes, atau perbaikan bug yang hilang; laporan merge singkat |
| BL-025 | QA ulang penuh di `main` hasil integrasi | Vera | P0 | Belum | BL-024 | `npm run qa` 0 gagal; 8 peringatan ditinjau; `typecheck`, `build`, `fight`, `smoke`, `check:gameplay`, `check:world`, `check:water`, `audio-check` lolos; bukti baru di `bukti/vera/` |
| BL-026 | Uji perangkat nyata: 1 laptop low-end, 1 HP Android landscape, smoke Firefox dan Safari/WebKit, fps, audio dengar manusia, offline 10 menit | Vera, Arka, Sari | P0 | Belum, butuh perangkat dan waktu | BL-024, BL-025 | Hasil terukur per perangkat dan browser; keluhan dicatat; tidak ada blocker; offline 10 menit tanpa error |
| BL-027 | Sinkronkan dokumentasi dan angka rilis: README, CHANGELOG, ARCHITECTURE, `docs/`, versi `1.0.0` | Rani, Pixel | P0 | Belum | BL-024 | Angka cocok dengan `main` final: 28 lore, 6 tanaman, 5 joran, 10 perairan, 86 = 80 ikan + 6 temuan, 23 warga (22 pemberi pesanan); tidak ada angka lama tertinggal; CHANGELOG rapi |
| BL-028 | Deploy Vercel segar dan verifikasi URL publik | Pixel, pemilik | P0 | Belum (Vercel masih menyajikan `index-UX5TD7o4.js`) | BL-024, BL-025 | Deploy dipicu dari `main` final; HTML publik memuat bundle baru; smoke di URL publik lolos; hash bundle dicatat |
| BL-029 | Tutup issue GitHub yang sudah selesai (#3, #4, #6, #7, #10) dengan tautan commit; #11 tetap terbuka dan ditandai pasca-1.0 | Pixel | P1 | Sebagian menunggu merge | BL-013, BL-014, BL-024 | Tiap issue tertutup dengan bukti; #11 diberi label atau komentar lingkup |

## D. Playtest dan rilis di R3

| ID | Item | Pemilik | Pri | Status | Tergantung | Kriteria selesai dan bukti |
|---|---|---|---|---|---|---|
| BL-030 | Playtest kering internal 3 sampai 5 anggota non-penulis, desktop dan HP, sekitar 20 menit | Sari, Vera | P0 | Belum | BL-024, BL-025 | Instrumen Senja siap (lembar tugas, kuesioner, observasi); semua peserta bisa memancing, menyetor pesanan, berkebun, simpan-muat mandiri; tidak ada bug penghalang |
| BL-031 | Playtest eksternal 6 sampai 8 pemain kasual, butuh izin pemilik | Sari | P0 | Belum, butuh izin pemilik | BL-030 dan izin pemilik | Ambang `desain/04` bagian 11: minimal 80% menyelesaikan minimal 2 dari 3 pesanan Hari 1; minimal 80% menilai "ingin lanjut main" 4 dari 5; 0 kehilangan data; waktu nyata per tangkapan dicatat |
| BL-032 | Perbaikan temuan playtest dan QA regresi | Pemilik modul, Vera | P0 | Belum | BL-031 | Tidak ada bug Blocker atau Kritis; QA regresi lulus; temuan yang ditunda dicatat |
| BL-033 | Rilis 1.0: tag `v1.0.0`, CHANGELOG final, deploy, laporan ke pemilik | Pixel | P0 | Belum | Semua item P0 | Versi `1.0.0`; tag `v1.0.0`; deploy final terverifikasi; Vera LULUS; Pixel setuju; izin pemilik untuk rilis publik; laporan akhir terkirim |

## E. Pasca-1.0 (P1/P2, tidak menghalangi 1.0)

| ID | Item | Pemilik | Pri | Status | Tergantung | Kriteria selesai dan bukti |
|---|---|---|---|---|---|---|
| BL-034 | Wiring 6 POI P0 dunia tanpa mekanik baru (Ambang Rimbun, Jalur Bening, Titian Bening, Papan Pos Timur, Papan Kampung Selatan, Patok Muara) + pembaruan peta K + relokasi penanda lore `dermaga` ke (73,16) dan `rawa-tanda` ke (41,59) | Bumi, Palet, Tinta | P1 | Menunggu keputusan Pixel | BL-018 (dokumen), BL-014 | Validasi tapak 0 error; semua penanda lore terjangkau; rute dan peta panel cocok; tidak ada tabrakan jalur |
| BL-035 | Selaraskan 4 petak kebun baru dan 26 titik dekor Pemulihan Lembah, geser awal Jalur Jembatan dari (89,44) ke (95,45) | Bumi, Bima, Palet | P1 | Sebagian sudah di branch Bima (4 petak); dekor dan koordinat belum | BL-016, BL-018 | Koordinat Bumi dipakai; petak 12 sampai 15 berfungsi; dekor muncul sesuai tahap Lembah; jalur tidak tertutup |
| BL-036 | 3 ruang eksplorasi santai (Aula Bawah Benteng, Jalur Inspeksi Neon, Akar Bawah Rimbun) + 3 interior jangkar | Bumi, Dika, Palet | P1 | Ditunda | Pasca-1.0 | Ruang masuk peta, bisa dimasuki, tanpa combat dan hadiah ekonomi; QA keterjangkauan |
| BL-037 | Dekor dan audio tahap Pemulihan Lembah dan Malam Lampion: lentera, bunga, lampion permanen, Pesta Raya, partikel, musik/SFX khusus | Palet, Nada | P1 | Ditunda | BL-016 | Perubahan terlihat dan terdengar tiap tahap; performa aman; bukti screenshot dan audio-check |
| BL-038 | Sinkron penuh profil lintas perangkat: keranjang, bibit, hasil panen, seluruh tackle, memori NPC, progres Lembah | Arka, Dika | P1 | Ditunda | BL-021, BL-016 | Semua state pindah perangkat lewat profil; uji dua perangkat; tidak ada kehilangan data |
| BL-039 | Papan Sorotan Musim | Bima, Arka | P2 | Ditunda | Pasca-1.0 | Skor musiman server deterministik; tampil di papan; QA |
| BL-040 | Distrik kelima Pelabuhan Kabut (#11) dengan 8 ikan bonus terpisah dari 80 ikan inti | Bumi, Palet | P2 | Ditunda, butuh keputusan pemilik | BL-018, izin pemilik | Disetujui Pixel dan pemilik; tapak validasi 0 error; 8 ikan bonus tidak mengubah hitungan 80+6; QA penuh |

## Peta status ke kriteria rilis

| Kriteria gerbang | Item terkait | Status ringkas |
|---|---|---|
| Integrasi dan main hijau | BL-011 sampai BL-018, BL-024, BL-025 | Belum, menunggu Pixel |
| Bug QA tertutup | BL-012, BL-019, BL-020, BL-021, BL-022, BL-023 | Perbaikan ada di branch Dika; BUG-003/004 belum diputuskan |
| Perangkat dan pengalaman | BL-026, BL-030, BL-031 | Belum, butuh perangkat dan izin pemilik |
| Konten dan dokumentasi | BL-014, BL-015, BL-016, BL-027 | Branch siap; dokumen menunggu main final |
| Deploy dan rilis | BL-028, BL-033 | Belum; Vercel masih build lama |
