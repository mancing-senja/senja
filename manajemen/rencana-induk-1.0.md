# Rencana Induk Senja 1.0

**Versi:** 1.0-usulan · **Pemilik:** Rani · **Status:** Draf kerja, menunggu pengesahan Pixel
**Basis:** `main@6795e03` · **Snapshot:** 26 Desember 2026, 20.15 WIB
**Acuan arah produk:** `desain/README.md` dan `desain/02-pilar-core-loop-dan-definisi-selesai.md` (paket Gagas v2 yang sudah di-merge)

## 0. Ringkasan untuk Pixel

Senja sudah punya mesin permainan yang dalam dan dunia yang padat. Yang belum ada adalah **rakit akhir dan bukti rilis**. Pekerjaan gelombang ini bukan menambah genre atau fitur baru, melainkan:

1. Menggabungkan tujuh branch yang sudah berbukti ke `main` dalam urutan yang aman.
2. Menutup BUG-001 dan BUG-002 lewat branch Dika, lalu memutuskan dan menutup BUG-003, BUG-004, BUG-005.
3. Mengulang QA penuh di `main` hasil integrasi, menguji perangkat nyata, dan menyegarkan deploy Vercel.
4. Playtest manusia, lalu merilis 1.0 dengan persetujuan Pixel dan pemilik.

Estimasi kasar: **3 sampai 4 gelombang kerja** setelah keputusan terbuka, ditambah waktu tunggu untuk perangkat nyata dan izin playtest pemilik. Ini asumsi perencanaan, bukan janji tanggal.

## 1. Identitas dan prinsip produk

Senja adalah game mancing pixel santai untuk dimainkan sendiri atau bareng di satu room (hingga 8 pemain). Satu danau, satu desa, dua kampung, empat distrik bergenre, satu kebun bersama. Pemain memancing, menjual, berkebun, membaca catatan, dan membangun kembali Lembah bersama warga.

Tiga pilar dari `desain/02-pilar-core-loop-dan-definisi-selesai.md`:

| Pilar | Artinya | Yang ditolak |
|---|---|---|
| Santai yang punya arah | Tiap hari punya 1 sampai 3 tujuan kecil yang jelas | Bar energi, penalti login, FOMO |
| Satu danau, empat rasa | Perairan, distrik, dan ikan punya identitas sendiri | Peta luas yang kosong, grind satu spot |
| Tumbuh bareng | Kebun, pesanan, Lembah, dan lampion milik room | PvP, pencurian hasil, konten eksklusif satu orang |

**Angka kunci saat ini:**

| Hal | Di `main@6795e03` | Di branch yang menunggu merge | Sumber |
|---|---|---|---|
| Tangkapan | 80 ikan + 6 barang temuan = 86 entri | Matriks habitat baru: tiap ikan punya rumah dan peluang terbaik minimal 2% | README, `desain/05`, branch Bima |
| Perairan | 7 spot | 10 perairan (7 spot + 3 perairan distrik) | README, branch Bima |
| Grade | 6 grade, 516 kombinasi | Tidak diubah | README, `desain/04` |
| Warga | 23 warga outdoor | 22 bisa jadi pemberi pesanan (Sari dikecualikan agar tidak rancu dengan nama pemain) | README, `orders.ts` |
| Catatan sejarah | 24 catatan (main) | 28 catatan setelah branch Tinta | README, branch Tinta |
| Tanaman | 4 tanaman | 6 tanaman dengan waktu tumbuh berbeda | `farm.ts`, branch Bima |
| Gear | 3 joran, 3 senar, 3 kail, 4 umpan | 5 joran, 3 senar, 3 kail, 4 umpan, servis maksimal 2.000 koin | `shop.ts`, branch Bima |
| Sistem tujuan | Pesanan dasar, 23 tonggak, Panduan Hari Pertama, simpan lokal kebun | Pemulihan Lembah 4 tahap, Malam Lampion, Pesanan server, Poin Lembah, milestone mulus | `CHANGELOG.md`, branch Bima |
| Dunia | 4 distrik, 2 kampung, siklus hari 20 menit, 4 musim | Simpan jam/hari/petak solo (Dika), autotile tepi air 47 mask (Arka) | branch Dika, branch Arka |
| Audio | Musik generatif dan SFX dasar | 4 tema adaptif, crossfade, ambience berlapis, panel volume (Nada) | branch Nada |
| QA | Suite `qa/v2-audit`: 92 lulus, 2 gagal | Perbaikan BUG-001 dan BUG-002 di branch Dika; suite belum di-merge | bukti Vera dan Dika |

