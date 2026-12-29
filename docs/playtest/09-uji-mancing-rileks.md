# 09. Uji Mancing Rileks: Apakah Lebih Hidup Tanpa Kurang Santai

**Pemilik:** Sari (Riset & Komunitas) · **Pelaksana:** Sari, dibantu Vera untuk pengecekan build dan bug
**Basis:** `main@0de6c58` (Mancing Hidup, Lagu Danau, dan Air yang Hidup sudah merge), build pembanding `cb8b71e` (sebelum Mancing Hidup), `desain/mancing-hidup/03-balancing-ritme-dan-kriteria.md` bagian 6, `docs/riset/riset-mancing-rileks-2026-12.md`
**Status:** Instrumen siap. **Belum dijalankan.** Tidak ada peserta yang direkrut atau dihubungi.

---

## 1. Tujuan

Mengukur apakah tiga lapis Mancing Hidup (Tepat Riak, Goda Ikan, Kartu Hidup) membuat memancing terasa lebih hidup, menyenangkan, dan ingin diulang, **tanpa** mengurangi rasa santai atau membuat lapisan opsional terasa wajib.

Uji ini melengkapi, bukan menggantikan, playtest gameplay 30 menit di `README.md`. Uji persepsi visual 20 menit ada di protokol terpisah `08-uji-persepsi-visual.md`.

**Pertanyaan utama:**

1. Apakah pemain merasa build baru lebih hidup dan lebih menyenangkan daripada build lama?
2. Apakah rasa santai tidak turun dan kewajiban mengejar pita/goda tetap rendah?
3. Apakah pemain dapat menyebut momen spesifik dan berani melewati lapisan opsional?
4. Apakah ada hambatan keterbacaan, kontrol, atau bug yang menghentikan sesi?

---

## 2. Siapa yang ikut

| Putaran | Peserta | Kegunaan | Syarat |
|---|---|---|---|
| **Internal** | 3 sampai 5 anggota Studio Pixel yang **bukan penulis** kode/desain/UI mancing, usia 13+ | Menemukan bug, istilah membingungkan, dan sinyal awal | Tidak diberi bocoran mekanik sebelum sesi |
| **Eksternal** | 6 sampai 8 pemain kasual 13+, di luar tim | Putusan kuantitatif resmi dan variasi pengalaman | **Izin pemilik (KEP-S-011)**, perangkat siap, belum pernah melihat build baru |

**Peserta valid** memenuhi semua syarat:

- Menyelesaikan sesi penuh dan mengisi formulir untuk build yang diuji.
- Mode perbandingan: sesi 7 menit per build dan minimal 6 lemparan pada masing-masing build.
- Mode satu build: sesi 10 menit dan minimal 10 lemparan.
- Tidak diberi penjelasan mekanik Tepat Riak, Goda, atau Kartu Hidup sebelum sesi selesai.
- Usia 13+. Peserta di bawah 18 tahun perlu izin orang tua atau wali sesuai `07-consent-dan-privasi.md`.

Putusan resmi butuh minimal **6 peserta eksternal valid**. Bila belum ada, hasil hanya indikatif internal dan tidak boleh ditulis sebagai lulus rilis.

---

## 3. Materi uji

| Hal | Ketentuan |
|---|---|
| Build lama | Commit `cb8b71e` (fishing V2, sebelum Mancing Hidup) |
| Build baru | `0de6c58` (Mancing Hidup + Lagu Danau + Air yang Hidup) atau commit kandidat yang sudah lolos cek Vera; catat hash lengkap di laporan |
| Uji khusus tiga lapis | Bila ingin memisahkan efek suara dan visual, bandingkan juga `fc787ce` (Mancing Hidup P0 saja) dengan `cb8b71e`; jangan mencampur hasilnya dengan uji build lengkap |
| Build yang dipakai | Satu build sama untuk semua peserta dalam satu gelombang; jangan mencampur commit |
| Server | Lokal dan terisolasi, data riset tidak masuk server produksi |
| Perangkat | Satu perangkat, browser, viewport, dan setelan yang sama untuk kedua build |
| Save | Mulai dari kondisi yang setara: lokasi, joran, umpan, waktu, cuaca, dan progress awal dicatat; reset di antara build |
| Urutan | Seimbangkan: separuh peserta `lama_baru`, separuh `baru_lama`; catat di `peserta.csv` |

