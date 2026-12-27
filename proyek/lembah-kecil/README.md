# Lembah Kecil: Musim Bintang

Game open world pixel santai buatan Studio Pixel. Warisi rumah kecil, rawat kebun, kenali enam warga dengan jadwal harian, memancing, menjaga warung sebagai kasir, lalu hidupkan lagi mercusuar tua di puncak bukit untuk Festival Musim Bintang.

**Status:** sudah bisa dimainkan penuh dari awal sampai akhir, satu file HTML, jalan offline. Lulus uji otomatis internal (logika, alur UI, HP sentuh, edge case, dan file tunggal offline). Belum diuji di HP fisik, belum diuji penguji luar, dan belum dipublikasikan online.

## Cara main sekarang

1. Buka `dist/lembah-kecil.html` di browser (Chrome, Edge, Firefox, atau Safari terbaru). Tidak butuh internet, server, atau akun.
2. Klik **Mulai Baru**, baca surat dari Kakek Wira, lalu klik **Turun ke Lembah**.
3. Ikuti tujuan di kiri atas. Tekan `J` untuk Jurnal, `M` untuk Peta, `I` untuk Tas & Resep, `Esc` untuk Jeda.

Versi folder `site/` bisa dijalankan lewat server statis apa pun, misalnya `python3 -m http.server 8770` di dalam folder `site/`.

## Kontrol

| Aksi | Desktop | HP sentuh |
|---|---|---|
| Gerak | WASD atau panah | Joystick kiri |
| Aksi, bicara, panen, mancing | E atau Spasi | Tombol A besar di kanan |
| Pilih hotbar | 1 sampai 8 atau klik | Ketuk slot hotbar |
| Tas & Resep | I atau Tab | Tombol Tas di HUD |
| Jurnal | J | Tombol Jurnal di HUD |
| Peta | M | Tombol Peta di HUD |
| Jeda / tutup panel | Esc | Tombol Menu di HUD |
| Dialog | Klik, Enter, Spasi, E; pilih dengan angka 1-9 | Ketuk kartu dialog lalu ketuk pilihan |
| Kasir | Klik barang dan tombol angka, atau ketik angka + Enter saat bayar | Ketuk semua |

HP bisa dimainkan potret maupun lanskap. Tata letak diuji pada 390 x 844, 844 x 390, 360 x 740, 320 x 568, dan 667 x 375.

## Isi game

**Dunia open world 160 x 120 petak (2560 x 1920 piksel kanvas internal, skala 480 x 270)**
- **Desa Sukamaju:** rumah Kakek Wira (bisa masuk), pekarangan berpagar dengan 80 petak kebun, sumur, warung, alun-alun dengan papan pengumuman, bengkel Pak Jaya, dan rumah warga.
- **Sawah Berundak dan Kebun Bunga Dewi** di barat: 24 petak padi berundak dan hamparan bunga liar.
- **Rimba Pinus** di utara: lebih dari 1.000 pohon yang dirender, jalan setapak bercabang, Danau Kaca, dan Mata Air Tua.
- **Sungai Kristal** yang membelah lembah: Jembatan Batu, Jembatan Kayu, air terjun, dermaga Kakek Warsito, dan padang timur.
- **Bukit Pandang** di timur laut: tebing, titik pandang Sari, dan Mercusuar Tua yang bisa dinyalakan.
- **Tidak ada satu layar pun yang terputus:** semua titik penting diverifikasi bisa dicapai dengan pencarian jalur di uji logika. Kamera mengikuti pemain mulus, dunia dirender per petak dengan bayangan, autotile tepi air dan tikungan jalan, serta pohon dan bangunan yang diurutkan berdasarkan sumbu Y.

**Waktu, cuaca, dan suasana**
- Jam berjalan 06.00 sampai 24.00 (sekitar 10 menit nyata per hari). Pukul 24.00 otomatis tidur.
- Siang, senja, malam: lapisan cahaya biru redup, jendela bangunan menyala, lampu jalan, kunang-kunang, dan cahaya hangat di sekitar sumber lampu.
- Cuaca cerah, berawan, dan hujan. Hujan menyiram tanaman otomatis, mempercepat ikan menyambar, menambah peluang ikan Belida, dan memicu petir.
- Setelah ending, mercusuar benar-benar menyala malam hari dengan berkas cahaya berputar dan lampion festival di alun-alun.

