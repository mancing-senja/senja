# 07 · Audit Tata Ruang Senja `6795e03`

**Status:** `[terukur]` · 26 Des 2026 · Bumi  
**Inti:** Fondasi dunia Senja sudah kuat dan punya identitas. Masalah utamanya bukan ukuran peta, melainkan **distribusi alasan untuk berhenti** dan **keterbacaan dua rute ujung** (Sungai Bening dan kampung timur/selatan).

## 1. Metode

- Sumber: `buildMap()` dari `src/client/world/map.ts` pada `mancing-senja/senja@6795e03`, dijalankan lewat `npx tsx` dan disimpan sebagai snapshot `data/peta-ringkas-6795e03.json`.
- Waktu tempuh: BFS 4-arah pada grid tile, kecepatan 46 px/dtk, 1 tile = 16 px, dari tile spawn `(75,6)`.
- Jarak ke penanda: jarak BFS multi-sumber ke 98 anchor yang sudah ada (28 pintu, 24 lore, 7 perairan darat, dan prop budaya seperti milestone, pylon, sumur, papan, lentera, blok, benteng, kapel, kandang, gerobak, tanda, api unggun).
- **Batas metode:** belum menghitung collision halus, radius prop, NPC bergerak, atau jalur diagonal. Angka waktu adalah perkiraan desain, bukan hasil pengukuran playtest.

## 2. Angka kunci `[terukur]`

| Metrik | Nilai |
|---|---:|
| Ukuran peta | 280 × 150 tile (42.000 tile; 4.480 × 2.400 px) |
| Lintas horizontal / vertikal lurus | 97 dtk / 52 dtk |
| Hari game | 1.200 dtk (20 menit); jendela senja 240 dtk |
| Tile rumput | 30.214 (71,9%) |
| Tile air (danau dalam, dangkal, sungai, rawa, kolam roh) | 5.026 (12,0%) |
| Tile terblokir (bangunan, tembok, tepi hutan) | 2.962 (7,1%) |
| Komponen jalan utama | 33.940 tile; 29 kantong kecil total 72 tile di tepi peta |
| Prop total | 12.795 |
| Prop bunga + rumput tinggi | 8.375 (65,5%) |
| Prop pohon + semak + batu | 3.785 (29,6%) |
| Prop vegetasi + batu | 12.493 (97,6%) |
| Papan, plakat, terminal, notice, tablet | 42 prop |
| Lentera / milestone / sumur / warung / papan komunitas | 24 / 7 / 4 / 1 / 1 |
| Pintu | 28: 20 Rumah Warga, 1 Pondok, 6 Toko Neon, 1 Aula |
| Pintu tak terjangkau dari spawn | 0 |
| Lore | 24: 6 benteng, 6 kolam, 6 neon, 6 rimbun |
| Lore tak terjangkau | 0 |
| Anchor penanda yang dihitung | 98 |
| Tile utama berjarak ≥10 tile (3,5 dtk) dari anchor | 83,8% |
| Tile utama berjarak ≥30 tile (10,4 dtk) dari anchor | 44,0% |
| Tile utama berjarak ≥50 tile (17,4 dtk) dari anchor | 20,0% |
| Tile ≥30 tile dari anchor per kuadran | barat laut 5%, timur laut 31%, barat daya 72%, tenggara 61% |

## 3. Waktu tempuh dari spawn `[terukur]`

| Tujuan | Tile pijak | Jalan kaki | Catatan |
|---|---|---:|---|
| Dermaga Tua | (75,4) | 1 dtk | Spawn |
| Lubuk Dalam (ujung dermaga) | (75,3) | 1 dtk | Cast jauh ke utara |
| Tanjung Batu | (52,5) | 13 dtk | Dekat, tetapi tidak punya mark peta |
| Teluk Eceng / dermaga kecil | (117,19) | 21 dtk | Dermaga sudah ada |
| Rawa Teduh / tepi barat | (48,54) | 26 dtk | Tanpa dek |
| Benteng Lama | (18,32) | 29 dtk | Lewat Pos Jaga |
| Rimbun Cahaya | (84,87) | 31 dtk | Lewat kebun dan jalur spur |
| Dermaga Neon | (158,30) | 40 dtk | Lewat jalan poros |
| Muara Sungai | (131,13) | 44 dtk | Tidak ada dermaga |
| Pos Timur | (228,44) | 66 dtk | Satu jalan masuk dari Neon |
| Kampung Selatan | (152,124) | 68 dtk | Dari jembatan |
| Sungai Bening | (231,106) | 89–90 dtk | Perairan paling jauh; tanpa jalan terlihat |

## 4. Yang sudah bekerja baik

