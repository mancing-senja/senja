# Hiruk Pikuk Jakarta

> Salinan simpan di repo: file main ada di `kasir-24-batas-kota-pemain.html` (sama dengan `dist/kasir-24-batas-kota.html` di proyek). Folder dan nama file repo tetap memakai nama lama `kasir-24-batas-kota` supaya tautan lama tidak rusak. Rancangan peta ada di `peta-jalur-raya.md`, laporan penerapan di `laporan-jalur-raya-2026-12.md`, cerita Karier Awan di `cerita-hiruk-pikuk-jakarta.md`, dan laporan tujuh pelajaran video di `laporan-pelajaran-video-2026-12.md`. Proyek lengkap, tes, dan seluruh bukti ada di `/var/lib/openbot/OpenBot/Shared/studio-pixel/kasir-24-batas-kota/`.
>
> **Pembaruan 30 Desember 2026 - Hiruk Pikuk Jakarta:** judul berganti dari Kasir 24: Batas Kota menjadi Hiruk Pikuk Jakarta dan semua mode digabung. **Karier Awan** berisi 8 bab kerja dari serabutan (tukang sapu, parkir, kurir, kasir, guru honorer, kantoran, manajer, direktur) sampai menteri, plus **Bursa Kerja** 30 kerjaan dari Tukang Parkir sampai Presiden. Karier menaut ke **Peta Jakarta** (Atlas Transit kode pemilik, Edit Jalur Tambah/Hapus, 18 Kisah Warga) dan shift kasir open world **Toko Berkah 24**. Bukti baru ada di `bukti/karier/` dan `bukti/live/22-online-karier-bab1.png` sampai `27-online-karier-hp-tangga.png`; cover, judul, dan screenshot kurasi diperbarui.

> Nama rilis per 30 Desember 2026: **Hiruk Pikuk Jakarta** (ejaan pemilik: hiruh pikuk). Folder proyek, repo, dan slug hosting tetap memakai nama lama `kasir-24-batas-kota` supaya simpanan dan tautan yang sudah dibagikan tidak rusak.

Game karier dan open world pixel art: **satu kota, semua kerjaan. Dari sapu trotoar sampai kursi direksi.**

Awan nyari kerja di Jakarta. Pagi jaga parkir, siang kurir lewat Peta Atlas, malam kasir Toko Berkah 24. Lanjut ngajar, ngantor, sampai duduk di kursi paling tinggi. Semua bagian tergabung dalam satu game: **Karier Awan**, **Peta Jakarta (Atlas Transit)**, shift kasir open world **Toko Berkah 24**, dan **18 Kisah Warga**.

Versi 5.0 "Hiruk Pikuk Jakarta" mempertahankan game inti 3.0: peta 192 x 128 petak, enam malam kasir, lima utas cerita warga, tiga proyek bersama, jurnal foto, mancing, Jasa Titip, Meja Warkop, tiga akhir, dan mode setelah tamat. Di atasnya sekarang ada Karier Awan 8 bab + 30 kerjaan Bursa Kerja, Peta Jakarta dari kode Atlas Transit pemilik (10 lin, 42 stasiun, armada piksel, misi komuter, Edit Jalur Tambah/Hapus, dan 18 stasiun Kisah Warga), serta simpanan `bk.kasir.save.v1`, `bk.raya.v1`, dan `hk.karier.v1`.

> **Main online sekarang:** https://kasir-24-lembah-kecil-game-pixel-art-open-world-3uzexc9uw3.openbot.site
>
> Link lama tetap dipakai supaya tidak berubah. Judul situs sekarang Hiruk Pikuk Jakarta dan isinya sudah diganti ke versi gabungan.

## Status

- Versi: 5.0 "Hiruk Pikuk Jakarta - Karier Awan, Peta Jakarta Atlas Transit, Toko Berkah 24, dan Kisah Warga", bisa dimainkan dari judul sampai ending Karier Awan, ending kasir, dan ending Penjaga Jalur Raya.
- Pembaruan 29 Desember 2026: tujuh pelajaran video Pixel Forge diterapkan (dekor tile, layer karakter, OKLab, outline selektif, air berlapis, cahaya suasana, kamera grid), lalu ditambah mode Jalur Raya dengan 7 jalur transit, 18 stasiun, dan 19 karakter Koleksi 100.
- Pembaruan 30 Desember 2026: layar Jalur Raya sekarang menjalankan aplikasi **Atlas Transit milik pemilik** langsung di iframe layar penuh (`site/raya-transit.html`): gambar peta Gemini milik pemilik, 10 lin legenda, 42 stasiun, 51 kendaraan, misi komuter Dijkstra, 8 layer, jam, modal Armada 10 kartu, dan ekspor PNG. Mode kisah 7 jalur/18 stasiun tetap ada lewat tombol **Kisah Warga**. Di Edit Jalur sekarang ada **+ Tambah Jalur** (Rel KRL Komuter, MRT, LRT, Whoosh, atau Jalan Tol) dan **Hapus Jalur** (konfirmasi klik kedua dalam 5 detik) yang langsung memperbarui peta, legenda, armada, dan ekspor JSON.
- Pembaruan 30 Desember 2026 (rilis utama): judul diganti menjadi **Hiruk Pikuk Jakarta** dan semua mode digabung. Tombol **Mulai Karier** membuka cerita **Karier Awan** 8 bab (serabutan, kurir, kasir, guru honorer, kantoran, manajer, direktur, menteri) plus **Bursa Kerja** 30 kerjaan. Dari Karier bisa langsung membuka Peta Jakarta, 18 Kisah Warga, dan shift kasir Toko Berkah 24. Nama tempat lama Gumelar, Sukamaju, dan Batas Kota tetap hidup sebagai wilayah di dalam dunia kasir.
- Sudah diuji di Chromium desktop (1280 x 720) dan ukuran layar HP 390 x 844, 844 x 390, 360 x 740, 320 x 568, 667 x 375.
- Sudah online di hosting OpenBot (masa aktif 30 hari, bisa diperpanjang dengan publish ulang).
- Semua aset game inti, mode kisah, dan Karier Awan dibuat lewat kode: sprite, tile kota dan pinggiran, 13 bangunan kota dan simpang, 5 bangunan pinggiran, properti jalan, potret 29 karakter, ikon 13 produk, 15 gambar kartu pos prosedural, latar judul, peta mini, peta kisah Batas Kota Raya, 8 ikon kerjaan piksel 12 x 12, lencana 30 kerjaan, UI, musik, dan efek suara. Mode kisah memakai 19 sprite resmi Paperdoll Koleksi 100 Studio Pixel yang dikemas jadi satu atlas. Layar Atlas Transit memakai gambar peta Gemini milik pemilik (WebP 2400 x 1350) dan kode Atlas yang dikirim pemilik. Font pixel memakai font orisinal Studio Pixel. Tanpa aset pihak ketiga lain dan tanpa internet saat bermain.

## Apa yang baru dibanding versi lama

