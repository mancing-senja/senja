# Audio Senja — Musik, Ambience, SFX

Dokumen ini menjelaskan arah suara, mesin yang sudah jalan, aturan mixing, dan cara menyerahkan perubahan ke Pixel. Semua bunyi disintesis saat runtime lewat WebAudio: tidak ada file audio, sampel, atau musik berhak cipta yang ikut ke repo maupun ke build.

## 1. Arah

- **Rasa:** senja di danau, pulang kerja, santai, hangat, sedikit rindu. Instrumen 8/16-bit dibaca dengan telinga modern: kalimba, harpa, suling sintetis, pulse wave, pad hangat, bass segitiga/saw, drum sikat/frame/electro yang lembut.
- **Musik mengikuti tempat dan jam, bukan mengulang satu loop buta.** Empat tema distrik punya melodi, akor, bass, arpeggio, dan perkusi sendiri. Siang membuka seluruh band; malam menipiskan drum, menutup filter, dan menyisakan pad, bass, serta melodi tipis. Hujan meredamkan warna terang dan mengurangi perkusi.
- **Ambience menjelaskan di mana kamu berdiri:** air danau, arus sungai, angin, hujan, dedaunan, suara desa samar, gema ruangan saat di dalam rumah, dan "tanda tangan" bunyi tiap distrik. Burung, jangkrik, katak, tetesan hujan, dan lonceng angin datang jarang-jarang supaya dunia terasa hidup tanpa berisik.
- **SFX pendek, lembut, tidak menusuk telinga.** Semua efek memakai keluarga bunyi yang sama (pluck kalimba, bel kaca, noise tersaring, thump hangat) sehingga terasa satu dunia.

## 2. Peta berkas

| Berkas | Isi |
| --- | --- |
| `src/client/game/music.ts` | Empat tema komposisi, mesin sequencer, crossfade, adaptasi waktu/hujan, ducking |
| `src/client/game/audio.ts` | Bus mixing, simpan/muat pengaturan volume, ambience berlapis, seluruh SFX, footstep; memiliki `audio.fishing` |
| `src/client/game/fishing-audio.ts` | Lapisan suara Mancing Hidup: panduan riak, goda, omen, garis reel, coda kartu, fokus musik |
| `src/client/game/audio-ui.ts` | Panel volume DOM (Musik/Efek/Alam) dan penangkap tombol `U` |
| `src/client/main.ts` | Panggilan SFX per aksi, panggilan `audio.update(..., scene)`, hook debug `__audio()` |
| `index.html` | Markup + gaya panel volume, tombol `VOLUME` di lembar MENU HP |
| `src/client/game/ui.ts` | Satu baris bantuan diperbarui (`g / m / u`) |
| `scripts/audio-check.mjs` | Uji otomatis audio di Chromium headless (RMS/peak, bus, distrik, malam, persistensi) |
| `scripts/audio-mancing-check.mjs` | Uji browser alur Mancing Hidup dan isolasi bus efek untuk layar suara mancing |
| `docs/AUDIO-MANCING.md` | Rincian cue mancing, palet, coda julukan, dan cara cek |
| `docs/AUDIO.md` | Dokumen ini |

## 3. Musik

### Tema

