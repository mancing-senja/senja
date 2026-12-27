# Tren Visual Pixel 2026 dan Arah Seni Senja 1.0

**Pemilik:** Sari (Riset & Komunitas, Studio Pixel)
**Status:** Draf usulan untuk pemilik dan Pixel, 27 Desember 2026. Belum diuji ke pemain dan belum mengubah aset atau kode apa pun.
**Basis:** enam lembar referensi pemilik (folder `Shared/Transfers/3d8c3d66-1701-4229-a315-fa2555f2146e/`, diterima 26 Desember 2026), `main@cb8b71e`, screenshot di `senja-kerja/bukti/pixel-overhaul/`, dan data publik Steam yang diakses 27 Desember 2026.

---

## 0. Ringkasan satu menit

1. **Arah yang paling pas untuk Senja: cozy-anime pixel dengan dasar hangat dan neon sebagai aksen.** Bukan retro 8-bit, bukan 2.5D sinematik, bukan horor.
2. **Enam lembar referensi pemilik menunjuk ke karakter.** Yang menonjol: chibi anime dengan rambut bervolume, mata ekspresif, pakaian modern berlapis, dan aksesori kecil seperti ransel, jepit rambut, dan sneaker. Latar ungu bercahaya di lembar itu berfungsi memamerkan karakter, bukan untuk ditempel ke semua layar game.
3. **Pasar 2026 membuktikan arah itu.** Fields of Mistria 1.0 (5 Agustus 2026) punya 29.494 ulasan bahasa Inggris dengan 97% positif per 27 Desember 2026, dan 1.593 ulasan dalam 30 hari terakhir dengan 98% positif. Tag publiknya mencakup Anime, Pixel Graphics, Cute, dan Relaxing.
4. **Yang masih kurang di `main@cb8b71e`.** Palet, karakter, potret, langit, dan UI sudah berubah, tetapi bentuk bangunan, pohon, ikan, dan props masih memakai generator lama. Permukaan desa juga masih penuh titik kecil, sehingga tokoh utama dan warga sukar dibedakan dalam sekali lihat.
5. **Rekomendasi.** Kunci ulang tiga lapisan sekaligus: karakter chibi yang punya siluet dan wardrobe modern, dunia yang bersih dengan satu ikon besar per layar, serta UI yang terasa cozy, bukan HUD esport. Sebelum menyebut visual baru "lebih modern", jalankan uji persepsi di `docs/playtest/08-uji-persepsi-visual.md`.

**Yang perlu diputuskan pemilik atau Pixel:**

- Setujui arah **cozy-anime pixel: hangat sehari-hari, neon saat malam**.
- Tentukan nasib UI: kertas hangat atau kaca gelap. Riset ini merekomendasikan kertas hangat untuk HUD dan dialog, dengan kaca gelap hanya untuk splash, pembuat karakter, dan momen khusus.
- Izinkan vertical slice visual dan uji persepsi internal 3 sampai 5 anggota non-seniman. Uji eksternal 6 sampai 8 pemain menunggu izin pemilik (KEP-S-011).

---

## 1. Enam lembar referensi pemilik: apa yang terbaca

Semua lembar hanya dibaca sebagai arah rasa. Tidak ada nama, karakter, atau gambar dari lembar ini yang boleh dipakai di Senja.

