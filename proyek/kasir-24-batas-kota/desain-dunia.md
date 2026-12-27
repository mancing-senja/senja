# Kasir 24: Batas Kota

## Usulan arah desain dunia dari Bumi (revisi 2: luas boleh, hampa jangan)

Status: draf desain dunia untuk dibahas Pixel, Gagas, Tinta, dan tim. Revisi ini menjawab arahan pemilik bahwa **peta luas tidak masalah selama tidak sepi dan hampa**. Belum diimplementasikan dan belum diuji.

Dokumen ini mengatur peta, titik penting, kepadatan isi, alur eksplorasi, ritme ruang, dan aktivitas dunia. Naskah cerita memakai paket Tinta di `cerita-dan-teks/` (Pak Bakri, Bu Wati, lima utas, enam malam, 12 kartu pos). Angka ekonomi, rumus bintang, dan perubahan kode tetap diputuskan pemilik perannya masing-masing.

## 1. Tujuan dan rambu revisi

Mengembalikan rasa gameplay beta pertama `Kasir 24: Shift Malam di Berkah 24` tanpa mengulang kesalahan dua build sesudahnya:

1. **Bukan game pertanian.** Tidak ada kebun pemain, tanam, panen, atau jual hasil panen.
2. **Luas boleh, hampa jangan.** Peta justru naik dari usulan 144 x 96 menjadi **192 x 128 petak**, dengan aturan kepadatan yang bisa dicek. Ukuran bukan tujuan. Isi tiap layar yang tujuan.
3. **Bukan lagi desa yang ditempeli kota di catatan rilis.** Latar wajib terasa sebagai kota dan pinggiran desa.
4. **Kasir tetap ciri khas,** tetapi bukan satu-satunya hal yang dikerjakan pemain.
5. **Cerita tersebar di banyak tempat, warga, dan aktivitas,** tidak selesai lewat empat antar paket dan satu kode laci.
6. **Setiap kegiatan meninggalkan bekas di peta,** minimal perubahan keadaan tempat, bukan cuma paragraf penutup.

## 2. Diagnosis build sekarang

Yang disebut beta pertama di dokumen ini adalah build `Kasir 24: Shift Malam di Berkah 24` dengan lima malam, 26 pelanggan tetap, tiga struk, dan laci tua. Dasar pemeriksaan build sekarang: `README.md` dan isi `site/js/data.js`, `site/js/world.js`, serta `site/js/engine.js` pada `kasir-24-lembah-kecil`.

| Masalah | Kondisi di build sekarang | Akibat ke pemain |
|---|---|---|
| Ruang luas tanpa isi | Peta 160 x 120 petak, 13 area, lebih dari 1.000 pohon. Interaksi di luar kasir praktis hanya 4 titipan, 1 rumah, papan, sumur, mata air, dan mercusuar | Jalan terasa panjang dan kosong. Luasnya tidak dibayar dengan kejutan |
| "Kota" belum ada | Lokasi adalah Desa Sukamaju, Lembah Kecil | Tidak memenuhi arah pemilik: kota dan pinggiran desa |
| Kasir kehilangan ketegangan beta pertama | Lima shift x lima pelanggan, semua bisa selesai dalam satu hari game | Tidak ada malam yang ditunggu, tidak ada pelanggan yang benar-benar melekat |
| Cerita di luar kasir tipis | Empat titipan, tiga struk, enam warga, satu laci | Setelah shift, pemain hanya jalan, antar, ngobrol pendek, lalu tidur |
| Aktivitas lain hampir nol | Selain kasir dan antar paket, hanya hadiah, belanja, dan kode laci | Dunia terbuka hanya jadi lorong, bukan tempat bermain |
| Tidak ada perubahan dunia | Peta sama dari awal sampai tamat | Usaha pemain tidak terasa mengubah tempat |

Yang perlu diakui: build beta pertama kuat karena satu malam yang jelas, pelanggan yang punya cerita, teka-teki struk, dan laci tua adalah satu rangkaian yang saling menguatkan. Build sekarang menambah luas peta, tetapi memutus rangkaian itu.

Kesimpulan revisi: **luas bukan penyakitnya. Penyakitnya adalah luas tanpa isi, tanpa penghuni, dan tanpa alasan berhenti.** Jangan mengecilkan peta untuk menyembunyikan masalah kepadatan. Perbesar ruangnya, lalu isi dengan aturan yang bisa diuji.

## 3. Konsep inti: satu toko di batas dua dunia

Judul kerja: **Kasir 24: Batas Kota**.

Kalimat inti: *Toko Berkah 24 berdiri di simpang terakhir sebelum kota berubah jadi kampung. Siang kamu menjadi penghubung warga kota dan pinggiran. Malam kamu memegang kasir, tempat dua dunia itu duduk di kursi yang sama.*

- **Kota Gumelar** di utara: Pasar Pagi, Alun-alun Kota dengan Perpustakaan dan Kantor Pos, Ruko Jalan Merdeka dan Warkop Pojok, Blok Timur berisi klinik, kantor, kafe, dan papan nama kota, Terminal Angkot, serta Taman Bundaran. Ramai, banyak janji, kadang orang saling tidak sempat mendengar.
- **Kampung Sukamaju** di selatan: kampung dengan alun-alun, Balai Warga, dan Bengkel Jaya, sawah, kebun bunga, rumah Kakek Wira, sungai, Pasar Ikan dan empang, Danau Kaca, bukit pandang, serta rimba tipis. Lambat, hangat, tahu urusan orang lain agak terlalu banyak.
- **Toko Berkah 24** di tengah: titik temu keduanya. Bangunannya kecil, tapi selalu menyala.
- **Lapangan Batas Kota** di samping toko: ruang netral untuk kerja bakti, pameran kecil, dan festival penutup.

Empat pilar pengalaman:

| Pilar | Isi | Ditangani di dunia lewat |
|---|---|---|
| Kasir yang tajam | Kembali ke malam kerja yang fokus, jam demi jam naik tekanan dan cerita | Lima malam utama plus malam festival, satu pelanggan spesial tiap malam |
| Kota dan pinggiran yang hidup | Dua rasa tempat yang langsung dikenali, dan tidak ada sudut yang mati | Peta 192 x 128, 13 zona, aturan 8 detik dan 1 layar, 16 sampai 20 warga latar |
| Banyak cerita | Satu benang utama dibuka di tengah game, lalu bercabang jadi lima utas warga | Buku Titipan, lima utas x tiga langkah, tersebar di dua sisi peta |
| Aktivitas yang mengubah dunia | Selain kasir: titipan, mancing, jurnal foto, proyek bersama, meja warkop, festival | Tiga proyek fisik dan perubahan tempat yang terlihat di peta |

