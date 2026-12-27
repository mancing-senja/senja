# Kit Teks UI: Pos Kelindan

Semua teks di berkas ini siap tempel. Panjangnya sudah dijaga untuk layar pixel dan kotak dialog pendek. Teks petunjuk memakai huruf kecil tanpa titik akhir. Tombol layar sentuh memakai HURUF BESAR. Nama tempat dan tokoh mengikuti [README.md](README.md).

---

## 1. Judul, menu, dan layar awal

| Kunci | Teks |
|---|---|
| Judul utama | `POS KELINDAN` |
| Subjudul | `Surat dari Ujung Kota` |
| Tagline layar judul | `Tujuh surat. Satu terminal. Sebulan sebelum semuanya berubah.` |
| Menu mulai | `MULAI BARU` |
| Menu lanjut | `LANJUTKAN` |
| Menu pengaturan | `PENGATURAN` |
| Menu tentang | `TENTANG` |
| Konfirmasi mulai baru | `Mulai dari hari pertama? Simpanan lama akan tertimpa.` |
| Tombol ya | `MULAI` |
| Tombol batal | `BATAL` |
| Kredit | `Dibuat orisinal oleh Studio Pixel. Tanpa aset pihak ketiga.` |
| Versi | `Versi 1.0` |

**Teks pembuka sebelum bus berhenti (opsional, satu layar):**

`Terminal Kelindan. Batas kota dan kampung.`  
`Mbah Mari menjaga pos di sini selama 41 tahun.`  
`Sekarang kuncinya ada di tanganmu.`

---

## 2. HUD dan menu dalam permainan

| Kunci | Teks |
|---|---|
| Label jam | `Hari 1` atau `Sore` |
| Lokasi di pojok peta | `Terminal Kelindan`, `Pasar Kembang Subuh`, `Bengkel Rel`, `Stasiun Rel Mati`, `Simpang Tujuh`, `Dapur Bawah`, `Sawah Bawah`, `Bukit Layang` |
| Tombol papan surat | `SURAT` |
| Tombol tas | `TAS` |
| Tombol jurnal | `JURNAL` |
| Tombol peta | `PETA` |
| Tombol menu | `MENU` |
| Tombol buku usulan | `USULAN` |
| Judul papan surat | `SURAT TERTAHAN` |
| Subjudul papan surat | `Tujuh surat. Enam amplop bisa diantar sekarang.` |
| Label surat siap | `SIAP DIANTAR` |
| Label surat selesai | `SUDAH PULANG` |
| Label surat terkunci | `BELUM WAKTUNYA` |
| Papan surat kosong (setelah tamat) | `Belum ada surat baru. Biasanya besok pagi ada.` |
| Judul jurnal | `JURNAL KELINDAN` |
| Tab jurnal | `SURAT`, `WARGA`, `KEGIATAN`, `USULAN` |
| Judul buku usulan | `USULAN RUANG KOTA KELINDAN` |
| Subjudul buku usulan | `Sepuluh tanda dukungan warga. Semakin banyak, semakin kuat usulannya.` |
| Buku usulan kosong | `Belum ada tanda dukungan. Mulai dari ngobrol dan bantu warga.` |
| Label tanda dukungan | `{n}/10 Tanda Dukungan` |
| Status usulan lengkap | `Sepuluh warga sudah menandatangani. Bawa ke Malam Kelindan.` |
| Papan terminal | `PENATAAN KAWASAN DIMULAI {n} HARI LAGI` |
| Papan terminal rusak (setelah tamat) | `RUANG KOTA KELINDAN. BUKA SETIAP HARI.` |
| Uang | `Koin: {n}` (hanya kalau Gagas memakai uang) |
| Item kunci | `Kunci Pos Kelindan`, `Kunci Lonceng`, `Buku Tamu Kelindan`, `Salinan Janji Kelindan`, `Peta Jalur Air`, `Perekam Suara` |

---

## 3. Prompt interaksi singkat

