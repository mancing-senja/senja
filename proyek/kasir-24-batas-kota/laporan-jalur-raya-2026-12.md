# Laporan Penerapan Peta Jalur Raya di Kasir 24: Batas Kota

Tanggal: 29 Desember 2026, diperbarui 30 Desember 2026 (Atlas Transit dari kode pemilik + Tambah/Hapus Jalur di Edit Jalur)
Proyek: Kasir 24: Batas Kota
Rancangan: [`peta-jalur-raya.md`](peta-jalur-raya.md)

## Ringkasan

Layar **Jalur Raya** di Kasir 24: Batas Kota sekarang menjalankan aplikasi **Atlas Transit milik pemilik** di dalam game, sesuai HTML dan gambar peta yang dikirim. Di belakangnya, mode kisah 7 jalur, 18 stasiun, 6 babak, 18 kisah warga, 19 karakter Koleksi 100, tiket, simpanan `bk.raya.v1`, dan ending **Penjaga Jalur Raya** tetap utuh.

- **Peta:** gambar peta Jabodetabek 1:1 milik pemilik (Gemini, 2688 x 1512) ditanam sebagai `site/map-raya-atlas.webp` 2400 x 1350 (855.542 byte) untuk web, lalu jadi data URI di build tunggal offline.
- **Aplikasi:** `site/raya-transit.html` memuat HTML, CSS, dan JavaScript Atlas Transit pemilik hampir apa adanya: 10 item legenda (9 lin rel + jalan tol), 42 stasiun, 51 kendaraan, panel kiri (Jump Lokasi, 8 layer, Misi Komuter Dijkstra, skor/streak/armada, Peta Dasar & Kalibrasi), toolbar kanan atas (jam, Auto, Pause, 1x/2x/4x, Armada, Garis, Suara, zoom, PNG), popover lompat waktu, legenda bawah kanan, HUD bawah, modal Armada 10 kartu, Edit Jalur, dan ekspor PNG.
- **Jembatan ke Kasir 24:** tombol **← Kasir 24** (atau Escape) menutup Atlas dan kembali ke judul. Tombol **Kisah Warga** membuka layar kisah 18 stasiun. Chip **← Atlas** di layar kisah mengembalikan ke Atlas.
- **HP:** di layar sempit panel kiri dan legenda mulai terlipat, toolbar jadi dua baris, peta langsung zoom 2x, dan ikon ← ada di header. Semua tombol tetap bisa disentuh.
- **Offline:** build tunggal 2.302.597 byte memuat seluruh game, frame Atlas, gambar peta, dan atlas karakter tanpa satu pun permintaan jaringan.

## Kenapa direvisi 30 Desember 2026

Rilis 29 Desember sempat mengadaptasi gaya Atlas ke peta fiksi Batas Kota Raya 960 x 540. Pemilik melihat hasil itu dan menegaskan bahwa tampilannya berbeda dari kodenya. Pixel lalu memasang kode Atlas Transit pemilik langsung sebagai layar peta, bukan menirunya lagi.

Yang dipertahankan dari kode pemilik:

- Seluruh data kalibrasi: 10 legenda, 13 track rel, 6 jalan tol, 42 stasiun, rute laut, rute udara, 8 titik Jump Lokasi, dan koordinat UV di kanvas 16:9.
- Seluruh sprite matriks piksel: KRL, KA Bandara, MRT, LRT, Whoosh, Ekspres Misi, mobil, bus, truk, kapal kargo, feri, pesawat.
- Seluruh tata letak dan warna panel kaca gelap, legenda, modal Armada, toast, jam, misi Dijkstra, Edit Jalur, dan ekspor PNG.
- Gambar peta Gemini milik pemilik sebagai peta dasar.

Tambahan dari Pixel hanya yang dibutuhkan agar aplikasi itu hidup di dalam Kasir 24:

