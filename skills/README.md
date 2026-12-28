# Pixel Forge — 5 Skill AI untuk Game Pixel

Keluarga skill lokal yang dibuat dari riset pola skill publik (lihat
[`docs/riset/skill-ai-game-pixel-2026-12.md`](../docs/riset/skill-ai-game-pixel-2026-12.md)),
lalu langsung dipakai membangun **Pixel Skill Lab**.

| Skill | Kapan dipakai |
|---|---|
| [`pixel-game-forge`](pixel-game-forge/SKILL.md) | Mulai/merakit game pixel dari ide, atau audit apakah hasilnya sudah layak |
| [`pixel-art-forge`](pixel-art-forge/SKILL.md) | Art bible, palet, tile, VFX, audit aset pixel |
| [`pixel-character-forge`](pixel-character-forge/SKILL.md) | Desain karakter, roster, sprite sheet, portret, animasi |
| [`pixel-sfx-forge`](pixel-sfx-forge/SKILL.md) | SFX, UI sound, WebAudio offline, mix, audit audio |
| [`pixel-design-forge`](pixel-design-forge/SKILL.md) | Core loop, rasa santai/asyik, juice, HUD, onboarding, playtest |

## Cara pakai

1. Untuk tugas baru, mulai dari `pixel-game-forge`; ia mengarahkan ke skill
   craft yang perlu dibaca.
2. Muat `references/` hanya saat detailnya dibutuhkan (sumber riset, template
   art bible, kartu karakter, kartu playtest, resep WebAudio).
3. Jalankan alat ceknya:
   - `python3 skills/pixel-art-forge/scripts/pixel_art_audit.py gambar.png --max-colors 48 --expect-size 1040x560`
   - `python3 skills/pixel-art-forge/scripts/pixel_art_audit.py tiles/*.png --seam`
   - `python3 skills/pixel-sfx-forge/scripts/sfx_audit.py cue.wav --max-peak-dbfs -1 --min-speaker-share 40`
   - `node tools/skill-lab-check.mjs` untuk bukti lab berjalan di desktop dan HP.

Kelima skill sudah didaftarkan sebagai skill lokal OpenBot lewat
`openbot.create_skill`, dan sumber kanonisnya disimpan di folder ini.
