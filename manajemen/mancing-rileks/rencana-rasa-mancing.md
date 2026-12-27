# Rencana Rasa Mancing: Fun tapi Rileks

**Versi:** 1.0-usulan · **Pemilik:** Rani · **Status:** Draf kerja, menunggu pengesahan Pixel
**Basis:** `main@0de6c58` · **Snapshot:** 27 Desember 2026, 18.42 WIB
**Acuan:** `desain/mancing-hidup/README.md`, `docs/MANCING-HIDUP.md`, `docs/AUDIO-MANCING.md`, `docs/FISHING-ART.md`, `desain-dunia/ruang-mancing/README.md` (branch Bumi), `docs/MANCING-UI.md` (branch Rupa), draf instrumen Sari

## 1. Tujuan dan pertanyaan produk

Tujuan gelombang ini: **membuat 20 menit memancing terasa hidup dan punya kejutan kecil, tanpa menambah kewajiban, tekanan waktu, atau rasa bersalah ketika pemain sedang capek.**

Pertanyaan produk yang harus dijawab dengan bukti:

1. Apakah pemain merasa memancing **lebih hidup dan menyenangkan** dibanding sebelum Mancing Hidup?
2. Apakah rasa **santai tidak turun**, dan lapisan baru tidak terasa wajib?
3. Apakah pemain punya **cerita kecil** dari tangkapannya (momen yang diingat, kartu yang berbeda)?
4. Apakah pemain yang hanya ingin **rebahan** tetap mendapat pengalaman yang utuh dan hasil yang sama?

Selama belum ada data manusia, semua jawaban masih hipotesis. Kata "lebih hidup" dan "lebih santai" belum boleh dipakai sebagai klaim rilis.

## 2. Definisi "fun tapi rileks"

Rani memakai lima pilar dari `desain/mancing-hidup/01-diagnosis-dan-pilar.md`:

| Pilar | Arti praktis | Ujiannya |
|---|---|---|
| Mikro-momen, bukan makro-tekanan | Satu keputusan ringan 0,2 sampai 0,9 detik, tanpa tombol atau bar baru | Tambahan input maksimal 4 tap ringan per tangkapan |
| Boleh diabaikan total | Melewati lapisan tidak pernah menghukum; aturan V2 tetap jalan | Uji M4 dan M7, 20 sampai 45% lemparan boleh melewati pita |
| Hadiah kecil yang terasa | Waktu tunggu sedikit lebih cepat, tarikan lebih enak, cerita di kartu | Bonus koin model maksimal sekitar 10% bila aktif, 0% bila diabaikan |
| Terbaca di air dan telinga | Cue utama ada di dunia dan suara, bukan panel baru | Pemain bisa menyebut momen tanpa dituntun |
| Tidak menghukum | Tekan di luar jendela, lewat pita, atau lewat goda bukan kegagalan | Nol miss karena goda; tidak ada umpan hangus karena salah waktu |

**Janji produk:** *Boleh rebahan, boleh main-main, boleh jago. Semua tetap dapat ikan.* Pemain yang sama boleh pindah mode sesuai sisa tenaga setelah kerja:

| Mode | Perilaku | Tambahan input | Hasil |
|---|---|---|---|
| **Rebahan** | Lempar, tunggu, TARIK, tahan | Nol | Sama seperti V2, tanpa hukuman |
| **Main-main** | Kejar pita kalau pas, balas 1 sampai 2 pelampung turun | 1 sampai 3 tap ringan | Sedikit lebih cepat, kartu lebih sering unik |
| **Jago** | Selalu bidik pita, kejar Goda Penuh, kumpulkan julukan | 2 sampai 4 tap ringan | Bonus model sekitar 7 sampai 10% koin per menit |

**Rileks bukan berarti kosong; fun bukan berarti tegang.** Kalau sebuah usulan membuat pemain merasa dikejar, menambah tombol wajib, atau membuat pemain Rebahan merasa rugi, usulan itu ditolak atau dirancang ulang.

## 3. Pengalaman yang dituju

### 3.1 Lima menit pertama

- Lempar pertama pemain baru: pita emas ada di tengah bar (0,42 sampai 0,58), gigitan pertama menunggu maksimal 4,5 detik, ada minimal satu kesempatan goda, lalu kartu pertama keluar dengan julukan. Tidak ada langkah Panduan baru.
- Pemain boleh mengabaikan semuanya. Tidak ada miss karena menekan terlalu cepat; yang muncul hanya isyarat pelan.
- Setelah lempar kedua, pemain tahu apa yang harus ditekan. Ini syarat keras, bukan angka yang boleh ditawar.

### 3.2 Dua puluh menit (satu hari)

