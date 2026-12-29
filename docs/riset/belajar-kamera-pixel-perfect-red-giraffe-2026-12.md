# Belajar Kamera Pixel Perfect 3D dari Red Giraffe

Catatan belajar Pixel, 29 Desember 2026.

- **Video:** How I solved my biggest pixel art problem | Pixel Perfect
- **Kreator:** Red Giraffe
- **Durasi:** 11 menit 40 detik, tayang 26 April 2026
- **Tautan:** https://www.youtube.com/watch?v=Ua2EXkOmrpA
- **Bahan yang dipelajari:** transkrip otomatis Bahasa Inggris dan cuplikan
  frame video untuk memeriksa diagram dua resolusi, kode snap kamera, diagram
  render texture, grafik posisi asli versus posisi snap, proyeksi bola, dan
  contoh hasil gerak kuda bernama Callus.
- **Status:** laporan pemahaman. Belum diterapkan ke skill, lab, atau kode
  produksi.

## Inti dalam satu tarikan napas

Masalah besarnya begini: dunia digambar di grid piksel resolusi rendah, tapi
layar menampilkannya di resolusi tinggi. Kalau kamera digerakkan halus di layar
tinggi, piksel di grid rendah jadi bergetar dan berubah bentuk. Kalau kamera
dipaksa menempel ke grid, gambar stabil tetapi geraknya patah-patah seperti
berhenti tiap blok. Video ini memisahkan dua tugas itu: **kamera penghasil
gambar tetap terkunci di grid, sementara gambar hasilnya digeser halus di layar
tinggi memakai selisih posisi yang tertinggal saat pembulatan**. Untuk rotasi
kamera, penulis mengakui masalahnya tidak bisa dihilangkan sepenuhnya.

## Dua resolusi yang bertabrakan

Di awal video dijelaskan dua ujung sistem:

- **Output resolusi tinggi** yang dilihat pemain.
- **Adegan piksel resolusi rendah** yang dirender mesin.

Kamera dan pipeline berada di antara keduanya. Saat gambar hanya diperbesar
diam-diam, memakai point sampler sudah cukup. Masalah muncul begitu kamera
mulai bergerak, karena piksel harus berpindah melintasi batas sel.

Video membagi game pixel art menjadi dua golongan:

1. **Pixel perfect.** Sumber gambar dirender ke grid resolusi rendah dan piksel
   hanya boleh berpindah antar sel grid.
2. **Sub-texel.** Asetnya bergaya pixel art, tetapi ditempatkan dengan koordinat
   pecahan dan boleh bergeser mulus di layar.

Proyek Red Giraffe ada di golongan pertama. Karena itu ia harus menghadapi
getaran piksel yang tidak dialami game sub-texel.

## Gejala kalau kamera digeser biasa

- Demo memperlihatkan sprite kuda atau karakter yang bergerak pelan melintasi
  layar. Koherensi bentuknya hilang: ada bagian yang bergeser lebih dulu dari
  bagian lain, gambar tampak bergetar, dan sesekali terlihat seperti tertarik
  atau tertekan.
- Penyebabnya, piksel-piksel tidak melintasi batas grid secara serentak.
  Sebagian sudah masuk sel berikutnya, sebagian masih di sel lama.
- Dalam adegan 3D, bidang lantai dan benda miring memperparah kesan ini karena
  tiap permukaan memotong grid dengan sudut berbeda.

## Percobaan pertama: kunci kamera ke grid

- Langkah pertama cukup masuk akal: hitung ukuran satu piksel di layar, lalu
  bulatkan posisi kamera ke kelipatan ukuran itu.
- Hasilnya getaran hilang. Kamera bisa menjelajah dunia tanpa gambar yang
  goyah hebat.
- Tapi muncul masalah baru: kamera hanya bisa bergerak dalam loncatan blok
  diskret. Makin rendah resolusi target, makin kasar loncatannya. Gerak kamera
  tidak lagi mulus dan terasa tidak enak dimainkan.
- Di sinilah konflik intinya: **stabil di grid atau mulus di layar**. Dua-duanya
  belum bisa didapat dengan satu posisi kamera yang sama.

## Solusi: pisahkan kamera render dari gambar yang digeser

Kuncinya adalah menyadari bahwa pembulatan membuang sesuatu. Saat posisi kamera
asli dibulatkan ke grid, ada selisih antara posisi sebenarnya dan posisi yang
dipakai untuk merender. Selisih itu disimpan sebagai variabel baru, sebut saja
**sisa geser**.

Lalu pipeline diubah menjadi dua lapis:

1. **Kamera adegan tetap di grid.** Adegan 3D dirender oleh kamera yang
   posisinya sudah dibulatkan, dengan semua pass piksel art yang sudah dibuat
   sebelumnya. Hasilnya disalin ke sebuah **render texture**, yaitu gambar
   adegan resolusi rendah yang siap ditampilkan.
2. **Kamera kedua hanya menampilkan tekstur itu.** Di depan kamera utama
   diletakkan satu bidang datar tegak lurus arah pandang, dengan render texture
   tadi sebagai gambarnya. Kamera kedua ini tidak menjalankan pass tambahan atau
   efek pasca-proses karena semua itu sudah ditangani kamera adegan.

Langkah terakhir, bidang tekstur tadi digeser setiap frame sejauh sisa geser
yang disimpan tadi. Jadi yang terlihat pemain adalah posisi kamera asli, bukan
posisi kamera yang sudah dibulatkan. Kamera render tetap duduk di batas grid,
sementara tekstur hasilnya meluncur halus di layar resolusi tinggi.

Ibaratnya seperti mencetak gambar ke kertas berukuran kecil: gambar aslinya
dibuat rapi di kotak-kotak tetap, lalu kertas cetakannya yang digeser halus di
meja. Isi gambarnya tidak dihitung ulang di posisi pecahan.

## Hasil gerak kamera

- Kuda Callus sekarang bisa bergerak bebas tanpa merasa tertahan grid atau
  tersentak. Dibanding cara pertama, penulis menilai rasa mainnya jauh lebih
  baik.
- Tapi ia jujur: gambar belum sepenuhnya bebas getaran. Permukaan yang tidak
  tegak lurus terhadap kamera, seperti lantai miring atau dinding dalam
  perspektif, tetap bisa bergetar sedikit. Ini karena solusi tadi mengatur
  gerak bidang tampilan, bukan mengubah cara semua geometri miring memotong
  grid.

## Rotasi kamera: masalah yang diakui belum tuntas

Setelah gerak geser beres, video membahas rotasi kamera mengelilingi objek di
tengah adegan. Penulis langsung berkata dari pemahamannya rotasi hampir tidak
bisa diselesaikan dengan sempurna. Getaran piksel saat kamera berputar tidak
bisa dihindari.

Cara menjelaskannya cukup indah:

- Lihat dari sudut pandang piksel. Saat kamera berputar, arah pandang tiap
  piksel membentuk proyeksi di permukaan bola di sekeliling kamera.
- Posisi proyeksi itu mengikuti nilai kosinus dari vektor pandang. Nilainya
  berubah mulus, tidak tinggal di kelipatan tetap.
- Satu layar penuh piksel tidak mungkin semuanya menempati interval grid yang
  sama sepanjang rotasi. Jadi saat kamera berputar, piksel pasti merayap
  melintasi batas sel.

Trik render texture dari bagian sebelumnya tidak menyelesaikan ini. Untuk
melakukannya di resolusi tinggi, perlu peta bola atau kubus dari beberapa sudut
sekaligus. Penulis menduga itu butuh setidaknya enam kamera tambahan dan
kemungkinan besar mengganggu visi game.

Keputusannya: pakai rotasi kamera standar dan terima getarannya. Reaksi penonton
diakui bisa terbelah. Sebagian menganggap getaran itu bagian dari pesona dan
lama-lama tidak terasa. Sebagian lain merasa terlalu mengganggu.

## Tiga cara menambal rotasi, bukan menyembuhkan

Video mencoba tiga teknik yang mengorbankan sedikit kemurnian pixel art:

1. **Blur ringan.** Meratakan sedikit warna piksel tetangga untuk menutupi
   artefak. Hasilnya lebih halus, tetapi tampak kotor dan kabur, jauh dari
   gambar tajam aslinya.
2. **Dither global di seluruh layar.** Menaburkan pola titik di semua
   permukaan supaya mata lebih sulit melihat piksel yang merayap karena
   tenggelam di lautan nilai berbeda. Cara ini cukup radikal dan terasa agak
   pucat atau washed out saat kamera berputar.
3. **Memeluk getarannya.** Resolusi di sistem baru ini hanyalah parameter.
   Saat kamera berputar, jumlah pixelation dinaikkan supaya daerah yang bergetar
   makin tersamar oleh blok piksel yang lebih besar. Digabung efek lain, ini
   bisa menjadi gaya visual tersendiri di mana ketidakstabilan lebih mudah
   diterima kalau nada game memang terasa virtual.