**Pertanian**
- Empat tanaman: Kacang Pagi (1 malam, jual 14), Tomat Lembah (2 malam, 2 buah, jual 11), Cabai Mini (2 malam, 3 buah, jual 20), dan Bunga Bintang langka (2 malam, bahan mercusuar).
- Cangkul, tanam, siram dengan teko berisi 12 air (isi ulang di sumur, mata air, atau tepi sungai), panen. Tanaman hanya tumbuh bila disiram atau kena hujan.
- Pupuk Subur menambah 1 hasil panen petak berikutnya.

**Berkumpul, memasak, memancing**
- Bahan liar tumbuh ulang tiap hari di 50 titik: rumput liar, bunga liar, buah hutan, jamur hutan, kerang sungai.
- Tiga resep: Pupuk Subur, Teh Bunga, Sup Jamur Hangat.
- Mancing dengan pelampung, reaksi saat "!" muncul, lima ikan dengan peluang berbeda menurut tempat dan cuaca. Ikan Bintang legendaris hanya menyambar Umpan Bintang di Danau Kaca.

**Enam warga dengan jadwal, dialog, tugas, dan kedekatan**
- Bu Ratna (warung), Kakek Warsito (dermaga), Dewi (kebun bunga dan sawah), Pak Jaya (bengkel), Sari (Bukit Pandang dan alun-alun), Adi (alun-alun).
- Mereka berpindah tempat mengikuti jadwal jam (jalur dicari otomatis di peta), punya dialog berbeda menurut kemajuan cerita, dan bisa diberi hadiah satu kali sehari (favorit +6 poin, disukai +3, biasa +1; 10 poin = 1 hati, maksimal 5 hati per warga).
- Masing-masing punya cerita sendiri: Warsito (Lensa Kristal), Dewi (Bunga Bintang), Jaya (Kunci Kuno), Sari (petunjuk dan teh), Adi (koleksi kerang), Ratna (warung dan jalan cerita).

**Kerja sampingan: kasir Warung Berkah**
- Sekali sehari antara pukul 08.00 sampai 20.00, bantu Bu Ratna selama 1 jam game: lima pelanggan datang, masukkan barang pesanan ke struk, hitung sendiri uang kembalian, lalu ketik di keypad. Salah hitung dikasih tahu kurang atau lebihnya, dan kesabaran pelanggan menurun.
- Upah 40 koin + 8 per pelanggan yang benar + bonus 15 bila semua tepat.

**Cerita lengkap dan tiga akhir**
- Bab 0: surat Kakek Wira dan benih pertama.
- Panen Pertama: panen 2 Kacang Pagi dan 1 Tomat Lembah untuk membuka rahasia tiga benda mercusuar.
- Tiga Benda Mercusuar: Kunci Kuno, Lensa Kristal, dan Bunga Bintang.
- Malam Bintang: kembali ke mercusuar setelah pukul 18.00, pasang ketiganya, lanjut ke Festival Musim Bintang.
- Peringkat akhir menurut total hati: **Penjaga Lentera Lembah** (10+ hati), **Sahabat Lembah Kecil** (5+ hati), atau **Pendatang yang Kini Punya Rumah** (di bawah 5). Setelah ending, dunia bebas dijelajahi dan festival tetap menyala.
- Simpan otomatis saat tidur, setelah kerja kasir, saat ending, dan saat kejadian penting. Simpan manual dari menu Jeda. Simpanan rusak atau versi tak dikenal ditolak aman.

