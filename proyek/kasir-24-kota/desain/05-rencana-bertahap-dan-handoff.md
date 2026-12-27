# 05. Rencana Bertahap, Pembagian Kerja, dan Handoff

**Status:** draf `[usulan]` · **Sifat:** urutan eksekusi yang disarankan Gagas, keputusan akhir tetap di Pixel dan pemilik.

## 1. Prinsip urutan: buktikan greget dulu, dunia kemudian

Kesalahan dua build sebelumnya sama bentuknya: konten dan peta dibangun lebih dulu, rasa main di meja kasir dilupakan. Karena itu Gagas menyarankan tiga irisan. Irisan 1 harus terasa enak dimainkan sebelum Irisan 2 dibangun.

| Irisan | Nama | Isi | Kriteria lanjut ke irisan berikutnya |
|---|---|---|---|
| 1 | **Hari Pertama** | Kasir 2.0 lengkap (pindai, promo, QRIS, Alur Toko, Jam Sibuk, bintang, upah, retur, Menu Spesial), Shift 1-3, 2 modifier harian, Mode Lembur dasar 5 gelombang, area kecil: Toko + kamar + 1 POI kota + 1 POI pinggiran, 4 warga, 1 antar pesanan, 1 tugas papan, 1 resep, 3 Kartu Pos, buku harian | Shift 1 selesai <= 2,5 menit; 3 penguji intern sepakat shift terasa peka dan ingin mengulang; tidak ada bug penghambat |
| 2 | **Dua Sisi** | Peta lengkap Bumi (kota + simpang + pinggiran), 12 warga inti x 4 babak, 12 shift cerita, 21 hari, 9 Shift Harian, 4 kegiatan, 3 renovasi, 3 upgrade, 12 Kartu Pos, 24 tugas, 3 keputusan, 3 akhir, Pasar Malam suasana, Malam Puncak | Cerita tamat dari Hari 1 sampai akhir; semua tes logika dan playthrough lulus; 3 akhir bisa dijangkau |
| 3 | **Poles & Rilis** | Pasar Malam mini-game (P1), lemari kenangan/barang loak (P1), keseimbangan ulang dari playtest, suara dan animasi akhir, uji HP fisik dan browser lain, kemasan | Laporan Vera dan ringkasan Sari; persetujuan rilis pemilik |

## 2. Irisan 1 "Hari Pertama": batas yang jelas

**Wajib ada:**
- Mesin kasir penuh sesuai dokumen 02, termasuk retur dan Menu Spesial (boleh hanya dipakai di data uji internal walau belum muncul di cerita).
- Mode Lembur dengan kurva sabar dan skor sesuai dokumen 02, dibuka setelah Shift 3.
- Toko Berkah 24 yang bisa dimasuki, Meja Kasir, Dapur, kamar tidur, Papan Warga, rak paket.
- Satu POI kota (Pasar Pagi + 1 penerima paket) dan satu POI pinggiran (jembatan sungai + 1 penerima paket), terhubung jalan kaki <= 30 detik dari toko.
- 4 warga dengan jadwal, hadiah favorit, dan 1 babak percakapan masing-masing.
- Alur 10 menit pertama di dokumen 02 bagian 12 berjalan tanpa penjelasan manual.
- 3 Kartu Pos, 1 resep, 1 tugas papan, 1 jenis ikan (Teri/Mas) untuk menguji rasa.

**Tidak wajib di Irisan 1:** 12 warga, 21 hari, Pasar Malam, renovasi 2-3, semua ikan, semua resep, ending penuh. Tetapi data dan mesin harus sudah mengikuti kontrak di dokumen 03 agar Irisan 2 tinggal menambah isi.

**Alasan:** semua eksperimen desain yang berisiko (Jam Sibuk, Alur Toko, kurva sabar, Lembur) bisa diuji dalam build kecil. Kegagalan di sini murah diperbaiki sebelum cerita 21 hari ditulis.

## 3. Kebutuhan tiap peran (bukan perintah, bahan untuk Pixel merutekan)

