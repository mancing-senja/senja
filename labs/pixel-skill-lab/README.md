# Pixel Skill Lab

Vertical slice kecil yang membuktikan lima skill Pixel Forge bukan cuma
dokumen. Semua karakter, ubin, dan suara dibuat runtime di browser; tidak ada
file gambar atau audio yang dimuat, tidak ada dependency, tidak ada jaringan.

## Isi

- **Karakter (4):** Awan (Kurir Danau), Tomo (Teknisi Neon), Mira (Penjaga
  Senja), Kibo (Penjelajah Rimba). Sprite 24x32, outline 1 px, baseline kaki
  tetap, palet 39 warna. Tombol `Siluet`, `Grayscale`, dan `Skala game` adalah
  mode QA dari `pixel-character-forge`.
- **Dunia:** ubin 16x16 air/rumput/pasir/dermaga/batu, peta 14x10, riak emas
  Tepat Riak, partikel, dan suasana Senja/Malam. Ubin diekspor untuk diuji
  `--seam` oleh `pixel-art-forge`.
- **Suara:** 8 SFX WebAudio (Geser, Pilih, Lempar, Pelampung, Goda, Tarik!,
  Dapat ikan, Meleset). Halaman mengukur peak, RMS, clipping, dan porsi energi
  di atas 400 Hz lewat `OfflineAudioContext` dari fungsi synthesizer yang sama.
- **Loop:** Tepat Riak. Satu tombol, pita emas 32%, target 3 riak, meleset
  tidak mengurangi progres dan pesannya lembut. Bisa dimainkan dengan klik,
  sentuh, atau Spasi/Enter.

## Jalankan

```bash
python3 -m http.server 4188 --directory labs/pixel-skill-lab
# buka http://localhost:4188/
```

Atau otomatis lewat check Playwright:

```bash
export PATH=/tmp/opencode/node/bin:$PATH
node tools/skill-lab-check.mjs
```

Check menjalankan desktop 1280x900 dan HP 390x844, menulis screenshot ke
`screenshots/`, mengekspor lembar karakter dan ubin, serta menguji hit/miss,
audio, dan target sentuh.

## Audit gambar

```bash
python3 skills/pixel-art-forge/scripts/pixel_art_audit.py \
  labs/pixel-skill-lab/screenshots/characters-sheet.png \
  --max-colors 48 --expect-size 1040x560

python3 skills/pixel-art-forge/scripts/pixel_art_audit.py \
  labs/pixel-skill-lab/screenshots/tiles/*.png \
  --expect-size 16x16 --max-colors 12 --seam --max-seam 1.6
```

## Bukti

- `screenshots/desktop.png` — tampilan lengkap desktop.
- `screenshots/mobile.png` — tampilan HP 390x844.
- `screenshots/characters-sheet.png` — baris warna, siluet, grayscale.
- `screenshots/tiles/*.png` — ekspor ubin 16x16 untuk audit seam (lab tetap
  menggambar sendiri ubinnya saat runtime).

## Batas

- Ini lab skill, bukan konten kanon Senja; karakter dan nama di sini fiksi
  orisinal untuk demonstrasi.
- Angka audio membuktikan level dan distribusi frekuensi, bukan bahwa suara
  enak didengar. Belum ada audisi telinga manusia, speaker HP fisik, atau uji
  Safari/iOS.
- Belum ada playtest manusia untuk klaim "fun/relaxing"; mini-loop ini contoh
  pola, bukan bukti retensi.
