# 03 · Katalog POI dan Rute Eksplorasi

**Status:** `[usulan]` v1.0 · basis `mancing-senja/senja@6795e03` · Bumi  
**Inti:** Tambahkan sedikit tempat yang layak dituju, lalu sambungkan dengan rute yang bisa dipahami tanpa bertanya. Dari 36 POI di katalog, 21 sudah ada dan 15 diusulkan. Semua koordinat usulan lulus validasi tapak terhadap peta `6795e03`.

![Peta usulan dunia Senja](peta/senja-peta-usulan.png)

## 1. Ringkasan katalog

| Kelompok | Jumlah | Status | Berkas lengkap |
|---|---:|---|---|
| POI ada (anchor, perairan, kampung, tengaran, lore) | 21 | `[terukur]` ada di `6795e03` | `tabel/katalog-poi.csv` |
| Usulan **P0** (tanpa mekanik baru) | 6 | `[usulan]` | di bawah |
| Usulan **P1** (dekor Pemulihan Lembah + ruang eksplorasi + Titian Rawa) | 8 | `[usulan]` | di bawah |
| Usulan **P2** (Pelabuhan Kabut) | 1 | `[usulan]` | `08-distrik-kelima-pelabuhan-kabut.md` |
| **Total** | **36** | | |

**Prioritas P0 dipilih dengan satu pertanyaan:** apakah tanpa ini pemain bisa melewatkan atau tidak menemukan konten yang sudah jadi? Jika ya, P0. Jika hanya menambah kenyamanan atau cerita, P1.

## 2. Usulan P0 · wajib untuk dunia 1.0

### P0-1 · Ambang Rimbun `(81,69)`
- **Apa:** dua rune di `(79,69)` dan `(83,69)`, satu lentera di `(82,68)`, menghadap ujung jalur spur `(81,68)`.
- **Kenapa:** jalur dari kebun berhenti di rumput sebelum batas grove. Tanpa ambang, Rimbun terasa seperti kebetulan menemukan kolam ungu.
- **Aset:** `rune` ×2, `lantern` ×1, semuanya sudah ada. Tidak ada collision baru.
- **Validasi:** 3 tile lulus; tidak ada prop, pintu, plot, atau lore yang tertimpa.
- **Pemilik:** Dika/Palet.

### P0-2 · Jalur Bening
- **Apa:** jalan tanah 2 tile dari mulut selatan Jembatan Bening ke tebing barat Sungai Bening.
- **Waypoint:** `(193,75) → (196,79) → (200,83) → (204,87) → (208,91) → (212,94) → (216,98) → (220,101) → (224,103) → (227,105) → (229,106) → (231,106)`.
- **Kenapa:** Sungai Bening 90 dtk dari spawn dan saat ini tidak punya jalan yang terlihat. Pemain harus menebak lewat rumput.
- **Kejujuran angka:** Jalur ini **tidak memangkas waktu** (rute liar 88 dtk, lewat jalur 90 dtk). Nilainya adalah keterbacaan: pemain melihat arah, batu, dan tujuan. Tambahan 1–2 dtk berasal dari tikungan agar tetap di barat sungai.
- **Abaikan:** 3 batu dekor non-solid ada di jalur `(196,79)`, `(205,88)`, `(228,105)`. Validator memberi peringatan; geser batu atau biarkan di tepi jalur.
- **Pemilik:** Dika/Pixel. Fungsi `carvePath` yang ada cukup; tidak perlu tile baru.

### P0-3 · Titian Bening `(231,106)`
- **Apa:** dek 2×2 tile di tebing barat: ganti `(232,106)`, `(233,106)`, `(232,107)`, `(233,107)` menjadi `Tile.Dock`; papan di `(226,102)`; lentera di `(228,104)`; dua `dockpost` di atas tile Dock.
- **Kenapa:** titik akhir Jalur Bening butuh pijakan yang terasa disengaja. Pusat spot Sungai Bening `(233,106)` sekarang tepat di tepi dek.
- **Tidak mengubah:** radius 200 px, tabel `sungai`, multiplier, atau musim. Hanya 3 tile River + 1 tile Sand yang berubah fungsi menjadi dek.
- **Pemilik:** Dika/Palet/Tinta untuk teks papan.