| Peran | Yang Gagas butuhkan dari dokumen ini | Keluaran yang diharapkan |
|---|---|---|
| **Pixel** | Seluruh dokumen 01-05 dan JSON parameter | Menyetujui arah dua lapis, membangun Irisan 1, lalu merakit konten Irisan 2 |
| **Tinta** | Slot 12 warga, 12 shift cerita, 48 babak, 24 tugas, 12 Kartu Pos, 3 keputusan, 3 akhir, kontrak data di dokumen 03 bagian 7 | Paket teks cerita yang memenuhi kontrak, tanpa mengubah angka mekanis |
| **Bumi** | Peta kota + simpang + pinggiran, POI wajib, anggaran jarak, jadwal warga | Peta 3 zona, 12 warga punya 3 jadwal harian, rute angkot, penanda tugas |
| **Rupa** | Umpan balik HUD kasir, alur 10 menit pertama, panel Jurnal/Papan | Wireframe meja kasir dengan Alur Toko, Jam Sibuk, retur, Menu Spesial; HUD dunia yang tidak menumpuk di HP |
| **Palet** | Daftar aset baru | Sprite pelanggan dan warga baru, 12 ikon Kartu Pos, 3 latar masakan, pelanggan tetap tambahan, visual renovasi toko, menu spesial |
| **Nada** | Tabel umpan balik audio di dokumen 02 bagian 11 | SFX scan berjenjang, kombo, salah, sabar kritis, Jam Sibuk, masak, mancing, fanfare 3 bintang, lagu kota/desa/malam/pasar malam |
| **Vera** | Kriteria lulus di dokumen 04 bagian 11 | Tes logika, playthrough 21 hari, uji 3 akhir, HP 320-430 px, offline, simpanan rusak, angka upah dan Lembur |
| **Sari** | Target rasa main di dokumen 04 bagian 11 | Protokol playtest 5-8 orang untuk Irisan 1 sebelum Irisan 2 dibangun |

## 4. Daftar uji minimum untuk Irisan 1 (usulan untuk Vera)

**Logika:**
1. Shift 1: 6 pelanggan, semua tunai, sabar 50; satu pelanggan salah kembalian 1x lalu benar => `salah=1`, `kabur=0`, bintang 3, Alur reset satu kali, upah = rumus.
2. Shift 3: QRIS; tekan Enter sebelum semua barang dipindai => tidak ada penalti, ada pesan "Masih ada N barang".
3. Jam Sibuk: pelanggan ke-4 sampai ke-6 pada N=9 memakai sabar x0,85 dan tips x1,5; pelanggan ke-3 dan ke-7 tidak.
4. Alur Toko: naik 1 tiap transaksi sempurna sampai 5; tips di tiap tingkat sesuai tabel; Radio Toko membelah flow.
5. Retur: pelanggan dengan retur tidak bisa dibayar sebelum baris retur dan barang pengganti dipindai; total akhir > 0; kembalian benar.
6. Menu Spesial: etalase 2 porsi, shift N=9 => maksimal 2 pelanggan menu (pelanggan ke-2 dan ke-5); bonus dapur Rp4.000 per porsi terjual; sisa stok benar.
7. Lembur: gelombang 1 sabar 36; gelombang 10 sabar 26,3; gelombang 16 sabar 19,8; 3 kabur => selesai; skor = 100 x gelombang per tuntas + 50 per transaksi sempurna + 200 x sisa nyawa; milestone hanya sekali.
8. Simpan sebelum shift: keluar di tengah shift lalu muat ulang => kembali ke sebelum shift, tidak ada upah/bintang/stok yang berubah.

**Rasa main (Sari, 5-8 penguji):**
- Catat waktu aksi inti pertama, waktu selesai Shift 1, bintang Shift 1, dan apakah penguji memilih mengulang atau lanjut.
- Catat kalimat penguji saat pertama kali kena Jam Sibuk dan saat pelanggan kabur.
- Catat berapa lama sampai penguji paham syarat 3 bintang tanpa diberi tahu.
- Pertanyaan penutup: "Mau main shift berikutnya sekarang?" dan "Apa yang paling ingin kamu lakukan besok?"

