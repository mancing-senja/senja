# Riset Pasar dan Positioning Senja 1.0

**Penulis:** Sari (Riset & Komunitas, Studio Pixel) · **Versi:** 1.0-draf · **Tanggal:** 26 Desember 2026
**Basis internal:** `main@6795e03`, `desain/` (Gagas), `manajemen/rencana-induk-1.0.md` (Rani), branch tim yang tercatat per tanggal ini
**Sumber eksternal:** halaman publik Steam, PC Gamer/GameDiscoverCo, GoodStats (survei Jakpat). Semua diakses 26 Desember 2026 dan dicatat di bagian 11.

---

## 1. Ringkasan eksekutif

**Senja bukan game mancing biasa dan bukan life-sim pertanian. Peluangnya ada di persilangan tiga hal: mancing yang dalam tapi santai, dunia kecil dengan empat rasa, dan kebersamaan room yang langsung bisa dibuka dari browser.**

Lima temuan utama:

1. **Pasar "cozy" ramai, bukan kosong.** Game baru yang mencantumkan kata "cozy" di deskripsi naik dari 0,4% (2022) ke 3,1% (2025) di antara game Steam yang menghasilkan di atas USD 100 ribu sepanjang masa. Pertumbuhan 675% dalam tiga tahun berarti peluang besar sekaligus kebisingan besar. Menang lewat label "cozy" saja tidak cukup, harus ada sudut yang bisa dijelaskan dalam satu kalimat. [S1]
2. **Dua pembanding terdekat memvalidasi dua sisi Senja.** WEBFISHING (Steam, 11 Oktober 2024) punya 50.159 ulasan bahasa Inggris dengan 97% positif dan menjual obrolan santai sambil mancing. Cast n Chill (Steam, 16 Juni 2025) punya 5.432 ulasan bahasa Inggris dengan 95% positif dan menjual pixel art santai dengan mode aktif dan pasif. Yang pertama sosial dan 3D, yang kedua solo dan idle. Senja bisa mengisi tengahnya: mancing sebagai menu utama, bisa solo maupun satu room, dengan tujuan harian dan dunia yang padat. [S2][S3]
3. **Pembeda paling tajam Senja ada di kombinasi, bukan satu fitur.** Tidak ada pembanding yang menggabungkan: (a) browser tanpa unduh, (b) kontrol HP lanskap, (c) room sampai 8 pemain lewat satu link, (d) kebun bareng, (e) empat distrik beda genre dalam satu danau, dan (f) pesanan harian yang dibagi di room serta pemulihan desa bersama. Di `main@6795e03`, (a) sampai (e) sudah jalan dan pesanan harian sudah ada dalam versi dasar. Pesanan room-wide, Poin Lembah, dan pemulihan desa menunggu branch `feat/lembah-progresi` di-merge.
4. **Pasar Indonesia mobile-first, dan itu cocok dengan keputusan produk.** Survei Jakpat 3 sampai 4 September 2025 (1.203 responden, margin of error di bawah 5%) mencatat 96% responden memakai HP untuk bermain game, 28% PC/laptop, 16% konsol. Artikel GoodStats juga menyebut jumlah pemain game Indonesia 185 juta orang pada 2025. Artinya, "buka link, main di HP lanskap" adalah keunggulan akses, bukan fitur tambahan. [S5]
5. **Risiko terbesar bukan pesaing, tapi 5 menit pertama.** Pemain cozy datang dengan ekspektasi "langsung ngerti mau ngapain". Fishing V2 punya banyak sekali tombol dan mekanik (F, T, Y, R, drag, rod action, ukuran kail, umpan). Panduan Hari Pertama sudah membantu, tetapi apakah pemain baru benar-benar paham cara memancing dan menyelesaikan pesanan dalam 5 menit pertama wajib dibuktikan di playtest, bukan diasumsikan. [HIPOTESIS]

**Rekomendasi satu kalimat:** posisikan Senja sebagai **"game mancing pixel santai di browser, satu danau empat rasa, bisa sendiri atau bareng teman"**, dengan pesan utama "langsung main, 20 menit cukup", dan buktikan klaim "santai" lewat playtest manusia sebelum rilis publik.

---

## 2. Metode, batas, dan cara membaca angka

- **Data pasar:** halaman resmi Steam (diakses 26 Desember 2026), artikel PC Gamer yang mengutip analisis GameDiscoverCo, dan artikel GoodStats yang mengutip survei Jakpat. Ini data publik, bukan wawancara atau survei milik tim.
- **Ulasan Steam** yang dicatat adalah jumlah ulasan bahasa Inggris dan persentase positif yang ditampilkan halaman toko saat diakses. Angka ulasan berubah setiap hari dan bukan angka penjualan.
- **Harga** memakai harga rupiah yang tampil di Steam saat diakses, termasuk promo akhir tahun yang sedang berlangsung. Harga normal juga dicatat bila terlihat.
- **Data internal** mengikuti label `[MAIN]`, `[BRANCH]`, `[TARGET]`; tidak ada fitur branch yang ditulis seolah sudah rilis.
- **Yang belum ada:** survei pemain Senja, data wishlist, data retensi, riset pasar berbayar, dan pengukuran ukuran pasar game browser Indonesia. Semua rekomendasi yang bergantung pada itu diberi label `[HIPOTESIS]` dan diikat ke rencana playtest.