| Aksi | Teks prompt |
|---|---|
| Buka rolling door | `tekan e buat buka` |
| Baca papan | `tekan e buat baca` |
| Ambil surat | `tekan e buat ambil surat` |
| Ngobrol | `tekan e buat ngobrol` |
| Serahkan surat | `tekan e buat kasih surat` |
| Baca lagi surat | `baca lagi` |
| Naik sepeda | `tekan e buat naik sepeda` |
| Bunyikan bel | `tekan spasi buat bel` |
| Rekam suara | `tekan e buat rekam` |
| Masak | `tekan e buat masak` |
| Aduk | `tahan e buat aduk` |
| Rakit layang | `tekan e buat pasang` |
| Terbangkan layang | `tahan buat tarik tali` |
| Bersihkan sumbatan | `tekan e buat bersihkan` |
| Buka pintu air | `tekan e buat buka` |
| Tarik tali lonceng | `tekan e buat bunyikan lonceng` |
| Elus kucing | `tekan e buat elus` |

**Kontrol di menu pengaturan:**

| Aksi | Keyboard | Layar sentuh |
|---|---|---|
| Gerak | `WASD` atau panah | Joystick kiri |
| Aksi | `E` atau `Spasi` | Tombol `A` |
| Jalan cepat sepeda | `Shift` | Tombol `GAS` |
| Bel sepeda | `B` | Tombol `BEL` |
| Papan surat | `Q` | Tombol `SURAT` |
| Jurnal | `J` | Tombol `JURNAL` |
| Peta | `M` | Tombol `PETA` |
| Tutup panel | `Esc` | Tombol `×` |

---

## 4. Tujuan dan jurnal siap tempel

### Tujuan babak 1

| Kunci | Teks |
|---|---|
| `obj_awal_1` | `Baca papan surat di Pos Kelindan.` |
| `obj_awal_2` | `Pilih satu amplop dan antar ke alamatnya.` |
| `obj_bab1_1` | `Antar surat yang tersisa. Tiap surat membuka kegiatan baru.` |
| `obj_bab1_2` | `Cari tahu siapa yang menaruh slip di bawah pintu pos.` |
| `obj_bab1_3` | `Setelah enam surat pulang, antar surat untuk Pak Nurman.` |
| `obj_bab2_1` | `Buka Depot Utara saat bus terakhir pulang.` |
| `obj_bab2_2` | `Kumpulkan Tanda Dukungan dari cerita warga.` |
| `obj_bab2_3` | `Siapkan Malam Kelindan di Pos Kelindan.` |
| `obj_bab3_1` | `Datang ke Malam Kelindan di halaman terminal.` |
| `obj_bebas_1` | `Jelajah bebas. Masih ada cerita warga yang bisa diselesaikan.` |

### Judul dan ringkasan tiap surat di jurnal

| Surat | Judul | Ringkasan setelah selesai |
|---:|---|---|
| 1 | `Kembang yang Telat Dibuka` | `Bu Marni dan Ayu sudah bicara. Kios mereka sekarang satu meja.` |
| 2 | `Rantai yang Bunyi di Jam Tujuh` | `Pak Teguh jadi pangkalan Kurir Kelindan. Rizky pulang tiap jam tujuh, bel tiga kali.` |
| 3 | `Frekuensi untuk Wening` | `Wening dan Jalu bikin lagu dari suara kota dan kampung.` |
| 4 | `Dua Setengah Resep` | `Bu Yati dan Pak Hadi memasak Liwet Kelindan lagi.` |
| 5 | `Ekor Layang Terakhir` | `Kiki menyelesaikan Layang Kelindan. Nanti dia terbang di Malam Kelindan.` |
| 6 | `Peta di Balik Foto` | `Bu Rukmini dan Gilang sudah bicara. Buku Usulan dimulai.` |
| 7 | `Surat untuk Sopir Terakhir` | `Pak Nurman membuka Depot Utara. Buku Tamu dan Janji Kelindan ditemukan.` |

### Jurnal kegiatan setelah terbuka