### P0-4 · Papan Pos Timur `(224,53)`
- **Apa:** satu `notice` atau `sign` non-lore di mulut Pos Timur.
- **Teks kerja:** "POS TIMUR · kembali ke Neon lewat jalan ini · desa lebih jauh ke barat". Tinta yang memutuskan bunyi akhir.
- **Kenapa:** Pos Timur punya 5 rumah, 2 kebun, dan 2 warga, tetapi tidak punya nama di dunia. Papan membedakannya dari deretan rumah acak.
- **Pemilik:** Dika/Tinta.

### P0-5 · Papan Kampung Selatan `(154,126)`
- **Apa:** satu `notice` atau `sign` non-lore di mulut Kampung Selatan.
- **Teks kerja:** "KAMPUNG SELATAN · jembatan di utara · Rimbun lewat barat". Nama final Tinta.
- **Kenapa:** sama seperti Pos Timur; kampung ini adalah simpul rute selatan dan perlu nama.
- **Pemilik:** Dika/Tinta.

### P0-6 · Patok Muara `(132,14)`
- **Apa:** satu patok/`sign` rendah di tepi pasir Muara.
- **Kenapa:** Muara adalah gerbang timur laut dari danau ke sungai. Patok kecil mengikat visual ke perairan yang sudah ada.
- **Catatan:** jika anggaran seni ketat, cukup pin peta "Muara Sungai" tanpa prop. P0 tidak gagal tanpa patok ini.
- **Pemilik:** Dika/Tinta.

### Ringkasan P0 dan kriteria lulus

| Id | Tambahan | Tile | Jenis | Lulus jika |
|---|---|---|---|---|
| P0-1 | Ambang Rimbun | 79,69 · 83,69 · 82,68 | prop | 3 prop tampil, tidak menghalangi jalur spur, pemain melihatnya sebelum grove |
| P0-2 | Jalur Bening | 12 waypoint | jalur | Semua tile jalur bisa diinjak; 2 tile lebar; tidak menyeberang air; tersambung ke Titian Bening |
| P0-3 | Titian Bening | 232..233,106..107 | tile + prop | 4 tile Dock; papan & lentera tampil; cast dari dek mengenai spot `sungai` |
| P0-4 | Papan Pos Timur | 224,53 | prop | Papan tampil dan terbaca; tidak menutup jalan |
| P0-5 | Papan Kampung Selatan | 154,126 | prop | Papan tampil dan terbaca; tidak menutup jalan |
| P0-6 | Patok Muara | 132,14 | prop | Patok tampil; tidak menghalangi cast ke `(130,10)` |

## 3. Usulan P1 · dekor Pemulihan Lembah, Titian Rawa, ruang eksplorasi

### 3.1 Empat petak baru untuk tahap 3 `Kebun Berbunga`

Ini jawaban langsung untuk ketergantungan "Bumi (posisi 4 petak + dekor)" di paket Gagas.

| Indeks | Tile kiri | Tile kanan | Baris | Catatan |
|---:|---|---|---|---|
| 12 | (86,44) | (87,44) | y=44 | Mengganti rumput |
| 13 | (88,44) | (89,44) | y=44 | Mengganti tanah |
| 14 | (90,44) | (91,44) | y=44 | Mengganti tanah |
| 15 | (92,44) | (93,44) | y=44 | Mengganti tanah |

