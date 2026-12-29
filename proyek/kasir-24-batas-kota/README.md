# Kasir 24: Batas Kota

> Salinan simpan di repo: file main ada di `kasir-24-batas-kota-pemain.html` (sama dengan `dist/kasir-24-batas-kota.html` di proyek). Rancangan peta wilayah ada di `peta-jalur-raya.md`, laporan penerapan di `laporan-jalur-raya-2026-12.md`, dan laporan tujuh pelajaran video di `laporan-pelajaran-video-2026-12.md`. Proyek lengkap, tes, dan seluruh bukti ada di `/var/lib/openbot/OpenBot/Shared/studio-pixel/kasir-24-batas-kota/`.
>
> **Pembaruan 30 Desember 2026 - Atlas Transit dari kode pemilik + Edit Jalur Tambah/Hapus:** layar Jalur Raya menjalankan aplikasi Atlas Transit kiriman pemilik (peta Gemini 2400 x 1350, 10 lin legenda, 42 stasiun, 51 kendaraan, misi komuter, layer, jam, modal Armada, PNG) di iframe layar penuh. Mode Edit Jalur sekarang punya tombol + Tambah Jalur (KRL, MRT, LRT, Whoosh, atau Tol) dan Hapus Jalur dengan konfirmasi klik kedua; legenda dan kendaraan ikut berubah. Mode kisah 7 jalur/18 stasiun tetap ada lewat tombol Kisah Warga. Bukti baru ada di `bukti/raya/atlas-01-desktop.png` sampai `atlas-18-hp-edit-jalur.png` dan `bukti/live/10-online-jalur-raya-intro.png` sampai `21-online-edit-hp.png`.

Game kasir pixel art open world: **dua dunia, satu simpang, satu toko yang selalu menyala.**

Kota Gumelar di utara. Pinggiran Sukamaju di selatan. Toko Berkah 24 berdiri di simpang batas kota. Siang kamu jadi jembatan warga kota dan kampung. Malam kamu memegang kasir, tempat dua dunia itu duduk di kursi yang sama.

Versi 4.3 "Jalur Raya" memperluas Batas Kota ke skala wilayah metropolitan. Game inti 3.0 tetap utuh: peta 192 x 128 petak, enam malam kasir, lima utas cerita warga, tiga proyek bersama, jurnal foto, mancing, Jasa Titip, Meja Warkop, tiga akhir, dan mode setelah tamat. Di atasnya sekarang ada **Jalur Raya**: layar peta menjalankan **Atlas Transit** dari kode pemilik (peta ilustratif, 10 lin legenda, 42 stasiun, armada piksel, misi komuter, layer, jam), lalu tombol **Kisah Warga** membuka mode kisah dengan peta Batas Kota Raya 960 x 540, tujuh jalur transit, 18 stasiun, 19 warga dari Paperdoll Koleksi 100, enam babak cerita, dan ending Penjaga Jalur Raya.

> **Main online sekarang:** https://kasir-24-lembah-kecil-game-pixel-art-open-world-3uzexc9uw3.openbot.site
>
> Link lama tetap dipakai supaya tidak berubah. Isinya sudah diganti ke versi Batas Kota + Jalur Raya dan judul situsnya dipertahankan.

## Status

