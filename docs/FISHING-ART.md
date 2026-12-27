# Seni dan Animasi Mancing: Air yang Hidup

Kontribusi visual Palet untuk tugas "mancing lebih fun tapi rileks", di atas
Mancing Hidup yang sudah masuk ke `main` lewat PR #68 (`fc787ce`). Semua
sprite digambar kode saat boot dari palet 112 warna Neo-Cozy Afterglow; tidak
ada file gambar runtime baru, tidak ada dependency baru.

Basis kode: `main` `cb8b71e` (Neo-Cozy Afterglow), di-rebase ke `main`
`fc787ce` (Mancing Hidup: Tepat Riak, Goda Ikan, Kartu Hidup). Rujukan desain:
paket Gagas `desain/mancing-hidup/` (P0 Tepat Riak, Goda Ikan, Kartu Hidup; P1
empat rasa riak dan pose kartu).

**Batas:** tidak ada perubahan aturan, angka peluang, input, teks yang sudah
ada, collision, peta, audio, server, atau dependency. Semua fungsi di
`render/fishing-life.ts` hanya menggambar. Snapshot `fxView()` di
`game/fishing.ts` cuma membaca field yang sudah dipakai renderer.

## 1. Prinsip

- **Air yang hidup, bukan bar progres.** Saat menunggu, yang bergerak di layar
  adalah kolamnya: riak pelan, gelembung, bayangan ikan lewat, kilau, dan
  capung (siang) atau kunang-kunang (malam). Semuanya lambat dan tidak pernah
  menjadi petunjuk gigitan.
- **Irama visual mengikuti keadaan.** Di `wait` dunia bernapas; saat `nibble`
  dan `omen` kesibukan di sekitar pelampung berhenti sejenak supaya riak kecil
  dan hati Goda langsung terbaca. Di `bite` riak pecah dan percikan muncul; di
  `reel` riak mengikuti tarikan.
- **Momen emas terasa emas.** Tepat Riak memakai riak emas berkilau di titik
  air yang sama dengan pita di bar bidik; balasan Goda membuat air memerah
  emas sesaat dan hati emas melompat di atas pelampung.
- **Bentuk dulu, warna belakangan.** Tiap rasa riak punya siluet berbeda
  (cincin ganda tipis, tunggal, ganda tebal, bintang), jadi tetap terbaca tanpa
  warna. Warna hanya memperkuat.

## 2. Berkas yang disentuh

| Berkas | Isi |
| --- | --- |
| `src/client/art/fishing.ts` (baru) | Generator `makeFishingRipple(kind, frame)` untuk 6 rasa riak × 4 frame, dan `makeHeartPip(fill, gold?)` 9×8 untuk 0 kosong / 1 separuh / 2 penuh (plus versi emas). |
| `src/client/art/atlas.ts` | Registrasi frame `ripple_{small,calm,big,gold,kilau,burst}0..3`, `heart0..2`, dan `heart_gold`. |
| `src/client/art/props.ts` | `makeBobber()` baru 8×10: pelampung glossy merah dengan pita putih dan highlight, menggantikan titik 5×6. |
| `src/client/render/fishing-life.ts` (baru) | Semua gambar baru: ambient kolam, cue depan, bar bidik kaca, riak emas, heart pip, medali dan ornamen kartu tangkapan. |
| `src/client/game/fishing.ts` | Hanya wiring gambar: `night`, snapshot `fxView()`, ambient/cue di `drawWorld`, penanda Tepat Riak dan Goda memakai helper baru, offset pelampung, `drawAimBar` dengan pita emas, HUD digeser naik, pil hati Goda, `drawCard` memakai ornamen kartu; logika Mancing Hidup dari `main` tidak diubah. |
| `src/client/game/player.ts` | `drawFishingLine` di-restyle: joran bayangan + kayu + highlight, tali dengan warna mengikuti tension, bead cahaya berjalan. `handPos` tidak diubah. |
| `src/client/main.ts` | Satu baris: `fishing.night = L.night;` di loop update. |