---

## 3. Potret pasar dan pembanding

### 3.1 Pembanding langsung: game mancing santai

| Game (pengembang) | Fakta terverifikasi [RISET] | Posisi dan sinyal pemain | Pelajaran untuk Senja |
|---|---|---|---|
| **WEBFISHING** (lamedeveloper) | Steam, rilis 11 Oktober 2024. 50.159 ulasan bahasa Inggris, 97% positif. Ulasan 30 hari: 164 ulasan, 89% positif. Harga Rp 47.499 saat diakses. Tag populer: Fishing, Multiplayer, Casual, Cute, Character Customization, Creature Collector, Online Co-Op, Cozy. Deskripsi menjual "relax, hang out, make friends, and catch fish", hampir 100 makhluk, upgrade alat, kosmetik, mainan. [S2] | Mancing dipakai sebagai alasan untuk berkumpul. Sosial, 3D, PC. | Sosial adalah alasan bermain yang kuat. Namun pemain PC yang ingin mancing sambil ngobrol belum tentu mau 3D atau memasang game. Room lewat link di browser menurunkan hambatan masuk. Jangan tiru 3D dan sandbox mainannya; fokus pada ritual mancing dan tujuan bersama. |
| **Cast n Chill** (Wombat Brawler) | Steam, rilis 16 Juni 2025. 5.432 ulasan bahasa Inggris, 95% positif. Ulasan 30 hari: 104 ulasan, 91% positif. Harga normal Rp 130.999, sedang promo 35% jadi Rp 85.149. Tag populer: Pixel Graphics, Relaxing, Fishing, Idler, Cozy, Creature Collector, Desktop Companion. Isi: 16 lokasi, 50+ ikan, 16 ikan legendaris, mode aktif dan pasif, co-op, teman berbulu, pulihkan kabin. Mendukung 12 bahasa. [S3] | Pixel santai, solo, bisa idle sambil kerja. | Selera pasar pada pixel art mancing santai terbukti. Senja harus jelas berbeda: Senja bukan idle, bukan solo saja, dan mancingnya lebih "ritual" (nibble, strike, drag, stamina) dibanding menunggu pasif. Jangan menjual "cozy pixel fishing" tanpa menyebut pembeda itu. |
| **Stardew Valley** (ConcernedApe) | Steam, rilis 26 Februari 2016. 399.955 ulasan bahasa Inggris, 98% positif. Ulasan 30 hari: 6.926 ulasan, 98% positif. Harga normal Rp 115.999, promo 40% jadi Rp 69.599. Fitur resmi: co-op pertanian 8 pemain, 30+ karakter, 5 keterampilan (termasuk fishing). Tag Fishing ada, tetapi bukan genre utama. [S4] | Acuan life-sim. Mancing adalah satu aktivitas dari banyak aktivitas. | Banyak pemain cozy mengenal Stardew. Pesan "kalau di Stardew mancing cuma satu keterampilan, di Senja mancing jadi menu utama" mudah dipahami. Tapi jangan bandingkan jumlah konten atau kebebasan peta; Senja bukan life-sim luas. |

### 3.2 Pembanding tetangga: kenapa orang menyukai dunia santai

| Game (pengembang) | Fakta terverifikasi [RISET] | Pelajaran untuk Senja |
|---|---|---|
| **Roots of Pacha** (Soda Den) | Steam, rilis 25 April 2023. 2.540 ulasan bahasa Inggris, 94% positif. Tag: Farming Sim, Pixel Graphics, Life Sim, Online Co-Op, Relaxing, Cozy. Deskripsi resmi menekankan tempo kalem dan "tidak perlu terburu-buru". [S6] | "Santai" berarti tidak ada tekanan waktu yang menghukum. Senja sudah memilih tanpa bar energi dan tanpa penalti login; pesan itu harus konsisten di semua materi. |
| **DREDGE** (Black Salt Games / Team17) | Steam, rilis 30 Maret 2023. 33.575 ulasan bahasa Inggris, 96% positif. Tag: Exploration, Fishing, Lovecraftian, Open World, Mystery, Singleplayer. [S7] | Mancing plus cerita misteri bisa sukses besar. Senja punya 24 catatan sejarah [MAIN] dengan misteri yang saling bertentangan; ini aset pemasaran yang belum banyak dipakai. Tapi nada Senja hangat, bukan horor. |