**Antarmuka dan audio**
- Judul sinematik, surat pembuka, HUD jam/hari/cuaca/koin/air teko/tujuan, banner area, hotbar 8 slot, konteks aksi pintar, dialog berpotret dengan efek ketik, pilihan bernomor, Tas & Resep dengan tukar slot, Warung Beli/Jual, Jurnal (tujuan, catatan, koleksi, hati), Peta bergambar, Jeda, Cara Main, Kredit, Hadiah, Ringkasan Tidur, dan Ending 4 halaman.
- Musik WebAudio orisinal dengan empat lagu (judul, desa, malam, festival) dan puluhan efek suara. Musik mengikuti waktu dan suasana. Pengaturan musik, suara, dan efek layar CRT tersimpan.
- Semua sprite, tile, potret, ikon, bangunan, pohon, hewan, efek, musik, dan teks dibuat orisinal dari kode di proyek ini. Font pixel yang disematkan adalah font pixel buatan tim Studio Pixel dari proyek Lembah Kecil sebelumnya. Tidak ada CDN, aset, atau permintaan jaringan saat bermain.

## Bukti uji (27 Desember 2026)

Semua uji dijalankan final pada kode yang sama dengan `dist/lembah-kecil.html` terakhir (401.834 byte).

| Uji | Cakupan | Hasil |
|---|---|---|
| `tests/logic.js` | Data, semua ikon, 28 barang, 4 tanaman, 3 resep, 6 NPC, ketercapaian 23 titik dunia, prolog, pertanian 4 petak dua malam, hujan otomatis, toko, resep, mancing sungai + Danau Kaca, Umpan Bintang, rantai Warsito/Dewi/Jaya/Sari/Adi, kerja kasir 5/5 lewat klik DOM, hadiah, tidur otomatis, finale, 3 ambang ending, simpan-muat + muat ulang, interior rumah, reset game baru | LULUS |
| `tests/playthrough.js` | Alur nyata dengan klik dan keyboard serta waktu berjalan: judul, Cara Main, Kredit, surat, gerak WASD, masuk-keluar rumah, dialog Ratna, menanam 4 petak lewat hotbar, tukar slot di Tas, resep, tidur lewat dialog dan kasur, panen, Bab 1, beli-jual, hadiah, Jurnal, Peta, simpan manual, mancing real-time sampai Ikan Bintang, finale lewat pintu mercusuar, kasir 5 pelanggan (keyboard dan keypad, 5/5, upah 95), muat ulang halaman dan Lanjutkan | LULUS, 24 tangkapan layar |
| `tests/mobile.js` | 390 x 844 sentuh: joystick sentuh menggerakkan pemain, tombol A membuka dialog, ketuk kartu dan pilihan, hotbar disentuh, menanam lewat A, semua panel muat tanpa luapan, tidur lewat UI, lanskap 844 x 390, 360 x 740, 320 x 568, 667 x 375 | LULUS |
| `tests/edge.js` | File tunggal `file://` offline tanpa permintaan jaringan, audio mulai setelah gerakan pengguna, lagu berganti desa/malam/festival, toggle musik-suara-CRT tersimpan, resize kanvas, fokus keyboard, isolasi input saat modal, Escape dan angka pada dialog, kasir input kosong/salah/walkout/upah dasar, tiga bentuk simpanan rusak ditolak | LULUS |
| `tests/capture.js` | 22 tangkapan layar kurasi desktop 1366 x 768 dan 7 tangkapan layar HP | LULUS |

Beberapa temuan nyata selama pengujian dan perbaikannya:
- Bangunan terpotong dan panel gelap di bawah sprite saat kamera dekat, diperbaiki dengan menggambar lantai dasar di bawah tapak bangunan dan memperbaiki margin pemotongan.
- Bayangan atap bergeser menjadi pola kotak di luar atap, diperbaiki dengan memotong bayangan mengikuti bentuk atap.
- NPC selain Warsito sempat tidak muncul karena koordinat titik tugas belum diratakan, sudah diperbaiki dan diverifikasi.
- Hadiah dan surat sempat gagal terbuka karena satu pemanggilan fungsi yang salah nama, sudah diperbaiki dan diuji ulang.
- Pemain bisa tidak sengaja memancing saat Warsito berdiri di ujung dermaga, maka titik uji mancing dipindah ke tengah dermaga.
- Aksi panen sebelumnya memunculkan teks melayang besar yang saling menumpuk, kini teks diperkecil, hanya untuk kejadian penting, dan bertumpuk vertikal.
- Mercusuar yang terlalu tinggi membuat ruang lampu tidak terlihat dari pintu, kini dibuat lebih ringkas sehingga lampu dan berkas cahaya terlihat dari halaman.

