# Spesifikasi Tiga Lapis Mancing Hidup

**Status:** P0 mengikuti prototipe Pixel `[prototipe]` + rekomendasi Gagas `[usulan]`; P1 belum dirakit · 27 Des 2026
**Basis:** `main@cb8b71e`; snapshot `src/client/game/fishing.ts` dan `src/client/main.ts` di `wt-mancing-hidup` tanggal 27 Des 2026.
**Angka lengkap:** `tabel/parameter-mancing-hidup.json`; angka peluang & dampak: `03-balancing-ritme-dan-kriteria.md`.

Tiga lapis di bawah memakai satu tombol utama yang sudah ada: `Spasi` di keyboard, tombol `LEMPAR` di HP. Lapis P0 adalah yang sudah ada di prototipe Pixel; kolom "Rekomendasi Gagas" adalah perubahan kecil yang disarankan sebelum dirakit atau saat playtest. Semua lapisan opsional: mengabaikannya mengembalikan aturan V2.

## Alur keadaan P0

```text
idle
  └─ tekan Spasi (menghadap air) → aim
       ├─ riak emas muncul di air + pita emas di bar daya
       ├─ lepas di pita & mendarat dekat riak → Tepat Riak (bonus)
       └─ lepas di luar pita → lempar biasa (tanpa hukuman)
            ↓
          wait (tunggu 2,4–9,9 dtk × pengali, atau ×0,82 jika Tepat Riak)
            ↓
          nibble (2–5 kali pelampung turun)
            ├─ turun ke-1 … ke-(n-1): jendela Goda 0,85 dtk
            │    ├─ tekan Spasi di jendela → ♥ +1, combo naik
            │    └─ tekan di luar jendela → isyarat "pelan...", tidak gagal
            └─ turun terakhir → omen (Mitos) atau bite (TARIK!)
                 ↓
               bite → tekan Spasi → reel
                 └─ bonus hookHold, progress, momentum dari Goda & Tepat Riak dipakai di awal reel
                      ↓
                    card (Kartu Hidup: julukan yang didapat) → idle
```

## 1. Tepat Riak (P0 `[prototipe]`)

### 1.1 Tujuan rasa

Memberi satu sasaran kecil yang terlihat di air sebelum melempar, sehingga melepas bar daya terasa seperti membaca danau, bukan menunggu angka.

### 1.2 Aturan

1. Saat pemain menekan `Spasi` di keadaan `idle` dan menghadap air, permainan masuk keadaan `aim` dan memilih **satu titik air** di jalur lempar.
2. Titik dipilih pada jarak 26–96 px dari tangan, di air, dan cukup lapang: titik pada jarak `d ± (tol × 70 px)` juga harus air. Bila tidak ada air di jalur itu, pita tidak muncul dan lemparan berjalan biasa.
3. Pusat pita di bar daya adalah `(d - 26) / 70`, dengan lebar total `2 × tol`. Pusat pita **dijepit ke rentang `[tol, 1 - tol]`** `[usulan]` agar lebar pita tidak menyusut di dekat ujung bar. Pada `tol = 0,16`, jarak titik berada di 37,2–84,8 px.
4. Pemain menahan `Spasi`; penanda bergerak naik turun dengan kecepatan 1,15 per dtk. Saat melepas, permainan mencatat `Tepat Riak` bila dua syarat terpenuhi:
   - selisih daya dengan pusat pita ≤ `tol` (di dalam pita), dan
   - pelampung mendarat ≤ 12 px dari titik riak.
5. Bila salah satu syarat gagal, lemparan tetap terjadi sebagai lempar biasa. Tidak ada pesan gagal, tidak ada pengurangan umpan, tidak ada cooldown.
6. Efek `Tepat Riak` saat kena:

| Efek | Nilai `[prototipe]` | Catatan |
|---|---:|---|
| Waktu tunggu sebelum gigit | ×0,82 | Dikalikan setelah `waitMul` joran, hujan, jalur, feeding, `biteMul`. |
| `luck` untuk gulungan grade | +0,04 | Setelah itu tetap dijepit ke 0–1 seperti biasa. Pada `luck` 1,0 bonus habis terpotong; itu wajar. |
| `hookHold` awal saat hook | +0,03 | Menambah keamanan kail, tidak mengubah jenis ikan. |
| `progress` awal saat mulai tarik | +0,04 | Bersama bonus Goda dibatasi maksimal 0,55 di prototipe. |
| Cue | Spark di riak, dua nada naik (760 lalu 1020), teks `tepat riak · ikan mendekat` di HUD tunggu. | Cue tidak memakai suara error. |
| Julukan | Masuk kondisi `tepat_riak` untuk Kartu Hidup (52% saat kondisi ini menang). | Lihat bagian 3. |

