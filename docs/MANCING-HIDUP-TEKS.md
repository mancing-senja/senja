# Teks Mancing Hidup

**Penulis:** Tinta (cerita & teks, Studio Pixel) · **Basis:** `main` `0de6c58`
(sesudah Mancing Hidup `fc787ce`, suara `c829c5f`, visual `0de6c58`)
**Status:** konten dan pengecekan teks; belum di-merge ke `main`.

Dokumen ini menjelaskan tambahan teks untuk rasa mancing yang lebih hidup,
keputusan istilah, audit microcopy Mancing Hidup, dan kit teks P1 yang siap
disalin saat sistemnya dirakit. Angka dan aturan main tetap milik
[docs/MANCING-HIDUP.md](MANCING-HIDUP.md) dan paket desain Gagas.

---

## 1. Keputusan istilah dan nada

| Hal | Keputusan | Alasan singkat |
|---|---|---|
| Istilah pelampung bergerak | **`pelampung turun`**, bukan `manggut` | Dipahami di seluruh Indonesia; sudah dipakai tombol dan HUD. |
| Nama tiga lapis di layar pemain | `Tepat Riak`, `Goda Ikan`, `Kartu Hidup` hanya di dokumen; di layar pakai kalimat kerja (`tepat riak`, `pelampung turun`, `julukan`) | Warga tidak menyebut nama fitur seperti istilah sistem. |
| Nada | Santai, hangat, kering; satu lelucon cukup satu kalimat | Sama dengan [CERITA.md](CERITA.md) bagian 2. |
| Panjang Kabar Air | Satu baris HUD, maksimal **196 px** di kanvas 320 | Tidak menyaingi pita emas, hati, atau info cuaca. |
| Panjang blurb jurnal | Maksimal **2 baris** pada kolom 92 px | Lembar detail ikan hanya menggambar dua baris; sebelumnya 46 dari 86 entri terpotong. |
| Julukan kartu | Maksimal 15 karakter, tanpa em dash, unik | Kontrak `EPITHET_POOLS` yang diuji `check:mancing`. |
| Em dash di dialog | Dihindari di kalimat warga; sisa em dash lama dibersihkan saat menyentuh barisnya | Lebih mudah dibaca di panel sempit; bukan aturan kaku untuk prasasti. |

Kata `kamu` untuk pemain; warga Kampung/Dermaga Neon memakai `saya`, warga
Benteng Lama/Rimbun Cahaya memakai `aku`. Tidak ada istilah "pemain", "game",
atau penjelasan mekanik mentah di mulut warga.

---

## 2. Yang ditambahkan di branch `content/mancing-hidup-teks`

### 2.1 Kabar Air: baris tenang saat menunggu

Slot `...` di HUD tunggu sekarang berisi satu kalimat suasana dari tempat
pemain berdiri. Dipilih sekali saat kail mendarat, dari nama distrik (kalau ada)
atau spot, fase waktu, hujan, dan nomor lemparan. Murni suasana: tidak memberi
tahu ikan apa yang datang, tidak mengubah peluang, tidak meminta tombol apa pun.

- Modul: `src/client/game/water-kabar.ts`.
- Cakupan: **11 tempat** × **10 baris** = **110 baris** (4 suasana umum,
  4 per fase waktu, 2 saat hujan). Semua unik, huruf kecil, tanpa em dash.
- Tempat: `kolam` (cadangan), `dermaga`, `teluk`, `tanjung`, `muara`, `sungai`,
  `rawa`, `lubuk`, `benteng`, `neon`, `rimbun`.
- Di `fishing.ts`, Kabar Air menempati slot lama `...` di `view.h - 44`
  mengikuti tata letak `main` `0de6c58`; tidak menambah baris baru.
- Lebar terpanjang **196 px** (sebelumnya baris HUD terpanjang sekitar 179 px).

Contoh:

| Tempat | Fase | Baris |
|---|---|---|
| Dermaga Tua | senja | `lampu dermaga belum nyala, langit duluan` |
| Teluk Eceng | malam | `katak teluk mulai latihan paduan suara` |
| Lubuk Dalam | malam | `lubuk malam seperti menarik napas` |
| Benteng Lama | pagi | `embun menggantung di celah batu benteng` |
| Dermaga Neon | senja | `lampu neon menyala duluan sebelum gelap` |
| Rimbun Cahaya | malam | `kolam menyala, ditemani kunang-kunang` |
| Muara Sungai | hujan | `hujan di hulu menitip kabar lewat muara` |

