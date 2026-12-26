# Habitat Ikan dan Peta Konten Senja (basis Fishing Gameplay V2)

**Status:** Draf konten `[usulan]` · v2.0 · **belum dirakit, belum diuji** · Gagas · 26 Des 2026
**Basis:** `mancing-senja/senja@a69eb9c`; data lengkap 86 baris ada di `tabel/matriks-habitat-86.csv`; angka mesin di `tabel/parameter-desain.json`.

## 1. Prinsip

1. **Setiap ikan punya rumah.** Setiap dari 80 ikan punya minimal satu perairan yang mengali bobotnya di atas 1, dan di sana peluang terbaiknya ≥ 2% (kasus terbaik: fase & musim yang tepat, tanpa umpan, feeding normal, hujan 0, ukuran kail Sedang).
2. **Air dalam = uang, air dangkal = cepat & temuan, distrik = identitas.** Teluk Eceng menghidupi ikan kecil, temuan, dan pesanan cepat; Tanjung/Lubuk menghidupi penghasilan besar; tiga distrik menghidupi keluarga ikan genre yang tidak ada di tempat lain.
3. **Temuan bukan spesies.** Enam barang temuan dipisah dari hitungan 80 ikan, dibuat mudah ditemukan di air dangkal, dan tidak lagi menjadi penghalang koleksi.
4. **Nama sudah menunjuk rumah.** Sebagian besar ikan "tanpa rumah" sebenarnya sudah bernama khas distrik (Solder, Kunci, Lentera, Gabus Raja, dan lain-lain). Paket ini hanya memasukkan mereka ke tabel yang memang sudah tersedia.
5. **Kompatibel dengan V2.** Pengali habitat bekerja sebelum pengali cuaca, feeding window, umpan, dan ukuran kail V2. Tidak ada efek V2 yang diubah; matriks ini hanya melengkapi "dari mana ikan berasal".

**Hasil model sebelum vs sesudah:**

| Ukuran | Sebelum `[terukur]` | Sesudah usulan `[usulan]` |
|---|---:|---:|
| Ikan dengan pengali habitat | 28 dari 80 | **80 dari 80** |
| Peluang terbaik ikan (min / median / maks) | 1,19% / 2,48% / 8,55% | **2,16% / 3,91% / 7,31%** |
| Perkiraan lempar untuk semua ikan (kasus terbaik) | ±4.000+ (termasuk temuan) | **±2.190** (±10 jam mancing murni; 12–18 jam realistis) |
| Peluang terbaik barang temuan | 0,41–0,86% | **4,05–7,93%** |
| Perairan yang menjadi "rumah terbaik" minimal 1 ikan | 5 | **10** (semua perairan) |

## 2. Sepuluh perairan dan perannya

EV & koin/menit memakai model `04` (joran Bambu, tanpa umpan, landing `rapi`, 13,85 dtk tetap, musim Semi). `cover`/`abrasion`/`current` adalah nilai V2 `[terukur]` yang menjelaskan risiko tiap perairan.

