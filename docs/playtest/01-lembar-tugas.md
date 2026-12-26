# 01. Lembar Tugas Peserta

**Cara pakai moderator:** bacakan satu tugas per paragraf. Jangan membacakan tugas berikutnya sebelum peserta selesai, menyerah, atau 2 menit tanpa kemajuan. Teks dalam tanda kutip boleh dibacakan apa adanya. Jangan menyebut nama tombol kecuali tertulis di tugas.

**Catatan waktu:** tugas bertanda **[UKUR]** diukur dari akhir kalimat instruksi sampai kondisi selesai. Bila peserta gagal, hentikan setelah 2 menit atau setelah 2 tingkat bantuan.

**Kode tugas untuk `tugas.csv`:**

- `T1_tangkap_pertama`: menangkap ikan pertama tanpa bantuan mekanik.
- `T2_jual`: menjual hasil tangkapan sampai koin bertambah.
- `T3_pesanan_hari1`: menyetor minimal 2 dari 3 Pesanan Warga di Hari 1 (boleh digabung dengan tugas lain).
- `T4_kebun`: membeli bibit, menanam, menyiram minimal 1 petak.
- `T5_lore_npc`: membaca 1 catatan sejarah dan mengobrol dengan 1 warga.
- `T6_simpan_muat`: memuat ulang halaman dan memastikan progres tetap ada.
- `T7_mabar`: masuk room yang sama dengan pemain lain, melihat pemain lain, mengirim satu pesan chat. Hanya untuk sesi berteman atau sesi khusus room.
- `T8_alat`: mengganti umpan, drag, rod action, atau ukuran kail. Khusus pengamatan V2, bukan syarat lulus inti.

---

## Bagian A: mulai sendiri (5 menit pertama, tanpa instruksi tugas)

**Tugas A [tanpa UKUR]:**

> "Silakan mulai main seperti kalau kamu baru nemu game ini sendiri. Aku akan diam dan mencatat."

Catat: apakah peserta membuat karakter, berapa lama, apa yang pertama dicoba, dan apakah tampilan atau teks membingungkan. Jangan menjawab pertanyaan mekanik di bagian ini kecuali peserta bertanya tiga kali atau macet total.

Setelah 5 menit, lanjut ke Bagian B.

---

## Bagian B: tugas inti di perangkat utama

**Tugas 1: tangkapan pertama [UKUR: waktu sampai kartu tangkapan pertama] [STATUS: T1]**

> "Coba dapatkan satu ikan. Kalau ada yang membingungkan, bilang apa yang kamu pikirkan."

Catat juga:
- Berapa lama dari mulai sesi sampai kartu tangkapan pertama.
- Apakah peserta memahami beda gigitan dan tarikan.
- Apakah peserta memakai tombol tambahan (drag, rod action, kail) tanpa disuruh.
- Untuk 3 tangkapan pertama di Dermaga Tua dengan alat awal, ukur durasi dari kail dilempar sampai kartu tangkapan muncul. Isi `tangkap.csv`.

**Tugas 2: jual hasil tangkapan [UKUR: waktu sampai koin bertambah] [STATUS: T2]**

> "Sekarang coba jual hasil tangkapanmu supaya koinmu bertambah."

Jangan sebut lokasi peti atau tombol. Kalau peserta diam 30 detik, tanya netral: "Apa yang kamu lihat di layar?" Boleh memberi bantuan sesuai aturan.

**Tugas 3: pesanan warga [UKUR: waktu sampai pesanan pertama disetor] [STATUS: T3]**

> "Game ini punya permintaan warga harian. Coba lihat daftar permintaannya, lalu selesaikan minimal dua dari tiga permintaan hari ini kalau bisa."

Catat:
- Berapa banyak pesanan yang berhasil disetor **di Hari 1** (sebelum jam dunia berganti hari atau sebelum sesi berakhir).
- Apakah peserta memahami cara memenuhi dan menyetor pesanan.
- Apakah peserta memakai tombol `1`/`2`/`3` atau tombol sentuh.
- Isi `hari1.csv` bagian `pesanan_selesai` dan `pesanan_total`.

**Tugas 4: kebun [UKUR: waktu sampai 1 petak ditanam dan disiram] [STATUS: T4]**

> "Sekarang coba beli bibit, tanam di petak kebun, lalu siram."

Catat apakah peserta menemukan papan bibit dan petak tanpa bantuan. Kalau waktu memungkinkan, minta peserta menunggu sampai panen atau gunakan cara yang sudah disepakati Vera untuk mempercepat jam di sesi internal. Untuk sesi eksternal, jangan gunakan debug hook kecuali dijelaskan sebagai bagian pengujian.

**Tugas 5: dunia dan warga [tanpa batas ketat] [STATUS: T5]**

> "Coba baca satu catatan sejarah dan ngobrol dengan satu warga. Setelah itu ceritakan satu hal yang kamu ingat."

Catat apakah peserta menemukan penanda lore dan warga dengan mudah, apakah teks terbaca, dan apa yang peserta ingat.

**Tugas 6: simpan dan muat ulang [UKUR: waktu sampai halaman siap dipakai lagi] [STATUS: T6]**

> "Sekarang muat ulang halaman ini, lalu cek apakah koin, jurnal, kebun, dan progresmu masih ada."

Catat state sebelum dan sesudah muat ulang:
- koin,
- jumlah tangkapan dan jurnal,
- bibit atau hasil panen,
- isi keranjang,
- petak kebun,
- progres pesanan dan hadiah yang sudah diklaim.

Isi `hilang_data` = 1 bila ada satu saja state yang seharusnya tersimpan tetapi hilang atau berubah salah. Tulis apa yang hilang di catatan.

**Tugas 7 (opsional, khusus sesi mabar): satu room [UKUR: waktu sampai dua pemain saling melihat] [STATUS: T7]**

> "Sekarang coba ajak temanmu masuk ke room yang sama. Setelah kalian saling lihat, kirim satu pesan chat."

Catat:
- Cara peserta membagikan tautan atau kode room.
- Apakah kedua pemain melihat satu sama lain dan chat.
- Apakah jam dunia dan cuaca sama.
- Apakah petak kebun teman terlihat dan bisa disiram.
- Apa yang terjadi saat satu pemain keluar lalu masuk lagi.

**Tugas 8 (opsional, khusus pengamatan V2): alat [STATUS: T8]**

> "Coba ganti umpan, atur drag, ganti rod action, dan ganti ukuran kail. Ceritakan menurutmu apa bedanya."

Catat apakah peserta menemukan tombol `R`, `F`, `T`, `Y` atau versi sentuhnya, dan apakah perbedaan efeknya terbaca. Tugas ini bukan syarat lulus playtest inti.

---

## Bagian C: pertanyaan penutup lisan (sebelum kuesioner)

Tanyakan tiga hal ini dan catat jawabannya:

1. "Kalau kamu harus menjelaskan game ini ke temanmu dalam satu kalimat, kamu bilang apa?"
2. "Di menit pertama tadi, apa yang menurutmu paling membingungkan?"
3. "Ada momen yang bikin kamu senyum atau ingin lanjut? Momen apa?"

---

## Kalau peserta menemukan bug

Jangan panik dan jangan minta maaf berlebihan. Bilang:

> "Makasih, itu berguna banget. Boleh aku lihat sebentar?"

Catat langkah terakhir sebelum bug muncul, ambil tangkapan layar bila diizinkan, lalu lanjut ke tugas berikutnya bila memungkinkan. Jangan memperbaiki state diam-diam tanpa mencatat.
