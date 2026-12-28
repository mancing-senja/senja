# Napas Ikan: Tarikan Reel yang Lebih Lega dan Terbaca

Lapisan P1 dari paket desain [Mancing Hidup](../desain/mancing-hidup/README.md)
bagian 4, dirakit di atas `main` setelah Tepat Riak, Goda Ikan, dan Kartu Hidup.
Tujuannya menjaga tarikan reel tetap seru tanpa bikin tangan pegal: pemain yang
mengikuti irama pompa dapat jeda bernapas, grade atas tidak lagi membutakan
zona terlalu lama, dan serangan ikan selalu diberi isyarat lebih dulu.

Tidak ada tombol baru, bar baru, mata uang, perubahan hadiah, peluang spesies,
harga, atau kondisi alat. Pemain yang tidak pernah memompa joran tetap bisa
memancing dengan aturan yang sama.

## Empat aturan

| Bagian | Angka | Yang terjadi |
| --- | --- | --- |
| Lantai zona | `MIN_ZONE = 0,13` (sebelumnya 0,12) | Zona tahan tidak pernah lebih sempit dari 13% setengah lebar bar, termasuk di grade Mitos. |
| Napas setelah pompa | `BREATH_WINDOW = 0,7` dtk, `BREATH_ZONE_MUL = 1,15` | Lepas `Spasi` setelah `pumpCharge >= 0,28` membuka zona 15% lebih lebar selama 0,7 dtk. Hanya zona yang melebar; `gain` dan `drain` tidak berubah. |
| Kilau grade atas | `VEIL_MAX = 0,55` dtk, `VEIL_GAP = 2,6` dtk | Legendaris dan Mitos masih bisa menyembunyikan zona, tapi cuma berkedip maksimal 0,55 dtk lalu terlihat lagi minimal 2 detik. Kilau batal kalau surge atau pemulihannya mulai, jadi kesulitan tidak menumpuk. |
| Isyarat serangan | `ATTACK_WARN = 0,55` dtk | Sebelum ikan lari, melompat, menyelam, berguling, menggeleng, atau melawan tekanan, muncul riak aqua berdenyut, tanda `!` di atas pelampung, nada pendek lembut, dan teks di HUD 0,55 dtk lebih awal. |

### Isyarat lari dan serangan gaya ikan

Tiap gaya ikan punya satu beat lari yang dulu langsung menyerang. Sekarang beat
yang sama diumumkan 0,55 dtk lebih awal, lalu tetap mendarat seperti biasa:

| Gaya | Teks isyarat | Beat setelah isyarat |
| --- | --- | --- |
| `lari` | `ikan siap lari — biarkan drag kerja` | `first run` / `second run` durasi 1,8 dtk lalu 1,5 dtk |
| `lincah` | `ikan siap lompat — turunkan tekanan` | lompat 1,15 dtk |
| `menyelam` | `ikan siap menyelam — jangan sampai slack` | dive 1,7 dtk |
| `menggetar` | `ikan siap menggeleng — jangan tahan keras` | headshake 1,25 dtk |
| `mengendap` | `ikan siap berguling — jangan paksa` | roll 1,25 dtk |
| `tenang` (dan lainnya) | `ikan siap lari — biarkan drag kerja` | lari 1,2 dtk |

Selama isyarat, pemain bisa menurunkan tekanan seperti biasa. Beat lari tetap
datang sesuai antrean; yang berubah hanya waktu bacanya. Ikan tidak bisa
dendaratkan di tengah isyarat atau di tengah beat yang sedang antre.

### Counter tekanan keras bisa dihindari

Counter `ikan gelisah` dari tekanan tinggi (`tension > 0,82` selama 1,25 dtk)
juga diberi isyarat 0,55 dtk: `ikan gelisah — turunkan joran`. Kalau pemain
tetap menahan keras sampai isyarat habis, counter 0,9 dtk tetap kena dan
momentum turun 0,20 seperti sebelumnya. Kalau pemain melunakkan joran sehingga
tekanan turun ke 0,82 atau bawah saat isyarat habis, counter batal, `pressureT`
direset, dan ada jeda 1,6 dtk sebelum tekanan keras bisa memicu isyarat lagi.

## Yang dilihat dan didengar pemain

