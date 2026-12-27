# 08. Uji Persepsi Visual

**Untuk:** Sari dan moderator, dibantu Pixel untuk menyiapkan tangkapan layar.
**Status:** Draf instrumen siap pakai, 27 Desember 2026. **Belum dijalankan.** Tidak ada peserta yang direkrut atau dihubungi.
**Basis:** `docs/riset/tren-visual-pixel-2026-12.md`, `main@cb8b71e`, dan kit playtest utama di folder ini.
**Kapan dipakai:** setelah ada build kandidat visual baru yang lolos `npm run build` dan `npm run check:ui`. Uji ini tidak menggantikan playtest gameplay 30 menit.

---

## 1. Tujuan

Mengetahui apakah rombak visual dan karakter membuat Senja terasa lebih baru, modern, dan menarik, **tanpa** menghilangkan rasa pixel, cozy, dan keterbacaan.

Uji ini menjawab enam pertanyaan:

| Kode | Pertanyaan | Ambang usulan awal |
|---|---|---|
| V1 | Apakah versi baru terlihat lebih baru dan menarik? | Minimal 70% pilihan paksa jatuh ke versi baru; median skor modern versi baru minimal 5,0 dan naik minimal 0,8 dari versi lama |
| V2 | Apakah versi baru tetap terasa pixel? | Median skor pixel versi baru minimal 6,0; maksimal 20% peserta memberi rata-rata 3 atau kurang |
| V3 | Apakah rasa cozy tidak hilang? | Median cozy versi baru minimal 5,0; rata-rata tidak turun lebih dari 0,2 dari versi lama |
| V4 | Apakah versi baru membuat ingin main? | Median ingin main versi baru minimal 5,0; rata-rata minimal sama dengan versi lama |
| V5 | Apakah layar baru mudah dibaca? | Minimal 80% peserta menyebut genre mancing atau santai; minimal 80% menemukan karakter pemain dalam 3 detik |
| V6 | Apakah karakter dan kustomisasi menjual? | Median pilihan karakter minimal 5,0; median ingin mengganti penampilan minimal 5,0 |

Semua ambang di atas adalah `[HIPOTESIS]` dan belum diuji ke pemain. Angka 1 sampai 7 yang dipakai di kuesioner berbeda dari skala 1 sampai 5 di playtest gameplay.

---

## 2. Siapa yang ikut

| Putaran | Peserta | Fungsi hasil | Syarat |
|---|---|---|---|
| Internal | 3 sampai 5 anggota tim yang bukan pelukis aset visual | Menemukan layar yang membingungkan, salah baca, atau terlalu ramai sebelum uji eksternal | Boleh dijadwalkan lebih dulu tanpa izin eksternal |
| Eksternal | 6 sampai 8 pemain kasual di luar tim | Menilai apakah arah visual lolos ke pemain sasaran | Wajib izin pemilik (KEP-S-011); ikuti `07-consent-dan-privasi.md` |

Satu orang hanya boleh ikut satu putaran. Jangan memakai anggota tim yang membuat aset visual sebagai peserta internal karena mereka sudah tahu maksud desainnya.

---

## 3. Materi uji: enam pasang layar

Siapkan 6 pasang screenshot 1280x720. Versi `lama` dan `baru` harus menampilkan adegan, waktu, dan kamera yang sama, tanpa nama berkas atau label versi di gambar.

| Kode layer | Layar | Versi lama | Versi baru | Yang diukur |
|---|---|---|---|---|
| `01-desa` | Kampung Danau atau Dermaga Tua saat pagi atau senja | Build beta sebelum overhaul, misal `main@5889432` | Build kandidat final | Kesan pertama, genre, menemukan karakter |
| `02-neon` | Dermaga Neon saat malam | Build beta sebelum overhaul | Build kandidat final | Apakah neon tetap terbaca dan tidak terlalu ramai |
| `03-rimbun` | Rimbun Cahaya atau Benteng Lama | Build beta sebelum overhaul | Build kandidat final | Apakah tiap wilayah punya rasa berbeda |
| `04-dialog` | Dialog warga dengan potret | Build beta sebelum overhaul | Build kandidat final | Wajah, potret, dan keterbacaan teks |
| `05-karakter` | Layar pembuat karakter | Build beta sebelum overhaul | Build kandidat final | Daya tarik wardrobe dan kustomisasi |
| `06-ui` | Jurnal, pesanan, atau peta | Build beta sebelum overhaul | Build kandidat final | Bahasa UI dan keterbacaan panel |

**Aturan pengambilan gambar:**

