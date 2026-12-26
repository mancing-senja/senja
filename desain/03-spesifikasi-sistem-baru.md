# Spesifikasi Sistem Baru Senja (basis Fishing Gameplay V2)

**Status:** Draf siap ditinjau · v2.0 · **belum dirakit, belum diuji** · Gagas · 26 Des 2026
**Basis:** `mancing-senja/senja@a69eb9c` (Fishing V2 sudah merge). Semua angka di sini `[usulan]` kecuali disebut `[terukur]`. Parameter mesin ada di `tabel/parameter-desain.json`.

Dokumen ini berisi aturan yang bisa langsung dirakit. Tiap sistem punya: tujuan, aturan, state, UI, contoh teks, kriteria lulus, dan dependensi divisi. Nama gelar dan contoh teks adalah nama kerja; Tinta bebas mengganti selama maknanya sama. Sistem V2 yang sudah ada (4 umpan, senar, kail, kondisi alat, servis, drag, action, ukuran kail, kualitas landing) **dipakai ulang**, bukan diganti.

---

## 1. Pesanan Warga (P0)

**Tujuan:** memberi arah harian yang jelas, memakai ulang ikan, panen, warga, keranjang, dan jurnal; membuat room punya urusan bersama.

### Aturan
1. **Jumlah dan umur:** 3 pesanan aktif per hari per room. Dibuat sekali saat hari berganti, berlaku sampai ganti hari berikutnya, lalu hangus tanpa penalti.
2. **Deterministik:** daftar pesanan hari itu dihitung dari `(roomSeed, nomorHari)` dengan `hash(sumber + ':' + nomorHari + ':' + slot) % n`; `nomorHari = dayCount + 1` (hari pertama = 1). Semua pemain di room melihat daftar yang sama. Muat ulang, ganti perangkat, atau keluar-masuk tidak mengubah daftar. Bila server belum menyimpan `roomSeed`, pakai kode room sebagai sumber; room `solo` memakai `'solo'`.
3. **Slot 1, Ikan:** satu spesies dari **41 ikan layak** (semua ikan dengan peluang terbaik ≥ 3,5% menurut `tabel/matriks-habitat-86.csv` dan nilai dasar ≤ 100). Jumlah 1 ekor, grade dan kualitas landing bebas. Bila spesies terpilih sama dengan hari sebelumnya, geser ke indeks berikutnya di daftar.
4. **Slot 2, Panen:** satu tanaman dari 6. `jumlah = 1` bila harga jual ≥ 120 (Kacang Panjang, Terong, Labu), selain itu `jumlah = 2` (Cabai, Jagung, Tomat).
5. **Slot 3, bergantian menurut `nomorHari % 2`:**
   - **Hari ganjil, Kualitas:** 1 ikan apa saja dengan grade ≥ Bagus. Bila `nomorHari % 3 == 0`, naik menjadi grade ≥ Langka.
   - **Hari genap, Tempat:** 1 ikan apa saja yang ditangkap di satu perairan. Perairan diputar dari 10 pilihan: Dermaga Tua, Teluk Eceng, Tanjung Batu, Muara Sungai, Sungai Bening, Rawa Teduh, Lubuk Dalam, Parit Benteng Lama, Dermaga Neon, Kolam Rimbun Cahaya.
6. **Pemberi:** setiap slot memakai NPC berbeda dari 23 warga. Utamakan pemetaan tema (boleh diubah Tinta): panen → Wahyu, Ki Lengan, Bu Rini, Bunda Maret; ikan → Mbah Tarno, Ika, Pak Umar, Dara; kualitas/tempat → Bagas, Kiran, Noor, Vex, Ambu, Sari, dan warga lain. Tidak ada NPC yang sama dalam satu hari.
7. **Penyerahan:** lewat panel Pesanan di Papan Komunitas (B → tab "Pesanan") atau interaksi E di keranjang desa. Syarat:
   - Pesanan ikan mengambil 1 objek dari `basket` yang cocok (spesies sama; untuk Kualitas `grade.tier >= syarat`; untuk Tempat, ikan ditangkap di perairan itu). Saat ikan masuk keranjang, simpan `speciesId, cm, gradeTier, quality, coins, where`; `where = id perairan` (spot/distrik) ditambahkan ke `Catch` atau ke entri keranjang.
   - Pesanan panen mengurangi `harvested[crop]` sebanyak `jumlah`.
   - Ikan/panen yang sudah dijual tidak bisa dipakai. Tombol setor nonaktif dengan alasan singkat: "Belum ada di keranjang" / "Grade belum cukup" / "Hasil panen kurang".
