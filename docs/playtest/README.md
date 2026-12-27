# Playtest Senja 1.0: Instrumen Siap Pakai

**Pemilik:** Sari (Riset & Komunitas) · **Pelaksana lapangan:** Sari, dibantu Vera untuk pengecekan build dan bug
**Status:** **Instrumen siap. Belum dijalankan.** Tidak ada peserta manusia yang direkrut atau dihubungi.
**Basis:** `main@6795e03` untuk kit utama, `main@cb8b71e` untuk tambahan uji persepsi visual, `desain/04-balancing-dan-tabel-angka.md` bagian 11, `manajemen/rencana-induk-1.0.md` (BL-030, BL-031), `manajemen/log-keputusan.md` (KEP-S-011)

## Prasyarat sebelum sesi pertama

1. **Build lolos QA.** Pakai `main` hasil integrasi R1 dan R2 yang sudah lulus `npm run qa` tanpa bug Blocker atau Kritis. Catat commit hash yang diuji di setiap sesi.
2. **Perangkat tersedia.** Minimal satu laptop dan satu HP Android lanskap. Emulasi sentuh Chromium hanya untuk uji kering internal, bukan pengganti perangkat nyata.
3. **Izin pemilik untuk playtest eksternal (KEP-S-011).** Playtest internal 3 sampai 5 anggota non-penulis boleh disiapkan lebih dulu. Rekrutmen dan kontak ke pemain di luar tim **belum boleh** sebelum ada izin eksplisit pemilik.
4. **Tidak ada perbaikan kode di tengah sesi.** Kalau build berubah, sesi berikutnya mulai dari nol dan versi build dicatat.

## Dua putaran

| Putaran | Peserta | Tujuan | Ukuran lulus | Status |
|---|---|---|---|---|
| **Kering internal** | 3 sampai 5 anggota tim yang bukan penulis kode terkait (misal dari seni, suara, cerita, produksi) | Menemukan bug alur, istilah membingungkan, dan hambatan 5 menit pertama | Semua peserta bisa memancing, menyetor pesanan, berkebun, dan simpan-muat mandiri; tidak ada bug penghalang | Belum dijalankan |
| **Eksternal** | 6 sampai 8 pemain kasual 13+, di luar tim, setelah izin pemilik | Mengukur ambang desain dan menguji hipotesis riset | ≥80% menyelesaikan minimal 2 dari 3 pesanan Hari 1; ≥80% menilai "ingin lanjut main" ≥4/5; 0 kehilangan data saat muat ulang; median waktu nyata per tangkapan dicatat | Belum dijalankan dan belum diizinkan |

## Tambahan: uji persepsi visual (20 menit)

Untuk rombak visual dan karakter, ada protokol terpisah `08-uji-persepsi-visual.md`. Uji ini membandingkan enam pasang screenshot lama dan baru, menilai kesan modern, pixel, cozy, dan ingin main, lalu mengukur keterbacaan layar serta daya tarik pembuat karakter. Bisa dijalankan setelah build kandidat visual lolos build dan `check:ui`, tanpa menunggu sesi gameplay lengkap. Putaran internal 3 sampai 5 anggota non-seniman lebih dulu; putaran eksternal 6 sampai 8 pemain tetap butuh izin pemilik (KEP-S-011). Hasilnya hanya untuk klaim visual dan **tidak menggantikan** playtest gameplay 30 menit di atas.

## Isi paket