- Pakai build dan commit yang sama untuk keenam layar `baru`; catat commit hash di laporan.
- Screenshot `lama` boleh diambil dari bukti internal `senja-kerja/bukti/pixel-overhaul/before/` bila adegan dan waktunya cocok. Kalau tidak cocok, ambil ulang dari worktree bersih di `main@5889432` supaya perbandingan adil.
- Jangan memakai screenshot yang memuat bug yang sudah diketahui, pesan error, nama asli, atau data pribadi.
- Simpan berkas terpisah: `lama-01.png`, `baru-01.png`, dan seterusnya di folder yang hanya bisa diakses moderator.
- Untuk uji HP, siapkan satu pasang tambahan opsional di ukuran 844x390 bila build final sudah siap. Uji HP fisik tetap bagian dari QA Vera.

---

## 4. Alur satu sesi (20 menit)

| Menit | Tahap | Isi |
|---|---|---|
| 0 sampai 2 | Pembuka dan izin | Baca naskah izin di `07-consent-dan-privasi.md`. Tegaskan ini uji kesan tampilan, bukan ujian. Minta izin mencatat jawaban. |
| 2 sampai 5 | Kesan pertama | Tampilkan versi baru `01-desa` saja selama 5 detik. Tanya: "Menurut kamu ini game tentang apa?" dan "Sebutkan satu kata pertama yang muncul." Catat `paham_genre_1_0`. Lalu minta peserta menunjukkan karakter pemain dalam 3 detik. Catat `ketemu_karakter_1_0`. |
| 5 sampai 9 | Perbandingan berpasangan | Untuk setiap layer, tampilkan versi lama dan baru bersamaan selama 10 detik. Acak posisi kiri dan kanan tiap peserta. Tanya: "Mana yang terlihat lebih baru dan menarik?" Catat pilihan dan alasan singkat. |
| 9 sampai 13 | Penilaian | Tampilkan tiap versi satu per satu, lalu minta nilai 1 sampai 7 untuk modern, pixel, cozy, premium, dan ingin main. Jangan menyebut mana yang baru sebelum penilaian selesai. |
| 13 sampai 15 | Pembuat karakter | Tampilkan layar `05-karakter` versi baru. Minta peserta melihat pilihan yang ada dan (opsional) membuat satu karakter dalam 2 menit. Minta nilai pilihan kustomisasi dan keinginan mengganti penampilan. |
| 15 sampai 18 | Wawancara singkat | Tiga pertanyaan terbuka di bagian 6. Jangan berdebat atau menjelaskan fitur. |
| 18 sampai 20 | Penutup | Ucapkan terima kasih, jelaskan data dipakai anonim, ingatkan screenshot belum boleh dibagikan. |

Untuk putaran internal, tahap pembuat karakter boleh dipendekkan menjadi 1 menit.

---

## 5. Skala penilaian

Semua skala 1 sampai 7. Lingkari satu angka.

| Skala | 1 | 4 | 7 |
|---|---|---|---|
| Modern atau keren | Sangat kuno | Biasa saja | Sangat modern |
| Terasa pixel | Tidak terasa pixel | Campuran | Sangat terasa pixel |
| Cozy atau santai | Sangat tidak nyaman | Netral | Sangat hangat dan santai |
| Premium atau terawat | Terlihat murah | Cukup rapi | Sangat rapi dan mahal |
| Ingin main | Tidak ingin sama sekali | Mungkin | Sangat ingin |
| Pilihan kustomisasi | Sangat sedikit | Cukup | Sangat banyak dan menarik |
| Ingin ganti penampilan | Tidak sama sekali | Mungkin | Sangat ingin |

**Pertanyaan pilihan paksa per layer:**

> Ini versi A dan versi B dari layar yang sama. Mana yang terlihat lebih baru dan lebih menarik? (A / B / seri)

Moderator mencatat sisi kiri sebagai A atau B dan menerjemahkannya ke `baru` atau `lama` di CSV. Pakai daftar acak sederhana, misal untuk peserta ganjil versi baru di kiri, peserta genap di kanan. Untuk layar `05-karakter`, tetap tanyakan pilihan paksa, lalu nilai versi barunya saja bila waktu mepet.

---

## 6. Pertanyaan terbuka

Tanyakan persis seperti ini, tanpa menambah pujian atau petunjuk:

1. "Satu kata pertama yang muncul saat melihat tampilan baru ini apa?"
2. "Bagian mana yang paling terasa lama atau kurang rapi?"
3. "Kalau cuma boleh mengubah satu hal sebelum rilis, apa yang kamu ubah?"

Catat jawaban apa adanya di `kuesioner-visual.csv`. Jangan masukkan nama asli peserta.

---

## 7. Data yang dikumpulkan

Satu folder per putaran, misal `docs/playtest/data/2026-12-visual-internal/`. Template kosong ada di `alat/template-persepsi-visual/`. Data sintetis untuk uji alat ada di `contoh-visual/`, ditandai jelas sebagai **bukan data nyata**.