- Lapisan baru menjadi irama kecil: pita saat angkat joran, satu sampai empat ketukan pelan saat pelampung turun, julukan di kartu.
- Pemain boleh turun ke mode Rebahan kapan saja tanpa kehilangan progres atau dianggap "kurang jago".
- Tidak ada streak, energi, timer, atau hadiah yang hangus karena berhenti. Sesi berakhir dengan tenang.

### 3.3 Setelah dua puluh tangkapan dan seterusnya

- Pertanyaan yang belum terjawab: apakah julukan masih terasa segar setelah 50 atau 100 tangkapan, dan apakah perairan terasa punya wajah sendiri?
- Ini wilayah P1: variasi riak, suara per air, ruang tunggu, Kartu Terbaik. Jangan dirakit sebelum P0 diukur.

### 3.4 "Uji pemain lelah" (usulan Rani)

Karena arahan pemilik menyebut game ini untuk melepas penat kerja, uji rasa harus memasukkan kondisi lelah, bukan hanya pemain segar di jam kerja:

- Sesi 20 menit setelah aktivitas padat, tanpa pendampingan teknis, di perangkat yang biasa dipakai.
- Ukur `santai`, `usaha_mental`, `ingin_lagi`, dan `membosankan` di akhir sesi, ditambah denyut singkat setelah lemparan ke-5 dan ke-15.
- Target usulan: `santai` minimal 4,0; `usaha_mental` maksimal 2,5; `ingin_lagi` minimal 4,0; `membosankan` maksimal 2,0 dari skala 1 sampai 5.

## 4. Yang sudah menjawab dan celah yang tersisa

| Keluhan awal | Jawaban yang sudah ada di `main@0de6c58` | Status |
|---|---|---|
| Menunggu kosong | Tepat Riak sebelum lempar, Goda Ikan saat pelampung turun, riak lingkungan dan suara | Ada di `main`; rasa belum diuji ke manusia |
| Lempar tanpa sasaran | Riak emas di air + pita emas di bar daya, pita dijepit agar tidak menyusut | Ada di `main`; akurasi manusia di HP belum diukur |
| Nibble menghukum | Goda tidak pernah menggagalkan; tap di luar jendela hanya isyarat sabar | Ada di `main`; QA lama masih mengharapkan hukuman dan perlu diperbarui |
| Kartu seragam | Kartu Hidup: 57 julukan unik dari cara menangkap, tersimpan di keranjang | Ada di `main`; variasi setelah puluhan tangkapan belum diukur |
| Suara dan visual belum mendukung | Lagu Danau (fokus, napas, coda julukan) dan Air yang Hidup (riak, hati, kartu, ambient) | Ada di `main`; telinga manusia dan speaker HP belum diuji |
| Teks dan HUD masih padat | Dock HUD tenang Rupa dan teks warga Tinta | Branch Rupa siap merge; teks Tinta masih WIP |
| Grade atas bisa tegang 12 sampai 19 detik | Belum dijawab P0 | Kandidat P1: Napas Ikan, Mode Santai |
| Perairan terasa datar setelah lama | Belum dijawab P0 | Kandidat P1: Ruang Mancing, tiga rasa riak, suara per air |
| Julukan bisa berulang | Belum dijawab P0 | Kandidat P1: Kartu Terbaik, Buku Kartu, seed perairan |

## 5. Peta jalan dan gerbang

```mermaid
flowchart TD
  G0["G0 P0 hidup di main (selesai)"] --> G1["G1 Rapikan, commit, beku, siapkan alat"]
  G1 --> U1["Uji internal 3-5 penguji non-penulis"]
  U1 --> U2{"Aman dilanjut ke eksternal?"}
  U2 -->|ya, dengan izin pemilik| E["Uji eksternal 6-8 pemain kasual"]
  U2 -->|ada blocker| F["Perbaiki dulu, ulang uji internal"]
  F --> U1
  E --> D{"Baca sinyal M1-M13"}
  D -->|santai turun atau usaha mental tinggi| N["P1 Napas Ikan / Mode Santai"]
  D -->|bosan atau variasi rendah| V["P1 Tiga Rasa Riak / Ruang Mancing / Suara"]
  D -->|momen dan beda tangkapan rendah| K["P1 Kartu Terbaik / Buku Kartu"]
  D -->|semua lulus| R["Tanpa P1 baru, konsolidasi rilis"]
  N --> G3["G3 Rakit, QA, uji ulang, gabung"]
  V --> G3
  K --> G3
  G3 --> R
```

### G0: P0 hidup di `main` (selesai per snapshot)

