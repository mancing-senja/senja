# Arsitektur Senja

Peta kode buat orang yang baru masuk. Fokus ke **kenapa** tiap bagian ada,
bukan cuma daftar file.

## Prinsip yang ngikat semuanya

1. **Ga ada aset di disk.** Semua gambar di-generate saat boot. Konsekuensinya
   kelihatan di mana-mana: variasi datang dari seed, bukan dari file; repo
   tetap kecil; dan nambah art artinya nulis fungsi.
2. **Satu palet, 112 warna.** Semua pixel di game wajib salah satu dari
   `PALETTE`: 78 warna inti yang indeksnya dibekukan plus 34 aksen Afterglow
   (78..111). Ini yang bikin art buatan sepuluh orang tetap nyatu.
3. **Peta di-generate identik di semua klien.** Server ga pernah kirim
   medan — cuma kirim yang berubah (pemain, tanaman, cuaca, papan).
4. **Data, bukan cabang kode.** Distrik, ikan, warga, catatan sejarah —
   semuanya tabel data. Nambah genre kelima harusnya ga nyentuh renderer.

## Alur boot

```
main.ts
  └─ buildAtlas()          semua generator art jalan sekali, hasilnya
     │                     ditempel ke satu canvas 1024², jadi 1 texture
     ├─ buildMap()         medan + prop + spot + distrik, dari 1 seed
     ├─ new Net()          nyambung ke server room (opsional; solo tetap jalan)
     └─ loop 60 fps
```

## Layer render (urutan tiap frame)

```
1. SkyWater      shader fullscreen  → langit, bukit, danau + pantulan
2. drawGround    tile + tepi air   → rumput, tanah, batu, beton, kolam roh + mask tepi air
3. drawReflections                 → benda yang berdiri di atas air
4. renderables   y-sorted          → prop, tanaman, NPC, pemain
5. drawLampLight additive          → lentera, obor, papan neon, jamur
6. drawNeonWash  additive          → neon meleleh di beton basah
7. particles                       → hujan, kunang-kunang, asap, burung
8. UI            kamera di 0,0     → HUD, panel, gelembung dialog
9. Post          shader fullscreen → bloom, vignette, grading malam
```

Kenapa langit dan air satu shader: airnya **secara harfiah** langit yang
disampling di koordinat cermin. Makanya matahari terbenam otomatis jatuh ke
danau, dan pantulannya ga pernah beda sama langit di atasnya.

## Sistem yang perlu dijelasin

### Tepi air ber-mask (`art/water-edge.ts`, `world/map.ts`, `render/scene.ts`)

Air tidak lagi digambar sebagai kotak 16px penuh. Tepi kolam roh, rawa,
teluk, dan sungai memakai **47 mask tepi air 8-tetangga** yang dipanggang ke
atlas saat boot: sisi yang bertemu darat dipotong, sudut air dibulatkan, dan
takik diagonal memotong sudut air tempat darat menonjol. Tabrakan tetap
memakai grid tile; yang berubah cuma bentuk gambar.

- **Kolam roh (`Spirit`) dan rawa (`Swamp`)** airnya opaque. Tile tepi
  menggambar bidang darat tetangga dulu (grove untuk kolam, dirt untuk rawa),
  lalu mask air menutup di atasnya supaya potongan sudut memperlihatkan darat,
  bukan shader danau.
- **Teluk (`Shallow`) dan sungai (`River`)** permukaannya tetap shader
  langit-air. Sprite tepinya justru sebaliknya: bagian darat yang terpotong
  jadi opaque (pasir/rumput basah) plus busa putus-putus, sementara air di
  dalam mask transparan. Dinding batu (cobble/concrete/grate) sengaja tidak
  diberi mask rumput supaya garis lurus dermaga/benteng tetap tegas.
- **Tidak bocor ke darat.** Kilau, riak, dan pusaran kolam roh serta kilau
  rawa dipotong per piksel memakai bentuk mask yang sama
  (`isWaterEdgePixel`/`spiritSurfaceAtWorld`). Fringe ungu lama yang menutupi
  tangga tile kolam sudah dihapus.
- **Musim.** Sprite tebing rumput memakai prefix `wbankg` sehingga ikut
  diwarnai ulang musim seperti tile rumput di sebelahnya; tebing pasir
  (`wbanks`) dan air tetap.