| Perairan | `biteMul` | Risiko V2 (cover / abrasi / arus) | EV malam usulan | Koin/menit malam | Ikan khas (habitat terbaik) | Porsi temuan (siang) | Peran |
|---|---:|---|---:|---:|---|---:|---|
| Dermaga Tua | 1,00 | 0,18 / 0,18 / 0,08 | 193 | 578 | 2: Koi Bara, Ikan Matahari | 16% | Spot awal aman; tahap 2 Pemulihan menaikkan ikan ≥ 70 di sini |
| Teluk Eceng | 0,70 | 0,82 / 0,12 / 0,03 | 121 | 398 | 9: Tambakan, Genggehek, Betok, Sepat Siam, Sepat, Beunteur, Wader Pari, Paray, Lukas | 23% | Paling cepat; pesanan ikan kecil & berburu temuan; rawan nyangkut |
| Tanjung Batu | 1,15 | 0,14 / 0,88 / 0,18 | 279 | 800 | 8: Hampala Raja, Belut Senja, Jambal, Bawal, Arwana, Toman, Belida, Patin | 2% | Spot dalam seimbang; ikan besar; abrasif ke senar |
| Muara Sungai | 0,95 | 0,24 / 0,22 / 0,76 | 190 | 579 | 11: Nilem, Kelabau, Tengadak, Gurame, Jelawat, Tawes, Nila, Hampala, Lais, Baung, Keting | 13% | Sungai bertemu danau; ikan ukuran sedang; arus |
| Sungai Bening | 0,90 | 0,20 / 0,16 / 0,58 | 156 | 481 | 10: Bader, Wader, Seluang, Betutu, Sidat Muda, Sili, Betik Api, Ikan Kaca, Betik Bulan, Udang Galah | 15% | Benih sungai & arus tenang |
| Rawa Teduh | 1,05 | 0,90 / 0,30 / 0,05 | 229 | 676 | 5: Gabus Raja, Lele Bulan, Gabus, Kepiting Rawa, Lele | 13% | Gabus, lele, toman; hasil tinggi; cover tinggi |
| Lubuk Dalam | 1,25 | 0,10 / 0,38 / 0,32 | 291 | 812 | 4: Sidat Cahaya, Bintang Air, Ikan Hantu, Sirip Kaca | 8% | Puncak penghasilan; tunggu paling lama |
| Parit Benteng Lama | 1,00 | 0,08 / 0,05 / 0,04 | 191 | 574 | 10: Koi Pusaka, Ikan Panji, Koi Benteng, Gurami Batu, Ikan Kunci, Ikan Lonceng, Belut Parit, Lele Menara, Ikan Perisai, Lele Zirah | 9% | Distrik Benteng Lama; sisa ikan benteng |
| Dermaga Neon | 1,00 | 0,08 / 0,05 / 0,04 | 208 | 625 | 11: Ikan Glitch, Pari Neon, Nikel Mas, Lele Voltase, Ikan Pendingin, Ikan Kabel, Ikan Statik, Bawal Krom, Sirip Panel, Ikan Solder, Krom Sirip | 11% | Distrik Dermaga Neon; hasil elektronik |
| Kolam Rimbun Cahaya | 1,00 | 0,08 / 0,05 / 0,04 | 232 | 694 | 10: Naga Nila, Ikan Purnama, Ikan Doa, Ikan Bisik, Ikan Rembulan, Ikan Lentera, Sisik Kabut, Naga Nila Muda, Ikan Akar, Sisik Embun | 8% | Distrik Rimbun Cahaya; ikan sihir |

Catatan: perairan distrik memakai spot bawaan `kolam` (`depth` 0,35, cover 0,08, abrasi 0,05, arus 0,04) dan pengali distrik.

## 3. Keluarga ikan distrik

| Distrik | Ikan khas | Nilai dasar | Tema |
|---|---|---:|---|
| **Benteng Lama** (parit) | Lele Zirah, Koi Benteng, Ikan Panji, Ikan Kunci, Koi Pusaka, Ikan Lonceng, Ikan Perisai, Lele Menara, Belut Parit, Gurami Batu | 52–132 | Baja tua, panji, kunci, lonceng, penjaga |
| **Dermaga Neon** | Krom Sirip, Ikan Statik, Nikel Mas, Ikan Solder, Sirip Panel, Ikan Kabel, Pari Neon, Ikan Glitch, Bawal Krom, Lele Voltase, Ikan Pendingin | 64–176 | Logam, listrik, kabel, pendingin, glitch |
| **Rimbun Cahaya** | Sisik Embun, Ikan Rembulan, Naga Nila, Ikan Lentera, Sisik Kabut, Ikan Akar, Ikan Doa, Naga Nila Muda, Ikan Purnama, Ikan Bisik, Sidat Cahaya (×1,8) | 72–206 | Bulan, embun, akar, doa, cahaya |
| **Danau & sungai** | Lihat tabel 2: 7 spot bernama, masing-masing 2–11 ikan khas | 7–165 | Ikan air tawar Nusantara + ikan aneh air dalam (Bintang Air, Ikan Hantu) |

