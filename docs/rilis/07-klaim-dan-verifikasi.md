# 07. Buku Besar Klaim dan Daftar Cek Publikasi

**Tujuan:** memastikan setiap angka, fitur, dan janji di copy toko, press kit, FAQ, dan media sosial punya bukti dan status yang jelas.
**Basis:** `main@6795e03` dan `main@cb8b71e` per 27 Desember 2026, branch tim yang tercatat di worktree `senja-kerja`, serta brief visual `docs/riset/tren-visual-pixel-2026-12.md`.
**Aturan:** klaim berstatus `branches` atau `belum diuji` tidak boleh ditulis sebagai fakta rilis sampai terverifikasi di `main` hasil integrasi atau oleh pengujian.

---

## 1. Tabel klaim

| # | Klaim | Nilai yang benar | Status | Bukti atau sumber | Sebelum publikasi |
|---|---|---|---|---|---|
| 1 | Nama game | Senja | `main` | `index.html`, README | - |
| 2 | Tagline "kolam sore" | Ada di judul halaman | `main` | `index.html` judul halaman "Senja", subjudul "kolam sore" | Tagline pemasaran baru ("Mancing santai, satu danau empat rasa") adalah usulan riset, boleh diuji ke peserta |
| 3 | Main di browser tanpa unduh | Ya, WebGL2 | `main` | README, `src/`; QA Chromium | Sebut browser yang benar-benar diuji |
| 4 | Room sampai 8 pemain | Ya, lewat tautan berisi kode room | `main` | README | Uji room lintas jaringan dan 8 pemain di R2 |
| 5 | Siklus hari 20 menit | Ya | `main` | README, `desain/02` | - |
| 6 | Satu musim 7 hari, 4 musim | Ya | `main` | `src/client/world/season.ts` (`SEASON_DAYS = 7`) | - |
| 7 | 4 area utama + 2 kampung | Desa, Benteng Lama, Dermaga Neon, Rimbun Cahaya; Pos Timur, Kampung Selatan | `main` | README | - |
| 8 | 7 spot mancing | Dermaga Tua, Teluk Eceng, Tanjung Batu, Muara Sungai, Sungai Bening, Rawa Teduh, Lubuk Dalam | `main` | README | - |
| 9 | 10 perairan | 7 spot + 3 perairan distrik | `branch` | `feat/lembah-progresi` (Bima), `desain/05` | Pakai angka 10 hanya setelah merge dan QA |
| 10 | 80 ikan + 6 barang temuan | 86 entri tangkapan: 80 ikan, 6 temuan (jaring sobek, botol kaca, rantai karat, papan dermaga, old boot, kaleng) | Data `main`, README masih menulis "86 jenis ikan" | hitungan `SPECIES` di `src/client/game/fishing.ts`; `desain/04` | Perbaiki kalimat README agar konsisten; copy memakai 80 + 6 |
| 11 | 6 grade ikan | Biasa, Bagus, Langka, Epik, Legendaris, Mitos | `main` | README | - |
| 12 | 23 warga | Ya, 23 warga outdoor | `main` | README, `docs/NPC_ACTIVITY.md` | - |
| 13 | 22 pemberi pesanan | Ya, Sari dikecualikan dari daftar pemberi pesanan | `main` | `src/client/game/orders.ts` | Jangan menulis "23 pemberi pesanan" |
| 14 | 24 catatan sejarah | Ya, 24 fragmen | `main` | `src/client/game/lore.ts` (24 id) | - |
| 15 | 28 catatan sejarah | 24 + 4 benang baru | `branch` | `content/cerita-1.0` (Tinta) | Pakai 28 hanya setelah merge |
| 16 | Panduan Hari Pertama 6 langkah | Ya, hadiah 100 koin dan 6 lempar umpan cacing | `main` | README, CHANGELOG | - |
| 17 | 3 Pesanan Warga per hari | Ya, satu ikan, satu hasil panen, satu grade atau tempat; bisa disetor offline | `main` | README, `orders.ts` | Soal pesanan server/room-wide mengikuti branch Bima |
| 18 | 23 tonggak koleksi | Ya, untuk 80 ikan asli | `main` | README, `milestones.ts` | - |
| 19 | Simpan lokal solo | Koin, jumlah tangkapan, jurnal, bibit, hasil panen, isi keranjang | `main` | README, CHANGELOG | Tambah simpan hari/jam/cuaca/petak solo setelah merge Dika |
| 20 | Simpan dunia solo | Hari, jam, cuaca, petak, wajah kustom | `branch` | `feat/dunia-simpan` (Dika) | Pakai setelah merge dan QA |
| 21 | Pemulihan Lembah 4 tahap | Lapak Ramai (100), Dermaga Terang (400), Kebun Berbunga (1.200), Lembah Pulih (3.000) | `branch` | `feat/lembah-progresi` (Bima), `src/shared/progression.ts` | Pakai setelah merge; cek keputusan KEP-S-007 untuk simpan room |
| 22 | Malam Lampion tiap hari ke-7 musim | Ya, hari ke-7; hadiah pesanan x1,5 dan bonus | `branch` | `feat/lembah-progresi`; `desain/03` | Pakai setelah merge dan uji |
| 23 | 5 joran, 3 senar, 3 kail, 4 umpan | Ya di branch; `main`: 3 joran, 3 senar, 3 kail, 4 umpan | `branch` | `feat/lembah-progresi`, `shop.ts` | Pakai angka final setelah merge |
| 24 | 6 tanaman | Ya di branch; `main`: 4 tanaman | `branch` | `feat/lembah-progresi`, `src/shared/crops.ts` | Pakai setelah merge |
| 25 | 4 tema musik adaptif dan panel volume | Ya di branch | `branch` | `feat/audio-v2` (Nada), `docs/AUDIO.md` | Pakai setelah merge; uji dengar manusia |
| 26 | Autotile tepi air | 47 mask, 556 sprite | `branch` | `feat/shore-autotile` (Arka) | Pakai setelah merge |
| 27 | Komunikasi warga kaya | 23 warga, 299 kalimat orang pertama di cast | `branch` | `content/cerita-1.0` (Tinta), `docs/CERITA.md` | Pakai setelah merge |
| 28 | Aset orisinal | Sprite runtime dihasilkan dari kode dengan palet terkurasi (112 warna = 78 inti + 34 Afterglow di `main@cb8b71e`; angka final menunggu keputusan visual 1.0); musik dan SFX disintesis WebAudio; tanpa CDN | `main` | `docs/VISUAL-OVERHAUL.md`, README, `docs/ARCHITECTURE.md` | Audit akhir Palet/Pixel untuk PNG potret dan aset `public/`; jangan menulis angka palet lama atau baru di copy sebelum visual 1.0 dikunci |
| 29 | Lisensi kode | MIT | `main` | `LICENSE` | - |
| 30 | Tidak ada iklan atau pembelian di dalam game | Build saat ini tidak punya iklan atau pembayaran | `main` (perilaku build) | audit kode singkat; keputusan bisnis pemilik | Jangan tulis "gratis selamanya"; harga menunggu pemilik |
| 31 | Harga gratis di browser | Rekomendasi Sari; belum diputuskan | `belum diputuskan` | KEP-S-011/012, log keputusan | Isi setelah keputusan pemilik |
| 32 | Bisa dimainkan di HP | Kontrol sentuh dan lanskap lolos emulasi QA | `belum diuji perangkat` | `qa/v2-audit` (emulasi), Vera | Tunggu uji HP Android nyata sebelum klaim "nyaman di HP" |
| 33 | Lancar 60 fps | Belum diukur di GPU nyata | `belum diuji` | QA hanya SwiftShader headless | Jangan klaim angka fps |
| 34 | Didukung Firefox dan Safari | Belum diuji | `belum diuji` | QA baru Chromium | Tunggu smoke R2 |
| 35 | Bisa dimainkan offline penuh | Tidak ada service worker; mode solo tetap jalan setelah halaman termuat walau server mati | `sebagian` | `grep` tidak menemukan service worker; README | Tulis "server room mati" bukan "offline penuh"; tunggu uji offline 10 menit |
| 36 | Sudah aksesibel | Belum; BUG-005 masih terbuka | `belum` | `qa/v2-audit`, Rani backlog BL-023 | Jangan klaim aksesibel; tulis batas di FAQ |
| 37 | AI warga | Opsional di server bila kunci API aktif; fallback dialog lokal selalu ada | `main` (kode), perilaku deployment belum diuji | `docs/NPC_AI.md`, `api/` | Jangan jadikan fitur utama; uji di deployment setelah kunci aktif |
| 38 | NPC AI 404 di lokal | `/api/npc-talk` dan `/api/npc-thought` 404 di server Node lokal, fallback dialog tetap jalan | `main` (BUG-004) | Vera QA | Putuskan target deploy (KEP) sebelum menyebut AI |
| 39 | BUG-001 dan BUG-002 tertutup | Perbaikan ada di branch Dika | `branch` | `feat/dunia-simpan`, Vera QA | Verifikasi ulang di `main` setelah merge |
| 40 | BUG-003 alat cepat patah | Masalah keputusan desain di `main` | `terbuka` | QA Vera, `desain/04` | Putuskan dan perbaiki sebelum rilis; jangan klaim "ramah pemain baru" sebelum tertutup |
| 41 | Rating konten 13+ | Usulan; belum diaudit | `belum diputuskan` | - | Audit konten singkat sebelum isi |
| 42 | Bahasa Inggris tersedia | Belum ada di build | `belum` | UI seluruhnya Indonesia | Jangan tampilkan "English" sampai terjemahan ada |
| 43 | Klaim visual "lebih modern", "lebih bagus", atau "hype" | Belum boleh diklaim. Arah usulan: cozy-anime pixel, hangat sehari-hari, neon saat malam | `belum diuji` | `docs/riset/tren-visual-pixel-2026-12.md`, `docs/playtest/08-uji-persepsi-visual.md` | Jalankan uji persepsi internal lalu eksternal setelah izin; pakai screenshot build final; jangan pakai karakter atau nama dari lembar referensi |
| 44 | Palet dan ukuran aktor final | Belum diputuskan. `main@cb8b71e`: palet 112 warna, aktor 24x32. Branch dan usulan lain memakai angka berbeda | `belum diputuskan` | `docs/VISUAL-OVERHAUL.md`; branch `art/visual-overhaul`; brief visual | Kunci setelah keputusan visual 1.0; jangan menulis angka palet atau ukuran aktor di copy publik sebelum itu |

