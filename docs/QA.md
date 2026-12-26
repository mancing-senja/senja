# QA otomatis Senja

`scripts/qa-audit.mjs` menjalankan audit QA ujung-ke-ujung terhadap hasil
`npm run build` di Chromium headless. Skrip menyalakan server room sendiri
(`SENJA_DISABLE_PERSISTENCE=1`, tanpa menyentuh Supabase produksi), satu preview
dengan room, dan satu preview tanpa room untuk menguji mode solo.

## Menjalankan

```bash
npm run build
npm run qa                      # = node scripts/qa-audit.mjs
npm run qa -- --soft            # tetap keluar 0 walau ada bug terbuka (untuk triase)
```

Hasil tertulis di `qa-out/` (bawaan):

- `results.json` — semua cek beserta detailnya
- `summary.md` — ringkasan lulus/gagal/peringatan
- `screenshots/` — bukti visual tiap layar

Opsi lain: `--out <dir>`, `--url <preview online>` dan `--solo-url <preview
tanpa room>` (kalau tidak ingin skrip menyalakan server sendiri), serta
`QA_PORT`, `QA_ROOM_PORT`, `QA_SOLO_PORT`, `QA_DEAD_ROOM_PORT`.

Kode keluar `1` kalau ada cek yang gagal, `0` kalau semuanya lulus, `2` kalau
skrip tidak bisa mulai (mis. `dist/` belum ada atau port terpakai).

## Yang dicakup

1. **Statis** — bundel tidak merujuk domain luar, `index.html` tanpa CDN/skrip
   eksternal, catatan aksesibilitas canvas.
2. **Pemain baru desktop** — pembuat karakter (nama, pilihan, konfirmasi),
   gerak setelah mulai, muat ulang tidak memunculkan pembuat karakter lagi.
3. **Desktop online** — gerak panah dan batas dermaga, `AudioContext` aktif
   setelah gestur, jam server dan pencahayaan pagi/sore/malam, panel
   H/J/K/O/B, dialog NPC (dan regresi batas percakapan harian), tangkapan
   lewat jalur `handleCatch`, setor pesanan, beli bibit, preset R/F/T/Y,
   cangkul-tanam-siram di petak bersama server, catatan sejarah, jual di
   keranjang, hadiah panduan, lalu muat ulang dan bandingkan seluruh state.
4. **Memancing nyata** — lempar, tunggu, gigitan, strike, dan reel memakai
   state machine V2 dengan alat awal; tiap percobaan memakai profil baru
   karena perlawanan yang gagal bisa mematahkan alat.
5. **Kios pancing** — pindah tab dengan `Q` lalu beli umpan dengan `E`.
6. **Solo tanpa room** — panduan hari pertama sampai selesai, tumbuh 3 tahap
   dan panen (jam uji dipercepat), lewat tengah malam, setor 3/3 pesanan,
   muat ulang dan bandingkan state.
7. **HP (emulasi sentuh)** — layout 844x390 dan 667x375, mulai lewat tombol
   LEMPAR, D-pad sentuh, lembar MENU 14 tombol, UMPAN, tombol panel, layar
   potret, ukuran target sentuh.
8. **Room multipemain** — dua pemain bergabung, daftar pemain, sinkronisasi
   petak kebun, chat lewat WebSocket, dan pemain keluar.
9. **Ketahanan data lokal** — `localStorage` berisi JSON rusak, tipe salah,
   angka di luar batas, token/room asing, dan `senja.day` non-numerik.
10. **Performa (informasi)** — waktu boot, FPS, biaya simulasi per langkah,
    biaya render, heap, dan daftar resource.

## Yang tidak digantikan skrip ini

Angka performa di sini berasal dari renderer software (SwiftShader) di server
tanpa GPU, jadi **bukan** bukti target 60 fps di laptop/HP nyata. Sebelum
rilis tetap perlu:

- ukur FPS di laptop kelas bawah dan 1-2 HP Android nyata;
- uji telinga untuk musik/SFX dan volume di speaker HP;
- uji Safari/iOS dan browser lain di luar Chromium;
- uji NPC AI di deployment Vercel dengan kunci API yang aktif (di lokal
  `/api/npc-talk` dan `/api/npc-thought` mengembalikan 404 dan memakai dialog
  cadangan deterministik);
- uji room 8 pemain bersamaan, sesi panjang (kebocoran memori), dan
  aksesibilitas dengan pembaca layar;
- tinjauan manual layar lewat screenshot (panel, dialog, pencahayaan).

Jam dunia pada mode online mengikuti server sungguhan, jadi uji kecepatan jam
lokal ada di grup solo.

## Catatan regresi

Per commit `6795e03`, suite ini sengaja gagal pada dua cek yang mewakili bug
terbuka:

- **BUG-001** — `NPC_AI_REPEAT_TESTING = true` di
  `src/client/game/npc-conversation.ts`: percakapan kedua di hari yang sama
  tetap memanggil AI dan `met`/`lastDay` tidak tersimpan.
- **BUG-002** — `localStorage['senja.day']` yang bukan angka (mis. `abc`)
  membuat boot berhenti di layar "SENJA" dengan
  `Cannot read properties of undefined (reading 'warmth')`.

Setelah keduanya diperbaiki, `npm run qa` harus keluar 0 (selain peringatan
keseimbangan yang sifatnya keputusan desain).
