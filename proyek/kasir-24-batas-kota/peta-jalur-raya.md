# Peta Jalur Raya: Transportasi, Cerita, dan Visual

Tanggal: 29 Desember 2026, diperbarui 30 Desember 2026
Proyek: Hiruk Pikuk Jakarta (folder proyek `kasir-24-batas-kota`)
Status: mode Jalur Raya, Atlas Transit, Edit Jalur Tambah/Hapus, dan Karier Awan sudah dirakit dan diuji (versi 5.0)

> Sejak 30 Desember 2026, game berganti judul menjadi **Hiruk Pikuk Jakarta**. Mode Jalur Raya tampil di layar judul sebagai **Peta Jakarta** dan juga dibuka lewat Karier Awan atau menu Jeda. Cerita utama baru ada di `cerita-hiruk-pikuk-jakarta.md`: Karier Awan 8 bab + 30 kerjaan Bursa Kerja, yang menaut ke Atlas, 18 Kisah Warga, dan shift kasir Toko Berkah 24.

## 1. Maksud dan batas

Peta referensi dari pemilik dibaca sebagai kerangka wilayah metropolitan: teluk dan pelabuhan di utara, pusat kota padat di tengah, bandara dan kota satelit di barat, kawasan industri di timur, serta perbukitan dan gunung di selatan. Dari peta itu diambil **topologinya saja**: lima wilayah, jalur radial dan lingkar, serta hubungan utara-selatan. Tidak ada nama stasiun, logo, warna, label, atau gambar dari peta referensi yang disalin.

Hasilnya adalah **Batas Kota Raya**, perluasan wilayah Kasir 24: Batas Kota. Game inti tetap enam malam kasir di Simpang Batas dengan peta 192 x 128 petak. Jalur Raya menjadi lapisan regional yang bisa dibuka dari layar judul, panel Peta, atau menu Jeda.

## 2. Lima wilayah

| Wilayah | Peran | Landmark |
|---|---|---|
| Pesisir Utara | Pelabuhan, pasar ikan, mercusuar | Teluk Gumelar, Pelabuhan Muara, Mercusuar |
| Pusat Gumelar | Simpang, pasar pagi, terminal, bundaran | Simpang Batas, Pasar Pagi, Gumelar Tengah, Terminal Angkot, Taman Bundaran |
| Cakrawala Barat | Bandara dan kota satelit | Bandara Cakrawala, Terminal Cakrawala, Cakrawala Kota |
| Batas Timur | Kereta industri dan pabrik | Batas Timur, Kawasan Industri, Lembah Logam |
| Dataran Tinggi Selatan | Kebun, danau, perbukitan | Sukamaju, Danau Kaca, Bukit Pandang, Gunung Sepasang |

## 3. Tujuh jalur transit

| Kode | Nama | Warna | Moda | Urutan stasiun |
|---|---|---|---|---|
| S | Lin Selatan | Merah bata `#c04a3e` | KRL Komuter | Simpang Batas - Sukamaju - Danau Kaca - Bukit Pandang |
| B | Lin Barat | Ungu `#7656a3` | KRL Bandara | Simpang Batas - Cakrawala Kota - Terminal Cakrawala - Bandara Cakrawala |
| T | Lin Timur | Jingga `#d27a39` | KRL Industri | Simpang Batas - Batas Timur - Kawasan Industri - Lembah Logam |
| U | Lin Utara | Biru `#3e78b3` | KRL Pelabuhan | Gumelar Tengah - Kota Tua - Pasar Ikan Muara - Pelabuhan Muara - Mercusuar |
| M | MRT Gumelar | Hijau toska `#2e9587` | MRT | Gumelar Tengah - Taman Bundaran - Simpang Batas - Sukamaju |
| L | LRT Lingkar | Kuning mustard `#c9a035` | LRT lingkar | Bandara Cakrawala - Danau Kaca - Sukamaju - Batas Timur - Kawasan Industri |
| F | Bus Kota 24 | Hijau zaitun `#6f8b45` | Bus kota lingkar | Pasar Pagi - Gumelar Tengah - Terminal Angkot - Taman Bundaran - Simpang Batas - Pasar Pagi |

Tiap jalur dibedakan oleh tiga hal sekaligus: warna, kode huruf di lencana, dan bentuk garis. Bus Kota 24 memakai garis putus-putus krem di tengah, MRT dan LRT punya garis terang di tengah, sedangkan KRL memakai garis polos.

## 4. Delapan belas stasiun dan pemeran

Semua pemeran berasal dari lembar Paperdoll Koleksi 100 milik Studio Pixel (`koleksi-100`), bukan aset luar.

