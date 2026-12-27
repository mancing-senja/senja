# Buku Kartu: Kenangan Tangkapan yang Tersimpan

**Status:** dirakit di branch `feat/buku-kartu` (Dika, 27 Des 2026), basis
`main@0de6c58` + `0cc40ee`. Melanjutkan lapisan **Kartu Hidup** dari Mancing
Hidup (PR #68).

## Kenapa ini ada

Kartu Hidup memberi setiap tangkapan satu julukan pendek dari kejadian nyata:
`Tepat Riak`, `Si Penasaran`, `Kawan Hujan`, `Si Paling Gede`, dan seterusnya.
Tapi kartu itu cuma tampil beberapa detik lalu hilang. Setelah 30 tangkapan,
tidak ada lagi yang bisa dikenang dari "Wader 12 cm yang kena tepat riak saat
gerimis di Dermaga Tua".

Buku Kartu menyimpan **satu kartu terbaik per spesies** di browser, lalu
menampilkannya di jurnal saat pemain membuka detail ikan. Tujuannya sederhana:
memberi alasan kecil untuk tersenyum saat membolak-balik jurnal, tanpa
menambah target, streak, mata uang, atau tekanan saat memancing.

## Yang dicatat

Setiap kartu menyimpan:

| Field | Isi |
|---|---|
| `epithet` | Julukan Kartu Hidup, maksimal 15 karakter |
| `cm` | Ukuran ikan dalam cm |
| `gradeTier` | Tingkat grade 0 sampai 5 (label dan warna di `grade.ts`) |
| `quality` | Kualitas landing: `kasar`, `rapi`, atau `mulus` |
| `where` | Id perairan dari `Catch.where`, ditampilkan lewat `fisheryLabel` |
| `phase` | `pagi`, `siang`, `senja`, atau `malam` saat ikan didaratkan |
| `rain` | Nilai hujan 0 sampai 1 saat itu; ditampilkan sebagai `cerah`, `gerimis`, atau `hujan` |
| `season` | Label musim saat itu, misalnya `Semi` |
| `day` | Penghitung hari saat itu |
| `savedAt` | Stempel waktu lokal untuk urutan dan debug |

Data disimpan di localStorage `senja.kartu.v1` dengan bentuk
`{"v":1,"cards":{...}}`. Kuncinya terpisah dari `senja.farm.v1` dan profil
server, jadi save lama tidak perlu migrasi dan room online tidak perlu tahu
apa-apa.

## Aturan "terbaik"

Kartu pengganti dipilih dengan urutan yang gampang dijelaskan:

1. **Grade lebih tinggi** menang (Mitos mengalahkan Legendaris, dan seterusnya).
2. Kalau grade sama, **ikan lebih panjang** menang.
3. Kalau ukuran sama, **landing lebih mulus** menang (`mulus` > `rapi` > `kasar`).
4. Kalau semuanya sama, **kartu lama dipertahankan**. Buku tidak berubah-ubah
   hanya karena tangkapan kembar, dan julukan pertama tetap jadi kenangan.

Julukan tidak ikut menentukan peringkat. Ini disengaja: pemain tidak perlu
mengejar frasa tertentu atau membaca tabel tersembunyi. Semua julukan tetap
terlihat di kartu saat menangkap; yang disimpan hanyalah yang terbaik menurut
tiga ukuran di atas.

## Tampilan di jurnal

Di lembar detail ikan (`J`, pilih ikan, `E`), kalau spesies itu punya kartu
tersimpan dan lebar layar cukup, panel menambah kolom ketiga di kanan berjudul
`BUKU KARTU`:

```
BUKU KARTU
Si Penasaran
42 cm, mulus
Langka
Dermaga Neon
senja, gerimis
hari 12, Gugur
```

- Dua kolom lama (ikan, catatan, grade, spesifikasi, waktu gigit) tidak
  berubah posisi atau isinya. Panel hanya melebar dari 224 px menjadi maksimal
  304 px, dan tetap selebar 224 px kalau layar terlalu sempit.
- Di layar HP, panel memakai tinggi yang sama seperti sebelumnya dan kolom
  kartu ikut mengecil; julukan dan nama perairan dibungkus ke dua baris bila
  perlu.
- Spesies yang sudah tertangkap sebelum fitur ini ada tetapi belum punya kartu
  tetap menampilkan lembar detail lama. Kartu pertama akan tersimpan pada
  tangkapan berikutnya, tanpa pesan error dan tanpa reset jurnal.

## Batas dan jaminan

- **Tidak mengubah aturan mancing.** Tidak ada perubahan pada peluang ikan,
  grade, harga, hadiah, waktu tunggu, input, audio, tekstur, atau ekonomi.
  `fishing.ts` tidak disentuh sama sekali di branch ini.
- **Tidak menyentuh server atau Supabase.** Tidak ada field baru di protokol,
  tidak ada panggilan jaringan. Produksi tetap tanpa tulisan Supabase dari
  branch ini.
- **Murni kenangan.** Tidak ada koin, EXP, papan peringkat, hadiah, streak,
  atau hukuman karena tidak punya kartu. Buku ini hanya bisa dibaca di jurnal.
- **Tahan data rusak.** Semua yang dibaca dari localStorage dibersihkan:
  JSON rusak, versi salah, field hilang, angka `NaN`/di luar batas, teks
  panjang, id aneh, dan kunci `__proto__`/`constructor` diabaikan atau
  dipotong. Kalau storage penuh atau diblokir, kartu tetap tercatat di memori
  selama sesi dan tangkapan tidak pernah gagal.
- **Lokal per browser.** Kartu tersimpan lintas room dan reload di browser
  yang sama, tetapi belum ikut pindah perangkat lewat profil server. Ini
  sesuai ruang lingkup P1 awal; sinkronisasi lintas perangkat butuh perubahan
  protokol dan persetujuan Arka/Pixel.
- **Tangkapan debug ikut tercatat.** `__catch` memakai `handleCatch` yang
  sama dengan tangkapan nyata, jadi alat QA bisa menyiapkan kartu tanpa
  memancing dari awal. Ini hanya berlaku di hook debug yang sudah ada.

## Berkas yang disentuh

| Berkas | Isi |
|---|---|
| `src/client/world/card-book.ts` (baru) | Model kartu, sanitizer, pemilihan terbaik, simpan-muat localStorage, label cuaca/tempat |
| `src/client/main.ts` | Membuat `CardBook`, mencatat di `handleCatch`, meneruskan ke `HudCtx` |
| `src/client/game/ui.ts` | Kolom `BUKU KARTU` di lembar detail ikan; `HudCtx.cardBook?` |
| `tools/card-book-check.ts` (baru) | 9 cek Node: simpan-muat, peringkat, sanitasi, storage rusak/diblokir |
| `package.json` (CI belum) | Skrip `check:cardbook` |
| `docs/ARCHITECTURE.md`, `docs/BUKU-KARTU.md`, `CHANGELOG.md` | Dokumentasi |

## Cara cek ulang

```bash
cd /var/lib/openbot/OpenBot/Shared/studio-pixel/senja-kerja/wt-dika
export PATH=/tmp/opencode/node/bin:$PATH
npm run typecheck
npm run check:cardbook      # 9 cek murni
npm run check:mancing       # 6 cek Mancing Hidup
npm run check:world         # 62 cek dunia
npm run check:gameplay      # 9 cek gameplay
npm run fight               # all good
npm run build
```

Bukti browser Playwright, log, dan screenshot ada di
`senja-kerja/bukti/dika/mancing/` (di luar repo, folder bukti tim).

## Catatan integrasi untuk Pixel

- Basis branch: `main` `0de6c58` (sudah termasuk suara dan visual Mancing
  Hidup), lalu merge `main` `0cc40ee` (AGENTS/STATUS-RILIS).
- Konflik yang mungkin: Rupa sedang mengubah `fishing.ts` dan HUD mancing di
  branch `feat/mancing-ux-rupa`; branch ini tidak menyentuh `fishing.ts`,
  `touch.ts`, `index.html`, `audio.ts`, atau `render/`. Di `ui.ts` perubahan
  hanya di sekitar `HudCtx` dan `drawInspect` (kolom ketiga). Kalau Rupa
  memindahkan HUD mancing keluar dari `ui.ts`, pertahankan `cardBook` di
  `HudCtx` dan panggilan kolom `BUKU KARTU` di `drawInspect`.
- `main.ts` menambah 3 bagian kecil: import `CardBook`, satu pemanggilan
  `cardBook.record` di `handleCatch`, dan `cardBook` di objek `ui.draw`.
- `package.json` hanya menambah skrip `check:cardbook`. Langkah CI belum
  ikut di branch ini karena token push tim tidak punya izin mengubah berkas
  workflow GitHub; Pixel bisa menambahkan langkah `npm run check:cardbook`
  di `.github/workflows/ci.yml` saat merakit.
