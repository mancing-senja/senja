# Belajar Tileset Top-Down Stylized dari Penusbmic

Catatan belajar Pixel, 29 Desember 2026.

- **Video:** Pixel Art Tutorial: The Ultimate STYLIZED tileset tutorial
- **Kreator:** Penusbmic
- **Durasi:** 22 menit 27 detik, tayang 20 November 2025
- **Tautan:** https://www.youtube.com/watch?v=F4jEt9O3F1E
- **Bahan yang dipelajari:** transkrip otomatis Bahasa Inggris dan cuplikan
  frame video di beberapa titik waktu untuk memastikan angka, alat, dan
  tampilan. Transkrip otomatis sempat salah dengar "16x6" padahal yang
  dimaksud 16x16; di layar Aseprite dan properti Tiled tertulis 16x16.
- **Status:** laporan pemahaman. Belum diterapkan ke skill, lab, atau kode
  produksi.

## Inti dalam satu tarikan napas

Tileset yang terlihat mahal bukan hasil menggambar ratusan ubin unik satu per
satu, melainkan hasil menyusun **satu ubin dasar yang benar bentuk, nilai
terang-gelap, dan bayangannya**, lalu memecahnya menjadi variasi kecil di
beberapa lapisan yang rapi.

Penusbmic mendemonstrasikannya dengan set batu kuil bawah tanah bergaya
top-down: batu biru kehijauan, lumut atau rumput zaitun, jembatan kayu merah
tua, tanaman gantung, partikel kuning, dan aktor kecil berjubah merah. Peta
contoh di Tiled memakai ubin 16x16 untuk lantai dan variasi, ubin 32x32 untuk
potongan besar, plus dekorasi dan bayangan. Hasil akhirnya terlihat seperti
ruang yang utuh, bukan kotak-kotak yang diulang.

## Alat yang dipakai

- **Aseprite** untuk menggambar. Di video terlihat beberapa alat: paint bucket,
  rect fill, contour, curve, lasso, symmetry, hue/saturation, dan layer.
- **Color Shading**, ekstensi Aseprite yang disebut di deskripsi video, untuk
  membuat turunan gelap, terang, saturasi, dan hue dari warna dasar.
- **Tiled** untuk merakit dan mengecek tileset di peta sungguhan.

## Alur tujuh tahap

| Waktu | Tahap | Yang dilakukan | Kenapa penting |
|---|---|---|---|
| 00:21 | Blockout 16x16 | Isi kotak 16x16, tambah bagian bawah bertingkat, rim terang, bayangan aktor | Membuktikan bentuk dasar sudah terbaca sebelum detail |
| 03:15 | Guide tile dan retak | Rapikan tepi, buat variasi retak halus, potong bagian bawah untuk sambungan | Menguji sambungan dan memecah pengulangan |
| 06:45 | Kerusakan permukaan | Lubang, retak, dan kotoran di permukaan atas dengan sorot di sisi atas | Permukaan tidak kosong dan tidak membosankan |
| 08:33 | Ubin besar 32x32 | Ulangi proses di skala 2x, buat variasi geser dan warna ganjil | Memberi ukuran dan ritme pada peta |
| 13:00 | Ukiran dan noda | Simetri untuk motif kuno, noda tanah low-contrast | Memberi identitas tanpa mengganggu gameplay |
| 14:19 | Lapisan dekorasi | Rumput, partikel, tanaman rambat, satu benda khas per area | Menambah nyawa dan penanda tempat |
| 19:13 | Tembok dan bayangan | Tembok bercahaya, scuff, bayangan jatuh, tile bayangan sudut | Tembok terbaca berdiri, bukan gambar datar |

### 1. Blockout lantai dan bagian bawah (00:21 sampai 03:15)

1. Buat kotak 16x16 dan isi satu warna dasar. Ini permukaan yang boleh
   diinjak.
2. Di bawahnya, gambar pita bagian bawah atau tebing dengan kedalaman
   bertahap: kira-kira 5 px, 5 px, 3 px, lalu 2 atau 1 px. Tiap pita makin
   gelap dan makin sempit sehingga ubin terlihat melayang di atas kegelapan.
