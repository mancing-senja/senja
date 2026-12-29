# Belajar Garis Tepi pada 3D Pixel Art dari Red Giraffe

Catatan belajar Pixel, 29 Desember 2026.

- **Video:** Drawing the Line on 3D Pixel Art | Pixel Perfect
- **Kreator:** Red Giraffe
- **Durasi:** 10 menit 48 detik, tayang 1 Maret 2026
- **Tautan:** https://www.youtube.com/watch?v=TVYu3y2lzYc
- **Bahan yang dipelajari:** transkrip otomatis Bahasa Inggris dan cuplikan
  frame video pada beberapa titik waktu untuk memeriksa diagram alur buffer,
  contoh garis biru dan merah, kode shader, serta perbandingan adegan akhir.
- **Status:** laporan pemahaman. Belum diterapkan ke skill, lab, atau kode
  produksi.

## Inti dalam satu tarikan napas

Video ini lanjutan langsung dari video render 3D pixel art Red Giraffe
sebelumnya. Kalau video pertama membuat grid piksel tajam dan warna masuk
palet, video ini menambah satu lapisan seni lagi: **garis tepi atau outline**.
Kuncinya bukan menebalkan semua batas warna, melainkan **memilih garis mana
yang pantas digambar**, berdasarkan bentuk dan posisi objek, lalu
menggambarnya tepat satu piksel di grid resolusi rendah.

## Kenapa outline penting

Di awal video, outline dijelaskan sebagai salah satu alat paling kuat seniman
pixel art:

- memisahkan objek dari latar belakang;
- membantu bentuk tetap terbaca di resolusi rendah;
- memberi kendali langsung kepada seniman tentang tepi mana yang ingin
  ditekankan.

Contoh adegan di video memperlihatkan sprite karakter di ruangan gelap
bermotif. Berkat garis tepi yang dipilih dengan sengaja, kepala, tas, dan
tubuh karakter langsung terbaca walaupun latarnya ramai. Tanpa garis, warna
latar dan warna objek bisa saling makan.

## Kenapa deteksi tepi dari warna gagal

Cara paling intuitif adalah mencari area perubahan warna. Kalau piksel A hijau
dan piksel B oranye, di antaranya pasti ada batas. Tapi video menunjukkan tiga
masalah:

1. **Warna adalah sinyal yang kotor.** Bayangan yang jatuh di dinding datar
   mengubah warna, padahal tidak ada batas objek di situ. Filter berbasis warna
   akan salah menggambar garis di tengah dinding.
2. **Warna tidak tahu mana benda dan mana tekstur.** Mesin tidak bisa
   membedakan siluet karakter dari serat kayu di meja kalau yang dilihat hanya
   warnanya.
3. **Outline hasil filter biasa tidak mengikuti grid.** Video menyebutnya
   *mixels*, yaitu gambar yang tersusun dari piksel dengan ukuran tidak
   seragam. Garisnya bisa terlihat tipis atau tebal timbul-tenggelam.

Kesimpulannya: outline perlu dihitung dari **informasi bentuk**, bukan dari
warna akhir.

## G-buffer: catatan bentuk sebelum cahaya dihitung

Sebelum menghitung cahaya, mesin grafis 3D menyimpan informasi geometri ke
beberapa tekstur bantu yang disebut **G-buffer**. Dua di antaranya dipakai di
video ini:

| Buffer | Isinya | Dipakai untuk menemukan |
|---|---|---|
| Depth buffer | Jarak tiap piksel dari kamera | Siluet luar, saat satu objek menutupi objek lain |
| Normal buffer | Arah permukaan tiap piksel | Lipatan dalam, saat dua bidang bertemu di sudut |

Cara kerjanya:

- **Dari depth.** Kalau jarak piksel tetangga melompat jauh, di situ ada objek
  dekat yang menutupi objek yang lebih jauh. Itulah garis siluet luar.
- **Dari normal.** Kalau dua bagian objek berjarak sama dari kamera tetapi arah
  permukaannya berbeda tajam, seperti sudut dinding atau rusuk kubus, itu
  lipatan struktural. Garisnya boleh digambar walau tidak ada objek lain di
  belakangnya.
- Hasil keduanya digabung menjadi satu tekstur garis, lalu ditempelkan kembali
  ke gambar akhir.

## Menyamakan grid dan menjaga garis tetap satu piksel

