# Visual Overhaul: Neo-Cozy Afterglow

Rombak total wajah Senja, tanpa menyentuh gameplay. Arahnya **Neo-Cozy
Afterglow**: pixel anime yang hangat dan cozy, tapi dengan warna jewel tone,
langit senja neon, karakter chibi 24x32 yang ekspresif, dan UI kaca gelap
dengan aksen cyan/pink/emas.

Referensi pemilik (lembar Kevin, Razan Neon, lembar gadis 2022, dan atlas
dunia) dipakai sebagai arah rasa: proporsi chibi, rambut berlapis dengan
shine band, mata besar, streetwear oversize, backpack, sneakers, neon kota,
dan lantai yang bersih. Tidak ada gambar referensi yang dimasukkan ke runtime;
semua sprite tetap digambar kode saat boot.

## Yang berubah

### 1. Palet 112 warna (`src/client/art/palette.ts`)
- 78 warna inti (indeks 0..77) dipertahankan artinya, tapi hex-nya di-retune:
  hijau zamrud lebih hidup, air biru-teal, langit ungu-pink-oranye, batu
  bayangan violet, neon lebih electric, ink lebih biru gelap.
- 34 aksen baru (78..111, `Afterglow`): sakura, hot pink, cyan, violet,
  lemon, acid mint, peach, cream, panel gelap, dan kawan-kawan. Semua modul
  lain sudah cukup memakai `C.*`, jadi perubahan palet ikut menghidupkan
  rumah, pohon, ikan, props, dan tema musik visual.

### 2. Karakter dunia 24x32 (`src/client/art/neo-character.ts`)
- Menggantikan aktor 16x24 dengan chibi anime 24x32: kepala lebih besar,
  rambut berlapis + highlight band, mata 3x3 dengan catchlight dan warna iris
  per karakter, blush, mulut, dan shading kulit tiga tone.
- Outfit modern: hoodie oversize (dengan hood bertelinga), jaket terbuka,
  tee, tunic; celana/rok, sneakers dengan sol kontras, backpack untuk kurir,
  anak, gadis, dan pemuda; headphone menyala untuk teknisi; topi, cap, topi
  jerami, jepit rambut, dan pita.
- 3 arah (front/back/side, samping dicermin), 12 pose yang sama
  (`idle`, `idle2`, `blink`, `walk0..3`, `hold`, `pull`, `tend0/1`, `talk`).
- Feet anchor, ukuran tabrakan, dan `charKey` tidak berubah; `player.ts`
  hanya memakai `CH_W/CH_H` untuk menggambar. Layar pembuat karakter dirombak
  jadi panggung neon dengan backdrop senja, pedestal bercahaya, panel kaca,
  dan skala preview yang menyesuaikan tinggi layar (termasuk HP pendek).

### 3. Potret percakapan 64x64 (`src/client/art/neo-portrait.ts`)
- Wajah anime baru: mata besar dengan iris lima tone, pupil, dua catchlight,
  alis dan bulu mata, blush dithered, hidung dan mulut kecil; tiga mood
  (`neutral`, `warm`, `cold`) benar-benar mengubah mata, alis, dan mulut.
- Rambut belakang + depan dengan shine band, poni berlapis, side lock;
  topi/cap/hood/headphone/glasses/kacamata bulat, jepit dan pita.
- 12 look × 3 mood dibangun dari record `Look` yang sama dengan aktor dunia.

### 4. Permukaan dunia baru (`src/client/art/neo.ts`)
- Override atlas untuk: rumput (3 tone × 6 varian), tanah & till, pasir,
  papan dermaga, cobble, concrete, grove, dan masonry. Semua tetap 16x16,
  tileable, dan memakai nama frame yang sama sehingga renderer, collision,
  dan `check:water` tidak berubah.
- Rumput zamrud dengan rumpun blades dan bunga langka; tanah terakota dengan
  kerikil hangat; pasir peach lembut; papan dermaga teak madu dengan paku
  halus; cobble lavender; aspal indigo basah dengan kilau neon sesekali;
  grove loam biru-hijau dengan benang cahaya dan spora; masonry batu besar
  untuk benteng.
- Atlas diperlebar ke 2048x2048 agar 432 frame aktor 24x32 + 36 potret 64x64
  + seluruh dunia muat dalam batas tekstur 2048 yang umum di HP.

### 5. Langit, air, dan post-processing
- `world/lighting.ts`: delapan keyframe baru dari dini hari ungu gelap,
  subuh pink-violet, pagi cyan, siang biru jernih, sore peach, senja
  magenta-oranye, magrib ungu, sampai malam indigo.
- `world/skywater.ts`: halo matahari/bulan dua lapis, aurora dan bintang di
  malam, cirrus bergaya anime, cloud rim-light, tiga bukit biru-teal, bloom
  horizon; di air ada jalur pantulan matahari, shimmer caustic, dan kilau
  berlapis yang lebih tenang.
- `world/post.ts`: bloom tiga ring (core + afterglow), roll-off highlight,
  saturasi +10%, vignette ungu, lift bayangan malam ke indigo.
- `render/scene.ts`: partikel baru per distrik: pollen/kelopak di desa, ember
  di benteng, percikan neon cyan/pink di Dermaga Neon, spora bercahaya di
  Rimbun Cahaya; fireflies dan hujan tetap.

### 6. UI dan layar
- `render/draw.ts`: panel kaca indigo dengan shadow bertingkat, border aksen,
  top sheen, dan bracket sudut bercahaya. Semua panel HUD/UI ikut berubah.
- `game/ui.ts`: aksen HUD utama pindah ke cyan (jam, dompet, room) dan pink
  (panduan, lampion).
- `index.html`: splash boot baru (gradient senja, orb, judul neon, loading
  bar), tombol sentuh kaca dengan glow cyan/pink, lembar MENU dan bar konteks
  senada, panel volume pink-cyan, tema layar putar HP. Ukuran dan id tombol
  dipertahankan agar `check:ui` dan kontrol tetap sama.
- `game/creator.ts`: panggung dan panel opsi baru; input dan hasil `create`
  tidak berubah.

## Yang sengaja tidak disentuh
- Semua logika gameplay, ekonomi, pesanan, Lembah, Lampion, memancing,
  collision, input, jaringan, dan audio.
- Semua nama frame atlas, ukuran tile 16x16, ukuran potret 64x64, dan id DOM
  yang dipakai tes/kontrol.
- Generator rumah, ikan, tanaman, dan props lama tetap dipakai; mereka
  otomatis ikut berubah warna lewat palet baru. Itu kandidat lanjutan kalau
  mau rombak bentuk bangunan juga.

## Bukti dan cek
- Screenshot sebelum/sesudah: `senja-kerja/bukti/pixel-overhaul/before` dan
  `.../after` (desa pagi/senja, dermaga, benteng, Neon siang/malam, Rimbun
  Cahaya, danau senja, dialog, bantuan, pembuat karakter, HP).
- Lembar sprite: `after/characters-sheet.png`, `after/portraits-sheet.png`,
  `after/portraits-zoom.png`, `after/tiles-sheet.png`.
- `npm run typecheck`, `npm run build`, `npm run fight` (`all good`),
  `npm run check:gameplay` (9 cek), `npm run check:water`,
  `npm run check:world` (62 cek), `npm run check:ui` (69 cek), dan
  `scripts/audio-check.mjs` (`SEMUA LOLOS`) lulus di worktree.
- `npm run smoke` (port terpisah): `Smoke test OK - 1281x720, 12803 props,
  7 spots.`
