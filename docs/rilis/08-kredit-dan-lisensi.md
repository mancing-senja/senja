# 08. Kredit dan Lisensi

**Status:** Draf. Nama kredit publik, urutan nama, dan kontak menunggu keputusan pemilik.
**Basis:** `piagam-tim.md` (Studio Pixel), `README.md`, `LICENSE`, `package.json`, `package-lock.json` di `main@6795e03` dan `main@cb8b71e` (27 Desember 2026).

---

## 1. Kredit tim

Semua nama di bawah adalah nama kerja internal Studio Pixel. Pemilik menentukan apakah nama ini dipakai di kredit publik, diganti nama manusia, atau ditulis sebagai "Studio Pixel".

| Peran | Nama kerja | Kontribusi utama di Senja |
|---|---|---|
| Ketua, routing, integrasi kode | Pixel | Visi produk, integrasi branch, laporan akhir |
| Produksi, roadmap, risiko | Rani | Rencana induk 1.0, backlog, peta integrasi, log keputusan |
| Desain sistem, ekonomi, balancing | Gagas | Pilar dan core loop, sistem Pesanan, Milestone, Pemulihan Lembah, Lampion, angka balancing |
| Desain dunia dan level | Bumi | Atlas, POI, rute, ruang eksplorasi, usulan distrik kelima |
| Arsitektur teknis | Arka | Autotile tepi air, arsitektur, cache, build dan deploy |
| Programmer gameplay | Bima | Fishing V2, Pesanan, Milestone, Pemulihan Lembah, Malam Lampion, rebalance |
| Programmer dunia dan simulasi | Dika | Simpan dunia, sinkron jam, NPC, perbaikan BUG-001 dan BUG-002 |
| Seni pixel | Palet | Palet, sprite, tileset, arah visual, halaman Benteng Lama dan Dermaga Neon; di `main@cb8b71e` palet 78 inti + 34 aksen Afterglow |
| UI dan UX | Rupa | Alur layar, HUD, dialog, kontrol sentuh, aksesibilitas |
| Cerita dan teks | Tinta | Dunia, 23 warga, 24 ke 28 catatan sejarah, dialog, pesan |
| Suara dan musik | Nada | 4 tema adaptif, ambience, SFX, panel volume |
| QA dan rilis | Vera | Audit QA desktop, HP, room, simpan, rilis |
| Riset dan komunitas | Sari | Riset pasar, positioning, instrumen playtest, kit rilis, umpan balik |

**Kontributor lain:** `[ISI NAMA KONTRIBUTOR LUAR TIM, PENGUJI, ATAU PELAPOR BUG YANG MEMBERI IZIN; JANGAN TAMBAH TANPA IZIN]`

**Pemilik proyek:** `[ISI NAMA ATAU "Studio Pixel" SESUAI KEPUTUSAN PEMILIK]`

---

## 2. Pernyataan aset orisinal

Berdasarkan `README.md` dan kode di `main@6795e03`:

- **Sprite dan dunia:** mayoritas aset gambar runtime dibuat sebagai data di kode lalu dipanggang menjadi atlas saat boot (`src/client/art/`). Di `main@cb8b71e` palet berisi 112 warna (78 inti + 34 aksen Afterglow); angka final menunggu keputusan visual 1.0. Tidak ada file sprite eksternal yang diunduh saat bermain.
- **Potret:** file PNG di `public/art/portraits/` adalah aset authoring atau template untuk potret, bukan pengganti atlas runtime. `[AUDIT AKHIR PALET: pastikan semua berkas di public/art/portraits/ dibuat sendiri dan tidak memuat bahan berhak cipta.]`
- **Audio:** musik, ambience, dan efek suara disintesis saat runtime lewat WebAudio. Tidak ada file audio atau sampel dari pihak ketiga.
- **Font:** memakai tumpukan font monospace sistem (`ui-monospace`, `Cascadia Mono`, `Menlo`, `Consolas`). Tidak ada font web eksternal.
- **Tanpa CDN:** halaman dan bundel tidak memuat skrip, gambar, atau gaya dari domain luar. QA Vera memeriksa ini di `qa/v2-audit`.
- **Ilustrasi dan teks:** cerita, nama warga, ikan, dan tempat ditulis tim. Acuan pasar seperti Stardew Valley hanya inspirasi genre, tidak ada aset atau teks yang disalin.