3. Tambahkan garis terang 1 px di tepi atas muka lantai. Ini rim light, sumber
   cahaya diasumsikan dari atas.
4. Tumpuk aktor di atas ubin. Buat satu layer bayangan di antara ubin dan
   aktor, lalu gambar elips gelap dengan opasitas diturunkan.

Di titik ini sudah ada tileset minimum yang cukup untuk demo mesin game:
permukaan jalan, massa bawah yang tidak bisa diinjak, garis cahaya, dan
bayangan kontak. Penulis menyarankan menguji dengan aktor sungguhan lebih awal
supaya proporsi dan keterbacaan langsung kelihatan.

### 2. Guide tile, tepi, dan retak (03:15 sampai 06:45)

- Rapikan tepi lantai dengan lengkungan tipis dan garis tepi yang lebih
  terang, lalu beri garis gelap di batas antarubin supaya tiap ubin terpisah.
- Warna panduan boleh dilonggarkan. Palette adalah rambu, bukan aturan mati.
- Salin guide tile ke sebelahnya, lalu lihat sambungannya. Bagian bawah hanya
  dipertahankan di tepi platform; saat dua ubin menyambung, pita bawahnya
  dihapus.
- Retak dibuat dengan mengambil sebagian kecil pita terang, lalu digeser
  terang-gelapnya sekitar -3 di hue/saturation. Hasilnya retak tipis yang
  tetap menyatu dengan batu. Potongan retak bisa diputar, dihapus sebagian,
  dirapikan dengan garis lurus, dan dicerminkan horizontal untuk membuat
  potongan ujung.
- Pelajaran utamanya: variasi kecil dan halus lebih efektif memecah
  pengulangan daripada menambah banyak warna atau detail ramai.

### 3. Lubang, retak permukaan, dan susunan layer (06:45 sampai 08:33)

- Buat pothole atau lubang kecil dengan warna lebih gelap dari muka lantai,
  beri sorot di sisi atas dan area gelap di dalamnya.
- Jaga jumlah shade tetap sedikit, sekitar 2 sampai 4 langkah per material.
  Jangan menambah warna baru hanya karena satu detail.
- Sediakan satu ubin polos sebagai jangkar. Ubin polos membuat variasi lain
  terasa sebagai kejadian, bukan kebisingan.
- Rapikan nama layer. Di video susunannya menjadi BG, Base Tile, Deco,
  shadow, dan Player. Di peta akhir Tiled terlihat lapisan Floor, Greenery,
  Deco, Walls, Wall Deco, dan Deco lagi.

### 4. Ubin besar 32x32 dan variasi cerdas (08:33 sampai 13:00)

- Ulangi proses yang sama di kanvas 32x32: isi bidang, beri tepi terang, pita
  bawah bertingkat, retak, dan pembersihan.
- Di contoh Tiled miliknya ada sekitar tujuh ubin besar 32x32, delapan kalau
  ubin rumput polos dihitung, dan tujuh ubin kecil 16x16. Angka itu bukan
  target. Yang penting adalah cara membentuk variasinya.
- Trik variasi yang ditunjukkan:
  - cermin horizontal atau vertikal;
  - geser sedikit potongan slab dan isi celahnya dengan bayangan;
  - tambah retak atau bagian aus;
  - ubah hue sekitar +5, saturasi sekitar +6, dan terang sedikit untuk membuat
    satu ubin terasa "dibuat berbeda" atau pernah kena sesuatu;
  - uji di denah. Kalau alirannya aneh, jangan dipakai.
- Ubin yang sama diulang bisa membentuk jalan sempit atau jembatan. Begitu
  aktor berjalan di atasnya, denah sudah terasa seperti tempat.

### 5. Motif kuno dan noda (13:00 sampai 14:19)

- Nyalakan symmetry horizontal dan vertikal di Aseprite, pilih warna yang
  lebih terang atau lebih gelap, lalu gambar motif simetris di muka lantai.
- Motif bisa disambung ke ubin sebelah. Ada warna untuk garis motif dan warna
  lain untuk mengisi area tertentu.
