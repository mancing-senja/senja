# 05. Rencana Rilis dan Komunikasi

**Pemilik rencana:** Sari (komunikasi dan riset) · **Pemegang keputusan rilis:** Pixel dan pemilik
**Acuan:** `manajemen/rencana-induk-1.0.md` (R0 sampai R3), `manajemen/log-keputusan.md` (KEP-S-011, KEP-S-012), `docs/playtest/05-skoring-dan-kriteria-lulus.md`
**Status:** Rencana. Belum ada tanggal rilis, kanal, atau unggahan yang disetujui.

---

## 1. Prinsip

1. **Rilis mengikuti gerbang, bukan kalender.** Tanggal baru diumumkan setelah bukti R2 lengkap dan pemilik mengizinkan.
2. **Satu build yang dirilis.** Build yang diuji QA, build yang di-playtest, dan build yang dipromosikan harus berasal dari commit yang sama atau perbedaan yang sudah diuji ulang.
3. **Tidak ada kejutan bagi pemain.** Semua batas (simpan room, browser yang didukung, belum ada iPhone) ditulis jujur di FAQ dan catatan rilis.
4. **Tim kecil, janji kecil yang ditepati.** Lebih baik satu pengumuman bersih daripada kampanye besar yang berakhir dengan bug atau janji meleset.

---

## 2. Gerbang dari sekarang sampai 1.0

| Gerbang | Syarat masuk | Kegiatan utama | Syarat keluar | Pemilik |
|---|---|---|---|---|
| **G0 Sekarang: persiapan internal** | Instrumen riset dan rilis siap | Merge R1, QA R2, uji perangkat, siapkan aset rilis, kunci visual 1.0 dan jalankan uji persepsi internal | `main` hijau, QA 0 gagal, keputusan pemilik yang tertunda dijawab | Pixel, Vera, Arka, Sari |
| **G1 Uji tertutup eksternal** | R1 dan R2 lolos; kandidat visual 1.0 siap dengan screenshot final; **izin pemilik** (KEP-S-011); perangkat tersedia | 6 sampai 8 pemain kasual mencoba build final, 20 sampai 30 menit, pakai instrumen `docs/playtest/` dan uji persepsi visual | Ambang `desain/04` dan ambang visual V1 sampai V6 terpenuhi atau temuan diperbaiki lalu diuji ulang | Sari, Pixel, Vera |
| **G2 Beta terbuka atau soft launch (opsional)** | G1 lulus; izin pemilik untuk tautan publik terbatas; FAQ dan kanal laporan siap | Tautan dibagikan ke lingkaran kecil, kumpulkan bug dan kesan | Tidak ada bug Blocker atau Kritis; 20 sampai 50 pemain awal mencoba (saran target, bukan janji) | Pixel, pemilik, Sari |
| **G3 Rilis 1.0** | Semua kriteria rilis di rencana induk bagian 6; izin publik; aset dan kontak siap | Umumkan rilis, pantau 48 jam pertama, kumpulkan umpan balik | Rilis stabil; tidak ada insiden data; laporan pasca-rilis | Pixel, pemilik |
| **G4 Pasca-rilis awal (2 minggu)** | 1.0 sudah tayang | Perbaiki bug prioritas, catatan patch, evaluasi umpan balik | Daftar perbaikan selesai; keputusan lanjut ke konten P1/P2 | Pixel, Rani, Vera |

**Aturan lompat gerbang:** G2 boleh dilewati bila pemilik memilih rilis langsung setelah G1. G1 tidak boleh dilewati kecuali pemilik secara eksplisit menerima rilis tanpa data pemain eksternal, dan batas itu dicatat di laporan.

---

## 3. Rencana saluran per gerbang

| Gerbang | Kanal | Materi | Izin yang diperlukan |
|---|---|---|---|
| G0 | Internal saja | Dokumen, catatan QA, paket rilis | Tidak ada |
| G1 | Undangan pribadi atau grup kecil yang disetujui | Tautan build, pesan undangan singkat, lembar izin | Izin pemilik untuk merekrut dan menghubungi peserta |
| G2 | Halaman web atau portal terbatas, grup komunitas yang mengizinkan promosi, video vertikal | Copy toko pendek, 3 tangkapan layar, FAQ singkat, formulir laporan bug | Izin pemilik untuk tiap kanal dan akun |
| G3 | Pengumuman utama di tautan resmi, kreator video pendek, komunitas game Indonesia, pers lokal | Press kit, trailer 30 sampai 60 detik, catatan rilis 1.0, FAQ lengkap, panduan pemain | Izin pemilik untuk rilis publik dan kontak pers |
| G4 | Kanal resmi yang sama | Devlog singkat, patch notes, balasan komunitas, terima kasih | Izin pemilik untuk tiap unggahan (atau rutinitas yang disetujui) |

