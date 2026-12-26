# Changelog

Semua perubahan penting Senja dicatat di sini. Format mengikuti Keep a
Changelog; versi mengikuti `package.json`.

## [Unreleased] — menuju 1.0

### Ditambahkan

- **Pemulihan Lembah (`L`)** — progres bersama per room lewat Poin Lembah:
  sumbangan 100 / 500 / 2.000 koin (konfirmasi dua tekan untuk 500 ke atas) dan
  hadiah pesanan. Empat tahap: Lapak Ramai (diskon 10% di kios pancing dan
  papan bibit), Dermaga Terang (ikan 70+ di Dermaga Tua ×1,25), Kebun Berbunga
  (petak kebun 12 → 16), dan Lembah Pulih (Pesta Raya saat Malam Lampion).
  Panel menampilkan progres tahap, hadiah berikutnya, dan tiga penyumbang
  teratas. Online disinkronkan server room selama server hidup; offline
  tersimpan per room di `localStorage`.
- **Malam Lampion** — tiap hari ke-7 musim pada pukul 0,66–0,86: Ikan Lentera
  ×3 di semua perairan, hadiah koin pesanan ×1,5 (dibulatkan ke bawah ke
  kelipatan 5) dan poin +5, pengumuman feed, serta Pesta Raya (ikan 90+ ×1,5)
  bila Lembah sudah Pulih.
- **Ekonomi & habitat v2** — koin awal 90, 5 joran (Serat 700, Danau 2.800,
  Senja 8.500, Lembah 19.000), harga senar/kail/umpan baru, servis alat
  maksimal 2.000 koin, 6 tanaman dengan harga dan tempo tumbuh berbeda,
  bibit darurat 2 Cabai gratis sekali sehari, `biteMul` 7 spot, pengali khas
  3 distrik + 3 perairan distrik (Parit Benteng Lama, Dermaga Neon, Kolam
  Rimbun Cahaya), dan temuan 6 barang ×4 lebih sering di air dangkal.
- **Pesanan Warga (`O`)** — tiga permintaan harian per room yang sama untuk
  semua pemain: satu ikan, satu hasil panen, dan satu permintaan grade atau
  tempat. Deterministik dari kode room + hari, bisa disetor offline dengan
  tombol `1`/`2`/`3`, memberi koin, bonus 3/3 (koin + umpan cacing), dan
  meninggalkan ingatan hadiah di warga pemberi.
- **Langkah Koleksi** — 23 tonggak sekali-saja untuk 80 ikan asli, mencakup
  jumlah spesies dan grade terbaik yang pernah didaratkan. Hadiah koin, umpan
  kilau, dan gelar dari Pemancing Baru sampai Legenda Lembah. Barang temuan
  dan sampah tidak dihitung sebagai spesies.
- **Panduan Hari Pertama** — enam langkah HUD tidak memblokir untuk pemain
  baru (ngobrol, tangkap ikan, jual, beli bibit, tanam dan siram, baca satu
  catatan). Selesai semuanya memberi 100 koin dan 6 lempar umpan cacing.
  Profil lama melewati panduan tanpa hadiah mundur.
- **Simpan lokal kebun** (`senja.farm.v1`) — koin, jumlah tangkapan, jurnal,
  bibit, hasil panen, dan isi keranjang bertahan saat reload maupun mode solo
  tanpa server. Profil server tetap digabung di atasnya saat online.
- **Lembar MENU sentuh** — tombol `MENU` di HP membuka tombol sekali-tap
  untuk Pesanan, Papan, Umpan, Drag, Rod action, Ukuran kail, Ganti, Perahu,
  Pemain, Karakter, Suara, Undang, dan zoom. Tombol tetap di layar tidak
  berubah.
- **Konten warga dan sejarah** — delapan catatan sejarah baru (dua per
  wilayah) dan perluasan kolam kalimat di empat register dialog; total
  kalimat warga naik dari sekitar 213 menjadi 413.
### Diubah

- **Pesanan daring & Poin Lembah** — klaim pesanan online melewati server
  (quote → klaim → konsumsi keranjang) sehingga satu pesanan tidak bisa
  disetor dua kali; setoran memberi 20–45 poin, bonus 3/3 menjadi +25 poin
  dan 5 lempar Udang Sungai. Permintaan tempat mencakup 10 perairan; daftar
  ikan pesanan mengikuti 41 ikan layak dari matriks desain. Hadiah panen
  mengikuti harga jual baru (1 bila ≥120, selain itu 2).