8. **Hadiah** (langsung saat setor):

| Jenis | Koin | Poin Lembah |
|---|---|---:|
| Ikan | `round(1,6 × nilai_dasar) + 12` | 20 |
| Panen | `round(1,5 × harga_jual × jumlah) + 10` | 20 |
| Kualitas ≥ Bagus | 160 | 30 |
| Kualitas ≥ Langka | 320 | 45 |
| Tempat | 140 | 25 |
| Bonus 3/3 selesai di hari yang sama | - | +25 dan 1 bungkus Udang Sungai (5 lempar) |

   Contoh: Gabus (nilai 32) → 63 koin; Belida (70) → 124 koin; Toman (86) → 150 koin; 2 Tomat → 346 koin; 1 Labu → 274 koin.
9. **Efek ke warga:** tambahkan memori `{ kind: 'gift', day, weight: 2, subject: nama item }` ke `mind` NPC pemberi dan naikkan `met`. Dialog berikutnya otomatis mengingat hadiah itu (sudah didukung sistem memori).
10. **Multiplayer:** pesanan milik room. Pemain mana pun boleh menyetor. Hadiah masuk ke penyetor. Setelah disetor, slot ditandai selesai (`oleh: nama`) dan tidak bisa disetor dua kali. Feed room: "{nama} memenuhi pesanan {NPC}: {item}".
11. **Malam Lampion:** pada hari ke-7 musim, hadiah koin pesanan ×1,5 dan poin +5 (lihat bagian 6).
12. **Tanpa AI:** seluruh teks pesanan memakai template lokal. AI warga boleh menyinggung pesanan bila diminta Pixel, bukan syarat.

### State usulan
```text
RoomState.pesanan = {
  hari: number,
  daftar: [{ id, slot, npcId, jenis, target, jumlah, hadiahKoin, poin, status: 'aktif'|'selesai', oleh?: string }]
}
PlayerState.basket[i] = { speciesId, label, cm, gradeTier, quality, coins, where }
```
`basket` dan `harvested` wajib ikut profil (bagian 8).

### UI (diserahkan ke Rupa)
- Tab "Pesanan" di panel Papan Komunitas: 3 kartu (nama warga + potret, kalimat permintaan, ikon target, hadiah koin + poin, status). Tombol "Setor" dan alasan bila belum bisa.
- Penanda di HUD: `Pesanan 0/3` di dekat jam; berkedip halus saat ada pesanan yang bisa disetor dari keranjang.
- Interaksi E di keranjang desa: bila ada pesanan yang bisa disetor, tampilkan "Setor pesanan (1)" di atas "Jual keranjang".

### Contoh template teks (nama kerja, Tinta yang final)
- Ikan: `{nama} butuh 1 {ikan} untuk {alasan}. Katanya lagi banyak di {perairan} waktu {fase}.` (`{perairan}` dan `{fase}` diambil dari kolom `habitat_utama_usulan` di CSV.)
- Panen: `{nama} minta {jumlah} {tanaman} segar dari kebun bareng.`
- Kualitas: `{nama} mau 1 ikan grade {Bagus|Langka} atau lebih baik buat {alasan}.`
- Tempat: `{nama} penasaran sama ikan dari {perairan}. Bawa 1 ekor apa saja.`
- Alasan (contoh): "hidangan malam", "oleh-oleh buat keluarganya", "stok warung", "bahan upacara kecil", "pengin tahu rasa airnya".
- Selesai: `Makasih, {pemain}! Ini buat jerih payahmu.` / Sudah disetor: `Pesanan ini sudah dibawa {pemain}.`