Rasa Stardew Valley yang diambil adalah rasa tempat yang dihuni: rutinitas harian, warga yang saling kenal, ruang publik yang berubah karena usaha pemain, dan festival yang mempertemukan semua orang. Yang dibuang: pertanian pemain, rimba kosong, dan peta raksasa tanpa penghuni.

## 4. Peta baru: 192 x 128 petak

- Ukuran: 192 x 128 petak, 16 piksel per petak, menjadi 3.072 x 2.048 piksel.
- Luasnya 24.576 petak: 78 persen lebih luas dari usulan 144 x 96, dan 28 persen lebih luas dari peta Lembah Kecil 160 x 120.
- Kamera 480 x 270 menampilkan sekitar 30 x 17 petak. Peta seluas ini kira-kira 48 layar kamera, jadi aturan kepadatan di bagian 4.6 wajib, bukan opsional.
- Satu peta dunia utama, enam interior, tanpa layar pemuatan antar distrik.
- Titik awal: Kamar Awan di belakang Toko Berkah 24.
- Semua koordinat di bawah adalah target tata letak. Angka boleh bergeser beberapa petak saat pembangunan, asal jarak tempuh dan anggaran isi tiap zona tetap terjaga.
- Paket naskah Tinta ditulis saat usulan masih 144 x 96. Semua nama tempat di paket itu tetap ada di peta 192 x 128; yang bergeser hanya koordinat dan jarak.

### 4.1 Skema besar

```text
                         UTARA: KOTA GUMELAR (y 4..54)

 [Pasar Pagi] --Gang Melati*-- [Ruko Jalan Merdeka + Warkop Pojok]
   x 8..46         x 44..50           x 56..88, y 32..54
      |                                  |
      |                           [Alun-alun Kota + Perpustakaan + Kantor Pos]
      |                                  x 56..88, y 12..30
      |                                  |
      +------ Jalan Lingkar Utara ------+--- [Terminal Angkot + Taman Bundaran]
                                                  x 104..150, y 8..36
                                                        |
                                                  [Blok Timur: Klinik, Kantor, Kafe,
                                                   Papan Nama Kota] x 152..188, y 28..52
                                                        |
                       JALAN BATAS KOTA (x 92..99, utara-selatan)
                                                        |
 [Lapangan Batas Kota] --- [Toko Berkah 24 + halte + Kamar Awan]
   x 114..138, y 60..80     x 90..114, y 56..80
                                                        |
                         SELATAN: PINGGIRAN SUKAMAJU (y 60..124)

 [Kebun Dewi + Rumah Kakek] == Sungai == [Kampung Sukamaju + Balai Warga + Bengkel]
   x 8..70, y 66..90              x 76..82        x 100..128, y 86..110
             \                                       /          |
        [Sawah Berundak + Pintu Air] -------- [Pasar Ikan + Empang] -- [Danau Kaca + Dermaga]
          x 12..74, y 92..124      Jembatan*      x 132..156          x 128..176, y 98..124
                                                                    \        /
                                                                 [Bukit Pandang + Gardu + Rimba Tipis]
                                                                   x 156..188, y 54..100

 * = dibuka lewat proyek bersama. Skema tidak berskala; koordinat pasti ada di tabel 4.2.
```

### 4.2 Zona dan titik penting

| Zona | Petak | Peran | Titik penting |
|---|---|---|---|
| Simpang Batas dan Toko Berkah 24 | x 90..114, y 56..80 | Pusat semua rute dan awal permainan | Toko Berkah 24, halaman sepeda, halte, papan titipan, Kamar Awan |
| Lapangan Batas Kota | x 114..138, y 60..80 | Ruang netral kota dan kampung | Panggung pasar malam, lapangan kerja bakti, stan festival |
| Pasar Pagi Gumelar | x 8..46, y 10..36 | Aktivitas pagi kota dan awal utas Pasar Subuh | Enam lapak, lapak Bu Wati di ujung timur, balai lelang kecil |
| Gang Melati | x 44..50, y 24..44 | Jalan pintas kota yang terkunci di awal | Gerbang proyek 1, lampu gang, mural |
| Ruko Jalan Merdeka dan Warkop Pojok | x 56..88, y 32..54 | Jantung kota dan gosip kota | Warkop Pojok (interior), deretan ruko dengan minimal enam etalase hidup, jalan utama kota |
| Alun-alun Kota, Perpustakaan, Kantor Pos | x 56..88, y 12..30 | Pusat kegiatan warga kota | Air mancur, perpustakaan dengan loket luar, kantor pos, papan jadwal |
| Terminal Angkot dan Taman Bundaran | x 104..150, y 8..36 | Transportasi dan tempat warga kota berkumpul | Tiga jalur angkot, halte Si Kumis, air mancur, bangku, panggung kecil untuk event kota |
| Blok Timur: Klinik, Kantor, Kafe, Papan Nama | x 152..188, y 28..52 | Kota yang terasa luas dan berpenghuni | Klinik 24 jam, dua kantor, kafe kecil, papan nama Kota Gumelar, taman kecil |
| Kampung Sukamaju | x 100..128, y 86..110 | Jantung pinggiran dan tempat tinggal warga | Alun-alun kecil, pohon beringin, Balai Warga (interior), Bengkel Jaya (interior), rumah warga |
| Sungai, Kebun Bunga Dewi, Rumah Kakek Wira | x 8..82, y 60..90 | Ruang hijau, utas kebun, arsip cerita utama | Sungai, Jembatan Utama, kebun Dewi, rumah Kakek Wira (interior), halaman |
| Sawah Berundak, Pintu Air, Jembatan Sawah | x 12..82, y 92..124 | Utas Pintu Air dan ruang kerja warga kampung | Petak sawah, Pintu Air, Jembatan Sawah, pematang, muara |
| Pasar Ikan dan Empang | x 132..156, y 82..96 | Kegiatan pinggiran yang ramai pagi sampai sore | Tiga lapak ikan, empang, satu titik mancing, keranjang dan perahu kecil |
| Danau Kaca dan Dermaga | x 128..176, y 98..124 | Tempat mancing, ketenangan, utas Warsito | Dermaga, dua titik mancing, batu pandang, lentera danau |
| Bukit Pandang, Gardu, dan Rimba Tipis | x 156..188, y 54..100 | Titik pandang kota versus kampung, tempat Sari melukis | Gardu Pandang, kanvas Sari, jalur pinus melingkar, ayunan akar |

### 4.3 Interior

Enam interior untuk rilis cerita. Setiap interior harus punya minimal dua fungsi, bukan hanya pajangan. Bangunan lain seperti Perpustakaan, Kantor Pos, Klinik, kafe, dan ruko cukup memakai fasad hidup dengan loket atau teras interaktif supaya beban produksi tetap terkendali.