## 2. Apa yang dimaksud selesai 1.0

Base definition of done ada di `desain/02-pilar-core-loop-dan-definisi-selesai.md` bagian 6 (Sistem, Konten, Bukti). Rencana ini menerjemahkannya menjadi gerbang yang bisa dicek:

1. **Sistem inti lengkap di `main`:** rebalance V2, Pesanan Warga (online dan offline), Milestone, Panduan Hari Pertama, Pemulihan Lembah 4 tahap, Malam Lampion, simpan-muat yang benar, papan komunitas yang menghitung 80 ikan terpisah dari 6 temuan.
2. **Konten sesuai target desain:** 80 ikan + 6 temuan, 10 perairan, 6 tanaman, 5 joran, 3 senar, 3 kail, 4 umpan, 4 tahap Lembah, 1 festival, 4 musim, cerita final, semua teks tersedia lokal tanpa internet.
3. **Bukti:** `typecheck`, `build`, `fight`, semua skrip cek, smoke, dan `npm run qa` lulus di `main` hasil integrasi; tidak ada bug Blocker/Kritis; 10 menit offline tanpa error; uji perangkat nyata tercatat; playtest manusia memenuhi ambang desain; Pixel dan Vera menyatakan lulus; pemilik mengizinkan rilis.

## 3. Lingkup 1.0

### Masuk 1.0 (P0)

- Integrasi branch: `qa/v2-audit`, `feat/dunia-simpan`, `feat/shore-autotile`, `content/cerita-1.0`, `feat/audio-v2`, `feat/lembah-progresi`, `feat/ui-ux-completion`, dan dokumen `feat/district-5`.
- Rebalance V2 dan seluruh sistem P1 inti di branch Bima (Lembah, Lampion, Pesanan server, milestone mulus).
- Perbaikan BUG-001 dan BUG-002 dari Dika; keputusan dan perbaikan BUG-003 (alat awal patah cepat); keputusan BUG-004 (target deploy dan NPC AI); penanganan BUG-005 (aksesibilitas dan target sentuh).
- Cerita final Tinta (28 catatan, suara kanon warga, teks pesanan), Audio v2 Nada, perbaikan UI/UX Rupa.
- QA ulang penuh, uji perangkat nyata minimal 1 laptop low-end dan 1 HP Android, deploy Vercel segar, dokumentasi dan versi rilis.
- Playtest internal dan eksternal (eksternal butuh izin pemilik).

### Tidak masuk 1.0 (P1/P2, lihat backlog)

