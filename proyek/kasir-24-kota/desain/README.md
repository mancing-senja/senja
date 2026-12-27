# Kasir 24: Kota & Pinggiran. Paket Desain Gameplay, Ritme, dan Balancing

**Penulis:** Gagas (Desain Sistem, Studio Pixel) · **Tanggal:** 27 Des 2026
**Basis repo:** `mancing-senja/senja@4887ec0` (`main`) · **Cabang:** `design/kasir-24-kota`
**Build yang dibaca:** `kasir-24-lembah-kecil/` v2.0 (25 pelanggan, 5 shift) dan `kasir-24/` (build pertama, 26 pelanggan, 5 malam) di Shared.
**Status:** Draf desain `[usulan]`, **belum dirakit dan belum diuji di build**. Semua angka dihitung oleh model di `alat/model_kasir_kota.py`, bukan janji hasil playtest.

Label di paket ini:
- `[terukur]` = dibaca atau dihitung dari kode/data build yang ada.
- `[usulan]` = aturan atau angka desain baru dari Gagas, belum dirakit.
- `[asumsi]` = perkiraan model yang wajib diukur di build.
- `[putusan]` = butuh persetujuan Pixel atau pemilik sebelum dirakit.

**Tafsir arahan pemilik.** Gagas membaca "gameplay beta pertama" sebagai **Kasir 24 build pertama** (5 malam, meja kasir, kesabaran, laci, Lembur tanpa akhir), karena itu build pertama yang dimainkan pemilik. Bila yang dimaksud adalah beta open world `Lembah Kecil: Musim Bintang`, arah di paket ini tetap menjawab: kegiatan sampingan hidup lagi, tetapi kebun tidak dikembalikan sebagai inti karena pemilik sudah menolak game pertanian.

**Arahan lanjutan 27 Des 2026.** Pemilik menegaskan peta luas boleh selama tidak sepi dan hampa. Tanggapan Gagas ada di `06-luas-tapi-tidak-hampa.md`: anggaran titik isi per zona, pengisi rutin, matriks blok waktu, kriteria lulus, dan aturan gerbang isi zona.

---

## Jawaban satu menit

**Build sekarang terasa hambar karena dunia terbukanya tidak ditempeli permainan yang seru.** Meja kasirnya cuma 5 shift x 5 pelanggan (25 orang), tanpa kombo, tanpa jam sibuk, dan tanpa taruhan yang terasa. Sesudah itu pemain cuma jalan jauh untuk mengantar 4 paket dan membaca teks yang menyerahkan kode laci. Build pertama terasa lebih "nendang" karena shift-nya ketat, sabarnya lebih panjang (60 turun ke 46 detik), dan ceritanya (`toko mau dijual`) terasa di setiap malam.

**Usulan Gagas: dua lapis yang saling mengisi.**
1. **Meja kasir yang punya greget.** 12 shift cerita dengan 114 pelanggan, kesabaran 50 turun ke 37 detik, jendela **Jam Sibuk** (sabar x0,85, tips x1,5), kombo **Alur Toko** (tips x1,0 sampai x2,0), promo 1 lalu 2 barang, QRIS, retur mulai shift 7, aturan bintang yang jelas, **Shift Harian** dengan 5 modifier, dan **Mode Lembur** gelombang tanpa akhir dengan 3 nyawa dan papan skor. Dibuka sejak Shift 3 selesai, bukan setelah tamat.
2. **Dunia dua sisi yang menyahut.** Latar **kota dan pinggiran desa** dengan Toko Berkah 24 di simpang keduanya. Kalender 21 hari, 12 warga inti (6 kota, 6 pinggiran) dengan 48 babak cerita pribadi, 12 pelanggan tetap tambahan (6 kota, 6 pinggiran), 4 kegiatan selain kasir (Antar Pesanan, Dapur Toko, Papan Warga, Mancing Santai), 12 Kartu Pos, 3 renovasi toko yang kelihatan, dan 3 akhir cerita.