| Interior | Fungsi |
|---|---|
| Toko Berkah 24 | Meja kasir dan laci tua, rak 13 produk, papan titipan, pintu belakang ke Kamar Awan. Kalau kerangka 21 hari Gagas dipakai, sudut dapur dan etalase Menu Spesial masuk di sini |
| Kamar Awan | Tempat tidur dan simpan, meja kecil untuk membaca ulang surat/struk, papan ganti penanda tugas |
| Warkop Pojok | Meja gosip kota, papan utas kota, tempat Sari dan Asep berkumpul, pemicu pameran kecil |
| Rumah Kakek Wira | Buku catatan, foto lama, struk ketiga atau petunjuk laci, dibuka pagi Hari 2 |
| Bengkel Jaya | Meja proyek bersama, tempat ambil alat kerja bakti, papan progres tiga proyek |
| Balai Warga Sukamaju | Papan warga, jadwal kegiatan kampung, tempat pertemuan utas Pintu Air. Menyiapkan ruang kalau kerangka 21 hari yang dipilih |

### 4.4 Jarak dan waktu tempuh dari Toko

Dasar hitungan: kecepatan jalan build sekarang 66 piksel per detik, sama dengan 4,125 petak per detik. Sepeda Ontel x1,6. Semua angka adalah estimasi jalur terdekat, belum diukur di peta jadi.

| Tujuan | Perkiraan jarak | Jalan kaki | Naik Sepeda Ontel |
|---|---:|---:|---:|
| Lapangan Batas Kota | 18 petak | 4 detik | 3 detik |
| Warkop Pojok | 62 petak | 15 detik | 9 detik |
| Alun-alun Kota dan Perpustakaan | 84 petak | 20 detik | 13 detik |
| Pasar Pagi lewat Gang Melati | 104 petak | 25 detik | 16 detik |
| Terminal Angkot | 60 petak | 15 detik | 9 detik |
| Blok Timur dan papan nama kota | 88 petak | 21 detik | 13 detik |
| Alun-alun Kampung Sukamaju | 28 petak | 7 detik | 4 detik |
| Balai Warga dan Bengkel Jaya | 36 petak | 9 detik | 6 detik |
| Rumah Kakek Wira | 86 petak | 21 detik | 13 detik |
| Kebun Bunga Dewi | 112 petak | 27 detik | 17 detik |
| Pasar Ikan dan Empang | 52 petak | 13 detik | 8 detik |
| Danau Kaca dan Dermaga | 76 petak | 18 detik | 11 detik |
| Gardu Pandang | 68 petak | 16 detik | 10 detik |

Target jarak: semua titik utama maksimal 30 detik jalan kaki dari Toko, titik terjauh maksimal 35 detik, dan dengan sepeda maksimal 22 detik. Sebelum Gang Melati terbuka, Pasar Pagi dicapai lewat Jalan Lingkar Utara dalam perkiraan 29 detik, masih di bawah batas 30 detik. Ini juga masih di dalam anggaran kerangka 21 hari Gagas (pusat kota dan pinggiran maksimal 30 detik, POI terjauh maksimal 40 detik). Jarak boleh terasa luas, asal di sepanjang jalan ada isi.

### 4.5 Shortcut dan perubahan dunia

| Proyek | Titik fisik | Syarat usulan | Perubahan di peta |
|---|---|---|---|
| Lampu Gang Melati | Gerbang Gang Melati, x 44..50 | Utas Angkot Terakhir langkah 2 dan iuran warga | Gerbang terbuka, lampu gang menyala malam, mural selesai, warga kota dan Si Kumis lewat, rute Pasar ke Toko memangkas jalan memutar |
| Pintu Air dan Jembatan Sawah | Pintu Air x 54..60, y 92..96 dan Jembatan Sawah x 76..82, y 104..108 | Utas Pintu Air langkah 2 dan bantuan Jaya | Sawah berubah dari kering kecokelatan jadi berair hijau, Jembatan Sawah bisa dilewati, muara sungai jadi titik mancing, petani dan bebek muncul |
| Panggung Pasar Malam | Lapangan Batas Kota x 114..138, panggung x 124..130 | Utas selesai dan iuran warga | Panggung berdiri, stan utas yang selesai muncul, Lapangan siap untuk festival |

Setiap proyek punya dua tahap: kumpulkan iuran atau bahan, lalu kerja bakti singkat. Jumlah koin, bahan, dan pemicu akhir ditentukan Gagas dan naskah Tinta. Perubahan peta harus langsung terlihat saat itu juga, bukan hanya diceritakan di dialog.

### 4.6 Aturan kepadatan: luas tapi tidak hampa

1. **Aturan 8 detik.** Setiap 8 detik jalan kaki, sekitar 33 petak, minimal ada satu hal hidup: warga latar bergerak, hewan, kendaraan, pedagang, asap dapur, atau benda yang bisa diperiksa. Tidak boleh ada lorong kosong lebih dari 8 detik.
2. **Aturan satu layar.** Setiap layar 30 x 17 petak minimal punya satu landmark atau pemandangan khas, dua elemen hidup, dan satu benda yang bisa diperiksa, diambil, atau diajak bicara. Satu layar tanpa ketiganya dianggap belum selesai.
3. **Zona tenang bukan zona mati.** Danau Kaca, Bukit Pandang, dan rimba boleh terasa sunyi, tetapi tetap wajib punya hewan atau suara alam yang terlihat, dua sampai tiga POI mikro, satu titik foto atau mancing, dan satu warga latar pada jam tertentu. Sunyi boleh, hampa jangan.
4. **Jalan lebar harus bertepi hidup.** Jalan utama kota minimal 6 petak. Tepinya wajib diisi lapak, bangku, pot, papan, kendaraan terparkir, pejalan kaki, atau genangan hujan. Aspal polos tanpa isi tidak boleh lebih dari satu layar.
5. **Warga latar berjadwal, bukan pajangan diam.** Minimal 16 sampai 20 warga latar dengan dua sapaan pendek masing-masing, tersebar di kota dan pinggiran. Mereka muncul mengikuti tiga blok waktu. Ditambah satu angkot, kucing, bebek, ayam, dan burung. Kalau kerangka 21 hari Gagas dipakai, sebagian slot ini bisa diangkat menjadi tokoh inti tambahan.
6. **Pohon dikelompokkan, bukan disebar acak.** Rimba pinus memakai sekitar 350 sampai 450 pohon berkelompok dengan jalur lingkar, lapangan kecil, dan POI di dalamnya, bukan lebih dari 1.000 pohon yang disebar acak dan membuat layar terasa kosong.
7. **Tiga lapis keterbacaan.** Tanah memperlihatkan fungsi (aspal, paving, tanah, pematang), tepi memperlihatkan batas (kanstin, pagar, pematang), dan benda tinggi memperlihatkan landmark. Jangan menumpuk tiga tekstur ramai di satu petak.
8. **Batas kota terlihat dan terasa.** Dalam radius 10 petak dari Toko dan Lapangan, aspal kota berubah jadi bahu tanah lalu jalan kampung. Jarak tiang lampu makin renggang, atap makin rendah, papan reklame makin sedikit, dan suara kota berganti jadi suara air serta angin.
9. **Tidak ada properti mati.** Setiap bangku, papan, sumur, jemuran, gerobak, papan nama, dan loket minimal punya satu tanggapan singkat, animasi, atau fungsi. Kalau tidak punya guna, jangan dipasang.
10. **Hidup tidak harus selalu ramai orang.** Asap dapur pagi, jemuran sore, lampu jendela malam, genangan hujan, kupu-kupu di kebun, dan klakson jauh dari terminal ikut dihitung sebagai kehidupan selama terlihat atau terdengar.

