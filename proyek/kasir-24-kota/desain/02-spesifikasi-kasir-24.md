# 02. Spesifikasi Meja Kasir 2.0: Greget dari Build Pertama, Ditambah Kedalaman

**Status:** draf `[usulan]` · **Untuk:** Pixel (perakit), Rupa (UI), Nada (audio), Vera (uji)
**Prinsip:** semua yang sudah dikenal dari build pertama dipertahankan. Yang ditambah hanya lapisan yang membuat pemain ingin mengulang dan mengejar bintang.

## 1. Loop inti satu pelanggan (target 18-30 detik)

| Langkah | Yang pemain lihat | Yang pemain lakukan | Umpan balik |
|---|---|---|---|
| 1. Baca pesanan | Pelanggan masuk, gelembung pesanan berisi kartu barang x jumlah. Barang promo bertanda kuning. Baris retur bertanda merah dan minus. | Membaca cepat | Bel pintu, sapaan singkat (1 baris) |
| 2. Pindai | Meja kasir: 13 kartu barang (atau 14-16 bila ada Menu Spesial), struk kosong, total berjalan | Klik/tap kartu atau tombol angka, ulangi sesuai jumlah | Bip scan makin tinggi nadanya tiap unit, harga terbang ke struk, total naik |
| 3. Bayar | Kartu pembayaran: Tunai (uang diterima besar) atau QRIS | Tunai: hitung `dibayar - total`, ketik, Enter. QRIS: tekan Pembayaran Diterima / Enter | Tunai benar: kas masuk, koin berjatuhan, pelanggan senyum. Salah: "Kurang Rp1.000" / "Lebih Rp500", sabar turun, kolom kosong. |
| 4. Kombo & lanjut | Meter Alur Toko (5 pip), tips mengambang, antrean pelanggan berikutnya | Otomatis | Flow naik, pita "ALUR x1,5" menyala, pelanggan berikutnya masuk |

**Definisi state:** `briefing` -> `scan` -> (`tunai` | `qris`) -> `umpan_balik` -> pelanggan berikutnya -> `ringkasan`. Pemain tidak pernah bisa masuk ke state bayar sebelum semua unit barang non-retur dipindai; tombol QRIS/Enter sebelum lengkap hanya memunculkan petunjuk "Masih ada N barang", bukan kesalahan.

## 2. Pesanan, barang, dan promo

- **Barang dasar:** 13 SKU yang sudah ada (Kopi Tubruk Rp3.500 sampai Baterai AA Rp12.000). Nama, harga, dan ikon dipertahankan.
- **Ukuran pesanan:** 1-4 lini (kecuali shift harian Hari Pasar: 2-5 lini), 1-3 unit per lini. Total satu pelanggan tunai dibatasi maksimal Rp95.000 agar selalu bisa dibayar dengan satu lembar Rp100.000.
- **Barang promo:** 1 barang mulai Shift 2, 2 barang mulai Shift 6 dan seterusnya. Harga promo menggantikan harga satuan, ditandai badge `PROMO` dan harga normal dicoret. Daftar promo: Teh Melati Rp4.000, Keripik Singkong Rp6.000, Cokelat Batang Rp8.000, Kopi Kaleng Rp7.000, Roti Cokelat Rp3.000, Biskuit Cokelat Rp6.500. Promo ditentukan per shift oleh data cerita atau rotasi harian, bukan acak saat pelanggan masuk.
- **Uang tunai:** `dibayar` adalah lembar Rp10.000, Rp20.000, Rp50.000, atau Rp100.000, selalu >= total. Peluang "uang pas" 15% hanya bila total kelipatan Rp5.000 dan `dibayar = total`; saat uang pas, jawaban kosong atau `0` dianggap benar.
- **QRIS:** aktif mulai Shift 3. Semua barang selesai dipindai, lalu satu konfirmasi. QRIS tidak bisa salah nominal, tetapi tetap memakan waktu dan memutus ritme membaca uang.
- **Aturan barang salah:** memindai barang yang tidak ada di pesanan atau melebihi jumlah pesanan tidak menambah struk. Sabar berkurang 2 detik, `salah +1`, Alur Toko reset (atau separuh bila punya Radio Toko), bunyi error pendek.