- **Karier Awan (baru, 30 Desember 2026):** delapan bab cerita dari kerja serabutan sampai kursi menteri, pilihan biner tanpa hukuman, pelajaran kerja, Rapor Kerja, simpanan `hk.karier.v1`, dan Bursa Kerja berisi 30 kerjaan dari Tukang Parkir sampai Presiden. Bab dan kerjaan bisa dibaca ulang setelah tamat.
- **Satu game, semua mode:** judul baru Hiruk Pikuk Jakarta. Dari Karier, judul, atau menu Jeda bisa membuka Peta Jakarta (Atlas Transit), 18 Kisah Warga, dan shift kasir Toko Berkah 24.
- **Peta 192 x 128 petak** (sebelumnya 160 x 120): 13 zona kota, simpang, dan pinggiran.
  - **Kota Gumelar (utara):** Pasar Pagi dengan 10 lapak, Gang Melati, deretan ruko Jalan Merdeka, Warkop Pojok, Alun-alun Kota dengan Perpustakaan dan Kantor Pos, Terminal Angkot dengan Si Kumis, Taman Bundaran, Blok Timur berisi Klinik 24 Jam, Kantor, Kafe, Papan Nama Kota Gumelar, dan Taman Timur.
  - **Simpang Batas (tengah):** Toko Berkah 24 dengan meja kasir, papan titipan, kolam kecil dan sungai, halte, Lapangan Batas Kota dengan panggung dan lima stan festival.
  - **Pinggiran Sukamaju (selatan):** Kampung Sukamaju dengan alun-alun, Balai Warga, Bengkel Jaya, dua rumah warga, Kebun Bunga Sukamaju, Rumah Kakek Wira, Sawah Berundak dengan Pintu Air dan Jembatan Sawah, Pasar Ikan dan Empang, Danau Kaca dan dermaga, Bukit Pandang dengan Gardu Pandang dan Rimba Tipis.
- **Enam malam kasir cerita** dengan total 36 pelanggan: Malam 1 Buka Toko (5), Malam 2 Promo dan QRIS (6), Malam 3 Hujan di Batas Kota (7), Malam 4 Tamu Kota (7), Malam 5 Sebelum Festival (8, dua promo), Malam Festival (3). Lima pelanggan spesial: Bu Wati, Asep, Dewi, Pak Bakri, Kakek Warsito.
- **Lima utas Buku Titipan x tiga langkah** (15 langkah): Pasar Subuh, Angkot Terakhir, Pintu Air, Kebun di Tepi Kota, Sup Ikan Warsito. Buku Titipan dibuka dari laci tua setelah Malam 3 dan tiga struk lengkap, bukan di akhir cerita.
- **Tiga proyek bersama** dengan papan iuran fisik di dunia: Lampu Gang Melati, Pintu Air dan Jembatan Sawah, Panggung Pasar Malam. Setiap proyek mengubah peta: gerbang gang terbuka dan lampu menyala, sawah kering jadi hijau berair dan jembatan bisa dilewati, panggung berdiri dengan latar "Dua Langit Satu Simpang".
- **Aktivitas selain kasir:** Jasa Titip satu rute tiga alamat per hari, Mancing Pinggiran di empat titik (dermaga, batu barat, empang, muara setelah Pintu Air), Jurnal Foto 12 kartu pos utama + 3 kartu bonus dengan syarat waktu, cuaca, dan keadaan dunia, Meja Warkop (satu cerita/petunjuk per hari), belanja, hadiah untuk 9 warga, dan festival.
- **Warga hidup:** 9 warga bernama dengan jadwal tiga blok waktu lintas kota dan kampung (Bu Ratna, Kakek Warsito, Dewi, Pak Jaya, Sari, Adi, Asep, Pak Bakri, Bu Wati), 18 warga latar dengan rute dan dua sapaan, hewan (bebek setelah Pintu Air, ayam, kucing, kupu-kupu, burung).
- **Tiga akhir** dengan keadaan dunia berbeda: Penjaga Batas Kota, Jembatan Dua Kampung, Toko yang Bertahan. Setelah tamat: jelajah bebas, Shift Bonus harian, dan Mode Lembur.
- **Utas opsional tetap bisa dikejar setelah tamat**, begitu juga kartu pos, ikan, hati warga, proyek yang belum selesai, dan hati warga.

## Pelajaran Video Pixel Forge yang Diterapkan (29 Desember 2026)

Tujuh pelajaran dari video Penusbmic dan Red Giraffe diterapkan ke build ini lewat `site/js/art-lessons.js` dan hook kecil di `render.js`. Semua tetap aset kode orisinal, tanpa dependensi baru, dan kanvas internal tetap 480 x 270.

1. **Tileset bergaya.** Tile polos tetap jadi jangkar; lapisan dekor terpisah menambah rumput, scuff, daun, dan kerikil tipis secara jarang dan deterministik. Tebing mendapat bayangan jatuh bertingkat ke petak di bawahnya. Lantai, dekor, bayangan, dan aktor tetap digambar di lapisan berbeda.
2. **Alur desain karakter.** Cast dicek sebagai kontrak dua nilai: 30 look, 9 keluarga siluet, semuanya punya warna dasar dan gelap. Upgrade Celemek Kasir sekarang benar-benar tampil sebagai layer celemek orisinal di sprite pemain, bukan hanya pengali upah.
3. **Render tajam dan palet perseptual.** Sampling point tetap dipakai di kanvas dan CSS. Pemilihan tinta suasana memakai jarak OKLab terhadap `LK.Palettes`, dan palet disimpan sebagai data yang bisa ditukar, bukan angka RGB berbobot saja.
4. **Outline selektif.** Aktor mendapat outline 1 px dari empat tetangga, hanya pada piksel siluet yang opak; bayangan kontak tidak ikut digaris. Tile, latar, dan potret tidak digaris semua.
5. **Air berlapis.** Peta kedalaman 2D dari BFS jarak ke darat membagi 887 petak air menjadi empat tingkat dangkal ke dalam. Warna air mengikuti kedalaman, buih pantai tipis beranimasi dan sengaja putus, whitecap muncul dari noise berambang, dan pita gelombang bergeser halus di air dalam. Tidak ada kamera cermin planar karena dunia 2D.
6. **Cahaya suasana.** Bayangan awan 8 px berjangkar di koordinat dunia dan bergulir pelan pada siang cerah atau berawan, bukan menempel di kamera. Berkas cahaya bertingkat muncul pagi dan sore. Lampu malam memakai cincin piksel dengan pita alpha tajam, menggantikan gradasi radial halus. Hujan mematikan efek matahari.
7. **Kamera pixel perfect.** Dunia tetap digambar dengan kamera yang dibulatkan ke grid 480 x 270. Sisa geser kamera disimpan di `S.camResidual` hanya untuk diagnostik, bukan untuk menggeser gambar dengan filter pecahan. Untuk game 2D datar ini loncatan satu piksel internal dipertahankan dan blur atau dither global tidak dipakai.

