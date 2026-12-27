# Mancing Hidup: Tepat Riak, Goda Ikan, Kartu Hidup

Rombak rasa mancing supaya menunggu ikan tidak cuma diam dan mengejar bar.
Tiga momen kecil ini memakai tombol yang sudah ada (`Spasi` / tombol besar HP),
tidak menambah tombol, bar baru, mata uang, quest, atau dependensi, dan boleh
diabaikan total. Kalau pemain cuma mau lempar, tunggu, TARIK, lalu tahan dan
lepas seperti V2, aturan intinya tetap sama.

Paket desain dan model angkanya ada di [desain/mancing-hidup](../desain/mancing-hidup/README.md)
(karya Gagas, sudah di-merge ke `main` lewat PR #67). Dokumen ini mencatat apa
yang benar-benar dirakit di kode.

## Tiga lapis

### 1. Tepat Riak (sebelum lempar)
- Saat mulai aim, air di depan pemain punya satu titik riak bercahaya. Di bar
daya muncul pita emas di jarak yang sama. Pita selebar 32% bar (`tol = 0,16`)
dan pusatnya selalu dijepit ke `[0,16, 0,84]`, jadi tidak pernah menyusut di
ujung bar.
- Lepas tombol saat penanda putih ada di pita emas. Kalau kail benar-benar
mendarat di dekat riak, dapat bonus ringan: tunggu gigitan x0,82, peluang grade
+0,04, `hookHold` +0,03, dan progress awal +0,04.
- Meleset tidak dihukum. Lemparan tetap jalan seperti biasa, tanpa riak dan
tanpa bonus. Kalau tidak ada air yang terjangkau di depan, pita tidak muncul.
- Pemain baru (`caught === 0`) selalu mendapat riak di bagian tengah pita daya
(0,42 sampai 0,58), dan tunggu gigitan pertama dibatasi maksimal 4,5 detik agar
tiga lapis langsung terlihat di menit pertama. Spesies dan grade tidak diubah.

### 2. Goda Ikan (saat pelampung turun)
- Ikan tetap mendatangi umpan seperti V2. Bedanya, setiap kali pelampung turun
(sebelum `TARIK!`), muncul hati emas di atas pelampung dan jendela balas 0,85
detik. Tekan tombol sekali untuk membalas pelan.
- Satu balasan per turun. Hati penasaran di bawah layar terisi sampai jumlah
turun dikurangi satu. Balasan tidak menambah jumlah turun dan tidak mengubah
peluang ikan.
- Kombo penuh memberi `hookHold` +0,10, progress awal +0,06, dan momentum awal
+0,10 saat kail kena. Bonusnya dibatasi 0 sampai 1.
- Tidak ada hukuman: tekan sebelum pelampung turun cuma memunculkan pesan
sabar, melewati jendela cuma menutup jendela itu, kombo tidak turun, dan ikan
tetap lanjut ke `TARIK!` sendiri. Jumlah turun minimum 2 supaya selalu ada satu
kesempatan membalas.
- Istilah yang dipakai di layar: **pelampung turun**, bukan kata daerah.

### 3. Kartu Hidup (setelah dapat ikan)
- Setiap tangkapan mendapat julukan pendek (maksimal 15 karakter) yang dihitung
dari spesies, ukuran, grade, kualitas landing, gaya tarik ikan, cuaca, dan cara
menangkap: `Si Penasaran` untuk kombo goda penuh, `Tepat Riak` untuk lemparan
emas, dan julukan lain seperti `Si Paling Gede`, `Kawan Hujan`, atau
`Tukang Selam`.
- Kartu diperbesar dari 132x62 menjadi 152x74 supaya julukan muat. Ekonomi,
koin, grade, dan isi jurnal tidak berubah.
- `Catch.epithet` opsional. Julukan ikut tersimpan di keranjang lokal
(`senja.farm.v1`); save lama tanpa julukan tetap dimuat dan baris julukan
sekadar dilewati.

## Yang ikut dirapikan
- Baris bantuan keyboard (`spasi`) dan bantuan HP menyebut goda dan cara
menekan saat pelampung turun.
- Saat ada aktivitas mancing (aim sampai kartu), baris tutorial bawah dan pil
room di layar ikut menyingkir supaya pita emas, teks, dan hati tidak bertabrakan.
- Tombol besar HP (`#t-cast`) ikut berubah label sesuai keadaan: `LEMPAR` ->
`LEPAS` -> `TUNGGU` -> `GODA` -> `TARIK!` -> `TAHAN` -> `LANJUT`. Saat jendela
goda terbuka atau `TARIK!`, tombol menyala emas. Id, ukuran, dan tombol `Spasi`
tetap sama, dan label kembali `LEMPAR` saat senggang supaya alur pembuat
karakter serta tes UI lama tidak berubah.
- Petunjuk bawah kartu di HP menjadi `ketuk LANJUT`.
- `window.__fish()` ditambahkan sebagai pembaca ringan untuk uji Playwright
yang mengikuti reel tiap frame tanpa membangun seluruh `__dbg()`.

## Angka yang dipakai

| Hal | Nilai |
|---|---|
| Lebar pita Tepat Riak | `SWEET_POWER_TOL = 0,16` (total 32% bar) |
| Pusat pita | dijepit ke `[0,16, 0,84]` lewat `sweetPowerFor()` |
| Radius mendarat di riak | 12 px dari titik riak, ditambah syarat daya di pita |
| Bonus Tepat Riak | tunggu x0,82; luck +0,04; `hookHold` +0,03; progress +0,04 |
| Jendela Goda | `GODA_WINDOW = 0,85` detik |
| Balasan maksimum | `nibbleNeed - 1` (minimal 1 karena `nibbleNeed >= 2`) |
| Bonus Goda penuh | `hookHold` +0,10; progress +0,06; momentum +0,10 |
| Kartu | 152x74; julukan <= 15 karakter; tanpa em dash |

Semua bonus hanya menambah sedikit awal yang baik. Tidak ada perubahan pada
peluang spesies, tabel grade, harga, hadiah, pesanan, jurnal, atau kondisi alat.

## Teks dan suasana (Tinta)
Ditambahkan di atas P0 tanpa mengubah angka atau aturan main. Rincian dan kit
teks P1 ada di [MANCING-HIDUP-TEKS.md](MANCING-HIDUP-TEKS.md).
- **Kabar Air** (`src/client/game/water-kabar.ts`): saat situasi `wait`, slot
  `...` di HUD berisi satu kalimat suasana dari tempat, fase waktu, dan hujan
  (110 baris untuk 7 spot, 3 distrik, dan air terbuka; lebar maksimal 196 px).
  Murni suasana, tanpa petunjuk atau bonus.
- **Obrolan mancing warga** (`cast.ts`, `dialogue.ts`): 23 warga punya 46
  tanggapan tangkapan terakhir (`own.fish`, `{f}`) dan 49 obrolan mancing
  (`own.fishTalk`), ditambah topik kecil `mancing`. NPC tanpa kartu tetap
  memakai pool register.
- **Blurb jurnal**: seluruh 86 blurb ikan dan temuan kini muat dua baris di
  lembar detail (92 px); sebelumnya 46 terpotong, termasuk Koi Pusaka yang
  empat baris. Tidak ada perubahan id, harga, ukuran, bobot, atau peluang.
- Cek teks murni: `npx tsx tools/mancing-text-check.ts`.

## Berkas yang disentuh
- `src/client/game/fishing.ts`: konstanta dan fungsi murni (`sweetPowerFor`,
  `sweetBand`, `godaBonusFor`, `epithetFor`), state aim/nibble/bite, HUD, riak
di dunia, hati, kartu, dan `window.__fish` lewat `main.ts`.
- `src/client/game/ui.ts`: baris bantuan dan penyingkiran pil room saat mancing.
- `src/client/engine/touch.ts`: label dan sorotan tombol HP.
- `src/client/main.ts`: `__fish()`, `fishingBusy`, dan sinkronisasi tombol HP.
- `src/client/game/farm.ts`: simpan/muat `epithet` opsional.
- `index.html`: gaya tombol HP saat siap (`#t-cast.ready`).
- `tools/mancing-check.ts` + `npm run check:mancing`: 6 pemeriksaan murni (bonus goda, pita 32% dan penjepitannya, panjang serta keunikan 57 julukan, determinisme, dan simpan/muat keranjang).

## Cek yang dijalankan
Lihat `senja-kerja/bukti/mancing-hidup/CATATAN.md` untuk log dan tangkapan layar.
Ringkasnya: `typecheck`, `build`, `fight` (`all good`), `check:gameplay` (9),
`check:water`, `check:world` (62), `check:mancing` (6), Playwright desktop/HP
untuk Tepat Riak, Goda, kartu, dan jalur tanpa balasan, serta `check:ui`,
`audio-check`, dan `smoke` bila mesin bersama sedang cukup lega.

## Belum dikerjakan (usulan P1 dari paket desain)
- Tiga rasa riak (Kecil, Tenang, Besar, Kilau) dan variasi visual per distrik.
- Kartu Terbaik di jurnal dan Buku Kartu yang tersimpan lintas room.
- Napas Ikan dan Mode Santai pada reel.
- Uji rasa ke manusia: bandingkan main lama vs Mancing Hidup bersama 3 sampai 5
orang internal dulu. Semua klaim "lebih hidup" dan "lebih santai" masih
hipotesis desain sampai ada data penguji.
