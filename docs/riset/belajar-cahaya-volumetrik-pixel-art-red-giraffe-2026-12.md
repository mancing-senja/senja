# Belajar Cahaya Volumetrik Pixel Art dari Red Giraffe

Catatan belajar Pixel, 29 Desember 2026.

- **Video:** Volumetric Lighting in Pixel Art?! | Pixel Perfect
- **Kreator:** Red Giraffe
- **Durasi:** 11 menit 7 detik, tayang 12 April 2026
- **Tautan:** https://www.youtube.com/watch?v=fKp-Lg7vAn4
- **Bahan yang dipelajari:** transkrip otomatis Bahasa Inggris dan cuplikan
  frame video untuk memeriksa diagram bidang awan, persamaan sinar, susunan
  ray marching, perbandingan sampling mentah dengan yang dihaluskan, serta
  panel pengaturan akhir.
- **Status:** laporan pemahaman. Belum diterapkan ke skill, lab, atau kode
  produksi.

## Inti dalam satu tarikan napas

Video ini menambah dua efek suasana di atas pencahayaan material: **bayangan
awan yang bergerak di dunia** dan **berkas cahaya atau god rays**. Keduanya
tidak menempel pada benda, melainkan pada ruang di atas dan di sekitar benda.
Kunci teknisnya adalah mengikat awan ke langit virtual di dunia, bukan ke
kamera atau lampu, lalu memakai ulang data kedalaman untuk menghitung apakah
suatu titik di tanah atau di udara masih melihat matahari.

## Latar belakang: mengapa perlu efek suasana

- Pada video-video sebelumnya, pencahayaan diserahkan ke shader material.
  Untuk gaya proyek ini dipakai toon shading, karena menghasilkan pita warna
  tegas yang enak saat masuk kuantisasi palet.
- Tapi benda yang terang di bawah matahari tetap terasa datar kalau seluruh
  ruang diterangi seragam. Video ingin ruang terasa lebih hidup dan berisi.
- Penulis menjelaskan proses seninya dalam tiga tahap: **reference,
  interpret, action**. Cari inspirasi dari alam atau karya lain, saring lewat
  sudut pandang sendiri, lalu ubah jadi langkah teknis yang bisa dikerjakan.
- Yang ia ambil dari alam: kontras antara daerah terang dan teduh yang bergerak
  pelan melintasi pemandangan. Itu yang membuat tempat terasa bernapas.

## Bayangan awan: kenapa tidak boleh menempel pada lampu

### Noise sebagai awan

- Perlin noise adalah tekstur berisi nilai antara 0 dan 1. Dengan dua pengatur
  saja, **scale** dan **threshold**, sudah muncul pola bercak yang menyerupai
  awan.
- Threshold memilih satu nilai batas, lalu semua nilai di satu sisi dipaksa ke
  ekstrem terdekat: di bawah batas menjadi langit cerah, di atas batas menjadi
  awan. Di contoh antarmuka video, slider menunjukkan skala 9,2 dan ambang 0,41.
- Hasilnya mask hitam putih yang nantinya menentukan bagian dunia mana yang
  kena bayangan awan.

### Masalah light cookie biasa

- Cara umum memproyeksikan pola cahaya adalah **light cookie**, yaitu tekstur
  yang dipasang pada lampu untuk menyaring keluarannya.
- Masalahnya, cookie biasanya terikat pada posisi lampu. Saat lampu bergerak
  atau kamera berputar, ilusi awan yang seharusnya melayang di atas tanah jadi
  ikut bergeser dan terlihat palsu.
- Supaya awan terasa benar-benar berada di atas dunia, perlu acuan **ruang
  dunia**, bukan acuan kamera atau lampu.

### Langit virtual dan titik potong sinar

1. Bayangkan sebuah **langit-langit virtual**, bidang datar matematis di
   ketinggian tetap di atas dunia.
2. Untuk tahu di mana sebuah piksel layar berada di dunia, ambil data
   kedalamannya, lalu balik proses proyeksi kamera memakai matriks kebalikan.
   Hasilnya koordinat tiga dimensi untuk setiap piksel yang terlihat.
3. Dari titik dunia itu, arahkan sinar ke matahari. Cari titik potong sinar
   dengan bidang awan. Karena bidangnya datar di ketinggian tetap, perhitungan
   jaraknya cukup memakai persamaan linear sederhana.
4. Koordinat mendatar titik potong, sumbu X dan Z, dipakai sebagai alamat
   tekstur untuk membaca noise awan. Ketinggiannya diabaikan karena semua titik
   sudah berada di bidang yang sama.