Tiga detail teknis membuat hasilnya rapi:

1. **Buffer masuk ke pass yang sama.** Warna, depth, dan normal dirender ke
   ukuran layar lalu diturunkan ke grid rendah yang sama. Di bagan contoh,
   buffer 1920x1080 diubah menjadi 160x120. Karena ketiganya melewati proses
   yang sama, garis yang dihitung jatuh tepat di piksel objek yang bersangkutan.
2. **Depth dilinearkan dulu.** GPU biasanya menyimpan depth dengan distribusi
   tidak linear: presisinya lebih rapat untuk benda dekat kamera. Kalau angka
   mentah itu langsung dipakai, ambang yang pas untuk objek dekat akan gagal
   untuk objek jauh. Nilainya diubah ke jarak dunia yang linear supaya ambang
   perbedaan jarak konsisten, baik objek 5 meter maupun 50 meter dari kamera.
3. **Garis dihitung per texel grid rendah.** Shader tidak mengecek satu titik
   saja. Ia mencari tetangga langsung, atas, bawah, kiri, dan kanan, untuk
   melihat apakah salah satunya masih bagian dari objek. Ini mengurangi garis
   dobel pada permukaan yang miring terhadap kamera dan biasanya menghasilkan
   garis setebal satu piksel, berapa pun resolusi targetnya.

## Saat garis mulai digambar

Video lalu masuk ke Unity dan menguji pipeline di adegan enam bentuk dasar:
kubus, silinder, bentuk miring, dan lainnya, di atas lantai kosong.

- Depth buffer dan normal buffer diisolasi dulu lewat skrip debug untuk
  memastikan datanya sehat.
- Pass outline memakai dua fungsi pemeriksaan: ambil nilai piksel di posisi
  tetangga, lalu nilai apakah selisihnya melewati ambang.
- Ada aturan prioritas: kalau sebuah piksel sudah ditandai sebagai siluet, ia
  tidak boleh berubah menjadi garis lipatan. Ini pilihan gaya, supaya hasilnya
  lebih mirip keputusan seniman yang memilih satu garis utama per tepi.
- Dalam tampilan debug, siluet diberi warna biru dan lipatan dalam diberi warna
  merah. Garisnya menempel di grid, umumnya satu piksel, dan cukup tahan
  terhadap goyangan kamera.

Penulisnya jujur soal cela: masih ada beberapa piksel yang muncul-hilang
sedikit saat bentuk miring bergerak. Itu dianggap hampir tak terhindarkan, dan
di adegan berbayang efeknya kecil.

## Pelajaran terbesar: jangan outline semuanya

Setelah pipeline bekerja di bentuk dasar, adegan diganti ke interior yang lebih
ramai: meja, kursi, makanan, pintu, lantai kotak-kotak, dan banyak benda lain.
Garisnya memang tajam. Tapi saat outline diterapkan ke semua benda, gambar
justru **jadi lebih sulit dibaca**. Mesh dengan banyak segitiga memunculkan
terlalu banyak garis lipatan. Penulis mengakui sebagian itu salah pilihan aset,
tapi ia ingin tetap bebas memakai aset beragam. Karena itu garis harus dipilih.

Solusinya adalah **mask berlapis yang dikodekan lewat kanal warna**:

1. Objek disaring berdasarkan layer. Hanya objek yang diberi layer outline yang
   ikut digambar.
2. Semua objek itu ditulis ke satu tekstur mask khusus. Tiap kanal warna, merah,
   hijau, atau biru, menjadi kode aturan untuk shader: objek ini boleh dapat
   siluet saja, boleh dapat lipatan juga, atau aturan lain.
3. Mask harus menghormati oklusi. Depth ikut dimasukkan sebagai input kedua,
   jadi hanya objek yang benar-benar terlihat kamera yang boleh menulis ke
   mask. Piksel yang tertutup benda lain dibuang.
4. Mask lalu dipakai saat compositing. Hasil akhirnya hanya objek penting yang
   bergaris. Meja, makanan, dan pintu tetap terbaca bentuknya, sementara lantai
   dan benda latar tidak penuh coretan.

Di perbandingan akhir, versi ber-outline selektif memang terasa lebih tegas
tanpa kehilangan suasana. Penulis menekankan garisnya halus, tetapi dalam
permainan garis seperti ini bisa memberi isyarat: mana benda yang bisa
berinteraksi, dan di mana batas benda padat.

