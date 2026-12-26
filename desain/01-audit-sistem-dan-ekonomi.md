# Audit Sistem dan Ekonomi Senja (basis Fishing Gameplay V2)

**Status:** Draf audit Fase 0 · v2.0 · **belum diuji di build** · Gagas · 26 Des 2026
**Basis:** `mancing-senja/senja@a69eb9c` (Fishing Gameplay V2 sudah merge). Semua angka `[terukur]` dihitung dari kode/data repo memakai model di `alat/bangun-data-desain.py`; asumsi model ditulis di bagian 1 dan 4.

## 1. Metode dan batas

- Isi dan perilaku game dibaca dari sumber di `wt-gagas` (`src/client/game/*`, `src/client/world/*`, `src/server/*`, `README.md`, `tools/fight-check.ts`). Tidak ada sesi main yang dijalankan; durasi tarik memakai simulasi `npm run fight` (gaya tarik: median 5,0–5,8 dtk untuk grade Biasa, 5,7–8,3 dtk untuk Epik, 7,0–21,8 dtk untuk Mitos).
- Model ekonomi mengasumsikan pemain "cukup terampil": tangkapan berhasil, **landing `rapi` (×1,10)**, tanpa umpan, ukuran kail Sedang, drag Seimbang, Action Medium, lemparan tengah (100 px dari tepi air), tanpa hujan, feeding normal, jalur lempar `open`, musim Semi.
- Waktu per tangkapan = tunggu (2,4–9,9 dtk; rata-rata 6,15 × `waitMul` joran × `biteMul` spot) + **13,85 dtk tetap** (lempar, reaksi, nibble, tarik, landing, kartu). Angka 13,85 dtk adalah asumsi konservatif untuk V2 dan wajib diukur Vera/Sari di build; bila waktu nyata berbeda, harga di `04` disetel ulang secara proporsional.
- Semua angka adalah **estimasi model**, bukan hasil playtest.

## 2. Isi Senja saat ini `[terukur]`

| Bagian | Isi di repo | Sumber |
|---|---|---|
| Dunia | Peta 280×150 petak; 4 distrik (Benteng Lama, Dermaga Neon, Rimbun Cahaya, plus hub desa/danau) + 2 kampung; jalan, tetenger, 16 catatan sejarah | `constants.ts`, `world/map.ts`, `world/districts.ts`, `game/lore.ts` |
| Perairan | 7 spot bernama (Dermaga Tua, Teluk Eceng, Tanjung Batu, Muara Sungai, Sungai Bening, Rawa Teduh, Lubuk Dalam) + 3 perairan distrik memakai spot bawaan `kolam` (parit benteng, tepi dermaga neon, kolam rimbun). V2 menambah `cover`, `abrasion`, `current` per spot | `world/spots.ts` |
| Tangkapan | 86 entri: **80 ikan + 6 barang temuan** (Sepatu Butut, Kaleng Kosong, Jaring Sobek, Botol Kaca, Rantai Karat, Papan Dermaga); 6 grade → 516 kombinasi; 6 gaya tarik | `fishing.ts`, `grade.ts`, `fight.ts` |
| Kegiatan mancing V2 | Nibble sebelum sambaran; hook timing; 3 joran, 3 senar, 3 kail dengan kondisi 0–100 & servis; 4 umpan (Cacing Tanah, Serangga Air, Udang Sungai, Umpan Kilau); drag (Longgar/Seimbang/Kencang), Action (Light/Medium/Heavy), ukuran kail (Kecil/Sedang/Besar); stamina & reserve burst ikan; mulut ikan; snag cover; cuaca & feeding window (hatch, runoff, gerimis, deep-calm); jalur lempar; pump-and-reel; landing quality kasar/rapi/mulus | `shop.ts`, `fishing.ts`, `fight.ts`, `README.md` |
| Waktu | 1 hari = 1.200 dtk (20 menit), mulai 0,30; fase pagi/siang/senja/malam; 1 musim = 7 hari; 1 tahun = 4 musim = 28 hari (±9 jam 20 menit) | `constants.ts`, `season.ts`, `fishing.ts` |
| Cuaca | Hujan acak (peluang 25% tiap 90–270 dtk); menyiram semua petak gratis; memengaruhi komposisi & tempo ikan | `server/index.ts`, `fishing.ts` |
| Kebun | 12 petak milik room; 6 tanaman (Tomat, Labu, Terong, Jagung, Cabai, Kacang Panjang); 3 kenaikan tahap × 100 dtk bila disiram; hujan menyiram gratis; panen masuk keranjang | `farm.ts`, `server/index.ts` |
| Ekonomi | Koin awal 30; bibit awal 3 Tomat + 2 Jagung; jual keranjang di peti dekat rumah | `farm.ts` |
| Warga & sosial | 23 NPC (watak, mood, memori 6 slot, jadwal 4 fase, dialog rakitan + AI opsional); room hingga 8 pemain; papan komunitas; feed; chat; kebun bareng; perahu portabel | `npc-schedule.ts`, `dialogue.ts`, `protocol.ts`, `ui.ts` |
| Simpan | Profil server: nama, tampilan, koin, jumlah tangkapan, hari, log (termasuk `bestQuality`, `cleanCount` sejak V2), lore, `minds` (ada di skema). Lokal: seluruh state tackle (`senja.tackle`), memori NPC, lore, nama, hari | `store.ts`, `protocol.ts`, `shop.ts`, `main.ts` |

