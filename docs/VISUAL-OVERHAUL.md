# Rombak visual total: Senja versi "Mimpi Senja"

Brief pemilik (27 Des 2026): visual dan karakter dirombak total ke arah yang
lebih segar dan mengikuti tren, tetap pixel dan tetap bagus; gameplay dan
logika lain tidak boleh disentuh. Dokumen ini mencatat arah, perubahan
kode, batasnya, dan cara memeriksanya.

Arah yang dipilih: **cozy-anime pixel art**. Palet dinaikkan kontras dan
kehangatannya (indigo violet, emerald, senja coral, sakura pink, neon tabung),
karakter menjadi chibi anime bermata besar dan berambut bervolume, langit dan
air punya awan serta jalur cahaya, kuay menjadi neon yang benar-benar
menyala, dan Rimbun Cahaya menjadi hutan biru-violet yang berkilau. UI kanvas
memakai kartu kaca gelap dengan aksen emas. Semua tetap dihasilkan kode dari
palet 78 warna.

## 1. Warna, cahaya, langit, dan post

- **`src/client/art/palette.ts`** - 78 hex ditulis ulang dalam keluarga yang
  sama: indigo violet untuk bayangan, emerald sampai lime untuk dedaunan,
  air turquoise, langit peach sampai magenta sampai ungu, neon cyan, magenta,
  mint yang lebih terang, dan rambut tiga tone dengan kilau lebih jelas.
  Indeks tidak berubah, jadi semua generator ikut memakai warna baru.
- **`src/client/world/lighting.ts`** - delapan keyframe jam ditulis ulang:
  pagi biru jernih, siang cerah, sore keemasan, senja magenta-coral, malam
  indigo yang lebih terbaca (bukan hitam).
- **`src/client/world/post.ts` + `main.ts`** - bloom dua cincin dengan
  ambang lebih rendah, saturasi dan kontras lembut, lifting bayangan malam
  ke indigo, vignette lebih ringan. Parameter bloom naik mengikuti malam.
- **`src/client/world/skywater.ts`** - shader langit-aquarium ditulis ulang:
  awan kumulus dua skala dengan sisi terang dan bayangan, selubung tipis di
  ketinggian, bintang lebih banyak dan beberapa besar, halo matahari/bulan
  berlapis, tiga lapis bukit dengan warna hutan yang mengikuti jam, jalur
  pantulan cahaya di air, riak, dan sparkle yang lebih jarang agar air tidak
  terbaca seperti salju.
- **`src/client/world/districts.ts`** - tint dan fog benteng, neon, dan
  rimbun disesuaikan; lantai malam Neon dinaikkan agar lampu warna terbaca.

## 2. Aktor 32×48 (`src/client/art/actor.ts`, `character.ts`)

- Sprite aktor naik dari 16×24 ke **32×48** (2×3 tile, mengikuti lembar
  panduan 48 px yang jadi acuan skala). Renderer lama berbasis string art
  diganti renderer berlapis: rambut belakang, badan dan baju, lengan, leher,
  kepala dan wajah, mata, poni dan lock samping, lalu topi/tudung.
- **Rambut**: chibi bervolume dengan tiga tone, kilau terputus di ubun-ubun.
  `short` rambut pendek berantakan, `bob` sampai dagu dengan ujung melengkung,
  `tied` punya ekor di belakang dengan pita merah, `crop` pendek rapi.
- **Wajah**: mata besar dengan iris tiga tone, catchlight putih, pupil, bulu
  mata, alis, mulut, blush, dan bayangan dagu.
- **Pakaian**: hoodie dengan tali dan saku, jaket dengan resleting dan
  kerah, tunik panjang dengan ikat pinggang, kemeja kerah; lengan panjang
  untuk hoodie/jaket/tunik dan lengan pendek untuk kemeja; puffer quilting,
  varsity strip, trench lebih panjang, cardigan terbuka, motif batik.
- **Bawahan**: celana dengan lipatan, rok pleated untuk preset pedagang dan
  gadis, kaus kaki putih, sneaker dengan sol kontras, laces, dan cuff.
- **Pose tetap 12**: diam, diam2, kedip, jalan 0-3, angkat, tarik, kerja 0-1,
  bicara. Badan naik 1 px saat langkah, kaki tetap di baris 46 (telapak),
  lengan berayun berlawanan, alat kerja ikut digambar.
- **Anchor dan label**: `CH_W = 32`, `CH_H = 48`. `player.ts` sudah memakai
  konstanta itu; bayangan kontak dan perahu disesuaikan. Prompt ngobrol dan
  nama pindah ke `who.y - 70` supaya tidak menutupi wajah 48 px.
- **Bug yang ikut ditutup**: `charKey()` dulu memakai `look % LOOK_COUNT`.
  Slot karakter kustom ada di indeks 12 dan terlipat ke 0, sehingga avatar
  kustom menimpa preset 0 dan Pak Umar ikut memakai penampilan pemain. Kini
  kuncinya memakai indeks apa adanya; hue dari jaringan tetap dijepit 0..11
  oleh protokol.
- **Atlas**: `ATLAS_W` dan `ATLAS_H` naik ke 2048×2048 agar 432 bingkai
  32×48 plus kustom muat (sekitar 42% terisi, sisa buat konten berikutnya).

## 3. Potret percakapan 64×64 (`src/client/art/portrait.ts`)

- Ditulis ulang sebagai bust anime: kepala lebih besar, siluet wajah bulat
  dengan dagu kecil, mata 9×8 px (mata dekat) dan 8×8 px (mata jauh) berisi
  kelopak tebal, iris tiga tone, pupil, catchlight, dan bayangan kelopak
  bawah. Tiga suasana mengubah alis, mulut, dan blush.