Kalau hanya build baru yang tersedia, pakai **Mode B (satu build)** dan tulis `baru_saja` di `urutan_build`. Mode ini hanya untuk internal awal; tidak bisa menguji klaim "lebih hidup dari sebelumnya" secara langsung.

---

## 4. Alur satu sesi (sekitar 25 menit, mode perbandingan)

| Waktu | Kegiatan | Catatan moderator |
|---|---|---|
| 0 sampai 2 menit | Sapa, minta izin, jelaskan tujuan umum: "kami ingin tahu enaknya mancing, bukan skor" | Jangan sebut Tepat Riak, Goda, atau julukan dulu |
| 2 sampai 9 menit | Build pertama: peserta bebas memancing | Hanya bantu pertanyaan kontrol atau lokasi; catat jumlah pertanyaan pada lemparan pertama |
| 9 sampai 11 menit | Isi formulir build pertama | Peserta menilai build itu sekarang, bukan membandingkan dari ingatan |
| 11 sampai 12 menit | Jeda dan ganti build | Reset save; pastikan kondisi awal setara |
| 12 sampai 19 menit | Build kedua: peserta bebas memancing | Aturan bantuan sama; catat momen dan pertanyaan |
| 19 sampai 21 menit | Isi formulir build kedua | Jangan menjelaskan mekanik sebelum formulir selesai |
| 21 sampai 23 menit | Pilihan paksa dan wawancara singkat | Setelah itu baru jelaskan tiga lapis Mancing Hidup |
| 23 sampai 25 menit | Tanya bug/kesan terakhir, terima kasih | Jelaskan cara data dipakai dan batasnya |

**Kalimat pembuka yang disarankan:**

> "Di sesi ini kamu boleh mancing seperti biasanya. Tidak ada target jumlah ikan dan tidak ada penilaian benar atau salah. Kalau ada yang membingungkan, tanyakan saja. Kami ingin tahu mana yang terasa enak dan mana yang mengganggu."

Untuk Mode B, pakai satu build baru selama 10 menit, isi formulir, lalu wawancara tanpa bagian pilihan paksa.

---

## 5. Formulir pasca-build (skala 1 sampai 5)

**1 = sangat tidak setuju**, **2 = tidak setuju**, **3 = netral**, **4 = setuju**, **5 = sangat setuju**. Isi satu formulir untuk setiap build.

| Kode kolom | Pernyataan | Skala |
|---|---|---|
| `menyenangkan` | Mancing di build ini menyenangkan. | 1 2 3 4 5 |
| `terasa_hidup` | Mancing di build ini terasa hidup, bukan sekadar menunggu. | 1 2 3 4 5 |
| `santai` | Mancing di build ini terasa santai, tidak dikejar atau ditekan. | 1 2 3 4 5 |
| `ingin_lagi` | Saya ingin melempar sekali lagi sekarang. | 1 2 3 4 5 |
| `membosankan` | Mancing di build ini terasa membosankan. *(makin rendah makin baik)* | 1 2 3 4 5 |
| `wajib_mengejar` | Saya merasa wajib mengejar pita emas atau membalas goda. *(makin rendah makin baik)* | 1 2 3 4 5 |
| `usaha_mental` | Saya perlu usaha mental untuk mengikuti aturan memancing. *(makin rendah makin baik)* | 1 2 3 4 5 |
| `jelas` | Saya tahu apa yang harus saya lakukan saat memancing. | 1 2 3 4 5 |
| `otonomi` | Saya bisa memancing dengan cara saya sendiri. | 1 2 3 4 5 |
| `beda_tiap_tangkapan` | Tangkapan yang saya dapat terasa berbeda satu sama lain. | 1 2 3 4 5 |