- Distrik kelima Pelabuhan Kabut (#11) dan 8 ikan bonusnya.
- 3 ruang eksplorasi santai dan 3 interior jangkar dari paket Bumi, kecuali Pixel memilih sebagian sebagai P0.
- Papan Sorotan Musim (butuh skor musiman server dan protokol tambahan).
- Dekor dan audio khusus tahap Pemulihan Lembah/Lampion (lampu, bunga, lampion permanen, partikel, musik festival). Gameplay dasarnya tetap jalan dengan efek yang sudah ada.
- Sinkronisasi penuh profil lintas perangkat (keranjang, bibit, hasil panen, seluruh tackle, memori NPC, Lembah ke Supabase).
- Combat, crafting, ternak, rumah, PvP, aplikasi native, lebih dari 8 pemain.

**Aturan lingkup:** setelah R1 dimulai, item baru hanya boleh masuk 1.0 dengan keputusan Pixel dan persetujuan pemilik bila mengubah lingkup besar. Usulan baru tetap dicatat di backlog P1/P2.

## 4. Milestone dan gerbang

| Milestone | Tujuan | Kriteria lulus | Status per 26 Des 20.15 WIB | Pemilik |
|---|---|---|---|---|
| **R0 Audit dan arah** | Pahami repo, kunci arah desain, kumpulkan bukti semua divisi | Desain v2 di-merge, audit QA baseline, paket dunia dan sistem siap, backlog dan risiko terisi | **Selesai** | Pixel, Rani, Gagas, Vera, Bumi |
| **R1 Integrasi inti** | Semua branch P0 masuk `main` dalam urutan aman | 7 branch ber-commit + UI Rupa masuk; tidak ada fitur/tes yang hilang; `typecheck`, `build`, `fight`, `smoke` lolos di `main` baru | **Belum mulai**, menunggu Pixel | Pixel |
| **R2 Perbaikan dan bukti** | Tutup temuan QA, putuskan desain yang menggantung, buktikan di perangkat nyata dan deploy | `npm run qa` 0 gagal; BUG-001/002/003/004 selesai; BUG-005 ditinjau; check semua skrip lolos; uji HP dan laptop tercatat; Vercel menyajikan bundle baru | **Belum** | Pixel, Vera, Arka, Gagas, Bima, Rupa |
| **R3 Playtest dan rilis 1.0** | Uji manusia, kemas rilis, rilis 1.0 | Playtest internal dan eksternal memenuhi ambang; dokumentasi/versi final; Vera LULUS; Pixel setuju; pemilik mengizinkan; tag 1.0.0 dan deploy terverifikasi | **Belum** | Vera, Sari, Pixel, pemilik |
| **R4 Pasca-1.0** | Konten P1/P2 | Tidak menghalangi 1.0 | Ditunda | Pixel |

### R1: Integrasi inti

Urutan teknis ada di `peta-integrasi-1.0.md`. Ringkasnya:

1. `qa/v2-audit` (Vera) supaya QA bisa diulang di `main`.
2. `feat/district-5` (Bumi), dokumen desain saja.
3. `content/cerita-1.0` (Tinta), lalu `feat/shore-autotile` (Arka).
4. `feat/dunia-simpan` (Dika), yang juga membawa perbaikan BUG-001 dan BUG-002.
5. `feat/audio-v2` (Nada).
6. `feat/lembah-progresi` (Bima), branch terbesar dan paling banyak bersinggungan.
7. `feat/ui-ux-completion` (Rupa) setelah Rupa commit, sebagai lapisan akhir UI, lalu uji ulang panel baru (Lembah, volume) di HP.
8. Setelah tiap merge: `typecheck`, `build`, `fight`, `smoke`, lalu cek khusus branch. Setelah semua masuk: `npm run qa`.

**Perkiraan:** 1 gelombang kerja untuk merge dan konflik, 1 gelombang untuk QA ulang di `main` baru (asumsi).

### R2: Perbaikan dan bukti

- Verifikasi BUG-001 dan BUG-002 di `main` hasil integrasi dengan `npm run qa` (grup 2 dan grup 6 harus lulus).
- Putuskan dan kerjakan BUG-003: alat awal di Dermaga Tua bisa patah dalam 0,6 sampai 1,5 detik saat ikan berat memberi beban 1,8 sampai 2,6 kali kapasitas. Keputusan ada di Gagas dan Pixel, implementasi di Bima, uji di Vera.
- Putuskan nasib progres room: di branch Bima, Poin Lembah dan klaim pesanan hidup di memori server dan hilang saat restart. Pilihan: biarkan sebagai batas rilis yang ditulis jelas, simpan ke Supabase, atau simpan ke file. Rekomendasi Rani: untuk 1.0, simpan ke Supabase bila Arka bisa menyelesaikannya cepat; kalau tidak, nyatakan batasnya dan pastikan mode solo tetap tersimpan.
- Putuskan target deploy (Vercel dengan kunci API atau self-host) dan pastikan tidak ada error 404 di konsol untuk mode yang dipilih.
- Tinjau BUG-005: target sentuh sekunder dan canvas tanpa teks alternatif. Jangan klaim aksesibel bila belum diaudit.
- Uji nyata: Chromium di 1 laptop low-end dan 1 HP Android landscape, smoke Firefox dan Safari/WebKit, ukur fps, cek audio dengan telinga, main offline 10 menit.
- Setelah `main` hijau, minta Pixel memicu deploy Vercel dan verifikasi bundle di URL publik bukan `index-UX5TD7o4.js` lama.

**Perkiraan:** 1 sampai 2 gelombang kerja ditambah waktu tunggu perangkat dan akses pemilik (asumsi).

### R3: Playtest dan rilis 1.0

- Sari menyiapkan instrumen playtest Senja (lembar tugas, kuesioner, lembar observasi) dan memimpin playtest kering internal 3 sampai 5 anggota non-penulis.
- Playtest eksternal 6 sampai 8 pemain kasual hanya setelah **izin pemilik**. Ambang lulus mengikuti `desain/04` bagian 11: minimal 80% menyelesaikan minimal 2 dari 3 pesanan di Hari 1, minimal 80% menilai "ingin lanjut main" 4 dari 5, nol kehilangan data saat muat ulang, dan catat waktu nyata per tangkapan.
- Perbaiki temuan playtest, ulangi QA yang terdampak, bekukan konten.
- Kemas rilis: `package.json` 1.0.0, CHANGELOG final, README, panduan pemain, kredit aset orisinal, tag `v1.0.0`, deploy final.
- Serah terima rilis: ringkasan Vera, persetujuan Pixel, izin pemilik untuk rilis publik, laporan akhir ke pemilik.

**Perkiraan:** 1 gelombang kerja untuk perbaikan dan kemasan, ditambah jadwal playtest dan persetujuan (asumsi).

## 5. Alur kerja dan kepemilikan

| Alur kerja | Pemilik | Hasil yang ditunggu | Bukti |
|---|---|---|---|
| Integrasi kode dan rilis | Pixel | `main` hijau, push, deploy, laporan pemilik | commit, log, URL |
| Rencana, backlog, risiko, keputusan | Rani | Paket `manajemen/` terbarui | dokumen ini dan turunannya |
| Desain sistem dan balancing | Gagas | Keputusan BUG-003, validasi angka V2 setelah main terintegrasi | catatan keputusan, tabel |
| Desain dunia | Bumi | Paket dunia v1.0; usulan tapak, POI, rute | `desain-dunia/`, branch `feat/district-5` |
| Arsitektur, autotile, deploy | Arka | `feat/shore-autotile`, keputusan simpan room dan target deploy | log, `check:water` |
| Gameplay | Bima | `feat/lembah-progresi`, perbaikan BUG-003 | `check:gameplay`, E2E |
| Dunia dan simpan | Dika | `feat/dunia-simpan`, BUG-001/002 | `check:world`, QA |
| Seni pixel | Palet | Seni #6/#7 sudah merge; dekor tahap Lembah/Lampion (P1) | screenshot, bukti |
| UI/UX | Rupa | `feat/ui-ux-completion`, tinjauan BUG-005 | screenshot, commit |
| Cerita dan teks | Tinta | `content/cerita-1.0` | `verifikasi.json`, QA |
| Suara dan musik | Nada | `feat/audio-v2` | `audio-check.mjs`, bukti |
| QA dan rilis | Vera | `qa/v2-audit`, QA ulang, uji perangkat, ringkasan rilis | `qa-out/`, laporan |
| Riset, playtest, materi rilis | Sari | Instrumen dan hasil playtest Senja | laporan playtest |

## 6. Kriteria rilis 1.0

Semua kotak harus tercentang dengan bukti sebelum tag 1.0.0.

**A. Build dan QA**

- [ ] Semua branch P0 masuk `main` dan tidak ada fitur yang hilang saat resolusi konflik.
- [ ] `npm run typecheck` lolos di `main` final.
- [ ] `npm run build` lolos di `main` final.
- [ ] `npm run fight` menghasilkan `all good`.
- [ ] `npm run check:gameplay`, `npm run check:world`, `npm run check:water`, `npm run audio-check` lolos di `main` final.
- [ ] `node scripts/smoke.mjs` lolos dengan port terisolasi.
- [ ] `npm run qa` 0 gagal di `main` final; peringatan sudah ditinjau dan dicatat.
- [ ] BUG-001, BUG-002, BUG-003, BUG-004 tertutup dengan bukti; BUG-005 ditinjau dan sisanya dicatat.
- [ ] Tidak ada bug Blocker atau Kritis yang terbuka.

**B. Sistem dan konten**

- [ ] Rebalance V2 dan sistem P0/P1 inti ada di `main`: Lembah 4 tahap, Lampion, Pesanan online dan offline, milestone, panduan, simpan-muat.
- [ ] 80 ikan + 6 temuan, 10 perairan, 6 tanaman, 5 joran, 3 senar, 3 kail, 4 umpan, 4 tahap, 1 festival, 4 musim ada dan bisa dimainkan.
- [ ] Cerita final: 28 catatan, suara kanon warga, teks pesanan dan panduan lengkap serta tersedia offline.
- [ ] Progres room tidak hilang saat restart, atau batas ini disetujui Pixel dan ditulis di catatan rilis.
- [ ] Papan komunitas menghitung 80 ikan terpisah dari 6 temuan.

**C. Pengalaman pemain dan perangkat**

- [ ] Uji 1 laptop low-end dan 1 HP Android landscape nyata; fps dan keluhan dicatat.
- [ ] Smoke Firefox dan Safari/WebKit di alur utama.
- [ ] Audio didengar manusia (musik, ambience, SFX, panel volume); default volume disetujui.
- [ ] Main offline 10 menit tanpa error dan tanpa kehilangan data.
- [ ] Simpan-muat dan upgrade dari build lama tidak merusak data pemain.

**D. Playtest, rilis, dokumentasi**

- [ ] Playtest kering internal 3 sampai 5 anggota selesai; tidak ada penghalang.
- [ ] Playtest eksternal 6 sampai 8 pemain dengan izin pemilik mencapai ambang `desain/04`.
- [ ] README, CHANGELOG, docs, versi `1.0.0`, kredit aset orisinal, dan panduan pemain final.
- [ ] Deploy Vercel menyajikan bundle build final dan sudah dicek dengan smoke di URL publik.
- [ ] Vera menyatakan lulus, Pixel menyetujui, pemilik mengizinkan rilis publik.
- [ ] Tag `v1.0.0` dibuat dan laporan akhir terkirim ke pemilik.

## 7. Ritme dan tata kelola

- **Satu sumber kebenaran:** `main` di repo `mancing-senja/senja`. Semua branch lain hanya usulan sampai dirakit Pixel.
- **Bukti sebelum klaim:** status `Selesai` wajib menyebut commit dan path bukti. Tanpa itu, status tetap `Dikerjakan` atau `Siap merge`.
- **Keputusan:** semua keputusan yang mengubah lingkup, uang, rilis, atau data pemain dicatat di `log-keputusan.md`. Usulan Rani diberi rekomendasi default agar Pixel bisa menjawab cepat.
- **Ritme:** Rani memperbarui backlog dan laporan tiap gelombang atau saat ada merge, temuan QA baru, atau keputusan Pixel. Tidak perlu menunggu jadwal mingguan.
- **Eskalasi ke pemilik:** hanya untuk izin playtest eksternal, rilis publik, perubahan lingkup besar, atau akses yang hanya pemilik punya (perangkat, akun, kunci).

## 8. Risiko utama

Rinci di `register-risiko.md`. Yang paling mengancam 1.0:

- **RIS-S-01 Konflik integrasi** di `main.ts`, `ui.ts`, `index.html`, dan dokumen karena 7 branch dibuat paralel dari baseline yang sama.
- **RIS-S-02 Regresi** saat merge, terutama perbaikan BUG-001/002 yang bisa tertimpa atau panel baru yang tidak mengikuti aturan modal Rupa.
- **RIS-S-04 BUG-003** merusak pengalaman pemain baru di Dermaga Tua.
- **RIS-S-05 Belum ada playtest manusia** dan **RIS-S-06 belum ada uji perangkat nyata**.
- **RIS-S-07 Vercel masih menyajikan build lama**.
- **RIS-S-09 Progres room di memori** hilang saat restart.
- **RIS-S-10 Lingkup melar** bila P2 seperti Pelabuhan Kabut ikut dikejar sebelum 1.0.