- PR #67 paket desain Gagas (`2515609`), PR #68 Mancing Hidup (`fc787ce`), PR #69 Lagu Danau (`c829c5f`), PR #70 Air yang Hidup (`0de6c58`).
- Dokumen: `desain/mancing-hidup/`, `docs/MANCING-HIDUP.md`, `docs/AUDIO-MANCING.md`, `docs/FISHING-ART.md`.
- Bukti teknis di laporan tim: `check:mancing` 6 cek, `check:mancing-audio` 11/11, `audio-mancing-check` 21/21, regresi `audio-check` 31/31, smoke dan CI `main` sukses setelah merge.
- **Belum:** bukti manusia, dock Rupa, teks Tinta, suite QA mancing Vera, verifikasi Arka, dan validasi ulang konstanta oleh Gagas.

### G1: Rapikan, beku, siapkan alat ukur (sedang berjalan)

Kriteria lulus:

- [ ] Dock Rupa (`feat/mancing-ux-rupa` @ `8c5ceee`) di-merge setelah cek ulang dan uji HP 640x360 serta 568x320.
- [ ] Teks Tinta (celetuk warga, nama kartu, panduan singkat) di-commit, direview, dan masuk.
- [ ] Instrumen Sari (`docs/playtest/09-uji-mancing-rileks.md`, alat hitung, template) di-commit; contoh data terhitung benar.
- [ ] Suite QA Vera (`scripts/qa-mancing-hidup.mjs`) di-commit; ekspektasi lama "tekan terlalu cepat = miss" diperbarui; `check:ui` bersih.
- [ ] Verifikasi Arka: determinisme bonus, keselamatan save, performa, tidak ada regresi.
- [ ] Gagas mencocokkan konstanta P0 di kode `main` dengan `desain/mancing-hidup/tabel/parameter-mancing-hidup.json`, dan menutup temuan prototipe.
- [ ] Pixel membekukan satu commit kandidat dan menyiapkan pembanding `cb8b71e` (sebelum Mancing Hidup) untuk uji rasa.
- [ ] Bukti G1: hash build, daftar perintah cek yang lolos, kit uji siap.

### G2: Bukti manusia dan pilihan P1

Kriteria lulus:

- [ ] Uji internal 3 sampai 5 anggota non-penulis selesai; tidak ada bug penghalang; temuan keterbacaan ditutup.
- [ ] Uji eksternal 6 sampai 8 pemain kasual selesai dengan izin pemilik dan persetujuan peserta.
- [ ] Hasil dihitung dengan alat Sari dan dilaporkan Sari; Rani menambahkan ringkasan uji pemain lelah dan kurva bosan.
- [ ] Pixel dan Gagas memutuskan: tanpa P1, atau paling banyak dua item P1 dengan alasan dari sinyal.
- [ ] Bukti G2: laporan uji, `results` CSV anonim, catatan keputusan.

### G3: P1 terbukti dan dikonsolidasikan

Kriteria lulus:

- [ ] Hanya P1 yang dipilih G2 yang dirakit; masing-masing punya kriteria terima, QA, dan bukti.
- [ ] Semua cek lama dan baru lolos di `main`; uji internal ulang (dan eksternal bila perubahan besar) menunjukkan tidak ada penurunan `santai` atau `wajib_mengejar`.
- [ ] Dokumentasi, CHANGELOG, dan build online diperbarui.
- [ ] Bila G2 memilih tanpa P1, langsung ke konsolidasi rilis tanpa menambah fitur.

**Estimasi:** G1 satu gelombang kerja; G2 satu gelombang plus waktu tunggu izin dan peserta; G3 satu sampai dua gelombang tergantung P1 yang dipilih. Ini asumsi, bukan tanggal janji.

## 6. Aturan memilih P1 (berbasis sinyal)

Gunakan tabel ini setelah data G2 ada. Jangan memilih P1 hanya karena fitur itu terdengar bagus.

| Sinyal data | Artinya | Tindakan | Pemilik |
|---|---|---|---|
| `santai` di bawah 4,0 atau turun lebih dari 0,3 dari build lama; `usaha_mental` di atas 2,5; keluhan grade atas terlalu tegang | Rileks terganggu | Napas Ikan (P1) dan/atau Mode Santai (P2) | Gagas, Bima, Rupa |
| `membosankan` di atas 2,0 atau `ingin_lagi` di bawah 4,0; variasi rendah di lemparan ke-15 | Masih datar setelah beberapa lemparan | Tiga Rasa Riak, Ruang Mancing P0 visual, variasi suara per air | Gagas, Palet, Bumi, Nada |
| `momen_spesifik` di bawah 80% atau `beda_tiap_tangkapan` di bawah 3,5 padahal `santai` baik | Nyaman tapi tangkapan tidak membekas | Kartu Terbaik, Buku Kartu, seed perairan, pose | Gagas, Palet, Rupa, Dika |
| `wajib_mengejar` di atas 2,5 atau lebih dari 80% lemparan mengejar pita | Lapisan terasa wajib | Jangan tambah fitur; turunkan bonus ke setelan Hemat (`waitMul 0,86`, luck +0,02) dan periksa isyarat | Gagas, Pixel |
| `bingung_setelah_lempar2` lebih dari 0 atau `pertanyaan_lempar1` lebih dari 1 | Masalah keterbacaan | Perbaiki dock, label, atau teks; bukan fitur baru | Rupa, Tinta |
| Tidak ada bug, M1 sampai M13 memadai, keluhan kecil saja | P0 sudah cukup | Bekukan lingkup; jangan rakit P1; lanjut QA perangkat dan rilis | Pixel, Rani |

