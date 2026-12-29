# Belajar Air Pixel Art dari Red Giraffe

Catatan belajar Pixel, 29 Desember 2026.

- **Video:** How I Created Pixel Art Oceans | Pixel Perfect
- **Kreator:** Red Giraffe
- **Durasi:** 13 menit 34 detik, tayang 22 Maret 2026
- **Tautan:** https://www.youtube.com/watch?v=RU3EReALbEU
- **Bahan yang dipelajari:** transkrip otomatis Bahasa Inggris dan cuplikan
  frame video untuk memeriksa diagram kedalaman, lapisan air, contoh shader,
  serta hasil render kolam, laut, dan pulau kecil.
- **Status:** laporan pemahaman. Belum diterapkan ke skill, lab, atau kode
  produksi.

## Inti dalam satu tarikan napas

Air membuat dunia terasa hidup, tetapi juga gampang menambah kekacauan visual.
Resep Red Giraffe di video ini: **mulai dari satu bidang datar, lalu susun
efeknya sebagai lapisan yang masing-masing punya tugas**. Kedalaman mengatur
warna dan distorsi, noise menggerakkan permukaan, perbandingan kedalaman
menemukan garis pantai untuk buih, dan refleksi datang dari kamera cermin
khusus. Semua lapisan akhirnya masuk ke kuantisasi palet supaya tetap terasa
pixel art.

## Air bidang datar, bukan simulasi volumetrik

- Video memilih air **planar**, yaitu satu bidang permukaan datar sebagai
  kanvas efek, bukan air volumetrik tiga dimensi yang disimulasikan penuh.
- Alasannya biaya hitung. Simulasi volumetrik dan interaksi fisik berat dan
  biasanya tetap disederhanakan secara gaya. Itu baru layak kalau mekanik game
  memang menuntut pemain berinteraksi dengan air secara fisik.
- Untuk kebanyakan proyek indie, solusi air siap pakai sebenarnya sudah cukup.
  Proyek ini membangun sendiri karena tujuannya menjaga gaya pixel art yang
  ketat.
- Urutan kerjanya: selesaikan komponen berisiko tinggi dulu, yaitu
  memanfaatkan data kedalaman dari pipeline multi-tahap ke dalam air, baru
  menambah komponen visual lain di atasnya.

## Lapisan 1: warna dari kedalaman

- Cahaya yang menembus air makin banyak diserap dan dihamburkan seiring
  jaraknya. Karena itu benda yang lebih dalam terlihat lebih gelap dan
  kehilangan warna.
- Video tidak menelusuri sinar satu per satu. Shader membandingkan dua data:
  jarak permukaan air dari kamera dan jarak dasar atau benda di bawah air dari
  kamera. Selisihnya menjadi nilai **depth fade**, dari nol di permukaan sampai
  satu di kedalaman maksimum.
- Nilai itu dipakai untuk mencampur warna air dangkal dan air dalam. Hasilnya
  gradasi dari hijau kebiruan terang di tepi ke biru petang yang lebih pekat di
  tengah.
- Karena gradasinya halus dan kontinu, air wajib ikut proses **kuantisasi
  palet**. Kalau tidak, gradasi mulus itu langsung membocorkan kesan render 3D
  dan merusak tampilan pixel art.

## Lapisan 2: refraksi palsu dengan noise

- Refraksi adalah pembelokan cahaya saat masuk ke cairan. Permukaan yang
  beriak membuat arah beloknya berubah-ubah, jadi benda di bawah air terlihat
  bergoyang.
- Menghitung riak sebagai geometri dinamis mahal dan sering tidak terlihat
  bedanya setelah turun ke resolusi rendah.
- Video menggantinya dengan tekstur noise animasi yang menggeser koordinat
  warna yang diambil. Hasilnya tampilan bergelombang dengan biaya jauh lebih
  murah.
- Penggeseran dikalikan dengan depth fade. Benda yang tepat di permukaan hampir
  tidak bergoyang, benda yang lebih dalam bergoyang lebih kuat.
- Efek ini dipasang sebagai pengubah warna, bukan efek tempelan terpisah. Jadi
  lapisan berikutnya, termasuk refleksi, otomatis ikut terdistorsi oleh riak
  yang sama.

## Lapisan 3: gerakan ombak dan kekayaan warna

Setelah kedalaman dan distorsi bekerja, video melihat dua hal yang masih
hilang: gerakan dan variasi warna.

- **Gerakan.** Air datar yang diam terasa janggal di samping angin dan benda
  bergerak lain. Untuk skala besar, bidang air dibagi menjadi grid kasar lalu
  digerakkan di vertex shader. Dua gelombang sinus yang saling tegak lurus
  dihitung, satu bergerak biasa dan satu diputar 90 derajat, lalu hasilnya
  dikalikan. Gerak gabungannya terasa seperti pasang dan surut kecil, tarik
  ulur yang seimbang antara gaya dan realistis. Biayanya kecil karena dihitung
  di sedikit titik grid, bukan per piksel.