- **Di bar:** zona tahan digambar dari lebar yang benar-benar dipakai aturan
  (`fight.zone`), bukan hitungan terpisah. Saat Napas Ikan aktif, zona dikelilingi
  bingkai aqua berdenyut dan baris bawah menampilkan `napas ikan — zona melebar`.
  Angka zona di `window.__fish().reel.zone` dan di layar sekarang selalu sama.
- **Di air:** saat isyarat serangan aktif, pelampung dikelilingi riak aqua
  berdenyut (`drawSweetRipple` jenis `burst`) plus tanda `!` kuning di atasnya.
- **Di telinga:** satu nada pendek 310 Hz pelan saat isyarat mulai. Serangan
  yang benar-benar mendarat tetap memakai suara larinya sendiri dari Lagu Danau.
- **Teks HUD:** baris peringatan memakai warna amber, atau merah saat senar
  mentok atau beban berat. Tulisan `senar lepas!` pindah ke baris judul di atas
  bar supaya tidak lagi menumpuk dengan baris peringatan saat tension mentok.
- **Tanpa hukuman baru:** melewatkan Napas Ikan hanya berarti zona kembali ke
  lebar normal. Tidak ada pesan gagal, alat rusak, atau hadiah yang dibatalkan.

## Angka yang dipakai

Semua konstanta diekspor dari `src/client/game/fight.ts`:

| Konstanta | Nilai | Dipakai oleh |
| --- | --- | --- |
| `MIN_ZONE` | 0,13 | `zoneWidthFor`, `applyGrade`, cek `fight` |
| `BREATH_WINDOW` | 0,7 dtk | `fishing.ts` saat pump dilepas |
| `BREATH_ZONE_MUL` | 1,15 | `zoneWidthFor` dan `applyGrade` |
| `VEIL_MAX` | 0,55 dtk | `applyGrade` |
| `VEIL_GAP` | 2,6 dtk | `applyGrade` |
| `ATTACK_WARN` | 0,55 dtk | `fishing.ts`, antrean beat lari dan counter |

Urutan hitung lebar zona di `zoneWidthFor(baseZone, tier, opts)`:

1. Kalikan lebar dasar gaya dengan `(1 - tier * 0,075)`, lalu `0,96` bila surge
   `gradePulse` sedang aktif.
2. Ambil nilai terbesar dengan `MIN_ZONE` (0,13).
3. Bila `breath` aktif, kalikan `BREATH_ZONE_MUL` (1,15). Lantai diterapkan lebih
   dulu supaya napas tetap terasa di grade paling sempit.

## Yang ikut dirapikan

- **Lebar zona di HUD dan debug dibetulkan.** Sebelumnya HUD memakai
  `style.zone - tier * 0,026` dan debug memakai `style.zone * (1 - tier * 0,075)`
  dengan lantai 0,12, sementara aturan memakai `applyGrade`. Sekarang
  `applyGrade` menulis `fight.zone`, dan HUD serta `reel.zone` membaca nilai itu.
- **Tabrakan teks saat tension mentok.** `senar lepas!` dan baris peringatan
  dulu sama-sama digambar di `y + 15`. `senar lepas!` sekarang menempati baris
  judul (`y - 11`, warna merah) dan baris bawah khusus untuk peringatan atau
  info ritme.
- **Pendaratan tidak mendahului isyarat.** Antrean beat lari dan isyarat counter
  menahan syarat `landingSafe` sampai selesai, jadi ikan tidak tiba-tiba masuk
  kartu di tengah peringatan.

## Berkas yang disentuh

- `src/client/game/fight.ts`: konstanta Napas Ikan, `zoneWidthFor`, field
  `zone`, `veilT`, `veilCooldown` di `FightState`, kilau terbatas waktu, dan
  parameter `breath` di `applyGrade`.
- `src/client/game/fishing.ts`: timer `breathT`, antrean `queuedEscape` dengan
  `escapeWarnT`, `counterWarnT`, `startEscapeBeat`, teks isyarat, riak `!` di
  dunia, HUD zona dan bingkai aqua, `senar lepas!` di baris judul, field baru di
  `window.__fish().reel` (`breath`, `escapeWarn`, `counterWarn`, `queuedEscape`,
  `telegraph`), dan reset timer di `resetGearStress`.
- `tools/fight-check.ts`: cek baru untuk konstanta, lantai zona semua gaya dan
  grade, breath +15% tanpa mengubah gain/drain, serta durasi dan jeda kilau
  Mitos/Legendaris.
