# 05. Skoring dan Kriteria Lulus

**Acuan:** `desain/04-balancing-dan-tabel-angka.md` bagian 11 dan `manajemen/rencana-induk-1.0.md` bagian 6.
**Alat hitung:** `alat/hitung-skor.mjs` (membaca CSV di folder data, mencetak ringkasan Markdown). Alat ini menghitung angka; penilaian kualitatif tetap ditulis manusia.

---

## 1. Siapa yang dihitung

- **Putaran internal:** 3 sampai 5 anggota non-penulis. Semua sesi valid dihitung untuk mencari hambatan. Angka internal **tidak** dipakai untuk mengklaim ambang lulus eksternal.
- **Putaran eksternal:** minimal 6 sesi valid dari 6 sampai 8 peserta kasual 13+ di luar tim, setelah izin pemilik dan dengan perangkat sesuai rencana. Satu peserta satu baris.
- **Sesi tidak valid** (build salah, perangkat bermasalah berat, moderator lupa mencatat, peserta berhenti karena alasan pribadi) dicatat terpisah, tidak dihitung dalam persentase. Tulis jumlahnya di laporan.
- **Data hilang** dihitung dari sesi valid mana pun; satu kejadian saja menggagalkan ambang "0 kehilangan data".

## 2. Ambang lulus utama (putaran eksternal)

| # | Kriteria | Ambang | Cara hitung dari CSV | Sumber |
|---|---|---|---|---|
| **K1** | Pesanan Hari 1 | Minimal 80% peserta menyelesaikan minimal 2 dari 3 pesanan di Hari 1 | `hari1.csv`: baris dengan `pesanan_selesai >= 2` dibagi jumlah peserta valid | `desain/04` bagian 11 butir 9 |
| **K2** | Ingin lanjut main | Minimal 80% peserta memberi nilai 4 atau 5 pada item "Saya ingin melanjutkan bermain setelah sesi ini" | `kuesioner.csv`: baris dengan `ingin_lanjut >= 4` dibagi jumlah peserta valid | `desain/04` bagian 11 butir 9 |
| **K3** | Kehilangan data | 0 kejadian kehilangan data saat muat ulang | `hari1.csv`: jumlah baris dengan `hilang_data = 1` | `desain/04` bagian 11 butir 9 |
| **K4** | Waktu nyata per tangkapan | Target median 15 sampai 25 detik; catat. Median di atas 28 detik = alarm untuk menurunkan harga gear atau ambang Pemulihan 15 sampai 20% sebelum mengunci angka | `tangkap.csv`: median semua `durasi_detik` di Dermaga Tua dengan alat awal | `desain/04` bagian 11 butir 9 dan bagian 12 |

**Aturan keputusan:**

- **LULUS** bila K1, K2, K3 terpenuhi dan K4 tidak memicu alarm, serta tidak ada bug Blocker atau Kritis terbuka.
- **LULUS DENGAN CATATAN** bila K1, K2, K3 terpenuhi tetapi ada bug Mayor yang sudah dijadwalkan perbaikannya, atau jumlah peserta eksternal di bawah 6 (belum cukup untuk klaim lulus penuh).
- **BELUM LULUS** bila salah satu dari K1, K2, K3 tidak terpenuhi, ada bug Blocker atau Kritis, atau K4 memicu alarm tanpa keputusan penyesuaian.
- **TIDAK ADA DATA** bila peserta eksternal valid kurang dari 6.

## 3. Ukuran pendukung (bukan ambang lulus 1.0, tetapi wajib dilaporkan)

### 3.1 Tugas inti

Untuk tiap tugas (`T1` sampai `T6`):

- **Tingkat sukses mandiri** = jumlah `mandiri` dibagi jumlah peserta yang mencoba tugas.
- **Tingkat sukses total** = jumlah `mandiri` + `bantuan_verbal` + `bantuan_fisik` dibagi jumlah yang mencoba.
- **Median waktu** hanya dari peserta yang berhasil (status apa pun kecuali `gagal` dan `tidak_dicoba`).

Target kerja yang disarankan untuk putaran eksternal (belum menjadi ambang resmi di `desain/04`):

- T1 tangkap pertama: minimal 80% mandiri.
- T2 jual: minimal 80% mandiri.
- T4 kebun: minimal 70% mandiri.
- T6 simpan-muat: minimal 80% mandiri dan 0 data hilang.
- T7 mabar: kedua pemain masuk room yang sama dalam 3 menit tanpa bantuan teknis (bila sesi mabar dijalankan).

### 3.2 Ekonomi sesi

Dari `hari1.csv`:

- Median koin bertambah dalam satu sesi 20 menit (`koin_akhir - koin_awal`).
- Median jumlah tangkapan dan pesanan selesai.
- Bandingkan dengan target `desain/04` bagian 11 butir 1: Hari 1 pemain baru 1.300 sampai 2.000 koin; pemain kasual 4.500 sampai 6.500 koin per 20 menit setelah hari 3; tidak ada sesi di bawah 800 koin bila minimal 3 tangkapan dan 1 siklus kebun selesai.

Angka di playtest harus dibaca sebagai potret kecil (6 sampai 8 orang), bukan model ekonomi final. Bila jauh dari target, laporkan ke Gagas dan Bima.

### 3.3 Waktu beli gear dan tahap Lembah

Dari `gear.csv` (opsional, satu baris per peserta per capaian):

| Gear atau tahap | Kunci di CSV | Target median sesi | Sumber |
|---|---|---|---|
| Joran Serat | `joran_serat` | ≤ 1 | `desain/04` bagian 11 butir 2 |
| Senar Kepang | `senar_kepang` | ≤ 2 | sama |
| Kail Tajam | `kail_tajam` | ≤ 2 | sama |
| Joran Danau | `joran_danau` | ≤ 4 | sama |
| Senar Danau | `senar_danau` | ≤ 5 | sama |
| Kail Lingkar | `kail_lingkar` | ≤ 5 | sama |
| Joran Senja | `joran_senja` | ≤ 8 | sama |
| Joran Lembah | `joran_lembah` | ≤ 14 | sama |
| Pemulihan Lembah tahap 1 | `lembah_tahap_1` | ≤ 2 | `desain/04` bagian 11 butir 3 |
| Pemulihan Lembah tahap 2 | `lembah_tahap_2` | ≤ 5 | sama |
| Pemulihan Lembah tahap 3 | `lembah_tahap_3` | ≤ 8 | sama |
| Pemulihan Lembah tahap 4 | `lembah_tahap_4` | ≤ 14 | sama |

Sesi 1 berarti sesi 20 menit pertama. Kalau peserta tidak pernah mencapai item tersebut dalam 1 sampai 2 sesi pengamatan, catat sebagai "belum tercapai" dan jangan dianggap nol.

### 3.4 Kuesioner

- Median dan rata-rata tiap item 1 sampai 5.
- Sebaran item `ingin_lanjut` (1 sampai 5).
- Skor rekomendasi 0 sampai 10: hitung **NPS sederhana** = persentase promotor (9 sampai 10) dikurangi detraktor (0 sampai 6). Untuk 6 sampai 8 orang, NPS hanya indikasi; jangan dipakai untuk klaim publik.
- Item dengan rata-rata di bawah 3,5 wajib dibahas di laporan.

## 4. Analisis kualitatif

1. **Kelompokkan masalah** dari lembar observasi dan wawancara: bug, hambatan pemahaman, masalah kontrol, masalah bahasa, masalah kepercayaan simpan.
2. **Hitung frekuensi:** berapa peserta mengalami hal yang sama. Tulis "4 dari 7 peserta" bukan "banyak peserta".
3. **Pilih kutipan** yang mewakili, satu sampai tiga kalimat per masalah, tanpa nama.
4. **Prioritas perbaikan:** Blocker dan Kritis lebih dulu, lalu masalah yang dialami minimal 30% peserta, lalu masalah yang menghalangi K1 sampai K4.
5. **Pemilik tindak lanjut:** bug ke pemilik modul lewat Pixel; alur dan teks ke Rupa atau Tinta; angka ke Gagas atau Bima; build dan perangkat ke Arka atau Vera.

## 5. Kesalahan yang harus dihindari

- Menghitung bantuan sebagai sukses mandiri.
- Menggabungkan data internal dengan eksternal untuk memenuhi ambang 6 peserta.
- Mengklaim lulus dengan 2 atau 3 peserta.
- Membuang peserta yang hasilnya buruk karena "tidak paham game".
- Menyimpulkan ekonomi dari 6 peserta tanpa mencatat waktu per tangkapan.
- Menghapus sesi yang membuka bug memalukan.

## 6. Format data dan cara menjalankan alat

Folder data berisi 6 berkas CSV: `peserta.csv`, `tugas.csv`, `tangkap.csv`, `hari1.csv`, `kuesioner.csv`, `gear.csv` (opsional). Template kosong ada di `alat/template-kosong/`. Nama kolom dan nilai yang diterima ada di `alat/README.md`.

```bash
node docs/playtest/alat/hitung-skor.mjs <folder-data>
node docs/playtest/alat/hitung-skor.mjs <folder-data> --out <ringkasan.md>
```

Alat mencetak ringkasan Markdown ke layar. Salin tabel yang relevan ke laporan, lalu lengkapi dengan analisis kualitatif. Alat tidak menggantikan penilaian manusia dan tidak menyimpan data pribadi.
