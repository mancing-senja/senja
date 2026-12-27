# Balancing, Ritme, dan Kriteria Lulus Mancing Hidup

**Status:** Angka model `[usulan]` dan snapshot prototipe `[prototipe]`; belum ada playtest · 27 Des 2026
**Model:** `alat/model-mancing-hidup.py`; data lengkap 150 baris di `tabel/model-mancing-hidup.csv`; parameter di `tabel/parameter-mancing-hidup.json`.

Dokumen ini menjawab: seberapa besar dampak Tepat Riak dan Goda Ikan ke ekonomi dan tempo, bagaimana ritme satu sesi 20 menit terasa, dan kapan paket ini boleh disebut "lulus".

## 1. Asumsi model (bukan hasil main)

| Variabel | Nilai | Sumber |
|---|---|---|
| Waktu tunggu dasar | Rata-rata 6,15 dtk × `biteMul` perairan | `fishing.ts`: `(2,4 + acak×7,5)`; `biteMul` usulan v2 yang sudah dirakit |
| Waktu tetap per tangkapan | 13,85 dtk (lempar, reaksi, tarik, landing, kartu) | Asumsi `desain/04`; **wajib diukur Vera** |
| Nilai harapan per tangkapan | Tabel `desain/04` (landing `rapi` ×1,10, tanpa umpan, musim Semi, feeding normal, hujan 0) | `desain/04-balancing-dan-tabel-angka.md` dan `model-mancing-hidup.csv` |
| Kenaikan nilai per tangkapan dari `luck +0,04` | +2,78% rata-rata pada `luck` 0,4–0,8 (0% pada `luck` 1,0) | Fungsi bobot grade `grade.ts`, dihitung di model |
| Perairan | 10 perairan × 3 waktu (siang, senja, malam) | `spots.ts` dan `districts.ts` |
| Profil reaksi | Desktop 0,18±0,04 dtk; HP 0,23±0,05 dtk; santai 0,29±0,07 dtk | Asumsi model untuk menguji lebar pita, bukan data pemain |
| Yang tidak dihitung | Waktu aim tambahan (±0,5 dtk), efek Goda pada keberhasilan tarik, kebun, pesanan | Tidak material untuk arah bonus atau diberi catatan |

Model sengaja hanya menghitung **Tepat Riak** terhadap koin per menit. Goda Ikan tidak mengubah waktu tunggu, peluang ikan, atau nilai, jadi dampak ekonominya nol di model (di luar kemungkinan kecil ikan lebih jarang lepas karena `hookHold` awal lebih tinggi).

## 2. Dampak Tepat Riak

Rekomendasi `tol = 0,16`; angka di bawah memakai `waitMul 0,82` dan `luck +0,04` seperti prototipe.

| Kebijakan pemain | Peluang Tepat Riak efektif | Kenaikan koin/menit minimum | Rata-rata | Maksimum |
|---|---:|---:|---:|---:|
| Nyantai (abaikan pita & goda) | 0,0% | +0,00% | +0,00% | +0,00% |
| Sesekali, HP (coba 50%, balas goda 60%) | 41,6% | +2,99% | +3,53% | +3,94% |
| Aktif, HP (coba 90%, balas goda 85%) | 75,0% | +5,46% | +6,49% | +7,25% |
| Aktif, desktop (coba 100%, balas goda 90%) | 99,3% | +7,31% | +8,72% | +9,76% |
| Batas atas (selalu tepat riak) | 100,0% | +7,36% | +8,78% | +9,84% |

Contoh perairan malam:

| Perairan (malam) | Nyantai | Sesekali HP | Aktif HP | Aktif desktop | Aktif desktop, dtk/tangkapan |
|---|---:|---:|---:|---:|---:|
| Teluk Eceng | 399,9 koin/mnt | 411,8 (+3,0%) | 421,7 (+5,5%) | 429,1 (+7,3%) | 18,16 → 17,39 |
| Dermaga Tua | 579,0 | 599,5 (+3,5%) | 616,7 (+6,5%) | 629,6 (+8,7%) | 20,00 → 18,90 |
| Tanjung Batu | 800,1 | 830,4 (+3,8%) | 855,8 (+7,0%) | 875,1 (+9,4%) | 20,92 → 19,66 |
| Lubuk Dalam | 810,7 | 842,6 (+3,9%) | 869,4 (+7,3%) | 889,8 (+9,8%) | 21,54 → 20,16 |

