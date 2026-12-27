# Cerita & Suara Senja

**Penulis:** Tinta (cerita & teks, Studio Pixel) · **Basis:** `main` `0de6c58`
**Status:** kanon kerja untuk semua teks pemain. Kode adalah sumber teks; dokumen ini peta, aturan nada, dan kit teks untuk sistem berikutnya.

---

## 1. Premis satu menit

**Senja bukan kisah menyelamatkan dunia. Pemain cuma mampir, lalu memutuskan betah.**

Pemain adalah pemancing pendatang di sebuah lembah danau. Desa sudah ada sebelum pemain datang, dan akan tetap ada sesudahnya. Empat wilayah hidup berdampingan dengan genre yang beda-beda, tapi semuanya berbagi satu danau, satu jam, satu hujan, dan satu kebiasaan: **menunggu**.

Yang pemain lakukan tiap hari kecil-kecil: menyapa warga, membaca prasasti, melempar kail, menyiram petak orang lain, menyetor pesanan, mencatat ikan. Dunia tidak pernah berteriak minta ditolong. Ia cuma memberi tanda, lalu diam.

**Tiga pertanyaan yang sengaja tidak dijawab**

1. Siapa yang menulis batu-batu paling tua, dan apa arti kata "sebelum"?
2. Ke mana perginya penghuni Benteng Lama, dan siapa yang sekarang memegang kunci parit?
3. Apa yang sebenarnya berubah di air Dermaga Neon, dan apakah itu buruk?

Kalau suatu saat jawabannya ditulis, tulis sebagai **satu versi dari seseorang yang belum tentu tahu semuanya**, bukan sebagai wahyu narator.

---

## 2. Kode nada

- **Santai, hangat, kering.** Lelucon warga tidak slapstick; cukup satu kalimat datar yang bikin senyum. Hindari em dash, hindari tanda seru bertumpuk, hindari kata "petualangan epik".
- **Bahasa pemain:** "kamu". **Bahasa warga:** `saya` di kampung dan Dermaga Neon, `aku` di Benteng Lama dan Rimbun Cahaya. Warga kampung luar (Pos Timur, Selatan) ikut `saya`.
- **Misteri lewat benda, bukan ceramah.** Prasasti, terminal, papan, dan catatan warga boleh saling bertentangan. Kontradiksi adalah fitur.
- **Tidak ada yang tahu segalanya.** Warga cuma menyampaikan "kata orang", "kata nenek saya", "setahu saya". AI tidak boleh menambah lore besar atau quest wajib.
- **Kecil dan spesifik mengalahkan megah.** "Bau minyak tanah dan ikan goreng" lebih hidup daripada "malam yang bersejarah".
- **Teks UI pendek.** HUD/petunjuk pakai huruf kecil tanpa titik akhir (`tekan e buat ngobrol`); tombol HP HURUF BESAR (`PESANAN`); toast/feed ringkas satu baris.
- **Placeholder baku:** `{p}` nama pemain, `{f}` ikan terakhir, `{s}` subjek memori, `{v}` angka. Jangan bikin placeholder baru tanpa mengubah `registers.ts`.
- **Larangan di dialog:** menyebut "pemain", "game", "AI", "sistem", atau menjelaskan mekanik mentah-mentah ("tekan O untuk membuka pesanan"). Warga hidup di dalam dunia.

### Empat register

| Register | Wilayah | Rasa bahasa | Contoh sapaan khas |
|---|---|---|---|
| `cozy` | Kampung Danau, Pos Timur, Kampung Selatan | Hangat, sehari-hari, sering menyebut ikan, tetangga, cuaca | "Hujan begini ikannya malah berani naik." |
| `medieval` | Benteng Lama | Formal tua, memakai `aku`/`kau`, menyebut tugas, batu, penjagaan | "Hujan turun. Parit akan naik semalam suntuk." |
| `cyber` | Dermaga Neon | Ringkas, teknis, capek, jenaka kering, menyebut lampu/pipa/tagihan | "Hujan. Drainase blok tiga mampet lagi, tiap kali." |
| `fantasy` | Rimbun Cahaya | Berbelit, pelan, puitis tipis, kalimat sering menggantung | "Hujan di sini tidak jatuh. Ia turun pelan-pelan, seperti sedang berpikir." |

