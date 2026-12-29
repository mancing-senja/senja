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

Versi awal memakai papan kertas krem. Setelah pemilik mengirim referensi **Atlas Transit** dan meminta visual itu langsung diimplementasikan, layar Jalur Raya dirombak ke **Atlas Transit** gelap-neon pada 29 Desember 2026. Geografi, nama wilayah, 7 jalur, 18 stasiun, cerita, tiket, dan aturan main tidak berubah; peta tetap Batas Kota Raya, bukan Jabodetabek. Berkas gambar referensi tidak ditanam.

- **Peta ilustratif 960 x 540:** digambar kode di `site/js/raya-atlas.js`: laut bergradasi dengan pulau, riak, dan kapal; sawah, teras teh, hutan berkelompok; kota dengan ratusan blok beratap warna; jaringan jalan berbingkai; bandara dengan landasan, apron, menara, dan pesawat; pelabuhan dengan peti kemas, derek, dan dermaga; mercusuar; Danau Kaca; Gunung Sepasang dengan bayangan dan puncak salju; kompas dan skala wilayah. Tidak ada berkas gambar runtime.
- **Armada piksel:** delapan set sprite matriks dari referensi Atlas Transit (KRL Komuter, KA Bandara Cakrawala, MRT Gumelar, LRT Lingkar, Whoosh, mobil/bus/truk, kapal kargo/feri, pesawat). Kereta beranimasi di ruas terbuka, lengkap dengan gerbong kepala/tengah/ekor, bayangan, lampu sorot, dan glow mask saat senja/malam. Lalu lintas jalan, kapal, dan pesawat menjadi latar hidup yang bisa dimatikan lewat Layer.
- **Tujuh jalur:** selalu tampak berwarna sesuai jalurnya. Ruas terkunci lebih redup dan tipis; ruas terbuka menyala dengan glow; jalur yang semua stasiunnya selesai memberi chevron arah. Hover pada pil jalur menyorot jalurnya dan meredupkan yang lain.
- **Stasiun:** gembok untuk terkunci, titik warna untuk terbuka, centang hijau untuk selesai, cincin cyan berdenyut untuk pilihan, dan cincin emas untuk tujuan babak. Label stasiun memakai teks terang berhalo gelap; stasiun terpilih memakai pil kaca gelap berbingkai cyan. Penanda pemain berupa pin cyan berdenyut.
- **Toolbar Atlas:** jam (`SEN · H1 · 08:15 · Pagi`) dengan popover waktu (05:30 Subuh, 08:00 Pagi, 13:00 Siang, 17:30 Senja, 21:30 Malam, Auto ON/OFF, mode Siang/Senja/Malam), tombol **Layer** (8 layer), **Armada**, **PNG**, serta zoom −/+/1:1. Jam berjalan otomatis 4 menit game per detik; subuh, senja, malam, lampu kota, dan bayangan awan mengubah peta.
- **Kamera:** seret mouse untuk geser saat zoom, roda mouse untuk zoom di titik kursor (1.0x sampai 2.4x), klik stasiun dihitung ulang terhadap kamera. Di HP peta 690-720 px tetap bisa digulir mendatar, dan popover waktu muat di layar.
- **Panel Armada:** modal delapan kartu pratinjau 4x dengan tab suasana Siang/Senja/Malam.
- **Panel samping dan lembar:** kartu stasiun (potret 64 px, kode, wilayah, pemeran, lencana jalur, status, aksi), kartu babak, daftar 18 stasiun, lembar intro/kisah/pilihan/ending semuanya memakai panel kaca gelap dengan aksen cyan/ungu dan teks terang.
- **Aksesibilitas:** tombol minimal 27-40 px di desktop dan 46 px di HP untuk aksi utama, status tidak hanya warna (kode, ikon, teks), pilihan 1/2 atau A/B, Enter/Space lanjut, Escape menutup popover/dialog, `aria-pressed`/`aria-expanded`, dan `prefers-reduced-motion` menghentikan animasi serta jam otomatis.

## 7. Aset dan sumber

- Karakter: 19 sprite dari `senja-desain/karakter-hangat/koleksi-100`, dikemas menjadi atlas 512 x 960 oleh `scripts/build-raya-cast.py` menjadi `site/js/raya-cast.js`.
- Peta ilustratif, jalur, label, efek, dan UI: digambar kode di `site/js/raya-atlas.js`, `site/js/raya.js`, dan `site/style.css`.
- Armada piksel dan bahasa visual panel kaca diadaptasi dari HTML referensi **Atlas Transit** yang dikirim pemilik (KRL, ARS, MRT, LRT, Whoosh, kendaraan jalan, kapal, pesawat). Tidak ada nama, peta, atau aset Jabodetabek yang dipakai di dalam game.
- Masukan tim desain sebelumnya: Bumi (topologi, aturan peta) dan Tinta (premis, arc, pilihan) tetap dipakai. Peta referensi wilayah hanya untuk topologi; tidak ada aset yang disalin.

## 8. Yang belum

- Belum ada uji manusia untuk selera visual, kenyamanan membaca peta di HP fisik, atau rasa main.
- Belum diuji di Firefox, Safari, atau perangkat iOS nyata.
- Peta wilayah adalah lapisan perjalanan dan cerita, bukan dunia top-down baru yang bisa dijelajahi dengan joystick. Dunia top-down tetap peta 192 x 128 yang lama.
- 81 karakter Koleksi 100 lainnya belum dipakai; kandidat untuk perluasan distrik berikutnya.
- Pinch-zoom dua jari di HP belum ada; di HP tersedia tombol zoom dan gulir mendatar.
- Hujan lokal dan suara khusus kendaraan per jalur belum ditambahkan.