### 2.2 Warga ikut ngobrol soal mancing

Sebelumnya topik `fish` hanya memakai pool distrik; 23 warga bernama tidak
punya suara sendiri soal mancing. Sekarang:

- `cast.ts`: setiap warga punya `own.fish` (2 kalimat, total **46**) untuk
  menanggapi tangkapan terakhir lewat `{f}`, dan `own.fishTalk` (2 sampai 3
  kalimat, total **49**) untuk obrolan mancing umum tanpa perlu baru dapat ikan.
- `dialogue.ts`: topik baru `mancing` dengan bobot rendah (`1.0`, naik `0.6`
  saat hujan) supaya warga sesekali menyinggung mancing walau pemain belum
  menangkap apa-apa. Topik `fish` memakai `own.fish` saat ada tangkapan baru
  dan `own.fishTalk` saat tidak ada.
- Kalimat `own.fish` ditulis aman untuk semua isi keranjang, termasuk temuan
  seperti Sepatu Butut atau Botol Kaca, bukan cuma ikan.
- NPC tanpa kartu (mod, aktor uji) tetap memakai `fishRecent` / `fishGeneral`
  di `registers.ts` sebagai cadangan.
- Dua em dash di dialog register medieval diganti tanda baca biasa.

Contoh:

| Warga | Tanggapan tangkapan (`own.fish`) | Obrolan mancing (`own.fishTalk`) |
|---|---|---|
| Mbah Tarno | `{f}? Lumayan. Jangan dipuji, nanti kepalanya besar.` | `Pelampung turun itu ajakan ngobrol. Balas pelan. Kalau disambar, dia diam.` |
| Bu Rini | `Dapat {f}? Bagus. Ingat, ikan paling mahal itu yang dijual sebelum bau.` | `Saya ikut senang tiap dengar ada yang dapat ikan. Besok lapak pasti lebih ramai.` |
| Bu Sari | `Kudengar kau dapat {f}. Itu layak ditulis di papan, hurufnya kecil.` | `Orang yang dapat ikan selalu punya satu cerita. Yang lepas selalu punya lebih banyak.` |
| Joko | `{f}? Bagus. Jangan dipaku.` | `Mancing itu seperti menyerut kayu. Pelan, sabar, jangan ditekan. Bedanya, kayu ga bisa lepas.` |
| Pak Gerald | `{f}? Tidak buruk. Kail yang sabar lebih berguna daripada pedang.` | `Kata orang, Koi Pusaka akan muncul bagi yang menunggu tanpa keluh. Aku belum membuktikannya.` |
| Noor | `{f}? Boleh juga. Ia belum ada di buku catatan saya, tapi sekarang ada di ceritamu.` | `Kalau pelampung turun dan kamu balas pelan, ikan jadi penasaran. Atau curiga. Dua-duanya lucu.` |
| Ambu | `{f}? Kolam membiarkannya datang. Kau pasti sudah duduk cukup lama.` | `Ikan yang membalas pelampung turun... tidak selalu lapar. Kadang ia cuma ingin tahu siapa yang menunggu.` |

### 2.3 Blurb jurnal ikan muat dua baris

Lembar detail ikan di `ui.ts` membungkus `sp.blurb` pada lebar 92 px dan hanya
menggambar dua baris. Sebelumnya **46 dari 86** entri terpotong di baris ketiga
atau keempat, termasuk kalimat penutup yang justru jadi leluconnya (Koi Pusaka
bahkan empat baris). Semua 86 blurb sekarang muat dua baris; 40 yang sudah muat
dibiarkan, 46 ditulis ulang dengan lelucon atau intinya tetap di ujung.

| Sebelum (terpotong) | Sesudah (muat 2 baris) |
|---|---|
| `Kecil, ramai, ga pernah bikin kecewa.` (3 baris) | `Kecil, ramai, ga pernah kecewa.` |
| `Predator sabar. Kamu juga harus sabar.` (3) | `Predator sabar. Kamu juga.` |
| `Coraknya tidak berubah sejak benteng masih berdiri.` (4) | `Corak lama, sejak benteng berdiri.` |
| `Bentuknya persis kunci gerbang yang hilang.` (3) | `Persis kunci gerbang hilang.` |
| `Baunya seperti bengkel. Rasanya jangan tanya.` (3) | `Baunya bengkel. Jangan tanya rasa.` |
| `Seseorang kehilangan ini. Lama sekali lalu.` (3) | `Seseorang kehilangan ini dulu.` |