- Versi: 4.3 "Kasir 24: Batas Kota + Jalur Raya - Atlas Transit dari kode pemilik + Edit Jalur Tambah/Hapus", bisa dimainkan dari judul sampai ending game utama dan ending mode kisah Jalur Raya.
- Pembaruan 29 Desember 2026: tujuh pelajaran video Pixel Forge diterapkan (dekor tile, layer karakter, OKLab, outline selektif, air berlapis, cahaya suasana, kamera grid), lalu ditambah mode Jalur Raya dengan 7 jalur transit, 18 stasiun, dan 19 karakter Koleksi 100.
- Pembaruan 30 Desember 2026: layar Jalur Raya sekarang menjalankan aplikasi **Atlas Transit milik pemilik** langsung di iframe layar penuh (`site/raya-transit.html`): gambar peta Gemini milik pemilik, 10 lin legenda, 42 stasiun, 51 kendaraan, misi komuter Dijkstra, 8 layer, jam, modal Armada 10 kartu, dan ekspor PNG. Mode kisah 7 jalur/18 stasiun tetap ada lewat tombol **Kisah Warga**. Di Edit Jalur sekarang ada **+ Tambah Jalur** (Rel KRL Komuter, MRT, LRT, Whoosh, atau Jalan Tol) dan **Hapus Jalur** (konfirmasi klik kedua dalam 5 detik) yang langsung memperbarui peta, legenda, armada, dan ekspor JSON.
- Sudah diuji di Chromium desktop (1280 x 720) dan ukuran layar HP 390 x 844, 844 x 390, 360 x 740, 320 x 568, 667 x 375.
- Sudah online di hosting OpenBot (masa aktif 30 hari, bisa diperpanjang dengan publish ulang).
- Semua aset game inti dan mode kisah dibuat lewat kode: sprite, tile kota dan pinggiran, 13 bangunan kota dan simpang, 5 bangunan pinggiran, properti jalan, potret 29 karakter, ikon 13 produk, 15 gambar kartu pos prosedural, latar judul, peta mini, peta kisah Batas Kota Raya, UI, musik, dan efek suara. Mode kisah memakai 19 sprite resmi Paperdoll Koleksi 100 Studio Pixel yang dikemas jadi satu atlas. Layar Atlas Transit memakai gambar peta Gemini milik pemilik (WebP 2400 x 1350) dan kode Atlas yang dikirim pemilik. Font pixel memakai font orisinal Studio Pixel. Tanpa aset pihak ketiga lain dan tanpa internet saat bermain.

## Apa yang baru dibanding versi lama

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

## Jalur Raya: Atlas Transit dan Kisah Warga (diperbarui 30 Desember 2026)

Dokumen rancangan lengkap ada di `peta-jalur-raya.md`. Ringkasnya:

- **Cara buka:** tombol **Jalur Raya** di layar judul, tombol **Buka Peta Jalur Raya** di panel Peta, atau menu Jeda. Bisa dibuka kapan saja, tidak menunggu tamat. Dunia game utama otomatis dijeda selama Atlas atau layar kisah terbuka. Dari Atlas, tombol **Kisah Warga** membuka mode kisah; tombol **← Kasir 24** atau Escape kembali ke judul.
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
2. Klik **Mulai Baru**, baca narasi kamar, keluar kamar, temui Bu Ratna di depan Toko Berkah 24.
3. Pilih "Siap, mulai malam pertama", lalu selesaikan briefing dan Malam 1 di meja kasir.
4. Setelah Malam 3 dan tiga struk lengkap (Dewi, Pak Jaya, Sari), buka laci tua di Meja Kasir dengan kode `170408`.
5. Siang hari, selesaikan lima utas Buku Titipan, isi tiga proyek bersama, atau kejar 12 kartu pos + 3 bonus, ikan, rute titipan, dan Meja Warkop.
6. Setelah Malam 5, selesaikan Malam Festival. Tiga akhir menanti, lalu jelajah bebas, Shift Bonus, dan Mode Lembur.
7. Kapan pun, klik **Jalur Raya** di judul atau **Buka Peta Jalur Raya** di panel Peta untuk membuka **Atlas Transit**. Di sana kamu bisa menjelajah peta, menghitung rute, mengirim ekspres, mengatur layer dan jam, melihat Armada, dan ekspor PNG. Klik **Kisah Warga** untuk membuka stasiun dengan Tiket Jalur, naik lin, mendengar kisah warga, dan menyalakan tujuh jalur sampai ending **Penjaga Jalur Raya**; chip **← Atlas** mengembalikan ke peta Atlas.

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

