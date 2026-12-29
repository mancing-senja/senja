# Laporan Penerapan Tujuh Pelajaran Video di Kasir 24: Batas Kota

Tanggal: 29 Desember 2026
Proyek: Kasir 24: Batas Kota
Acuan: [`docs/riset/pelajaran-video-pixel-2026-12.md`](https://github.com/mancing-senja/senja/blob/main/docs/riset/pelajaran-video-pixel-2026-12.md)

## Ringkasan

Tujuh pelajaran dari video Penusbmic dan Red Giraffe sudah diterapkan ke
game kasir lewat modul baru `site/js/art-lessons.js` dan hook kecil di
`site/js/render.js`. Tidak ada dependensi baru, tidak ada aset video yang
disalin, dan kanvas internal tetap 480 x 270 dengan piksel tegas.

## Pemetaan pelajaran ke game

| Pelajaran | Wujud di game | Bukti |
|---|---|---|
| 1. Tileset bergaya | Lapisan dekor tanah terpisah dan jarang (rumput, scuff, daun, kerikil); lantai polos tetap jadi jangkar; tebing punya bayangan jatuh bertingkat | `LK.Lessons.drawGroundDetails`, cek `L1+L5` |
| 2. Alur desain karakter | 30 look, 9 keluarga siluet, semuanya punya warna dasar dan gelap; upgrade Celemek Kasir tampil sebagai layer celemek di sprite pemain | `castAudit`, `LOOKS.player_apron`, cek `L2+L4` |
| 3. Render tajam dan palet | Sampling point tetap; tinta suasana dipilih lewat jarak OKLab ke `LK.Palettes` yang berupa data dan bisa ditukar | `oklabFromRgb`, `snapToPalette`, `LK.Palettes`, cek `L3` |
| 4. Outline selektif | Outline 1 px dari empat tetangga hanya pada aktor; latar, tile, potret, dan bayangan kontak tidak digaris | `A.personSprite` wrapper, cek `L2+L4` |
| 5. Air berlapis | Peta kedalaman BFS membagi 887 petak air jadi empat tingkat; gradasi dangkal ke dalam, buih pantai putus-putus beranimasi, whitecap dari noise, pita gelombang | `depthFor`, `drawWaterDetails`, cek `L1+L5` |
| 6. Cahaya suasana | Bayangan awan 8 px berjangkar dunia dan bergerak pelan; berkas cahaya bertingkat pagi/sore; lampu malam memakai cincin pita alpha tajam menggantikan gradasi radial | `drawCloudShadows`, `drawSunShafts`, `drawLightMask`, `drawLightGlow`, cek `L6` |
| 7. Kamera pixel perfect | Kamera tetap dibulatkan ke grid; sisa geser disimpan di `S.camResidual` hanya untuk diagnostik; tanpa blur atau dither global | `cameraPolicy`, `recordCameraResidual`, cek `L7` |

## Berkas yang berubah

- `site/js/art-lessons.js` (baru): seluruh penerapan tujuh pelajaran.
- `site/js/render.js`: hook dekor, air, awan, berkas cahaya, lampu berpita, dan pilihan layer celemek.
- `site/js/main.js`: mengekspos `LK.Lessons` untuk audit.
- `site/index.html`: memuat `art-lessons.js`.
- `tests/lessons.js` (baru): audit tujuh pelajaran dan enam tangkapan layar.
- `dist/` dan `hosting/index.html`: build ulang satu file dan hosting.
- `bukti/lessons/`: enam tangkapan layar bukti.
- `README.md`: dokumentasi perubahan, perintah uji, dan bukti.

## Bukti uji

Semua uji dijalankan ulang setelah perubahan kode, memakai Playwright
Chromium:

- `node tests/lessons.js`: **LESSONS OK**. L3, L1+L5, L2+L4, L6, dan L7
  lulus; enam tangkapan layar bukti ditulis ke `bukti/lessons/`.
- `node tests/logic.js`: **LOGIC OK**. Data, peta, kasir enam malam, utas,
  proyek, 15 kartu pos, tiga akhir, simpan-muat, dan Mode Lembur tetap utuh.
- `node tests/playthrough.js`: **PLAYTHROUGH OK** dalam 453,1 detik. Main
  nyata dari judul sampai ending: 18/18 bintang, 5/5 utas, 3/3 proyek, 14
  hati, ending Penjaga Batas Kota, lanjut Shift Bonus dan Mode Lembur.
- `node tests/mobile.js`: **MOBILE OK**. Alur sentuh 390 x 844 dan empat
  ukuran layar lain tanpa luapan atau tabrakan HUD.
- `node tests/edge.js`: **EDGE OK**. File tunggal offline tanpa permintaan
  jaringan, audio, input, resize kanvas 480 x 270, dan kasus tepi kasir aman.
- `node tests/capture.js`: **CAPTURE OK**, 27 tangkapan layar kurasi desktop
  dan 7 kurasi HP tanpa error halaman.
- **Online:** hosting diganti di URL yang sama, `index.html` 682.224 byte,
  md5 `5fb9f67b51019d4265a16389d98a83ba`, HTTP 200. Uji browser online
  desktop dan HP lulus tanpa error atau permintaan gagal; bukti di
  `bukti/live/07-online-simpang-siang.png` sampai `09-online-hp-danau.png`.

## Batas

- Efek suasana dibuat ringan agar HUD dan sprite tetap terbaca; belum ada uji
  manusia soal selera visual atau rasa main.
- Belum diuji di HP fisik, Firefox, atau Safari.
- Ray marching tidak dipakai; berkas cahaya dibuat sebagai bidang bertingkat.
- Lapisan geser sub-piksel tidak dipakai karena loncatan satu piksel internal
  tetap dipertahankan untuk game 2D datar ini.
- Tidak ada kode shader, tekstur, karakter, nama, atau palet dari video yang
  disalin ke repo.