**Aturan saluran:**

- Satu tautan utama (halaman rilis resmi) untuk semua materi. Jangan menyebar beberapa tautan build berbeda.
- Tautan room untuk acara komunitas dibuat khusus dan diumumkan di kanal resmi.
- Konten buatan pemain hanya diunggah ulang dengan izin pembuatnya.
- Semua akun resmi dimiliki akun pemilik, bukan akun pribadi anggota tim.

---

## 4. Daftar cek hari H (setelah tanggal dan izin ditetapkan)

### H-7

- [ ] Konfirmasi commit final dan tag `v1.0.0` (Pixel).
- [ ] `npm run build`, seluruh cek, `npm run qa` ulang di commit yang sama (Vera).
- [ ] Deploy final dan cek bundle di URL publik bukan build lama (Arka, Pixel).
- [ ] Smoke URL publik desktop dan HP, termasuk satu room lintas jaringan (Vera, Sari).
- [ ] Finalkan copy toko, FAQ, press kit, panduan pemain; hapus semua tanda `[...]`.
- [ ] Isi harga, tanggal, kontak pers, tautan laporan bug, nama kredit (pemilik).
- [ ] Pilih dan beri nama 6 sampai 10 tangkapan layar final dari build visual 1.0; unggah ke halaman / press kit (Vera, Palet).
- [ ] Hasil uji persepsi visual sudah dibaca; tidak ada temuan keterbacaan atau aksesibilitas yang terbuka.
- [ ] Trailer final dari build visual 1.0 lolos tonton tim; tidak ada teks salah atau fitur yang tidak ada.

### H-1

- [ ] Cek ulang semua tautan di halaman rilis, FAQ, dan press kit.
- [ ] Siapkan pesan pengumuman dan jadwal unggah (jangan menjadwalkan otomatis sebelum disetujui).
- [ ] Siapkan daftar bug yang diketahui untuk halaman status atau catatan rilis.
- [ ] Pastikan server room, kunci API (bila dipakai), dan pemantauan error siap.
- [ ] Siapkan rencana rollback: build stabil sebelumnya dan cara mengembalikannya (Arka).
- [ ] Istirahat cukup. Tidak ada perubahan kode baru di H-1 kecuali perbaikan kritis yang diuji ulang.

### H0 (hari rilis)

- [ ] Pagi: cek cepat halaman rilis, tombol main, room, dan audio di satu laptop dan satu HP.
- [ ] Unggah pengumuman dan catatan rilis 1.0 di tautan resmi.
- [ ] Kirim press kit hanya ke kontak yang disetujui pemilik.
- [ ] Pantau laporan bug dan percakapan kanal selama 4 jam pertama.
- [ ] Jangan menjawab pertanyaan teknis yang belum diketahui; kumpulkan lalu koordinasi dengan Pixel.
- [ ] Catat semua insiden dengan waktu dan nomor versi.

### H+1 sampai H+7

- [ ] Ringkas laporan bug hari pertama ke Pixel dan Vera dalam 24 jam.
- [ ] Perbaiki bug Kritis yang ditemukan; rilis patch dengan catatan perubahan.
- [ ] Balas semua laporan bug yang masuk dalam 1 sampai 2 hari kerja.
- [ ] Publikasikan ucapan terima kasih dan cerita pemain (dengan izin).
- [ ] Evaluasi peluncuran: apa yang berjalan, apa yang macet, apa yang perlu diubah di komunikasi.

---

## 5. Rollback dan tombol rem

**Tombol rem:** Pixel, pemilik, atau Vera dapat menghentikan promosi kapan saja.

**Kapan promosi dihentikan:**

- Ada bug Blocker yang membuat pemain tidak bisa masuk atau kehilangan data.
- Ada bug Kritis yang belum punya solusi dalam 2 jam.
- Server room tidak stabil untuk pemain baru.
- Ada masalah keamanan data pribadi atau kebocoran kunci API.
- Ada keluhan hukum atau hak cipta yang kredibel (jangan diabaikan; naikkan ke pemilik).

**Langkah saat tombol rem ditarik:**

1. Hentikan unggahan terjadwal dan minta kanal menahan pengumuman.
2. Pasang pemberitahuan jujur di halaman rilis: ada masalah apa, apa yang sedang dilakukan, kapan kabar berikutnya.
3. Kembalikan ke build stabil terakhir bila memungkinkan (Arka).
4. Perbaiki dan uji ulang; jangan buka promosi lagi sebelum bug tertutup.
5. Tulis catatan pasca-insiden singkat untuk Pixel dan pemilik.

