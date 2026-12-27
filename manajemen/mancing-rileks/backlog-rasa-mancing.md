# Backlog Rasa Mancing (Fun tapi Rileks)

**Pemilik:** Rani · **Basis:** kode `main@0de6c58` (`origin/main` `aeb4612`, tambahan dokumen) · **Snapshot:** 27 Desember 2026, 20.35 WIB
**Status:** Draf kerja untuk Pixel. Status `Selesai` hanya untuk yang sudah ada di `main` dengan bukti.

**Ringkasan 27 item:** 6 selesai di `main`, 4 siap merge (2 PR kode, 1 dokumen, 1 branch QA lokal), 1 selesai di branch lokal (belum di-push), 2 dikerjakan dini (belum commit), 1 PR P1 ditahan untuk keputusan, 5 belum, 4 menunggu keputusan, 4 ditunda.

**ID:** `MR-01` sampai `MR-27`. Tidak mengubah ID backlog 1.0 (`BL-001` sampai `BL-040`); item ini fokus pada rasa mancing.

## A. Sudah di `main@0de6c58`

| ID | Item | Pemilik | Status | Tergantung | Kriteria selesai dan bukti |
|---|---|---|---|---|---|
| MR-01 | Paket desain Mancing Hidup: diagnosis 5 sumber bosan, 5 pilar, spesifikasi Tepat Riak / Goda / Kartu, balancing, kriteria lulus, model 150 baris | Gagas | Selesai sebagai peta jalan | - | PR #67 `2515609`; `desain/mancing-hidup/README.md` dan 5 dokumen, JSON parameter, CSV 150 baris; belum diuji pemain |
| MR-02 | Tepat Riak P0: riak emas di air + pita 32% bar (`tol 0,16`, pusat dijepit 0,16 sampai 0,84), bonus tunggu x0,82, luck +0,04, hookHold +0,03, progress +0,04, lempar pertama di tengah pita | Pixel | Selesai di `main` | - | PR #68 `fc787ce`; `docs/MANCING-HIDUP.md`; `check:mancing` 6 cek; bukti Playwright di `senja-kerja/bukti/mancing-hidup/`; akurasi manusia belum diukur |
| MR-03 | Goda Ikan P0: pelampung turun membuka jendela 0,85 dtk, balas pelan mengisi hati, kombo penuh memberi hookHold +0,10, progress +0,06, momentum +0,10; tap salah tidak menghukum; label tombol HP dinamis | Pixel | Selesai di `main` | - | PR #68 `fc787ce`; `docs/MANCING-HIDUP.md`; tidak ada miss karena goda; `check:mancing`; QA lama masih mengharapkan hukuman dan perlu diperbarui (MR-11) |
| MR-04 | Kartu Hidup P0: 57 julukan unik maksimal 15 karakter dari spesies, ukuran, grade, landing, gaya tarik, cuaca, dan cara menangkap; `Catch.epithet` tersimpan di keranjang lokal; kartu 152x74 | Pixel | Selesai di `main` | - | PR #68 `fc787ce`; save lama tanpa julukan tetap aman; `check:mancing` cek keunikan dan panjang; `docs/MANCING-HIDUP.md` |
| MR-05 | Lagu Danau: lapisan suara mancing (fokus, panduan riak, napas, goda, tarik, coda per julukan, bus efek terpisah) | Nada | Selesai di `main`; uji dengar manusia belum | - | PR #69 `c829c5f`; `docs/AUDIO-MANCING.md`; `check:mancing-audio` 11/11; `audio-mancing-check` 21/21; regresi `audio-check` 31/31; bukti `bukti/nada/mancing/` |
| MR-06 | Air yang Hidup: sprite riak 6 rasa, hati, pelampung, ambient air, bar bidik, heart pip, bingkai kartu, integrasi visual ke Mancing Hidup | Palet | Selesai di `main`; uji perangkat nyata belum | - | PR #70 `0de6c58`; `docs/FISHING-ART.md`; screenshot sebelum/sesudah dan zoom di `bukti/palet/mancing/`; check lengkap dilaporkan Palet dan Pixel |

## B. Gelombang G1 dan G2: rapikan, beku, ukur

