# Riset Mancing Rileks: Apa yang Bikin Fun tapi Tidak Bikin Capek

**Pemilik:** Sari (Riset & Komunitas, Studio Pixel) · **Tanggal:** 27 Desember 2026
**Basis:** `main@0de6c58` (Mancing Hidup, suara Lagu Danau, dan visual Air yang Hidup sudah merge; kode tidak berubah sampai `main@4887ec0` saat dokumen ini diperiksa), `docs/MANCING-HIDUP.md`, `docs/AUDIO-MANCING.md`, `docs/FISHING-ART.md`, paket desain `desain/mancing-hidup/`, dan data publik yang diakses 27 Desember 2026
**Status:** Ringkasan riset dan usulan. Instrumen uji ada di `docs/playtest/09-uji-mancing-rileks.md`. **Belum ada pemain yang diuji**, belum ada klaim publik baru.

---

## 0. Jawaban satu menit

Pemain game santai tidak mencari aktivitas kosong. Mereka mencari **tantangan kecil yang aman**: ada sesuatu yang boleh diperhatikan dan dipilih, tetapi tidak ada hukuman kalau dilewati. Ini sejalan dengan tiga lapis Mancing Hidup yang sudah ada di `main`:

1. **Tepat Riak** memberi alasan kecil untuk membaca air dan bar daya, tanpa penalti kalau meleset.
2. **Goda Ikan** mengubah momen "jangan tekan dulu" menjadi ajakan mengetuk pelan, tanpa bisa menggagalkan tangkapan.
3. **Kartu Hidup** memberi cerita pada setiap tangkapan lewat julukan yang dihitung dari cara menangkap, bukan undian kosong.

Riset pasar dan ulasan pemain menunjukkan tiga aturan desain yang saling menguatkan:

- **Rileks butuh rasa aman:** tidak dikejar waktu, tidak kehilangan progres, boleh berhenti kapan saja.
- **Fun butuh sedikit gesekan:** pilihan kecil, kejutan kecil, dan rasa mahir. Terlalu pasif justru membosankan; terlalu menuntut justru bukan lagi istirahat.
- **Bosannya datang dari pengulangan dan jeda kosong**, bukan dari tombol yang kurang banyak. Karena itu variasi harus terasa di tangkapan dan suasana, bukan dengan menumpuk bar, streak, atau hukuman.

**Rekomendasi utama Sari:** kunci P0 Mancing Hidup apa adanya dulu, uji dengan protokol `09-uji-mancing-rileks.md` (bandingkan build lama `cb8b71e` vs build baru), lalu perbaiki berdasarkan data. Jangan menambah lapisan baru sebelum data menunjukkan apakah pemain merasa "lebih hidup" tanpa merasa "wajib mengejar".

---

## 1. Pertanyaan, sumber, dan batas

**Pertanyaan riset:** apa yang membuat aktivitas memancing di game santai terasa menyenangkan tetapi tetap melegakan setelah kerja?

**Sumber yang dipakai:**

1. **480 kartu ulasan publik Steam** dari 6 judul, diambil 27 Desember 2026: 60 kartu terbaru dan 20 kartu teratas per judul (lihat `data-ulasan-mancing-2026-12-27.csv`). Pencarian memakai istilah `fish/fishing/rod/reel/bait/angler/cast/pond` untuk menandai ulasan yang membahas mancing. Hasil: 120 kartu menyebut istilah tersebut.
2. **Studi tentang cozy games dan desain fishing minigame** (lihat daftar sumber di bagian 8). Ini bacaan pendukung, bukan pengukuran perilaku pemain Senja.
3. **Kode dan dokumen `main@0de6c58`** untuk memastikan rekomendasi tidak bertabrakan dengan yang sudah dirakit.

**Batas yang harus diingat:**