Bukti: `tests/lessons.js` lulus untuk ketujuh pelajaran dan menyimpan enam tangkapan layar di `bukti/lessons/`. Batas: efek suasana dibuat ringan agar HUD dan sprite tetap terbaca; belum ada uji manusia atau perangkat fisik, dan belum diuji di Firefox atau Safari.

## Peta Jakarta: Atlas Transit, Edit Jalur, dan Kisah Warga (diperbarui 30 Desember 2026)

Dokumen rancangan lengkap ada di `peta-jalur-raya.md`. Ringkasnya:

- **Cara buka:** tombol **Peta Jakarta** di layar judul, tombol **Buka Peta Jakarta · Atlas Transit** di panel Peta, **Karier Awan** di menu Jeda, atau tautan **Peta Jakarta** di Karier Awan. Bisa dibuka kapan saja. Dunia game utama dan Karier otomatis dijeda selama Atlas atau layar kisah terbuka. Dari Atlas, tombol **Kisah Warga** membuka mode kisah; tombol **← Kasir 24** atau Escape kembali. Kalau Atlas dibuka dari Karier, layar Karier tetap menunggu di bawahnya.
- **Peta kisah Batas Kota Raya:** kanvas piksel 960 x 540 bergaya atlas gelap, digambar kode. Lima wilayah: Pesisir Utara, Pusat Gumelar, Cakrawala Barat, Batas Timur, Dataran Tinggi Selatan. Ada teluk, kepulauan, sungai, danau, sawah, bandara, pelabuhan, mercusuar, kota, dan Gunung Sepasang. Topologi diambil dari peta referensi pemilik; nama, gambar, dan warna semua orisinal.
- **Tujuh jalur transit:** Lin Selatan (merah), Lin Barat (ungu), Lin Timur (jingga), Lin Utara (biru), MRT Gumelar (toska), LRT Lingkar (kuning), Bus Kota 24 (zaitun, garis putus-putus). Tiap jalur punya kode huruf, warna, moda, dan pola garis sendiri, jadi tidak bergantung pada warna saja.
- **Delapan belas stasiun:** Simpang Batas, Pasar Pagi, Gumelar Tengah, Sukamaju, Danau Kaca, Bukit Pandang, Cakrawala Kota, Terminal Cakrawala, Bandara Cakrawala, Batas Timur, Kawasan Industri, Lembah Logam, Kota Tua, Pasar Ikan Muara, Pelabuhan Muara, Mercusuar, Taman Bundaran, Terminal Angkot. Tujuh di antaranya memakai nama tempat yang sudah ada di game utama.
- **Sembilan belas warga dari Paperdoll Koleksi 100:** Oka, Baskara, Pandu, Asih, Ovi, Fikri, Reza, Tiara, Ulfa, Sekarwangi, Candra, Zafira, Citra, Bram, Kartika, Fajar, Kresna, Zaki, dan Nirmala. Sprite diambil dari paket resmi `senja-desain/karakter-hangat/koleksi-100` lalu dikemas ke satu atlas 512 x 960.
- **Transportasi dan tiket:** mulai dengan 1 Tiket Jalur dan Simpang Batas menyala. Stasiun tetangga di babak aktif bisa dibuka dengan 1 tiket; naik jalur yang sudah terbuka gratis dan ada animasi perjalanan di rel. Menyelesaikan kisah memberi +1 tiket, menyelesaikan babak memberi +2 tiket, jadi tidak pernah buntu. Setiap 6 bintang kasir di game utama menambah 1 tiket bonus, diberikan sekali saja.
- **Enam babak dan 18 kisah:** Simpang yang Belum Tidur, Kabar dari Bukit, Paket Sebelum Fajar, Lampu Pabrik Jam Lima, Ombak Terakhir, dan Lingkar yang Menyala. Tiap stasiun punya 3 baris pembuka, 1 pilihan biner yang tidak menghukum, dan balasan. Setelah 18 stasiun selesai, muncul ending **Penjaga Jalur Raya** dengan stempel dan statistik; sesudahnya seluruh peta bebas dijelajahi dan kisah bisa didengar ulang tanpa hadiah ganda.
- **Atlas Transit dari kode pemilik (pembaruan 30 Desember 2026):** layar Jalur Raya menjalankan aplikasi `Atlas Transit` yang dikirim pemilik di `site/raya-transit.html` dalam iframe layar penuh. Peta, data, sprite, dan tata letaknya dipertahankan; Pixel hanya menambah jembatan dan tata letak HP.
  - Peta dasar ilustrasi Jabodetabek 1:1 milik pemilik (Gemini 2688 x 1512) ditanam sebagai `site/map-raya-atlas.webp` 2400 x 1350, 855.542 byte, dan menjadi data URI di build tunggal.
  - Data kalibrasi pemilik: 10 item legenda (9 rel + tol), 13 track rel, 6 jalan tol, 42 stasiun, 2 rute laut, 2 rute udara, 8 Jump Lokasi, 51 kendaraan awal.
  - Panel kiri: Jump Lokasi, 8 layer, Misi Komuter Dijkstra (skor, streak, armada), Peta Dasar & Kalibrasi (Pilih Gambar, Edit Jalur, Salin JSON), plus tombol **← Kasir 24** dan **Kisah Warga**.
  - **Edit Jalur:** tombol Edit Jalur membuka kotak editor berisi dropdown **Jalur yang dipilih** (13 rel + 6 tol), dropdown **Jenis jalur baru** (Rel KRL Komuter, MRT, LRT, Whoosh, atau Jalan Tol), tombol **+ Tambah Jalur**, dan **Hapus Jalur**. Jalur baru berupa 5 titik yang bisa diseret, langsung dapat kereta atau kendaraan tol, dan masuk legenda. Hapus Jalur minta konfirmasi klik kedua dalam 5 detik; jalur terpilih disorot kuning dan bisa dipilih lewat dropdown, klik garis, atau titik. Salin JSON Jalur & Tol menyertakan nama, jenis, warna, dan jumlah kendaraan.
  - Toolbar kanan atas: jam (`SEN · H1 · 08:15 · Pagi Rush`) dengan popover lompat waktu dan Auto ON/OFF, Auto/Pause, 1x/2x/4x, Armada, Garis Halus/Tegas/Off, Suara, zoom −/+, PNG.
  - Legenda bawah kanan: 10 baris dengan jumlah kendaraan, klik untuk menyembunyikan lin, tombol Semua/Rel Saja/Tol Saja.
  - Modal Armada: 10 kartu pratinjau 4x-5x dengan tab Siang/Senja/Malam.
  - Kamera: seret peta, roda mouse di titik kursor, klik armada untuk follow, Jump Lokasi meluncur halus.
  - HP 390 x 844: panel dan legenda mulai terlipat, toolbar dua baris, peta dibuka zoom 2.05x, ikon ← pindah ke header. Tombol Panel membuka drawer.
