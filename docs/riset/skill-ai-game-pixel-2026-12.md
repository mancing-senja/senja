# Riset Skill AI untuk Game Pixel (edisi 2, 28 Desember 2026)

Pertanyaan awal: bagaimana membuat skill AI yang benar-benar membantu membuat
game pixel yang bagus, bukan cuma kumpulan prompt? Setelah ronde pertama
(lima skill + Pixel Skill Lab 01), pemilik menilai hasilnya masih kurang dan
meminta riset lebih luas di GitHub dan repo cloud, lalu implementasi ulang.

## Ringkasan keputusan

- Ronde 2 menambah 8 skill menjadi keluarga **Pixel Forge 2.0**:
  `pixel-game-forge`, `pixel-art-forge`, `pixel-character-forge`,
  `pixel-sfx-forge`, `pixel-design-forge`, `pixel-level-forge`,
  `pixel-vfx-forge`, dan `pixel-qa-forge`.
- Setiap skill sekarang punya "Use when" dan "Not for" di deskripsi, detail
  bertahap di `references/`, dan 6 alat Python yang bisa gagal (exit 1).
- Ada 64 prompt eval routing (should, near-miss, combo, none), validator
  struktur, dan pemeriksaan heuristik TF-IDF. Heuristik ini bukan model judge.
- Skill diterapkan langsung ke **Pixel Skill Lab 02: Dermaga Senja**, sebuah
  mini-game offline di 3 berkas (HTML, CSS, JS) tanpa file aset runtime:
  karakter 4 arah dengan walk cycle, peta 18x12, cahaya 2D terhitung yang
  di-snap ke 39 warna, 4 VFX tiga beat, 9-slice UI, 10 SFX dengan varian,
  kartu koleksi, dan auto-walk satu tombol.
- Bukti akhir: 48 cek Playwright PASS dan 9 grup audit Python PASS. Semua angka
  mentah ada di `labs/pixel-skill-lab/check.log` dan `audit.log`.

## Sumber ronde 1 (sudah dipakai versi 1)

| Sumber | Yang diambil |
|---|---|
| Anthropic, Skill authoring best practices: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices | Skill ringkas, deskripsi jelas, detail ke `references/`, uji dengan permintaan nyata |
| gamedev-skills/awesome-gamedev-agent-skills: https://github.com/gamedev-skills/awesome-gamedev-agent-skills | Router, game loop, trigger eval, cek skala native |
| twglhk/gamedev-agent-skills: https://github.com/twglhk/gamedev-agent-skills | Satu craft per skill dengan angka dan cara cek |
| owoevan-dev/sfx-skill: https://github.com/owoevan-dev/sfx-skill | Desain sebelum sintesis, layer suara, audisi manusia |
| crsolver/claude-pxl: https://github.com/crsolver/claude-pxl | Pixel art sebagai kode, preview tiap iterasi, tiap tanda punya sebab |
| mankidev/codixel: https://github.com/mankidev/codixel | Referensi dulu untuk subjek rumit, cek siluet dan frame |
| SummerEngine/summer pixel-art skill: https://github.com/SummerEngine/summer/blob/main/library/skills/pixel-art/SKILL.md | Pixel anchor, nearest filtering, tolak pseudo-pixel art |

## Sumber ronde 2: GitHub publik

Pencarian dilakukan lewat GitHub API dan direktori skills.sh pada 28 Desember
2026. Bintang dan jumlah instal adalah snapshot saat itu, bukan ukuran mutu.