---

## 6. Matriks peran

| Peran | Tanggung jawab saat rilis |
|---|---|
| Pixel | Keputusan rilis, integrasi akhir, persetujuan copy, laporan ke pemilik |
| Pemilik | Izin publik, harga, tanggal, kontak, kanal, nama kredit |
| Vera | QA akhir, verifikasi URL publik, reproduksi bug, status lulus |
| Arka | Deploy, pemantauan teknis, rollback |
| Rani | Status kriteria rilis, log keputusan, koordinasi jadwal |
| Sari | Playtest, umpan balik, copy dan FAQ, moderasi komunitas, laporan pasca-rilis |
| Tinta | Konsistensi bahasa dan pesan, teks rilis |
| Palet | Tangkapan layar final, logo, kunci visual |
| Nada | Audio final, trailer mix, cek suara di speaker |
| Rupa | Perbaikan UX yang terlihat di tangkapan layar dan laporan pemain |
| Bima dan Dika | Perbaikan bug gameplay, dunia, simpan |
| Gagas, Bumi | Konsultasi angka dan dunia bila temuan playtest menyentuh desain |

---

## 7. Ukuran keberhasilan dan cara mengukur tanpa pelacak berlebihan

| Pertanyaan | Cara ukur | Catatan |
|---|---|---|
| Apakah pemain baru bisa mulai? | Median waktu sampai tangkapan pertama di playtest | Target: 2 menit pertama tanpa bantuan |
| Apakah pemain paham tujuan? | Persentase yang menyelesaikan ≥2 dari 3 pesanan Hari 1 | Ambang 80% |
| Apakah mereka ingin kembali? | Kuesioner "ingin lanjut main" ≥4 dari 5 | Ambang 80% |
| Apakah data aman? | Uji muat ulang dan simpan-muat | 0 kejadian hilang |
| Apakah main bareng berjalan? | Uji room lintas jaringan, 2 dan 8 pemain | Catat waktu masuk dan masalah |
| Apakah rilis stabil? | Jumlah laporan bug per tingkat, laporan server | Tanpa perlu analitik pribadi |
| Apakah komunitas sehat? | Jumlah pertanyaan yang terjawab, waktu tanggap, keluhan berulang | Kualitatif |

**Analitik produk:** build saat ini tidak memasang pelacak pihak ketiga. Kalau nanti ingin mengukur retensi, Pixel dan pemilik perlu memutuskan data apa yang dikumpulkan, memberi tahu pemain, dan mematuhi aturan privasi. Jangan menambah pelacak diam-diam.

---

## 8. Risiko peluncuran dan mitigasi

| Risiko | Tanda awal | Mitigasi | Pemilik |
|---|---|---|---|
| Vercel masih menyajikan build lama | Bundle lama di URL publik | Cek `index-*.js` setelah deploy; smoke URL publik | Arka, Vera |
| Bug BUG-003 membuat pemain baru frustrasi | Alat patah di 2 menit pertama | Putuskan dan perbaiki sebelum G1; uji di playtest | Gagas, Bima, Pixel |
| Progres room hilang saat restart | Laporan pemain | Putuskan KEP-S-007; tulis batas di FAQ | Arka, Pixel |
| Lonjakan pemain membuat room penuh atau lambat | Room gagal dibuat | Uji 8 pemain; siapkan pesan "buat room baru"; siapkan kapasitas | Arka |
| Kunci API atau biaya AI membengkak | Log panggilan AI | Batasi atau matikan AI; dialog lokal tetap jalan | Pixel, Arka |
| Kompatibilitas HP dan browser | Laporan layar rusak | Uji perangkat R2; cantumkan batas di FAQ | Vera, Rupa |
| Umpan balik negatif soal kontrol atau bahasa | Kutipan playtest | Perbaiki temuan prioritas; jangan berdebat di publik | Rupa, Tinta |
| Peluncuran tanpa cukup data | Peserta eksternal kurang dari 6 | Tunda klaim lulus; rilis sebagai beta atau ulangi G1 | Pixel, pemilik |

---

## 9. Hal yang tidak dilakukan tanpa izin pemilik

- Mengumumkan tanggal rilis atau harga.
- Membuat akun atau kanal resmi.
- Mengirim press kit ke media atau kreator.
- Menghubungi peserta playtest eksternal.
- Menjanjikan fitur pasca-1.0.
- Memasang pelacak atau formulir yang mengumpulkan data pribadi.
