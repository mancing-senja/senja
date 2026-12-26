# 06. Template Laporan Playtest

**Salin ke `docs/playtest/laporan/YYYY-MM-playtest-<gelombang>.md` setelah data terkumpul.**
**Aturan:** tulis angka apa adanya. Bedakan lulus, belum lulus, dan data kurang. Jangan mencantumkan nama asli peserta.

---

# Laporan Playtest Senja: [Internal / Eksternal] [tanggal]

**Penulis:** Sari (Riset & Komunitas) · **Tanggal laporan:** [tanggal]
**Build yang diuji:** `main@[hash]` · **Jumlah sesi valid:** [n] · **Sesi tidak valid:** [n]
**Perangkat:** [laptop ..., HP ...] · **Izin pemilik:** [nomor/tanggal atau "internal, tidak perlu"]

## 1. Ringkasan untuk Pixel dan pemilik

- **Status ambang lulus:** LULUS / LULUS DENGAN CATATAN / BELUM LULUS / TIDAK ADA DATA
- **Tiga temuan terpenting:**
  1.
  2.
  3.
- **Keputusan yang dibutuhkan:** [misal: perbaiki alur pesanan sebelum beta, turunkan harga joran X, izin eksternal]

## 2. Ambang lulus utama

| Kriteria | Ambang | Hasil | Status |
|---|---|---|---|
| Pesanan Hari 1 | ≥80% selesai ≥2 dari 3 | [a]/[b] = [%] | LULUS / BELUM / TIDAK ADA DATA |
| Ingin lanjut main | ≥80% nilai ≥4 dari 5 | [a]/[b] = [%] | |
| Kehilangan data saat muat ulang | 0 kejadian | [n] kejadian | |
| Median waktu per tangkapan | target 15 sampai 25 dtk, alarm >28 dtk | [x] dtk (n=[n]) | AMAN / ALARM |
| Jumlah peserta eksternal valid | minimal 6 | [n] | |

## 3. Peserta

| Kode | Gelombang | Perangkat | Pengalaman main | Valid? | Catatan |
|---|---|---|---|---|---|
| E01 | eksternal | HP Android lanskap | kadang | ya | |
| ... | | | | | |

## 4. Hasil per tugas

| Tugas | Dicoba | Mandiri | Sukses total (termasuk bantuan) | Gagal | Median waktu (dtk) | Catatan utama |
|---|---|---|---|---|---|---|
| T1 Tangkap pertama | | | | | | |
| T2 Jual | | | | | | |
| T3 Pesanan Hari 1 | | | | | | |
| T4 Kebun | | | | | | |
| T5 Lore dan warga | | | | | | |
| T6 Simpan-muat | | | | | | |
| T7 Mabar (opsional) | | | | | | |
| T8 Alat (opsional) | | | | | | |

## 5. Ekonomi dan waktu

- Median koin bertambah per sesi: [x] koin (rentang [min] sampai [maks]).
- Median pesanan selesai: [x] dari 3.
- Median waktu tangkapan: [x] detik; per peserta: [ringkas].
- Waktu beli gear atau tahap Lembah: [tabel atau "belum tercapai"].
- Pembanding target `desain/04` bagian 11: [kira-kira di atas, di bawah, atau sesuai].

## 6. Kuesioner

| Item | Rata-rata | Median | Sebaran (1/2/3/4/5) |
|---|---|---|---|
| Ingin lanjut main | | | |
| Tahu tujuan berikutnya | | | |
| Mudah memahami mancing | | | |
| Kontrol nyaman | | | |
| Merasa santai | | | |
| Tampilan enak dilihat | | | |
| Suara dan musik enak | | | |
| Yakin progres tersimpan | | | |
| Ingin main dengan teman | | | |
| Akan merekomendasikan | | | |

- Rekomendasi 0 sampai 10: median [x], promotor [n], detraktor [n].
- Item dengan rata-rata di bawah 3,5: [daftar].

## 7. Temuan kualitatif (urut prioritas)

Untuk setiap temuan gunakan format ini:

### Temuan [nomor]: [judul singkat]

- **Jenis:** bug / hambatan pemahaman / kontrol / bahasa / simpan / ekonomi / lainnya
- **Tingkat:** Blocker / Kritis / Mayor / Minor / Kosmetik
- **Terjadi pada:** [x] dari [n] peserta ([kode])
- **Bukti:** [kutipan atau langkah reproduksi]
- **Dampak:** [apa yang gagal atau bikin bingung]
- **Usulan tindak lanjut:** [pemilik: Pixel / Rupa / Tinta / Bima / Dika / Arka / Vera / Nada / Palet]
- **Status:** baru / dikonfirmasi QA / sudah diperbaiki di [commit]

## 8. Bug baru untuk Vera dan pemilik modul

| ID sementara | Tingkat | Ringkasan | Langkah reproduksi | Build | Bukti |
|---|---|---|---|---|---|
| PT-01 | | | | | |

## 9. Hal yang berhasil

- [Momen atau fitur yang dipuji peserta, dengan frekuensi dan kutipan]
- [Alur yang berjalan mulus tanpa bantuan]

## 10. Batas pengujian

- Jumlah peserta kecil dan tidak acak; hasil bukan survei pasar.
- Perangkat yang dipakai: [daftar]; perangkat yang belum diuji: [daftar].
- Fitur yang belum ada di build: [daftar branch yang belum merge].
- Suara dan musik dinilai lewat [perangkat], belum lewat speaker lain.
- Peneliti lain yang bisa mengulang: [nama atau "belum ada"].

## 11. Rekomendasi dan langkah berikutnya

1. [Perbaikan wajib sebelum beta atau rilis]
2. [Perbaikan yang bisa ditunda]
3. [Keputusan untuk Pixel atau pemilik]
4. [Jadwal putaran berikutnya]

## 12. Lampiran

- Ringkasan otomatis `hitung-skor.mjs`: [path]
- Data mentah: [path folder]
- Rekaman dan tangkapan layar: [path, hanya bila izin mencakup]
- Lembar observasi terisi: [jumlah]
