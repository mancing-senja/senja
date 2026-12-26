# Balancing dan Tabel Angka Senja (basis Fishing Gameplay V2)

**Status:** Draf angka `[usulan]` · v2.0 · **belum diuji di build** · Gagas · 26 Des 2026
**Basis:** `mancing-senja/senja@a69eb9c`; model di `alat/bangun-data-desain.py`; parameter mesin di `tabel/parameter-desain.json`.

Semua angka dihitung dengan model, bukan hasil playtest. Tanda `[terukur]` = dari repo; `[usulan]` = keputusan desain baru; `[putusan]` = perlu persetujuan Pixel/pemilik.

## 1. Asumsi model

| Variabel | Nilai yang dipakai | Sumber |
|---|---|---|
| Kualitas landing | **`rapi` ×1,10** (`kasar` ×1,00; `mulus` ×1,25) | `fishing.ts` V2 `land()` |
| Waktu tunggu per lempar | 2,4–9,9 dtk, rata-rata 6,15 dtk × `waitMul` joran × `biteMul` spot | `fishing.ts` V2 `beginCast`; `biteMul` usulan |
| Waktu tetap per tangkapan | **13,85 dtk** (lempar, reaksi, nibble, tarik, landing, kartu) | Asumsi konservatif V2; durasi tarik `npm run fight` 5,0–8,3 dtk untuk grade Biasa–Epik. **Wajib diukur Vera.** |
| Tangkapan berhasil | 100% | Model "cukup terampil" |
| Jarak lempar | 100 px dari tepi air (`depth01 = spot.depth + 0,225`), jalur `open` | Titik tengah jangkauan 26–96 px |
| Cuaca & feeding | Tidak hujan, feeding normal (tanpa hatch/runoff/deep-calm) | Kondisi bonus dihitung terpisah di bagian 7 |
| Umpan, ukuran kail, drag, action | Tanpa umpan; kail Sedang; drag Seimbang; Action Medium | Default pemain |
| Musim | Semi, kecuali disebut lain | Hari 1–7 |
| Nilai dasar ikan, ukuran, grade | Tidak diubah | `fishing.ts`, `grade.ts` |

## 2. Peluang grade (tidak diubah)

| `luck` | Biasa | Bagus | Langka | Epik | Legendaris | Mitos |
|---:|---:|---:|---:|---:|---:|---:|
| 0,00 | 71,32% | 21,40% | 5,71% | 1,28% | 0,25% | 0,04% |
| 0,25 | 64,06% | 24,50% | 8,33% | 2,39% | 0,59% | 0,13% |
| 0,50 | 57,15% | 26,57% | 10,98% | 3,83% | 1,15% | 0,31% |
| 0,75 | 50,65% | 27,73% | 13,50% | 5,54% | 1,97% | 0,62% |
| 1,00 | 44,60% | 28,10% | 15,74% | 7,44% | 3,04% | 1,09% |

`luck = 0,5×depth01 + 0,3×spot.depth + 0,2×nightness`. Rekomendasi: **jangan ubah bobot grade.** Mitos tetap "jackpot" (1 dari 92 pada luck 1,0; 1 dari 2.400 pada luck 0). Cukup luruskan komentar di kode.

## 3. Nilai harapan per tangkapan: sekarang vs usulan

Satuan koin, joran Bambu, tanpa umpan, landing `rapi`. "Sekarang" = tabel habitat & temuan repo; "Usulan" = setelah matriks habitat, bobot temuan 4, dan `biteMul` (yang tidak mengubah EV per tangkapan).

