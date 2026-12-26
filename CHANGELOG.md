# Changelog

Semua perubahan penting Senja dicatat di sini. Format mengikuti Keep a
Changelog; versi mengikuti `package.json`.

## [Unreleased] — menuju 1.0

### Ditambahkan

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

- **Tepi air ber-mask (#10)** — kolam roh, rawa, teluk, dan sungai tidak lagi
  digambar sebagai kotak 16px penuh. 47 mask air 8-tetangga (isi-sebagian,
  sudut bulat, takik diagonal) dipanggang ke atlas bersama bidang darat di
  baliknya; teluk dan sungai tetap memakai shader air, dinding batu tetap
  lurus, dan riak/kilau dipotong mengikuti lengkung tepi. Mask dan pilihan
  bidang darat di-cache per peta. Dicek otomatis lewat `npm run check:water`.
- **Halaman Benteng Lama (#6)** — kandang kuda, reruntuhan kapel dengan
  jendela mawar bolong, tangga naik ke tembok, sumur, tumpukan kayu bakar,
  dan gerobak rusak; tapak tabrakan dirapikan dan ubin cobble dibuat lebih
  tenang.
- **Dermaga Neon (#7)** — barisan blok dengan enam profil tinggi berbeda,
  gang selebar 2–3 tile, papan neon di mulut gang, genangan pantul neon,
  dan siluet menara jauh berkabut yang digambar sebagai lapisan latar.
  Lingkungan sekitar tetap memakai palet 78 warna yang sama.
- **Aktor dan potret dari lembar referensi**: siluet rambut lebih tegas
  (`short` kini benar-benar pendek, `bob`/`tied`/`crop` dibedakan), lengan
  panjang untuk hoodie/jaket/tunik, rok untuk preset pedagang dan gadis, sol
  sepatu, serta kilau rambut di aktor. Potret memakai iris tiga tone dengan
  kilau, kelopak bawah tipis, dan mulut yang terbaca. Lihat
  [`docs/ART-REFERENCE.md`](docs/ART-REFERENCE.md).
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
- Penanda warna di generator aktor tidak lagi bertabrakan: topi cokelat
  Petani dan Perantau kembali memakai warna yang dimaksud, dan karakter
  kustom dengan warna baju yang sama dengan indeks penanda tidak ikut
  berubah.
- Workflow sekali-pakai `vercel-bundle.yml` dari branch v2 dihapus; deploy
  memakai integrasi Git Vercel yang sudah ada.

### Catatan rilis

- Semua pemeriksaan dijalankan di lokal: `npm run typecheck`, `npm run build`,
  `npm run fight`, `npm run check:water`, dan `npm run smoke` (Chromium
  headless, termasuk asersi baru untuk panduan, milestone, dan pesanan).
  `npm run smoke` menerima `SENJA_SMOKE_PORT`/`SENJA_PORT` kalau port default
  4173/8787 sedang dipakai.
- Belum selesai di rilis ini: distrik genre kelima (#11). Rencana desain
  lanjutan untuk pesanan room, Pemulihan Lembah, Malam Lampion, rebalance
  ekonomi, dan matriks habitat ada di `desain/README.md` (paket desain Gagas,
  sudah di-merge sebagai peta jalan, belum dirakit).