| Berkas | Kolom | Isi |
|---|---|---|
| `peserta.csv` | `peserta_id,gelombang,perangkat,valid,catatan` | Satu baris per peserta. `gelombang`: `internal` atau `eksternal`. `valid`: 1 atau 0 |
| `penilaian.csv` | `peserta_id,layer,versi,modern_1_7,pixel_1_7,cozy_1_7,premium_1_7,ingin_main_1_7` | Dua baris per layer per peserta (`lama` dan `baru`). Kosongkan layar yang tidak dinilai |
| `pilihan.csv` | `peserta_id,layer,pilihan,alasan` | Satu baris per layer. `pilihan`: `baru`, `lama`, atau `seri` |
| `kuesioner-visual.csv` | `peserta_id,paham_genre_1_0,ketemu_karakter_1_0,pilihan_kustom_1_7,ingin_ganti_1_7,kesan_pertama,bagian_paling_lama,satu_perubahan` | Satu baris per peserta. `paham_genre_1_0` dan `ketemu_karakter_1_0` bernilai 1 atau 0. Teks bebas boleh memakai koma asal dibungkus tanda kutip |

`paham_genre_1_0` diberi 1 kalau jawaban menyebut mancing, ikan, danau, santai, cozy, atau pixel. Selain itu 0. `ketemu_karakter_1_0` diberi 1 kalau peserta menunjuk karakter pemain dengan benar dalam 3 detik.

Perintah:

```bash
node docs/playtest/alat/hitung-persepsi-visual.mjs docs/playtest/data/2026-12-visual-internal
node docs/playtest/alat/hitung-persepsi-visual.mjs docs/playtest/data/2026-12-visual-eksternal --out laporan-visual.md
```

---

## 8. Aturan putusan

1. **Peserta valid** adalah peserta yang menyelesaikan minimal 5 dari 6 pilihan paksa dan mengisi semua skala penilaian untuk minimal 5 layer. Peserta yang gugur karena masalah teknis dicatat terpisah, bukan dihitung sebagai suara.
2. **Putaran internal** hanya menghasilkan petunjuk arah. Jangan menulis "lolos" untuk rilis berdasarkan data internal.
3. **Putaran eksternal** butuh minimal 6 peserta valid untuk putusan resmi. Kalau kurang dari 6, alat hanya memberi angka indikatif.
4. **Ambang** ada di bagian 1. Alat `hitung-persepsi-visual.mjs` menghitung status tiap ambang secara mekanis. Keputusan akhir tetap manusia: Sari, Pixel, dan pemilik membaca angka, alasan pilihan, dan jawaban terbuka.
5. **Penghenti keras:** kalau ada peserta yang tidak bisa menemukan karakter pemain, tidak bisa membaca teks di layar utama, atau merasa pusing karena efek visual, catat sebagai temuan keterbacaan atau aksesibilitas. Temuan itu wajib diperbaiki sebelum rilis, walaupun skor rata-rata bagus.
6. **Jangan mengklaim** "visual lebih modern", "lebih bagus", atau "hype" di materi publik sebelum putaran eksternal selesai dan lolos.
7. Setelah lulus, klaim visual masih harus lolos QA perangkat nyata dan pemeriksaan aksesibilitas Rupa.

---

## 9. Privasi dan batas

- Screenshot build kandidat bersifat rahasia sampai pemilik mengizinkan publikasi. Jangan mengirim ke pihak luar atau mengunggah ke layanan publik.
- Nama asli, nomor kontak, dan wajah peserta tidak ditulis di CSV. Pakai kode `I01`, `E01`, dan seterusnya.
- Jangan merekam layar atau suara tanpa izin. Ikuti `07-consent-dan-privasi.md`.
- Uji ini tidak mengukur gameplay, ekonomi, atau kenyamanan kontrol. Untuk itu pakai playtest utama `00` sampai `07`.
- Uji ini belum dijalankan. Folder `contoh-visual/` hanyalah data sintetis untuk memastikan alat berjalan.

---

## Serah terima

- **Tujuan:** mengukur apakah rombak visual terasa lebih baru dan menarik tanpa mengorbankan rasa pixel, cozy, dan keterbacaan.
- **Masukan:** brief `docs/riset/tren-visual-pixel-2026-12.md`, screenshot build lama dan baru, kit consent `07`.
- **Hasil:** protokol 20 menit, skala, instrumen CSV, alat `alat/hitung-persepsi-visual.mjs`, template kosong, dan data sintetis.
- **Catatan/batas:** belum ada peserta; ambang masih hipotesis; putusan resmi butuh minimal 6 peserta eksternal valid dan izin pemilik.
- **Langkah cek:** jalankan alat pada `docs/playtest/contoh-visual`; buka `alat/template-persepsi-visual/`; cocokkan enam layer dengan screenshot final sebelum sesi pertama.