| Perairan | Sekarang siang | Sekarang senja | Sekarang malam | Usulan siang | Usulan senja | Usulan malam |
|---|---:|---:|---:|---:|---:|---:|
| Dermaga Tua | 112 | 161 | 212 | 94 | 144 | 193 |
| Teluk Eceng | 74 | 113 | 156 | 52 | 85 | 121 |
| Tanjung Batu | 154 | 213 | 273 | 158 | 218 | 279 |
| Muara Sungai | 110 | 159 | 215 | 95 | 141 | 190 |
| Sungai Bening | 91 | 136 | 185 | 79 | 120 | 156 |
| Rawa Teduh | 139 | 191 | 244 | 126 | 182 | 229 |
| Lubuk Dalam | 161 | 226 | 294 | 153 | 222 | 291 |
| Parit Benteng Lama | 111 | 153 | 195 | 113 | 154 | 191 |
| Dermaga Neon | 114 | 157 | 202 | 117 | 164 | 208 |
| Kolam Rimbun Cahaya | 110 | 161 | 214 | 116 | 175 | 232 |

**Kenapa nilai turun di perairan dangkal?** Barang temuan sekarang lebih sering muncul (memang seharusnya) dan nilainya hanya 1–6 koin. Sebagai gantinya perairan dangkal mendapat `biteMul` lebih cepat, lebih banyak temuan untuk koleksi, dan menjadi tempat Cacing/Serangga bekerja.

## 4. Kecepatan dan koin per menit (usulan)

`dtk/tangkapan = 6,15 × waitMul joran × biteMul spot + 13,85`; `tangkapan/menit = 60 / dtk`. Joran Bambu, tanpa umpan, musim Semi, landing `rapi`.

| Perairan | `biteMul` | Dtk/tangkapan | Tangkapan/menit | Koin/menit siang | Koin/menit senja | Koin/menit malam | Peran |
|---|---:|---:|---:|---:|---:|---:|---|
| Dermaga Tua | 1,00 | 20,00 | 3,00 | 283 | 431 | 578 | Spot awal aman; rumah Koi Bara & Ikan Matahari |
| Teluk Eceng | 0,70 | 18,16 | 3,30 | 171 | 282 | 398 | Tercepat; ikan kecil, temuan, pesanan cepat |
| Tanjung Batu | 1,15 | 20,92 | 2,87 | 452 | 625 | 800 | Spot dalam seimbang; ikan besar; abrasif |
| Muara Sungai | 0,95 | 19,69 | 3,05 | 288 | 428 | 579 | Ikan sungai ukuran sedang; arus |
| Sungai Bening | 0,90 | 19,38 | 3,10 | 244 | 372 | 481 | Benih sungai, sidat, udang; arus |
| Rawa Teduh | 1,05 | 20,31 | 2,95 | 371 | 536 | 676 | Gabus, lele, toman; cover tinggi |
| Lubuk Dalam | 1,25 | 21,54 | 2,79 | 425 | 619 | 812 | Puncak penghasilan; tunggu paling lama |
| Parit Benteng Lama | 1,00 | 20,00 | 3,00 | 338 | 462 | 574 | 10 ikan khas benteng |
| Dermaga Neon | 1,00 | 20,00 | 3,00 | 351 | 491 | 625 | 11 ikan khas neon |
| Kolam Rimbun Cahaya | 1,00 | 20,00 | 3,00 | 348 | 525 | 694 | 10 ikan khas rimbun |

**Target keseimbangan:** Tanjung/Lubuk tetap teratas untuk koin per menit; perairan dangkal tertinggal 35–60% tetapi lebih cepat, lebih kaya temuan, dan punya ikan khas. Tidak ada perairan yang mati.

## 5. Gear V2: joran, senar, kail, servis

### 5.1 Joran (`RODS`) `[putusan]`

| Lv | Nama (kerja) | Harga sekarang | Harga usulan | `waitMul` | `sizeBias` | `strength` | `shockAbsorb` | Dtk/tangkapan | Tangkapan/menit | Dermaga malam (koin/mnt) | Lubuk malam (koin/mnt) | Target hari |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 0 | Joran Bambu | 0 | 0 | 1,00 | 0,00 | 1,10 | 0,18 | 20,00 | 3,00 | 578 | 812 | Awal |
| 1 | Joran Serat | 90 | 700 | 0,86 | 0,05 | 1,62 | 0,28 | 19,14 | 3,13 | 608 | 859 | Hari 1 |
| 2 | Joran Danau | 220 | 2.800 | 0,74 | 0,10 | 2,30 | 0,38 | 18,40 | 3,26 | 637 | 905 | Hari 2–4 |
| 3 | Joran Senja (baru) | - | 8.500 | 0,64 | 0,16 | 2,95 | 0,48 | 17,79 | 3,37 | 664 | 949 | Hari 5–8 |
| 4 | Joran Lembah (baru) | - | 19.000 | 0,55 | 0,22 | 3,60 | 0,58 | 17,23 | 3,48 | 690 | 991 | Hari 10–14 |

