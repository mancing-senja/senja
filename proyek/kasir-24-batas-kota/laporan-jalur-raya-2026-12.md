# Laporan Penerapan Peta Jalur Raya di Kasir 24: Batas Kota

Tanggal: 29 Desember 2026 (diperbarui untuk Atlas Transit)
Proyek: Kasir 24: Batas Kota
Rancangan: [`peta-jalur-raya.md`](peta-jalur-raya.md)

## Ringkasan

Peta referensi pemilik dan dua lembar Paperdoll Koleksi 100 dijadikan mode baru **Jalur Raya** di dalam Kasir 24: Batas Kota. Hasilnya:

- Peta wilayah **Batas Kota Raya** 960 x 540 bergaya **Atlas Transit** gelap-neon, digambar kode sepenuhnya.
- **7 jalur transit** dan **18 stasiun** yang bisa dibuka, dinaiki, dan dijelajahi.
- **6 babak cerita** dengan 18 kisah stasiun, pilihan tanpa hukuman, 2 pilihan tiap kisah, dan ending **Penjaga Jalur Raya**.
- **19 karakter** dari Paperdoll Koleksi 100 Studio Pixel, dikemas ke atlas 512 x 960 lalu ditanam ke build.
- Akses dari layar judul, panel Peta, dan menu Jeda. Bisa dimainkan tanpa menamatkan game utama dan tidak merusak simpanan kasir.
- Diuji di desktop, lima ukuran HP, dan file tunggal offline.

## Pembaruan Visual: Atlas Transit (29 Desember 2026)

Pemilik melihat peta Jalur Raya versi kertas lalu mengirim referensi HTML "Atlas Transit" berisi peta ilustratif, panel kaca gelap, armada piksel, kontrol layer/jam/zoom, dan pratinjau armada. Arahannya: pakai visual itu dan langsung implementasikan.

- **Yang diadaptasi:** bahasa visual panel kaca gelap `#09090B` / cyan `#22d3ee` / ungu `#a855f7`, toolbar atlas (jam, Layer, Armada, PNG, zoom), peta dasar ilustratif yang kaya, tujuh jalur berwarna, sprite matriks piksel untuk KRL, KA Bandara, MRT, LRT, Whoosh, mobil, bus, truk, kapal kargo, feri, dan pesawat, lalu lintas bergerak, suasana subuh/senja/malam, bayangan awan, lampu kota, serta modal Armada 4x.
- **Yang tetap milik Kasir 24:** wilayah, nama tempat, 7 jalur, 18 stasiun, 19 cast, 6 babak, 18 kisah, ending Penjaga Jalur Raya, aturan tiket, simpanan `bk.raya.v1`, dan seluruh naskah. Peta tidak diganti menjadi Jabodetabek; gambar referensi tidak ditanam ke build.
- **Peta baru:** digambar kode di `site/js/raya-atlas.js` pada kanvas 960 x 540. Isinya laut bergradasi dengan pulau, riak, dan kapal; sawah dan rumah kaca; teras teh; hutan berkelompok; ratusan blok kota; jalan berbingkai; bandara; pelabuhan dengan peti kemas dan derek; mercusuar; Danau Kaca; Gunung Sepasang; kompas dan skala wilayah.
- **Interaksi baru:** seret peta saat zoom, roda mouse untuk zoom 1.0x-2.4x, tombol −/+/1:1, popover jam (05:30/08:00/13:00/17:30/21:30, Auto, mode Siang/Senja/Malam), panel 8 layer, modal Armada dengan tab Siang/Senja/Malam, ekspor PNG, dan hover pil jalur untuk menyorot rutenya.
- **Tampilan:** header statistik, kartu stasiun, babak, jalur, daftar stasiun, lembar intro/kisah/pilihan/ending semuanya memakai panel gelap dengan aksen cyan/ungu. Di HP 390 x 844 toolbar, peta gulir mendatar, pilihan, kisah, dan ending tetap muat tanpa luapan.
- **Bukti:** `tests/atlas.js` (baru) dan `tests/raya.js` lulus. Tangkapan layar baru: `bukti/raya/atlas-01-desktop.png` sampai `atlas-10-hp-senja.png`; tangkapan `01`-`13` dan peta mentah ikut diperbarui dengan tema baru.

## Cara membaca arahan pemilik