## 3. Kesabaran, kesalahan, dan pelanggan kabur

- **Sabar** mulai dari angka `sabar` shift (lihat tabel di dokumen 04), dikali 1,20 bila punya Celemek Kasir, dikali 0,85 untuk pelanggan di jendela Jam Sibuk, dikali modifier kesabaran shift harian.
- **Sabar berjalan** selama state `scan`, `tunai`, `qris`, dan `umpan_balik` milik pelanggan aktif saja. Sabar berhenti saat jeda, dialog, panel, atau jendela browser tidak aktif. Antrean pelanggan berikutnya belum dihitung sabarnya (tidak ada timer ganda).
- **Salah pindai:** sabar -2 dtk, `salah +1`, Alur reset/separuh.
- **Salah kembalian** (angka dikirim dan tidak sama dengan `dibayar - total`): sabar -5 dtk, `salah +1`, Alur reset/separuh, kolom dikosongkan, pesan menyebut kurang atau lebihnya dalam Rupiah. Input kosong atau bukan angka ditolak tanpa hukuman.
- **Pelanggan kabur:** saat sabar <= 0, pelanggan pergi, `kabur +1`, Alur Toko reset ke 0, tidak ada upah untuk pelanggan itu, dan di Mode Lembur nyawa berkurang 1.
- **Batas aman:** sabar tidak bisa negatif; setelah kabur, pelanggan berikutnya langsung masuk setelah jeda 0,8 detik.

## 4. Jam Sibuk

- **Kapan:** shift cerita bernomor 5, 6, 8, 9, 10, 11, dan 12 punya `rush` 3 pelanggan; Shift 12 punya `rush` 4 pelanggan. Jendela dimulai pada pelanggan ke-`floor(N/2)` (contoh N=9: pelanggan 4-6; N=14: pelanggan 7-10).
- **Efek:** sabar pelanggan di jendela x0,85 dan tips di jendela x1,5. Pelanggan sebelum dan sesudah jendela mengikuti aturan normal.
- **Kenapa ada:** satu momen puncak di tengah shift lebih seru daripada tekanan datar dari awal sampai akhir. Pemain belajar menyiapkan ritme: pelanggan sebelum jam sibuk jangan sampai menumpuk kesalahan.
- **Umpan balik:** pita `JAM SIBUK!` masuk dari kanan, lampu toko lebih terang, musik menambah lapisan drum, pelanggan mengantre dua bayangan di belakang pelanggan aktif. Tidak ada tombol baru.

## 5. Alur Toko (kombo) dan tips

- **Naik:** setiap transaksi tuntas tanpa salah pada pelanggan itu menaikkan `flow` 1, maksimal 5.
- **Turun:** salah pindai atau salah kembalian membuat `flow = 0` (dengan Radio Toko: `flow = floor(flow / 2)`). Pelanggan kabur membuat `flow = 0`.
- **Tingkat tips:** flow 0-1 = x1,0; flow 2-3 = x1,25; flow 4 = x1,5; flow 5 = x2,0.
- **Nilai tips per pelanggan tuntas:** `(400 + 100 x tingkat renovasi toko) x tingkat Alur x (1,5 bila di Jam Sibuk)`, dibulatkan ke Rupiah terdekat. Jadi tanpa renovasi: Rp400 sampai Rp800 per pelanggan (Rp1.200 saat Jam Sibuk di Alur x2,0).
- **Tampilan:** 5 pip di dekat total, label `ALUR x1,25` dan seterusnya. Saat naik tingkat, bunyi kilau pendek dan pita kecil muncul. Saat putus, pip pecah dengan bunyi turun yang lembut, bukan hukuman keras.
- **Fungsi desain:** memberi alasan untuk tidak asal cepat. Pemain yang teliti dihadiahi upah lebih besar tanpa mengubah harga barang atau aturan bintang.

