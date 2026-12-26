# 06 · Aturan Konten, Kepemilikan, dan QA Tata Ruang

**Status:** `[usulan]` v1.0 · basis `mancing-senja/senja@6795e03` · Bumi  
**Inti:** Setiap tambahan dunia harus lolos aturan tapak, aturan pacing, dan aturan kepemilikan sebelum dirakit. Dokumen ini adalah daftar periksa bersama, bukan kode.

## 1. Aturan tapak

| # | Aturan | Angka / batas | Cara cek |
|---:|---|---|---|
| T1 | Semua anchor POI darat harus bisa diinjak | Tile bukan air, bukan `Blocked` | `validasi-tapak.py` |
| T2 | POI air harus punya tepi terjangkau | Tepi terdekat ≤ 14 tile dari pusat | `validasi-tapak.py` |
| T3 | Prop baru tidak menabrak pintu, plot, lore, atau prop solid | 0 tabrakan di tile yang sama | `validasi-tapak.py` |
| T4 | Jalan utama bebas halangan minimal 2 tile; jalur poros 3 tile | Tidak ada prop solid di tengah | Cek visual + tile |
| T5 | Jarak antar pemicu E minimal 2 tile | 32 px; radius baca lore 28 px | Cek koordinat |
| T6 | Tepi air punya ruang cast | ≥8 tile bisa diinjak dalam radius 6 tile dari pusat spot | Hitung tile / cek visual |
| T7 | Titian/dek mengganti tile air atau tepi, bukan menutup spot | Tidak mengubah pusat, radius, atau multiplier spot | Bandingkan `spots.ts` |
| T8 | Jalur baru hanya mengganti `Grass` menjadi `Dirt` | Tidak menebas air, batu solid, atau pintu | `carvePath` + validasi |
| T9 | Jalur tidak menyeberang air tanpa jembatan | Semua tile sampel jalur bisa diinjak | `validasi-tapak.py` |
| T10 | Petak baru tidak menabrak jalur | Geser awal Jalur Jembatan ke `(95,45)` saat petak 12–15 aktif | Uji tanam/siram/panen |

## 2. Aturan pacing dan pengalaman

| # | Aturan | Kenapa |
|---:|---|---|
| P1 | Tujuan inti ≤ 90 dtk jalan kaki satu arah dari spawn | Sehari 20 menit; perjalanan tidak boleh memakan sepertiga hari |
| P2 | Cue terlihat tiap 25–35 tile di jalan utama; maksimal 45 tile tanpa penanda di jalur sambung | Mencegah "amnesia" ruang |
| P3 | Setiap jalan buntu > 20 tile harus berujung vista, catatan, atau hadiah | Tidak ada jalan yang terasa sia-sia |
| P4 | Setiap distrik punya satu siluet yang dikenali dalam 3 dtk | Identitas genre tidak cukup lewat warna |
| P5 | Tidak ada fail state, damage, atau timer di ruang eksplorasi | Senja adalah game santai |
| P6 | Semua tempat inti bisa didatangi sejak sesi pertama; tidak ada kunci wilayah | Panduan boleh mengarahkan, bukan mengunci |
| P7 | Hujan, musim, dan malam tidak pernah menutup jalan atau membuat ikan mustahil | Perubahan harus menambah variasi, bukan hukuman |
| P8 | Hadiah ruang eksplorasi hanya lore, vista, suara, dan pintas | Tidak mengganggu ekonomi Gagas |
| P9 | Perubahan Pemulihan Lembah tidak menutup pintu, papan, jalan, atau area cast | Dunia berubah tanpa menghalangi |

## 3. Aturan visual dan teks