## 3. Core loop yang berjalan sekarang

```mermaid
flowchart LR
  A[Lempar kail] --> B[Nibble lalu sambaran]
  B --> C[Tarik: tension, drag, stamina, landing]
  C --> D[Kartu: grade, ukuran, kualitas]
  D --> E[Masuk keranjang]
  E --> F[Jual di peti]
  F --> G[Koin]
  G --> H[Beli bibit / joran / senar / kail / umpan / servis]
  H --> I[Kebun tumbuh 5 menit]
  I --> E
  G -. setelah 9 gear terbeli .-> J[Tidak ada belanja lain]
  D -.-> K[Jurnal & papan: statistik]
```

**Yang sudah kuat:** memancing terasa hidup dan tidak menghukum (gagal hanya kehilangan waktu/umpan), V2 memberi banyak keputusan mikro yang menyenangkan (umpan, drag, action, ukuran kail, jalur lempar, cuaca), kartu tangkapan & grade terasa istimewa, dunia padat, warga mengingat kejadian, kebun bareng membuat room hidup.

**Di mana loop berhenti:**
1. Setelah 9 gear permanen (805 koin) terbeli, tidak ada belanja besar yang tersisa. Servis penuh pun hanya 38–145 koin.
2. Jurnal hanya mencatat; tidak ada hadiah atau gelar saat mencapai ambang.
3. Warga mengingat kita, tetapi tidak pernah meminta apa pun.
4. Papan komunitas tidak punya tujuan bersama; room tidak berubah karena usaha pemain.
5. Panen tidak terhubung ke mancing; nilainya terlalu kecil.
6. Tidak ada momen khusus yang ditunggu; ganti musim hanya mengubah visual dan tabel ikan.

## 4. Audit ekonomi `[terukur]`

### 4.1 Peluang grade (rumus `rollGrade`, `luck` 0..1, tidak berubah di V2)

| `luck` | Biasa | Bagus | Langka | Epik | Legendaris | Mitos | Arti Mitos |
|---:|---:|---:|---:|---:|---:|---:|---|
| 0,00 | 71,32% | 21,40% | 5,71% | 1,28% | 0,25% | 0,04% | 1 dalam 2.400 |
| 0,25 | 64,06% | 24,50% | 8,33% | 2,39% | 0,59% | 0,13% | 1 dalam 770 |
| 0,50 | 57,15% | 26,57% | 10,98% | 3,83% | 1,15% | 0,31% | 1 dalam 320 |
| 0,75 | 50,65% | 27,73% | 13,50% | 5,54% | 1,97% | 0,62% | 1 dalam 160 |
| 1,00 | 44,60% | 28,10% | 15,74% | 7,44% | 3,04% | 1,09% | 1 dalam 92 |

Catatan: komentar di `grade.ts` menyebut Mitos "sekitar satu lemparan dari enam puluh" pada luck penuh, kenyataannya 1 dari 92. Perlu diluruskan agar tidak salah acuan.

### 4.2 Nilai harapan per tangkapan (koin, kondisi saat ini, landing `rapi`)