- **Penting:** awal `carvePath` dari kebun ke Jembatan Bening saat ini di `(PLOT_TX*16+60, (PLOT_TY+6)*16)` = sekitar `(89,44)`. Saat tahap 3 aktif, pindahkan titik awal ke `(95,45)` agar Jalur Jembatan lahir di kanan baris petak baru. Tanpa pemindahan ini, Jalur Jembatan akan memotong petak 12–15.
- **Dekor baris baru:** papan kecil `(84,45)`, lentera `(94,45)`, rumpun bunga `(84,46)`, `(91,46)`, `(95,46)`.
- **Dekor alun-alun (tahap 3):** tujuh rumpun bunga di `(84,28)`, `(85,30)`, `(89,30)`, `(95,30)`, `(99,30)`, `(90,33)`, `(95,33)`. Semua non-solid, 3–5 prop `flower` per titik.
- **Tahap 2 `Dermaga Terang`:** enam lentera gantung di tiang `dockpost` yang sudah ada: `(73,3)`, `(77,3)`, `(74,8)`, `(76,8)`, `(74,12)`, `(76,12)`. Jangan menaruh tile solid di dek; perluas radius cahaya.
- **Tahap 4 `Lembah Pulih`:** empat tiang lampion di `(86,31)`, `(90,32)`, `(95,32)`, `(98,31)`. Tinggi di atas kepala, non-solid, cahaya hangat; saat Malam Lampion ditambah partikel.
- Semua 26 baris ada di `tabel/dekor-pemulihan-lembah.csv`.

### 3.2 Titian Rawa `(50,53)`

- **Apa:** dek 3×2 tile di tepi utara Rawa Teduh: ganti `(49..51, 54..55)` dari `Swamp` menjadi `Dock`; dua `dockpost` di `(49,54)` dan `(51,55)`.
- **Kenapa:** memberi pijakan cast yang menghadap pohon mati dan lentera rawa `(52,55)`; memperkuat tema rawa tanpa mengubah mekanik.
- **Tidak mengubah:** pusat spot `(49.75,58)`, radius 210 px, atau multiplier.
- **Pemilik:** Dika/Palet.

### 3.3 Tiga ruang eksplorasi santai

| Id | Nama | Masuk | Pintas | Hadiah | Durasi |
|---|---|---|---|---|---:|
| A | Aula Bawah Benteng | pintu Aula `(20,35)` | halaman `(16,36)` | 2 catatan + lonceng lembut | 3–5 mnt |
| B | Jalur Inspeksi Neon | pintu `blok-153` `(155,44)` | promenade `(155,40)` | 1 catatan + vista genangan | 3–5 mnt |
| C | Akar Bawah Rimbun | gerbang akar `(84,94)` | kembali ke gerbang | 1 catatan + vista kolam | 3–5 mnt |

Detail ruang, teka-teki, state, dan kriteria lulus ada di `04-ruang-eksplorasi-dan-interior.md`.

### 3.4 Relokasi dua catatan `[putusan]`

Dua penanda lore sekarang berada di desa padahal teksnya menyebut dermaga dan rawa. Teks tidak perlu diubah:

| Lore | Sekarang | Usulan | Alasan | Status tapak |
|---|---|---|---|---|
| `dermaga` ("Tiang Dermaga") | `(96,26)` dekat warung/papan desa | `(73,16)` di mulut kiri Dermaga Tua | Teks: "Dipaku di tiang dermaga" | Tile tanah, kosong, tidak menutup jalur 4 tile |
| `rawa-tanda` ("Batu Peringatan Rawa") | `(98,19)` di desa | `(41,59)` di tepi barat Rawa Teduh | Teks: "Batu ini ditaruh menghadap rawa" | Tile tanah, kosong, menghadap rawa |

Pemilik keputusan: Tinta dan Dika. Jika disetujui, koordinat baru tidak menabrak lore, pintu, plot, atau prop yang ada.

### 3.5 Dekor yang tidak termasuk paket

- Tidak ada patung baru, tiang bendera baru, atau bangunan baru di desa. Desa sudah padat dan perubahan visualnya cukup lewat Pemulihan Lembah.
- Tidak ada papan komunitas atau warung kedua di outpost.
- Tidak ada lampion permanen di Rimbun atau Benteng; lampion adalah bahasa desa.

## 4. Rute eksplorasi

Waktu di bawah adalah **jalan kaki BFS 4-arah** pada grid tile `6795e03`, dari tile spawn `(75,6)`. Belum termasuk collision halus, NPC, atau berhenti melihat.