- `docs/NAPAS-IKAN.md`, `docs/MANCING-HIDUP.md`, `README.md`, `CHANGELOG.md`.

Tidak ada perubahan pada `src/server`, protokol, Supabase, save, audio, atau
gambar runtime.

## Verifikasi

Semua dijalankan di worktree `senja-kerja/wt-bima`, branch `feat/napas-ikan`.
Log dan screenshot lokal ada di `senja-kerja/bukti/bima/napas-ikan/`.

| Cek | Hasil |
| --- | --- |
| `npm run typecheck` | lolos |
| `npm run build` | lolos, bundle `index-9xORp66W.js` |
| `npm run fight` | `all good`; semua cek Napas Ikan lolos. Zona tier 4/5 0,130, kilau 0,57 dtk (34 frame), 10 sampai 14 kilau per 40 dtk, jeda minimal 2,62 dtk |
| `npm run check:mancing` | 6 cek lama tetap lolos |
| `npm run check:mancing-audio`, `check:gameplay`, `check:water`, `check:world` | lolos semua |
| `SMOKE_PORT=4206 SENJA_PORT=8796 node scripts/smoke.mjs` | `Smoke test OK — 1281x720, 12803 props, 7 spots.` |
| Playwright desktop 1280x720, rAF dibekukan dan `__step` | breath 0,700 dtk (42 frame), zona 0,17 ke 0,1955 (x1,15), teks `napas ikan — zona melebar` muncul, lalu zona kembali 0,17; isyarat lari 34 frame (0,567 dtk) sebelum `first run` mendarat; counter yang ditahan tetap kena setelah 34 frame, yang dilunakkan batal dan ikan tetap di kail; Mitos zona 0,13, kilau 34 frame (0,567 dtk) |
| Playwright HP 844x390, dpr 2, sentuh | layer sentuh aktif; screenshot breath, isyarat counter, dan isyarat lari muat di antara tombol kiri dan kanan; 0 error halaman atau konsol |

Catatan metode: uji browser memakai tackle akhir (`senja.tackle` rod 4, line 2,
hook 2) supaya ikan gaya `lari` tidak memutus kail starter sebelum isyaratnya
selesai; yang diuji adalah aturan Napas Ikan, bukan kekuatan alat. Uji memakai
`window.__fight` dan `window.__step`, bukan lempar sungguhan. Belum ada playtest
manusia untuk mengukur apakah tarikan terasa lebih enak; angka di atas adalah
verifikasi aturan, bukan klaim rasa.

Screenshot lokal: `01-napas-zona-melebar.png`, `02-isyarat-lari.png`,
`03-isyarat-counter.png`, `04-mitos-kilau-singkat.png`, `05-hp-napas-zona.png`,
`06-hp-isyarat-counter.png`, `07-hp-isyarat-lari.png`.

## Untuk Pixel saat merakit

- Branch Rupa `feat/mancing-ux-rupa` juga menyentuh `drawHud` di `fishing.ts`.
  Saat konflik, pertahankan `const zone = this.fight.zone` dan bingkai aqua
  `breathing`; jangan kembalikan rumus lebar zona terpisah.
- Tidak perlu perubahan `fishing-audio.ts`: isyarat memakai `audio.blip` yang
  sudah ada, dan suara serangan tetap dipicu dari transisi `escape`/`counter`
  seperti sebelumnya.
- Kalau Tinta ingin frasa isyarat yang lain, kumpulkan di `telegraphHintFor`
  dan `COUNTER_TELEGRAPH` di `fishing.ts`; jangan ubah `ATTACK_WARN` tanpa
  ikut memperbarui `tools/fight-check.ts`.

## Sisa usulan P1/P2

- Tiga rasa riak (Kecil, Tenang, Besar, Kilau) dan variasi visual per distrik.
- Buku Kartu dan Kartu Terbaik di jurnal (sedang dikerjakan Dika di branch
  `feat/buku-kartu`).
- Mode Santai P2 (kecepatan ikan x0,85 dan zona x1,15) yang butuh keputusan
  produk dan pengaturan UI.
- Playtest manusia: bandingkan main sebelum dan sesudah Mancing Hidup plus
  Napas Ikan bareng 3 sampai 5 orang internal, terutama untuk grade Legendaris
  dan Mitos.