- Nilai Lv 0–2 (`waitMul`, `sizeBias`, `strength`, `shockAbsorb`) **sama persis** dengan V2; Lv 3–4 hanya melanjutkan kurva yang sama.
- Efek joran: waktu tunggu lebih singkat (+16% tangkapan/menit dari Lv 0 ke Lv 4), sedikit dorongan ukuran (±+0,5–2,6% nilai), dan `strength`/`shockAbsorb` lebih tinggi untuk ikan berat. Tidak mengubah peluang spesies/grade.
- Total semua joran = 31.000 koin.

### 5.2 Senar (`LINES`) `[putusan]`

| Lv | Nama | Harga sekarang | Harga usulan | `strength` | Elastisitas | Kapasitas | Abrasi | Peran |
|---:|---|---:|---:|---:|---:|---:|---:|---|
| 0 | Senar Nilon | 0 | 0 | 1,00 | 0,38 | 1,00 | 0,42 | Murah, lentur, lemah di beban tinggi |
| 1 | Senar Kepang | 75 | 450 | 1,52 | 0,08 | 1,12 | 0,72 | Kuat & langsung, kurang menyerap sentakan |
| 2 | Senar Danau | 185 | 1.600 | 2,18 | 0,22 | 1,26 | 0,90 | Seimbang; tahan abrasi Tanjung |

### 5.3 Kail (`HOOKS`) `[putusan]`

| Lv | Nama | Harga sekarang | Harga usulan | `strength` | `cleanWindow` | `biteWindow` | Peran |
|---:|---|---:|---:|---:|---:|---:|---|
| 0 | Kail Biasa | 0 | 0 | 0,98 | 0,65 dtk | 2,10 dtk | Awal; cukup untuk ikan kecil–sedang |
| 1 | Kail Tajam | 65 | 400 | 1,42 | 0,78 dtk | 2,18 dtk | Hook-set lebih bersih, mulut keras lebih aman |
| 2 | Kail Lingkar | 170 | 1.400 | 2,02 | 0,90 dtk | 2,28 dtk | Ikan berat; toleransi lebih longgar |

### 5.4 Servis `[putusan]`

- Rumus `repairCost()` tetap; harga dasar mengikuti harga gear baru; **total per servis dibatasi 2.000 koin** (`Math.min(2000, ...)`).
- Contoh biaya servis penuh dari kondisi 0:

| Set | Gear | Servis penuh sekarang | Servis penuh usulan |
|---|---|---:|---:|
| Awal | Bambu / Nilon / Biasa | 38 | 38 |
| Menengah | Serat / Kepang / Tajam | 58 | 397 |
| Atas | Danau / Danau / Lingkar | 145 | 1.492 |
| Terbaik | Lembah / Danau / Lingkar | - (joran belum ada) | 2.000 (tanpa batas 6.028) |

Servis parsial proporsional terhadap kondisi yang hilang, jadi pemain yang rutin servis membayar jauh lebih sedikit. Ini menjadi pengeluaran berulang yang wajar, bukan hukuman.

### 5.5 Total belanja gear permanen

| Kelompok | Sekarang `[terukur]` | Usulan `[usulan]` |
|---|---:|---:|
| Joran | 310 | 31.000 |
| Senar | 260 | 2.050 |
| Kail | 235 | 1.800 |
| **Total** | **805** | **34.850** |

## 6. Umpan V2

