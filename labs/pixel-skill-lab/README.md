# Pixel Skill Lab 02: Dermaga Senja

Vertical slice kecil yang membuktikan delapan skill Pixel Forge 2.0 dipakai
bersama, bukan cuma dokumen. Semua karakter, tile, peta, cahaya, VFX, UI, dan
suara dibuat runtime di browser. Tidak ada file gambar atau audio yang dimuat
halaman, tidak ada dependency, tidak ada jaringan.

## Main online

https://senja-kolam-sore-game-mancing-santai-di-kampung-ey7r2pkar4.openbot.site/skill-lab/

## Isi

- **Dermaga Senja (pixel-game-forge, level-forge, design-forge):** peta 18x12
  ubin 16 px, 176 sel walkable tersambung, 3 titik riak, 4 landmark, peta
  ASCII diekspor dan diaudit BFS. Pemain jalan 4 arah (WASD/panah/D-pad),
  menekan LEMPAR, menunggu TARIK!, lalu melepas di pita emas 32%. Meleset
  tidak mengurangi kartu atau progres. Setelah kartu diambil, LEMPAR berikutnya
  otomatis jalan ke riak baru lalu membidik. Kartu unik tersimpan di
  `localStorage` (`senja.skilllab.cards.v2`) lintas reload.
- **Karakter (pixel-character-forge):** Awan, Tomo, Mira, Kibo. Sprite 24x32,
  outline 1 px, 39 warna terkunci, 4 arah, 4 frame per arah (contact A, passing
  A, contact B, passing B). Kaki selalu di baris 31. Mode kartu: Warna,
  Siluet, Grayscale, Skala game; dialog menampilkan lembar cast dan walk sheet.
- **Dunia dan cahaya (pixel-art-forge):** ubin water/grass/sand/dock/stone/flower
  + prop pohon, lentera, papan, gerbang. Ambient + 3 lentera + riak + lampu
  pemain dihitung per 2 px dengan raycast pemblokir, dikali warna dasar, lalu
  di-snap ke palet. Toggle Senja/Malam menghitung ulang seluruh dunia. Kanvas
  akhir memakai 36 sampai 37 warna dari 39 palet.
- **VFX (pixel-vfx-forge):** 4 efek code-only (cast, rippleHit, catch, miss),
  8 frame 12 fps, buffer warna + cahaya, seed deterministik. Frame 2 adalah
  contact dengan energi luma tertinggi, frame 7 kosong. Hitstop 3 tick (50 ms)
  saat Tepat Riak; simulasi berhenti, UI dan animasi kartu tetap jalan.
- **UI (pixel-art-forge):** panel 9-slice 24x24 inset 8, ornamen hanya di
  sudut, tengah 1 warna; diuji pada lebar 110/180/250 dan 5 ikon 16x16 (2x)
  dengan kontras minimum 5.9:1.
- **Suara (pixel-sfx-forge):** 10 SFX WebAudio (Geser, Pilih, Lempar, Percik,
  Pelampung, Goda, Tarik!, Dapat ikan, Meleset, Kartu). Geser dan Pelampung
  punya 3 varian round-robin; volume/mute persisten; bus ui/world/reward;
  kompresor master. Metrik diukur lewat `OfflineAudioContext` dari synthesizer
  yang sama dan WAV diekspor untuk diaudit Python.
- **QA (pixel-qa-forge):** 48 cek Playwright (desktop, HP potret, HP lanskap,
  reduced motion, reload, keyboard, D-pad, touch, auto-walk, kartu, audio, UI,
  level, ekspor) dan 9 grup audit Python.

## Jalankan

```bash
python3 -m http.server 4188 --directory labs/pixel-skill-lab
# buka http://localhost:4188/
```

Atau jalankan check lengkap dari root repo:

```bash
export PATH=/tmp/opencode/node/bin:$PATH
npm run check:skill-lab
```

Perintah itu menjalankan Playwright, menulis screenshot dan artefak ke
`screenshots/` dan `exports/`, lalu menjalankan `tools/forge-audit.mjs` yang
memanggil validator skill dan semua audit Python. Log bukti ditulis ke
`check.log` dan `audit.log`. Untuk audit ulang artefak saja: `npm run audit:forge`.

## Audit manual

```bash
python3 skills/scripts/validate_skills.py
python3 skills/evals/run_trigger_evals.py --check --heuristic

python3 skills/pixel-art-forge/scripts/pixel_art_audit.py \
  labs/pixel-skill-lab/exports/characters-sheet.png --max-colors 48 --expect-size 1040x560 --max-isolated-pct 15
python3 skills/pixel-art-forge/scripts/ui_slice_audit.py \
  labs/pixel-skill-lab/exports/panel.png --inset 8 --preview labs/pixel-skill-lab/exports/panel-stretched.png
python3 skills/pixel-character-forge/scripts/pixel_sheet_audit.py \
  labs/pixel-skill-lab/exports/walk-awan.png --cell 24x32 --cols 4 --rows 4 --directions 4 --expect-foot-row 31 --require-motion
python3 skills/pixel-vfx-forge/scripts/pixel_vfx_audit.py \
  labs/pixel-skill-lab/exports/fx-sheet.png --cell 96x64 --cols 8 --meta labs/pixel-skill-lab/exports/fx.json --require-empty-last
python3 skills/pixel-level-forge/scripts/level_audit.py \
  labs/pixel-skill-lab/exports/level.map --walk GSDFP --start 8,10 --goal 14,2 --landmark 4,0 --landmark 16,9 --require-connected
python3 skills/pixel-art-forge/scripts/pixel_art_audit.py \
  labs/pixel-skill-lab/exports/tiles/*.png --expect-size 16x16 --max-colors 12 --seam --max-seam 1.6
python3 skills/pixel-sfx-forge/scripts/sfx_audit.py \
  labs/pixel-skill-lab/exports/wav/*.wav --max-peak-dbfs -1 --min-speaker-share 35 --max-attack-ms 60 --min-centroid 200 --max-centroid 6500
```

## Bukti

- `screenshots/desktop.png`, `mobile.png`, `mobile-landscape.png`
- `screenshots/world-senja.png`, `world-malam.png`, `world-card.png`
- `screenshots/characters-sheet.png`, `walk-awan.png`, `sheet-dialog.png`
- `screenshots/fx-sheet.png`, `screenshots/tiles/*.png`
- `exports/`: lembar karakter, walk sheet, panel 9-slice + preview, fx sheet +
  metadata, peta level, 6 tile, dan 10 WAV yang bisa didengar langsung.
- Angka lengkap: `HASIL.md`, `check.log`, `audit.log`.

## Batas

- Ini lab skill, bukan konten kanon Senja. Karakter, ikan, dan nama di sini
  fiksi orisinal untuk demonstrasi.
- Angka audio membuktikan level, onset, dan sebaran frekuensi, bukan bahwa
  suaranya enak didengar. Belum ada audisi telinga manusia, speaker HP fisik,
  atau uji Safari/iOS/Firefox.
- Eval routing memakai heuristik TF-IDF, bukan model judge. Belum ada playtest
  manusia. Skill belum diuji di proyek game kedua.
