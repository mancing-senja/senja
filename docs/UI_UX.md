# UI/UX Senja

Dokumen kerja divisi UI/UX: alur layar, aturan HUD, panel, dialog, kontrol
sentuh, dan aksesibilitas. Ditulis buat pemain yang baru buka game maupun
kontributor yang mau menambah layar tanpa merusak layar lain.

## Prinsip

1. **Satu layar, satu fokus.** Hanya satu panel penuh yang boleh terbuka.
   Dunia tetap hidup di belakang (jam room, warga, teman online), tetapi
   pemain tidak bisa jalan, mancing, atau berinteraksi selama panel terbuka.
2. **Tidak ada panel yang menjebak.** Setiap panel bisa ditutup dengan
   `Esc`; di HP setiap panel punya tombol `TUTUP` sendiri di bar bawah.
3. **Pixel yang sama, lebih rapi.** Semua HUD dan panel digambar di kanvas
   game yang sama, bukan lapisan DOM yang beda gaya. DOM hanya dipakai untuk
   tombol sentuh, bar kontrol HP, dan pengumuman pembaca layar.
4. **Teks adalah cadangan warna.** Status pesanan, siap setor, kondisi alat,
   dan pilihan dialog selalu punya kata, bukan cuma warna.
5. **Ramah satu jempol.** Di HP mode landscape, tombol utama besar dan bar
   konteks menggantikan tombol yang tidak relevan dengan layar yang terbuka.

## Peta layar

```mermaid
stateDiagram-v2
    [*] --> PembuatKarakter: pertama kali
    [*] --> Dunia: profil tersimpan
    PembuatKarakter --> Dunia: MULAI / Enter
    Dunia --> Bantuan: H / ?
    Dunia --> Pesanan: O / MENU > PESANAN
    Dunia --> Lembah: L / MENU > LEMBAH
    Dunia --> Jurnal: J / JURNAL
    Dunia --> Peta: K / PETA
    Dunia --> Papan: B / MENU > PAPAN
    Dunia --> Pemain: P / MENU > PEMAIN
    Dunia --> Dialog: E dekat warga
    Dunia --> CatatanSejarah: E dekat prasasti
    Jurnal --> DetailIkan: E / LIHAT
    DetailIkan --> Jurnal: E / KEMBALI / Esc
    Dialog --> Dialog: pilih 1/2/3 atau JAWAB
    Bantuan --> Dunia: Esc / H / TUTUP
    Pesanan --> Dunia: Esc / O / TUTUP
    Lembah --> Dunia: Esc / L / TUTUP
    Jurnal --> Dunia: Esc / J / TUTUP
    Peta --> Dunia: Esc / K / TUTUP
    Papan --> Dunia: Esc / B / TUTUP
    Pemain --> Dunia: Esc / P / TUTUP
    CatatanSejarah --> Dunia: E / Esc / TUTUP
```

Pintasan panel lain saat satu panel terbuka akan **berpindah panel**, bukan
menumpuk panel kedua. Menekan tombol panel yang sama menutupnya. `J` selalu
membuka jurnal dari halaman pertama.

## Urutan lapisan

Dari belakang ke depan, satu frame HUD disusun begini:

| Lapisan | Isi | Catatan |
| --- | --- | --- |
| 1. Dunia | langit, peta, warga, pemain | Tetap hidup selama panel terbuka |
| 2. HUD dasar | jam/musim, dompet, kode room, banner daerah, feed | Kiri-atas, kanan-atas, bawah |
| 3. Panduan | langkah pertama pemain baru | Tersembunyi saat panel penuh atau dialog |
| 4. Scrim modal | `InkDeep` 66% menutupi seluruh kanvas | Memisahkan panel dari dunia |
| 5. Panel | bantuan, jurnal, papan, pesanan, peta, pemain, catatan sejarah | Satu panel saja; detail ikan punya scrim kedua |
| 6. Toast | umpan balik aksi di tengah-atas | Selalu di atas panel dan dialog |
| 7. Bar sentuh | `#t-panelbar` (DOM) | Hanya di perangkat sentuh saat mode shell aktif |

