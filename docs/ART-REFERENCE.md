# Referensi seni: sprite dan potret Senja

Catatan arah seni dari enam lembar referensi yang dikirim pemilik (26 Des
2026), dan cara pelajarannya dipakai di generator Senja. Semua aktor, potret,
dan dunia tetap digambar kode saat boot dari palet 112 warna (78 inti + 34
aksen Afterglow). Lembar referensi lalu dikembangkan jadi rombak total di
[docs/VISUAL-OVERHAUL.md](VISUAL-OVERHAUL.md). Dokumen ini bukan lisensi
untuk menyalin karakter di lembar referensi.

## Lembar yang dibaca

| Berkas | Isi pelajaran |
| --- | --- |
| Gadis lila 67×31 px | Proporsi chibi besar kepala, rambut satu massa tebal dengan pita kilau, gaun/rok pendek, sepatu berujung jelas. |
| Kevin Pixel Character Reference Sheet | Empat sudut pandang, potret 3/4 dengan mata besar dan iris bergradasi, pakaian kasual berlapis (hoodie, kaus, kargo, sneaker), palet tertutup. |
| Panduan Razan Neon | Aturan teknis: sumber sprite harus PNG kotak per tile, garis pinggul per arah, jalan 6 frame dengan angkat badan 1 px dan kaki 1 px, gerakan konservatif. Neon dipakai untuk garis tipis dan pantulan aspal basah, bukan bidang luas. Peringatan kompresi JPEG tidak berlaku untuk Senja karena tidak ada sprite raster di repo. |
| Gadis 2022 (dua lembar) | Siluet rambut dan pakaian yang berbeda antar tokoh (cardigan krem, rok gelap, tas, jepit rambut, sneaker), varian ekspresi dan pose alat. |
| Atlas Dunia Pixel | Tile 16×16 yang bisa disambung, autotile air, properti kecil sampai besar, bangunan 48×48 ke atas, pohon dan lampu dengan skala jelas, palet besar dipecah jadi ramp. |

Nama dan karakter di lembar referensi tidak dipakai. Yang diambil hanya
keputusan bentuk, warna, dan cara menyajikan lembar karakter.

## Yang diterapkan di Senja

### Aktor dunia (`src/client/art/character.ts`)

- **Tetap 16×24 px**, bukan 48×48. Satu tile 16 px, kamera internal 320×180,
  dan collision grid mengharapkan aktor setinggi satu setengah tile. Skala
  referensi 48×48 akan menaikkan badan jadi tiga tile dan mengubah collision,
  anchor, serta kamera. Itu keputusan Pixel dan Arka, bukan perubahan art
  biasa.
- **Tiga arah** (depan, samping, belakang); samping dicermin untuk kiri.
  Referensi memakai empat arah, tetapi pose Senja simetris sehingga cermin
  menghasilkan siluet yang sama.
- **Rambut** memakai tiga tone (bayangan, isi, kilau). Gaya `short` sekarang
  benar-benar pendek dan berhenti di telinga; sebelumnya cabang itu menggambar
  rambut panjang sampai bawah kanvas, sama seperti `bob`. `bob` punya ujung
  yang melebar di rahang, `tied` punya ekor dengan pengikat, `crop` hanya rim
  tipis. Kilau dipasang terputus di ubun-ubun dan hanya pada rambut yang
  memang kelihatan (topi dan tudung menekannya).
- **Pakaian berlapis**: hoodie, jaket, dan tunik kini berlengan panjang sampai
  pergelangan dengan tangan terlihat, kemeja tetap berlengan pendek. Hoodie
  punya lipatan leher dan garis saku, jaket punya garis zipper dan kerah,
  tunik punya sabuk. Palang terang selebar enam piksel di dada diganti kerah
  dua piksel.
- **Rok** dipakai dua preset yang deskripsinya memang menyebut rok (pedagang
  dan gadis). Siluet rok krem dan rok gelap kini berbeda dari celana.