Selaras dengan kontrak kepadatan Gagas di dokumen 06: hampa berarti layar tanpa pilihan, benda, atau orang; sepi berarti blok waktu tanpa kegiatan. Batas jalan kosong di kota maksimal 6 detik dan di pinggiran maksimal 10 detik. Aturan 8 detik di dokumen ini adalah rata-rata seluruh peta; kota memakai batas 6 detik, pinggiran 10 detik. Untuk peta 192 x 128, anggaran tabel 4.7 menggantikan hitungan 41 titik untuk peta 144 x 96: 13 POI utama, lebih dari 50 titik isi mikro, 20 warga latar, dan tiga proyek bersama.

### 4.7 Anggaran isi per zona

Tabel ini adalah kontrak minimum. Kalau satu zona dibangun dengan isi kurang dari kolom ini, zona itu belum boleh disebut selesai.

| Zona | POI utama | Isi mikro wajib | Warga dan kehidupan latar minimal |
|---|---|---|---|
| Pasar Pagi Gumelar | Pasar, lapak Bu Wati, gerbang timur | 6 lapak buka, 2 gerobak, papan harga, bangku, 1 titik foto | 4 pedagang, 3 pembeli, Adi pagi. Pasar induk ramai pagi sampai sekitar pukul 11.00; los bunga dan jajanan tetap buka sampai sore |
| Alun-alun Kota, Perpustakaan, Kantor Pos | 3 gedung, alun-alun | Air mancur, bangku, papan jadwal, rak koran, loket pos luar, pos baca luar | Pustakawan, tukang pos, 2 pekerja, 2 pengunjung. Sore paling ramai |
| Ruko Jalan Merdeka dan Warkop Pojok | Warkop, deretan ruko | 6 etalase hidup, sepeda terparkir, papan menu, tumpukan koran, papan rute lama, 1 titik foto | Pak Bakri, 2 pelanggan, Joko kurir, Sari pagi. Ramai pagi dan malam |
| Gang Melati | Jalan pintas, proyek 1 | Mural, 3 lampu, gerobak kosong, 1 titik foto | 2 warga lewat, 1 anak, Si Kumis lewat setelah proyek. Malam setelah proyek |
| Terminal Angkot dan Taman Bundaran | Terminal, taman, panggung kecil | 3 jalur, papan jadwal, 3 bangku, 2 pedagang kaki lima, air mancur, 2 titik foto | Asep, 3 penumpang, Bu Wati sore, 2 pekerja pulang. Pagi dan sore |
| Blok Timur: Klinik, Kantor, Kafe, Papan Nama | Klinik, 2 kantor, kafe, papan nama kota | Taman kecil, 4 kursi kafe, parkir sepeda, papan nama, 1 titik foto | Perawat, 2 pekerja kantor, barista, 2 pengunjung kafe. Pagi dan sore |
| Simpang Toko dan Lapangan | Toko, halte, lapangan, papan proyek | Halaman sepeda, bangku, papan titipan, papan proyek, 1 titik foto | Ratna, 2 pelanggan, Adi, pedagang saat event. Malam paling hidup |
| Kampung Sukamaju | Alun-alun, Balai Warga, Bengkel Jaya, rumah warga | Beringin, ayunan, papan pengumuman, 4 rumah dengan asap atau jemuran, warung kecil | 2 ibu, 3 anak, 2 petani pulang, Jaya, Adi. Pagi dan sore |
| Kebun Dewi, Rumah Kakek, Sungai | 3 POI | Petak bunga bernama, bangku, jembatan utama, 1 titik foto | Dewi pagi, 1 tukang kebun, 2 pembeli kota setelah utas. Pagi dan sore |
| Sawah, Pintu Air, Jembatan Sawah | 2 POI dan proyek 2 | Pematang, orang-orangan, 3 bebek, 1 titik foto | 2 petani, 1 anak gembala, warga lewat setelah proyek. Pagi dan siang |
| Pasar Ikan dan Empang | Pasar Ikan, empang, titik mancing | 3 lapak ikan, keranjang, perahu kecil, timbangan ikan | 2 penjual ikan, 2 pembeli, 1 pemancing. Pagi sampai sore |
| Danau Kaca dan Dermaga | Dermaga, 2 titik mancing | Bangku, lentera, 2 bebek, 2 titik foto | Warsito, 1 pemancing latar, kucing. Pagi, senja, malam setelah utas |
| Bukit Pandang dan Rimba Tipis | Gardu Pandang, kanvas Sari, 1 titik foto | Ayunan akar, batu berlumut, jalur pinus melingkar, bangku pandang | Sari sore, 2 pejalan, burung, 1 kucing. Sore dan malam |

Untuk P0, minimal enam warga latar dan enam POI mikro sudah cukup untuk menguji rasa. Untuk P1, semua baris di atas wajib terpenuhi.

## 5. Ritme harian dan alur malam

### 5.1 Tiga blok waktu

Peta luas diisi oleh perubahan siapa dan apa yang keluar di jam berbeda.

| Waktu | Rasa tempat | Yang dikerjakan pemain | Toko Berkah 24 |
|---|---|---|---|
| Pagi 06.00 sampai 12.00 | Pasar ramai, kabut di sawah dan danau, angkot mulai jalan, rumah berasap dapur | Pasar, kebun, foto pagi, mancing, titipan ringan | Buka, Ratna bersih-bersih, papan titipan diperbarui |
| Sore 12.00 sampai 18.00 | Terminal dan ruko ramai, pekerja pulang, Pasar Ikan penuh, Bu Wati jualan di taman | Kurir, utas warga, proyek bersama, foto sore | Ramai pembeli biasa, belum ada shift cerita |
| Malam 18.00 sampai 24.00 | Lampu kota dan lampu kampung menyala, warkop penuh, angkot terakhir lewat | Shift kasir cerita, obrolan setelah shift, foto malam | Puncak permainan: meja kasir dan pelanggan |

Aturan: shift cerita hanya bisa dimulai malam, sekitar pukul 18.00 sampai 21.00. Jam persisnya diputuskan Gagas. Setelah tamat, Shift Bonus dan Mode Lembur boleh dibuka kapan saja.

