# 00. Panduan Moderator

**Untuk:** Sari (utama), Vera atau moderator pengganti yang sudah membaca seluruh paket.
**Durasi sesi:** 30 sampai 35 menit.
**Prinsip:** moderator mengamati, bukan mengajar. Tugas kita menemukan di mana game gagal menjelaskan dirinya sendiri.

---

## 1. Daftar cek sebelum sesi (H-1 dan hari H)

**H-1:**

- [ ] Pastikan build final sudah lolos QA dan catat commit hash.
- [ ] Siapkan laptop (Chromium terbaru) dan HP Android lanskap dengan layar bersih. Isi baterai, matikan notifikasi.
- [ ] Uji tautan build dan tautan room dari dua jaringan berbeda.
- [ ] Siapkan formulir kertas atau salinan digital `02-lembar-observasi.md`, `03-kuesioner-pascasesi.md`, stopwatch, dan alat perekam bila izin peserta diberikan.
- [ ] Siapkan build cadangan atau server lokal tanpa Supabase produksi (`SENJA_DISABLE_PERSISTENCE=1`, port sendiri) untuk sesi internal.
- [ ] Baca ulang `07-consent-dan-privasi.md`.

**Hari H, 5 menit sebelum mulai:**

- [ ] Bersihkan `localStorage` browser atau pakai profil browser baru, kecuali untuk tugas simpan-muat.
- [ ] Buka halaman di layar penuh, skala 100%, bahasa perangkat Indonesia.
- [ ] Pastikan tidak ada akun room yang masih menempel dari sesi sebelumnya.
- [ ] Letakkan ponsel perekam sedemikian rupa supaya peserta tidak merasa diawasi berlebihan. Ingatkan bahwa yang direkam adalah layar dan suara, bukan wajah, bila itu yang disepakati.
- [ ] Ucapan pembuka dibacakan apa adanya, jangan ditambah penjelasan mekanik.

**Kalau peserta terlambat atau gugur:** catat di log sesi. Jangan menukar peserta dengan anggota tim untuk memenuhi target eksternal.

---

## 2. Naskah pembuka (2 sampai 3 menit)

Bacakan dengan santai:

> "Terima kasih sudah mau bantu. Hari ini aku minta kamu coba main game bernama Senja selama sekitar 20 menit. Yang aku nilai bukan kemampuanmu main game, tapi apakah game ini gampang dipahami. Jadi kalau ada yang bikin bingung atau kesel, itu justru temuan berguna.
>
> Kamu boleh berhenti kapan saja tanpa alasan. Aku akan mencatat dan merekam layar serta suaramu kalau kamu setuju. Data dipakai internal untuk memperbaiki game, namamu tidak ditulis, hanya kode peserta. Boleh aku mulai merekam?"
>
> *Tunggu jawaban. Kalau tidak setuju, jangan merekam.*
>
> "Nanti aku akan membacakan beberapa tugas satu per satu. Selama kamu mengerjakan, tolong pikirkan dengan suara keras: apa yang kamu lihat, apa yang kamu harapkan, apa yang bikin bingung. Aku akan lebih banyak diam. Kalau kamu stuck lebih dari dua menit, aku boleh membantu, tapi setiap bantuan aku catat.
>
> Sebelum mulai: apakah kamu sering main game? Kalau iya, biasanya main apa dan di perangkat apa?"

Catat jawaban terakhir di kolom profil peserta (bukan nama).

---

## 3. Aturan bantuan

| Situasi | Yang boleh dilakukan moderator | Yang tidak boleh |
|---|---|---|
| Peserta diam dan menggerakkan kursor atau jari | Diam, catat. Beri waktu minimal 20 detik | Menyebut tombol atau lokasi |
| Peserta bertanya "ini harus ngapain?" | Jawab: "Coba lihat dulu di layar, menurutmu apa yang bisa dilakukan?" | Menjelaskan langkah |
| Peserta macet 60 detik tanpa kemajuan dan sudah mencoba | Bantuan verbal level 1: mengarahkan perhatian ("coba lihat sudut kiri bawah") | Menyebut tombol persis |
| Masih macet 60 detik berikutnya | Bantuan verbal level 2: menyebut fungsi tanpa langkah ("ada tombol bantuan") | Mengambil alih perangkat |
| Masih macet setelah 2 menit total | Bantuan langsung: tunjukkan tombol atau langkah | Melanjutkan tanpa mencatat |
| Peserta menemukan bug atau layar macet | Catat sebagai insiden, minta izin mengambil alih sebentar untuk memulihkan state, lalu lanjut | Menyembunyikan bug dari catatan |
| Peserta bertanya soal rilis, harga, fitur masa depan | "Belum diputuskan, aku catat pertanyaannya" | Menjanjikan tanggal atau fitur |

Setiap bantuan wajib dicatat di lembar observasi dengan tingkatnya: `mandiri`, `bantuan_verbal` (level 1 atau 2), `bantuan_fisik` (moderator mengambil alih), atau `gagal`.

**Bantuan tidak dihitung sukses mandiri.** Sukses total = mandiri + bantuan, tetapi target "tanpa bantuan" dihitung terpisah.

---

## 4. Alur sesi

### Bagian A: 5 menit pertama tanpa arahan (menit 3 sampai 8)

- Buka halaman beranda atau build. Jangan tunjukkan tombol apa pun.
- Minta peserta: "Silakan mulai main seperti kalau kamu nemu game ini sendiri."
- Catat: berapa lama sampai karakter jadi, apa yang pertama dilihat, apakah peserta membaca teks, apakah peserta langsung menekan tombol yang benar.
- Jangan membacakan lembar tugas sebelum bagian ini selesai.

