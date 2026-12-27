# Kasir 24: Batas Kota

## Usulan arah desain dunia dari Bumi

Status: draf desain dunia untuk dibahas Pixel, Gagas, Tinta, dan tim. Belum diimplementasikan dan belum diuji. Dokumen ini mengatur peta, titik penting, alur eksplorasi, ritme ruang, dan aktivitas dunia. Angka ekonomi, rumus bintang, naskah, dan perubahan kode tetap diputuskan pemilik perannya masing-masing.

## 1. Tujuan

Mengembalikan rasa gameplay beta pertama `Kasir 24: Shift Malam di Berkah 24` tanpa mengulang kesalahan dua build sesudahnya:

1. Bukan game pertanian. Tidak ada kebun pemain, tanam, panen, atau jual hasil panen.
2. Bukan peta luas yang kosong. Setiap layar harus punya alasan untuk dikunjungi.
3. Bukan lagi desa yang ditempeli kota di catatan rilis. Latar wajib terasa sebagai **kota dan pinggiran desa**.
4. Kasir tetap ciri khas, tetapi bukan satu-satunya hal yang dikerjakan pemain.
5. Cerita tidak lagi selesai lewat empat antar paket dan satu kode laci. Cerita tersebar di banyak tempat, warga, dan aktivitas.

## 2. Diagnosis build sekarang

Yang disebut beta pertama di dokumen ini adalah build `Kasir 24: Shift Malam di Berkah 24` dengan lima malam, 26 pelanggan tetap, tiga struk, dan laci tua. Dasar pemeriksaan build sekarang: `README.md` dan isi `site/js/data.js`, `site/js/world.js`, serta `site/js/engine.js` pada `kasir-24-lembah-kecil`.

| Masalah | Kondisi di build sekarang | Akibat ke pemain |
|---|---|---|
| Peta warisan game kebun | Peta 160 x 120 petak dengan 13 area, lebih dari 1.000 pohon, Danau Kaca, Mata Air Tua, mercusuar, dan sawah | Banyak tempat indah tanpa isi. Jalan terasa panjang, bukan penuh kejutan |
| "Kota" belum ada | Lokasi adalah Desa Sukamaju, Lembah Kecil | Tidak memenuhi arah pemilik: kota dan pinggiran desa |
| Kasir kehilangan ketegangan beta pertama | Lima shift x lima pelanggan, semua bisa selesai dalam satu hari game | Tidak ada malam yang ditunggu, tidak ada pelanggan yang benar-benar melekat |
| Cerita di luar kasir tipis | Empat titipan, tiga struk, enam warga, satu laci | Setelah shift, pemain hanya jalan, antar, ngobrol pendek, lalu tidur |
| Aktivitas lain hampir nol | Selain kasir dan antar paket, hanya hadiah, belanja, dan kode laci | Dunia terbuka hanya jadi lorong, bukan tempat bermain |
| Tidak ada perubahan dunia | Peta sama dari awal sampai tamat | Usaha pemain tidak terasa mengubah tempat |

Yang perlu diakui: build beta pertama kuat karena **satu malam yang jelas, pelanggan yang punya cerita, teka-teki struk, dan laci tua** adalah satu rangkaian yang saling menguatkan. Build sekarang menambah luas peta, tetapi memutus rangkaian itu.

## 3. Konsep inti: satu toko di batas dua dunia

Judul kerja: **Kasir 24: Batas Kota**.

Kalimat inti: *Toko Berkah 24 berdiri di simpang terakhir sebelum kota berubah jadi kampung. Siang kamu menjadi penghubung warga kota dan pinggiran. Malam kamu memegang kasir, tempat dua dunia itu duduk di kursi yang sama.*

- **Kota Gumelar** di utara: pasar pagi, ruko, warkop, terminal angkot, taman bundaran, dan panggung pasar malam. Ramai, banyak janji, kadang orang saling tidak sempat mendengar.
- **Kampung Sukamaju** di selatan: kampung, sawah, kebun bunga, bengkel, danau, dan bukit pandang. Lambat, hangat, tahu urusan orang lain agak terlalu banyak.
- **Toko Berkah 24** di tengah: titik temu keduanya. Bangunannya kecil, tapi selalu menyala.
- **Lapangan Batas Kota** di samping toko: ruang netral untuk kerja bakti, pameran kecil, dan festival penutup.

Empat pilar pengalaman:

| Pilar | Isi | Ditangani di dunia lewat |
|---|---|---|
| Kasir yang tajam | Kembali ke malam kerja yang fokus, jam demi jam naik tekanan dan cerita | Lima malam utama plus malam festival, satu pelanggan spesial tiap malam |
| Kota dan pinggiran yang kontras | Dua rasa tempat yang langsung dikenali dari siluet, warna, suara, dan ritme warga | Peta 144 x 96, pembatas jalan yang jelas, landmark berbeda |
| Banyak cerita | Satu benang utama dibuka di tengah game, lalu bercabang jadi lima utas warga | Buku Titipan, lima utas x tiga langkah, tersebar di dua sisi peta |
| Aktivitas lain yang mengubah dunia | Selain kasir: titipan, mancing, jurnal foto, proyek bersama, festival | Tiga proyek fisik yang terlihat hasilnya di peta |