Semua uji memakai Playwright Chromium. Tangkapan layar mentah ada di `bukti/playthrough/` dan `bukti/mobile/`; kurasi ada di `bukti/` (27 desktop) dan `bukti/mobile/` (7 kurasi + 19 tangkapan uji mobile); tangkapan uji playthrough (28 berkas) ada di `bukti/playthrough/`, bukti tujuh pelajaran (6 berkas) di `bukti/lessons/`, bukti Jalur Raya (32 berkas: 13 alur kisah, peta mentah 960 x 540, 18 tangkapan Atlas Transit) di `bukti/raya/`, dan bukti online (21 berkas) di `bukti/live/`.

- **`logic.js`: lulus.** Data 13 produk dan enam malam dengan 36 pelanggan; total dan kembalian tiap pelanggan dihitung ulang dan cocok; lima tamu utas Malam 5; 9 warga bernama dan 18 warga latar semua jadwalnya di petak yang bisa diinjak (kecuali Bakri di balik konter dan warga berkondisi); peta 192 x 128 dengan 653 pohon (316 di Rimba Tipis); semua titik penting terjangkau dari Toko (jarak BFS terjauh 107 petak); gerbang, jembatan, sawah, panggung, dan stan berubah di state dinamis; seluruh alur permainan lewat API: pembuka, Malam 1 (salah pindai, salah hitung, promo, 3 bintang, upah 110), Hari 2 (utas Pasar Subuh, Malam 2 QRIS dan pelanggan buru-buru, rute titipan 3 alamat, proyek Lampu Gang, utas Angkot Terakhir), Hari 3 hujan (foto Warkop, Malam 3, tiga struk, laci kode salah lalu 170408, Buku Titipan, Pintu Air dan jembatan, tiga potret kebun, resep sup, lentera), Hari 4 (Malam 4, pameran Warkop, panggung, 5 utas selesai), Hari 5 (Malam 5, tamu Wati, upah 140), Malam Festival (3 pelanggan, pidato, ending Penjaga Batas Kota), Shift Bonus (85 koin), Mode Lembur (skor 1080, tiga nyawa habis), simpan-muat, tujuh simpanan rusak ditolak, dan 15 kartu pos diambil dengan syarat waktu/cuaca/dunia masing-masing.
- **`lessons.js`: lulus.** OKLab snap ke palet data 9 warna; air 887 petak dengan level kedalaman 457/225/120/85 dan lapisan dekor 414 piksel; 30 look karakter, 9 gaya siluet, outline aktor 69 piksel, layer celemek aktif; bayangan awan 24.160 piksel dan berkas matahari pagi 24.771 piksel; lampu 5 pita alpha; kamera grid 480 x 270 dengan sisa geser hanya diagnostik. Enam tangkapan layar bukti di `bukti/lessons/`.
- **`atlas.js`: lulus.** Atlas Transit asli di iframe layar penuh: peta 2400 x 1350 termuat dan kanvas tergambar, 10 lin, 42 stasiun, 13 rel, 6 tol, 51 kendaraan; 8 Jump Lokasi mengubah kamera; misi Dijkstra menghasilkan rute, ekspres berangkat pada 4x dan skor/streak bertambah; jam melompat ke Senja/Malam dan siklus Siang/Senja/Malam/Auto; Pause dan 1x/2x/4x; 8 layer; 10 baris legenda dengan filter Rel Saja/Tol Saja/Semua; gaya garis; suara; zoom roda/tombol dan seret; modal Armada 10 kartu + suasana malam; ekspor PNG; tombol ← Kasir 24, Kisah Warga, dan chip ← Atlas. Edit Jalur: 19 opsi awal, pilih lewat dropdown, tambah KRL menjadi 14 rel, 52 kendaraan, 11 legenda, tambah tol menjadi 7 tol, 55 kendaraan, hitungan tol legenda 26; klik Hapus pertama mengaktifkan konfirmasi dan ganti pilihan membatalkannya; hapus tol baru dan rel baru mengembalikan 13 rel, 6 tol, 51 kendaraan, 10 legenda; hapus KRL Lin Bogor asli menjadi 12 rel, 48 kendaraan, 9 legenda. HP 390 x 844: zoom 2x, panel dan legenda terlipat, toolbar dua baris, popover jam, panel, Tambah dan Hapus Jalur lewat sentuh, kisah, tanpa luapan. Lanskap 844 x 390 lulus. 0 error.
- **`raya.js`: lulus.** R1 desktop: judul → Atlas → Kisah Warga → intro, 18 stasiun, 6 babak, 18 kisah, 19 cast, ending Penjaga Jalur Raya, 7/7 jalur menyala, simpan-muat, replay tanpa hadiah ganda. R2 integrasi panel Peta: Atlas terbuka, dunia dan waktu game dijeda, Kisah Warga membuka kisah, bonus bintang 12 menjadi 2 tiket hanya sekali, waktu lanjut setelah ditutup. R3 HP 390 x 844 sentuh, R4 360 x 740, 320 x 568, 844 x 390, 667 x 375 tanpa luapan. R5 file tunggal offline: frame Atlas dari `srcdoc` termuat dan tergambar, Tambah Jalur (13 menjadi 14 rel, 11 legenda, 52 kendaraan) dan Hapus Jalur (kembali 13 rel, 10 legenda, 51 kendaraan) jalan offline, peta kisah dan atlas cast termuat, 0 permintaan jaringan.
- **`playthrough.js`: lulus.** Main nyata dari judul sampai ending dengan keyboard, klik, joystick, dan dialog: jalan kaki keluar Kamar Awan dan tidur di kasur, bicara dengan Bu Ratna, Malam 1 dengan tombol cepat `1-9`, keypad, salah hitung, dan jawaban benar, lalu semua malam lewat klik kartu dan keypad asli; masuk Warkop lewat pintu, ikuti utas, bayar tiga slot tiap proyek lewat dialog, mancing lewat tombol Lempar/Tarik, ambil foto lewat modal, buka laci lewat keyboard, beli camilan dan beri hadiah ke 9 warga lewat modal hadiah. Hasil: 18/18 bintang, 5/5 utas, 3/3 proyek, 14 hati, ending **Penjaga Batas Kota**, lanjut Shift Bonus dan Mode Lembur (skor 1080). Waktu jalan 436,1 detik karena memakai input nyata.
- **`mobile.js`: lulus.** Di 390 x 844 sentuh: judul, mulai, joystick menggerakkan pemain, tombol A membuka dialog, pilihan dialog, briefing, kasir (pindai, keypad, salah hitung, hasil) lewat tap; Jurnal, Peta, Toko, Tas, Buku Titipan, Kartu Pos, Mancing, Menu muat tanpa luapan. Di 844 x 390, 360 x 740, 320 x 568, 667 x 375: tanpa luapan mendatar, HUD kiri dan kanan tidak bertabrakan, joystick dan tombol A di layar, panel serta kartu kasir muat, 13 kartu barang tetap bisa di-tap.
- **`edge.js`: lulus.** File tunggal `dist/kasir-24-batas-kota.html` dibuka lewat `file://`: 0 permintaan jaringan, mulai main, simpan, muat ulang, Lanjutkan. Audio berpindah judul/desa/malam/festival; toggle musik/suara/efek layar bekerja. Input terisolasi saat dialog/modal, blur melepas tombol, ubah ukuran jendela menjaga kanvas 480 x 270. Kasus tepi kasir (tombol liar, centang 7 angka, hapus, barang salah, pindai ganda, kembalian kosong/kurang, 5 pelanggan kabur -> 1 bintang, upah 40), pilihan dialog nonaktif tidak bisa dipicu, hadiah/toko/proyek ditolak dengan aman, laci menolak kode pendek/salah, foto menolak waktu yang belum pas, mancing terkunci di muara sebelum Pintu Air, empang tutup malam, ikan lolos saat telat menarik dan bisa dilempar lagi, tidur otomatis pukul 24.00, baring sampai pukul 17.00.
- **`capture.js`: lulus.** 27 tangkapan layar kurasi desktop dan 7 kurasi HP, tanpa error halaman.
- **Uji online langsung (30 Desember 2026): lulus.** Lihat bagian "Bukti Online" di bawah.