### 3.3 Konteks pasar: cozy, "solo", dan Indonesia

- **Cozy naik tajam di Steam.** Analisis GameDiscoverCo yang dikutip PC Gamer: porsi game baru yang menyebut "cozy" di deskripsi naik dari 0,4% pada 2022 menjadi 3,1% pada 2025 untuk game yang mengumpulkan lebih dari USD 100 ribu sepanjang masa, naik 675%. Kata "solo" naik 450%, tetapi menurut GameDiscoverCo itu justru sinyal naiknya permintaan game "solo atau co-op", bukan penurunan multiplayer. [S1]
- **Implikasi:** pesan "solo atau co-op" lebih cocok dengan tren daripada "multiplayer saja" atau "solo saja". Room Senja yang bisa dimainkan sendiri dan tetap utuh saat ada teman adalah posisi yang tepat.
- **Indonesia mobile-first.** Survei Jakpat (1.203 responden, 3 sampai 4 September 2025, margin of error di bawah 5%) mencatat 96% responden memakai HP untuk main game, 28% PC/laptop, 16% konsol. GoodStats mengutip jumlah pemain game Indonesia 185 juta orang pada 2025. Catatan metodologi: kuesioner Jakpat disebar lewat aplikasi seluler, jadi angka 96% kemungkinan melebih-lebihkan perangkat seluler dibanding populasi umum. Arahnya tetap jelas dan didukung konteks lain: HP adalah perangkat utama. [S5]
- **Implikasi:** halaman rilis, panduan, dan video harus menunjukkan versi HP lanskap lebih dulu, bukan setelah versi desktop. Kode room lewat tautan juga harus diuji lintas jaringan sebelum dipromosikan.

---

## 4. Peta posisi dan ruang kosong

Peta ini konseptual, disusun dari deskripsi resmi masing-masing game, bukan dari data survei.

| Game | Fokus utama | Mode | Platform | Ritme dan tujuan | Rasa dunia |
|---|---|---|---|---|---|
| **WEBFISHING** | Mancing sosial | Multiplayer, single-player | PC (Steam) | Sandbox santai, obrolan dan koleksi | 3D ceria |
| **Cast n Chill** | Mancing santai | Solo dan co-op | PC (Steam) | Aktif atau idle, koleksi dan upgrade | 2D pixel |
| **Stardew Valley** | Kehidupan pertanian | Solo dan co-op 8 pemain | PC dan konsol | Tujuan harian, hubungan warga, pertanian | 2D pixel |
| **Roots of Pacha** | Pertanian komunal | Solo dan co-op | PC dan konsol | Kalem, komunitas, tanpa terburu-buru | 2D pixel |
| **DREDGE** | Mancing dan misteri | Solo | PC dan konsol | Cerita, eksplorasi, horor | 3D atmosferik |
| **Senja** | **Mancing dan kebersamaan** | **Solo dan room sampai 8 pemain** | **Browser desktop dan HP lanskap** | **Tujuan harian (Pesanan) dan tujuan bersama (Pemulihan Lembah, Malam Lampion)** | **2D pixel, 4 distrik beda genre** |

**Ruang kosong yang bisa diklaim Senja:**

- **"Mancing dulu."** Semua sistem inti melayani ritual mancing, bukan pertanian atau combat yang ditempeli mancing.
- **"Satu danau, empat rasa."** Desa pastoral, Benteng Lama abad pertengahan, Dermaga Neon cyberpunk, dan Rimbun Cahaya fantasi berbagi satu peta dan satu jam. Pembanding tidak menawarkan campuran genre di dalam satu dunia pixel.
- **"Langsung dari browser, di HP juga."** Tanpa unduh, tanpa akun berbayar, satu room lewat tautan.
- **"20 menit cukup."** Siklus hari 20 menit, pesanan harian, panduan 6 langkah. Cocok untuk pemain yang punya waktu terbatas.
- **"Tumbuh bareng."** Kebun room, pesanan room, pemulihan desa, dan festival hari ketujuh (setelah branch digabung) membuat room terasa seperti kampung.

**Yang bukan Senja (jangan diklaim):**

- Bukan life-sim pertanian luas, bukan open world bebas, bukan game combat atau crafting.
- Bukan simulator mancing realistik.
- Bukan game horor seperti DREDGE.
- Bukan platform sosial 3D dengan mainan dan kosmetik sebanyak WEBFISHING.
- Bukan game idle.

---

## 5. Persona dan kebutuhan bermain

Persona utama di bawah meneruskan paket Gagas (`desain/02`, bagian 5) dengan tambahan persona lokal dari riset ini.

