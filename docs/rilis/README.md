# Kit Rilis Senja 1.0

**Pemilik:** Sari (Riset & Komunitas) · **Status:** Draf siap dipakai setelah fakta final diverifikasi. **Belum ada yang dipublikasikan.**
**Basis:** `main@6795e03` dan `main@cb8b71e` (27 Desember 2026), brief visual `docs/riset/tren-visual-pixel-2026-12.md`, dan rencana integrasi R1. Branch yang belum di-merge atau klaim visual yang belum diuji diberi tanda di `07-klaim-dan-verifikasi.md`.

## Prinsip

1. **Tidak ada unggahan, undangan, email, atau kontak ke luar tanpa izin pemilik.** Semua berkas di folder ini adalah bahan siap pakai, bukan izin publikasi.
2. **Satu fakta, satu sumber.** Setiap klaim di copy toko dan press kit dicocokkan dengan `main@6795e03` atau branch yang tercatat di `07-klaim-dan-verifikasi.md`.
3. **Jujur soal batas.** Fitur yang belum diuji di perangkat nyata atau belum di-merge tidak ditulis sebagai fakta rilis. Harga, tanggal rilis, kontak pers, dan rating konten diisi pemilik atau Pixel.
4. **Nada pemain:** hangat, santai, jelas, tanpa berlebihan. Tidak memakai em dash, tidak memakai kata "epik" atau "revolusioner".

## Isi folder

| Berkas | Isi | Status |
|---|---|---|
| `01-copy-toko.md` | Copy toko atau portal dalam bahasa Indonesia, draf Inggris, daftar fitur | Draf, menunggu verifikasi R1 |
| `02-press-kit.md` | Factsheet, sudut berita, daftar tangkapan layar, kerangka trailer, kredit, kontak | Kerangka siap diisi aset |
| `03-faq-pemain.md` | Pertanyaan dan jawaban pemain, termasuk batas yang harus jujur | Draf |
| `04-panduan-komunitas.md` | Aturan komunitas, alur moderasi, cara menanggapi laporan | Siap dipakai internal |
| `05-rencana-rilis-dan-komunikasi.md` | Gerbang rilis, rencana saluran, daftar cek hari H, rencana rollback | Rencana |
| `06-template-komunikasi.md` | Template pengumuman, devlog, patch notes, sosial media, laporan bug | Draf |
| `07-klaim-dan-verifikasi.md` | Buku besar klaim, status bukti, aset yang belum ada, daftar cek sebelum publikasi | Wajib dibaca Pixel |
| `08-kredit-dan-lisensi.md` | Kredit tim, lisensi kode, pernyataan aset orisinal | Draf, menunggu keputusan nama publik |
| `09-panduan-pemain-singkat.md` | Panduan satu halaman untuk pemain baru di desktop dan HP | Siap setelah kontrol final |

## Tiga hal yang wajib ditunggu sebelum publikasi

1. **Integrasi R1, QA R2, dan visual 1.0.** Branch fitur dan rombak visual harus masuk `main`, lolos QA, dan screenshot final diambil dari commit yang sama.
2. **Keputusan pemilik:** harga atau gratis, tanggal rilis, izin playtest eksternal, izin publikasi, nama kredit publik, kontak pers, dan kanal komunitas.
3. **Uji yang belum ada:** HP Android nyata, laptop low-end, Firefox/Safari, audio lewat speaker nyata, room lintas jaringan, 8 pemain bersamaan, dan uji persepsi visual (`docs/playtest/08-uji-persepsi-visual.md`).

## Langkah cek cepat

1. Baca `07-klaim-dan-verifikasi.md` bagian 1 dan 6.
2. Setelah R1 merge, perbarui status `[BRANCH]` yang sudah masuk dan perbaiki angka di copy.
3. Setelah R2 lulus, isi harga, tanggal, kontak, tautan, dan rating di berkas yang ditandai `[...]`.
4. Minta Pixel dan pemilik menyetujui teks final sebelum ada yang diposting.