Catatan teknis: `Draw.panel()` memakai isi `Ink` 97% (sebelumnya 92%) supaya
teks dunia tidak membayang menembus panel. Panduan daerah (`Dermaga Tua`,
dst.) tidak digambar di belakang panel modal.

## HUD dunia

Ukuran memakai koordinat game (acuan 320x180; buffer melebar mengikuti layar,
lihat `engine/view.ts`).

| Elemen | Posisi | Isi | Aturan |
| --- | --- | --- | --- |
| Jam | kiri-atas `(4,4)`, 58x30 | jam 24 jam, fase hari, musim + hari, busur matahari/bulan | Tetap terlihat, tidak menutup tombol |
| Dompet | kanan-atas, lebar otomatis, tinggi 39 | koin, bibit terpilih, progres pesanan `n/3` | Baris pesanan menyala amber saat ada yang siap disetor |
| Panduan | tengah-atas `y=4`, tinggi 13 | `PANDUAN 1/6 - ...` | Hilang selama panel penuh atau dialog; diganti toast 2 baris untuk sementara |
| Toast | tengah-atas `y=4` atau `y=20` | umpan balik singkat | Di dunia lebar maksimum menyisakan jam dan dompet; teks panjang turun ke 2 baris dan menggantikan panduan sebentar. Di dalam panel boleh selebar layar dan terpotong elipsis |
| Banner daerah | tengah-atas `y=40` | nama daerah + deskripsi | Tampil saat masuk area, tidak digambar di belakang panel |
| Feed | kiri `x=4`, mulai `y=38` atau di bawah banner daerah | aktivitas room, panen, tangkapan | Maksimum 12 baris, memudar setelah 11 detik |
| Kode room | kiri-bawah (desktop) / pil tengah-bawah (HP) | status koneksi, kode room, jumlah pemain | Di HP menjadi pil ringkas `room · n`; disembunyikan saat dialog atau reel |
| Petunjuk kontrol | tengah-bawah (desktop) | `wasd jalan · spasi mancing · ...` | Tidak pernah digambar di HP atau saat panel, dialog, atau aktivitas mancing (aim sampai kartu) |

Nama pemain dan warga adalah label dunia. Bila dua aktor berdiri berdekatan,
label pemain lokal tetap di barisnya dan label lain digeser ke atas atau bawah
sampai tidak tumpang tindih (`player.ts: drawActorLabels`).

Saat mancing (Tepat Riak sampai kartu tangkapan), HUD kanvas memakai satu
**dock kaca** di bawah-tengah yang muat di celah jempol HP: lihat
[docs/MANCING-UI.md](MANCING-UI.md) untuk ukuran per keadaan, aturan warna,
`prefers-reduced-motion`, dan usulan Mode Santai.

## Panel dan spesifikasi

Semua panel memakai `topFor(tinggi)` supaya berada di tengah ruang yang
tersisa di atas bar kontrol HP. Latar belakang panel 97% + scrim 66%.

| Panel | Ukuran | Isi | Navigasi |
| --- | --- | --- | --- |
| Bantuan | lebar maks 264, tinggi ikut baris | Desktop: 16 baris `CARA MAIN`; HP: `CARA MAIN · SENTUH` 10 baris | `H` / `Esc` / `TUTUP` |
| Pesanan Warga | 300x126 | 3 kartu pesanan; kartu siap disetor diberi latar amber + teks `SIAP DISETOR`; hadiah koin; judul koleksi | `1`/`2`/`3` setor; di HP tombol `SETOR 1/2/3`; `O` / `Esc` / `TUTUP` tutup |
| Jurnal | 306x156 | 3 kolom x 11 baris per halaman, 3 halaman; baris kosong pakai `- - -` yang terbaca | `A/D` atau `←/→` halaman; `W/S` atau `↑/↓` pilih; `E` detail; `J` / `Esc` tutup |
| Detail ikan | 224x180 (168 di HP) | Info ikan yang sudah pernah ditangkap; yang belum ditangkap tetap rahasia | `E` / `Esc` kembali ke jurnal; di HP `KEMBALI` / `TUTUP JURNAL` |
| Peta Senja | 286x160 | Peta skematik, 8 penanda, distrik, pos, titik pemain | `K` / `Esc` / `TUTUP` |
| Papan Komunitas | 236x148 | 9 baris peringkat, penanda online, baris sendiri disorot | `B` / `Esc` / `TUTUP` |
| Pemain di Room | lebar 160-236, tinggi ikut baris | Kode room, jumlah pemain, daftar 8 pemain + `+n pemain lain`, status koneksi | `P` / `Esc` / `TUTUP` |
| Catatan Sejarah | 230 x (34 + 9 per baris) | Judul, isi, hitungan `n/24` | `E` / `Esc` / `TUTUP` |

