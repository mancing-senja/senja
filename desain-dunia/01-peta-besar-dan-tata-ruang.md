# 01 · Peta Besar dan Tata Ruang Senja

**Status:** `[usulan]` v1.0 · basis `mancing-senja/senja@6795e03` · Bumi  
**Inti:** Senja adalah danau yang dikelilingi empat rasa, bukan peta luas yang dibagi rata. Tugas tata ruang adalah membuat tiap perjalanan terasa pendek, jelas arahnya, dan berhenti di tempat yang layak.

## 1. Angka dasar dunia `[terukur]`

| Hal | Nilai | Arti untuk desain |
|---|---|---|
| Ukuran peta | 280 × 150 tile = 4.480 × 2.400 px | Cukup besar untuk 5 wilayah, cukup kecil untuk dikenali setelah beberapa sesi |
| Tile | 16 × 16 px | 1 tile = 0,35 dtk jalan |
| Layar internal | 320 × 180 px = 20 × 11,25 tile | Satu layar dilintasi 7,0 dtk horizontal, 3,9 dtk vertikal |
| Kecepatan jalan | 46 px/dtk = 2,875 tile/dtk | Lintas peta paling lebar 97 dtk, paling tinggi 52 dtk |
| Satu hari game | 1.200 dtk = 20 menit | 1 jam game = 50 dtk; jendela senja 4 menit |
| Perairan | 10 (7 danau/sungai + 3 distrik) | Tiap perairan harus punya alasan datang sendiri |
| Catatan sejarah | 24, 6 per wilayah anchor | Semua terjangkau; belum ada di outpost dan Sungai Bening |
| Pintu | 28 | 20 Rumah Warga, 1 Pondok, 6 Toko Neon, 1 Aula |
| Warga outdoor | 23 | 14 di desa/outpost, 3 di tiap distrik genre |
| Prop | 12.795, 97,6% vegetasi dan batu | Dunia rimbun secara visual, jarang secara penanda |

## 2. Struktur makro

```
                 UTARA: DANAU SENJA (7 perairan)
   [BENTENG LAMA] ─────── JALUR POROS ─────── [DERMAGA NEON] ── [POS TIMUR]
    barat, x 2..38          desa + kebun         timur, x 140..178     x 228
                                     │
                              [KAMPUNG DANAU] (92,22)
                                     │
                         ┌───────────┴───────────┐
                    [RAWA TEDUH]             [JALUR TIMUR]
                         │                         │
                  [RIMBUN CAHAYA]            [SUNGAI BENING]  (x 233, y 106)
                   selatan, y 70..94               │
                         │                   [KAMPUNG SELATAN] (x 152, y 118)
                         └──── (P2) ───── [PELABUHAN KABUT] (x 60, y 122)
```

**Aturan arah:**
1. **Danau selalu di utara.** Pemain yang tersesat cukup berjalan ke utara sampai melihat air. Semua rambu dan peta memakai patokan ini.
2. **Desa adalah satu-satunya hub layanan.** Papan komunitas, warung, sumur utama, dan petak kebun bersama hanya ada di desa. Outpost sengaja lebih kecil.
3. **Tiga rasa menempel di tiga sisi danau.** Benteng di barat, Neon di timur, Rimbun di selatan. Jalan poros mengikat barat ke timur lewat desa dan kebun.
4. **Sungai adalah tulang punggung tenggara.** Hulu di tenggara, muara di timur laut. Jembatan Bening satu-satunya penyeberangan.
5. **Barat daya sengaja dikosongkan.** Zona 71×41 tile di x=24..94, y=102..142 adalah cadangan P2, bukan lahan kosong yang harus segera diisi.

## 3. Lima cincin penemuan

