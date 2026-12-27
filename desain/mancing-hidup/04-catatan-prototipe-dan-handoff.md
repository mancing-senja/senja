# Catatan Prototipe dan Serah Terima Mancing Hidup

**Status:** Review snapshot `[prototipe]` + usulan `[usulan]` · Gagas · 27 Des 2026
**Snapshot yang dibaca:** worktree `senja-kerja/wt-mancing-hidup`, branch `feat/mancing-hidup`, tanggal 27 Des 2026 (belum di-commit Pixel saat dibaca). File: `package.json` (+1), `src/client/game/fishing.ts` (+407/−56), `src/client/main.ts` (+12), `tools/mancing-check.ts` (baru, 4 pemeriksaan murni).
**Batas:** Gagas hanya membaca worktree Pixel, tidak menyunting kode atau worktree Pixel, dan tidak mengubah kode produksi.

## 1. Yang sudah kuat di prototipe

| Bagian | Yang dinilai bagus | Kenapa penting |
|---|---|---|
| **Prinsip opsional** | Tepat Riak hanya menambah bonus; melepas di luar pita tetap lempar biasa. Goda tidak bisa menggagalkan; tap di luar jendela hanya isyarat. | Menjaga janji "santai": pemain lelah tidak dipaksa ikut. |
| **Satu tombol** | Semua lapisan memakai `Spasi` / `LEMPAR`; tidak ada tombol baru atau bar HUD baru. | Tidak menambah beban kontrol di V2 yang sudah punya F/T/Y/R. |
| **Tepat Riak di dunia** | `prepareSweetSpot()` memilih titik air yang aman untuk seluruh lebar pita; riak emas digambar di air dan pita digambar di bar daya dari sumber yang sama. | Pemain melihat alasan di dunia, bukan angka tersembunyi. |
| **Goda yang lembut** | Aturan lama "tekan saat nibble = terlalu cepat" diganti balasan pelan; jendela 0,85 dtk; satu balasan per turun; kombo dibatasi. | Nibble berubah dari jebakan jadi permainan kecil. |
| **Aturan murni bisa diuji** | `sweetBand`, `godaBonusFor`, `epithetFor`, konstanta diekspor dan diuji di `tools/mancing-check.ts`. | Mudah dikunci dengan QA dan diubah tanpa merusak. |
| **Kartu aman untuk data lama** | `Catch.epithet?: string` opsional; kalau tidak ada, baris julukan dilewati; kartu diperbesar ke 152×74. | Tidak perlu migrasi server atau reset keranjang. |
| **Alat bantu QA** | `window.__fish()` kecil untuk membaca state, reel, koin, jumlah tangkapan per frame. | Playwright bisa mengikuti reel tanpa memanggil `__dbg()` yang berat. |
| **Nol unsur berisiko** | Tidak ada jaringan, AI, gacha, mata uang baru, atau perubahan harga. | Sesuai piagam dan batas desain. |

## 2. Perbaikan P0 yang disarankan

Urutan berdasarkan nilai dan risiko. Nomor 1–2 kecil di kode tetapi penting untuk rasa.

