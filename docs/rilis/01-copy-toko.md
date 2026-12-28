# 01. Copy Toko dan Portal

**Status:** Draf siap tempel setelah R1 dan R2. Jangan publikasikan sebelum membaca `07-klaim-dan-verifikasi.md`. Visual 1.0 sedang dirombak; deskripsi visual baru dan uji persepsi ada di `docs/riset/tren-visual-pixel-2026-12.md` serta `docs/playtest/08-uji-persepsi-visual.md`.
**Basis klaim:** `main@6795e03` dan `main@cb8b71e` ditambah fitur 1.0 yang sedang dirakit di branch. Kalimat yang bergantung pada branch, visual final, dan keputusan pemilik dicatat di bagian 6.

---

## 1. Identitas ringkas

| Kolom | Isi |
|---|---|
| Judul | Senja |
| Subjudul atau tagline | Mancing santai, satu danau empat rasa. |
| Genre | Game mancing pixel santai, browser, solo atau room sampai 8 pemain |
| Platform | Browser desktop dan HP lanskap (lihat catatan uji di bagian 6) |
| Bahasa | Indonesia (draf Inggris tersedia untuk persiapan i18n, belum ada di build) |
| Pemain | 1 pemain atau satu room sampai 8 pemain |
| Durasi satu hari di game | 20 menit; sesi yang disarankan 15 sampai 30 menit |
| Harga | `[ISI KEPUTUSAN PEMILIK: direkomendasikan gratis di browser]` |
| Rating konten | `[ISI: direkomendasikan 13+ atau setara; belum diaudit]` |
| Tanggal rilis | `[ISI SETELAH KEPUTUSAN PEMILIK]` |
| Tautan main | `[ISI URL FINAL SETELAH DEPLOY]` |

---

## 2. Copy bahasa Indonesia

### 2.1 Tagline

**Utama:**

> Mancing santai, satu danau empat rasa.

**Alternatif untuk pengujian A/B:**

- Buka tautan, lempar kail, pulang lebih tenang.
- Kolam sore, teman, dan satu danau yang selalu punya cerita.
- Satu link, satu room, satu kebun. Mancing bareng tanpa unduh.

### 2.2 Deskripsi pendek (hingga 160 karakter)

> Game mancing pixel santai di browser. Satu danau, empat rasa, bisa sendiri atau bareng teman di satu room.

### 2.3 Deskripsi sedang (sekitar 50 kata)

> Senja adalah game mancing pixel santai yang langsung bisa dimainkan di browser. Lempar kail di satu danau dengan empat suasana berbeda, penuhi permintaan warga, rawat kebun bersama, dan kumpulkan 80 ikan. Main sendiri atau berbagi satu room lewat tautan dengan teman, di laptop maupun HP lanskap.

### 2.4 Deskripsi panjang (sekitar 250 kata)

> **Senja** adalah game mancing pixel santai yang langsung bisa dimainkan di browser. Tidak perlu unduh, tidak perlu buru-buru. Buka tautan, pilih nama dan tampilanmu, lalu mulailah dari Dermaga Tua.
>
> Di sini, memancing bukan aktivitas sampingan. Kamu melempar kail, menunggu gigitan kecil, menarik tepat saat ikan menyambar, lalu menjaga ketegangan senar sampai ikan benar-benar sampai di tepian. Ada drag, gerakan joran, ukuran kail, umpan, arus, dan cuaca yang ikut bekerja. Semua bisa dipelajari pelan-pelan, dan pemain baru dibimbing lewat enam langkah pertama.
>
> Danau Senja punya empat suasana dalam satu peta: desa pastoral tempat kamu pulang, Benteng Lama yang tenang dan berbatu, Dermaga Neon yang berkelap-kelip, dan Rimbun Cahaya yang terasa seperti dongeng. Dua kampung kecil menyambung di timur dan selatan. Tiap wilayah punya ikan khas, warga sendiri, dan cerita yang tersimpan di prasasti, terminal, atau papan tua.
>
> Setiap hari berlangsung sekitar 20 menit. Warga punya tiga permintaan kecil yang bisa kamu penuhi, kebun bersama bisa ditanami dan disiram, dan catatan sejarah bisa dibaca sambil lalu. Kalau ingin bareng, kirim tautan room ke teman: sampai delapan orang bisa memancing, berkebun, dan berbagi hari yang sama.
>
> Main sendiri tetap utuh. Main bareng lebih hidup. Di Senja, yang penting bukan menang cepat, tapi pulang dengan cerita.

### 2.5 Fitur untuk halaman toko

Tulis sebagai daftar pendek, maksimal 8 poin:

- **Langsung main di browser.** Tanpa unduh, tanpa instal. Nyaman di laptop dan HP lanskap.
- **Mancing yang terasa.** Gigitan, tarikan, drag, gerakan joran, ukuran kail, umpan, kondisi alat, arus, dan cuaca ikut menentukan hasil.
- **80 ikan + 6 barang temuan, 6 grade.** Dari Biasa sampai Mitos, tersebar di perairan dan musim yang berbeda.
- **Satu danau, empat rasa.** Desa pastoral, Benteng Lama, Dermaga Neon, dan Rimbun Cahaya, ditambah dua kampung kecil.
- **Warga yang hidup.** 23 warga dengan watak, suasana hati, dan ingatan. Mereka bisa mengingat hadiah dan ikan yang kamu tunjukkan.
- **Tujuan kecil tiap hari.** Panduan Hari Pertama, tiga Pesanan Warga, dan 23 tonggak koleksi. Tidak ada bar energi, tidak ada penalti login.
- **Kebun bareng.** Tanam, siram, dan panen di petak milik room. Tanaman tetap tumbuh walau kamu sedang tidak main.
- **Mabar lewat satu tautan.** Sampai delapan pemain berbagi room, jam, cuaca, papan komunitas, dan cerita yang sama.

**Catatan status fitur:** "80 ikan + 6 barang temuan" dan "23 tonggak" sudah ada di `main@6795e03`. Angka "7 perairan", "4 tanaman", "24 catatan" di `main`; setelah branch di-merge menjadi "10 perairan", "6 tanaman", "28 catatan". Lihat bagian 6 sebelum menempel.

### 2.6 Isi 1.0 (untuk bagian "Apa isinya?")

| Komponen | `main@6795e03` | Target 1.0 setelah merge |
|---|---|---|
| Tangkapan | 86 entri (80 ikan + 6 temuan) x 6 grade | Sama, dengan matriks habitat 10 perairan |
| Tempat mancing | 7 spot | 10 perairan |
| Wilayah | 4 area utama + 2 kampung | Sama |
| Warga | 23 warga, 22 bisa memberi pesanan | Sama, teks dan suara lebih kaya |
| Catatan sejarah | 24 | 28 |
| Tanaman | 4 | 6 |
| Joran, senar, kail, umpan | 3 joran, 3 senar, 3 kail, 4 umpan | 5 joran, 3 senar, 3 kail, 4 umpan |
| Sistem tujuan | Panduan 6 langkah, 3 pesanan per hari, 23 tonggak | Tambah Pemulihan Lembah 4 tahap dan Malam Lampion tiap hari ke-7 musim |
| Audio | Musik generatif, SFX dasar | 4 tema adaptif, ambience berlapis, panel volume |
| Simpan | Local save koin, jurnal, bibit, panen, keranjang | Tambah simpan hari, jam, cuaca, dan petak solo |
| Room | Sampai 8 pemain, kebun bareng, chat, papan | Tambah pesanan dan progres Lembah yang dibagi di room |

### 2.7 Kata kunci dan tag

`game memancing`, `game santai`, `cozy game`, `pixel art`, `game browser`, `main bareng`, `multiplayer lokal`, `koleksi ikan`, `game Indonesia`, `indie game`.

---

## 3. Draf bahasa Inggris (untuk persiapan i18n)

**Status:** Belum boleh ditampilkan sebagai bahasa yang didukung di build 1.0. Teks Inggris adalah naskah siap pakai setelah terjemahan UI tersedia.

**Tagline:**

> A cozy pixel fishing game, right in your browser.

**Short description (max 160 characters):**

> A cozy pixel fishing game in your browser. One lake, four moods, solo or with friends in a shared room.

**Medium description (around 50 words):**

> Senja is a cozy pixel fishing game you can play straight from your browser. Cast a line in a lake with four distinct moods, help villagers with small daily requests, tend a shared garden, and collect 80 fish. Play alone or share one room with friends on a laptop or phone.

**Long description:**

> **Senja** is a laid-back pixel fishing game you can open right in your browser. No download, no rush. Follow a link, pick a name and a look, and start at the Old Pier.
>
> Fishing is the main course here. Cast, watch for a nibble, set the hook at the right moment, then manage the line as your catch runs, jumps, and dives. Drag, rod action, hook size, bait, currents, and weather all matter, and a six-step guide helps new players settle in.
>
> One lake holds four moods: a pastoral village to come home to, a quiet stone keep, a glowing neon quay, and a luminous forest. Each has its own fish, locals, and fragments of history hidden in stones, terminals, and old signs.
>
> A day lasts about 20 minutes. Villagers share three small daily requests, a shared garden grows while you are away, and there is always one more note to read. When friends are around, send them a room link: up to eight players fish, garden, and share the same day. Play solo whenever you like. Nothing is lost by taking your time.

