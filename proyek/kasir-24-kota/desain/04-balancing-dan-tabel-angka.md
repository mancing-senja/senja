# 04. Balancing dan Tabel Angka

**Status:** draf `[usulan]`, angka `[model]` dihitung `alat/model_kasir_kota.py`, **belum diukur di build dan belum diuji manusia**.
Label: `[terukur]` = dari kode build, `[usulan]` = keputusan desain, `[model]` = hasil skrip dengan asumsi waktu layanan, `[asumsi]` = angka yang wajib diverifikasi Vera.

## 1. Asumsi model waktu layanan `[asumsi]`

| Komponen | Nilai | Satuan |
|---|---:|---|
| Baca pesanan | 1,0 | detik per pelanggan |
| Pindai | 1,2 | detik per unit (klik/tap kartu atau tombol) |
| Kembalian tunai | 6,0 | detik (baca uang, hitung, ketik, Enter) |
| QRIS | 1,8 | detik |
| Transisi antar pelanggan | 1,4 | detik |
| Baris retur | +2,0 | detik per pelanggan yang membawa retur |
| Lini ekstra (>2 lini) | +0,3 | detik per lini |
| Umpan balik setelah bayar | 0,8 | detik |
| Pemain santai | 1,45x | lebih lambat dari model standar |
| Target rasio (p10) standar | >= 1,70 | sabar / waktu layanan, 10% pelanggan tersempit |
| Target rasio (p10) santai | >= 1,15 | idem untuk pemain 1,45x lebih lambat |

Rasio dihitung dari 300 undian pesanan ber-seed per shift. Bila Vera mengukur waktu nyata (misalnya pindai 0,9 detik atau 1,5 detik per unit), masukkan ke model dan jalankan ulang; sesuaikan `sabar` bila p10 turun di bawah target.

## 2. Parameter inti kasir

| Parameter | Nilai | Satuan | Rumus / kenaikan | Alasan | Yang dicek saat uji |
|---|---:|---|---|---|---|
| Upah dasar shift | 15.000 | Rupiah | tetap | Shift terburuk tetap dibayar, tidak ada rasa sia-sia | 0 tuntas -> upah 15.000 |
| Upah per pelanggan tuntas | 3.000 | Rupiah | x jumlah tuntas | Kerja sesuai hasil | Uang masuk sama dengan rincian ringkasan |
| Bonus 3 bintang | 20.000 | Rupiah | tetap | Target skill utama | Muncul hanya jika `kabur=0` dan `salah<=1` |
| Bonus 2 bintang | 8.000 | Rupiah | tetap | Penghargaan antara | Muncul hanya jika `kabur<=1` dan `tuntas>=ceil(0,75N)` |
| Bonus 1 bintang | 0 | Rupiah | tetap | Belajar tanpa hukuman uang | Tidak pernah minus |
| Tips dasar | 400 | Rupiah per pelanggan tuntas | +100 per tingkat renovasi | Menghargai ketelitian dan investasi toko | Dibayar sesuai flow sebelum transaksi |
| Pengali Alur Toko | 1,0 / 1,25 / 1,5 / 2,0 | kali | flow 0-1 / 2-3 / 4 / 5 | Alasan untuk tidak salah | Tidak pernah turun tanpa sebab yang terlihat |
| Efek salah | reset Alur ke 0; Radio Toko -> floor(flow/2) | - | - | Risiko nyata, hukuman terbatas | Radio Toko diuji di flow 1..5 |
| Denda sabar salah pindai | -2 | detik | tetap | Cukup terasa di jam sibuk | Tidak mengurangi di luar sabar aktif |
| Denda sabar salah kembalian | -5 | detik | tetap | Sama seperti build sekarang | Input kosong tidak kena denda |
| Jam Sibuk: sabar | x0,85 | kali | 3 pelanggan (4 di Shift 12) mulai pelanggan `floor(N/2)` | Satu puncak tekanan per shift | Hanya pelanggan di jendela yang kena |
| Jam Sibuk: tips | x1,5 | kali | di jendela yang sama | Hadiah untuk tetap tenang | Kalikan setelah pengali Alur dan renovasi |
| Celemek Kasir | x1,20 | kali | sabar semua mode | Upgrade pertama yang terasa | Tidak menumpuk dengan dirinya sendiri |
| Batas pendapatan pasif | 0 | - | Tidak ada shift yang berjalan sendiri | Semua uang dari tindakan pemain | - |