| Kegiatan | Teks jurnal |
|---|---|
| `Rangkai Buket` | `Bunga punya bahasa. Dengar kalimat pembelinya, pilih bunga utama, pengisi, dan pita yang cocok.` |
| `Kurir Sepeda` | `Antar paket lewat kota dan kampung. Jalan potong lewat Titian Bambu, rute kota lewat Deret Rel.` |
| `Rekam & Campur Suara` | `Cari suara khas Kelindan, lalu susun lapisannya jadi jingle. Tidak ada jawaban salah.` |
| `Masak Liwet Kelindan` | `Enam bahan, aduk saat uap naik, kecilkan api saat wangi serai keluar. Cicipi sebelum diangkat.` |
| `Bengkel & Terbang Layang` | `Rakit layang di Stasiun Rel Mati, terbangkan di Bukit Layang. Ikuti arah rumput.` |
| `Jelajah Jalur Air` | `Bersihkan sumbatan dari hulu. Urutan pintu air: hulu buka, tengah tutup, ujung buka.` |
| `Depot Utara` | `Depot lama di utara terminal. Tempat Buku Tamu dan lonceng kuningan.` |

---

## 5. Teks tutorial per kegiatan

Tutorial ditampilkan sebagai kartu kecil satu baris, bukan dinding teks. Maksimal empat kartu per kegiatan. Semua contoh di bawah memakai huruf kecil tanpa titik akhir, kecuali tombol.

### Rangkai Buket

| Urutan | Teks |
|---:|---|
| 1 | `dengar kalimat pembelinya dulu` |
| 2 | `pilih bunga utama sesuai rasa yang paling kuat` |
| 3 | `pilih bunga pengisi dan pita` |
| 4 | `kalau belum cocok, pembeli kasih petunjuk` |

**Pesan salah yang lembut:**

- `Belum cocok. Coba baca lagi kalimat pembelinya.`
- `Bunganya bagus, tapi belum mewakili perasaannya.`
- `Pita yang lain mungkin lebih pas.`

### Kurir Sepeda

| Urutan | Teks |
|---:|---|
| 1 | `naik sepeda dari pos atau pangkalan` |
| 2 | `ikuti tanda arah di jalan` |
| 3 | `tekan bel saat dekat alamat` |
| 4 | `kalau jatuh, kamu cuma berhenti sebentar. paket tetap aman.` |

### Rekam & Campur Suara

| Urutan | Teks |
|---:|---|
| 1 | `buka perekam di tempat yang ada tanda suara` |
| 2 | `diam sampai lingkaran rekam penuh` |
| 3 | `kembali ke radio buat mencampur` |
| 4 | `coba urutan lapisan yang paling enak didengar` |

### Masak Liwet Kelindan

| Urutan | Teks |
|---:|---|
| 1 | `pilih enam bahan yang benar` |
| 2 | `aduk saat uap pertama naik` |
| 3 | `kecilkan api saat wangi serai keluar` |
| 4 | `cicipi dan tambah garam kalau perlu` |

**Bahan di rak:** `beras`, `santan`, `serai`, `daun jeruk`, `asam jawa bakar`, `ikan asin tipis`, `kecap manis`, `gula pasir`.
**Enam yang benar:** beras, santan, serai, daun jeruk, asam jawa bakar, ikan asin tipis.

### Bengkel & Terbang Layang

| Urutan | Teks |
|---:|---|
| 1 | `pasang kertas di rangka bambu` |
| 2 | `pilih pola warna kota dan kampung` |
| 3 | `pasang ekor empat warna` |
| 4 | `di bukit: tahan buat tarik, lepas buat kasih angin` |

### Jelajah Jalur Air

| Urutan | Teks |
|---:|---|
| 1 | `mulai dari mata air, telusuri pematang` |
| 2 | `bersihkan sumbatan` |
| 3 | `ingat urutan: hulu buka, tengah tutup, ujung buka` |
| 4 | `air pelan tidak merusak pematang` |

### Depot Utara

| Urutan | Teks |
|---:|---|
| 1 | `periksa bangku tua dan peta rute` |
| 2 | `naik ke tiang lonceng` |
| 3 | `tarik tali lonceng satu kali` |
| 4 | `buka kotak kayu di bawah lonceng` |

---

## 6. Papan, tanda, dan lore benda

### Papan dan tanda di dunia

**Papan nama Pos Kelindan:**  
`POS KELINDAN`  
`Titipan, surat, dan kabar. Buka kalau tidak hujan deras. Kalau hujan deras, buka juga.`