Efek `baitWeight()` V2 tidak diubah. Harga sekarang: Cacing 12 (6 lempar), Serangga 18 (6), Udang 26 (5), Kilau 34 (4). Harga usulan `[putusan]`: **Cacing 24, Serangga 18, Udang 70, Kilau 96**.

### 6.1 Tambahan bersih per bungkus pada harga sekarang `[terukur]`

| Perairan & waktu | EV tanpa umpan | Cacing | Serangga | Udang | Kilau |
|---|---:|---:|---:|---:|---:|
| Teluk, siang | 52 | +18 | −20 | +40 | +11 |
| Teluk, malam | 121 | +33 | −25 | +97 | +82 |
| Dermaga, siang | 94 | +20 | −31 | +61 | +37 |
| Dermaga, malam | 193 | +12 | −32 | +78 | +99 |
| Tanjung, siang | 158 | −33 | −93 | +53 | +51 |
| Tanjung, malam | 279 | −52 | −83 | +38 | +106 |
| Lubuk, siang | 153 | −7 | −67 | +75 | +65 |
| Lubuk, malam | 291 | −29 | −74 | +73 | +130 |

Udang dan Kilau untung di semua kondisi → tidak ada keputusan.

### 6.2 Tambahan bersih per bungkus pada harga usulan `[usulan]`

| Perairan & waktu | EV tanpa umpan | Cacing (24) | Serangga (18) | Udang (70) | Kilau (96) |
|---|---:|---:|---:|---:|---:|
| Teluk, siang | 52 | +6 (+9,8%) | −20 (−0,7%) | −4 (+25,7%) | −51 (+21,5%) |
| Teluk, malam | 121 | +21 (+6,2%) | −25 (−1,0%) | +53 (+20,3%) | +20 (+24,0%) |
| Dermaga, siang | 94 | +8 (+5,6%) | −31 (−2,3%) | +17 (+18,4%) | −25 (+18,9%) |
| Dermaga, malam | 193 | 0 (+2,0%) | −32 (−1,2%) | +34 (+10,7%) | +37 (+17,2%) |
| Muara, malam | 190 | −10 (+1,3%) | −37 (−1,7%) | +19 (+9,3%) | +37 (+17,5%) |
| Sungai, siang | 79 | +2 (+5,4%) | −37 (−4,0%) | +5 (+19,0%) | −38 (+18,3%) |
| Rawa, siang | 126 | +6 (+4,0%) | −41 (−3,0%) | +34 (+16,5%) | −4 (+18,2%) |
| Tanjung, siang | 158 | −45 (−2,3%) | −93 (−7,9%) | +9 (+10,0%) | −11 (+13,5%) |
| Tanjung, malam | 279 | −64 (−2,4%) | −83 (−3,9%) | −6 (+4,6%) | +44 (+12,5%) |
| Lubuk, siang | 153 | −19 (+0,5%) | −67 (−5,4%) | +31 (+13,2%) | +3 (+16,3%) |
| Lubuk, malam | 291 | −41 (−1,0%) | −74 (−3,2%) | +29 (+6,8%) | **+68 (+14,1%)** |

Angka dalam kurung = kenaikan EV per tangkapan. Perhatikan Udang di Tanjung malam: EV naik +4,6%, tetapi 5 lempar hanya menambah +23 koin, kurang dari harga 70 → bersih −6. Di situ Kilau yang tepat.

