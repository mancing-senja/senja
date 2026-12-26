# Ide issue buat yang baru gabung

Issue dari daftar ini sudah dibuat di GitHub dengan label masing-masing, jadi
kalau mau ambil salah satu, komentar di issue-nya dulu biar nggak dobel.

## Masih terbuka

- **#3 Perbanyak kalimat warga.** `game/registers.ts`. Tiap topik yang
  kalimatnya cuma 3-4 bakal kerasa cepet berulang. Nambah ke kolam yang
  sudah ada ga perlu nyentuh kode lain sama sekali. Label: `good first issue`.
- **#4 Tulis catatan sejarah baru.** `game/lore.ts`. Bikin yang ninggalin
  pertanyaan, bukan yang menjelaskan. Boleh bertentangan sama catatan lain.
  Label: `good first issue`.
- **#6 Halaman benteng masih terlalu kosong.** Tambah kandang kuda, reruntuhan
  kapel, tangga ke atas tembok. Generator batu sudah ada di `art/keep.ts`
  dan `art/genre.ts`.
- **#7 Blok cyberpunk masih berat.** Atur ulang jarak dan ketinggian blok di
  `buildQuay()` (`world/map.ts`) biar ada gang yang kelihatan dan siluet
  langitnya naik-turun.
- **#10 Tepi air masih tangga kotak.** Lip tepi air yang bergerigi sudah
  membantu siluet, tapi tile air masih mengikuti grid 16px. Pekerjaan
  lanjutannya: panggang set mask tepi isi-sebagian (sudut, lurus, takik),
  terus pilih per tile dari pola tetangganya, kayak autotiler.
- **#11 Buktiin sistem distrik: tambah genre kelima.** Tambah satu entri di
  `world/districts.ts` plus generator art-nya, tanpa nyentuh renderer, roll
  ikan, atau sistem dialog. Kalau butuh ngubah salah satunya, berarti ada
  abstraksi yang bocor; laporin.

## Sudah selesai

- #1 Tambah 3 jenis ikan baru
- #2 Tambah tanaman kebun selain 4 yang ada
- #5 Warung desa bisa jual-beli
- #8 Animasi NPC berkebun
- #9 Potret karakter terpasang di panel dialog
