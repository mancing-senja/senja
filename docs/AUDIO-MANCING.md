# Suara Mancing Hidup — Lagu Danau

Lapisan suara untuk tiga momen Mancing Hidup: **Tepat Riak**, **Goda Ikan**, dan **Kartu Hidup**, plus garis reel yang bernyanyi pelan. Semua bunyi disintesis saat runtime lewat WebAudio, tanpa file audio, tanpa dependensi baru, tanpa internet. Aturan main, angka bonus, dan ekonomi tidak disentuh: modul ini hanya mendengarkan `fishing.state`, `fishing.reel`, `fishing.lastCatch`, dan `fishing.cardT` dari `main.ts`.

## 1. Prinsip

- **Additive, tidak menghukum.** Melewatkan pita emas, mengetuk terlalu awal, atau membiarkan jendela goda tutup tidak pernah memicu bunyi error. Semua konsekuensi negatif tetap di aturan lama; suara hanya menemani.
- **Satu keluarga nada.** Semua cue memakai C mayor pentatonis (C D E G A), kunci yang sama dengan keempat tema distrik dan jingle tangkapan. Di distrik mana pun suaranya tidak bertabrakan dengan akor yang sedang main.
- **Lembut tapi terbaca.** Puncak tiap cue kecil (di bawah 0,16 sebelum limiter); yang membedakan bukan volume, tetapi warna dan arah melodi: naik untuk berhasil, turun pelan untuk ikan lelah atau lepas.
- **Musik tidak ditutup.** Saat mancing, band distrik turun ke 76% (fokus), bukan dihentikan. Saat ikan menggigit, duck 2,2 dtk yang lama tetap bekerja di atas fokus itu.
- **Rework yang sudah ada tetap jalan.** `audio.blip()` dari `fishing.ts` tidak dihapus; pluck kalimba lama menjadi lapisan atas, lapisan baru memberi lantai air, pad, dan jawaban melodi.

## 2. Peta cue

| Momen | Pemicu (snapshot) | Bunyi | Karakter |
| --- | --- | --- | --- |
| Mulai angkat joran | `idle -> aim` | Noise air naik 700→2200 Hz + bel kaca E5 tipis | Seperti menyeret riak |
| Panduan riak | selama `aim`, `sweetActive` | Kuint terbuka G4+D5 yang menguat dan menajam saat penanda mendekati pusat pita; parsial G5 muncul hanya di dalam pita emas | Termometer air, bukan alarm |
| Masuk pita emas | tepi naik `inBand` | `sweetTick`: dua bel kaca C6+E6 sangat pelan, sekali per masuk | "Ting" kecil |
| Lempar di pita | `aim -> cast`, `sweetHit` | `sweetRipple`: arpeggio kaca C6-E6-G6-C7 + shimmer + tetes air | Kilau, bukan fanfare |
| Pelampung mendarat di riak | `cast -> wait`, sweet | `sweetLand`: G6→C7 + tetes | Konfirmasi halus |
| Pelampung turun | tepi naik `godaArmed` | `dip`: "tup" rendah (190→92 Hz), pad C3+G3, marimba panggilan G4-A4-C5-D5-E5 | Pertanyaan |
| Balasan goda | `godaCombo` naik | `reply`: tetes naik + marimba jawaban E5-G5-A5-C6 + bel oktaf | Jawaban, selalu lebih tinggi dari panggilan |
| Kombo goda penuh | `combo >= godaMax` | `full`: akor C add9 (C4 E4 G4 C5) ditahan 1 dtk + shimmer + marimba C6 | Pelukan hangat, bukan jackpot |
| Tap terlalu awal | `pressed` di `nibble`, tanpa balasan | `hush`: napas teredam 620→360 Hz + marimba G3 pendek | "Pelan..." |
| Jendela goda tutup | `godaArmed` turun tanpa balasan | `settle`: "tup" pelan + marimba C4 | Netral |
| Omen Mitos | `-> omen` | `omen`: bowl C2+G2+C3 dalam, shimmer naik 1,3 dtk, G5 lalu C6 | Danau menahan napas |
| Kail kena | `bite -> reel` | `hook`: whoosh line + kuint C4+G4; tambahan E5 bila goda penuh, G5 bila tepat riak | Konfirmasi |
| Reel (kontinu) | `state === 'reel'` | Garis bernyanyi C4+G4: makin dekat `tension` ke `target`, makin jernih dan kuat (0,012→0,042); melenceng tinggi menajamkan +55 sen, melenceng rendah memendekkan dan menambah detak pelan | Steming yang bisa disetir telinga |
| Klik reel | timer selama reel | Klik bandpass 3200 Hz pelan; tempo melambat per fase: fresh 1,0 → working 0,94 → tired 0,85 → spent 0,76 | Ikan terasa makin lelah |
| Tarikan ikan | `escape` berubah, `counter`, `reserve` | `surge`: cipratan 1500→520 Hz, desis rendah, thump 128→78 Hz; lompat/reserve dapat "bloop" | Kejutan air, bukan alarm |
| Fase lelah | `phase -> tired / spent` | `phase`: dua marimba turun (G4→E4, lalu E4→C4) + napas air | Ikan mengalah pelan-pelan |
| Lepas saat reel | `reel -> miss` | `audio.escape()` lama: tiga pluck turun + air | Kecewa ringan |
| Terlambat / lepas lain | `-> miss` bukan dari reel | `letGo`: marimba G4-E4-D4 + hush | Jatuh lembut |
| Kartu Hidup | `state === 'card'`, `cardT >= 0,46` (0,72 untuk langka: tier >= 2 atau nilai >= 40) | `coda`: motif pendek sesuai julukan (lihat bawah) | Coda setelah jingle |
| Fokus | `state !== 'idle'` | Musik distrik 76%; kembali 100% saat idle | Danau maju, band tetap main |