| Perairan | Siang | Senja | Malam | `luck` siang/malam | Catatan |
|---|---:|---:|---:|---|---|
| Dermaga Tua | 112 | 161 | 212 | 0,47 / 0,67 | Spot awal, EV menengah |
| Teluk Eceng | 74 | 113 | 156 | 0,21 / 0,41 | Terendah; cover 0,82 (rawan nyangkut) |
| Tanjung Batu | 154 | 213 | 273 | 0,77 / 0,97 | Dalam; abrasi 0,88 |
| Muara Sungai | 110 | 159 | 215 | 0,51 / 0,71 | Arus 0,76 |
| Sungai Bening | 91 | 136 | 185 | 0,34 / 0,54 | Arus 0,58 |
| Rawa Teduh | 139 | 191 | 244 | 0,69 / 0,89 | Cover 0,90 |
| Lubuk Dalam | 161 | 226 | 294 | 0,80 / 1,00 | Tertinggi |
| Parit Benteng Lama | 111 | 153 | 195 | 0,39 / 0,59 | Perairan distrik |
| Dermaga Neon | 114 | 157 | 202 | 0,39 / 0,59 | Perairan distrik |
| Kolam Rimbun Cahaya | 110 | 161 | 214 | 0,39 / 0,59 | Perairan distrik |

Temuan:
- **Malam selalu lebih untung 85–110%** dari siang di spot yang sama. Spot dalam (Tanjung, Lubuk) tetap teratas; V2 sudah memberi risiko nyata pada spot dalam (abrasi Tanjung, arus Muara/Sungai, cover Rawa/Teluk), tetapi belum ada kompensasi kecepatan untuk spot dangkal karena waktu tunggu dasarnya sama 2,4–9,9 dtk di semua spot.
- Perairan distrik belum punya keunggulan EV; nilainya ada di ikan khas, tetapi ikan khasnya belum lengkap (bagian 5).
- Kualitas landing V2: `kasar` ×1,00, `rapi` ×1,10, `mulus` ×1,25. Model memakai `rapi`; `mulus` menambah ±13,6% nilai, `kasar` mengurangi ±9,1%.

### 4.3 Gear V2: harga dan efek `[terukur]`

| Jenis | Tingkat | Harga | Efek utama |
|---|---|---:|---|
| Joran (`RODS`) | Bambu / Serat / Danau | 0 / 90 / 220 | `waitMul` 1,00 / 0,90 / 0,82; `sizeBias` 0 / 0,04 / 0,08; `strength` 1,10 / 1,62 / 2,30; `shockAbsorb` 0,18 / 0,28 / 0,38 |
| Senar (`LINES`) | Nilon / Kepang / Danau | 0 / 75 / 185 | `strength` 1,00 / 1,52 / 2,18; `elasticity` 0,38 / 0,08 / 0,22; `capacity` 1,00 / 1,12 / 1,26; abrasi 0,42 / 0,72 / 0,90 |
| Kail (`HOOKS`) | Biasa / Tajam / Lingkar | 0 / 65 / 170 | `strength` 0,98 / 1,42 / 2,02; `cleanWindow` 0,65 / 0,78 / 0,90 dtk; `biteWindow` 2,10 / 2,18 / 2,28 dtk |
| **Total semua gear permanen** | 9 item | **805 koin** | Semua bisa dibeli dalam hitungan menit |

### 4.4 Servis dan kondisi `[terukur]`

- Kondisi joran/senar/kail 0–100; rusak total hanya jika kondisi 0; peringatan muncul sebelum gagal.
- Biaya servis penuh dari kondisi 0: `rodBase = max(18, 0,28×harga joran)`, `lineBase = max(12, 0,25×harga senar)`, `hookBase = max(8, 0,22×harga kail)`.
- Dengan harga sekarang: set awal (Bambu/Nilon/Biasa) = 18 + 12 + 8 = **38 koin**; set terbaik (Danau/Danau/Lingkar) = 62 + 46 + 37 = **145 koin**. Servis parsial lebih murah lagi.
- Artinya servis bukan pengeluaran yang berarti; koin tetap menumpuk setelah gear terbeli.

### 4.5 Umpan V2: harga sekarang dan dampaknya `[terukur]`

Harga sekarang: Cacing Tanah 12 (6 lempar), Serangga Air 18 (6), Udang Sungai 26 (5), Umpan Kilau 34 (4). Efek sudah dihitung dengan `baitWeight()` V2 pada tabel habitat usulan, landing `rapi`, kondisi normal (tanpa hatch/runoff/deep-calm). Angka = tambahan bersih per bungkus setelah dikurangi harga.

