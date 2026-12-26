# 03. FAQ Pemain

**Status:** Draf untuk halaman rilis 1.0. Jawaban yang ditandai `[MENUNGGU ...]` wajib disesuaikan setelah R1, R2, atau keputusan pemilik.
**Nada:** santai, jujur, tanpa janji berlebihan. Sapa pemain dengan "kamu".

---

## Pertanyaan umum

### Senja itu game apa?

Senja adalah game mancing pixel santai yang langsung bisa dimainkan di browser. Kamu memancing di satu danau yang punya empat suasana berbeda, memenuhi permintaan warga, merawat kebun bersama, dan mengumpulkan ikan serta catatan sejarah. Bisa main sendiri atau bareng teman di satu room.

### Harus unduh atau bayar?

Tidak perlu unduh. Buka tautannya di browser dan main. `[MENUNGGU KEPUTUSAN PEMILIK: tulis "Gratis dimainkan di browser" atau harga final di sini.]` Tidak ada pembelian di dalam game pada versi 1.0.

### Platform apa saja yang didukung?

Untuk 1.0, targetnya browser desktop (Chromium, Firefox, Safari) dan HP Android dalam mode lanskap. `[MENUNGGU R2: sesuaikan daftar browser setelah smoke Firefox dan Safari selesai.]` Di iPhone dan iPad belum diuji resmi, jadi belum bisa dijanjikan. `[MENUNGGU UJI PERANGKAT: tambahkan catatan iPhone setelah ada hasil.]`

### Perlu akun atau daftar?

Tidak perlu daftar akun untuk mulai main. Kamu cukup mengisi nama dan memilih tampilan karakter. Untuk main bareng, buka tautan room yang sama dengan temanmu.

### Berapa orang yang bisa main bareng?

Satu room bisa menampung sampai 8 pemain. Semua pemain di room yang sama melihat jam, cuaca, kebun, dan papan komunitas yang sama.

### Bisa main sendiri?

Bisa. Mode solo tetap berjalan penuh tanpa teman. Kalau server room sedang mati atau kamu membuka game tanpa room, memancing, berkebun, pesanan, dan jurnal tetap bisa dimainkan. Progres solo tersimpan di browser perangkatmu.

### Gimana cara main bareng teman?

Buka game, lalu bagikan tautan room yang sedang kamu buka ke teman. Kode room ada di bagian akhir alamat setelah tanda `#`. Teman yang membuka tautan lengkap akan masuk ke room yang sama. Kalau room penuh (8 orang), buat room baru.

### Apa yang terjadi kalau koneksi terputus?

Di mode solo, permainan tetap jalan dan progres tersimpan di browser. Di mode room, kamu mungkin terputus dari pemain lain; muat ulang halaman untuk mencoba masuk lagi. `[MENUNGGU KEPUTUSAN KEP-S-007: tambahkan penjelasan jujur soal progres room saat server restart.]`

### Apakah bisa dimainkan tanpa internet?

Setelah halaman selesai dimuat, mode solo tetap jalan walau server room tidak bisa dihubungi. Membuka ulang halaman tetap butuh koneksi ke server web. Uji offline penuh 10 menit masih dilakukan sebelum rilis. `[MENUNGGU R2: perbarui kalau ada dukungan offline penuh.]`

---

## Gameplay

### Apa yang bisa dilakukan selain memancing?

Kamu bisa berkebun bersama di petak milik room, memenuhi tiga Pesanan Warga setiap hari, membaca catatan sejarah yang tersebar di dunia, mengobrol dengan 23 warga, menjelajah empat area utama dan dua kampung, serta mengejar 23 tonggak koleksi. `[SETELAH MERGE: tambahkan Pemulihan Lembah dan Malam Lampion.]`

### Ada combat, PvP, atau bisa mencuri hasil kebun?

Tidak ada. Senja tidak punya combat, tidak ada PvP, dan hasil kebun tidak bisa dicuri. Tidak ada bar energi, tidak ada hukuman karena tidak login beberapa hari.

### Berapa lama satu hari di Senja?

Satu hari di game berlangsung sekitar 20 menit. Satu musim tujuh hari, dan ada empat musim. Jadi satu tahun di game sekitar 9 jam 20 menit kalau dimainkan terus tanpa berhenti.

### Berapa banyak ikan dan apa saja yang bisa dikumpulkan?

Ada 80 ikan dan 6 barang temuan, total 86 entri. Ikan punya 6 tingkat kualitas: Biasa, Bagus, Langka, Epik, Legendaris, dan Mitos. Semuanya tercatat di jurnal. Ikan muncul berdasarkan waktu, tempat, umpan, cuaca, dan musim, jadi tidak semua bisa ditangkap di satu titik.

### Kenapa banyak tombol saat memancing?

Kamu tetap bisa memancing dengan tombol utama: lempar, tunggu gigitan, tarik, lalu tahan untuk menggulung. Tombol lain bersifat pilihan untuk memperdalam permainan:
- `F` mengubah kekencangan drag.
- `T` mengubah gerakan joran.
- `Y` mengubah ukuran kail.
- `R` mengganti jenis umpan.
- `Space` menahan dan melepas tekanan; melepas sebentar setelah mengangkat joran membantu memulihkan senar.