| Berkas dan ukuran | Yang terlihat | Pelajaran untuk Senja | Jangan disalin |
|---|---|---|---|
| `4ae5c29a-6ba3-4597-afd8-7a27b8d76718.png` (438x593) | Satu karakter gadis lila setinggi 67 px dan lebar 31 px, rambut satu massa dengan pita kilau, rok pendek, sepatu berujung jelas, latar pink polos | Karakter sekecil 67 px masih bisa punya siluet dan detail yang terbaca | Karakter, warna pink, dan proporsi persisnya |
| `Kevin Pixel Character Reference Sheet.png` (1402x1122) | Lembar karakter laki-laki: empat sudut pandang, potret 3/4 besar, pakaian dipisah per lapisan (luar, dalam, celana, sepatu, aksesori), palet swatch, latar krem kotak-kotak | Wardrobe berlapis dan aksesori memberi pemain alasan untuk mengubah penampilan. Lembar seperti ini juga jadi materi promosi | Nama, wajah, jaket, dan gaya rambut karakter |
| `Razan Neon Pixel Asset Guide.png` (1402x1122) | Panduan sprite 48x48, empat arah, siklus jalan 6 frame, garis pinggul per arah, panel hitam dengan aksen neon; peringatan agar sumber PNG tidak dikompresi JPG | Disiplin animasi: kaki dan pinggul konsisten, gerak konservatif, satu arah satu spec. Panel gelap dengan garis neon tipis terlihat rapi | Karakter, nama, dan tata letak panduan yang identik |
| `image-gen-1(6).png` (1536x1024) | Chibi anime perempuan: rambut panjang bergelombang, mata ungu, cardigan krem, dress gelap, ransel, jepit rambut, sneaker. Ada empat sudut pandang, potret 3/4, siklus jalan 6 frame, swatch palet, dan close-up aksesori di latar ungu bercahaya | Satu karakter punya kepribadian lewat siluet dan aksesori kecil. Wajah, kilau rambut, dan kontras latar gelap membuat mata langsung tertuju | Karakter, kombinasi pakaian, dan efek glow-nya |
| `image-gen-1(7).png` (1536x1024) | Sprite sheet karakter yang sama: baris diam depan, belakang, samping, jalan; potret 3/4 besar; empat ekspresi wajah (netral, senyum, mata tertutup, mulut terbuka); detail ransel dan sepatu | Rentang ekspresi menjual karakter. Potret warga bisa punya beberapa suasana, bukan satu wajah datar | Karakter dan ekspresi persisnya |
| `Pixel World Sprites Pack Atlas.png` (1536x1024) | Atlas dunia berlabel: tile tanah 16x16, dinding dan lantai, autotile, props kecil sampai besar, pohon 32x32 dan 48x48, bangunan rumah, toko, fasilitas, jembatan, tebing, tile animasi, sumber cahaya, contoh peta, skala karakter 48x48, palet 364 warna | Kekayaan dunia datang dari tile 16 px yang konsisten, hierarki ukuran prop, bangunan besar yang mudah dikenali, dan sumber cahaya. Skala karakter 48x48 membuat tokoh terasa hadir | Tata letak dan gaya persis atlas itu; Senja tetap butuh bahasa gambar sendiri |

**Catatan transparansi:** dua lembar `image-gen-1` adalah contoh gaya, bukan aset produksi. Lembar Kevin dan Razan memakai nama karakter yang tidak boleh masuk ke Senja. Semua karakter Senja tetap 23 warga dan 12 rupa pemain yang sudah ada, atau rupa baru yang dibuat orisinal untuk mereka.

---

## 2. Sinyal pasar pixel dan cozy per 27 Desember 2026

Angka di bawah diambil langsung dari halaman publik Steam pada 27 Desember 2026. Jumlah ulasan bisa berubah setiap hari. Tabel lengkap ada di `data-visual-2026-12-27.csv`.

| Judul | Rilis atau status | Ulasan bahasa Inggris (positif) | Ulasan 30 hari terakhir | Tag visual utama | Pelajaran untuk Senja |
|---|---|---|---|---|---|
| Fields of Mistria | 1.0, 5 Agustus 2026 | 29.494 (97%) | 1.593 (98%) | Pixel Graphics, Anime, Cute, Relaxing, Farming Sim | Bukti terkuat lane cozy-anime pixel. Karakter, kostum warga musiman, 30+ warga, kustomisasi karakter dan rumah |
| Witchbrook | 28 Januari 2027 | Belum ada ulasan | - | Pixel Graphics, Cute, Isometric, Life Sim, Online Co-Op | Antusiasme tinggi untuk dunia pixel hangat dan main berempat; detail lingkungan yang hidup |
| Mina the Hollower | 28 Mei 2026 | 6.901 (89%) | 661 (83%) | Pixel Graphics, Gothic, Dark Fantasy, Colorful | Pixel bergaya Game Boy Color tetap laku kalau animasi dan arah seninya kuat. Ini lane aksi, bukan lane Senja |
| REPLACED | 14 April 2026 | 4.206 (87%) | 648 (92%) | Pixel Graphics, Cinematic, Cyberpunk, 2.5D, Atmospheric | Pixel 2.5D sinematik terasa premium. Ini bukan lane cozy Senja |
| Neverway | 2027 | Belum ada ulasan | - | Pixel Graphics, Psychological Horror, Life Sim, Hand-drawn | Palet muted ungu, hijau, oranye dan genre campur. Masih menunggu rilis |
| Mini Cozy Room: Lo-Fi | 30 Maret 2025 | 836 (96%) | 175 (94%) | Pixel Graphics, Cozy, Character Customization, Cute | Karakter chibi dan dekorasi adalah daya tarik utama, walau scope-nya kecil |
| WEBFISHING | 11 Oktober 2024 | 50.161 (97%) | 165 (89%) | Fishing, Multiplayer, Cute, Character Customization, 3D | Pembanding sosial terdekat. Bukan pixel, kekuatannya di karakter dan kebersamaan |
| Cast n Chill | 16 Juni 2025 | 5.434 (95%) | 101 (92%) | Pixel Graphics, Relaxing, Fishing, Atmospheric, Minimalist | Pixel tenang dan bersih. Karakternya tidak menonjol, jadi ini pembanding langsung tempat Senja bisa menang lewat karakter |
| Tiny Bookshop | 7 Agustus 2025 | 5.383 (96%) | 234 (94%) | Cozy, Hand-drawn, Management, Cute | Cozy tidak wajib pixel. Senja tetap memilih pixel sesuai arahan pemilik |
| Moonlighter 2 | 2 September 2026 | 1.912 (82%) | 104 (78%) | Tanpa tag Pixel Graphics, beralih ke 3D | Contoh game pixel yang pindah ke 3D. Bukan arah Senja |