## 4. Perubahan tabel pengali

Pengali baru **ditambahkan** ke tabel yang sudah ada; pengali lama yang tidak disebut tetap berlaku. Contoh: `kromsirip ×3,4` di Neon tetap, lalu ditambah delapan ikan lain. Semua kunci adalah `id` di `SPECIES`.

### 4.1 Distrik (`districts.ts` → `fish`)

- **Benteng Lama (`benteng`) tambah:** `ikankunci ×3,0; koipusaka ×2,8; lelemenara ×2,8; ikanlonceng ×2,8; ikanperisai ×3,0; belutparit ×3,2; guramibatu ×2,6; lele ×1,6; bawal ×1,2`.
  *Lama tetap:* belida 2,4; gabus 2,0; patin 1,8; duskeel 1,6; lelemail 3,2; koibenteng 3,0; ikanpanji 2,6; seluang 0,5; sunfish 0,4.
- **Dermaga Neon (`neon`) tambah:** `ikansolder ×3,2; sirippanel ×3,0; ikankabel ×3,0; parineon ×2,6; ikanglitch ×2,4; bawalkrom ×2,8; lelevoltase ×3,0; ikanpendingin ×2,8`.
  *Lama tetap:* kromsirip 3,4; ikanstatik 3,0; nikelmas 2,6; glassfin 2,0; bawal 1,6; kaleng 2,2; wader 0,4; jelawat 0,3; sunfish 0,2.
- **Rimbun Cahaya (`rimbun`) tambah:** `ikanlentera ×3,2; sisikkabut ×3,0; ikanakar ×3,0; ikandoa ×2,6; naganilamuda ×2,8; ikanpurnama ×2,2; ikanbisik ×3,0; sidatcahaya ×1,8`.
  *Lama tetap:* ikanrembulan 3,4; sisikembun 3,0; naganila 2,4; bintangair 2,6; ikanhantu 2,0; glassfin 1,8; kaleng 0,2; oldboot 0,2.

### 4.2 Spot (`spots.ts` → `mult`, tambah field `biteMul`)

- **Dermaga Tua (`dermaga`) tambah:** `biteMul 1,00`; `emberkoi ×3,2; sunfish ×2,2; bawal ×2,0; jambal ×1,8; tawes ×1,6; nila ×1,4; oldboot ×2,5; papandermaga ×4,0; botolkaca ×2,0`.
- **Teluk Eceng (`teluk`) tambah:** `biteMul 0,70`; `waderpari ×3,2; paray ×3,2; beunteur ×3,0; sepatsiam ×2,8; genggehek ×2,8; tambakan ×2,4; moonperch ×1,8; kepitingrawa ×2,0; ikankaca ×1,6; lukas ×2,6; oldboot ×4,0; kaleng ×4,0; botolkaca ×4,0; jaringsobek ×4,0; rantaikarat ×4,0; papandermaga ×0,5`.
- **Tanjung Batu (`tanjung`) tambah:** `biteMul 1,15`; `toman ×2,2; gabusraja ×2,2; jambal ×2,2; sidatcahaya ×1,6; hampalaraja ×1,6; kaleng/oldboot/botolkaca/jaringsobek/rantaikarat/papandermaga ×0,2`.
- **Muara Sungai (`muara`) tambah:** `biteMul 0,95`; `patin ×2,0; lais ×3,0; baung ×2,8; kelabau ×2,6; tengadak ×2,2; gurame ×2,2; keting ×2,0; nilem ×2,2; kaleng ×2,5; botolkaca ×2,5; jaringsobek ×2,5; oldboot ×1,5`.
- **Sungai Bening (`sungai`) tambah:** `biteMul 0,90`; `sidatmuda ×3,4; betikapi ×3,2; udanggalah ×3,0; ikankaca ×3,0; moonperch ×2,8; sili ×2,6; betutu ×2,4; baung ×2,2; keting ×2,0; kepitingrawa ×1,6; lele ×1,2; gabus ×1,0; bader ×2,4; jaringsobek ×2,5; botolkaca ×2,5; kaleng ×2,0; oldboot ×1,5`.
- **Rawa Teduh (`rawa`) tambah:** `biteMul 1,05`; `lelebulan ×3,4; gabusraja ×3,0; toman ×2,4; betutu ×2,2; sili ×2,0; baung ×2,2; kepitingrawa ×2,4; jaringsobek ×2,5; oldboot ×2,5; rantaikarat ×2,0; kaleng ×1,5`.
- **Lubuk Dalam (`lubuk`) tambah:** `biteMul 1,25`; `sidatcahaya ×1,8; kaleng ×0,15; oldboot ×0,15` (dua terakhir menurunkan dari 0,3).
- **Default (`DEFAULT_SPOT`):** `biteMul 1,00` untuk perairan distrik.