- Sampel ulasan **bukan sampel acak atau representatif**. 60 kartu terbaru hanya menangkap cuplikan beberapa hari, dan 20 kartu teratas diambil dari periode lama ketika ulasan pertama muncul. Persentase di CSV hanya untuk membaca kecenderungan tema, bukan estimasi populasi.
- Tanda "positif" pada kartu adalah rekomendasi penulis ulasan, bukan penilaian khusus tentang mancing. Ulasan positif bisa memuji hal lain.
- Stardew Valley dan Fields of Mistria bukan game yang berpusat pada mancing; dari 80 kartu per judul, hanya 3 dan 5 kartu yang menyebut istilah mancing. Itu terlalu sedikit untuk menilai permainan mancing Stardew secara umum.
- Kutipan di bawah adalah terjemahan dan parafrasa dari kartu publik tanpa nama pengguna. Tidak ada nama, tautan profil, atau data pribadi penulis yang disimpan.
- Belum ada satu pun pemain yang mencoba Mancing Hidup. Semua pernyataan tentang "lebih hidup", "lebih santai", dan "ingin lagi" masih hipotesis sampai diuji.

---

## 2. Yang terlihat dari enam judul pembanding

| Judul | Posisi mancing | Yang sering dipuji di sampel | Yang dikeluhkan | Pelajaran untuk Senja |
|---|---|---|---|---|
| **Fields of Mistria** | Aktivitas sampingan, bukan gerbang cerita | Sederhana, tidak wajib untuk tamat, dipuji karena tidak memakai minigame yang menjengkelkan | Terasa identik dengan Animal Crossing; kurang orisinal | Sederhana dan opsional itu kuat. Bahayanya bukan sederhana, tapi terasa sama dengan game lain. |
| **Stardew Valley** | Aktivitas inti dengan minigame ikonik | Sampel ini terlalu kecil (3 kartu) untuk menyimpulkan; satu ulasan menyukai mancingnya | Studi lain menyoroti kesulitan awal dan pengulangan | Kedalaman mekanik bisa memuaskan sebagian orang, tetapi jangan dijadikan syarat untuk menikmati Senja. |
| **Roots of Pacha** | Aktivitas sampingan dengan minigame khas | Kreatif, segar, tidak bikin stres, tidak menghukum | Laju default terasa lambat; sebagian memakai mod untuk mempercepat | Kejutan kecil dan rasa aman bekerja. Animasi atau jeda yang lambat bisa terasa seperti kerja tambahan. |
| **Cast n Chill** | Menu utama, pixel santai, ada mode idle | Sangat rileks, tanpa batas waktu, visual dan suara tenang, koleksi ikan dan upgrade alat | Mode idle yang aktif sendiri bisa mengambil alih dan menghilangkan serunya; grind berulang | Suasana dan koleksi kuat. Otomasi atau mode santai harus tetap opsional dan tidak merebut kendali. |
| **WEBFISHING** | Menu utama, sosial, 3D kasual | Tempat nongkrong santai, tanpa tekanan level atau FOMO, kustomisasi karakter, seru bersama teman | Setelah beberapa jam bisa terasa hambar bagi sebagian orang; konten terbatas | Kebersamaan melipatgandakan kesenangan, tetapi loop mancingnya sendiri tetap harus segar untuk main sendiri. |
| **DREDGE** | Menu utama dengan horor dan eksplorasi | Minigame bervariasi, buku ikan, kejutan spesies, bisa dimainkan sesi pendek | Batas hari dan tekanan ekonomi terasa; horor bukan untuk semua orang | Variasi tangkapan dan sesi pendek bagus. Tekanan waktu dan horor sengaja tidak cocok untuk Senja. |

### Angka sampel yang perlu dibaca hati-hati