- **Kisah Warga (mode kisah 7 jalur / 18 stasiun):** tombol Kisah Warga di panel Atlas membuka layar kisah: 7 jalur, 18 stasiun, 6 babak, 18 kisah, 19 karakter Koleksi 100, tiket, simpanan `bk.raya.v1`, ending Penjaga Jalur Raya, dan peta ilustratif Batas Kota Raya 960 x 540 bergaya gelap. Chip **← Atlas** di bilah peta kisah kembali ke Atlas.
- **Suara:** memakai efek WebAudio yang sudah ada, tanpa file audio baru.

Bukti: `node tests/atlas.js` lulus untuk Atlas Transit asli di desktop 1280 x 720, HP 390 x 844, dan lanskap 844 x 390 (frame, peta 2400 x 1350, 42 stasiun, 51 kendaraan, Dijkstra, jam, layer, legenda, Armada, Edit Jalur Tambah/Hapus, PNG, jembatan). `node tests/raya.js` lulus untuk mode kisah 18 stasiun, integrasi panel Peta, HP, dan file tunggal offline. Tangkapan layar ada di `bukti/raya/atlas-01-desktop.png` sampai `atlas-18-hp-edit-jalur.png` dan `bukti/raya/01-intro-jalur-raya.png` sampai `13-hp-akhir.png`.

## Karier Awan: Hiruk Pikuk Jakarta (30 Desember 2026)

Dokumen cerita lengkap ada di `cerita-hiruk-pikuk-jakarta.md`.

- **Cara buka:** tombol **Mulai Karier** di layar judul, **Karier Awan** di menu Jeda, atau **Karier Awan · Hiruk Pikuk Jakarta** di panel Peta. Setelah ada simpanan, tombol judul menampilkan "Lanjut Bab X" atau "Tamat · 8/8 bab · n/30 kerjaan dicoba".
- **Premis:** Awan datang ke Jakarta bawa satu tas dan tekad. Ia menerima kerjaan apa pun, dari bersih-bersih halte sampai kursi menteri. Pilihan biner tidak menghukum dan tidak ada ending gagal.
- **Delapan bab:** (1) Tukang Sapu & Jaga Parkir di Halte Rawamangun, (2) Kurir Kilat dari Jatinegara ke Senayan, (3) Kasir Toko Berkah 24 Simpang Batas, (4) Guru Honorer SD Negeri Gang Melati, (5) Staf Admin Kantor Menara Merdeka, (6) Manajer Operasional Gudang Jakarta Utara, (7) Direktur Utama Ruang Direksi, (8) Menteri di Kantor Kementerian Jakarta Pusat. Tiap bab punya 4-5 beat, 1 pilihan biner, 2-3 balasan, dan 1 pelajaran kerja. Ending memberi stempel **PEKERJA JAKARTA**.
- **Peta Jakarta & Kisah Warga:** bab 2 menaut ke Atlas Transit, bab 3 menaut ke shift kasir open world Toko Berkah 24, bab 4 menaut ke 18 Kisah Warga. Tautan yang sama selalu ada di panel kanan Karier.
- **Bursa Kerja:** terbuka setelah bab 8. Berisi 30 kerjaan lain dalam 4 tier: Remeh (9), Menengah (12), Bergengsi (5), Paling Bergengsi (4). Total dengan 8 bab utama ada 38 peran kerja berbeda, dari tukang parkir, tukang sapu, kuli, kurir, penjual gorengan, ART, satpam, barista, perawat, montir, penjahit, fotografer, programmer, wartawan, petani, nelayan, dokter, pilot, pengacara, arsitek, notaris, anggota DPR, gubernur, hakim agung, sampai presiden. Tiap kerjaan punya cerita mini sendiri dan pilihan tanpa hukuman.
- **Tampilan:** overlay pixel gelap-emas dengan header HIRUK PIKUK JAKARTA, kolom kiri profil Awan + Tangga Karier 8 bab, kolom tengah kartu cerita, kolom kanan Kerja Lain + Rapor Kerja. Di HP 900 px ke bawah menjadi satu panel dengan tab bawah **Kisah / Tangga / Kerja** dan target sentuh minimal 44 px. Ikon delapan bab adalah piksel 12 x 12 buatan kode; 30 kerjaan Bursa memakai lencana kode dua huruf berwarna.
- **Simpanan:** kunci `hk.karier.v1` berisi `current`, `done`, `jobs`, `visited`. Simpan saat bab atau kerjaan selesai; bab yang belum selesai mulai dari awal bab saat dibuka lagi. Tombol ulangi karier ada di layar tamat dan minta konfirmasi.
- **Jembatan:** Karier tetap terbuka di bawah overlay Atlas dan Kisah Warga, lalu kembali terlihat saat overlay ditutup. Tombol Masuk Toko Berkah 24 menutup Karier dan melanjutkan simpanan kasir kalau ada, atau memulai shift baru kalau belum ada. Karier juga bisa dibuka dari menu Jeda dan kembali ke dunia tanpa kehilangan posisi.

## Meja Kasir

- 13 barang Toko Berkah 24 dengan harga Rupiah: Kopi Tubruk, Roti Cokelat, Mie Instan, Susu UHT, Air Mineral, Biskuit Cokelat, Keripik Singkong, Kopi Kaleng, Teh Melati, Permen Mint, Baterai AA, Tisu Wajah, Cokelat Batang.
- Promo bisa satu atau dua barang sekaligus. Harga promo otomatis dipakai di struk dan tampil di layar kasir.
- Pindai barang sesuai pesanan (klik/tap kartu atau tombol cepat `1-9`, `0`, `Q`, `W`, `E`). Salah pindai, pindai ganda, dan salah hitung mengurangi kesabaran pelanggan.
- Tunai dengan keypad kembalian, atau QRIS dengan tombol Pembayaran Diterima. Pelanggan yang tidak sabar bisa keburu pergi.
- Bintang: 3 kalau semua pelanggan benar, 2 kalau benar minimal 60%, 1 sisanya. Upah malam cerita = 40 + 10 per pelanggan benar + 20 kalau semua tepat. Total bintang maksimal 18.
- Shift cerita hanya bisa dimulai malam, pukul 17.00-21.00, satu kali per hari. Tidur di Kamar Awan untuk lanjut ke hari berikutnya, atau baring sebentar sampai pukul 17.00 kalau baru sore.

## Dunia yang Berubah

- **Lampu Gang Melati:** gerbang tersingkap, tiga lampu gang menyala, mural selesai, warga kota dan penumpang muncul lagi, Si Kumis berhenti di halte Toko. Biaya 3 slot x 12 koin.
- **Pintu Air dan Jembatan Sawah:** petak sawah kering berubah menjadi hijau berair di 40 petak, Jembatan Sawah terbuka, muara jadi titik mancing, petani dan bebek kembali. Biaya 3 slot x 16 koin.
- **Panggung Pasar Malam:** panggung berdiri lengkap dengan lampu, speaker, dan latar Sari. Biaya 3 slot x 20 koin.
- **Utas warga:** cabang lapak Bu Wati di Terminal dan stan di Lapangan, pameran foto dan bunga di Warkop, bunga kebun bermekaran lebih banyak dan pembeli kota datang sore, lentera Danau Kaca menyala tiap malam, Sup Ikan Warsito masuk menu festival.
- **Festival:** keadaan Lapangan, panggung, stan, dan latar ending mengikuti hasil kerja pemain.