Tidak ada perubahan di `src/shared`, `src/server`, `world/`, `engine/`, teks
UI, atau audio. Logika `tools/mancing-check.ts` dan konstanta Mancing Hidup
tidak disentuh.

## 3. Sprite riak, hati, dan pelampung

Semua frame riak adalah cincin 1 px berlubang dengan busur yang mulai pecah di
frame 2 dan 3, supaya terasa seperti air yang meregang, bukan tombol UI.

| Rasa (`RippleKind`) | Ukuran | Tampilan | Dipakai untuk |
| --- | --- | --- | --- |
| `small` | 18×9 | Cincin ganda tipis lemon | Napas kedua saat `nibble` (di luar jendela Goda); siap untuk P1 Riak Kecil |
| `calm` | 28×14 | Cincin aqua tunggal pelan | Napas `wait`, riak pendaratan, `omen`; siap untuk P1 Riak Tenang |
| `big` | 34×16 | Cincin emas tebal ganda + serpihan | Siap untuk P1 Riak Besar |
| `kilau` | 30×14 | Busur pelangi pastel + salib bintang | Siap untuk P1 Riak Kilau; bintang adalah petunjuk bentuk, bukan cuma warna |
| `gold` | 30×14 | Cincin lemon/emas + kilau empat titik | Tepat Riak: penanda titik air saat membidik dan riak balasan Goda |
| `burst` | 38×18 | Cincin ganda ice white + cipratan | Dampak `bite`, pendaratan, `reel`, dan ikan menyelam |

`heart0/1/2` adalah hati 7×6 dengan outline `InkDeep` di kanvas 9×8: kosong
(`Plum` + tepi `PinkGlow`), separuh (sisi kiri `HotPink`/`Petal`), dan penuh
(`HotPink`/`Sakura`/`RedNeon` dengan kilat `Cream`). `heart_gold` adalah hati
penuh versi emas (`Lemon`/`GoldLt`/`SunGlow`/`Amber` dengan kilat `White`).
Jarak antarpip 10 px (`HEART_PIP_STEP`).

Di main sekarang: pil Goda memakai `heart0` untuk pip kosong, `heart2` untuk
pip terisi, dan `heart_gold` saat seluruh balasan terkumpul. Di dunia, jendela
balasan Goda memakai `heart_gold` yang melompat dan kilau balasan memakai
`heart2` yang memudar. `heart1` (separuh) tetap tersedia untuk kebutuhan lain.

Pelampung baru 8×10 memakai `RedNeon`, `Coral`, `Cream`/`Mist`, `Red`,
`PinkGlow`/`Petal`, dan `White`, dengan outline `InkDeep`. Offset gambar di
`drawWorld` digeser (`by + 6`, menyelam `by + 8`, tetap dikurangi `dip` saat
manggut) supaya waterline-nya sama dengan pelampung lama.

## 4. Ambient dan cue di dunia

`drawFishingAmbient()` dipanggil paling awal di `drawWorld`, jadi semua efek
berada di bawah pelampung; `drawFishingCues()` dipanggil paling akhir untuk
percikan yang menutupi pelampung.

- **`wait`:** napas riak `calm` tumpang tindih tiap 2,6 dtk, riak pendaratan
  `calm` + `burst` selama 1,15 dtk pertama, tiga gelembung naik pelan, sampai
  dua bayangan ikan berenang lintas 70 px di bawah permukaan, tiga kilau air,
  dan capung (siang) atau tiga kunang-kunang (malam). Hujan (`rain >= 0,5`)
  membuat capung minggat. Warna aksen mengikuti distrik (neon `IceCyan`,
  rimbun `AcidMint`, benteng `StonePale`, lainnya `Aqua`).
- **`aim`:** titik Tepat Riak di air digambar `drawSweetRipple(..., 'gold')`:
  glow, dua frame riak emas yang berdenyut, dan empat kilau.
- **`nibble`:** ambient sekitar didiamkan. Di luar jendela Goda hanya riak
  `calm` dan `small` yang saling menyusul. Saat `godaArmed`, riak kecil
  digantikan riak emas `gold` dan hati emas melompat di atas pelampung; saat
  `godaFlash` hati pink memudar. Titik `·` untuk gigitan kecil tetap ada.