**Peran tiap umpan setelah harga baru:**
- **Cacing Tanah (24):** pemula & air dangkal. Untung kecil di Teluk/Dermaga/Sungai/Rawa siang; rugi di spot dalam. Tidak pernah berat.
- **Serangga Air (18):** **alat koleksi/permintaan, bukan alat koin.** EV koin turun 1–8% karena menggeser komposisi ke ikan kecil/lincah, tetapi menaikkan peluang ikan-ikan itu (lihat feeding hatch di 6.3) dan paling murah. Wajar dibeli saat mengejar pesanan Wader/Sepat/Betok atau melengkapi jurnal.
- **Udang Sungai (70):** "nilai menengah". Untung di Dermaga malam (+34), Lubuk siang (+31), Lubuk malam (+29), Rawa siang (+34), Teluk malam (+53), Dermaga siang (+17); tipis/rugi di Tanjung malam & Teluk siang.
- **Umpan Kilau (96):** investasi malam di air dalam. Untung besar di Lubuk malam (+68), Rawa malam (+46), Tanjung malam (+44), Dermaga malam (+37), Muara malam (+37); rugi di siang dangkal (−51 Teluk, −38 Sungai, −25 Dermaga).

### 6.3 Kondisi feeding & umpan yang cocok `[terukur + model]`

Feeding window V2 memberi bonus pada umpan tertentu (`preferredBait` ×1,10). Dengan harga usulan:

| Kondisi | Contoh | EV tanpa umpan | Tambahan bersih terbaik |
|---|---|---:|---|
| Hatch serangga (pagi/senja kering, dangkal) | Dermaga pagi | 90 | Cacing +9; Udang +16; **Serangga −27** (EV −1,7%, tetapi komposisi permukaan naik) |
| Runoff (hujan ≥ 0,55, arus) | Muara siang | 100 | Udang −1; Kilau −30; Cacing −8; Serangga −42 |
| Deep-calm (siang kering, drop-off dalam) | Lubuk siang | 156 | Udang +32; Kilau +5; Serangga −69 |
| Gerimis (hujan ≥ 0,12) | Dermaga siang | 92 | Udang +14; Cacing +6; Serangga −32 |

Catatan: hatch tidak membuat Serangga untung secara koin karena Serangga memang mengarah ke ikan kecil; gunakan Serangga saat mengejar koleksi/permintaan, bukan untuk menambah koin. Bila Sari menemukan pemain bingung, tambahkan label di toko: "Serangga: untuk ikan kecil & permukaan" (sudah ada di `hint`).

## 7. Tanaman

### 7.1 Sekarang `[terukur]`

| Tanaman | Bibit | Jual | Laba | Siklus | Laba/menit |
|---|---:|---:|---:|---:|---:|
| Cabai | 7 | 19 | 12 | 5 mnt | 2,4 |
| Jagung | 8 | 22 | 14 | 5 mnt | 2,8 |
| Tomat | 10 | 26 | 16 | 5 mnt | 3,2 |
| Kacang Panjang | 12 | 32 | 20 | 5 mnt | 4,0 |
| Terong | 13 | 34 | 21 | 5 mnt | 4,2 |
| Labu | 16 | 44 | 28 | 5 mnt | 5,6 |

### 7.2 Usulan `[putusan]`

`growMul` mengali waktu per tahap (dasar 100 dtk; tetap 3 kenaikan tahap; visual 4 tahap tidak berubah).

| Tanaman | Bibit | Jual | `growMul` | Waktu/tahap | Siklus | Laba/panen | Laba/menit | Peran |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Cabai | 28 | 76 | 2/3 | 66,7 dtk | 200 dtk (3,3 mnt) | 48 | 14,4 | Termurah, cepat, untuk modal kecil |
| Jagung | 32 | 88 | 2/3 | 66,7 dtk | 200 dtk (3,3 mnt) | 56 | 16,8 | Cepat; permintaan & pilihan hemat |
| Tomat | 40 | 112 | 1 | 100 dtk | 300 dtk (5 mnt) | 72 | 14,4 | Bibit awal gratis; permintaan besar |
| Kacang Panjang | 48 | 132 | 1 | 100 dtk | 300 dtk (5 mnt) | 84 | 16,8 | Seimbang |
| Terong | 52 | 136 | 1 | 100 dtk | 300 dtk (5 mnt) | 84 | 16,8 | Seimbang |
| Labu | 64 | 176 | 4/3 | 133,3 dtk | 400 dtk (6,7 mnt) | 112 | 16,8 | Modal besar, siklus panjang |