| Kode | Stasiun | Wilayah | Jalur | Pemeran | Judul kisah |
|---|---|---|---|---|---|
| H01 | Simpang Batas | Pusat | S, B, T, M, F | Oka (C014, Pegawai Stasiun) | Loket yang Menyala |
| P01 | Pasar Pagi Gumelar | Pusat | F | Baskara (C002, Pandai Roti) | Roti untuk Kereta Pertama |
| P02 | Gumelar Tengah | Pusat | U, M, F | Pandu (C038, Pengantar Surat) | Surat yang Salah Alamat |
| S01 | Sukamaju | Selatan | S, M, L | Asih (C077, Pemanen Teh) | Teh Pilihan Terakhir |
| S02 | Danau Kaca | Selatan | S, L | Ovi (C091, Pemandu Wisata) | Tiket ke Seberang Danau |
| S03 | Bukit Pandang | Selatan | S | Fikri (C028, Pemerhati Burung) | Kereta Hantu Bukit Pandang |
| B01 | Cakrawala Kota | Barat | B | Reza (C039, Penjual Kopi) | Kopi Sebelum Landas |
| B02 | Terminal Cakrawala | Barat | B | Tiara (C070, Pemandu Pos) | Paket Tanpa Nama Belakang |
| B03 | Bandara Cakrawala | Barat | B, L | Ulfa (C097, Teknisi Radio) | Suara dari Menara Radio |
| T01 | Batas Timur | Timur | T, L | Sekarwangi (C069, Pengrajin Batik) | Batik untuk Shift Subuh |
| T02 | Kawasan Industri | Timur | T, L | Candra (C025, Teknisi Lampu) | Lampu Lorong yang Mogok |
| T03 | Lembah Logam | Timur | T | Zafira (C100, Penjaga Menara) | Menara Jam Lembah Logam |
| U01 | Kota Tua | Utara | U | Citra (C054, Pelukis Potret) | Wajah di Dinding Stasiun |
| U02 | Pasar Ikan Muara | Utara | U | Bram (C048, Nelayan Pagi) | Ombak dan Kepala Ikan |
| U03 | Pelabuhan Muara | Utara | U | Kartika (C062, Pelaut Muda) | Kabut di Pelabuhan Muara |
| U04 | Mercusuar | Utara | U | Fajar (C005, Penjaga Mercusuar) | Mercusuar yang Lupa Berkedip |
| P03 | Taman Bundaran | Pusat | M, F | Kresna (C010, Pustakawan Senja) | Buku yang Dibaca Sambil Menunggu |
| P04 | Terminal Angkot | Pusat | F | Zaki (C046, Kurir Kilat) | Jadwal yang Saling Bersalaman |

Pemeran ke-19 adalah **Nirmala (C090, Penjaga Suar)** yang menjadi narator dan pembuka lembar ending **Penjaga Jalur Raya**.

## 5. Alur cerita dan transportasi

Premis: di halaman terakhir Buku Kakek Wira ada peta Batas Kota Raya yang tintanya belum kering. Tujuh jalur padam. Awan, kasir Toko Berkah 24, menyalakan stasiun satu per satu dan mendengar kisah warganya.

| Babak | Judul | Stasiun | Jalur yang menyala | Perubahan |
|---|---|---|---|---|
| 1 | Simpang yang Belum Tidur | Simpang Batas, Pasar Pagi, Gumelar Tengah | Awal Bus Kota 24 | Loket, papan pasar, dan surat pusat kota hidup |
| 2 | Kabar dari Bukit | Sukamaju, Danau Kaca, Bukit Pandang | Lin Selatan | Rel merah tembus sampai bukit |
| 3 | Paket Sebelum Fajar | Cakrawala Kota, Terminal Cakrawala, Bandara Cakrawala | Lin Barat dan LRT Lingkar | Bandara dan kota barat tersambung |
| 4 | Lampu Pabrik Jam Lima | Batas Timur, Kawasan Industri, Lembah Logam | Lin Timur | Pabrik, batik, dan menara jam menyala |
| 5 | Ombak Terakhir | Kota Tua, Pasar Ikan Muara, Pelabuhan Muara, Mercusuar | Lin Utara | Pesisir dan mercusuar kembali bekerja |
| 6 | Lingkar yang Menyala | Taman Bundaran, Terminal Angkot | MRT Gumelar dan Bus Kota 24 | Tujuh jalur menyala, ending terbuka |

Aturan transportasi:

- Pemain mulai dengan 1 Tiket Jalur dan Stasiun Simpang Batas sudah menyala.
- Stasiun baru dibuka dengan 1 Tiket Jalur jika bertetangga dengan stasiun yang sudah menyala dan babaknya sudah terbuka.
- Naik jalur yang sudah terbuka gratis. Animasi perjalanan mengikuti rute terpendek di graf jalur terbuka.
- Menyelesaikan kisah stasiun memberi +1 Tiket. Menyelesaikan babak memberi +2 Tiket. Dengan begitu selalu ada tiket untuk lanjut, tidak ada buntu.
- Bintang kasir di game utama memberi bonus: setiap 6 bintang menambah 1 Tiket Jalur, diberikan sekali saja.
- Tiap stasiun punya 3 baris pembuka, 1 pilihan biner yang tidak menghukum, dan 1 balasan. Kisah yang sudah selesai bisa didengar ulang tanpa hadiah tambahan.
- Setelah 18 stasiun selesai, muncul ending **Penjaga Jalur Raya**, lalu seluruh peta bisa dijelajahi bebas. Ending bisa dibuka lagi dari kartu babak.