## 3. Tabel shift cerita `[usulan]` + hasil model `[model]`

| No | Hari | Judul kerja | Pelanggan | Sabar dasar (dtk) | Jam sibuk | Promo | QRIS | p10 standar | p10 santai | Durasi aktif (dtk) | Upah 3★ | Upah 2★ | Upah 0 tuntas |
|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 1 | Pelanggan Pertama | 6 | 50 | - | 0 | 0% | 3,79 | 2,61 | 72 | 56.200 | 40.400 | 15.000 |
| 2 | 2 | Promo Pertama | 6 | 46 | - | 1 | 0% | 3,13 | 2,16 | 77 | 56.200 | 40.400 | 15.000 |
| 3 | 4 | Uang di Layar | 7 | 46 | - | 1 | 35% | 3,13 | 2,16 | 87 | 60.000 | 44.200 | 15.000 |
| 4 | 6 | Keranjang Penuh | 8 | 44 | - | 1 | 30% | 2,37 | 1,63 | 124 | 63.800 | 48.000 | 15.000 |
| 5 | 8 | Jam Sibuk | 9 | 42 | 3 | 1 | 30% | 2,05 | 1,41 | 139 | 68.700 | 52.900 | 15.000 |
| 6 | 10 | Dua Promo | 9 | 41 | 3 | 2 | 35% | 2,04 | 1,41 | 136 | 68.700 | 52.900 | 15.000 |
| 7 | 12 | Tukar Barang | 10 | 40 | - | 2 | 30% | 2,02 | 1,39 | 158 | 71.400 | 55.600 | 15.000 |
| 8 | 14 | Hujan Sore | 10 | 39 | 3 | 2 | 45% | 1,97 | 1,36 | 150 | 72.600 | 56.800 | 15.000 |
| 9 | 16 | Pasar Ramai | 11 | 38 | 3 | 2 | 35% | 1,84 | 1,27 | 170 | 76.400 | 60.600 | 15.000 |
| 10 | 18 | Hari Gajian | 12 | 37 | 3 | 2 | 0% | 1,76 | 1,22 | 201 | 80.200 | 64.400 | 15.000 |
| 11 | 20 | Semua Datang | 12 | 37 | 3 | 2 | 40% | 1,79 | 1,23 | 184 | 80.200 | 64.400 | 15.000 |
| 12 | 21 | Malam Puncak | 14 | 37 | 4 | 2 | 40% | 1,76 | 1,21 | 227 | 88.200 | 72.400 | 15.000 |

Catatan:
- Upah 3★ = semua tuntas, tanpa salah, tips Alur penuh, tanpa renovasi. Upah 2★ = contoh 1 pelanggan kabur dan sisanya tuntas tanpa salah. Upah 0 tuntas = batas bawah.
- Durasi aktif = median waktu layanan + umpan balik dari model, belum termasuk briefing, dialog, dan ringkasan (tambah sekitar 20-40 detik). Shift 10 lebih lama dari Shift 11 karena semua tunai.
- Semua shift memenuhi target p10 standar >= 1,70 dan santai >= 1,15. Tidak ada peringatan model.
- Retur ada di Shift 7, 9, 11, dan 12 (1 pelanggan per shift tersebut). Jam Sibuk ada di Shift 5, 6, 8, 9, 10, 11 (3 pelanggan) dan Shift 12 (4 pelanggan).
- Total 12 shift = 114 pelanggan. Total upah 3★ sempurna = **Rp842.600**; 2★ semua = **Rp653.000**; 0 tuntas semua = Rp180.000.

