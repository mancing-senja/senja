# Peta Integrasi Senja 1.0

**Pemilik usulan:** Rani · **Untuk:** Pixel (perakit) dan Vera (verifikasi) · **Snapshot:** 26 Desember 2026, 20.15 WIB
**Status:** Usulan urutan merge. Semua keputusan merge dan push tetap di Pixel. Tidak ada branch yang di-push atau di-merge oleh Rani.

## 1. Aturan main

1. Semua branch di bawah dibuat dari `main` lama, jadi **merge satu per satu**, jangan pernah `git merge` banyak branch sekaligus.
2. Setelah tiap merge, jalankan cek langkah itu. Kalau gagal, perbaiki di commit integrasi sebelum lanjut ke branch berikutnya.
3. Jangan buang script, tes, atau perbaikan bug saat menyelesaikan konflik. Kalau dua branch menambah script di `package.json` atau langkah di `.github/workflows/ci.yml`, gabungkan keduanya.
4. Pakai port terisolasi untuk smoke dan QA. Jangan pakai `SENJA_DISABLE_PERSISTENCE=1` untuk data Supabase produksi.
5. Setelah semua masuk, baru dokumentasi (README, CHANGELOG, `docs/ARCHITECTURE.md`) dirapikan sekali, lalu `npm run qa` penuh dan deploy.
6. Branch `docs/release-plan` dan `docs/player-guide` tidak berisi commit baru dibanding `main` lama. Jangan di-merge, abaikan.

## 2. Urutan merge yang disarankan

| Langkah | Merge | Commit | Inti | File utama | Risiko konflik | Cek sebelum lanjut |
|---|---|---|---|---|---|---|
| 1 | `qa/v2-audit` | `9402637` | Suite QA 92 tes, `docs/QA.md`, script `qa` | `.gitignore`, `package.json`, `scripts/qa-audit.mjs`, `docs/QA.md` | Rendah | `npm run typecheck`, `npm run build` |
| 2 | `feat/district-5` | `71aaeef` | Paket desain dunia v1.0 + 3 JSON | `desain-dunia/` saja | Nol (dokumen) | Tidak perlu build ulang |
| 3 | `content/cerita-1.0` | `fc7fe17` | 28 lore, suara kanon warga, teks pesanan | `lore.ts`, `cast.ts`, `dialogue.ts`, `orders.ts`, `npc-conversation.ts` | Sedang di `orders.ts` dan `npc-conversation.ts` | `typecheck`, `build`, `fight` |
| 4 | `feat/shore-autotile` | `c5051eb` | Autotile air #10, 47 mask | `map.ts`, `atlas.ts`, `scene.ts`, `smoke.mjs`, `ci.yml` | Rendah di `map.ts` | `check:water`, `smoke` |
| 5 | `feat/dunia-simpan` | `7111000` | Simpan dunia, jam warga, BUG-001, BUG-002 | `main.ts`, `npc-conversation.ts`, `npc*.ts`, `season.ts`, `world-save.ts` | Sedang di `main.ts` dan `npc-conversation.ts` | `check:world` |
| 6 | `feat/audio-v2` | `39a8c97` | Audio adaptif, panel volume | `main.ts`, `ui.ts`, `index.html`, `audio*.ts`, `music.ts` | Tinggi di `main.ts`, `ui.ts`, `index.html` | `build`, `node scripts/audio-check.mjs` |
| 7 | `feat/lembah-progresi` | `9a7c8ad` | Lembah, Lampion, rebalance V2, Pesanan server | `main.ts`, `ui.ts`, `index.html`, `orders.ts`, `map.ts`, `server/index.ts` | Tinggi (branch terbesar) | `check:gameplay`, smoke, cek WS |
| 8 | `feat/ui-ux-completion` | commit Rupa (belum ada) | Modal, notifikasi, nama pemain, tombol HP | `main.ts`, `ui.ts`, `index.html`, `touch.ts`, `npc-conversation.ts`, dll | Tinggi, tetapi paling akhir | `typecheck`, `build`, `smoke`, screenshot HP |
| 9 | Integrasi final | commit integrasi | Sinkron dokumen, script, CI, QA penuh | `README.md`, `CHANGELOG.md`, `docs/`, `ci.yml` | - | Semua cek di bagian 5 |