- Matikan simetri, lalu taburkan noda atau kotoran dengan tangan memakai warna
  yang kontrasnya rendah. Cari titik tengah: cukup terlihat, tidak menutupi
  lantai.
- Lapisan ini memberi cerita dan identitas tanpa menambah objek yang harus
  diperhatikan pemain.

### 6. Lapisan dekorasi (14:19 sampai 19:13)

- Rumput kecil dimulai dari satu warna, dibentuk dengan contour, lalu dibangun
  bertahap dari gelap ke terang. Bersihkan, salin, cerminkan, dan buat beberapa
  variasi.
- Partikel bercahaya dan tanaman rambat ditambahkan di layer Deco. Tanaman
  rambat dibuat dengan curve tool dari satu ujung ke ujung lain, diwarnai
  bertahap, lalu diberi ujung menggantung.
- Penulis menyarankan satu benda khas untuk tiap area, seperti cara
  mendekorasi ruangan: satu benda pusat yang berbeda dari ruangan lain, plus
  banyak hiasan kecil yang bervariasi.
- Soal daftar ubin, pesannya santai: jangan stres memikirkan daftar lengkap
  di awal. Mulai dari ubin dasar, tambahkan dekorasi, tembok, dan bayangan
  sambil game dibangun. Kalau tileset dijual atau dipakai orang lain, masukan
  dari mereka menunjukkan apa yang kurang. Tidak perlu palette yang kaku kalau
  memang butuh satu warna tambahan.

### 7. Tembok dan bayangan jatuh (19:13 sampai 22:27)

- Tembok memakai keluarga warna yang sama dengan lantai, tetapi sisi tembok
  dibuat lebih terang atau lebih menonjol daripada permukaan atas. Beri garis
  tepi, scuff, retak, dan lekukan kecil supaya tidak polos.
- Yang paling menjual tembok adalah bayangannya di lantai. Gambar bentuk
  gelap di kaki tembok mengikuti sudut, lalu turunkan opasitas layer bayangan.
- Untuk tile bayangan, Penusbmic membuat bingkai persegi berukuran 9x9, menghapus
  bagian tengahnya dengan selection, lalu menurunkan opasitas layer. Setelah
  itu ia membuat empat potongan sudut dalam yang dipasang di keempat sudut
  dengan ukuran sejajar. Keluarga tile ini menutup tepi luar dan sudut dalam
  pertemuan tembok.
- Video ditutup dengan memperlihatkan peta kuil di Tiled: lantai batu, tembok,
  jalan, jembatan, rumput, tanaman gantung, partikel, dan aktor menyatu.

## Prinsip yang gue tangkap

1. **Blockout dulu, detail belakangan.** Kalau bentuk, kedalaman, dan bayangan
   belum terbaca, retak dan rumput hanya menutupi masalah.
2. **Satu arah cahaya untuk semua.** Rim terang di tepi atas, sorot di sisi
   atas lubang, bayangan jatuh di bawah objek dan tembok. Konsistensi ini yang
   membuat benda terasa punya volume.
3. **Hemat nilai, kaya variasi.** Cukup 2 sampai 4 shade per material. Variasi
   datang dari posisi, potongan, cermin, dan detail kecil, bukan dari warna
   baru.
4. **Pisahkan lapisan sesuai tugasnya.** Lantai, dekorasi, tembok, bayangan,
   dan aktor punya layer sendiri. Bayangan di layer terpisah bisa diatur
   opasitasnya sekali untuk semua. Massa bawah tebing tidak bisa diinjak dan
   tidak perlu dihitung sebagai lantai.
5. **Uji di sambungan dan di denah.** Satu ubin bisa terlihat bagus sendirian
   tapi aneh saat diulang. Video selalu menyalin ubin ke sebelahnya dan
   mengecek dengan aktor sebelum lanjut.
6. **Satu jangkar polos, beberapa kejadian.** Ubin polos mencegah kebisingan.
   Ubin rusak, ubin geser, dan ubin warna ganjil menjadi penanda tempat.
7. **Cakupan tumbuh dari kebutuhan.** Tidak ada daftar ubin yang sempurna di
   awal. Mulai dari yang dipakai game, lalu tambah dari pengalaman bermain.

## Peta lapisan dan alur kerja