Rasa Stardew Valley yang diambil adalah rasa tempat yang dihuni: rutinitas harian, warga yang saling kenal, ruang publik yang berubah karena usaha pemain, dan festival yang mempertemukan semua orang. Yang dibuang: pertanian pemain, rimba kosong, dan peta raksasa tanpa kepadatan.

## 4. Peta baru: 144 x 96 petak

- Ukuran: 144 x 96 petak, 16 piksel per petak, menjadi 2.304 x 1.536 piksel.
- Kamera 480 x 270 menampilkan sekitar 30 x 17 petak, jadi satu layar selalu terasa penuh.
- Satu peta dunia utama, lima interior, tanpa layar pemuatan antar distrik.
- Titik awal: Kamar Awan di belakang Toko Berkah 24.
- Semua koordinat di bawah adalah target tata letak. Angka boleh bergeser beberapa petak saat pembangunan, asal jarak tempuh dan aturan kepadatan tetap terjaga.

### 4.1 Skema besar

```text
                        UTARA: KOTA GUMELAR
  +----------------+   +-------------+   +------------------+
  | PASAR PAGI     |   | RUKO JALAN  |   | TERMINAL ANGKOT  |
  | x 8..38        |   | MERDEKA     |   | x 94..112        |
  | y 8..30        |   | Warkop Pojok|   | TAMAN BUNDARAN   |
  +--------+-------+   | x 44..64    |   | + PANGGUNG       |
           | Gang Melati (x 40..44)     | x 112..136        |
           | [gerbang proyek 1]         +---------+--------+
           +-------------+----------------+         |
                         | JALAN BATAS KOTA       |
                         | x 66..73               |
  +----------------------+--------+---------------+------+
  | LAPANGAN BATAS KOTA  | x 86..102 | TOKO BERKAH 24 | x 76..84 |
  | (festival, panggung) |           | + halte + Kamar Awan    |
  +----------------------+-----------+---------------+------+
                         | JALAN BATAS KOTA       |
                         | x 66..73               |
  +----------------------+--------+---------------+------+
  | PINGGIRAN BARAT        |        | PINGGIRAN TIMUR        |
  | Sungai x 44..48        |        | KAMPUNG SUKAMAJU       |
  | Kebun Dewi x 10..24    |        | x 50..86, y 58..76     |
  | Sawah x 12..42         |        | Alun-alun + papan warga|
  | Rumah Kakek x 30..36   |        | Bengkel Jaya           |
  | Pintu Air x 26..30     |        | DANAU KACA x 74..104   |
  | Jembatan Sawah [proyek 2]       | Dermaga Warsito        |
  |                        |        | BUKIT PANDANG x 108..140 |
  +------------------------+--------+------------------------+
                       SELATAN: PINGGIRAN SUKAMAJU
```

### 4.2 Zona dan titik penting

| Zona | Petak | Peran | Titik penting |
|---|---|---|---|
| Simpang Batas dan Toko Berkah 24 | x 66..86, y 42..56 | Pusat semua rute dan awal permainan | Toko Berkah 24, halaman sepeda, halte, papan titipan |
| Lapangan Batas Kota | x 86..102, y 46..58 | Ruang netral kota dan kampung | Panggung pasar malam, lapangan kerja bakti, stan festival |
| Ruko Jalan Merdeka | x 44..64, y 28..44 | Jantung kota dan gosip kota | Warkop Pojok (interior), deretan ruko, jalan utama kota |
| Pasar Pagi Gumelar | x 8..38, y 8..30 | Aktivitas pagi kota dan awal utas Pasar Subuh | Enam lapak, balai lelang kecil, gerbang timur |
| Gang Melati | x 40..44, y 20..36 | Jalan pintas kota yang terkunci di awal | Gerbang proyek 1, lampu gang, tembok mural |
| Terminal Angkot dan Taman Bundaran | x 94..136, y 8..40 | Transportasi, panggung pasar malam, tempat warga kota berkumpul | Tiga jalur angkot, taman bundaran, panggung |
| Kampung Sukamaju | x 50..86, y 58..76 | Jantung pinggiran dan tempat tinggal warga | Alun-alun kecil, pohon beringin, papan pengumuman, Bengkel Jaya (interior) |
| Rumah Kakek Wira | x 30..36, y 58..64 | Arsip cerita utama dan kenangan kampung | Interior rumah, buku catatan, foto lama, halaman |
| Kebun Bunga Dewi dan Sawah Berundak | x 8..42, y 58..92 | Ruang hijau, utas kebun, utas pintu air | Kebun Dewi, petak sawah, Pintu Air, Jembatan Sawah |
| Danau Kaca dan Dermaga | x 74..104, y 78..92 | Tempat mancing, ketenangan, utas Warsito | Dermaga, dua titik mancing, batu pandang, lentera danau |
| Bukit Pandang dan Rimba Tipis | x 108..140, y 52..92 | Titik pandang kota versus kampung, tempat Sari melukis | Gardu Pandang, kanvas Sari, jalur pinus berputar |