## Struktur File

- `site/index.html`: kerangka halaman, HUD, layar judul, dialog, overlay iframe Atlas Transit, meta judul dan pratinjau.
- `site/style.css`: tema pixel dan tata letak desktop/HP.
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
- `site/js/ui-panels.js`, `site/js/ui-core.js`, `site/js/main.js`: panel, input, loop, tombol Peta dan Menu ke Jalur Raya.
- `dist/kasir-24-batas-kota.html` dan `dist/index.html`: versi satu file siap dibuka langsung.
- `hosting/`: isi yang dipublikasikan ke openbot.site (`index.html` dan `cover.png`).
- `scripts/build-single.js`, `scripts/cover.js`, `scripts/build-raya-cast.py`: pembuat build tunggal, sampul 1200 x 630, dan atlas karakter.
- `tests/`: delapan skrip uji (`logic`, `lessons`, `raya`, `atlas`, `playthrough`, `mobile`, `edge`, `capture`) ditambah `util.js`.
- `bukti/`: tangkapan layar kurasi dan mentah; `bukti/lessons/` berisi enam bukti pelajaran video; `bukti/raya/` berisi 32 berkas bukti Jalur Raya: 13 tangkapan alur kisah, peta mentah `peta-batas-kota-raya-960.png`, dan 18 tangkapan Atlas Transit `atlas-01` sampai `atlas-18`.
- `peta-jalur-raya.md`, `laporan-jalur-raya-2026-12.md`: rancangan dan laporan penerapan Jalur Raya.
- `cover.png`: sampul 1200 x 630.
- `README.md`: dokumen ini.