## Cara Main

1. Buka link online (atau `dist/kasir-24-batas-kota.html` untuk offline).
2. Klik **Mulai Karier** buat masuk cerita utama Hiruk Pikuk Jakarta: baca tiap bab, pilih A/B, selesaikan 8 bab sampai tamat, lalu coba 30 kerjaan di Bursa Kerja. Di panel kanan Karier ada tautan ke Peta Jakarta, Kisah Warga, dan Toko Berkah 24.
3. Mau langsung main kasir? Klik **Mulai Baru**, baca narasi kamar, keluar kamar, temui Bu Ratna di depan Toko Berkah 24.
4. Pilih "Siap, mulai malam pertama", lalu selesaikan briefing dan Malam 1 di meja kasir.
5. Setelah Malam 3 dan tiga struk lengkap (Dewi, Pak Jaya, Sari), buka laci tua di Meja Kasir dengan kode `170408`.
6. Siang hari, selesaikan lima utas Buku Titipan, isi tiga proyek bersama, atau kejar 12 kartu pos + 3 bonus, ikan, rute titipan, dan Meja Warkop.
7. Setelah Malam 5, selesaikan Malam Festival. Tiga akhir menanti, lalu jelajah bebas, Shift Bonus, dan Mode Lembur.
8. Kapan pun, klik **Peta Jakarta** di judul, panel Peta, atau Karier untuk membuka **Atlas Transit**. Di sana kamu bisa menjelajah peta, menghitung rute, mengirim ekspres, mengatur layer dan jam, melihat Armada, mengedit jalur (tambah/hapus), dan ekspor PNG. Klik **Kisah Warga** untuk membuka 18 stasiun cerita dengan Tiket Jalur sampai ending **Penjaga Jalur Raya**; chip **← Atlas** mengembalikan ke peta Atlas.

### Kontrol

| Aksi | Keyboard | Mouse / Layar sentuh |
|---|---|---|
| Gerak di dunia | `WASD` atau panah | Joystick kiri |
| Aksi, bicara, mulai shift, foto, mancing | `E` atau `Spasi` | Tombol `A` di kanan |
| Tas | `I` atau `Tab` | Tombol Tas |
| Jurnal / Peta | `J` / `M` | Tombol Jurnal / Peta |
| Jeda, tutup panel | `Esc` | Tombol Menu / × |
| Pindai barang | `1-9`, `0`, `Q`, `W`, `E` | Klik/tap kartu barang |
| Ketik kembalian | `0-9`, `Backspace`, `Enter` | Keypad lalu Kasih |
| QRIS | `Enter` | Tombol Pembayaran Diterima |
| Kode laci | `0-9`, `Backspace`, `Enter` | Keypad lalu Buka |

## Cara Menjalankan

- **Online:** buka link di atas di HP atau desktop.
- **Offline:** buka `dist/kasir-24-batas-kota.html`, satu file HTML mandiri tanpa permintaan jaringan.
- **Dari folder situs:** jalankan server statis di `site/`, misalnya `python3 -m http.server 8770`.

Perintah build dan uji:

```bash
export PATH=/tmp/opencode/node/bin:$PATH
export NODE_PATH=/var/lib/openbot/OpenBot/Shared/studio-pixel/senja/node_modules
node scripts/build-single.js      # dist/kasir-24-batas-kota.html
python3 scripts/build-raya-cast.py # bungkus ulang atlas 19 sprite Koleksi 100 ke site/js/raya-cast.js
node scripts/cover.js             # cover.png 1200x630
node tests/karier.js              # Hiruk Pikuk Jakarta: judul baru, 8 bab karier, 30 kerjaan, jembatan mode, HP, offline
node tests/logic.js               # data, peta, kasir, 6 malam, utas, proyek, 15 kartu pos, akhir, lembur, simpan
node tests/lessons.js             # tujuh pelajaran video: palet, air, outline, karakter, cahaya, kamera
node tests/raya.js                # Jalur Raya: 7 jalur, 18 stasiun, 18 kisah, ending, simpan, HP, offline
node tests/atlas.js               # Atlas Transit asli: peta, Dijkstra, jam, layer, legenda, Armada, PNG, HP, jembatan
node tests/playthrough.js         # main nyata lewat keyboard, klik, dan dialog sampai ending
node tests/mobile.js              # 390x844 sentuh + 4 ukuran layar lain
node tests/edge.js                # file tunggal offline, audio, input, kasus tepi
node tests/capture.js             # tangkapan layar kurasi
```

## Bukti Uji (build final yang sama)

Semua uji memakai Playwright Chromium. Tangkapan layar mentah ada di `bukti/playthrough/` dan `bukti/mobile/`; kurasi ada di `bukti/` (27 desktop) dan `bukti/mobile/` (7 kurasi + 19 tangkapan uji mobile); tangkapan uji playthrough (28 berkas) ada di `bukti/playthrough/`, bukti tujuh pelajaran (6 berkas) di `bukti/lessons/`, bukti Jalur Raya (32 berkas: 13 alur kisah, peta mentah 960 x 540, 18 tangkapan Atlas Transit) di `bukti/raya/`, bukti Karier Awan (13 berkas) di `bukti/karier/`, dan bukti online (27 berkas) di `bukti/live/`.