- **Performa.** `waterEdgeMaskAt()` dan `edgeWaterUnderlay()` di-cache per
  objek peta dan gaya air. Tanpa cache, setiap kilau yang dipotong akan
  membaca 8 tetangga berulang kali tiap frame.
- **Jaga invarian.** `npm run check:water` (`tools/water-edge-check.ts`)
  memeriksa 47 mask, 556 sprite (palet, lubang, bocor, bentuk), dan memastikan
  setiap tile tepi air di peta nyata mendapat sprite yang memang dipanggang.
  CI menjalankannya sebelum build.

### Ukuran layar (`engine/view.ts`)

Dua aturan yang saling tabrakan: pixel harus kotak (skala wajib bilangan
bulat) dan layar harus penuh (ga pernah kelipatan pas). Solusinya: **skala
yang dikunci, buffer yang melar**. Pilih skala bulat dulu, terus bikin
resolusi internal sebesar yang dibutuhkan buat nutup jendela di skala itu.

Skalanya dihitung di **device pixel**, bukan CSS pixel. Kalau ga, layar
dengan display scaling bakal nge-resample kedua kalinya secara pecahan dan
pixelnya jadi ga rata.

### Distrik (`world/districts.ts`)

Satu peta, empat estetika. Tiap distrik punya batas, tint, kabut, tabel
ikan, dan register dialog. Bobotnya di-*feather* di perbatasan biar
genrenya berbaur, bukan potongan tempel.

### Pikiran NPC (`game/dialogue.ts` + `registers.ts`)

NPC ga punya naskah. Tiap orang punya:

- **Watak** — 6 sumbu, nentuin topik yang lebih sering muncul
- **Mood harian** — diundi ulang dari id + tanggal, stabil dalam sehari
- **Ingatan** — 6 slot, yang paling ga penting kebuang duluan

Kalimatnya dirakit saat ngomong dari watak + mood + ingatan + keadaan dunia.
`registers.ts` nentuin *gaya bicaranya* per distrik. Tiap topik punya
kantong acak: satu kalimat ga keluar lagi sebelum semua kalimat di topik
itu kepakai.

`cast.ts` nentuin *siapa yang bicara*: 23 kartu warga berisi peran, bio,
cara bicara, ikatan, dan hal yang mereka tahu. Kalimat pertama orang
(`meet`), `self`, dan `story` memakai pool milik warga itu sendiri;
`order` dan memori `gift` dari Pesanan Warga digabung dengan pool
register. Kartu yang sama dikirim sebagai `persona` opsional ke
`/api/npc-talk` dan `/api/npc-thought` supaya dialog AI tetap sesuai
karakter. Kalau field `persona` tidak dikirim (klien lama), server tetap
jalan seperti biasa. Kanon lengkap dan kit teks ada di `docs/CERITA.md`.

### Musik & suara (`game/music.ts`, `game/audio.ts`, `game/audio-ui.ts`)

Empat tema distrik ditulis sebagai data (akor, melodi, bass, arpeggio, pola
drum) dan dijadwalkan ke `AudioContext.currentTime`, bukan ke frame. Distrik
berganti lewat crossfade dua band; jam dan hujan mengubah aransemen (drum,
filter, tempo), malam menipiskan drum. `audio.ts` memegang tiga bus (Musik,
Efek, Alam) dengan limiter, ambience berlapis yang mengikuti posisi (air,
arus, hujan, dedaunan, gema ruangan, drone distrik), dan seluruh SFX sintetis.
Volume per bus lewat panel `U` dan tersimpan di `senja.audio.v1`. Detail ada
di `docs/AUDIO.md`.

### Tujuan harian & progresi (`orders.ts`, `milestones.ts`, `guide.ts`, `progression.ts`)

Modul-modul kecil ini memberi arah tanpa mengunci pemain:

- `shared/progression.ts` — sumber tunggal untuk ambang Pemulihan Lembah,
  diskon Lapak Ramai, batas petak Kebun Berbunga, jendela Malam Lampion,
  pembulatan hadiah Lampion, dan daftar 10 perairan. Client dan server
  mengimpor file bebas-dependensi yang sama.
