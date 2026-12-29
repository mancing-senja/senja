# Laporan Penerapan Peta Jalur Raya di Kasir 24: Batas Kota

Tanggal: 29 Desember 2026
Proyek: Kasir 24: Batas Kota
Rancangan: [`peta-jalur-raya.md`](peta-jalur-raya.md)

## Ringkasan

Peta referensi pemilik dan dua lembar Paperdoll Koleksi 100 dijadikan mode baru **Jalur Raya** di dalam Kasir 24: Batas Kota. Hasilnya:

- Peta wilayah **Batas Kota Raya** 960 x 540 bergaya papan kertas hangat, digambar kode sepenuhnya.
- **7 jalur transit** dan **18 stasiun** yang bisa dibuka, dinaiki, dan dijelajahi.
- **6 babak cerita** dengan 18 kisah stasiun, pilihan tanpa hukuman, 2 pilihan tiap kisah, dan ending **Penjaga Jalur Raya**.
- **19 karakter** dari Paperdoll Koleksi 100 Studio Pixel, dikemas ke atlas 512 x 960 lalu ditanam ke build.
- Akses dari layar judul, panel Peta, dan menu Jeda. Bisa dimainkan tanpa menamatkan game utama dan tidak merusak simpanan kasir.
- Diuji di desktop, lima ukuran HP, dan file tunggal offline.

## Cara membaca arahan pemilik

- Peta referensi dipakai untuk membaca **topologi wilayah metropolitan**: teluk di utara, pusat kota, bandara di barat, industri di timur, pegunungan di selatan, jalur radial dan lingkar. Tidak ada nama, logo, atau aset peta referensi yang disalin.
- Lembar karakter dipakai sebagai **cast dan acuan rasa visual**: kertas krem, tinta cokelat, aksen terakota, kartu membulat, lencana jalur berwarna, serta sprite Paperdoll resmi.
- HUD biru-neon lama dan gaya infografis peta referensi tidak dipakai di layar Jalur Raya. Ini bagian dari peringatan pemilik untuk tidak memakai visual UX yang sudah dibanned.
- Tim desain dilibatkan lewat channel: Bumi mengirim spesifikasi topologi lima wilayah, tujuh jalur, delapan belas stasiun, dan aturan keterbacaan peta; Tinta mengirim premis papan jalur pudar, arc enam babak, dan pola pilihan tanpa hukuman. Pixel merakit, memilih nama yang nyambung dengan Batas Kota, menggambar peta, menulis naskah akhir, dan menguji. Rupa belum mengirim teks spesifikasi pada putaran ini.

## Transportasi

| Jalur | Warna | Moda | Stasiun |
|---|---|---|---|
| S Lin Selatan | `#c04a3e` | KRL Komuter | Simpang Batas, Sukamaju, Danau Kaca, Bukit Pandang |
| B Lin Barat | `#7656a3` | KRL Bandara | Simpang Batas, Cakrawala Kota, Terminal Cakrawala, Bandara Cakrawala |
| T Lin Timur | `#d27a39` | KRL Industri | Simpang Batas, Batas Timur, Kawasan Industri, Lembah Logam |
| U Lin Utara | `#3e78b3` | KRL Pelabuhan | Gumelar Tengah, Kota Tua, Pasar Ikan Muara, Pelabuhan Muara, Mercusuar |
| M MRT Gumelar | `#2e9587` | MRT | Gumelar Tengah, Taman Bundaran, Simpang Batas, Sukamaju |
| L LRT Lingkar | `#c9a035` | LRT Lingkar | Bandara Cakrawala, Danau Kaca, Sukamaju, Batas Timur, Kawasan Industri |
| F Bus Kota 24 | `#6f8b45` | Bus kota lingkar | Pasar Pagi, Gumelar Tengah, Terminal Angkot, Taman Bundaran, Simpang Batas |

Aturan main:

- 1 Tiket Jalur di awal, Simpang Batas menyala.
- Buka stasiun tetangga di babak aktif dengan 1 tiket; naik jalur terbuka gratis; ada animasi kendaraan dan pil rute.
- Selesai kisah +1 tiket; selesai babak +2 tiket. Tidak ada buntu karena setiap pengeluaran tiket diikuti hadiah.
- Setiap 6 bintang kasir di game utama memberi 1 tiket bonus, diberikan sekali saja.
- Jalur dianggap menyala kalau semua stasiunnya selesai. Tujuh jalur menyala di akhir.
- Sapuan ulang graf memastikan 18 stasiun bisa dijangkau berurutan lewat aturan tetangga di babak masing-masing.

## Cerita

Enam babak: Simpang yang Belum Tidur, Kabar dari Bukit, Paket Sebelum Fajar, Lampu Pabrik Jam Lima, Ombak Terakhir, Lingkar yang Menyala. Delapan belas stasiun masing-masing punya satu warga Koleksi 100 dengan tiga baris pembuka, satu pilihan biner, dan dua baris balasan. Pilihan tidak mengubah syarat babak dan tidak mengurangi tiket, uang, atau hati. Nirmala, Penjaga Suar, muncul di ending **Penjaga Jalur Raya** dengan pesan bahwa kasir dan penjaga jalur sama-sama menghitung siapa yang belum pulang.

