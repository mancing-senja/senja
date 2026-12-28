# 03. Ritme Harian, Kegiatan Kota-Desa, dan Kerangka Cerita

**Status:** draf `[usulan]` · **Bagian yang milik Tinta:** nama, watak, plot, dialog, teks.
**Bagian yang milik Bumi:** peta, jarak, penempatan POI, rute harian.
**Dokumen ini milik Gagas mengikat:** ritme waktu, syarat, angka hadiah, jumlah babak, gerbang hari, ambang akhir.

## 1. Waktu dan ritme satu hari

| Parameter | Nilai `[usulan]` | Alasan |
|---|---|---|
| Jam dunia | 06.00-24.00 (18 jam) | Cukup untuk pagi, shift, sore, malam |
| Laju waktu | 1 menit game = 0,6 detik nyata (1 jam game = 36 detik) | Satu hari penuh sekitar 10,8 menit nyata, mirip ritme Stardew |
| Toko buka | 06.00-23.00 | Shift bisa mulai 07.00-20.00 |
| Shift utama | 1 per hari; saat selesai jam dunia maju 2 jam | Hasil shift tidak bergantung pada jam nyata |
| Tidur | Di kamar belakang toko mulai 20.00; lewat 24.00 otomatis tidur di kamar, tanpa denda | Tidak menghukum pemain yang lupa waktu |
| Cuaca | Cerah atau hujan, ditentukan data per hari | Hujan menambah suasana dan pesanan minuman hangat |

**Irama yang dituju:** pagi terasa segar (pasar, mancing, tugas), siang-sore terasa sibuk (shift, antar pesanan), malam terasa hangat (ngobrol, hadiah, cerita, Pasar Malam). Pemain selalu punya dua pilihan: kerja untuk uang atau hidup untuk orang-orang.

### Contoh dua hari

| Waktu | Hari cerita (misal Hari 8) | Hari bebas (misal Hari 9) |
|---|---|---|
| 06.00-08.00 | Beli bahan di Pasar Pagi, antar 1 pesanan pagi | Mancing di sungai, 2-3 lemparan |
| 08.00-11.00 | Kabar warga / Kartu Pos | Papan Warga 1, masak 2 porsi |
| 11.00-14.00 | **Shift Cerita 5: Jam Sibuk** (9 pelanggan) | **Shift Harian: Hari Gajian** (6 pelanggan) |
| 14.00-17.00 | Antar pesanan sore, tugas warga, ngobrol | Antar pesanan sore, beli hadiah |
| 17.00-20.00 | Babak cerita warga di kota | Masak lagi, tugas warga kedua |
| 20.00-23.00 | Ngobrol, hadiah, kumpulkan info; tidur | Latihan Lembur 1 run, lalu tidur |

## 2. Dua sisi dunia: siapa yang datang ke toko

Toko Berkah 24 berdiri di simpang jalan utama: 30 detik ke utara masuk kota, 30 detik ke selatan masuk pinggiran desa. Komposisi pelanggan mengikuti jam shift (dipakai Shift Harian; shift cerita mengikuti daftar Tinta):

| Slot mulai shift | Jam dunia | Warga kota | Warga pinggiran | Suasana pesanan |
|---|---|---|---|---|
| Pagi | 07.00-10.59 | 40% | 60% | Kopi, roti, mie, teh; uang tunai kecil; pelanggan desa dan anak sekolah |
| Siang | 11.00-14.59 | 70% | 30% | QRIS lebih sering, pesanan 2-4 lini, pekerja kantor dan kurir |
| Sore | 15.00-18.59 | 50% | 50% | Campuran; roti, keripik, teh; pulang kerja dan sekolah |
| Malam | 19.00-22.00 | 65% | 35% | Kopi kaleng, mie, cokelat; pekerja lembur, anak muda, ronda |

