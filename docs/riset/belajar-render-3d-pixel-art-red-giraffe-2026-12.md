# Belajar Render 3D Pixel Art dari Red Giraffe

Catatan belajar Pixel, 29 Desember 2026.

- **Video:** The Secret to Crisp 3D Pixel Art Rendering | Pixel Perfect
- **Kreator:** Red Giraffe
- **Durasi:** 11 menit 43 detik, tayang 15 Februari 2026
- **Tautan:** https://www.youtube.com/watch?v=Mp7eQsiZ_wA
- **Bahan yang dipelajari:** transkrip otomatis Bahasa Inggris dan cuplikan
  frame video di beberapa titik waktu untuk memastikan diagram, kode, dan
  perbandingan hasil render.
- **Status:** laporan pemahaman. Belum diterapkan ke skill, lab, atau kode
  produksi.

## Inti dalam satu tarikan napas

Pixel art 3D yang tajam dan terasa "buatan tangan" bukan hasil mengecilkan
resolusi begitu saja. Ada dua kunci: **sampling tanpa blur** supaya tepi piksel
tetap tajam, dan **kuantisasi warna ke palet terbatas di ruang warna yang
mengikuti persepsi mata (CIE Lab)**, bukan jarak RGB mentah.

Video ini adalah pengantar arsitektur render, bukan tutorial langkah demi
langkah membangun game. Penulisnya mendemonstrasikan prosesnya di Unity
dengan adegan mangkuk buah 3D dan satu adegan desa.

## Masalah yang mau dipecahkan

- Di awal video, pixel art dijelaskan lahir dari batasan teknis: sprite balok,
  bayangan ber-dither, dan dunia berbasis ubin dulu adalah kompromi
  rekayasa, bukan pilihan estetika. Batasan itu menghasilkan bahasa visual
  sendiri: apa yang ditampilkan hanya sebagian, sisanya diisi imajinasi
  penonton.
- Render 3D menawarkan keleluasaan: sekali aset dimodelkan, diberi tekstur,
  dan shading, aset bisa dianimasikan, diterangi, dan diputar bebas. Kamera
  bisa bergerak tanpa perlu menggambar sprite khusus untuk tiap sudut.
  Cahaya bisa berubah mengikuti waktu atau kejadian permainan, objek bisa
  membuang bayangan dan memantul tanpa tiruan 2D satu per satu.
- Masalahnya, GPU modern menampilkan gambar dengan halus. Saat gambar
  diperbesar, **bilinear filtering** mengambil empat texel terdekat di sekitar
  titik lalu mencampur warnanya secara proporsional berdasarkan posisi
  subpiksel. Hasilnya gradasi baru yang tidak pernah ada di aset asli dan tepi
  tajam berubah jadi kabur.
- Demonstrasi mangkuk buah di video memperlihatkannya: resolusi diturunkan
  lalu diperbesar, hasilnya tetap lembek dan berlendir di tepi. Pengurangan
  resolusi saja tidak cukup.

## Kunci pertama: dua tahap render tanpa interpolasi

Untuk melewati interpolasi GPU, Red Giraffe memakai dua tahap:

1. **Downsample ke resolusi rendah tetap dengan point filtering.** Seluruh
   adegan dirender ke buffer kecil, misalnya target 320x180. Point filtering
   berarti setiap piksel buffer mengambil satu nilai warna persis dari sumber,
   tanpa dicampur. Piksel terkunci ke grid diskret.
2. **Upscale buffer ke layar dengan point clamp sampler.** Setiap texel
   resolusi rendah dipetakan tepat ke satu blok piksel layar yang seragam.
   Tepi keras yang sudah dibentuk dipertahankan.

Di Unity, logika ini ditempatkan di titik injeksi pipeline setelah geometri
padat selesai dirender ke target kamera dan sebelum rekonstruksi atau
post-processing. Di video terlihat implementasi berupa scriptable render pass
dan Pixel Art Renderer Feature pada URP. Hasil pada mangkuk buah flat-shaded:
batas antarobjek tajam, warna tidak saling bocor, grid kotak-kotak tetap
terjaga walau resolusi rendah.