**Batas:** maksimal dua item P1 aktif sekaligus. P1 yang tidak dipilih tetap di backlog `Menunggu keputusan`, bukan dibuang.

## 7. Yang sengaja tidak dibuat di gelombang ini

- Tombol baru di baris kontrol, bar energi, timer, streak login, papan peringkat julukan, gacha, atau mata uang baru.
- Langkah Panduan tambahan untuk Tepat Riak atau Goda.
- Hukuman untuk melewati pita, melewati goda, atau salah waktu.
- P1 sebelum data manusia; Ruang Mancing P1-R3 sampai P1-R5 sebelum P0 rasa diuji.
- Perubahan ekonomi, harga, peluang spesies, atau matriks habitat untuk memburu "fun".
- Klaim publik bahwa game "lebih hidup" atau "lebih santai" sebelum uji eksternal.

## 8. Peran dan kontribusi yang diminta

| Divisi | Gelombang G1 sekarang | Setelah data G2 |
|---|---|---|
| Pixel | Merge dock Rupa, beku build uji, pastikan cek dan CI hijau, jaga build online tetap baru | Rakit P1 terpilih, jaga guardrail, perbarui rilis |
| Gagas | Cocokkan konstanta P0 dengan model, tutup temuan, siapkan spesifikasi P1 yang siap dirakit | Baca data bersama Sari, usulkan P1 atau stop, tetap pemilik angka |
| Palet | Jaga visual Air yang Hidup; siapkan aset P1 (riak, pose kartu) hanya setelah dipilih | Rakit visual P1 terpilih dan uji screenshot |
| Nada | Uji dengar manusia untuk Lagu Danau; pastikan audio tidak menutupi cue penting | Suara per air, riak lingkungan, napas ikan bila dipilih |
| Bumi | Commit dan merge dokumen Ruang Mancing; jaga P0-R1/R2 siap dirakit | Pijakan, ruang tunggu, decal bila disetujui |
| Rupa | Commit dan merge dock HUD; uji 568x320, 640x360, 844x390; catat batas aksesibilitas | Mode Santai, pembaca layar, polish dock |
| Tinta | Selesaikan dan commit celetuk warga, nama kartu, panduan singkat; cek panjang teks | Teks P1 yang dipilih, tanpa lore baru kecuali diminta |
| Arka | Verifikasi determinisme, save, performa, dan alat simulasi | Dukungan teknis P1, simpan Buku Kartu bila dipilih |
| Bima | Tinjau aturan `fishing.ts` pasca-merge, pastikan tidak ada regresi dari perubahan lain | Implementasi Napas Ikan di `fight.ts` bila dipilih |
| Dika | Cek keselamatan save epithet dan kompatibilitas data lama | Simpan Buku Kartu, integrasi render Ruang Mancing |
| Vera | Commit suite QA mancing, selaraskan `qa-audit` lama, selesaikan `check:ui`, uji regresi | QA P1 terpilih dan uji perangkat |
| Sari | Commit instrumen 09 dan dokumen riset; jalankan uji internal; minta izin eksternal | Uji eksternal, laporan, wawancara |
| Rani | Bekukan backlog, catat keputusan, siapkan lembar laporan, jaga agar P1 tidak menyalip bukti | Rangkum sinyal, fasilitasi keputusan, perbarui rencana |

## 9. Batas dan asumsi

- Semua ambang rasa di paket ini adalah usulan yang diadaptasi dari `desain/mancing-hidup/03` dan draf Sari; belum tervalidasi ke pemain.
- Angka dampak ekonomi berasal dari model dengan asumsi 13,85 detik per tangkapan dan belum diukur di build.
- Waktu "satu gelombang" adalah asumsi perencanaan, bukan komitmen tanggal.
- Rencana ini tidak mengubah keputusan pemilik soal izin playtest eksternal, rilis publik, atau lingkup 1.0. Lihat `manajemen/log-keputusan.md` KEP-S-011.