**Feature bullets:**

- **Play in your browser.** No download or install. Made for laptops and landscape phones.
- **Fishing with feel.** Nibbles, hook sets, drag, rod action, hook size, bait, gear condition, currents, and weather.
- **80 fish + 6 curiosities, 6 grades.** From Common to Mythic, spread across waters and seasons.
- **One lake, four moods.** Pastoral village, old keep, neon quay, and luminous forest, plus two smaller hamlets.
- **Villagers who remember.** 23 residents with personalities, moods, and memories.
- **Small goals every day.** A first-day guide, three daily villager requests, and 23 collection milestones. No stamina bar, no login penalty.
- **A shared garden.** Plant, water, and harvest room-owned plots that keep growing while you are away.
- **Play together with one link.** Up to eight players share a room, clock, weather, board, and stories.

---

## 4. Format halaman rilis yang disarankan

1. Judul, tagline, tombol utama **"Main sekarang"**, dan tautan sekunder "Pelajari dulu".
2. Video 30 sampai 60 detik atau GIF 8 sampai 12 detik yang memperlihatkan lempar, strike, dan suasana senja.
3. Tiga sampai empat tangkapan layar dari build visual 1.0: dunia desa saat sore, layar pembuat karakter atau dialog, HP lanskap, dan momen dua pemain.
4. Deskripsi sedang, lalu fitur utama.
5. Blok "Cara main": Buka tautan, main sendiri atau kirim tautan room.
6. Blok "Yang perlu diketahui": browser yang didukung, tanpa unduh, simpan lokal, belum ada PvP atau combat.
7. FAQ singkat dengan tautan ke FAQ lengkap.
8. Catatan versi dan tanggal pembaruan.

Untuk portal yang mendukung wishlist atau halaman komunitas, tombol yang ditonjolkan mengikuti keputusan pemilik. Jangan memasang penghitung atau klaim "pemain terbanyak" yang tidak bisa dibuktikan.

---

## 5. Variasi pesan untuk iklan pendek

- **HP:** "Mancing santai di browser. Nggak perlu unduh, tinggal buka tautan."
- **Sosial:** "Satu tautan, satu room, satu kebun. Ajak teman mancing bareng di Senja."
- **Cozy:** "Kalau biasanya mancing cuma jadi sampingan, di Senja mancing jadi menu utama."
- **Lore:** "80 ikan, 6 barang temuan, dan catatan-catatan tua yang kadang saling bertentangan."
- **Waktu:** "20 menit satu hari. Cukup untuk pulang kerja tanpa dikejar."

---

## 6. Catatan editor: kalimat yang menunggu R1, R2, atau keputusan pemilik

Periksa daftar ini sebelum copy ditempel ke halaman publik.

| Kalimat atau klaim | Status 26 Des 2026 | Yang harus dilakukan |
|---|---|---|
| "80 ikan + 6 barang temuan" | Data `main` sudah 86 entri (80 ikan, 6 temuan), tetapi README masih menulis "86 jenis ikan" | Rani/Pixel menyinkronkan README; copy memakai 80 + 6 |
| "7 perairan" / "10 perairan" | `main`: 7 spot. 10 perairan ada di branch `feat/lembah-progresi` | Pakai 10 hanya setelah merge dan QA |
| "Pemulihan Lembah", "Malam Lampion", "6 tanaman", "5 joran", "28 catatan" | Branch Bima dan Tinta | Pakai setelah merge; kalau tidak merge, hapus dari copy |
| "4 tema musik adaptif dan panel volume" | Branch Nada | Pakai setelah merge |
| "Gratis di browser" | Belum diputuskan pemilik | Jangan menulis harga sebelum keputusan |
| "Bisa dimainkan di HP" | Kontrol sentuh lolos emulasi di QA; belum diuji HP nyata | Tunggu uji perangkat di R2 |
| "Browser modern" | Chromium headless lolos; Firefox dan Safari belum | Sebut Chromium lebih dulu; perluas setelah smoke |
| "Rating 13+" | Belum diaudit | Isi setelah audit konten |
| Deskripsi visual baru, misal "pixel modern bergaya anime cozy" | Masih usulan; belum diuji ke pemain | Jalankan `docs/playtest/08-uji-persepsi-visual.md` minimal putaran eksternal 6 peserta valid dan tunggu visual 1.0 dikunci |
| "Tanpa AI" atau "dengan AI" | Dialog lokal selalu ada; AI hanya aktif bila server punya kunci API | Jangan menjual AI sebagai fitur wajib; fokus pada warga dan dialog |
| Tautan main, tanggal, harga, kontak | Belum ada | Isi setelah keputusan pemilik dan deploy final |