## 4. Tabel shift harian `[usulan]` + hasil model `[model]`

| Hari | Modifier | Pelanggan | Sabar (dtk) | QRIS | Promo | p10 standar | p10 santai | Durasi aktif (dtk) | Upah 3★ | Upah 2★ | Upah 0 tuntas |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 3, 13 | Hujan | 6 | 38 | 35% | 1 | 2,04 | 1,41 | 91 | 56.200 | 40.400 | 15.000 |
| 5, 15 | Hari Pasar | 7 | 44 | 25% | 1 | 2,07 | 1,42 | 119 | 60.000 | 44.200 | 15.000 |
| 7, 17 | Promo Ganda | 7 | 40 | 35% | 2 | 2,15 | 1,48 | 107 | 60.000 | 44.200 | 15.000 |
| 9, 19 | Hari Gajian | 6 | 42 | 10% | 1 | 2,12 | 1,46 | 100 | 56.200 | 40.400 | 15.000 |
| 11 | Akhir Pekan | 7 | 38 | 65% | 2 | 2,11 | 1,46 | 97 | 60.000 | 44.200 | 15.000 |

- Total 9 Shift Harian 3★ sempurna = **Rp524.800**; 2★ semua = **Rp382.600**.
- Renovasi 3 menambah 1 pelanggan per Shift Harian.
- Modifier hanya mengubah komposisi pesanan, peluang QRIS, sabar, dan jumlah pelanggan. **Tidak** mengubah pengali tips langsung, supaya rumus upah tetap mudah dijelaskan.

## 5. Upgrade, renovasi, bahan, dan hadiah

| Barang | Harga (Rp) | Efek | Syarat | Yang dicek saat uji |
|---|---:|---|---|---|
| Celemek Kasir | 120.000 | Sabar x1,20 di semua mode | Hari 2 | Shift 12 sabar 37 -> 44,4 dtk |
| Sepeda Ontel | 180.000 | Kecepatan jalan x1,60 (waktu tempuh x0,625) | Hari 2 | Rute 35 dtk -> 22 dtk; animasi naik sepeda |
| Radio Toko | 200.000 | Salah: flow -> floor(flow/2), bukan 0 | Hari 4 | Uji flow 0..5; tips mengikuti flow baru |
| Renovasi 1: Lampu & Cat | 250.000 | Tips dasar 400 -> 500; toko lebih terang | Hari 3 | Tampilan dan angka tips berubah |
| Renovasi 2: Rak & Etalase | 400.000 | Tips dasar 500 -> 600; etalase menu 4 -> 6 porsi | Renovasi 1 | Kapasitas etalase dan tips |
| Renovasi 3: Neon Berkah 24 | 600.000 | Tips dasar 600 -> 700; +1 pelanggan tiap Shift Harian | Renovasi 2 | Jumlah pelanggan naik 1, neon tampil |
| Total upgrade | 500.000 | - | - | - |
| Total renovasi | 1.250.000 | - | - | - |

**Bahan di Pasar Pagi (06.00-10.00):** kopi Rp2.800, roti Rp3.200, teh Rp4.000, mie Rp3.000. Di Toko harga retail (kopi Rp3.500, roti Rp4.000, teh Rp5.000, mie Rp3.500).

**Hadiah:** memakai 13 barang toko dengan harga retail Rp2.000-Rp12.000 (rata-rata hitungan model Rp6.500). Masakan: suka (+2) untuk semua warga, favorit (+3) untuk 3-4 warga pilihan Tinta. Ikan: favorit untuk 1-2 warga pilihan Tinta.

## 6. Tabel kegiatan sampingan