## Catatan Teknis

- Kanvas internal 480 x 270, tile 16 px, dunia 192 x 128 petak, `image-rendering: pixelated`.
- 1 menit game = 0.6 detik nyata; hari 06.00-24.00 lalu otomatis tidur di Kamar Awan kalau lupa. Shift cerita 17.00-21.00. Setelah Malam 2, Papan Titipan buka satu rute per hari.
- Cuaca mengikuti malam cerita berikutnya: hujan di hari Malam 3, cerah di hari Malam Festival, hari lain cerah/berawan/hujan bergilir. Hujan menambah suasana dan syarat beberapa kartu pos.
- Uang kasir dan harga barang memakai Rupiah; upah dan belanja memakai koin upah. Harga barang di toko 4-18 koin, Sepeda Ontel 150 koin, Celemek Kasir 100 koin, slot proyek 12/16/20 koin.
- Ending: **Penjaga Batas Kota** kalau bintang >= 14, hati warga >= 12, dan 5 utas selesai; **Jembatan Dua Kampung** kalau bintang >= 9 dan minimal 3 utas selesai; selain itu **Toko yang Bertahan**. Hati dihitung 10 poin per hati, maksimal 5 per warga (45 total).
- Laci tua memakai kode `170408`. Laci bisa dicoba setelah tiga malam pertama selesai; tiga struk: dari Dewi (otomatis setelah Malam 3), Pak Jaya, dan Sari.
- Simpanan memakai kunci `bk.kasir.save.v1` dan pengaturan `bk.settings.v1`; simpanan Jalur Raya memakai `bk.raya.v1` supaya bisa dimainkan dari judul tanpa menimpa simpanan kasir. Simpanan versi lama (`lk.kasir.save.v2`) atau rusak ditolak aman.
- API uji tersedia di `window.__lk.api`, `window.__lk.Raya`, dan `window.__lk.RayaTransit` (dipakai skrip uji, bukan bagian tampilan pemain).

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

## Kredit