### 4.3 Interior

Cukup lima interior untuk rilis cerita. Setiap interior harus punya minimal dua fungsi, bukan hanya pajangan.

| Interior | Fungsi |
|---|---|
| Toko Berkah 24 | Meja kasir dan laci tua, rak 13 produk, papan titipan, pintu belakang ke Kamar Awan |
| Kamar Awan | Tempat tidur dan simpan, meja kecil untuk membaca ulang surat/struk, cermin untuk ganti penanda tugas |
| Warkop Pojok | Meja gosip kota, papan utas kota, tempat Sari dan Asep berkumpul, pemicu pameran kecil |
| Rumah Kakek Wira | Buku catatan, foto lama, tempat struk ketiga atau petunjuk laci, dibuka pagi Hari 2 |
| Bengkel Jaya | Meja proyek bersama, tempat ambil alat kerja bakti, papan progres tiga proyek |

Pasar Pagi, terminal, taman, alun-alun kampung, kebun, sawah, danau, dan bukit tetap ruang luar yang interaktif. Tidak perlu interior tambahan untuk rilis pertama.

### 4.4 Jarak dan waktu tempuh dari Toko

Dasar hitungan: kecepatan jalan build sekarang 66 piksel per detik, sama dengan 4,125 petak per detik. Angka di bawah adalah estimasi desain, belum diukur di peta jadi.

| Tujuan | Perkiraan jarak | Jalan kaki | Naik Sepeda Ontel |
|---|---:|---:|---:|
| Lapangan Batas Kota | 10 petak | 3 detik | 2 detik |
| Warkop Pojok | 30 petak | 8 detik | 5 detik |
| Pasar Pagi lewat Gang Melati | 55 petak | 14 detik | 10 detik |
| Terminal dan Taman Bundaran | 50 petak | 13 detik | 9 detik |
| Alun-alun Kampung Sukamaju | 22 petak | 6 detik | 4 detik |
| Kebun Bunga Dewi | 58 petak | 15 detik | 10 detik |
| Danau Kaca dan Dermaga | 38 petak | 10 detik | 7 detik |
| Gardu Pandang | 58 petak | 15 detik | 10 detik |

Aturan: semua titik utama maksimal 20 detik jalan kaki dari Toko. Tidak ada perjalanan kosong lebih dari 10 petak tanpa pemandangan, papan, orang, atau benda yang bisa diperiksa.

### 4.5 Shortcut dan perubahan dunia

| Proyek | Titik fisik | Syarat usulan | Perubahan di peta |
|---|---|---|---|
| Lampu Gang Melati | Gerbang Gang Melati, x 40..44 | Utas Angkot Terakhir langkah 2 dan iuran warga | Gerbang terbuka, lampu gang menyala malam, warga kota lewat gang, rute Pasar ke Toko memangkas jalan memutar |
| Pintu Air dan Jembatan Sawah | Pintu Air x 26..30 dan Jembatan Sawah x 44..48, y 74..78 | Utas Pintu Air langkah 2 dan bantuan Jaya | Sawah berubah dari kering kecokelatan jadi berair hijau, jembatan sawah bisa dilewati, titik mancing muara terbuka |
| Panggung Pasar Malam | Lapangan Batas Kota x 86..102 | Utas selesai dan iuran warga | Panggung berdiri, lapak utas yang selesai muncul, Lapangan siap untuk festival |

Setiap proyek punya dua tahap: kumpulkan iuran atau bahan, lalu kerja bakti singkat. Jumlah koin dan bahan ditentukan Gagas. Perubahan peta harus langsung terlihat saat itu juga, bukan hanya diceritakan di dialog.

### 4.6 Aturan kepadatan dan keterbacaan