| Persona | Situasi | Yang dicari | Yang membuat pergi | Fitur Senja yang menjawab |
|---|---|---|---|---|
| **Pulang kerja** (utama) | 20 sampai 30 menit malam, laptop atau HP, sering sendiri | Cepat dapat aksi, satu hari terasa tuntas, simpan aman | Diminta membaca banyak teks dulu; progress hilang; terasa seperti kerja sampingan | Siklus hari 20 menit, Panduan Hari Pertama 6 langkah [MAIN], simpan lokal [MAIN], jam/hari/waktu tersimpan di branch Dika [BRANCH] |
| **Mabar akhir pekan** | 2 sampai 4 teman satu room, 1 sampai 2 jam | Tugas bersama, kebun yang terasa milik bersama, momen lucu | Harus install, ribet daftar akun, tidak ada aktivitas bersama selain mancing sendiri-sendiri | Room lewat link, sampai 8 pemain, kebun bareng [MAIN]; Pesanan room, Pemulihan Lembah, Malam Lampion [BRANCH] |
| **Kolektor** | Suka daftar, angka, rekor | Ikan punya habitat jelas, hadiah di ambang yang terbaca | Grind satu spot, peluang tidak masuk akal | 80 ikan + 6 temuan, 6 grade, 23 tonggak koleksi [MAIN]; matriks habitat 10 perairan [BRANCH] |
| **Penjelajah cerita** | Suka dunia, warga, rahasia | Tempat punya alasan, warga bereaksi, catatan saling melengkapi | Lore yang menumpuk tanpa kaitan; dunia yang mati | 23 warga dengan ingatan dan gosip, 24 catatan sejarah [MAIN]; 28 catatan dan suara kanon warga di branch Tinta [BRANCH] |
| **Penikmat alat** (baru di V2) | Suka mengatur umpan, senar, kail, drag | Pilihan yang konsekuensinya terbaca dan tidak menghukum | Terlalu banyak angka tanpa umpan balik | Drag (F), rod action (T), kail (Y), umpan (R), kondisi alat, servis, coaching drag [MAIN] |
| **Pemain HP gratisan** (tambahan riset) | Pelajar atau mahasiswa, main sambil rebahan atau di sela waktu, kuota dan ruang penyimpanan terbatas | Bisa dibuka dari tautan, kontrol sentuh enak, tidak berat, bahasa Indonesia, bisa main sendiri tanpa teman | Wajib unduh, layar sempit, tombol kecil, bahasa Inggris, cepat panas atau lag | Browser dan kontrol sentuh lanskap [MAIN]; disarankan mengukur ukuran muat dan performa di HP nyata sebelum mengklaim ringan |

**Uji cepat persona:** kalau sebuah fitur atau pesan hanya masuk akal untuk hardcore gamer atau hanya untuk pengguna PC, itu bukan pesan utama Senja 1.0.

---

## 6. Pilar positioning dan rumah pesan

### 6.1 Kalimat positioning

> Untuk pemain kasual 13+ yang punya 20 menit dan biasanya main dari HP atau laptop, **Senja** adalah game mancing pixel santai yang langsung bisa dimainkan di browser: memancing jadi menu utama, satu danau punya empat distrik rasa, dan tiap hari ada tujuan kecil yang bisa dikejar sendiri atau bareng teman di satu room. Beda dari life-sim pertanian yang menjadikan mancing sampingan, dari WEBFISHING yang mengandalkan 3D dan obrolan, dan dari Cast n Chill yang solo dan pasif.

### 6.2 Tagline dan pesan utama

| Kebutuhan | Draf pesan | Catatan |
|---|---|---|
| **Tagline utama** | **Mancing santai, satu danau empat rasa.** | Pendek, menyebut kategori dan pembeda. Sudah dipakai di `index.html` dengan judul "Senja: kolam sore". |
| Alt 1 | **Kolam sore, teman, dan satu danau yang selalu punya cerita.** | Lebih hangat, kurang menyebut browser. |
| Alt 2 | **Buka tautan, lempar kail, pulang lebih tenang.** | Cocok untuk iklan pendek dan video vertikal. |
| Pesan HP | **Nggak perlu unduh. Buka link, main di HP lanskap.** | Hanya boleh dipakai setelah uji HP nyata dan kontrol sentuh lolos. |
| Pesan sosial | **Satu link, satu room, satu kebun. Mancing bareng teman.** | Hanya boleh dipakai setelah room lintas jaringan terbukti di QA. |
| Pesan tujuan | **20 menit cukup untuk satu hari yang berarti.** | Didukung siklus 20 menit dan Pesanan 3 per hari [BRANCH]. |

### 6.3 Bukti per pilar