- `orders.ts` — tiga Pesanan Warga per room per hari, deterministik dari kode
  room + nomor hari. Panel `O` (tombol 1..3) menampilkan koin dan Poin Lembah.
  Offline, `submitOrder` langsung menyelesaikan pesanan dan mencatat klaim di
  `senja.orders`. Online, `main.ts` memakai alur `quoteOrder` → kirim
  `order:claim` → tunggu `order:accept` → `settleOrder`, jadi keranjang baru
  dikonsumsi setelah room server menerima klaim. Server menyiarkan klaim ke
  semua klien (`order:claimed`) dan menyimpan snapshot untuk pemain yang baru
  masuk. Hadiah 3/3: +25 poin dan 5 lempar Udang Sungai.
- `valley` di server — `Room.valley` menyimpan `{points, contributors[]}` untuk
  pemain di room itu selama server hidup. Pesan `valley:donate` memvalidasi
  nominal 100/500/2000 dan memotong hadiah terakhir di batas 3.000 poin. Tidak
  ada tabel Supabase baru; client offline memakai `senja.valley.<room>`.
- `milestones.ts` — 26 ambang sekali-saja di 80 ikan asli: spesies, grade
  terbaik, dan landing mulus. Barang temuan/sampah (`value < 7`) tidak
  dihitung. Klaim tersimpan di localStorage `senja.milestones`; koin dan umpan
  langsung masuk.
- `guide.ts` — Panduan Hari Pertama enam langkah untuk profil baru. Event dari
  `main.ts` (ngobrol, tangkap, jual, beli bibit, siram, baca lore) dicatat di
  `senja.guide`; hadiah sekali saat langkah terakhir selesai. Profil yang sudah
  punya tangkapan melewatinya.

`farm.ts` menyimpan cermin lokal (`senja.farm.v1`) berisi koin, jumlah
tangkapan, jurnal, bibit, hasil panen, isi keranjang, dan hari untuk bibit
darurat. Server tetap sumber utama saat online; cermin lokal menjaga sesi solo
dan reload tetap utuh. Harga bibit/panen dan `growMul` berasal dari
`shared/crops.ts`; `Farm.price()` menerapkan diskon Lapak Ramai satu kali di
kasir. `world/map.ts` membuat 16 petak (12 lama + 4 di baris ketiga) dan
`Farm.findPrompt` menerima jumlah petak yang terbuka dari Poin Lembah.

### Simpan-muat dunia solo (`world/world-save.ts`)

Tanpa server, `main.ts` dulu memulai setiap reload di pagi hari dengan cuaca
baru dan kebun kosong. Sekarang jam, cuaca, dan petak kebun lokal disimpan di
`senja.world.v1`: `day`, `time`, `rain`,
`rainTarget`, `nextWeather`, `plots`, dan `savedAt`. Catatan ditulis tiap ±4
detik (jam dinding, bukan dt simulasi), saat ganti hari, saat aksi petak
offline, saat tab disembunyikan, dan saat `pagehide`.

- Semua yang dibaca dari localStorage diperlakukan sebagai teks tak tepercaya:
  `safeDay`, `safeTime`, `sanitizePlots`, dan `normalizeWorld` mengembalikan
  nilai aman. `senja.day` yang rusak (`abc`) tidak lagi membuat
  `seasonForDay` mengembalikan `undefined` lalu memacetkan layar muat.
- Bed yang sudah disiram sebelum tab ditutup boleh menuntaskan satu tahap
  selama ditinggal (`advancePlotsWhileAway`), lalu mengering seperti aturan
  server. Bed kering tidak tumbuh sendiri.
- Saat tersambung ke room, jam dan petak tetap milik server; catatan lokal
  adalah titik lanjut untuk sesi solo berikutnya.
- `npc-schedule.ts` menerima jam dari `main.ts` lewat `setLocalNpcWorld`, jadi
  rutinitas warga mengikuti jam yang dipulihkan, lompatan waktu, dan jeda saat
  pembuat karakter terbuka. Saat online, snapshot waktu room tetap menang.
- Ganti musim membangun ulang atlas dengan `extraLooks()` supaya wajah kustom
  tidak hilang di pergantian musim.

### Buku Kartu (`world/card-book.ts`)

Kartu Hidup dari Mancing Hidup tadinya hanya tampil beberapa detik saat
tangkapan mendarat. `CardBook` menyimpan satu kartu terbaik per spesies di
localStorage `senja.kartu.v1`, terpisah dari profil server dan `senja.farm.v1`.
Isinya: `epithet`, `cm`, `gradeTier`, `quality`, `where`, `phase`, `rain`,
`season`, `day`, dan `savedAt`. `handleCatch` di `main.ts` mencatatnya untuk
tangkapan nyata maupun debug; tidak ada aturan mancing yang berubah.