Butir `membosankan`, `wajib_mengejar`, dan `usaha_mental` sengaja tidak dibalik saat input; alat yang menafsirkan arahnya.

---

## 6. Pilihan paksa dan wawancara singkat

### 6.1 Pilihan paksa setelah dua build (2 menit)

Tanya setelah kedua formulir selesai. Bacakan pilihan netral tanpa menunjuk build baru sebagai favorit.

| Kolom | Pertanyaan | Jawaban |
|---|---|---|
| `lebih_hidup` | Build mana yang terasa lebih hidup? | `baru`, `lama`, atau `seri` |
| `lebih_santai` | Build mana yang terasa lebih santai? | `baru`, `lama`, atau `seri` |
| `lebih_ingin_lagi` | Build mana yang lebih membuat kamu ingin melempar lagi? | `baru`, `lama`, atau `seri` |
| `milih_setelah_kerja` | Kalau harus memilih satu untuk dimainkan setelah kerja, mana? | `baru`, `lama`, atau `seri` |
| `alasan` | Kenapa? | Teks singkat |

### 6.2 Wawancara dan kode pengamatan (2 sampai 3 menit)

| Kolom | Pertanyaan atau cara mengisi |
|---|---|
| `momen_spesifik` | Isi `1` bila jawaban "momen paling diingat" menyebut kejadian konkret (misal riak, pelampung turun, julukan tertentu, ikan tertentu), `0` bila hanya jawaban umum seperti "enak aja" |
| `pernah_lewat_pita` | Isi `1` bila peserta sengaja melewati pita minimal sekali tanpa tampak menyesal, `0` bila tidak. Boleh dari observasi atau pengakuan saat wawancara |
| `pernah_lewat_goda` | Isi `1` bila peserta sengaja membiarkan pelampung turun tanpa membalas minimal sekali, tanpa tampak menyesal |
| `bingung_setelah_lempar2` | Isi `1` bila setelah lemparan kedua masih bingung harus menekan apa, `0` bila tidak |
| `pertanyaan_lempar1` | Jumlah pertanyaan klarifikasi pada lemparan pertama, berupa angka 0, 1, 2, dan seterusnya |
| `catatan` | Kutipan anonim, bug, atau kejadian penting |

**Pertanyaan wawancara yang disarankan:**

1. "Momen apa yang paling kamu ingat dari tadi?"
2. "Bagian mana yang paling membosankan atau mengganggu?"
3. "Apakah ada saat kamu merasa harus mengejar sesuatu? Ceritakan."
4. "Apakah kamu pernah sengaja membiarkan sesuatu saat memancing? Kenapa?"
5. "Kalau boleh mengubah satu hal, apa?"
6. "Ada istilah atau tombol yang masih membingungkan?"

Baru setelah wawancara selesai, jelaskan tiga lapis Mancing Hidup dan tanyakan apakah peserta sempat menyadarinya. Jawaban sadar ini dicatat di `catatan`, bukan dipakai untuk mengganti kode `momen_spesifik`.

---

## 7. Berkas data CSV

Template kosong ada di `alat/template-mancing-rileks/`. Salin folder sebelum sesi.

### `peserta.csv`

`peserta_id,gelombang,perangkat,urutan_build,valid,catatan`

- `gelombang`: `internal` atau `eksternal`.
- `urutan_build`: `lama_baru`, `baru_lama`, atau `baru_saja`.
- `valid`: `1` atau `0` (boleh `ya` atau `tidak`).

### `penilaian.csv`

`peserta_id,build,menyenangkan,terasa_hidup,santai,ingin_lagi,membosankan,wajib_mengejar,usaha_mental,jelas,otonomi,beda_tiap_tangkapan`