Register mengatur **cara bicara**. `src/client/game/cast.ts` mengatur **siapa yang bicara**: tiap warga punya kartu kanon dan kalimat sendiri untuk topik `self`, `story`, `meet`, `order`, `gift`, `fish` (tanggapan tangkapan terakhir), dan `fishTalk` (obrolan mancing umum).

---

## 3. Peta dunia dan sejarah yang dianggap benar

| Wilayah | Rasa | Warga tetap | Benang cerita |
|---|---|---|---|
| **Kampung Danau** | Pastoral, hub | 14 warga | Desa para penjaga ikan, kebun bareng, sumur dua belas keluarga |
| **Benteng Lama** | Abad pertengahan | Gerald, Bunda Maret, Darun | Benteng tanpa gerbang, parit, Koi Pusaka, kunci yang hilang |
| **Dermaga Neon** | Cyberpunk | Vex, Noor, Kiran | Pabrik tutup, dermaga tak pernah tutup, air hangat, ikan yang berubah |
| **Rimbun Cahaya** | Fantasi | Ambu, Siul, Ki Lengan | Rimbun tertua, kolam menyala, Naga Nila, batu bertulis |
| **Pos Timur** | Kampung perbatasan | Dara, Pak Darto | Jalur dagang dan kabar, buku catatan keluar-masuk |
| **Kampung Selatan** | Kampung perajin | Maya, Raka | Lampion malam ketujuh, rangka kayu, bunga pinggir jalan |

**Urutan sejarah (versi yang paling banyak diulang orang)**

1. **Rimbun lebih dulu.** Batu paling tua sudah ada sebelum air pertama turun (atau rimbun pindah ke sini sesudahnya; dua batu kembar bertengkar soal ini).
2. **Benteng dibangun** untuk menjaga penyeberangan di bawah temboknya. Airnya sekarang terlalu tinggi.
3. **Benteng kosong** tanpa perang. Menara timur runtuh sendiri tiga tahun setelah orang terakhir pergi. Tidak ada yang tahu ke mana mereka pergi; sebagian bilang ke hilir, sebagian bilang dekat.
4. **Dua belas keluarga turun** dari benteng setelah kosong. Mereka membawa nama belakang, cara memasak ikan, dan menggali sumur desa.
5. **Tahun ke-91:** Dermaga Timur (sekarang Dermaga Neon) dibuka untuk melayani pabrik di hulu. **Tahun ke-96:** pabrik tutup. Dermaganya tidak pernah tutup.
6. **Sekarang:** air buangan yang hangat sudah puluhan tahun mengalir. Ikan-ikan berubah, nama-nama baru muncul, dan batas resmi pemantauan belum diperbarui sejak tahun ke-93.

**Yang masih terbuka (jangan ditutup tanpa keputusan Pixel/pemilik)**

- Siapa yang memegang kunci parit, dan apakah itu benda atau seseorang.
- Apa yang ada di dasar Lubuk Dalam.
- Apakah "tahun 90" di Batu Kesepakatan Desa sama dengan tahun ke-90 dermaga, atau sekadar angka tua yang dipakai dua kali.
- Apakah Ki Lengan benar-benar hanya "mampir untuk semalam" atau ada yang menahannya.

---

## 4. Dua puluh tiga warga

Kartu lengkap (peran, bio, cara bicara, ikatan, yang diketahui, kalimat sendiri) ada di `src/client/game/cast.ts`. Ringkasnya:

| Nama | Wilayah | Peran | Suara & garis |
|---|---|---|---|
| Pak Umar | Kampung | Sesepuh, penerus resep dapur benteng | Hangat, nostalgia; nama di papan dapur lama; saudara jauh Bunda Maret |
| Bu Rini | Kampung | Penjaga lapak | Cepat, cerdas harga, ceria; langganan Wahyu, saingan dagang Bagas |
| Sari | Kampung | Juru tulis papan kampung | Jenaka, suka menggantung kalimat; berbalas pantun dengan Nur |
| Joko | Kampung | Tukang kayu | Pendek, praktis; memperbaiki dermaga & jembatan, terima kayu dari Raka |
| Mbah Tarno | Kampung | Pemancing tua di ujung dermaga | Datar, blak-blakan; masih ingat malam pertama lampion; guru baca air Ika |
| Ika | Kampung | Penjaga Teluk Eceng | Hangat, santai; mengawasi perahu Tarno, minta Raka periksa lambung |
| Wahyu | Kampung | Petani kebun bareng | Ramah, suka mengibaratkan orang dengan tanaman; bertukar bibit dengan Ki Lengan |
| Nur | Kampung | Juru cerita, perawat sumur | Hangat, banyak "kata orang"; sahabat Bu Rini, menghormati Pak Umar |
| Bagas | Kampung | Pedagang keliling | Cepat, hitungan; mau buka lapak di Pos Timur, akrab dengan Dara & Darto |
| Lastri | Kampung | Guru baca | Lembut, pelan, rapi; mengajar di dekat sumur, dibantu Sari |
| Dara | Pos Timur | Pemandu Pos Timur | Ceria, banyak cerita; partner kerja Darto, bantu angkut dagangan Bagas |
| Pak Darto | Pos Timur | Penjaga Pos Timur | Pendek, datar; memegang buku catatan, mencatat baut-baut Kiran |
| Maya | Kampung Selatan | Pembuat lampion | Hangat, percaya hal lama; pewaris cerita malam pertama dari neneknya |
| Raka | Kampung Selatan | Tukang kayu | Irit, tenang; bikin rangka lampion Maya, kirim kayu ke Joko |
| Gerald | Benteng Lama | Penjaga benteng | Formal, tegas; seragam ayahnya, menghitung hari dengan kapur; percaya Koi Pusaka & kunci parit |
| Bunda Maret | Benteng Lama | Pengurus dapur | Hangat, formal; nama sama dengan papan dapur; resep "salah satu dari dua belas keluarga" |
| Darun | Benteng Lama | Penjaga Menara Timur | Sangat pendek, formal; mencatat 14 bunyi dinding, melihat cahaya rimbun & lampu dermaga |
| Vex | Dermaga Neon | Teknisi | Sinis kering; kopi dingin sengaja; tidak membantah soal log pompa "jangan diperbaiki" |
| Noor | Dermaga Neon | Pengamat | Hangat, jenaka; buku catatan ikan yang belum masuk daftar; bertukar catatan dengan Vex |
| Kiran | Dermaga Neon | Pedagang suku cadang | Lincah, "stok terbatas"; barang pabrik lewat Pos Timur, Vex langganan yang suka menunda bayar |
| Ambu | Rimbun Cahaya | Penjaga rimbun | Lembut, berbelit; percaya kolam lebih tua dari penulisnya; tahu legenda Naga Nila |
| Siul | Rimbun Cahaya | Pengamat | Ringan, jenaka; menghitung embun & kunang-kunang; berteman tanpa suara dengan Ambu & Ki Lengan |
| Ki Lengan | Rimbun Cahaya | Perawat kebun rimbun | Tenang, penuh jeda; datang "untuk semalam" beberapa musim lalu; bertukar bibit dengan Wahyu |

**Gugus hubungan**

- **Dapur tua:** Pak Umar ↔ Bunda Maret (klaim leluhur yang saling bertabrakan, tapi rukun).
- **Dagang & jalur:** Bu Rini ↔ Bagas ↔ Dara ↔ Pak Darto ↔ Kiran.
- **Kayu & air:** Mbah Tarno ↔ Ika ↔ Raka ↔ Joko ↔ Maya.
- **Cerita & huruf:** Nur ↔ Sari ↔ Lastri.
- **Tiga penjaga rimbun:** Ambu ↔ Siul ↔ Ki Lengan, plus Wahyu sebagai jembatan ke kampung.
- **Tiga penjaga benteng:** Gerald ↔ Bunda Maret ↔ Darun.
- **Tiga pekerja neon:** Vex ↔ Noor ↔ Kiran.