Aturan input panel:

- Membuka panel memanggil `input.capture(true)`; menutup panel terakhir
  memanggil `input.capture(false)`. Ini menghentikan jalan, lempar, tarik, dan
  tombol gameplay lain tanpa membekukan dunia atau room.
- Membuka panel saat garis sedang dilempar akan menarik garis itu lebih dulu
  (`fishing.cancel`), jadi tidak ada ikan yang bertarung di balik panel.
- `Esc` mengupas lapisan teratas: detail ikan dulu, baru jurnal.
- `1/2/3` hanya memicu setor saat panel Pesanan terbuka. Di luar itu angka
  tidak melakukan apa-apa.
- `M` (bisu) tetap bekerja di mana saja kecuali saat mengetik chat. Zoom
  (`-`/`=`) hanya di dunia, bukan di panel.

## Dialog warga

- Panel dialog menempel bawah, lebar maks 350, potret 64x64 di kanan.
- Di HP, saat dialog aktif, tombol gameplay disembunyikan dan diganti bar
  dialog. Panel dialog serta potret diangkat ke atas bar supaya teks tidak
  tertutup.
- Mode `talk-line` (warga sedang bicara / memuat) hanya menampilkan `TUTUP`.
- Mode `talk-choice` (ada pilihan) menampilkan `1`, `2`, `3`, `JAWAB`, `TUTUP`.
  `JAWAB` memilih baris yang sedang disorot; angka langsung memilih pilihan
  tersebut.
- `Esc` atau `TUTUP` menutup dialog lebih awal, termasuk kalimat penutup tanpa
  pilihan. Ini tambahan dari UI/UX; sebelumnya kalimat penutup harus ditunggu
  sampai habis.
- Toast tidak pernah menimpa dialog lagi: posisinya di atas, di bawah panduan
  atau di sampingnya.

## Pembuat karakter

- Layar penuh, latar `InkDeep` pekat, judul di atas, pratinjau di kiri, 10 baris
  pilihan di kanan.
- Desktop: `WASD`/panah pindah baris/nilai, `Enter` di baris nama mulai
  mengetik, `R` acak, `Enter`/`Spasi` di baris mana pun menyimpan.
- HP: bar konteks `▲ ▼ ◀ ▶ ACAK MULAI`. Semua tombol gameplay lain
  disembunyikan. Kode karakter tampil di kanan-atas, bukan di bawah bar.
- Selama pembuat karakter terbuka, `H`, `J`, `O`, `B`, `K`, `P` tidak boleh
  membuka panel di belakangnya. `ui.creatorOpen` menjaga pintu ini.
- Menyimpan hanya dilakukan sekali di akhir; membatalkan tidak mengubah apa
  pun.

## Kontrol sentuh dan mode shell

`engine/touch.ts` menerjemahkan tombol menjadi `KeyboardEvent` yang sama
dengan keyboard fisik. Tidak ada jalur input kedua untuk gameplay.

Mode shell ditentukan `Ui.shellMode` dan dipasang ke `<body>` lewat
`syncTouchShell`:

| `data-panel` | Kapan | Tombol dunia | Bar bawah `#t-panelbar` |
| --- | --- | --- | --- |
| kosong | dunia bebas | D-pad, MENU/PETA/JURNAL/?, AKSI, tombol besar `#t-cast` (LEMPAR, lalu LEPAS/TUNGGU/GODA/TARIK!/TAHAN/LANJUT saat mancing) | tidak ada |
| `creator` | pembuat karakter | disembunyikan | `▲ ▼ ◀ ▶ ACAK MULAI` |
| `help` | bantuan | disembunyikan | `TUTUP` |
| `orders` | pesanan warga | disembunyikan | `SETOR 1`, `SETOR 2`, `SETOR 3`, `TUTUP` |
| `valley` | Pemulihan Lembah | disembunyikan | `SUMBANG 100`, `SUMBANG 500`, `SUMBANG 2.000`, `TUTUP` |
| `log` | jurnal | disembunyikan | `◀ ▶ ▲ ▼ LIHAT TUTUP` |
| `inspect` | detail ikan | disembunyikan | `KEMBALI`, `TUTUP JURNAL` |
| `map` / `board` / `players` / `reading` | panel lain | disembunyikan | `TUTUP` |
| `talk-choice` | dialog dengan pilihan | disembunyikan | `1 2 3 JAWAB TUTUP` |
| `talk-line` | dialog tanpa pilihan | disembunyikan | `TUTUP` |

Lembar **MENU**:

- Lima kolom, lebar maksimum 500px, diletakkan di atas dua baris tombol utama.
- Tombol `MENU` tetap terlihat dan bisa ditekan lagi untuk menutup; mengetuk
  dunia atau menekan `Esc` juga menutup.
- Saat panel/shell terbuka, lembar ini otomatis ditutup dan tidak bisa dibuka
  sampai kembali ke dunia.
- 16 tombol saat ini: PESANAN, LEMBAH, PAPAN, UMPAN, DRAG, ROD, KAIL, GANTI,
  PERAHU, PEMAIN, KARAKTER, SUARA, VOLUME, UNDANG, ZOOM -, ZOOM +. Lembar muat
  sampai 20 tombol dalam 4 baris.

Panel volume (`U` atau `VOLUME` di lembar MENU) adalah overlay DOM
`#audio-panel`, bukan panel shell: tiga slider native (Musik, Efek, Alam),
tombol bisukan, dan tombol tutup. `Esc`/`U` menutupnya, fokus kembali ke dunia,
dan `input.capture(true)` menahan gerak/mancing selama panel terbuka.

Aturan ukuran dan posisi:

- D-pad 3x2 sel 46px; AKSI 64px; tombol besar `#t-cast` 72px (label mengikuti keadaan mancing, tetap `Spasi` di keyboard); tombol menu 30px; tombol bar
  panel 32px tinggi, minimal 38px lebar. Semua di atas batas minimum 24px
  WCAG 2.2 untuk target sentuh. Saat ada aktivitas mancing, baris bantuan
  desktop dan pil room di bawah ikut disembunyikan supaya pita emas, teks
  goda, dan hati tidak bertabrakan.
- Bar panel dipakai sebagai sumber tinggi nyata (`getBoundingClientRect`) lalu
  dikonversi ke koordinat game oleh `touchPanelBarGamePx`. Panel dan dialog
  dihitung ulang terhadap tinggi itu, jadi tidak ada teks yang tertutup meski
  ukuran layar atau DPR beda.
- Orientasi portrait menampilkan layar "putar hp ke landscape" dan
  menyembunyikan seluruh kontrol sentuh.

## Aksesibilitas

Yang sudah dikerjakan:

- **Keyboard penuh:** semua panel bisa dibuka, dinavigasi, dan ditutup tanpa
  mouse; `Esc` selalu menutup lapisan teratas; fokus tidak pernah tertinggal
  di panel yang sudah hilang.
- **Pembaca layar:** kanvas punya `aria-label`; tombol sentuh punya label dan
  `aria-pressed`/`aria-expanded`; ada live region `#sr-status` yang
  mengumumkan panel, toast, dan perubahan mode.
- **Warna bukan satu-satunya petunjuk:** status pesanan, siap setor, kondisi
  alat, dan pilihan dialog memakai kata; baris kosong jurnal memakai teks.