## 6. Retur barang (mulai Shift 7)

- Satu pelanggan di Shift 7, 9, 11, dan 12 membawa 1 barang retur. Di kartu pesanan tampil baris merah `Retur: Nama Barang -RpX` di baris paling atas, lalu barang pengganti atau belanjaan lain.
- Pemain memindai barang retur dengan menekan kartu `Retur` (sekali, bukan per unit). Nilai minus langsung masuk struk dan menurunkan total.
- Aturan main tetap sama: semua baris non-retur harus dipindai, total akhir selalu > Rp0 (data cerita wajib memenuhi ini), lalu tunai atau QRIS seperti biasa.
- Salah pindai tetap dihitung salah. Retur tidak mengubah aturan bintang, tetapi menambah 2 detik waktu layanan sehingga jadi ujian ketelitian di jam sibuk.

## 7. Menu Spesial dari Dapur Toko

- Saat shift dimulai, hitung `jumlah_menu = min(stok etalase, floor(N / 4))`. Shift dengan 6 pelanggan memakai maksimal 1 porsi, 8-11 pelanggan maksimal 2, 12-14 pelanggan maksimal 3.
- Pelanggan ke-2, ke-5, ke-8 (berjarak 3) masing-masing mendapat 1 porsi Menu Spesial yang tersedia, sampai kuota habis. Barisnya berwarna hijau dengan ikon masakan; harga memakai harga jual resep (Kopi Tubruk Panas Rp7.000, Roti Bakar Cokelat Rp9.000, Es Teh Jumbo Rp8.000).
- Di meja kasir, kartu Menu Spesial (dan kartu Retur) muncul di baris khusus di atas 13 kartu barang tetap selama masih dibutuhkan. Dipindai satu kali seperti barang lain.
- Saat ringkasan shift, setiap porsi Menu Spesial yang terjual memberi `bonus_dapur = Rp4.000` di luar rumus upah. Stok berkurang sesuai porsi yang terjual; sisa stok tetap di etalase untuk hari berikutnya.
- Tujuan: masakan jadi bagian dari kerja kasir dan sumber penghasilan kecil yang stabil, tanpa menambah tombol baru di layar kasir.

## 8. Bintang dan upah

**Definisi:** `tuntas` = pelanggan yang menyelesaikan pembayaran dengan benar; `salah` = jumlah salah pindai + salah kembalian; `kabur` = pelanggan yang pergi karena sabar habis; `N` = jumlah pelanggan shift.

| Bintang | Syarat | Bonus bintang |
|---|---|---:|
| 3 bintang | `kabur = 0` DAN `salah <= 1` | Rp20.000 |
| 2 bintang | `kabur <= 1` DAN `tuntas >= ceil(0,75 x N)` | Rp8.000 |
| 1 bintang | selain dua di atas | Rp0 |

**Rumus upah shift berbayar (cerita dan harian):**

`upah = Rp15.000 + Rp3.000 x tuntas + bonus_bintang + tips + bonus_dapur`

- Upah minimum shift yang semua pelanggannya kabur: Rp15.000 (tidak pernah nol, tidak pernah minus).
- Jika pemain mengulang shift cerita yang sudah selesai untuk memperbaiki bintang, ulangan tidak memberi upah lagi; hanya bintang terbaik yang disimpan. Shift pertama kali selalu memberi upah.
- Contoh: Shift 1, 6 pelanggan tuntas tanpa salah, 3 bintang: 15.000 + 18.000 + 20.000 + tips 3.200 = **Rp56.200**. Shift 12, 14 pelanggan tuntas tanpa salah, 3 bintang: 15.000 + 42.000 + 20.000 + tips 9.600 + bonus tips Jam Sibuk 1.600 = **Rp88.200**.