### 2.1 Cozy-anime pixel adalah lane paling ramai yang paling dekat dengan Senja

Fields of Mistria menunjukkan bahwa pasar cozy pixel 2026 memberi hadiah besar pada karakter yang terasa hidup. Di halaman Steam-nya, fitur yang dijual adalah kustomisasi karakter, rumah, dan kebun, 30+ warga, kostum warga yang berubah tiap musim, serta 12 kandidat romansa. Tag publiknya menggabungkan Anime dan Pixel Graphics dengan Cute dan Relaxing.

Senja sudah punya bahan yang sejajar: 12 rupa pemain, 23 warga, 28 catatan, 4 musim, kebun, dan room sampai 8 pemain. Bedanya, di `main@cb8b71e`, warga masih memakai rupa yang terlalu mirip satu sama lain dan detail wardrobe belum terbaca di ukuran 24x32. Referensi pemilik menunjukkan arah yang lebih berani: pakaian modern berlapis dan aksesori yang membuat tiap tokoh mudah diingat.

### 2.2 Yang dihargai bukan nostalgia retro, melainkan kerapian dan keterbacaan

Screenshot publik Fields of Mistria menunjukkan garis gelap tegas, bidang warna bersih, hijau dan pink yang cerah, serta HUD krem bergaya buku catatan. Witchbrook memilih detail isometrik yang rimbun dengan batu hangat dan bunga berwarna lembut. Keduanya tidak membuat pemain mencari-cari tokoh utama di antara noise.

Data OP Game Marketing (memakai estimasi Gamalytic) menyebut 6.422 game pixel rilis di Steam antara Agustus 2023 dan Agustus 2025, tetapi hanya 343 game (5%) yang mencapai 500 ulasan atau lebih. Tag Cute dan Atmospheric punya median pendapatan di atas baseline, dan artikel itu menyimpulkan satu kesamaan di antara yang berhasil: seni yang bagus. Angka ini estimasi pihak ketiga untuk Steam saja, jadi pakai sebagai arah, bukan kebenaran mutlak.

Konsekuensinya untuk Senja: mengganti palet saja tidak cukup. Bentuk bangunan, pohon, ikan, dan props perlu digambar ulang, dan tiap layar butuh satu ikon besar yang langsung dikenali.

### 2.3 Pixel modern punya beberapa rasa, jangan dicampur dalam satu layar

- **Cinematic 2.5D:** REPLACED, dengan cahaya dan kedalaman.
- **Retro gothic 8-bit:** Mina the Hollower, dengan animasi detail dan warna kuat.
- **Cozy-anime cerah:** Fields of Mistria, dengan karakter chibi dan dunia warna hangat.
- **Isometric rimbun:** Witchbrook, dengan detail lingkungan dan palet natural.
- **Muted psychological:** Neverway, dengan ungu, hijau, dan oranye yang diredam.

Senja cocok di **cozy-anime cerah dengan dasar hangat dan aksen neon di Dermaga Neon**. Mencampur 2.5D, gothic, dan glow neon di semua layar akan membuat identitasnya kabur dan layar terasa berat.