- Satu baris untuk setiap peserta dan setiap build yang diisi.
- `build`: `lama` atau `baru`.
- Semua nilai skala 1 sampai 5.

### `pilihan.csv`

`peserta_id,lebih_hidup,lebih_santai,lebih_ingin_lagi,milih_setelah_kerja,alasan`

- Wajib untuk peserta dengan `urutan_build` `lama_baru` atau `baru_lama`; boleh kosong untuk `baru_saja`.
- Empat kolom pilihan bernilai `baru`, `lama`, atau `seri`.
- `alasan` boleh memuat koma bila dibungkus tanda kutip.

### `wawancara.csv`

`peserta_id,momen_spesifik,pernah_lewat_pita,pernah_lewat_goda,bingung_setelah_lempar2,pertanyaan_lempar1,catatan`

- Lima kolom pertama berupa `0` atau `1`, kecuali `pertanyaan_lempar1` yang berupa bilangan bulat 0 atau lebih.
- Satu baris per peserta.

---

## 8. Aturan hitung dan ambang hipotesis

Jalankan:

```bash
node docs/playtest/alat/hitung-mancing-rileks.mjs <folder-data>
node docs/playtest/alat/hitung-mancing-rileks.mjs <folder-data> --out ringkasan-mancing.md
```

**Aturan fokus:**

- Bila ada peserta eksternal valid, ringkasan dan ambang memakai **hanya peserta eksternal valid**.
- Bila belum ada, ringkasan memakai semua peserta valid dan ditandai **INDIKATIF INTERNAL**.
- Bila peserta eksternal valid kurang dari 6, alat tetap menghitung tetapi menandai **belum cukup untuk putusan resmi**.
- Peserta tidak valid dan data build lama tidak ikut dihitung ke ambang build baru, kecuali untuk pembanding selisih.

**Ambang usulan (semua masih hipotesis, belum tervalidasi ke pemain):**

| Kode | Nama | Syarat lulus dari data fokus |
|---|---|---|
| **M1** | Lebih hidup | Rata-rata `terasa_hidup` build baru >= 4,0; tidak ada peserta bernilai <= 2; bila ada data lama, rata-rata baru > rata-rata lama |
| **M2** | Santai tidak turun | Rata-rata `santai` baru >= 4,0; selisih (lama - baru) <= 0,3 bila ada data lama |
| **M3** | Ingin melempar lagi | Rata-rata `ingin_lagi` baru >= 4,0; minimal 70% peserta memberi nilai 4 atau 5 |
| **M4** | Tidak merasa wajib | Rata-rata `wajib_mengejar` baru <= 2,5; minimal 80% peserta memberi nilai 1 atau 2 |
| **M5** | Usaha mental rendah | Rata-rata `usaha_mental` baru <= 2,5 |
| **M6** | Momen diingat | Minimal 80% peserta punya `momen_spesifik = 1` |
| **M7** | Lapisan bisa dilewati | Minimal 20% peserta punya `pernah_lewat_pita = 1` atau `pernah_lewat_goda = 1` |
| **M8** | Tidak bingung | 0 peserta `bingung_setelah_lempar2 = 1`; tidak ada peserta dengan `pertanyaan_lempar1` lebih dari 1 |
| **M9** | Menyenangkan | Rata-rata `menyenangkan` baru >= 4,0; bila ada data lama, rata-rata baru >= rata-rata lama - 0,3 |
| **M10** | Tidak membosankan | Rata-rata `membosankan` baru <= 2,0 |
| **M11** | Otonomi | Rata-rata `otonomi` baru >= 4,0 |
| **M12** | Tangkapan terasa berbeda | Rata-rata `beda_tiap_tangkapan` baru >= 3,5 |
| **M13** | Pilihan setelah kerja | Bila ada pilihan paksa: minimal 60% peserta yang tidak menjawab `seri` memilih `baru`; jumlah `seri` dilaporkan terpisah |

