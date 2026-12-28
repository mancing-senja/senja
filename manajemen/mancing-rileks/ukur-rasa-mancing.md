# Ukur Rasa Mancing: Cara Membuktikan "Lebih Hidup Tanpa Kurang Santai"

**Pemilik:** Rani · **Pelaksana instrumen:** Sari (riset), Vera (QA) · **Basis:** kode `main@0de6c58` (`origin/main` `aeb4612`, tambahan dokumen) · **Snapshot:** 27 Desember 2026, 20.35 WIB

Dokumen ini merangkum cara membuktikan arah Mancing Hidup. Instrumen aslinya milik Sari di `docs/playtest/09-uji-mancing-rileks.md` (masih working tree per snapshot) dan kriteria teknis milik Gagas di `desain/mancing-hidup/03-balancing-ritme-dan-kriteria.md`. Rani menambahkan lapisan produk: uji lima menit pertama, uji pemain lelah, kurva bosan, dan aturan klaim.

## 1. Dua lapis bukti

1. **Bukti teknis:** semua cek otomatis, QA, dan uji perangkat membuktikan aturan berjalan dan tidak ada regresi.
2. **Bukti rasa:** pemain manusia membuktikan pengalaman lebih hidup, tetap santai, dan tidak merasa wajib mengejar lapisan opsional.

**Bukti teknis yang hijau belum berarti rasanya berhasil.** Sampai ada peserta manusia, status klaim adalah **hipotesis, belum diuji**.

## 2. Status bukti per snapshot

| Lapis bukti | Status | Bukti / catatan |
|---|---|---|
| Cek helper P0 (`check:mancing`) | Dilaporkan lolos 6 cek di `main@0de6c58` | `docs/MANCING-HIDUP.md`; `tools/mancing-check.ts` |
| Cek suara mancing | Dilaporkan lolos `check:mancing-audio` 11/11, `audio-mancing-check` 21/21, regresi `audio-check` 31/31 | `docs/AUDIO-MANCING.md`, `bukti/nada/mancing/` |
| Cek visual dan HUD | PR #73 dock Rupa lolos `typecheck`, `build` (79 modul), `check:mancing`, `fight`, `check:gameplay`, Playwright desktop dan 2 ukuran HP; `check:ui` (69 cek) belum selesai di mesin padat | PR #73, `docs/MANCING-UI.md`, `bukti/rupa/mancing/` |
| Teks mancing | PR #71 Tinta lolos `typecheck`, `build`, `check:mancing`, `tools/mancing-text-check.ts`, Playwright dialog dan HUD; belum smoke penuh, `check:ui`, atau playtest | PR #71, `docs/MANCING-HIDUP-TEKS.md`, `bukti/tinta-mancing/` |
| Simulasi teknis | Commit lokal Arka `47adc53` (`tools/mancing-sim.ts` 923 baris, `docs/MANCING-SIM.md`, langkah CI); belum di-push atau dijalankan di build beku | MR-12 |
| Suite QA mancing independen | Sudah commit lokal di `qa/mancing-hidup` @ `b218cac`: `scripts/qa-mancing-hidup.mjs` 1.453 baris, `qa-audit` lama sudah diperbarui, `docs/QA.md`; belum di-push | MR-11; jalankan di build beku setelah merge |
| Kandidat P1 Napas Ikan | PR #72 @ `55d9424` lolos `fight` dan Playwright HP/desktop menurut laporan PR; belum di-merge dan belum diuji manusia | Bukan bagian baseline P0; tahan atau uji sebagai arm ketiga |
| Uji perangkat fisik, speaker HP, Safari/Firefox | Belum | Semua uji masih headless Chromium atau emulasi |
| Uji internal 3 sampai 5 penguji | Belum ada peserta | Instrumen Sari belum di-commit (MR-10) |
| Uji eksternal 6 sampai 8 pemain | Belum ada peserta; butuh izin pemilik | KEP-S-011 belum dijawab |

## 3. Kriteria teknis (ringkas dari Gagas)