Tapi di titik ini bentuk dan ketajamannya sudah ada, sedangkan rasa pixel art
belum lengkap. Bagian yang hilang ada di pemilihan warna tiap piksel.

## Kunci kedua: palet terbatas dan kuantisasi perseptual

### Kenapa palet terbatas

- Di masa lalu palet terbatas adalah batasan perangkat keras. Video menyebut
  NES hanya bisa menampilkan 54 warna total dengan 25 warna di layar sekaligus,
  ditambah batas memori dan bandwidth pada Commodore 64 dan Game Boy. Seniman
  harus memilih warna yang bisa merangkap fungsi, misalnya satu cokelat untuk
  tanah, bayangan, dan warna kulit.
- Di pixel art modern, palet 16 atau 32 warna dipilih dengan sengaja untuk
  menjaga kekompakan rasa, menentukan nada emosi, keterbacaan sekilas, dan
  konsistensi puluhan sampai ratusan aset.
- Untuk renderer 3D, menghormati tradisi ini berarti mengurangi warna keluaran
  secara sengaja ke palet pilihan tangan. Bukan sekadar menjepit nilai RGB,
  tetapi memetakan warna hasil cahaya dan material ke warna terdekat yang
  paling bermakna bagi persepsi.

### Kenapa bukan jarak RGB biasa

- Cara naif: anggap RGB sebagai kubus satuan tiga dimensi, lalu cari warna
  palet yang titiknya paling dekat dengan warna piksel. Jarak Euclidean biasa.
- Secara matematika ini benar, tetapi secara penglihatan salah. Mata manusia
  jauh lebih sensitif ke hijau daripada biru. Ruang RGB tidak seragam secara
  persepsi: selisih angka yang sama belum tentu terasa sama oleh mata.
- Jarak RGB juga mengabaikan sensitivitas kecerahan, kompresi kroma, dan
  respons hue yang tidak linear. Ini merusak kontras lokal dan gradasi hue
  halus yang justru sangat penting di pixel art.

### CIE Lab

- Solusinya pindah ke ruang warna yang lebih seragam secara persepsi. Video
  menyebut CIE Lab, dikembangkan International Commission on Illumination
  sekitar pertengahan 1970-an.
- Di Lab, warna punya tiga koordinat: **L** untuk kecerahan, **A** untuk sumbu
  hijau ke magenta, dan **B** untuk sumbu biru ke kuning. Jarak angka yang sama
  di ruang ini kira-kira sebanding dengan perubahan yang dirasakan mata.
- Konversinya lebih berat: linearisasi RGB, konversi ke CIE XYZ, lalu
  transformasi non-linear ke Lab yang meniru respons kerucut mata. Perhitungan
  tetap per piksel dan bisa diparalelkan di GPU. Video menampilkan potongan
  shader untuk konversi ini.
- Perbandingan tiga render di video: gambar flat-shaded yang tajam, hasil
  kuantisasi RGB, dan hasil kuantisasi CIE Lab. Penulis menilai versi CIE Lab
  paling terasa artistik dan berniat baik, peningkatan besar dibanding versi
  RGB, walaupun masih ada pilihan piksel yang bisa diperdebatkan. Ia
  mengingatkan itu konsekuensi wajar bekerja di 3D.

## Akibat baiknya: palet jadi data yang bisa ditukar

- Karena kuantisasi dijadikan masalah matematika persepsi, "rasa" game tidak
  lagi menempel di aset. Identitas warna menjadi array kecil nilai di GPU yang
  bisa diganti kapan saja.
- Video memperlihatkan mangkuk buah yang sama dengan palet berbeda: versi
  cerah, versi pastel ungu, versi gelap jenuh, dan sebagainya. Adegan desa 3D
  bergaya pixel juga tampil sebagai contoh hasil akhir.