## 9. Tiga mode kerja

### 9.1 Shift Cerita
- 12 shift pada 21 hari kalender (Hari 1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 21). Pelanggan, dialog, promo, dan momen cerita ditulis Tinta.
- Shift bisa dimulai pukul 07.00-20.00 di Meja Kasir dan memajukan jam dunia 2 jam setelah selesai. Tidak ada batas slot khusus; pelanggan mengikuti daftar cerita.
- Shift cerita terbuka berurutan: shift berikutnya baru tersedia setelah shift sebelumnya selesai. Jika shift terlewat pada hari jadwalnya, shift itu mengantre dan tetap bisa dikerjakan hari berikutnya. Tidak ada hukuman permanen. Hari 21 ditahan (kalender tidak maju ke Hari 22) sampai Shift 12 selesai, sehingga finale tidak bisa terlewat.
- Setelah selesai, pemain boleh `Lanjut` atau `Ulangi (tanpa upah)` dari ringkasan. Ulangan juga bisa dimulai dari Jurnal untuk shift yang sudah selesai.

### 9.2 Shift Harian
- Pada 9 hari tanpa shift cerita (Hari 3, 5, 7, 9, 11, 13, 15, 17, 19) Meja Kasir menawarkan Shift Harian dengan modifier sesuai rotasi:

| Hari | Modifier | Pelanggan | Sabar | QRIS | Promo | Ciri |
|---:|---|---:|---:|---:|---:|---|
| 3, 13 | Hujan | 6 | 38 dtk | 35% | 1 | Minuman hangat (kopi, teh, kaleng) lebih sering dipesan |
| 5, 15 | Hari Pasar | 7 | 44 dtk | 25% | 1 | 7 pelanggan, 2-5 lini, lebih banyak warga pinggiran |
| 7, 17 | Promo Ganda | 7 | 40 dtk | 35% | 2 | Dua barang promo, 7 pelanggan |
| 9, 19 | Hari Gajian | 6 | 42 dtk | 10% | 1 | Hampir semua tunai, lembar Rp50.000/Rp100.000 |
| 11 | Akhir Pekan | 7 | 38 dtk | 65% | 2 | 65% QRIS, dua promo, 7 pelanggan |

- Pelanggan Shift Harian diacak ber-seed hari dari 12 warga inti + 12 pelanggan tetap tambahan (6 kota, 6 pinggiran). Pelanggan tetap yang cerita pribadinya sudah maju memakai daftar pesanan barunya.
- Renovasi 3 menambah 1 pelanggan pada setiap Shift Harian.
- Shift Harian hanya sekali per hari. Jika hari sudah lewat, tidak bisa dikerjakan mundur.

