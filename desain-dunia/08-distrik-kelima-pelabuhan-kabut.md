# 08 · Pelabuhan Kabut: Konsep Distrik Kelima (Opsional, P2)

**Status:** `[usulan]` P2 · **belum dirakit, bukan syarat selesai 1.0** · basis `mancing-senja/senja@6795e03` · Bumi  
**Inti:** Pelabuhan Kabut adalah jawaban siap pakai untuk issue #11: distrik kelima bergenre pelabuhan tua di zona kosong barat daya, ditambah sebagai data dan art, tanpa menyentuh renderer, roll ikan, atau sistem dialog.

![Peta konsep Pelabuhan Kabut](peta/senja-peta-pelabuhan-kabut.png)

## 1. Kenapa ada dan kapan dikerjakan

- **Bukan syarat 1.0.** Paket desain Gagas menempatkan distrik ke-5 sebagai P2 setelah loop utama terbukti. Dunia 1.0 sudah lengkap dengan satu desa, tiga distrik genre, dua kampung, dan 10 perairan.
- **Nilai opsionalnya:** mengisi zona barat daya yang sekarang kosong (0 bangunan, 0 pintu, 0 lore di dalam 71×41 tile), memperpanjang usia eksplorasi setelah 80 ikan, dan menguji klaim arsitektur "nambah genre = nambah data" di issue #11.
- **Syarat mulai:** P0 dan P1 lulus uji Vera; Pixel dan Gagas setuju; Palet, Tinta, Nada, Dika, dan Bima punya slot waktu. Jika tidak, dokumen ini tetap menjadi cadangan.

## 2. Premis dan rasa

> Pelabuhan tua di teluk selatan yang mulut teluknya sudah tertutup lumpur. Dulu ramai sebelum Dermaga Neon berdiri; sekarang hidup pelan di kabut. Mercusuar Suar Senja tetap menyala tiap senja, dan lonceng pelampungnya berbunyi saat hujan.

| Unsur | Arah desain |
|---|---|
| **Genre** | `maritime` (pelabuhan tua), bukan cyber atau medieval ulang |
| **Register** | `harbor`: kalimat pendek, berat, banyak jeda; percaya ombak, tidak percaya jadwal. Tinta yang menulis suara final |
| **Kontras dengan Neon** | Neon = listrik, cepat, baru, warna dari lampu. Kabut = kayu, lambat, tua, warna dari lampu mercusuar dan kabut |
| **Kontras dengan Benteng** | Benteng = batu, tanah tinggi, pertahanan. Kabut = kayu, air, perdagangan yang sudah surut |
| **Kenapa belum jalan** | Mulut teluk tertutup lumpur; dermaga baru dipindah ke timur. Warga tetap tinggal karena rumah, kebiasaan, dan mercusuar yang belum boleh padam |

## 3. Batas dan data teknis

| Field | Nilai usulan |
|---|---|
| `id` | `kabut` |
| `label` | Pelabuhan Kabut |
| `genre` | `maritime` |
| `register` | `harbor` |
| `tx0, ty0, tx1, ty1` | 24, 102, 94, 142 (71×41 tile = 2.911 tile) |
| `anchor` | (60,122) |
| `feather` | 7 tile |
| `tint` | `[0.86, 0.90, 0.96]` (dingin, sedikit lebih terang dari Neon) |
| `fog` | `[0.42, 0.48, 0.52]` |
| `strength` | 0,60 |
| `nightFloor` | 0,22 |
| Jarak ke wilayah lama | 8 tile selatan batas Rimbun (y=94 ke y=102); 46 tile barat batas Kampung Selatan (x=94 ke x=140); anchor 28 tile dari batas Rimbun |
| Bangunan/lore/pintu lama di zona | 0 (tervalidasi) |
| Kabut | partikel `Mist` transparan, opacity maksimum 0,35, hanya di luar jalan dan dek |

**Tile yang dipakai:** tidak ada `Tile` enum baru. Basin memakai `Tile.Water` dan `Tile.Shallow`; dek memakai `Tile.Dock`; jalan memakai `Tile.Dirt` dan `Tile.Cobble`; rumput dan pohon memakai tile yang ada. Ini menjaga renderer tidak berubah.

## 4. Tata ruang konsep

Koordinat global dalam tile:

| Unsur | Koordinat | Catatan |
|---|---|---|
| Basin air | pusat (60,111), rx 14, ry 4 (x 46..74, y 107..115) | Deep Water di tengah, Shallow di tepi; mulut teluk tertutup lumpur di timur |
| Dek utara | x 52..68, y 105..106 | Papan kayu di utara basin |
| Pier utama | x 58..61, y 107..111 | 4 tile lebar, 5 tile menjorok ke basin; pusat perairan distrik |
| Dek selatan | x 48..72, y 116..117 | Papan kayu di selatan basin |
| Jalan utama selatan | y 122, x 32..84 | Dua tile, bercabang ke barat dan timur |
| Jalur utara dari Rimbun | (84,95) → (84,98) → (76,101) → (68,102) → (60,103) | Masuk lewat Gerbang Kabut |
| Jalur timur dari Kampung Selatan | (140,126) → (128,126) → (116,124) → (102,124) → (94,123) → (86,122) | Menyambung ke jalan utama |
| Lorong barat basin | x 42..45, y 102..136 | Jalur lingkar barat menuju mercusuar dan Lumbung Kapal |
| Lorong timur basin | x 75..78, y 104..122 | Jalur lingkar timur menuju Lonceng Kabut dan jalan utama |
| **Mercusuar Suar Senja** | menara di (33,112); POI pijak (34,113) | Sinar hangat berputar saat senja; terlihat dari Rimbun selatan |
| **Lumbung Kapal** | bangunan x 34..46, y 124..130 | Gudang barat; potensi ruang eksplorasi P2 di lain waktu |
| **Kedai Kabut** | bangunan x 61..67, y 121..126 | Tempat warga pelabuhan berkumpul; bukan warung layanan room |
| **Batu Karam** | sekitar (50,136) | Vista batu di ujung selatan; tanpa mekanik |

**Lingkar Tambat:** jalan kaki dari Gerbang Kabut (60,103) menyusuri dek utara, memutar basin lewat barat atau timur, lalu kembali lewat dek selatan dan jalan utama. Satu putaran ±40–50 dtk `[usulan]`, cukup untuk membaca seluruh tempat tanpa membuka peta.

## 5. Tujuh POI konsep

| # | Nama | Tile | Peran | Interaksi |
|---:|---|---|---|---|
| 1 | **Gerbang Kabut** | (60,103) | Ambang utara; dua tiang kayu dan kabut yang menebal saat masuk | Scenic; papan arah |
| 2 | **Mercusuar Suar Senja** | (33,112) | Ikon distrik; menara batu-kayu dengan lampu berputar | Scenic; tidak bisa dinaiki |
| 3 | **Dermaga Tambat** | (60,110) | Dek utama dan perairan distrik | Mancing |
| 4 | **Lumbung Kapal** | (38,127) | Gudang panjang barat; papan nama kayu | Scenic; potensi pintu ruang eksplorasi P2 |
| 5 | **Kedai Kabut** | (64,124) | Tempat warga pelabuhan berkumpul | Pintu + NPC yang ada/ditambah Tinta |
| 6 | **Lonceng Kabut** | (82,111) | Pelampung lonceng di mulut timur basin | Scenic + SFX saat hujan/kabut |
| 7 | **Batu Karam** | (50,136) | Tumpukan batu di ujung selatan; vista ke mercusuar | Scenic, tanpa prompt |

## 6. Delapan slot ikan kerja

Nama dan pembagian peran di bawah adalah **nama kerja** untuk Gagas/Tinta. Tidak ada angka multiplier, nilai koin, atau ukuran di dokumen ini.

| Slot | Nama kerja | Peran | Catatan |
|---:|---|---|---|
| 1 | Teri Kabut | Dangkal, umum | Ikan pertama yang mudah didapat di pier |
| 2 | Sepat Layar | Dangkal, siang | Sirip lebar seperti layar kecil |
| 3 | Bandeng Kabut | Dangkal, senja | Tubuh pucat, muncul saat kabut turun |
| 4 | Udang Suar | Dangkal, malam | Ekor bercahaya lemah seperti lampu mercusuar |
| 5 | Belut Jangkar | Sedang, dasar | Bersembunyi di dekat batu dan tiang lama |
| 6 | Kerapu Karam | Sedang, dekat batu | Ikan lambat tapi kuat, dekat bangkai kapal |
| 7 | Kakap Tambat | Dalam, pagi/senja | Ikan besar pelabuhan, dekat mulut basin |
| 8 | Ikan Suar | Dalam, langka, senja/malam | Ikon koleksi distrik; kilau kuning hangat |

**Aturan koleksi `[putusan]`:** delapan ikan ini adalah koleksi bonus "Catatan Pelabuhan", **tidak dihitung** ke 80 ikan inti atau gelar Legenda Lembah. Jika Gagas/Pixel menolak koleksi bonus, Pelabuhan Kabut memakai 8 ikan lama tanpa menambah total koleksi. Jangan menambah 8 ikan ke hitungan 80 tanpa keputusan sadar karena akan mengubah milestone dan definisi selesai.

## 7. Singgungan dengan 3 distrik lama

- **Neon:** Terminal Neon boleh menyebut "pelabuhan lama" di barat daya; ikan yang sama tidak muncul di dua tabel tanpa persetujuan Gagas. Pelabuhan Kabut tidak boleh mengalahkan Neon sebagai kota utama.
- **Benteng:** Lumbung Kapal bisa memakai tembok batu tua, tetapi arsitekturnya kayu dan panggung, bukan batu benteng.
- **Rimbun:** Jalur utara melewati tepi selatan grove; jangan menebang lore atau rune. Kabut tipis boleh merembes sampai 7 tile ke utara sebagai transisi.
- **Kampung Selatan:** Jalur timur membuat Kampung Selatan menjadi simpang, bukan buntu. Ini menambah nilai kampung tanpa memindahkan satu pun rumahnya.