| Perairan & waktu | EV tanpa umpan | Cacing (12) | Serangga (18) | Udang (26) | Kilau (34) |
|---|---:|---:|---:|---:|---:|
| Teluk, siang | 52 | +18 | −20 | **+40** | +11 |
| Teluk, malam | 121 | +33 | −25 | **+97** | +82 |
| Dermaga, siang | 94 | +20 | −31 | **+61** | +37 |
| Dermaga, malam | 193 | +12 | −32 | **+78** | +99 |
| Tanjung, siang | 158 | −33 | −93 | **+53** | +51 |
| Tanjung, malam | 279 | −52 | −83 | +38 | **+106** |
| Lubuk, siang | 153 | −7 | −67 | **+75** | +65 |
| Lubuk, malam | 291 | −29 | −74 | +73 | **+130** |

Temuan:
- **Udang Sungai dan Umpan Kilau untung bersih di semua spot dan waktu.** Tidak ada situasi di mana membeli keduanya merugikan; pemain rasional selalu memakai salah satunya. Ini bukan pilihan, hanya biaya tambahan yang selalu kembali.
- Cacing dan Serangga sudah situational: Cacing untung di air dangkal siang/malam dan rugi di spot dalam; Serangga menurunkan nilai koin di hampir semua kondisi (karena menggeser komposisi ke ikan kecil/lincah) sehingga hanya berguna untuk koleksi/permintaan, bukan untuk uang.
- Artinya desain V2 sudah setengah jalan: dua umpan sudah punya peran, dua umpan terlalu murah.

### 4.6 Harga vs penghasilan

| Pos | Angka sekarang | Setara berapa tangkapan (EV 52–292) |
|---|---|---|
| Semua 9 gear permanen | 805 koin | 2,8–15,6 tangkapan (±1–5 menit) |
| Joran Danau | 220 koin | 0,75–4,2 tangkapan |
| Servis penuh set terbaik | 145 koin | 0,5–2,8 tangkapan |
| Umpan Udang / Kilau | 26 / 34 koin | Selalu kembali + untung (tabel 4.5) |
| Bibit | 7–16 koin | 1 tangkapan membeli 3–40 bibit |
| Laba panen per petak | 12–28 koin per 5 menit | 0,04–0,54 tangkapan per 5 menit |
| 12 petak Labu (penuh) | 336 koin per 5 menit | 1,2–6,5 tangkapan (nilai), sementara 5 menit mancing menghasilkan 9–16 tangkapan |

**Kesimpulan:** nilai koin terlalu mudah didapat dibanding harga barang. Semua tujuan belanja habis dalam hitungan menit, sisanya menumpuk tanpa guna.

### 4.7 Kebun sekarang

| Tanaman | Bibit | Jual | Laba | Waktu | Laba/menit | Catatan |
|---|---:|---:|---:|---:|---:|---|
| Cabai | 7 | 19 | 12 | 5 mnt | 2,4 | Termurah |
| Jagung | 8 | 22 | 14 | 5 mnt | 2,8 | |
| Tomat | 10 | 26 | 16 | 5 mnt | 3,2 | Bibit awal 3 |
| Kacang Panjang | 12 | 32 | 20 | 5 mnt | 4,0 | |
| Terong | 13 | 34 | 21 | 5 mnt | 4,2 | |
| Labu | 16 | 44 | 28 | 5 mnt | 5,6 | Dominan penuh |

Semua tanaman tumbuh 5 menit (3 × 100 dtk) dan harus disiram di setiap tahap. Karena waktu dan jumlah petak sama, **Labu selalu menang** selama pemain punya 16 koin. Hasil kebun hanya bisa dijual; tidak dipakai untuk umpan, permintaan, atau tujuan lain.

## 5. Audit konten & koleksi `[terukur]`

