# 06. Template Komunikasi

**Status:** Semua teks di bawah adalah **draf yang belum diposting**. Isi `[...]` dan minta Pixel serta pemilik menyetujui sebelum mengunggah atau mengirim.
**Aturan:** jangan menghapus penanda bukti; jangan menambah klaim yang tidak ada di `07-klaim-dan-verifikasi.md`; tanpa em dash.

---

## 1. Pengumuman rilis 1.0 (halaman resmi atau blog)

**Judul:** Senja 1.0 sekarang bisa dimainkan di browser

**Paragraf pembuka:**

> Hari ini Senja 1.0 resmi dibuka. [Deskripsi singkat: game mancing pixel santai yang langsung dimainkan di browser, tanpa unduh.] Buka tautannya di [URL], pilih nama dan tampilanmu, lalu mulailah dari Dermaga Tua.

**Isi:**

> Senja dibuat untuk sesi 20 menit yang tidak menuntut. Satu hari di game berjalan sekitar 20 menit, dengan tiga permintaan warga, kebun bersama, dan catatan sejarah yang bisa dibaca sambil lalu.
>
> Di 1.0 ada [80 ikan + 6 barang temuan, 6 grade], [4 area utama dan 2 kampung], [10 perairan setelah merge], [28 catatan sejarah setelah merge], dan [23 warga]. Kamu bisa main sendiri atau membagikan tautan room ke teman untuk main bareng sampai [8] pemain.
>
> Semua aset visual dan audio dibuat orisinal untuk Senja. Terima kasih untuk [nama kontributor/tim] yang sudah membantu menguji.

**Penutup:**

> Ada pertanyaan? Lihat [FAQ] atau [kanal laporan bug]. Selamat memancing, dan jangan lupa pulang sebelum dingin.

**Catatan editor:** sesuaikan angka dengan status merge final. Hapus "10 perairan" dan "28 catatan" bila branch belum merge.

---

## 2. Pitch singkat ke media atau kreator (email/pesan)

**Subjek:** `[Liputan] Senja, game mancing pixel santai buatan Studio Pixel yang langsung main di browser`

> Halo [Nama],
>
> Saya [Nama] dari Studio Pixel. Kami baru merilis [atau membuka beta] **Senja**, game mancing pixel santai berbahasa Indonesia yang bisa dimainkan langsung di browser, di laptop maupun HP lanskap.
>
> Yang membuat Senja berbeda:
> - Mancing jadi menu utama, bukan aktivitas sampingan: ada gigitan, tarikan, drag, gerakan joran, ukuran kail, umpan, arus, dan cuaca.
> - Satu danau punya empat suasana: desa pastoral, Benteng Lama, Dermaga Neon, dan Rimbun Cahaya.
> - Bisa solo atau satu room sampai 8 pemain lewat tautan, dengan kebun bersama dan pesanan warga.
> - Semua sprite dan musik dibuat orisinal lewat kode, tanpa aset berhak cipta pihak ketiga.
>
> Bisa dicoba di sini: [URL]. Press kit dengan tangkapan layar, factsheet, dan informasi tim ada di [tautan press kit].
>
> Kalau tertarik, saya bisa mengatur wawancara singkat atau mengirim informasi tambahan. Terima kasih sudah mempertimbangkan.
>
> [Nama], [jabatan], Studio Pixel, [kontak yang disetujui]

**Jangan kirim** sebelum pemilik menyetujui daftar kontak, isi press kit, dan tautan main.

---

## 3. Catatan rilis / patch notes

### 3.1 Format untuk rilis 1.0

```markdown
# Senja 1.0: [Nama rilis bila ada]

**Tanggal:** [tanggal] · **Versi:** 1.0.0 · **Commit:** [hash]

## Sorotan

- [Satu sampai tiga kalimat tentang hal terbesar di rilis ini, jujur dan tanpa berlebihan.]

## Yang baru

- **[Fitur atau konten]** - [penjelasan satu baris]. ([pemilik/commit bila perlu])

## Yang berubah

- **[Perubahan]** - [alasan singkat].

## Yang diperbaiki

- **[Bug]** - [gejala yang sebelumnya dialami pemain]. ([ID bila ada])

## Yang perlu kamu tahu

- [Batas simpan room atau perangkat.]
- [Perubahan yang memengaruhi save lama dan cara kerjanya.]

## Terima kasih

- [Nama kontributor, penguji, pelapor bug, dengan izin.]

**Cara cek:** [langkah singkat untuk memastikan versi baru.]
```

### 3.2 Contoh entri untuk rilis 1.0 (draf)

> **Yang baru**
> - **Pemulihan Lembah** - Empat tahap pemulihan bersama di room, dari Lapak Ramai sampai Lembah Pulih.
> - **Malam Lampion** - Festival di hari ke-7 tiap musim.
> - **Cerita warga diperluas** - Total 28 catatan sejarah dan 23 warga dengan suara khas.
>
> **Yang diperbaiki**
> - Memuat ulang halaman saat [kondisi] tidak lagi menghapus [state].
> - Menutup bug [BUG-003] yang membuat alat awal cepat patah di Dermaga Tua.
> - Panel dan tombol HP diperbesar agar lebih nyaman disentuh.

**Catatan editor:** hanya masukkan butir yang benar-benar ada di build final dan sudah diuji Vera.

---

## 4. Devlog singkat (pasca-rilis)