**Papan pengumuman terminal (awal):**  
`PEMBERITAHUAN`  
`PENATAAN KAWASAN TERMINAL KELINDAN DIMULAI 30 HARI LAGI.`  
`PEDAGANG DAN PENGGUNA KIOS DIIMBAU MENGOSONGKAN TEMPAT.`  
`KERJA SAMA DENGAN PT SEKAR BARU.`

**Papan pengumuman terminal (berubah tiap babak):**  
`PENATAAN KAWASAN DIMULAI 21 HARI LAGI.`  
`PENATAAN KAWASAN DIMULAI 14 HARI LAGI.`  
`PENATAAN KAWASAN DIMULAI 7 HARI LAGI.`  
`PENATAAN KAWASAN DIMULAI BESOK.`

**Papan pengumuman terminal (setelah finale):**  
`RUANG KOTA KELINDAN`  
`TERMINAL UTARA, DEPOT UTARA, JALUR AIR, DAN LAPAK WARGA TETAP JADI RUANG PUBLIK.`  
`BUKA SETIAP HARI.`

**Papan Pasar Kembang Subuh:**  
`PASAR KEMBANG SUBUH`  
`Buka sebelum matahari. Tutup kalau bunga habis. Biasanya sebelum tengah hari.`

**Papan Bengkel Rel (awal):**  
`BENGKEL REL`  
`Tambal ban, servis sepeda, rantai bunyi, hati-hati.`

**Papan Bengkel Rel (setelah Surat 2):**  
`BENGKEL REL`  
`PANGKALAN KURIR KELINDAN`  
`Kota dan kampung. Bel tiga kali kalau sudah sampai.`

**Papan Stasiun Rel Mati:**  
`STASIUN REL MATI`  
`Kereta terakhir: 1994. Peron masih dipakai untuk hal lain.`

**Papan Dapur Bawah:**  
`DAPUR BAWAH`  
`Makan dulu. Ngomong belakangan.`

**Papan Sawah Bawah:**  
`SAWAH BAWAH`  
`Air dari hulu. Jangan disumbat. Jangan digas.`

**Papan Bukit Layang:**  
`BUKIT LAYANG`  
`Angin lewat sini paling rapi. Jangan biarkan layangmu pulang sendiri.`

**Prasasti Jam Tujuh (Simpang Tujuh):**  
`MENARA JAM TUJUH`  
`Dibangun 1962. Telat tujuh menit sejak 1998. Warga tetap menyetel jam dengan menara ini, lalu menguranginya tujuh menit.`

**Papan halte Lingkar 7:**  
`LINGKAR 7`  
`Terminal Kelindan, Stasiun Rel Mati, Simpang Tujuh, Pasar Kembang Subuh, Balai Kelindan, Sawah Bawah, Terminal Kelindan.`  
`Sopir: Bang Ridwan. Bus terakhir: jam tujuh malam.`

### Benda lore yang bisa dibaca ulang di jurnal

**Buku Tamu Kelindan (tiga kutipan):**

1. `Saya mampir numpang buang air. Kembali lagi besok bawa dagangan. - 1985`
2. `Nunggu bus malam. Istri saya melahirkan di kota. Doakan. - 1997`
3. `Anak saya pertama kali jalan di lantai terminal ini. Sekarang dia kuliah di kota. Terima kasih, lantai. - 2014`

**Janji Kelindan (teks penuh):**  
`Kami yang bertanda tangan di bawah ini, warga Kota Sekarwangi dan Kampung Kelindan, sepakat bahwa tanah dan bangunan terminal utara ini dipakai bersama untuk tempat singgah, berdagang, dan bertemu. Bukan untuk dijual, bukan untuk ditutup. Barang siapa hendak memindahkannya, harus bertanya dulu pada buku tamu ini.`  
`12 Mei 1985. 38 pendiri Terminal Kelindan.`

**Peta rute Lingkar 7:**  
`LINGKAR 7`  
`Terminal Kelindan - Stasiun Rel Mati - Simpang Tujuh - Pasar Kembang Subuh - Balai Kelindan - Sawah Bawah - Terminal Kelindan.`  
`8 sopir. 2 bus. 1 jalur.`