---

## 2. Angka yang sering tertukar

| Hal | Angka benar untuk 1.0 setelah merge | Angka di `main@6795e03` | Catatan |
|---|---|---|---|
| Entri tangkapan | 86 (80 ikan + 6 temuan) | 86 (80 + 6) | README perlu dikoreksi dari "86 jenis ikan" |
| Grade | 6 | 6 | 516 kombinasi = 86 x 6 |
| Perairan | 10 | 7 | Branch Bima |
| Catatan sejarah | 28 | 24 | Branch Tinta |
| Warga | 23 | 23 | - |
| Pemberi pesanan | 22 | 22 | Sari dikecualikan |
| Tanaman | 6 | 4 | Branch Bima |
| Joran / senar / kail / umpan | 5 / 3 / 3 / 4 | 3 / 3 / 3 / 4 | Branch Bima |
| Petak kebun | 16 (12 + 4 setelah tahap 3) | 12 | Branch Bima |
| Tahap Pemulihan Lembah | 4 | 0 | Branch Bima |
| Hari per musim | 7 | 7 | - |
| Durasi satu hari | 20 menit | 20 menit | - |
| Palet warna | 112 di `main@cb8b71e` (78 inti + 34 Afterglow) | 78 | Angka final menunggu keputusan visual 1.0 |
| Ukuran aktor dunia | 24x32 di `main@cb8b71e`; usulan 32x48 belum menjadi keputusan final | 16x24 | Jangan ditulis di copy publik sebelum visual 1.0 dikunci |