1. **Danau di utara sebagai kompas.** Bentuk garis pantai, tanjung, teluk, dan muara langsung memberi arah tanpa perlu UI.
2. **Tiga distrik punya siluet berbeda.** Hasil art pass #6 dan #7 membuat Benteng (kapel, kandang, gerbang) dan Neon (blok bertingkat, gang, papan) benar-benar terasa seperti tempat, bukan filter warna.
3. **Jaringan jalan utama sudah ada.** Poros barat-timur menghubungkan Benteng, Pos Jaga, desa, kebun, dan Neon; spur selatan ke Rimbun; jalur ke dua outpost; jembatan di (195,72).
4. **Semua lore dan pintu terjangkau.** Tidak ada konten yang benar-benar terputus.
5. **Jembatan Bening adalah simpul bagus.** Ia menghubungkan Sungai, Kampung Selatan, dan Neon tanpa perlu tempat baru.
6. **Dua outpost punya bentuk yang benar.** 5 dan 6 rumah, sumur, dua kebun berpagar, lima lentera, dan masing-masing dua warga. Mereka tidak perlu menjadi desa kedua.

## 5. Temuan dan bukti

### Temuan 1 · Padat secara visual, jarang secara penanda
- **Bukti:** 97,6% prop adalah vegetasi dan batu; bunga + rumput tinggi saja 65,5%. Hanya 42 prop yang berupa papan/plakat/terminal/notice/tablet, 24 lentera, 7 milestone. 44,0% tile utama berjarak ≥30 tile (10,4 dtk) dari penanda mana pun; 20,0% berjarak ≥50 tile (17,4 dtk).
- **Dampak:** pemain melihat dunia yang rimbun, tetapi sering berjalan lebih dari satu setengah layar tanpa sesuatu yang sengaja ditempatkan untuk dilihat atau dibaca.
- **Usulan:** P0 Jalur Bening + Titian Bening + Ambang Rimbun; P1 Titian Rawa dan dekor Pemulihan Lembah. Pertahankan pepohonan yang ada; tambah penanda budaya, bukan semak baru.

### Temuan 2 · Sungai Bening bisa dicapai, tetapi tidak bisa dibaca
- **Bukti:** spot `sungai` di pusat `(233,106)` berjarak 90 dtk dari spawn, 24 dtk dari Jembatan Bening lewat rumput liar. Tidak ada jalur tanah dari jembatan ke tebing sungai. Jalur selatan dari jembatan berbelok ke barat menuju Kampung Selatan, bukan ke sungai.
- **Dampak:** pemain baru bisa mendengar tentang Sungai Bening dari pesanan atau papan, melihat pin di peta, tetapi tidak menemukan jalan yang meyakinkan.
- **Usulan:** Jalur Bening 2 tile (P0) + Titian Bening 2×2 (P0). Jalur ini tidak memangkas waktu (89–90 dtk vs 88 dtk liar); nilainya adalah keterbacaan.

### Temuan 3 · Dua ujung peta kehilangan identitas
- **Bukti:** 24 catatan terkonsentrasi 6 per anchor di benteng, kolam/desa, neon, dan rimbun. Nol catatan di Pos Timur, Kampung Selatan, Sungai Bening, atau Rawa. Dua puluh pintu rumah berlabel sama: "Rumah Warga". Pos Timur dan Kampung Selatan hanya berbeda jumlah rumah (5 vs 6) dan dua nama warga.
- **Dampak:** perjalanan 1 menit ke timur atau selatan terasa seperti mencapai lampiran, bukan tempat.
- **Usulan:** P0 papan Pos Timur dan Kampung Selatan; peta menandai keduanya; brief Tinta untuk 1 catatan opsional di tiap outpost. Tidak menambah layanan baru.

### Temuan 4 · Semua 28 pintu memakai generator yang sama
- **Bukti:** `buildInterior()` di `interior.ts` membangun ruang dari seed, furnitur, dan nama acak untuk semua pintu. `aula-benteng` memakai ukuran `large` dan selalu mendapat 2–3 warga acak dari pool medieval; `pondok` bisa mendapat warga acak. Belum ada interior authored.
- **Dampak:** pintu terasa hidup, tetapi tempat yang paling bermakna (rumah pemain, aula benteng, toko pertama di Neon) tidak punya penulis ruang.
- **Usulan:** P1 tiga interior jangkar (Pondok, Aula, Pasar Bawah Neon) dan tiga ruang eksplorasi santai. Jangan ubah 28 pintu sekaligus.