### Kriteria lulus
- Simulasi 28 hari × 3 room: selalu ada 3 pesanan valid; setiap ikan target punya peluang terbaik ≥ 3,5% di perairan yang disebut; setiap tanaman target bisa dibeli bibitnya; 0 pesanan mustahil atau ganda NPC.
- Determinisme: muat ulang, keluar-masuk room, atau ganti perangkat menampilkan 3 pesanan yang sama pada hari yang sama.
- Setor 1 pesanan: objek keranjang/panen berkurang tepat 1×; koin, poin, memori NPC, status, dan feed bertambah tepat 1×; tidak bisa disetor dua kali.
- 3/3 selesai: bonus +25 poin dan 1 bungkus Udang Sungai (5 lempar) masuk sekali; stok umpan bertambah di bait `udang`.
- Penjualan keranjang tetap berjalan meski ada pesanan aktif; menjual item pesanan hanya membuat pesanan itu tidak bisa disetor (tidak crash, tidak buntu permanen).
- Semua teks tampil tanpa internet.

### Dependensi
Bima (keranjang, papan bibit, interaksi), Dika/Arka (state room & penyimpanan pesanan), Rupa (panel + HUD), Tinta (template & alasan), Palet (ikon kecil jenis pesanan).

---

## 2. Milestone Catatan Tangkapan (P0)

**Tujuan:** memberi hadiah dan gelar pada koleksi; membuat 80 ikan, tangga grade, dan mastery landing V2 punya arah.

### Aturan
1. **Tiga hitungan terpisah (semua hanya ikan, bukan temuan):**
   - `spesies` = jumlah id ikan (80) dengan `log[id].count ≥ 1`.
   - `grade[t]` = jumlah id ikan dengan `log[id].bestGrade ≥ t` (t = 1 Bagus, 2 Langka, 3 Epik, 4 Legendaris, 5 Mitos).
   - `mulus` = jumlah id ikan dengan `log[id].cleanCount ≥ 1` (landing mulus, memakai data V2 yang sudah tersimpan di profil).
2. **Pemberian:** dicek setiap ikan masuk `log` (dan saat profil dimuat untuk hadiah yang tertunda). Setiap ambang diberikan sekali; disimpan di `profil.milestones: string[]` dengan id `spesies:10`, `grade:epik:3`, `mulus:10`.
3. **Tampilan:** toast/kartu "LANGKAH KOLEKSI" + suara fanfare; di Jurnal (J) tambah satu halaman "Langkah" berisi daftar ambang, yang sudah tercapai bertanda, dan gelar aktif. Gelar terbaru tampil di samping nama pada Papan Komunitas (boleh dimatikan Rupa bila terlalu ramai).
4. **Hadiah koin** masuk langsung; **hadiah umpan** menambah stok jenis umpan tersebut di `tackle.baits[jenis]` (batas per jenis 60 seperti V2; bila penuh, tampilkan "stok umpan penuh, hadiah disimpan" atau naikkan batas ke 99).

**Milestone spesies (80 ikan):**

| Spesies | Koin | Umpan | Gelar (kerja) |
|---:|---:|---|---|
| 1 | 50 | - | Pemancing Baru |
| 5 | 150 | 1 bungkus Cacing Tanah (6 lempar) | Pengenal Air |
| 10 | 350 | - | Penjaga Dermaga |
| 20 | 800 | 1 bungkus Serangga Air (6 lempar) | Pencari Arus |
| 35 | 1.500 | 1 bungkus Udang Sungai (5 lempar) | Pembaca Danau |
| 50 | 2.500 | 1 bungkus Umpan Kilau (4 lempar) | Penjelajah Empat Rasa |
| 65 | 4.000 | 1 bungkus Umpan Kilau (4 lempar) | Pemburu Senja |
| 80 | 8.000 | - | Legenda Lembah |

**Milestone grade & mulus (jumlah ikan dengan `bestGrade ≥` tingkat / `cleanCount ≥ 1`):**

| Kategori | Langkah 1 | Langkah 2 | Langkah 3 |
|---|---|---|---|
| Bagus | 10 ikan → 200 koin | 40 → 800 | 80 → 2.000 |
| Langka | 5 → 300 | 25 → 1.200 | 60 → 3.000 |
| Epik | 3 → 500 | 15 → 2.000 | 40 → 5.000 |
| Legendaris | 1 → 800 | 5 → 3.000 | 15 → 8.000 |
| Mitos | 1 → 1.500 | 5 → 6.000 | 20 → 15.000 |
| Mulus | 10 → 300 | 40 → 1.200 | 80 → 3.000 |