### 1.3 Lebar pita: 0,14 atau 0,16?

Prototipe memakai `SWEET_POWER_TOL = 0,14` (28% bar). Model reaksi (waktu dari penanda masuk pita sampai tombol dilepas) menunjukkan:

| `tol` | Lebar pita | Jendela di dalam pita | Desktop (0,18±0,04 dtk) | HP (0,23±0,05 dtk) | Santai (0,29±0,07 dtk) | Perkiraan waktu aim desktop / HP |
|---:|---:|---:|---:|---:|---:|---:|
| 0,12 | 24% | 0,209 dtk | 76,3% | 33,5% | 12,3% | 0,51 / 0,56 dtk |
| 0,14 `[prototipe]` | 28% | 0,243 dtk | 94,4% | 60,6% | 25,3% | 0,49 / 0,54 dtk |
| **0,16 `[usulan]`** | **32%** | **0,278 dtk** | **99,3%** | **83,3%** | **43,3%** | **0,48 / 0,53 dtk** |
| 0,18 | 36% | 0,313 dtk | 100,0% | 95,2% | 62,9% | 0,46 / 0,51 dtk |
| 0,20 | 40% | 0,348 dtk | 100,0% | 99,1% | 79,6% | 0,44 / 0,49 dtk |

**Rekomendasi:** `tol = 0,16`. Pita 32% bar masih meminta waktu yang pas, tetapi tidak menghukum pemain HP yang reaksi sentuhnya 50 ms lebih lambat. Angka 0,14 masih lolos uji prototipe, jadi ini keputusan tuning, bukan syarat teknis.

### 1.4 Cue dan teks

- **Di air:** riak emas berdenyut pelan di titik sasaran, memakai `glow32`, `ripple` kuning lemon dan aqua, serta empat titik kilau. Tidak boleh tenggelam di balik HUD atau tertutup karakter.
- **Di bar daya:** pita emas dengan garis tepi terang; penanda putih; teks `lepas di pita emas` lalu berubah `lepas sekarang!` saat penanda di dalam pita. Warna bukan satu-satunya penanda: ada tick tepi dan teks.
- **Saat kena:** `tepat riak · ikan mendekat` di HUD tunggu, plus spark.
- **Suara:** dua nada lembut naik; tidak ada suara gagal saat meleset. Nada bisa dibuat khusus oleh Nada (misal `sweetRipple()`), prototipe sementara memakai `blip`.

### 1.5 Tepi dan fallback

| Keadaan | Perilaku |
|---|---|
| Tidak ada air di jalur lempar | Pita tidak aktif; lemparan biasa; tidak ada pesan. |
| Alat rusak | Sama seperti V2: tidak masuk `aim`; pesan servis. |
| Pemain melepas di luar pita | Lempar biasa; tidak ada penalti; riak menghilang setelah lempar. |
| Hujan lebat / air keruh | Riak emas dan pita tetap terbaca penuh; hujan tidak mengecilkan pita. |
| Gerak dikurangi (`prefers-reduced-motion`) | Denyut dan kilau boleh statis; pita dan teks tetap. |
| HP | Tahan `LEMPAR` seperti biasa; tidak ada gestur baru. |
| Buta warna | Pita punya tick tepi dan teks; riak punya bentuk cincin, bukan hanya warna. |

### 1.6 P1: Tiga rasa riak `[usulan]`

P0 sengaja hanya punya satu riak emas. Setelah P0 terbukti, riak bisa punya empat rasa yang terbaca dari bentuk, warna, dan suara. Semua efek hanya berlaku saat `Tepat Riak`; lempar biasa tetap V2.