- **52 dari 80 ikan tidak punya pengali di spot maupun distrik mana pun.** Ikan-ikan itu hanya memakai bobot dasar di kolam umum, sehingga "tempat terbaik"-nya jatuh ke Lubuk Dalam atau Dermaga Tua. Padahal namanya jelas menunjukkan rumah: Ikan Kunci, Koi Pusaka, Ikan Lonceng, Ikan Perisai, Lele Menara, Belut Parit (Benteng Lama); Ikan Solder, Sirip Panel, Ikan Kabel, Pari Neon, Ikan Glitch, Lele Voltase, Ikan Pendingin, Bawal Krom (Dermaga Neon); Ikan Lentera, Sisik Kabut, Ikan Akar, Ikan Doa, Naga Nila Muda, Ikan Purnama, Ikan Bisik (Rimbun Cahaya); Gabus Raja, Lele Bulan, Sidat Muda, Betutu, Sili, Baung, Betik Api, dan lain-lain (rawa/sungai).
- **6 barang temuan adalah tangkapan paling langka.** Peluang terbaik masing-masing 0,41–0,86% (Sepatu Butut 243 lempar, Rantai Karat 211, Jaring Sobek 168, Botol Kaca 166, Papan Dermaga 157, Kaleng Kosong 116). Bobotnya 1 dan justru dikurangi di air dalam. Untuk melengkapi "86 jenis", pemain menghabiskan lebih banyak lemparan untuk sampah daripada untuk ikan langka.
- **Total perkiraan untuk mengumpulkan 86 entri:** ±4.356 lemparan kasus terbaik (±20 jam mancing murni). Setelah perbaikan di paket ini: 80 ikan ±2.190 lemparan (±10 jam kasus terbaik; 12–18 jam realistis), 6 temuan menjadi tangkapan sampingan yang wajar (peluang terbaik 4–8%, porsi 13–23% di air dangkal).
- **Ikan Mitos:** dengan luck 1,0 peluang satu tangkapan Mitos 1,09%. Mencari Mitos untuk semua 80 ikan adalah tujuan prestise jangka sangat panjang, bukan syarat "selesai". Karena itu milestone grade berhenti di 20 ikan Mitos.
- **Kejanggalan kecil:** README menyebut "86 jenis ikan", padahal 6 di antaranya barang temuan. Papan komunitas menghitung `speciesCount` dari `Object.keys(log).length` yang ikut menghitung temuan. Perlu dipecah menjadi 80 ikan + 6 temuan.

## 6. Audit simpan-muat dan UX `[terukur]`

| Data | Disimpan di mana | Hilang saat muat ulang? | Hilang saat ganti perangkat? |
|---|---|---|---|
| Koin, jumlah tangkapan, hari | Profil server (dorong tiap 15 dtk + tutup halaman) + lokal | Tidak (kecuali 15 dtk terakhir sebelum server sempat menyimpan) | Tidak |
| Catatan tangkapan (`log`, termasuk `bestQuality`, `cleanCount`) | Profil server + lokal | Tidak | Tidak |
| Catatan sejarah (`lore`) | Profil server + lokal | Tidak | Tidak |
| Keranjang tangkapan & hasil panen | Memori (`farm.basket`, `farm.harvested`) | **Ya** | **Ya** |
| Bibit di tas (`seeds`) | Memori | **Ya** | **Ya** |
| State tackle V2: joran, senar, kail, kondisi 3 alat, drag, action, ukuran kail, umpan aktif, stok 4 umpan | `localStorage` (`senja.tackle`) | Tidak | **Ya** |
| Memori NPC (`minds`) | `localStorage` (`mind-sync.ts`) | Tidak | **Ya** (`minds` ada di profil server, tetapi `pushProfile` di `main.ts` tidak mengirimnya) |
| Jumlah spesies di papan | Server, dari `catch.speciesCount` | Tidak | Tidak |

**Ketidakselarasan pesan:** saat ikan masuk keranjang, toast menampilkan `+${c.coins}` seolah koin sudah diterima, padahal koin baru bertambah setelah dijual di peti (`farm.apply('sell')`). Pemain yang menutup tab sebelum menjual melihat toast "+180" tetapi koinnya tidak bertambah dan ikannya hilang.

**Catatan V2 yang perlu dihargai:** `bestQuality` dan `cleanCount` sudah ikut profil server (wire-compatible dengan profil lama); kios servis sudah ada di `farm.ts`. Yang belum: tackle, keranjang, bibit, hasil panen, memori NPC di dorongan profil.

## 7. Diagnosis berprioritas