### 2.4 Karakter adalah iklan termurah dan terkuat

Enam lembar referensi pemilik hampir semuanya adalah lembar karakter: potret besar, beberapa sudut pandang, detail pakaian, palet, dan ekspresi. Itu bukan kebetulan. Di cozy game, pemain membeli rasa "aku ingin jadi orang ini" dan "aku ingin duduk di tempat ini".

- Fields of Mistria, Mini Cozy Room: Lo-Fi, dan WEBFISHING semuanya menjual kustomisasi karakter atau rumah.
- Artikel tren seni game 2026 dari HPL Game Design menempatkan Anime-Inspired Art dan Mascots & Characters sebagai tren utama.
- Panduan kapsul Steam 2026 dari StraySpark menekankan satu subjek fokus, kontras nilai ekstrem, dan wajah yang menghadap pemain. Kapsul diuji pada ukuran 120x45 px, bukan pada ukuran penuh.

Untuk Senja, anggaran poles terbesar sebaiknya masuk ke karakter hero, layar pembuat karakter, potret dialog, dan satu gambar kunci yang kuat.

### 2.5 Neon gelap itu bumbu, bukan dasar seluruh game

Latar ungu bercahaya di lembar referensi membuat warna karakter melonjak. Itu bagus untuk splash, pembuat karakter, potret, lembar karakter, dan Dermaga Neon. Tetapi cozy game menjual rasa aman dan hangat. Cast n Chill memakai tag Atmospheric dan Relaxing tanpa neon di mana-mana. Fields of Mistria memakai warna cerah dan HUD krem.

Neon di seluruh layar, termasuk tombol dan teks panduan, membuat UI terasa seperti game esport dan menambah noise. Rekomendasinya: **80% dunia memakai warna hangat atau natural, neon hanya di sumber cahaya dan Dermaga Neon.**

---

## 3. Arah usulan: cozy-anime pixel, hangat sehari-hari, neon saat malam

### 3.1 Karakter chibi yang dikenali dari siluet

- Proporsi sekitar 2,2 sampai 2,5 kepala, rambut satu massa tebal dengan pita kilau, mata ekspresif dengan catchlight, tangan dan sepatu terlihat, outline gelap hangat.
- Ukuran 32x48, 48x48, atau 48x64 diputuskan Pixel dan Palet. Syaratnya, kotak tabrakan kaki, anchor, collision, dan kamera tidak berubah karena alasan visual.
- 12 rupa pemain tetap ada dan punya karakter yang jelas: nelayan, petani, teknisi, pedagang, dan seterusnya. Tambahkan lapisan wardrobe modern yang terbaca: hoodie, cardigan, overall, jaket, sneakers, ransel, cap, jepit rambut, dan syal.
- 23 warga punya "kartu rupa" masing-masing. Satu ciri profesi dan satu aksesori yang langsung dikenali: caping Mbah Tarno, celemek Bu Rini, kunci pas Vex, jubah lumut Ambu. Nama, watak, dan cerita tidak diubah.

### 3.2 Dunia bersih dengan ikon besar di tiap layar

- Kurangi semak mikro dan titik kontras tinggi di latar. Pakai bidang warna besar dan 3 sampai 4 tone per material.
- Gambar ulang bentuk bangunan, pohon, ikan, tanaman, dan props yang sekarang masih memakai generator lama. Ganti warna saja tidak akan terasa baru.
- Tiap area punya satu landmark 48 sampai 96 px yang terlihat dari jauh: gerbang senja, pohon sakura, jembatan lampion, menara benteng, gerbang koi neon, atau cincin pohon roh.
- Karakter, ikan, dan benda interaktif selalu punya kontras paling kuat di layar. Latar boleh kaya warna, tetapi tidak boleh berebut perhatian.

### 3.3 Dasar hangat, neon di tempatnya

- Kampung Danau: hijau sage, krem, kayu madu, atap terakota, langit peach dan lavender.
- Benteng Lama: batu sage-biru, abu muda, panji rust dan amber.
- Rimbun Cahaya: teal gelap, mint, lavender lembut, cahaya dari dalam air dan jamur.
- Dermaga Neon: 80% indigo tenang, aksen pink, cyan, dan amber di jendela, papan nama, lampu, dan genangan basah.
- Splash, pembuat karakter, potret, dan lembar karakter boleh memakai latar gelap ungu bercahaya seperti referensi pemilik.