---

## 5. Dua puluh delapan catatan sejarah

Semua ada di `src/client/game/lore.ts`, tersebar di 28 tile unik yang bisa dijangkau. Bentuknya: `plaque` (prasasti/papan logam), `terminal`, `runestone`, `signpost`.

| Wilayah | Catatan |
|---|---|
| **Benteng Lama** | Batu Gerbang · Papan Menara Timur · Tanda Air · Daftar Dapur · Catatan Gudang Garam · Batu di Kaki Menara · **Pesan Penjaga Parit** |
| **Kampung Danau** | Tiang Dermaga · Batu Sumur · Papan Ladang · Batu Peringatan Rawa · Papan Bagi Hasil · Batu Kesepakatan Desa · **Catatan Malam Pertama** |
| **Dermaga Neon** | Prasasti Dermaga · Terminal Pemantau Air · Terminal Survei Ikan · Papan Buletin Blok · Log Pompa Tua · Catatan Penyelam · **Log Stasiun Hangat** |
| **Rimbun Cahaya** | Batu Paling Tua · Patok Surveyor · Batu Tepi Kolam · Papan Tulisan Tangan · Batu Kembar · Papan Nama Tanpa Nama · **Batu Naga Nila** |

**Catatan baru (benang 1.0) dan kaitannya**

- **Pesan Penjaga Parit** (Benteng, `kunci-parit`) — Koi Pusaka tidak menjaga parit; parit yang menjaganya. Kuncinya bukan di gerbang (gerbang sudah tidak punya pintu), ada di air, di tempat yang paling tidak mau digali. Mengait ke tahap *Dermaga Terang* / *Lembah Pulih* dan misteri benteng.
- **Log Stasiun Hangat** (Neon, `stasiun-hangat`) — catatan operator malam: air keluar 4 derajat lebih hangat, ikan yang tidak ada di buku mendekat, petugas mencatat tiga nama yang terdengar seperti nama benda (sirip panel, kabel, solder). Menguatkan Terminal Survei Ikan dan ikan khas neon.
- **Batu Naga Nila** (Rimbun, `batu-naga-nila`) — Naga Nila yang menggali kolam supaya langit punya tempat bercermin; setiap sisik yang lepas menjadi ikan; yang paling muda masih berenang di sini. Mengait ke kolam bercahaya dan ikan Naga Nila / Naga Nila Muda.
- **Catatan Malam Pertama** (Kampung, `malam-pertama`) — malam pertama lampion tidak direncanakan: tiap rumah menaruh satu di jendela karena Ikan Lentera katanya naik melihat cahaya. Yang datang bukan cuma ikan; ada yang pulang, ada yang mampir lalu pergi sebelum pagi. Lalu seseorang menulis dengan spidol: nyalakan lagi tiap hari ketujuh, biar tak ada yang lupa pulang. Ini asal-usul **Malam Lampion**.

**Peta kontradiksi (sengaja, jangan diseragamkan)**