| # | Aturan | Pemilik akhir |
|---:|---|---|
| V1 | Hanya 78 warna palet game; tidak ada hex baru di dokumen atau aset | Palet |
| V2 | Kabut/partikel tidak menutupi prompt, papan, atau jalan; opacity kabut P2 maks 0,35 | Palet/Bumi |
| V3 | Nama tempat dan teks papan adalah nama kerja sampai difinalkan Tinta | Tinta |
| V4 | Lore baru meninggalkan pertanyaan dan tidak menabrak 5 fakta sejarah yang ada | Tinta |
| V5 | Gaya bahasa pemain: Indonesia santai, tidak menggurui | Tinta |
| V6 | Suara ruang baru tidak lebih keras dari musik latar dan tidak berbunyi berulang tanpa henti | Nada |

**Lima fakta sejarah yang tidak boleh ditabrak (dari `lore.ts`):**
1. Rimbun paling tua; kolam roh sudah menyala sebelum ada yang mencatatnya.
2. Benteng dibangun untuk menjaga penyeberangan yang sekarang tenggelam.
3. Benteng tidak jatuh karena perang; orang-orangnya pergi.
4. Desa adalah petani benteng yang turun dan menetap.
5. Dermaga Neon baru berumur sekitar 90 tahun dan sudah mengubah ikan di sekitarnya.

## 4. Aturan multiplayer dan simpan

- **Room hingga 8 pemain.** Jalan, pintu, dan ruang harus cukup lebar untuk dilewati tanpa saling mengunci.
- **State room:** teka-teki ruang, pintas, dan dekor Pemulihan Lembah mengikuti state room. Jangan menyimpan kegagalan permanen.
- **Lore:** tetap per pemain seperti `senja.lore.v1`; pemain yang sudah membaca tidak memicu hadiah panduan lagi.
- **Solo/offline:** ruang eksplorasi dan pintas harus tetap berfungsi tanpa server; state boleh disimpan di `localStorage`.
- **Jangan menambah tabel database baru** untuk paket ini tanpa Arka/Pixel. Cukup perluas state room/profil yang sudah ada.

## 5. Kepemilikan dan serah terima

| Pekerjaan | Bumi | Pixel | Gagas | Dika | Bima | Palet | Rupa | Tinta | Nada | Vera/Sari |
|---|---|---|---|---|---|---|---|---|---|---|
| Peta, aturan tapak, koordinat POI | R | A | C | C | I | C | C | I | I | I |
| Jalur Bening, Titian Bening, Ambang Rimbun | C | A | I | **R** | I | C | I | C | I | V |
| Papan Pos Timur, Kampung Selatan, Patok Muara | C | A | I | **R** | I | I | I | **R** | I | V |
| 4 petak baru + dekor Pemulihan Lembah | C | A | C | **R** | **R** | **R** | I | I | C | V |
| Ruang eksplorasi A/B/C | C | A | C | **R** | **R** | C | I | C | C | V |
| Interior jangkar Pondok/Aula/Pasar | C | A | I | **R** | C | C | I | C | I | V |
| Peta K baru | C | A | I | C | I | I | **R** | I | I | V |
| Relokasi 2 catatan | C | A | I | **R** | I | I | I | **R** | I | V |
| Pelabuhan Kabut (P2) | R | A | C | C | C | C | I | C | C | I |

Keterangan: R = pemilik utama, A = menyetujui/merakit, C = dikonsultasikan, I = diberi tahu, V = memverifikasi.

**Arti buat Pixel:** Bumi sudah menyiapkan koordinat, aset yang dipakai, dan kriteria lulus. Pixel tidak perlu menebak tempat; cukup menugaskan eksekusi ke pemilik modul dan meminta Vera memverifikasi.

## 6. Cara menjalankan validasi

Dari akar repo:

```bash
python3 desain-dunia/alat/validasi-tapak.py
python3 desain-dunia/alat/validasi-tapak.py --tulis-tabel
python3 desain-dunia/alat/gambar-peta.py
```

Hasil yang diharapkan saat paket ini dibuat:

```text
POI: 36 | tapak usulan: 14 | rute: 8 | dekor: 26 | ruang: 3
Lore terjangkau: 24/24 | Pintu tak terjangkau: 0 | Relokasi lore: 2/2
Ruang kosong: 98 anchor | >=30 tile dari anchor: 44.0% | >=50 tile: 20.0% | kuadran BD/TD: 72%/61%
Zona Pelabuhan Kabut: [24, 102, 94, 142] | anchor [60, 122] | prop bangunan 0
PERINGATAN (2):
  - Tapak jalur-bening: batu/pohon dekor di jalur (non-solid, geser bila perlu)
  - Tapak kebun-bunga: ada prop dekat flower (89,30): board di (88,29)
HASIL: LULUS (0 error)
```

Jika PR lain mengubah `map.ts`, perbarui snapshot `data/peta-ringkas-6795e03.json` dengan data terbaru lalu jalankan ulang. Skrip tidak mengubah kode game.

## 7. Kartu validasi sebelum menambah POI baru

Salin daftar ini ke issue/PR sebelum menambah satu POI:

- [ ] **Prioritas:** P0 (tanpa ini konten ada yang tidak terbaca) atau P1 (pengayaan)? Bukan P2 kecuali disetujui.
- [ ] **Tapak:** koordinat tile, jenis tapak (darat/dermaga/air), tetangga 8 arah sudah dicek.
- [ ] **Akses:** jalan masuk dan jalan pulang jelas; tidak menutup pintu, plot, lore, atau jalur.
- [ ] **Pacing:** irama mana yang diisi (3 dtk / 10 dtk / 30 dtk / 3 mnt)? Jarak dari POI terdekat?
- [ ] **Aset:** prop yang sudah ada atau usulan prop baru dengan pemilik Palet?
- [ ] **Interaksi:** perlu E baru atau cukup scenic? Jika perlu, siapa yang menyimpan state?
- [ ] **Teks:** nama kerja dan pemilik final Tinta?
- [ ] **Bukti:** layar sebelum/sesudah di `senja-kerja/bukti/bumi/` dan validasi 0 error.

## 8. Matriks uji Vera untuk gelombang P0

| Uji | Alat / langkah | Lulus jika |
|---|---|---|
| Validasi tapak | `python3 desain-dunia/alat/validasi-tapak.py` | 0 error |
| Ambang Rimbun | Jalan desa → kebun → jalur spur | Dua rune dan lentera terlihat sebelum tile grove pertama |
| Jalur Bening | Dari Jembatan Bening ikuti jalur ke tenggara | Sampai di Titian Bening tanpa menebak arah; semua tile jalur bisa diinjak |
| Titian Bening | Berdiri di dek, lempar ke sungai | Spot `sungai` terbaca; jejak tangkapan mencatat Sungai Bening |
| Papan outpost | Jalan ke Pos Timur dan Kampung Selatan | Kedua papan terbaca, tidak menutup pintu/jalan |
| Peta K | Buka `K` | 10 perairan bernomor tampil; Sungai Bening dan 2 outpost punya label; tidak ada label bertumpuk |
| Regresi | Semua 24 lore dan 28 pintu | Masih terjangkau; tidak ada yang berpindah kecuali 2 relokasi yang disetujui |
| Petak baru | Aktifkan tahap 3, tanam/siram/panen petak 12–15 | Keempat petak berfungsi; Jalur Jembatan lahir di `(95,45)`; tidak ada tile tertutup |
| Dekor | Aktifkan tahap 2, 3, 4 | Lentera, bunga, lampion tampil di koordinat; tidak ada prop solid di jalan |
| Regresi performa | Bandingkan ring buffer frame sebelum/sesudah | Tidak ada penurunan signifikan; jumlah prop tambahan < 50 |

## 9. Batas paket

- Bumi tidak mengubah kode produksi, ekonomi, balancing, cerita final, atau aset.
- Semua angka waktu adalah perkiraan BFS grid, bukan hasil playtest.
- Semua status P0/P1/P2 adalah usulan yang menunggu keputusan Pixel/pemilik.