`biteMul` dipakai di `fishing.ts` V2 pada `biteAt`: `(2.4 + acak×7.5) × rodStats().waitMul × rainActivity × castLane.waitMul × feeding.waitMul × spot.biteMul`.

### 4.3 Temuan (`oldboot`, `kaleng`, `jaringsobek`, `botolkaca`, `rantaikarat`, `papandermaga`)

- Bobot dasar `[1, 1, 0,8–1, 0,8–1]` → **`[4,0; 4,0; 3,2; 3,2]`** (pagi, siang, senja, malam), termasuk Rantai Karat.
- Pengali perairan dangkal seperti di 4.2 (Teluk ×4; Dermaga ×2–4; Sungai/Muara/Rawa ×1,5–2,5; Tanjung/Lubuk ×0,15–0,3).
- **Tidak dihitung sebagai spesies** di jurnal, papan, dan milestone. Jurnal menampilkan `80 ikan + 6 temuan`; `speciesCount` di protokol hanya ikan.
- Di air dangkal siang, temuan mengisi ±13–23% tangkapan; di Tanjung hanya ±2%. Ini disengaja: air dangkal adalah tempat mencari temuan.

## 5. Peta 80 ikan per habitat terbaik

Daftar ini adalah "rumah terbaik" hasil model (fase & musim terbaik masing-masing ada di CSV, kolom `habitat_utama_usulan`).

| Habitat | Jumlah | Ikan |
|---|---:|---|
| Muara Sungai | 11 | Kelabau, Hampala, Baung, Lais, Tengadak, Gurame, Jelawat, Tawes, Keting, Nila, Nilem |
| Dermaga Neon | 11 | Ikan Glitch, Pari Neon, Nikel Mas, Lele Voltase, Ikan Pendingin, Ikan Kabel, Ikan Statik, Bawal Krom, Sirip Panel, Ikan Solder, Krom Sirip |
| Sungai Bening | 10 | Betutu, Sidat Muda, Sili, Betik Api, Ikan Kaca, Betik Bulan, Udang Galah, Bader, Wader, Seluang |
| Parit Benteng Lama | 10 | Koi Pusaka, Ikan Kunci, Ikan Panji, Ikan Lonceng, Koi Benteng, Belut Parit, Lele Menara, Ikan Perisai, Gurami Batu, Lele Zirah |
| Kolam Rimbun Cahaya | 10 | Naga Nila, Ikan Purnama, Ikan Doa, Ikan Bisik, Ikan Rembulan, Ikan Lentera, Sisik Kabut, Naga Nila Muda, Ikan Akar, Sisik Embun |
| Teluk Eceng | 9 | Tambakan, Lukas, Genggehek, Betok, Sepat Siam, Sepat, Beunteur, Wader Pari, Paray |
| Tanjung Batu | 8 | Arwana, Toman, Hampala Raja, Belida, Jambal, Belut Senja, Bawal, Patin |
| Rawa Teduh | 5 | Gabus Raja, Lele Bulan, Gabus, Kepiting Rawa, Lele |
| Lubuk Dalam | 4 | Sidat Cahaya, Bintang Air, Ikan Hantu, Sirip Kaca |
| Dermaga Tua | 2 | Koi Bara, Ikan Matahari |