- **Langkah Koleksi** — 26 tonggak: tambah tangga landing mulus 10/40/80
  (300/1.200/3.000 koin) dan samakan hadiah umpan spesies dengan paket desain
  (Cacing di 5, Serangga di 20, Udang di 35, Kilau di 50 dan 65).
- **Kebun & alat** — room memegang 16 record petak (12 aktif, 4 terkunci
  sampai Kebun Berbunga), `findPrompt` menolak petak terkunci, server menolak
  `plot` pada petak terkunci, dan pertumbuhan server/solo memakai `growMul`
  per tanaman dari `src/shared/crops.ts`.
- **Papan komunitas & bantuan** — papan menampilkan ringkasan poin Lembah;
  panel bantuan memuat `L` dan `1/2/3`; lembar MENU HP mendapat tombol
  **LEMBAH** dan **SETOR 1/2/3**.
- **Smoke test** — port bisa diganti lewat `SMOKE_PORT` dan `SENJA_PORT`
  supaya bisa jalan bersamaan dengan pekerja lain.
- **Halaman Benteng Lama (#6)** — kandang kuda, reruntuhan kapel dengan
  jendela mawar bolong, tangga naik ke tembok, sumur, tumpukan kayu bakar,
  dan gerobak rusak; tapak tabrakan dirapikan dan ubin cobble dibuat lebih
  tenang.
- **Dermaga Neon (#7)** — barisan blok dengan enam profil tinggi berbeda,
  gang selebar 2–3 tile, papan neon di mulut gang, genangan pantul neon,
  dan siluet menara jauh berkabut yang digambar sebagai lapisan latar.
  Lingkungan sekitar tetap memakai palet 78 warna yang sama.
- **Fishing Gameplay V2 (PR #63)** — fase nibble sebelum strike, hook timing,
  reel momentum, pump-and-reel, drag (F) yang bisa diatur saat fight, rod
  action (T), ukuran kail (Y), empat jenis umpan (R), toko pancing dengan
  kategori dan servis, kondisi joran/senar/kail, stamina dan reserve burst
  ikan, kualitas landing, cuaca dan jalur cast yang memengaruhi gigitan,
  catatan lapangan, serta migrasi save v1.

### Diperbaiki

- Peti penjualan dan papan bibit kini memakai penanda `role` eksplisit.
  Sebelumnya pencarian `props.find()` mengambil peti dekoratif dan tiang
  neon pertama karena daftar prop diurutkan per `y`, sehingga menjual dan
  membeli bibit tidak selalu berada di tempat yang dimaksud.
- Panel bantuan (`H`) diringkas menjadi 15 baris berkelompok dan muat di
  layar 320×180 tanpa baris bawah terpotong.
- Tiga penanda lore lama yang sebelumnya jatuh di air/tembok dipindahkan; satu
  penanda baru juga disesuaikan. Ke-24 fragmen sekarang terpasang di tile
  unik yang bisa dijangkau.
- `npm run fight` kini memakai RNG berbenih tetap sehingga hasil simulasi
  sama tiap jalan dan tidak lagi gagal acak di CI.
- Workflow sekali-pakai `vercel-bundle.yml` dari branch v2 dihapus; deploy
  memakai integrasi Git Vercel yang sudah ada.

### Catatan rilis

- Semua pemeriksaan dijalankan di lokal: `npm run typecheck`, `npm run build`,
  `npm run fight`, dan `node scripts/smoke.mjs` (Chromium headless, termasuk
  asersi baru untuk panduan, milestone, dan pesanan).
- Belum selesai di rilis ini: autotile tepi air (#10), distrik genre kelima
  (#11), dan Papan Sorotan Musim (P2). Paket desain v2 untuk rebalance
  ekonomi, matriks habitat, Pesanan room, Pemulihan Lembah, dan Malam Lampion
  sudah dirakit di branch `feat/lembah-progresi` dan menunggu review/merge
  Pixel. Progres Lembah online masih berumur selama server hidup (belum ada
  penyimpanan room di Supabase); sinkronisasi penuh profil tackle/keranjang
  lintas perangkat tetap pekerjaan Arka/Dika.