| Topik | Versi A | Versi B |
|---|---|---|
| Penyeberangan di benteng | Batu Gerbang: dulu ada penyeberangan di bawah tembok | Catatan Gudang Garam: "Tidak pernah ada penyeberangan di sini. Kita membayar untuk air yang diam." |
| Ke mana penghuni benteng | Papan Menara: tidak ada yang tahu; ada yang bilang ke hilir, ada yang bilang dekat | Batu Sumur: dua belas keluarga turun dari benteng; Daftar Dapur: nama Umar & Maret masih ada di desa |
| Usia Rimbun | Batu Kembar kiri: ada sejak sebelum air pertama turun | Batu Kembar kanan: pindah ke sini setelah air pertama turun |
| Tahun 90 | Batu Kesepakatan: kesepakatan dibatalkan tahun 90 | Tidak ada catatan lain soal tahun 90; dermaga dibuka tahun ke-91 |
| Kualitas air | Terminal Pemantau: suhu +7.4, "status dalam batas", batas terakhir diperbarui tahun ke-93 | Catatan operator: "batasnya yang diubah, bukan airnya"; papan blok: "JANGAN MAKAN IKAN DARI MULUT PIPA" lalu "terlambat" |
| Nama ikan baru | Terminal Survei: tiga spesies tidak punya nama lama | Log Stasiun Hangat: petugas mencatat nama-nama baru yang terdengar seperti nama benda |
| Lampion pertama | Catatan Malam Pertama: tidak ada yang menyuruh, tiap rumah menaruh satu | Tradisi sekarang (Maya): diatur tiap hari ketujuh, satu rumah satu lampion |

---

## 6. Cerita di balik sistem

- **Panduan Hari Pertama** adalah undangan bertamu, bukan tutorial berteriak. Urutannya sengaja meniru cara warga hidup: ngobrol dulu, baru mancing, jual, tanam, lalu baca satu catatan.
- **Pesanan Warga** adalah bentuk warga minta tolong tanpa nagih. Teksnya sengaja tidak mengulang nama warga (nama sudah ada di baris atas panel) dan muat di panel tanpa terpotong. Warga yang menerima ingat barangnya (`gift`); kalimat terima kasihnya muncul lagi saat ngobrol.
- **Langkah Koleksi** memberi nama pada perjalanan pemain: Pemancing Baru → Pengenal Air → Penjaga Dermaga → Pencari Arus → Pembaca Danau → Penjelajah Empat Rasa → Pemburu Senja → Legenda Lembah. Gelar ini bukan gelar militer; ini julukan yang disepakati warga pelan-pelan.
- **Cerita di genangan:** Dermaga Neon adalah satu-satunya wilayah yang punya "masalah" nyata (air hangat, batas kedaluwarsa). Senja tidak menghakimi; pemain cuma diberi tahu lewat benda dan warga.
- **Mancing Hidup** (`docs/MANCING-HIDUP-TEKS.md`): saat menunggu, slot `...` diganti **Kabar Air**, satu kalimat suasana dari tempat dan waktu pemain (110 baris untuk 7 spot, 3 distrik, dan air terbuka). 23 warga punya 46 tanggapan tangkapan (`{f}`) dan 49 obrolan mancing sendiri, plus topik kecil `mancing`; NPC tanpa kartu memakai pool register. Semua 86 blurb jurnal ikan dan temuan ditulis ulang seperlunya agar muat dua baris di lembar detail (sebelumnya 46 terpotong). Tidak ada perubahan angka, peluang, atau tombol.

---

## 7. Kit teks siap pakai untuk sistem P1

Teks di bawah mengikuti spesifikasi `desain/03-spesifikasi-sistem-baru.md` (Gagas). Silakan salin ke UI saat sistemnya dirakit; belum ada kode P1 di repo sampai catatan ini ditulis.

### Pemulihan Lembah

| Kunci | Teks |
|---|---|
| Judul tab | `Lembah` |
| Judul panel | `PEMULIHAN LEMBAH` |
| Subjudul | `Desa ini belum rusak. Cuma agak lupa dirawat.` |
| Progres kosong | `Belum ada poin. Sumbangan pertama bakal terasa.` |
| Daftar penyumbang kosong | `Belum ada nama. Bisa jadi kamu yang pertama.` |
| Tombol 100 | `Sumbang 100 koin (+10 poin)` |
| Tombol 500 | `Sumbang 500 koin (+50 poin)` |
| Tombol 2.000 | `Sumbang 2.000 koin (+200 poin)` |
| Konfirmasi ≥500 | `Sumbangkan {koin} koin? Poin tidak bisa ditarik kembali.` |
| Koin kurang | `Koin belum cukup. Sumbangan tidak bisa ditarik kembali.` |
| Semua tahap selesai | `Lembah Pulih. Terima kasih sudah mampir dan betah.` |