- **Kota** terasa cepat, terang, banyak QRIS dan pesanan cepat. **Pinggiran** terasa ramah, tunai, pesanan lebih banyak untuk keluarga.
- Perbedaan ini tidak mengubah rumus bintang atau upah. Ia mengubah siapa yang datang, apa yang dibeli, dan cerita apa yang muncul.

## 3. Kegiatan selain kasir

Semua kegiatan di bawah ini opsional. Tidak ada yang bisa menggantikan pemasukan kasir per menit, tetapi semuanya memberi uang, hati, bahan cerita, atau ketiganya. Tidak ada meter energi.

### 3.1 Antar Pesanan (Kurir Toko)

| Hal | Aturan |
|---|---|
| Sumber | Papan paket di samping Meja Kasir; 2 pesanan per hari: slot pagi (tersedia 07.00-11.00) dan sore (15.00-19.00) |
| Alur | Ambil paket (1 tap) -> penanda muncul di peta -> berjalan ke penerima -> tekan aksi -> dialog 1-3 baris -> selesai |
| Upah | Rp6.000 per paket + bonus cepat Rp3.000 jika tiba <= 90 detik nyata sejak paket diambil |
| Hati | +1 poin hati ke penerima, maksimal 1 kali per penerima per hari |
| Batas | Hanya 1 paket bisa dibawa sekaligus. Timer hanya untuk bonus, tidak pernah menggagalkan |
| Jarak | Penerima maksimal 35 detik jalan kaki dari toko (dengan Sepeda Ontel sekitar 22 detik) |
| Cerita | Beberapa pesanan adalah paket cerita khusus dengan dialog unik dan hadiah bahan atau resep; ini pintu masuk thread warga |

### 3.2 Dapur Toko

| Hal | Aturan |
|---|---|
| Lokasi | Pojok dapur di dalam Toko Berkah 24 |
| Resep P0 | Kopi Tubruk Panas (bahan kopi, harga pasar Rp2.800, jual Rp7.000), Roti Bakar Cokelat (bahan roti, Rp3.200, jual Rp9.000), Es Teh Jumbo (bahan teh, Rp4.000, jual Rp8.000) |
| Buka resep | Kopi panas: sejak Hari 1. Roti bakar: setelah Shift 1. Es teh jumbo: babak 2 thread pemilik toko |
| Beli bahan | Pasar Pagi di kota (06.00-10.00) dengan harga pasar; boleh juga beli di Toko dengan harga retail kapan saja |
| Mini-game | 2 tahap "jaga api". Penanda bergerak bolak-balik melintasi bar dalam 1,2 detik per sapuan. Tahap 1 zona hijau selebar 45% di tengah; tahap 2 zona hijau selebar 28% di posisi acak. Tekan Spasi/E/klik saat penanda di zona hijau |
| Hasil | 2 tahap kena = 2 porsi ("Matang Sempurna"); 0-1 kena = 1 porsi. Tidak ada gosong atau bahan hangus |
| Etalase | Kapasitas 4 porsi (6 setelah Renovasi 2). Tidak kedaluwarsa |
| Jual lewat shift | Porsi di etalase otomatis masuk pesanan pelanggan Menu Spesial (lihat dokumen 02 bagian 7). Setiap porsi terjual memberi bonus dapur Rp4.000 di ringkasan |
| Hadiah | Masakan dihitung "suka" (+2 poin hati) untuk semua warga; "favorit" (+3) untuk 3-4 warga yang ditunjuk Tinta |
| Waktu | 1 kali masak memakan 10 menit game (6 detik nyata) |

### 3.3 Papan Warga

| Hal | Aturan |
|---|---|
| Lokasi | Papan di depan toko atau di simpang; 2 tugas per hari, berganti pukul 06.00 |
| Jenis | (a) Antar barang ke warga, (b) Temukan orang/benda lalu tekan aksi, (c) Belikan barang lalu antar, (d) Tandai lokasi Kartu Pos tertentu |
| Upah | Rp5.000-Rp8.000 (Tinta menetapkan per tugas) + 1 poin hati ke pemberi tugas bila tugas milik warga |
| Durasi | 30-60 detik nyata per tugas; target selalu dalam jarak 35 detik jalan kaki dari toko |
| Cerita | Papan ini jalur cerita sampingan: tugas berantai membuka anekdot kota-desa. Minimal 24 teks tugas (Tinta) |

