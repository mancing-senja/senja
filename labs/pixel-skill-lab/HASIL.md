# Hasil Check Pixel Skill Lab

## Playwright (`npm run check:skill-lab`)

24 PASS, 0 FAIL, dua kali berturut-turut. Log mentah: `check.log`.

- Desktop 1280x900: 4 kartu karakter terisi, 8 tombol SFX, palet 39 warna,
  dunia 448x320 terisi dengan palet terkunci, toggle siluet, ganti karakter,
  toggle suasana malam, dialog lembar karakter, tanpa error halaman/console.
- HP 390x844 DPR 2: tidak ada overflow horizontal, target sentuh minimum 44 px,
  tap tombol utama mulai membidik lalu rilis di tengah pita emas dihitung kena.
- Loop: klik dan keyboard Spasi; 3 kena selesai dan tombol jadi `MAIN LAGI`;
  meleset tidak mengurangi progres, pesan tetap lembut.
- Suara: klik tombol memutar dan status berubah; semua 8 SFX diukur lewat
  `OfflineAudioContext` dari fungsi synthesizer yang sama.

## Metrik SFX (dari halaman lab)

| SFX | Durasi | Peak | RMS | Energi >=400 Hz | Clip |
|---|---:|---:|---:|---:|---:|
| Geser | 0.09 s | -13.4 dBFS | -29.0 dBFS | 99.6% | 0 |
| Pilih | 0.28 s | -11.9 dBFS | -23.0 dBFS | 100% | 0 |
| Lempar | 0.27 s | -12.1 dBFS | -32.1 dBFS | 81.4% | 0 |
| Pelampung | 0.20 s | -7.1 dBFS | -22.7 dBFS | 86.8% | 0 |
| Goda | 0.30 s | -13.6 dBFS | -25.0 dBFS | 76.9% | 0 |
| Tarik! | 0.39 s | -10.4 dBFS | -22.9 dBFS | 100% | 0 |
| Dapat ikan | 0.68 s | -9.7 dBFS | -22.5 dBFS | 100% | 0 |
| Meleset | 0.30 s | -14.8 dBFS | -26.9 dBFS | 62.5% | 0 |

Semua di bawah -1 dBFS, tanpa clipping, dan minimal 62,5% energi ada di
400 Hz ke atas (ambang tes 35%). Ini bukti level dan distribusi frekuensi,
BUKAN bukti telinga manusia bilang enak didengar.

## Audit gambar (`skills/pixel-art-forge/scripts/pixel_art_audit.py`)

- `screenshots/characters-sheet.png`: PASS, 1040x560, 35 warna terpakai dari
  palet 39 (batas 48), luma 12,7 sampai 242,5.
- 5 ubin 16x16: PASS semua, 3 sampai 5 warna per ubin, seam x/y: dock 0.00/0.99,
  sisanya 0.00 (batas 1.6). Log: `audit.log`.
- Uji alat SFX pada WAV 660 Hz sintetis 0,25 dtk: PASS, peak -7.99 dBFS, RMS
  -17.07 dBFS, 100% energi >=400 Hz, 0 clip.

## Apa yang belum diuji

- Audisi telinga manusia di speaker HP fisik, headphone, dan laptop.
- Safari/iOS dan Firefox.
- Playtest manusia untuk klaim "fun/relaxing"; mini-loop hanya contoh pola.
- Skill belum dicoba di proyek game lain di luar lab ini; itu langkah validasi
  berikutnya yang paling murah.