- Rambut memakai `lock()`: kurva kuadratik berisi cakram yang mengecil,
  menghasilkan lock meruncing dan bayangan sisi kanan. Gaya `short`, `bob`,
  `tied`, `crop` punya siluet berbeda; `tied` punya ekor panjang dan pita,
  `bob`/`tied` mendapat jepit rambut emas.
- Topi, topi lebar, dan kerudung kini bentuknya jelas; kerudung punya bukaan
  bulat sehingga poni tetap terlihat. Pakaian memakai `drawGarment` dan
  `wearFor` musim yang sudah ada, jadi potret tetap sinkron dengan baju dunia.
- Ukuran tetap 64×64 supaya jalur potret gambar tangan di
  `public/art/portraits/` tidak berubah.

## 4. Dunia

- **Rumput dan tanah** (`art/nature.ts`): rumput kini dua tone dengan
  gumpalan rendah-frekuensi dan sedikit helai dekat warna dasar, bukan
  bercak hitam rapat; tanah jalan tanah hangat dengan kerikil dan retak
  halus. `atlas.ts` memberi seperlima pohon sebagai **sakura** (ramp merah
  muda sampai putih petal, outline plum) sehingga desa punya aksen pink khas.
- **Dermaga Neon** (`art/buildings.ts`, `art/genre.ts`, `render/scene.ts`):
  jendela layar memakai warna aksen bangunan dengan puncak putih, rail atap
  menyala, satu-dua blade sign vertikal per blok, concrete lebih gelap dan
  tenang, puddle memantulkan dua hue plus kilau, `drawNeonWash` lebih kuat
  dan ikut datang dari tiap blok, `drawLampLight` menambah glow blok sesuai
  aksen. Malam di kuay kini biru-violet dengan jendela dan papan neon
  menyala, bukan tembok biru gelap rata.
- **Rimbun Cahaya** (`art/genre.ts`, `art/water-edge.ts`): lantai hutan
  menjadi loam biru-hijau gelap dengan spora jarang; kolam roh menjadi
  violet dengan pita gelombang dan riak, bukan bidang lavender datar.
- **Benteng Lama** ikut mendapat palet batu violet-biru dan panji merah
  menyala; tidak ada perubahan tata letak.

## 5. UI kanvas, layar pembuat karakter, dan veil

- **`src/client/render/draw.ts` (`panel`)** - kartu kaca gelap: bayangan
  bertingkat, badan `InkDeep` dengan kilau `Slate` di bagian atas, garis aksen
  di tepi atas dan sisi, serta corner tick. Semua panel yang digambar kanvas
  (dialog, kartu HUD, prompt, papan) ikut terbarui.
- **`src/client/game/player.ts`** - label nama menjadi chip gelap dengan
  garis aksen dan batas tipis; pemilik akun memakai garis emas.
- **`src/client/game/creator.ts`** - layar BIKIN KARAKTER kini latar senja:
  gradasi indigo-ungu-rose, bintang tetap, glow aditif, silhouette bukit,
  kelopak melayang, dais bercahaya di bawah karakter, dan kartu kaca untuk
  baris pilihan. Preview memakai skala 3× (32×48 menjadi 96×144, sama
  besarnya dengan slot lama).
- **`index.html`** - variabel warna DOM diselaraskan dengan palet baru dan
  veil boot menjadi layar senja dengan judul SENJA dan subjudul KOLAM SORE.

## Yang sengaja tidak disentuh

- Logika gameplay: mancing, ekonomi, pesanan, Lembah, Lampion, musim, cuaca,
  collision, peta, rute NPC, jurnal, simpan-muat, server, audio, teks.
- Kontrak `Look`, `Pose`, `framesForLooks`, `charKey`, `portraitKey`,
  `buildPortraits`, dan spesifikasi potret gambar tangan 64×64.
- Jumlah bingkai dan nama pose; atlas hanya diperbesar.
- Tata letak layar milik Rupa (DOM/CSS panel dan tombol); yang berubah di
  sini hanya digambar kanvas dan variabel warna dasar.

## Bukti dan pemeriksaan

- `npm run typecheck`, `npm run build` (66 modul).
- `npm run check:water`, `npm run check:world` (62 cek), `npm run check:gameplay`
  (9 cek) lolos.
- Smoke terisolasi dan uji browser lihat `senja-kerja/bukti/palet/overhaul/CATATAN.md`.
- Screenshot sebelum/sesudah, lembar aktor, lembar potret, lembar pose, dan
  lembar referensi v02 ada di folder bukti yang sama.

## Batas dan risiko

- Aktor sekarang 3 tile tinggi secara visual, sementara hitbox tetap kecil di
  kaki. Pintu dan furnitur bisa terlihat lebih kecil di dekat aktor; ini
  disengaja mengikuti skala chibi referensi.
- Atlas 2048² memakai 16 MB per tekstur (albedo + normal), dua kali atlas
  sebelumnya. Belum diukur di HP kelas bawah; jika perlu, varian pohon bisa
  dikurangi atau atlas dipecah.
- Binatang, ikan, bangunan desa, dan properti lain hanya berubah warna lewat
  palet; bentuknya belum ditulis ulang. Fokus rombak ada di aktor, potret,
  langit, cahaya, kuay, rimbun, dan layar pembuat karakter.
- Semua bukti dari Chromium headless; belum ada playtest manusia atau
  pengukuran FPS perangkat nyata.