### Bagian B: tugas berpemandu (menit 8 sampai 25)

- Bacakan tugas dari `01-lembar-tugas.md` satu per satu. Jangan membacakan tugas berikutnya sebelum peserta selesai atau menyerah.
- Untuk tugas bertanda **wajib ukur waktu**, nyalakan stopwatch saat instruksi selesai dibacakan dan hentikan saat kondisi selesai.
- Untuk **waktu tangkapan**, mulai stopwatch saat kail meninggalkan tangan (lemparan dimulai) dan hentikan saat kartu tangkapan muncul. Ukur minimal 3 tangkapan pertama di Dermaga Tua dengan alat awal.
- Jangan menyela dengan pertanyaan "kenapa" saat peserta sedang fokus. Simpan untuk wawancara.
- Kalau waktu habis sebelum semua tugas selesai, catat tugas yang belum dicoba sebagai `tidak_dicoba`, bukan gagal.

### Bagian C: kuesioner (menit 25 sampai 28)

- Berikan `03-kuesioner-pascasesi.md` dalam bentuk kertas atau formulir digital.
- Peserta mengisi sendiri. Moderator tidak menjelaskan item, kecuali peserta bertanya arti kata.

### Bagian D: wawancara singkat (menit 28 sampai 33)

- Ikuti `04-wawancara-singkat.md`. Maksimal 8 menit.
- Rekam bila diizinkan, kalau tidak catat poin kata kunci.

### Penutup

> "Itu semua. Terima kasih banyak, temuanmu sangat membantu. Ada yang mau kamu tanyakan tentang game atau proses ini?"

Catat pertanyaan peserta. Jelaskan bahwa data akan dianonimkan dan tidak dibagikan di luar tim.

---

## 5. Uji khusus perangkat (putaran eksternal)

- **Rotasi platform:** setiap peserta mengerjakan tugas inti di satu perangkat utama. Atur jadwal supaya setengah peserta memakai HP lebih dulu dan setengah memakai laptop, kalau perangkat cukup.
- **HP lanskap:** kunci rotasi otomatis, ukuran 844x390 dan 667x375 (atau ukuran nyata perangkat). Catat merek, tipe, versi Android, dan browser.
- **Laptop low-end:** catat prosesor, RAM, dan apakah memakai GPU terintegrasi. Jangan mengukur FPS dengan alat hanya di renderer software; cukup catat keluhan kelancaran dan pakai pengukuran Vera bila ada.
- **Room:** untuk tugas mabar, dibutuhkan dua peserta atau satu asisten. Jangan hitung sesi solo sebagai uji room.
- **Safari/Firefox:** kalau ada peserta memakai browser itu, catat. Jangan klaim kompatibilitas sebelum smoke resmi dilakukan.

---

## 6. Jaga kualitas data

- **Jangan menggiring.** Hindari "kan tombolnya ada di kanan", "coba tekan E". Pakai pertanyaan netral.
- **Jangan menyimpulkan di tengah sesi.** Tulis apa yang terjadi, bukan "peserta bodoh" atau "UX jelek". Contoh baik: "Peserta menekan E tiga kali di depan peti, layar tidak berubah, lalu berhenti dan bertanya."
- **Catat waktu dan urutan.** Tulis menit ke berapa sejak sesi dimulai untuk setiap insiden penting.
- **Pisahkan bug dari opini.** Bug punya langkah reproduksi; opini punya kutipan.
- **Anonimkan.** Hapus nama asli, nomor telepon, akun, atau data pribadi dari catatan terakhir.
- **Simpan file mentah** di folder data dan jangan disunting setelah sesi selesai; koreksi ditambahkan sebagai catatan terpisah.

---

## 7. Tingkat keparahan bug

| Tingkat | Definisi | Contoh | Tindak lanjut |
|---|---|---|---|
| **Blocker** | Tidak bisa lanjut main atau data hilang | Boot macet, room tidak bisa masuk, reload menghapus jurnal | Hentikan sesi terkait, lapor Pixel segera |
| **Kritis** | Fitur inti gagal atau hasil salah | Pesanan tidak bisa disetor, tangkapan tidak masuk keranjang, simpan tidak memuat | Lapor di hari yang sama |
| **Mayor** | Fitur inti berhasil tetapi menghambat atau membingungkan | Tombol tidak merespons di area kecil, teks terpotong, urutan tutorial membingungkan | Masuk daftar perbaikan |
| **Minor** | Gangguan kecil, ada jalan lain | Animasi aneh, tooltip kurang | Dicatat |
| **Kosmetik** | Tampilan saja | Salah ketik, pixel tersesat | Dicatat |

Untuk playtest, bedakan juga **bug** (perilaku salah) dari **hambatan pemahaman** (game benar, pemain tidak paham). Keduanya bernilai, tetapi tindak lanjutnya beda: bug ke pemilik modul, hambatan pemahaman ke Rupa/Tinta.

---

## 8. Setelah sesi (di hari yang sama)

- [ ] Salin catatan dan rekaman ke folder data dengan nama kode peserta.
- [ ] Isi `tugas.csv`, `tangkap.csv`, `hari1.csv`, `kuesioner.csv`, dan `gear.csv` (bila ada).
- [ ] Hapus nama asli dan data pribadi dari file yang akan dibagikan.
- [ ] Tulis 3 temuan paling mengejutkan untuk catatan harian.
- [ ] Kalau ada bug Blocker atau Kritis, kirim ke Pixel dan Vera dengan langkah reproduksi dan build hash.
- [ ] Ucapkan terima kasih ke peserta bila ada kanal yang disetujui.