### 5.2 Lima malam utama dan satu malam festival

Tabel ini mengikuti paket Tinta dan masih menunggu angka final Gagas.

| Malam | Fokus meja kasir | Fungsi dunia | Yang terbuka setelah shift |
|---|---|---|---|
| Malam 1: Buka Toko | 5 pelanggan, tunai, satu promo pengenalan, Bu Wati sebagai pelanggan spesial | Mengembalikan rasa beta pertama: cepat dipahami, langsung seru | Dua pin petunjuk (Warkop Pojok di kota, Bengkel Jaya di pinggiran), Papan Titipan, tiga titik foto pertama |
| Malam 2: Promo dan QRIS | 6 pelanggan, QRIS, satu pelanggan terburu-buru, Asep sebagai pelanggan spesial | Kombinasi pertama antara promo dan kesabaran | Utas Gang Melati dan Pasar Subuh, Jasa Titip dibuka |
| Malam 3: Hujan di Batas Kota | 7 pelanggan, hujan, Dewi sebagai pelanggan spesial | Malam paling tegang di paruh pertama | Tiga struk lengkap, laci tua terbuka, Buku Titipan lima utas, Proyek Bersama dibuka |
| Malam 4: Tamu Kota | 7 pelanggan, dua promo, Pak Bakri sebagai pelanggan spesial | Pelanggan kota dan kampung mulai datang bergantian | Papan rute lama, pameran kecil Warkop, langkah lanjut utas kota |
| Malam 5: Sebelum Festival | 8 pelanggan, semua mekanik, Kakek Warsito dan satu tamu utas | Ujian terakhir meja kasir | Panggung proyek ketiga, semua utas bisa dituntaskan, cek kesiapan festival |
| Malam Festival | Shift singkat 3 pelanggan di stan Toko lalu festival | Semua utas dan warga bertemu di Lapangan Batas Kota | Tiga akhir cerita, jelajah bebas, Mode Lembur, Shift Bonus, kejar foto dan ikan yang tersisa |

Kalau Pixel memilih kerangka 21 hari Gagas yang lebih besar, alur enam malam ini tetap bisa menjadi tulang cerita utama dan peta 192 x 128 sudah menyediakan tempat untuk Dapur Toko, Papan Warga, Pasar Ikan, Balai Warga, tiga halte angkot, Pasar Minggu, dan Malam Pasar.

### 5.3 Laci tua dan Buku Titipan

Laci Kakek Wira tetap ada dan tetap memakai tiga struk lama dengan kode enam angka. Laci dibuka di tengah cerita, setelah Malam 3, bukan di akhir.

Isi laci adalah **Buku Titipan Kakek Wira**: lima halaman janji lama kepada warga kota dan pinggiran. Setiap halaman punya satu tempat cap kosong. Satu utas selesai, satu cap didapat, satu bagian peta berubah.

Dengan begitu:

- Misteri khas beta pertama tetap dapat payoff cepat dan jelas.
- Payoff itu membuka cerita lebih banyak, bukan menutup permainan.
- Tiga akhir ditentukan bintang malam, jumlah utas yang selesai, dan kedekatan dengan warga. Ambang pastinya diputuskan Gagas dan Tinta.

## 6. Aktivitas selain jadi kasir

Semua aktivitas di bawah opsional untuk tamat, kecuali disebut lain. Tidak ada energi harian, tidak ada hukuman gagal total, dan tidak ada pertanian.

| Aktivitas | Tempat | Inti yang dikerjakan | Waktu | Hadiah | Fungsi untuk dunia |
|---|---|---|---|---|---|
| Jasa Titip | Papan Titipan di Toko dan papan kecil di Warkop | Antar satu rute berisi tiga alamat, manfaatkan shortcut | 4 sampai 6 menit | Koin, hati, kadang barang utas | Membuat pemain hafal peta dan merasa pintar setelah membuka jalan pintas |
| Mancing Pinggiran | Dua titik di Danau Kaca, empang, dan muara sungai setelah proyek 2 | Waktu tekan saat riak, tarik saat ikan menyambar | 1 sampai 2 menit per ikan | Enam jenis ikan, dua ikan utas, bahan resep Warkop | Memberi Danau Kaca, empang, dan muara alasan untuk dikunjungi |
| Jurnal Foto "Pinggir Kota" | 12 titik tersebar, 6 kota dan 6 pinggiran serta simpang | Ambil foto di waktu, cuaca, atau keadaan dunia tertentu | 1 menit per titik | Kartu pos, catatan tempat, sketsa dari Sari | Memandu eksplorasi ke seluruh POI dan membuat pagi, hujan, malam, serta perubahan peta berarti |
| Proyek Bersama "Celengan Batas Kota" | Tiga titik proyek fisik | Kumpulkan iuran atau bahan, lalu ikut kerja bakti | 5 menit per proyek | Shortcut, peta berubah, stan festival | Membuat usaha pemain meninggalkan bekas yang terlihat |
| Meja Warkop | Warkop Pojok | Beli minum sekali sehari untuk dengar satu gosip atau petunjuk utas | 1 menit | Petunjuk dan arah utas | Menjadikan Warkop pusat informasi kota, bukan bangunan mati |

### 6.1 Jasa Titip

Papan Titipan di Toko menawarkan satu rute per hari berisi tiga alamat yang saling berdekatan. Empat contoh dari Tinta: Pagi Kota (Warkop Pojok, Pasar Pagi, Terminal), Bunga dan Air (Kebun Dewi, Bengkel Jaya, Alun-alun Kampung), Sore Simpang (Warkop Pojok, Pasar Pagi, Terminal), dan Pinggiran (Danau Kaca, Bukit Pandang, Bengkel Jaya). Rute kota bisa memakai Gang Melati setelah terbuka; rute pinggiran bisa memakai Jembatan Sawah setelah diperbaiki.

Tidak ada timer yang membuat pemain gagal. Hadiah utamanya koin, hati, dan kadang benda yang dibutuhkan utas.

### 6.2 Mancing Pinggiran

Mancing kembali, tetapi hanya sebagai kegiatan sampingan di pinggiran, bukan inti permainan. Tidak ada jual ikan massal. Ikan dipakai untuk utas Warsito, bahan sup di Warkop, dan hadiah.

- Danau Kaca: dua titik, satu di dermaga dan satu di batu barat.
- Empang dekat Pasar Ikan: satu titik, buka pagi sampai sore.
- Muara sungai: terbuka setelah Pintu Air diperbaiki.
- Enam jenis ikan saja untuk rilis cerita. Dua di antaranya ikan utas.
- Kontrol cukup satu tombol aksi: tekan saat riak, tekan lagi saat ikan menyambar. Detail ritme dan peluang ditentukan Gagas.