| Pilar | Bukti yang sudah ada di `main@6795e03` | Bukti yang menunggu merge | Yang wajib diuji sebelum diklaim publik |
|---|---|---|---|
| **Mancing dulu, bukan sampingan** | 86 entri tangkapan (80 ikan + 6 temuan) x 6 grade; 7 spot; Fishing V2 lengkap (nibble, strike, pump-and-reel, drag F, rod action T, kail Y, umpan R, kondisi alat, stamina ikan, kualitas landing, cuaca) [MAIN] | Matriks habitat 10 perairan, 5 joran, 6 tanaman, temuan x4 [BRANCH Bima] | Median waktu nyata per tangkapan 15 sampai 25 detik; pemain baru berhasil menangkap ikan pertama tanpa bantuan |
| **Satu danau, empat rasa** | 4 distrik (Benteng Lama, Dermaga Neon, Rimbun Cahaya, desa pastoral), 2 kampung, 23 warga, 4 musim, 24 catatan [MAIN] | Autotile tepi air 47 mask [BRANCH Arka], 28 catatan [BRANCH Tinta], 4 tema musik adaptif [BRANCH Nada] | Pemain bisa menyebut perbedaan minimal 2 distrik dari ingatan setelah sesi 20 menit |
| **Santai yang punya arah** | Panduan Hari Pertama 6 langkah, 3 Pesanan Warga per hari, 23 tonggak koleksi, simpan lokal [MAIN] | Pemulihan Lembah 4 tahap, Malam Lampion hari ke-7, rebalance ekonomi [BRANCH Bima] | Minimal 80% penguji menyelesaikan minimal 2 dari 3 pesanan Hari 1; minimal 80% menilai "ingin lanjut main" 4 dari 5 |
| **Tumbuh bareng** | Room sampai 8 pemain, kebun bareng, jam dan cuaca sama, papan komunitas, chat [MAIN] | Pesanan room, Poin Lembah, klaim pesanan di server [BRANCH Bima]; catatan batas simpan room dari Arka/Pixel | Uji 2 pemain dan 8 pemain; tidak ada data hilang saat muat ulang; perilaku room setelah restart server dijelaskan jujur |
| **Nol unduh, HP dulu** | Browser, WebGL2, kontrol sentuh lanskap, lembar MENU, halaman potret meminta putar layar [MAIN] | Perbaikan UI/UX Rupa [BRANCH] | Uji di 1 sampai 2 HP Android nyata dan 1 laptop low-end; smoke Firefox dan Safari; bukan hanya emulasi Chromium |

### 6.4 Bukti yang belum boleh diklaim

- "60 fps di HP" atau "lancar di semua HP": belum diukur di perangkat nyata. QA hanya memakai Chromium headless dengan renderer software.
- "Sudah aksesibel" atau "ramah disabilitas": BUG-005 belum ditutup; jangan mengklaim sebelum audit.
- "10 perairan", "28 catatan", "6 tanaman", "5 joran", "Pemulihan Lembah", "Malam Lampion": masih `[BRANCH]` sampai di-merge dan diuji di `main`.
- "Bisa dimainkan di semua browser": baru Chromium yang teruji; Firefox dan Safari menunggu uji.
- "Progres room selalu tersimpan": menunggu keputusan KEP-S-007 tentang penyimpanan progres room.
- "Bahasa Inggris tersedia": belum ada i18n di build. Draf copy Inggris di `../rilis/01-copy-toko.md` adalah bahan siap-i18n.

### 6.5 Implikasi visual dan karakter (27 Desember 2026)

Rombak visual 1.0 diusulkan mengambil arah **cozy-anime pixel: hangat sehari-hari, neon saat malam**. Tiga alasannya:

- **Referensi pemilik mengarah ke karakter.** Enam lembar referensi menekankan chibi anime modern: rambut bervolume, mata ekspresif, pakaian berlapis, aksesori, dan lembar karakter yang rapi.
- **Pasar 2026 membuktikan lane ini.** Fields of Mistria 1.0 punya 29.494 ulasan bahasa Inggris dengan 97% positif per 27 Desember 2026, dengan tag Anime dan Pixel Graphics. Cast n Chill menunjukkan pixel tenang tanpa karakter kuat juga punya ruang, tetapi tidak sebesar itu.
- **Positioning tidak berubah.** Visual baru harus memperkuat pesan "mancing santai, satu danau empat rasa", bukan mengubah Senja menjadi game aksi, horor, atau 2.5D.

Syarat visualnya: karakter mudah dikenali dari siluet, dunia tidak ramai titik kecil, UI terasa cozy, dan gambar kunci berfokus pada satu karakter. Dasar, angka, dan uji V1 sampai V6 ada di `tren-visual-pixel-2026-12.md` serta `../playtest/08-uji-persepsi-visual.md`. Status: `[USULAN]`, belum diuji ke pemain.

---

## 7. Ekspektasi pemain dan uji hipotesis

Tabel ini berisi dugaan yang perlu diuji, bukan kesimpulan. Sumber hipotesis: fitur yang ditonjolkan pembanding dan tag publik mereka (cozy, relaxing, multiplayer, creature collector, character customization) serta struktur dua pilar desain Senja.