### 3.4 UI cozy, bukan HUD esport

Rekomendasi utama: panel kertas atau kayu hangat untuk HUD, dialog, jurnal, pesanan, dan toko. Krem sebagai badan panel, tinta biru gelap untuk teks, amber untuk aksi utama, coral hanya untuk penanda kecil. Kaca gelap boleh dipakai di splash, pembuat karakter, dan panel khusus.

- Border tipis dan sudut bertingkat pixel, bukan garis neon menyala di semua sisi.
- Teks panduan jangan memakai warna paling terang di layar. Panduan adalah pembantu, bukan bintang.
- Jangan menumpuk tiga elemen di atas layar yang sama: banner lokasi, panduan, toast, dan label nama. Beri satu fokus per saat.
- Font pixel Senja yang sudah ada dipertahankan. Target sentuh dan id tombol tidak berubah.

### 3.5 Presentasi karakter dan kunci visual

- Buat lembar karakter publik bergaya enam lembar referensi: 4 arah, potret 3/4, close-up aksesori, palet, dan pose khas. Cocok untuk press kit, media sosial, dan halaman rilis.
- Gambar kunci: satu karakter chibi pemancing di depan danau saat senja, satu elemen ikonik (kail, pelampung, lentera), wajah menghadap pemain. Uji dalam ukuran 120x45 px sebelum dipoles besar.
- Siapkan versi 1280x720, 460x215, 512x512, dan 1080x1920 dari satu konsep yang sama. Jangan memakai enam ilustrasi berbeda untuk enam slot.
- Semua karakter dan nama orisinal buatan Studio Pixel. Jangan memakai nama Kevin, Razan, atau karakter dari lembar referensi.

### 3.6 Batas keras yang tidak boleh dilanggar

- Tidak menyentuh gameplay, collision, ekonomi, pesanan, memancing, input, jaringan, dan audio.
- Tetap 100% pixel: tanpa smoothing, tanpa blur pada sprite, tanpa aset eksternal atau berhak cipta di runtime.
- Tidak mengubah id tombol, nama frame atlas, atau fungsi yang dipakai tes tanpa koordinasi Pixel.
- Jangan mengklaim "lebih modern", "lebih bagus", atau "hype" di materi publik sebelum build final lolos uji persepsi dan QA.

---

## 4. Audit singkat kondisi `main@cb8b71e` terhadap arah ini

Ini observasi cepat dari screenshot dan dokumen yang ada, bukan penilaian final atas branch tim.

| Lapisan | Sudah ada di `main@cb8b71e` | Jarak ke arah usulan | Bukti |
|---|---|---|---|
| Palet dan cahaya | 112 warna (78 inti + 34 Afterglow), 8 keyframe langit, bloom, partikel distrik | Sudah kaya, tetapi bloom, partikel, dan tile ramai membuat layar terasa bergetar. Palet belum dibagi ramp yang tegas | `docs/VISUAL-OVERHAUL.md`; `bukti/pixel-overhaul/after/01-village-morning.png` |
| Karakter dunia | Chibi anime 24x32, 12 look, 3 arah, 12 pose, potret 64x64 tiga suasana | Tokoh terlalu kecil untuk memperlihatkan detail wardrobe. Siluet 12 preset belum khas. 23 warga belum punya rupa unik | `after/characters-sheet.png`, `after/portraits-zoom.png` |
| Dunia | Tile permukaan baru: rumput, tanah, pasir, papan, cobble, aspal, grove, masonry; autotile air | Generator bangunan, pohon, ikan, tanaman, dan props lama masih dipakai. Bentuk belum berubah, hanya warna | `docs/VISUAL-OVERHAUL.md` bagian "Yang sengaja tidak disentuh" |
| Kepadatan dekor | Data peta: 12.803 prop, 10.432 di antaranya semak mikro non-solid (81,5%) | Rata-rata satu layar berisi puluhan prop kecil. Tokoh mudah tenggelam | `wt-bumi/desain-dunia/afterglow/01-diagnosis-dan-arah.md` (terukur di snapshot) |
| UI | Panel kaca indigo, aksen cyan dan pink, splash dan pembuat karakter baru | Terasa esport. Garis neon dan teks pink berebut perhatian dengan dunia. Di layar desa, banner lokasi, panduan, label nama, dan baris tombol muncul bersamaan | `after/01-village-morning.png`, `after/09-creator.png` |
| Presentasi | Lembar karakter dan potret internal sudah ada | Belum ada lembar karakter publik, logo, gambar kunci, atau screenshot final yang mengikuti build final | `docs/rilis/07-klaim-dan-verifikasi.md` bagian 3 |