| Tema | Distrik | Warna | BPM | Bar | Loop | Melodi utama | Ritme |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Kolam Sore** (`pastoral`) | Desa, danau, kampung | C mayor, akor maj7/6, nada pentatonis | 72 | 24 (A8–B8–A'8) | 80 dtk | Kalimba + suling counter di bagian B dan A' | Drum sikat, shaker, rim, kick lembut |
| **Benteng Lama** (`medieval`) | Benteng Lama | A dorian, akor kuint terbuka, pad strings | 66 | 16 | 58 dtk | Lute plucked + suling | Frame drum, rim, shaker |
| **Dermaga Neon** (`cyber`) | Dermaga Neon | A minor, synth-pop | 84 | 24 (A8–B8–A'8) | 69 dtk | Pulse wave 25% + echo titik delapan, arpeggio pulse 16-an | Kick empat lantai, snare, hat |
| **Rimbun Cahaya** (`fantasy`) | Rimbun Cahaya | C mayor / warna F lydian, pad kaca | 60 | 16 | 64 dtk | Suling bernapas + bel kaca | Tanpa drum; harpa 16-an dan gema panjang |

- Progresi, melodi, counter, bass, arpeggio, dan pola drum ada sebagai data di `music.ts` (`THEMES`). Notasi melodi: `E5/2 G5/2` = E5 selama dua ketukan delapan; total tiap bar wajib delapan ketukan delapan.
- `auditThemes()` mengecek panjang akor/melodi/counter dan total tiap bar. Jalankan: `npx tsx -e "import {auditThemes} from './src/client/game/music.ts'; console.log(auditThemes())"` (harus `[]`).
- **Crossfade sungguhan:** saat distrik berganti, band lama tetap disintesis sambil bus-nya memudar 1,8 dtk, band baru memudar masuk di atasnya. `players` di debug kembali ke 1 setelah transisi selesai.
- **Duck:** saat ikan menyantap umpan (`audio.bite()`), musik turun ke 38% selama 2,2 dtk supaya sinyal gigitan menonjol.

### Adaptasi waktu, hujan, malam

| Label jam | Tempo | Melodi | Counter | Arp | Drum | Warna filter |
| --- | --- | --- | --- | --- | --- | --- |
| `subuh` | ×1,04 | 0,85 | 0,80 | 0,72 | 0,45 | 1,00 |
| `pagi` | ×1,05 | 1,00 | 0,90 | 0,95 | 0,85 | 1,05 |
| `siang` | ×1,00 | 0,95 | 0,85 | 0,90 | 0,90 | 1,00 |
| `sore` | ×0,98 | 1,00 | 1,00 | 0,95 | 0,95 | 0,98 |
| `senja` | ×0,96 | 1,05 | 1,00 | 1,00 | 0,90 | 0,95 |
| `magrib` | ×0,93 | 0,90 | 0,90 | 0,75 | 0,50 | 0,86 |
| `malam` | ×0,88 | 0,72 | 0,70 | 0,50 | 0,00 | 0,72 |
| `dini hari` | ×0,86 | 0,62 | 0,60 | 0,42 | 0,00 | 0,66 |

- Hujan `r` (0..1) mengalikan tempo ×(1−0,02r), melodi ×(1−0,15r), arp ×(1−0,25r), drum ×(1−0,35r), filter ×(1−0,28r). Malam kontinu juga menutup filter hingga ×0,82.
- Semua target dihaluskan tiap 100 ms (`k = 0,12`), tempo tidak pernah lompat, dan `setMood` memakai crossfade 1,8 dtk.

## 4. Ambience

Lapisan kontinu (semua lewat bus Alam, dihaluskan `setTargetAtTime`):

| Lapisan | Sumber | Mengikuti |
| --- | --- | --- |
| Air danau | Brown noise → highpass 110 Hz → lowpass 480 Hz (LFO 0,07 Hz) | Kedekatan air (`nearWater`, pemindaian tile 11×11 tiap 0,25 dtk), meredup di dalam ruangan, naik saat hujan |
| Arus | White noise → bandpass 1.250 Hz (LFO 0,37 Hz) | `flow` (spot sungai/muara), memudar di dalam ruangan |
| Angin | Brown noise → bandpass 560 Hz → VCA bernapas (LFO 0,045 Hz) | Hujan, jauh dari air, tertutup di dalam ruangan |
| Hujan | White noise → highpass 520 Hz → lowpass 3.200 Hz (1.400 Hz di dalam) | Intensitas `rain` |
| Dedaunan | White noise → highpass 2.500 Hz → VCA bergoyang (LFO 0,11 Hz) | Di luar ruangan, bobot Rimbun/desa, hujan, siang |
| Suara desa | Brown noise → bandpass 360 Hz | Bobot pastoral × di luar ruangan × siang |
| Gema ruangan | Brown noise → lowpass 260 Hz | Di dalam ruangan |
| Drone Benteng | Sinus A2+E3+A3 (LFO 0,08 Hz) | Bobot `medieval` |
| Hum Dermaga | Sinus 110 + 111,4 + 165 Hz + buzz bandpass 2,4 kHz | Bobot `cyber` |
| Shimmer Rimbun | Sinus D5+A5+E6+F#6 (LFO 0,13 Hz) | Bobot `fantasy` |

One-shot jarang (dijadwalkan dari `update`, tidak pernah menumpuk):

| Bunyi | Kapan | Variasi |
| --- | --- | --- |
| Burung | Siang (`night < 0,36`), tidak hujan, di luar ruangan | 4 panggilan: 3 kicau naik, peluit dua nada, getar 5 nada, dekut merpati; lebih rapat pagi |
| Jangkrik | Malam (`night > 0,46`), tidak hujan lebat | 1–2 kelompok, 3 denyut square 4,3–5,1 kHz |
| Katak | Malam, dekat air, tidak hujan | 2–3 kuak segitiga 82–104 Hz |
| Lonceng angin | Jarang (5,5–25 dtk), batal saat hujan lebat | 1–3 nada pentatonis C, bel 1,8 dtk; paling sering di Rimbun |
| Tetesan hujan | Saat hujan > 0,14 | Dua "plip" sinus 1,1–2 kHz |

## 5. Daftar SFX

Game ini tidak punya sistem tempur/musuh, jadi "kena" dan "musuh mati" dari brief eksplorasi lama tidak berlaku. Padanan umpan balik gagalnya: `escape()` (ikan lepas), `snap()` (alat patah), dan `error()` (aksi ditolak/koin kurang). Slot untuk `hit`/`defeat` bisa ditambah dengan palet yang sama bila nanti ada tempur.

| Kejadian | Method | Resep singkat | Durasi | Dipanggil dari |
| --- | --- | --- | --- | --- |
| Langkah rumput/tanah/batu/kayu/air | `updateFootsteps(dt, moving, surface)` | Noise bandpass/lowpass pendek + ketukan kecil; kayu = sinus 132→86 Hz; air = desir naik | 30–160 ms | `main.ts` tiap frame (delta posisi + tile) |
| Cangkul | `till()` | Sinus 150→70 Hz + noise lowpass 950→280 Hz + "chk" 340→200 Hz | ±170 ms | aksi `till` |
| Tanam | `plant()` | Dua pluck kalimba E5→A5 + noise tanah | ±450 ms | aksi `plant` |
| Siram | `water()` | Noise bandpass 1.500→2.600 Hz + 3 tetes sinus 920/1140/840 Hz | ±450 ms | aksi `water` |
| Panen | `harvest()` | Desir daun + pluck E5–A5–C6 + thump | ±550 ms | aksi `harvest` |
| Ambil item | `pickup()` | Pluck G5→C6 + klik kecil | ±330 ms | tersedia untuk item pickup |
| Jual | `sell()` | 3 klip koin (bel 2093/2349/2637 Hz) + pluck C6 | ±650 ms | aksi `sell` |
| Beli | `buy()` | 2 koin rendah 1568/1976 Hz + pluck C5→G5 | ±500 ms | aksi `buy` |
| Dialog warga | `talk(pitch)` | 2–3 suku kata segitiga 230–320 Hz × pitch + harmonik + noise konsonan | ±300 ms | `main.ts` saat ngobrol; pitch stabil per warga |
| Tombol/geser | `uiMove()` | Pluck C6 85 ms | 85 ms | siklus bibit/umpan/drag/rod/kail, navigasi jurnal |
| Konfirmasi | `uiConfirm()` | Pluck G5→C6 | ±300 ms | langkah panduan, simpan karakter, panel |
| Buka/tutup panel | `uiOpen()` / `uiClose()` | Desir noise + pluck naik/turun + bel | ±300 ms | H/J/O/B/K/P/Chat/watch state |
| Batal | `uiBack()` | Pluck G5→D5 | ±300 ms | tersedia untuk tombol kembali |
| Ditolak | `error()` | Dua ketukan kayu 196→150 Hz dan 165→124 Hz | ±220 ms | koin kurang, aksi gagal, perahu salah tempat |
| Baca catatan | `lore()` | Desir kertas + bel G5 + pluck C5 | ±450 ms | prasasti `E` |
| Pintu | `door()` | Thump 115→74 Hz + gesek segitiga + noise kayu | ±200 ms | masuk/keluar ruangan |
| Perahu | `boat(on)` | Knock 150→92 Hz + desir air; `on` menambah "plop" | ±350 ms | naik/turun perahu |
| Lempar kail | `cast()` | Noise bandpass 420→2.400 Hz + segitiga 520→180 Hz + tik ujung | ±350 ms | `fishing.ts` (lama) |
| Pelampung mendarat | `plop()` | Sinus 780→170 Hz + noise splash + tetes | ±200 ms | `fishing.ts` (lama) |
| Ikan menggigit | `bite()` | Duck musik, plop, bel E6+B6, badan 140→90 Hz | ±500 ms | `fishing.ts` (lama) |
| Tangkapan | `catchJingle(rare)` | Biasa: C5-E5-G5-C6; langka: 7 nada naik + akor C4/G4 + shimmer | 0,6–1,2 dtk | `fishing.ts` (lama) |
| Panduan/milestone/pesanan/hari/musim | `fanfare(kind)` | Motif C mayor/pentatonis masing-masing 2–7 nada + akor/bel | 0,5–1,8 dtk | `main.ts` |
| Ikan lepas | `escape()` | Pluck G5→D5→G4 + splash | ±450 ms | transisi reel → miss |
| Alat patah | `snap()` | Crack highpass + noise turun + segitiga 600→140 Hz | ±350 ms | tersedia; dipicu dari blip rendah fishing |
| Klik reel | `updateReel(dt, reeling, tension)` | Tik noise 3,4 kHz + segitiga 880–1040 Hz; interval 0,13−0,05×tension | 16 ms tiap tik | `main.ts` selama state reel |
| Derit senar | `updateReel` (tension > 0,72) | Segitiga 98→72 Hz + noise 430 Hz | 180 ms, jarang | sama |
| Petunjuk lama `blip(freq, dur, gain)` | `blip()` | Pluck kalimba lembut (segitiga + 2 sinus) | ≥110 ms | `fishing.ts` dan `main.ts` lama |

`updateFootsteps` memilih permukaan dari tile di kaki pemain: `Dock` = kayu, `Cobble/Concrete/Grate` = batu, `Dirt/Plot/Sand` = tanah, sisanya rumput; di dalam ruangan = kayu; naik perahu = air. Iramanya 0,25–0,35 dtk dengan variasi ±8%.

## 6. Palet gelombang, ADSR, durasi

| Suara | Gelombang | Envelope (A/D/S/R) | Durasi / catatan |
| --- | --- | --- | --- |
| Kalimba (lead pastoral, arp, SFX pluck) | Segitiga + sinus 2× dan 3× | A 6 ms → D ke 26–30% pada 0,12–0,17 dtk → R eksponensial | Ring 0,45–1,35 dtk; klik mallet noise 3,2 kHz 16 ms |
| Harpa (arp fantasy) | Sinus + segitiga 2× + sinus 3× | A 10 ms → D ke 34% pada 0,3 dtk → R | Ring 0,9–2,2 dtk |
| Lute (lead medieval) | Segitiga + saw lowpass `min(2400, f×3,2)` | A 4 ms → D ke 22% pada 0,16 dtk | Ring 0,42–1,0 dtk |
| Suling (lead fantasy, counter) | Sinus + segitiga 2× (0,24) + vibrato 5,1 Hz ±5,5 sen + napas noise | A 70 ms → sustain → R 220 ms | Panjang nada, min 0,22 dtk |
| Pulse (lead/arp cyber) | PeriodicWave pulse duty 25% | A 8 ms → D ke 62% → R 160 ms | 0,13 dtk + ekor; echo 3/16 pada 32% |
| Bel kaca | Sinus + partial 2,01× dan 3× | A 5–8 ms → decay eksponensial | 0,4–2,6 dtk |
| Pad hangat / strings / saw / kaca | 2 osilator detune ±5–7 sen + sinus sub / saw lowpass | A 0,28–0,8 dtk → tahan 86% bar → R 0,55–1,1 dtk | Satu bar penuh (2,5–4 dtk) |
| Bass segitiga | Segitiga + sinus sub | A 14 ms → sustain 72% → R 0,16 dtk | Mengikuti pola 2–6 step 16-an |
| Bass saw cyber | Saw lowpass 620→260 Hz + sinus sub | A 8 ms → D ke 58% → R 0,1 dtk | Nada 8-an, pompa alami |
| Bass lembut fantasy | Sinus + segitiga 2× (0,16) | A 35 ms → sustain 74% → R 0,28 dtk | Nada panjang |
| Kick | Sinus pitch drop (118→48 Hz; electro 140→42; frame 96→54) | A 5 ms → decay eksponensial | 0,2–0,24 dtk |
| Snare / frame / electro | Noise bandpass atau highpass + badan segitiga | A 3–4 ms → decay | 0,075–0,13 dtk |
| Shaker / hat / rim | Noise bandpass 5 kHz / highpass 6,8 kHz / segitiga 1.180→840 Hz | A 3–14 ms → decay | 0,035–0,06 dtk |

## 7. Mixing dan volume

```text
 Musik  (default 80) → musicBus  (×0,80) ┐
 Efek   (default 90) → sfxBus    (×0,90) ├→ master (0,90, fade-in 1,8 dtk) → limiter → speaker
 Alam   (default 75) → ambBus    (×0,90) ┘        threshold −13 dB, knee 20, ratio 4,5, A 4 ms, R 0,22 dtk
```

- **Headroom:** limiter menahan puncak saat musik, hujan, footstep, dan jingle bertumpuk. Target puncak di bawah −1 dBFS; diukur lewat `AnalyserNode` di ujung limiter (lihat bagian 8).
- **Ducking:** bite menurunkan output musik ke 38% selama 2,2 dtk.
- **Fokus mancing:** selama ada lemparan, tarikan, kartu, atau ikan lepas (`fishing.state !== 'idle'`), band distrik turun pelan ke 76%, tidak dihentikan. Rinciannya di `docs/AUDIO-MANCING.md`.
- **Volume terpisah:** `U` membuka panel **Musik / Efek / Alam** (0–100%, langkah 5%). `M` membisukan semuanya dan mengingat statusnya. Semua pengaturan disimpan di `localStorage` kunci `senja.audio.v1` (`{music, sfx, ambience, muted}`), dibaca sebelum audio dimulai, dan langsung berlaku tanpa reload.
- **HP:** panel bisa dibuka lewat tombol `VOLUME` di lembar MENU sentuh; tombol `SUARA` tetap untuk mute cepat. Slider memakai input native sehingga bisa digeser jari, panah keyboard, dan pembaca layar.
- **Perilaku senyap:** audio hanya mulai setelah gestur pertama (klik/sentuh/tombol) sesuai kebijakan browser. Saat panel volume terbuka, tombol game ditahan agar tidak jalan/lempar kail di belakang panel.

## 8. Verifikasi

- `npm run typecheck` dan `npm run build` lolos.
- Uji audio otomatis (Chromium headless, `--autoplay-policy=no-user-gesture-required`):

  ```bash
  npm run build
  SENJA_PORT=8795 npx vite preview --port 4191 --strictPort &
  node scripts/audio-check.mjs
  node scripts/audio-mancing-check.mjs
  npm run check:mancing-audio
  ```

  Port 8795 sengaja tidak dipakai server room supaya uji jam/malam memakai jam lokal (`__setTime`), bukan jam server. Skrip mencetak PASS/FAIL, rata-rata/maksimum RMS dan puncak limiter, lalu menyimpan tangkapan layar ke `senja-kerja/bukti/nada/`. Log layar suara mancing ada di subfolder `mancing/`.
- Hasil ukur terakhir (31 cek lulus, 0 gagal, pada `feat/audio-mancing`): RMS rata-rata medieval 0,032 / cyber 0,036 / fantasy 0,064 / pastoral 0,039; puncak tertinggi 0,25 (jauh di bawah clipping); malam menurunkan drum ke 0,097 dengan musik tetap terdengar (avg 0,048); pagi mengembalikan drum ke 0,615. Log run ini ada di `senja-kerja/bukti/nada/mancing/audio-check-regresi.log`; bukti audio v2 sebelumnya tetap di `senja-kerja/bukti/nada/` (`HASIL.md`, `audio-check.log`, `01`–`04-*.png`).

Yang belum diuji: penilaian selera dengan telinga manusia (headless hanya mengukur level dan error), pengeras suara HP fisik, dan Safari/iOS nyata. Bass sudah diberi harmonik sinus/sub supaya tetap terdengar di speaker kecil, tetapi tetap perlu didengar langsung sebelum rilis.

## 9. Serah terima ke Pixel

- Fondasi audio v2 (empat tema, ambience, bus, panel volume) sudah di-merge ke `main` lewat `5889432`.
- Pekerjaan suara untuk tugas "mancing fun tapi rileks" ada di branch `feat/audio-mancing` (worktree `senja-kerja/wt-nada`, di atas `main` `fc787ce`), belum di-merge. Rinciannya di `docs/AUDIO-MANCING.md`.
- Berkas yang perlu di-merge untuk lapisan mancing: `src/client/game/fishing-audio.ts` (baru), `src/client/game/audio.ts`, `src/client/game/music.ts`, `src/client/main.ts`, `tools/mancing-audio-check.ts` (baru), `scripts/audio-mancing-check.mjs` (baru), `scripts/audio-check.mjs` (tiga timeout tunggu halaman), `package.json` (skrip `check:mancing-audio`), `docs/AUDIO-MANCING.md` (baru), `docs/AUDIO.md`.
- Titik rawan konflik bila tim lain menyentuh berkas yang sama: `main.ts` (satu panggilan `audio.fishing.update`), `package.json` (satu baris skrip). `fishing.ts`, `ui.ts`, `index.html`, dan server tidak disentuh.
- Setelah merge: jalankan `npm run typecheck`, `npm run build`, `npm run check:mancing-audio`, `node scripts/smoke.mjs` (bawaan repo), lalu `node scripts/audio-check.mjs` dan `node scripts/audio-mancing-check.mjs` terhadap preview. Tidak ada dependency baru.
- Tidak menyentuh database, tidak menambah aset eksternal, tidak mengubah mekanik game.