| # | Usulan | Alasan dan angka |
|---:|---|---|
| 1 | **Jepit pusat pita ke `[tol, 1−tol]`** di `prepareSweetSpot()` atau `sweetPower()`. | Sekarang kandidat jarak 34–90 px menghasilkan daya 0,114–0,914. Pita di dekat ujung menyusut karena `sweetBand` menjepit `lo`/`hi` ke 0–1: pada `tol 0,14`, lebar efektif 25,4% bar, bukan 28%; pada `tol 0,16` bisa 27,4%, bukan 32%. Jepit jarak ke `37,2–84,8 px` (untuk 0,16) agar semua pita selebar 32%. |
| 2 | **Naikkan `SWEET_POWER_TOL` dari 0,14 ke 0,16.** | Model: peluang masuk pita saat mencoba di HP naik dari 60,6% ke 83,3%; desktop 94,4% ke 99,3%; jendela 0,243 → 0,278 dtk. Pita tetap 32% bar, bukan otomatis. Bila Pixel ingin mempertahankan 0,14, tidak gagal, tetapi siap-siap HP terasa sempit. |
| 3 | **Label tombol HP mengikuti keadaan.** `t-cast` sekarang selalu `LEMPAR`; ubah jadi `LEMPAR` → `GODA` (sorot saat jendela buka) → `TARIK` → `TAHAN` → `LANJUT`. | Di HP, tombol `LEMPAR` yang tiba-tiba berarti "goda" membingungkan. Ini kerja Rupa/Pixel di `touch.ts`/`ui.ts`/`index.html` atau setara. Label tombol keyboard tetap `Spasi`; bantuan (`HELP_ROWS`, `TOUCH_HELP_ROWS`) ikut diperbarui. |
| 4 | **Teks "manggut" → "pelampung turun".** | "Manggut" khas Jawa dan mungkin tidak dipahami pemain luar Jawa. Usulan: `pelampung turun! tekan pelan buat goda`, `pelan... tunggu turun lagi`, `tunggu pelampung turun lagi`. Tinta boleh mempertahankan "manggut" sebagai ragam lokal; yang penting satu istilah konsisten. |
| 5 | **Rapikan kolam julukan.** Ganti duplikat `Murid Sabar` di salah satu kolam (disarankan `landing_mulus`), ganti `Anak Sungai` dengan frasa netral, dan (P1) tambah perairan + fase ke seed. | Duplikat membuat dua kondisi berbeda terasa sama; `Anak Sungai` aneh di Dermaga Neon/Kolam Rimbun Cahaya. Menambah `where` dan `phase` membuat julukan lebih terasa memori tempat. Semua frasa tetap ≤15 karakter (Tinta). |
| 6 | **Petunjuk bawah kartu untuk HP.** Teks `spasi` diganti `spasi / LEMPAR` atau `ketuk` saat `body.touch`. | Saat kartu muncul, pemain HP perlu tahu bisa tap tombol besar untuk menutup; kartu tetap tertutup sendiri setelah 5 dtk. |
| 7 | **Lempar pertama pemain baru.** Bila `player.caught === 0`: pusat pita di 0,42–0,58 dan `biteAt` dibatasi maksimal 4,5 dtk. | Memastikan 5 menit pertama langsung memperlihatkan Tepat Riak, Goda, dan Kartu Hidup, tanpa menambah langkah Panduan. Spesies dan grade tidak diubah. |
| 8 | **Catatan QA lama.** Perubahan prototipe menghapus `miss` "terlalu cepat..." saat nibble dan menaikkan minimum pelampung turun dari 1 ke 2. | Skrip `scripts/qa-audit.mjs` atau uji lain yang menunggu `miss` karena tekan saat nibble akan gagal; Vera perlu memperbarui ekspektasi. Jangan kembalikan hukuman hanya agar tes lama lolos. |
| 9 | **Kalibrasi bonus setelah playtest.** Mulai dengan angka prototipe (0,82 / +0,04). Bila median Tepat Riak > 80% atau penguji merasa wajib mengejar pita, ganti ke `waitMul 0,86`, `luck +0,02`. | Dampak atas turun dari 9,84% ke 6,71% koin per menit; tidak perlu mengubah hadiah lain. |

**Yang tidak perlu diubah di prototipe:** jendela Goda 0,85 dtk, batas kombo `need − 1`, besaran bonus `hookHold +0,10` / `progress +0,06` / `momentum +0,10`, prioritas kolam julukan, dan ukuran kartu 152×74.

## 3. Peta hook implementasi

| Berkas | Sudah ada di prototipe (snapshot) | Tindakan berikutnya (pemilik: Pixel/Bima kecuali disebut) |
|---|---|---|
| `src/client/game/fishing.ts` | Konstanta `SWEET_POWER_TOL`, `GODA_WINDOW`; `sweetBand`, `godaBonusFor`, `epithetFor`; `prepareSweetSpot`; state `aim`, `nibble`, `bite`, `reel`, `drawWorld`, `drawHud`, `drawCard`; field debug di `reel`; `Catch.epithet?`. | Terapkan perbaikan 1, 2, 5, 7; jaga semua angka tetap sama dengan `tabel/parameter-mancing-hidup.json`. |
| `src/client/main.ts` | `window.__fish()` (state, reel, coins, caught, posisi). | Dipakai Vera untuk uji Playwright; tidak perlu perubahan lain kecuali onboarding bila disetujui. |
| `tools/mancing-check.ts` | 4 pemeriksaan murni: batas bonus goda, pita Tepat Riak, panjang & isi julukan, determinisme julukan. | Tambah uji: pusat pita selalu di `[tol, 1-tol]`; semua frasa ≤15; duplikat lintas kolam = 0; nilai `GODA_WINDOW` sesuai; 0 em dash. |
| `package.json` | Skrip `check:mancing`. | Tidak ada; pastikan masuk CI bila Pixel setuju. |
| `src/client/engine/touch.ts`, `src/client/game/ui.ts`, `index.html` | Belum disentuh. | Rupa/Pixel: label `t-cast` dinamis, bantuan keyboard & HP, petunjuk kartu. |
| `src/client/game/audio.ts` | Belum ada suara khusus; prototipe memakai `blip()`. | Nada (opsional P0/P1): `sweetRipple()` dua nada lembut, `godaReply(combo)` plip naik, `godaFull()` akor pendek; semua sintesis lokal, tanpa file baru bila bisa. |
| `src/client/game/fight.ts` | Tidak disentuh. | Tidak perlu untuk P0. P1 "Napas Ikan" diuji terpisah lewat `npm run fight` dan Playwright. |
| `src/client/game/farm.ts` | Belum disentuh. `interface SavedCatch` dan pemetaan simpan/muat belum menyalin `epithet`. | Opsional P0/P1: tambah `epithet?: string` di `SavedCatch` dan dua pemetaannya bila julukan ingin ikut tersimpan di keranjang setelah muat ulang; tidak wajib untuk kartu P0. |
| Server, `src/shared/protocol.ts`, Supabase | Tidak disentuh. | Tidak perlu untuk P0. P1 `Buku Kartu` butuh diskusi Arka/Dika. |
| `docs/QA.md`, `scripts/qa-audit.mjs`, `docs/UI_UX.md` | Belum disesuaikan. | Vera/Rupa: perbarui ekspektasi nibble, tambah uji Mancing Hidup, catat label tombol baru. |