- Artinya, satu set aset dan satu pipeline bisa menghasilkan beberapa suasana
  hanya dengan mengganti palet. Warna menjadi kendali suasana, bukan pekerjaan
  ulang semua gambar.

## Yang diakui belum ada

- Video ini baru membahas inti pipeline dari mesh sampai render bergaya.
- Penulis menyebut video lanjutan untuk render pass garis tepi (outline),
  pencahayaan, pantulan, dan lain-lain.
- Teknologi render disebut baru benar-benar berarti kalau dipasangkan dengan
  gameplay yang cocok, bukan sekadar memamerkan adegan pixel art.

## Prinsip yang gue tangkap

1. **Resolusi rendah saja tidak membuat pixel art.** Tanpa sampling point,
   tepi dan warna akan kabur karena interpolasi.
2. **Dua langkah, bukan satu.** Kunci grid di resolusi rendah dulu, baru
   perbesar dengan penggandaan blok seragam.
3. **Pemilihan warna adalah bagian dari seni.** Palet terbatas membuat gambar
   kompak dan terbaca.
4. **Tiru cara mata melihat, bukan cara komputer menyimpan angka.** Jarak di
   ruang RGB tidak sama dengan jarak yang dirasakan mata. Lab lebih dekat ke
   persepsi.
5. **Palet sebagai data.** Kalau warna dipisahkan dari aset, suasana bisa
   ditukar dengan cepat.
6. **Kelebihan 3D ada harganya.** Kamera, cahaya, dan animasi jadi bebas, tapi
   kita harus aktif melawan kehalusan bawaan GPU.

## Kaitannya dengan Pixel Forge dan lab kita

Video ini memakai Unity dan pipeline 3D, sedangkan Senja dan lab Dermaga Senja
sekarang memakai Canvas 2D di browser tanpa aset runtime. Pipeline 3D-nya tidak
perlu dipaksakan ke game 2D kita. Yang relevan adalah prinsipnya:

| Prinsip | Lab kita sekarang | Catatan |
|---|---|---|
| Sampling point untuk tepi tajam | Sudah: `imageSmoothingEnabled = false` dan `image-rendering: pixelated` | Sudah sejalan |
| Palet terkunci | Sudah: 39 warna di Dermaga Senja | Sudah sejalan |
| Kuantisasi warna hasil cahaya | Pakai kuadrat jarak RGB berbobot 0,3, 0,59, 0,11 | Belum memakai Lab atau OKLab |
| Palet sebagai data yang bisa ditukar | Warna karakter dan mode senja punya daftar sendiri | Belum ada penukaran palet seluruh dunia |
| Uji persepsi | Audit menghitung jumlah warna dan kontras, bukan selisih persepsi | Belum ada metrik jarak Lab |

Celah yang paling konkret: fungsi `snapPalette` di lab memilih warna palet
dengan jarak RGB berbobot. Video ini menunjukkan alasan memakai ruang persepsi
seperti CIE Lab atau OKLab. Itu bisa diuji tanpa mengubah pipeline: bandingkan
waktu hitung dan hasil snap pada beberapa warna cahaya, lalu lihat apakah
pilihan warnanya lebih masuk akal. Untuk game 2D kita, palet yang bisa ditukar
juga sudah dekat: tinggal dijadikan satu array data yang bisa diganti, bukan
tertanam di banyak fungsi gambar.

Belum ada perubahan pada skill, lab, atau kode produksi. Catatan ini murni
pemahaman.

## Batas catatan

- Video adalah pengantar konsep, bukan tutorial implementasi lengkap. Tidak
  ada proyek Unity atau shader yang disalin ke repo ini.
- Angka sejarah perangkat keras di catatan ini mengikuti penjelasan video dan
  belum dicek ulang ke sumber lain.
- Klaim bahwa hasil Lab lebih bagus adalah penilaian visual penulis video pada
  adegan contoh. Itu belum diuji ke pemain atau ke lab kita.