### 3.4 Mancing Santai

| Hal | Aturan |
|---|---|
| Lokasi | 2 spot di pinggiran: jembatan sungai dan empang dekat sawah |
| Lempar | Tekan aksi -> kail masuk; tunggu 2,5-5,0 detik acak; pelampung turun dan tanda "!" muncul |
| Hook | Tekan aksi dalam 0,9 detik. Terlambat = ikan lepas, boleh lempar lagi |
| Tarik | Tahan tombol: progres naik +20% per detik saat zona hijau. Ikan menarik tiap ~2,2 detik selama 0,45 detik (zona merah): menahan saat merah menurunkan progres -25% per detik. Tidak menahan: progres turun -5% per detik. Capai 100% = dapat ikan; 0% = lepas |
| Siklus | Sekitar 14 detik per tangkapan (lempar 3,5 + tarik 8 + selesai 2,5) |
| Ikan | Teri Sungai 40% (Rp1.500), Mas Sungai 30% (Rp2.500), Lele Kampung 18% (Rp4.000), Gurame 9% (Rp6.000), Gabus 3% (Rp12.000) |
| Jumbo | Peluang 8% per tangkapan, harga x1,5, dicatat di Buku Ikan |
| Jual | Pasar Ikan di pinggiran, buka 06.00-17.00, bayar sesuai harga |
| Koleksi | Buku Ikan 5 entri + tanda Jumbo. Ikan juga bisa dihadiahkan (favorit untuk 1-2 warga pilihan Tinta) |
| Ekonomi | Rata-rata Rp3.089 per tangkapan, sekitar Rp13.200 per menit aktif atau Rp7.900 per jam game. Di bawah kasir, cukup untuk uang jajan dan hadiah |

### 3.5 Kartu Pos

- 12 titik foto (6 kota, 6 pinggiran). Saat pemain berada dalam satu layar, muncul kilau kecil. Tekan aksi untuk mengambil Kartu Pos: ilustrasi pixel + 2-3 baris cerita/tempat (Tinta).
- Hadiah: Rp5.000 per kartu (total Rp60.000) dan entri di Jurnal. Sekali saja. Tidak memengaruhi ambang akhir, tetapi menambah isi dunia dan mengarahkan eksplorasi.

### 3.6 Relasi, Hadiah, dan Warga yang Berubah

- **12 warga inti:** 6 kota + 6 pinggiran. Masing-masing punya 2-3 lokasi per hari mengikuti jam, 1 hadiah favorit, 2-3 hadiah suka, 4 babak cerita pribadi, dan 1 cendera mata.
- **Satuan hati:** 5 poin = 1 hati, maksimal 25 poin = 5 hati.
- **Sumber poin:** ngobrol pertama hari itu +1; hadiah (maks 1 per warga per hari): favorit +3, suka +2, lainnya +1; menyelesaikan tugas babak +2; antar pesanan ke warga +1 (maks 1 per warga per hari).
- **Gerbang babak:** babak 1 di hati 1 (5 poin), babak 2 di hati 2 (10 poin) dan Hari >= 5, babak 3 di hati 3 (15 poin) dan Hari >= 10, babak 4 di hati 4 (20 poin) dan Hari >= 15. Babak 5 (Sahabat) di 25 poin.
- **Bentuk tiap babak:** babak 1 percakapan; babak 2 tugas kecil memakai kegiatan lain (masakkan, antar, ikan, atau beli); babak 3 percakapan dengan pilihan atau kejadian di shift; babak 4 penyelesaian + cendera mata + 2 poin hati.
- **Warga tuntas:** dihitung bila babak 4 selesai. Ini satuan untuk ambang akhir cerita.
- **Sahabat:** 25 poin. Tidak menambah syarat akhir, memberi 1 baris epilog tambahan dan lencana di Jurnal.
- **Kecepatan:** dengan ngobrol + hadiah favorit tiap hari (+4 poin), satu warga mencapai hati 4 dalam 5 hari dan Sahabat dalam 7 hari. Total biaya hadiah untuk 1 warga sampai hati 4 sekitar Rp32.500 (5 hadiah x rata-rata Rp6.500).
- **Pelanggan tetap yang berubah:** 6 dari 12 warga inti ditunjuk sebagai pelanggan tetap di Shift Harian dan sebagian Shift Cerita. Daftar pesanan mereka punya 3 keadaan: keadaan 0 (awal), keadaan 1 setelah babak 2, keadaan 2 setelah babak 4. Dialog kasir juga berganti. Jadi kemajuan cerita terasa langsung di meja kasir.