### 9.3 Mode Lembur (arcade, tanpa akhir)
- **Buka:** setelah Shift Cerita 3 selesai. Bisa dimulai dari judul atau menu Meja Kasir.
- **Struktur:** 3 nyawa. Satu gelombang = 5 pelanggan. Gelombang terus naik tanpa batas sampai nyawa habis. Tidak memajukan jam dunia, tidak memberi upah per pelanggan (hanya hadiah milestone sekali), dan tidak mengubah cerita.
- **Sabar:** `36 x max(0,55, 1 - 0,03 x (gelombang - 1)) x (celemek ? 1,20 : 1)`. Gelombang 1 = 36 dtk, gelombang 10 = 26,3 dtk, gelombang 15 = 20,9 dtk, gelombang 16 ke atas = 19,8 dtk (batas bawah).
- **Pesanan:** gelombang 1-2: 1-3 lini, 1-2 unit, 1 promo. Gelombang 3-5: 2-4 lini, 1-3 unit, 1 promo. Gelombang 6 ke atas: 2-4 lini, 1-3 unit, 2 promo. Pelanggan diacak dari 24 nama (warga inti + pelanggan tetap).
- **Modifier tiap kelipatan 3** (berputar): Gelombang 3, 12, 21... **Hujan** (setiap pelanggan ditambah 1 lini minuman hangat; sabar x0,95). Gelombang 6, 15, 24... **Gajian** (semua tunai, lembar Rp50.000/Rp100.000). Gelombang 9, 18, 27... **Akhir Pekan** (QRIS 70%, 2 promo).
- **Nyawa:** hanya berkurang saat pelanggan kabur. Salah pindai/salah kembalian hanya mengurangi sabar dan menghilangkan bonus transaksi sempurna. Nyawa 0 = lembur selesai.
- **Skor:** `+100 x gelombang` untuk setiap pelanggan tuntas, `+50` untuk setiap pelanggan yang selesai tanpa salah sama sekali, dan `+200 x sisa_nyawa` saat lembur berakhir.
- **Hadiah milestone (sekali per simpanan):** mencapai gelombang 5 = Rp25.000; gelombang 10 = Rp50.000; gelombang 15 = Rp100.000. Total Rp175.000. Dibayarkan di ringkasan lembur dan ditandai sudah diambil.
- **Rekor:** skor terbaik dan gelombang terjauh disimpan di simpanan, tampil di judul dan papan Meja Kasir.
- **Aturan keluar:** jeda bisa dilakukan kapan saja; keluar di tengah run dihitung selesai dengan skor berjalan (nyawa tersisa tetap dapat bonus), rekor tersimpan.

## 10. Kontrol

| Aksi | Keyboard | Mouse / sentuh |
|---|---|---|
| Pindai 13 barang tetap | `1`-`9`, `0`, `Q`, `W`, `E` sesuai urutan kartu; `Spasi` memindai kartu berikutnya yang belum lengkap | Klik/tap kartu |
| Pindai baris retur / Menu Spesial | `Spasi` atau klik/tap kartu khusus di baris atas kisi | Klik/tap kartu |
| Ketik kembalian | `0`-`9`, `Backspace`, `Delete` (hapus semua) | Keypad angka |
| Konfirmasi kembalian / QRIS / lanjut | `Enter` | Tombol utama di panel |
| Tutup panel / jeda | `Esc` | Tombol Jeda |
| Ulangi shift (dari ringkasan) | `R` | Tombol Ulangi |

Kontrol dunia dan mini-game mengikuti dokumen 03. Tidak ada input baru yang wajib dipelajari untuk kasir.

## 11. Umpan balik yang wajib ada

| Kejadian | Visual | Audio | HUD |
|---|---|---|---|
| Scan benar | Kartu berkedip, harga terbang ke struk | Bip pendek, nada naik tiap unit | Jumlah unit dan total naik |
| Barang promo | Badge kuning berkilau saat dipindai | Bip + kilau logam | Baris struk kuning |
| Salah pindai | Struk bergetar merah | Bunyi error lembut | Sabar berkedip, pip Alur pecah |
| Kembalian benar | Koin berjatuhan, pelanggan tersenyum | Kas masuk, nada kombo bila naik | Tips mengambang, pip Alur naik |
| Kembalian salah | Kolom kosong, pita merah "Kurang/Lebih RpX" | Bunyi error, sabar berdenyut | Sabar turun, Alur pecah |
| Sabar < 25% | Bar sabar berdenyut merah, pelanggan gelisah | Detak jantung pelan, musik menipis | Angka detik merah |
| Jam Sibuk | Pita "JAM SIBUK!", antrean terlihat | Musik tambah lapisan drum | Penanda x1,5 di tips |
| Pelanggan kabur | Kursi kosong, pintu berayun | Bel pintu + nada turun | `kabur +1`, nyawa di Lembur |
| 3 bintang | Cap bintang dicap satu per satu | Fanfare pendek | Ringkasan upah dengan rincian |