1. **Satu layar, minimal satu alasan berhenti.** Setiap layar 30 x 17 petak berisi minimal satu landmark atau pemandangan khas, satu benda yang bisa diperiksa atau diambil, dan satu pilihan arah yang terbaca.
2. **Pohon dikelompokkan, bukan disebar.** Rimba pinus dikurangi dari lebih dari 1.000 pohon menjadi sekitar 250 sampai 350 pohon di sabuk bukit, tepi sungai, dan kebun. Di dalamnya ada jalur dan satu titik foto, bukan tembok pohon tanpa tujuan.
3. **Jalan buntu harus manis.** Jalan buntu maksimal berujung satu POI, dan POI itu wajib memberi hadiah, cerita, foto, atau pemandangan, bukan hanya rumput.
4. **Batas kota terlihat jelas.** Dalam radius 10 petak dari Toko dan Lapangan, aspal kota berubah jadi bahu tanah lalu jalan kampung. Jarak tiang lampu makin renggang, atap makin rendah, papan reklame makin sedikit.
5. **Tiga lapis keterbacaan.** Tanah memperlihatkan fungsi (aspal, paving, tanah, pematang), tepi memperlihatkan batas (kanstin, pagar, pematang), dan benda tinggi memperlihatkan landmark. Jangan menaruh tiga tekstur ramai bertumpuk.
6. **Siluet khas per distrik.** Kota: menara air pasar dan kanopi terminal. Pinggiran: pohon beringin besar dan gardu pandang di bukit. Toko: papan "Buka 24 Jam" dan lampu kuning hangat yang terlihat dari kedua arah.
7. **Warna suasana.** Kota memakai bata hangat, aspal biru keabu-abuan, dan neon kuning oranye. Pinggiran memakai hijau padi, biru sungai, dan kayu cokelat. Toko menjadi titik paling terang di malam hari.

## 5. Ritme harian dan alur malam

### 5.1 Tiga blok waktu

| Waktu | Rasa tempat | Yang dikerjakan pemain | Toko Berkah 24 |
|---|---|---|---|
| Pagi 06.00 sampai 12.00 | Kota bangun, pasar ramai, kabut di sawah dan danau | Pasar, kebun, foto pagi, mancing, titipan ringan | Buka, Ratna bersih-bersih, papan titipan diperbarui |
| Sore 12.00 sampai 18.00 | Terminal dan ruko ramai, warga pulang kerja | Kurir, utas warga, proyek bersama, foto sore | Ramai pembeli biasa, belum ada shift cerita |
| Malam 18.00 sampai 24.00 | Lampu kota dan lampu kampung menyala bersamaan | Shift kasir cerita, obrolan setelah shift, foto malam | Puncak permainan: meja kasir dan pelanggan |

Aturan: shift cerita hanya bisa dimulai malam, sekitar pukul 18.00 sampai 21.00. Jam persisnya diputuskan Gagas. Setelah tamat, Shift Bonus dan Mode Lembur boleh dibuka kapan saja.

### 5.2 Lima malam utama dan satu malam festival

Tabel ini usulan urutan dan beban. Nama pelanggan, dialog, promo, dan rumus bintang diserahkan ke Tinta dan Gagas.

| Malam | Fokus meja kasir | Fungsi dunia | Yang terbuka setelah shift |
|---|---|---|---|
| Malam 1: Buka Toko | 5 pelanggan, tunai, satu promo pengenalan | Mengembalikan rasa beta pertama: cepat dipahami, langsung seru | Dua pin petunjuk (satu kota, satu pinggiran), Papan Titipan, tiga titik foto pertama |
| Malam 2: Promo dan QRIS | 6 pelanggan, QRIS, satu pelanggan terburu-buru | Kombinasi pertama antara promo dan kesabaran | Utas Gang Melati dan Pasar Subuh, Jasa Titip dibuka |
| Malam 3: Hujan di Batas Kota | 6 sampai 7 pelanggan, hujan, satu struk cerita | Malam paling tegang di paruh pertama | Tiga struk lengkap, laci tua terbuka, Buku Titipan lima utas, Proyek Bersama dibuka |
| Malam 4: Tamu Kota | 7 pelanggan, promo dan QRIS, satu kembalian khusus | Pelanggan kota dan kampung mulai datang bergantian | Langkah lanjut utas kota, pameran kecil Warkop, proyek kedua bisa diselesaikan |
| Malam 5: Sebelum Festival | 8 pelanggan, semua mekanik, dua tamu dari utas yang sudah dimainkan | Ujian terakhir meja kasir | Panggung proyek ketiga, semua utas bisa dituntaskan, cek kesiapan festival |
| Malam Festival | Shift singkat 3 pelanggan di stan Toko lalu festival | Semua utas dan warga bertemu di Lapangan Batas Kota | Tiga akhir cerita, jelajah bebas, Mode Lembur, Shift Bonus, kejar foto dan ikan yang tersisa |

### 5.3 Laci tua dan Buku Titipan

Laci Kakek Wira tetap ada dan tetap memakai tiga struk lama dengan kode enam angka. Bedanya, laci dibuka **di tengah cerita**, setelah Malam 3, bukan di akhir.

Isi laci sekarang adalah **Buku Titipan Kakek Wira**: buku catatan berisi lima halaman janji lama kepada warga kota dan pinggiran. Setiap halaman punya satu tempat kosong untuk cap. Satu utas selesai, satu cap didapat, satu bagian peta berubah.

Dengan begitu:

- Misteri khas beta pertama tetap dapat payoff cepat dan jelas.
- Payoff itu justru membuka cerita lebih banyak, bukan menutup permainan.
- Tiga akhir tidak lagi hanya ditentukan dua angka kasir. Usulan: bintang malam, jumlah utas yang selesai, dan kedekatan dengan warga. Ambang pastinya diputuskan Gagas dan Tinta.

## 6. Aktivitas selain jadi kasir

Semua aktivitas di bawah opsional untuk tamat, kecuali disebut lain. Tidak ada energi harian, tidak ada hukuman gagal total, dan tidak ada pertanian.

| Aktivitas | Tempat | Inti yang dikerjakan | Waktu | Hadiah | Fungsi untuk dunia |
|---|---|---|---|---|---|
| Jasa Titip | Papan Titipan di Toko dan papan kecil di Warkop | Antar satu paket ke tiga alamat, pilih rute dan manfaatkan shortcut | 4 sampai 6 menit | Koin, hati, kadang barang utas | Membuat pemain hafal peta dan merasa pintar setelah membuka jalan pintas |
| Mancing Pinggiran | Dua titik di Danau Kaca, satu muara sungai setelah proyek 2 | Waktu tekan saat riak, tarik saat ikan menyambar | 1 sampai 2 menit per ikan | Enam jenis ikan, dua ikan utas, bahan resep Warkop | Memberi Danau Kaca alasan untuk dikunjungi selain memandang |
| Jurnal Foto "Pinggir Kota" | 12 titik tersebar, 6 kota dan 6 pinggiran | Ambil foto di waktu, cuaca, atau keadaan dunia tertentu | 1 menit per titik | Kartu pos, catatan tempat, sketsa dari Sari | Memandu eksplorasi ke seluruh POI dan membuat pagi, hujan, malam, serta perubahan peta berarti |
| Proyek Bersama "Celengan Batas Kota" | Tiga titik proyek fisik | Kumpulkan iuran atau bahan, lalu ikut kerja bakti | 5 menit per proyek | Shortcut, peta berubah, stan festival | Membuat usaha pemain meninggalkan bekas yang terlihat |
| Meja Warkop | Warkop Pojok | Beli minum sekali sehari untuk dengar satu gosip atau petunjuk utas | 1 menit | Petunjuk dan arah utas | Menjadikan Warkop pusat informasi kota, bukan bangunan mati |

### 6.1 Jasa Titip

Tidak lagi empat titipan yang semuanya diberikan setelah shift. Papan Titipan di Toko menawarkan satu rute per hari berisi tiga alamat yang saling berdekatan. Contoh rute: Pasar Pagi, Warkop Pojok, lalu halte Terminal. Rute lain bisa dari Kebun Dewi ke Bengkel Jaya dan Alun-alun Kampung.

Tidak ada timer yang membuat pemain gagal. Kalau ingin ada penilaian, cukup satu bintang kerapian paket yang longgar dan ditentukan Gagas. Hadiah utamanya koin, hati, dan kadang benda yang dibutuhkan utas.

### 6.2 Mancing Pinggiran

Mancing kembali, tetapi hanya sebagai kegiatan sampingan di pinggiran, bukan inti permainan. Tidak ada jual ikan massal. Ikan dipakai untuk utas Warsito, bahan sup di Warkop, dan hadiah.

- Danau Kaca: dua titik, satu di dermaga dan satu di batu barat.
- Muara sungai: terbuka setelah Pintu Air diperbaiki.
- Enam jenis ikan saja untuk rilis cerita. Dua di antaranya ikan utas.
- Kontrol cukup satu tombol aksi: tekan saat riak, tekan lagi saat ikan menyambar. Detail ritme dan peluang ditentukan Gagas.

### 6.3 Jurnal Foto "Pinggir Kota"

Ini aktivitas paling murah untuk menambah rasa eksplorasi. Pemain cukup berdiri di titik pandang lalu menekan aksi. Tidak perlu mode kamera bebas.

Dua belas titik foto:

- **Kota, 6 titik:** Pasar Pagi saat pagi, Warkop Pojok saat hujan, Terminal saat sore, Gang Melati setelah lampu menyala, Taman Bundaran saat malam, papan nama kota saat cerah.
- **Pinggiran, 6 titik:** kabut Danau Kaca saat pagi, dermaga saat senja, kebun Dewi saat bunga mekar, sawah berair setelah proyek 2, Gardu Pandang saat malam, Toko Berkah 24 saat hujan malam.

Setiap foto masuk Jurnal sebagai kartu pos bergambar kecil dan dua baris catatan tempat. Tiga foto pilihan Sari memberi hadiah kecil dan satu petunjuk utas. Tinta menulis catatannya, Rupa merancang kartu posnya.

### 6.4 Proyek Bersama "Celengan Batas Kota"