**Cara membaca:** pemain yang mengabaikan lapisan baru mendapat angka V2 persis. Pemain yang mencoba sesekali di HP mendapat +3–4%; aktif di HP +5,5–7,3%; aktif penuh di desktop mendekati +10%. Semua tanpa mengubah harga, hadiah, atau nilai ikan. Untuk game santai, selisih 3–10% terasa sebagai apresiasi kecil, bukan keharusan.

### 2.1 Opsi kalibrasi bila +10% terasa terlalu besar

| Setelan | `waitMul` | `luck` | Dampak saat selalu tepat: min / rata / maks |
|---|---:|---:|---|
| **Prototipe (disarankan untuk playtest pertama)** | 0,82 | +0,04 | +7,36% / +8,78% / +9,84% |
| Sedang | 0,84 | +0,03 | +6,10% / +7,34% / +8,26% |
| Hemat | 0,86 | +0,02 | +4,86% / +5,92% / +6,71% |
| Tanpa bonus luck | 0,86 | 0 | +3,43% / +4,48% / +5,26% |

**Aturan ganti setelan:** mulai dengan setelan prototipe. Turunkan ke setelan **Hemat** hanya bila (a) di playtest lebih dari 80% percobaan Tepat Riak berhasil di HP maupun desktop, atau (b) penguji menyebut pita terasa wajib untuk mengejar ekonomi. Jangan menurunkan hadiah lain di luar Tepat Riak.

### 2.2 Mengabaikan Tepat Riak benar-benar nol?

Di model, ya: 0,00%. Di build nyata ada satu efek samping kecil: prototipe menaikkan minimum pelampung turun dari 1 ke 2, jadi ikan `lincah` yang dulu hanya butuh 1 turun kini butuh 2. Tambahan satu jarak turun 0,18–0,34 dtk (rata-rata ±0,26 dtk) hanya untuk sebagian kecil tangkapan; tidak signifikan terhadap model dan tidak perlu dikompensasi.

## 3. Dampak Goda Ikan

| Aspek | Nilai | Catatan |
|---|---|---|
| Waktu tunggu | Tidak berubah | Goda terjadi di dalam tahap `nibble` yang sudah ada. |
| Peluang spesies, grade, ukuran, koin | Tidak berubah | Bonus hanya `hookHold`, `progress`, `momentum` di awal tarik. |
| Bonus saat penuh | `hookHold` +0,10; `progress` +0,06; `momentum` +0,10 | `hookHold` awal biasanya 0,9–1,0, jadi tambahan +0,10 sering terpotong di batas 1; manfaat paling terasa saat hook kurang bersih atau mulut keras. `progress` +0,06 dan `momentum` +0,10 terasa di awal tarik. |
| Peluang penuh | 70%, 49%, 34%, 24% untuk 1–4 balasan pada peluang balas 0,70 | Lihat tabel `02` bagian 2.3. |
| Dampak ke ekonomi | Positif sangat kecil, tidak dihitung | Ikan yang lebih percaya tidak lebih sering lepas; tidak ada tambahan koin langsung. |

**Kesimpulan:** Goda adalah lapisan rasa, bukan lapisan ekonomi. Itu disengaja: pemain yang membalas setiap turun tidak menjadi "wajib" mengejar koin.

## 4. Dampak Kartu Hidup

- Tidak ada dampak koin, grade, atau peluang.
- 56 frasa unik dari 57 slot; satu duplikat (`Murid Sabar` di `goda_penuh` dan `landing_mulus`). Rekomendasi: ganti satu duplikat.
- Simulasi 8.000 tangkapan: 20 tangkapan campuran menghasilkan rata-rata 14,5 julukan berbeda (min 10); 20 Wader rata-rata 13,3 (min 8); 48 dari 56 frasa muncul. Frasa kondisi langka (grade tinggi, ukuran ekstrem, hujan) memang jarang, dan itu wajar.
- Batas 15 karakter lolos untuk semua 57 slot; kolom kanan kartu 94 px cukup untuk 15 karakter. Tidak ada em dash.

## 5. Ritme sesi 20 menit (1 hari) dan 5 menit pertama

### 5.1 Kurva rasa satu hari