| Cincin | Tempat | Waktu jalan dari spawn `[terukur]` | Peran |
|---|---|---|---|
| **0 · Rumah** | Dermaga Tua, desa, kebun, Pondok | 1–20 dtk | Panduan hari pertama, jual-beli, tanam, papan |
| **1 · Dekat** | Tanjung Batu, Teluk Eceng, Rawa Teduh, Ambang Rimbun | 13–26 dtk | Rute pendek 1 hari, spot dengan karakter berbeda |
| **2 · Rasa** | Benteng Lama, Rimbun Cahaya, Dermaga Neon, Muara | 29–44 dtk | Tiga distrik genre, tiga perairan distrik, 18 catatan |
| **3 · Ujung** | Jembatan Bening, Sungai Bening, Pos Timur, Kampung Selatan | 65–90 dtk | Tujuan perjalanan panjang, hadiah eksplorasi murni |
| **P2 · Cadangan** | Pelabuhan Kabut | belum ada | Ekspansi setelah 1.0, bukan syarat selesai |

**Konsekuensi:** tidak ada konten inti yang dikunci di cincin 3. Sungai Bening, Pos Timur, dan Kampung Selatan selalu bisa didatangi sejak sesi pertama. Yang ditambah P0 hanyalah petunjuk arah, bukan gerbang.

## 4. Lima pilar dunia

| Pilar | Arti untuk pemain | Konsekuensi desain | Yang ditolak |
|---|---|---|---|
| **1. Danau sebagai kompas** | Selalu tahu ke mana harus melihat kalau tersesat | Utara = air; jalan poros dan sungai saling mengikat; landmark tinggi di tiap ujung | Peta labirin, hutan tanpa tepi, minimap GPS yang mematikan rasa penasaran |
| **2. Tiap rasa punya ambang** | Dalam 3 detik masuk distrik, pemain tahu sedang di mana | Gerbang atau perubahan material di setiap perbatasan; satu siluet ikonik per distrik | Distrik yang cuma beda tint tanpa tempat yang bisa diingat |
| **3. Perjalanan punya tiga irama** | Berangkat ada alasan, tengah ada kejutan kecil, sampai ada upah | Cue tiap 25–35 tile di jalan utama; maksimal 45 tile tanpa penanda di jalur sambung | Jalan lurus 100 tile tanpa apa pun, lalu satu bangunan besar |
| **4. Santai tidak menghukum** | Tidak ada jalan buntu yang menyebalkan | Tanpa combat, tanpa jatuh, tanpa timer; semua teka-teki bisa diulang; semua ruang bisa ditinggalkan | Dungeon penalti, stamina jalan, pintu terkunci yang butuh grup |
| **5. Dunia berubah karena dipulihkan** | Usaha room terlihat di tempat yang sering dilewati | Tahap 2 di dermaga, tahap 3 di kebun dan alun-alun, tahap 4 di alun-alun dan langit desa | Perubahan yang hanya ada di menu atau hanya di rumah satu pemain |

## 5. Aturan jarak dan kepadatan `[usulan]`

| Aturan | Angka | Alasan |
|---|---|---|
| **A · Irama jalan utama** | Cue terlihat tiap 25–35 tile (9–12 dtk) | Satu layar penuh butuh 7 dtk; cue tiap 1,5 layar menjaga mata sibuk tanpa penuh |
| **B · Jalur sambung** | Maksimal 45 tile (16 dtk) tanpa batu, pohon mati, papan, atau perubahan material | Ruang kosong boleh, tetapi tidak boleh amnesia |
| **C · Tujuan inti** | Maksimal 90 dtk jalan kaki satu arah dari spawn | Sehari 20 menit; perjalanan 3 menit pulang-pergi masih menyisakan 17 menit untuk mancing |
| **D · Kedatangan** | Dalam 3 dtk (8–9 tile) setelah masuk wilayah, pemain melihat satu ikon | Kapel Benteng, blok Neon, kolam Rimbun, mercusuar kabut |
| **E · Jalan utama** | Bebas halangan minimal 2 tile; jalur poros 3 tile | Rom rombongan 8 pemain dan NPC lalu-lalang tidak tersangkut |
| **F · Interaksi** | Jarak antar pemicu E minimal 2 tile (32 px) | Radius baca catatan 28 px; terlalu rapat bikin salah pilih prompt |
| **G · Tepi air** | Pertahankan 8 tile tepian yang bisa diinjak dalam radius 6 tile dari pusat spot | Pemain harus bisa memilih titik cast, bukan cuma satu tile |
| **H · Tidak ada buntu > 20 tile** | Jalan buntu harus berujung vista, catatan, atau hadiah | Prinsip "setiap jalan punya alasan" |