### 6.3 Jurnal Foto "Pinggir Kota"

Ini aktivitas paling murah untuk menambah rasa eksplorasi. Pemain cukup berdiri di titik pandang lalu menekan aksi. Tidak perlu mode kamera bebas.

Dua belas titik foto mengikuti naskah Tinta:

- **Kota, 6 titik:** Pasar Pagi saat pagi, Warkop Pojok saat hujan, Terminal Angkot saat sore, Gang Melati saat malam setelah proyek 1, Taman Bundaran saat malam, Papan Nama Kota Gumelar saat cerah.
- **Pinggiran dan simpang, 6 titik:** Danau Kaca saat kabut pagi, Dermaga saat senja, Kebun Bunga setelah utas Kebun selesai, Sawah Berundak siang setelah proyek 2, Gardu Pandang saat malam, Toko Berkah 24 saat hujan malam.

Tiga kartu bonus disediakan untuk Dermaga berlentera setelah utas Sup Ikan, Kebun saat pembeli kota datang, dan Si Kumis lewat di Gang Melati. Setiap foto masuk Jurnal sebagai kartu pos bergambar kecil dan dua baris catatan tempat.

### 6.4 Proyek Bersama "Celengan Batas Kota"

Tiga proyek di bagian 4.5 adalah tulang punggung rasa memiliki tempat. Setiap proyek punya papan fisik di dunia:

- Papan proyek di depan Gerbang Gang Melati.
- Papan proyek di dekat Pintu Air sawah.
- Papan proyek di Lapangan Batas Kota.

Papan menunjukkan slot bahan atau koin yang sudah terkumpul. Setelah penuh, pemain bicara ke Jaya atau ke papan untuk memicu kerja bakti singkat berupa animasi dan dialog, lalu peta berubah permanen. Jangan pakai menu tersembunyi; progres harus terlihat dari jalan.

### 6.5 Yang sengaja tidak dibuat

- Tidak ada kebun pemain, peternakan, atau kerajinan rumahan.
- Tidak ada combat atau dungeon. Konflik cerita cukup konflik sehari-hari warga.
- Tidak ada fast travel bebas. Peta luas ditempuh dengan Sepeda Ontel, angkot sebagai layanan cerita, dan shortcut yang dibuka. Kalau Gagas memakai angkot sebagai transportasi, cukup tiga halte yang sudah disiapkan: Terminal, Simpang Toko, dan Balai Warga.
- Tidak ada lapisan aktivitas yang tidak mengubah cerita, peta, atau hadiah warga.

### 6.6 Isi kecil di sela perjalanan

Supaya peta luas tidak pernah terasa sepi, setiap zona memakai benda hidup yang murah dibuat:

- **Pasar dan kota:** lapak buka-tutup, gerobak, pedagang menata barang, pembeli menawar, koran terbang, angkot lewat, lampu neon berkedip, papan jadwal berganti.
- **Kampung:** asap dapur pagi, jemuran sore, ayam dan bebek menyeberang, anak lari, sepeda terparkir, lampu jendela malam.
- **Alam dan pinggiran:** riak air, kupu-kupu di kebun, daun jatuh, kabut pagi, kunang-kunang malam, kucing tidur di bangku, perahu bergoyang di dermaga.
- **Perubahan cerita:** lapak Bu Wati bertambah di terminal, mural Gang Melati selesai, bunga kebun lebih banyak, sawah menghijau, lentera danau menyala, papan proyek berubah, stan festival muncul.

## 7. Kerangka lima utas cerita

Kerangka ruang dan alur ada di bawah. Naskah lengkap lima belas langkah sudah disiapkan Tinta di `cerita-dan-teks/01-lima-utas.md`. Dua tokoh kota baru sudah dikunci di paket itu: **Pak Bakri** pemilik Warkop Pojok dan **Bu Wati** pedagang Pasar Pagi. Asep memakai angkot **Si Kumis**.

| Utas | Wilayah utama | Benih masalah | Tiga langkah spasial | Perubahan di dunia setelah selesai |
|---|---|---|---|---|
| Pasar Subuh | Pasar Pagi, Warkop, Terminal, Lapangan | Pasar lama makin sepi sejak pembeli pindah ke ruko dan terminal | Dengar keluhan Bu Wati dan Pak Bakri, bantu pindahkan dua lapak ke dekat Terminal, buka lapak tetap di Pasar Malam | Dua lapak hidup lagi di Pasar Pagi, pembeli kota muncul, satu stan pasar ada di festival |
| Angkot Terakhir | Terminal, Gang Melati, Warkop, halte Toko | Sopir angkot terakhir kehilangan penumpang karena Gang Melati gelap dan jadwal tidak jelas | Ikuti angkot terakhir, temukan papan rute lama di Warkop, pasang lampu Gang Melati dan umumkan rute | Angkot berhenti di halte Toko, penumpang muncul, Gang Melati terbuka dan terang |
| Pintu Air | Sawah, Sungai, Balai Warga, Bengkel | Sawah kering dan Jembatan Sawah rusak, warga kota dan kampung saling menunggu | Telusuri saluran dari kota sampai pematang, temukan sumbatan, perbaiki Pintu Air bersama Jaya | Sawah berair hijau, Jembatan Sawah terbuka, muara sungai jadi titik mancing, petani dan bebek muncul |
| Kebun di Tepi Kota | Kebun Dewi, Warkop, Pasar, Terminal | Kebun bunga Dewi sepi pembeli kota dan hampir dijual | Bantu Dewi memilih bunga dan memotret tiga sudut kebun, antar undangan ke Warkop dan Pasar, buka pameran kecil di Warkop | Pembeli kota berjalan sore ke kebun, bunga bermekaran lebih banyak, satu stan kebun di festival |
| Sup Ikan Warsito | Danau Kaca, Dermaga, Warkop, Gardu Pandang | Warsito ingin sup ikan untuk festival, tapi danau sepi dan resep lamanya hilang | Tangkap dua ikan utas di dua titik, bawa ke Warkop untuk mencocokkan resep, pasang lentera di dermaga | Lentera danau menyala tiap malam, sup ikan jadi menu festival, titik foto dermaga malam aktif |

Benang utama **Buku Titipan** mengikat kelimanya. Setiap utas selesai memberi satu cap di buku dan satu perubahan fisik di peta. Dengan lima utas x tiga langkah, pemain mendapat sekitar 15 langkah cerita yang masing-masing 1 sampai 3 menit, ditambah lima malam kasir.

## 8. Warga dan lalu lintas hidup

Sembilan warga bernama untuk rilis cerita: **Bu Ratna, Kakek Warsito, Dewi, Pak Jaya, Sari, Adi, Asep, Pak Bakri, Bu Wati**. Tambahan minimal 16 sampai 20 warga latar, satu angkot, dan hewan pelengkap. Kalau kerangka 21 hari Gagas yang dipakai, sebagian warga latar di Blok Timur, Pasar Ikan, Balai Warga, dan Pasar Pagi bisa diangkat menjadi tokoh inti tambahan tanpa mengubah peta.