| Kegiatan | Batas | Hadiah utama | Hadiah tambahan | Waktu khas | Pendapatan maks wajar per hari | Yang dicek |
|---|---|---|---:|---:|---:|---|
| Antar Pesanan | 2 per hari | Rp6.000 per paket | +Rp3.000 bila <= 90 dtk; +1 poin hati | 60-100 dtk | Rp18.000 | Bonus hanya sekali per paket, timer tidak menggagalkan |
| Papan Warga | 2 per hari | Rp5.000-Rp8.000 per tugas | +1 poin hati ke pemberi | 30-60 dtk | Rp16.000 | Tugas tidak bisa diulang di hari yang sama |
| Dapur Toko | Etalase 4 porsi (6 dengan R2) | Bonus Rp4.000 per porsi Menu Spesial yang terjual | 2 porsi bila 2 tahap kena; masakan untuk hadiah | 6-8 dtk per masak | Rp8.000-12.000 | Stok berkurang saat terjual; tidak bisa masak saat etalase penuh |
| Mancing Santai | Tanpa batas | Rata-rata Rp3.089 per tangkapan | Jumbo 8% x1,5; Buku Ikan; hadiah | 14 dtk per tangkapan | Sekitar Rp13.200 per menit aktif (Rp7.900 per jam game) | Hook 0,9 dtk; zona merah menurunkan progres; jual hanya di Pasar Ikan |
| Kartu Pos | 12 sekali seumur simpanan | Rp5.000 per kartu | 1 entri Jurnal | 5 dtk | Total Rp60.000 | Tidak bisa diambil dua kali |
| Lembur milestone | 3 sekali seumur simpanan | Rp25.000 / Rp50.000 / Rp100.000 | Rekor skor dan gelombang | - | Total Rp175.000 | Tidak dibayar ulang setelah diklaim |

- Batas atas teoretis sampingan per hari: 18.000 + 16.000 + 12.000 = Rp46.000. Angka model memakai Rp39.000 (dua porsi menu dan dua tugas rata-rata Rp6.500).
- Mancing tidak dibatasi per hari, tetapi perolehan per menit aktif (Rp13.200) di bawah kasir (Rp20.600-Rp34.700 per menit aktif, tergantung panjang shift). Ini disengaja: kasir adalah mesin ekonomi utama.
- Tidak ada kegiatan sampingan yang memberi bintang cerita. Bintang hanya dari 12 shift cerita.

## 7. Tabel resep dan ikan

| Resep | Bahan | Harga bahan pasar (Rp) | Harga jual (Rp) | Bonus dapur per porsi (Rp) | Buka |
|---|---|---:|---:|---:|---|
| Kopi Tubruk Panas | kopi | 2.800 | 7.000 | 4.000 | Hari 1 |
| Roti Bakar Cokelat | roti | 3.200 | 9.000 | 4.000 | Setelah Shift 1 |
| Es Teh Jumbo | teh | 4.000 | 8.000 | 4.000 | Babak 2 pemilik toko |

| Ikan | Peluang | Harga (Rp) | Harga Jumbo x1,5 (Rp) | Catatan |
|---|---:|---:|---:|---|
| Teri Sungai | 40% | 1.500 | 2.250 | Paling sering, pengisi seri |
| Mas Sungai | 30% | 2.500 | 3.750 | - |
| Lele Kampung | 18% | 4.000 | 6.000 | - |
| Gurame | 9% | 6.000 | 9.000 | Bisa jadi hadiah favorit warga tertentu |
| Gabus | 3% | 12.000 | 18.000 | Tangkapan langka, pamer di Buku Ikan |

Rata-rata nilai tangkapan termasuk peluang Jumbo 8%: **Rp3.089**. Satu siklus 14 detik -> Rp13.238 per menit aktif. Satu jam game (36 detik nyata) menghasilkan sekitar Rp7.943.

## 8. Relasi, hadiah, dan akhir cerita