| Hipotesis | Kenapa masuk akal | Cara uji di playtest | Ambang keputusan |
|---|---|---|---|
| **H1. Pemain baru paham cara memancing dalam 2 menit pertama** meski V2 punya banyak tombol | Panduan Hari Pertama dan coaching sudah ada [MAIN] | Catat waktu sampai tangkapan pertama dan berapa kali peserta bertanya | Median 2 menit pertama tanpa bantuan; minimal 80% berhasil tanpa bantuan |
| **H2. Tiga pesanan harian cukup jadi arah, tidak terasa seperti PR** | Desain 02 menetapkan 1 sampai 3 tujuan kecil per hari | Setelah sesi, tanya "kamu tahu apa yang seharusnya dikerjakan?" dan minta sebutkan pesanan | Minimal 80% menyelesaikan 2 dari 3 pesanan; minimal 80% bisa menyebut tujuan berikutnya |
| **H3. Kontrol HP lanskap terasa nyaman untuk sesi 20 menit** | Kontrol sentuh dan lembar MENU sudah ada [MAIN] | Uji 844x390 dan 667x375 di perangkat nyata; catat salah tekan dan jangkauan jempol | Tidak ada tombol inti terlewat; minimal 80% tugas inti selesai di HP tanpa bantuan |
| **H4. "Empat rasa" terbaca oleh pemain, bukan hanya di dokumen** | 4 distrik punya palet, musik, ikan, dan gaya bahasa sendiri | Minta peserta menggambar ulang peta ingatan atau menyebut 2 distrik favorit dan alasannya | Minimal 60% peserta menyebut minimal 3 distrik dan satu ciri khas masing-masing |
| **H5. Room lewat tautan lebih mudah dicoba daripada game yang harus diunduh** | Data Jakpat mobile-first; room sudah lewat tautan | Uji 2 pemain di perangkat berbeda; catat waktu dari tautan dibagikan sampai dua pemain bertemu | Kedua pemain masuk room yang sama dalam 3 menit tanpa bantuan teknis |
| **H6. Mancing V2 terasa dalam tapi tidak bikin frustrasi** | Drag, rod action, kail, umpan, kondisi alat [MAIN] | Catat waktu per tangkapan, jumlah alat patah di 20 menit pertama, dan kata "ribet" di wawancara | Median waktu 15 sampai 25 detik; tidak ada peserta pemula yang alatnya patah sebelum tangkapan ketiga |
| **H7. Bahasa Indonesia santai dan lelucon warga terasa hangat, bukan norak** | Cerita dan 23 warga dengan suara khas [MAIN] | Minta peserta menandai 1 kalimat favorit dan 1 kalimat yang membingungkan | Minimal 80% bisa menyebut satu momen warga atau catatan yang mereka ingat tanpa dipancing |

Instrumen lengkap ada di `../playtest/`.

---

## 8. Rencana pesan per audiens

| Audiens | Pintu masuk (hook) | Bukti yang ditonjolkan | Ajakan (CTA) | Catatan |
|---|---|---|---|---|
| **Pemain kasual Indonesia di HP** | "Mancing santai langsung di browser. Buka link, main di HP lanskap." | Nol unduh, 20 menit, bahasa Indonesia, kontrol sentuh | "Main sekarang" setelah build final lolos QA | Tunjukkan video 15 sampai 30 detik vertikal dari HP lanskap, bukan rekaman desktop |
| **Penggemar cozy dan life-sim** | "Kalau biasanya mancing cuma sampingan, di Senja mancing jadi menu utama." | Ritual V2, 80 ikan + 6 temuan, kebun bareng, pesanan harian, warga yang ingat | "Coba satu hari di Senja" | Jangan samakan dengan Stardew atau menjanjikan pertanian luas; sebut inspirasinya dengan jujur sebagai "untuk penggemar game santai" |
| **Grup teman dan mabar** | "Satu link, satu room, satu kebun. Mancing bareng tanpa install." | Room sampai 8 pemain, tautan, chat, papan komunitas, pesanan dan Pemulihan Lembah [setelah merge] | "Kirim link ke temanmu" | Materi harus memperlihatkan dua atau lebih pemain di layar yang sama |
| **Kolektor dan pemburu lore** | "80 ikan, 6 barang temuan, 24 catatan sejarah yang kadang saling bertentangan." | Jurnal, habitat, grade, 23 tonggak, 24 sampai 28 catatan, 23 warga | "Lengkapi catatanmu" | Setelah branch Tinta merge, ganti angka menjadi 28 catatan dan sebut suara kanon warga |
| **Kreator konten dan pers game** | "Game mancing pixel buatan Studio Pixel, bisa dimainkan di browser tanpa unduh, dengan empat distrik beda genre dalam satu danau." | Fakta ringkas, aset orisinal, musik disintesis, cerita dan warga, tautan main | "Minta akses pratinjau" atau "muat di artikel" | Kirim press kit `../rilis/02-press-kit.md`; jangan kirim ke kontak mana pun tanpa izin pemilik |