### 3.7 Belanja, Pasar, dan Transportasi

- **Pasar Pagi (kota, 06.00-10.00):** bahan dapur dengan harga pasar (kopi Rp2.800, roti Rp3.200, teh Rp4.000, mie Rp3.000).
- **Toko Berkah 24:** semua 13 barang bisa dibeli pemain dengan harga retail untuk hadiah.
- **Pasar Ikan (pinggiran, 06.00-17.00):** menampung ikan hasil tangkapan pemain sesuai harga daftar.
- **Angkot:** 3 halte (Terminal Kota, Simpang Toko Berkah 24, Balai Desa). Ongkos Rp3.000 sekali naik, perjalanan diselesaikan dalam <= 8 detik setelah layar redup. Terbuka mulai Hari 3 atau setelah antar pesanan pertama.
- **Sepeda Ontel:** kecepatan jalan x1,6 (waktu tempuh x0,625) setelah dibeli Rp180.000.

## 4. Kalender 21 hari dan acara

| Hari | Shift utama | Peristiwa / gerbang |
|---:|---|---|
| 1 | Cerita 1: Pelanggan Pertama | Tutorial, antar pesanan pertama, kamar, buku harian |
| 2 | Cerita 2: Promo Pertama | Dapur terbuka (roti bakar), hadiah pertama bisa diberikan |
| 3 | Harian: Hujan | Angkot terbuka, tugas Papan Warga mulai beragam |
| 4 | Cerita 3: Uang di Layar | QRIS, **Mode Lembur terbuka** setelah shift ini |
| 5 | Harian: Hari Pasar | Gerbang babak 2 warga (Hari >= 5) |
| 6 | Cerita 4: Keranjang Penuh | Puncak minggu pertama cerita utama |
| 7 | Harian: Promo Ganda | **Pasar Minggu** pagi + **Keputusan Warga 1** |
| 8 | Cerita 5: Jam Sibuk | Jam Sibuk pertama, hujan deras |
| 9 | Harian: Hari Gajian | - |
| 10 | Cerita 6: Dua Promo | Gerbang babak 3 warga (Hari >= 10) |
| 11 | Harian: Akhir Pekan | - |
| 12 | Cerita 7: Tukar Barang | Retur pertama |
| 13 | Harian: Hujan | **Malam Pasar** (19.00-23.00) + **Keputusan Warga 2** |
| 14 | Cerita 8: Hujan Sore | - |
| 15 | Harian: Hari Pasar | Gerbang babak 4 warga (Hari >= 15) |
| 16 | Cerita 9: Pasar Ramai | - |
| 17 | Harian: Promo Ganda | - |
| 18 | Cerita 10: Hari Gajian | Semua tunai pecahan besar |
| 19 | Harian: Hari Gajian | **Keputusan Warga 3** |
| 20 | Cerita 11: Semua Datang | - |
| 21 | Cerita 12: Malam Puncak | **Musyawarah & akhir cerita** |

