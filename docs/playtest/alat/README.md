# Alat Hitung Skor Playtest

`hitung-skor.mjs` membaca CSV data playtest dan mencetak ringkasan Markdown. Tanpa dependensi, butuh Node 22 atau lebih baru.

## Menjalankan

```bash
node docs/playtest/alat/hitung-skor.mjs <folder-data>
node docs/playtest/alat/hitung-skor.mjs <folder-data> --out ringkasan.md
```

Contoh uji dengan data sintetis:

```bash
node docs/playtest/alat/hitung-skor.mjs docs/playtest/contoh
```

## Berkas dan kolom

Semua berkas CSV memakai baris judul. Pisahkan kolom dengan koma; bungkus teks yang mengandung koma dengan tanda kutip. Hapus baris kosong. Kode peserta harus sama persis di semua berkas.

### `peserta.csv` (wajib)

`peserta_id,inisial,gelombang,platform,perangkat,valid,izin_rekam,izin_kutip_publik,catatan`

- `gelombang`: `internal` atau `eksternal`.
- `valid`: `ya` atau `tidak`. Baris `tidak` tetap tercatat, tidak dihitung.
- `platform`: `desktop` atau `hp` (boleh ditambah `tablet` di catatan).
- `perangkat`: misal `Laptop i3 8GB`, `Android 844x390`, `HP 667x375`.

### `tugas.csv`

`peserta_id,tugas,status,waktu_detik,jumlah_bantuan,catatan`

- `tugas`: kode dan nama, misal `T1_tangkap_pertama`, `T2_jual`, `T3_pesanan_hari1`, `T4_kebun`, `T5_lore_npc`, `T6_simpan_muat`, `T7_mabar`, `T8_alat`.
- `status`: `mandiri`, `bantuan_verbal`, `bantuan_fisik`, `gagal`, atau `tidak_dicoba`.
- `waktu_detik`: angka; kosongkan bila tidak diukur.
- `jumlah_bantuan`: 0, 1, 2, dan seterusnya.

### `tangkap.csv`

`peserta_id,urutan,durasi_detik,catatan`

- `durasi_detik`: dari kail dilempar sampai kartu tangkapan muncul.

### `hari1.csv`

`peserta_id,pesanan_selesai,pesanan_total,koin_awal,koin_akhir,menit_sesi,hari_selesai,hilang_data,catatan`

- `hilang_data`: `1` atau `ya` bila ada state yang hilang saat muat ulang, selain itu `0` atau `tidak`.
- Satu baris per peserta. Bila ada duplikat, baris terakhir dipakai dan alat memberi peringatan.

### `kuesioner.csv`

`peserta_id,ingin_lanjut,mudah_paham,tahu_tujuan,nyaman_kontrol,santai,suara_enak,visual_enak,simpan_aman,ingin_main_teman,rekomendasi_0_10,catatan`

- Item 1 sampai 5 diisi angka 1 sampai 5.
- `rekomendasi_0_10` diisi 0 sampai 10. Alat menampilkan NPS sederhana dan versi 1 sampai 5 untuk tabel.
- `ingin_lanjut` adalah item ambang K2: nilai 4 atau 5 dihitung lulus.

### `gear.csv` (opsional)

`peserta_id,item,sesi_ke,catatan`

Nilai `item` yang dikenali: `joran_serat`, `senar_kepang`, `kail_tajam`, `joran_danau`, `senar_danau`, `kail_lingkar`, `joran_senja`, `joran_lembah`, `lembah_tahap_1`, `lembah_tahap_2`, `lembah_tahap_3`, `lembah_tahap_4`.

## Aturan hitung

- Bila ada peserta eksternal valid, ambang utama dihitung **hanya dari peserta eksternal valid**. Peserta internal dan peserta tidak valid tidak ikut.
- Bila belum ada peserta eksternal, ringkasan memakai semua peserta valid untuk deskripsi dan menandai ambang resmi belum bisa dinilai.
- Putusan kuantitatif butuh minimal 6 peserta eksternal valid dan K1, K2, K3 lulus serta K4 tidak memicu alarm (lebih dari 28 detik).
- Alat tidak menilai bug, kutipan, atau keparahan temuan.