| Id | Nama | Prioritas | Urutan | Jalan kaki `[terukur]` | Target sesi |
|---|---|---|---:|---:|---:|
| `rute-hari-pertama` | Rute Hari Pertama | P0 | Dermaga Tua → Desa → Kebun → Dermaga Tua | 40 dtk (0,66 mnt) | 8 mnt |
| `rute-barat` | Barat: Batu, Rawa, Rimbun | P0 | Dermaga → Tanjung → Batu Pandang → Rawa → Rimbun → Desa | 87 dtk (1,46 mnt) | 14 mnt |
| `rute-timur` | Timur: Teluk, Muara, Neon, Pos Timur | P0 | Desa → Teluk → Muara → Neon → Pos Timur → Neon → Desa | 137 dtk (2,28 mnt) | 18 mnt |
| `rute-tiga-rasa` | Tiga Rasa | P0 | Desa → Benteng → Rimbun → Neon → Desa | 145 dtk (2,42 mnt) | 20 mnt |
| `rute-sungai-selatan` | Sungai-Selatan | P0 (dengan Jalur Bening) | Kebun → Jembatan → Titian Bening → Kampung Selatan → Rimbun → Desa | 167 dtk (2,79 mnt) | 18 mnt |
| `rute-pos-timur` | Pos Timur | P0 | Dermaga → Desa → Neon → Pos Timur | 70 dtk (1,17 mnt) | 10 mnt |
| `rute-malam-lampion` | Malam Lampion | P1 | Desa → Dermaga → Tanjung | 26 dtk (0,43 mnt) | 4 mnt |
| `rute-lima-rasa` | Lima Rasa (P2) | P2 | Rimbun → Pelabuhan Kabut → Kampung Selatan → Rimbun | 90 dtk (1,51 mnt) | 20 mnt |

### 4.1 Rute Hari Pertama · 8 menit
- **Pemicu:** spawn di Dermaga Tua, Panduan Hari Pertama Gagas.
- **Alur:** lempar pertama di dermaga (1 dtk) → jalan ke desa (12 dtk) untuk papan dan warung → kebun (8 dtk) untuk bibit, tanam, siram, satu catatan `ladang`/`papan-bagi-hasil` → kembali ke dermaga (20 dtk) atau lanjut ke Tanjung (6 dtk).
- **Kenapa begini:** pemain tidak perlu tahu seluruh peta di sesi pertama. Cukup tiga tempat yang saling terlihat: dermaga, desa, kebun.

### 4.2 Rute Barat · 14 menit
- **Alur:** Dermaga → Tanjung (14 dtk) → Batu Pandang (4 dtk, hanya melihat) → Rawa (18 dtk) → Rimbun (25 dtk) → Desa (26 dtk).
- **Fungsi:** rute "pemanasan" yang mengenalkan tiga rasa air: berbatu, gelap, bercahaya.
- **Berhenti aman:** Tanjung (cast dalam, abrasi), Rawa (cover tinggi), Rimbun (perairan distrik).
- **Jika waktu habis:** potong di Rawa, kembali ke desa lewat Pos Jaga atau jalur pondok.

### 4.3 Rute Timur · 18 menit
- **Alur:** Desa → Teluk (10 dtk) → Muara (24 dtk) → Neon (15 dtk) → Pos Timur (29 dtk) → kembali ke Neon (29 dtk) → Desa (29 dtk).
- **Fungsi:** memperlihatkan perubahan besar dari air dangkal ke kota. Pos Timur selalu out-and-back karena hanya punya satu jalan masuk dari barat.
- **P0 yang terasa:** papan Pos Timur, pin peta, dan mark Sungai Bening.
- **Jika waktu habis:** potong Pos Timur, kembali dari Neon.

### 4.4 Rute Tiga Rasa · 20 menit (satu hari penuh)
- **Alur:** Desa → Benteng (29 dtk) → Rimbun (42 dtk) → Neon (46 dtk) → Desa (29 dtk).
- **Fungsi:** rute "Satu Danau, Empat Rasa" versi distrik. Cukup 1–2 catatan dan 1–2 cast di tiap perairan distrik.
- **Sisa waktu:** 17,6 menit untuk mancing, baca, ngobrol. Cocok untuk sesi yang mengejar tahap Pemulihan Lembah.
- **Urutan alternatif:** Desa → Neon → Rimbun → Benteng → Desa; waktunya mirip karena semua lewat jalan poros dan persimpangan kebun.