- `site/js/raya-transit-host.js`: overlay layar penuh berisi iframe, menjeda simulasi game utama dan loop Atlas saat tersembunyi, meneruskan tombol kembali dan Kisah Warga.
- Tombol panel **← Kasir 24** dan **Kisah Warga**, plus chip **← Atlas** di layar kisah.
- Tata letak HP: panel dan legenda terlipat di awal, toolbar dua baris, zoom awal 2x, tombol kembali pindah ke header saat panel terlipat.
- Escape menutup modal/popover lalu kembali ke Kasir 24; hook `window.__atlasDebug` untuk uji otomatis.

## Tambahan 30 Desember 2026: Tambah Jalur dan Hapus Jalur di Edit Jalur

Pemilik meminta fitur tambah jalur dan hapus jalur di dalam mode Edit Jalur. Keduanya sekarang ada di panel kiri, di bawah tombol Salin JSON, dan hanya tampil saat Edit Jalur aktif.

- **Jalur yang dipilih:** dropdown berisi 13 rel dan 6 jalan tol. Bisa juga memilih dengan mengklik garis atau titik di peta. Jalur terpilih disorot kuning dengan titik lebih besar; jalur lain tetap biru muda.
- **Jenis jalur baru:** Rel KRL Komuter, Rel MRT, Rel LRT, Rel Whoosh, atau Jalan Tol.
- **+ Tambah Jalur:** membuat jalur baru dengan 5 titik di sekitar tengah layar saat ini, otomatis memilihnya, dan menambahkan:
  - rel: track baru di TRACKS, entri legenda baru, warna bergiliran dari 8 palet, 1 kereta sesuai jenis (KRL memakai warna jalur baru), dan kendaraan di peta;
  - tol: jalan tol baru di TOLL_ROADS dengan 3 kendaraan (mobil, bus, truk) dan hitungan legenda Jalan Tol ikut naik.
  Jalur baru langsung bisa digeser titiknya, ditampilkan di legenda, dan diekspor lewat Salin JSON Jalur & Tol.
- **Hapus Jalur:** menghapus jalur terpilih beserta kendaraannya dan entri legendanya. Klik pertama mengubah tombol menjadi **Yakin hapus? Klik lagi** (berlaku 5 detik); klik kedua menghapus. Mengganti pilihan jalur membatalkan konfirmasi. Setelah dihapus, pilihan turun ke jalur pertama yang tersisa.
- **Hapus rel asli juga bekerja:** misalnya KRL Lin Bogor terhapus dari peta, legenda, dan 3 keretanya. Hitungan rel, tol, legenda, dan armada diperbarui seketika.
- **Salin JSON Jalur & Tol:** sekarang menyertakan nama, grup, jenis, warna, jumlah gerbong/kendaraan, kecepatan, dan titik untuk tiap rel dan tol, jadi jalur baru ikut terekam.
- **HP:** kotak editor muat di panel 390 px, tombol + Tambah Jalur dan Hapus Jalur bisa disentuh, dan legenda mengikuti perubahan.
- **Batas:** perubahan hanya berlaku di sesi peta saat ini dan belum disimpan otomatis; muat ulang mengembalikan 10 lin awal. Gunakan Salin JSON untuk menyimpan hasil editan.

## Isi Atlas Transit (sesuai kode pemilik)

