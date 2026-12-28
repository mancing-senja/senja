# 02. Press Kit Senja

**Status:** Kerangka siap. Aset final (logo, kapsul, tangkapan layar terpilih, trailer, kontak pers) belum dikumpulkan. Visual 1.0 sedang dirombak; jangan pakai tangkapan layar visual beta di materi publik.
**Basis fakta:** `main@6795e03` dan `main@cb8b71e`, status branch per 26 Desember 2026, dan brief visual 27 Desember 2026 (`docs/riset/tren-visual-pixel-2026-12.md`). Setiap klaim wajib dicek dengan `07-klaim-dan-verifikasi.md`.

---

## 1. Factsheet

| Kolom | Isi |
|---|---|
| Judul | Senja |
| Tagline | Mancing santai, satu danau empat rasa. |
| Pengembang | Studio Pixel |
| Penerbit | Studio Pixel (untuk 1.0; belum ada perjanjian penerbit lain) |
| Genre | Game mancing pixel santai, browser, solo dan co-op room |
| Platform | Browser desktop dan HP lanskap. Smoke Firefox dan Safari menyusul di R2 |
| Bahasa | Indonesia untuk 1.0. Draf Inggris tersedia, belum dirakit ke UI |
| Jumlah pemain | 1 pemain atau satu room sampai 8 pemain |
| Durasi sesi | 15 sampai 30 menit; satu hari di game 20 menit; satu musim 7 hari |
| Harga | `[ISI KEPUTUSAN PEMILIK]` |
| Tanggal rilis | `[ISI SETELAH KEPUTUSAN PEMILIK]` |
| Tautan main | `[ISI URL FINAL]` |
| Kontak pers | `[ISI NAMA, EMAIL, DAN NOMOR YANG DISETUJUI PEMILIK]` |
| Situs atau akun resmi | `[ISI SETELAH DIBUAT]` |
| Status pengembangan | 1.0 dalam perakitan; belum rilis publik |

**Satu paragraf ringkas:**

> Senja adalah game mancing pixel santai buatan Studio Pixel yang langsung bisa dimainkan di browser. Pemain melempar kail di satu danau dengan empat suasana berbeda, memenuhi permintaan warga, merawat kebun bersama, dan mengumpulkan 80 ikan plus 6 barang temuan. Bisa dimainkan sendiri atau berbagi room lewat tautan dengan sampai delapan pemain, di laptop maupun HP lanskap.

---

## 2. Tentang Studio Pixel (boilerplate)

> Studio Pixel adalah tim game pixel dari Indonesia yang diketuai Pixel. Tim ini menyatukan desain sistem dan dunia, seni pixel, cerita, suara, teknik, QA, produksi, serta riset dan komunitas untuk membangun game orisinal yang bisa dimainkan dengan santai. Senja adalah proyek yang sedang dirakit menuju rilis 1.0.

Catatan: jangan menambah klaim pendirian, jumlah anggota manusia, penghargaan, atau riwayat rilis yang tidak tercatat di piagam tim. Kalau pemilik ingin menyebut nama publik, isi di bagian 7.

---

## 3. Sudut berita yang bisa ditawarkan

1. **Game mancing browser yang serius soal ritualnya.** Mancing bukan sampingan: ada gigitan, hook timing, tarikan, drag, gerakan joran, ukuran kail, umpan, arus, cuaca, kondisi alat, dan kualitas pendaratan. Cocok untuk liputan desain sistem yang santai tapi dalam.
2. **Satu danau, empat rasa.** Desa pastoral, benteng abad pertengahan, dermaga cyberpunk, dan rimbun fantasi hidup di satu peta dan satu jam. Bisa jadi sudut liputan seni dan dunia.
3. **Semua aset lahir dari kode.** Sprite dihasilkan saat boot dari palet terkurasi. Di `main@cb8b71e` paletnya 112 warna (78 inti + 34 aksen Afterglow); angka final menunggu keputusan visual 1.0. Musik dan efek suara disintesis lewat WebAudio, tanpa CDN atau bahan berhak cipta di runtime. Bisa jadi sudut teknis atau behind the scenes.
4. **Warga yang mengingat.** 23 warga punya watak, suasana hati, dan ingatan; 24 catatan sejarah di `main` (28 setelah cerita 1.0) sebagian sengaja saling bertentangan. Cocok untuk sudut cerita dan penulisan.
5. **Dibuat untuk main sore hari di HP.** Keputusan produk mengikuti kebiasaan pemain Indonesia: buka tautan, main di HP lanskap, satu sesi 20 menit, tanpa unduh.

**Pertanyaan yang belum bisa dijawab (jangan dikarang):** angka pemain, jumlah unduhan, pendapatan, tanggal rilis final, nama manusia di balik tim, kota studio, nominasi atau penghargaan.