- **`karier.js`: lulus.** Judul halaman dan logo HIRUK PIKUK JAKARTA, tombol Mulai Karier, overlay muat 1280 x 720 dengan 8 langkah Tangga Karier, bab 1 lewat klik nyata (4 beat, pilihan B, balasan, pelajaran) dan simpan `hk.karier.v1`. Delapan bab berurutan sampai ending PEKERJA JAKARTA, Bursa Kerja 30 kerjaan dalam 4 tier, coba Barista, reload tetap tamat. Jembatan: Atlas dan Kisah Warga terbuka di atas Karier lalu kembali, Masuk Toko Berkah 24 menutup Karier dan memulai game kasir, Karier bisa dibuka dari menu Jeda. HP 390 x 844: judul muat, 3 tab Kisah/Tangga/Kerja, tap sampai bab selesai, tanpa luapan. Lanskap 844 x 390 dan file tunggal offline tanpa jaringan juga lulus. 0 error.
- **`logic.js`: lulus.** Data 13 produk dan enam malam dengan 36 pelanggan; total dan kembalian tiap pelanggan dihitung ulang dan cocok; lima tamu utas Malam 5; 9 warga bernama dan 18 warga latar semua jadwalnya di petak yang bisa diinjak (kecuali Bakri di balik konter dan warga berkondisi); peta 192 x 128 dengan 653 pohon (316 di Rimba Tipis); semua titik penting terjangkau dari Toko (jarak BFS terjauh 107 petak); gerbang, jembatan, sawah, panggung, dan stan berubah di state dinamis; seluruh alur permainan lewat API: pembuka, Malam 1 (salah pindai, salah hitung, promo, 3 bintang, upah 110), Hari 2 (utas Pasar Subuh, Malam 2 QRIS dan pelanggan buru-buru, rute titipan 3 alamat, proyek Lampu Gang, utas Angkot Terakhir), Hari 3 hujan (foto Warkop, Malam 3, tiga struk, laci kode salah lalu 170408, Buku Titipan, Pintu Air dan jembatan, tiga potret kebun, resep sup, lentera), Hari 4 (Malam 4, pameran Warkop, panggung, 5 utas selesai), Hari 5 (Malam 5, tamu Wati, upah 140), Malam Festival (3 pelanggan, pidato, ending Penjaga Batas Kota), Shift Bonus (85 koin), Mode Lembur (skor 1080, tiga nyawa habis), simpan-muat, tujuh simpanan rusak ditolak, dan 15 kartu pos diambil dengan syarat waktu/cuaca/dunia masing-masing.
- **`lessons.js`: lulus.** OKLab snap ke palet data 9 warna; air 887 petak dengan level kedalaman 457/225/120/85 dan lapisan dekor 414 piksel; 30 look karakter, 9 gaya siluet, outline aktor 69 piksel, layer celemek aktif; bayangan awan 24.160 piksel dan berkas matahari pagi 24.771 piksel; lampu 5 pita alpha; kamera grid 480 x 270 dengan sisa geser hanya diagnostik. Enam tangkapan layar bukti di `bukti/lessons/`.
- **`atlas.js`: lulus.** Atlas Transit asli di iframe layar penuh: peta 2400 x 1350 termuat dan kanvas tergambar, 10 lin, 42 stasiun, 13 rel, 6 tol, 51 kendaraan; 8 Jump Lokasi mengubah kamera; misi Dijkstra menghasilkan rute, ekspres berangkat pada 4x dan skor/streak bertambah; jam melompat ke Senja/Malam dan siklus Siang/Senja/Malam/Auto; Pause dan 1x/2x/4x; 8 layer; 10 baris legenda dengan filter Rel Saja/Tol Saja/Semua; gaya garis; suara; zoom roda/tombol dan seret; modal Armada 10 kartu + suasana malam; ekspor PNG; tombol ← Kasir 24, Kisah Warga, dan chip ← Atlas. Edit Jalur: 19 opsi awal, pilih lewat dropdown, tambah KRL menjadi 14 rel, 52 kendaraan, 11 legenda, tambah tol menjadi 7 tol, 55 kendaraan, hitungan tol legenda 26; klik Hapus pertama mengaktifkan konfirmasi dan ganti pilihan membatalkannya; hapus tol baru dan rel baru mengembalikan 13 rel, 6 tol, 51 kendaraan, 10 legenda; hapus KRL Lin Bogor asli menjadi 12 rel, 48 kendaraan, 9 legenda. HP 390 x 844: zoom 2x, panel dan legenda terlipat, toolbar dua baris, popover jam, panel, Tambah dan Hapus Jalur lewat sentuh, kisah, tanpa luapan. Lanskap 844 x 390 lulus. 0 error.
- **`raya.js`: lulus.** R1 desktop: judul → Atlas → Kisah Warga → intro, 18 stasiun, 6 babak, 18 kisah, 19 cast, ending Penjaga Jalur Raya, 7/7 jalur menyala, simpan-muat, replay tanpa hadiah ganda. R2 integrasi panel Peta: Atlas terbuka, dunia dan waktu game dijeda, Kisah Warga membuka kisah, bonus bintang 12 menjadi 2 tiket hanya sekali, waktu lanjut setelah ditutup. R3 HP 390 x 844 sentuh, R4 360 x 740, 320 x 568, 844 x 390, 667 x 375 tanpa luapan. R5 file tunggal offline: frame Atlas dari `srcdoc` termuat dan tergambar, Tambah Jalur (13 menjadi 14 rel, 11 legenda, 52 kendaraan) dan Hapus Jalur (kembali 13 rel, 10 legenda, 51 kendaraan) jalan offline, peta kisah dan atlas cast termuat, 0 permintaan jaringan.
- **`playthrough.js`: lulus.** Main nyata dari judul sampai ending dengan keyboard, klik, joystick, dan dialog: jalan kaki keluar Kamar Awan dan tidur di kasur, bicara dengan Bu Ratna, Malam 1 dengan tombol cepat `1-9`, keypad, salah hitung, dan jawaban benar, lalu semua malam lewat klik kartu dan keypad asli; masuk Warkop lewat pintu, ikuti utas, bayar tiga slot tiap proyek lewat dialog, mancing lewat tombol Lempar/Tarik, ambil foto lewat modal, buka laci lewat keyboard, beli camilan dan beri hadiah ke 9 warga lewat modal hadiah. Hasil: 18/18 bintang, 5/5 utas, 3/3 proyek, 14 hati, ending **Penjaga Batas Kota**, lanjut Shift Bonus dan Mode Lembur (skor 1080). Waktu jalan 477,0 detik karena memakai input nyata.
- **`mobile.js`: lulus.** Di 390 x 844 sentuh: judul, mulai, joystick menggerakkan pemain, tombol A membuka dialog, pilihan dialog, briefing, kasir (pindai, keypad, salah hitung, hasil) lewat tap; Jurnal, Peta, Toko, Tas, Buku Titipan, Kartu Pos, Mancing, Menu muat tanpa luapan. Di 844 x 390, 360 x 740, 320 x 568, 667 x 375: tanpa luapan mendatar, HUD kiri dan kanan tidak bertabrakan, joystick dan tombol A di layar, panel serta kartu kasir muat, 13 kartu barang tetap bisa di-tap.
- **`edge.js`: lulus.** File tunggal `dist/kasir-24-batas-kota.html` dibuka lewat `file://`: 0 permintaan jaringan, mulai main, simpan, muat ulang, Lanjutkan. Audio berpindah judul/desa/malam/festival; toggle musik/suara/efek layar bekerja. Input terisolasi saat dialog/modal, blur melepas tombol, ubah ukuran jendela menjaga kanvas 480 x 270. Kasus tepi kasir (tombol liar, centang 7 angka, hapus, barang salah, pindai ganda, kembalian kosong/kurang, 5 pelanggan kabur -> 1 bintang, upah 40), pilihan dialog nonaktif tidak bisa dipicu, hadiah/toko/proyek ditolak dengan aman, laci menolak kode pendek/salah, foto menolak waktu yang belum pas, mancing terkunci di muara sebelum Pintu Air, empang tutup malam, ikan lolos saat telat menarik dan bisa dilempar lagi, tidur otomatis pukul 24.00, baring sampai pukul 17.00.
- **`capture.js`: lulus.** 27 tangkapan layar kurasi desktop dan 7 kurasi HP, tanpa error halaman.
- **Uji online langsung (30 Desember 2026): lulus.** Lihat bagian "Bukti Online" di bawah.