- **Koin awal 90**; bibit awal tetap 3 Tomat + 2 Jagung (gratis). Tanpa menyiram, tanaman berhenti; hujan menyiram gratis; tanaman tidak pernah mati.
- **Batas lahan:** 12 petak = 12 × 16,8 = **201 koin/menit** laba kebun (setara 1.344 koin per siklus Labu 6,7 menit); setelah tahap 3 (16 petak) = **269 koin/menit**.
- **Peran di ekonomi:** kebun ±20–25% dari penghasilan kasual harian, bukan pengganti mancing. Labu/Jagung/Terong/Kacang Panjang setara per menit; Cabai & Tomat sedikit lebih rendah (14,4) sebagai kompensasi modal murah dan bibit awal gratis.
- **Bibit darurat:** bila semua bibit 0 dan koin < 28, papan bibit memberi 2 bibit Cabai gratis (1× per hari) agar tidak ada pemain yang buntu.

## 8. Penghasilan harian dan kurva target

| Skenario (20 menit = 1 hari) | Isi | Perkiraan koin kotor |
|---|---|---:|
| **Pemain baru, Hari 1** | 8 tangkapan Dermaga (4 siang, 4 senja = 952) + 5 petak bibit awal (328) + 2 pesanan (±250) + bonus panduan (100) | **1.300–2.000** |
| **Kasual rutin** (hari 3+) | 9 menit memancing campuran di Dermaga (3 siang, 3 senja, 3 malam = 3.876) + 12 petak Labu satu siklus (1.344) + 2 pesanan (±250) | **±4.800–6.000** |
| **Tekun** | 14 menit malam di Tanjung/Lubuk (±11.300) + 16 petak Labu (1.792) + 3 pesanan (±300) | **±12.000–15.000** |
| **Room 4 pemain (kasual)** | 4 × kegiatan kasual + 1 kebun bersama + 4 × pesanan | **±15.000–19.000 / hari room** |

**Total tujuan tetap:** semua gear permanen = 34.850 koin; Pemulihan Lembah sampai tahap 4 = 3.000 poin (= 30.000 koin bila hanya menyumbang; 3 pesanan/hari memberi ±75 poin/hari sehingga sisa donasi setelah 14 hari tinggal 19.500 koin). Total setara **±54.000–65.000 koin**, dengan hadiah milestone (spesies 17.350 + mulus 4.500 + grade) mengembalikan ±24.000–30.000 koin selama perjalanan.

| Tonggak | Target hari (kasual, median playtest) | Catatan |
|---|---|---|
| Joran Serat (700) | Hari 1 | Tergantikan setelah koin awal 90 + 1–2 tangkapan |
| Senar Kepang (450) / Kail Tajam (400) | Hari 1–2 | Perlengkapan menengah pertama |
| Tahap 1 Pemulihan (100 poin) | Hari 1–2 | Diskon 10% |
| Joran Danau (2.800) | Hari 2–4 | |
| Tahap 2 Pemulihan (400 poin) | Hari 3–4 | Dermaga Terang |
| Senar Danau (1.600) / Kail Lingkar (1.400) | Hari 3–5 | |
| Tahap 3 Pemulihan (1.200 poin) | Hari 5–7 | +4 petak |
| Joran Senja (8.500) | Hari 5–8 | |
| Malam Lampion pertama | Hari 7 | |
| Tahap 4 Lembah Pulih (3.000 poin) | Hari 10–14 | |
| Joran Lembah (19.000) | Hari 10–14 | Tujuan jangka panjang, bukan syarat |

## 9. Hadiah pesanan dan poin

| Jenis | Rumus koin | Contoh | Poin |
|---|---|---|---:|
| Ikan | `round(1,6 × nilai) + 12` | Wader 25; Gabus 63; Hampala 76; Belida 124; Toman 150; Krom Sirip 114 | 20 |
| Panen | `round(1,5 × jual × jumlah) + 10`; `jumlah` 2 bila jual < 120 | 2 Cabai 238; 2 Tomat 346; 1 Labu 274; 1 Terong 214 | 20 |
| Kualitas ≥ Bagus | 160 | | 30 |
| Kualitas ≥ Langka | 320 | | 45 |
| Tempat | 140 | | 25 |
| Bonus 3/3 dalam sehari | - | 1 bungkus Udang Sungai (5 lempar) | +25 |