| Parameter | Nilai | Satuan | Aturan |
|---|---:|---|---|
| Warga inti | 12 (6 kota, 6 pinggiran) | orang | Masing-masing 4 babak + Sahabat |
| Poin per hati | 5 | poin | 0-25 poin = 0-5 hati |
| Ngobrol pertama | +1 | poin | Sekali per warga per hari |
| Hadiah favorit / suka / biasa | +3 / +2 / +1 | poin | Maks 1 hadiah per warga per hari |
| Antar pesanan ke warga | +1 | poin | Maks 1 per warga per hari |
| Tugas babak | +2 | poin | Saat babak selesai |
| Gerbang babak 1 / 2 / 3 / 4 | Hari 1 / 5 / 10 / 15 + hati 1 / 2 / 3 / 4 | - | Syarat harus terpenuhi semua |
| Sahabat | 25 poin | - | Baris epilog tambahan, bukan syarat akhir |
| Warga tuntas | babak 4 selesai | orang | Dihitung untuk akhir cerita |
| Biaya hadiah sampai hati 4 | sekitar 32.500 | Rupiah | 5 hari x hadiah favorit Rp6.500 (model) |
| Biaya sampai Sahabat | sekitar 45.500 | Rupiah | 7 hari x Rp6.500 (model) |

Kecepatan relasi model (ngobrol + hadiah favorit tiap hari): hari 1 = 4 poin (hati 0), hari 2 = 8 (hati 1), hari 3 = 12 (hati 2), hari 4 = 16 (hati 3), hari 5 = 20 (hati 4), hari 6 = 24 (hati 4), hari 7 = 25 (hati 5).

| Akhir | Syarat | Batas uji untuk Vera |
|---|---|---|
| Jembatan Dua Dunia | bintang >= 30 DAN hati >= 36 DAN warga tuntas >= 8 | Lulus tepat di (30, 36, 8); gagal jika salah satu kurang 1 meski dua lainnya maksimal |
| Toko yang Menjadi Rumah | bintang >= 22 DAN (hati >= 20 ATAU warga tuntas >= 4) | Lulus di (22, 20, 0) dan (22, 0, 4); gagal di (21, 60, 12) |
| Lampu yang Tetap Menyala | selain di atas | (0, 0, 0) tetap mendapat akhir ini |

## 9. Kurva Mode Lembur `[model]`

| Gelombang | Sabar (dtk) | Sabar + Celemek | Perkiraan waktu/pelanggan (dtk) | Rasio standar | Rasio + Celemek | Modifier | Skor gelombang sempurna | Skor kumulatif sempurna | Skor akhir + 3 nyawa |
|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|
| 1 | 36,0 | 43,2 | 11 | 3,27 | 3,93 | - | 750 | 750 | 1.350 |
| 3 | 33,8 | 40,6 | 12 | 2,82 | 3,38 | Hujan | 1.750 | 3.750 | 4.350 |
| 5 | 31,7 | 38,0 | 12 | 2,64 | 3,17 | - | 2.750 | 8.750 | 9.350 |
| 6 | 30,6 | 36,7 | 13 | 2,35 | 2,82 | Gajian | 3.250 | 12.000 | 12.600 |
| 8 | 28,4 | 34,1 | 13 | 2,19 | 2,63 | - | 4.250 | 20.000 | 20.600 |
| 10 | 26,3 | 31,5 | 14 | 1,88 | 2,25 | - | 5.250 | 30.000 | 30.600 |
| 12 | 24,1 | 28,9 | 14 | 1,72 | 2,07 | Hujan | 6.250 | 42.000 | 42.600 |
| 15 | 20,9 | 25,1 | 14 | 1,49 | 1,79 | Gajian | 7.750 | 63.750 | 64.350 |
| 18 | 19,8 | 23,8 | 14 | 1,41 | 1,70 | Akhir Pekan | 9.250 | 90.000 | 90.600 |

- Sabar = `36 x max(0,55, 1 - 0,03 x (w - 1))`. Batas bawah 19,8 dtk tercapai di gelombang 16.
- Skor gelombang sempurna = 5 x (100 x w) + 5 x 50. Skor akhir = kumulatif + 200 x 3 nyawa.
- Target desain: pemain standar baru habis di sekitar gelombang 10-14 tanpa Celemek, dan 13-17 dengan Celemek; pemain terampil bisa menembus 18+. Ini **target untuk playtest**, bukan janji.
- Milestone 5, 10, 15 masing-masing Rp25.000, Rp50.000, Rp100.000, sekali per simpanan.