## Struktur file

- `site/index.html`: kerangka halaman, HUD, judul, surat, dialog, kanvas.
- `site/style.css`: tema pixel, tata letak desktop dan HP, animasi UI.
- `site/js/world.js`: pembangun dunia 160 x 120, sungai, desa, sawah, rimba, bukit, interior rumah, titik tugas, jadwal.
- `site/js/art-tiles.js`: mesin gambar pixel, tile tanah dan air animasi, ikon 16 x 16.
- `site/js/art-world.js`: pohon, bangunan, properti, tanaman, karakter, potret.
- `site/js/art-scenes.js`: judul sinematik, adegan festival, peta mini.
- `site/js/data.js`: barang, tanaman, ikan, resep, NPC, dialog dan tugas.
- `site/js/audio.js`: sintesis WebAudio, empat lagu, efek suara.
- `site/js/engine.js`: simpanan, waktu, gerak, konteks aksi, pertanian, mancing, NPC, kasir, dialog, tidur, finale, API uji.
- `site/js/render.js`: render dunia, cahaya malam, cuaca, partikel, layar judul dan festival.
- `site/js/ui-panels.js`: panel Tas, Warung, Jurnal, Peta, Jeda, Hadiah, Tidur, Ending, Kasir.
- `site/js/ui-core.js`: layar, HUD, hotbar, dialog, surat, input, sentuh.
- `site/js/main.js`: boot dan loop.
- `site/fonts/`: font pixel orisinal tim Studio Pixel (`pixel.woff2`, `pixel-bold.woff2`).
- `scripts/build-single.js`: menghasilkan `dist/lembah-kecil.html` dan `dist/index.html` satu file.
- `scripts/cover.js`: menghasilkan `cover.png` 1200 x 630 dari layar judul.
- `tests/`: `util.js`, `logic.js`, `playthrough.js`, `mobile.js`, `edge.js`, `capture.js`.
- `dist/lembah-kecil.html`: versi satu file siap dibuka langsung.
- `bukti/`: 22 tangkapan layar kurasi desktop.
- `bukti/mobile/`: 7 tangkapan layar kurasi HP.
- `bukti/playthrough/` dan `bukti/uji-mobile/`: tangkapan layar mentah dari skrip uji.
- `cover.png`: sampul 1200 x 630.

## Cara build dan uji ulang

Butuh Node 22+ dan Playwright (Chromium) untuk uji. Contoh di lingkungan ini:

```bash
cd /var/lib/openbot/OpenBot/Agents/agent-69788167-317f-4b80-bbb3-713a07c483a6/lembah-kecil
export PATH=/tmp/opencode/node/bin:$PATH
export NODE_PATH=/var/lib/openbot/OpenBot/Shared/studio-pixel/senja/node_modules
node scripts/build-single.js
node scripts/cover.js
node tests/logic.js
node tests/playthrough.js
node tests/mobile.js
node tests/edge.js
node tests/capture.js
```

Setiap skrip uji menyalakan server statis lokalnya sendiri di port acak, kecuali bila `BASE_URL` diberikan. Uji `edge.js` membuka `dist/lembah-kecil.html` langsung lewat `file://` dalam mode offline.

## Catatan dan batasan

- Hanya diuji di Chromium (Playwright) pada Linux. Firefox, Safari, dan WebKit belum diuji.
- HP hanya diemulasi (viewport, DPR 2, sentuhan, joystick). Belum diuji di perangkat fisik.
- Audio dibuktikan lewat status WebAudio dan pemanggilan sintesis; kualitas rasa di telinga manusia belum dinilai.
- Uji otomatis lulus, tetapi belum ada playtest penguji luar. Angka keseimbangan (harga, hasil panen, upah, ambang hati) adalah default kerja dan bisa disetel.
- Belum ada hosting publik atau tautan online. Jika diminta, game bisa dipasang ke hosting situs statis.
- Cerita dan nama tokoh orisinal; tidak memakai karakter, aset, atau merek dari game lain. Nuansa "kehidupan desa open world" diambil sebagai genre, bukan meniru aset.