### 8.1 Jadwal tiga blok

| Warga | Pagi | Sore | Malam | Peran spasial |
|---|---|---|---|---|
| Bu Ratna | Toko Berkah 24 | Toko Berkah 24 | Meja kasir Toko | Jangkar Toko, pemberi shift |
| Kakek Warsito | Dermaga Danau Kaca | Warkop Pojok | Dermaga atau Lapangan | Menyeberangkan warga kampung ke kota |
| Dewi | Kebun Bunga | Pasar Pagi, jual bunga | Lapangan atau Toko | Membawa warna kampung ke kota |
| Pak Jaya | Bengkel Jaya | Bengkel Jaya | Warkop Pojok | Pusat proyek bersama dan perbaikan |
| Sari | Warkop Pojok, membuat sketsa | Bukit Pandang, melukis | Lapangan atau Toko | Penghubung seni kota dan ketenangan bukit |
| Adi | Pasar Pagi lalu Terminal | Alun-alun Kampung | Lapangan Batas Kota | Mata pemain di kedua sisi, sumber kabar |
| Asep | Terminal Angkot | Terminal lalu Warkop | Halte Toko | Wajah utas Angkot Terakhir |
| Pak Bakri | Warkop Pojok | Warkop Pojok | Warkop Pojok | Jantung gosip kota dan papan utas |
| Bu Wati | Pasar Pagi | Taman Bundaran dan terminal | Lapangan saat festival | Wajah utas Pasar Subuh |

Aturan jadwal:

1. Setiap warga bernama minimal sekali sehari berada di seberang wilayah asalnya, supaya kota dan pinggiran terasa benar-benar terhubung.
2. Warga yang muncul hanya yang jadwalnya aktif. Maksimal dua warga bernama di satu layar, kecuali saat festival atau adegan utas. Warga latar mengisi keramaian.
3. Warga latar punya rute pendek dua sampai tiga titik dan dua sapaan. Mereka tidak punya cerita panjang, tetapi wajib terlihat bergerak, berhenti, atau mengerjakan sesuatu.
4. Di malam hari, pelanggan shift diambil dari warga bernama yang jadwalnya sedang di sekitar Toko serta pelanggan tetap tambahan. Jadi wajah di meja kasir dan wajah di jalan terasa seperti orang yang sama.
5. Kepadatan minimum mengikuti tabel 4.7. Kalau pada satu blok waktu sebuah zona ramai kekurangan warga latar, zona itu belum lulus aturan hidup.

### 8.2 Pembagian warga latar

| Kawasan | Warga latar minimal | Contoh peran yang bergiliran |
|---|---:|---|
| Pasar Pagi, Alun-alun Kota, Perpustakaan, Kantor Pos | 5 | 3 pedagang, 2 pembeli, pustakawan, tukang pos, pekerja |
| Ruko, Warkop, Terminal, Taman, Blok Timur | 6 | 2 pelanggan warkop, Joko kurir atau ojek, penumpang, perawat, barista, pekerja kantor |
| Kampung, Sawah, Kebun, Balai Warga | 5 | 2 petani, 1 anak gembala, 2 ibu, 1 tukang kebun |
| Pasar Ikan, Empang, Danau, Bukit | 4 | 2 penjual ikan, 1 pembeli, 1 pemancing latar, pejalan bukit |
| **Total** | **20, minimal 16** | Nama dan dua baris sapaan diserahkan ke Tinta kalau Pixel setuju. Kalau mau 16, kurangi merata dari kota dan pinggiran, jangan dari zona tenang |

## 9. Onboarding 20 menit pertama

Bagian ini penting karena keluhan utama adalah gameplay tidak terasa secepat dan sejelas beta pertama. Jangan buka dengan surat panjang.

| Waktu | Kejadian | Yang dipelajari pemain |
|---|---|---|
| 0 sampai 2 menit | Bangun di Kamar Awan, lihat jendela: kota di utara, sawah di selatan, lalu keluar ke Toko | Gerak, interaksi, dan langsung paham latar dua dunia |
| 2 sampai 4 menit | Ratna menyapa singkat, tunjuk meja kasir dan Papan Titipan | Tujuan berikutnya jelas tanpa dinding teks |
| 4 sampai 8 menit | Malam 1: lima pelanggan, tunai, satu promo, Bu Wati | Pindai, hitung kembalian, kesabaran, bintang |
| 8 sampai 10 menit | Dua pin muncul di peta: Warkop Pojok di kota dan Bengkel Jaya di pinggiran. Pemain pilih salah satu | Dunia terbuka dengan pilihan, bukan daftar tugas |
| 10 sampai 15 menit | Langkah pertama satu utas di lokasi yang dipilih, lalu temukan satu titik foto | Aktivitas dunia pertama terasa berbeda dari kasir |
| 15 sampai 18 menit | Masuk Warkop atau lihat papan proyek Gang Melati, lihat progres pertama | Dunia mulai terasa bisa diubah |
| 18 sampai 20 menit | Kembali ke Toko saat senja, Malam 2 terbuka | Hook "satu malam lagi, satu utas lagi" |

Kalau pemain memilih jalan yang salah atau hanya berkeliling, Papan Titipan dan Jurnal selalu menunjukkan dua tujuan berikutnya. Jangan biarkan pemain baru bingung lebih dari 30 detik.

## 10. Finale dan keadaan dunia

Festival di Lapangan Batas Kota adalah bukti visual semua yang dikerjakan pemain.

- Lima stan mewakili lima utas. Stan hanya muncul atau dibuka kalau utasnya selesai.
- Proyek yang sudah selesai ikut terlihat dari lapangan: lampu Gang Melati menyala di barat laut, sawah berair di barat daya, panggung berdiri di lapangan.
- Warga kota dan kampung datang dari dua arah jalan yang berbeda, lalu berkumpul di stan Toko Berkah 24.
- Setelah ending, dunia tetap bisa dijelajahi. Foto, ikan, hati warga, dan Mode Lembur tetap tersedia.

Usulan tiga akhir mengikuti Tinta:

| Akhir | Syarat usulan | Keadaan festival |
|---|---|---|
| Penjaga Batas Kota | Bintang tinggi, lima utas selesai, hati warga kuat | Lima stan penuh, Si Kumis berhenti di halte Toko, lampu gang, sawah, dan lentera danau menyala, panggung penuh warga |
| Jembatan Dua Kampung | Bintang cukup, minimal tiga utas selesai | Tiga sampai empat stan, warga kedua sisi hadir, tokoh dari utas yang belum selesai ikut menonton |
| Toko yang Bertahan | Sisanya | Festival kecil hangat di depan Toko dan lapangan, tetap ada proyek dan utas yang sudah berhasil serta pintu untuk melanjutkan |