| Judul | Kartu diambil | Menyebut mancing | Positif di antara yang menyebut | Catatan |
|---|---:|---:|---:|---|
| Stardew Valley | 80 | 3 | 3 | Terlalu kecil untuk menilai mancing secara umum |
| Fields of Mistria | 80 | 5 | 5 | Sinyal utama: sederhana dan tidak wajib itu dipuji |
| Roots of Pacha | 80 | 16 | 15 | Pujian pada minigame yang segar dan tidak menghukum |
| Cast n Chill | 80 | 30 | 30 | Tema dominan: tenang, suasana, koleksi, dan mode idle |
| WEBFISHING | 80 | 31 | 30 | Tema dominan: sosial, santai, kustomisasi; satu keluhan cepat bosan |
| DREDGE | 80 | 35 | 35 | Variasi dan koleksi; keluhan pada tekanan waktu/ekonomi |
| **Total** | **480** | **120** | **118** | Bukan estimasi populasi |

---

## 3. Enam pola dari ulasan dan desain

### 3.1 Rileks berarti aman, bukan kosong

Ulasan Cast n Chill memuji karena saat memancing tidak ada batas waktu dan tidak ada tekanan; sebuah ulasan WEBFISHING menyebut pemain bisa mampir, memancing sebentar, lalu pergi sesuai keinginan tanpa merasa ketinggalan. Studi cozy games juga menempatkan **rasa aman, kelimpahan, dan kelembutan** sebagai pilar: tidak ada ancaman kehilangan mendadak dan aktivitas bersifat sukarela (Cook dkk. lewat Krzywinska dkk., 2025).

**Artinya untuk Senja:** pertahankan janji tanpa hukuman. Jangan tambah timer lempar, streak harian, denda umpan, atau event yang membuat pemain merasa rugi kalau tidak ikut. Fitur "boleh berhenti kapan saja" adalah bagian dari nilai jual, bukan kekurangan.

### 3.2 Terlalu pasif juga membosankan

Beberapa ulasan Roots of Pacha memuji minigame yang "kreatif", "menyegarkan", dan "tidak membuat ingin mencabut rambut"; satu ulasan Fields of Mistria justru menyebut minigame yang sederhana sebagai kelebihan karena tidak menjadi gerbang progresi. Sebaliknya, ulasan WEBFISHING yang tetap merekomendasikan game menyebut setelah beberapa jam bermain mancing terasa hambar, dan satu ulasan Cast n Chill menyebut mode idle yang mengambil alih membuat keseruan hilang.

Studi kualitatif tentang cozy games menemukan hal serupa: pemain datang untuk rileks dan tidak ingin berpikir berat, tetapi **pasif total membuat motivasi turun**; mereka menghargai "gesekan ringan" yang memberi rasa kendali. Penelitian tentang anatomi fishing minigame juga menyoroti pentingnya pilihan pemain dan risiko pengulangan pada fase menunggu dan menarik.

**Artinya untuk Senja:** lapisan kecil Mancing Hidup ada di titik yang tepat. Jangan menambah kompleksitas dengan tombol atau bar baru; sebaliknya, jangan juga menghapus semua keputusan sampai mancing tinggal menunggu dan menekan satu tombol.

### 3.3 Otonomi: boleh ikut, boleh tidak, tanpa rasa rugi

Survei 277 pemain cozy game (Eludamos, 2025) menemukan otonomi dan agensi sebagai salah satu alasan utama bermain. Studi kualitatif lain mengutip pemain yang merasa senang karena bisa memilih kapan menghadapi tantangan dan kapan sekadar bersantai.

**Artinya untuk Senja:** tiga gaya pemain di paket Gagas (Rebahan, Main-main, Jago) adalah terjemahan yang tepat. Syaratnya, selisih hadiah tidak boleh terlalu besar sampai gaya Rebahan terasa seperti pilihan kelas dua. Model Gagas membatasi dampak bonus di bawah sekitar 10% koin per menit; angka itu tetap hipotesis model, bukan hasil pemain. Uji rasa "wajib mengejar" di protokol 09.

### 3.4 Koleksi dan cerita membuat tangkapan berbeda