---

## 4. Tangkapan layar

### 4.1 Daftar tembakan wajib (6 sampai 10 gambar)

| No | Momen | Kenapa penting | Format | Kandidat dari bukti QA (belum final) |
|---|---|---|---|---|
| 1 | Dunia saat sore di desa atau dermaga | Menunjukkan suasana "Senja" dan palet | 1280x720 atau 1920x1080 | `senja-kerja/bukti/vera/qa-out/screenshots/d05-sore.png` |
| 2 | Layar pembuat karakter | Menunjukkan personalitas dan akses tanpa akun | 1280x720 | `d00-pembuat-karakter.png` |
| 3 | Gigitan atau tarikan ikan | Menunjukkan inti permainan | 1280x720 | `f01-ikan-menggigit.png`, `f02-hasil-tangkapan.png` |
| 4 | Jurnal atau kartu tangkapan | Menunjukkan koleksi 80 ikan dan 6 grade | 1280x720 | `d08-jurnal.png`, `d13-tangkapan-pertama.png` |
| 5 | Panel Pesanan Warga | Menunjukkan tujuan harian | 1280x720 | `d10-pesanan.png`, `d14-pesanan-siap-setor.png` |
| 6 | Kebun room | Menunjukkan kebersamaan dan tanaman | 1280x720 | `d17-kebun-ditanam.png`, `s02-panen-tomat.png` |
| 7 | Catatan sejarah | Menunjukkan cerita dan dunia | 1280x720 | `d18-catatan-sejarah.png` |
| 8 | HP lanskap | Menunjukkan main di HP tanpa unduh | 844x390 atau 1688x780 | `m01-dunia-hp.png`, `m03-pesanan-lewat-menu.png` |
| 9 | Dua pemain di room yang sama | Menunjukkan mabar lewat tautan | 1280x720 | `mp00-dua-pemain.png`, `mp01-chat-diterima.png` |
| 10 | Distrik Benteng Lama atau Dermaga Neon dengan visual 1.0 | Menunjukkan "empat rasa" | 1280x720 | Ambil ulang dari build final; kandidat internal sementara ada di `senja-kerja/bukti/palet/overhaul/` dan `senja-kerja/bukti/pixel-overhaul/after/` |

Semua kandidat di atas diambil dari build sebelum R1 lengkap atau sebelum visual final dan masih di folder bukti di luar repo. **Pixel atau Vera perlu mengambil ulang semua gambar dari build final** setelah semua branch masuk dan visual 1.0 dikunci, supaya tidak ada elemen UI lama, bug, atau gaya beta yang terlihat. Jangan memakai tangkapan layar berisi pesan error atau data uji yang membingungkan. Pilihan gambar final sebaiknya mengikuti hasil `docs/playtest/08-uji-persepsi-visual.md`, terutama layar desa, dialog, dan pembuat karakter.

### 4.2 Aturan memilih gambar

- Utamakan gambar yang langsung memperlihatkan dunia, ikan, dan satu aksi jelas.
- Pastikan HUD tidak terpotong, teks terbaca, dan tidak ada nama asli atau data pribadi.
- Jangan memakai gambar dengan bug yang sudah diketahui (misal BUG-003 atau panel yang tumpang tindih).
- Jangan memakai tangkapan layar visual beta atau build setengah jadi. Semua gambar akhir harus dari commit visual 1.0 yang sama.
- Setiap gambar diberi nama: `senja-desa-sore.png`, `senja-hp-lanskap.png`, dan seterusnya.
- Sertakan kredit "Tangkapan layar: Studio Pixel" bila media meminta.

---

## 5. Video dan animasi pendek

### 5.1 Kerangka trailer 45 detik

| Detik | Gambar | Teks di layar | Suara |
|---|---|---|---|
| 0 sampai 3 | Danau saat senja, riak air, nama Senja muncul | "Senja" | Tema desa mulai pelan |
| 3 sampai 8 | Pemain berjalan ke dermaga, melempar kail | "Satu danau." | Ambience air dan angin |
| 8 sampai 15 | Gigitan, tarikan, transisi cepat ke tangkapan | "Bukan sampingan." | SFX gigitan dan reel |
| 15 sampai 23 | Potongan empat wilayah: desa, benteng, neon, rimbun | "Empat rasa." | Ganti tema musik tiap wilayah |
| 23 sampai 31 | Pesanan, kebun, catatan sejarah, warga | "Tiap hari ada yang bisa dikejar." | SFX lembut |
| 31 sampai 38 | Dua pemain di room sama, chat, panen bareng | "Atau ajak teman." | Musik naik |
| 38 sampai 45 | Nama, tagline, ajakan | "Mancing santai di browser. Main sekarang." | Musik selesai |