## Struktur File

- `site/index.html`: kerangka halaman, HUD, layar judul Hiruk Pikuk Jakarta (Mulai Karier, Lanjutkan, Mulai Baru, Peta Jakarta), dialog, overlay Atlas Transit, meta judul dan pratinjau.
- `site/style.css`: tema pixel, judul baru, overlay Karier Awan `.kar-*`, tata letak desktop/HP.
- `site/js/world.js`: peta 192 x 128, lima interior (Kamar Awan, Warkop Pojok, Bengkel Jaya, Balai Warga, Rumah Kakek Wira), properti, collision, interaksi, state dinamis proyek dan utas.
- `site/js/art-tiles.js`: tile tanah, air, aspal, paving, sawah kering, ikon barang.
- `site/js/art-world.js`: pohon, karakter, potret, properti lama yang dipakai ulang.
- `site/js/art-city.js`: 13 bangunan kota dan simpang, 5 bangunan pinggiran, lapak, papan proyek, panggung, stan, angkot, gerbang, gapura, lentera, perahu, properti interior, 11 tampilan warga tambahan.
- `site/js/art-scenes.js`: latar judul animasi, adegan festival/ending, peta mini, 15 gambar kartu pos prosedural.
- `site/js/data.js`: produk, promo, enam malam dan 36 pelanggan, warga, utas, proyek, foto, ikan, rute, gosip, ending.
- `site/js/story.js`: dialog warga, adegan tiap malam, utas, proyek, festival.
- `site/js/audio.js`: 4 lagu chiptune dan efek suara WebAudio.
- `site/js/engine.js`: mesin game, kasir, utas, proyek, foto, mancing, rute, simpan, API uji.
- `site/js/render.js`: render dunia, cahaya malam, cuaca, partikel, hewan.
- `site/js/art-lessons.js`: tujuh pelajaran video dalam kode: dekor tanah, kedalaman air, outline aktor, OKLab, lampu berpita, awan dan berkas cahaya, sisa geser kamera.
- `site/raya-transit.html`: aplikasi Atlas Transit dari kode pemilik (peta, data, sprite, panel, toolbar, legenda, modal Armada, PNG) plus jembatan ← Kasir 24 / Kisah Warga dan tata letak HP.
- `site/map-raya-atlas.webp`: gambar peta Gemini milik pemilik, 2400 x 1350, 855.542 byte.
- `site/js/raya-transit-host.js`: overlay layar penuh, iframe Atlas, pause/resume, Escape, dan jembatan pesan.
- `site/js/raya.js`: mode kisah Jalur Raya: data 7 jalur, 18 stasiun, 6 babak, 18 kisah, aturan tiket dan perjalanan, simpanan `bk.raya.v1`, layar kisah bergaya gelap, chip ← Atlas, ending, dan kamera.
- `site/js/raya-atlas.js`: mesin visual peta kisah 960 x 540 dan sprite armada piksel.
- `site/js/raya-cast.js`: atlas 19 sprite Paperdoll Koleksi 100 (PNG tertanam, 98.864 byte JS) hasil `scripts/build-raya-cast.py`.
- `site/js/karier-data.js`: data Karier Awan: 8 bab, 30 kerjaan Bursa Kerja, 4 tier, intro, ending.
- `site/js/karier.js`: mesin Karier Awan: overlay, kartu cerita, pilihan, simpanan `hk.karier.v1`, ikon kerjaan piksel, potret Awan, dan jembatan ke Peta Jakarta, Kisah Warga, serta Toko Berkah 24.
- `site/js/ui-panels.js`, `site/js/ui-core.js`, `site/js/main.js`: panel, input, loop, tombol Karier Awan, Peta Jakarta, edit jalur, dan ekspos `__lk.Karier`.
- `dist/kasir-24-batas-kota.html` dan `dist/index.html`: versi satu file siap dibuka langsung.
- `hosting/`: isi yang dipublikasikan ke openbot.site (`index.html` dan `cover.png`).
- `scripts/build-single.js`, `scripts/cover.js`, `scripts/build-raya-cast.py`: pembuat build tunggal, sampul 1200 x 630, dan atlas karakter.
- `tests/`: sembilan skrip uji (`karier`, `logic`, `lessons`, `raya`, `atlas`, `playthrough`, `mobile`, `edge`, `capture`) ditambah `util.js`.
- `bukti/`: tangkapan layar kurasi dan mentah; `bukti/lessons/` berisi enam bukti pelajaran video; `bukti/raya/` berisi 32 berkas bukti Jalur Raya: 13 tangkapan alur kisah, peta mentah `peta-batas-kota-raya-960.png`, dan 18 tangkapan Atlas Transit `atlas-01` sampai `atlas-18`; `bukti/karier/` berisi 13 tangkapan layar Karier Awan `karier-01` sampai `karier-13`.
- `peta-jalur-raya.md`, `laporan-jalur-raya-2026-12.md`, `cerita-hiruk-pikuk-jakarta.md`: rancangan peta, laporan penerapan, dan dokumen cerita Karier Awan.
- `cover.png`: sampul 1200 x 630.
- `README.md`: dokumen ini.

## Catatan Teknis

- Kanvas internal 480 x 270, tile 16 px, dunia 192 x 128 petak, `image-rendering: pixelated`.
- 1 menit game = 0.6 detik nyata; hari 06.00-24.00 lalu otomatis tidur di Kamar Awan kalau lupa. Shift cerita 17.00-21.00. Setelah Malam 2, Papan Titipan buka satu rute per hari.
- Cuaca mengikuti malam cerita berikutnya: hujan di hari Malam 3, cerah di hari Malam Festival, hari lain cerah/berawan/hujan bergilir. Hujan menambah suasana dan syarat beberapa kartu pos.
- Uang kasir dan harga barang memakai Rupiah; upah dan belanja memakai koin upah. Harga barang di toko 4-18 koin, Sepeda Ontel 150 koin, Celemek Kasir 100 koin, slot proyek 12/16/20 koin.
- Ending: **Penjaga Batas Kota** kalau bintang >= 14, hati warga >= 12, dan 5 utas selesai; **Jembatan Dua Kampung** kalau bintang >= 9 dan minimal 3 utas selesai; selain itu **Toko yang Bertahan**. Hati dihitung 10 poin per hati, maksimal 5 per warga (45 total).
- Laci tua memakai kode `170408`. Laci bisa dicoba setelah tiga malam pertama selesai; tiga struk: dari Dewi (otomatis setelah Malam 3), Pak Jaya, dan Sari.
- Simpanan memakai kunci `bk.kasir.save.v1` dan pengaturan `bk.settings.v1`; simpanan Jalur Raya memakai `bk.raya.v1`; simpanan Karier Awan memakai `hk.karier.v1` (current, done, jobs, visited) supaya tidak saling menimpa. Simpanan versi lama (`lk.kasir.save.v2`) atau rusak ditolak aman.
- API uji tersedia di `window.__lk.api`, `window.__lk.Raya`, `window.__lk.RayaTransit`, dan `window.__lk.Karier` (dipakai skrip uji, bukan bagian tampilan pemain).

