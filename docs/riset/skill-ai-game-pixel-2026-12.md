# Riset Skill AI untuk Game Pixel (28 Desember 2026)

Pertanyaan: bagaimana cara membuat skill AI yang benar-benar membantu membuat
game pixel yang bagus, bukan cuma kumpulan prompt?

## Sumber yang dibaca

| Sumber | Yang diambil |
|---|---|
| Anthropic, Skill authoring best practices: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices | Skill ringkas, deskripsi jelas kapan dipakai, progressive disclosure ke `references/`, uji dengan permintaan nyata, `SKILL.md` jangan kepanjangan |
| crsolver/claude-pxl: https://github.com/crsolver/claude-pxl | Pixel art sebagai kode, preview tiap iterasi, setiap tanda di permukaan harus punya sebab material, hindari filler noise, 2 sampai 4 shade per material |
| mankidev/codixel: https://github.com/mankidev/codixel | Jangan gambar subjek organik kompleks dari imajinasi; pakai referensi atau seed yang disetujui, cek siluet, frame, dan preview sebelum menunjukkan |
| SummerEngine/summer pixel-art skill: https://github.com/SummerEngine/summer/blob/main/library/skills/pixel-art/SKILL.md | Pixel anchor: resolusi, palet, outline, shading; nearest filtering; tolak pseudo-pixel art yang blur |
| gamedev-skills/awesome-gamedev-agent-skills: https://github.com/gamedev-skills/awesome-gamedev-agent-skills | Router ke skill yang relevan, alur game-loop, create-game-assets, game-visuals, audio-design, game-feel, game-ui-ux; quality gate dan native-scale check |
| twglhk/gamedev-agent-skills: https://github.com/twglhk/gamedev-agent-skills | Satu craft per skill dengan ukuran angka; hero-design (slot roster, archetype + twist, siluet, cek satu detik); fx-craft (tiga beat, grayscale dulu, budget per kekuatan) |
| owoevan-dev/sfx-skill: https://github.com/owoevan-dev/sfx-skill | Desain dulu sebelum sintesis; layer transient/body/low/tail; material di decay; ukuran dan gaya; earcon 150 Hz sampai 5 kHz; varian; loudness dan small-speaker check; agen tidak bisa mendengar jadi manusia yang mengaudisi |

## Tujuh pola yang dipakai

1. **Skill itu router + gerbang, bukan ensiklopedia.** Deskripsi harus jelas
   kapan aktif; isi utama tetap pendek; detail berat masuk `references/`.
2. **Referensi dulu, baru gambar.** Untuk karakter atau subjek organik rumit,
   mulai dari referensi/seed yang disetujui dan iterasi sambil melihat preview.
   Jangan mengklaim hasil pertama sudah bagus.
3. **Kunci bingkai teknis.** Resolusi internal, skala integer, ukuran tile/aktor,
   palet, outline, dan arah cahaya dicatat sebelum aset bertambah.
4. **Nilai dulu, warna belakangan.** Uji grayscale dan siluet; satu bentuk
   besar per objek; tanda tekstur harus punya sebab; accents di bawah ~10%.
5. **Suara = informasi + material.** Transient/body/tail, naik untuk mulai atau
   hadiah, turun lembut untuk gagal netral, jangan buzzer; cek peak, clipping,
   energi di atas 400 Hz untuk speaker HP, lalu minta manusia mendengar.
6. **Desain yang ramah.** Satu loop, satu tombol utama, lapisan opsional tanpa
   hukuman, umpan balik dalam 100 ms, tiga beat juice, HUD satu pesan utama,
   target sentuh 44 px, dan playtest manusia sebelum klaim "fun/relaxing".
7. **Bukti di build asli.** Check otomatis, screenshot ukuran asli, audit angka,
   dan commit ke GitHub. Skill tanpa alat cek mudah jadi slogan.

## Bentuk yang dipilih: Pixel Forge (5 skill)

| Skill | Isi | Alat / bukti |
|---|---|---|
| `pixel-game-forge` | Router keluarga, alur 6 langkah, anti-slop, definition of done | checklist + rujukan |
| `pixel-art-forge` | Art bible, nilai/siluet, palet, tile seam, VFX budget | `scripts/pixel_art_audit.py` |
| `pixel-character-forge` | Slot roster, archetype + twist, siluet, rig 24x32, portret, QA cast | kartu karakter + lembar QA |
| `pixel-sfx-forge` | Palet bunyi, layer, makna, WebAudio, mix, varian | `scripts/sfx_audit.py` + resep WebAudio |
| `pixel-design-forge` | Loop, pilar, opsional mastery, juice, HUD, onboarding, playtest 8 pertanyaan | kartu playtest + tabel metrik |

Semuanya ditulis ulang dengan kata-kata sendiri; tidak ada instruksi panjang
yang disalin. Sumber lengkap per skill ada di `references/sources.md` masing-masing.

## Penerapan langsung: Pixel Skill Lab

Supaya bukan cuma dokumen, kelima skill dipakai membangun
`labs/pixel-skill-lab/` dari nol:

- 4 karakter orisinal 24x32 dengan siluet berbeda, 39 warna terkunci, outline
  1 px, baseline kaki tetap; toggle siluet, grayscale, dan skala game.
- Dunia ubin 16x16 yang beranimasi (air, rumput, pasir, dermaga, batu).
- 8 SFX WebAudio yang diukur lewat `OfflineAudioContext` saat halaman dibuka.
- Mini-loop Tepat Riak: satu tombol, pita emas 32%, 3 riak, meleset tidak
  mengurangi progres.
- Gerbang kualitas menampilkan angka nyata dan lembar karakter bisa dibuka.

Bukti: `labs/pixel-skill-lab/screenshots/desktop.png`,
`characters-sheet.png`, `mobile.png`, dan `tiles/*.png`; hasil
`tools/skill-lab-check.mjs`; audit `pixel_art_audit.py` (lembar 35 warna,
5 tile lolos seam) dan `sfx_audit.py` (uji nada 660 Hz, -7,99 dBFS, tanpa clip).

## Yang tidak dilakukan

- Tidak menyalin karakter, nama, sprite, atau sampel suara dari repositori
  sumber. Karakter lab (Awan, Tomo, Mira, Kibo) adalah fiksi orisinal.
- Tidak memakai model gambar/audio berbayar atau aset tanpa lisensi.
- Tidak mengklaim suara "enak didengar" hanya dari angka RMS; audisi telinga
  manusia tetap diperlukan.
- Tidak memasang puluhan skill pihak ketiga; yang diambil polanya, lalu
  ditulis ulang menjadi lima skill yang saling terhubung untuk proyek ini.