**Ikan tersulit setelah usulan** (tetap layak dikejar, kasus terbaik): Sirip Kaca 2,16% (±46 lempar), Kepiting Rawa 2,24% (±45), Nikel Mas 2,25% (±45), Ikan Panji 2,36% (±42), Bintang Air 2,46% (±41), Arwana 2,46% (±41), Gurami Batu 2,52% (±40), Ikan Lonceng 2,52% (±40). Semua ikan berada di rentang 2,16–7,31%.

## 6. Celah konten lain dan usul singkat

| Celah | Pemilik | Usul untuk dikerjakan pemiliknya |
|---|---|---|
| 4 catatan sejarah tambahan (issue #4) | Tinta | Empat tema yang menempel ke sistem baru: (1) catatan penjaga benteng tentang Koi Pusaka dan kunci parit; (2) log stasiun Neon tentang ikan yang berubah karena air hangat; (3) legenda Naga Nila di Rimbun; (4) catatan warga tentang malam ketika lampion dinyalakan pertama kali (asal Malam Lampion). Boleh saling bertentangan seperti 16 catatan yang ada. |
| Kalimat warga lebih banyak (issue #3) | Tinta | Tambah 2–3 kalimat per topik yang ada; tambah topik "pesanan" (9–12 template) dan "hadiah" (6–8 template) agar memori `gift` dari Pesanan Warga terasa. |
| 5 distrik (issue #11) | Bumi, Palet, Tinta | Belum perlu untuk "selesai". Bila dikerjakan: usul genre "pelabuhan nelayan tua" atau "kota hujan" dengan 8–10 ikan khas baru di tabel distrik; jangan menyentuh renderer/roll. |
| Musim untuk tanaman | Gagas (P2) | Sengaja tidak dipakai di P0/P1: semua tanaman tumbuh sepanjang tahun agar kebun tidak pernah menghukum. Bila nanti ditambah, pakai pengali `growMul` musiman, bukan melarang tanam. |
| Cuaca per musim | Gagas/Dika (P2) | Hujan sekarang acak 25% tiap 90–270 dtk dan tidak terikat musim. Cukup; bila diubah, ikat peluang hujan ke musim (Dingin lebih sering) tanpa mengubah efek menyiram. |
| Catatan lapangan cuaca V2 | Bima/Tinta | V2 sudah membuka catatan cuaca setelah 3 tangkapan spesies yang sama. Bila Pesanan Warga memakai `{fase}`/`{perairan}`, teksnya cukup memakai data CSV; tidak perlu sistem catatan baru. |

## 7. Kriteria lulus konten

- Menjalankan `python3 alat/bangun-data-desain.py`: 86 baris (80 ikan + 6 temuan); 0 ikan tanpa pengali (kolom `boost_sekarang` digabung `boost_usulan`); peluang terbaik semua ikan ≥ 2%; total `perkiraan_lempar_usulan` 80 ikan ≤ 2.400; semua temuan ≥ 3%.
- Di build: memancing 30 lempar di Teluk pagi menghasilkan minimal 1 barang temuan (uji asap); tidak ada ikan yang muncul dengan peluang > 15% di perairan mana pun (uji 200 lempar per perairan).
- Hitungan `80 ikan` di jurnal dan papan bertambah hanya saat ikan baru tertangkap, bukan temuan; menangkap semua 6 temuan tidak memicu milestone spesies.
- Semua nama di CSV cocok dengan `SPECIES[].id` di repo; tidak ada salah ketik id.

## 8. Cara mengecek ulang

1. Jalankan `python3 bangun-data-desain.py --cetak` dari folder `alat/`.
2. Bandingkan kolom `boost_sekarang` + `boost_usulan` dengan tabel `spots.ts` dan `districts.ts` di repo sebelum dirakit (bisa ada perubahan dari PR lain).
3. Untuk tiap perairan, hitung ulang EV dengan rumus di `04-balancing-dan-tabel-angka.md`; selisih > 10% dari tabel berarti tabel multiplier berubah dan perlu ditinjau Gagas.