## 6. Visual dan UI/UX

Pembaruan 30 Desember 2026: layar Jalur Raya kini menjalankan aplikasi **Atlas Transit milik pemilik** langsung di dalam iframe layar penuh (`site/raya-transit.html`), bukan tiruan. Data, gambar peta, sprite, dan tata letak berasal dari kode pemilik.

- **Peta:** gambar Gemini 2688 x 1512 milik pemilik (Jabodetabek 1:1) ditanam sebagai `site/map-raya-atlas.webp` 2400 x 1350, 855.542 byte. Di build tunggal gambar menjadi data URI di dalam frame `srcdoc`.
- **Data Atlas:** 10 legenda (9 rel + tol), 13 track rel, 6 jalan tol, 42 stasiun, 2 rute laut, 2 rute udara, 8 Jump Lokasi, 51 kendaraan awal.
- **Panel kiri:** Jump Lokasi, 8 layer, Misi Komuter Dijkstra (Asal, Tujuan, Hitung Rute, Kirim Ekspres, Misi Baru, Reset Rute, skor/streak/armada), Peta Dasar & Kalibrasi (Pilih Gambar, Edit Jalur, Salin JSON). Saat Edit Jalur aktif muncul kotak editor: dropdown jalur terpilih (13 rel + 6 tol), jenis jalur baru (KRL, MRT, LRT, Whoosh, Tol), **+ Tambah Jalur**, dan **Hapus Jalur** dengan konfirmasi klik kedua. Ditambah dua tombol jembatan: **← Kasir 24** dan **Kisah Warga**.
- **Toolbar kanan atas:** jam, Auto, Pause, 1x/2x/4x, Armada, Garis (Halus/Tegas/Off), Suara, zoom −/+, PNG. Popover jam: 05:30, 08:00, 13:00, 17:30, 21:30, dan Auto waktu ON/OFF.
- **Legenda bawah kanan:** 10 baris dengan hitungan kendaraan, klik baris untuk menyembunyikan lin, tombol Semua/Rel Saja/Tol Saja, dan tombol lipat.
- **HUD bawah:** zoom, koordinat kursor UV, status follow armada, dan tombol Lepas.
- **Modal Armada:** 10 kartu pratinjau 4x-5x dengan tab suasana Siang/Senja/Malam.
- **Kamera:** seret peta, roda mouse di titik kursor, tombol zoom −/+, follow armada lewat klik, dan Jump Lokasi yang meluncur halus.
- **Layar HP:** di lebar 720 px ke bawah panel dan legenda mulai terlipat, toolbar jadi dua baris, peta zoom awal 2.05x, dan tombol ← pindah ke header saat panel terlipat. Panel dibuka lewat tombol Panel. Lanskap 844 x 390 dengan pointer kasar juga mulai terlipat.
- **Mode Kisah Warga (18 stasiun):** tetap memakai peta ilustratif fiksi Batas Kota Raya 960 x 540, panel kaca gelap, 19 potret Koleksi 100, lembar intro/kisah/pilihan/ending, dan chip **← Atlas** untuk kembali ke Atlas.

## 7. Aset dan sumber

- Gambar peta dasar Atlas: kiriman pemilik `Gemini_Generated_Image_148306983dda5321.jpeg` (2688 x 1512), dikompres ke `site/map-raya-atlas.webp` 2400 x 1350 kualitas 84.
- Kode Atlas: `site/raya-transit.html` dari `pasted-text.txt` kiriman pemilik, dengan tambahan kecil jembatan, jeda loop, dan tata letak HP.
- Jembatan dan pengujian: `site/js/raya-transit-host.js`, `scripts/build-single.js`, `tests/atlas.js`, `tests/raya.js`.
- Mode kisah: peta ilustratif 960 x 540 di `site/js/raya-atlas.js`, logika dan naskah di `site/js/raya.js`, 19 sprite Koleksi 100 di `site/js/raya-cast.js` hasil `scripts/build-raya-cast.py`.
- Masukan tim desain sebelumnya: Bumi (topologi, aturan peta) dan Tinta (premis, arc, pilihan) dipakai untuk mode kisah 18 stasiun.

## 8. Yang belum

- Belum ada uji manusia untuk selera visual, kenyamanan membaca peta, atau rasa main.
- Belum diuji di Firefox, Safari, atau perangkat iOS nyata.
- Pinch-zoom dua jari di HP belum ada; di HP tersedia tombol zoom, seret peta, dan zoom awal 2x.
- Tombol Pilih Gambar dan Salin JSON dari kode pemilik ikut terbawa; belum ada uji otomatis untuk upload gambar manual.
- Tambah Jalur, Hapus Jalur, dan geser titik berlaku di sesi peta saat ini dan belum disimpan otomatis; muat ulang mengembalikan 10 lin awal. Salin JSON Jalur & Tol menyertakan jalur baru beserta nama, jenis, warna, dan jumlah kendaraan.
- 81 karakter Koleksi 100 lainnya belum dipakai di mode kisah.