| Kode | Kriteria | Cara uji |
|---|---|---|
| T1 | Semua cek lama lolos: `typecheck`, `build`, `fight`, `check:gameplay`, `check:mancing`, `check:mancing-audio`, `check:ui`, `smoke` | Jalankan di build beku |
| T2 | Mengabaikan lapisan = aturan V2 | Playwright: lempar di luar pita, jangan balas goda; `sweetHit=false`, tidak ada miss karena goda, tunggu tidak dikali 0,82, alur tetap sampai `reel` |
| T3 | Tepat Riak bekerja dan pita tidak terpotong | 50 kali aim: lebar pita selalu 2 x 0,16; pusat selalu di 0,16 sampai 0,84; kena menandai `sweetHit=true` |
| T4 | Goda tidak menghukum dan bonus terbatas | 50 tap di luar jendela: 0 miss, 0 umpan hilang; 10 tap beruntun dalam satu jendela: kombo naik maksimal 1; bonus penuh = 1, tidak pernah lebih |
| T5 | Kartu selalu berjulukan dan muat di layar kecil | 100 tangkapan: `epithet` 3 sampai 15 karakter, tanpa em dash; kartu 152x74 tidak terpotong di 320x180; data lama tanpa julukan tetap tampil |
| T6 | Tombol HP sinkron | Label `LEMPAR`, `LEPAS`, `TUNGGU`, `GODA`, `TARIK!`, `TAHAN`, `LANJUT` muncul sesuai keadaan; sorotan emas hanya saat jendela goda atau `TARIK!` |
| T7 | Tidak ada error dan tidak macet | 0 error konsol; 20 tangkapan berturut-turut tidak macet; muat ulang mempertahankan keranjang dan julukan |
| T8 | Save aman | Data lama tanpa `epithet` atau dengan `saved catch` lama tetap dimuat; tidak ada kehilangan koin, jurnal, atau keranjang |
| T9 | Perangkat dan ukuran | Desktop 1280x720, HP 844x390, 640x360, 568x320; tidak ada tumpang tindih dock dan tombol |
| T10 | Performa | Tidak ada penurunan jumlah frame atau memori yang mengganggu di sesi 20 menit |
| T11 | Aksesibilitas dasar | `prefers-reduced-motion` mematikan animasi berulang; fokus dan label kanvas dicatat apa adanya |

T1 sampai T11 adalah rangkuman kerja; daftar lengkap ada di `desain/mancing-hidup/03-balancing-ritme-dan-kriteria.md` bagian 6.1 dan catatan Rupa di `docs/MANCING-UI.md`.

## 4. Ambang rasa M1 sampai M13

Sumber: draf instrumen Sari, yang mengoperasionalkan R1 sampai R8 Gagas dan menambah lima ukuran riset. Semua angka masih **hipotesis**, boleh direvisi setelah putaran internal, lalu **dibekukan sebelum putaran eksternal**.

**Aturan fokus:** bila ada peserta eksternal valid, ambang resmi memakai hanya peserta eksternal valid. Bila belum ada, hasil internal diberi label **INDIKATIF INTERNAL** dan tidak boleh ditulis sebagai lulus rilis. Putusan resmi butuh minimal 6 peserta eksternal valid.

| Kode | Nama | Syarat lulus dari data fokus |
|---|---|---|
| M1 | Lebih hidup | Rata-rata `terasa_hidup` build baru minimal 4,0; tidak ada peserta bernilai 2 atau kurang; bila ada data lama, rata-rata baru lebih tinggi dari lama |
| M2 | Santai tidak turun | Rata-rata `santai` build baru minimal 4,0; selisih (lama dikurangi baru) maksimal 0,3 |
| M3 | Ingin melempar lagi | Rata-rata `ingin_lagi` minimal 4,0; minimal 70% peserta memberi 4 atau 5 |
| M4 | Tidak merasa wajib | Rata-rata `wajib_mengejar` maksimal 2,5; minimal 80% peserta memberi 1 atau 2 |
| M5 | Usaha mental rendah | Rata-rata `usaha_mental` maksimal 2,5 |
| M6 | Momen diingat | Minimal 80% peserta punya `momen_spesifik = 1` |
| M7 | Lapisan bisa dilewati | Minimal 20% peserta punya `pernah_lewat_pita = 1` atau `pernah_lewat_goda = 1` |
| M8 | Tidak bingung | 0 peserta `bingung_setelah_lempar2 = 1`; tidak ada peserta dengan pertanyaan lempar pertama lebih dari 1 |
| M9 | Menyenangkan | Rata-rata `menyenangkan` minimal 4,0; bila ada data lama, baru tidak lebih rendah dari lama dikurangi 0,3 |
| M10 | Tidak membosankan | Rata-rata `membosankan` maksimal 2,0 |
| M11 | Otonomi | Rata-rata `otonomi` minimal 4,0 |
| M12 | Tangkapan terasa berbeda | Rata-rata `beda_tiap_tangkapan` minimal 3,5 |
| M13 | Pilihan setelah kerja | Bila ada pilihan paksa, minimal 60% peserta yang tidak menjawab `seri` memilih build baru; jumlah `seri` dilaporkan terpisah |

