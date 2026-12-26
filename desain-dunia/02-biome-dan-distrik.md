# 02 · Biome dan Distrik Senja

**Status:** `[usulan]` v1.0 · basis `mancing-senja/senja@6795e03` · Bumi  
**Inti:** Senja punya tiga lapis rasa: lanskap alami (danau, tanjung, teluk, muara, sungai, rawa, grove), tiga distrik genre di tepi danau, dan dua kampung kecil yang hidup dari distrik di dekatnya.

## 1. Lima wilayah rasa

| Wilayah | Batas / anchor `[terukur]` | Janji rasa | Siluet 3 detik | Suara & suasana |
|---|---|---|---|---|
| **Kampung Danau** (pastoral hub) | Desa (92,22), kebun (86;38..44), pondok (64,34), dermaga (75,4) | Pulang ke rumah: orang, kebun, papan, aroma kayu basah | Sumur, warung, lentera jalan, atap rumah di sekitar alun-alun | Burung pagi, radio desa, gelas dan ember |
| **Benteng Lama** (medieval) | x 2..38, y 8..56; anchor (18,30) | Batu yang sudah lumutan, panji yang masih berdiri, sejarah yang tidak selesai | Menara gerbang dan tembok barat dari kejauhan; kapel tanpa atap di dalam | Angin di celah batu, lonceng, langkah di cobble |
| **Dermaga Neon** (cyber) | x 140..178, y 8..58; anchor (158,26) | Kota pelabuhan yang belum tidur; air hangat dari pipa; gang yang memantulkan warna | Enam blok dekat bertingkat berbeda, lima menara di kabut, papan neon di mulut gang | Dengung listrik, tetesan air, bass kota |
| **Rimbun Cahaya** (fantasi) | x 54..116, y 70..94; anchor (84,82) | Hutan yang menyimpan cahaya dan tidak menjelaskan diri | Lingkaran pohon bercahaya, tujuh rune, kolam roh ungu di tengah | Angin dedaunan, kristal berdenyut, pad panjang |
| **Pinggiran** (alam terbuka) | Tanjung, Teluk, Muara, Rawa, Sungai, hutan selatan/timur | Ruang bernapas di antara desa dan distrik | Air yang berubah warna dan bentuk tepi: batu, eceng, lumpur, kerikil | Ombak kecil, serangga, arus, ranting |

**Dua kampung kecil `[terukur]`:**

| Kampung | Posisi & waktu dari spawn | Isi sekarang | Karakter kerja `[usulan]` |
|---|---|---|---|
| **Pos Timur** | (228,44) · 66 dtk | 5 rumah, sumur, 2 kebun berpagar, 5 lentera, 5 pintu, Dara & Pak Darto | Kampung pekerja pelabuhan: pengangkut ikan, penjaga gudang, orang yang tahu jam pasang Neon. Papan nama di (224,53) dan budayakan papan arah, bukan warung kedua. |
| **Kampung Selatan** | (152,118) · 68 dtk | 6 rumah, sumur, 2 kebun berpagar, 5 lentera, 6 pintu, Maya & Raka | Kampung petani hulu: penjaga bendungan kecil, penyeberang jembatan, orang yang mendengar suara sungai. Papan nama di (154,126). |

Nama peran di atas adalah arahan ruang untuk Tinta, bukan dialog final.

## 2. Sepuluh perairan dan perannya di dunia