```markdown
# Devlog: [judul]

**Tanggal:** [tanggal] · **Versi terkait:** [versi]

[Pembuka 1 sampai 2 kalimat: apa yang dikerjakan dan kenapa.]

## Apa yang berubah

- [Perubahan]
- [Perubahan]

## Apa yang kami pelajari

[1 sampai 3 kalimat tentang temuan dari QA, playtest, atau laporan pemain. Jangan memakai data pribadi.]

## Apa berikutnya

[Rencana dekat yang sudah pasti, atau "belum ada jadwal, kami kabari lewat kanal resmi".]

[Pertanyaan atau laporan bug ke [kanal].]
```

Ide judul devlog: "Apa yang kami pelajari dari 6 pemain pertama", "Kenapa warga Senja tidak punya naskah tetap", "Dari 24 ke 28 catatan: menulis misteri tanpa menutupnya".

---

## 5. Konten media sosial

Semua caption di bawah ini draf. Sesuaikan gambar atau video dengan berkas final.

### 5.1 X atau Bluesky

> **A:** Senja 1.0 sudah bisa dimainkan di browser. Mancing santai, satu danau empat rasa, bisa sendiri atau berbarengan di satu room. Tanpa unduh. Coba di [URL].
>
> **B:** 20 menit cukup untuk satu hari di Senja. Tiga pesanan warga, satu kebun bersama, dan satu ikan yang belum pernah kamu lihat. Main di [URL].
>
> **C:** Dari 24 ke 28 catatan sejarah. Semua tersebar di satu danau, sebagian saling bertentangan. Kamu percaya yang mana? [URL]

### 5.2 Instagram

> **Caption A:** Sore di Senja. Kail, riak air, dan tidak ada yang buru-buru. Game mancing pixel santai di browser, bisa sendiri atau bareng teman. Tautan di bio.
>
> **Caption B:** Empat suasana dalam satu danau. Kamu paling sering di desa, benteng, dermaga neon, atau rimbun? Tulis di komentar.

### 5.3 TikTok atau Reels (teks di layar)

> **Klip 15 detik, suara asli dari game:**
> - Detik 0 sampai 2: "Tidak perlu unduh."
> - Detik 2 sampai 7: rekaman lempar dan tarik ikan.
> - Detik 7 sampai 11: potongan 4 wilayah.
> - Detik 11 sampai 15: "Mancing santai di browser. Senja."
>
> **Caption:** Mancing 20 menit dulu, yuk. Tautan di bio.

### 5.4 Discord atau WhatsApp komunitas

> **A:** Halo semua. Senja 1.0 sudah buka di [URL]. Kalau mau main bareng, buka tautan, salin tautan room yang ada setelah `#`, lalu kirim ke sini. Laporan bug kirim ke [kanal]. Selamat mancing.
>
> **B:** Terima kasih semua sudah mencoba. Rangkuman bug yang sudah dilaporkan dan sedang dicek ada di [tautan]. Kalau menemukan bug baru, sertakan perangkat, browser, dan langkah kejadian ya.

---

## 6. Template laporan bug untuk pemain

```markdown
## Ringkasan bug
[Satu kalimat: apa yang terjadi?]

## Yang seharusnya terjadi
[Satu kalimat: apa yang kamu harapkan?]

## Langkah kejadian
1. Buka [URL / room]
2. Tekan atau sentuh [...]
3. Lihat yang terjadi pada [...]

## Perangkat dan versi
- Perangkat: [HP merek/tipe atau laptop]
- Browser: [Chrome/Firefox/Safari versi ...]
- Mode: [solo / room]
- Ukuran layar: [misal HP lanskap]
- Waktu kejadian: [tanggal dan jam]

## Bukti
[Tangkapan layar atau rekaman singkat bila ada. Jangan tampilkan data pribadi.]

## Sudah dicoba
[Apakah muat ulang atau room baru mengubah sesuatu?]
```

### Balasan bug yang sudah diterima

> "Makasih, laporannya sudah masuk. Tim akan cek. Kalau ada tambahan langkah atau tangkapan layar, kirim di sini ya. Kami belum bisa kasih perkiraan kapan selesai, tapi kabar perbaikannya muncul di catatan patch."

### Balasan bug yang berhasil diperbaiki

> "Bug [ringkasan] sudah diperbaiki di pembaruan [versi] ([tanggal]). Muat ulang halaman untuk mendapatkan versi terbaru. Makasih sudah melapor."

---

## 7. Halaman "bug yang diketahui" (untuk masa beta atau setelah rilis)

```markdown
# Masalah yang diketahui

**Versi:** [versi] · **Diperbarui:** [tanggal]

Kami sedang menangani masalah berikut:

| Masalah | Dampak | Status | Solusi sementara |
|---|---|---|---|
| [Ringkasan] | [dampak ke pemain] | Sedang diperbaiki / Direncanakan / Sudah diperbaiki di [versi] | [bila ada] |

Kalau kamu menemukan masalah lain, laporkan di [kanal].
```

---

## 8. Ucapan terima kasih pasca-playtest

> Terima kasih untuk [kode peserta atau nama bila diizinkan] yang sudah mencoba Senja dan memberi masukan. Temuan kalian sudah masuk ke daftar perbaikan tim. Tidak ada nama atau tangkapan layar yang dibagikan tanpa izin.

Gunakan hanya untuk peserta yang memberi izin kutip publik, atau kirim secara pribadi tanpa menyebut nama.