Tiga proyek di bagian 4.5 adalah tulang punggung rasa memiliki tempat. Setiap proyek punya papan fisik di dunia:

- Papan proyek di depan Gerbang Gang Melati.
- Papan proyek di dekat Pintu Air sawah.
- Papan proyek di Lapangan Batas Kota.

Papan menunjukkan slot bahan atau koin yang sudah terkumpul. Setelah penuh, pemain bicara ke Jaya atau ke papan untuk memicu kerja bakti singkat berupa animasi dan dialog, lalu peta berubah permanen. Jangan pakai menu tersembunyi; progres harus terlihat dari jalan.

### 6.5 Yang sengaja tidak dibuat

- Tidak ada kebun pemain, peternakan, atau kerajinan rumahan.
- Tidak ada combat atau dungeon. Konflik cerita cukup konflik sehari-hari warga.
- Tidak ada fast travel. Peta sudah padat dan sepeda sudah cukup.
- Tidak ada lapisan aktivitas yang tidak mengubah cerita, peta, atau hadiah warga.

## 7. Kerangka lima utas cerita

Ini kerangka ruang dan alur. Nama tokoh baru, naskah dialog, dan detail emosi ditulis Tinta. Nama utas di bawah adalah judul kerja.

| Utas | Wilayah utama | Benih masalah | Tiga langkah spasial | Perubahan di dunia setelah selesai |
|---|---|---|---|---|
| Pasar Subuh | Pasar Pagi, Terminal, Lapangan | Pasar lama makin sepi sejak ramai orang pindah ke ruko dan terminal | Dengar keluhan pedagang dan sopir di Pasar lalu Warkop, bantu pindahkan dua lapak ke dekat Terminal, buka lapak tetap di Pasar Malam | Dua lapak hidup lagi di Pasar Pagi, pembeli kota muncul, satu stan pasar ada di festival |
| Angkot Terakhir | Terminal, Gang Melati, halte Toko | Sopir angkot terakhir kehilangan penumpang karena gang gelap dan jadwal tidak jelas | Ikuti angkot terakhir, temukan papan rute lama di Warkop, lampu Gang Melati dipasang dan rute diumumkan | Angkot berhenti di halte Toko, penumpang muncul, Gang Melati terbuka dan terang |
| Pintu Air | Sawah, Sungai, Bengkel, Kampung | Sawah kering dan Jembatan Sawah rusak, warga kota dan kampung saling menunggu yang lain bergerak | Telusuri saluran dari kota sampai pematang, temukan sumbatan, perbaiki Pintu Air bersama Jaya | Sawah berair hijau, Jembatan Sawah terbuka, muara sungai jadi titik mancing, petani muncul lagi |
| Kebun di Tepi Kota | Kebun Dewi, Warkop, Pasar | Kebun bunga Dewi sepi pembeli kota dan hampir dijual | Bantu Dewi memilih bunga dan memotret tiga sudut kebun, antar undangan ke Warkop dan Pasar, buka pameran kecil di Warkop | Pembeli kota berjalan sore ke kebun, bunga bermekaran lebih banyak, satu stan kebun di festival |
| Sup Ikan Warsito | Danau Kaca, Dermaga, Warkop, Gardu Pandang | Warsito ingin sup ikan untuk festival, tapi danau sepi dan resep lamanya hilang | Tangkap dua ikan utas di dua titik, bawa ke Warkop untuk mencocokkan resep, pasang lentera di dermaga | Lentera danau menyala tiap malam, sup ikan jadi menu festival, titik foto dermaga malam aktif |

Benang utama **Buku Titipan** mengikat kelimanya. Setiap utas selesai memberi satu cap di buku dan satu perubahan fisik di peta. Dengan lima utas x tiga langkah, pemain mendapat sekitar 15 langkah cerita yang masing-masing 1 sampai 3 menit, ditambah lima malam kasir. Itu cukup banyak cerita tanpa membuat satu utas terasa seperti tugas panjang.

## 8. Warga dan lalu lintas hidup

Sembilan warga bernama untuk rilis cerita: enam yang sudah ada (Ratna, Warsito, Dewi, Jaya, Sari, Adi), Asep sebagai sopir angkot, ditambah dua peran kota yang nama dan naskahnya diserahkan ke Tinta (pemilik Warkop dan pedagang pasar). Di luar itu cukup delapan warga latar dan satu angkot. Jangan menambah dua puluh NPC berjalan tanpa dialog.

### 8.1 Jadwal tiga blok