| # | Perairan | Jenis | Pusat / pijak | Waktu dari spawn `[terukur]` | Penanda dunia `[terukur]` | Tambahan `[usulan]` |
|---:|---|---|---|---:|---|---|
| 1 | **Dermaga Tua** | Danau | (75,4) | 1 dtk | Dermaga kayu 5×11 tile, 2 lentera, 4 tiang | 6 lentera tahap 2; peta |
| 2 | **Tanjung Batu** | Danau | (52,5) | 13 dtk | Semenanjung batu, boulder, 1 lentera | Mark peta + Batu Pandang (58,11) |
| 3 | **Teluk Eceng** | Danau | (116,18) | 21 dtk | Jetty kecil 2×6, eceng, lily, 1 lentera | Mark peta "Dermaga Kecil" |
| 4 | **Muara Sungai** | Danau / Sungai | (130,10) | 44 dtk | Mulut sungai, batu, reeds, tanpa dermaga | Patok Muara (132,14) + peta |
| 5 | **Sungai Bening** | Sungai | (233,106) | 90 dtk | Tebing barat, batu, reed; belum ada jalan | Jalur Bening, Titian Bening (P0) |
| 6 | **Rawa Teduh** | Rawa | (50,58) | 26 dtk | Rawa 20×14 tile, pohon mati, 1 lentera | Mark peta; Titian Rawa 3×2 (P1) |
| 7 | **Lubuk Dalam** | Danau dalam | (75,-2.5) | 1 dtk ke ujung dermaga | Tidak ada objek darat | Ikon pusaran di peta, bukan pin |
| 8 | **Parit Benteng Lama** | Distrik | di dalam benteng | 29 dtk | Parit mengelilingi utara-timur halaman | Mark peta; Lore parit sudah ada |
| 9 | **Dermaga Neon** | Distrik | sepanjang quay | 40 dtk | Promenade beton, 4 pipa outfall, 8 tiang papan | Mark peta; gang neon |
| 10 | **Kolam Rimbun Cahaya** | Distrik | (84,82) | 31 dtk | Kolam roh, 7 rune, pohon bercahaya, jamur, kristal, 6 catatan | Ambang Rimbun (P0); Akar Bawah (P1) |

**Aturan penataan perairan:**
- **Satu perairan, satu alasan datang.** Jangan menaruh dua perairan dengan peran sama dalam radius 25 tile tanpa pembeda visual dan mekanik.
- **Tepi air adalah panggung.** Area 6 tile dari pusat spot tidak boleh dipenuhi prop solid; minimal 8 tile bisa diinjak.
- **Lubuk Dalam tidak butuh pulau.** Ia adalah pengalaman cast jauh dari ujung dermaga; memindahkannya ke darat akan merusak ritme Dermaga Tua.
- **Distrik memakai perairan distrik, bukan spot baru.** Jangan menambah spot bernama baru tanpa persetujuan Gagas karena akan mengubah matriks habitat 86.

## 3. Mikro-biome pinggiran

| Mikro-biome | Lokasi | Ciri visual | Fungsi eksplorasi | Jangan |
|---|---|---|---|---|
| **Tanjung berbatu** | x 40..66, y 3..18 | Sand, boulder, reed, langit terbuka ke utara | Vista singkat, cast dalam dekat tepi | Menambah dermaga atau pagar |
| **Teluk eceng** | x 104..132, y 10..26 | Shallow lebar, lily, reed, jetty kecil | Cast cepat, temuan, pesanan ikan kecil | Menghilangkan eceng karena menghalangi cast |
| **Muara** | x 126..142, y 8..26 | Pertemuan River dan Shallow, batu, reeds | Titik transisi visual dari danau ke sungai | Menutup muara dengan dermaga |
| **Lembah sungai** | koridor x 190..272, y 70..146 | River diagonal, bebatuan, pohon jarang, jembatan di (195,72) | Rute panjang, pemandangan bergerak | Menambah jembatan kedua tanpa alasan |
| **Rawa Teduh** | x 38..68, y 46..66 | Swamp, deadtree, kabut rendah, air diam | Cast berisiko cover tinggi, suasana misterius | Menaruh lampu terang di tengah rawa |
| **Hutan selatan** | x 2..136, y 95..146 | Pohon rapat, bukaan acak, tanah jarang | Ruang cadangan, bukan tujuan wajib | Mengisi dengan 20 POI kecil tanpa rencana |
| **Sabuk timur** | x 178..278, y 24..128 | Rumput, pohon tersebar, pylon di barat, Sungai di tengah | Transisi Neon → Pos Timur → Sungai | Menutup koridor Sungai dengan bangunan |
| **Grove Rimbun** | x 54..116, y 70..94 | Grove, Spirit, spirittree, crystal, mushroom, rune | Tujuan visual, 6 lore, kolam roh | Mengubah warna atau memindahkan rune |

## 4. Tiga distrik genre

### 4.1 Benteng Lama · barat

