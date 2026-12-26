# 07. Izin, Privasi, dan Batas Usia

**Berlaku untuk semua playtest internal dan eksternal. Dibaca moderator sebelum sesi.**
Ini bukan nasihat hukum; ini aturan kerja tim untuk menjaga peserta dan data.

---

## 1. Siapa yang boleh ikut

- **Internal:** anggota Studio Pixel yang bukan penulis modul yang sedang diuji, minimal 3 dan maksimal 5 orang.
- **Eksternal:** 6 sampai 8 pemain kasual usia 13 tahun ke atas, di luar tim, **setelah izin pemilik (KEP-S-011)**.
- **Usia di bawah 18 tahun:** wajib ada izin tertulis dari orang tua atau wali sebelum sesi. Tanpa izin wali, jangan jalankan sesi. Untuk peserta 13 sampai 17 tahun, orang tua atau wali boleh diminta mendampingi atau setidaknya memberi kontak yang bisa dihubungi.
- **Tidak boleh dipaksa:** teman, keluarga, atau siapa pun tidak boleh didaftarkan tanpa persetujuan mereka sendiri.
- **Tanpa hubungan kerja atau nilai:** peserta eksternal tidak boleh merasa nilai atau pekerjaannya bergantung pada jawaban mereka.

## 2. Naskah izin sebelum sesi (dibacakan)

> "Sebelum mulai, aku perlu izinmu tiga hal.
>
> Pertama, aku akan mencatat apa yang kamu lakukan dan tanyakan pendapatmu setelah sesi. Boleh?
>
> Kedua, aku ingin merekam layar dan suara percakapan kita. Rekaman hanya untuk tim inti, tidak diunggah ke internet, dan akan dihapus setelah laporan selesai atau paling lambat 90 hari setelah sesi. Kamu boleh minta tidak direkam. Boleh aku merekam?
>
> Ketiga, kutipan singkat darimu, tanpa nama, mungkin dipakai di laporan internal atau materi rilis. Boleh? Kalau tidak boleh, kamu tetap bisa ikut, dan kutipanmu hanya dipakai internal tanpa nama.
>
> Kamu boleh berhenti kapan saja, meminta bagian tertentu dihapus, atau minta datamu dihapus setelah sesi. Cukup bilang saja."

Catat jawaban peserta di `peserta.csv`:

- `izin_rekam`: `ya` atau `tidak`
- `izin_kutip_publik`: `ya` atau `tidak`
- `wali_izin`: `ya` / `tidak` / `tidak_perlu`

Peserta yang menolak satu izin tetap boleh ikut dengan batasan izin yang dipilih.

## 3. Apa yang boleh dan tidak boleh direkam

**Boleh (dengan izin):**
- Layar game atau rekaman layar perangkat.
- Suara peserta dan moderator selama sesi.
- Catatan tangan moderator.
- Tangkapan layar momen penting.

**Tidak boleh:**
- Wajah peserta tanpa izin terpisah yang jelas.
- Isi ponsel, riwayat browser, akun pribadi, atau percakapan lain di perangkat.
- Data pribadi: nama asli, alamat, nomor telepon, akun media sosial, email, nomor identitas, lokasi presisi.
- Rekaman peserta yang menolak izin.
- Mengunggah rekaman ke layanan publik atau grup yang lebih luas dari tim inti.

## 4. Cara menyimpan dan menamai berkas

- Gunakan kode peserta: `I01` sampai `I05` untuk internal, `E01` sampai `E08` untuk eksternal.
- Nama file: `E01-observasi.md`, `E01-tangkapan-layar-01.png`, `E01-rekaman.webm`. Jangan pakai nama asli.
- Folder data mentah: `senja-kerja/bukti/sari/playtest/<gelombang>/mentah/`. Hanya Sari dan Pixel yang perlu akses; kalau kerja sama dengan Vera, sebutkan di laporan.
- Folder berbagi dengan tim: `senja-kerja/bukti/sari/playtest/<gelombang>/ringkas/` hanya berisi data anonim dan laporan.
- Data pribadi tidak boleh masuk Git, tabel bersama, atau channel. Jangan pernah menempelkan nama asli atau kontak ke laporan.

## 5. Masa simpan dan penghapusan

- Rekaman mentah (layar dan suara) dihapus paling lambat 90 hari setelah laporan akhir, atau lebih cepat bila peserta meminta.
- Data CSV anonim dan laporan boleh disimpan sebagai arsip riset.
- Kalau peserta meminta datanya dihapus: catat permintaan, hapus rekaman dan baris datanya, lalu kabari Pixel. Jangan menunda.
- Kutipan publik hanya dari peserta yang `izin_kutip_publik = ya`, tanpa nama, tanpa detail yang bisa mengidentifikasi.

## 6. Kalau terjadi masalah

- Peserta terlihat tidak nyaman atau tertekan: hentikan tugas, tanya "mau lanjut atau berhenti dulu?", hormati keputusan.
- Data pribadi tidak sengaja terekam: hapus bagian itu segera dan catat kejadiannya.
- Ada bug berat atau data hilang: hentikan sesi terkait, lapor Pixel dan Vera, jangan minta peserta mengulang berkali-kali tanpa kebutuhan jelas.
- Ada keluhan atau keberatan: dengarkan, jangan berdebat, catat, dan sampaikan ke Pixel.

## 7. Ringkasan kewajiban moderator

- [ ] Naskah izin dibacakan sebelum mulai.
- [ ] Izin rekam dan izin kutip publik dicatat.
- [ ] Peserta di bawah 18 tahun punya izin wali tertulis.
- [ ] Tidak ada nama asli, kontak, atau wajah di catatan dan berkas.
- [ ] Rekaman disimpan di folder terbatas dan dihapus sesuai jadwal.
- [ ] Peserta tahu cara menghubungi tim untuk minta datanya dihapus.
