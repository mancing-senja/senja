# Risiko dan Keputusan: Mancing Rileks

**Pemilik:** Rani · **Basis:** `main@0de6c58` · **Snapshot:** 27 Desember 2026, 18.42 WIB
**Cakupan:** addendum khusus rasa mancing. Risiko proyek 1.0 yang lebih luas tetap di `../register-risiko.md`.

## A. Register risiko

| ID | Risiko | Peluang | Dampak | Tanda awal | Mitigasi | Pemilik | Status |
|---|---|---|---|---|---|---|---|
| RIS-MR-01 | Lapisan P1 ditumpuk sebelum P0 diuji ke manusia. Fitur baru terasa "seru" di dokumen, tetapi menambah beban dan kewajiban | Tinggi | Tinggi | PR P1 dibuka sebelum laporan G2; branch P1 merge saat uji internal belum jalan; daftar fitur bertambah tiap hari | Bekukan P0 di G1; gate MR-17; maksimal dua P1 aktif; semua P1 menunggu sinyal di `rencana-rasa-mancing.md` bagian 6 | Pixel, Rani | Terbuka |
| RIS-MR-02 | Klaim "lebih hidup" atau "lebih santai" ditulis sebelum ada data pemain | Sedang | Tinggi | README, changelog, atau laporan menyebut "lebih santai" hanya karena cek teknis hijau | Aturan klaim di `ukur-rasa-mancing.md` bagian 10; label "hipotesis" atau "indikatif internal" sampai uji eksternal; Rani memeriksa kata-kata laporan | Rani, Pixel | Terbuka |
| RIS-MR-03 | Lapisan opsional terasa wajib. Bonus Tepat Riak dan Goda mendorong pemain mengejar terus | Sedang sampai Tinggi | Tinggi | `wajib_mengejar` lebih dari 2,5; lebih dari 80% lemparan mencoba pita; peserta bilang "harus" atau "rugi kalau lewat" | Nol penalti; uji M4 dan M7; setelan Hemat (`waitMul 0,86`, luck +0,02) bila terpicu; pantau koin per menit | Gagas, Pixel | Terbuka |
| RIS-MR-04 | Pemain baru bingung atau kewalahan di HP karena pita, hati, teks, dock, dan tombol muncul bersamaan | Sedang | Tinggi | `bingung_setelah_lempar2` lebih dari 0; pertanyaan berulang di lempar pertama; dock atau teks tertimpa tombol di 568x320 | Merge dock Rupa; uji lima menit pertama; teks Tinta; cek tiga ukuran layar; perbaiki keterbacaan sebelum fitur baru | Rupa, Tinta, Vera | Terbuka |
| RIS-MR-05 | Rasa rileks turun di grade atas karena tarikan panjang dan zona sempit (simulasi Gagas: 12 sampai 19 detik, keberhasilan 63 sampai 73% pada grade Mitos) | Tinggi | Sedang sampai Tinggi | `santai` turun lebih dari 0,3; `usaha_mental` lebih dari 2,5; peserta menyebut tarikan atas melelahkan | Siapkan P1 Napas Ikan dan opsi Mode Santai; picu hanya bila sinyal muncul; uji `fight` dan QA | Gagas, Bima, Rupa | Terbuka |
| RIS-MR-06 | Terlalu ramai secara visual atau audio. Riak, hati, sparkle, dock, dan suara menghilangkan ketenangan | Sedang | Sedang | `santai` turun; peserta bilang ramai atau berisik; animasi tetap jalan saat reduced motion | Patuhi `prefers-reduced-motion`; bus efek terpisah; level rendah; uji dengar manusia; P1 ambient hanya volume kecil | Nada, Palet, Rupa | Terbuka |
| RIS-MR-07 | QA lama menghambat atau memberi rasa aman palsu. `qa-audit` masih mengharapkan hukuman "terlalu cepat"; `check:ui` belum selesai; suite mancing Vera belum di-commit | Tinggi | Sedang | Tes gagal karena ekspektasi lama; ada perilaku baru tanpa tes; klaim lulus tanpa log di build beku | MR-11: commit suite QA, perbarui `qa-audit`, selesaikan `check:ui`, jalankan semua cek di build beku; lampirkan log | Vera, Pixel | Terbuka |
| RIS-MR-08 | Pekerjaan yang masih di working tree hilang atau tertinggal: Tinta, Sari, Vera, plus branch Rupa dan Bumi yang belum di-merge | Sedang | Sedang | `git status` masih bersih-bersih saja di branch lama; tidak ada commit atau PR; sesi berakhir sebelum lapor | Commit dan push segera setelah cek; Pixel merge satu per satu; jangan biarkan data kerja hanya di mesin lokal | Tinta, Sari, Vera, Rupa, Bumi, Pixel | Terbuka |
| RIS-MR-09 | Konflik merge di `fishing.ts`, `main.ts`, `ui.ts`, `docs/` karena branch Rupa dan Bumi dibuat dari `fc787ce`, sementara `main` sudah `0de6c58` | Sedang | Sedang | Konflik saat rebase dock Rupa atau teks Tinta; cek lulus di branch tapi gagal di `main` | Rebase bergantian di atas `main` terbaru; jalankan `check:mancing`, `check:mancing-audio`, `check:ui`, `audio-check`, `smoke` setelah tiap merge | Pixel, Vera | Terbuka |
| RIS-MR-10 | Dampak ekonomi melenceng dari target v2 | Sedang | Sedang | Koin per menit pemain aktif lebih dari 15% dari model; target beli gear maju lebih dari satu sesi; pemain merasa wajib mengejar pita | Ukur waktu tangkapan nyata dan koin per menit di build; kalibrasi setelan Hemat; perbarui model Gagas | Gagas, Vera | Terbuka |
| RIS-MR-11 | Uji manusia bias atau tidak representatif: hanya penguji internal yang tahu mekanik, urutan build tidak seimbang, atau mesin pengembang yang terlalu cepat | Sedang | Sedang | Semua peserta internal; tidak ada urutan `baru_lama`; tidak ada peserta kondisi lelah; hanya laptop cepat | Protokol Sari: penguji internal non-penulis, urutan seimbang, perangkat sama, uji eksternal 6 sampai 8, uji pemain lelah; bekukan ambang sebelum uji eksternal | Sari, Vera | Terbuka |
| RIS-MR-12 | Playtest eksternal tertahan tanpa izin pemilik, perangkat, atau peserta | Sedang | Sedang sampai Tinggi | Belum ada izin; tidak ada HP Android; rekrutmen ilegal bila izin belum ada | Jalankan uji internal dulu; minta izin lewat KEP-MR-05; siapkan perangkat; jangan menghubungi peserta sebelum izin | Pemilik, Pixel, Sari | Terbuka |
| RIS-MR-13 | Ruang Mancing dan P1 visual mulai dikerjakan sebelum P0 terbukti, atau bentrok dengan arah visual Afterglow yang belum diputuskan | Sedang | Sedang | Dika atau Palet mulai pass P0-R1/R2 tanpa keputusan; PR baru bentrok dengan PR #65 | Semua P1 menunggu gate MR-17; Ruang Mancing tetap non-solid dan visual; keputusan visual besar diselesaikan dulu oleh Pixel dan pemilik | Bumi, Pixel, Rani | Terbuka |
| RIS-MR-14 | Klaim aksesibilitas berlebihan karena reduced motion sudah ada, padahal kanvas belum terbaca pembaca layar | Sedang | Sedang | Laporan menyebut "aksesibel" tanpa audit; teks penting hanya di kanvas | Rupa mencatat batas; pakai "menghormati reduced motion", bukan "aksesibel"; uji keyboard dan fokus | Rupa, Rani | Terbuka |