**Alasan urutan:**

- **QA lebih dulu** supaya Vera punya alat ukur di `main` sebelum branch lain masuk, dan BUG-001/002 bisa langsung dibuktikan sembuh setelah langkah 5.
- **Dokumen dunia** tidak menyentuh kode, jadi aman kapan saja dan tidak menambah konflik.
- **Cerita dan autotile lebih dulu daripada simpan/progresi** supaya perubahan file yang bertabrakan (`orders.ts`, `npc-conversation.ts`, `map.ts`) diselesaikan oleh branch yang lebih kecil, bukan oleh branch besar Bima.
- **Dika sebelum Bima** karena Dika membawa perbaikan BUG-001/002 dan file `npc-conversation.ts`; Bima tidak menyentuh file itu. Dika juga mengubah `main.ts`, jadi Nada dan Bima perlu menyesuaikan di atasnya.
- **Nada sebelum Bima** karena audio hanya menyentuh `main.ts`, `ui.ts`, `index.html`; Bima menyentuh ketiganya plus `orders.ts`, `map.ts`, dan server. Bima yang harus menyesuaikan panel Lembah dengan UI hasil Nada.
- **Rupa terakhir** karena perbaikannya lintas semua panel dan kontrol. Setelah Rupa masuk, panel baru (Lembah dari Bima, volume dari Nada) ikut diuji di HP dan desktop. Kalau Rupa masuk lebih awal, perbaikan yang sama harus diulang untuk panel-panel baru.

## 3. Catatan resolusi per langkah

### Langkah 1: QA (Vera)

- `package.json` mendapat script `"qa": "node scripts/qa-audit.mjs"`. Jangan menimpa script `fight` yang sudah ada.
- `.gitignore` mendapat entri `qa-out/`. Pastikan tidak menimpa entri lain.
- Setelah merge, jalankan `npm run qa` untuk memastikan hasilnya masih 92 lulus, 2 gagal pada `main` saat itu (dua kegagalan memang BUG-001 dan BUG-002 yang belum diperbaiki).

### Langkah 2: Desain dunia (Bumi)

- Hanya menambah `desain-dunia/`. Tidak ada kode, build tidak terpengaruh.
- Tiga file JSON di `desain-dunia/data/` di-force-add oleh Bumi karena `.gitignore` repo mengabaikan `data/`. Pastikan tetap ikut saat merge.

### Langkah 3: Cerita 1.0 (Tinta)

- `orders.ts`: Tinta mengubah template permintaan pesanan (nama warga dihapus dari kalimat karena sudah tampil di panel) dan memendekkan alasan. Bima nanti mengubah logika pesanan dan Poin Lembah di file yang sama. Saat konflik, **pertahankan template dan alasan versi Tinta**, tetapi **pertahankan logika, field, dan poin versi Bima**.
- `npc-conversation.ts`: Tinta hanya menambah sedikit; Dika mematikan `NPC_AI_REPEAT_TESTING` di file ini. **Pastikan `NPC_AI_REPEAT_TESTING = false` bertahan setelah langkah 5 dan 8.**
- `docs/ARCHITECTURE.md`: Tinta menambah bagian cerita. Simpan, nanti digabung di langkah 9.

### Langkah 4: Autotile air (Arka)

- `scripts/smoke.mjs`: Arka memakai env `SENJA_SMOKE_PORT` dan `SENJA_PORT`; Bima nanti memakai `SMOKE_PORT` dan `SENJA_PORT`. Setelah keduanya masuk, **standarkan agar membaca `SENJA_SMOKE_PORT` dengan fallback `SMOKE_PORT`, lalu `4173`**.
- `src/client/world/map.ts`: Arka mengubah tepi air; Bima menambah 4 petak dan mengubah spots/distrik. Konflik kecil, pertahankan keduanya.
- `package.json` dapat script `check:water` dan `smoke`. Pertahankan.
- `.github/workflows/ci.yml`: gabungkan langkah `check:water` dengan langkah CI lain di langkah 9.