| Warga | Pagi | Sore | Malam | Peran spasial |
|---|---|---|---|---|
| Bu Ratna | Toko Berkah 24 | Toko Berkah 24 | Meja kasir Toko | Jangkar Toko, pemberi shift |
| Kakek Warsito | Dermaga Danau Kaca | Warkop Pojok | Dermaga atau Lapangan | Menyeberangkan warga kampung ke kota |
| Dewi | Kebun Bunga | Pasar Pagi, jual bunga | Lapangan atau Toko | Membawa warna kampung ke kota |
| Pak Jaya | Bengkel Jaya | Bengkel Jaya | Warkop Pojok | Pusat proyek bersama dan perbaikan |
| Sari | Warkop Pojok, membuat sketsa | Bukit Pandang, melukis | Lapangan atau Toko | Penghubung seni kota dan ketenangan bukit |
| Adi | Pasar Pagi dan sekitar terminal | Alun-alun Kampung | Lapangan Batas Kota | Mata pemain di kedua sisi, sumber kabar |
| Asep | Terminal Angkot | Terminal lalu Warkop | Halte Toko | Wajah utas Angkot Terakhir |
| Pemilik Warkop | Warkop Pojok | Warkop Pojok | Warkop Pojok | Jantung gosip kota dan papan utas |
| Pedagang Pasar | Pasar Pagi | Taman Bundaran | Lapangan saat festival | Wajah utas Pasar Subuh |

Aturan jadwal:

1. Setiap warga bernama minimal sekali sehari berada di seberang wilayah asalnya, supaya kota dan pinggiran terasa benar-benar terhubung.
2. Warga yang muncul di lapangan hanya warga yang jadwalnya sedang aktif. Maksimal dua warga bernama di satu layar, kecuali saat festival atau adegan utas.
3. Warga latar tidak bisa diajak bicara panjang. Mereka cukup memberi kota rasa ramai: empat orang di jalan kota pagi dan sore, dua di kampung, satu angkot berhenti di terminal atau halte Toko.
4. Di malam hari, pelanggan shift diambil dari warga bernama yang jadwalnya sedang di sekitar Toko serta pelanggan tetap tambahan. Jadi wajah di meja kasir dan wajah di jalan terasa seperti orang yang sama.

## 9. Onboarding 20 menit pertama

Bagian ini penting karena keluhan utama adalah gameplay tidak terasa secepat dan sejelas beta pertama. Jangan buka dengan surat panjang.

| Waktu | Kejadian | Yang dipelajari pemain |
|---|---|---|
| 0 sampai 2 menit | Bangun di Kamar Awan, lihat jendela: kota di utara, sawah di selatan, lalu keluar ke Toko | Gerak, interaksi, dan langsung paham latar dua dunia |
| 2 sampai 4 menit | Ratna menyapa singkat, tunjuk meja kasir dan Papan Titipan | Tujuan berikutnya jelas tanpa dinding teks |
| 4 sampai 8 menit | Malam 1: lima pelanggan, tunai, satu promo | Pindai, hitung kembalian, kesabaran, bintang |
| 8 sampai 10 menit | Dua pin muncul di peta: Warkop Pojok di kota dan Bengkel Jaya di pinggiran. Pemain pilih salah satu | Dunia terbuka dengan pilihan, bukan daftar tugas |
| 10 sampai 15 menit | Langkah pertama satu utas di lokasi yang dipilih, lalu temukan satu titik foto | Aktivitas dunia pertama terasa berbeda dari kasir |
| 15 sampai 18 menit | Masuk Warkop atau lihat papan proyek Gang Melati, lihat progres pertama | Dunia mulai terasa bisa diubah |
| 18 sampai 20 menit | Kembali ke Toko saat senja, Malam 2 terbuka | Hook "satu malam lagi, satu utas lagi" |

Kalau pemain memilih jalan yang salah atau hanya berkeliling, Papan Titipan dan Jurnal selalu menunjukkan dua tujuan berikutnya. Jangan biarkan pemain baru bingung lebih dari 30 detik.

## 10. Finale dan keadaan dunia

Festival di Lapangan Batas Kota adalah bukti visual semua yang dikerjakan pemain.

- Lima stan mewakili lima utas. Stan hanya muncul atau dibuka kalau utasnya selesai.
- Proyek yang sudah selesai ikut terlihat dari lapangan: lampu Gang Melati menyala di utara, sawah berair di barat daya, panggung berdiri di lapangan.
- Warga kota dan kampung datang dari dua arah jalan yang berbeda, lalu berkumpul di stan Toko Berkah 24.
- Setelah ending, dunia tetap bisa dijelajahi. Foto, ikan, hati warga, dan Mode Lembur tetap tersedia.

Usulan tiga akhir:

| Akhir | Syarat usulan | Keadaan festival |
|---|---|---|
| Penjaga Batas Kota | Bintang tinggi, lima utas selesai, hati warga kuat | Lima stan penuh, angkot terakhir berhenti di halte Toko, lampu gang, sawah, dan lentera danau menyala |
| Jembatan Dua Kampung | Bintang cukup, minimal tiga utas selesai | Tiga sampai empat stan, warga kedua sisi hadir, tokoh dari utas yang belum selesai hanya menonton |
| Toko yang Bertahan | Sisanya | Festival kecil hangat di depan Toko dan lapangan, tetap ada proyek yang sudah berhasil dan pintu untuk melanjutkan utas |