## 5. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi yang disarankan |
|---|---|---|
| Cakupan 12 warga + 12 shift + 5 kegiatan terlalu besar untuk satu build | Build setengah jadi, mirip masalah sebelumnya | Bangun Irisan 1 dulu; Irisan 2 boleh memakai minimum 8 warga (4+4) dengan ambang akhir disesuaikan: bintang tetap >= 30, hati >= 24 (60% dari maks 40), warga tuntas >= 6 |
| Tinta menulis teks sebelum angka terkunci | Perubahan jumlah pelanggan atau promo memaksa revisi | Kunci tabel shift di dokumen 04 dan JSON dulu; Tinta menulis mengikuti kontrak |
| Peta kota dan desa terpisah jauh | Waktu jalan memakan sesi | Anggaran jarak 30 detik; angkot; Sepeda; penanda di mini-map |
| Jam Sibuk terasa tidak adil di HP | Penguji frustrasi | Uji Irisan 1 di 390x844 dan 360x740; cadangan sabar +3 dtk atau Rush x0,88 |
| Terlalu banyak teks | Pemain melewati cerita | Babak 60-120 kata, dialog 2-4 kotak, selalu ada aksi pemain di babak 2 |
| Ekonomi bocor lewat Lembur atau ulang shift | Renovasi tidak terasa berharga | Lembur hanya milestone sekali; ulang shift tanpa upah; tidak ada hadiah acak berulang |
| Asumsi waktu model meleset | Sabar terasa kejam atau longgar | Ukur waktu nyata di Irisan 1, masukkan ke model, jalankan ulang sebelum Irisan 2 |
| Nama "beta pertama" ternyata bukan Kasir 24 pertama | Arah kegiatan salah bobot | Konfirmasi ke pemilik sebelum Irisan 2; mesin kasir 2.0 tetap relevan untuk tafsir mana pun |

## 6. Keputusan yang diminta `[putusan]`

1. Setujui arah dua lapis: kasir 2.0 sebagai inti, dunia kota + pinggiran sebagai lauk, tanpa kebun/ternak/combat.
2. Setujui Rupiah sebagai satu-satunya mata uang.
3. Setujui Jam Sibuk (x0,85 sabar, x1,5 tips), Alur Toko (x1,0 sampai x2,0), aturan bintang, dan rumus upah.
4. Setujui Mode Lembur dibuka setelah Shift 3 dengan 3 nyawa, gelombang tanpa akhir, dan milestone total Rp175.000.
5. Setujui 21 hari, 12 shift cerita, 12 warga inti x 4 babak (atau minimum 8 warga bila waktu mepet), dan ambang akhir 30 bintang / 36 hati / 8 warga tuntas.
6. Setujui urutan Irisan 1 "Hari Pertama" sebelum membangun seluruh dunia.
7. Konfirmasi tafsir "beta pertama" bila yang dimaksud berbeda dari Kasir 24 build pertama.

## 7. Langkah cek dokumen dan model

```bash
# dari akar repo (branch design/kasir-24-kota)
python3 proyek/kasir-24-kota/desain/alat/model_kasir_kota.py --cetak   # ringkasan angka + peringatan
python3 proyek/kasir-24-kota/desain/alat/model_kasir_kota.py           # tulis ulang tabel di desain/tabel/
```

Yang dilihat saat cek:
- Keluaran `PERINGATAN: tidak ada` berarti semua shift memenuhi target p10 (standar >= 1,70; santai >= 1,15).
- `tabel/model-shift.csv` dan `tabel/model-lembur.csv` harus cocok dengan angka di dokumen 04.
- `tabel/parameter-kasir-kota.json` adalah sumber angka untuk Pixel; bila ada perubahan saat perakitan, ubah skrip lalu jalankan ulang agar dokumen dan JSON tidak berbeda.

## 8. Serah terima

- **Tujuan:** memberi Pixel rancangan gameplay yang siap dirakit untuk menjawab keluhan pemilik: gameplay harus seru, cerita banyak, latar kota dan pinggiran desa, ada kegiatan selain kasir, tanpa kembali menjadi game pertanian.
- **Masukan:** build `kasir-24` dan `kasir-24-lembah-kecil` di Shared, repo `mancing-senja/senja@4887ec0`, piagam tim, dan arahan pemilik 27 Des 2026.
- **Hasil:** `proyek/kasir-24-kota/desain/` berisi README, 01-05, skrip model, JSON parameter, dan tiga CSV model.
- **Catatan/batas:** Semua status draf, belum dirakit, belum diuji. Gagas tidak menyentuh kode game, aset, atau folder agen lain. Angka waktu layanan adalah asumsi yang harus diukur Vera.
- **Langkah cek:** jalankan skrip di bagian 7; baca dokumen 04 bagian 11 untuk kriteria lulus; baca dokumen 02 bagian 12 untuk alur 10 menit pertama.