| Jenis | Bobot dangkal / dalam / distrik | `waitMul` | Bias ikan | `sizeBias` | `luck` | Irama turun | Visual | Suara |
|---|---|---:|---|---:|---:|---:|---|---|
| **Riak Kecil** | 45 / 20 / 30 | 0,78 | `maxCm ≤ 28` ×1,30 | 0 | +0,04 | ×0,88 | Cincin tipis ganda kuning lemon | Plip-plip tinggi lembut |
| **Riak Tenang** | 35 / 35 / 40 | 0,82 | Tanpa bias | 0 | +0,04 | ×1,00 | Cincin aqua tunggal pelan | Denting lembut (default P0) |
| **Riak Besar** | 12 / 37 / 22 | 0,90 | `maxCm ≥ 55` ×1,30 | +0,06 | +0,05 | ×1,00 | Cincin emas tebal, denyut pelan | Blup rendah |
| **Riak Kilau** | 8 / 8 / 8 | 0,86 | Tanpa bias | 0 | +0,08 | ×1,00 | Kilau bintang, warna pelangi | Akor dua nada |

- Kelompok perairan: **dangkal** = Teluk Eceng, Sungai Bening, Dermaga Tua; **dalam** = Tanjung Batu, Muara Sungai, Rawa Teduh, Lubuk Dalam; **distrik** = Parit Benteng Lama, Dermaga Neon, Kolam Rimbun Cahaya.
- Bobot tiap kolom berjumlah 100. Riak Kilau boleh mendapat tambahan bobot +10 poin (diambil dari jenis lain) saat umpan Kilau aktif; ini usulan, belum dihitung dampak ekonominya.
- Bias memakai `maxCm` yang sudah ada di `Species`, bukan tabel baru per ikan; hanya menggeser komposisi saat kena, tidak mengunci spesies.
- Nama jenis cukup muncul di baris HUD tunggu (`riak kecil · ikan mendekat`) bila Pixel ingin memakai teks; P1 tidak wajib untuk rilis P0.

---

## 2. Goda Ikan (P0 `[prototipe]`)

### 2.1 Tujuan rasa

Mengubah tahap "jangan tekan dulu" menjadi ajakan bermain yang lembut: ikan mengetuk umpan, pemain membalas pelan, ikan makin percaya. Tidak ada hukuman jika pemain hanya menonton.

### 2.2 Aturan

1. Jumlah pelampung turun sebelum `TARIK!` mengikuti rumus V2:
   `need = 2 + (fight ≥ 1,35 ? 1 : 0) + (tier grade ≥ 3 ? 1 : 0)`, lalu gaya ikan menyesuaikan (`lincah` −1; `menyelam` +1; `menggetar` +1; `lari` +1; `tenang`/`mengendap` 0), dijepit ke **2–5** `[prototipe]` (V2 dulu minimum 1).
2. Turun ke-1 sampai ke-(`need` − 1) membuka jendela balasan **0,85 dtk**. Turun terakhir adalah komitmen: masuk `omen` untuk Mitos atau langsung `bite` (`TARIK!`); jendela ditutup.
3. Satu balasan per turun: selama jendela terbuka, tekan `Spasi` (atau tap `LEMPAR`/`GODA` di HP) menambah `godaCombo` 1, memunculkan hati, riak keemasan berdenyut, dan blip naik. Jendela langsung ditutup setelah dijawab.
4. Kombo maksimum = `need − 1` (1–4). Balasan beruntun tidak menumpuk lebih dari itu karena jendela ditutup setelah satu balasan.
5. Tekan `Spasi` di luar jendela (terlalu awal, di sela, atau saat tidak ada pelampung turun) hanya memberi isyarat lembut `pelan...` selama 0,6 dtk dan bunyi tick pelan. **Tidak** menggagalkan lemparan, tidak menghapus kombo, tidak membuang umpan. Aturan V2 "terlalu cepat..." yang menggagalkan lemparan dihapus di prototipe.
6. `godaBonus = combo / max(1, need - 1)`, dijepit 0–1. Bonus diberikan saat pemain berhasil melakukan hook di tahap `bite`:

| Efek | Nilai saat `godaBonus = 1` | Catatan |
|---|---:|---|
| `hookHold` awal | +0,10 | Ditambahkan ke `hookHold`; total tetap dijepit 0–1. |
| `progress` awal tarik | +0,06 | Bersama Tepat Riak dibatasi maksimal 0,55 di prototipe. |
| `momentum` awal | +0,10 | Mempercepat awal ritme, bukan nilai tangkapan. |
| Julukan | Kondisi `goda_penuh` (prioritas tertinggi di Kartu Hidup). | Teks hook: `penasaran penuh!` |