**Pemicu berhenti dan perbaiki dulu, tanpa menunggu angka:** build macet atau data hilang saat muat ulang; teks kartu, pita, atau tombol terpotong atau tertimpa; peserta masih bingung setelah lempar kedua; peserta terbuka merasa dipaksa atau tertekan; perangkat uji tidak representatif.

## 5. Tiga uji tambahan usulan Rani

Ketiganya melengkapi M1 sampai M13, bukan menggantikan. Semua ambang di bawah berstatus usulan yang harus disepakati Sari sebelum dipakai.

### 5.1 Uji lima menit pertama

Sasaran: memastikan tiga lapis langsung terasa tanpa membebani pemain baru.

- Dalam 5 menit pertama, peserta melakukan minimal 3 lemparan, minimal 1 tangkapan, dan melihat minimal satu Tepat Riak serta satu Goda tanpa dituntun.
- Setelah lempar kedua, peserta tahu apa yang harus ditekan (M8).
- Tidak ada hukuman untuk melewati lapisan; tidak ada langkah Panduan baru yang dibutuhkan.
- Catat: waktu sampai tangkapan pertama, jumlah pertanyaan, momen "oh, ini" yang terlihat atau dikatakan.

### 5.2 Uji pemain lelah (sesi 20 menit setelah aktivitas padat)

Sasaran: menguji janji "melepas penat dari kerjaan", bukan hanya kesenangan di jam kerja.

- Dilakukan sore atau malam setelah peserta beraktivitas padat, 20 menit, tanpa dibantu, di perangkat yang biasa dipakai.
- Ambang usulan di akhir sesi: `santai` minimal 4,0; `usaha_mental` maksimal 2,5; `ingin_lagi` minimal 4,0; `membosankan` maksimal 2,0.
- Bandingkan dengan build lama bila tersedia. Bila tanpa build lama, laporkan sebagai indikatif.

### 5.3 Kurva bosan

Sasaran: mendeteksi kejenuhan setelah lapisan baru tidak lagi baru.

- Setelah lemparan ke-5 dan ke-15, tanya dua butir singkat 1 sampai 5: "Saya ingin melempar lagi" dan "Saat ini terasa membosankan".
- Target usulan: penurunan "ingin melempar lagi" dari lemparan ke-5 ke ke-15 maksimal 0,7 poin; kenaikan "membosankan" maksimal 0,7 poin.
- Bila lebih buruk dari itu, catat sebagai sinyal bosan dan pertimbangkan P1 variasi (riak, suara, ruang) meskipun rata-rata akhir masih boleh.
- Bila penurunan lebih dari 1,0 poin, jadikan pemicu utama untuk memilih P1 variasi.

## 6. Data perilaku yang dikumpulkan

Pakai `window.__fish()` dan pengamatan moderator. Angka target dari Gagas bagian 6.3 dan Sari, belum diukur di build nyata.

| Ukuran | Target |
|---|---|
| Tepat Riak saat mencoba (desktop) | Minimal 75% |
| Tepat Riak saat mencoba (HP) | Minimal 50%, target 55 sampai 85% |
| Porsi lemparan yang mengabaikan pita | 20 sampai 45%, tanda tidak terasa wajib |
| Balasan goda per tangkapan | Median 1 sampai 2 tap; Goda Penuh 25 sampai 55% |
| Tambahan input per tangkapan | Maksimal 4 tap ringan; 0 tombol tahan baru |
| Waktu tangkapan median di Dermaga dengan alat awal | 15 sampai 25 detik; bila lebih dari 28 detik, koreksi asumsi 13,85 detik sebelum mengunci bonus |
| Koin per menit pemain aktif vs model | Selisih maksimal 15% |
| Julukan berbeda dalam 20 tangkapan campuran | Minimal 8 |
| Kartu ditutup manual sebelum 5 detik | Catat bila lebih dari 80% selalu menunggu habis |

## 7. Protokol pelaksanaan

1. **Build:** build lama `cb8b71e` (sebelum Mancing Hidup), build baru hash beku dari Pixel (MR-14). Satu gelombang uji memakai satu build baru yang sama.
   - Baseline P0 yang disarankan: `main` + PR #71 (teks) + PR #73 (dock HUD), tanpa perubahan mekanik. PR #72 (Napas Ikan) bukan bagian baseline P0. Bila Pixel memutuskan mengujinya sekarang, pakai arm ketiga P0 + PR #72 dan bandingkan dengan P0.
