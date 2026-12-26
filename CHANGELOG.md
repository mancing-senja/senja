# Changelog

Semua perubahan penting Senja dicatat di sini. Format mengikuti Keep a
Changelog; versi mengikuti `package.json`.

## [Unreleased] — menuju 1.0

### Ditambahkan

- **Simpan dunia solo (`senja.world.v1`)** — hari, jam, cuaca, dan petak
  kebun lokal bertahan setelah reload maupun tab ditutup. Bed yang sudah
  disiram saat ditinggal boleh menuntaskan satu tahap, lalu mengering seperti
  aturan server. `npm run check:world` menguji 62 kasus sanitasi dan
  simpan-muat tanpa browser.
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

- **Tepi air ber-mask (#10)** — kolam roh, rawa, teluk, dan sungai tidak lagi
  digambar sebagai kotak 16px penuh. 47 mask air 8-tetangga (isi-sebagian,
  sudut bulat, takik diagonal) dipanggang ke atlas bersama bidang darat di
  baliknya; teluk dan sungai tetap memakai shader air, dinding batu tetap
  lurus, dan riak/kilau dipotong mengikuti lengkung tepi. Mask dan pilihan
  bidang darat di-cache per peta. Dicek otomatis lewat `npm run check:water`.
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

- **NPC kembali ngobrol sekali sehari (QA BUG-001)** — sakelar uji percakapan
  AI yang tertinggal menyala dimatikan. `met`, `lastDay`, dan memori janji
  atau hadiah dari NPC tersimpan lagi; percakapan kedua di hari yang sama
  dijawab singkat tanpa memanggil AI.
- **Save rusak tidak memacetkan boot (QA BUG-002)** — `senja.day`, jam, cuaca,
  dan petak kebun divalidasi; nilai `abc` atau JSON rusak jatuh ke pagi yang
  aman. `seasonForDay` juga tahan terhadap `NaN`.
- **Selisih waktu frame tidak bisa negatif** — stempel `requestAnimationFrame`
  kadang lebih awal dari `performance.now()` setelah boot lambat; dulu itu
  memundurkan jam dan hujan serta melompatkan hitung mundur cuaca. `dt` kini
  dibatasi 0..0,05 detik.
- **Jam warga ikut jam dunia** — rutinitas NPC membaca jam, hari, dan hujan
  dari simulasi utama (termasuk jam yang dipulihkan dan lompatan waktu uji);
  pembuat karakter menjeda jam. Saat online, waktu room tetap menang.
- **Wajah kustom bertahan** — ganti musim dan sinkron profil tidak lagi
  mengembalikan pemain ke penampilan preset; `senja.look` rusak juga
  dinormalkan ke indeks preset yang aman.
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
  `npm run fight`, dan `node scripts/smoke.mjs` (Chromium headless, termasuk
  asersi baru untuk panduan, milestone, dan pesanan).
- Belum selesai di rilis ini: autotile tepi air (#10), distrik genre kelima
  (#11), dan Papan Sorotan Musim (P2). Paket desain v2 untuk rebalance
  ekonomi, matriks habitat, Pesanan room, Pemulihan Lembah, dan Malam Lampion
  sudah dirakit di branch `feat/lembah-progresi` dan menunggu review/merge
  Pixel. Progres Lembah online masih berumur selama server hidup (belum ada
  penyimpanan room di Supabase); sinkronisasi penuh profil tackle/keranjang
  lintas perangkat tetap pekerjaan Arka/Dika.