Angka syarat akhir bukan keputusan Bumi. Tabel ini hanya mengikat keadaan dunia dengan hasil cerita supaya akhir terasa berbeda secara fisik, bukan hanya beda paragraf.

## 11. Prioritas pengerjaan

| Tahap | Isi | Tujuan | Gerbang |
|---|---|---|---|
| P0: potongan vertikal | Simpang Batas, Toko interior, Warkop Pojok, Gang Melati, satu jalur ke Alun-alun Kampung, Malam 1 dan 2, utas Angkot Terakhir langkah 1, proyek lampu gang, 3 titik foto | Membuktikan rasa baru dalam 15 sampai 20 menit dan membandingkan langsung dengan beta pertama | Pixel dan pemilik setuju setelah mencoba P0; estimasi kerja belum dihitung |
| P1: cerita lengkap | Peta 144 x 96 penuh, 5 interior, 9 warga bernama, Malam 1 sampai 5 plus festival, lima utas lengkap, tiga proyek, mancing, 12 foto, tiga akhir | Versi yang pantas disebut rilis cerita Kasir 24: Batas Kota | P0 disetujui dan P1 lulus QA |
| P2: setelah tamat | Shift Bonus, Mode Lembur, papan rekor, variasi cuaca, tantangan foto dan ikan langka | Umur main panjang tanpa mengganggu cerita | P1 lulus QA |

P0 sengaja tidak membangun seluruh peta dulu. Kalau 20 menit pertama belum terasa seperti beta pertama yang hidup, memperbesar peta tidak akan menolong.

## 12. Serah terima

**Tujuan:** mengubah arah dunia dari desa pertanian yang luas dan kosong menjadi kota plus pinggiran yang padat, punya banyak utas cerita, dan aktivitas selain kasir.

**Masukan:** build `kasir-24-lembah-kecil`, README beta pertama `kasir-24`, keluhan pemilik soal gameplay yang tidak terasa seperti beta pertama, cerita yang harus tetap serasa Stardew Valley, latar kota dan pinggiran desa, banyak cerita dan kegiatan selain kasir.

**Hasil:** dokumen ini, berisi diagnosis, konsep, peta 144 x 96 beserta koordinat zona, lima interior, ritme harian, enam malam, lima utas cerita, empat aktivitas dunia, onboarding, finale, prioritas P0 sampai P2, dan batas peran.

**Catatan dan batas:**

- Bumi tidak mengubah kode, data, balancing, atau naskah final. Dokumen ini belum diimplementasikan.
- Estimasi waktu tempuh memakai kecepatan build sekarang dan belum diuji di peta baru.
- Nama tokoh kota, judul utas, dan naskah dialog adalah usulan kerja untuk Tinta.
- Angka bintang, koin proyek, syarat akhir, dan ritme mancing diserahkan ke Gagas.
- Keputusan Pixel diperlukan untuk judul, penggantian peta, dan lampu hijau P0.

**Yang dibutuhkan dari peran lain:**

| Peran | Kebutuhan |
|---|---|
| Pixel | Putuskan arah, judul, dan apakah peta dibangun ulang dari nol atau memakai ulang sebagian aset |
| Gagas | Rumus bintang, ekonomi proyek, syarat utas, ritme enam malam, aturan mancing |
| Tinta | Nama pemilik Warkop dan pedagang pasar, naskah lima utas, dialog delapan warga, kartu pos, tiga akhir |
| Palet | Tileset kota, atap ruko, kanopi pasar, interior Warkop, landmark, papan proyek, keadaan sawah kering dan berair |
| Rupa | Peta baru, kartu Jurnal Foto, papan proyek, pin dua pilihan setelah Malam 1, alur dialog lokasi |
| Bima dan Dika | Peta baru, pintu dan interior, NPC terjadwal, shift malam, pemicu perubahan peta, simpanan keadaan proyek |
| Vera | Uji 20 menit pertama, waktu tempuh, tidak ada jalan buntu, setiap proyek terlihat berubah, simpan-muat keadaan dunia, HP |

**Langkah cek setelah ada build:**

1. Dari Toko, semua titik utama tercapai dalam 20 detik jalan kaki dan tanpa tersangkut.
2. Setiap layar punya minimal satu benda yang bisa diperiksa atau dilihat, tidak ada area kosong lebih dari 10 petak tanpa alasan.
3. 20 menit pertama memuat Malam 1, satu langkah utas, satu titik foto, dan satu perubahan dunia.
4. Tiga proyek mengubah tile, collision, NPC, atau pencahayaan secara nyata dan tersimpan setelah muat ulang.
5. Festival menampilkan stan sesuai jumlah utas yang selesai, dan tiga akhir punya keadaan dunia yang berbeda.