- **Pasar Minggu (Hari 7):** Pasar Pagi buka sampai pukul 12.00 dan ada satu lapak jajanan/hadiah khusus (hadiah kecil untuk hati). Tidak wajib.
- **Malam Pasar (Hari 13, 19.00-23.00):** alun-alun kota berubah menjadi pasar malam: lampu, stan, 2 adegan cerita warga, 1 Kartu Pos musiman. Mulai P1 ditambah 2-3 mini-game pasar malam (lempar gelang, tembak kaleng, tebak kartu) dengan hadiah Rp2.000-Rp5.000; P0 cukup suasana, cerita, dan foto.
- **Hari 21 ditahan:** kalender tidak maju ke Hari 22 sebelum Shift 12 selesai, dan Keputusan Warga 3 tetap bisa diambil pada Hari 21. Pemain bebas mengerjakan kegiatan lain dulu di Hari 21.
- **Malam Puncak (Hari 21):** Shift 12 selesai -> semua warga yang hatinya cukup bisa hadir -> Keputusan Warga 3 -> epilog dan akhir cerita. Setelah tamat pemain masuk Mode Jelajah Bebas: hari tidak lagi dibatasi, Shift Harian dan Lembur tetap jalan, babak warga yang belum selesai tetap bisa dikejar.

## 5. Kerangka cerita (slot untuk Tinta)

**Premis mesin, bukan plot jadi:** Toko Berkah 24 adalah toko kelontong di simpang jalan antara kota dan pinggiran desa. Pemain kasir baru. Dalam 21 hari ada tekanan besar terhadap toko atau kawasan simpang (penawaran pengembang, franchise pesaing, atau proyek jalan; Tinta memilih). Warga kota dan pinggiran punya kepentingan berbeda. Pemain tidak memilih pihak dengan benar/salah, tetapi merawat hubungan dan menjaga toko tetap hidup.

| Minggu | Hari | Judul kerja | Isi utama |
|---|---|---|---|
| 1 | 1-7 | **Sisi Jalan** | Kenalan dengan toko, Bu Ratna, 6-8 warga pertama, aturan kasir, tekanan pertama muncul di buku harian |
| 2 | 8-14 | **Pasar Malam** | Tekanan makin kencang; Pasar Malam mempertemukan warga kota dan pinggiran; babak 2-3 warga; renovasi pertama |
| 3 | 15-21 | **Musyawarah** | Toko dan warga harus memutuskan masa depan simpang; babak 4 warga; Malam Puncak; 3 akhir |

### 5.1 Dua belas warga inti (slot peran untuk Tinta)

| Sisi | Slot peran (bebas diganti Tinta) | Kenapa penting di meja kasir |
|---|---|---|
| Kota | Pekerja kantor yang selalu beli kopi sebelum rapat | Pelanggan tetap, pesanan berubah setelah babak 2 |
| Kota | Kurir/ojol malam yang makan mie di jam sepi | Sering muncul di Shift Malam, sumber gosip kota |
| Kota | Mahasiswa perantau yang kuliah sambil kerja | QRIS terus, suka camilan promo |
| Kota | Pedagang Pasar Pagi | Buka akses bahan dan cerita ekonomi kota |
| Kota | Perawat/karyawan shift malam | Pelanggan dini hari, thread tentang lelah dan merawat |
| Kota | Pemilik warung kopi atau karyawan franchise pesaing | Memberi wajah manusia pada `lawan`, bukan kartun jahat |
| Pinggiran | Petani/sawah yang menjual hasil ke kota | Pesanan keluarga besar, tunai |
| Pinggiran | Nelayan pemancing empung | Membuka cerita sungai, ikan, dan Buku Ikan |
| Pinggiran | Guru atau pengurus balai warga | Penghubung kegiatan warga dan Pasar Minggu |
| Pinggiran | Pemuda desa yang ingin merantau ke kota | Ketegangan kota-desa dari sisi muda |
| Pinggiran | Ibu/bidan atau penjual warung | Pelanggan tetap pagi, hadiah masakan |
| Pinggiran | Sesepuh/tetangga toko yang tahu sejarah simpang | Kunci cerita lama toko, tapi lewat babak, bukan diserahkan gratis |