- Peta referensi pertama dipakai untuk membaca **topologi wilayah metropolitan**: teluk di utara, pusat kota, bandara di barat, industri di timur, pegunungan di selatan, jalur radial dan lingkar. Tidak ada nama, logo, atau aset peta referensi yang disalin.
- Lembar karakter menjadi cast resmi 19 warga (Paperdoll Koleksi 100) dan sempat menjadi acuan papan kertas krem pada versi awal.
- **Pembaruan 29 Desember 2026:** pemilik mengirim satu halaman referensi **Atlas Transit** (HTML + gambar peta Jabodetabek) dan meminta visual itu langsung diimplementasikan untuk peta. Pixel mengadaptasi mesin visualnya ke peta fiksi **Batas Kota Raya**: panel kaca gelap, peta ilustratif, armada piksel, layer, jam, zoom, dan panel Armada. Nama, geografi, dan aset Jabodetabek tidak dipakai; stasiun, jalur, cerita, tiket, dan aturan main tetap milik Kasir 24.
- Tim desain dilibatkan lewat channel: Bumi mengirim spesifikasi topologi lima wilayah, tujuh jalur, delapan belas stasiun, dan aturan keterbacaan peta; Tinta mengirim premis papan jalur pudar, arc enam babak, dan pola pilihan tanpa hukuman. Pixel merakit, memilih nama yang nyambung dengan Batas Kota, menggambar peta, menulis naskah akhir, dan menguji. Rupa belum mengirim teks spesifikasi pada putaran ini.

## Transportasi

| Jalur | Warna | Moda | Stasiun |
|---|---|---|---|
| S Lin Selatan | `#ff5d6c` | KRL Komuter | Simpang Batas, Sukamaju, Danau Kaca, Bukit Pandang |
| B Lin Barat | `#b58cff` | KRL Bandara | Simpang Batas, Cakrawala Kota, Terminal Cakrawala, Bandara Cakrawala |
| T Lin Timur | `#ffa63d` | KRL Industri | Simpang Batas, Batas Timur, Kawasan Industri, Lembah Logam |
| U Lin Utara | `#4ea8ff` | KRL Pelabuhan | Gumelar Tengah, Kota Tua, Pasar Ikan Muara, Pelabuhan Muara, Mercusuar |
| M MRT Gumelar | `#22d3c5` | MRT | Gumelar Tengah, Taman Bundaran, Simpang Batas, Sukamaju |
| L LRT Lingkar | `#ffd24a` | LRT Lingkar | Bandara Cakrawala, Danau Kaca, Sukamaju, Batas Timur, Kawasan Industri |
| F Bus Kota 24 | `#9fcf5a` | Bus kota lingkar | Pasar Pagi, Gumelar Tengah, Terminal Angkot, Taman Bundaran, Simpang Batas |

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

- **Tema:** Atlas Transit gelap-neon: latar `#05070d`, panel kaca `rgba(9,15,27,.9)` dengan border cyan, teks `#f1f5f9`, aksen cyan/ungu/amber/hijau. Tipografi utama Segoe UI/system-ui; jam memakai monospace. Aksen merah berdenyut di brand "BATAS KOTA RAYA" dan lencana "ATLAS".
- **Peta:** kanvas piksel 960 x 540 digambar kode di `site/js/raya-atlas.js`, dengan laut bergradasi, pulau, sawah, teras teh, hutan, kota, jalan, bandara, pelabuhan, danau, pegunungan, kompas, dan skala.
- **Jalur:** tujuh warna terang; ruas terkunci digambar lebih tipis dan redup, ruas terbuka menyala dan ber-glow, jalur yang selesai penuh memberi chevron. Bus Kota 24 memakai garis putus-putus.
- **Kendaraan:** kereta multi-gerbong (KRL, KA Bandara, MRT, LRT, Whoosh di panel Armada), bus, mobil, truk, kapal kargo, feri, dan pesawat beranimasi dengan bayangan, lampu, dan glow; semua bisa dimatikan lewat Layer.
- **Stasiun:** gembok (terkunci), titik warna (terbuka), centang hijau (selesai), cincin cyan (pilihan), cincin emas (tujuan). Label nama berhalo gelap; stasiun terpilih memakai pil kaca gelap berbingkai cyan.
- **Toolbar dan kamera:** jam, Layer, Armada, PNG, zoom −/+/1:1; seret untuk geser, roda untuk zoom di kursor; klik stasiun dihitung ulang sesuai kamera. Di HP peta 690-720 px digulir mendatar dan popover waktu muat di layar.
- **Lembar:** intro, kisah, pilihan, hasil, ending, dan modal Armada memakai panel kaca gelap yang sama. Semua potret berasal dari atlas lokal.
- **Aksesibilitas:** status tidak hanya warna (kode, ikon, teks), pilihan angka 1/2 atau A/B, Enter/Spasi lanjut, Escape menutup popover/dialog, `aria-pressed`/`aria-expanded`, dan `prefers-reduced-motion` menghentikan animasi serta jam otomatis.