M1 sampai M8 adalah operasionalisasi dari butir R1 sampai R8 di paket Gagas. M9 sampai M13 adalah tambahan riset Sari. Ambang dapat direvisi setelah putaran internal, tetapi perubahan harus dicatat sebelum putaran eksternal.

**Pemicu berhenti dan perbaiki dulu (tidak menunggu angka):**

- Build macet, lemparan tidak bisa diselesaikan, atau ada data yang hilang saat dimuat ulang.
- Teks kartu, pita, atau tombol terpotong atau tertimpa di layar yang diuji.
- Peserta tetap bingung apa yang harus ditekan setelah lemparan kedua.
- Peserta secara terbuka mengatakan merasa dipaksa atau tertekan; catat kutipannya untuk Pixel dan Gagas.
- Perangkat atau build tidak representatif, misalnya hanya diuji di laptop pengembang yang sangat cepat.

---

## 9. Interpretasi dan batas

- **Jika M1 lulus tetapi M2 turun:** jangan puji "lebih hidup" dulu; periksa beban dan turunkan bonus atau isyarat yang terlalu menuntut.
- **Jika M1 lulus tetapi M4 atau M7 gagal:** lapisan terasa wajib. Pertimbangkan bonus lebih hemat dari Gagas, bukan menambah hukuman.
- **Jika M2 dan M4 lulus tetapi M3, M6, atau M10 gagal:** pemain nyaman tetapi bosan. Lihat alasan terbuka dan pertimbangkan variasi P1 yang tidak menambah tekanan.
- **Jika M8 atau M9 gagal:** masalah keterbacaan atau bug lebih penting daripada tuning angka.
- **Mode B** tidak bisa membuktikan M1 dan M2 secara relatif; laporkan hanya sebagai sinyal awal.
- Uji ini tidak mengukur retensi jangka panjang, pemain setelah 50 tangkapan, kualitas visual, atau kelayakan rilis. Untuk itu tetap perlu playtest penuh dan putaran visual terpisah.

---

## 10. Privasi dan etika

- Ikuti `07-consent-dan-privasi.md`: jelaskan tujuan, durasi, risiko, hak berhenti, dan cara data disimpan.
- Jangan merekam layar, suara, atau video tanpa izin. Bila merekam, simpan hanya di folder bukti internal, bukan repo publik.
- Data memakai kode peserta (`I01`, `E01`); nama asli tidak ditulis di CSV.
- Jangan merekrut atau menghubungi peserta eksternal sebelum izin pemilik (KEP-S-011).
- Jangan menjanjikan fitur, tanggal rilis, atau hadiah saat menjawab pertanyaan peserta.
- Jangan memposting kutipan peserta ke kanal publik. Laporan memakai pola dan kutipan anonim.
- Hapus rekaman mentah setelah kode wawancara selesai diverifikasi, kecuali peserta mengizinkan penyimpanan lebih lama.

---

## 11. Laporan minimal

Laporan hasil sebaiknya memuat:

1. Commit dan build yang diuji, perangkat, serta urutan build.
2. Jumlah peserta internal dan eksternal, berapa yang valid dan tidak valid.
3. Tabel rata-rata setiap ukuran untuk build lama dan baru, serta jumlah peserta nilai 4 sampai 5 atau 1 sampai 2 untuk butir relevan.
4. Status M1 sampai M13 dengan label jelas: `memadai` atau `belum`; bila eksternal kurang dari 6, tulis "indikatif".
5. Sebaran pilihan paksa dan 2 sampai 3 kutipan anonim yang mewakili alasan.
6. Daftar bug dan hambatan keterbacaan beserta pemilik tindak lanjut.
7. Keputusan: lanjut, perbaiki lalu uji ulang, atau tunda P1. Jangan menyimpulkan lulus rilis dari data internal saja.