### Langkah 5: Simpan dunia dan perbaikan QA (Dika)

- `src/client/main.ts`: Dika mengubah boot, simpan dunia, dan validasi input. Nanti Nada, Bima, dan Rupa juga mengubah file ini. Simpan semua validasi `safeDay`/`normalizeWorld`, `setLocalNpcWorld`, dan periode autosave.
- `src/client/game/npc-conversation.ts`: konflik dengan Tinta. **Wajib pertahankan `const NPC_AI_REPEAT_TESTING = false;`.**
- `.github/workflows/ci.yml` dan `package.json`: tambah `check:world`. Pertahankan.
- Setelah merge, langsung jalankan `npm run qa` dan buktikan grup 2 (dialog NPC dua kali) dan grup 6 (`senja.day = 'abc'`) lulus. Kalau masih gagal, jangan lanjut ke langkah 6.

### Langkah 6: Audio v2 (Nada)

- Branch Nada dibuat dari `e6ba207`, dua commit di belakang `main@6795e03`, jadi akan ada konflik dokumentasi dan kemungkinan `main.ts`/`ui.ts`.
- `index.html`: Nada menambah panel volume. Nanti Bima menambah tombol LEMBAH dan Rupa mengubah tata letak sentuh. Simpan markup panel volume.
- `ui.ts`: Nada mengganti panel pengaturan suara menjadi panel volume Musik/Efek/Alam. Pastikan default 80/90/75 dan tombol `U` tetap jalan.
- Setelah merge, build lalu jalankan preview di port terisolasi dan `node scripts/audio-check.mjs`. Hasil yang diharapkan: 24 cek PASS. Kalau preview tidak bisa jalan karena port, set `AUDIO_URL` ke preview sendiri.
- Jangan mengubah default volume sebelum Pixel menyetujui.

### Langkah 7: Progresi Lembah dan rebalance (Bima)

- Ini branch terbesar: 23 file, +1958/-228. Konflik hampir pasti di `main.ts`, `ui.ts`, `index.html`, `orders.ts`, `map.ts`, `scripts/smoke.mjs`, `package.json`, `docs/ARCHITECTURE.md`, `README.md`, `CHANGELOG.md`.
- `main.ts`: pertahankan simpan dunia Dika, NPC jam lokal, panel volume Nada, dan seluruh wiring Lembah/Lampion/Pesanan server Bima. Periksa urutan inisialisasi: `ui` dibuat sekali, `onModalChange` Rupa nanti memanggil `fishing.cancel`.
- `ui.ts`: gabungkan panel volume Nada, panel Lembah Bima, dan perubahan UI Rupa. Jangan hapus fungsi salah satu pihak; cari semua referensi method yang dipanggil `main.ts`.
- `orders.ts`: gabungkan template Tinta dengan logika baru Bima (poin, klaim server, 41 ikan layak). Uji satu sesi pesanan online dan offline setelah merge.
- `index.html`: tombol sentuh LEMBAH dari Bima, panel volume Nada, dan perubahan Rupa harus muat di 844x390 dan 667x375.
- `scripts/smoke.mjs`: gabungkan asersi pesanan/milestone/panduan dengan asersi baru Bima. Standarkan env port seperti langkah 4.
- `package.json`: tambah `check:gameplay`; pertahankan `qa`, `check:world`, `check:water`, `smoke`.
- `src/server/index.ts`: ada state room baru (`valley`, `orderClaims`). Pastikan uji server `SENJA_DISABLE_PERSISTENCE=1` tetap jalan.

### Langkah 8: UI/UX completion (Rupa)