## Berkas yang berubah

- `site/js/raya.js`: seluruh mode Jalur Raya: data, aturan tiket, cerita, UI Atlas Transit, kamera, layer, jam, Armada, PNG.
- `site/js/raya-atlas.js` (baru, 79.794 byte): peta ilustratif 960 x 540, sprite armada piksel, lalu lintas, kapal, pesawat, waktu & suasana, label stasiun, dan kartu Armada.
- `site/js/raya-cast.js` (baru): atlas 19 sprite Koleksi 100, 98.864 byte.
- `scripts/build-raya-cast.py` (baru): pembuat atlas dari paket `koleksi-100`.
- `site/index.html`: tombol Jalur Raya di judul, muat skrip baru, meta deskripsi diperbarui.
- `site/style.css`: tema kaca gelap Atlas Transit Jalur Raya, responsif desktop/HP.
- `site/js/ui-panels.js`: tombol Jalur Raya di panel Peta dan menu Jeda.
- `site/js/ui-core.js`: aksi `raya` menutup modal utama lalu membuka Jalur Raya.
- `site/js/main.js`: mengekspos `LK.Raya` untuk uji.
- `tests/raya.js`: uji end-to-end, integrasi, HP, ukuran layar, dan offline.
- `tests/atlas.js` (baru): uji toolbar, jam, layer, zoom/geser, modal Armada, ekspor PNG, dan HP untuk Atlas Transit.
- `dist/kasir-24-batas-kota.html` dan `hosting/index.html`: build ulang.
- `bukti/raya/`: 24 berkas (13 tangkapan alur utama + 10 tangkapan Atlas Transit + peta mentah 960 x 540).
- `README.md`, `peta-jalur-raya.md`, `laporan-jalur-raya-2026-12.md`: dokumentasi.

## Bukti uji

Semua uji memakai Playwright Chromium dan dijalankan ulang setelah kode final.

- `node tests/atlas.js`: **ATLAS OK**. Toolbar, jam (Pagi/Senja/Malam + mode), 8 layer, zoom/geser, modal Armada 8 kartu, ekspor PNG, dan HP 390 x 844; 0 error.
- `node tests/raya.js`: **RAYA OK**. R1 desktop (7 jalur, 18 stasiun, 6 babak, 18 kisah, 19 cast, ending, simpan, replay), R2 integrasi game utama (tombol peta, jeda dunia, lanjut, bonus bintang sekali), R3 HP 390 x 844, R4 empat ukuran layar lain, R5 file tunggal offline tanpa permintaan jaringan.
- `node tests/lessons.js`: **LESSONS OK**.
- `node tests/logic.js`: **LOGIC OK**.
- `node tests/edge.js`: **EDGE OK**.
- `node tests/mobile.js`: **MOBILE OK**.
- `node tests/capture.js`: **CAPTURE OK**, 27 desktop + 7 mobile.
- `node tests/playthrough.js`: **PLAYTHROUGH OK** dalam 267,3 detik, 18/18 bintang, semua utas dan proyek, 14 hati, ending Penjaga Batas Kota, lanjut bonus dan lembur.
- Build tunggal: **1.040.098 byte**, 17 skrip, 2 font tertanam, md5 `0cfd61bab2afc546f7a7b43adfa3d8ef`.
- Online: hosting diganti di URL yang sama, HTTP 200, `index.html` 1.040.098 byte, md5 `0cfd61bab2afc546f7a7b43adfa3d8ef`, `cover.png` 522.840 byte, md5 `1ca3f6b8daa44c3866e1fdaf26258d35`, total 1.562.938 byte, aktif sampai 28 Januari 2027. Uji browser online desktop + HP lulus tanpa error atau permintaan gagal; bukti `bukti/live/10-online-jalur-raya-intro.png` sampai `16-online-atlas-hp.png`.

## Batas

- Jalur Raya adalah lapisan peta perjalanan dan cerita, bukan dunia top-down baru yang bisa dijelajahi dengan joystick.
- Belum ada uji manusia untuk selera visual, kenyamanan membaca peta, atau rasa main. Belum diuji di HP fisik, Firefox, atau Safari.
- 81 karakter Koleksi 100 lainnya belum dipakai.
- Peta referensi wilayah tidak disalin; hanya struktur wilayahnya yang diadaptasi. Nama tempat, peta ilustratif, dan naskah dibuat orisinal untuk Batas Kota. Dari referensi Atlas Transit, yang dipakai hanyalah pola visual panel kaca, sprite armada, dan tata kontrol.
- Pinch-zoom dua jari di HP belum ada; tersedia tombol zoom dan gulir mendatar.