## B. Log keputusan

Koreksi ditulis sebagai entri baru yang merujuk ID lama. Semua rekomendasi berstatus usulan sampai diputuskan Pixel atau pemilik.

### Sudah ditetapkan

| ID | Tanggal | Keputusan | Ditetapkan oleh | Dasar dan bukti | Dampak | Tindak lanjut |
|---|---|---|---|---|---|---|
| KEP-MR-01 | 27 Des 2026 | Mancing Hidup P0 menjadi dasar rasa mancing di `main`: Tepat Riak, Goda Ikan, Kartu Hidup, Lagu Danau, Air yang Hidup. Aturan inti, ekonomi, peluang, dan kontrol yang sudah ada tidak diubah | Pixel (merge PR #67 sampai #70 atas arahan pemilik) | `main@0de6c58`; `docs/MANCING-HIDUP.md`; `docs/AUDIO-MANCING.md`; `docs/FISHING-ART.md`; `desain/mancing-hidup/` | Semua usulan lanjutan dinilai terhadap P0 ini; P1 belum dirakit | Semua divisi |

### Menunggu keputusan

| ID | Hal | Pilihan | Rekomendasi Rani | Pemutus | Menahan apa |
|---|---|---|---|---|---|
| KEP-MR-02 | Bekukan P0 selama pengukuran: tidak ada P1 yang dirakit atau di-merge sebelum laporan G2 | (a) Beku sampai G2; (b) rakit P1 sekarang | (a). Menumpuk fitur sebelum data berisiko mengulang kebosanan dan menambah beban | Pixel, pemilik | G1 dan G2; mencegah RIS-MR-01 |
| KEP-MR-03 | Merge dock HUD Rupa `feat/mancing-ux-rupa` @ `8c5ceee` ke `main` setelah rebase dan cek ulang | (a) Merge; (b) tunda | (a). Hanya UI, sudah ada bukti dan dokumen; perbaiki keterbacaan sebelum uji manusia | Pixel | MR-14 dan uji internal |
| KEP-MR-04 | Sahkan instrumen Sari dan ambang M1 sampai M13 plus uji lima menit pertama, uji pemain lelah, dan kurva bosan sebagai gerbang G2 | (a) Sahkan; (b) ubah angka dulu | (a), revisi setelah uji internal, lalu bekukan sebelum uji eksternal | Pixel, Gagas, Sari | G2 dan MR-17 |
| KEP-MR-05 | Izin playtest: internal 3 sampai 5 orang sekarang, eksternal 6 sampai 8 orang setelah izin pemilik | (a) Izinkan keduanya bertahap; (b) hanya internal | (a). Tanpa data eksternal, klaim "lebih hidup" dan "lebih santai" tidak boleh dibuat | Pemilik, Pixel | Uji internal dan eksternal (KEP-S-011 masih berlaku) |
| KEP-MR-06 | Aturan pemilihan P1: ikuti tabel sinyal, maksimal dua item, semua yang tidak dipilih tetap di backlog | (a) Setujui; (b) pilih P1 langsung tanpa menunggu data | (a). Data yang menentukan apakah perlu Napas Ikan, variasi, Kartu Terbaik, atau justru tidak perlu P1 | Pixel, Gagas | MR-17 dan G3 |
| KEP-MR-07 | Mode Santai P2: sakelar aksesibilitas di panel opsi DOM, kecepatan ikan x0,85 dan lebar zona x1,15, hadiah dan peluang tetap | (a) Siapkan spesifikasi dan rakit bila sinyal atau sebagai opsi aksesibilitas; (b) tunda | (a) untuk spesifikasi; perakitan diputuskan setelah data G2 atau bila disepakati sebagai opsi aksesibilitas | Pixel, Gagas, Rupa | MR-19 |
| KEP-MR-08 | Lingkup Ruang Mancing: P0-R1 pijakan dan ruang tunggu, P0-R2 decal air, P1-R3 sampai P1-R5 | (a) Masukkan P0-R1/R2 setelah G2 bila sinyal bosan, P1-R3 sampai R5 setelah P0 visual; (b) kerjakan sekarang; (c) tunda semua | (a). Desain Bumi sudah siap; jangan menyalip bukti P0 rasa | Pixel, pemilik | MR-22 sampai MR-24 |
| KEP-MR-09 | Perbarui `qa-audit` lama agar tidak mengharapkan hukuman "terlalu cepat", lalu jadikan `check:mancing`, `check:mancing-audio`, `qa-mancing-hidup`, dan `check:ui` bagian cek rilis | (a) Ya; (b) pertahankan tes lama | (a). Tes lama bertentangan dengan janji tidak menghukum dan bisa menutupi regresi baru | Vera, Pixel | MR-11, MR-14 |
| KEP-MR-10 | Aturan klaim publik: "lebih hidup", "lebih santai", "tidak wajib" hanya setelah uji eksternal; sebelumnya "hipotesis" atau "indikatif internal" | (a) Setujui; (b) bebas | (a). Melindungi kepercayaan pemilik dan pemain; sesuai aturan bukti Studio Pixel | Pixel, pemilik | Semua laporan ke pemilik |
| KEP-MR-11 | Getar HP saat TARIK dan Goda Penuh, timbre plop per air, dan audio napas ikan | (a) Tunda ke P1/P2 setelah G2; (b) kerjakan sekarang | (a). Timbre per air dan riak lingkungan murah dan cocok dengan sinyal bosan; getar menunggu uji perangkat | Pixel, Nada, Rupa | MR-25, MR-26 |

## C. Keputusan yang sudah tercatat di paket 1.0 dan masih relevan

- **KEP-S-011:** izin playtest eksternal dan akses perangkat nyata masih menunggu pemilik.
- **KEP-S-012:** kriteria rilis 1.0 masih menunggu pengesahan Pixel.
- **KEP-S-007 dan KEP-S-008:** simpan progres room dan target deploy/NPC AI belum diputuskan; tidak menghalangi G1, tetapi relevan sebelum rilis 1.0.

Rinci ada di `../log-keputusan.md`.