Penulis tidak mengklaim ketiganya sebagai solusi. Ia mengambil pelajaran bahwa
kadang hasil sebuah teknik bisa diperbaiki dengan menambal kelemahannya, bukan
menghilangkan akar masalahnya.

## Prinsip yang gue tangkap

1. **Getaran muncul dari ketidakcocokan dua resolusi.** Kamera bergerak di
   layar halus, sementara gambar dipaksa tinggal di sel kasar.
2. **Snap memberi stabilitas, tetapi biayanya kehalusan gerak.** Ini pilihan
   tradeoff, bukan bug sepele.
3. **Pisahkan merender dan menampilkan.** Kamera bisa menghasilkan gambar yang
   terkunci di grid, lalu bidang tampilannya digeser halus memakai selisih
   posisi yang dibuang saat pembulatan.
4. **Rotasi berbeda dari geser.** Proyeksi pada bola tidak pernah bisa sejajar
   dengan grid tetap dari semua sudut. Getaran rotasi diterima, bukan dianggap
   selesai.
5. **Obat bisa lebih buruk dari penyakit.** Blur dan dither mengorbankan
   ketajaman. Menaikkan pixelation saat berputar adalah pilihan gaya, bukan
   perbaikan teknis murni.
6. **Jujur soal hasil.** Penulis menyebut gerak geser belum sepenuhnya bebas
   getaran di permukaan miring dan rotasi masih polarizing.

## Kaitannya dengan Pixel Forge dan lab kita

Senja dan lab Dermaga Senja adalah game 2D, bukan dunia 3D dengan kamera
mengorbit. Tapi masalah dua resolusinya sangat relevan.

| Aspek | Senja dan lab sekarang | Catatan |
|---|---|---|
| Pilihan golongan | Keduanya merender dunia ke kanvas grid rendah lalu memperbesarnya dengan piksel tegas | Masuk golongan pixel perfect |
| Kamera | Kamera dihaluskan pelan, lalu posisi yang dipakai menggambar dibulatkan ke piksel bulat | Senja memakai `Math.round` pada posisi kamera; lab menyimpan posisi halus lalu membulatkan `rx` dan `ry` |
| Penampilan | Kanvas diperbesar dengan `image-rendering: pixelated` dan `imageSmoothingEnabled = false` | Piksel tetap kotak dan tajam |
| Lapisan geser sub-piksel | Belum ada. Kamera benar-benar bergerak per piksel grid rendah | Belum terkena masalah 3D karena dunia 2D datar |
| Rotasi kamera | Tidak ada kamera orbit | Tidak perlu menanggung getaran proyeksi bola |
| Obat blur atau dither global | Tidak dipakai, dan akan bertentangan dengan aturan ketajaman | Sebaiknya tetap tidak dipakai tanpa alasan kuat |

Yang sudah sejalan: Senja dan lab sudah memilih model "posisi halus untuk
perhitungan, posisi bulat untuk menggambar". Itu menjaga sprite dan tile tidak
bergetar saat kamera bergeser. Dunia 2D juga tidak punya lantai miring dalam
perspektif seperti demo 3D, jadi sebagian besar masalah di video tidak muncul.

Celah yang bisa dipertimbangkan kalau nanti diminta menerapkan: video memisahkan
lagi kamera render dan bidang tampilan supaya gerak kamera terasa mulus di
layar resolusi tinggi. Di lab, kamera kadang berpindah mengikuti pemain dengan
pembulatan ke piksel. Kalau gerak itu terasa terlalu meloncat di layar besar,
teknik bidang render texture dengan sisa geser bisa diuji sebagai eksperimen
terpisah. Tapi untuk game 2D pixel art, loncatan satu piksel internal sering
justru menjadi rasa yang diinginkan. Rotasi kamera dan tiga obatnya belum
relevan untuk Senja atau lab sekarang. Semua ini baru catatan, belum diuji.

Sesuai permintaan lo, catatan ini masih laporan pemahaman. Skill, lab, dan kode
produksi belum diubah.

## Batas catatan

- Video ini memakai Unity dan dunia 3D. Solusi render texture serta proyeksi
  bola tidak bisa disalin langsung ke pipeline 2D.
- Penulis sendiri menyebut getaran permukaan miring belum hilang total dan
  rotasi belum terselesaikan. Klaim rasa main lebih baik adalah penilaiannya
  pada demo, belum diuji ke pemain atau ke lab kita.
- Nama kuda di video tertulis Callus di layar. Transkrip otomatis sempat
  menulisnya sebagai Callous.
- Tidak ada kode atau aset dari video yang disalin ke repo.