| Kode | Masalah desain | Dampak | Prioritas | Ditangani di |
|---|---|---|---|---|
| M1 | Ekonomi bocor: penghasilan >> harga gear/servis/umpan, tidak ada sink berarti | Koin tidak berarti; progres habis dalam menit | P0 | Rebalance V2 (doc 04), Pemulihan Lembah (doc 03) |
| M2 | Tanpa tujuan harian/mingguan | Pemain berhenti setelah gear terakhir | P0 | Pesanan Warga, Milestone, Malam Lampion, Pemulihan |
| M3 | 52 ikan tanpa habitat; temuan paling langka | Koleksi terasa acak; distrik tidak khas | P0 | Matriks habitat (doc 05) |
| M4 | Kebun dominan 1 tanaman dan tidak terhubung ke loop utama | Setengah fitur mati | P0 | Rebalance tanaman; Pesanan panen; hadiah tahap |
| M5 | Keranjang/bibit/panen/tackle V2/memori tidak utuh di simpanan | Progres bisa hilang; pemain tidak percaya | P0 | Perbaikan simpan & UX (doc 03 bagian 8) |
| M6 | Onboarding hanya kontrol, tanpa alur 5 menit pertama | Pemain baru bisa bingung menjual/menanam | P0 | Panduan Hari Pertama (doc 03 bagian 3) |
| M7 | Tidak ada tujuan bersama yang terlihat di dunia | Room terasa seperti server kosong | P1 | Pemulihan Lembah |
| M8 | Papan hanya statistik | Tidak ada alasan membandingkan diri secara sehat | P2 | Papan Sorotan Musim |
| M9 | Konten pendukung tipis: 16 lore, kalimat warga | Dunia kurang dalam | P2 | Usul tema di doc 05; #3, #4 |
| M10 | Umpan Udang & Kilau selalu untung; Cacing/Serangga sudah situational | Pilihan umpan runtuh jadi "beli yang paling mahal" | P0 | Harga umpan baru (doc 04 bagian 6) |

## 8. Yang sudah bagus dan wajib dijaga

1. **Rasa santai:** tidak ada penalti keras, tidak ada energi, tidak ada ikan yang gagal total; kualitas landing hanya bonus koin, bukan gerbang. Jangan tambah mekanik yang menghukum.
2. **Kedalaman V2:** 4 umpan, cuaca, feeding window, jalur lempar, drag, action, ukuran kail, dan landing adalah aset besar. Semua usulan di paket ini memakai ulang sistem itu, bukan menggantinya.
3. **Kartu tangkapan & fanfare grade:** momen inti yang sudah terasa istimewa; milestone dan pesanan harus memperkuat momen ini.
4. **6 gaya tarik:** identitas ikan lewat pola gerak; matriks habitat melengkapinya dengan rumah.
5. **Warga yang mengingat:** pesanan dan milestone cukup menambah memori `gift`/`record`, tanpa sistem relasi baru yang berat.
6. **Peta padat & 4 distrik:** jangan perluas peta sebelum isi tiap perairan beres.
7. **Satu palet & art prosedural:** semua usulan visual (lentera, bunga, lampion) cukup memakai ulang prop/sprite yang ada.

## 9. Daftar bukti file (commit `a69eb9c`)

- `src/client/game/grade.ts` (bobot & pengali grade)
- `src/client/game/shop.ts` (`RODS`, `LINES`, `HOOKS`, `BAITS`, `baitWeight`, `repairCost`, `conditionFactor`, `hookSizeWeight`, `hookSizeFit`)
- `src/client/game/fishing.ts` (`SPECIES`, `rollSpecies`, `weatherResponse`, `feedingCondition`, `castLaneFor`, fisik beban, kualitas landing, rumus `coins`)
- `src/client/game/farm.ts` (`CROP_INFO`, koin awal 30, bibit awal, `basketValue`, prompt jual, tab servis)
- `src/client/game/fight.ts` + `tools/fight-check.ts` (6 gaya, `styleFor`, simulasi durasi)
- `src/client/world/spots.ts` (cover/abrasion/current), `src/client/world/districts.ts`, `src/client/world/season.ts`
- `src/server/index.ts` (`STAGE_MS`, hujan, `plot`, `catch`)
- `src/client/main.ts` (profil, toast `+coins`, `pushProfile`)
- `src/server/store.ts`, `src/shared/protocol.ts` (`ProfileData`)