## 10. Ringkasan ekonomi dan tiga profil `[model]`

| Pos | Nilai (Rp) | Keterangan |
|---|---:|---|
| 12 shift cerita 3★ sempurna | 842.600 | Semua tanpa salah, tanpa renovasi |
| 12 shift cerita 2★ | 653.000 | 1 kabur per shift, sisanya tuntas |
| 12 shift cerita 0 tuntas | 180.000 | Batas bawah |
| 9 Shift Harian 3★ | 524.800 | Semua hari bebas dikerjakan sempurna |
| 9 Shift Harian 2★ | 382.600 | 1 kabur per shift |
| Sampingan maks model | 39.000 per hari | 2 antar cepat, 2 tugas, 2 porsi menu |
| Kartu Pos | 60.000 | 12 x Rp5.000, sekali |
| Milestone Lembur | 175.000 | 25.000 + 50.000 + 100.000, sekali |
| Total upgrade | 500.000 | Celemek, Sepeda, Radio |
| Total renovasi | 1.250.000 | 250.000 + 400.000 + 600.000 |
| Hadiah 12 warga sampai hati 4 | 390.000 | 12 x 5 x Rp6.500 |
| Hadiah 12 warga sampai Sahabat | 546.000 | 12 x 7 x Rp6.500 |
| Bahan masak 2 kali sehari 21 hari | 147.000 | 42 x Rp3.500 |

| Profil | Bintang cerita | Hati | Warga tuntas | Penghasilan model | Rencana belanja | Total belanja | Sisa | Akhir |
|---|---:|---:|---:|---:|---|---:|---:|---|
| **Santai** | 24 (semua 2★) | 48 | 12 | 653.000 | Tanpa upgrade; 12 warga sampai hati 4 | 390.000 | 263.000 | Toko yang Menjadi Rumah |
| **Standar** | 32 (8 shift 3★, 4 shift 2★) | 44 | 8 | 1.375.800 | Celemek, Sepeda, Renovasi 1, 8 warga tuntas + 4 warga 3 hati | 914.000 | 461.800 | Jembatan Dua Dunia |
| **Rajin** | 36 | 48 | 12 | 2.187.400 | Semua upgrade, semua renovasi, 12 warga 4 hati, 6 warga Sahabat, bahan 2/hari | 2.365.000 | -177.600 | Jembatan Dua Dunia (harus memilih) |

**Cara membaca profil:**
- Profil Santai sengaja tidak mendapat akhir terbaik karena bintang 24 < 30 meski semua warga dimaksimalkan. Ini menjaga agar sisi kasir tetap dihargai, bukan hanya sisi sosial.
- Profil Standar mencapai akhir terbaik dengan kerja cukup di kedua sisi dan masih punya sisa untuk hadiah tambahan.
- Profil Rajin bahkan tidak bisa membeli semua renovasi sekaligus memaksimalkan semua warga ke Sahabat. Renovasi 3 (Rp600.000) adalah barang kemewahan akhir, bukan syarat akhir cerita.
- Semua angka adalah model. Bila playtest menunjukkan pemain kekurangan uang untuk membeli Celemek sebelum Shift 5, turunkan harga Celemek ke Rp100.000 atau naikkan upah dasar ke Rp17.500; jangan menaikkan hadiah sampingan agar kasir tetap juara.

## 11. Kriteria lulus desain (diuji Vera dan playtest Sari)