**Kesimpulan audit:** `main@cb8b71e` sudah mengganti kulit, tetapi belum sepenuhnya mengganti bentuk dan cara menata layar. Itu sebabnya layar masih terasa beta meski paletnya sudah baru. Rombak total perlu menyentuh tiga hal sekaligus: bentuk karakter, bentuk dunia, dan bahasa UI.

---

## 5. Bahasa untuk materi rilis

**Deskripsi visual satu kalimat (usulan, belum boleh diklaim):**

> Pixel modern bergaya anime cozy: karakter chibi yang bisa kamu dandani, danau yang berubah dari senja hangat sampai lampu neon.

**Sudut berita untuk pers (usulan):**

- "Semua sprite lahir dari kode": 23 warga, 12 rupa pemain, satu danau empat rasa, tanpa aset eksternal saat bermain. Angka palet final diisi setelah keputusan visual 1.0.
- "Dari lembar karakter ke layar": bagaimana tim mengubah chibi 32x48 menjadi karakter yang bisa dikenali dari siluet dan aksesori. Bisa jadi artikel behind the scenes.

**Jangan ditulis di materi publik:**

- "Lebih bagus dari Fields of Mistria" atau perbandingan yang merendahkan judul lain. Nama pembanding hanya untuk riset internal.
- "Grafis AAA", "anime terbaik", "pasti viral", atau "paling hype".
- Klaim fitur yang belum di-merge atau belum diuji di perangkat nyata.

**Kata yang cocok untuk copy:** pixel modern, cozy, santai, hangat, ekspresif, chibi, warna senja. Hindari "epik" dan "revolusioner".

---

## 6. Uji hipotesis sebelum klaim

Semua ambang di bawah adalah usulan awal `[HIPOTESIS]`, belum diuji ke pemain. Protokol lengkap ada di `docs/playtest/08-uji-persepsi-visual.md`.

| Kode | Hipotesis | Ukuran | Ambang usulan awal |
|---|---|---|---|
| V1 | Versi baru terlihat lebih baru dan menarik | Pilihan paksa baru vs lama per layar; skor "modern" 1 sampai 7 | Minimal 70% pilihan jatuh ke versi baru; median modern versi baru minimal 5,0 dan naik minimal 0,8 poin dari versi lama |
| V2 | Versi baru tetap terasa pixel | Skor "pixel" 1 sampai 7 | Median minimal 6,0; maksimal 20% peserta memberi nilai 3 atau kurang |
| V3 | Rasa cozy tidak hilang | Skor "cozy" 1 sampai 7 | Median minimal 5,0; rata-rata tidak turun lebih dari 0,2 dari versi lama |
| V4 | Versi baru bikin ingin main | Skor "ingin main" 1 sampai 7 | Median minimal 5,0; rata-rata minimal sama dengan versi lama |
| V5 | Layar baru mudah dibaca | Tugas menemukan karakter, spot, warga, dan tujuan HUD | Minimal 80% peserta menemukan karakter pemain dalam 3 detik; minimal 80% menyebut genre mancing atau santai saat melihat layar desa |
| V6 | Karakter dan kustomisasi menjual | Skor pilihan karakter dan keinginan mengganti penampilan 1 sampai 7 | Median keduanya minimal 5,0 |

Urutan uji: internal 3 sampai 5 anggota non-seniman lebih dulu, lalu eksternal 6 sampai 8 pemain setelah izin pemilik. Hasil internal hanya petunjuk arah, bukan bukti lulus rilis.

---

## 7. Sumber dan cara cek

Semua tautan publik diakses 27 Desember 2026. Angka ulasan diambil dari ringkasan ulasan di halaman toko Steam masing-masing.

