# Hasil Check Pixel Skill Lab 02: Dermaga Senja

Bukti mentah: `check.log` (Playwright + forge audit) dan `audit.log` (Python).
Artefak: `exports/`. Screenshot: `screenshots/`.

## Ringkasan

- `npm run check:skill-lab`: **48 PASS, 0 FAIL** untuk Playwright dan
  **9 grup audit PASS** (skill validator, trigger eval heuristic, lembar
  karakter, walk sheet, 9-slice, VFX, peta, tile seam, 10 WAV).
- Desktop 1280x900, HP potret 390x844, HP lanskap 844x390, dan konteks
  `prefers-reduced-motion: reduce`.
- Semua gambar dan suara di halaman dibuat runtime. Tidak ada request aset
  gambar/audio dan tidak ada error halaman atau console.

## Playwright (48 cek)

- **Dunia:** kanvas penuh, 36 sampai 37 warna dari 39 palet (36 saat gate
  diukur di desktop, 37 di cek live), 8 gerbang kualitas hidup
  semuanya lolos. Cahaya lentera terukur +89% luma dengan rasio hangat 1.55 di
  suasana Senja; mode Malam menurunkan ambient dan menaikkan gain lentera
  menjadi +132%.
- **Karakter:** 4 kartu terisi, 4 aktor lulus audit JS 16 frame masing-masing,
  baseline baris 31, tanpa frame kembar. Siluet bisa ditoggle; dialog lembar
  karakter + walk sheet terbuka.
- **Kontrol:** keyboard ArrowRight menggerakkan aktor; D-pad hold menggerakkan
  ke kiri; di HP, tap D-pad menggeser aktor dan target tombol minimal 44 px.
- **Loop:** LEMPAR memulai cast dan suara Lempar; menunggu selesai di TARIK!;
  lepas di tengah pita emas menghasilkan TEPAT, hitstop 3 tick tercatat, kartu
  muncul, buku kartu bertambah. Kartu bertahan setelah reload. Meleset tidak
  mengurangi kartu atau progres. Tiga tangkapan berturut-turut menambah kartu
  unik dan memutar riak. Setelah kartu diambil, LEMPAR dari jauh auto-walk ke
  riak berikutnya lalu mulai cast.
- **Suara:** 10 SFX terukur offline; puncak -7.09 sampai -14.85 dBFS, 0 clip,
  energi >=400 Hz 60.1% sampai 100%, onset attack 7.75 sampai 9.31 ms, centroid
  475.8 sampai 2638.6 Hz. Dua keluarga cue punya 3 varian dengan selisih waveform
  minimum 140.4%. Klik tombol memutar suara, status berubah, varian berputar,
  slider volume dan mute bekerja.
- **UI/VFX/Level:** 9-slice lolos di lebar 110/180/250, tengah 1 warna, kontras
  minimum 5.9:1. Empat VFX 8 frame: puncak luma di frame 2, frame 7 kosong (0
  piksel). Peta 176/176 sel terjangkau, 0 dead end, 1 pulau, gerbang 14 langkah,
  titik riak ketiga terjangkau, 4 landmark terlihat.

## Audit gambar

| Artefak | Ukuran | Warna | Hasil |
|---|---|---:|---|
| `characters-sheet.png` | 1040x560 | 35 (dari 39 palet) | PASS, isolated 0.0%, luma 12.7..242.5 |
| `walk-awan.png` | 96x128, sel 24x32, 4x4 | 20 | PASS, semua 4 baris foot row 31, drift 0, 0 duplikat |
| `fx-sheet.png` | 768x256, sel 96x64, 8x4 | 14 | PASS, 4 efek, peak frame 2 = contact, frame 7 kosong |
| `panel.png` | 24x24, inset 8 | 8 | PASS, tengah 1 warna, 3 lebar sudut utuh |
| 6 tile | 16x16 | 3..8 | PASS, seam x 0.0; seam y 0.0 kecuali dock 1.03 dan stone 1.36 (<1.6) |

## Audit suara (WAV hasil ekspor browser)

| Cue | Durasi | Puncak dBFS | RMS dBFS | Onset ms | Centroid Hz | >=400 Hz | Clip |
|---|---:|---:|---:|---:|---:|---:|---:|
| Geser | 0.17 s | -12.60 | -28.73 | 8.67 | 745.2 | 99.6% | 0 |
| Pilih | 0.36 s | -11.86 | -22.99 | 9.00 | 772.8 | 99.9% | 0 |
| Lempar | 0.35 s | -11.65 | -32.56 | 9.27 | 1695.8 | 81.0% | 0 |
| Percik | 0.42 s | -7.96 | -28.06 | 9.31 | 2638.6 | 60.1% | 0 |
| Pelampung | 0.28 s | -7.09 | -22.63 | 8.73 | 527.6 | 87.6% | 0 |
| Goda | 0.38 s | -13.55 | -24.94 | 8.44 | 511.0 | 74.4% | 0 |
| Tarik! | 0.47 s | -10.38 | -22.82 | 8.73 | 1047.0 | 100.0% | 0 |
| Dapat ikan | 0.76 s | -9.43 | -22.48 | 9.08 | 1130.3 | 100.0% | 0 |
| Meleset | 0.38 s | -14.85 | -26.93 | 8.98 | 475.8 | 63.7% | 0 |
| Kartu | 0.33 s | -14.14 | -27.09 | 7.75 | 1129.6 | 100.0% | 0 |

Catatan: "onset attack" adalah waktu dari awal hingga 50% puncak, karena cue
berbentuk arpeggio seperti Dapat ikan mencapai puncak global di nada terakhir.
Ini angka bentuk gelombang, bukan bukti enak didengar.

## Validator dan eval skill

- `skills/scripts/validate_skills.py`: 8 skill, 64 prompt eval, 0 masalah.
  Semua SKILL.md di bawah 260 baris (116..179), deskripsi 462..548 karakter,
  link relatif hidup, skrip bisa dikompilasi, tanpa em dash dan tanpa pola token.
- `skills/evals/run_trigger_evals.py --check --heuristic`: dataset valid
  (32 should, 16 near-miss, 8 combo, 8 none). Heuristik TF-IDF: 57/64 (89.1%),
  precision 0.710, recall 0.891; should 96.9%, near-miss 93.8%, combo 37.5%,
  none 100%. Combo lemah karena router kantong-kata tidak mengerti dua maksud
  sekaligus; ini **bukan** angka akurasi model judge.

## Masalah yang tertangkap alat dan diperbaiki

- Tile dock versi awal gagal seam y (rasio 1.81 > 1.6); setelah pola papan
  disusun ulang, audit melaporkan 1.03 dan lolos.
- Metrik "attack" awal memakai 90% puncak global; untuk arpeggio Dapat ikan itu
  terbaca 239 ms karena puncak ada di nada terakhir. Definisi diganti menjadi
  onset attack (50% puncak) di JS dan `sfx_audit.py`, lalu ambang 60 ms dipakai
  konsisten.
- Selama pengembangan, snapshot palet sempat mengembalikan nama warna alih-alih
  hex; histogram kanvas menangkap dunia yang hampir hitam dan test warna
  palet/terang memaksa perbaikan sebelum dikirim.

## Yang belum diuji

- Audisi telinga manusia di speaker HP fisik, headphone, atau laptop.
- Safari/iOS, Firefox, dan perangkat fisik.
- Playtest manusia untuk klaim "fun" atau "relaks".
- Model judge untuk routing skill; yang ada baru heuristik TF-IDF.
- Proyek game kedua di luar lab ini.