Yang tidak ditambah: kebun, ternak, combat, crafting, meter energi, mata uang kedua, atau online. Kasir tetap mesin utama. Kegiatan lain adalah lauk, bukan pengganti nasi.

## Angka kunci

| Hal | Build sekarang `[terukur]` | Build pertama `[terukur]` | Usulan ini `[usulan]` |
|---|---|---|---|
| Shift cerita | 5 | 5 malam | **12 shift dalam 21 hari** |
| Pelanggan cerita | 25 | 26 | **114** |
| Sabar dasar | 42, 38, 36, 34, 32 dtk | 60, 55, 50, 46, 46 dtk | **50 sampai 37 dtk** (Jam Sibuk x0,85) |
| Tekanan | tanpa kombo, tanpa jam sibuk | sabar ketat, cerita `toko mau dijual` | **Jam Sibuk, Alur Toko, bintang, retur, promo ganda** |
| Mode Lembur | 8 pelanggan, dibuka setelah tamat | tanpa akhir, 3 nyawa, 32 dtk | **gelombang tanpa akhir, 3 nyawa, modifier tiap 3 gelombang, dibuka setelah Shift 3** |
| Warga inti | 6 | 9+ pelanggan tetap | **12 (6 kota + 6 pinggiran), 4 babak masing-masing** |
| Kegiatan selain kasir | jalan, anter 4 paket, hadiah | tidak ada | **Antar Pesanan, Dapur Toko, Papan Warga, Mancing, Kartu Pos, Pasar Malam** |
| Ekonomi | maks 910 koin cerita, belanja 250 koin | tidak ada belanja | **Rupiah saja: upah Shift 1 Rp56.200, Shift 12 Rp88.200, 3 upgrade + 3 renovasi** |
| Akhir cerita | 3 tingkat (bintang + hati) | 3 tingkat (bintang) | **3 akhir: bintang >= 30, hati >= 36, warga tuntas >= 8 untuk akhir terbaik** |

## Yang diambil dari build pertama dan build sekarang

- **Dari build pertama:** shift yang pendek dan peka, kesabaran yang bikin deg-degan, promo yang mengubah hitungan, cerita yang naik tiap malam, laci tua, dan Lembur tanpa akhir.
- **Dari build sekarang:** sprite pixel dan font orisinal, 13 barang Rupiah, kontrol keyboard dan sentuh, dunia open world, warga berjadwal, simpan otomatis, file tunggal offline.
- **Yang dibuang:** jalan jauh tanpa isi, teka-teki laci yang jawabannya diserahkan utuh oleh NPC, dan shift cerita 5 orang yang selesai dalam sekali duduk.

## Isi paket

| Berkas | Isi |
|---|---|
| `README.md` | Ringkasan, angka kunci, keputusan, dan serah terima. |
| `01-diagnosis-dan-pilar.md` | Audit angka build sekarang vs build pertama, 4 penyebab hambar, 5 pilar, arti "rasa Stardew" dalam aturan main. |
| `02-spesifikasi-kasir-24.md` | Spesifikasi meja kasir 2.0: aturan pindai, bintang, upah, Alur Toko, Jam Sibuk, retur, promo ganda, shift harian, Mode Lembur, kontrol, umpan balik, edge case. |
| `03-ritme-harian-aktivitas-dan-cerita.md` | Kalender 21 hari, ritme pagi-siang-malam, 4 kegiatan sampingan, relasi dan hadiah, kerangka cerita, kontrak data untuk Tinta dan Bumi. |
| `04-balancing-dan-tabel-angka.md` | Semua tabel angka, model rasio kesabaran, ekonomi tiga profil, kurva Lembur, kriteria lulus terukur. |
| `05-rencana-bertahap-dan-handoff.md` | Irisan build (greget dulu, dunia kemudian), pembagian kerja, risiko, keputusan terbuka, langkah cek. |
| `06-luas-tapi-tidak-hampa.md` | Kontrak kepadatan dunia untuk peta luas: 41 titik isi tetap, warga latar, matriks blok waktu, pagar ekonomi, kriteria lulus, dan gerbang isi zona. |
| `alat/model_kasir_kota.py` | Model dan validator desain (bukan kode produksi). |
| `tabel/parameter-kasir-kota.json` | Semua konstanta, tabel, dan ringkasan model siap dibaca mesin. |
| `tabel/model-shift.csv`, `model-lembur.csv`, `model-profil.csv` | Hasil hitung model. |