| Berkas | Untuk siapa | Isi |
|---|---|---|
| `00-panduan-moderator.md` | Moderator | Persiapan, naskah pembuka, aturan bantuan, alur 30 menit, penutup |
| `01-lembar-tugas.md` | Moderator dan peserta | Daftar tugas yang dibacakan atau ditunjukkan satu per satu |
| `02-lembar-observasi.md` | Moderator | Formulir satu peserta: status tugas, waktu, insiden, bug, kutipan |
| `03-kuesioner-pascasesi.md` | Peserta | Kuesioner 1 sampai 5 dan pertanyaan terbuka (5 menit) |
| `04-wawancara-singkat.md` | Moderator | Panduan wawancara 8 menit |
| `05-skoring-dan-kriteria-lulus.md` | Sari dan Pixel | Rumus, ambang lulus, aturan keputusan |
| `06-template-laporan.md` | Sari | Kerangka laporan hasil |
| `07-consent-dan-privasi.md` | Moderator dan peserta | Naskah izin, batas usia, anonimisasi, penyimpanan data |
| `08-uji-persepsi-visual.md` | Moderator, Sari, Pixel | Protokol 20 menit untuk menguji rombak visual dan karakter |
| `alat/hitung-skor.mjs` | Sari | Penghitung otomatis dari CSV ke ringkasan Markdown |
| `alat/hitung-persepsi-visual.mjs` | Sari | Penghitung ringkasan uji persepsi visual dan ambang V1 sampai V6 |
| `alat/template-persepsi-visual/` | Sari | Empat template CSV untuk uji persepsi visual |
| `contoh/` | Sari | Data sintetis untuk menguji `hitung-skor.mjs`, bukan hasil nyata |
| `contoh-visual/` | Sari | Data sintetis untuk menguji `hitung-persepsi-visual.mjs`, bukan hasil nyata |

## Alur singkat satu sesi (30 menit)

1. Menit 0 sampai 3: sapa, jelaskan tujuan, minta izin rekam, ingatkan "boleh berhenti kapan saja".
2. Menit 3 sampai 5: peserta mencoba sendiri tanpa diarahkan. Moderator diam dan mencatat.
3. Menit 5 sampai 25: peserta mengerjakan lembar tugas satu per satu. Moderator hanya membantu menurut aturan bantuan di `00`.
4. Menit 25 sampai 28: kuesioner pascasesi.
5. Menit 28 sampai 33: wawancara singkat, terima kasih, jelaskan cara data dipakai.

Untuk putaran internal, moderator boleh memendekkan wawancara, tetapi tugas inti dan pencatatan bug tetap sama.

## Data yang dikumpulkan per peserta

- `peserta.csv`: satu baris identitas kode dan perangkat.
- `tugas.csv`: satu baris per tugas (status dan waktu).
- `tangkap.csv`: satu baris per tangkapan yang diukur (durasi dari lempar sampai kartu tangkapan).
- `hari1.csv`: satu baris ringkasan Hari 1 (pesanan selesai, koin, data hilang atau tidak).
- `kuesioner.csv`: satu baris jawaban 1 sampai 5 dan rekomendasi 0 sampai 10.
- `gear.csv` (opsional): sesi ke berapa sebuah gear atau tahap Lembah tercapai.

Template kosong ada di `alat/template-kosong/`. Salin folder itu per gelombang, misal `data/2026-12-eksternal/`, lalu jalankan:

```bash
node docs/playtest/alat/hitung-skor.mjs docs/playtest/data/2026-12-eksternal
```

## Batas dan etika

- Peserta di bawah 18 tahun perlu izin orang tua atau wali. Detail di `07-consent-dan-privasi.md`.
- Jangan merekam layar atau suara tanpa izin. Nama asli tidak ditulis di berkas data; pakai kode peserta `E01`, `I01`.
- Jangan membocorkan isi percakapan antar peserta. Temuan ditulis sebagai pola dan kutipan anonim.
- Jangan menjanjikan fitur atau tanggal rilis saat menjawab pertanyaan peserta.
- Kalau peserta menemukan bug yang membuat sesi macet, catat sebagai Blocker, hentikan tugas terkait, lanjut ke tugas lain bila mungkin.

## Yang belum tersedia

- Hasil playtest. Folder ini hanya instrumen.
- Izin playtest eksternal dan perangkat fisik. Keduanya diminta lewat Pixel dan pemilik (KEP-S-011).
- Versi bahasa Inggris dari lembar tugas dan kuesioner; terjemahkan setelah bahasa build final stabil.