**Logika (wajib lulus otomatis):**
1. Aturan bintang: uji ambang `N=6, 7, 8, 9, 10, 11, 12, 14`; `kabur=0/1/2`; `salah=0/1/2`.
2. Rumus upah dan tips: cocokkan dengan kalkulator untuk minimal 6 kasus (3★ penuh, 2★, 1★, uang pas, QRIS, retur).
3. Alur Toko: naik maks 5, reset saat salah/kabur, Radio Toko membelah flow.
4. Jam Sibuk: hanya pelanggan di jendela yang kena sabar x0,85 dan tips x1,5.
5. Retur: total akhir > 0, kembalian dihitung dari total setelah retur, tidak bisa bayar sebelum baris retur dan barang selesai.
6. Menu Spesial: jumlah pelanggan menu = `min(stok, floor(N/4))`, stok berkurang tepat sebanyak porsi terjual, bonus dapur masuk ringkasan.
7. Mode Lembur: sabar gelombang 1, 10, 15, 16 sesuai tabel; nyawa hanya berkurang saat kabur; skor sesuai rumus; milestone hanya dibayar sekali; keluar di tengah run menyimpan rekor.
8. Relasi: poin ngobrol/hadiah/antar dibatasi per hari; gerbang babak menolak bila hati atau hari kurang; akhir cerita diuji di semua batas (lihat tabel bagian 8).
9. Kegiatan: batas 2 antar dan 2 tugas per hari; masak ditolak saat etalase penuh; Kartu Pos dan milestone tidak bisa diklaim dua kali.
10. Simpan-muat: state baru (flow, bintang terbaik, klaim milestone, kartu pos, renovasi, etalase, jadwal, bendera babak) bertahan setelah muat ulang; simpanan rusak ditolak aman.

**Rasa main (target playtest, belum diuji):**
1. Aksi inti pertama (pindai atau bayar) terjadi <= 30 detik setelah Mulai Baru.
2. >= 70% penguji menyelesaikan Shift 1 dalam <= 2,5 menit dan mendapat minimal 2 bintang.
3. >= 70% penguji mencapai Shift 5 (Jam Sibuk pertama) dalam <= 20 menit dan bisa menyebut apa yang membuat mereka kehilangan bintang.
4. Setelah main 3 shift, >= 60% penguji mencoba mengulang minimal 1 shift untuk mengejar 3 bintang atau mencoba Mode Lembur lebih dari sekali dalam sesi pertama.
5. Porsi waktu di meja kasir >= 50% dari total waktu sesi 30 menit pertama. Kegiatan lain terasa sebagai jeda, bukan pengganti.
6. Tidak ada penguji yang berhenti karena bingung harus pergi ke mana; penanda tugas di peta dan Jurnal dipahami tanpa bantuan.

## 12. Risiko keseimbangan dan cadangan

| Risiko | Tanda | Cadangan |
|---|---|---|
| Sabar terlalu ketat di HP | p10 santai nyata < 1,15 atau penguji sering kabur di Shift 4-5 | Naikkan sabar Shift 4-12 +3 dtk, atau turunkan Rush x0,88. Jangan kurangi jumlah pelanggan dulu. |
| Jam Sibuk terasa tidak adil | penguji kehilangan 2+ pelanggan tepat di jendela yang sama | Persempit jendela jadi 2 pelanggan, atau Rush sabar x0,88. |
| Tips terlalu dominan | tips > 40% upah di shift panjang | Turunkan tips dasar 400 -> 350 atau pengali puncak 2,0 -> 1,8. |
| Ekonomi terlalu longgar | pemain membeli semua renovasi sebelum Hari 14 | Naikkan harga Renovasi 2/3 atau turunkan upah per tuntas ke Rp2.500. |
| Ekonomi terlalu ketat | pemain tidak bisa membeli Celemek sebelum Hari 8 | Turunkan harga Celemek ke Rp100.000 atau naikkan upah dasar Rp17.500. |
| Kegiatan sampingan menelan kasir | waktu kasir < 50% sesi | Kurangi upah antar/tugas Rp2.000 atau turunkan peluang ikan langka. |
| Mancing lebih untung dari kasir | Rp per menit memancing > Rp per menit kasir | Turunkan harga Gabus/Gurame atau perpanjang siklus jadi 16 dtk. |
| Teks cerita terlalu banyak | pemain melewati dialog | Pecah babak jadi 2-4 kotak dialog pendek; jangan pernah lebih dari 5 kotak tanpa aksi pemain. |