- **Sol sepatu** satu baris terang di bawah sepatu gelap (atau baris slate di
  bawah sepatu terang) supaya kaki tidak terbaca sebagai dua balok warna.
  Berlaku untuk celana; di rok baris terakhir tetap sepatu utuh.
- **Penanda warna** tidak lagi bertabrakan. Dulu topi yang memakai `WoodDk`
  atau `WoodDp` (indeks 9 dan 10) ikut tertukar oleh penanda rambut dan
  sepatu, sehingga topi cokelat Petani berubah jadi rambut dengan pita warna
  sepatu. Sekarang semua penanda base diganti sekali jalan sebelum pass topi,
  rambut, dan pakaian menggambar warna akhir.

### Potret percakapan (`src/client/art/portrait.ts`)

- **Mata**: iris lima piksel (mata dekat) dan empat piksel (mata jauh) dengan
  tiga tone yang ditulis eksplisit: bayangan atas, isi, dan dasar terang,
  plus satu piksel kilau putih di dalam iris. Sebelumnya tone didapat dengan
  menggeser indeks pada ramp umum, sehingga mata cokelat kadang memakai warna
  kulit dan kiri-kanan tidak seragam.
- **Kelopak dan mulut**: kelopak atas satu baris tebal, bawahnya bayangan
  kulit tipis. Warna garis mulut diambil dari `skinDp`; dulu `shift(skinSh)`
  tidak menemukan warna kulit di ramp dasar dan mengembalikannya apa adanya,
  jadi mulut tak terlihat. Tiga suasana tetap bergerak di alis dan mulut.
- **Rambut**: gaya `short` berhenti di telinga, sisanya tetap bob, tied, dan
  crop. Bentuk topi dan tudung belum dirombak di pass ini.
- **Pakaian**: memakai `garment.ts` dan `wearFor` musim yang sudah ada, jadi
  potret tetap sinkron dengan baju dunia untuk karakter kustom.

### Dunia dan Neon

Tata kota, far tower berkabut, genangan neon, dan palet distrik sudah
mengikuti pelajaran atlas: neon hanya tiga warna tipis (`NeonCyan`,
`NeonMagenta`, `NeonMint`) di atas beton gelap, genangan jadi decal, bangunan
memakai beberapa lebar dan tinggi. Tidak ada perubahan di pass ini.

## Yang sengaja belum dipakai

- **Aktor 48×48 dan enam frame jalan**. Menambah dua frame jalan untuk 12
  look × 3 arah = 72 sel atlas, plus perubahan di `player.ts`/`npc.ts` dan
  uji ulang collision. Jalur ini butuh keputusan Pixel dan Arka.
- **Arah kiri/kanan terpisah** selain cermin samping.
- **PNG potret manual** lewat `public/art/portraits/` sudah ada sebagai jalur
  opsional; belum ada yang dipasang.
- **Palet 64/364 warna** dari referensi tidak dipakai. Senja memakai 78
  warna inti + 34 aksen baru di palet 112 warna.

## Menjaga aturan saat menambah seni

1. Semua warna dari `palette.ts`; jangan menambah hex baru di generator.
2. Aktor Neo-Cozy 24×32 (`neo-character.ts`) dengan telapak tetap di baseline
   bawah canvas; badan boleh naik 1 px saat jalan. Jangan menggeser baris
   telapak antar frame. Aturan lama 16×24 sudah tidak dipakai.
3. Penanda di array seni karakter hanya untuk base; warna akhir ditulis
   langsung oleh pass setelah penggantian awal.
4. Potret 64×64, tiga suasana (`neutral`, `warm`, `cold`), wajah 3/4 ke kiri.
   Cek hasil dengan lembar kontak sebelum commit, karena satu piksel mulut
   atau iris mengubah ekspresi.
5. Bukti visual sebelum/sesudah ada di
   `senja-kerja/bukti/palet/ref-sprites/`, termasuk
   `lembar-referensi-senja-v01.png` yang dirakit dari kode ini.