Tidak ada perubahan pada id, nama, harga, ukuran, bobot, `fight`, atau peluang.
Daftar lengkap ada di `SPECIES` (`src/client/game/fishing.ts`).

---

## 3. Audit microcopy Mancing Hidup yang sudah ada

Dibaca terhadap `main` `0de6c58`, hasilnya dipakai apa adanya kecuali catatan:

| Lokasi | Teks sekarang | Penilaian |
|---|---|---|
| Bar daya aim | `lepas sekarang!` / `lepas di pita emas` / `lepas buat lempar` | Jelas, pendek, tidak menyalahkan. |
| Tunggu (Tepat Riak kena) | `tepat riak · ikan mendekat` | Pas; tidak menjanjikan ikan tertentu. |
| Tunggu (cuaca) | `hujan deras · arus naik & air keruh`, `gerimis · permukaan lebih hidup` | Deskriptif dan muat. |
| Goda | `pelampung turun! tekan pelan buat goda`, `pelan... tunggu pelampung turun`, `tunggu pelampung turun lagi` | Konsisten memakai `pelampung turun`; tidak menghukum. |
| Omen ikan mitos | `air mendadak diam...` lalu `sesuatu besar bergerak...` + `jangan tarik dulu` | Misterius dan jelas. |
| Tarik | `TARIK!` | Sudah ikonik; jangan diganti. |
| Bantuan keyboard | `lempar, goda, tarik, gulung` | Sesuai tombol yang dipakai. |
| Bantuan HP | `LEMPAR`, `LEPAS`, `TUNGGU`, `GODA`, `TARIK!`, `TAHAN`, `LANJUT` | Label mengikuti keadaan; tidak perlu istilah baru. |
| Kartu | `ketuk LANJUT` di HP | Pendek dan tepat. |

Sisa em dash di pesan panduan reel lama (`ikan lompat — ...`) tidak disentuh
di branch ini karena berada di wilayah logika reel dan sedang dekat dengan
perubahan visual; kalau Vera/Pixel mau merapikan gaya tulisan, ganti `—`
menjadi `·` tanpa mengubah arti.

---

## 4. Kit teks P1 siap salin

Usulan Gagas di `desain/mancing-hidup/02-spesifikasi-tiga-lapis.md` bagian P1.
Semua baris pendek sudah diukur muat untuk HUD/panel 320 px. Jangan salin
sebelum aturan sistemnya final; sesuaikan nama field dengan kode saat dirakit.

### 4.1 Tiga rasa riak (Kecil, Tenang, Besar, Kilau)

| Rasa | Nama layar | Baris dunia saat aim/tunggu | Saat kena |
|---|---|---|---|
| Kecil | `Riak Kecil` | `riak kecil · banyak yang penasaran` | `tepat riak kecil` |
| Tenang | `Riak Tenang` | `riak tenang · yang besar tak tergesa` | `tepat riak tenang` |
| Besar | `Riak Besar` | `riak besar · tarikan bakal berat` | `tepat riak besar` |
| Kilau | `Riak Kilau` | `riak kilau · langka datang lagi` | `tepat riak kilau` |

Kalau rasa riak hanya kosmetik, cukup pakai kolom "Nama layar" dan "Saat kena";
baris dunia tidak wajib.

### 4.2 Kartu Terbaik / Buku Kartu

| Kunci | Teks |
|---|---|
| Judul bagian jurnal | `KARTU TERBAIK` |
| Kartu kosong | `belum ada kartu` |
| Sub-kosong | `tangkap satu ikan buat membuka kartu pertamamu` |
| Buku kosong | `Buku Kartu masih kosong. Tiap ikan punya satu kenangan yang menunggu.` |
| Baris meta kartu | `{tempat} · {fase} · {cuaca}` contoh: `Dermaga Tua · senja · cerah` |
| Kartu baru menggantikan terbaik | `kartu baru! {julukan} · {spesies} {cm} cm` |
| Bukan rekor (tetap lucu) | `{kartu lama} masih juara, tapi yang ini masuk cerita` |
| Catatan bawah | `kartu terbaik tersimpan sendiri, bukan lomba` |
| Tombol | `lihat kartu` / `tutup` |

### 4.3 Napas Ikan (jeda saat reel)