7. Goda **tidak** mengubah waktu tunggu, peluang spesies, grade, ukuran, atau koin. Ia hanya membuat ikan lebih percaya pada hook dan memberi cerita di kartu.
8. Jika pemain mengabaikan goda, ikan tetap menggigit pada jadwal normal. Jika ikan sudah `TARIK!`, tekan `Spasi` tetap berarti strike seperti V2.

### 2.3 Peluang dan nilai bonus

Peluang Goda Penuh jika tiap pelampung turun dibalas dengan peluang `r` (model independen):

| Pelampung turun | Balasan maks | `r = 0,5` | `r = 0,7` | `r = 0,9` | Bonus rata-rata pada `r = 0,7` |
|---:|---:|---:|---:|---:|---:|
| 2 | 1 | 50,0% | 70,0% | 90,0% | 0,70 |
| 3 | 2 | 25,0% | 49,0% | 81,0% | 0,70 |
| 4 | 3 | 12,5% | 34,3% | 72,9% | 0,70 |
| 5 | 4 | 6,2% | 24,0% | 65,6% | 0,70 |

Karena bonus sebanding dengan porsi balasan, bonus rata-rata sama dengan peluang membalas (`r`). Pemain yang hanya membalas separuh tetap mendapat separuh manfaat dan tetap bisa mendapat julukan gaya/landing lain. Ikan kecil `lincah` hampir selalu cukup 2 turun (1 balasan); ikan besar/ganjil butuh 3–5 turun.

### 2.4 Cue, teks, dan tombol

- **Di air:** riak keemasan berdenyut di pelampung saat jendela terbuka, ikon `♥` melayang pelan di atas pelampung; setelah dijawab muncul kilau `♥` memudar dan spark. Ikon `♥` sudah ada di font bitmap (`font.ts`), jadi tidak perlu glyph baru.
- **Pips:** `♥` untuk balasan yang didapat dan `•` untuk sisa, maksimal 4. Contoh tampilan: `♥♥•` (dua dari tiga). Saat penuh, baris berubah warna lemon.
- **Teks prototipe:** `manggut! tekan pelan buat goda`, `pelan... tunggu dia manggut`, `tunggu manggut berikutnya`.
- **Teks rekomendasi `[usulan]`:** `pelampung turun! tekan pelan buat goda`, `pelan... tunggu turun lagi`, `tunggu pelampung turun lagi`. Kata "manggut" adalah ragam lokal yang enak, tetapi tidak semua pemain Indonesia memahaminya; Tinta memutuskan.
- **Suara:** blip naik `470 + 55 × min(4, combo)` Hz saat balasan; nada 790 Hz saat penuh; tick pelan 235 Hz saat tekan di luar jendela (bukan bunyi error).
- **Tombol HP `t-cast`:** label dan sorotan mengikuti keadaan (usulan untuk Rupa/Pixel):

| Keadaan | Label tombol | Catatan |
|---|---|---|
| `idle` | `LEMPAR` | Tidak berubah. |
| `aim` | `LEMPAR` | Tahan lalu lepas; teks bar daya yang menuntun. |
| `nibble` | `GODA` | Berkedip/tersorot hanya saat jendela terbuka. |
| `bite` | `TARIK` | Sorot hangat, seperti sekarang. |
| `reel` | `TAHAN` | Tahan untuk menggulung; F/T/Y tetap lewat MENU. |
| `card` | `LANJUT` | Tap menutup kartu, sama seperti Spasi. |

- **Bantuan (`ui.ts`):** baris `spasi` menjadi `lempar kail, tepat riak, goda, tarik, gulung`; baris HP `LEMPAR` dipecah atau ditambah penjelasan goda dan `TARIK`. Rupa/Tinta memilih pemenggalan yang muat.

### 2.5 Tepi dan hal yang sengaja tidak dilakukan

