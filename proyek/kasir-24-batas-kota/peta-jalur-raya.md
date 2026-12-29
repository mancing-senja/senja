# Peta Jalur Raya: Transportasi, Cerita, dan Visual

Tanggal: 29 Desember 2026
Proyek: Kasir 24: Batas Kota
Status: sudah dirakit dan diuji di mode Jalur Raya (versi 4.0)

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

Arah visual baru mengikuti lembar karakter Paperdoll yang dikirim pemilik: kertas krem hangat `#f2e6d0`, tinta cokelat `#3d2d22`, aksen terakota `#c4593f`, hijau selesai `#4e8060`, kartu membulat, dan lencana jalur berwarna. Gaya HUD biru-neon lama dan gaya infografis peta referensi tidak dipakai di layar Jalur Raya. Ini penting karena pemilik melarang pemakaian visual UX yang sudah dibanned.

- **Peta:** kanvas piksel 960 x 540, digambar kode sepenuhnya. Peta punya laut, lima wilayah, sungai, danau, hutan, sawah, bandara, pelabuhan, mercusuar, kota, dan pegunungan. Label memakai nama pendek dan halo kertas supaya terbaca di atas garis.
- **Tujuh jalur:** garis berbingkai tinta dan kertas, tebal saat ruas terbuka, lebih redup saat masih tertutup. Stasiun terkunci berupa gembok, terbuka berupa titik warna, selesai berupa centang hijau. Stasiun terpilih diberi cincin noktah dan label kertas.
- **Kendaraan:** ikon kecil beranimasi berjalan di tiap jalur yang ruasnya sudah terbuka. Saat pemain berangkat, muncul pil "naik lin ... menuju ..." dan penanda bergerak di rel.
- **Panel samping:** kartu stasiun berisi potret 64 px, kode, wilayah, nama, pemeran, lencana jalur, judul kisah, status, tombol aksi, kartu babak, dan daftar 18 stasiun yang bisa dipilih.
- **Lembar kisah:** dialog berbingkai kertas, potret 96 px, gelembung teks, titik kemajuan, dua tombol pilihan besar, lalu ringkasan hadiah. Lembar ending memuat stempel Penjaga Jalur Raya dan statistik.
- **Aksesibilitas:** tombol minimal 40 px di desktop dan 46 px di HP, kontras teks utama di atas kertas di atas 7:1, status tidak hanya bergantung pada warna (kode, ikon, teks), fokus keyboard untuk pilihan 1/2 atau A/B, Enter/Space untuk lanjut, Escape untuk menutup, dan `prefers-reduced-motion` mematikan animasi.
- **HP 390 x 844:** peta bisa digeser mendatar dengan kanvas 690 px supaya label tetap tajam, daftar stasiun jadi jalur sentuh alternatif, dan saat stasiun dipilih halaman otomatis menggulir ke kartu aksi. Lembar kisah dan ending muat di layar tanpa luapan.
- **Suara:** memakai mesin audio game yang sudah ada (`open`, `ui`, `coin`, `select`, `catch`, `lamp`, `firework`, `success`).

## 7. Aset dan sumber

- Karakter: 19 sprite dari `senja-desain/karakter-hangat/koleksi-100`, dikemas menjadi atlas 512 x 960 oleh `scripts/build-raya-cast.py` menjadi `site/js/raya-cast.js` (PNG 73.238 byte, JS 98.864 byte). Lisensi: karya orisinal Studio Pixel.
- Peta, bangunan, gunung, laut, jalur, label, dan UI: digambar kode di `site/js/raya.js` dan `site/style.css`.
- Masukan tim desain: Bumi memberi spesifikasi topologi lima wilayah, tujuh jalur, dan aturan keterbacaan peta; Tinta memberi premis papan jalur pudar, arc enam babak, dan pola pilihan tanpa hukuman. Rupa belum mengirim teks spesifikasi pada putaran ini, jadi tata letak dan kontras dikunci Pixel dengan acuan lembar karakter.
- Peta referensi pemilik hanya dipakai untuk membaca topologi; tidak ada aset yang disalin.

## 8. Yang belum

- Belum ada uji manusia untuk selera visual, kenyamanan membaca peta di HP fisik, atau rasa main.
- Belum diuji di Firefox, Safari, atau perangkat iOS nyata.
- Peta wilayah adalah lapisan perjalanan dan cerita, bukan dunia top-down baru yang bisa dijelajahi dengan joystick. Dunia top-down tetap peta 192 x 128 yang lama.
- 81 karakter Koleksi 100 lainnya belum dipakai; kandidat untuk perluasan distrik berikutnya.
- Belum ada efek khusus baru di peta seperti hujan lokal atau suara kendaraan per jalur.