- **Warna.** Referensi laut di video memperlihatkan campuran hijau dan biru
  dari *subsurface scattering*, yaitu cahaya yang menembus permukaan air lalu
  keluar lagi sehingga terbentuk lapisan warna, ditambah buih putih yang kadang
  tampak hangat kena matahari. Air satu warna rata tidak cukup untuk menangkap
  kekayaan itu.

## Lapisan 4: buih garis pantai dan buih permukaan

Video memakai data kedalaman yang sama untuk dua jenis buih.

1. **Buih garis pantai.** Shader membandingkan jarak permukaan air dan jarak
   dasar. Kalau selisihnya kecil, piksel itu berada dekat persimpangan darat
   dan air. Nilai itu menjadi mask untuk menempelkan pita buih.
   - Pita buih di video hanya setebal sekitar satu piksel dan teksturnya
     sederhana.
   - Penulis menyebut teknologi outline sebenarnya bisa dipakai untuk menggambar
     buih ini, tetapi ia sengaja membiarkan garis pantainya kadang putus dan
     tidak sempurna. Menurutnya itu justru terasa lebih alami.
2. **Buih permukaan atau whitecaps.** Tekstur noise diambil, diberi ambang
   seberapa banyak buih yang muncul, lalu ditempel dan dianimasikan di atas
   air. Hasilnya bercak putih bergeser yang menangkap cahaya dan memecah
   permukaan yang tadinya rata.

## Tumpukan lapisan dan variasi suasana

Di akhir bagian warna dan buih, video merangkum air sebagai lima lapisan dari
bawah ke atas:

1. **Warna adegan:** dasar atau benda di bawah air.
2. **Warna air:** gradasi dangkal ke dalam.
3. **Buih pantai:** mask yang dihitung dari selisih kedalaman.
4. **Peta detail:** tekstur permukaan yang bergulir.
5. **Buih permukaan:** pola noise prosedural.

Tiap lapisan menyatu ke lapisan berikutnya dan mengatur satu aspek tampilan.
Dengan mengubah bobot campuran dan mengganti tekstur, shader yang sama bisa
menjadi laut badai yang gelap atau laguna tropis yang terang. Refleksi nanti
masuk sebagai lapisan tambahan dengan cara yang sama.

## Refleksi: kenapa memilih planar reflection

Air asli tidak sekadar menjadi cermin. Ia mendistorsi bayangan, mencampurnya
dengan isi bawah permukaan, dan berubah sesuai sudut pandang. Di pipeline pixel
art, ditambah outline pasca-proses, palet terbatas, dan resolusi ketat, refleksi
jadi teka-teki tersendiri.

| Cara | Sifat di video | Cocok untuk |
|---|---|---|
| Screen space reflection (SSR) | Murah, tetapi hanya bisa memantulkan benda yang sedang terlihat di layar | Efek cepat dan hemat |
| Cubemap | Rendah detail, kabur atau sering sudah dipanggang, cocok untuk pencahayaan lingkungan umum | Latar lingkungan |
| Ray tracing | Paling akurat, tetapi mahal untuk dirender waktu nyata | Kualitas tinggi tanpa batas ketat |
| Planar reflection | Dipilih proyek ini: kamera kedua memotret dunia dari sudut cermin bidang air | Permukaan datar seperti danau, kolam, lantai basah |

Cara kerja planar reflection di video:

- Tambahkan kamera kedua. Kamera ini hanya memotret benda yang perlu muncul di
  refleksi dan memakai pipeline render ringan terpisah supaya hemat.
- Hasil kamera cermin dibuat sebelum adegan utama dirender, jadi bisa
  dicampurkan dengan bersih tanpa mengganggu pipeline lain.
- Anggap permukaan air sebagai cermin matematis. Dari arah hadap bidang dan satu
  titik yang diketahui, dihitung persamaan bidangnya, lalu dibentuk matriks
  pantul yang membalik posisi dunia terhadap bidang itu.
- Matriks dipakai ke kamera kedua, bukan ke tiap objek satu per satu. Kamera
  cermin menjadi kembaran kamera utama: melihat dunia yang sama dengan sudut
  dan bingkai yang sama, hanya terbalik melewati permukaan air.
- Setiap kamera utama bergerak, transformasinya disalin, dikenai matriks pantul,
  lalu dikirim ke kamera kedua. Keduanya terkunci dari frame ke frame.
- Gambar refleksi ditempel ke bidang air dengan mengambil koordinat layar, lalu
  dicampur dengan warna air berdasarkan sudut pandang. Ada teknik tambahan
  berupa proyeksi miring agar benda di garis air tepat berpasangan dengan
  aslinya.

## Hasil dan pengakuan penulis

- Video memperlihatkan beberapa adegan: pilar batu di laut dengan pantulan
  panjang, pulau kecil dengan menara dan bangunan beratap, kolam kotak-kotak
  yang memantulkan benda di atasnya, dan desa tepi air bergaya top-down.