**Poster Malam Kelindan (setelah Surat 7):**  
`MALAM KELINDAN`  
`Halaman Terminal Kelindan. Mulai sore sampai lampu kertas padam.`  
`Ada bunga, layang-layang, radio langsung, dan liwet satu kuali.`  
`Bawa kursi sendiri kalau mau duduk paling depan.`

---

## 7. Toast dan notifikasi

### Setelah surat selesai

| Pemicu | Teks toast |
|---|---|
| Surat 1 | `Surat 1 pulang: Kembang yang Telat Dibuka. Pasar Kembang Subuh ramai lagi.` |
| Surat 2 | `Surat 2 pulang: Rantai yang Bunyi di Jam Tujuh. Kurir Kelindan buka pangkalan.` |
| Surat 3 | `Surat 3 pulang: Frekuensi untuk Wening. Lagu "Kelindan" mengudara lagi.` |
| Surat 4 | `Surat 4 pulang: Dua Setengah Resep. Dapur Bawah dan Kedai Simpang masak bareng lagi.` |
| Surat 5 | `Surat 5 pulang: Ekor Layang Terakhir. Layang Kelindan siap terbang lagi.` |
| Surat 6 | `Surat 6 pulang: Peta di Balik Foto. Buku Usulan Ruang Kota Kelindan dimulai.` |
| Surat 7 | `Surat 7 pulang: Surat untuk Sopir Terakhir. Depot Utara terbuka. Malam Kelindan menanti.` |
| Kegiatan terbuka | `Kegiatan baru: {nama}. Lihat di Jurnal.` |
| Slip muncul | `Ada slip di bawah pintu pos.` |
| Surat ketujuh siap | `Surat untuk Pak Nurman sekarang bisa diantar.` |
| Tanda dukungan bertambah | `Tanda Dukungan bertambah: {n}/10.` |
| Usulan lengkap | `Sepuluh Tanda Dukungan lengkap. Usulan siap dibawa ke Malam Kelindan.` |
| Malam Kelindan siap | `Malam Kelindan siap dimulai. Temui Pak Nurman atau Bu Lurah Ningsih.` |
| Simpan otomatis | `Tersimpan.` |

### Setelah cerita warga selesai

| Cerita | Teks toast |
|---|---|
| 1 | `Tanda Dukungan 1: Ica jadi penyiar magang Kabar Terminal.` |
| 2 | `Tanda Dukungan 2: Bu Wati ikut mengelola lapak sayur terminal utara.` |
| 3 | `Tanda Dukungan 3: Stasiun Rel Mati jadi loket dan panggung kecil festival.` |
| 4 | `Tanda Dukungan 4: Bu Lurah Ningsih menandatangani surat dukungan kampung.` |
| 5 | `Tanda Dukungan 5: Gambar Nara jadi poster Malam Kelindan.` |
| 6 | `Tanda Dukungan 6: Bengkel Rel jadi pangkalan resmi Kurir Kelindan.` |
| 7 | `Tanda Dukungan 7: Kios Marni dan Ayu resmi bergabung.` |
| 8 | `Tanda Dukungan 8: Peta usulan Ruang Kota lengkap.` |
| 9 | `Tanda Dukungan 9: Rekaman suara terminal masuk siaran festival.` |
| 10 | `Tanda Dukungan 10: Meja Panjang Kelindan siap di Depot Utara.` |

### Pesan aman dan sistem

| Situasi | Teks |
|---|---|
| Simpan berhasil | `Tersimpan.` |
| Simpan otomatis | `Tersimpan otomatis.` |
| Simpan rusak | `Simpanan tidak bisa dibaca. Mulai baru tidak akan menghapus simpanan sampai kamu menekan MULAI.` |
| Belum ada simpanan | `Belum ada simpanan.` |
| Keluar tanpa simpan | `Keluar tanpa menyimpan?` |
| Tombol | `SIMPAN & KELUAR`, `KELUAR`, `BATAL` |
| Tidak bisa sekarang | `Belum waktunya.` |
| Tangan penuh | `Tanganmu penuh. Taruh dulu yang lain.` |
| Tidak ada sinyal | Tidak perlu ada pesan. Game jalan tanpa internet. |