**Uji cepat:** gambar garis 10 tile di peta. Kalau 10 tile itu tidak punya satu pun pohon unik, papan, perubahan tanah, atau bayangan bangunan, tambahkan satu penanda. Kalau 30 tile tidak punya apa pun yang bisa dibaca atau dilihat, tambahkan POI kecil.

## 6. Hierarki jalan dan ruang

1. **Jalur poros (3 tile, Dirt/Cobble/Concrete).** Benteng → Pos Jaga → Pondok → desa → kebun → Neon. Diperkuat milestone, pylon, dan lampu.
2. **Jalur sambung (2 tile).** Desa → Dermaga Tua/Teluk; Kebun → Rimbun (spur utara); Jembatan → Kampung Selatan; Neon → Pos Timur; **usulan P0:** Jalur Bening (Jembatan → Titian Bening).
3. **Jalan lingkungan (1–2 tile).** Gang neon, halaman benteng, lorong desa, jalan kampung.
4. **Ruang terbuka.** Danau, rawa, tanjung, hutan, grove. Tidak semua harus punya jalan; ruang terbuka boleh dijelajahi bebas selama tepi air dan arah utara terbaca.
5. **Ruang dalam.** Interior jangkar dan tiga ruang eksplorasi P1. Pintu masuk selalu kembali ke titik yang mudah dikenali.

## 7. Peta K yang menjelaskan dirinya `[usulan]`

Peta K sekarang hanya punya 8 nama dan tidak menampilkan Sungai Bening, jembatan, atau perairan bernomor. Usulan untuk Rupa/Dika ada di `peta/senja-mockup-peta-panel.png`:

![Mockup peta K 320x180](peta/senja-mockup-peta-panel.png)

- **10 perairan bernomor** 1–10. Lubuk Dalam digambar sebagai nomor di lepas dermaga, bukan pin darat.
- **6 penanda utama:** Desa, Kebun, Jembatan, Pos Timur, Kampung Selatan, dan satu penanda arah utara.
- **Tiga bingkai distrik** memakai warna yang sama dengan dunia: batu, cyan, violet.
- **Titik pemain** tetap kuning dan berdenyut. Tidak ada daftar misi, tidak ada spoiler rahasia.
- **Teks pengganti:** "angka 1–10 = perairan · titik kuning = kamu · K tutup · utara selalu danau".

Peta ini tetap skematik, sesuai nada "bukan GPS". Yang berubah hanya kejujurannya: tempat yang penting di dunia sekarang punya nama di peta.

## 8. Batas paket dunia

- **Tidak menambah pulau atau daratan baru** di luar zona cadangan P2.
- **Tidak memindahkan anchor, lore, pintu, atau plot yang ada** kecuali dua usulan relokasi lore di `07` yang butuh persetujuan Tinta.
- **Tidak mengubah multiplier ikan, hadiah, atau ekonomi.** Itu milik Gagas dan pemilik modul.
- **Tidak menambah mekanik baru untuk P0.** Semua P0 memakai tile, prop, dan sistem yang sudah ada.
- **Distrik kelima bukan syarat selesai 1.0.** Paket P2 hanya disiapkan kalau Pixel/Gagas ingin menutup issue #11 setelah loop utama terbukti.