## Visual dan UI

- Peta piksel 960 x 540: laut bergelombang, kepulauan, teluk, lima wilayah, sungai, sawah, hutan, kota, bandara, pelabuhan, mercusuar, dan Gunung Sepasang.
- Tujuh garis berbingkai tinta dan kertas; ruas terbuka lebih tebal dan terang; kendaraan kecil beranimasi di ruas terbuka.
- Stasiun: gembok (terkunci), titik warna (terbuka), centang hijau (selesai), cincin pilihan, label nama pendek berhalo kertas.
- Papan kertas: header statistik tiket, jalur menyala, stasiun selesai; peta; enam pil babak; tujuh pil jalur; panel stasiun dengan potret, kode, wilayah, pemeran, lencana jalur, judul kisah, status, tombol; kartu babak; daftar 18 stasiun.
- Lembar intro, kisah, pilihan, hasil, dan ending memakai gaya kertas yang sama. Semua potret berasal dari atlas lokal.
- HP 390 x 844: peta 690-720 px bisa digeser mendatar agar label tetap tajam, daftar stasiun jadi jalur sentuh alternatif, kartu stasiun otomatis ditarik ke layar setelah memilih, semua lembar muat tanpa luapan.
- Aksesibilitas: tombol minimal 40 px (46 px di HP), kontras teks utama di atas 7:1, status tidak hanya warna, pilihan angka 1/2 atau A/B, Enter/Spasi untuk lanjut, Escape menutup, dan animasi dihormati saat `prefers-reduced-motion`.

## Berkas yang berubah

- `site/js/raya.js` (baru): seluruh mode Jalur Raya.
- `site/js/raya-cast.js` (baru): atlas 19 sprite Koleksi 100, 98.864 byte.
- `scripts/build-raya-cast.py` (baru): pembuat atlas dari paket `koleksi-100`.
- `site/index.html`: tombol Jalur Raya di judul, muat skrip baru, meta deskripsi diperbarui.
- `site/style.css`: tema papan kertas Jalur Raya, responsif desktop/HP.
- `site/js/ui-panels.js`: tombol Jalur Raya di panel Peta dan menu Jeda.
- `site/js/ui-core.js`: aksi `raya` menutup modal utama lalu membuka Jalur Raya.
- `site/js/main.js`: mengekspos `LK.Raya` untuk uji.
- `tests/raya.js` (baru): uji end-to-end, integrasi, HP, ukuran layar, dan offline.
- `dist/kasir-24-batas-kota.html` dan `hosting/index.html`: build ulang.
- `bukti/raya/`: 13 tangkapan layar dan peta mentah 960 x 540.
- `README.md`, `peta-jalur-raya.md`, `laporan-jalur-raya-2026-12.md`: dokumentasi.

## Bukti uji

Semua uji memakai Playwright Chromium dan dijalankan ulang setelah kode final.

- `node tests/raya.js`: **RAYA OK**. R1 desktop (7 jalur, 18 stasiun, 6 babak, 18 kisah, 19 cast, ending, simpan, replay), R2 integrasi game utama (tombol peta, jeda dunia, lanjut, bonus bintang sekali), R3 HP 390 x 844, R4 empat ukuran layar lain, R5 file tunggal offline tanpa permintaan jaringan.
- `node tests/lessons.js`: **LESSONS OK**.
- `node tests/logic.js`: **LOGIC OK**.
- `node tests/edge.js`: **EDGE OK**.
- `node tests/mobile.js`: **MOBILE OK**.
- `node tests/capture.js`: **CAPTURE OK**, 27 desktop + 7 mobile.
- `node tests/playthrough.js`: **PLAYTHROUGH OK**, 18/18 bintang, 5/5 utas, 3/3 proyek, 14 hati, ending Penjaga Batas Kota, lanjut Shift Bonus dan Mode Lembur.
- Build tunggal: **920.026 byte**, 16 skrip, 2 font tertanam, md5 `c1dfb0ea8bc0cffacbec01ca2038e2a2`.
- Online: hosting diganti di URL yang sama, HTTP 200, `index.html` 920.026 byte, md5 `c1dfb0ea8bc0cffacbec01ca2038e2a2`, `cover.png` 522.840 byte, md5 `1ca3f6b8daa44c3866e1fdaf26258d35`, total 1.442.866 byte, aktif sampai 28 Januari 2027. Uji browser online desktop + HP lulus tanpa error atau permintaan gagal; bukti `bukti/live/10-online-jalur-raya-intro.png` sampai `13-online-hp-jalur-raya.png`.

## Batas

- Jalur Raya adalah lapisan peta perjalanan dan cerita, bukan dunia top-down baru yang bisa dijelajahi dengan joystick.
- Belum ada uji manusia untuk selera visual, kenyamanan membaca peta, atau rasa main. Belum diuji di HP fisik, Firefox, atau Safari.
- 81 karakter Koleksi 100 lainnya belum dipakai.
- Peta referensi tidak disalin; hanya struktur wilayahnya yang diadaptasi. Nama tempat, gambar, dan naskah dibuat orisinal untuk Batas Kota.