| Sumber | Temuan yang dipakai |
|---|---|
| xikhar/pixelcore (3.853 bintang): https://github.com/xikhar/pixelcore | Frame = tumpukan bidang dengan bentuk, form, material, dan operator cahaya; cahaya dihitung lalu di-snap ke palet; 70% tenang dan 30% detail; gerakan dalam piksel utuh; putaran build-look-fix dengan batas waktu; cek kuantitatif |
| patch-gg/pixelfx (14.359 bintang): https://github.com/patch-gg/pixelfx | Efek sebagai kode dengan buffer warna dan cahaya; act windup/contact/freeze/recovery; seed deterministik; one-shot berakhir kosong; contact sheet dan metadata |
| layerai/skills: https://github.com/layerai/skills | Grid dan palet ditulis sebagai angka; satu siklus penuh dalam satu sheet; canvas tetap dan anchor bawah-tengah; 9-slice berornamen hanya di sudut, tengah polos, tanpa teks |
| unity-technologies/skills: https://github.com/unity-technologies/skills | Baseline sebelum mengubah, pixel-perfect camera, sprite import metadata, sitasi dokumen sesuai versi |
| cayden970207/nb3-pixel-craft (1.997 bintang): https://github.com/cayden970207/nb3-pixel-craft | Pemisahan layer/paper-doll, ekstraksi fixed-slot, boneka 2-bone IK, panduan gerak hidup |
| ndragun92/gamedev-craft (451 bintang): https://github.com/ndragun92/gamedev-craft | Kasus evaluasi manual realistis, state trace, histeresis, ambang peringatan dari data, uji aksesibilitas dan reduced motion, label "traced" versus "reproduced" |
| fagemx/gstack-game (101 bintang): https://github.com/fagemx/gstack-game | Rubrik mutu skill, rantai umpan balik 4 beat, tabel dead time, protokol status |
| jammyfu/open-game-skills: https://github.com/jammyfu/open-game-skills | Sel pose dipetakan ke tick logika; hitbox terpisah dari sprite; hitstop menahan pose tanpa hit ganda |
| Serion89/gamedev (206 bintang): https://github.com/Serion89/gamedev | Layer suara sejajar dalam 5 ms, round robin 3 sampai 4 take, target loudness per platform, true peak, pengecualian chiptune yang disengaja |
| bianbianzhu/procedural-sfx: https://github.com/bianbianzhu/procedural-sfx | Resep berbasis material, daftar event sinkron animasi, metrik serangan/centroid/pita, laporan masking |
| playableintelligence/game-creator: https://github.com/playableintelligence/game-creator | Bus WebAudio tanpa dependency, unlock malas, mute persisten, sequencer |
| gamezxz/pixel-art-studio: https://github.com/gamezxz/pixel-art-studio | Contoh sprite dan lembar animasi yang dihasilkan kode |
| owoevan-dev/sfx-skill dan patch-gg/pixelfx lewat skills.sh: https://www.skills.sh/search?q=pixel | Daftar teratas membantu menemukan kandidat; angka instal dipakai hanya untuk urutan penelusuran |

Contoh snapshot skills.sh: `layer-pixel-art` 7.712 instal, `pixelcore` 3.365,
Unity `2d-pixel-perfect` 4.757, `game-feel` 45.055, `game-ui-ux` 44.703,
`audio-design` 38.065, `procedural-sfx` 200.

## Sumber ronde 2: repo cloud dan platform

Repo resmi vendor cloud banyak berisi skill API/infrastruktur, bukan skill game
pixel. Yang diambil adalah cara mengemas dan menguji skill:

| Repo | Isi yang relevan |
|---|---|
| cloudflare/skills: https://github.com/cloudflare/skills | SKILL.md ditemani skrip validasi, test, dan cek blok referensi |
| vercel-labs/agent-skills: https://github.com/vercel-labs/agent-skills | Test dan fixture tingkat paket di sekitar panduan skill |
| vercel-labs/skills: https://github.com/vercel-labs/skills | CLI pencarian skill, skrip validasi, type-check |
| google/skills: https://github.com/google/skills | Skrip verifikasi yang menempel pada skill |
| microsoft/skills: https://github.com/microsoft/skills | SKILL.md berpasangan dengan skrip snapshot, test, dan laporan |
| openai/skills: https://github.com/openai/skills | Katalog terkurasi dengan skrip, referensi, template |
| anthropics/skills: https://github.com/anthropics/skills | Koleksi Agent Skills publik, template, eval, spec |
| google-gemini/gemini-skills: https://github.com/google-gemini/gemini-skills | Skill dengan skrip helper yang bisa diperiksa |

Pelajaran utamanya: skill yang bagus datang dengan alat yang bisa dijalankan,
contoh keluaran, batas yang jelas, dan pengujian. Karena itu Pixel Forge 2.0
menambah validator, dataset trigger, dan audit untuk tiap jenis artefak.

## Celah versi 1 yang ditutup

| Celah v1 | Perbaikan v2 |
|---|---|
| 5 skill, 2 skrip, banyak prose | 8 skill, 6 skrip audit Python, 1 validator, 1 runner eval |
| Tidak ada eval routing | 64 prompt (32 should, 16 near-miss, 8 combo, 8 none) + cek heuristik |
| Karakter belum punya walk cycle dan audit sheet | Walk 4 arah x 4 frame, `pixel_sheet_audit.py`, baseline baris 31 |
| Tidak ada skill VFX atau level | `pixel-vfx-forge` + `pixel_vfx_audit.py`; `pixel-level-forge` + `level_audit.py` |
| UI belum diuji stretch | Tekstur 9-slice 24x24, preview 3 lebar, `ui_slice_audit.py`, kontras ikon 5.9:1 |
| Lab hanya dunia ubin statis dan bar timing | Mini-game Dermaga Senja: jalan 4 arah, peta 18x12, 3 titik riak, kartu, auto-walk |
| Cahaya hanya overlay CSS | Cahaya ambient + 3 lentera + riak + pemain dihitung per 2 px, di-snap ke palet |
| SFX tanpa serangan/centroid/varian | 10 SFX, 3 varian untuk Geser dan Pelampung, audit attack/centroid/pita, ekspor WAV |
| Riset belum menyentuh repo cloud | 8 repo cloud/platform dan direktori skills.sh dibedah |

