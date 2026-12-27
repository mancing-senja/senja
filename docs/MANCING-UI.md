# Mancing Rileks: Dock HUD dan Rasa UI

Dokumen UI/UX untuk lapisan rasa mancing di atas **Mancing Hidup** (Tepat
Riak, Goda Ikan, Kartu Hidup; `docs/MANCING-HIDUP.md`). Pass ini tidak
mengubah satu pun aturan, angka, tombol, peluang, hadiah, atau suara mancing.
Semua yang berubah ada di layar: satu dock kaca yang tenang di bawah-tengah,
tipografi yang tidak lagi bertumpuk, umpan balik kecil yang terasa hidup, dan
hormat pada `prefers-reduced-motion`.

Kode: `src/client/game/fishing-hud.ts` (komponen dock) dan bagian `drawHud`
serta `drawCard` di `src/client/game/fishing.ts`. Pass ini sudah di-rebase ke
`main` terbaru dan mempertahankan "Air yang Hidup" (`render/fishing-life.ts`,
PR #70) serta suara "Lagu Danau" (PR #69). Bukti ada di
`senja-kerja/bukti/rupa/mancing/`.

## Masalah yang ditutup

1. **Tiga lapis teks di strip yang sama.** Sebelumnya `nibbleText`, prompt
   Goda, dan hati penasaran duduk di tiga baris longgar (`view.h - 40`, `-29`,
   `-20`) tanpa latar. Di HP, strip itu menimpa kayu dermaga dan hati mudah
   hilang di antara teks; di desktop teks panjang bisa saling mendekat.
2. **Bar dan peringatan bertumpuk.** Di reel, `senar lepas!` digambar di
   `y + 15` dan status lain di baris yang sama. Dua kalimat bisa saling
   menimpa. Nama serangan `BERTAHAN` juga mengambang di atas bar.
3. **Kalimat panjang terpotong.** Baris pola ikan (`Gaya: petunjuk`) dan
   sejumlah peringatan alat lebih lebar dari bar 96px, jadi kalimat penting
   terpotong di tengah kata.
4. **Tidak ada tempat untuk "rileks".** Saat menunggu, semua info (tepat riak,
   jalur lemparan, umpan, cuaca, kondisi alat) mengambang sebagai teks polos
   di atas air yang terang. Di senja atau hujan, teksnya tenggelam ke dunia.
5. **Kartu dan bar bidik sudah punya aset hidup, tapi belum menyatu.**
   "Air yang Hidup" memberi medali kolam, pita julukan, dan bar bidik kaca;
   pass ini menyatukan kartu dengan bingkai dock, merapikan petunjuk lanjut
   sebagai pil, dan memakai sprite hati 9x8 yang sama di dock Goda.

## Prinsip

- **Satu dock, satu suara.** Semua keadaan yang digambar pass ini (menunggu,
  Goda, omen, `TARIK!`, reel, meleset, kartu) memakai satu kartu kaca di
  bawah-tengah (`DOCK_MAX_W = 214`, `DOCK_BOTTOM = 8`). Bar bidik Tepat Riak
  tetap memakai `drawAimBar` kaca dari "Air yang Hidup" di `view.h - 44`
  supaya aset Palet tidak terbuang. Kartu hanya memuat apa yang relevan saat
  itu; keadaan lain tidak menggambar strip tambahan.
- **Tenang tapi hidup.** Tidak ada bar baru, tombol baru, atau angka baru.
  Keseruan datang dari denyut halus: pita emas bernapas saat Tepat Riak,
  hati emas berkilau saat kombo penuh, halo mint saat "napas" pemulihan rod,
  dan bingkai kartu yang mengembang pelan untuk grade tinggi.
- **Warna selalu ditemani bentuk dan kata.** Pita emas punya tick putih di
  kedua ujung; zona hijau punya garis tepi; zona yang disembunyikan (veil)
  memakai garis putus-putus, bukan warna kosong; hati terisi berbentuk hati
  penuh, hati kosong cuma kerangka; status selalu kalimat.
- **Ruang aman jempol.** Di lanskap HP, dock selebar maksimum 214 px game
  duduk di celah antara D-pad (kiri) dan AKSI/LEMPAR (kanan). Pada 640x360,
  844x390, dan 568x320 CSS dengan tombol saat ini, celahnya 258 sampai 330 px
  CSS sehingga dock tidak tertimpa tombol. Untuk layar lanskap di bawah
  sekitar 560 px CSS, tombol kiri-kanan mulai sempit; itu batas yang perlu
  diuji bila ukuran tombol berubah.
- **Gerak minima dihormati.** `prefers-reduced-motion` mematikan pulsa,
  kilau, dan sparkle yang berulang; pita, isi bar, dan teks tetap utuh.
  Ini hanya dekorasi; dunia dan partikel milik modul lain tidak diubah.

## Spesifikasi keadaan

Semua koordinat dalam piksel game (buffer fleksibel, mis. 427x240 di
desktop 1280x720 dan di HP 640x360 DPR 2).

| Keadaan | Ukuran dock | Aksen | Isi |
| --- | --- | --- | --- |
| `aim` | bar kaca 88x8 + chip prompt (`drawAimBar`, `view.h - 44`) | Amber; Lemon saat di pita | `LEPAS DI PITA EMAS` / `LEPAS SEKARANG!` / `LEPAS BUAT LEMPAR`, pita emas 32% dengan tick, isi bar bertingkat tangerine-lemon, penanda putih |
| `wait` | lebar ikut isi (104..214), tinggi 28 + 9 per baris info + baris umpan | Cyan | Judul tempat, garis pemisah pendek, baris info berdot warna (tepat riak, bahaya, jalur lempar, umpan, cuaca, kondisi alat), footer umpan yang dibungkus maksimum 2 baris; `...` kalau belum ada info |
| `nibble` | lebar ikut isi (maks 214), tinggi 28 | Lemon saat Goda terbuka, Gold saat kombo penuh, Slate saat jeda, Cyan saat menunggu | Prompt di baris atas; `nibbleText` di kiri-bawah; pil sprite hati 9x8 dari `fishing-life.ts` di kanan-bawah (versi emas saat penuh, lebar langkah 10 px); sparkle di luar tepi kartu saat Goda terbuka atau penuh |
| `omen` | lebar ikut teks + 28, tinggi 26 | warna grade (atau violet) | `air mendadak diam...` / `sesuatu besar bergerak...` dan `jangan tarik dulu` |
| `bite` | 112x25 | Lemon | `TARIK!` putih dengan bayangan tinta, kartu menyala dan berdenyut, dua sparkle |
| `reel` | 214 x (48 + baris ekstra) | Cyan; warna grade untuk tier 2+ | Lihat rincian di bawah |
| `miss` | lebar ikut teks + 38, tinggi 22 | Slate | Titik mist + teks `missText` |
| `card` | 152x74 + pil petunjuk | warna grade / kualitas | Frame `dockCard` + halo tier 3 ke atas; `drawCatchCardBack/Front` Palet tetap jalan (medali kolam, riak, pose motes, pita julukan, kilau); sinar/burst/kilau yang sudah ada tetap; pil `spasi` / `ketuk LANJUT` menempel di bawah kartu |

### Dock reel, dari atas ke bawah

- **Ribbon grade (tier 2 ke atas):** pil kecil menumpang di bibir atas kartu,
  `ADA YANG BESAR` (Epik) atau `BERAT SEKALI!` (Legendaris/Mitos), berdenyut
  lebih cepat untuk grade lebih tinggi. Tidak lagi mengambang di air.
- **Baris pola:** `hookText` + badge (`penasaran!`, `tepat riak`) atau nama
  gaya + petunjuknya. Dibungkus maksimum 2 baris dan kartu ikut tumbuh 9 px,
  jadi kalimat sepanjang `mulut lunak · jangan paksa tension` tidak terpotong.
- **Track 154x8** (dulu 96x8) di tengah, dengan bingkai gelap, zona hijau
  selebar aturan asli (0,13 minimum, menyempit sesuai grade), garis tepi
  terang, dan garis miring untuk zona yang sedang veiled. Ukuran visual
  mengikuti angka aturan, bukan angka lain.
- **Penanda tension** 3x14 putih dengan inti lemon/merah muda; berubah merah
  saat mentok, ditambah halo lembut yang dimatikan di reduced-motion.
- **Gauge rod** 4x8 di kanan track: amber saat mengisi angkatan, mint saat
  `pumpRecovery` aktif. Saat pemulihan, gauge diberi halo dan sparkle mint
  serta zona diberi sapuan mint tipis. Ini hanya isyarat visual "napas";
  tidak ada angka, durasi, atau lebar zona yang diubah.
- **Bar progres** 3 px dengan tick 25/50/75%, warna grade atau lantern,
  ujung menyala putih.
- **Satu area status** di bawah track, dengan prioritas: `senar lepas!` >
  peringatan alat > `ritme bagus ×n` > drag slip > senar meredam > senar
  keluar > ikan lelah > beban alat. Status panjang dibungkus maksimum 2
  baris dan kartu ikut tumbuh; tidak ada lagi dua kalimat di y yang sama.

### Kartu tangkapan

- Frame memakai `dockCard`: bayangan, bingkai aksen, badan indigo, garis atas
  cyan-ungu-pink, kilau tepi. Tier 3 ke atas mendapat halo mengembang lembut.
- Di dalamnya, `drawCatchCardBack` dan `drawCatchCardFront` dari
  `fishing-life.ts` tetap menggambar medali kolam, riak, pose motes per gaya
  ikan, pita julukan, dan kilau. Julukan tetap di `x + 64, y + 15` seperti
  aset Palet; nama, grade, cm, koin yang menghitung naik, dan kualitas landing
  tidak berubah.
- Petunjuk lanjut menjadi pil kaca kecil di bawah kartu: `spasi` di desktop,
  `ketuk LANJUT` di HP.

## Yang tidak diubah

- Semua aturan di `fishing.ts` / `fight.ts` / `tools/mancing-check.ts`:
  pita Tepat Riak (0,16), jendela Goda 0,85 dtk, bonus, peluang grade, harga,
  pesanan, jurnal, kondisi alat, dan simpan `epithet`.
- Salinan teks yang sudah ada. String baru hanya label keadaan yang memang
  sudah dipakai (`LEPAS ...`, `TARIK!`) dan `...` bawaan.
- Id tombol, ukuran target sentuh, label tombol HP (`LEPAS`, `GODA`, `TARIK!`
  dan seterusnya tetap diatur `touch.ts`), serta `window.__fish`.
- Efek dunia, riak, partikel, dan berkas seni/audio.

## Usulan lanjutan (belum dirakit, butuh keputusan Pixel/Gagas)

1. **Napas Ikan sebagai aturan (P1).** Usulan Gagas di
   `desain/mancing-hidup/02-spesifikasi-tiga-lapis.md`: zona melebar +15%
   selama 0,7 dtk setelah pump/recovery berhasil, veil grade atas dibatasi
   0,55 dtk, lantai zona 0,13, isyarat 0,55 dtk sebelum serangan. Isyarat
   visual napas sudah ada di dock; tinggal angka aturannya diuji lewat
   `npm run fight` dan `check:mancing`.
2. **Mode Santai (P2, aksesibilitas).** Usul Rupa: satu sakelar di panel opsi
   DOM yang sudah punya jalur aksesibel (mis. `U`/volume diperluas atau panel
   opsi kecil), tersimpan per profil, dengan kecepatan gerak ikan x0,85 dan
   lebar zona x1,15, hadiah dan peluang tetap. Itu menyentuh aturan, jadi
   harus diputuskan Pixel + Gagas; dokumen ini tidak mengklaim sudah ada.
3. **Pembaca layar.** Kanvas belum terbaca. Langkah aman berikutnya: panggil
   live region `#sr-status` saat keadaan berubah signifikan (`pelampung turun,
   tekan pelan`, `tarik sekarang`, judul kartu + julukan) lewat hook, bukan
   tiap frame. Perlu koordinasi `main.ts`.
4. **Uji rasa manusia.** Belum ada. Bandingkan `main` sebelum pass ini
   (`bukti/mancing-hidup/*.png`) dengan build ini kepada 3 sampai 5 penguji
   internal: ukur waktu sampai menyadari prompt, salah tekan, dan penilaian
   "riliks vs tegang" 1-5 sebelum mengklaim lebih santai.
5. **Kartu Terbaik & buku kartu** (usulan P1 Gagas): dock kartu sudah siap
   menampung pita julukan; penyimpanan kartu terbaik tetap pekerjaan terpisah.

## Catatan integrasi

Branch `feat/mancing-ux-rupa` sudah di-rebase ke `main` `aeb4612` (setelah PR
#69 suara Lagu Danau dan PR #70 visual Air yang Hidup). Konflik di
`src/client/game/fishing.ts`, `README.md`, dan `CHANGELOG.md` diselesaikan
dengan mempertahankan keduanya:

- **Dari PR #70 (Palet):** seluruh `drawWorld` (ambient kolam, riak emas,
  pelampung baru, `drawFishingCues`, `fxView`), `drawAimBar` untuk keadaan
  `aim`, sprite hati `drawHeartPip`/`HEART_PIP_STEP` untuk pil Goda, serta
  `drawCatchCardBack`/`drawCatchCardFront` di dalam frame kartu.
- **Dari pass ini (Rupa):** `src/client/game/fishing-hud.ts`, dock untuk
  `wait`, `nibble`, `omen`, `bite`, `reel`, `miss`, frame `dockCard` pada
  kartu, dan pil petunjuk `spasi`/`ketuk LANJUT`.
- **Dari PR #69 (Nada):** tidak ada berkas audio yang disentuh; `fishing.ts`
  tidak diubah oleh PR itu, jadi tidak ada konflik.

Kalau nanti `posisi` tombol sentuh atau ukuran `DOCK_MAX_W` diubah, cek ulang
celah jempol di 640x360 dan 568x320.

## Verifikasi

- `npm run typecheck` - lolos.
- `npm run build` - lolos: 79 modul, `dist/assets/index-vxJzl5Ya.js`
  594,00 kB (gzip 204,87 kB); Vite hanya memberi peringatan ukuran chunk yang
  sudah ada.
- `npm run check:mancing` - `6 Mancing Hidup checks passed.`
- `npm run fight` - `all good`.
- `npm run check:gameplay` - `9 gameplay checks passed.`
- Playwright beku untuk tangkapan layar di build gabungan: desktop 1280x720,
  HP 844x390 DPR 2, HP 640x360 DPR 2; tanpa error halaman atau console.
  Skenario aim, menunggu, Goda, balasan, `TARIK!`, reel, napas pemulihan,
  reel grade tinggi, kartu, dan meleset diambil ke `bukti/rupa/mancing/after/`.
- Log dan tangkapan layar ada di `senja-kerja/bukti/rupa/mancing/`.
