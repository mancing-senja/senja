# Senja

Game mancing santai buat dimainin bareng. Satu danau, satu desa utama,
dua kampung kecil, dan beberapa distrik yang genrenya beda-beda. Buat orang
yang baru pulang kerja.

[![CI](https://github.com/mancing-senja/senja/actions/workflows/ci.yml/badge.svg)](https://github.com/mancing-senja/senja/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> **Mayoritas art runtime di-generate lewat kode** dari satu palet 112 warna
> (78 inti + 34 aksen Afterglow).
> Ada beberapa PNG di `public/art/portraits/` sebagai palette/template buat
> authoring potret; sprite game tetap dipanggang ke atlas saat boot. Musiknya
> juga disintesis. Baca [CONTRIBUTING.md](CONTRIBUTING.md) sebelum ngoding.

## Jalanin

```bash
npm install
npm run dev
```

Buka http://localhost:5173. Dua proses jalan bareng: Vite buat client di
port 5173, dan server room di port 8787.

Kalau servernya mati, gamenya tetep jalan — mancing dan berkebun tetep bisa,
cuma sendirian.

## Mabar

Kode room ada di URL, di belakang `#`. Kirim link yang lagi kebuka ke temen,
mereka masuk ke room yang sama. Satu room maksimal 8 orang.

### Satu wifi

```bash
npm run lan
```

Vite nampilin alamat Network (misal `http://192.168.1.5:5173`). Kasih itu ke
temen — udah, gitu doang.

### Beda jaringan saat development

Butuh tunnel. Yang paling gampang, ga perlu daftar akun:

```bash
npx cloudflared tunnel --url http://localhost:5173
```

Dia bakal ngasih URL `https://xxx.trycloudflare.com`. Kirim ke temen, lengkap
sama `#kode-room`-nya.

**Cukup satu tunnel ke port 5173 doang.** Vite nge-proxy `/room` ke server
room, jadi ga perlu nge-expose port 8787 terpisah.

> Tunnel ini bikin game lu **bisa diakses siapa pun yang punya linknya**
> selama tunnelnya nyala. Matiin (Ctrl+C) kalau udah selesai.

### Deploy produksi

Produksi sekarang cuma butuh satu proses. Build client lalu server Node akan
melayani file hasil build dan WebSocket `/room` dari origin yang sama:

```bash
npm run serve
```

Secara default server memakai port 8787. Bisa diubah lewat `PORT` atau
`SENJA_PORT`.

## Kontrol

| Tombol | Fungsi |
| --- | --- |
| `WASD` / panah | jalan |
| `spasi` | lempar kail (tahan buat ngatur jauhnya), tarik pas nyantol, tahan buat gulung |
| `E` | cangkul, tanam, siram, panen, jual, ngobrol sama warga |
| `Q` | ganti bibit / pindah kategori di toko pancing |
| `R` | ganti jenis umpan aktif |
| `F` | ganti drag reel: Longgar / Seimbang / Kencang |
| `T` | ganti rod action: Light / Medium / Heavy |
| `Y` | ganti ukuran kail: Kecil / Sedang / Besar |
| `Enter` | chat sama pemain lain |
| `J` | catatan tangkapan |
| `B` | papan komunitas |
| `O` | pesanan warga harian (tekan `1`/`2`/`3` buat setor) |
| `L` | Pemulihan Lembah (tekan `1`/`2`/`3` buat sumbang 100 / 500 / 2.000 koin) |
| `K` | peta dunia |
| `P` | daftar pemain di room |
| `V` | naik / turun perahu |
| `-` / `=` | zoom keluar / masuk |
| `H` | bantuan |
| `M` | suara on/off |
| `Esc` | tutup lapisan teratas (detail ikan, panel, atau dialog) |

Ukuran layar nyesuaiin sendiri: skalanya selalu bilangan bulat (biar pixel
tetap kotak), dan resolusi internalnya yang dilebarin buat nutup jendela —
jadi ga ada bar hitam di laptop ukuran apapun, dan ga ada pixel renyek di
layar yang pakai display scaling.

Di HP, buka dalam mode **landscape**. Kontrol sentuh muncul otomatis: D-pad
kiri-bawah buat jalan, tombol **AKSI** (cangkul, tanam, ngobrol) dan
**LEMPAR** (lempar kail, tarik, gulung), plus **PETA**, **JURNAL**, dan **?**
buat bantuan. Tombol **MENU** membuka lembar 5 kolom berisi **PESANAN**,
**LEMBAH**, **PAPAN**, **UMPAN**, **DRAG**, **ROD**, **KAIL**, **GANTI**,
**PERAHU**, **PEMAIN**, **KARAKTER**, **SUARA**, **VOLUME**, **UNDANG**, dan
zoom; tap **MENU** lagi atau tap danau buat menutupnya.

Pas panel, dialog, jurnal, atau pembuat karakter kebuka, tombol dunia
diganti satu bar kecil di bawah yang cuma berisi tombol relevan: **SETOR
1/2/3** dan **TUTUP** untuk pesanan, **SUMBANG 100/500/2.000** dan **TUTUP**
untuk Lembah, panah + **LIHAT** + **TUTUP** untuk jurnal, **KEMBALI** /
**TUTUP JURNAL** untuk detail ikan, angka + **JAWAB** + **TUTUP** untuk
dialog, serta panah + **ACAK** + **MULAI** untuk pembuat karakter. Jadi
panel tidak ketutupan jempol. Kalau dibuka portrait, game minta diputar
dulu. Rincian alur dan aturannya ada di [docs/UI_UX.md](docs/UI_UX.md).

## Isinya

- **80 ikan asli + 6 barang temuan × 6 grade = 516 kombinasi tangkapan.**
  Grade-nya Biasa, Bagus, Langka, Epik, Legendaris, dan Mitos. Jenis dan
  peluangnya dipengaruhi jam, kedalaman, spot, distrik, dan musim. Koleksi,
  milestone, dan papan menghitung 80 ikan; enam temuan tercatat terpisah.
- **7 spot mancing + 3 perairan distrik** dengan isi beda-beda: Dermaga Tua,
  Teluk Eceng (dangkal, ikan kecil rame), Tanjung Batu (langsung dalam, ikan
  besar), Muara Sungai, Sungai Bening, Rawa Teduh, Lubuk Dalam, plus Parit
  Benteng Lama, Dermaga Neon, dan Kolam Rimbun Cahaya. Tiap perairan punya
  pengali ikan khas dan tempo tunggu (`biteMul`) sendiri; barang temuan kini
  lebih sering muncul di air dangkal dan tidak dihitung sebagai ikan koleksi.
- **Mancing Hidup dan Napas Ikan.** Tiga lapis opsional tanpa tombol baru:
  Tepat Riak (lempar di pita emas), Goda Ikan (balasan pelan saat pelampung
  turun), dan Kartu Hidup (julukan tangkapan). Di tarikan reel, Napas Ikan
  menjaga lantai zona 0,13, memperlebar zona 15% selama 0,7 dtk setelah pompa
  dilepas, membatasi kilau Legendaris/Mitos jadi 0,55 dtk, dan memberi isyarat
  riak serta nada 0,55 dtk sebelum ikan lari atau melawan. Detail di
  [docs/NAPAS-IKAN.md](docs/NAPAS-IKAN.md) dan
  [docs/MANCING-HIDUP.md](docs/MANCING-HIDUP.md).
- **4 area utama** dalam satu peta: desa pastoral sebagai hub, Benteng Lama
  (abad pertengahan), Dermaga Neon (cyberpunk), dan Rimbun Cahaya (fantasi).
  Tiap distrik genre punya warna, kabut, ikan, musik, dan gaya bicara sendiri.
- **Dua kampung tambahan** di timur dan selatan, sekarang sudah tersambung ke
  jaringan jalan dan punya warga yang berkegiatan di luar rumah.
- **Jalan utama dan jalur cabang** nyambungin area-area penting, lengkap sama
  tetenger, pos terbengkalai, dan barisan tiang listrik.
- **28 catatan sejarah** tersebar di prasasti, terminal, batu bertulis, dan
  papan. Dibaca pakai `E`; sebagian catatannya sengaja saling bertentangan.
- **23 warga outdoor** yang jalan, bekerja, ngobrol, dan punya watak
  masing-masing. Tiap warga punya kartu peran, bio, ikatan, dan kalimat orang
  pertama sendiri; persona-nya ikut dikirim ke dialog AI.
- **Papan komunitas** (`B`) — papan peringkat serumah: siapa dapat berapa
  jenis, rekor terbesar siapa, siapa lagi online.
- **Catatan tangkapan** (`J`) dipaging buat roster 86 entri (80 ikan + 6
  temuan) dan menyimpan hasil tangkapan yang sudah ditemukan; header jurnal
  menampilkan hitungan ikan dan temuan secara terpisah.
- **Pesanan warga** (`O`) — tiga permintaan baru tiap hari per room: satu ikan,
  satu hasil panen, dan satu permintaan grade atau salah satu dari 10 perairan.
  Daftarnya deterministik untuk semua orang di room yang sama. Saat online,
  klaim pesanan dijaga server supaya tidak bisa disetor dua kali; saat offline
  klaim disimpan lokal. Tiap setoran memberi koin dan Poin Lembah, warga
  mengingat hadiahnya, dan bonus 3/3 memberi +25 poin plus 5 lempar Udang Sungai.
- **Pemulihan Lembah** (`L`) — poin bersama per room dari pesanan dan sumbangan
  koin (100 / 500 / 2.000, konfirmasi untuk 500 ke atas). Empat tahap: Lapak
  Ramai (diskon 10% di kios pancing dan papan bibit), Dermaga Terang (ikan
  bernilai 70+ lebih sering menggigit di Dermaga Tua), Kebun Berbunga (12 → 16
  petak, empat petak baru benar-benar bisa dicangkul), dan Lembah Pulih (Pesta
  Raya saat Malam Lampion). Papan penyumbang mencatat nama dan total koin.
- **Malam Lampion** — tiap hari ke-7 musim pada fase senja: Ikan Lentera naik
  tiga kali lipat di semua perairan, pesanan membayar koin ×1,5 (dibulatkan ke
  bawah ke kelipatan 5) dan +5 poin. Bila Lembah sudah Pulih, semua ikan
  bernilai 90+ ikut naik ×1,5 selama senja.
- **Panduan hari pertama** — pemain baru dapat enam langkah kecil di layar
  (ngobrol, tangkap ikan, jual, beli bibit, tanam dan siram, baca catatan).
  Selesai semuanya dapat 100 koin dan 6 lempar umpan cacing. Pemain lama tidak
  melihatnya dan tidak dapat hadiah mundur.
- **Langkah koleksi** — 26 tonggak sekali-saja buat 80 ikan asli: jumlah
  spesies, grade terbaik, dan landing mulus (10/40/80 ikan). Hadiahnya koin,
  umpan (cacing, serangga, udang, atau kilau sesuai tangganya), dan gelar
  seperti Pemancing Baru sampai Legenda Lembah. Barang temuan dan sampah tetap
  tercatat di jurnal tapi tidak dihitung sebagai spesies.
- **Ekonomi v2** — mulai dengan 90 koin; 5 tingkat joran (Bambu, Serat, Danau,
  Senja, Lembah), harga senar/kail/umpan naik, servis alat dibatasi maksimal
  2.000 koin per kunjungan, harga bibit/hasil panen naik dengan waktu tumbuh
  berbeda per tanaman, dan papan bibit memberi 2 bibit Cabai gratis sekali
  sehari bila semua bibit habis dan koin di bawah 28.
- **Simpan lokal.** Koin, jumlah tangkapan, jurnal, bibit, hasil panen, dan isi
  keranjang disimpan di browser, jadi reload atau main sendirian tanpa server
  tidak menghapus progres. Kalau server room tersambung, profil server tetap
  digabung di atasnya.
- **Tackle realistis tapi tetap santai.** Joran, senar, dan kail punya rating
  kekuatan serta kondisi. Overload yang dibiarkan bisa bikin joran patah,
  senar putus, atau kail melurus; satu koreksi salah cuma memunculkan warning.
- **Lokasi ikut membebani alat.** Teluk/Rawa punya cover tinggi, Tanjung Batu
  abrasif ke senar, Muara/Sungai punya arus, dan Lubuk Dalam memberi beban
  ekstra karena kedalaman. Kios pancing punya tab servis untuk balikin kondisi.
- **Ikan punya stamina.** Tekanan yang stabil bikin ikan lelah perlahan sehingga
  fight panjang justru makin tenang, bukan makin brutal.
- **Drag reel realistis.** Longgar lebih aman tapi ikan bisa mengambil senar;
  Kencang lebih cepat menahan ikan tapi memindahkan lebih banyak shock ke alat.
- **Cover bisa benar-benar nyangkut.** Kalau tertinggal dari ikan di eceng/akar,
  snag akan naik; tekanan sedang dan tracking yang rapi bisa membebaskannya.
- **Karakter mulut ikan.** Ikan kecil tertentu bermulut lunak dan bisa sobek kalau
  dipaksa; ikan kuat bermulut keras lebih butuh hook-set yang bersih.
- **Rod action punya kompromi.** Light lebih responsif/fleksibel dan ramah mulut
  lunak; Heavy menahan beban lebih besar dan menancapkan kail lebih tegas ke
  mulut keras, tapi lebih kasar dan sedikit lambat dikoreksi.
- **Elastisitas senar nyata.** Nilon menyimpan shock lalu melepasnya pelan,
  kepang lebih direct, dan Senar Danau ada di tengah; stretch melindungi hook
  tapi sedikit mengurangi transfer reel.
- **Ukuran kail ikut memilih target.** Kail kecil lebih cocok ikan kecil,
  kail besar lebih cocok ikan besar dan kuat; salah ukuran menurunkan peluang
  bite/hook security tetapi tidak pernah mengunci spesies total.
- **Escape phase per perilaku.** Ikan lari bisa first/second run, penyelam bisa
  dive kedua, ikan pengendap bisa memberi sentakan terakhir dekat landing.
- **Line-out & spool capacity.** Drag yang slip dan ikan yang lari benar-benar
  mengambil senar; tiap tipe senar punya kapasitas relatif, dan membiarkan ikan
  sampai ujung reel bisa mengakhiri fight.
- **Respons escape berbeda.** Jump/headshake/rolling lebih aman jika tekanan
  diturunkan, dive jangan sampai slack, sedangkan run harus dibiarkan lewat drag
  sambil perlahan mengambil kembali line.
- **Shore landing.** Progress penuh belum langsung jadi tangkapan: ikan harus
  dibawa dekat tepi, line dipulihkan, lalu tekanan stabil sebentar untuk serok.
  Mengangkat terlalu keras dekat tepian bisa merusak hook hold.
- **Cuaca benar-benar masuk ke mancing.** Hujan yang terlihat di world
  mempercepat aktivitas ikan secara ringan, mengubah komposisi bite, menaikkan
  arus terutama di sungai/muara, dan membuat air lebih keruh. Spot tenang tidak
  mendadak berubah jadi sungai hanya karena hujan.
- **Cast lane punya reward dan risiko.** Lemparan bisa jatuh di air terbuka,
  tepi cover, jalur arus, atau drop-off dalam. Tepi cover/jalur arus cenderung
  lebih cepat menghasilkan aktivitas tetapi menambah pressure setempat;
  drop-off sedikit membantu peluang grade tanpa menjadikan cast jauh selalu
  pilihan terbaik.
- **Pump-and-reel satu tombol.** Menahan Space dengan tension stabil mengangkat
  joran dan menyimpan pump charge. Melepas setelah lift yang terkendali membuka
  recovery window: line lebih cepat masuk dan pressure lebih efisien tanpa
  tombol tambahan. Menahan terus tetap valid, hanya kurang efisien.
- **Rod angle sekarang fisik.** Light action bergerak cepat dan lembut, Heavy
  lebih lambat tetapi mentransfer pressure lebih besar. Pump yang tinggi juga
  sedikit menaikkan load alat, jadi tenaga ekstra punya konsekuensi nyata.
- **Ikan membalas tekanan berlebihan.** Menahan tension tinggi terlalu lama
  memicu counter-surge pendek yang telegraphed. Ini bukan RNG; respons muncul
  karena pemain terus memaksa dan bisa dihindari dengan cadence lift/recover.
- **Ukuran kail memakai panjang ikan aktual.** Species roll masih memakai
  preferensi ukuran secara ringan, tetapi setelah bite nilai cm yang benar-benar
  ter-roll menentukan hook fit. Kail terlalu kecil/besar mengurangi hook hold
  dan mismatch menambah leverage pada kail tanpa pernah hard-gate tangkapan.
- **Microhabitat ikut melawan.** Ikan dari tepi cover mencoba kembali ke
  struktur, ikan di current seam memanfaatkan arus untuk mengambil line, dan
  ikan dari drop-off mencoba turun lagi. Arah ini konsisten dari titik cast,
  sehingga pemain bisa belajar risiko lokasi, bukan menebak RNG.
- **Ikan sekarang menarik dunia, bukan cuma HUD.** Run, jump, headshake, roll,
  dive, counter-surge, line-out dan habitat intent memberi displacement kecil
  pada bobber. Renderer joran/senar yang sudah ada otomatis mengikuti posisi
  tersebut, jadi lari ikan terbaca langsung di air.
- **Senar punya visual pressure.** Tension tinggi meluruskan line, slack
  menambah sag, drag slip memberi getaran, dan rod angle mengikuti lift/recover
  pump-and-reel. Dive membuat bobber tampak lebih tenggelam; run/roll/headshake
  meninggalkan wake kecil tanpa menambah tombol atau overlay baru.
- **Fight punya fase energi.** Ikan bergerak dari fresh → working → tired →
  spent. Fase awal lebih eksplosif, sedangkan ikan yang capek benar-benar mulai
  terasa berat dan lebih mudah mengambil line. Ikan besar/kuat yang memang
  memenuhi ukuran aktual bisa menyimpan satu reserve burst terakhir; ikan
  kecil tidak mendapat lonjakan buatan.
- **Feeding window yang terbaca.** Dawn/senja bisa memunculkan hatch serangga,
  hujan deras di spot berarus menjadi runoff, gerimis menaikkan surface feeding,
  dan siang tenang di drop-off memberi deep-calm window. Kondisi ini memengaruhi
  wait time, komposisi ikan dan tempo nibble; umpan yang cocok mendapat bonus
  kecil tanpa pernah memanggil spesies yang salah habitat.
- **Landing punya kualitas.** Final shore control dinilai dari landing pressure,
  hook security, slack dan overload alat menjadi kasar / rapi / mulus. Hasil
  yang lebih bersih memberi bonus koin, bukan hard gate, dan catch card memberi
  feedback visual berbeda.
- **Jurnal menyimpan mastery.** Per spesies tersimpan landing terbaik dan jumlah
  landing mulus, plus catatan apakah jenis itu cukup besar/kuat untuk punya
  tenaga akhir. Save lama otomatis dibaca dengan nilai mastery nol.
- **Drag bisa disetel saat fight.** Tombol F tetap tombol drag yang sama, tetapi
  sekarang bisa dipakai saat reel untuk longgar/seimbang/kencang mengikuti run,
  reserve burst, atau fase ikan yang sudah tired.
- **Kebun bareng.** Dua belas petak awal milik room (bertambah jadi 16 setelah
  tahap Kebun Berbunga), bukan milik orang. Tanaman temen bisa kamu siram, dan
  tumbuh terus walau kamu lagi ga main. Tiap tanaman punya tempo tumbuh sendiri.
- **Siklus hari 20 menit.** Server yang pegang jamnya, jadi semua orang di
  room lihat senja yang sama persis.
- **Cuaca.** Hujan datang sendiri, nyiram semua tanaman gratis, dan bikin
  ikan lebih susah keliatan.
- **Empat musim.** Musim mengubah dedaunan, temperatur cahaya, partikel udara,
  pakaian warga, dan aktivitas ikan.

## Warga desa

Warga di sini ga punya naskah tetap. Tiap orang punya:

- **Watak** — enam sumbu: ramah, blak-blakan, humor, hitungan, percaya
  cerita lama, cerewet.
- **Mood harian** — diundi ulang tiap hari dari watak + tanggal.
- **Ingatan** — enam slot. Mereka bisa ingat pertama kali ketemu, rekor ikan
  yang mereka lihat kamu tarik, ikan langka, janjian, dan kalau kamu lama
  ga muncul.

Kalimat dirakit saat mereka ngomong dari watak + mood + ingatan + keadaan
sekarang. Tiap topik punya kantong kalimat yang diacak, jadi satu kalimat ga
akan keluar lagi sebelum isi kantongnya terpakai.

## Catatan teknis

Mayoritas sprite runtime digambar sebagai data lalu dipanggang jadi texture
atlas saat boot (`src/client/art/`). Pohon, semak, batu, rumput, dan petak
kebun di-generate dari seed. Palet utama dikunci di 112 warna (78 inti +
34 aksen Afterglow) supaya semua area tetap terasa berasal dari dunia yang
sama. Arah visual terbaru ada di [docs/VISUAL-OVERHAUL.md](docs/VISUAL-OVERHAUL.md).

File PNG di `public/art/portraits/` adalah aset authoring/template potret,
bukan pengganti sistem atlas runtime.

Langit dan air satu shader (`world/skywater.ts`). Airnya mengambil warna
langit pada koordinat cermin yang bergoyang, jadi matahari terbenam otomatis
terpantul di danau.

Suara di-sintesis saat jalan pakai WebAudio. Empat tema distrik adaptif
(pastoral, medieval, cyber, fantasy) di-crossfade mengikuti area dan berubah
mengikuti jam serta hujan; tiga bus (Musik, Efek, Alam) lewat limiter dengan
ambience berlapis. Panel `U` atau tombol `VOLUME` di HP mengatur volume, `M`
membisukan. Detail di [docs/AUDIO.md](docs/AUDIO.md).

### Struktur

```text
src/
  shared/      protokol + konstanta yang dipakai client dan server
  server/      server room, profile, static production server
  client/
    engine/    WebGL2, sprite batcher, input
    art/       palet, kanvas indexed-color, generator sprite, atlas
    world/     peta, pencahayaan, shader langit+air, post-process
    render/    lapisan gambar, scene, partikel
    game/      pemain, mancing, kebun, NPC, dialog, lore, musik, UI, jaringan
```

### Skrip

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | client Vite + server room |
| `npm run lan` | sama, tapi client kebuka buat jaringan lokal |
| `npm run build` | typecheck lalu build produksi |
| `npm run typecheck` | typecheck doang |
| `npm run serve` | build lalu jalankan server produksi satu proses |
| `npm run fight` | simulasi headless sistem fight ikan |
| `npm run check:water` | validasi 47 mask tepi air, 556 sprite, dan cakupan peta tanpa browser |
| `npm run check:world` | 62 cek simulasi dunia, sanitasi simpanan, dan jam warga tanpa browser |
| `npm run check:gameplay` | 9 cek deterministik untuk ekonomi, Lembah, Lampion, pesanan, milestone, habitat |
| `npm run check:ui` | 69 cek alur HUD/panel/kontrol HP di Chromium (butuh `npm run build`) |
| `node scripts/audio-check.mjs` | 29 cek audio di Chromium; butuh preview di port 4191 (`AUDIO_URL` bisa diganti) |
| `npm run qa` | audit QA end-to-end desktop/HP/solo/room (butuh `npm run build`; asersi baseline lama, lihat `docs/QA.md`) |
| `npm run smoke` | build harus sudah ada; boot game di headless Chromium, gagal kalau ada error runtime. Port bisa diganti lewat `SENJA_SMOKE_PORT` (atau `SMOKE_PORT`) dan `SENJA_PORT` |

### Verifikasi waktu development

Halaman menyediakan beberapa hook di `window` buat ngetes game dari console:
`__step(n)` maju simulasi, `__snap(waktu, langkah)` menghasilkan satu frame,
`__dbg()` membaca state (termasuk `valley`, `valleyTier`, `unlockedPlots`,
`lampion`), `__tp(tx, ty)` teleport pemain, `__catch(...)` bisa dipakai untuk
memaksa tangkapan saat menguji grade/journal, dan `__valleyGrant(points)`
menambah Poin Lembah di mode offline untuk menguji tahap tanpa menyumbang ribuan
koin.

### Progresi room (v2)

- **Pemulihan Lembah** disinkronkan lewat server room selama server hidup;
  semua klien di room menerima poin, papan penyumbang, dan pembukaan petak yang
  sama. Room yang dibuat ulang setelah server restart mulai dari nol. Mode solo
  dan offline menyimpan bentuk data yang sama di `localStorage` per kode room.
- **Pesanan online** memakai alur quote → klaim server → konsumsi keranjang,
  jadi kalau dua pemain menekan tombol setor bersamaan hanya satu yang
  dibayar. Mode offline langsung menyelesaikan pesanan dan mencatat klaim lokal.
- **Diskon Lapak Ramai** dihitung di kasir (`Farm.price`) dan tidak mengubah
  tabel harga dasar, sehingga tampilan prompt, pembayaran, dan hadiah pesanan
  tetap konsisten.
- **Empat petak tambahan** ada di baris ketiga kebun dan dikunci server sampai
  room mencapai 1.200 poin. Semua state kebun room tetap memakai 16 indeks.

## Ikut bangun

- [CONTRIBUTING.md](CONTRIBUTING.md) — cara jalanin, gaya kode, resep nambah ikan/warga/distrik
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — peta kode
- [docs/UI_UX.md](docs/UI_UX.md) — alur layar, HUD, panel, kontrol HP, aksesibilitas
- [docs/AUDIO.md](docs/AUDIO.md) — tema musik adaptif, bus audio, ambience, SFX, panel volume
- [docs/CERITA.md](docs/CERITA.md) — kanon 23 warga, lore, dan kit teks
- [docs/QA.md](docs/QA.md) — audit QA dan bukti baseline
- [docs/VISUAL-OVERHAUL.md](docs/VISUAL-OVERHAUL.md) — rombak visual Neo-Cozy Afterglow: palet, aktor, potret, tile, langit, UI
- [docs/MANCING-HIDUP.md](docs/MANCING-HIDUP.md) — Tepat Riak, Goda Ikan, Kartu Hidup, dan angka rasanya
- [docs/NAPAS-IKAN.md](docs/NAPAS-IKAN.md) — tarikan reel lebih lega: lantai zona, breath setelah pompa, kilau singkat, isyarat serangan
- [docs/FISHING-ART.md](docs/FISHING-ART.md) — seni mancing "Air yang Hidup": riak, heart pip, pelampung, kartu, dan warna visual Mancing Hidup
- [docs/STATUS-RILIS.md](docs/STATUS-RILIS.md) — status rilis, tautan online, dan aturan penyimpanan GitHub
- [AGENTS.md](AGENTS.md) — aturan kerja singkat: GitHub sebagai penyimpanan utama, memori lokal dibersihkan
- [docs/ART-REFERENCE.md](docs/ART-REFERENCE.md) — pelajaran lembar referensi untuk aktor dan potret
- [desain/README.md](desain/README.md) — paket desain sistem v2 (peta jalan lanjutan)
- [desain-dunia/README.md](desain-dunia/README.md) — paket desain dunia dan distrik kelima
- [manajemen/README.md](manajemen/README.md) — rencana induk, backlog, risiko, log keputusan 1.0
- [docs/riset/README.md](docs/riset/README.md) — riset pasar, playtest, dan kit rilis
- [docs/riset/skill-ai-game-pixel-2026-12.md](docs/riset/skill-ai-game-pixel-2026-12.md) — riset pembuatan 5 skill Pixel Forge
- [skills/README.md](skills/README.md) — Pixel Forge: game, art, character, SFX, dan design skill untuk game pixel
- [labs/pixel-skill-lab/README.md](labs/pixel-skill-lab/README.md) — lab playable: 4 karakter, dunia ubin, 8 SFX, dan Tepat Riak
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)

Ga bisa ngoding tapi ngerti pixel art? Tetap kepake — buka issue label
`art-direction`, tunjukin yang jelek di mana dan kenapa.

## Lisensi

[MIT](LICENSE).


## Drag coaching & rod leverage

- **High-stick sekarang fisik:** joran yang hampir tegak saat tension tinggi menambah beban blank, terutama Action Heavy. Turunkan joran untuk melepas leverage buruk.
- **Tarikan lateral ikut bekerja di kail:** run/headshake/cover pull memberi leverage kecil pada hook tanpa menambah kontrol arah baru.
- **F tetap satu tombol drag:** game hanya memberi saran preset berikutnya (Longgar → Seimbang → Kencang) sesuai shock, spool, stamina, dan load. Drag tidak pernah berubah otomatis.
- **Coaching tidak mengganti failure model:** senar/joran/kail tetap gagal karena overload berkelanjutan yang sudah diberi warning, bukan RNG instan.


## Weather-readable bites & learned field notes

- Hujan/air keruh sekarang sedikit menutupi riak nibble kecil, sementara committed bite justru dibuat lebih kuat.
- Audio nibble naik sedikit saat visual surface cue tertutup cuaca; reaction window tidak dipendekkan.
- Catatan Tangkapan membuka observasi cuaca setelah 3 tangkapan spesies yang sama.
- Catatan cuaca memakai weather multiplier yang sama persis dengan RNG fishing, bukan flavour text terpisah.
- Baris mulut + kail diringkas supaya informasi baru masuk tanpa memperbesar panel 320x180.