## 8. Brief seni, suara, dan teks

**Palet:** 5 generator prop baru di `src/client/art/harbor.ts`; daftarkan di atlas/VARIANTS + `Prop` union, tanpa renderer baru.
1. `lighthouse`: menara 32–40 px, batu pucat, kayu, lampu kuning, sinar berputar (2 frame atau shader additive yang sudah ada).
2. `harborhouse`: rumah panggung kayu 40×36 px, atap miring, jendela hangat.
3. `warehouse`: lumbung panjang 96×48 px, pintu ganda, papan nama.
4. `fogbuoy`: pelampung logam-kayu dengan lonceng kecil.
5. `dory`: perahu kecil 24×10 px di dek atau air dangkal.

Semua warna dari 78 palet yang ada: `Wood`, `WoodDk`, `Stone`, `Water`, `WaterSh`, `Mist`, `Pale`, `Lantern`, `Amber`. Neon hanya boleh menempel di satu dua objek sebagai jejak bahwa pelabuhan ini pernah tersambung ke timur.

**Nada:** tema pelabuhan dengan pad rendah, tiupan kabut pendek (bukan sirene keras), tali berderit, lonceng pelampung saat hujan, ombak pelan di basin. Jangan memakai suara kota Neon.

**Tinta:** register `harbor`, 7 nama POI, 4 catatan baru:
- `papan-tambat`: daftar kapal yang tidak pernah berangkat.
- `lonceng-kabut`: siapa yang menggantung lonceng pertama dan kenapa bunyinya dianggap peringatan.
- `buku-lumbung`: muatan terakhir sebelum mulut teluk tertutup lumpur.
- `suar-terakhir`: catatan penjaga mercusuar yang menolak pindah ke Neon.

## 9. Integrasi dan uji issue #11

Urutan aman:

1. Setujui desain dan keputusan koleksi bonus.
2. Tambah satu entri `DISTRICTS` (`id: 'kabut'`, `genre: 'maritime'`, `register: 'harbor'`, bounds, tint, fog, fish multiplier untuk 8 id).
3. Tambah pool register `harbor` di `registers.ts`; Tinta mengisi kalimat.
4. Tambah `harbor.ts` + 5 prop; daftarkan di atlas dan `VARIANTS`; Palet mengambil screenshot siang/senja/hujan.
5. Tambah `buildHarbor()` di `map.ts`: basin, dek, jalan, rumah, mercusuar, papan, 4 lore; panggil setelah `buildGrove` agar scatter tidak menimpa.
6. Jalankan typecheck, build, smoke, `validasi-tapak.py` (perbarui snapshot), dan uji manual.
7. **Kriteria issue #11:** renderer, roll ikan, dan sistem dialog tidak berubah. Jika salah satunya terpaksa diubah, catat kebocoran abstraksi di issue #11; itu temuan yang lebih berharga daripada distriknya.

## 10. Risiko dan kriteria lulus

| Risiko | Mitigasi |
|---|---|
| Menambah 8 ikan mengubah hitungan 80 | Koleksi bonus terpisah; Legenda Lembah tetap 80 ikan inti |
| Kabut menutupi label/prompt | Opacity maks 0,35; tidak di atas jalan/dek; opsi kurangi kabut di pengaturan aksesibilitas |
| Zona jauh terasa sepi saat tiba | Lingkar Tambat 40–50 dtk, 7 POI, papan arah dari Rimbun dan Kampung Selatan |
| Bentrok dengan PR pemetaan lain | Zona divalidasi kosong di `6795e03`; cek ulang sebelum mulai |
| Waktu produksi membengkak | P2; kerjakan hanya setelah P0/P1 lulus dan Pixel setuju |

**Kriteria lulus bila suatu hari dirakit:**
- Pemain bisa masuk dari Rimbun selatan dan Kampung Selatan tanpa jalan buntu atau menembus air.
- Delapan ikan baru muncul di perairan Pelabuhan Kabut, tidak mengubah 80 ikan inti atau hadiah Legenda Lembah.
- Dialog memakai register `harbor`; tidak ada kalimat cyber/medieval yang bocor.
- Mercusuar terlihat dari Rimbun selatan dan berputar saat senja; kabut tidak menutupi prompt.
- Renderer, `rollSpecies`, dan modul dialog tidak berubah. Jika berubah, itu dicatat sebagai kebocoran di issue #11.
- Tidak ada regresi pada rute lama: Jembatan Bening ke Kampung Selatan tetap 34 dtk; Rimbun ke desa tetap normal.