## Folders

- `template-kosong/`: berkas CSV berisi baris judul saja. Salin seluruh folder sebelum sesi.
- `../contoh/`: data sintetis untuk menguji alat. **Bukan hasil playtest nyata.**

---

# Alat Uji Mancing Rileks

`hitung-mancing-rileks.mjs` membaca CSV uji mancing rileks dan mencetak ringkasan Markdown. Tanpa dependensi, butuh Node 22 atau lebih baru. Protokol dan ambangnya ada di `../09-uji-mancing-rileks.md`.

## Menjalankan

```bash
node docs/playtest/alat/hitung-mancing-rileks.mjs <folder-data>
node docs/playtest/alat/hitung-mancing-rileks.mjs <folder-data> --out ringkasan-mancing.md
```

Contoh uji dengan data sintetis:

```bash
node docs/playtest/alat/hitung-mancing-rileks.mjs docs/playtest/contoh-mancing-rileks
```

## Berkas dan kolom

Semua berkas CSV memakai baris judul. Kode peserta harus sama persis di semua berkas.

### `peserta.csv` (wajib)

`peserta_id,gelombang,perangkat,urutan_build,valid,catatan`

- `gelombang`: `internal` atau `eksternal`.
- `urutan_build`: `lama_baru`, `baru_lama`, atau `baru_saja`.
- `valid`: `1` atau `0` (boleh `ya` atau `tidak`). Kolom kosong dianggap tidak valid.

### `penilaian.csv` (wajib)

`peserta_id,build,menyenangkan,terasa_hidup,santai,ingin_lagi,membosankan,wajib_mengejar,usaha_mental,jelas,otonomi,beda_tiap_tangkapan`

- `build`: `lama` atau `baru`.
- Satu baris untuk setiap peserta dan setiap build yang diisi.
- Semua nilai skala 1 sampai 5. Untuk `membosankan`, `wajib_mengejar`, dan `usaha_mental`, makin rendah makin baik.

### `pilihan.csv` (opsional, wajib untuk mode perbandingan)

`peserta_id,lebih_hidup,lebih_santai,lebih_ingin_lagi,milih_setelah_kerja,alasan`

- Empat kolom pilihan bernilai `baru`, `lama`, atau `seri`.

### `wawancara.csv` (wajib)

`peserta_id,momen_spesifik,pernah_lewat_pita,pernah_lewat_goda,bingung_setelah_lempar2,pertanyaan_lempar1,catatan`

- Empat kolom pertama berupa `0` atau `1`; `pertanyaan_lempar1` berupa bilangan bulat 0 atau lebih.

## Aturan hitung

- Bila ada peserta eksternal valid, ringkasan dan ambang memakai **hanya peserta eksternal valid**. Bila belum ada, ringkasan memakai semua peserta valid dan ditandai indikatif internal.
- Putusan resmi butuh minimal 6 peserta eksternal valid. Alat tetap menghitung bila kurang, dengan peringatan.
- Ambang M1 sampai M8 adalah operasionalisasi butir R1 sampai R8 di paket desain Gagas; M9 sampai M13 tambahan riset Sari. Semua masih hipotesis.
- Mode satu build (`baru_saja`) membuat M13 tidak berlaku; syarat relatif pada M1, M2, dan M9 hanya dinilai bila data build lama tersedia.
- Alat tidak menilai kualitas alasan terbuka, bug, atau keparahan temuan. Itu dibaca manual dari CSV.

## Folders

- `template-mancing-rileks/`: empat berkas CSV berisi baris judul saja untuk uji mancing rileks.
- `../contoh-mancing-rileks/`: data sintetis untuk menguji `hitung-mancing-rileks.mjs`. **Bukan hasil playtest nyata.**