**Kalimat siap pakai untuk press kit (setelah audit akhir):**

> Semua sprite, musik, dan efek suara di Senja dibuat orisinal untuk game ini. Sprite dihasilkan dari kode dengan palet terkurasi, sedangkan musik dan suara disintesis langsung di browser. Tidak ada aset pihak ketiga yang diunduh atau dipakai saat bermain.

---

## 3. Lisensi

### Kode game

- **Lisensi:** MIT. Lihat `LICENSE` di repositori.
- **Artinya:** siapa pun boleh memakai, menyalin, mengubah, dan mendistribusikan kode dengan menyertakan pemberitahuan hak cipta dan lisensi. Kode diberikan tanpa jaminan.
- **Nama dan logo:** lisensi MIT mencakup kode. Penggunaan nama, logo, dan identitas merek Senja atau Studio Pixel untuk produk turunan diatur pemilik. `[KONFIRMASI KE PEMAIN/PEMILIK SEBELUM MENULIS ATURAN MEREK DI PRESS KIT.]`

### Aset kreatif (gambar, musik, cerita)

- Status lisensi aset perlu dinyatakan terpisah oleh pemilik. Bawaannya: hak cipta dipegang pembuat, kecuali pemilik menyatakan lain.
- Untuk liputan pers dan ulasan, izinkan penggunaan tangkapan layar dan trailer dengan atribusi "Senja, Studio Pixel". `[MENUNGGU PERSETUJUAN PEMILIK]`

### Dependensi perangkat lunak

Dependensi langsung yang tercatat di `node_modules` saat pemeriksaan 26 Desember 2026:

| Paket | Versi | Lisensi | Dipakai untuk |
|---|---|---|---|
| TypeScript | 5.9.3 | Apache-2.0 | Bahasa dan pemeriksaan tipe |
| Vite | 6.4.3 | MIT | Build dan server pengembangan |
| ws | 8.21.3 | MIT | Server WebSocket room |
| tsx | 4.23.11 | MIT | Menjalankan server TypeScript |
| Playwright | 1.62.1 | Apache-2.0 | Uji otomatis dan tangkapan layar (pengembangan) |
| concurrently | 9.2.4 | MIT | Menjalankan klien dan server saat pengembangan |
| @types/node | 22.20.1 | MIT | Tipe Node |
| @types/ws | 8.18.1 | MIT | Tipe ws |

Catatan: lisensi diambil dari `package.json` masing-masing paket di `node_modules`. Sebelum distribusi paket atau build komersial, jalankan pemeriksaan lisensi penuh terhadap pohon dependensi (`npm ls --all`) dan simpan daftar lisensinya.

---

## 4. Terima kasih

- Untuk semua penguji internal dan eksternal yang memberi waktu dan kejujuran. `[ISI SETELAH PLAYTEST, DENGAN IZIN]`
- Untuk pelapor bug pertama di kanal komunitas. `[ISI SETELAH ADA]`
- Untuk pemain yang memilih menghabiskan 20 menitnya di Senja.

---

## 5. Daftar cek sebelum halaman kredit dipublikasikan

- [ ] Pemilik menyetujui daftar nama yang tampil.
- [ ] Palet dan Pixel mengonfirmasi audit aset orisinal termasuk folder `public/art/portraits/`, palet final, dan lembar referensi pemilik tidak dipakai sebagai aset runtime.
- [ ] Pemilik menentukan lisensi atau syarat penggunaan aset kreatif dan merek.
- [ ] Dependensi dicek lisensinya dengan `npm ls --all` dan tidak ada lisensi yang bertabrakan dengan rencana distribusi.
- [ ] Kontributor luar tim yang disebut sudah memberi izin.
- [ ] Nama kontak resmi diisi, bukan kontak pribadi anggota tim tanpa izin.