| Keadaan | Perilaku |
|---|---|
| Ikan `lincah` (jarak turun 0,18–0,34 dtk) lebih cepat dari jendela 0,85 dtk | Jendela tetap 0,85 dtk sejak turun; satu balasan per turun; tap tidak menumpuk. Tidak perlu aturan khusus. |
| Tekan berulang cepat (masher) | Balasan pertama menutup jendela; tekan berikutnya hanya isyarat `pelan...`; kombo tidak melebihi batas. |
| Tombol ditahan, bukan ditekan | Balasan hanya dari `pressed` (keydown baru), bukan `held`; menahan tidak mengisi kombo. |
| Omen Mitos | Jendela goda ditutup; omen 1,25 dtk berjalan seperti V2; `TARIK` tetap jendela normal. |
| Pemain menjawab di saat yang sama dengan turun berikutnya | Tetap dihitung satu balasan untuk jendela yang aktif; tidak ada penalti. |
| Hujan lebat | Jendela dan ikon `♥` tidak diperkecil; audio memakai nada yang sama. |
| Gerak dikurangi | Denyut/kilau boleh dikurangi; ♥, pips, dan teks tetap. |
| Tidak ada input sama sekali | Ikan tetap menggigit dan `TARIK!` muncul seperti biasa; jika pemain tidak menekan, ikan lepas setelah `biteWindow` seperti V2. |

**Dampak ke QA lama:** skrip yang mengharapkan tekan cepat saat `nibble` membuat `miss` dengan teks `terlalu cepat...` akan berubah; Vera perlu memperbarui ekspektasi dan menambah uji baru (lihat dokumen 03 bagian 7).

---

## 3. Kartu Hidup (P0 `[prototipe]`)

### 3.1 Tujuan rasa

Memberi setiap tangkapan satu kalimat kecil yang **didapat dari cara menangkap**, sehingga kartu bukan hanya laporan angka. Julukan bukan undian kosmetik: syaratnya jelas, bisa diulang, dan deterministic untuk tangkapan yang sama.

### 3.2 Aturan

1. Setiap tangkapan mendapat satu `epithet` (julukan) 3–15 karakter, dihitung saat tangkapan terjadi dan disimpan di `Catch.epithet?: string`.
2. Sifat opsional penting: tangkapan lama, keranjang lama, dan data server yang belum punya field ini tetap tampil di kartu tanpa baris julukan. Tidak ada migrasi wajib dan tidak ada perubahan skema server di P0.
3. Benih acak julukan (port dari prototipe):
   `hash(fish.id, cm, grade.id, quality, round(rain × 10))`, dengan hash FNV-1a 32-bit. Nilai hash menentukan pilihan frasa dalam kolam dan dua ambang persen:
   - `Tepat Riak` menang bila `sweetHit` dan `roll < 52` (52%).
   - `Hujan` menang bila `rain ≥ 0,55` dan `roll < 32` (32%).
4. Urutan prioritas lengkap:

| Urutan | Kondisi | Kolam | Jumlah frasa |
|---:|---|---|---:|
| 1 | `godaBonus ≥ 0,999` (Goda Penuh) | `goda_penuh` | 4 |
| 2 | `Tepat Riak` dan `roll < 52` | `tepat_riak` | 4 |
| 3 | Hujan (`rain ≥ 0,55`) dan `roll < 32` | `hujan` | 3 |
| 4 | Grade Legendaris atau Mitos (`tier ≥ 4`) | `grade_legendaris_plus` | 4 |
| 5 | Ukuran ikan ≥ 82% rentang spesies | `ikan_besar` | 4 |
| 6 | Ukuran ikan ≤ 18% rentang spesies | `ikan_kecil` | 4 |
| 7 | Grade Langka atau Epik (`tier ≥ 2`) | `grade_langka_plus` | 4 |
| 8 | Kualitas landing `mulus` | `landing_mulus` | 4 |
| 9 | Kualitas landing `kasar` | `landing_kasar` | 4 |
| 10 | Gaya tarung ikan (`lincah`, `menyelam`, `menggetar`, `mengendap`, `lari`, `tenang`) | `gaya_<id>` | 3–4 |
| 11 | Cadangan (tidak tercapai bila `styleId` valid) | `cadangan` | 3 |

5. Daftar frasa prototipe (semua 3–15 karakter, tanpa em dash):