---

## 3. Aset dan isian yang belum ada

| Item | Pemilik | Dipakai di | Status |
|---|---|---|---|
| Harga atau keputusan gratis | Pemilik | Copy toko, FAQ, press kit | Belum |
| Tanggal rilis | Pemilik | Semua materi | Belum |
| URL final | Pixel atau Arka | Semua materi | Belum (Vercel masih build lama) |
| Tautan kanal laporan bug | Pixel atau pemilik | FAQ, template | Belum |
| Kontak pers | Pemilik | Press kit, pitch | Belum |
| Nama kredit publik | Pemilik | Press kit, kredit | Belum |
| Logo dan wordmark | Palet atau Pixel | Press kit, halaman rilis | Belum ada di paket ini; buat setelah arah visual final dikunci |
| Gambar kunci 1280x720 | Palet | Press kit, halaman rilis | Belum; usulan: satu karakter chibi pemancing dan danau saat senja, diuji pada 120x45 |
| Lembar karakter publik | Palet dibantu Sari | Press kit, media sosial | Belum; ikuti gaya lembar referensi tanpa menyalin karakter |
| 6 sampai 10 tangkapan layar final | Vera atau Pixel | Halaman rilis, press kit | Kandidat ada, belum final; wajib ambil ulang dari build dengan visual 1.0 |
| Trailer 30 sampai 60 detik | Pixel dan Vera | Halaman rilis, media sosial | Belum |
| Klip vertikal 15 detik | Pixel | Media sosial | Belum |
| Hasil uji persepsi visual | Sari | Keputusan klaim visual | Belum dijalankan; internal 3 sampai 5 orang lalu eksternal 6 sampai 8 setelah izin pemilik |
| Audit rating konten | Pixel atau Tinta | Halaman rilis, FAQ | Belum |
| Izin playtest eksternal | Pemilik | Playtest, klaim lulus | Belum |