## Diagram dua lapis

```mermaid
flowchart TD
    A[Mulai hari 06.00] --> B{Pilih kegiatan}
    B --> C[Pasar pagi / Mancing / Papan Warga]
    B --> D[Shift utama di Meja Kasir]
    D --> E[Pindai, promo, tunai atau QRIS, Alur Toko, Jam Sibuk]
    E --> F[Upah Rupiah, bintang, cerita bergerak]
    C --> G[Antar pesanan, masak menu, ngobrol, hadiah]
    F --> G
    G --> H[Malam: cerita warga, Pasar Malam, atau Lembur]
    H --> I[Tidur, buku harian, hari berikutnya]
    I --> A
```

## Keputusan yang diminta `[putusan]`

1. **Arah dua lapis.** Setujui kasir 2.0 sebagai inti dan kegiatan kota-desa sebagai lauk, tanpa kebun, ternak, atau combat.
2. **Satu mata uang Rupiah.** Ganti "koin" menjadi Rupiah untuk upah, harga, upgrade, hadiah, dan denda. Lebih mudah dipahami pemain awam.
3. **Jam Sibuk dan Alur Toko.** Setujui tips berbasis kombo dan jendela jam sibuk x0,85 sabar serta x1,5 tips.
4. **Mode Lembur dibuka setelah Shift 3** dan memberi hadiah milestone sekali saja (Rp25.000, Rp50.000, Rp100.000), supaya greget arcade terasa lebih awal.
5. **Kerangka 21 hari dan 12 warga inti.** Tinta bebas mengganti nama, peran, dan plot; Gagas hanya mengikat jumlah babak, gerbang hari, dan hadiah mekanis. Bila waktu mepet, turunkan minimum ke 8 warga (4 kota + 4 pinggiran) dengan ambang akhir: bintang tetap >= 30, hati >= 24, warga tuntas >= 6.
6. **Urutan build.** Setujui Irisan 1 "Hari Pertama" dulu (lihat dokumen 05) sebelum membangun seluruh 21 hari, supaya rasa main bisa diuji sebelum konten membengkak.
7. **Kontrak kepadatan dunia.** Setujui aturan dokumen 06: luas peta boleh, asal anggaran titik isi, pengisi rutin, kepadatan orang, dan gerbang isi zona terpenuhi.

## Serah terima

- **Tujuan:** menjawab arahan pemilik 27 Des 2026: gameplay beta pertama yang seru, cerita rasa Stardew Valley di kota dan pinggiran desa, banyak cerita, dan kegiatan selain kasir, tanpa mengulang kesalahan game pertanian.
- **Masukan:** `kasir-24-lembah-kecil/` (README, `site/js/data.js`, `site/js/engine.js`, `site/js/world.js`), `kasir-24/` (README, `site/game.js`), `piagam-tim.md`, `AGENTS.md` repo, `docs/STATUS-RILIS.md`.
- **Hasil:** paket desain di `proyek/kasir-24-kota/desain/` berisi 7 dokumen, 1 skrip model, 1 JSON parameter, dan 3 CSV model. Semua angka dihitung ulang oleh skrip.
- **Catatan/batas:** Gagas tidak menulis kode produksi dan tidak menyentuh file game. Angka rasio waktu layanan adalah asumsi model (1 unit = 1,2 dtk, tunai = 6 dtk, QRIS = 1,8 dtk) yang wajib diukur Vera di build. Tidak ada klaim lulus playtest.
- **Langkah cek:** baca `README.md` ini, lalu `02-spesifikasi-kasir-24.md` dan `04-balancing-dan-tabel-angka.md`; jalankan `python3 proyek/kasir-24-kota/desain/alat/model_kasir_kota.py --cetak`; periksa `tabel/model-shift.csv`.