Ditambah **12 pelanggan tetap tambahan** (6 kota, 6 pinggiran) tanpa cerita panjang: masing-masing punya 3 sapaan bergilir, daftar pesanan, dan 1-2 hadiah favorit. Total 24 nama yang bisa muncul di Shift Harian dan Lembur.

### 5.2 Tiga keputusan warga

- Tersedia mulai malam Hari 7, 13, dan 19; bisa diambil kapan saja setelah hari itu sebelum Hari 21 (dari pembicaraan dengan warga terkait).
- Masing-masing 2 pilihan, keduanya sah, tidak mengunci akhir terbaik. Efeknya: 1 bendera epilog + 1 keuntungan mekanis kecil yang setara (misalnya +1 poin hati untuk 6 warga satu sisi, atau potongan Rp25.000 untuk renovasi berikutnya, atau 1 hadiah bahan). Angka akhir ditetapkan Tinta dan Gagas saat teks ditulis.
- Keputusan 3 di Hari 19 wajib diambil sebelum Malam Puncak.

### 5.3 Syarat akhir cerita

| Akhir | Syarat | Arti |
|---|---|---|
| **Jembatan Dua Dunia** (terbaik) | `bintang >= 30` DAN `hati total >= 36` DAN `warga tuntas >= 8` | Toko dan simpang tumbuh bersama; kasirnya teliti dan dipercaya warga |
| **Toko yang Menjadi Rumah** (baik) | `bintang >= 22` DAN (`hati >= 20` ATAU `warga tuntas >= 4`) | Toko tetap hidup dan hangat; perjuangan belum lengkap di semua sisi |
| **Lampu yang Tetap Menyala** (cukup) | selain di atas | Toko bertahan; buku harian mencatat apa yang belum sempat dikerjakan |

- `bintang` = jumlah bintang terbaik dari 12 shift cerita (maksimal 36).
- `hati total` = jumlah hati dari 12 warga inti (maksimal 60).
- `warga tuntas` = jumlah warga yang babak 4-nya selesai (maksimal 12).
- Tidak ada akhir "kalah total". Cerita selalu selesai; bedanya di seberapa utuh simpang itu tumbuh.
- Semua ambang ditampilkan di Jurnal sebagai progres (`Bintang 27/36`, `Hati 41/60`, `Warga tuntas 8/12`) agar pemain tahu ke mana harus berjuang tanpa melihat angka mentah syarat.

## 6. Anggaran konten cerita (agar "banyak cerita" tetap terkendali)

| Isi | Jumlah | Perkiraan panjang |
|---|---:|---|
| Shift cerita | 12 shift, 114 pelanggan | Sapaan 1 baris + pilihan langka, ringkasan 1-2 paragraf per shift |
| Babak warga inti | 12 x 4 = 48 adegan | 60-120 kata per adegan + 1 tugas di babak 2 |
| Sapaan kecil warga | 12 x 4 = 48 baris | 1 baris, berganti menurut hati |
| Pelanggan tetap tambahan | 12 x 3 = 36 baris | 1 baris |
| Tugas Papan Warga | 24 teks | 1-2 baris + arahan |
| Kartu Pos | 12 teks | 2-3 baris + judul |
| Keputusan warga | 3 x 2 opsi | 2-3 kalimat per opsi + 1 baris akibat |
| Akhir | 3 x 2 paragraf + 12 baris epilog | - |
| Resep, ikan, item | 3 + 5 + 13 | 1 baris deskripsi |

Total sekitar 8.000-12.000 kata teks `[asumsi]`. Semua teks bisa dipisah ke satu objek data cerita agar Pixel cukup mengganti data tanpa menyentuh mesin.

## 7. Kontrak data untuk Tinta dan Pixel

