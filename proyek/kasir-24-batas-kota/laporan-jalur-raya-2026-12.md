# Laporan Penerapan Peta Jalur Raya di Kasir 24: Batas Kota

Tanggal: 29 Desember 2026, diperbarui 30 Desember 2026 (Atlas Transit dari kode pemilik)
Proyek: Kasir 24: Batas Kota
Rancangan: [`peta-jalur-raya.md`](peta-jalur-raya.md)

## Ringkasan

Layar **Jalur Raya** di Kasir 24: Batas Kota sekarang menjalankan aplikasi **Atlas Transit milik pemilik** di dalam game, sesuai HTML dan gambar peta yang dikirim. Di belakangnya, mode kisah 7 jalur, 18 stasiun, 6 babak, 18 kisah warga, 19 karakter Koleksi 100, tiket, simpanan `bk.raya.v1`, dan ending **Penjaga Jalur Raya** tetap utuh.

- **Peta:** gambar peta Jabodetabek 1:1 milik pemilik (Gemini, 2688 x 1512) ditanam sebagai `site/map-raya-atlas.webp` 2400 x 1350 (855.542 byte) untuk web, lalu jadi data URI di build tunggal offline.
- **Aplikasi:** `site/raya-transit.html` memuat HTML, CSS, dan JavaScript Atlas Transit pemilik hampir apa adanya: 10 item legenda (9 lin rel + jalan tol), 42 stasiun, 51 kendaraan, panel kiri (Jump Lokasi, 8 layer, Misi Komuter Dijkstra, skor/streak/armada, Peta Dasar & Kalibrasi), toolbar kanan atas (jam, Auto, Pause, 1x/2x/4x, Armada, Garis, Suara, zoom, PNG), popover lompat waktu, legenda bawah kanan, HUD bawah, modal Armada 10 kartu, Edit Jalur, dan ekspor PNG.
- **Jembatan ke Kasir 24:** tombol **← Kasir 24** (atau Escape) menutup Atlas dan kembali ke judul. Tombol **Kisah Warga** membuka layar kisah 18 stasiun. Chip **← Atlas** di layar kisah mengembalikan ke Atlas.
- **HP:** di layar sempit panel kiri dan legenda mulai terlipat, toolbar jadi dua baris, peta langsung zoom 2x, dan ikon ← ada di header. Semua tombol tetap bisa disentuh.
- **Offline:** build tunggal 2.291.126 byte memuat seluruh game, frame Atlas, gambar peta, dan atlas karakter tanpa satu pun permintaan jaringan.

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
- **Peta dasar dan kalibrasi:** Pilih Gambar (atau drag & drop), Edit Jalur untuk menggeser titik rel/tol, dan Salin JSON Jalur & Tol saat mode edit.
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

- `site/raya-transit.html` (baru, 100.745 byte): aplikasi Atlas Transit dari HTML pemilik, gambar peta `map-raya-atlas.webp`, jeda loop, hook uji, dan jembatan iframe.
- `site/map-raya-atlas.webp` (baru, 855.542 byte): peta Gemini pemilik, WebP 2400 x 1350 kualitas 84.
- `site/js/raya-transit-host.js` (baru): overlay layar penuh, muat iframe saat pertama dibuka, pause/resume, Escape, jembatan pesan.
- `site/index.html`: overlay `#rayaTransitOverlay` + iframe, muat skrip host, subjudul tombol Jalur Raya jadi Atlas Transit.
- `site/style.css`: gaya overlay Atlas layar penuh dan chip `← Atlas`.
- `site/js/raya.js`: tombol judul membuka Atlas lebih dulu; chip `← Atlas` di bilah peta kisah.
- `site/js/ui-core.js`: aksi `raya` dari panel Peta/Menu membuka Atlas lebih dulu.
- `site/js/main.js`: mengekspos `LK.RayaTransit` untuk uji.
- `scripts/build-single.js`: menanam frame Atlas dan gambar peta sebagai `srcdoc` di build tunggal.
- `tests/atlas.js`: ditulis ulang untuk menguji Atlas asli di dalam iframe (desktop, HP, lanskap, offline lewat `raya.js`).
- `tests/raya.js`: alur judul diarahkan lewat Atlas lalu tombol Kisah Warga; uji offline memeriksa Atlas dan peta kisah.
- `tests/util.js`: MIME `.webp` untuk server uji.
- `dist/kasir-24-batas-kota.html`, `dist/index.html`, `hosting/index.html`: build baru 2.291.126 byte, 18 skrip, 2 font tertanam, frame Atlas tertanam, md5 `0accaace8cdbee18ef7832009640685f`.
- `bukti/raya/`: 28 berkas (13 tangkapan alur kisah, peta mentah 960 x 540, 14 tangkapan Atlas: `atlas-01-desktop.png` sampai `atlas-14-offline-desktop.png`).
- `bukti/live/`: 18 berkas; bukti online baru `10-online-jalur-raya-intro.png` sampai `18-online-atlas-rute.png`.
- `README.md`, `peta-jalur-raya.md`, `laporan-jalur-raya-2026-12.md`: dokumentasi.