## Prinsip yang gue tangkap

1. **Outline adalah alat penekanan, bukan hiasan wajib.** Tujuannya membantu
   mata membaca bentuk dan memisahkan objek dari latar.
2. **Jangan mendeteksi garis dari warna kalau ada sinyal bentuk.** Bayangan dan
   tekstur bisa menipu. Jarak dan arah permukaan lebih jujur.
3. **Garis luar dan garis dalam itu beda tugas.** Siluet memisahkan objek dari
   dunia; lipatan menjelaskan bentuk di dalam objek.
4. **Garis harus lahir di grid yang sama dengan gambarnya.** Kalau tidak,
   hasilnya tebal-tipis dan terlihat seperti tempelan.
5. **Satu aturan untuk semua benda biasanya terlalu ramai.** Garis yang banyak
   belum tentu lebih jelas. Oklusi dan layer menentukan apa yang boleh bergaris.
6. **Keputusan gaya tetap milik seniman.** Prioritas siluet di atas lipatan
   dipilih karena terasa lebih cocok dengan cara seniman menggambar, bukan
   karena satu-satunya jawaban matematis.

## Kaitannya dengan Pixel Forge dan lab kita

Video ini masih memakai Unity dan pipeline 3D, jadi depth buffer dan normal
buffer tidak bisa dipaksakan ke Canvas 2D Senja atau lab Dermaga Senja. Tapi
prinsip selektifnya langsung relevan.

| Aspek | Lab Dermaga Senja sekarang | Catatan |
|---|---|---|
| Outline karakter | Ada: `outlined()` menambah garis 1 px di luar sel kosong yang bertetangga atas, bawah, kiri, kanan | Sudah sejalan dengan pencarian tetangga dan grid rendah |
| Objek yang bergaris | Fungsi outline otomatis dipakai untuk karakter; tile dan properti digambar manual | Belum kena masalah outline serba ada |
| Garis lipatan dalam | Tidak ada pass otomatis berbasis normal atau kedalaman | Tidak perlu di Canvas 2D |
| Kebijakan garis | Belum ditulis eksplisit di `pixel-art-forge` sebagai aturan hierarki | Celah utama yang bisa ditutup nanti |
| Uji manfaat baca | Audit memeriksa kontras dan silhouette, belum menguji apakah garis selektif mempercepat pemain mengenali objek | Baru ide uji, belum dijalankan |

Yang sudah bagus di lab: outline hanya ditempel di karakter, dan pengecekan
tetangga empat arah di sprite 2D punya semangat yang sama dengan pencarian
proximity di video: garis mengikuti sel gambar, bukan hasil blur atau filter
warna. Karena dunia lab tidak memakai pass outline otomatis untuk semua benda,
risiko "terlalu banyak garis sampai gambar riuh" belum muncul.

Celah yang bisa dipertimbangkan kalau nanti diminta menerapkan: menambah
**kebijakan outline** singkat di `pixel-art-forge`, misalnya aktor dan benda
interaktif mendapat garis tegas, latar dan tekstur lantai cukup dibedakan
lewat nilai dan warna, serta garis dalam hanya dipakai di sudut bentuk yang
memang penting. Untuk lab, eksperimen kecil yang masuk akal adalah membandingkan
tangkapan layar dengan garis hanya pada aktor versus garis pada aktor plus satu
dua properti penting, lalu menilai keterbacaan di layar kecil. Itu belum
dilakukan.

Sesuai permintaan lo, catatan ini masih laporan pemahaman. Skill, lab, dan kode
produksi belum diubah.

## Batas catatan

- Video ini pengantar pemikiran, bukan tutorial langkah demi langkah. Penulis
  sendiri menyebutnya bukan tutorial ketat dan menegaskan tidak ingin meniru
  gaya orang lain.
- Angka resolusi 1920x1080 ke 160x120 adalah contoh di bagan, bukan angka yang
  diuji untuk Senja.
- Ambang kedalaman, ambang normal, dan prioritas garis bergantung pada
  implementasi. Catatan ini tidak menyalin kode shader atau aset video ke repo.
- Klaim bahwa outline selektif memperjelas gambar adalah penilaian visual
  penulis pada adegan contohnya. Belum diuji ke pemain, ke lab kita, atau ke
  proyek game kedua.