- Penulis cukup puas, tetapi mengakui kekhawatiran lamanya: hasilnya mungkin
  terdorong terlalu jauh dari definisi pixel art. Ia menyebutnya jelas
  bergaya dan memang sedang mencari suara sendiri untuk konsep 3D pixel art.
- Yang belum dibahas adalah hubungan air dengan mekanik permainan, misalnya
  daya apung atau interaksi fisika. Itu disebut sebagai bahan lanjutan.

## Prinsip yang gue tangkap

1. **Air yang bagus adalah tumpukan lapisan, bukan satu rumus ajaib.** Warna,
   distorsi, gerak, buih, dan pantulan punya tugas masing-masing.
2. **Satu data bisa dipakai berkali-kali.** Kedalaman yang sama mengatur warna,
   kekuatan distorsi, dan letak buih pantai.
3. **Palsukan yang tidak terlihat di resolusi rendah.** Refraksi lewat noise
   lebih masuk akal daripada simulasi geometri mahal yang hilang saat
   diperkecil.
4. **Gradasi halus tetap harus masuk palet.** Efek air wajib ikut kuantisasi
   supaya tidak terlihat seperti tempelan render 3D.
5. **Kesempurnaan bukan tujuan.** Garis buih yang kadang putus terasa lebih
   alami daripada garis pantai yang rapi serba sama.
6. **Pilih teknik pantul sesuai kebutuhan.** Refleksi bidang datar cocok untuk
   danau dan kolam, dan tidak perlu meniru ray tracing untuk mendapat kesan
   memantul.

## Kaitannya dengan Pixel Forge dan lab kita

Video ini masih merakit shader Unity 3D, jadi kamera cermin dan depth buffer
tidak bisa dipasang mentah-mentah ke Senja yang memakai Canvas 2D dan WebGL.
Tapi cara berpikirnya sudah terlihat di beberapa tempat.

| Prinsip video | Senja dan lab sekarang | Catatan |
|---|---|---|
| Air sebagai lapisan | Senja punya shader `skywater` untuk langit dan danau, refleksi properti di air, buih, dan riak | Sudah sejalan dalam bentuk 2D |
| Pantulan langit bergoyang | Danau Senja mengambil warna langit di koordinat cermin yang bergoyang, jadi matahari terbenam ikut terpantul | Ini pantulan langit, belum kamera cermin planar untuk semua benda |
| Buih garis pantai | Senja punya mask bank dangkal dengan buih yang sengaja pecah di tepian | Sudah punya sifat tidak sempurna yang disukai video |
| Gradasi warna air dari kedalaman | Lab belum punya; tile airnya memakai warna tetap plus beberapa titik busa | Celah paling jelas di lab |
| Detail permukaan bergulir dan whitecaps | Tile air lab beranimasi 4 frame dengan goresan dan busa; Senja punya riak dan kilau bergerak | Sudah ada versi sederhana |
| Refleksi benda lewat kamera kedua | Tidak ada di lab; Senja memantulkan properti dengan sprite terbalik, bukan render kamera kedua | Beda pendekatan, belum perlu disamakan |

Yang sudah bagus: Senja memperlakukan air sebagai beberapa lapisan yang saling
menutup, bukan satu kotak biru. Buihnya juga tidak digambar sebagai garis lurus
sempurna, sejalan dengan alasan penulis video membiarkan pantai putus-putus.

Celah yang bisa dipertimbangkan kalau nanti diminta menerapkan: di lab, air
masih berupa ubin berulang dengan warna hampir rata. Resep video bisa
disederhanakan menjadi **peta kedalaman 2D buatan**: tile yang menempel ke
darat diberi warna dangkal dan buih, tile yang jauh dari darat makin gelap,
lalu kilau permukaan bergerak di atasnya. Semua tetap masuk 39 warna terkunci,
tanpa kamera kedua. Untuk Senja, pantulan langit dan properti sudah jalan;
yang belum adalah gradasi kedalaman yang terasa hidup saat pemain melihat ke
air dekat tebing atau dermaga. Itu ide, belum diuji.

Sesuai permintaan lo, catatan ini masih laporan pemahaman. Skill, lab, dan kode
produksi belum diubah.

## Batas catatan

- Video ini membangun teknologi air untuk pixel art 3D bergaya. Ia bukan
  tutorial umum untuk air 2D.
- Angka kedalaman, ambang buih, dan parameter gelombang tidak ditulis di sini
  karena bergantung pada implementasi dan tidak perlu disalin.
- Penulis sendiri belum menguji air ini ke mekanik gameplay seperti daya apung.
  Klaim bahwa hasilnya lebih hidup adalah penilaian visual penulis pada demo
  videonya, belum diuji ke pemain atau ke lab kita.
- Tidak ada kode shader, tekstur, atau aset video yang disalin ke repo.