### Coda per julukan

| Jenis | Julukan | Motif |
| --- | --- | --- |
| `sweet` | Tepat Riak, Bintang Riak, Jago Lempar, Si Presisi | Kaca C6-E6-G6-C7 + shimmer |
| `goda` | Si Penasaran, Ahli Goda, Teman Curiga, Rajin Nyapa | Marimba E5-G5-A5-G5 + kaca C6 |
| `big` | Si Paling Gede, Raksasa Hati, Moyang Kolam, Raja Tepi | Marimba C3-G3-C4-G4 rendah + thump |
| `rain` | Kawan Hujan, Anak Gerimis, Si Bibir Basah | Kaca G5→C6 + tetes + shimmer |
| `legend` | Hadiah Senja, Tamu Langit, Legenda Pulang, Bintang Malam | Kaca C5-E5-G5-C6-E6 + shimmer |
| `small` | Si Mungil, Kecil Berani, Saku Danau, Anak Baru | Marimba G5→C6 + kaca C7 |
| `default` | 33 julukan lain (gaya tarik, kualitas, langka, dll.) | Marimba A4-C5-D5-E5 + kaca G5 |

Pemetaan ada di `codaKindFor()` (`fishing-audio.ts`); `tools/mancing-audio-check.ts` memastikan semua 57 julukan di `EPITHET_POOLS` mendapat coda yang cocok.

## 3. Palet dan mixing

- **Instrumen:** marimba (sine + parsial 2x/4x + ketukan stik), bel kaca (sine + parsial inharmonik 2,76x/5,4x), "tup" pelampung (sine 190→92 Hz + puff lowpass), "bloop" tetes (chirp naik), shimmer (noise bandpass dengan swell), pad segitiga lowpass.
- **Bus:** semua lewat `sfxBus` yang sudah ada (×0,90 × volume Efek) → master ×0,90 → limiter −13 dB. Panel volume `U`, tombol `M`, dan simpan `senja.audio.v1` berlaku otomatis. Musik lewat `musicBus`; fokus diatur di `Music.setFocus()` (0,76, smoothing 0,16 dtk), terpisah dari `duckFor()` (0,38).
- **Node kontinu:** dua voice (panduan riak 3 osilator + LFO; garis reel 2 osilator) dibuat sekali saat `Audio.start()` dan berjalan di gain 0,0001 saat tidak dipakai. Tidak ada node baru per frame.
- **Batas level:** gain satu cue terbesar ada di `omen` (0,11 pada C2) dan `full` (0,046 per nada); semua di bawah ambang limiter. Puncak terukur ada di `senja-kerja/bukti/nada/mancing/HASIL.md`.

## 4. Peta berkas

| Berkas | Isi |
| --- | --- |
| `src/client/game/fishing-audio.ts` (baru) | Konduktor murni `stepFishingAudio()`, pemetaan `codaKindFor()`, dan voice WebAudio `FishingAudio` |
| `src/client/game/audio.ts` | Memiliki `audio.fishing`, menempelkan voice di `start()`, `debugInfo().fishing`, `updateReel` lama dipindah ke sini |
| `src/client/game/music.ts` | `setFocus()` 76% dan `debugInfo().focus` |
| `src/client/main.ts` | Satu panggilan `audio.fishing.update(dt, fishing, input.pressed(' '))` setelah `fishing.update()`; pembacaan `prevFishing` lama dihapus |
| `tools/mancing-audio-check.ts` (baru) | 11 cek murni konduktor dan coda (`npm run check:mancing-audio`) |
| `scripts/audio-mancing-check.mjs` (baru) | Uji browser alur nyata dan isolasi bus efek |
| `docs/AUDIO-MANCING.md` | Dokumen ini |