Total hadiah spesies 17.350 koin + 5 bungkus umpan; total grade + mulus bila semua tercapai 53.800 koin (target jangka sangat panjang, bukan syarat selesai).

### Kriteria lulus
- Profil baru: tangkapan pertama memicu `spesies:1` (+50 koin) dan tampil toast; muat ulang tidak memberi lagi.
- Ambang pertama grade Bagus adalah 10 ikan; satu tangkapan Bagus belum memicu milestone Bagus. Hitungan `grade` memakai `bestGrade` tertinggi, bukan grade tangkapan terakhir.
- `mulus:10` baru aktif setelah 10 ikan berbeda pernah didaratkan dengan kualitas `mulus` (`cleanCount ≥ 1`); landing `rapi` tidak menambah hitungan mulus.
- Tangkapan barang temuan menambah `log` dan hadiah koinnya, tetapi **tidak** menambah `spesies`, `grade`, maupun `mulus`.
- 80/80 memicu gelar "Legenda Lembah" dan lencana emas di jurnal; 0 hadiah ganda setelah 5 kali muat ulang.

### Dependensi
Bima (cek saat catch), Arka (field `milestones` di profil), Rupa (kartu + halaman jurnal), Tinta (nama gelar), Nada (SFX milestone).

---

## 3. Panduan Hari Pertama (P0)

**Tujuan:** memastikan pemain baru menemukan mancing, menjual, menanam, dan tujuan berikutnya dalam 8 menit pertama tanpa tembok teks.

### Aturan
Enam langkah berurutan, dicek otomatis, tidak mengunci gerakan atau menutup layar. Satu langkah berikutnya tampil sebagai baris kecil di HUD; daftar lengkap ada di panel bantuan (H).

| # | Id | Langkah | Pemicu selesai |
|---:|---|---|---|
| 1 | `sapa_warga` | Ngobrol dengan 1 warga | Percakapan pertama selesai (`mind.met > 0` atau dialog selesai) |
| 2 | `lepas_kail` | Lempar kail dan tangkap 1 ikan | Ada tangkapan pertama masuk keranjang |
| 3 | `jual_keranjang` | Jual hasil di keranjang desa | Transaksi jual pertama berhasil |
| 4 | `beli_bibit` | Beli 1 bibit di papan bibit | Pembelian bibit pertama |
| 5 | `tanam_siram` | Tanam dan siram 1 petak | Minimal 1 petak berisi tanaman yang sudah disiram |
| 6 | `baca_prasasti` | Baca 1 prasasti atau catatan | `loreRead.size ≥ 1` |

- **Hadiah** saat langkah 6 selesai: 100 koin + 1 bungkus Cacing Tanah (6 lempar); toast "Panduan selesai! Lembah menunggumu." Disimpan di `profil.tutorial: string[]`; hadiah sekali saja.
- **Posisi awal** tetap di ujung Dermaga Tua (sudah begitu di repo `spawnX/spawnY`), sehingga langkah 2 bisa dilakukan dalam hitungan detik.
- **Tidak ada penalti** bila pemain melompati urutan; langkah yang sudah terpenuhi tetap dicentang saat dicek ulang.
- **Pemain lama** (profil dengan `caught > 0` atau `log` tidak kosong): panduan tidak ditampilkan sama sekali dan tidak ada hadiah retroaktif. Panduan hanya untuk profil baru (`caught == 0` dan `log` kosong).

### Kriteria lulus (playtest 5 pemain baru, tanpa diarahkan)
- ≥ 80% melempar kail pertama dalam ≤ 60 detik; ≥ 80% menangkap ikan pertama ≤ 3 menit; ≥ 80% menjual dan menanam ≤ 8 menit; ≥ 80% bisa menyebut apa yang mau dilakukan berikutnya setelah panduan selesai.
- 0 langkah yang memblokir gerakan; 0 pemain terjebak di layar panduan.