---

## 4. Daftar cek sebelum publikasi

**Fakta dan build**

- [ ] Commit final di `main` sudah lolos `typecheck`, `build`, `fight`, semua cek fitur, `smoke`, dan `npm run qa` tanpa kegagalan.
- [ ] Semua branch yang diklaim di copy sudah merge dan diuji di `main`.
- [ ] Angka di copy cocok dengan baris 10 sampai 27 dan tabel bagian 2.
- [ ] README dan CHANGELOG sudah sinkron (80 ikan + 6 temuan, 28 catatan, 10 perairan, 6 tanaman, 5 joran).
- [ ] Bug Blocker dan Kritis tertutup; BUG-003 diputuskan dan diperbaiki; BUG-005 ditinjau.
- [ ] Visual 1.0 dikunci dan lolos uji persepsi; angka palet, ukuran aktor, dan daftar aset final tercatat.
- [ ] Uji HP nyata, laptop low-end, Firefox, Safari, audio, room lintas jaringan, dan 8 pemain tercatat.
- [ ] Playtest eksternal minimal 6 peserta selesai; laporan dan status ambang jujur.
- [ ] URL publik menampilkan bundle build terbaru, bukan `index-UX5TD7o4.js`.

**Keputusan dan izin**

- [ ] Harga atau gratis sudah diputuskan.
- [ ] Tanggal rilis disetujui.
- [ ] Izin publikasi dan izin menghubungi media atau komunitas diberikan pemilik.
- [ ] Nama kredit publik, kontak pers, dan tautan laporan bug diisi.
- [ ] Rating konten dan pernyataan aset orisinal disetujui.

**Materi**

- [ ] Copy toko tidak memiliki tanda `[...]` atau klaim berstatus branch.
- [ ] FAQ sudah menjawab batas simpan room dan perangkat yang didukung dengan jujur.
- [ ] Press kit berisi factsheet lengkap, logo, tangkapan layar final, trailer, dan biodata.
- [ ] Tangkapan layar final memakai build dengan visual 1.0, bebas bug, data pribadi, dan teks terpotong.
- [ ] Semua tautan diuji dan bisa dibuka tanpa login.
- [ ] Semua draf disetujui Pixel dan pemilik sebelum diunggah.

---

## 5. Prinsip kalau ragu

- Kalau belum diuji di perangkat nyata, tulis "belum diuji" atau jangan tulis.
- Kalau fitur masih di branch, jangan tulis sebagai fitur rilis.
- Kalau angka berbeda antar dokumen, berhenti dan cek kode atau data, lalu perbaiki sumbernya.
- Klaim yang lebih kecil dan terbukti selalu lebih baik daripada janji besar yang mengecewakan pemain pertama.