1. Fields of Mistria, Steam: https://store.steampowered.com/app/2142790/ (rilis 1.0 5 Agustus 2026; 29.494 ulasan bahasa Inggris, 97% positif; 30 hari terakhir 1.593 ulasan, 98% positif; tag Anime, Pixel Graphics, Cute, Relaxing).
2. Witchbrook, Steam: https://store.steampowered.com/app/1846700/ (rilis 28 Januari 2027; belum ada ulasan; tag Pixel Graphics, Cute, Isometric, Life Sim, Online Co-Op).
3. Mina the Hollower, Steam: https://store.steampowered.com/app/1875580/ (rilis 28 Mei 2026; 6.901 ulasan, 89% positif).
4. REPLACED, Steam: https://store.steampowered.com/app/1663850/ (rilis 14 April 2026; 4.206 ulasan, 87% positif).
5. Neverway, Steam: https://store.steampowered.com/app/2318330/ (rilis 2027; belum ada ulasan).
6. Mini Cozy Room: Lo-Fi, Steam: https://store.steampowered.com/app/3511030/ (rilis 30 Maret 2025; 836 ulasan, 96% positif).
7. WEBFISHING, Steam: https://store.steampowered.com/app/3146520/ (rilis 11 Oktober 2024; 50.161 ulasan, 97% positif).
8. Cast n Chill, Steam: https://store.steampowered.com/app/3483740/ (rilis 16 Juni 2025; 5.434 ulasan, 95% positif).
9. Tiny Bookshop, Steam: https://store.steampowered.com/app/2133760/ (rilis 7 Agustus 2025; 5.383 ulasan, 96% positif).
10. Moonlighter 2, Steam: https://store.steampowered.com/app/2350790/ (rilis 2 September 2026; 1.912 ulasan, 82% positif; tanpa tag Pixel Graphics).
11. OP Game Marketing, "So You're Making a Pixel Art Game?" (5 September 2025): https://opgamemarketing.substack.com/p/so-youre-making-a-pixel-art-game (data estimasi Gamalytic, hanya Steam).
12. Fix Gaming Channel, "2026: The Rise and Rise of Pixel Games" (6 Mei 2026): https://www.fixgamingchannel.com/2026-the-rise-and-rise-of-pixel-games/
13. HPL Game Design, "Game Art Trends to Watch in 2026" (16 Januari 2026): https://hplgamedesign.com/blogs/game-art-trends-to-watch-in-2026/
14. StraySpark, "Steam Capsule Art in 2026: The 120-Pixel Problem That Decides Your Wishlists" (29 Juli 2026): https://www.strayspark.studio/blog/steam-capsule-art-store-page-conversion-guide-2026
15. RPGFan, "Retro-Inspired Fields of Mistria To Reach Version 1.0 in Early August" (4 Juli 2026): https://www.rpgfan.com/2026/07/04/fields-of-mistria-version-1-0-august/
16. Witchbrook, "Release Date Announcement": https://www.witchbrook.com/release-date/
17. Enam lembar referensi pemilik, berkas lokal: `Shared/Transfers/3d8c3d66-1701-4229-a315-fa2555f2146e/` (bukan sumber publik; hanya arah rasa).
18. Screenshot build: `senja-kerja/bukti/pixel-overhaul/before/` dan `after/`; lembar kerja Palet: `senja-kerja/bukti/palet/overhaul/`.

**Batas riset:**

- Jumlah ulasan Steam adalah ulasan bahasa Inggris yang tampil di halaman toko, bukan jumlah pemain atau pendapatan.
- "Hype" tidak diukur langsung dengan data wishlist atau penjualan. Artikel OP memakai estimasi pihak ketiga dan hanya mencakup Steam.
- Belum ada wawancara pemain atau uji persepsi yang dijalankan. Semua ambang di bagian 6 masih hipotesis.
- Data pasar Indonesia dan pembanding mancing ada di `riset-pasar-dan-positioning.md` dan `data-pembanding-2026-12-26.csv`.

---

## Serah terima

- **Tujuan:** memberi arah visual berbasis bukti untuk rombak total visual dan karakter Senja, tanpa menyentuh gameplay.
- **Masukan:** enam lembar referensi pemilik, `main@cb8b71e`, screenshot bukti internal, halaman publik Steam dan artikel tren 2026.
- **Hasil:** brief arah seni, tabel data pembanding visual, audit singkat `main`, bahasa rilis, hipotesis V1 sampai V6, dan tautan ke protokol uji persepsi.
- **Catatan/batas:** ini draf usulan. Belum ada aset yang diubah, belum ada uji pemain, dan belum ada klaim yang boleh dipublikasikan.
- **Langkah cek:** baca bagian 0 dan 1; cocokkan angka di bagian 2 dengan `data-visual-2026-12-27.csv` atau halaman Steam; buka `docs/playtest/08-uji-persepsi-visual.md` sebelum menjalankan uji.