### Dependensi
Rupa (baris HUD + panel bantuan), Bima (pemicu), Arka (field `tutorial`), Tinta (teks singkat).

---

## 4. Rebalance Ekonomi, Gear V2, Habitat, dan Temuan (P0)

Aturan lengkap dan tabel ada di `04-balancing-dan-tabel-angka.md` dan `05-habitat-dan-peta-konten.md`. Ringkasan perubahan yang dirakit:

- **Koin awal** 30 → **90**; bibit awal tetap 3 Tomat + 2 Jagung; tambah bibit darurat: bila koin < 28 dan semua bibit 0, papan bibit memberi 2 bibit Cabai gratis (1× per hari).
- **Tanaman:** harga bibit/jual baru dan `growMul` (2/3 untuk Cabai & Jagung, 1 untuk Tomat, Kacang Panjang, Terong, 4/3 untuk Labu). `STAGE_MS` server menjadi `100.000 × growMul[crop]` dtk.
- **Joran (`RODS`):** 5 tingkat (0 / 700 / 2.800 / 8.500 / 19.000) dengan `waitMul` 1,00 / 0,86 / 0,74 / 0,64 / 0,55; `sizeBias` 0 / 0,05 / 0,10 / 0,16 / 0,22; `strength` 1,10 / 1,62 / 2,30 / 2,95 / 3,60; `shockAbsorb` 0,18 / 0,28 / 0,38 / 0,48 / 0,58. Nilai Lv 0–2 dipertahankan persis dari V2.
- **Senar (`LINES`):** statistik tetap; harga Kepang 75 → 450, Danau 185 → 1.600.
- **Kail (`HOOKS`):** statistik tetap; harga Tajam 65 → 400, Lingkar 170 → 1.400.
- **Servis:** rumus `repairCost()` tetap, harga dasar mengikuti harga gear baru, dan total per servis dibatasi **maksimal 2.000 koin** (`Math.min(2000, ...)`), karena servis penuh set terbaik dari kondisi 0 tanpa batas menjadi 6.028 koin.
- **Umpan V2 (`BAITS`):** Cacing Tanah 12 → **24**; Serangga Air tetap **18**; Udang Sungai 26 → **70**; Umpan Kilau 34 → **96**. Efek `baitWeight()` tidak diubah. Tidak ada jenis umpan baru.
- **Habitat & temuan:** tambahan pengali distrik & spot (doc 05, JSON); `biteMul` per spot: Dermaga 1,00; Teluk 0,70; Muara 0,95; Sungai 0,90; Rawa 1,05; Tanjung 1,15; Lubuk 1,25. `waktu tunggu = (2,4 + acak × 7,5) × rodStats().waitMul × rainActivity × castLane.waitMul × feeding.waitMul × spot.biteMul`. Bobot temuan dasar 1 → 4 (4,0 / 4,0 / 3,2 / 3,2) + pengali spot (doc 05). Temuan **tidak** dihitung sebagai spesies di jurnal/papan (tampil "80 ikan + 6 temuan"). Nilai, grade, ukuran, rumus `qualityMul`, dan beban alat tidak diubah.

---

## 5. Pemulihan Lembah (P1)

**Tujuan:** memberi tujuan jangka menengah bersama, membuat koin punya guna, dan membuat desa terlihat berubah karena usaha pemain.

### Aturan
1. **Poin Lembah** dikumpulkan per room:
   - Sumbangan koin di Papan Komunitas: 10 koin = 1 poin. Tombol cepat: 100 koin (10 poin), 500 koin (50 poin), 2.000 koin (200 poin), dengan konfirmasi untuk ≥ 500 koin. Sumbangan tidak bisa ditarik.
   - Menyelesaikan pesanan: +20/25/30/45 poin sesuai jenis; bonus 3/3 +25 poin.
   - Sumbangan dicatat per pemain (nama + total) untuk daftar penyumbang; tidak memengaruhi hadiah.
2. **Ambang dan hadiah** (kumulatif, sekali per room):