- **Kontras:** teks utama memakai `White`/`Pale` di atas `Ink`; scrim gelap
  memisahkan panel dari dunia; panel 97% mencegah teks latar membayang.
- **Gerak:** `prefers-reduced-motion: reduce` mematikan animasi veil dan
  memperkecil kilatan tangkapan menjadi 6% dari efek normal. Panduan dan panel
  tidak bergantung pada animasi.
- **HP:** target sentuh besar, tombol tidak menutupi panel, pesan error/aksi
  selalu muncul sebagai toast di atas panel.

Batasan yang jujur:

- Isi kanvas belum dicerminkan sebagai pohon DOM untuk pembaca layar. Live
  region membantu mengumumkan perubahan, tetapi navigasi detail panel oleh
  pembaca layar butuh lapisan DOM terpisah di pekerjaan berikutnya.
- Chat di HP belum punya input teks virtual; `Enter` membuka kotak chat hanya
  jika ada keyboard fisik. Pesan room dan tombol UNDANG tetap berfungsi.
- Preferensi ukuran teks belum bisa diubah pemain. Semua ukuran mengikuti
  resolusi internal dan zoom game.

## Menambah panel baru (panduan integrasi)

Contoh yang sudah terpasang: panel **Pemulihan Lembah** (`valley`) dengan
hook `onDonateValley`; panel volume suara adalah overlay DOM terpisah di
`game/audio-ui.ts`.

1. **Daftarkan id panel** di `Ui` (`UiPanel`), tambahkan flag `showX`, masukkan
   ke `panelId`, `closeAllPanels`, `setPanelFlag`, dan `togglePanel`.
2. **Tangani tombolnya di `Ui.onKey`** supaya satu panel tetap satu fokus.
   Jangan menambah handler `showX = !showX` langsung di `main.ts`; panggil
   `ui.togglePanel('x')`. Untuk aksi di dalam panel (mis. setor atau sumbang),
   kirim lewat `UiHooks` seperti `onSubmitOrder` dan `onDonateValley` agar
   `main.ts` tetap pemilik efek gameplay.
3. **Gambar panel** memakai `this.topFor(tinggi)` dan scrim yang sudah ada.
   Jangan menambah backdrop kedua di luar `Ui.draw`.
4. **Tambahkan tombol bar HP** di `#t-panelbar` dengan
   `data-for="x" data-key="..."`, lalu tambahkan selektor
   `body[data-panel="x"] #t-panelbar .pkey[data-for~="x"]` di `index.html`.
   Untuk panel satu tombol, pakai kelas `pkey-close` atau tambahkan selektor
   `body[data-panel="x"] #t-panelbar .pkey-close`.
5. **Ikuti tinggi bar:** jika panel baru punya baris tombol sendiri, panggil
   `syncTouchShell('x')` sebelum render dan pakai `touchPanelBarGamePx(view.w)`
   untuk ruang bawah. Jangan mengandalkan angka piksel layar tetap.
6. **Panel DOM terpisah** seperti volume (`#audio-panel`) harus mengunci input
   saat terbuka dan menolak dibuka saat `ui.modalOpen`; jangan memanggil
   `input.capture(false)` saat panel kanvas masih terbuka.

## Verifikasi

- `npm run check:ui` menjalankan 69 pemeriksaan otomatis di Chromium untuk
  alur desktop, HP 640x360, HP ringkas 568x320, HP tinggi 844x390, portrait,
  dan preferensi gerak minimal. Skrip menyalakan server room tanpa Supabase
  (`SENJA_DISABLE_PERSISTENCE=1`) dan preview build di port terpisah.
- `UI_SHOT_DIR=/path/absolut npm run check:ui` menyimpan tangkapan layar bukti.
- Bukti tangkapan layar sebelum/sesudah di mesin tim ada di
  `/var/lib/openbot/OpenBot/Shared/studio-pixel/senja-kerja/bukti/rupa/`
  (di luar repo, tidak ikut commit).
- `npm run typecheck`, `npm run build`, `npm run fight`, dan
  `node scripts/smoke.mjs` tetap menjadi gerbang utama sebelum merge.