Ulasan Cast n Chill memuji koleksi ikan, upgrade alat, dan buku ikan; DREDGE dipuji karena buku ikan dan variasi minigame; WEBFISHING dipuji karena judul-judul lucu dan kustomisasi. Sebaliknya, keluhan "terasa identik dengan Animal Crossing" menunjukkan bahwa pengulangan bentuk tanpa kejutan terasa hambar.

**Artinya untuk Senja:** Kartu Hidup sudah menyasar kebutuhan ini dengan cara murah: julukan berasal dari kejadian nyata (Tepat Riak, Goda Penuh, cuaca, grade, cara landing). Yang perlu diuji bukan hanya "apakah lucu", tetapi apakah setelah 20 tangkapan pemain masih melihat variasi dan bisa menceritakan satu momen spesifik. Perhatikan juga apakah julukan terbaca penuh di kartu, terutama di layar HP.

### 3.5 Suasana, suara, dan jeda yang enak

Kata yang muncul berulang di ulasan Cast n Chill adalah rasa tenang, suasana, visual, musik, dan suara alam. Ulasan DREDGE juga menyebut suara dan suasana sebagai alasan betah, walaupun temanya horor.

**Artinya untuk Senja:** umpan balik Tepat Riak dan Goda sebaiknya punya **isyarat visual dan suara yang lembut tetapi jelas**, bukan hanya warna atau teks kecil. Jangan memakai bunyi error keras untuk tap yang meleset, karena itu mengubah rasa penasaran menjadi rasa salah. Rupa dan Nada sudah menambahkan isyarat ini di `docs/FISHING-ART.md` dan `docs/AUDIO-MANCING.md` (merge di `0de6c58`); yang belum ada adalah bukti bahwa pemain memang membacanya dengan nyaman, terutama lewat speaker HP.

### 3.6 Kebersamaan memperkuat, tetapi loop solo tetap harus hidup

WEBFISHING adalah bukti terkuat di sampel bahwa mancing bisa menjadi alasan untuk berkumpul. Pemain memujinya sebagai ruang ngobrol yang kebetulan ada mancingnya. Namun ulasan yang sama juga menunjukkan risiko: kalau loop dasarnya tipis, keseruan bergantung pada teman.

**Artinya untuk Senja:** room sampai 8 pemain, kebun bersama, dan pesanan warga sudah menjadi pembeda. Untuk tahap riset berikutnya, ukur pengalaman **solo setelah kerja** dan **berdua/teman** secara terpisah bila memungkinkan. Jangan menambah mekanik sosial wajib; keberadaan teman sebaiknya memperkaya, bukan menjadi syarat.

---

## 4. Apa artinya untuk Mancing Hidup yang sudah di `main@0de6c58`

Sejak `0de6c58`, pengalaman mancing juga memuat **Lagu Danau** (`docs/AUDIO-MANCING.md`) dan **Air yang Hidup** (`docs/FISHING-ART.md`): isyarat suara dibuat satu keluarga dengan musik distrik, bunyi pelampung turun dan balasan goda dibedakan tanpa bunyi error, sementara riak punya bentuk berbeda dan latar kolam bergerak pelan tanpa menjadi petunjuk gigitan. Ini mendukung temuan riset tentang isyarat visual dan suara yang lembut, tetapi kenyamanan bunyi di telinga pemain dan keterbacaan di HP fisik tetap belum diuji.