- **`omen`:** satu riak `calm` pelan yang hampir hilang, air terasa menahan
  napas.
- **`bite`:** riak `burst` berulang tiap 0,55 dtk plus tujuh percikan di depan
  pelampung.
- **`reel`:** riak `burst` mengikuti tarikan; bila ikan menyelam, ada riak
  tambahan dan dua percikan saat reserve burst.
- **`cast`:** tiga titik air terlempar dari pelampung yang melayang.
- **`idle` / `card`:** tidak ada ambient; kolam kembali tenang.

## 5. HUD: bar bidik, riak emas, heart pip

### Bar bidik

`drawAimBar(d, cx, y, power, band?)` menggantikan blok bar lama (lebar 88,
tinggi 8, kaca gelap, isi tangerine → amber → lemon, marker putih dengan halo
emas, chip prompt gelap). Di main, `drawHud` memanggilnya dengan pita dari
`this.sweetActive` dan `sweetBand(this.sweetPower)`:

```ts
const band = this.sweetActive ? sweetBand(this.sweetPower) : null;
drawAimBar(d, cx, view.h - 44, this.power,
  band ? { center: this.sweetPower, tol: SWEET_POWER_TOL } : undefined);
```

Bila `|power - center| <= tol`, pita emas digambar di track, isi dan marker
berubah lemon/emas, dan prompt berganti menjadi `lepas sekarang!`; di luar
pita prompt menjadi `lepas di pita emas`. Teks dan angka pita sama persis
dengan Mancing Hidup; helper ini hanya menggambar. Keputusan lempar tetap
milik pemain dan aturan.

### Posisi vertikal HUD

Semua teks HUD bawah digeser naik supaya tidak menabrak baris kontrol
(`wasd jalan ...`) dan pil room di kanvas 320×180:

| Keadaan | Elemen | Posisi lama | Posisi baru |
| --- | --- | --- | --- |
| `aim` | bar daya | `view.h - 34` | `view.h - 44` |
| `wait` | `...` / lokasi / daftar info | `-30` / `-20` / `-40` | `-44` / `-34` / `-54` |
| `nibble` | teks / prompt / pil hati | `-40` / `-29` / `-20` | `-57` / `-46` / `-37` |
| `omen` | pesan / `jangan tarik dulu` | `-34` / `-22` | `-44` / `-34` |
| `bite` | `TARIK!` | `-34` | `-44` |
| `reel` | bar tension | `-32` | `-48` |
| `miss` | pesan lepas | `-34` | `-44` |

Baris umpan (`umpan · petunjuk`) di `wait` yang dulu menempel di
`view.h - 10` kini ikut daftar info di `view.h - 54` ke atas.

### Heart pip Goda

Pil hati Goda memakai sprite `heart0/2` dan `heart_gold` dengan
`HEART_PIP_STEP = 10`; lebarnya mengikuti `maxReplies` (`nibbleNeed - 1`),
tinggi 12 px, di `view.h - 37`. Isi pil tetap sama dengan aturan: satu pip per
balasan, emas saat penuh.

```ts
drawHeartPip(d, x, y, 0 | 1 | 2, alpha, gold?);
```

Untuk P1 atau efek lain, `drawSweetRipple(d, x, y, time, kind, alpha)` sudah
menerima semua `RippleKind`: `small`, `calm`, `big`, `kilau`, `gold`, `burst`.
Aturan P1 (bobot, `waitMul`, bias ikan) belum ada di main, jadi `big` dan
`kilau` untuk sekarang hanya hidup di atlas dan lembar sprite.

## 6. Kartu tangkapan

Kartu Mancing Hidup di main berukuran 152×74 dengan julukan wajib untuk tiap
tangkapan (tetap opsional untuk data lama). `drawCatchCardBack()` dan
`drawCatchCardFront()` membungkus isi kartu yang sudah ada tanpa mengubah
ukuran, ray, glow, ikan, atau teks:

- **Medali kolam:** glow aksen, dua elips tipis `pondArc` di bawah ikan, satu
  riak yang melebar pelan, dan dua kilau di tepi air. Digambar sebagai busur
  1 px di ruang HUD, bukan sprite atlas yang diperbesar.