### Temuan 5 · Peta K belum mewakili dunia yang sudah ada
- **Bukti:** `MARKS` di `world-map-panel.ts` hanya berisi 8 nama: Kampung Danau, Dermaga, Kebun, Benteng Lama, Dermaga Neon, Rimbun Cahaya, Pos Timur, Kampung Selatan. Tidak ada Teluk, Tanjung, Muara, Rawa, Sungai Bening, Jembatan, Kapel, atau nomor perairan.
- **Dampak:** pemain yang menemukan tempat baru tidak melihatnya terkonfirmasi di peta; Sungai Bening yang paling sulit dicari justru tidak punya label.
- **Usulan:** mockup `peta/senja-mockup-peta-panel.png`: 10 perairan bernomor, 6 penanda utama, 3 bingkai distrik, legenda 1 baris. Tetap tanpa daftar misi.

### Temuan 6 · Enam catatan "kolam" menumpuk di desa, dua di antaranya salah tempat
- **Bukti:** semua catatan wilayah `kolam` berada di kotak x=89..98, y=19..29: `papan-bagi-hasil` (90,19), `rawa-tanda` (98,19), `ladang` (89,20), `dermaga` (96,26), `sumur` (93,28), `batu-kesepakatan` (93,29). `dermaga` bertuliskan "Dipaku di tiang dermaga" dan `rawa-tanda` bertuliskan "Batu ini ditaruh menghadap rawa", padahal keduanya berada di alun-alun desa.
- **Dampak:** pemain yang mencari catatan sesuai isinya akan bingung; dermaga dan rawa tidak mendapat penanda lore yang seharusnya menjadi hadiah eksplorasi.
- **Usulan `[putusan]`:** pindahkan `dermaga` ke `(73,16)` di mulut kiri Dermaga Tua dan `rawa-tanda` ke `(41,59)` di tepi barat Rawa. Kedua tile kosong, bisa diinjak, dan tidak menabrak apa pun. Teks tidak berubah. Butuh persetujuan Tinta/Dika.

### Temuan 7 · Petak kebun ke-13 sampai ke-16 menabrak jalur jika ditambah naif
- **Bukti:** baris petak ketiga yang paling alami ada di y=44, x=86..93. Namun `carvePath` dari kebun ke jembatan saat ini mulai di `(PLOT_TX*16+60, (PLOT_TY+6)*16)`, yaitu sekitar `(89,44)`, tepat di tengah baris baru.
- **Dampak:** bila tahap 3 Pemulihan Lembah hanya menambah empat petak tanpa menggeser awal jalur, petak baru dan jalan akan saling menimpa.
- **Usulan:** pakai baris y=44, x=86..93, dan geser awal Jalur Jembatan ke `(95,45)` saat tahap 3 aktif. Posisi sudah divalidasi; papan dan lentera di `(84,45)` dan `(94,45)`.

## 6. Prioritas rekomendasi

| Prioritas | Tindakan | Pemilik | Alasan |
|---:|---|---|---|
| **P0** | Update peta K: 10 perairan bernomor + 6 penanda | Rupa/Dika | Perubahan termurah, dampak terbesar pada orientasi |
| **P0** | Jalur Bening + Titian Bening | Dika/Pixel | Menutup rute buta paling jelas |
| **P0** | Ambang Rimbun | Dika/Palet | Memberi Rimbun momen kedatangan |
| **P0** | Papan Pos Timur, Papan Kampung Selatan, Patok Muara | Dika/Tinta | Memberi nama pada dua kampung dan mulut sungai |
| **P0/P1** | 4 petak baru + dekor Pemulihan Lembah | Bima/Dika/Palet | Ketergantungan langsung dari Gagas |
| **P1** | Relokasi `dermaga` dan `rawa-tanda` | Tinta/Dika | Memperbaiki dua lore yang salah tempat tanpa menulis ulang |
| **P1** | Titian Rawa, interior jangkar, 3 ruang eksplorasi | Dika/Bima/Tinta/Palet/Nada | Pengayaan setelah P0 lulus |
| **P2** | Pelabuhan Kabut | Pixel/Gagas/Palet/Tinta | Ekspansi opsional, bukan syarat selesai 1.0 |

## 7. Cara mengecek ulang

1. Jalankan `python3 desain-dunia/alat/validasi-tapak.py --tulis-tabel`; pastikan 0 error dan 24/24 lore terjangkau.
2. Bandingkan `tabel/metrik-tata-ruang-6795e03.csv` dengan hasil skrip; semua angka `[terukur]` di dokumen ini berasal dari sana.
3. Untuk angka jarak ke penanda, skrip validasi menghitung ulang 98 anchor dan BFS multi-sumber; hasilnya ada di `data/hasil-validasi.json` bagian `ruang_kosong`.
4. Jika kode `map.ts` berubah, perbarui snapshot peta lebih dulu. Jangan mengutip angka dokumen ini untuk commit yang lebih baru tanpa menjalankan ulang.