```text
Lapisan paling atas
  Player
  Wall Shadows (opasitas rendah)
  Walls / Wall Deco
  Deco (rumput, partikel, rambat)
  Base Tile (16x16 dan 32x32, dengan variasi)
  BG (gelap, dasar tebing)
Lapisan paling bawah
```

```text
Palette siap
  -> ubin dasar 16x16 + pita bawah + rim
  -> guide tile + retak halus + uji sambungan
  -> lubang dan kerusakan permukaan
  -> ubin besar 32x32 + variasi cermin/geser/warna
  -> motif kuno + noda
  -> dekorasi + satu benda khas per area
  -> tembok + bayangan jatuh
  -> rakit di Tiled dan uji dengan aktor
```

## Istilah dengan bahasa sehari-hari

- **Tile:** satu kotak gambar kecil, di video 16x16 atau 32x32 piksel.
- **Tileset:** kumpulan tile dan potongan dekorasi yang dipakai bersama.
- **Underside atau pita bawah:** bagian gelap di bawah lantai yang membuat
  platform terlihat punya ketebalan dan melayang.
- **Rim light:** garis terang tipis di tepi yang kena cahaya.
- **Value:** tingkat terang-gelap suatu warna.
- **Hue, saturation, lightness:** posisi warna, kepekatan warna, dan
  terang-gelapnya.
- **Layer:** tumpukan lembar gambar yang bisa diatur terpisah.
- **Deco:** dekorasi kecil di atas lantai yang tidak mengubah fungsi lantai.
- **Flip:** cermin gambar ke kiri-kanan atau atas-bawah.

## Kaitannya dengan Pixel Forge dan lab kita

Yang sudah sejalan dengan cara kerja kita sekarang:

- `pixel-art-forge` sudah meminta palet terkunci, bidang nilai, arah cahaya,
  ubin 16x16, uji sambungan, dan dekorasi yang tidak mengganggu permainan.
- Alat `pixel_art_audit.py --seam` sudah menguji sambungan tepi ubin dengan
  rasio kemiringan. Di lab Dermaga Senja, enam tile 16x16 sudah lolos seam
  dan batas warna.
- Lab sudah punya beberapa frame variasi untuk air, rumput, pasir, dermaga,
  batu, dan bunga, plus prop pohon, lentera, papan, dan gerbang.

Celah yang kelihatan setelah membandingkan dengan tutorial ini:

| Area | Lab kita sekarang | Yang ditambah tutorial |
|---|---|---|
| Ubin besar | Hanya 16x16 | Ubin 32x32 untuk potongan pusat dan variasi skala |
| Ketebalan dunia | Semua tile datar | Pita bawah atau tebing bertingkat yang tidak bisa diinjak |
| Tembok | Belum ada set tembok | Tembok dengan tepi, scuff, dan bayangan jatuh |
| Bayangan | Bayangan aktor dan cahaya runtime | Tile bayangan tembok yang diatur lewat opasitas layer |
| Dekorasi | Prop terpisah di bank gambar | Layer Deco yang menumpuk di atas ubin dan bisa diacak |
| Audit | Seam dan jumlah warna | Belum ada audit keragaman variasi atau "terlalu berulang" |

Jadi pemahaman ini belum mengubah kode atau skill. Kalau mau diterapkan,
langkah paling masuk akal adalah menambahkan satu resep tileset bergaya ke
`pixel-art-forge` dan membuat satu sudut kuil atau dermaga batu di lab dengan
ubin 32x32, pita tebing, tembok, dan bayangan jatuh, lalu mengukurnya dengan
alat yang sudah ada ditambah pengecekan keragaman variasi.

## Batas catatan

- Ini rangkuman pemahaman, bukan transkrip. Semua contoh visual dan warna milik
  Penusbmic tidak disalin ke repo ini.
- Video memakai Aseprite di Windows dan Tiled. Lab kita menggambar lewat kode
  di browser, jadi istilah alatnya diterjemahkan ke operasi gambar yang
  setara, bukan tombol yang sama.
- Sumber hanya satu video tutorial. Prinsip di atas belum diuji ke pemain dan
  belum diterapkan ke proyek kedua.