- Kartu terbaik dipilih dengan urutan grade, ukuran, lalu kualitas landing.
  Nilai seri mempertahankan kartu lama, jadi buku tidak berubah-ubah tanpa
  alasan. Tidak ada koin, hadiah, atau peringkat.
- Semua field dibersihkan lewat `sanitizeCard`/`sanitizeCardBook`; JSON rusak,
  nilai di luar batas, id aneh, dan `__proto__` tidak bisa merusak boot. Bila
  localStorage penuh atau diblokir, buku tetap hidup di memori sesi.
- Jurnal memakai `ui.ts` untuk menambah kolom `BUKU KARTU` di kanan lembar
  detail ikan ketika kartu tersedia dan lebar layar cukup. Tampilan dua kolom
  lama tidak bergeser.
- Data ini lokal per browser, bukan sinkronisasi lintas perangkat; dunia room
  online tetap tidak mengirim kartu. Buku lama tanpa kartu tetap aman dan
  mendapat kartu pada tangkapan berikutnya.

### Kontrol sentuh & shell UI (`engine/touch.ts`, `game/ui.ts`, `index.html`)

Tombol sentuh tidak punya jalur input kedua: tiap tombol mengirim
`KeyboardEvent` yang sama dengan keyboard fisik. Di dunia bebas, tombol tetap
di layar cuma D-pad, AKSI, LEMPAR, PETA, JURNAL, ?, dan MENU. MENU membuka
lembar 5 kolom di atas kedua baris tombol untuk kunci yang ditambah setelah v2
(pesanan, Lembah, papan, umpan, drag, rod action, ukuran kail, perahu, volume,
dan lain-lain), jadi MENU tetap bisa ditekan untuk menutup; mengetuk dunia
atau menekan `Esc` juga menutup lembar.

Saat panel, dialog, atau pembuat karakter terbuka, `Ui.shellMode` memanggil
`syncTouchShell()` dan `body` mendapat `data-panel` + kelas `panel-open`.
Tombol dunia disembunyikan dan diganti satu bar kontekstual di bawah
(`#t-panelbar`): SETOR 1/2/3 dan TUTUP untuk pesanan, SUMBANG 100/500/2.000
dan TUTUP untuk Lembah, panah + LIHAT untuk jurnal, KEMBALI/TUTUP JURNAL
untuk detail ikan, angka/JAWAB/TUTUP untuk dialog, panah/ACAK/MULAI untuk
pembuat karakter, dan TUTUP untuk panel lain. Tinggi bar diukur nyata lalu
dikonversi ke koordinat game oleh `touchPanelBarGamePx()`, sehingga panel dan
dialog selalu duduk di atasnya.

`Ui` adalah satu-satunya pemilik state panel: satu panel terbuka pada satu
waktu, membuka panel memanggil `input.capture(true)` dan menarik kail aktif,
`Esc` menutup lapisan teratas (detail ikan dulu, lalu jurnal), dan menutup
panel terakhir mengembalikan input dunia. Detail lengkap, tabel mode, dan
panduan menambah panel ada di [UI_UX.md](UI_UX.md).

## Alat bantu dev

Di console browser, saat dev:

| Fungsi | Gunanya |
| --- | --- |
| `__snap(time?, steps?)` | Render satu frame, balikin PNG data URL |
| `__step(n)` | Maju simulasi tanpa gambar (jauh lebih cepat) |
| `__tp(tx, ty)` | Pindahin pemain ke koordinat tile |
| `__dbg()` | State: mancing, koin, jaringan, posisi, panel aktif, dialog |
| `__world()` | Catatan dunia solo: hari, jam, cuaca, petak lokal |
| `__npcs()` | Warga: aksi, fase jadwal, tujuan, aktivitas, goal |
| `__map()` | Objek peta lengkap |
| `__plots()` | Petak kebun sekarang |
| `__valleyGrant(points)` | Tambah Poin Lembah di mode offline buat ngetes tahap |

`POST /__shot` (cuma saat dev) nyimpen data URL ke `.shots/` — buat lihat
hasil render tanpa perlu screenshot manual.