| Kolam | Frasa |
|---|---|
| `goda_penuh` | Si Penasaran, Ahli Goda, Murid Sabar, Teman Curiga |
| `tepat_riak` | Tepat Riak, Bintang Riak, Jago Lempar, Anak Sungai |
| `hujan` | Kawan Hujan, Anak Gerimis, Si Bibir Basah |
| `grade_legendaris_plus` | Hadiah Senja, Tamu Langit, Legenda Pulang, Bintang Malam |
| `ikan_besar` | Si Paling Gede, Raksasa Hati, Moyang Kolam, Raja Tepi |
| `ikan_kecil` | Si Mungil, Kecil Berani, Saku Danau, Anak Baru |
| `grade_langka_plus` | Bintang Danau, Tamu Istimewa, Si Langka, Naik Kelas |
| `landing_mulus` | Murid Sabar*, Jagoan Reel, Tangan Dingin, Rapi Sekali |
| `landing_kasar` | Berkat Tekad, Si Apa Adanya, Butuh Pelukan, Hari Berkah |
| `gaya_lincah` | Si Cepat, Kilat Kecil, Kaki Ringan |
| `gaya_menyelam` | Tukang Selam, Raja Dasar, Dasar Kolam |
| `gaya_menggetar` | Si Gemeteran, Getar Cinta, Gigi Gemetar |
| `gaya_mengendap` | Ahli Diam, Ninja Air, Tukang Ngumpet |
| `gaya_lari` | Si Tukang Lari, Murid Angin, Raja Kabur |
| `gaya_tenang` | Si Santai, Penghuni Tenang, Teman Senja, Kalem Sekali |
| `cadangan` | Kawan Mancing, Warga Danau, Cerita Hari Ini |

\* `Murid Sabar` juga ada di `goda_penuh`. Ini satu-satunya duplikat lintas kolam (56 frasa unik dari 57 slot); rekomendasi: ganti di salah satu kolam, Tinta yang memilih.

### 3.3 Tampilan kartu

- Ukuran kartu prototipe membesar dari 132×62 menjadi **152×74 px** agar julukan muat. Di kanvas internal 320×180 kartu tetap muat di tengah.
- Susunan kolom kanan: nama ikan (y+7), julukan emas dengan garis bawah (y+17), grade (y+29), cm (y+40), koin berjalan (y+51), kualitas landing (y+62). Lebar kolom kanan 94 px; julukan ≤15 karakter sudah aman.
- Ikan, sinar langka, gelembung, dan efek kartu tetap seperti V2; julukan tidak menutupi ikan.
- Kartu tetap tertutup sendiri setelah 5 dtk atau tekan `Spasi`/`E`/`Enter`. Petunjuk `spasi` di bawah kartu sebaiknya diubah menjadi `spasi / LEMPAR` atau `ketuk` di HP `[usulan]` untuk Rupa.
- Tangkapan lama tanpa julukan: baris julukan dan garisnya dilewati; tinggi kartu baru tetap 74 px, tidak ada teks kosong.

### 3.4 Keragaman dan kejanggalan yang perlu dirapikan

Simulasi model (8.000 tangkapan, 80 ikan, 6 gaya tarung, hujan dan kualitas acak):

| Ukuran | Hasil |
|---|---:|
| Frasa unik | 56 dari 57 slot; 1 duplikat (`Murid Sabar`) |
| Panjang | 3–15 karakter, 0 terlalu panjang, 0 terlalu pendek |
| Em dash | 0 |
| Julukan berbeda per 20 tangkapan campuran | rata-rata 14,5; minimum 10 |
| Julukan berbeda per 20 Wader | rata-rata 13,3; minimum 8 |
| Frasa terpakai dari 56 | 48 (8 frasa kondisi langka memang jarang muncul) |

Catatan konten `[usulan]` untuk Tinta:
- `Anak Sungai` di kolam `tepat_riak` bisa muncul di Dermaga Neon atau Kolam Rimbun Cahaya; ganti dengan frasa netral seperti `Tepat Sasaran` atau biarkan hanya bila perairan sungai/danau dicek ke seed.
- `Si Bibir Basah` lucu; pertahankan bila terasa pas.
- Tambah perairan/distrik dan fase waktu ke benih julukan (P1) agar "Kawan Gerimis di Dermaga Tua, senja" terasa sebagai memori tempat, bukan hanya hasil ikan.
- Semua frasa baru wajib lolos `check:mancing` (panjang ≤15, tanpa em dash, tanpa duplikat baru).

### 3.5 Simpan-muat dan protokol