Hadiah ikan berada ±30–60% di atas harga jual rata-rata ikan itu (harga jual aktual dipengaruhi ukuran, grade, dan kualitas landing), jadi pesanan selalu layak dikerjakan tanpa mengalahkan aktivitas mancing biasa. Hadiah panen ±40% di atas harga jual pasar.

## 10. Ringkasan perubahan angka untuk implementasi

| Konstanta / tabel | Sekarang `[terukur]` | Usulan `[usulan]` |
|---|---|---|
| Koin awal (`farm.ts`) | 30 | 90 |
| Bibit awal | 3 Tomat + 2 Jagung | tetap; tambah bibit darurat 2 Cabai gratis |
| `RODS` | 3 tingkat: 0 / 90 / 220; `waitMul` 1 / 0,90 / 0,82; `sizeBias` 0 / 0,04 / 0,08; `strength` 1,10 / 1,62 / 2,30; `shockAbsorb` 0,18 / 0,28 / 0,38 | 5 tingkat: 0 / 700 / 2.800 / 8.500 / 19.000; `waitMul` 1 / 0,86 / 0,74 / 0,64 / 0,55; `sizeBias` 0 / 0,05 / 0,10 / 0,16 / 0,22; `strength` 1,10 / 1,62 / 2,30 / 2,95 / 3,60; `shockAbsorb` 0,18 / 0,28 / 0,38 / 0,48 / 0,58 |
| `LINES` harga | 0 / 75 / 185 | 0 / 450 / 1.600 (statistik tetap) |
| `HOOKS` harga | 0 / 65 / 170 | 0 / 400 / 1.400 (statistik tetap) |
| `repairCost()` | tanpa batas; 38–145 penuh | rumus & harga dasar baru; `Math.min(2000, ...)` |
| `BAITS` harga | 12 / 18 / 26 / 34 | 24 / 18 / 70 / 96 (efek `baitWeight` tetap) |
| `CROP_INFO` | bibit 7–16; jual 19–44 | bibit 28–64; jual 76–176 (lihat 7.2) |
| Waktu tahap tanam (`server/index.ts`) | 100.000 ms untuk semua | `100.000 × growMul[crop]` ms |
| `biteMul` spot (`spots.ts`) | tidak ada (semua 1) | Dermaga 1,00; Teluk 0,70; Tanjung 1,15; Muara 0,95; Sungai 0,90; Rawa 1,05; Lubuk 1,25 |
| Pengali habitat | lihat doc 05 | tambahan di `tabel/parameter-desain.json` |
| Bobot temuan | 1 (Rantai Karat 0,8–1,0) | 4,0 / 4,0 / 3,2 / 3,2 untuk keenamnya |
| Hitungan `spesies` | semua `log` (86) | hanya 80 ikan; temuan terpisah |
| Grade, nilai dasar ikan, rumus ukuran, kualitas landing (`qualityMul`) | - | **tidak berubah** |

## 11. Kriteria lulus balancing (untuk Vera & Sari)

