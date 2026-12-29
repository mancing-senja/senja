# Pixel Forge 2.0 - 8 Skill AI untuk Game Pixel

Keluarga skill lokal untuk membangun game pixel yang rapi, bisa dimainkan, dan
terbukti di build asli. Riset ronde kedua mencakup repo GitHub publik, direktori
skill, dan repo resmi vendor cloud; ringkasannya ada di
[`docs/riset/skill-ai-game-pixel-2026-12.md`](../docs/riset/skill-ai-game-pixel-2026-12.md).
Ringkasan siap dibaca AI dari ketujuh video ada di
[`docs/riset/pelajaran-video-pixel-2026-12.md`](../docs/riset/pelajaran-video-pixel-2026-12.md)
dengan indeks mesin
[`pelajaran-video-pixel-2026-12.json`](../docs/riset/pelajaran-video-pixel-2026-12.json).
Bentuknya Markdown dan JSON, bukan PDF, supaya agen bisa membaca, mencari, dan
menautkannya langsung. Catatan belajar lengkap dari tutorial Penusbmic (29 Desember 2026):
[tileset top-down bergaya](../docs/riset/belajar-tileset-stylized-penusbmic-2026-12.md)
dan
[alur desain karakter kecil](../docs/riset/belajar-character-design-penusbmic-2026-12.md).
Catatan belajar dari Red Giraffe (29 Desember 2026):
[render 3D pixel art](../docs/riset/belajar-render-3d-pixel-art-red-giraffe-2026-12.md),
[garis tepi 3D pixel art](../docs/riset/belajar-outline-3d-pixel-art-red-giraffe-2026-12.md),
[air pixel art](../docs/riset/belajar-air-pixel-art-red-giraffe-2026-12.md),
[cahaya volumetrik](../docs/riset/belajar-cahaya-volumetrik-pixel-art-red-giraffe-2026-12.md),
dan
[kamera pixel perfect](../docs/riset/belajar-kamera-pixel-perfect-red-giraffe-2026-12.md).

| Skill | Kapan dipakai | Alat / bukti |
|---|---|---|
| [`pixel-game-forge`](pixel-game-forge/SKILL.md) | Mulai, scope, audit, atau rilis game pixel dari ide sampai vertical slice | rubrik 12 poin, alur 6 langkah |
| [`pixel-art-forge`](pixel-art-forge/SKILL.md) | Art bible, palet, bidang/cahaya, tile seam, 9-slice UI, audit gambar | `pixel_art_audit.py`, `ui_slice_audit.py` |
| [`pixel-character-forge`](pixel-character-forge/SKILL.md) | Roster, konsep, sprite 24x32, walk 4 arah, portrait, logical tick | `pixel_sheet_audit.py` |
| [`pixel-sfx-forge`](pixel-sfx-forge/SKILL.md) | SFX, layer material, event sync, varian round-robin, bus, mix, audit WAV | `sfx_audit.py` |
| [`pixel-design-forge`](pixel-design-forge/SKILL.md) | Core loop, opsional mastery, feedback 4 beat, hysteresis, onboarding, playtest | kartu playtest, tabel metrik |
| [`pixel-level-forge`](pixel-level-forge/SKILL.md) | Blockout peta, wayfinding, landmark, jalur pulang, audit konektivitas | `level_audit.py` |
| [`pixel-vfx-forge`](pixel-vfx-forge/SKILL.md) | Efek code-drawn, windup/contact/recovery, hitstop, contact sheet | `pixel_vfx_audit.py` |
| [`pixel-qa-forge`](pixel-qa-forge/SKILL.md) | Baseline, build-look-fix, bidik bukti, eval skill, gerbang rilis | validator + eval runner |

## Cara pakai

1. Mulai dari `pixel-game-forge` untuk tugas baru; ia memilih craft yang perlu
   dibaca dan menyebut "Not for" supaya near-miss tidak nyasar.
2. Muat `references/` hanya saat detailnya dibutuhkan: sumber riset, template
   art bible, kontrak animasi, kontrak level, lembar event suara, kartu bug.
3. Jalankan alat ceknya dari root repo:

   ```bash
   python3 skills/scripts/validate_skills.py
   python3 skills/evals/run_trigger_evals.py --check --heuristic

   python3 skills/pixel-art-forge/scripts/pixel_art_audit.py \
     labs/pixel-skill-lab/screenshots/characters-sheet.png --max-colors 48 --max-isolated-pct 12
   python3 skills/pixel-art-forge/scripts/ui_slice_audit.py \
     labs/pixel-skill-lab/exports/panel.png --inset 8 --preview labs/pixel-skill-lab/exports/panel-stretched.png
   python3 skills/pixel-character-forge/scripts/pixel_sheet_audit.py \
     labs/pixel-skill-lab/exports/walk-awan.png --cell 24x32 --cols 4 --rows 4 --directions 4 --require-motion
   python3 skills/pixel-vfx-forge/scripts/pixel_vfx_audit.py \
     labs/pixel-skill-lab/exports/fx-sheet.png --cell 96x64 --cols 8 --meta labs/pixel-skill-lab/exports/fx.json
   python3 skills/pixel-level-forge/scripts/level_audit.py \
     labs/pixel-skill-lab/exports/level.map --walk GSDFP --start 10,9 --goal 14,2 --landmark 4,0 --landmark 16,9 --require-connected
   python3 skills/pixel-sfx-forge/scripts/sfx_audit.py \
     labs/pixel-skill-lab/exports/*.wav --max-peak-dbfs -1 --min-speaker-share 35 --max-attack-ms 60
   ```

4. Bukti lengkap lab ada di `labs/pixel-skill-lab/HASIL.md` dan
   `labs/pixel-skill-lab/audit.log`. Semua gambar dan suara di lab dibuat
   runtime, tanpa file aset di halaman.

## Bukti 28 Desember 2026

- `validate_skills.py`: 8 skill, 64 prompt eval, 0 masalah.
- `run_trigger_evals.py --check --heuristic`: 57/64 (89,1%), precision 0,710,
  recall 0,891; combo masih lemah (3/8) karena heuristik kantong-kata.
- `npm run check:skill-lab`: 48 cek Playwright PASS dan 9 grup audit Python
  PASS; angka lengkap di `labs/pixel-skill-lab/HASIL.md`.

## Batas eval

- `run_trigger_evals.py --heuristic` adalah pemeriksaan kosakata TF-IDF, bukan
  model judge. Angka routing model sungguhan belum dijalankan di repo ini.
- Angka audio membuktikan level, serangan, dan sebaran frekuensi, bukan bahwa
  suaranya enak didengar. Audisi telinga manusia tetap diperlukan.
- Skill sudah diuji pada Pixel Skill Lab; proyek game kedua dan Safari/iOS fisik
  belum diuji.