2. **Peserta internal:** 3 sampai 5 anggota Studio Pixel non-penulis kode, desain, atau UI mancing; usia 13+; tanpa bocoran mekanik sebelum sesi.
3. **Peserta eksternal:** 6 sampai 8 pemain kasual 13+ di luar tim; **hanya setelah izin pemilik**; consent dan privasi mengikuti `docs/playtest/07-consent-dan-privasi.md`; di bawah 18 tahun butuh izin orang tua atau wali.
4. **Urutan seimbang:** separuh `lama_baru`, separuh `baru_lama`, agar efek urutan tidak menipu. Mode satu build hanya untuk indikasi awal.
5. **Lingkungan:** server lokal terisolasi, data riset tidak masuk server produksi; perangkat, viewport, dan setelan sama untuk kedua build; save direset di antara build.
6. **Sesi:** sekitar 25 menit mode perbandingan mengikuti `09-uji-mancing-rileks.md` bagian 4: 7 menit main per build, formulir per build, pilihan paksa, wawancara singkat, baru setelah itu jelaskan mekaniknya.
7. **Data:** CSV terpisah `peserta`, `penilaian`, `pilihan`, `wawancara`; pakai kode peserta (`I01`, `E01`), tanpa nama asli.
8. **Hitung:** `node docs/playtest/alat/hitung-mancing-rileks.mjs <folder-data>`. Keputusan dibaca bersama alasan terbuka dan temuan bug.
9. **Laporan minimal:** commit dan build, perangkat, jumlah peserta valid, rata-rata dan sebaran, status M1 sampai M13 dengan label memadai atau belum, pilihan paksa, 2 sampai 3 kutipan anonim, daftar bug dan pemilik, keputusan lanjut, perbaiki, atau tunda P1.

## 8. Matriks keputusan

| Pola hasil | Bacaan | Tindakan | Pemilik |
|---|---|---|---|
| M1 lulus, M2 turun lebih dari 0,3 | Lebih hidup tapi kurang santai | Jangan puji "rileks" dulu; periksa beban, pertimbangkan Napas Ikan atau turunkan bonus | Gagas, Pixel |
| M1 lulus, M4 atau M7 gagal | Lapisan terasa wajib | Turunkan bonus ke setelan Hemat, periksa frekuensi tangkapan; jangan tambah hukuman | Gagas, Pixel |
| M2 dan M4 lulus, M3, M6, atau M10 gagal | Nyaman tapi bosan | Pilih P1 variasi: tiga rasa riak, Ruang Mancing P0, suara per air, atau Kartu Terbaik | Gagas, Palet, Bumi, Nada |
| M8 atau M9 gagal | Keterbacaan atau bug | Perbaiki dock, label, teks, dan bug dulu; bukan fitur baru | Rupa, Tinta, Vera |
| M12 rendah padahal M1 dan M10 lulus | Kurang kenangan | Kartu Terbaik, Buku Kartu, seed perairan | Gagas, Palet, Dika |
| Semua M1 sampai M13 memadai | P0 cukup | Bekukan lingkup, jangan rakit P1, lanjut QA perangkat dan rilis | Pixel, Rani |

## 9. Yang belum diukur dan batas klaim

- Retensi jangka panjang, pemain setelah 50 atau 100 tangkapan, dan pengaruh musim belum diukur. Uji 20 menit tidak menjawab itu.
- Kualitas suara di speaker HP, mode hemat baterai, dan Safari/iOS nyata belum diuji.
- Dampak ekonomi nyata belum diukur; angka koin per menit berasal dari model.
- Hasil internal tidak boleh dipakai untuk klaim publik "lulus". Klaim publik hanya dengan data eksternal minimal 6 peserta valid dan persetujuan Pixel.

## 10. Aturan klaim

| Klaim | Baru boleh ditulis bila |
|---|---|
| "Lebih hidup" | M1 memadai pada data eksternal |
| "Tetap santai" atau "tidak membuat tegang" | M2 dan M5 memadai pada data eksternal |
| "Lapisan opsional tidak wajib" | M4 dan M7 memadai pada data eksternal |
| "Tangkapan terasa berbeda" | M6 dan M12 memadai pada data eksternal |
| "Sudah diuji" | Ada laporan Sari dan log Vera dengan hash build yang sama |

Sebelum itu, tulis "masih hipotesis" atau "indikatif internal".