## 12. Alur 10 menit pertama (wajib diuji)

| Waktu | Yang terjadi |
|---|---|
| 0:00-0:25 | Judul -> Mulai Baru -> pemain tiba di depan Toko Berkah 24, Bu Ratna menyerahkan celemek dan menunjuk meja kasir. Dialog bisa dilewati. |
| 0:25-0:45 | Shift 1 dimulai tanpa modal panjang. Petunjuk muncul sebagai pita tipis di atas meja: "Pindai barang sesuai kartu, lalu hitung kembalian." Pelanggan pertama masuk. |
| 0:45-2:15 | Shift 1 selesai (6 pelanggan, tanpa promo, semua tunai). Ringkasan bintang dan upah pertama sekitar Rp56.000. |
| 2:15-3:30 | Bu Ratna memberi 1 paket untuk diantar ke Pasar. Perjalanan pertama memperkenalkan simpang kota-desa, Pasar, satu warga, dan Papan Warga. |
| 3:30-5:30 | Pemain bebas: beli bahan, masak 1 kopi panas di Dapur Toko (mini-game 2 tahap), atau ngobrol. Etalase mendapat 1 porsi Menu Spesial. |
| 5:30-7:00 | Tidur di kamar belakang toko. Buku harian menampilkan ringkasan hari dan 1-2 baris pemicu cerita (surat penawaran dari kota atau pengumuman franchise). |
| 7:00-10:00 | Hari 2: Shift 2 dengan promo pertama. Setelah selesai, pemain sudah melihat menu (Jurnal, Peta, Tas), punya uang untuk menabung Celemek, dan tahu ke mana harus pergi. |

Kriteria: dalam 10 menit pemain sudah menyelesaikan 2 shift, 1 antar pesanan, 1 masakan, 1 percakapan warga, dan tidur sekali.

## 13. Kasus tepi dan aturan aman

- Shift bersifat atomik: simpan otomatis sebelum shift dimulai. Muat ulang halaman atau keluar di tengah shift mengembalikan pemain ke kondisi sebelum shift (timer, stok Menu Spesial, upah, dan bintang belum berubah).
- Saat jeda, dialog, pilihan, atau tab browser tidak aktif: timer sabar dan jam dunia berhenti. Kembali dari tab tidak langsung menghukum pemain.
- Tombol luar seperti `R` (ulangi) hanya aktif di ringkasan, tidak saat shift berjalan.
- Input kembalian: hanya angka, maksimal 7 digit, awalan nol diabaikan. `Delete` mengosongkan. Angka lebih dari total dianggap salah ("Lebih RpX").
- Bila stok Menu Spesial 0 saat shift dimulai, tidak ada pelanggan Menu Spesial dan tidak ada kartu tambahan di meja.
- Bila pemain tidak punya cukup uang untuk membeli sesuatu, tombol nonaktif dan tidak ada saldo minus.
- Simpanan rusak atau versi lama ditolak aman tanpa menghapus simpanan cadangan terakhir yang valid.
- Tidak ada data pemain yang dikirim keluar; semua hadiah dan rekor tersimpan lokal.

## 14. Kriteria modul kasir dinyatakan siap

- Semua aturan di dokumen ini punya tes logika: pindai salah, salah kembalian, input kosong, uang pas, QRIS sebelum lengkap, retur, promo 1 dan 2 barang, sabar <= 0, Jam Sibuk, Alur Toko, Radio Toko, Celemek, bintang 3/2/1 di ambang batas, rumus upah, menu spesial, Lembur nyawa dan skor, milestone sekali bayar.
- Shift 1 dapat diselesaikan pemain baru dalam <= 2,5 menit dari Mulai Baru tanpa membaca bantuan panjang.
- Tidak ada pilihan yang selalu menang: salah pindai tetap ada taruhannya, dan uang pas/QRIS bukan jalan pintas untuk bintang 3.