## Batas dan Sisa Pekerjaan

- Belum diuji di HP fisik, browser selain Chromium, atau oleh penguji luar; audio belum ditinjau manusia.
- Bahasa game hanya Indonesia.
- Toko Berkah 24 dilayani lewat meja kasir di depan toko, bukan interior terpisah. Interior yang bisa dimasuki: Kamar Awan, Warkop Pojok, Bengkel Jaya, Balai Warga, dan Rumah Kakek Wira. Perpustakaan, Kantor Pos, Klinik, Kantor, Kafe, dan ruko memakai fasad hidup dengan papan/loket interaktif, sesuai desain "cukup fasad hidup".
- Naskah lima utas dan enam malam diadaptasi dari paket Tinta di `proyek/kasir-24-batas-kota/cerita-dan-teks/`, diringkas agar pas dengan tempo bermain; beberapa adegan pilihan ganda menjadi satu pilihan atau narasi.
- Kerangka 21 hari Gagas (Papan Warga, Dapur Toko, retur barang, Menu Spesial, Pasar Minggu, Malam Pasar, 12 warga inti x 4 babak) belum diadopsi di build ini. Yang sudah masuk dari paket Gagas: kontrak kepadatan (peta luas, isi tiap layar, warga latar, perubahan dunia), promo ganda, pelanggan terburu-buru, Shift Bonus, Mode Lembur, dan jurnal foto.
- Outreach/turnamen online tidak ada; ini game single-player luring yang disimpan di browser masing-masing.
- Link hosting aktif 30 hari sejak publikasi terakhir. Kalau pemilik minta diperpanjang, publish ulang folder `hosting/` dengan judul dan deskripsi yang sama.
- Layar Jalur Raya menjalankan Atlas Transit dari kode dan peta Jabodetabek pemilik. Mode kisah 7 jalur/18 stasiun tetap dunia fiksi Batas Kota Raya dan bukan dunia top-down baru yang bisa dijelajahi dengan joystick; peta top-down game utama tetap 192 x 128. 81 karakter Koleksi 100 lainnya belum dipakai di mode kisah. Pinch-zoom dua jari belum ada. Belum ada uji manusia, HP fisik, Firefox, atau Safari untuk mode ini.
- Hasil Tambah Jalur, Hapus Jalur, dan geser titik di Edit Jalur berlaku di sesi peta saat ini dan belum disimpan otomatis; muat ulang mengembalikan 10 lin awal. Pakai Salin JSON Jalur & Tol untuk menyimpan hasil editan.
- Karier Awan adalah cerita pilihan interaktif, bukan simulator tiap pekerjaan. Delapan bab dan 30 kerjaan Bursa berisi naskah pilihan, bukan mini-game terpisah; gameplay penuh tetap ada di shift kasir open world Toko Berkah 24 dan Atlas Transit. Bab yang belum selesai mulai dari awal bab saat dibuka lagi.
- Nama wilayah lama Gumelar, Sukamaju, dan Batas Kota tetap dipakai di dalam dunia kasir open world dan Kisah Warga; judul besar game sudah Hiruk Pikuk Jakarta.

## Kredit

Dibuat orisinal oleh Studio Pixel lewat kode. Arah dunia "Batas Kota" dari Bumi, kontrak kepadatan dan ekonomi dari Gagas, paket cerita dan teks dari Tinta (lima utas, enam malam, warga, kartu pos, UI). Mode Jalur Raya memakai masukan topologi dan aturan peta dari Bumi, premis dan arc dari Tinta, serta 19 sprite Paperdoll Koleksi 100 karya Studio Pixel. Karier Awan (Hiruk Pikuk Jakarta): premis, delapan bab, 30 kerjaan Bursa Kerja, ikon piksel, dan teks ditulis orisinal oleh Pixel. Integrasi, peta kisah piksel, UI, mesin, dan pengujian oleh Pixel. Layar Atlas Transit memakai kode dan gambar peta kiriman pemilik, dipasang ke dalam game oleh Pixel.

## Bukti Online

- **URL publik (link lama, isi baru):** https://kasir-24-lembah-kecil-game-pixel-art-open-world-3uzexc9uw3.openbot.site
- **Status hosting:** aktif, 2 file (`index.html` 2.398.592 byte, `cover.png` 528.463 byte), total 2.927.055 byte, aktif 30 hari sampai 29 Januari 2027. Judul situs: "Hiruk Pikuk Jakarta", deskripsi menyebut Karier Awan, Bursa Kerja 30 kerjaan, Atlas Transit, Toko Berkah 24, dan 18 kisah warga. Slug URL masih memakai nama lama karena link yang sama dipertahankan.
- **Cek unduhan langsung:** `index.html` balas HTTP 200, 2.398.592 byte, md5 `21f9957f1aa8927d58b82e79b913c808`, identik dengan `hosting/index.html`. `cover.png` balas HTTP 200, 528.463 byte, md5 `6b6db2f40de9732d47550a4d0b1e9468`, identik dengan `hosting/cover.png`.
- **Uji browser online desktop 1280 x 720 (30 Desember 2026):** judul halaman dan og:title Hiruk Pikuk Jakarta, logo HIRUK PIKUK JAKARTA, tombol Mulai Karier tampil; Karier Awan terbuka di bab 1 Sapu Pagi di Halte, pilihan A/B, selesai, simpan progres; reload menampilkan Lanjut Bab 2 dan membuka Paket Sebelum Hujan; tautan Peta Jakarta membuka Atlas Transit di atas Karier lalu kembali, tautan Kisah Warga membuka 18 kisah lalu kembali, Peta Jakarta dari judul juga jalan. 0 error halaman, 0 permintaan gagal.
- **Uji browser online HP 390 x 844 sentuh (30 Desember 2026):** judul Hiruk Pikuk Jakarta muat dalam layar, Mulai Karier bisa di-tap; Karier Awan terbuka tanpa luapan dengan tab bawah Kisah/Tangga/Kerja (44 px+), bab 1 selesai lewat tap dan tersimpan, tab Tangga dan Kerja tampil, tutup kembali ke judul. 0 error halaman, 0 permintaan gagal.
- **Bukti:** `bukti/live/01-online-judul.png` sampai `09-online-hp-danau.png` (01 judul dan 04 judul HP diperbarui ke Hiruk Pikuk Jakarta), `10-online-jalur-raya-intro.png` sampai `21-online-edit-hp.png` (Atlas, Edit Jalur, Kisah Warga), lalu `22-online-karier-bab1.png`, `23-online-karier-pilihan.png`, `24-online-karier-selesai.png`, `25-online-karier-hp.png`, `26-online-karier-hp-selesai.png`, dan `27-online-karier-hp-tangga.png`.