| Kunci | Teks |
|---|---|
| Cue saat ikan diam untuk bernapas | `ikan ambil napas · kendurkan sedikit` |
| Saat pemain sudah kendur | `napas tenang!` |
| Saat masih kencang | `dia diam, kendurkan` |
| Saat jeda lewat tanpa kendur | `dia lanjut narik` |
| Bantuan (baris pendek) | `napas ikan: kendurkan saat dia diam` |

### 4.4 Mode Santai / Rebahan

| Kunci | Teks |
|---|---|
| Nama sakelar | `Mode Santai` |
| Deskripsi singkat | `lebih pelan, tanpa tekanan alat` |
| Saat menyala | `Mode Santai nyala. Santai saja.` |
| Saat mati | `Mode Santai mati. Kail siap lagi.` |
| Pil status HUD | `santai` |
| Bantuan | `mode santai: pelan-pelan tanpa tekanan` |

Catatan: janji "tanpa tekanan alat" hanya boleh dipakai kalau mode itu benar
tidak memakai patah alat atau batas waktu. Kalau aturannya lain, ganti dengan
kalimat yang sama panjangnya.

### 4.5 Julukan P1 untuk tempat, waktu, dan cuaca

Semua 28 frasa di bawah sudah dicek: **≤15 karakter**, unik, tidak bentrok
dengan 57 julukan sekarang, tanpa em dash. Dipakai sebagai pool tambahan yang
dipilih dari tempat/fase/cuaca di seed, bukan ditempel ke semua kartu.

| Kelompok | Frasa |
|---|---|
| Nama rasa riak | `Riak Kecil`, `Riak Tenang`, `Riak Besar`, `Riak Kilau` |
| Tempat | `Riak Dermaga`, `Anak Teluk`, `Batu Tanjung`, `Muara Pulang`, `Sungai Bening`, `Anak Rawa`, `Penghuni Lubuk`, `Parit Tua`, `Tamu Neon`, `Anak Rimbun`, `Kawan Danau` |
| Waktu | `Riak Subuh`, `Siang Bolong`, `Anak Senja`, `Kawan Senja`, `Bulan Naik`, `Tengah Malam`, `Fajar Kecil`, `Langit Jingga` |
| Cuaca | `Kawan Gerimis`, `Anak Hujan`, `Bekas Hujan`, `Hujan Parit`, `Riak Hujan` |

---

## 5. Berkas, cek, dan batas

**Berkas di branch ini**

- `src/client/game/water-kabar.ts`: tabel dan pemilih Kabar Air.
- `src/client/game/fishing.ts`: kabar saat kail mendarat, slot HUD tunggu, 46 blurb jurnal.
- `src/client/game/cast.ts`: `own.fish` dan `own.fishTalk` untuk 23 warga.
- `src/client/game/dialogue.ts`: topik `mancing`, `own.fish`/`own.fishTalk`.
- `src/client/game/registers.ts`: dua em dash dialog medieval dirapikan.
- `tools/mancing-text-check.ts`: cek teks murni (tanpa browser).
- `docs/MANCING-HIDUP-TEKS.md`, `docs/CERITA.md`, `docs/MANCING-HIDUP.md`: dokumen.

**Cara cek**

```bash
npm run typecheck
npx tsx tools/mancing-text-check.ts
npm run check:mancing
npm run build
```

`tools/mancing-text-check.ts` memeriksa: 86 blurb muat 2 baris pada 92 px;
57 julukan tetap unik dan ≤15 karakter; Kabar Air 110 baris unik di 11 tempat,
lebar maksimal 196 px, tidak berulang berurutan, fallback tempat asing;
23 warga punya `fish` dan `fishTalk`, 46 + 49 baris, `{f}` hanya di `fish`;
semua baris warga benar-benar muncul lewat `speak()`; NPC tanpa kartu tetap
memakai pool register; balasan dengan memori tidak tumbuh lebih dari 5 baris
terbungkus pada panel 260 px.

**Belum dikerjakan / di luar branch**

- Integrasi ke `main` dan keputusan merge tetap milik Pixel.
- Teks P1 di bagian 4 belum ditanam di kode karena sistemnya belum ada.
- Em dash di pesan panduan reel lama dan teks laporan lain tidak diubah.
- Klaim "lebih hidup" atau "lebih santai" tetap hipotesis desain sampai ada
  playtest manusia (lihat `desain/mancing-hidup/03-balancing-ritme-dan-kriteria.md`).