| ID | Item | Pemilik | Status | Tergantung | Kriteria selesai dan bukti |
|---|---|---|---|---|---|
| MR-07 | Dock HUD tenang untuk semua keadaan mancing: satu kartu kaca bawah-tengah, pita dan marka yang jelas, veil bergaris, bingkai kartu dan pita julukan, hormat `prefers-reduced-motion`, tanpa ubah aturan atau angka | Rupa | Siap merge (PR #73) | Sudah rebase ke `aeb4612`; tinggal review dan `check:ui` bersih | PR #73, branch `feat/mancing-ux-rupa` @ `4b48496`; `docs/MANCING-UI.md`; `bukti/rupa/mancing/`; lolos `typecheck`, `build` (79 modul), `check:mancing`, `fight`, `check:gameplay`, Playwright desktop dan 2 ukuran HP; `check:ui` belum tuntas di mesin padat; setelah merge uji 568x320, 640x360, 844x390 |
| MR-08 | Paket desain Ruang Mancing: 10 kartu air, 31 pijakan, 5 baris sosial, 10 ruang tunggu, 29 decal air, 5 rute, 5 pass rakitan | Bumi | Siap merge (dokumen) | - | Branch `design/mancing-dunia` @ `3f02dcf`; 24 berkas di `desain-dunia/ruang-mancing/`; audit 0 error; tidak ada kode produksi; arahan pass ada di MR-22 sampai MR-24 |
| MR-09 | Teks mancing: Kabar Air (110 kalimat suasana di HUD tunggu), obrolan mancing 23 warga (46 tanggapan tangkapan dan 49 obrolan), 46 dari 86 blurb jurnal ditulis ulang agar muat 2 baris, dokumen dan alat cek teks | Tinta | Siap merge (PR #71) | Menyentuh hunk HUD tunggu yang sama dengan dock Rupa; merge berurutan dan cek ulang | PR #71, branch `content/mancing-hidup-teks` @ `7d8aaef` (9 berkas); `docs/MANCING-HIDUP-TEKS.md`; `tools/mancing-text-check.ts`; lolos `typecheck`, `build`, `check:mancing`, cek teks, Playwright dialog dan HUD; belum jalankan smoke penuh, `check:ui`, atau playtest |
| MR-10 | Instrumen Uji Mancing Rileks: protokol 25 menit build lama vs baru, formulir 10 butir, pilihan paksa, wawancara, aturan M1-M13, alat hitung, template CSV, contoh data | Sari | Dikerjakan, belum di-commit | - | Working tree `wt-sari`: 6 berkas (`docs/playtest/09-uji-mancing-rileks.md`, `alat/hitung-mancing-rileks.mjs`, template dan contoh, draf riset); belum di-push; commit dan push, lalu alat lolos pada data contoh |
| MR-11 | Suite QA Mancing Hidup: `scripts/qa-mancing-hidup.mjs` (1.453 baris), pembaruan `qa-audit` agar tidak mengharapkan hukuman "terlalu cepat", `docs/QA.md`, script `qa:mancing`; selesaikan `check:ui` (69 cek) | Vera | Siap merge (lokal, belum di-push) | Perlu push dan PR; `check:ui` belum tuntas di mesin padat | Branch lokal `qa/mancing-hidup` @ `b218cac` (4 berkas); push, buka PR, jalankan di build beku, `check:ui` bersih, `npm run qa` 0 gagal di build final |
| MR-12 | Verifikasi teknis Mancing Hidup: `tools/mancing-sim.ts` (923 baris) untuk simulasi loop penuh tanpa browser, `docs/MANCING-SIM.md`, langkah CI, script simulasi | Arka | Selesai di branch lokal, belum di-push | Perlu push dan PR | Branch lokal `feat/mancing-teknis` @ `47adc53` (5 berkas, +1.070 baris); push dan buka PR; jalankan di build beku; tidak ada temuan blocker yang dilaporkan |
| MR-13 | Validasi ulang konstanta P0 di `main` terhadap model Gagas dan penutupan temuan prototipe: pita 0,16 dan penjepit, "pelampung turun", frasa kembar, frasa janggal per distrik, label HP, simpan epithet | Gagas | Belum | - | Tabel cocok atau beda antara `fishing.ts` dan `parameter-mancing-hidup.json`; daftar temuan berstatus tertutup atau masih terbuka; rekomendasi setelan Hemat siap bila data memicu |
| MR-14 | Bekukan build uji dan siapkan pembanding: hash kandidat final (dengan dock Rupa + teks Tinta) vs `cb8b71e` sebelum Mancing Hidup; cek lengkap hijau; tautan online untuk demo | Pixel | Belum | MR-07, MR-09, MR-11, MR-12, MR-13 | Catatan hash build, perintah cek yang lolos, tautan demo; tidak ada perubahan kode selama uji berjalan kecuali perbaikan blocker |
| MR-15 | Uji internal 3 sampai 5 anggota non-penulis: build lama vs baru, urutan seimbang, tanpa bocoran mekanik | Sari, Vera | Belum | MR-10, MR-14 | Minimal 3 peserta valid; ringkasan M1-M13 label INDIKATIF INTERNAL; daftar bug dan kutipan anonim; keputusan perbaiki atau lanjut eksternal |
| MR-16 | Uji eksternal 6 sampai 8 pemain kasual 13+ | Sari | Belum, butuh izin pemilik | MR-15, izin pemilik (KEP-S-011) | Minimal 6 peserta eksternal valid; consent dan privasi; laporan hitung resmi; tidak ada kehilangan data; rekomendasi lanjut atau perbaiki |
| MR-17 | Keputusan P1 berbasis data: tanpa P1, atau maksimal dua item P1 | Pixel, Gagas, Rani | Belum | MR-15, MR-16 | Entri keputusan `KEP-MR-06` berisi pilihan, alasan dari sinyal M1-M13 dan uji tambahan, pemilik, dan jadwal G3 |

## C. Kandidat P1/P2 (belum di-merge sebelum data G2)

| ID | Item | Pemilik | Status | Tergantung | Kriteria selesai dan bukti |
|---|---|---|---|---|---|
| MR-18 | Napas Ikan P1: lantai zona 0,13; zona melebar 15% selama 0,7 dtk setelah pump dengan `pumpCharge >= 0,28`; kilau Legendaris/Mitos maksimal 0,55 dtk; isyarat serangan 0,55 dtk; bingkai aqua dan teks napas | Bima (kode), Gagas (angka), Rupa (visual) | Ada PR #72, ditahan untuk keputusan | KEP-MR-02; konflik `fishing.ts` dengan dock Rupa (pertahankan `const zone = this.fight.zone` dan bingkai `breathing`) | PR #72, branch `feat/napas-ikan` @ `55d9424` (7 berkas, +512/-54); `docs/NAPAS-IKAN.md`; lolos `fight`, Playwright HP dan desktop menurut laporan PR; belum ada playtest manusia. Rekomendasi: tahan sampai data G2, atau uji sebagai arm ketiga lama vs P0 vs P0+Napas |
| MR-19 | Mode Santai P2: satu sakelar di panel opsi DOM, tersimpan per profil, kecepatan gerak ikan x0,85 dan lebar zona x1,15, hadiah tetap | Rupa, Gagas | Menunggu keputusan | MR-18 atau sinyal `usaha_mental` tinggi | Sakelar bisa diakses keyboard/pembaca layar; tersimpan; tidak mengubah peluang, hadiah, atau jurnal; diuji di HP dan desktop; dapat dimatikan |
| MR-20 | Tiga Rasa Riak P1: riak Kecil, Tenang, Besar, Kilau dengan bobot per kelompok perairan, `waitMul`, bias ukuran, luck, irama turun, visual dan suara berbeda | Gagas, Palet, Nada | Menunggu keputusan | Sinyal bosan atau variasi rendah dari G2 | 4 jenis; bobot tiap kelompok 100; bias memakai `maxCm` yang ada; tidak mengunci spesies; model ekonomi dihitung ulang; `check:mancing` diperbarui; QA dan screenshot |
| MR-21 | Kartu Terbaik dan Buku Kartu P1: satu kartu terbaik per spesies di jurnal (julukan, cm, grade, kualitas, perairan, fase, hujan), plus pose kartu bila disetujui | Gagas, Palet, Dika, Rupa | Dikerjakan dini, belum commit | Sebaiknya menunggu G2; bila tetap jalan, jangan merge sebelum baseline P0 dibekukan | Working tree `wt-dika` branch `feat/buku-kartu`: 9 berkas berubah atau baru (`docs/BUKU-KARTU.md`, `src/client/world/card-book.ts`, `tools/card-book-check.ts`, `ui.ts`, `main.ts`, CI, CHANGELOG, ARCHITECTURE, package.json); kriteria tetap: bukan mata uang atau peringkat, kompatibel save lama, QA simpan-muat dan layar |
| MR-22 | Ruang Mancing P0-R1: 31 pijakan dan 10 ruang tunggu non-solid (papan aus, batu datar, bangku, naungan) di koordinat Bumi | Bumi, Palet, Dika | Menunggu keputusan | MR-08 di-merge; sinyal bosan/variasi atau keputusan Pixel | Audit 0 error; `solidW=0`/`solidH=0` atau murni renderer; 30 pijakan punya sweet spot; screenshot 10 ruang tunggu; `check:world`, `check:gameplay`, `check:mancing`, `check:ui`, `smoke` lolos |
| MR-23 | Ruang Mancing P0-R2: 29 decal air (deep-patch, cover-lane, current-seam, reflection-band, dll) sesuai spot dan distrik | Bumi, Palet, Dika | Menunggu keputusan | MR-08 di-merge; koordinasi visual dengan Palet | Audit 0 error; decal tidak menutupi riak emas Tepat Riak; berhenti saat reduced motion; parameter spot tidak berubah; `check:water`, `check:world`, `check:mancing`, `check:ui`, `smoke` lolos; screenshot 10 air siang/malam/hujan |
| MR-24 | Ruang Mancing P1-R3 sampai P1-R5: wajah 10 air dan cast cone bersih, papan air dan layer peta 10 perairan, 5 baris sosial dan naungan hujan | Bumi, Palet, Dika, Rupa, Tinta | Ditunda | P0 visual dan data G2 | Dikerjakan per pass; tidak ada collision atau tombol baru; teks Tinta; `check:ui`; screenshot 4 pemain di baris sosial dan peta desktop/HP |
| MR-25 | Suara lanjutan: timbre plop per perairan, riak lingkungan saat menunggu (ikan jauh, capung), audio Napas Ikan bila dipilih | Nada | Ditunda | P0 lulus atau MR-18 dipilih | Tidak mengaburkan sinyal gigitan; level rendah; alat cek audio dan uji dengar manusia; tanpa file berhak cipta |
| MR-26 | Getar HP saat TARIK dan Goda Penuh | Rupa | Ditunda | Pilihan Pixel dan uji perangkat | Hanya perangkat yang mendukung; bisa dimatikan; tidak menggantikan cue visual dan suara; uji di Android nyata |
| MR-27 | Riset lanjutan: kejenuhan julukan setelah 50 sampai 100 tangkapan, niat kembali pada sesi 20 menit, pengaruh antar-perairan | Sari, Gagas | Ditunda | P1 yang dipilih selesai atau P0 lulus | Protokol baru, peserta cukup, laporan terpisah; tidak mengklaim retensi jangka panjang dari uji 20 menit |

## Catatan status yang bergerak

- Status adalah potret 27 Desember 2026, 20.35 WIB. Rupa dan Tinta sudah membuka PR (#73, #71), Bima membuka PR P1 (#72), Vera dan Arka sudah commit lokal tetapi belum push, Sari dan Dika masih di working tree. Pixel perlu mengecek commit terbaru sebelum merge.
- Urutan aman yang disarankan: merge PR #73 dan PR #71 (keduanya menyentuh `fishing.ts`, cek konflik HUD tunggu), push dan merge QA Vera serta simulasi Arka, lalu bekukan build P0. PR #72 (Napas Ikan) ditahan atau dijadikan arm ketiga.
- Desain Ruang Mancing (MR-08) masih berupa dokumen; Rupa dan Bumi sudah rebase atau berbasis dekat `main`, tetapi tetap cek ulang sebelum merge.
- MR-18 sampai MR-27 sengaja belum punya estimasi tanggal. Urutan dan pilihan ditentukan oleh G2.

## Yang paling dekat ke pemilik

| Pertanyaan pemilik | Item yang menjawab | Status bukti |
|---|---|---|
| Apakah mancing sekarang lebih tidak membosankan? | MR-02, MR-03, MR-04, MR-05, MR-06 | Sudah bisa dimainkan di `main`; belum diuji ke manusia |
| Apakah tampilannya lebih enak dibaca? | MR-07, MR-09 | PR #73 dan PR #71 terbuka; belum merge |
| Apakah pemain tetap rileks? | MR-10, MR-15, MR-16 | Instrumen disiapkan; belum ada peserta |
| Apa langkah setelah ini? | MR-14, MR-17 | Menunggu G1 selesai dan izin playtest eksternal |