Catatan produksi: semua rekaman dari build final yang lolos QA; teks tanpa em dash; resolusi vertikal 9:16 dibuat versi terpisah untuk TikTok/Reels/Shorts dengan potongan 15 sampai 25 detik.

### 5.2 Klip pendek siap pakai untuk media sosial (10 sampai 15 detik)

1. **"Satu danau, empat rasa"**: empat potongan masing-masing 3 detik, satu wilayah per potongan.
2. **"20 menit satu hari"**: satu sesi penuh dipercepat, dengan jam kecil di sudut.
3. **"Dari tautan ke room"**: dua perangkat, satu tautan, dua pemain muncul di dunia yang sama.
4. **"Catatan yang bertentangan"**: dua potongan prasasti yang isinya berbeda, teks pertanyaan di akhir.

---

## 6. Logo, kunci visual, dan aset lain

| Aset | Status | Pemilik | Catatan |
|---|---|---|---|
| Logo atau wordmark | Belum ada di paket ini | Palet atau Pixel | Sertakan versi terang, gelap, dan ikon persegi; kunci setelah arah visual final |
| Gambar kunci 1280x720 | Belum | Palet | Usulan: satu karakter chibi pemancing di danau saat senja, satu elemen ikonik, wajah menghadap pemain. Uji pada 120x45 px sebelum dipoles besar |
| Kapsul kecil 460x215 | Belum | Palet | Untuk kemungkinan halaman toko di masa depan; satu subjek fokus dan kontras nilai kuat |
| Ikon 512x512 | Belum | Palet | Untuk halaman portal dan favicon sudah ada di build |
| Lembar karakter publik | Belum | Palet dibantu Sari | 4 arah, potret 3/4, close-up aksesori, palet, pose khas; cocok untuk press kit dan media sosial |
| Trailer | Belum | Pixel dibantu Vera | Naskah di bagian 5; rekam dari build visual 1.0 |
| Tangkapan layar final | Belum | Vera atau Pixel | Daftar di bagian 4; wajib dari build visual 1.0 |
| Musik untuk press kit | Belum | Nada | Maksimal satu potongan 30 detik dengan izin pemilik |

---

## 7. Tim dan kredit

| Peran | Nama kerja internal | Kredit publik |
|---|---|---|
| Ketua, routing, integrasi | Pixel | `[ISI KEPUTUSAN PEMILIK]` |
| Produksi, roadmap, risiko | Rani | `[ISI]` |
| Desain sistem dan balancing | Gagas | `[ISI]` |
| Desain dunia dan level | Bumi | `[ISI]` |
| Arsitektur teknis | Arka | `[ISI]` |
| Programmer gameplay | Bima | `[ISI]` |
| Programmer dunia dan simulasi | Dika | `[ISI]` |
| Seni pixel | Palet | `[ISI]` |
| UI dan UX | Rupa | `[ISI]` |
| Cerita dan teks | Tinta | `[ISI]` |
| Suara dan musik | Nada | `[ISI]` |
| QA dan rilis | Vera | `[ISI]` |
| Riset dan komunitas | Sari | `[ISI]` |

Lihat `08-kredit-dan-lisensi.md` untuk pernyataan aset orisinal dan lisensi.

---

## 8. Aset pers yang harus dikumpulkan sebelum mengirim

- [ ] Factsheet diisi lengkap (harga, tanggal, kontak, tautan).
- [ ] Logo dan gambar kunci final dari arah visual 1.0, sudah diuji pada ukuran kecil.
- [ ] 6 sampai 10 tangkapan layar final dari build visual 1.0 dengan nama berkas rapi.
- [ ] Lembar karakter publik untuk press kit dan media sosial.
- [ ] Uji persepsi visual internal selesai; eksternal dijalankan bila pemilik mengizinkan.
- [ ] Trailer atau minimal dua klip pendek dari build visual 1.0.
- [ ] Ringkasan 50 kata, 150 kata, dan 300 kata (copy toko bisa dipakai).
- [ ] Biodata tim yang disetujui.
- [ ] Pertanyaan yang sering diajukan versi pers.
- [ ] Tautan build atau halaman main yang bisa dicoba.
- [ ] Lembar fakta teknis: browser yang diuji, perangkat yang diuji, kebutuhan koneksi, cara simpan.
- [ ] Pernyataan izin kutipan dan tangkapan layar untuk liputan.

## 9. Catatan untuk Pixel sebelum mengirim ke media

- Kirim hanya ke kontak yang sudah disetujui pemilik. Jangan mengirim massal.
- Jangan melampirkan data pemain atau isi obrolan playtest.
- Jangan menjanjikan tanggal rilis atau fitur pasca-1.0 dalam wawancara tanpa persetujuan pemilik.
- Siapkan satu halaman "fakta yang boleh dikutip" berisi angka yang sudah diverifikasi.