`fishing.ts` tidak disentuh.

## 5. Cara cek

```bash
npm run typecheck
npm run check:mancing-audio
npm run check:mancing
npm run build
SENJA_PORT=8795 npx vite preview --port 4191 --strictPort &
node scripts/audio-mancing-check.mjs
node scripts/audio-check.mjs
```

- `npm run check:mancing-audio` menguji konduktor tanpa browser: fokus, panduan riak, tepi pita, ripple, dip/reply/full, hush, settle, omen, hook, fase, surge, escape/letGo, coda dan semua 57 julukan.
- `scripts/audio-mancing-check.mjs` menjalankan alur nyata di game (`__step` deterministik): angkat joran → pita emas → lepas → tunggu → tap awal → goda penuh → kail → reel → kartu → coda → fokus padam, lalu mengisolasi bus efek (musik dan alam 0) untuk membuktikan garis reel dan coda benar-benar terdengar. Log terakhir ada di `senja-kerja/bukti/nada/mancing/`.
- `scripts/audio-check.mjs` yang lama tetap harus lolos untuk regresi musik, ambience, bus, distrik, malam, dan panel volume.

Hasil ukur terakhir (`feat/audio-mancing`, Chromium headless, 27 Des 2026):

| Cek | Hasil |
| --- | --- |
| `npm run check:mancing-audio` | 11/11 lulus |
| `node scripts/audio-mancing-check.mjs` | 21/21 lulus, exit 0 |
| Fokus mancing: musik 76% + line voice | avg RMS 0,0248; max RMS 0,0304; peak 0,1022 |
| Bus efek saja: line voice + klik reel | avg RMS 0,0089; peak 0,0193 |
| Bus efek saja: coda kartu langka (`legend:rare`) | avg RMS 0,0509; peak 0,1751 |
| Alur nyata dari dermaga | aim closeness 0,94; `sweetTick` 1; `sweetRipple` + `sweetLand`; `hush` tanpa miss; goda penuh 2 balasan; `hook:full:sweet` |
| Uji reel deterministik (`__fight('wader','biasa')`) | garis aktif; 39 klik; 4 creak; closeness sampai 1,0; `surge:jump`; coda `big`; fokus padam |
| Regresi `scripts/audio-check.mjs` | 31/31 lulus, exit 0 (log di `bukti/nada/mancing/audio-check-regresi.log`) |

Detail angka dan tangkapan layar ada di `senja-kerja/bukti/nada/mancing/HASIL.md`.

## 6. Usulan lanjutan (belum dikerjakan)

- **Timbre "plop" per perairan:** kolam lebih bulat, sungai lebih berdesir, dermaga ada pantulan logam tipis. Cukup mengganti filter/tail `plop()` berdasarkan `fishing.spot`, tanpa aturan baru.
- **Getar HP untuk TARIK dan kombo goda penuh:** ranah Rupa/engine sentuh; suara sudah memberi tanda, getar akan membantu pemain yang memainkan HP tanpa melihat layar.
- **Napas ikan di reel (P1 Gagas):** garis bernyanyi sudah menyediakan kanal kontinu; bila Napas Ikan dirakit, tinggi nada bisa mengikuti fase napas alih-alih hanya fase lelah.
- **Riak lingkungan saat menunggu:** percikan ikan jauh atau capung sesekali, volume rendah dan bukan pengganti sinyal gigitan, supaya waktu tunggu tidak terasa kosong.

## 7. Belum diuji / serah terima

- Belum ada penilaian telinga manusia. Semua klaim "lebih hidup" dan "lebih santai" masih hipotesis sampai playtest internal 3 sampai 5 orang.
- Headless Chromium hanya mengukur level, urutan event, dan error; speaker HP fisik, Safari/iOS, dan mode hemat baterai belum diuji.
- `scripts/smoke.mjs` penuh memakai port bersama 4173/8787; jalankan setelah merge.
- Untuk Pixel: branch `feat/audio-mancing` (di atas `main` `fc787ce`) hanya menambah `fishing-audio.ts`, `tools/mancing-audio-check.ts`, `scripts/audio-mancing-check.mjs`, `docs/AUDIO-MANCING.md` dan menyentuh kecil `audio.ts`, `music.ts`, `main.ts`, `package.json` (satu skrip), `docs/AUDIO.md`, `scripts/audio-check.mjs` (tiga timeout tunggu halaman dilonggarkan untuk mesin bersama yang padat). Tidak ada perubahan pada `fishing.ts`, `ui.ts`, `index.html`, atau server. Semua perubahan aditif dan siap di-merge.