| Bagian | Yang sudah ada | Kekuatan menurut riset | Risiko yang wajib dicek |
|---|---|---|---|
| **Tepat Riak** | Pita emas 32% bar daya, syarat jarak 12 px, bonus tunggu x0,82 dan sedikit `hookHold`/progress; meleset tetap lempar biasa | Memberi keterampilan kecil yang terlihat di air; tidak menghukum | Kalau bonus terasa terlalu besar, pemain merasa wajib membidik pita; kalau terlalu sempit di HP, terasa tidak adil |
| **Goda Ikan** | Jendela 0,85 dtk, satu balasan per pelampung turun, 0 sampai 4 tap per tangkapan, tap di luar jendela tidak menghukum | Micro-moment yang sesuai untuk pemain lelah; tetap punya pilihan | Isyarat harus terbaca di layar kecil dan tanpa suara; label tombol harus cepat dipahami; jangan sampai terasa rhythm game |
| **Kartu Hidup** | Julukan <= 15 karakter, deterministik dari spesies, ukuran, grade, landing, gaya tarik, cuaca, cara menangkap; tersimpan di keranjang lokal | Mengubah tangkapan menjadi cerita; tidak menambah mata uang atau RNG baru | Setelah 20 sampai 50 tangkapan, julukan bisa terasa berulang; teks bisa terpotong; pemain mungkin tidak menyadari hubungan julukan dengan perbuatannya |
| **Tanpa penalti** | Nibble tidak lagi menggagalkan; pita boleh dilewati; Goda boleh diabaikan | Selaras dengan pilar safety dan autonomy | Perlu bukti observasi bahwa pemain benar-benar berani melewati, bukan merasa bersalah |

**Yang sebaiknya tidak ditambah sekarang (dukungan riset):**

- Bar energi, timer, nyawa umpan, atau hukuman gagal yang lebih keras.
- Streak login, papan peringkat publik, atau hadiah eksklusif waktu terbatas.
- Tombol baru atau lapisan ketiga sebelum P0 diuji.
- Mode otomatis yang mengambil alih lemparan atau tarikan secara paksa. Kalau nanti ada "Napas Ikan" atau mode santai, buat sebagai pilihan yang bisa dimatikan dan jangan menghapus momen kecil.
- Gacha, undian berbayar, atau hadiah acak yang tidak bisa dipelajari.

---

## 5. Rekomendasi prioritas lintas peran

| Prioritas | Rekomendasi | Pemilik utama | Ukuran keberhasilan |
|---:|---|---|---|
| 1 | **Uji P0 dulu dengan pembanding build lama `cb8b71e`.** Jalankan protokol `09-uji-mancing-rileks.md`: 3 sampai 5 peserta internal non-penulis lebih dulu, lalu 6 sampai 8 pemain eksternal setelah izin pemilik (KEP-S-011) | Sari, dibantu Vera untuk cek build | Ambang M1 sampai M13 di `09`; tidak ada temuan macet atau teks terpotong |
| 2 | **Jangan mengubah bonus berdasarkan feeling sebelum data.** Mulai dari angka yang sudah merge; bila M4 "wajib mengejar" tinggi, turunkan bonus sesuai opsi Hemat Gagas, jangan tambah hukuman | Pixel, Gagas | Rata-rata merasa wajib <= 2,5; minimal 20% peserta berani melewati pita atau goda |
| 3 | **Bedakan isyarat visual, suara, dan teks.** Pastikan pita, pelampung turun, dan kartu terbaca tanpa bergantung pada warna atau satu modalitas saja | Rupa, Nada, Tinta | 0 peserta bingung setelah lempar kedua; 0 keluhan teks terpotong |
| 4 | **Uji variasi setelah 20 tangkapan.** Catat apakah julukan terasa berulang dan apakah pemain bisa menyebut momen spesifik tanpa dituntun | Sari, Tinta | Minimal 80% menyebut momen spesifik; variasi julukan terasa cukup |
| 5 | **P1 hanya setelah data P0.** Tiga rasa riak, Kartu Terbaik, dan Napas Ikan dipertimbangkan bila bosan atau variasi yang terbukti kurang, bukan karena fitur terasa kurang banyak | Pixel, Gagas, Rani | Keputusan berbasis temuan, bukan asumsi |
| 6 | **Ukur solo dan sosial secara terpisah** bila jadwal mengizinkan. Jangan jadikan teman sebagai syarat agar mancing seru | Sari, Vera | Catatan sesi solo vs berdua; tidak ada keluhan "baru seru kalau ada teman" yang mayoritas |