Dibuat orisinal oleh Studio Pixel lewat kode. Arah dunia "Batas Kota" dari Bumi, kontrak kepadatan dan ekonomi dari Gagas, paket cerita dan teks dari Tinta (lima utas, enam malam, warga, kartu pos, UI). Mode Jalur Raya memakai masukan topologi dan aturan peta dari Bumi, premis dan arc dari Tinta, serta 19 sprite Paperdoll Koleksi 100 karya Studio Pixel. Integrasi, peta kisah piksel, UI, mesin, dan pengujian oleh Pixel. Layar Atlas Transit memakai kode dan gambar peta kiriman pemilik, dipasang ke dalam game oleh Pixel.

## Bukti Online

- **URL publik (link lama, isi baru):** https://kasir-24-lembah-kecil-game-pixel-art-open-world-3uzexc9uw3.openbot.site
- **Status hosting:** aktif, 2 file (`index.html` 2.302.597 byte, `cover.png` 522.840 byte), total 2.825.437 byte, aktif 30 hari sampai 28 Januari 2027. Judul situs: "Kasir 24: Batas Kota", deskripsi menyebut Atlas Transit, Edit Jalur Tambah/Hapus, dan kisah Jalur Raya. Slug URL masih memakai nama lama karena link yang sama dipertahankan.
- **Cek unduhan langsung:** `index.html` balas HTTP 200, 2.302.597 byte, md5 `4015919772321c4258ec56704b29f033`, identik dengan `hosting/index.html`. `cover.png` balas HTTP 200, 522.840 byte, md5 `1ca3f6b8daa44c3866e1fdaf26258d35`, identik dengan `hosting/cover.png`.
- **Uji browser online desktop 1280 x 720 (30 Desember 2026):** judul memuat game, `Jalur Raya` membuka Atlas Transit layar penuh dengan peta siap, 42 stasiun, 51 kendaraan; modal Armada 10 kartu; jam lompat ke Senja; `Hitung Rute` menghasilkan rute; `Edit Jalur` membuka 19 opsi, `+ Tambah Jalur` KRL menaikkan rel 13 ke 14, legenda 10 ke 11, kendaraan 51 ke 52, lalu `+ Tambah Jalur` tol menaikkan tol 6 ke 7, kendaraan ke 55, hitungan tol legenda ke 26; tombol `Hapus Jalur` pertama berubah jadi `Yakin hapus? Klik lagi`, klik kedua menghapus Tol Baru 1 dan lalu Lin Baru 1 sampai kembali 13 rel, 6 tol, 51 kendaraan, 10 legenda. `Kisah Warga`, chip `← Atlas`, `← Kasir 24`, dan `Mulai Baru` tetap jalan. 0 error halaman, 0 permintaan gagal.
- **Uji browser online HP 390 x 844 sentuh (30 Desember 2026):** `Jalur Raya` membuka Atlas pada zoom 2.05x, toolbar dua baris muat, panel dan legenda terlipat dengan ikon ← di header, nol luapan mendatar; panel dibuka, `Edit Jalur` menampilkan `+ Tambah Jalur` dan `Hapus Jalur` yang muat di layar, tambah jalur menaikkan rel 13 ke 14, hapus mengembalikan ke 13, lalu `Kisah Warga` dan `← Atlas` serta ikon ← menutup ke judul. 0 error halaman, 0 permintaan gagal.
- **Bukti:** `bukti/live/01-online-judul.png` sampai `09-online-hp-danau.png`, ditambah `10-online-jalur-raya-intro.png`, `11-online-jalur-raya-peta.png`, `12-online-jalur-raya-kisah.png`, `13-online-hp-jalur-raya.png`, `14-online-atlas-peta.png`, `15-online-atlas-armada.png`, `16-online-atlas-hp.png`, `17-online-atlas-senja.png`, `18-online-atlas-rute.png`, `19-online-edit-tambah.png`, `20-online-edit-hapus.png`, dan `21-online-edit-hp.png`.