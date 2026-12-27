# Mancing Rileks: Paket Produk "Fun tapi Rileks"

**Pemilik dokumen:** Rani (Produser, Studio Pixel) · **Status:** Draf kerja untuk Pixel dan pemilik
**Basis:** kode `main@0de6c58` (`origin/main` `aeb4612`, tambahan dokumen) · **Snapshot:** 27 Desember 2026, 20.35 WIB
**Branch:** `docs/rencana-mancing-rileks` (worktree `senja-kerja/wt-rani`) · **Sifat:** dokumen saja, tanpa perubahan kode atau aset

Paket ini menjawab arahan pemilik 27 Desember 2026: **cari cara membuat gameplay mancing terasa fun tapi rileks, dan semua divisi ikut bekerja sesuai jobdesk.** Ini addendum dari [paket manajemen 1.0](../README.md), dengan fokus tunggal pada rasa saat memancing.

## Posisi sekarang (satu menit)

- **P0 "Mancing Hidup" sudah ada di `main@0de6c58`:** Tepat Riak, Goda Ikan, Kartu Hidup (PR #68), paket desainnya (PR #67), suara Lagu Danau (PR #69), dan visual Air yang Hidup (PR #70). Tiga lapis ini opsional, memakai tombol yang sudah ada, dan tidak menambah hukuman.
- **Belum ada satu pun playtest manusia.** Klaim "lebih hidup" dan "lebih santai" masih hipotesis desain dan hasil cek teknis.
- **Tiga PR terbuka, belum di-merge:** #73 dock HUD tenang Rupa (`4b48496`, sudah rebase ke `aeb4612`), #71 teks Tinta (Kabar Air, obrolan mancing 23 warga, 86 blurb jurnal; `7d8aaef`), dan #72 Napas Ikan karya Bima (`55d9424`, kandidat P1 yang sudah siap diuji). Paket desain Ruang Mancing Bumi (`design/mancing-dunia` @ `3f02dcf`, dokumen) juga siap di-merge.
- **Sudah di-commit, belum di-push:** suite QA Mancing Hidup Vera (`qa/mancing-hidup` @ `b218cac`, termasuk pembaruan `qa-audit` dan `scripts/qa-mancing-hidup.mjs`) dan simulasi teknis Arka (`feat/mancing-teknis` @ `47adc53`, `tools/mancing-sim.ts`, CI).
- **Masih di working tree:** instrumen playtest Sari (6 berkas) dan draf Buku Kartu Dika (`feat/buku-kartu`, 9 berkas, kandidat P1). Gagas belum melapor verifikasi konstanta P0.
- **Rekomendasi Rani:** jadikan baseline P0 = `main` + PR #71 + PR #73 (teks dan UI, tanpa efek mekanik). Tahan PR #72 (Napas Ikan) sampai uji manusia P0 selesai, atau uji sebagai arm ketiga (lama vs P0 vs P0+Napas Ikan) bila Pixel memutuskan mempercepat. Jangan menumpuk P1 tanpa pembanding: selesaikan alat ukur, bekukan build, uji internal 3 sampai 5 orang lalu eksternal 6 sampai 8 orang dengan izin pemilik, baru pilih P1 berdasarkan sinyal.

## Isi paket

| Dokumen | Isi | Untuk siapa |
|---|---|---|
| `rencana-rasa-mancing.md` | Definisi fun tapi rileks, pengalaman yang dituju, peta jalan G0 sampai G3, aturan memilih P1, pembagian peran | Pixel, pemilik, semua divisi |
| `backlog-rasa-mancing.md` | 27 item `MR-01` sampai `MR-27`: yang sudah di `main`, antrean ukur, kandidat P1/P2 | Semua divisi |
| `ukur-rasa-mancing.md` | Cara membuktikan "lebih hidup tanpa kurang santai": kriteria teknis, M1 sampai M13, uji pemain lelah, matriks keputusan | Sari, Vera, Pixel, Gagas |
| `risiko-dan-keputusan.md` | 14 risiko dan 10 keputusan yang menunggu Pixel atau pemilik | Pixel, pemilik |

## Tiga kalimat inti

1. **Fun:** ada kejutan kecil yang bisa diperhatikan di air, bukan bar baru yang harus dijaga.
2. **Rileks:** semua lapisan boleh diabaikan tanpa hukuman; pemain bisa turun ke mode Rebahan kapan saja dan tetap mendapat hasil yang sama.
3. **Bukti:** keberhasilan diukur dari pemain yang merasa lebih hidup, tetap santai, dan ingin melempar lagi, bukan dari jumlah fitur yang dirakit.

## Cara pakai

1. **Pixel** membaca `rencana-rasa-mancing.md` bagian 5 dan 6, lalu `risiko-dan-keputusan.md` bagian B.
2. **Sari dan Vera** memakai `ukur-rasa-mancing.md` sebagai lembar kerja; dokumen asli instrumen tetap milik Sari.
3. **Pemilik divisi** mengecek item miliknya di `backlog-rasa-mancing.md`; status `Selesai` hanya sah bila ada commit dan bukti.
4. **Rani** memperbarui paket setelah tiap gelombang, setelah uji internal, dan setelah hasil eksternal masuk.

## Batas

- Angka ambang rasa adalah **hipotesis** dari paket Gagas dan draf instrumen Sari, bukan hasil pemain.
- Rani tidak menulis kode atau aset, tidak memutuskan merge, push, deploy, izin playtest, atau rilis.
- Semua angka dan status berlaku untuk snapshot 27 Desember 2026, 20.35 WIB.