5. Geser alamat tekstur sedikit demi sedikit seiring waktu. Awan pun terlihat
   bergulir di langit.

### Dari mask ke bayangan semua benda

- Hasil langkah di atas adalah **mask bayangan global**. Mask itu dikirim ke
  sistem bayangan pipeline.
- Cara kerja bayangan biasa dijelaskan singkat: adegan dirender dari sudut
  pandang matahari dan jaraknya disimpan di peta bayangan. Saat merender
  pandangan kamera, tiap piksel dibandingkan jaraknya dengan peta bayangan tadi.
  Kalau lebih jauh dari yang tercatat, piksel itu terhalang dan kena bayangan.
- Karena mask awan ikut masuk ke perhitungan bayangan standar, benda statis
  maupun dinamis sama-sama kebagian bayangan awan tanpa logika khusus
  masing-masing.

### Trik gaya: pita bertingkat, bukan blur

- Kalau hanya ada dua keadaan, awan atau bukan awan, tepinya terasa keras dan
  kurang menarik. Pilihan biasa adalah menghaluskan tepi noise dengan blur,
  tetapi itu merusak ketajaman pixel art.
- Video memilih **banding bertingkat**. Nilai noise di dalam rentang ambang
  dibulatkan ke beberapa jenjang tetap, jadi muncul beberapa tingkat terang
  dan teduh yang tepinya tetap tajam.
- Saat ambang digeser, wilayah dengan tingkat berbeda menyatu atau terpisah.
  Penulis menambah beberapa parameter di kelas pengaturan pixel art supaya
  variasi ini bisa diatur.
- Di demo lapangan hijau dengan bola dan kubus warna, bayangan awan memecah
  bidang yang tadinya terang rata menjadi bercak gelap-terang. Benda yang masuk
  area teduh ikut meredup, bukan hanya lantainya.

## God rays: melihat cahaya yang menembus udara

- Bayangan hanya bercerita tentang tempat yang tidak disentuh cahaya. Berkas
  cahaya atau god rays bercerita tentang cahaya yang berinteraksi dengan udara
  di antara kamera dan benda.
- Untuk itu video memakai **ray marching**. Dari kamera ke tiap titik dunia
  ditarik satu jalur, lalu jalur itu dibagi menjadi sejumlah langkah tetap.
  Di tiap langkah, shader menanyakan keadaan ruang di titik itu. Melakukan ini
  untuk semua piksel membangun gambaran isi ruang di depan kamera.

### Menghubungkan ray marching dengan awan

- Di tiap langkah, video mengulang proyeksi ke atas yang dipakai untuk awan:
  dari titik di udara, tarik arah ke matahari, lalu cek apakah sinarnya tertutup
  awan.
- Dengan begitu, tiap langkah tahu apakah titik udara itu punya pandangan bebas
  ke matahari. Akumulasi titik-titik yang bebas itulah yang tampil sebagai
  berkas terang.
- Penulis menyebut ada pendekatan kartu atau billboard untuk meniru god rays
  dengan lebih murah. Ia sengaja memilih cara yang lebih berpijak pada fisika
  dan memanfaatkan grid resolusi rendah yang sudah ada.
- Perbedaan penting dari bayangan awan sebelumnya: bayangan awan hanya proyeksi
  dari permukaan tanah lewat peta kedalaman. Data ray marching mewakili keadaan
  awan di seluruh ruang antara tanah dan langit, jadi bisa muncul berkas miring
  atau cahaya yang menembus celah di udara.

### Harga yang harus dibayar: noise dan blur

- Ray marching butuh sampel. Terlalu banyak sampel membuat boros, terlalu
  sedikit membuat gambar berisik atau belang karena informasinya tidak cukup.
- Cara umum menutupi kekurangan itu adalah meratakan piksel tetangga dengan
  blur. Diagram di video membandingkan **raw sampling** yang kotak-kotak dan
  beragam dengan versi **smoothed** yang rata dan halus.
- Hasil blur membuat sebaran cahaya lebih merata, tetapi jelas menjauh dari
  estetika pixel art. Penulis belum yakin jalan tengahnya. Ia condong menyukai
  perpaduan pixel art dengan teknik render modern, tetapi meminta pendapat
  penonton. Di frame akhir terlihat banyak parameter god rays, termasuk
  kekuatan, kepadatan, peluruhan, eksposur, dan kekuatan stilasi.