- P0: `Catch.epithet?` hidup di memori selama sesi dan ditampilkan di kartu saat tangkapan terjadi. Simpan lokal `senja.farm.v1` di `farm.ts` (`interface SavedCatch`, pemetaan simpan dan muat) **belum** menyalin field ini. Bila Pixel ingin julukan ikut tersimpan di keranjang atau ditampilkan lagi setelah muat ulang, tambahkan `epithet?: string` di `SavedCatch` beserta pemetaannya. Tanpa itu kartu P0 tetap benar karena kartu tampil langsung saat tangkapan.
- Server tidak perlu tahu; profil server tetap menyimpan `log` seperti V2 (jumlah, ukuran terbesar, grade terbaik, kualitas terbaik, landing mulus). Jika suatu saat keranjang dikirim ke server, field opsional ini ikut atau boleh diabaikan; kartu tetap jalan.
- Tidak ada panggilan AI atau internet; semua frasa lokal, deterministik, dan offline.

### 3.6 P1: Kartu Terbaik dan pose `[usulan]`

- **Buku Kartu:** di jurnal, tiap spesies menyimpan satu "kartu terbaik" (julukan, cm, grade, kualitas, perairan, fase, hujan). Bukan mata uang, bukan papan peringkat; murni kenangan.
- **Pose:** kartu memakai pose yang didapat dari kejadian (misal `lompat` bila ikan pernah melompat saat tarik, `tenang` bila tanpa escape, `mulus` bila landing mulus). Butuh seni pose dari Palet dan simpan-muat tambahan; tidak untuk P0.
- **Simpan gambar kartu:** ekspor PNG offline (tanpa unggah otomatis) untuk dibagikan pemain; P2.

---

## 4. P1: Napas Ikan untuk fight yang lebih rileks `[usulan]`

Ini bukan bagian prototipe Pixel dan bukan syarat P0. Usulan ini menjawab temuan nomor 5 di dokumen 01: grade atas bisa memaksa 12–19 dtk fokus sempit.

| Usulan | Angka | Efek |
|---|---|---|
| Napas setelah pump/recovery berhasil | Zona melebar +15% selama 0,7 dtk | Memberi jeda bernapas yang terasa di bar dan di riak sekitar pelampung; tidak mengubah hadiah. |
| Batas veil grade Legendaris/Mitos | Maksimal 0,55 dtk per sembunyi (sekarang sampai sekitar 1 dtk) | Mengurangi tebak-tebakan buta tanpa menghapus kejutan. |
| Lantai lebar zona | 0,13 (sekarang 0,12) | Sedikit lebih longgar untuk tangan lelah. |
| Isyarat sebelum serangan | 0,55 dtk sebelum `escape`/counter, riak air dan nada pendek | Memberi waktu membaca, bukan menambah tombol. |

Jika ingin opsi keleluasaan yang lebih besar, **Mode Santai** terpisah (P2, pengaturan): kecepatan gerak ikan ×0,85 dan lebar zona ×1,15, hadiah tetap. Itu keputusan Pixel dan Rupa karena menyentuh pengaturan, bukan desain inti.

---

## 5. Ringkasan status tiap bagian

| Bagian | Status | Berkas acuan | Catatan |
|---|---|---|---|
| Tepat Riak P0 | `[prototipe]` + `[usulan]` tol 0,16, jepit pita | `fishing.ts` | Wajib dijepit; tanpa itu pita menyusut di ujung bar. |
| Goda Ikan P0 | `[prototipe]` + `[usulan]` teks & label tombol | `fishing.ts`, `touch.ts`, `ui.ts` | Menghapus miss "terlalu cepat"; QA lama perlu diperbarui. |
| Kartu Hidup P0 | `[prototipe]` + `[usulan]` rapikan frasa, seed P1 | `fishing.ts`, `main.ts` | `Catch.epithet?` sudah aman untuk data lama. |
| Tiga rasa riak P1 | `[usulan]` | `fishing.ts`, `spots.ts` | Jangan dirakit sebelum P0 diuji. |
| Kartu Terbaik / pose P1 | `[usulan]` | jurnal, simpan-muat | Butuh Palet, Rupa, Arka/Dika. |
| Napas Ikan P1 | `[usulan]` | `fight.ts`, `fishing.ts` | Uji terpisah dengan `npm run fight`; bukan syarat P0. |
| Mode Santai P2 | `[putusan]` | pengaturan, Rupa | Usulan aksesibilitas; hadiah tetap. |