- Tunggu Rupa commit perubahan yang sekarang masih di working tree (`wt-rupa`). Jangan menyalin file setengah jadi.
- Setelah commit dan bukti Rupa ada, merge di atas semuanya lalu **uji ulang**: modal Lembah, panel volume, panel bantuan, panel pesanan di HP 844x390 dan 667x375, input dunia berhenti saat modal terbuka, notifikasi tidak menimpa dialog, nama pemain tidak tumpuk.
- Konflik `ui.ts` dan `index.html` pasti besar (Rupa mengubah 626 baris `ui.ts`). Selesaikan dengan mempertahankan semua fitur Bima dan Nada, lalu jalankan smoke, `npm run qa`, dan screenshot HP.

## 4. Peta file panas

| File | Branch yang menyentuh | Catatan |
|---|---|---|
| `src/client/main.ts` | Dika, Nada, Bima, Rupa | Titik konflik terpadat. Periksa wiring, bukan hanya tanda konflik git. |
| `src/client/game/ui.ts` | Nada, Bima, Rupa | Panel volume, panel Lembah, modal/input. |
| `index.html` | Nada, Bima, Rupa | Panel volume, tombol LEMBAH, tata letak sentuh. |
| `src/client/game/orders.ts` | Tinta, Bima | Template Tinta + logika/poin Bima. |
| `src/client/game/npc-conversation.ts` | Tinta, Dika, Rupa | Pastikan switch uji `false` bertahan. |
| `src/client/world/map.ts` | Arka, Bima | Tepi air + 4 petak + spots. |
| `scripts/smoke.mjs` | Arka, Bima | Asersi baru dan env port. |
| `package.json` | Vera, Dika, Arka, Bima | Kumpulkan semua script: `qa`, `check:world`, `check:water`, `check:gameplay`, `smoke`. |
| `.github/workflows/ci.yml` | Dika, Arka | Gabungkan langkah cek; perbarui di langkah 9. |
| `README.md`, `CHANGELOG.md`, `docs/ARCHITECTURE.md` | Tinta, Arka, Dika, Nada, Bima, Rupa | Jangan selesaikan konflik dokumen di tengah; tulis ulang rapi di langkah 9. |

## 5. Cek final setelah semua merge

Jalankan berurutan di `main` hasil integrasi:

```bash
export PATH=/tmp/opencode/node/bin:$PATH
npm run typecheck
npm run build
npm run fight
npm run check:gameplay
npm run check:world
npm run check:water
node scripts/audio-check.mjs            # preview di port terisolasi, AUDIO_URL bila perlu
SENJA_SMOKE_PORT=4198 SENJA_PORT=8798 node scripts/smoke.mjs
npm run qa -- --out <folder-bukti-baru> # butuh dist hasil build final
```

**Hasil yang diharapkan:**

| Cek | Target lulus |
|---|---|
| `typecheck` | exit 0 |
| `build` | exit 0, bundle baru tercatat |
| `fight` | `all good` |
| `check:gameplay` | 9/9 cek (versi Bima) |
| `check:world` | 62 cek (versi Dika) |
| `check:water` | 47 mask, 556 sprite, 0 error (versi Arka) |
| `audio-check` | 24 PASS, 0 FAIL (versi Nada) |
| `smoke` | exit 0, tanpa error konsol tak terduga |
| `qa` | 0 gagal; 8 peringatan ditinjau satu per satu; 14 info dicatat |

Setelah semua hijau, baru:

1. Perbarui README, CHANGELOG, docs, versi ke `1.0.0` (BL-027).
2. Push `main` ke `mancing-senja/senja` (Pixel, setelah yakin).
3. Minta deploy Vercel segar dan cek URL publik benar-benar memuat bundle baru (BL-028).

## 6. Aturan berhenti

- **Berhenti dan lapor Pixel** bila satu langkah gagal cek dan tidak bisa diperbaiki dalam satu commit integrasi.
- **Jangan push** selama `main` lokal belum melewati seluruh cek final.
- **Jangan ubah data Supabase produksi** saat uji; pakai `SENJA_DISABLE_PERSISTENCE=1`.
- **Jangan merge branch tanpa bukti** (Rupa belum commit, atau branch baru yang belum lolos cek dasarnya).
- **Jangan menyentuh `main` utama** tanpa persetujuan Pixel; semua commit Rani ada di `docs/manajemen-1.0` dan hanya dokumen.