| Tahap | Id | Poin | Setara koin saja | Hadiah |
|---:|---|---:|---:|---|
| 1 | `lapak_ramai` | 100 | 1.000 | **Lapak Ramai:** diskon 10% semua pembelian di kios pancing (joran, senar, kail, umpan) dan papan bibit; harga baru = `max(1, round(harga × 0,9))` (contoh 24 → 22; 70 → 63; 700 → 630; 2.800 → 2.520). |
| 2 | `dermaga_terang` | 400 | 4.000 | **Dermaga Terang:** pengali ×1,25 untuk ikan bernilai dasar ≥ 70 di Dermaga Tua (di atas tabel habitat); lentera menyala di dermaga (visual). |
| 3 | `kebun_berbunga` | 1.200 | 12.000 | **Kebun Berbunga:** petak kebun 12 → 16; bunga bermekaran di desa (visual). |
| 4 | `lembah_pulih` | 3.000 | 30.000 | **Lembah Pulih:** gelar room "Lembah Pulih"; lampion permanen di desa; saat Malam Lampion (senja hari ke-7), semua ikan bernilai dasar ≥ 90 bobotnya ×1,5 di semua perairan (Pesta Raya). |

3. **Penyimpanan:** per kode room, bentuk `{kodeRoom: {poin, tahap, sumbangan: {playerKey: total}}}`. Room `solo` atau offline memakai `localStorage`. Bila Arka belum menyediakan penyimpanan server, progres room online berumur selama server hidup; ini dicatat sebagai batasan, bukan disembunyikan. Diskon dihitung dari tahap room yang berlaku saat transaksi.
4. **Hadiah tidak mengunci konten inti.** Semua ikan, tanaman, dan spot tetap bisa diakses tanpa tahap apa pun. Tahap hanya menambah kenyamanan, peluang, petak, dan kemeriahan.
5. **Efek visual & suara** (Palet, Nada, Bumi): tahap 2 lentera dermaga; tahap 3 bunga & 4 petak baru (index 12–15 mengikuti tata letak Bumi); tahap 4 lampion di alun-alun; pembukaan tahap memicu pengumuman feed + suara khas.
6. **UI:** tab "Lembah" di Papan Komunitas: progress bar 4 tahap, hadiah berikutnya, tombol sumbang, 5 penyumbang teratas. Bila tahap penuh, tampil "Lembah Pulih" dan total sumbangan.

### Kriteria lulus
- Profil baru solo: tahap 1 tercapai ≤ 2 sesi; tahap 4 tercapai dalam 10–16 sesi (target uji Sari; bukan syarat mutlak bila angka diubah).
- Empat pemain di room yang sama: sumbangan dan poin pesanan semua pemain dijumlah; satu pemain tidak bisa menghapus poin; muat ulang tidak mengubah poin.
- Diskon 10% berlaku di semua pembelian dan dibulatkan benar (contoh 24 → 22; 18 → 16; 70 → 63; 96 → 86; 700 → 630; 2.800 → 2.520); tidak berlaku dua kali.
- Tahap 3 menambah 4 petak yang benar-benar bisa dicangkul, ditanam, disiram, dipanen, dan ikut tersimpan.
- Tahap 2 hanya mengubah bobot ikan bernilai ≥ 70 di Dermaga Tua; tidak mengubah Teluk atau spot lain.
- Tidak ada error saat room kosong, saat offline, atau saat pemain keluar sebelum hadiah tampil.

### Dependensi
Arka (penyimpanan room), Dika/Bima (server plots dinamis 12→16, diskon, pengali Dermaga), Bumi (posisi 4 petak + dekor), Palet (lentera, bunga, lampion, 5 aset), Nada (SFX pengumuman), Rupa (tab Lembah), Tinta (teks).

---

## 6. Malam Lampion (P1)

**Tujuan:** memberi ritme mingguan yang ditunggu tanpa menghukum yang melewatkannya.