## 4. Pembagian tugas lintas peran

| Peran | Bagian yang cocok dikerjakan | Catatan |
|---|---|---|
| **Pixel / Bima** | Merakit P0 di atas prototipe; perbaikan 1, 2, 5 (seed P1), 7; menjaga P0 tanpa kode server. | Pixel pemilik `feat/mancing-hidup`; Bima bisa bantu `fishing.ts`/uji. |
| **Rupa** | Label `t-cast` dinamis, bantuan keyboard/HP, petunjuk kartu di HP, aksesibilitas (teks + bentuk, bukan warna saja), pastikan kartu 152×74 tidak menabrak HUD/tombol di 320×180. | Tidak perlu layout ulang besar. |
| **Tinta** | Memutuskan "manggut" vs "pelampung turun"; menyunting kolam julukan; frasa pengganti `Anak Sungai` dan duplikat `Murid Sabar`; pastikan semua ≤15 karakter, tanpa em dash, nada hangat dan lucu kering. | Frasa adalah teks pemain; Tinta pemilik akhir. |
| **Nada** | Suara lembut untuk Tepat Riak, balasan goda, Goda Penuh; jangan memakai bunyi error untuk tap di luar jendela. | Semua disintesis, offline, tidak menutup musik latar. |
| **Palet** | P0 sudah cukup dengan riak & glow yang ada. P1: bentuk riak Kecil/Tenang/Besar/Kilau dan pose kartu. | Jangan menahan P0 karena set P1. |
| **Vera** | Perbarui `qa-audit`, tambah uji Playwright Mancing Hidup (daftar di dokumen 03 bagian 7), cek HP emulasi, regresi penuh. | Catat perubahan ekspektasi nibble di `docs/QA.md`. |
| **Sari** | Tambah 4 butir kuesioner (hidup, santai, ingin lagi, merasa wajib), playtest internal 3–5 orang dulu; eksternal 6–8 pemain setelah izin pemilik. | Jangan tulis klaim publik sebelum data terkumpul. |
| **Arka / Dika** | Tidak ada pekerjaan P0. P1: desain simpan `Buku Kartu` bila disetujui. | P0 tidak menyentuh server/Supabase. |
| **Bumi / Rani** | Tidak ada pekerjaan P0. P1 opsional: catatan suasana air (riak lingkungan, lompatan ikan jauh) untuk Bumi; catat keputusan di log Rani. | Jangan memperbesar lingkup P0. |

## 5. Keputusan untuk Pixel/pemilik `[putusan]`

1. **Setujui P0** Tepat Riak + Goda Ikan + Kartu Hidup sebagai arah rasa mancing, dengan prototipe Pixel sebagai basis.
2. **Setujui `tol = 0,16` dan penjepitan pita** (atau putuskan tetap 0,14 dengan risiko HP lebih sempit).
3. **Putuskan istilah "manggut" vs "pelampung turun"** dan label tombol HP dinamis.
4. **Putuskan angka bonus P0:** mulai dengan prototipe (0,82 / +0,04; dampak atas 9,84%) atau langsung setelan Hemat (0,86 / +0,02; dampak atas 6,71%). Gagas menyarankan prototipe untuk putaran pertama, lalu kalibrasi.
5. **Putuskan kapan P1 dikerjakan:** tiga rasa riak, Kartu Terbaik di jurnal, Napas Ikan, Mode Santai. Rekomendasi: tunggu data playtest P0.

## 6. Yang belum beres

- Prototipe Pixel masih berjalan; angka `[prototipe]` di paket ini bisa berubah sebelum merge. Sebelum merge, cocokkan konstanta di `fishing.ts` dengan `tabel/parameter-mancing-hidup.json`.
- Belum ada Playwright end-to-end untuk Mancing Hidup di snapshot ini; `tools/mancing-check.ts` hanya 4 pemeriksaan murni.
- Playtest manusia belum ada; seluruh klaim "lebih hidup" dan "lebih santai" masih hipotesis desain.
- Keputusan pemilik soal playtest eksternal (KEP-S-011) masih ditunggu untuk uji 6–8 pemain.
- Model belum memvalidasi waktu tetap 13,85 dtk per tangkapan di build nyata.