Angka syarat akhir bukan keputusan Bumi. Tabel ini mengikat keadaan dunia dengan hasil cerita supaya akhir terasa berbeda secara fisik, bukan hanya beda paragraf.

## 11. Prioritas pengerjaan

| Tahap | Isi | Tujuan | Gerbang |
|---|---|---|---|
| P0: potongan rasa 20 menit | Potongan peta yang mencakup Simpang Batas, Toko interior, Warkop Pojok, Pasar Pagi, Terminal, Gang Melati, dan jalur Kampung serta Alun-alun. Malam 1 dan 2, utas Angkot Terakhir langkah 1 sampai 2, proyek lampu gang, 6 titik foto, 6 warga latar | Membuktikan rasa baru dalam 15 sampai 20 menit dan membandingkan langsung dengan beta pertama | Pixel dan pemilik setuju setelah mencoba P0; estimasi kerja belum dihitung |
| P1: dunia penuh | Peta 192 x 128 lengkap dengan 13 zona, 6 interior, 9 warga bernama dan 16 sampai 20 warga latar, Malam 1 sampai 5 plus festival, lima utas lengkap, tiga proyek, mancing, 12 kartu pos dan 3 bonus, tiga akhir | Versi yang pantas disebut rilis cerita Kasir 24: Batas Kota | P0 disetujui dan P1 lulus QA |
| P2: setelah tamat | Shift Bonus, Mode Lembur, papan rekor, variasi cuaca, Pasar Minggu dan Malam Pasar, tantangan foto dan ikan langka, event penghuni baru | Umur main panjang tanpa mengganggu cerita | P1 lulus QA |

P0 sengaja berupa potongan uji, bukan alasan mengecilkan dunia. Begitu rasa 20 menit pertama terbukti, P1 langsung membangun peta penuh 192 x 128 dengan anggaran isi di bagian 4.7.

Catatan lintas desain: sesuai usulan Gagas, kalau kerangka Batas Kota yang lebih ramping dipilih, Papan Warga, Dapur Toko, pelanggan tetap yang berubah, dan Mode Lembur sebaiknya masuk P1, bukan P2, supaya dunia tidak terasa sepi setelah Malam 5. Tempatnya sudah disediakan di peta, interior Toko, dan Lapangan.

## 12. Serah terima

**Tujuan:** mengubah arah dunia dari desa luas yang kosong menjadi kota dan pinggiran yang luas, padat isi, punya banyak utas cerita, dan aktivitas selain kasir. Revisi ini menegaskan bahwa luas boleh, selama tidak sepi dan hampa.

**Masukan:** build `kasir-24-lembah-kecil`, README beta pertama `kasir-24`, keluhan pemilik soal gameplay yang tidak terasa seperti beta pertama, cerita yang harus tetap serasa Stardew Valley, latar kota dan pinggiran desa, banyak cerita dan kegiatan selain kasir, arahan pemilik "luas boleh asal tidak sepi dan hampa", paket cerita Tinta di `cerita-dan-teks/`, dan kontrak dunia kerangka 21 hari Gagas di branch `design/kasir-24-kota`.

**Hasil:** revisi dokumen ini, berisi diagnosis, konsep, peta 192 x 128 beserta 13 zona dan koordinatnya, enam interior, aturan kepadatan 8 detik dan 1 layar, anggaran isi tiap zona, ritme harian, enam malam, lima utas cerita, aktivitas dunia, jadwal sembilan warga dan 16 sampai 20 warga latar, onboarding, finale, prioritas P0 sampai P2, dan batas peran.

**Catatan dan batas:**

- Bumi tidak mengubah kode, data, balancing, atau naskah final. Dokumen ini belum diimplementasikan.
- Estimasi waktu tempuh memakai kecepatan build sekarang dan belum diukur di peta baru.
- Peta 192 x 128 menyediakan ruang untuk kerangka enam malam Bumi dan kerangka 21 hari Gagas. Pixel perlu mengunci satu kerangka utama sebelum produksi.
- Nama dan naskah 16 sampai 20 warga latar belum ditulis. Itu menunggu keputusan Pixel dan ketersediaan Tinta. Untuk P0 cukup enam warga latar.
- Angka bintang, koin proyek, syarat akhir, dan ritme mancing diserahkan ke Gagas.

**Yang dibutuhkan dari peran lain:**

| Peran | Kebutuhan |
|---|---|
| Pixel | Putuskan arah, judul, kerangka mana yang dipakai, dan lampu hijau P0 |
| Gagas | Rumus bintang, ekonomi proyek, syarat utas, ritme enam malam atau 21 hari, aturan mancing, harga Dapur Toko kalau dipakai |
| Tinta | Naskah lima utas sudah ada. Tambahan bila perlu: nama dan dua sapaan untuk 16 sampai 20 warga latar, serta addendum kalau kerangka 21 hari dipilih |
| Palet | Tileset kota, atap ruko, kanopi pasar, interior Warkop dan Balai Warga, landmark, papan proyek, keadaan sawah kering dan berair, variasi rumah warga |
| Rupa | Peta baru 192 x 128, kartu Jurnal Foto, papan proyek, pin dua pilihan setelah Malam 1, alur dialog lokasi, Jurnal |
| Bima dan Dika | Peta baru, pintu dan interior, warga latar berjadwal, shift malam, pemicu perubahan peta, simpanan keadaan proyek dan NPC |
| Vera | Uji 20 menit pertama, waktu tempuh, aturan 8 detik dan 1 layar, anggaran isi 4.7, setiap proyek terlihat berubah, simpan-muat keadaan dunia, HP |

**Langkah cek setelah ada build:**

1. Dari Toko, semua titik utama tercapai dalam 30 detik jalan kaki, titik terjauh dalam 35 detik, dan tanpa tersangkut.
2. Ambil 10 layar acak dari seluruh peta. Setiap layar punya minimal satu landmark, dua elemen hidup, dan satu benda yang bisa diperiksa.
3. Jalan kaki dari Toko ke Pasar Pagi, Danau Kaca, dan Gardu Pandang tanpa pernah melewati lebih dari 8 detik tanpa hal hidup atau benda interaktif.
4. Setiap zona memenuhi barisnya di tabel 4.7. Zona yang belum penuh belum dihitung selesai.
5. 20 menit pertama memuat Malam 1, satu langkah utas, satu titik foto, dan satu perubahan dunia.
6. Tiga proyek mengubah tile, collision, NPC, atau pencahayaan secara nyata dan tersimpan setelah muat ulang.
7. Festival menampilkan stan sesuai jumlah utas yang selesai, dan tiga akhir punya keadaan dunia yang berbeda.