---

## 8. Tips layar tunggu

Ditampilkan acak di layar muat. Semua ditulis dari suara warga, bukan dari suara sistem.

1. `Barang boleh telat, kabar jangan. - Mbah Mari`
2. `Bunga nggak butuh mahal. Butuh cocok. - Bu Marni`
3. `Rantai bunyi klik-klik itu tandanya jalan terus. - Rizky`
4. `Kalau semua pintu air dibuka sekaligus, pematang bisa jebol. - Bu Ruk`
5. `Layang-layang nggak dilawan anginnya. Diajak bicara. - Pak Waluyo`
6. `Liwet itu bukan lomba. Yang penting uapnya naik. - Bu Yati`
7. `Jam Tujuh telat tujuh menit. Arahnya tetap benar. - Warga Simpang Tujuh`
8. `Nggak ada surat yang salah alamat. Kadang cuma salah waktu. - Pos Kelindan`
9. `Kalau capek, duduk dulu di bangku halte. Bus terakhir masih lama. - Pak Nurman`
10. `Kopi di warungku bayar. Nasihat gratis. - Ica`

---

## 9. Layar akhir dan epilog

Teks epilog penuh ada di [01-naskah-tujuh-surat.md](01-naskah-tujuh-surat.md). Bagian ini hanya untuk elemen UI di sekitar layar akhir.

| Kunci | Teks |
|---|---|
| Judul layar akhir | `MALAM KELINDAN SELESAI` |
| Label akhir terbaik | `PENJAGA POS KELINDAN` |
| Label akhir baik | `KELUARGA UJUNG KOTA` |
| Label akhir hangat | `POS YANG MENYALA` |
| Ringkasan akhir terbaik | `Terminal utara hidup lagi. Tujuh surat sudah pulang, dan rumah itu terisi banyak orang.` |
| Ringkasan akhir baik | `Terminal utara tetap jadi ruang publik. Yang belum selesai masih punya tempat untuk dilanjutkan.` |
| Ringkasan akhir hangat | `Terminal tidak jadi dibongkar. Malamnya kecil, tapi lampu pos tetap menyala.` |
| Statistik 1 | `Surat pulang: {n}/7` |
| Statistik 2 | `Tanda Dukungan: {n}/10` |
| Statistik 3 | `Cerita warga selesai: {n}/10` |
| Tombol lanjut | `LANJUT JELAJAH` |
| Tombol ke judul | `KE JUDUL` |
| Konfirmasi ke judul | `Kembali ke judul? Kemajuanmu sudah tersimpan.` |
| Baris Mbah Mari (akhir terbaik) | `Pos ini tidak kaya. Tapi pagi-pagi selalu ada yang bilang, "titip, ya."` |
| Baris Mbah Mari (akhir baik) | `Rumah yang pintunya terbuka tidak harus langsung penuh.` |
| Baris Mbah Mari (akhir hangat) | `Pos yang sepi belum tentu pos yang gagal.` |
| Toast setelah tamat | `Malam Kelindan selesai. Pos Kelindan tetap buka.` |

**Kartu "Terima kasih sudah main" (opsional setelah kredit):**

`Pos Kelindan tetap buka.`  
`Surat boleh datang kapan saja.`  
`Terima kasih sudah mampir.`

---

## 10. Catatan panjang teks

| Jenis teks | Batas aman | Alasan |
|---|---:|---|
| Bubble dialog | 180 karakter | Muat dua sampai tiga baris di kotak dialog 480 x 270 |
| Pilihan dialog | 34 karakter | Muat dua tombol HP tanpa terpotong |
| Toast | 72 karakter | Satu baris di layar sempit |
| Judul surat di papan | 28 karakter | Muat di kartu amplop |
| Nama tempat di peta | 22 karakter | Muat di label peta mini |
| Teks surat per halaman | 300 karakter | Terbaca nyaman di panel pixel, tidak jadi tembok |
| Judul akhir | 24 karakter | Muat di banner layar akhir |

Kalau teks terpaksa lebih panjang, pecah jadi halaman baru. Jangan mengecilkan font di bawah ukuran font UI yang sudah ada.
