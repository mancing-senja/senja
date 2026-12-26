# Changelog

Semua perubahan penting Senja dicatat di sini. Format mengikuti Keep a
Changelog; versi mengikuti `package.json`.

## [Unreleased] — menuju 1.0

### Ditambahkan

- **Shell UI & kontrol HP kontekstual** — `Ui` sekarang memegang satu panel
  aktif pada satu waktu: membuka panel mengunci input dunia dan menarik kail,
  `Esc` menutup lapisan teratas (detail ikan dulu, lalu jurnal), dan panel
  lain langsung berganti tanpa menumpuk. Di HP, tombol dunia diganti bar
  konteks (`SETOR 1/2/3`, panah + `LIHAT`, `KEMBALI`/`TUTUP JURNAL`,
  `1/2/3/JAWAB` untuk dialog, panah + `ACAK`/`MULAI` untuk pembuat karakter)
  yang dihitung terhadap tinggi nyata layar. Lembar `MENU` jadi 5 kolom dan
  tetap bisa ditutup lewat tombol `MENU` sendiri, tap dunia, atau `Esc`.
- **Panduan UI/UX & cek otomatis** — `docs/UI_UX.md` mencatat peta layar,
  ukuran HUD/panel, mode shell HP, aturan aksesibilitas, dan langkah integrasi
  panel baru. `npm run check:ui` menjalankan 69 pemeriksaan Chromium untuk
  desktop dan beberapa ukuran HP.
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

- **Panel dan notifikasi tidak lagi bertabrakan** — notifikasi pindah ke
  tengah-atas dengan latar sendiri, turun satu baris bila panduan aktif, dan
  teks panjang turun ke dua baris tanpa menutupi jam atau dompet. Panel punya
  scrim gelap dan isi 97% supaya teks dunia tidak membayang menembusnya.
- **Nama di dunia tidak menumpuk** — label pemain lokal tetap di posisinya,
  label warga/pemain lain digeser satu baris saat berdekatan, sehingga
  "Mbah Tarno" dan "Tester (kamu)" tidak lagi menyatu.
- **Lembar MENU HP tidak lagi mengunci diri sendiri** — lembar diletakkan di
  atas kedua baris tombol, `MENU` tetap terlihat dan berfungsi sebagai tombol
  tutup; lembar juga menutup saat panel dibuka atau dunia disentuh.
- **Dialog di HP tidak tertutup tombol** — panel dialog dan potret diangkat di
  atas bar dialog; kalimat penutup tanpa pilihan bisa ditutup lebih awal
  dengan `ESC`/`TUTUP`.
- **Petunjuk keyboard tidak muncul di HP** — strip `wasd jalan · ...`
  desktop tidak lagi menumpuk di belakang tombol sentuh; bantuan di HP
  memakai salinan khusus sentuh.
- **Membuka panel saat mancing menarik kail lebih dulu** dan membekukan input
  pemain sampai panel ditutup; `H`/`K` tidak lagi membuka panel di belakang
  layar pembuat karakter.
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
- Belum selesai di rilis ini: autotile tepi air (#10) dan distrik genre kelima
  (#11). Rencana desain lanjutan untuk pesanan room, Pemulihan Lembah, Malam
  Lampion, rebalance ekonomi, dan matriks habitat ada di `desain/README.md`
  (paket desain Gagas, sudah di-merge sebagai peta jalan, belum dirakit).