## Bukti uji

Semua uji memakai Playwright Chromium dan dijalankan ulang setelah kode final.

- `node tests/atlas.js`: **ATLAS OK**. Frame layar penuh, peta 2400 x 1350 termuat, 10 lin, 42 stasiun, 13 rel, 6 tol, 51 kendaraan, 8 Jump Lokasi, misi Dijkstra sampai skor dan streak bertambah, jam dan siklus waktu, Pause dan kecepatan, 8 layer, 10 baris legenda dan filter, gaya garis, suara, zoom/geser, modal Armada 10 kartu beserta suasana, Edit Jalur, ekspor PNG, tombol kembali, Kisah Warga, dan chip ← Atlas. HP 390 x 844: zoom 2x, toolbar dua baris, panel dan legenda muat, tanpa luapan. Lanskap 844 x 390 juga lulus. 0 error.
- `node tests/raya.js`: **RAYA OK**. R1 desktop (18 stasiun, 6 babak, 18 kisah, 19 cast, ending, simpan, replay), R2 integrasi panel Peta (Atlas menjeda dunia, Kisah Warga membuka kisah, bonus bintang 12 jadi 2 tiket sekali saja, waktu lanjut setelah ditutup), R3 HP 390 x 844, R4 empat ukuran layar lain, R5 file tunggal offline: frame Atlas dari `srcdoc` termuat, peta kisah dan atlas cast tergambar, 0 permintaan jaringan.
- `node tests/logic.js`: **LOGIC OK**.
- `node tests/edge.js`: **EDGE OK**.
- `node tests/mobile.js`: **MOBILE OK**.
- `node tests/lessons.js`: **LESSONS OK**, 7 pelajaran, 6 tangkapan layar.
- `node tests/capture.js`: **CAPTURE OK**, 27 desktop + 7 mobile.
- `node tests/playthrough.js`: **PLAYTHROUGH OK** dalam 370,4 detik, 18/18 bintang, semua utas dan proyek, 14 hati, ending Penjaga Batas Kota, lanjut bonus dan lembur.
- Build tunggal: **2.291.126 byte**, 18 skrip, 2 font tertanam, frame Atlas + peta WebP tertanam, md5 `0accaace8cdbee18ef7832009640685f`.
- Online: hosting diganti di URL yang sama, HTTP 200, `index.html` 2.291.126 byte, md5 `0accaace8cdbee18ef7832009640685f`, identik dengan `hosting/index.html`; `cover.png` 522.840 byte, md5 `1ca3f6b8daa44c3866e1fdaf26258d35`; total 2.813.966 byte; aktif sampai 28 Januari 2027. Uji browser online desktop 1280 x 720 dan HP 390 x 844 lulus tanpa error atau permintaan gagal. Di desktop: Atlas terbuka, 42 stasiun, 51 kendaraan, misi Dijkstra menghasilkan rute 52 km, Armada 10 kartu, jam Senja, Kisah Warga membuka intro lalu peta dan kisah Oka, chip ← Atlas kembali, ← Kasir 24 menutup Atlas, dan Mulai Baru tetap masuk ke game utama. Di HP: Atlas terbuka pada zoom 2,05x, toolbar muat, panel dan legenda terlipat, Kisah Warga dan ← Atlas serta tombol kembali header bekerja.

## Batas

- Layar Jalur Raya sekarang memakai peta dan data Jabodetabek dari kode pemilik. Dunia fiksi Batas Kota Raya (7 jalur, 18 stasiun, 18 kisah) tetap ada di layar Kisah Warga.
- Pinch-zoom dua jari di HP belum ada; tersedia tombol −/+, seret peta, dan zoom awal 2x.
- Belum ada uji manusia untuk selera visual atau kenyamanan membaca peta, belum diuji di HP fisik, Firefox, atau Safari.
- Tombol Pilih Gambar dan Salin JSON dari kode pemilik ikut terbawa; uji otomatis mencakup Edit Jalur dan ekspor PNG, belum upload gambar manual.
- 81 karakter Koleksi 100 lainnya belum dipakai di mode kisah.