### Aturan
1. **Kapan:** setiap hari ke-7 musim (`dayOfSeason(day) == 7`) pada fase senja (waktu 0,66–0,86; ±4 menit nyata). Terjadi 4× per tahun game (tiap 2 jam 20 menit).
2. **Efek selama jendela:**
   - Semua perairan: bobot spesies `ikanlentera` (Ikan Lentera) dikali **3,0**. Karena di Kolam Rimbun Cahaya sudah ada pengali 3,2, di sana menjadi 9,6; di perairan lain Ikan Lentera jadi muncul.
   - Pesanan yang disetor pada hari itu: hadiah koin ×1,5 (dibulatkan ke bawah ke kelipatan 5) dan poin +5.
   - Visual: lampion menggantung & partikel cahaya di langit desa dan dermaga (Palet), ambience/musik lebih hangat (Nada); pengumuman feed saat mulai: "Malam Lampion dimulai! Ikan Lentera naik ke permukaan sampai senja usai." dan saat selesai: "Lampion padam. Sampai musim depan."
   - Bila Pemulihan Lembah tahap 4 aktif: **Pesta Raya**, semua ikan bernilai dasar ≥ 90 bobotnya ×1,5 di semua perairan selama senja.
3. **Tidak ada yang hilang permanen:** Ikan Lentera tetap bisa ditangkap di Rimbun Cahaya kapan saja; lampion hanya memperbesar peluang dan kemeriahan.
4. **Hari ke-7 tetap hari biasa** untuk pesanan, kebun, dan joran.

### Kriteria lulus
- Deteksi hari ke-7 dan jendela waktu benar sebelum dan sesudah muat ulang; efek bobot hanya aktif di dalam jendela (uji 1 dtk sebelum, di tengah, 1 dtk sesudah).
- Di luar Rimbun, peluang Ikan Lentera meningkat terukur saat jendela aktif; di Rimbun juga meningkat tetapi tidak mendominasi (> 40% tangkapan).
- Pesanan yang disetor saat Malam Lampion membayar koin ×1,5 dan poin +5 tepat sekali; pesanan di hari yang sama sebelum jendela tidak dihitung ganda.
- Tidak ada error bila room kosong atau dimuat tepat saat jendela mulai.

### Dependensi
Bima (`rollSpecies`, pesanan), Dika (waktu/hari), Palet (lampion & partikel), Nada (ambience), Rupa (pengumuman feed), Tinta (teks).

---

## 7. Papan Komunitas: Sorotan Musim (P2)

**Tujuan:** memberi alasan sosial yang ringan di papan tanpa PvP atau hukuman.

### Aturan
1. Setiap musim (7 hari) punya satu **Sorotan** yang dirotasi menurut nomor musim (`Math.floor(hari / 7) % 4`):
   - Musim 0: **Ikan Terberat** (cm terbesar).
   - Musim 1: **Kolektor** (jumlah ikan baru yang tercatat selama musim itu).
   - Musim 2: **Pemburu Grade** (poin: Bagus 1, Langka 3, Epik 9, Legendaris 27, Mitos 81).
   - Musim 3: **Paling Rajin** (jumlah pesanan yang disetor selama musim).
2. Papan menampilkan 3 teratas per Sorotan. Juara mendapat lencana di samping nama selama musim berikutnya dan 1 bungkus Cacing Tanah gratis (6 lempar). Tidak ada hadiah koin besar.
3. Data dihitung server dari pesan `catch` dan setoran pesanan. Protokol `catch` perlu tambahan `speciesId`, `gradeTier`, dan `quality` (saat ini hanya label, ukuran, speciesCount).
4. Skor direset setiap ganti musim; papan tetap menampilkan rekor all-time yang sudah ada.

### Kriteria lulus
- Skor musim benar untuk 4 kategori; reset tepat di hari ke-7 → hari ke-1; lencana pindah ke juara baru; tidak ada duplikasi hadiah saat muat ulang.

### Dependensi
Arka (penyimpanan skor musim per room), Bima/Dika (protokol catch), Rupa (tata letak papan), Tinta (nama lencana).

---

## 8. Perbaikan UX dan Simpan-Muat (P0)

**Tujuan:** tidak ada progres yang hilang diam-diam; angka di layar sesuai dengan yang benar-benar diterima.