- **Lambang pose per gaya ikan:** `lincah`/`lari` dapat garis kecepatan,
  `menyelam`/`mengendap` gelembung naik, `menggetar` goyangan pink, gaya
  tenang dapat dua mote. Murni hiasan dari `styleFor()` yang sudah ada; tidak
  ada data baru.
- **Bingkai:** bevel tipis, pembatas kolom, permata sudut, dan sapuan ombak
  kecil di tepi bawah.
- **Pita julukan:** pita `Plum` beraksen `HotPink`/`RedNeon` dengan bintang
  lemon di kiri dan teks `Lemon` di `x + 64, y + 15`. Semua 57 frasa julukan
  Mancing Hidup (maksimum 15 karakter, terlebar 74 px) muat di pita tanpa
  terpotong. Baris lain tetap di posisi main: nama `y+7`, grade `y+29`, cm
  `y+40`, koin `y+51`, kualitas `y+62`.
- **Petunjuk bawah kartu:** `spasi` (atau `ketuk LANJUT` di HP) kini di dalam
  pil gelap di bawah kartu supaya tidak hilang di atas papan dermaga yang
  terang.

## 7. Catatan integrasi dengan Mancing Hidup

Mancing Hidup (PR #68) sudah ada di `main`; cabang ini di-rebase di atasnya.
Yang dipertahankan dari main: semua aturan dan angka (`SWEET_POWER_TOL = 0.16`,
`sweetPowerFor`, `sweetBand`, `godaBonusFor`, `epithetFor`), field debug
`fishing.reel`, `__fish()`, `tools/mancing-check.ts`, ukuran kartu 152×74, dan
teks permainan. Yang diganti hanya gambarannya:

| Sebelum (main `fc787ce`) | Sesudah (cabang ini) |
| --- | --- |
| Bar bidik 72×6 datar dan blok pita emas inline di `drawHud`. | `drawAimBar` kaca 88×8 dengan pita, marker, dan chip prompt. |
| Penanda Tepat Riak: `glow32` + dua `ripple` lama ber-tint. | `drawSweetRipple(..., 'gold')` dengan riak emas dan kilau. |
| Hati Goda di dunia berupa glyph `'♥'`; pil HUD 5×5 digambar rect. | Sprite `heart_gold`/`heart2` di dunia; sprite `heart0`/`heart2`/`heart_gold` di pil HUD. |
| Kartu: panel polos, medali tanpa kolam, teks julukan bergaris bawah. | Medali kolam, lambang pose, pita julukan, sapuan ombak, pil petunjuk. |
| Pelampung 5×6, tali satu warna, teks HUD bawah menempel baris kontrol. | Pelampung 8×10 glossy, tali berwarna sesuai tension, HUD naik. |

Untuk P1 nanti (Riak Kecil/Tenang/Besar/Kilau): peta `kind` riak ke
`drawSweetRipple` di titik `sweetX, sweetY` saat `aim` dan di `wait`, lalu
biarkan pemanggil yang memilih `kind` dari hasil lemparan. Tidak perlu
menambah sprite baru.

## 8. Bukti dan pemeriksaan

Screenshot sebelum/sesudah ada di `senja-kerja/bukti/palet/mancing/`:
`sebelum/` dari `main` `fc787ce` (Mancing Hidup dengan tampilan lama),
`sesudah/` dari cabang ini (Mancing Hidup dengan visual baru), 1280×720,
waktu dunia 0,45.

- `lembar-sebelum-sesudah.png`: bidik di dalam pita emas, mendarat, menunggu,
  manggut, manggut saat jendela Goda terbuka, TARIK, tarik, kartu.
- `lembar-sprite-riak-hati.png`: semua frame riak (6 rasa × 4), heart pip
  (termasuk emas), dan pelampung baru.
- `zoom-*.png`: potongan 2× di sekitar pelampung, Goda, dan kartu.
- `CATATAN.md`: rincian tiap berkas, hasil pemeriksaan, dan status GitHub.