- **Peta dasar:** ilustrasi 16:9 lengkap dengan Teluk Jakarta, Sawah, Gunung Salak, Gunung Gede Pangrango, jaringan tol, rel, sungai, dan label wilayah.
- **10 item legenda:** KRL Lin Bogor, KRL Lin Cikarang, KRL Lin Rangkasbitung, KRL Lin Tangerang, KRL Lin Tanjung Priok, KA Bandara Soetta, MRT Jakarta, LRT Jabodebek, Whoosh Kereta Cepat, Jalan Tol / Expressway. Hitungan kendaraan tampil di tiap baris.
- **Filter legenda:** Semua, Rel Saja, Tol Saja, plus klik per baris dan collapse.
- **Jump Lokasi:** Full Jabodetabek, Jakarta & Monas, Bandara Soetta, Tanjung Priok, Halim & Whoosh, Bekasi-Cikarang, Depok-Bogor, Tangerang-Parung. Kamera meluncur halus ke koordinat dan zoom tujuan.
- **Layer Game:** Garis Rel/Tol, Kereta Pixel, Mobil/Bus Tol, Kapal Laut, Pesawat CGK/HLP, Titik Stasiun, Label Stasiun, Awan & Cahaya.
- **Misi Komuter (Dijkstra):** pilih Stasiun Asal dan Tujuan, Hitung Rute, Kirim Ekspres, Misi Baru, Reset Rute; skor, streak, dan jumlah armada diperbarui.
- **Jam game:** format `SEN · H1 · 08:15 · Pagi Rush`, berjalan otomatis 4 menit game per detik; tombol Auto, Pause, 1x/2x/4x; popover lompat ke 05:30 Subuh, 08:00 Pagi, 13:00 Siang, 17:30 Senja, 21:30 Malam, dan Auto waktu ON/OFF.
- **Tampilan garis dan suara:** Garis Halus/Tegas/Off, Suara On/Off.
- **Kamera:** tombol −/+, roda mouse di titik kursor, seret peta, klik armada untuk follow, tombol Lepas.
- **Armada:** modal 10 kartu pratinjau 4x sampai 5x dengan tab suasana Siang/Senja/Malam; jendela, lampu depan/belakang, dan pantograf menyala sesuai suasana.
- **Edit Jalur:** Pilih Gambar (atau drag & drop), lalu Edit Jalur untuk memilih, menambah, menghapus, dan menggeser titik rel/tol. Tambah Jalur membuat rel (KRL, MRT, LRT, Whoosh) atau jalan tol baru dengan 5 titik di tengah layar; Hapus Jalur menghapus jalur terpilih dengan konfirmasi klik kedua; Salin JSON Jalur & Tol mengekspor semua jalur beserta nama, jenis, warna, dan jumlah kendaraan.
- **Ekspor:** tombol PNG mengunduh `jabodetabek_atlas_pixel_game.png`.

## Mode Kisah Jalur Raya (tetap ada)

- **7 jalur:** Lin Selatan, Lin Barat, Lin Timur, Lin Utara, MRT Gumelar, LRT Lingkar, Bus Kota 24.
- **18 stasiun:** Simpang Batas, Pasar Pagi, Gumelar Tengah, Sukamaju, Danau Kaca, Bukit Pandang, Cakrawala Kota, Terminal Cakrawala, Bandara Cakrawala, Batas Timur, Kawasan Industri, Lembah Logam, Kota Tua, Pasar Ikan Muara, Pelabuhan Muara, Mercusuar, Taman Bundaran, Terminal Angkot.
- **6 babak dan 18 kisah:** pilihan biner yang tidak menghukum, +1 tiket per kisah, +2 tiket per babak, bonus 1 tiket tiap 6 bintang kasir (sekali saja), ending **Penjaga Jalur Raya**, lalu jelajah bebas dan putar ulang kisah tanpa hadiah ganda.
- **Tampilan:** peta kisah tetap memakai peta ilustratif Batas Kota Raya 960 x 540 bergaya gelap dengan armada piksel, lembar intro/kisah/pilihan/ending, dan 19 potret Koleksi 100. Layar ini dibuka lewat tombol **Kisah Warga** di panel Atlas.
- **Penyimpanan:** `bk.raya.v1`; tidak menimpa simpanan kasir `bk.kasir.save.v1`.

## HP 390 x 844 dan layar lain

- Panel kiri dan legenda mulai terlipat supaya peta langsung terlihat. Tombol **Panel** membuka drawer berisi ← Kasir 24, Kisah Warga, Jump Lokasi, layer, misi, dan kalibrasi.
- Toolbar kanan atas membungkus jadi dua baris dalam lebar 390 px, semua tombol terjangkau tanpa gulir tersembunyi.
- Peta dibuka pada zoom 2.05x di tengah kota; tombol **Full Jabodetabek** mengembalikan ke tampilan penuh.
- Popover jam, legenda yang dibuka, panel, dan modal Armada muat di layar tanpa luapan mendatar.
- Di HP lanskap 844 x 390 panel juga mulai terlipat dan kanvas mengisi bingkai.