- **Batas:** x 2..38, y 8..56 · **anchor:** (18,30) · **feather:** 7 tile · **tint** dingin `[0.93, 0.92, 1.02]` · **fog** `[0.52, 0.53, 0.62]` · **strength** 0,46 `[terukur]`.
- **Isi sekarang:** aula benteng (pintu 20,35), gerbang, tembok selatan-barat, tiga menara, parit utara-timur, kandang kuda (9.5,31.9), kapel runtuh (27.5,32.9), tangga tembok, sumur, kayu bakar, gerobak, 6 catatan, 3 warga (Gerald, Bunda Maret, Darun).
- **Tiga momen ruang:**
  1. **Datang dari jalan poros timur:** tembok dan gerbang muncul dari balik pohon; cobble menggantikan rumput; suara berubah jadi batu.
  2. **Masuk halaman:** kapel di kanan, kandang di kiri, aula di tengah. Pemain membaca tiga fungsi dalam satu layar.
  3. **Keliling parit:** catatan `parit` di barat laut, `menara` di timur, `gerbang` di mulut selatan. Parit adalah perairan distrik.
- **Aturan khusus:** jangan menaruh prop solid di garis jalan Gerald (`keepY+6`) dan Bunda Maret (`keepY-3`); jangan menutup pintu aula (20,35); jangan menggeser rune/lore yang sudah ada.
- **P1:** Aula Bawah Benteng masuk lewat pintu aula, keluar pintas di halaman (16,36).

### 4.2 Dermaga Neon · timur

- **Batas:** x 140..178, y 8..58 · **anchor:** (158,26) · **feather:** 7 · **tint** `[0.80, 0.86, 1.0]` · **fog** `[0.10, 0.20, 0.34]` · **strength** 0,68 · **nightFloor** 0,34 `[terukur]`.
- **Isi sekarang:** enam blok dekat (tinggi 3–4 tile, baseTy 43–46), lima farblock, 6 pintu toko (`blok-141`, `blok-148`, `blok-153`, `blok-161`, `blok-168`, `blok-174`), 5 papan gang, 11 genangan, 4 pipa outfall, 2 antena, crates/barrels, 6 catatan, 3 warga (Vex, Noor, Kiran).
- **Tiga momen ruang:**
  1. **Masuk dari barat lewat jalan poros:** deretan papan neon dan blok bertingkat muncul sebelum pemain menyentuh beton.
  2. **Promenade:** jetty beton di utara, gang-gang di antara blok. Di sini pemancingan distrik terjadi.
  3. **Gang belakang:** papan neon rendah dan genangan; jalur orientasi dari jalan masuk ke promenade. P1 Jalur Inspeksi Neon menembus `blok-153` dan keluar di (155,40).
- **Aturan khusus:** gang harus tetap 2–3 tile bersih; jangan menaruh blok baru di celah gang; jangan memindahkan papan gang; jangan menaruh lampion desa di sini karena warna Neon adalah satu-satunya sumber cahaya.
- **Peta:** mark "9 Dermaga Neon" dan label kecil "Gang Neon" di (159,43).

### 4.3 Rimbun Cahaya · selatan

- **Batas:** x 54..116, y 70..94 · **anchor:** (84,82) · **feather:** 8 · **tint** `[0.80, 0.78, 1.02]` · **fog** `[0.28, 0.22, 0.44]` · **strength** 0,62 · **nightFloor** 0,22 `[terukur]`.
- **Isi sekarang:** grove elips ±63×25 tile, kolam roh elips ±19×11 tile, 7 rune, 6 spirittree terlihat, 7 tablet/plaque/notice lore (6 dari Rimbun), 3 warga (Ambu, Siul, Ki Lengan).
- **Tiga momen ruang:**
  1. **Datang dari utara:** jalur spur berakhir di (81,68). **P0 Ambang Rimbun** (2 rune + 1 lentera) memberi ambang sebelum lumut ungu.
  2. **Menyusuri lingkar kolam:** tujuh rune mengelilingi Spirit; pohon dan kristal membuat siluet berbeda dari hutan lain.
  3. **Tepi selatan:** gerbang akar P1 di (84,94), menghadap zona cadangan Pelabuhan Kabut.