| Waktu | Yang pemain lakukan | Lapisan yang terasa | Beban input |
|---|---|---|---|
| 0:00–2:00 | Sapa warga (Panduan), jalan ke dermaga, lempar pertama. | Pita emas lempar pertama di tengah; satu balasan goda; kartu pertama berjulukan. | 1 tahan + 1 lepas + 1 tap goda + 1 tap TARIK + 1 tahan tarik. |
| 2:00–5:00 | 6–10 lempar berikutnya, mulai mencoba pita saat pas. | Tepat Riak pertama, pips goda terisi, kartu kedua/ketiga berbeda. | +1–3 tap ringan per tangkapan. |
| 5:00–12:00 | Mengerjakan Pesanan Warga, pindah perairan, atur umpan/kail saat perlu. | Semua lapisan jadi kebiasaan; sesekali Goda Penuh dan julukan kondisi. | Sama; tidak ada tombol tahan baru. |
| 12:00–18:00 | Senja/malam, ikan langka, suasana turun pelan. | Riak tetap ada, julukan hujan/senja, kartu lebih istimewa bila grade naik. | Pemain boleh turun ke mode Rebahan kapan saja. |
| 18:00–20:00 | Setor pesanan, kebun, lihat jurnal, tutup sesi. | Tidak ada FOMO; besok pita dan julukan tetap sama. | Nol. |

### 5.2 Lembar pertama pemain baru `[usulan]`

Supaya lapisan baru langsung terasa tanpa menambah langkah Panduan:
- Saat `player.caught === 0` (belum pernah menangkap ikan), pusat pita emas lempar pertama diatur ke 0,42–0,58, jadi pita berada di tengah bar dan mudah dicoba.
- Pada lempar pertama yang sama, `biteAt` dibatasi maksimal 4,5 dtk (batas atas saja; minimum 2,4 dtk tetap). Spesies, grade, dan ukuran tidak diubah.
- Tidak ada langkah Panduan baru; teks pita, `pelampung turun!`, `TARIK!`, dan kartu sudah mengajarkan tiga lapisan dalam satu tangkapan.
- Setelah itu semua kembali acak seperti biasa. Efek ke ekonomi satu lempar pertama dapat diabaikan.

### 5.3 Anggaran momen per sesi

Dengan siklus tangkapan model ±20 dtk (sudah termasuk kartu), 20 menit mancing murni bisa mencapai 55–60 tangkapan; campur dengan jalan, kebun, dan pesanan, realistis 25–40 tangkapan. Artinya per sesi:

| Momen | Per tangkapan | Per sesi 25–40 tangkapan |
|---|---|---|
| Kesempatan Tepat Riak | 1 | 25–40 |
| Jendela Goda Ikan | 1–4 (sesuai ikan) | ±40–110 |
| Julukan Kartu Hidup | 1 | 25–40 (banyak yang berbeda) |
| Tambahan input | 0–4 tap ringan | 0–4 tap per tangkapan, tanpa tombol tahan baru |

Ini memenuhi kebutuhan "tidak bosan" tanpa mengubah permainan jadi rhythm game: ada sesuatu kecil yang bisa diperhatikan kapan pun, dan boleh diabaikan saat lelah.

## 6. Kriteria lulus

### 6.1 Kriteria teknis dan QA (deterministik)

| # | Kriteria | Cara uji |
|---|---|---|
| T1 | Semua cek lama lolos | `npm run typecheck`, `npm run build`, `npm run fight`, `npm run check:gameplay`, `npm run check:ui`, `npm run smoke` |
| T2 | Cek helper Mancing Hidup lolos | `npm run check:mancing` (di worktree yang punya skrip ini) |
| T3 | Mengabaikan lapisan = aturan V2 | Uji Playwright: lempar di luar pita dan jangan tekan saat nibble; `sweetHit=false`, tidak ada `miss` karena goda, `biteAt` tidak dikali 0,82, `state` berlanjut ke `bite`/`reel` |
| T4 | Tepat Riak bekerja | Saat `aim`, `sweetActive=true`, `sweetPower` selalu di `[tol, 1-tol]`; lepas di pita → `sweetHit=true` dan tunggu ×0,82; lepas di luar → `sweetHit=false` |
| T5 | Pita tidak terpotong | Untuk 50 kali `aim` berturut-turut, `sweetBand(sweetPower, tol)` selalu selebar `2×tol` |
| T6 | Goda tidak menghukum | 50 tap Spasi di luar jendela saat `nibble`: 0 `miss`, 0 kehilangan umpan; tap beruntun 10 kali dalam satu jendela: `godaCombo` naik maksimal 1 |
| T7 | Bonus Goda terbatas | `godaBonusFor(99, need)` = 1; `godaBonusFor(-5, need)` = 0; `hookHold` awal ≤ 1 |
| T8 | Kartu selalu berjulukan | 100 tangkapan debug/nyata: semuanya punya `epithet` 3–15 karakter, tanpa em dash; tangkapan lama tanpa `epithet` tetap menampilkan kartu tanpa baris kosong |
| T9 | Kartu muat di layar kecil | Kartu 152×74 di kanvas 320×180 tidak memotong teks 15 karakter; di Playwright HP, tidak tertimpa bar tombol atau HUD |
| T10 | Tombol HP sinkron | Label `t-cast` = `LEMPAR` (idle/aim), `GODA` (nibble, tersorot saat jendela buka), `TARIK` (bite), `TAHAN` (reel), `LANJUT` (card) |
| T11 | Tidak ada error | Konsol Playwright 0 error; tidak ada state macet setelah 20 tangkapan berturut-turut; muat ulang mempertahankan keranjang. Julukan P0 wajib tampil di kartu saat tangkapan; menyimpannya di keranjang setelah muat ulang opsional (lihat `SavedCatch` di dokumen 04). |