### Kebutuhan
1. **Persistensi lengkap:** tambahkan ke `ProfileData` dan `pushProfile`/`onProfile`:
   - `basket`: daftar tangkapan `{ speciesId, label, cm, gradeTier, quality, coins, where }`;
   - `seeds`, `harvested`;
   - `tackle`: `{ rod, line, hook, condition: { rod, line, hook }, drag, action, hookSize, bait, baits: { cacing, serangga, udang, kilau } }` (semua state V2 di `shop.ts`, plus field `where`/hasil baru bila perlu);
   - `minds`, `milestones`, `tutorial`, dan `pesanan` room.
   `localStorage` tetap dipakai sebagai cadangan offline dan migrasi dari kunci `senja.tackle` lama.
2. **Simpan segera setelah transaksi penting:** jual, beli, tanam, panen, setor pesanan, milestone, ganti hari, servis. Jangan menunggu interval 15 detik. Dorong `minds` bersama profil.
3. **Kejujuran angka:** kartu tangkapan dan toast berbunyi "Masuk keranjang: +{coins} koin saat dijual"; HUD keranjang menampilkan jumlah item dan total nilai; prompt keranjang "Jual N, X koin" tetap. (Kartu tangkapan tetap boleh menampilkan nilai koin sebagai informasi.)
4. **Papan & jurnal:** hitung `spesies` hanya dari 80 ikan; tampilkan "80 ikan + 6 temuan" di jurnal dan papan. `speciesCount` di protokol dihitung dari ikan saja.
5. **Konsistensi pesan gagal:** "koin kurang", "belum ada di keranjang", "alat perlu diservis". Tidak ada transaksi yang mengubah state lalu gagal.
6. **README & komentar:** perbaiki "86 jenis ikan" → "80 ikan + 6 barang temuan"; perbaiki komentar Mitos di `grade.ts`/`fishing.ts` agar sesuai angka sebenarnya (1 dari 92 pada luck 1,0).

### Kriteria lulus
- 20 kali siklus: tangkap 2 ikan, beli 1 umpan, tanam 3 bibit, siram, muat ulang halaman di tengah → keranjang, bibit tersisa, petak & tahap tanaman, joran/senar/kail & kondisi, stok umpan, pengaturan drag/action/kail, memori NPC, milestone, panduan pulih persis; 0 kehilangan data.
- Buka di perangkat kedua dengan token yang sama → data yang sama (termasuk tackle, keranjang, bibit, memori NPC).
- 0 toast "+koin" muncul sebelum transaksi jual.
- Versi simpanan lama tanpa field baru tetap dimuat tanpa crash (nilai bawaan aman); kunci `senja.tackle` versi lama termigrasi.

### Dependensi
Arka (skema profil & migrasi), Bima (keranjang, transaksi, tackle), Dika (state room), Rupa (teks & HUD), Vera (uji muat ulang & lintas perangkat).

---

## 9. Urutan perakitan yang disarankan `[usulan]`

1. **Fondasi data (P0):** simpan profil lengkap + rebalance gear/umpan/tanaman/habitat/temuan + `biteMul`. Tanpa UI baru, game sudah membaik.
2. **Milestone + Panduan (P0):** dua-duanya hanya butuh bendera profil dan pengecekan; hadiah langsung terasa.
3. **Pesanan Warga (P0):** state room, panel, hadiah, memori NPC.
4. **Pemulihan Lembah (P1):** state room, tab papan, diskon, pengali Dermaga, +4 petak, dekor.
5. **Malam Lampion (P1):** aturan kecil setelah pesanan & tanaman stabil.
6. **Papan Sorotan (P2)** dan konten tambahan (#3, #4, #11).

## 10. Kriteria lulus gabungan paket P0

- Semua kriteria per sistem di atas terpenuhi dengan bukti Vera.
- Playtest Sari (≥ 6 pemain eksternal, sesi 20–30 menit): ≥ 80% menyelesaikan minimal 2 dari 3 pesanan hari pertama; ≥ 80% menilai "ingin lanjut main" ≥ 4/5; median waktu sampai pemain tahu apa yang mau dikerjakan berikutnya ≤ 5 menit; 0 kehilangan data.
- Tidak ada bug Blocker/Kritis; 0 error konsol; 10 menit offline setelah muat pertama tanpa error.
- Angka final boleh berbeda dari usulan setelah diuji, tetapi perubahan harus dicatat di log keputusan Rani dan tabel di `tabel/parameter-desain.json` ikut diperbarui.