- **Aturan khusus:** pusat kolam (84,82) tetap air; jangan menaruh papan atau jalan tembus di atas Spirit; rune dan 6 catatan tidak digeser; jangan menambah pohon solid di antara rune dan tepi kolam.

### 4.4 Transisi antarwilayah

| Perbatasan | Perubahan yang sudah ada | Tambahan yang diusulkan |
|---|---|---|
| Desa → Benteng | Rumput → cobble, pagar hutan, milestone (32,42), Pos Jaga (44,41) | Cukup; jangan tambah gerbang baru |
| Desa/Kebun → Neon | Tiang listrik 7 buah, jalan poros, blok mulai x=140 | Mark "Garis Tiang Mati" di peta |
| Kebun → Rimbun | Jalur spur menyempit, pohon mulai rapat, warna tanah tetap | Ambang Rimbun (2 rune + lentera) di (81,68) |
| Neon → timur | Jalan tanah dari concrete ke rumput, Pos Timur (228,44) | Papan Pos Timur di (224,53) |
| Jembatan → selatan | Jembatan kayu 9×2, lalu jalur ke Kampung Selatan | Papan di mulut Jalur Bening + Papan Kampung Selatan |
| Rimbun → zona P2 | Belum ada | Jalur utara dari (84,95) ke gerbang kabut (60,103), hanya setelah P2 disetujui |

## 5. Musim, cuaca, dan waktu

Empat musim di game adalah **Semi, Panas, Gugur, Dingin**, masing-masing 7 hari `[terukur]`. Desain dunia tidak menambah musim baru; ia hanya memakai perubahan yang sudah ada.

| Musim / kondisi | Apa yang berubah di dunia | Rute yang terasa paling pas | Catatan desain |
|---|---|---|---|
| **Semi** | Daun muda, kelopak beterbangan, air dingin, ikan naik ke permukaan | Rute Hari Pertama, Rute Barat | Waktu terbaik untuk first impression; pastikan Ambang Rimbun terlihat dari jauh |
| **Panas** | Daun lebih gelap, haze, ikan turun ke dalam | Rute Tiga Rasa, Lubuk Dalam, Tanjung | Sediakan naungan visual di Pos Jaga dan gang Neon; jangan tambah mekanik panas |
| **Gugur** | Daun amber/oranye, langit bersih, ikan aktif | Rute Sungai-Selatan, Rute Barat | Musim paling "foto"; papan dan lampion hangat paling menonjol |
| **Dingin** | Salju/mist, ikan turun, pakaian warga tebal | Rute Timur (Neon tetap terang), Aula Bawah | Ruang eksplorasi dalam cocok untuk sesi Dingin; jangan menutup jalan dengan salju |
| **Hujan** | Rumput, tanah, dan atap basah; ikan lebih aktif; sungai lebih deras | Berteduh di Pondok, Aula, toko Neon, lalu lanjut | Titik teduh alami: Pondok (64,34), Aula (20,35), 6 toko Neon |
| **Senja (0,66–0,86 hari)** | Langit oranye, lentera menyala, jendela Neon paling hidup | Rute Malam Lampion, Rute Tiga Rasa | Jendela 4 menit; jangan taruh puzzle panjang di jendela ini |

**Aturan musim:** perubahan musim tidak boleh membuat satu POI hilang, satu jalan tertutup, atau satu ikan jadi mustahil. Musim mengubah suasana dan peluang, bukan akses.

## 6. Batas biome

- **Tidak ada biome baru di 1.0.** Semua usulan P0/P1 memakai tile dan genre yang sudah ada.
- **Palet tetap 78 warna.** Untuk P2 Pelabuhan Kabut, palet yang ada sudah cukup: Wood, Stone, Water, Mist, Lantern, Amber.
- **Tidak menambah spesies, multiplier, atau musim** tanpa Gagas. Daftar 8 ikan Pelabuhan Kabut di `08` adalah nama kerja untuk diputuskan, bukan angka final.
- **Suara dan teks final milik Nada dan Tinta.** Kolom suara dan register di dokumen ini hanya arah ruang.