### Bahasa publik yang aman untuk sekarang

| Klaim | Status | Boleh dipakai publik? |
|---|---|---|
| "Mancing di Senja punya Tepat Riak, Goda Ikan, dan Kartu Hidup." | Fakta kode di `main@0de6c58`, selama dijelaskan sebagai fitur yang ada | Setelah build rilis dan dicek Vera; jangan sebut sebagai klaim hasil uji |
| "Mancing di Senja terasa lebih hidup." | Hipotesis yang diuji protokol 09 | **Belum** |
| "Mancing di Senja lebih santai dari sebelumnya." | Hipotesis; bandingkan skor lama vs baru | **Belum** |
| "Pemain lebih jarang bosan." | Hipotesis; butuh sesi minimal 20 tangkapan | **Belum** |
| "Julukan kartu membuat tiap tangkapan punya cerita." | Klaim desain; bisa diuji lewat momen yang diingat | **Belum** sebelum uji |
| Kutipan ulasan Steam sebagai bukti kualitas Senja | Bukan tentang Senja | **Jangan** |

---

## 6. Batas dan langkah berikut

- Riset ini tidak mengubah kode produksi, ekonomi, kontrol, atau teks game.
- Tidak ada peserta yang direkrut, dihubungi, atau diuji.
- Putaran internal boleh dilakukan setelah build baru lolos cek teknis dan dijadwalkan Pixel; putaran eksternal menunggu izin pemilik (KEP-S-011) dan perangkat siap.
- Setelah data terkumpul, `docs/rilis/07-klaim-dan-verifikasi.md` dan copy toko baru boleh diperbarui dengan kalimat yang sesuai bukti.

---

## 7. Ringkasan sumber

**Data ulasan publik (diakses 27 Desember 2026):**

- Stardew Valley: https://steamcommunity.com/app/413150/reviews/
- Fields of Mistria: https://steamcommunity.com/app/2142790/reviews/
- WEBFISHING: https://steamcommunity.com/app/3146520/reviews/
- Cast n Chill: https://steamcommunity.com/app/3483740/reviews/
- Roots of Pacha: https://steamcommunity.com/app/1245560/reviews/
- DREDGE: https://steamcommunity.com/app/1562430/reviews/

**Bacaan desain dan cozy games:**

- Laporan Project Horseshoe (Cook dkk., 2018), pilar cozy games (safety, abundance, softness), dikutip dalam T. Krzywinska dkk., "Coziness in Games: Second Homes, Audiences, and Esthetics", 2025: https://journals.sagepub.com/doi/10.1177/15554120241310920
- "Curled up with a good game: A survey study on personality traits and game motives of cozy game players", Eludamos, 2025: https://eludamos.org/index.php/eludamos/article/view/7938
- "An Exploration of Cozy Games as Coping Mechanism to Manage Mental Well-being" (studi kualitatif 10 wawancara; sampel kecil): https://thesis.eur.nl/pub/74942/16885.pdf
- "What's a Mini-Game? The Anatomy of Fishing Mini-Games", DiGRA Digital Library, 2023: https://dl.digra.org/index.php/dl/article/download/1911/1910
- "The Influence of Fishing Mini Games on User Experience" (tesis; sampel terbatas): https://www.theseus.fi/server/api/core/bitstreams/83419ad2-c477-4cc9-b462-a259ec6b8531/content

**Dokumen internal:**

- `docs/MANCING-HIDUP.md`, `docs/AUDIO-MANCING.md`, `docs/FISHING-ART.md` (main@0de6c58)
- `desain/mancing-hidup/` (paket Gagas)
- `docs/playtest/09-uji-mancing-rileks.md` dan `docs/playtest/alat/hitung-mancing-rileks.mjs`
- `docs/riset/data-ulasan-mancing-2026-12-27.csv`