### 6.2 Kriteria rasa (playtest Sari)

Instrumen: `docs/playtest/03-kuesioner-pascasesi.md` ditambah 5 butir khusus di bawah (4 butir pengalaman dan 1 butir usaha mental) serta 3 catatan observasi. Peserta internal 3–5 anggota non-penulis lebih dulu; peserta eksternal 6–8 pemain **hanya setelah izin pemilik (KEP-S-011)** dan perangkat siap. Bila memungkinkan, bandingkan build lama vs baru secara bergantian urutan.

| # | Pertanyaan / ukuran (skala 1–5) | Ambang lulus |
|---|---|---|
| R1 | "Mancing di build ini terasa lebih hidup dibanding sebelumnya." | Rata-rata ≥ 4,0; tidak ada peserta memberi ≤ 2 |
| R2 | "Mancing di build ini terasa santai." | Rata-rata ≥ 4,0; tidak turun lebih dari 0,3 dari build lama |
| R3 | "Saya ingin melempar sekali lagi." | Rata-rata ≥ 4,0; ≥ 70% menjawab 4–5 |
| R4 | "Saya merasa wajib mengejar pita/goda." (butir beban; makin rendah makin baik) | Rata-rata ≤ 2,5; ≥ 80% menjawab 1–2 |
| R5 | "Usaha mental yang dikeluarkan" (butir ringkas, bukan NASA-TLX penuh) | Rata-rata ≤ 2,5 |
| R6 | Wawancara singkat: "Sebutkan satu momen yang paling diingat." | ≥ 80% menyebut momen spesifik (Tepat Riak, goda, julukan) tanpa dituntun |
| R7 | Observasi moderator: berapa kali pemain sengaja melepas pita tanpa mencoba? | Minimal 20% pemain melewatkan pita kadang-kadang tanpa tampak menyesal |
| R8 | Observasi: laporan "bingung harus tekan apa" | 0 peserta bingung setelah lempar kedua; ≤ 1 pertanyaan pada lempar pertama |

### 6.3 Kriteria perilaku dan angka di lapangan (observasi / `__fish()`)

| Ukuran | Target |
|---|---|
| Tepat Riak saat mencoba (desktop) | ≥ 75% |
| Tepat Riak saat mencoba (HP) | ≥ 50%, target 55–85% pada `tol 0,16` |
| Porsi lemparan yang mengabaikan pita | 20–45% (tanda tidak terasa wajib) |
| Balasan goda per tangkapan | Median 1–2 tap; peluang Goda Penuh 25–55% |
| Tambahan input per tangkapan | ≤ 4 tap ringan; 0 tombol tahan baru |
| Waktu tangkapan median di Dermaga dengan alat awal | 15–25 dtk (sama dengan target `desain/04`); bila > 28 dtk, koreksi asumsi 13,85 dtk sebelum mengunci bonus |
| Koin per menit pemain aktif vs model | Selisih ≤ 15% (calibration check) |
| Julukan berbeda dalam 20 tangkapan campuran | ≥ 8 |
| Kartu ditutup manual sebelum 5 dtk | Tidak wajib; catat bila > 80% selalu menunggu habis (tanda kartu kurang menarik atau terlalu lama) |

## 7. Rencana uji teknis untuk Vera (Playwright, ringkas)