## Berkas yang berubah (30 Desember 2026)

- `site/raya-transit.html` (baru, 112.119 byte): aplikasi Atlas Transit dari HTML pemilik, gambar peta `map-raya-atlas.webp`, jeda loop, hook uji, jembatan iframe, dan Edit Jalur dengan Tambah/Hapus Jalur.
- `site/map-raya-atlas.webp` (baru, 855.542 byte): peta Gemini pemilik, WebP 2400 x 1350 kualitas 84.
- `site/js/raya-transit-host.js` (baru): overlay layar penuh, muat iframe saat pertama dibuka, pause/resume, Escape, jembatan pesan.
- `site/index.html`: overlay `#rayaTransitOverlay` + iframe, muat skrip host, subjudul tombol Jalur Raya jadi Atlas Transit.
- `site/style.css`: gaya overlay Atlas layar penuh dan chip `← Atlas`.
- `site/js/raya.js`: tombol judul membuka Atlas lebih dulu; chip `← Atlas` di bilah peta kisah.
- `site/js/ui-core.js`: aksi `raya` dari panel Peta/Menu membuka Atlas lebih dulu.
- `site/js/main.js`: mengekspos `LK.RayaTransit` untuk uji.
- `scripts/build-single.js`: menanam frame Atlas dan gambar peta sebagai `srcdoc` di build tunggal.
- `tests/atlas.js`: ditulis ulang untuk menguji Atlas asli di dalam iframe (desktop, HP, lanskap) termasuk Tambah Jalur, konfirmasi Hapus Jalur, pemilihan jalur, dan pemulihan hitungan; offline diuji lewat `raya.js`.
- `tests/raya.js`: alur judul diarahkan lewat Atlas lalu tombol Kisah Warga; uji offline memeriksa Atlas dan peta kisah.
- `tests/util.js`: MIME `.webp` untuk server uji.
- `dist/kasir-24-batas-kota.html`, `dist/index.html`, `hosting/index.html`: build baru 2.302.597 byte, 18 skrip, 2 font tertanam, frame Atlas tertanam, md5 `4015919772321c4258ec56704b29f033`.
- `bukti/raya/`: 32 berkas (13 tangkapan alur kisah, peta mentah 960 x 540, 18 tangkapan Atlas: `atlas-01-desktop.png` sampai `atlas-18-hp-edit-jalur.png`).
- `bukti/live/`: 21 berkas; bukti online baru `10-online-jalur-raya-intro.png` sampai `21-online-edit-hp.png`.
- `README.md`, `peta-jalur-raya.md`, `laporan-jalur-raya-2026-12.md`: dokumentasi.

## Bukti uji

Semua uji memakai Playwright Chromium dan dijalankan ulang setelah kode final.