Kalau bingung, buka bantuan di dalam game dengan tombol `H`. Untuk pemain baru, ada Panduan Hari Pertama enam langkah.

### Alat pancingku cepat rusak. Itu normal?

Joran, senar, dan kail punya batas kekuatan dan kondisi. Kalau dipakai melawan ikan yang terlalu berat tanpa mengatur drag, alat bisa rusak. Ada peringatan sebelum rusak, dan alat bisa diservis di kios pancing. `[MENUNGGU BUG-003: pastikan pengalaman pemain baru di Dermaga Tua sudah diperbaiki sebelum rilis.]`

### Apakah ada AI di warga?

Warga punya watak, suasana hati, dan ingatan yang disimpan di game. Percakapan sehari-hari memakai bank kalimat lokal yang selalu tersedia tanpa internet. Di server yang mengaktifkan layanan AI, sebagian percakapan bisa memakai bantuan AI. `[JANGAN JUAL AI SEBAGAI FITUR UTAMA; sesuaikan kalimat ini dengan keputusan Pixel soal /api/npc-talk di deployment final.]`

### Berapa lama mainnya sampai selesai?

Belum ada ambang "tamat" resmi. Target desain: tujuan utama sekitar 10 sampai 14 sesi 20 menit, koleksi lengkap sekitar 12 sampai 18 jam. Angka ini masih target dan belum diuji ke pemain.

---

## Perangkat, simpan, dan bahasa

### Di HP, layarnya kecil atau tidak bisa diputar. Kenapa?

Senja dirancang untuk dimainkan dalam mode lanskap. Kalau HP dibuka dalam posisi tegak, game akan meminta kamu memutar layar lebih dulu. Kontrol sentuh muncul otomatis: D-pad untuk jalan, tombol **AKSI**, **LEMPAR**, **PETA**, **JURNAL**, **?**, dan **MENU** untuk tombol lainnya.

### Apakah progres tersimpan?

Progres solo seperti koin, tangkapan, jurnal, bibit, hasil panen, dan isi keranjang disimpan di browser perangkatmu. Jangan hapus data situs atau data browser kalau tidak ingin kehilangan progres. `[SETELAH MERGE feat/dunia-simpan: tambahkan bahwa hari, jam, cuaca, dan petak solo juga tersimpan.]`

Kalau kamu bermain di room, profil room mengikuti server. `[MENUNGGU KEPUTUSAN KEP-S-007: tulis batas penyimpanan room secara jujur.]`

### Kenapa progres hilang setelah ganti perangkat atau browser?

Karena simpanan solo tersimpan di browser perangkat, bukan di akun cloud. Pindah perangkat atau browser akan mulai dari data baru. `[JANGAN JANJIKAN SINKRON LINTAS PERANGKAT; fitur itu belum ada di 1.0.]`

### Bahasa apa saja yang tersedia?

Versi 1.0 berbahasa Indonesia. Struktur teks sudah disiapkan untuk terjemahan, tetapi belum ada pilihan bahasa lain di dalam game.

### Apakah game ini aksesibel?

Belum sepenuhnya. Game berjalan di atas canvas sehingga pembaca layar belum bisa membaca semua isi layar, dan beberapa tombol sentuh sekunder masih kecil. Ini masih diperbaiki. `[MENUNGGU AUDIT R2: perbarui daftar fitur aksesibilitas yang benar-benar tersedia sebelum ditulis.]`

---

## Masalah dan laporan

### Saya menemukan bug. Lapor ke mana?

`[ISI TAUTAN KANAL LAPORAN BUG SETELAH DIBUAT, misal formulir atau halaman masalah di repositori publik.]` Sertakan perangkat, browser, langkah yang membuat bug muncul, dan tangkapan layar bila bisa. Kalau bug menyangkut progres yang hilang, tulis juga kapan kejadiannya.

### Kenapa tampilan atau suara di perangkat saya berbeda?

Karena perangkat, browser, dan pengaturan volume berbeda. `[SETELAH UJI PERANGKAT: tambahkan daftar perangkat dan browser yang sudah diuji resmi.]`

### Kapan rilis 1.0 dan apa rencana setelahnya?

Belum ada tanggal rilis resmi. `[ISI TANGGAL SETELAH DIPUTUSKAN.]` Setelah 1.0, rencana yang masih dibahas di desain antara lain distrik kelima, ruang eksplorasi tambahan, dan papan sorotan musim. Itu rencana, belum janji rilis.

### Apakah ada iklan?

Tidak ada iklan di dalam game pada versi 1.0.

---

## Catatan editor untuk halaman publik

- Hapus semua tanda `[...]` sebelum publikasi.
- Jangan menulis "semua browser", "semua HP", "60 fps", "sudah aksesibel", atau "progres permanen di room" sebelum ada bukti.
- Setelah R1 merge, perbarui angka: 10 perairan, 6 tanaman, 5 joran, 28 catatan, Pemulihan Lembah, Malam Lampion.
- Setelah keputusan pemilik, isi harga, tanggal, tautan laporan bug, dan kanal resmi.
- Panjang jawaban di halaman publik sebaiknya dipotong menjadi 2 sampai 4 baris per pertanyaan; versi ini bisa diturunkan otomatis.