### 4.5 Rute Sungai-Selatan · 18 menit (butuh P0 Jalur Bening)
- **Alur:** Kebun → Jembatan Bening (46 dtk) → Titian Bening (25 dtk) → Sungai Bening → Kampung Selatan (34 dtk) → Rimbun (37 dtk) → Desa (26 dtk).
- **Fungsi:** rute terpanjang; hadiahnya perairan paling jauh dan dua kampung.
- **Catatan jujur:** Jalur Bening tidak mempercepat (167 dtk vs 165 dtk liar). Ia membuat rute bisa diikuti pemain baru tanpa bertanya.
- **Jika waktu habis:** dari Titian Bening kembali ke jembatan lalu desa; dari Kampung Selatan langsung ke Rimbun.

### 4.6 Rute Malam Lampion · jendela 4 menit
- **Alur:** alun-alun desa (lampion, papan) → Dermaga Tua (12 dtk) → Tanjung (14 dtk).
- **Fungsi:** memanfaatkan bonus `ikanlentera` di semua perairan dan hadiah pesanan 1,5×. Jika tahap 4 `Lembah Pulih` aktif, Pesta Raya membuat semua ikan bernilai ≥90 lebih sering; arahkan ke Tanjung/Lubuk.
- **Catatan:** jalan kaki hanya 26 dtk; sisa jendela untuk 2–3 lemparan di tiap titik.

### 4.7 Rute Pos Timur · 10 menit
- **Alur:** Dermaga → Desa (12 dtk) → Neon (29 dtk) → Pos Timur (29 dtk).
- **Fungsi:** perkenalan kampung pekerja pelabuhan saat lentera mulai menyala. Cukup 2 warga + 1 kebun berpagar.

### 4.8 Rute Lima Rasa (P2)
- **Alur:** Rimbun → Pelabuhan Kabut (20,5 dtk) → Kampung Selatan (33,4 dtk) → Rimbun (36,5 dtk).
- **Status:** hanya ada setelah Pelabuhan Kabut dirakit. Jangan dihitung sebagai syarat selesai 1.0.

## 5. Kriteria lulus rute

- Setiap langkah rute memakai anchor darat yang bisa diinjak; tidak ada rute yang bergantung pada tile air.
- Rute P0 punya total jalan kaki ≤ 3 menit dan ≤ 15% durasi target sesi terpanjang. Saat ini rute terpanjang 2,79 menit dari target 18 menit (15,5%) `[terukur]`.
- Setelah Jalur Bening dan papan P0 dirakit, pemain baru bisa menyelesaikan Rute Sungai-Selatan dan Rute Timur tanpa bertanya arah (uji Sari, minimal 4 dari 5 pemain baru).
- Tidak ada rute yang mewajibkan satu jenis umpan, satu joran, atau satu musim.
- Semua rute bisa dipotong di tengah dan tetap punya jalan pulang yang jelas ke desa.

## 6. Brief lore dan nama untuk Tinta

Tabel lengkap ada di `tabel/brief-lore-dan-nama.csv`. Ringkasnya:

| Calon id | Tempat | Ide, bukan teks final |
|---|---|---|
| `pos-jaga` | Pos Jaga Terbengkalai (44,41) | Siapa yang terakhir menyalakan api di pos yang sudah tidak dipakai? |
| `peta-air-lama` | Aula Bawah Benteng, Balai Peta | Peta parit sebelum air naik; satu ruas yang sekarang hilang |
| `catatan-garam` | Aula Bawah Benteng, Gudang Garam | Muatan garam yang dicatat dua kali dengan angka berbeda |
| `catatan-pemelihara` | Jalur Inspeksi Neon, Muka Air | Pompa yang berhenti sendiri dan pesan agar tidak diperbaiki |
| `batu-akar` | Akar Bawah Rimbun, Kolam Bawah | Akar yang menahan air di bawah, bertentangan dengan `kolam-catatan` |
| `pos-timur` | Papan Pos Timur (opsional) | Catatan pengangkut ikan tentang jam pasang Neon yang bergeser |

Semua teks final, nama tempat, dan dialog adalah milik Tinta.