**Nada pesan:** hangat, santai, sedikit kering jenaka, tanpa berlebihan. Hindari kata "epik", "petualangan luar biasa", "grafik memukau", dan "revolusioner". Gaya bahasa yang sama dengan Tinta: kalimat pendek, konkret, tidak berteriak.

**Topik yang sebaiknya tidak dijadikan pesan utama:** jumlah kombinasi 516 (terdengar seperti spreadsheet), daftar semua tombol (membuat terasa rumit), dan fitur yang belum di-merge.

---

## 9. Saluran dan taktik komunitas

Prinsip: **tidak ada akun, unggahan, undangan, atau kontak baru tanpa izin pemilik.** Tabel ini rencana, bukan izin.

| Tahap | Sasaran | Saluran yang disarankan | Isi | Ukuran keberhasilan |
|---|---|---|---|---|
| **0. Sekarang, internal** | Tim dan build | Repo, channel internal, playtest internal | Selesaikan riset, instrumen, copy; tidak ada posting publik | Instrumen siap; klaim terverifikasi |
| **1. Uji tertutup** | 6 sampai 8 pemain kasual setelah izin pemilik | Lingkaran pribadi tim, grup kecil yang disetujui | Tautan build, sesi 20 sampai 30 menit, formulir umpan balik | Minimal 6 sesi selesai; ambang `desain/04` terukur |
| **2. Beta terbuka atau soft launch** | Pemain awal dan komunitas kecil | Halaman rilis sendiri (landing page atau itch.io, ditentukan pemilik), grup komunitas game Indonesia yang mengizinkan promosi, video vertikal | Tautan main, 3 tangkapan layar terbaik, FAQ, kanal laporan bug | 20 sampai 50 pemain awal; bug Blocker nol; laporan bug masuk terkelola |
| **3. Rilis 1.0** | Publik Indonesia dan penggemar cozy | Situs atau portal, kreator video pendek, komunitas Discord/WA yang relevan, pers game lokal | Press kit, catatan rilis, video 30 sampai 60 detik, FAQ | Liputan atau unggahan kreator; lonjakan pemain room tanpa insiden data |
| **4. Pasca-rilis** | Pemain yang bertahan | Devlog singkat tiap pembaruan, papan komunitas, patch notes | Apa yang berubah, apa yang diperbaiki, terima kasih | Waktu tanggap laporan bug; pemain kembali setelah pembaruan |

**Ide konten yang murah dan khas:**

- **"Satu danau, empat rasa"**: seri empat potongan video pendek, masing-masing 10 sampai 15 detik, satu distrik, satu musik, satu ikan khas.
- **"Catatan yang saling bertentangan"**: seri teks pendek atau gambar untuk penggemar lore, satu kutipan catatan per unggahan setelah teks final Tinta.
- **"Mancing 20 menit"**: tantangan satu hari di Senja, format video tanpa narasi dengan jam di sudut layar.
- **"Kebun teman"**: cerita komunitas tentang petak yang disiram bareng. Kumpulkan izin pengguna sebelum menampilkan nama atau tangkapan layar mereka.
- **Devlog jujur**: "apa yang kami pelajari dari 8 playtester", dengan angka agregat tanpa data pribadi.

**Yang tidak dianjurkan:** iklan berbayar sebelum retensi terbukti; giveaway berhadiah besar; janji tanggal rilis yang belum disetujui; membandingkan diri secara menyerang terhadap Stardew atau WEBFISHING; membuat akun palsu atau spam ke komunitas.

---

## 10. Prioritas validasi dan ukuran keberhasilan

Urutan kerja riset setelah dokumen ini:

1. **Selesaikan playtest internal** (3 sampai 5 anggota non-penulis) setelah build R1 lolos QA. Fokus: 5 menit pertama, waktu tangkapan, pemahaman pesanan, kontrol HP emulasi.
2. **Playtest eksternal 6 sampai 8 pemain** setelah izin pemilik dan perangkat fisik tersedia. Fokus: ambang `desain/04` bagian 11 dan hipotesis H1 sampai H7.
3. **Uji pesan sebelum rilis.** Tunjukkan tiga tagline ke 6 sampai 8 orang di luar tim, minta mereka memilih dan menjelaskan ulang dengan kata sendiri. Tagline yang paling sering dipahami ulang dengan benar dipakai di halaman rilis.
4. **Uji tautan room lintas jaringan.** Satu peserta di jaringan seluler, satu di wifi berbeda; ukur waktu sampai bertemu.
5. **Siapkan bukti rilis:** 6 sampai 10 tangkapan layar final (desktop dan HP), video 30 sampai 60 detik, press kit terisi, FAQ final, dan daftar klaim terverifikasi.