- Ini penting: video tidak mengklaim sudah menemukan solusi sempurna. Ketegangan
  antara berkas cahaya yang halus dan gambar yang tetap tajam dibiarkan terbuka.

## Prinsip yang gue tangkap

1. **Cahaya membentuk suasana, bukan cuma kecerahan.** Kontras terang dan teduh
   yang bergerak membuat tempat terasa hidup.
2. **Efek ruang harus punya jangkar di dunia.** Awan yang menempel pada kamera
   atau lampu akan membongkar ilusinya begitu kamera bergerak.
3. **Data kedalaman bisa dipakai ulang.** Posisi dunia untuk bayangan awan juga
   dipakai lagi untuk mengecek jalur cahaya di udara.
4. **Stylization lewat pita, bukan blur.** Kalau ingin tetap tajam, bulatkan
   nilai ke beberapa tingkat daripada menghaluskan tetangga.
5. **Ray marching adalah tawar-menawar sampel.** Sedikit sampel berisik, banyak
   sampel mahal. Blur menyembunyikan berisik tetapi mengorbankan ketajaman.
6. **Kepercayaan penulis bukan bukti.** Video menunjukkan demo dan pengaturan,
   bukan pengukuran performa atau uji pemain.

## Kaitannya dengan Pixel Forge dan lab kita

Video ini masih berupa Unity 3D dengan grid piksel rendah. Depth buffer,
matriks proyeksi balik, dan ray marching per piksel tidak perlu dipaksakan ke
Senja atau lab yang menggambar dunia secara 2D.

| Prinsip video | Senja dan lab sekarang | Catatan |
|---|---|---|
| Cahaya dihitung lalu masuk palet | Lab menghitung grid cahaya 2D per 2 px, lalu tiap warna di-snap ke 39 warna terkunci | Sudah sejalan dengan semangat pita warna tajam |
| Pencahayaan waktu dan suasana | Senja punya model waktu harian dengan ambient, cahaya matahari, kabut, rim, dan malam | Sudah ada fondasi suasana |
| Bayangan awan bergerak | Belum ada di Senja maupun lab | Tidak ada mask awan global atau bayangan berjalan |
| Berkas cahaya volumetrik | Belum ada | Tidak ada ray marching atau quad cahaya |
| Resolusi rendah sebagai penghemat | Lab menghitung cahaya per 2 px lalu di-snap | Cara hemat sudah dipakai, berbeda dari ray marching |
| Debat blur versus tajam | Lab mempertahankan piksel tajam dan warna terkunci | Blur ray marching akan bertabrakan dengan aturan ini |

Yang sudah sejalan: lab sudah membiasakan diri menghitung cahaya di grid kasar
lalu memasukkannya ke palet. Itu versi 2D yang sangat sederhana dari ide
"hitung di resolusi rendah, tetap rapi saat ditampilkan". Senja juga sudah
punya suasana waktu yang mengubah warna seluruh frame, jadi fondasi untuk efek
suasana sudah ada.

Celah yang bisa dipertimbangkan kalau nanti diminta menerapkan: tidak perlu
ray marching. Di dunia 2D, bayangan awan bisa dicoba sebagai bercak gelap
bertingkat yang bergerak pelan di atas tanah dan properti, memakai mask
bertingkat yang di-snap ke palet. Berkas cahaya bisa dicoba sebagai bidang
transparan bertingkat warna dari satu atau dua palet, bukan gradasi halus.
Risikonya jelas: kalau terlalu banyak, efek malah menutupi sprite dan UI.
Karena itu eksperimen kecil paling aman adalah membandingkan satu tangkapan
layar tanpa efek, dengan efek ringan, dan dengan efek berlebihan sebelum
menyentuh kode produksi. Semua ini baru ide, belum diuji.

Sesuai permintaan lo, catatan ini masih laporan pemahaman. Skill, lab, dan kode
produksi belum diubah.

## Batas catatan

- Video ini eksperimen teknis di Unity, bukan tutorial lengkap langkah demi
  langkah dan bukan pengukuran performa. Tidak ada angka FPS atau biaya GPU yang
  dilaporkan.
- Penulis sendiri belum memutuskan cara terbaik mengatasi noise ray marching
  tanpa merusak gaya pixel art.
- Klaim bahwa ruang terasa lebih hidup adalah penilaian penulis atas demo
  videonya. Itu belum diuji ke pemain atau ke lab kita.
- Tidak ada kode shader atau aset dari video yang disalin ke repo.
