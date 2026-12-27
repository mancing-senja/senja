# Riset Pasar dan Positioning Senja

**Pemilik:** Sari (Riset & Komunitas, Studio Pixel) · **Status:** Draf riset siap dipakai, belum diuji ke pemain
**Basis:** `main@6795e03`, paket desain Gagas (`desain/`), rencana induk Rani (`manajemen/rencana-induk-1.0.md`), dan data publik yang diakses 26 Desember 2026
**Acuan lama:** `proyek-01/riset/riset-pembanding.md` adalah arsip proyek "Lembah Kecil" dan tidak otomatis berlaku untuk Senja. Dokumen ini penggantinya.

## Isi folder

| Berkas | Isi |
|---|---|
| `riset-pasar-dan-positioning.md` | Pembanding terverifikasi, tren pasar, persona, pilar positioning, pesan per audiens, dan prioritas validasi |
| `data-pembanding-2026-12-26.csv` | Angka pembanding yang diambil dari halaman publik Steam pada 26 Desember 2026; harga bisa berubah |
| `riset-mancing-rileks-2026-12.md` | Tambahan 27 Desember 2026: apa yang membuat mancing terasa fun tetapi rileks, berdasarkan 480 kartu ulasan publik Steam dan bacaan cozy games |
| `data-ulasan-mancing-2026-12-27.csv` | Ringkasan sampel 480 kartu ulasan publik Steam (bukan sampel acak); angka hanya untuk membaca tema |
| `../playtest/` | Instrumen playtest Senja yang siap dipakai setelah build final lolos QA |
| `../rilis/` | Copy toko, press kit, FAQ, panduan komunitas, rencana rilis, template komunikasi, dan daftar klaim yang harus dicek |

## Tiga hal yang perlu diingat Pixel dan pemilik

1. **Senja tidak bersaing di kolam "life-sim pertanian" secara langsung.** Pesaing terdekatnya adalah game mancing santai: WEBFISHING untuk sisi sosial dan Cast n Chill untuk sisi pixel santai. Senja punya ruang di antara keduanya: mancing sebagai menu utama, tujuan harian yang jelas, kebun dan pemulihan room, serta bisa dimainkan langsung dari browser dan HP.
2. **Pasar Indonesia sangat mobile-first.** Survei Jakpat (September 2025, 1.203 responden) mencatat 96% responden memakai HP untuk main game, dibanding 28% PC/laptop. Browser, lanskap HP, dan kontrol sentuh adalah alasan produk, bukan pelengkap.
3. **Klaim pemasaran harus menunggu bukti.** Fitur di branch yang belum di-merge dan perangkat fisik yang belum diuji belum boleh ditulis sebagai fakta publik. Semua klaim sudah dipetakan di `../rilis/07-klaim-dan-verifikasi.md`.

## Label status yang dipakai

- `[MAIN]` sudah ada di `main@6795e03`.
- `[BRANCH]` sudah dikerjakan di branch tim, belum di-merge ke `main`.
- `[TARGET]` janji desain 1.0, belum dirakit.
- `[RISET]` fakta publik bersumber, diakses 26 Desember 2026.
- `[HIPOTESIS]` dugaan kerja yang wajib diuji lewat playtest.

## Tambahan 27 Desember 2026: riset mancing rileks

- `riset-mancing-rileks-2026-12.md` membaca 6 judul pembanding (Stardew Valley, Fields of Mistria, Roots of Pacha, Cast n Chill, WEBFISHING, DREDGE) lewat 480 kartu ulasan publik Steam, ditambah studi cozy games dan desain fishing minigame.
- Temuan utama: pemain santai mencari tantangan kecil yang aman, bukan aktivitas kosong. Lapisan Tepat Riak, Goda Ikan, dan Kartu Hidup sudah searah, tetapi klaim "lebih hidup" dan "lebih santai" tetap hipotesis sampai diuji.
- Instrumen ujinya ada di `../playtest/09-uji-mancing-rileks.md` dengan alat `../playtest/alat/hitung-mancing-rileks.mjs`.
- Belum ada peserta yang direkrut atau dihubungi. Putaran eksternal tetap menunggu izin pemilik (KEP-S-011).