| Tahap | Id | Nama | Deskripsi panel | Feed saat tercapai |
|---:|---|---|---|---|
| 1 | `lapak_ramai` | Lapak Ramai | `Lapak buka lebih pagi. Kios pancing dan papan bibit diskon 10%.` | `Lapak Ramai! Kios pancing dan papan bibit kini 10% lebih murah.` |
| 2 | `dermaga_terang` | Dermaga Terang | `Lentera menyala lagi di Dermaga Tua. Ikan besar mulai betah pulang.` | `Dermaga Terang! Ikan besar di Dermaga Tua kini lebih sering muncul.` |
| 3 | `kebun_berbunga` | Kebun Berbunga | `Empat petak baru dibuka. Bunga bermekaran di pinggir desa.` | `Kebun Berbunga! Petak kebun bertambah 4 dan bunga bermekaran di desa.` |
| 4 | `lembah_pulih` | Lembah Pulih | `Lampion menyala sepanjang malam. Lembah ini ingat cara merayakan.` | `Lembah Pulih! Lampion permanen menyala di desa. Saat Malam Lampion, ikan besar ikut naik.` |

Pengumuman tahap dipicu sekali per tahap per room. Tahap 4 tidak menghapus pengumuman Malam Lampion biasa; Pesta Raya memakai barisnya sendiri di bawah.

### Malam Lampion

| Kunci | Teks |
|---|---|
| Judul panel/papan | `MALAM LAMPION` |
| Hari ke-7 pagi | `Hari ini Malam Lampion. Saat senja nanti, Ikan Lentera naik ke permukaan.` |
| Pengumuman mulai | `Malam Lampion dimulai! Ikan Lentera naik ke permukaan sampai senja usai.` |
| Pengumuman selesai | `Lampion padam. Sampai musim depan.` |
| Pengingat H-1 (papan) | `Besok malam ketujuh: Malam Lampion. Nyalakan satu lampion di jendelamu.` |
| Pesta Raya aktif | `Pesta Raya! Ikan besar ikut naik sampai senja usai.` |
| Belum ada lampion | `Belum ada lampion yang dinyalakan.` |
| Keterangan hadiah | `Pesanan yang disetor saat Malam Lampion dibayar 1,5x koin.` |

---

## 8. Aturan main untuk penulis berikutnya

1. Sebelum menambah kalimat warga, cek dulu `cast.ts`: mungkin karakternya sudah punya suara sendiri di topik itu. Kalau menambah warga baru, tambahkan kartunya di `cast.ts` dengan id yang sama seperti di `npc.ts`.
2. Untuk kalimat umum satu distrik, tambahkan ke pool register yang sesuai di `registers.ts`. Jaga agar baris tetap di bawah ~110 karakter supaya panel dialog tidak jadi menara.
3. Untuk catatan sejarah, ikuti aturan issue #4: tinggalkan pertanyaan, jangan bertentangan dengan 28 catatan yang sudah ada tanpa alasan, dan pastikan `dx`/`dy` mendarat di tile yang bisa dijangkau (bukan air, bukan `Blocked`).
4. Kalimat pesanan warga harus muat di panel pesanan: lebar maksimum 276 px pada font piksel (target aman ≤270 px) dan tidak mengulang nama warga.
5. Jalankan `npm run typecheck` dan `npm run build` sebelum commit. Untuk perubahan isi cerita, cek juga bahwa semua 28 penanda lore mendarat di tile unik yang bisa dijangkau dan semua 23 id pemain di `cast.ts` cocok dengan `villagerDefs()`.
6. Untuk teks mancing (blurb jurnal, julukan kartu, Kabar Air, kalimat warga soal mancing), jalankan `npx tsx tools/mancing-text-check.ts` selain cek di atas. Blurb jurnal wajib muat 2 baris pada 92 px; Kabar Air satu baris HUD maksimal 196 px; julukan kartu maksimal 15 karakter.
