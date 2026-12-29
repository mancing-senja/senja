# Status Rilis dan Penyimpanan

Catatan ini menyimpan status operasional Senja di GitHub, supaya tidak perlu
menumpuk data kerja di memori OpenBot atau berkas lokal.

## Aturan penyimpanan

- GitHub `mancing-senja/senja` adalah database utama dan tempat penyimpanan
  utama untuk keputusan, dokumen, kode, status rilis, dan bukti ringkas.
- Setiap pekerjaan yang selesai langsung di-commit dan di-push ke GitHub.
  Setelah itu, hapus memori OpenBot dan berkas sementara yang sudah tidak
  diperlukan. Jangan menyimpan arsip kerja panjang di memori.
- Data besar seperti tangkapan layar, log mentah, atau berkas sementara boleh
  tetap di folder bukti lokal, tetapi ringkasan dan rujukannya ada di repo.
- Rahasia (token, kunci API, kredensial) tidak boleh masuk repo, chat, atau
  tabel bersama.

## Status per 27 Desember 2026

- **Main:** `0de6c58` (setelah PR #67 desain, #68 Mancing Hidup, #69 suara
  Lagu Danau, dan #70 visual Air yang Hidup di-merge).
- **Build:** `assets/index-CFiACC2P.js` (588.744 byte).
- **Online solo/offline (hosting statis OpenBot, 16 berkas, aktif sampai
  26 Januari 2027):**
  https://senja-kolam-sore-game-mancing-santai-di-kampung-ey7r2pkar4.openbot.site
- **Online lengkap dengan room WebSocket (Cloudflare Quick Tunnel, aktif saat
  dicatat):**
  https://fixtures-prototype-copying-arrange.trycloudflare.com
  Quick Tunnel bergantung pada proses server dan `cloudflared` di mesin
  OpenBot. Kalau proses restart, URL dapat berganti; perbarui bagian ini.
- **Vercel:** tidak dipakai karena token tersimpan ditolak. Situs lama
  `senja-zeta.vercel.app` masih memakai bundle lama.
- **Cek:** CI `main` sukses setelah merge #70; cek murni `fight`,
  `check:gameplay` (9), `check:mancing` (6), `check:mancing-audio` (11) lolos.
  Uji browser fitur dan WebSocket dua pemain lolos di kedua tautan online.
- **Batasan:** `check:ui` penuh dan `audio-check` browser belum dijalankan
  ulang di `main` gabungan ini; belum ada playtest manusia; room online
  memakai penyimpanan memori server tanpa Supabase.

## Pixel Forge 2.0 dan Pixel Skill Lab 02 (28 Desember 2026)

- Delapan skill lokal Pixel Forge (`pixel-game-forge`, `pixel-art-forge`,
  `pixel-character-forge`, `pixel-sfx-forge`, `pixel-design-forge`,
  `pixel-level-forge`, `pixel-vfx-forge`, `pixel-qa-forge`) ada di `skills/`,
  dengan validator, 64 prompt eval routing, dan 6 skrip audit Python.
- Lab playable **Dermaga Senja** ada di `labs/pixel-skill-lab/` dan online di
  https://senja-kolam-sore-game-mancing-santai-di-kampung-ey7r2pkar4.openbot.site/skill-lab/
  Isinya: karakter 4 arah, peta 18x12, cahaya terhitung, 4 VFX, 9-slice UI,
  10 SFX WebAudio dengan varian, kartu koleksi, dan loop mancing satu tombol.
- Riset dan sumber ronde 2 (GitHub, repo cloud, skills.sh):
  `docs/riset/skill-ai-game-pixel-2026-12.md`.
- Bukti: `labs/pixel-skill-lab/HASIL.md` (48 cek Playwright, 9 grup audit
  Python, log di `check.log` dan `audit.log`, artefak di `exports/`).
- Batas: eval routing baru heuristik TF-IDF (bukan model judge); belum ada
  audisi telinga manusia, uji perangkat fisik/Safari, atau playtest manusia.

## Catatan belajar video (29 Desember 2026)

- Pemahaman video "Pixel Art Tutorial: The Ultimate STYLIZED tileset
  tutorial" (Penusbmic, 22 menit 27 detik) dicatat di
  `docs/riset/belajar-tileset-stylized-penusbmic-2026-12.md`.
- Isinya: alur tujuh tahap dari blockout 16x16, pita bawah, retak halus, ubin
  32x32, motif, dekorasi, sampai tembok dan bayangan jatuh; prinsip yang
  ditangkap; peta celah terhadap Pixel Forge dan lab.
- Pemahaman video "Pixel Art Tutorial - The Ultimate character design
  workflow tutorial" (Penusbmic, 30 menit 14 detik) dicatat di
  `docs/riset/belajar-character-design-penusbmic-2026-12.md`.
- Isinya: alur enam tahap dari siluet cepat, shading dua nilai, penilaian
  biaya animasi, warna dan variasi, detail akhir, sampai pemecahan layer untuk
  animasi; cara kerja klien; prinsip yang ditangkap; peta celah terhadap skill
  karakter dan lab.
- Pemahaman video "The Secret to Crisp 3D Pixel Art Rendering | Pixel Perfect"
  (Red Giraffe, 11 menit 43 detik) dicatat di
  `docs/riset/belajar-render-3d-pixel-art-red-giraffe-2026-12.md`.
- Isinya: render dua tahap point filtering untuk tepi tajam, kuantisasi palet
  di CIE Lab versus RGB, palet sebagai data yang bisa ditukar, dan catatan
  celah bahwa `snapPalette` di lab masih memakai jarak RGB berbobot.
- Pemahaman video "Drawing the Line on 3D Pixel Art | Pixel Perfect"
  (Red Giraffe, 10 menit 48 detik) dicatat di
  `docs/riset/belajar-outline-3d-pixel-art-red-giraffe-2026-12.md`.
- Isinya: outline selektif dari depth dan normal buffer di grid rendah,
  koreksi depth linear, pencarian tetangga untuk garis 1 px, kegagalan outline
  seragam di adegan ramai, dan mask berlapis yang menghormati oklusi; catatan
  celah bahwa lab sudah membatasi outline ke karakter tetapi belum punya
  kebijakan garis tertulis di `pixel-art-forge`.
- Pemahaman video "How I Created Pixel Art Oceans | Pixel Perfect"
  (Red Giraffe, 13 menit 34 detik) dicatat di
  `docs/riset/belajar-air-pixel-art-red-giraffe-2026-12.md`.
- Isinya: air planar sebagai lima lapisan (warna adegan, gradasi air dari
  kedalaman, buih pantai dari selisih kedalaman, peta detail bergulir, buih
  permukaan dari noise), ditambah gerak dua gelombang tegak lurus dan refleksi
  lewat kamera cermin dengan matriks pantul; catatan celah bahwa Senja sudah
  berlapis tetapi air lab masih warna rata tanpa gradasi kedalaman.
- Pemahaman video "Volumetric Lighting in Pixel Art?! | Pixel Perfect"
  (Red Giraffe, 11 menit 7 detik) dicatat di
  `docs/riset/belajar-cahaya-volumetrik-pixel-art-red-giraffe-2026-12.md`.
- Isinya: bayangan awan dunia lewat langit virtual, proyeksi balik kedalaman,
  dan mask bayangan global; pita bertingkat sebagai pengganti blur; ray marching
  untuk god rays beserta masalah noise dan blur yang belum tuntas; catatan
  celah bahwa lab sudah menghitung cahaya 2D lalu snap palet tetapi belum punya
  bayangan awan atau berkas cahaya.
- Pemahaman video "How I solved my biggest pixel art problem | Pixel Perfect"
  (Red Giraffe, 11 menit 40 detik) dicatat di
  `docs/riset/belajar-kamera-pixel-perfect-red-giraffe-2026-12.md`.
- Isinya: tabrakan grid rendah dengan layar tinggi, snap kamera yang stabil
  tetapi patah-patah, solusi memisahkan kamera render dari bidang render
  texture yang digeser memakai sisa pembulatan, serta rotasi yang diakui belum
  tuntas dan tiga obat yang mengorbankan ketajaman; catatan bahwa Senja dan
  lab sudah membulatkan kamera ke piksel dan belum memakai lapisan geser
  sub-piksel.
- **Berkas pengetahuan untuk AI:** ringkasan ketujuh video dalam bentuk
  Markdown ada di `docs/riset/pelajaran-video-pixel-2026-12.md` dan indeks
  mesinnya di `docs/riset/pelajaran-video-pixel-2026-12.json`. Keduanya bukan
  PDF, supaya agen bisa membaca, mencari, dan menautkannya langsung. Pack ini
  ditautkan dari `AGENTS.md`, `skills/README.md`, `pixel-game-forge`, dan
  empat skill terkait (art, character, level, vfx).
- Cek pack: JSON valid berisi 7 video dan 45 aturan, semua tautan laporan dan
  video cocok, tanpa em dash. `validate_skills.py` PASS 8 skill, 64 prompt
  eval, 0 masalah; eval heuristik tetap 57/64 (89,1%).
- Status: laporan pemahaman. Belum diterapkan ke lab atau kode produksi; skill
  hanya mendapat tautan dan ringkasan pelajaran di pack tersebut.

## Kasir 24: Batas Kota dan Jalur Raya (29 Desember 2026)

- Proyek permainan kasir pixel ada di `proyek/kasir-24-batas-kota/`.
  Berkas main tunggal: `proyek/kasir-24-batas-kota/kasir-24-batas-kota-pemain.html`.
  Sumber dan uji lengkap ada di folder kerja
  `/var/lib/openbot/OpenBot/Shared/studio-pixel/kasir-24-batas-kota/`.
- Tujuh pelajaran video sudah diterapkan ke build 3.0 "Batas Kota" lewat modul
  dekor tanah, outline aktor, OKLab, air berlapis, bayangan awan, berkas cahaya,
  lampu berpita, dan kebijakan kamera grid. Laporan:
  `proyek/kasir-24-batas-kota/laporan-pelajaran-video-2026-12.md`.
- Versi 4.0 menambah mode **Jalur Raya** di atas game inti: peta wilayah
  Batas Kota Raya 960 x 540, 7 jalur transit, 18 stasiun, 19 karakter
  Paperdoll Koleksi 100, 6 babak, 18 kisah warga, tiket dan perjalanan, bonus
  bintang kasir, ending Penjaga Jalur Raya, UI kertas hangat, serta dukungan
  desktop, HP, dan file tunggal offline. Rancangan:
  `proyek/kasir-24-batas-kota/peta-jalur-raya.md`; laporan:
  `proyek/kasir-24-batas-kota/laporan-jalur-raya-2026-12.md`.
- Online di URL lama yang sama:
  https://kasir-24-lembah-kecil-game-pixel-art-open-world-3uzexc9uw3.openbot.site
  (30 hari sejak 29 Desember 2026, bisa diperpanjang dengan publish ulang).
- Bukti: `tests/raya.js` lulus untuk desktop, integrasi game utama, HP
  390 x 844, empat ukuran layar lain, dan offline; uji `lessons`, `logic`,
  `edge`, `mobile`, `capture`, dan `playthrough` juga lulus di kode final.
- Batas: belum ada uji manusia, HP fisik, Firefox, atau Safari; Jalur Raya
  adalah lapisan peta perjalanan dan cerita, bukan dunia top-down baru.

## Rujukan

- [README.md](../README.md)
- [docs/MANCING-HIDUP.md](MANCING-HIDUP.md)
- [docs/QA.md](QA.md)