1. **Penghasilan sesi:** Hari 1 pemain baru 1.300–2.000 koin; pemain kasual 4.500–6.500 koin per 20 menit setelah hari 3. Tidak ada sesi yang memberi < 800 koin bila pemain menyelesaikan minimal 3 tangkapan dan 1 siklus kebun.
2. **Waktu beli gear (median playtest kasual):** Serat ≤ 1 sesi; Kepang/Tajam ≤ 2 sesi; Danau ≤ 4 sesi; Senar Danau/Kail Lingkar ≤ 5 sesi; Senja ≤ 8 sesi; Lembah ≤ 14 sesi.
3. **Pemulihan Lembah (median, solo kasual):** tahap 1 ≤ 2 sesi; tahap 2 ≤ 5 sesi; tahap 3 ≤ 8 sesi; tahap 4 ≤ 14 sesi.
4. **Tidak ada strategi dominan tanpa biaya:** memancing dalam malam tetap penghasilan aktif tertinggi; kebun penuh ≤ 25% penghasilan kasual harian; Cacing tidak membuat Teluk siang (171 koin/menit) mendekati Tanjung siang (452).
5. **Umpan:** pada harga baru, Cacing, Udang, dan Kilau masing-masing punya kondisi untung dan rugi (tidak ada yang untung di semua kondisi; lihat 6.2). Serangga tidak diukur dengan EV koin, melainkan dengan naiknya porsi ikan kecil/lincah (target +15% relatif terhadap tanpa umpan) serta tetap menjadi umpan termurah untuk koleksi.
6. **Kebun:** tidak ada tanaman dengan laba/menit > 1,25× tanaman lain pada modal setara; 12 petak penuh memberi 180–220 koin/menit; 16 petak ≤ 290 koin/menit.
7. **Koleksi:** 80/80 ikan punya peluang terbaik ≥ 2% dan minimal 1 pengali habitat; total perkiraan lempar kasus terbaik ≤ 2.400; 6/6 temuan punya peluang terbaik ≥ 3%.
8. **Simulasi 28 hari (Vera):** kas tidak pernah negatif; tidak ada state buntu (bibit habis & koin < 28 → bibit darurat); semua pesanan bisa dipenuhi; tidak ada pesan error; biaya servis tidak pernah melebihi 2.000 per transaksi.
9. **Playtest (Sari, ≥ 6 pemain eksternal):** ≥ 80% menyelesaikan minimal 2 dari 3 pesanan di Hari 1; ≥ 80% menilai "ingin lanjut main" ≥ 4/5; 0 kehilangan data saat muat ulang. **Ukur juga waktu nyata per tangkapan (target 15–25 dtk di Dermaga dengan gear awal); bila median > 28 dtk, turunkan harga gear/ambang Pemulihan secara proporsional sebelum mengunci angka.**

## 12. Risiko balancing dan mitigasi

| Risiko | Tanda awal | Mitigasi |
|---|---|---|
| Fight V2 lebih lama dari asumsi 13,85 dtk tetap | Median waktu per tangkapan > 28 dtk; penghasilan sesi di bawah 4.500 | Ukur di build; turunkan harga gear (±15–20%) dan/atau ambang Pemulihan; jangan naikkan nilai ikan dulu. |
| Koin terasa terlalu lama terkumpul setelah harga naik | Median Serat > 1 sesi atau Danau > 5 sesi | Turunkan harga joran Lv 1–2 lebih dulu (700 → 500; 2.800 → 2.200). |
| Kebun tetap diabaikan | < 30% penguji menanam lebih dari 3 petak di sesi 1–2 | Naikkan laba Labu/Terong 10–15% atau turunkan harga bibit 10%; tambah pesanan panen bernilai besar. |
| Umpan Kilau/Udang terasa terlalu mahal di awal | Pemain baru membeli Kilau lalu rugi di Teluk siang | Label efek di toko sudah menyarankan peran; pastikan Cacing 24 tetap tersedia dan pesanan tidak menuntut umpan mahal. |
| Pemulihan terasa terlalu jauh untuk solo | Tahap 4 > 18 sesi | Turunkan ambang tahap 4 dari 3.000 ke 2.400 poin atau naikkan poin per pesanan +25%. |
| Ikan Lentera terlalu mendominasi saat Malam Lampion | > 40% tangkapan di Rimbun saat festival | Turunkan pengali festival dari 3,0 ke 2,0. |
| Pemain lama sudah membeli semua gear harga lama | Tidak ada belanja gear tersisa sejak awal | Tidak di-reset; arahkan ke Pemulihan Lembah, milestone, dan koleksi. Ini dianggap pensiun yang disengaja. |