1. **Persiapan:** buka build lokal dengan server uji terisolasi (`SENJA_DISABLE_PERSISTENCE=1`, port sendiri). Lewati pembuat karakter dengan `localStorage` seperti `CARA-KERJA.md`. Gunakan `window.__fish()` untuk membaca `state`, `reel`, `coins`, `caught` tiap frame.
2. **Tepat Riak:** tekan Spasi sampai `state==='aim'`; cek `sweetActive` dan `aimPower`; lepas saat `aimPower` dalam `sweetPower ± tol` (bisa dipandu loop `requestAnimationFrame`); setelah `wait`, cek `reel.sweetHit === true`; ulangi dengan sengaja melepas di luar pita dan cek `false`. Cek `sweetBand` 50 kali seperti T5.
3. **Goda:** tunggu `state==='nibble'`; saat `godaArmed` benar, kirim Spasi; cek `godaCombo` naik 1 dan `godaArmed` jadi false; kirim 5 Spasi lagi sebelum pelampung turun berikutnya dan cek kombo tidak naik; kirim Spasi saat tidak armed dan cek state tetap `nibble`; lanjut sampai `bite`, tekan Spasi, cek `state==='reel'` dan `godaBonus` sesuai.
4. **Kartu:** selesaikan satu tangkapan (`debugCatch` atau main nyata); di `card`, pastikan `epithet` ada dan ≤ 15 karakter; uji tangkapan lama tanpa `epithet` lewat data keranjang lama; cek tampilan kartu di 320×180 dan di viewport HP 844×390 landscape.
5. **HP:** aktifkan emulasi sentuh, cek `#t-cast` label di tiap state; tekan/tahan lewat pointer event; pastikan `GODA` hanya tersorot saat `godaArmed`, dan `TARIK` saat `bite`.
6. **Regresi:** perbarui skrip QA lama yang menganggap tekan saat `nibble` = `miss` "terlalu cepat..."; jalankan ulang seluruh cek.

## 8. Risiko dan mitigasi

| Risiko | Tanda awal | Mitigasi |
|---|---|---|
| Pita terasa wajib | R4 > 2,5 atau > 80% lemparan selalu mencoba pita | Turunkan bonus ke setelan Hemat; tetap tidak ada penalti; pastikan 20–45% lemparan terlihat mengabaikan pita. |
| Pita terlalu sempit di HP | Hit rate HP < 50% | Naikkan `tol` ke 0,18 (36% bar; model HP 95,2%); jangan tambah tombol. |
| Pita terpotong di ujung bar | Pita di dekat 0 atau 1 terlihat lebih pendek | Jepit `sweetPower` ke `[tol, 1-tol]` seperti bagian 1.2. |
| "Manggut" tidak dipahami | Peserta bertanya arti kata | Pakai "pelampung turun"; Tinta memutuskan. |
| Label HP tidak berubah | Pemain menekan LEMPAR saat butuh GODA atau ragu | Label dinamis `GODA`/`TARIK`/`TAHAN`; sorot hanya saat jendela buka; perbarui bantuan. |
| Goda terasa seperti rhythm game | R4 tinggi, peserta mengeluh harus cepat | Jendela 0,85 dtk dipertahankan; jangan tambah pola ketukan; Goda Penuh tetap opsional. |
| Julukan berulang atau janggal | > 50% bilang "itu-itu saja"; julukan seperti "Anak Sungai" di Neon | Tambah perairan/fase ke seed (P1); perluas kolam; Tinta menyunting; uji 20 tangkapan campuran ≥ 8 unik. |
| Bonus terlalu besar | Koin aktif > +10% di build nyata; target `desain/04` maju > 1 sesi | Ganti ke setelan Hemat (`0,86` / `+0,02`, maks 6,71%); jangan potong hadiah lain. |
| Kartu baru menutupi HUD di layar kecil | Teks terpotong atau tertimpa tombol di 320×180 | Uji T9; kecilkan font atau pindahkan baris julukan; jangan kembalikan ke 132×62 tanpa memendekkan teks. |
| QA lama gagal karena aturan nibble berubah | `qa-audit` mengharapkan `miss` saat tekan cepat | Perbarui ekspektasi Vera; tambah uji baru; jangan kembalikan hukuman agar tes lama lolos. |
| Prototipe Pixel berubah saat dirakit | Angka di dokumen beda dengan kode | Dokumen ini memisahkan `[prototipe]` dan `[usulan]`; cocokkan ulang ke `parameter-mancing-hidup.json` sebelum merge. |

## 9. Yang belum diukur

- Waktu nyata per tangkapan di build (asumsi 13,85 dtk tetap belum divalidasi Vera).
- Peluang Tepat Riak manusia nyata di keyboard dan HP; model reaksi hanya perkiraan.
- Rasa "hidup" dan "santai" pada pemain; belum ada satu pun sesi playtest.
- Efek jangka panjang julukan setelah 100+ tangkapan (apakah masih segar).
- Dampak Goda pada jumlah ikan lepas di tarik nyata (model menganggap nol).
- Kinerja gambar tambahan (riak, glow) di HP kelas bawah; perlu dicek Rupa/Vera di perangkat.
- Apakah pengguna HP benar-benar menekan tombol yang berubah label tanpa bingung.