## Yang diterapkan di Pixel Skill Lab 02

- **Karakter:** 4 aktor orisinal (Awan, Tomo, Mira, Kibo), 24x32, 39 warna,
  outline 1 px, 4 arah, 16 frame per aktor. Audit JS dan Python: baseline 31,
  drift 0, tanpa frame kembar.
- **Dunia dan level:** peta 18x12 (16 px per ubin), 176 sel walkable semuanya
  tersambung, 4 landmark, 3 titik riak, 0 dead end, jalur spawn ke gerbang 14
  langkah. Semua tile lolos seam (rasio maksimum 1.36, ambang 1.6).
- **Cahaya:** ambient + 3 lentera + riak + lampu pemain; raycast visibilitas
  pada grid 2 px; warna dasar dikali cahaya lalu di-snap ke 39 warna. Rasio
  hangat lentera 1.55 di senja, luma lentera +89% di senja dan +132% di malam.
  Kanvas dunia memakai 36 sampai 37 warna dari 39 palet, tergantung fase riak.
- **VFX:** 4 efek (cast, rippleHit, catch, miss), 8 frame 12 fps, frame 2
  adalah contact dengan energi luma tertinggi, frame 7 kosong. Hitstop 3 tick
  (50 ms) saat Tepat Riak; simulasi berhenti, UI tetap jalan.
- **UI:** panel 9-slice 24x24 inset 8, sudut utuh di lebar 110/180/250, tengah
  1 warna, 5 ikon 16x16 diperbesar 2x, kontras minimum 5.9:1.
- **Suara:** 10 SFX WebAudio, semua di bawah -1 dBFS (puncak -7.09 sampai
  -14.85), 0 clipping, onset attack 7.75 sampai 9.31 ms, centroid 475.8 sampai
  2638.6 Hz, energi >=400 Hz 60.1% sampai 100%. Geser dan Pelampung punya 3
  varian dengan selisih waveform minimum 140.4% (ambang 5%).
- **Desain:** loop satu tombol, pita emas 32%, meleset tidak mengurangi kartu
  atau progres, otomatis jalan ke riak berikutnya, kartu tersimpan lintas reload.

## Bukti dan batas

- `npm run check:skill-lab`: 48 cek Playwright PASS (desktop 1280x900, HP
  potret 390x844, HP lanskap 844x390, reduced motion, reload, keyboard, D-pad,
  touch, auto-walk, 3 tangkapan, ekspor artefak) lalu 9 grup audit Python PASS.
- `python3 skills/scripts/validate_skills.py`: 8 skill, 64 prompt eval, 0 masalah.
- `python3 skills/evals/run_trigger_evals.py --check --heuristic`: 57/64
  (89.1%), precision 0.710, recall 0.891; should 96.9%, near-miss 93.8%,
  combo 37.5%, none 100%. **Ini cuma pemeriksaan kosakata TF-IDF, bukan model
  judge.** Combo lemah karena router kantong-kata tidak memahami dua maksud
  sekaligus. Uji model sungguhan belum dijalankan.
- Audit gambar/audio membuktikan struktur, level, dan sebaran frekuensi, bukan
  bahwa tampilan enak dipandang atau suara enak didengar. Belum ada audisi
  telinga manusia, speaker HP fisik, Safari/iOS, Firefox, atau playtest manusia.
- Skill dan lab belum diuji di proyek game kedua. Lab ini fiksi orisinal untuk
  demonstrasi, bukan kanon konten Senja. Kode produksi Senja tidak diubah di
  PR ini supaya tidak bentrok dengan PR tim yang masih terbuka.

## Peta berkas

- `skills/`: 8 skill, referensi, 6 skrip audit, validator, eval.
- `labs/pixel-skill-lab/`: `index.html`, `lab.css`, `lab.js` (runtime), `exports/`
  (sheet, peta, panel, WAV), `screenshots/`, `check.log`, `audit.log`, `HASIL.md`.
- `tools/skill-lab-check.mjs`: Playwright + ekspor bukti.
- `tools/forge-audit.mjs`: menjalankan semua validator dan audit Python.