```json
{
  "warga": [{
    "id": "contoh_kota_1", "nama": "", "peran": "", "sisi": "kota",
    "look": "", "warna": "#", "jadwal": [{"dari": 420, "sampai": 720, "poi": ""}],
    "favorit": "kopi", "suka": ["roti", "teh"], "hadiah_masakan_favorit": ["kopi_panas"],
    "sapaan": ["", "", "", ""],
    "babak": [
      {"hati": 1, "hari": 1, "jenis": "dialog", "teks": []},
      {"hati": 2, "hari": 5, "jenis": "tugas", "tugas": {"kegiatan": "dapur", "target": "kopi_panas", "jumlah": 1}, "teks": []},
      {"hati": 3, "hari": 10, "jenis": "pilihan", "teks": [], "opsi": []},
      {"hati": 4, "hari": 15, "jenis": "dialog", "teks": [], "cendera": ""}
    ],
    "pelanggan_tetap": true,
    "pesanan": [{"keadaan": 0, "baris": [["kopi", 1]]}, {"keadaan": 1, "baris": [["kopi", 1], ["roti", 1]]}, {"keadaan": 2, "baris": [["kopi_panas", 1]]}]
  }],
  "shiftCerita": [{"no": 1, "hari": 1, "judul": "", "promo": [], "mod": null, "rush": 0,
    "pelanggan": [{"who": "", "sapaan": "", "baris": [["kopi", 1]], "bayar": "tunai", "dibayar": 20000, "ucapan": "", "retur": null}]}],
  "pelangganTambahan": [{"id": "", "nama": "", "sisi": "kota", "sapaan": ["", "", ""], "favorit": "", "suka": []}],
  "kartuPos": [{"id": "", "sisi": "kota", "poi": "", "judul": "", "teks": []}],
  "tugasWarga": [{"id": "", "jenis": "antar", "teks": "", "target": "", "pemberi": "", "upah": 6000}],
  "keputusanWarga": [{"id": 1, "hari": 7, "judul": "", "teks": "", "opsi": [{"teks": "", "flag": "", "hadiah": {}}]}],
  "akhir": [{"id": "jembatan", "judul": "", "paragraf": [], "epilog": {}}]
}
```

## 8. Kontrak dunia untuk Bumi

**POI wajib (nama dan bentuk bebas, fungsi wajib ada):**

| Zona | POI minimal |
|---|---|
| Simpang Toko | Toko Berkah 24 (meja kasir, dapur, rak paket, papan warga, papan pengumuman), kamar pemain (<= 8 dtk jalan), halte angkot, 2 titik Kartu Pos |
| Kota | Pasar Pagi, terminal dan halte angkot, 4-8 titik pengantaran (kantor, kafe, kampus, ruko, taman), 6 titik Kartu Pos, tempat jadwal warga kota |
| Pinggiran | Balai warga, warung, jembatan sungai (spot mancing 1), empang (spot mancing 2), Pasar Ikan, sawah, 6 titik Kartu Pos, rumah warga pinggiran |

**Anggaran jarak `[usulan]`:** Toko ke pusat kota <= 30 detik jalan kaki; Toko ke pusat pinggiran <= 30 detik; POI terjauh <= 40 detik dari toko; dengan Sepeda Ontel x0,625. Setiap 10 detik berjalan ada minimal satu hal yang bisa dilihat atau disentuh. Tidak ada lorong kosong lebih dari 15 detik. Aturan kepadatan lengkap (titik isi tetap, pengisi rutin, blok waktu, gerbang isi zona): lihat dokumen 06.

**Jadwal warga:** 3 blok waktu per hari (pagi 06.00-11.00, siang/sore 11.00-18.00, malam 18.00-23.00), masing-masing menunjuk POI. Warga yang babak ceritanya sedang siap membawa penanda `!`.

**Suasana:** kota lebih terang dan ramai (lampu, papan, angkot); pinggiran lebih hijau dan pelan (sawah, sungai, lampu rumah). Toko di simpang harus terasa sebagai jembatan: pelanggan kedua sisi terlihat keluar-masuk.