**Definisi berhasil untuk gelombang riset 1.0:**

- Laporan playtest berisi data minimal 6 peserta eksternal dan dihitung dengan `docs/playtest/alat/hitung-skor.mjs`.
- Tiga ambang `desain/04` bagian 11 terukur dan dilaporkan apa adanya (lulus atau tidak).
- Tidak ada klaim publik yang belum tercatat di `docs/rilis/07-klaim-dan-verifikasi.md`.
- Rekomendasi tagline didasarkan pada pemahaman peserta, bukan selera tim.

---

## 11. Sumber

Semua tautan diakses 26 Desember 2026.

- **[S1]** [PC Gamer, "The cozy game boom is the clearest trend on Steam over five years of data"](https://www.pcgamer.com/games/life-sim/the-cozy-game-boom-is-the-clearest-trend-on-steam-over-five-years-of-data/), mengutip GameDiscoverCo. Angka: "cozy" di deskripsi game baru 0,4% (2022) ke 3,1% (2025) untuk game dengan pendapatan seumur hidup di atas USD 100 ribu; "solo" naik 450%.
- **[S2]** [Steam, WEBFISHING](https://store.steampowered.com/app/3146520/WEBFISHING/). Rilis 11 Oktober 2024; 50.159 ulasan bahasa Inggris, 97% positif; 164 ulasan 30 hari, 89% positif; harga Rp 47.499; tag dan deskripsi resmi.
- **[S3]** [Steam, Cast n Chill](https://store.steampowered.com/app/3483740/Cast_n_Chill/). Rilis 16 Juni 2025; 5.432 ulasan bahasa Inggris, 95% positif; 104 ulasan 30 hari, 91% positif; harga normal Rp 130.999, promo 35% jadi Rp 85.149; fitur dan tag resmi.
- **[S4]** [Steam, Stardew Valley](https://store.steampowered.com/app/413150/Stardew_Valley/). Rilis 26 Februari 2016; 399.955 ulasan bahasa Inggris, 98% positif; 6.926 ulasan 30 hari, 98% positif; harga normal Rp 115.999, promo 40% jadi Rp 69.599; fitur co-op 8 pemain dan 30+ karakter.
- **[S5]** [GoodStats, "96% Publik Indonesia Gunakan HP untuk Bermain Game"](https://data.goodstats.id/statistic/96-publik-indonesia-gunakan-hp-untuk-bermain-game-5H7Oi), 1 November 2025, mengutip survei Jakpat 1.203 responden, 3 sampai 4 September 2025, margin of error di bawah 5%: 96% HP, 28% PC/laptop, 16% konsol; menyebut 185 juta pemain game Indonesia 2025.
- **[S6]** [Steam, Roots of Pacha](https://store.steampowered.com/app/1245560/Roots_of_Pacha/). Rilis 25 April 2023; 2.540 ulasan bahasa Inggris, 94% positif; 25 ulasan 30 hari, 96% positif; harga normal Rp 206.999, promo 50% jadi Rp 103.499; deskripsi resmi tentang tempo kalem.
- **[S7]** [Steam, DREDGE](https://store.steampowered.com/app/1562430/DREDGE/). Rilis 30 Maret 2023; 33.575 ulasan bahasa Inggris, 96% positif; 582 ulasan 30 hari, 93% positif; harga normal Rp 206.999, promo 60% jadi Rp 82.799; tag dan deskripsi resmi.
- **Internal:** `desain/README.md`, `desain/02-pilar-core-loop-dan-definisi-selesai.md`, `desain/04-balancing-dan-tabel-angka.md`, `manajemen/rencana-induk-1.0.md`, `README.md` `main@6795e03`.

---

## Serah terima

- **Tujuan:** riset pasar dan positioning yang bisa dipakai untuk playtest dan materi rilis Senja 1.0.
- **Masukan:** repo `mancing-senja/senja` `main@6795e03`, paket desain Gagas, rencana induk Rani, branch tim yang tercatat 26 Desember 2026, sumber publik di bagian 11.
- **Hasil:** dokumen ini, panduan playtest lengkap di `docs/playtest/`, dan kit rilis di `docs/rilis/`.
- **Catatan dan batas:** belum ada playtest pemain; angka pasar adalah potret 26 Desember 2026; pembanding terdekat yang ditemukan adalah WEBFISHING dan Cast n Chill; tidak ada kontak eksternal atau unggahan publik yang dilakukan.
- **Langkah cek:** (1) baca ringkasan eksekutif dan bagian 6; (2) cocokkan setiap klaim `[MAIN]`/`[BRANCH]` dengan daftar klaim di `docs/rilis/07-klaim-dan-verifikasi.md`; (3) setelah R1 selesai, perbarui label `[BRANCH]` yang sudah merge sebelum copy toko dipakai.