- `node tests/atlas.js`: **ATLAS OK**. Frame layar penuh, peta 2400 x 1350 termuat, 10 lin, 42 stasiun, 13 rel, 6 tol, 51 kendaraan, 8 Jump Lokasi, misi Dijkstra sampai skor dan streak bertambah, jam dan siklus waktu, Pause dan kecepatan, 8 layer, 10 baris legenda dan filter, gaya garis, suara, zoom/geser, modal Armada 10 kartu beserta suasana, ekspor PNG, tombol kembali, Kisah Warga, dan chip ← Atlas. Edit Jalur: 19 opsi awal; pilih lewat dropdown; tambah KRL menjadi 14 rel, 52 kendaraan, 11 legenda; tambah tol menjadi 7 tol, 55 kendaraan, hitungan tol legenda 26; klik Hapus pertama hanya mengaktifkan konfirmasi dan ganti pilihan membatalkannya; hapus Tol Baru 1 dan Lin Baru 1 mengembalikan 13 rel, 6 tol, 51 kendaraan, 10 legenda; hapus KRL Lin Bogor asli menjadi 12 rel, 48 kendaraan, 9 legenda. HP 390 x 844: zoom 2x, toolbar dua baris, panel dan legenda muat, tambah dan hapus jalur lewat sentuh lulus. Lanskap 844 x 390 juga lulus. 0 error.
- `node tests/raya.js`: **RAYA OK**. R1 desktop (18 stasiun, 6 babak, 18 kisah, 19 cast, ending, simpan, replay), R2 integrasi panel Peta (Atlas menjeda dunia, Kisah Warga membuka kisah, bonus bintang 12 jadi 2 tiket sekali saja, waktu lanjut setelah ditutup), R3 HP 390 x 844, R4 empat ukuran layar lain, R5 file tunggal offline: frame Atlas dari `srcdoc` termuat, Tambah Jalur (13 menjadi 14 rel, 11 legenda, 52 kendaraan) dan Hapus Jalur (kembali 13 rel, 10 legenda, 51 kendaraan) jalan offline, peta kisah dan atlas cast tergambar, 0 permintaan jaringan.
- `node tests/logic.js`: **LOGIC OK**.
- `node tests/edge.js`: **EDGE OK**.
- `node tests/mobile.js`: **MOBILE OK**.
- `node tests/lessons.js`: **LESSONS OK**, 7 pelajaran, 6 tangkapan layar.
- `node tests/capture.js`: **CAPTURE OK**, 27 desktop + 7 mobile.
- `node tests/playthrough.js`: **PLAYTHROUGH OK** dalam 436,1 detik, 18/18 bintang, semua utas dan proyek, 14 hati, ending Penjaga Batas Kota, lanjut bonus dan lembur.
- Build tunggal: **2.302.597 byte**, 18 skrip, 2 font tertanam, frame Atlas + peta WebP tertanam, md5 `4015919772321c4258ec56704b29f033`.
- Online: hosting diganti di URL yang sama, HTTP 200, `index.html` 2.302.597 byte, md5 `4015919772321c4258ec56704b29f033`, identik dengan `hosting/index.html`; `cover.png` 522.840 byte, md5 `1ca3f6b8daa44c3866e1fdaf26258d35`; total 2.825.437 byte; aktif sampai 28 Januari 2027. Uji browser online desktop 1280 x 720 dan HP 390 x 844 lulus tanpa error atau permintaan gagal. Di desktop: Atlas terbuka, 42 stasiun, 51 kendaraan, misi Dijkstra menghasilkan rute, Armada 10 kartu, jam Senja, Edit Jalur berhasil menambah Lin Baru 1 (KRL) dan Tol Baru 1, tombol Hapus pertama mengaktifkan konfirmasi, lalu kedua jalur baru dihapus sampai kembali 13 rel, 6 tol, 51 kendaraan, 10 legenda; Kisah Warga, chip ← Atlas, dan ← Kasir 24 tetap bekerja. Di HP: Atlas terbuka pada zoom 2,05x, toolbar dan panel muat, Edit Jalur menampilkan + Tambah Jalur dan Hapus Jalur yang muat di layar, tambah dan hapus jalur lewat sentuh lulus.

## Batas

- Layar Jalur Raya sekarang memakai peta dan data Jabodetabek dari kode pemilik. Dunia fiksi Batas Kota Raya (7 jalur, 18 stasiun, 18 kisah) tetap ada di layar Kisah Warga.
- Pinch-zoom dua jari di HP belum ada; tersedia tombol −/+, seret peta, dan zoom awal 2x.
- Hasil Tambah Jalur, Hapus Jalur, dan geser titik di Edit Jalur berlaku di sesi peta saat ini dan belum disimpan otomatis; muat ulang mengembalikan 10 lin awal. Gunakan Salin JSON Jalur & Tol untuk menyimpan hasil editan.
- Belum ada uji manusia untuk selera visual atau kenyamanan membaca peta, belum diuji di HP fisik, Firefox, atau Safari.
- Tombol Pilih Gambar dan Salin JSON dari kode pemilik ikut terbawa; uji otomatis mencakup Edit Jalur dan ekspor PNG, belum upload gambar manual.
- 81 karakter Koleksi 100 lainnya belum dipakai di mode kisah.
