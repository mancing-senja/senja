# Changelog

Semua perubahan penting Senja dicatat di sini. Format mengikuti Keep a
Changelog; versi mengikuti `package.json`.

## [Unreleased] - menuju 1.0

### Ditambahkan

- **Fishing Gameplay V2 (PR #63)** - fase nibble sebelum strike, hook timing,
  reel momentum, pump-and-reel, drag (`F`) yang bisa diatur saat fight, rod
  action (`T`), ukuran kail (`Y`), empat jenis umpan (`R`), toko pancing dengan
  kategori dan servis, kondisi joran/senar/kail, stamina dan reserve burst ikan,
  kualitas landing, cuaca dan jalur cast yang memengaruhi gigitan, catatan
  lapangan, serta migrasi save v1.
- **Pesanan Warga (`O`)** - tiga permintaan harian per room: satu ikan, satu
  hasil panen, dan satu permintaan grade atau tempat dari 41 ikan layak dan 10
  perairan. Saat online klaim lewat server (quote, klaim, baru keranjang
  dikonsumsi) sehingga tidak bisa disetor dua kali; offline tetap jalan lokal.
  Tiap setoran memberi koin dan Poin Lembah (20-45), bonus 3/3 memberi +25 poin
  dan 5 lempar Udang Sungai, dan warga mengingat hadiahnya.
- **Pemulihan Lembah (`L`)** - progres bersama per room dengan Poin Lembah:
  sumbangan 100 / 500 / 2.000 koin (konfirmasi dua tekan untuk 500 ke atas),
  batas 3.000 poin, dan papan tiga penyumbang teratas. Empat tahap: Lapak Ramai
  (diskon 10% di kios pancing dan papan bibit), Dermaga Terang (ikan 70+ di
  Dermaga Tua x1,25), Kebun Berbunga (petak kebun 12 menjadi 16), dan Lembah
  Pulih (Pesta Raya saat Malam Lampion). Online disinkronkan server room selama
  server hidup; offline tersimpan per room di `localStorage`.
- **Malam Lampion** - tiap hari ke-7 musim pada pukul 0,66-0,86: Ikan Lentera
  x3 di semua perairan, hadiah koin pesanan x1,5 (dibulatkan ke bawah ke
  kelipatan 5) dan poin +5, banner serta pengumuman feed, dan Pesta Raya (ikan
  bernilai 90+ x1,5) bila Lembah sudah Pulih.
- **Langkah Koleksi** - 26 tonggak sekali-saja untuk 80 ikan asli, termasuk
  tangga landing mulus 10/40/80 dan hadiah umpan sesuai tangganya. Barang temuan
  dan sampah tidak dihitung sebagai spesies. Gelar dari Pemancing Baru sampai
  Legenda Lembah.
- **Panduan Hari Pertama** - enam langkah HUD untuk pemain baru (ngobrol,
  tangkap ikan, jual, beli bibit, tanam dan siram, baca catatan). Selesai
  semuanya memberi 100 koin dan 6 lempar umpan cacing; profil lama melewatinya
  tanpa hadiah mundur.
- **Ekonomi dan habitat v2** - koin awal 90, 5 joran (Bambu, Serat, Danau,
  Senja, Lembah), harga senar/kail/umpan baru, servis alat maksimal 2.000 koin,
  6 tanaman dengan harga dan tempo tumbuh sendiri, bibit darurat 2 Cabai gratis
  sekali sehari, `biteMul` 7 spot, pengali khas 3 distrik dan 3 perairan
  distrik (Parit Benteng Lama, Dermaga Neon, Kolam Rimbun Cahaya), temuan 6
  barang lebih sering di air dangkal, serta 16 record petak kebun (12 aktif, 4
  terkunci sampai Kebun Berbunga).
- **Simpan dunia solo (`senja.world.v1`)** - hari, jam, cuaca, dan petak kebun
  lokal bertahan setelah reload maupun tab ditutup. Bed yang sudah disiram saat
  ditinggal boleh menuntaskan satu tahap, lalu mengering seperti aturan server.
  Jam warga mengikuti jam dunia, dan `npm run check:world` menguji 62 kasus
  sanitasi dan simpan-muat tanpa browser.
- **Simpan lokal kebun (`senja.farm.v1`)** - koin, jumlah tangkapan, jurnal,
  bibit, hasil panen, dan isi keranjang bertahan saat reload maupun mode solo.
- **Audio v2** - empat tema distrik adaptif (pastoral, medieval, cyber, fantasy)
  dengan crossfade saat pindah distrik, aransemen mengikuti jam dan hujan, tiga
  bus (Musik, Efek, Alam) dengan limiter, ambience berlapis, dan seluruh SFX
  sintetis. Panel volume (`U` atau tombol `VOLUME` di lembar MENU HP) memuat
  slider Musik/Efek/Alam, tombol bisukan `M`, dan tersimpan di `senja.audio.v1`.
  Detail di `docs/AUDIO.md`; `scripts/audio-check.mjs` menjalankan 29 cek audio.
- **Tepi air ber-mask (#10)** - 47 mask air 8-tetangga (556 sprite) untuk kolam
  roh, rawa, teluk, dan sungai, dengan bidang darat di baliknya, riak/kilau yang
  mengikuti lengkung tepi, dan cache per peta. Dicek lewat `npm run check:water`.
- **Shell UI dan kontrol HP** - satu panel aktif dalam satu waktu, panel
  mengunci gerak/mancing dan menarik kail, `Esc` menutup lapisan teratas, scrim
  gelap 97%, toast pindah ke tengah-atas, dan label nama tidak menumpuk. Di HP
  tombol dunia diganti bar kontekstual (`SETOR 1/2/3`, `SUMBANG 100/500/2.000`,
  panah + `LIHAT`, `KEMBALI`/`TUTUP JURNAL`, `1/2/3/JAWAB`, panah + `ACAK`/
  `MULAI`). Lembar MENU 5 kolom memuat Pesanan, Lembah, Papan, Umpan, Drag, Rod,
  Kail, Ganti, Perahu, Pemain, Karakter, Suara, Volume, Undang, dan zoom. Plus
  label ARIA, live region `#sr-status`, dan `prefers-reduced-motion`.
  `npm run check:ui` menjalankan 69 cek Chromium; panduan di `docs/UI_UX.md`.
- **Konten warga, sejarah, dan AI** - 23 kartu warga dengan suara orang pertama
  (kalimat pertama, diri, cerita, pesanan, hadiah), perluasan kolam register
  dialog, 4 benang lore baru (total 28 catatan, 28/28 penanda unik terjangkau),
  teks pesanan yang muat di panel, memori hadiah yang muncul lagi saat ngobrol,
  dan `persona` warga dikirim ke `/api/npc-talk` serta `/api/npc-thought`.
  Detail di `docs/CERITA.md` dan `docs/NPC_AI.md`.
- **Seni** - halaman Benteng Lama (#6): kandang kuda, kapel runtuh dengan jendela
  mawar bolong, tangga tembok, sumur, kayu bakar, gerobak rusak; Dermaga Neon
  (#7): enam profil blok, gang 2-3 tile, papan neon, genangan pantul, siluet
  menara jauh. Aktor dan potret diperbarui dari lembar referensi pemilik
  (`docs/ART-REFERENCE.md`).
- **Dokumen dan alat** - `docs/QA.md` dan `scripts/qa-audit.mjs` (audit QA),
  paket desain sistem Gagas (`desain/`), paket desain dunia Bumi
  (`desain-dunia/`), paket manajemen Rani (`manajemen/`), serta riset pasar,
  kit playtest, dan kit rilis Sari (`docs/riset/`, `docs/playtest/`,
  `docs/rilis/`).

### Diubah

- **Rombak visual total ("Mimpi Senja")** - palet 78 warna, keyframe cahaya,
  shader langit-air, dan post bloom dirombak; aktor menjadi chibi anime
  32×48 di `actor.ts` (rambut bervolume, mata besar, lengan dan pakaian
  berlapis, rok, sneaker), potret 64×64 ditulis ulang dengan iris tiga tone,
  catchlight, lock rambut, dan topi/kerudung yang jelas; rumput dan tanah
  dibuat lebih tenang, seperlima pohon menjadi sakura, kuay mendapat jendela
  neon, rail atap, blade sign, puddle lebih hidup, dan glow blok; Rimbun
  Cahaya menjadi loam biru-hijau gelap dengan kolam violet beriak. Panel
  kanvas memakai kartu kaca beraksen, layar BIKIN KARAKTER punya latar senja,
  dan veil boot di-restyle. Detail di `docs/VISUAL-OVERHAUL.md`.
- **Musik dan suara** tidak lagi generatif per area saja: tema distrik ditulis
  sebagai data dan dijadwalkan ke `AudioContext`, dengan crossfade dua band dan
  adaptasi jam/hujan.
- **Papan komunitas dan bantuan** - papan menampilkan ringkasan poin Lembah;
  bantuan tetap 15 baris berkelompok dan muat di 320x180 untuk desktop maupun
  salinan khusus sentuh.
- **Halaman Benteng Lama dan Dermaga Neon** - tapak tabrakan dirapikan, ubin
  cobble dibuat lebih tenang, dan lingkungan sekitar tetap memakai palet 78
  warna.

### Diperbaiki

- **Karakter kustom tidak lagi menimpa preset 0** - `charKey()` memakai
  `look % LOOK_COUNT`, sehingga slot kustom (12) terlipat ke 0 dan Pak Umar
  ikut memakai penampilan pemain; kunci kini memakai indeks apa adanya
  (hue jaringan tetap 0..11).
- **NPC kembali ngobrol sekali sehari (QA BUG-001)** - sakelar uji percakapan
  AI yang tertinggal menyala dimatikan; `met`, `lastDay`, dan memori janji atau
  hadiah tersimpan lagi.
- **Save rusak tidak memacetkan boot (QA BUG-002)** - `senja.day`, jam, cuaca,
  dan petak kebun divalidasi; nilai rusak jatuh ke pagi yang aman.
- **Selisih waktu frame tidak bisa negatif** dan jam warga, cuaca, serta
  musim mengikuti jam dunia yang dipulihkan.
- **Wajah kustom bertahan** saat ganti musim dan sinkron profil.
- **Panel dan notifikasi tidak bertabrakan** - notifikasi pindah ke tengah-atas
  dengan latar sendiri, teks panjang turun ke dua baris, dialog bisa ditutup
  lebih awal, dan panel punya scrim gelap.
- **Lembar MENU HP tidak mengunci diri sendiri** - lembar di atas kedua baris
  tombol; `MENU` tetap terlihat dan berfungsi sebagai tombol tutup, dan menutup
  saat panel dibuka atau dunia disentuh.
- **Panel, dialog, dan jurnal memakai satu shell** - membuka panel saat mancing
  menarik kail lebih dulu dan membekukan input pemain sampai panel ditutup;
  `H`/`K` tidak lagi membuka panel di belakang pembuat karakter.
- **Petunjuk keyboard tidak muncul di HP**, dan tombol sekunder HP punya bar
  kontekstual sehingga tidak menutupi panel.
- **Peti penjualan dan papan bibit memakai penanda `role` eksplisit**; sebelumnya
  pencarian `props.find()` bisa mengambil peti dekoratif atau tiang neon.
- **Penanda lore** - tiga penanda lama dan satu penanda baru dipindahkan; ke-28
  fragmen kini terpasang di tile unik yang bisa dijangkau.
- **`npm run fight`** memakai RNG berbenih tetap sehingga hasil simulasi sama
  tiap jalan dan tidak gagal acak di CI.
- **Penanda warna generator aktor** tidak lagi bertabrakan; topi cokelat Petani
  dan Perantau kembali memakai warna yang dimaksud dan karakter kustom tidak
  ikut berubah.
- **Workflow sekali-pakai `vercel-bundle.yml`** dihapus; deploy memakai
  integrasi Git Vercel yang sudah ada.

### Catatan rilis

- Pemeriksaan lokal yang lulus di tree gabungan: `npm run typecheck`,
  `npm run build`, `npm run fight` (`all good`), `npm run check:water`
  (47 mask, 556 sprite), `npm run check:world` (62 cek), `npm run check:gameplay`
  (9 cek), `npm run check:ui` (69 cek), `scripts/audio-check.mjs` (29 cek), dan
  `npm run smoke` (`Smoke test OK - 1281x720, 12803 props, 7 spots`).
- Uji browser tambahan di tree gabungan: setor pesanan online sampai
  `order:accept`, sumbang Lembah (`1` = -100 koin, +10 poin), panel volume `U`
  dan `Esc`, serta panel Lembah dan volume lewat lembar MENU HP.
- `npm run qa` (audit Vera untuk baseline `6795e03`) masih memakai asumsi lama
  (koin awal 60, 12 petak, 14 tombol MENU, urutan bibit, bonus 6 cacing) dan
  berhenti di alur HP lama: 61 lulus, 13 gagal, 3 peringatan. Skrip perlu
  diselaraskan ke desain v2 sebelum dijadikan gerbang rilis.
- Langkah CI untuk `check:water`, `check:world`, `check:gameplay`, dan
  `check:ui` belum masuk `.github/workflows/ci.yml` karena token push di
  lingkungan ini tidak punya izin `workflow`; CI saat ini tetap menjalankan
  typecheck, fight, build, dan smoke.
- Belum selesai di rilis ini: distrik genre kelima (#11, baru desain dunia dan
  desain sistem), Papan Sorotan Musim (P2), dan persistensi progres room ke
  Supabase (progres Lembah dan klaim pesanan online masih di memori server dan
  mulai dari nol setelah restart). Playtest manusia dan uji perangkat nyata
  belum dilakukan.
- Live site `https://senja-zeta.vercel.app` masih menyajikan bundle lama
  (`index-UX5TD7o4.js`); perlu trigger deploy atau cek integrasi Git Vercel
  setelah `main` di-push.
