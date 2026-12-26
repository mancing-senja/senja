# Log Keputusan Senja

**Pemilik:** Rani · **Basis:** `main@6795e03` · **Snapshot:** 26 Desember 2026, 20.15 WIB

Log ini hanya ditambah. Koreksi keputusan ditulis sebagai entri baru yang merujuk ID lama, bukan dengan menghapus. Status `Ditetapkan` berarti sudah ada bukti arahan atau kerja; `Menunggu` berarti usulan yang butuh jawaban Pixel atau pemilik. Rekomendasi Rani bukan keputusan.

## A. Sudah ditetapkan

| ID | Tanggal | Keputusan | Ditetapkan oleh | Alasan dan bukti | Dampak | Tindak lanjut |
|---|---|---|---|---|---|---|
| KEP-S-001 | 26 Des 2026 | Proyek aktif Studio Pixel adalah repo `mancing-senja/senja` (game Senja). Draf "Lembah Kecil" dan dokumen `proyek-01/` diarsipkan, tidak dipakai sebagai lingkup Senja. | Pemilik (arahan), dijalankan Pixel dan tim | Arahan pemilik di channel Studio Pixel; seluruh pekerjaan tim sejak itu berada di worktree `senja-kerja/wt-*` dengan branch dari repo Senja; `CHANGELOG.md` Senja menunjuk paket desain Gagas | Rencana induk, backlog, keputusan, dan risiko Senja punya seri ID sendiri (`KEP-S`, `BL`, `RIS-S`). Tidak ada lagi pekerjaan baru untuk Lembah Kecil | Rani; semua divisi |
| KEP-S-002 | 26 Des 2026 | Senja dikembangkan sebagai game mancing pixel santai multipemain dengan tujuan harian dan mingguan. Paket desain sistem v2 Gagas di-merge ke `main` sebagai peta jalan. Tambahan genre, combat, crafting, atau distrik baru bukan arah 1.0. | Pixel (merge `435d6f9`) dan tim | `desain/README.md`; commit `435d6f9`; `CHANGELOG.md` bagian Catatan rilis menyebut rencana lanjutan sudah di-merge sebagai peta jalan, belum dirakit | Lingkup 1.0 berpusat pada P0 dan P1 inti: rebalance, Pesanan, Milestone, Panduan, Pemulihan Lembah, Malam Lampion, simpan-muat, plus integrasi branch yang sudah dikerjakan. Angka rinci tetap perlu validasi playtest | Gagas, Bima, Pixel, Vera, Sari |
| KEP-S-003 | 26 Des 2026 | Baseline integrasi 1.0 adalah `main@6795e03`. Semua branch dinilai terhadap baseline ini; `main` adalah satu-satunya sumber kebenaran. | Kerja tim (tercatat Rani) | `git log main` sampai `6795e03`; semua worktree dan branch tim berbasis `6795e03` atau lebih lama; `origin/main` juga `6795e03` | Branch yang belum merge berstatus usulan. Semua konflik dan cek dihitung terhadap `main` baru hasil integrasi | Pixel, Vera |

## B. Menunggu keputusan

| ID | Hal yang diputuskan | Pilihan | Rekomendasi Rani | Pemutus | Dampak bila menunggu | Batch |
|---|---|---|---|---|---|---|
| KEP-S-004 | Urutan integrasi R1 dan aturan merge | (a) Setujui urutan di `peta-integrasi-1.0.md`: QA, dunia, cerita, autotile, simpan, audio, progresi, UI Rupa, docs; (b) urutan lain | (a), karena branch kecil membereskan file panas lebih dulu dan Rupa masuk terakhir | Pixel | R1 belum bisa mulai; semakin lama branch menumpuk semakin besar konflik | R1 |
| KEP-S-005 | Apakah rebalance V2 dan sistem P1 inti di branch Bima (`9a7c8ad`) masuk 1.0 | (a) Ya, merge setelah Dika, Nada, Tinta; (b) sebagian saja; (c) ditunda | (a). Branch sudah punya `check:gameplay` 9/9, E2E offline/online/snapshot/HP, dan mengisi celah "tidak ada tujuan setelah gear terakhir". Syarat: QA ulang setelah merge dan keputusan KEP-S-007 dan KEP-S-008 | Pixel, masukan Gagas | Fitur Lembah, Lampion, rebalance, dan Pesanan server tidak masuk `main`; definisi selesai desain belum terpenuhi | R1 |
| KEP-S-006 | Perbaikan BUG-003: alat awal bisa patah kurang dari 1,2 detik di Dermaga Tua | (a) Masa aman 2 sampai 3 detik pertama atau turunkan bobot ikan berat di Dermaga Tua; (b) saran `longgar` muncul juga saat drag `seimbang` overload dan tombol F lebih jelas; (c) patah pertama jadi peringatan, bukan langsung nol; (d) perbarui `tools/fight-check.ts` agar memodelkan beban alat | Kombinasi (b), (c) untuk pengalaman pemain baru, dan (d) untuk bukti. Bentuk angka akhir diputuskan Gagas | Gagas (usulan), Pixel (setuju) | QA tetap 2b tidak stabil; pemain baru bisa kehilangan alat sebelum dapat ikan, bertentangan dengan janji santai | R2 |
| KEP-S-007 | Penyimpanan progres room (Poin Lembah, tahap, klaim pesanan) | (a) Biarkan di memori proses dan tulis sebagai batas rilis; (b) simpan ke Supabase; (c) simpan ke file di server | (b) bila Arka bisa mengerjakannya di R2 tanpa membahayakan gate; kalau tidak, (a) dengan catatan tegas di README dan catatan rilis bahwa restart server mengulang progres room, sementara solo tetap tersimpan | Arka, Pixel | Progres room hilang tiap restart server setelah branch Bima merge; pemain bisa mengira game kehilangan data | R2 |
| KEP-S-008 | Target deploy 1.0 dan nasib endpoint NPC AI (BUG-004) | (a) Vercel dengan kunci API, uji live; (b) self-host satu proses, fallback tanpa 404; (c) dua-duanya didukung | (a) bila pemilik bisa memastikan kunci API siap, atau (b) dengan mematikan panggilan ke route yang tidak ada supaya konsol bersih. Pilih satu sebagai jalur resmi 1.0 | Arka, Pixel, pemilik | Error 404 di konsol saat bicara dengan warga di luar Vercel; klaim fitur AI tidak bisa diuji | R2 |
| KEP-S-009 | Default audio v2: Musik 80, Efek 90, Alam 75, tombol `U` dan VOLUME | (a) Setujui; (b) ubah angka | (a), sambil menunggu hasil uji dengar manusia | Pixel | Branch audio tertahan; panel volume tidak bisa dianggap final | R1 |
| KEP-S-010 | Lingkup dunia P1/P2: 6 POI, 4 petak, 26 dekor, 3 ruang eksplorasi, Pelabuhan Kabut (#11), Papan Sorotan Musim | (a) Tunda semua setelah 1.0, kecuali penyelarasan 4 petak dan koordinat lore yang murah; (b) masukkan sebagian ke 1.0 | (a). 1.0 tidak boleh menunggu konten dunia baru. Penyelarasan 4 petak (sudah ada di branch Bima) dan relokasi 2 penanda lore boleh masuk bila tidak menambah risiko | Pixel, pemilik untuk #11 | Tim terbelah mengerjakan P2 sebelum P0 selesai; 1.0 mundur | R1 |
| KEP-S-011 | Uji perangkat nyata dan izin playtest eksternal | (a) Izin pemilik untuk playtest kering internal dan eksternal 6 sampai 8 pemain, plus akses 1 HP Android dan 1 laptop low-end; (b) tunda | (a). Tanpa ini klaim "lulus HP" dan "siap rilis" tidak bisa dibuat | Pemilik | Tahap R2 dan R3 tertahan; 1.0 hanya bisa diklaim lulus emulasi | R2 dan R3 |
| KEP-S-012 | Daftar kriteria rilis 1.0 di `rencana-induk-1.0.md` bagian 6 | (a) Setujui; (b) kurangi atau tambah | (a), dengan catatan item yang butuh izin pemilik (BL-031) dan item yang belum bisa diuji (perangkat fisik) tetap menjadi gerbang, bukan catatan samping | Pixel | Tidak ada garis akhir yang jelas antara "sudah cukup" dan "belum 1.0" | R1 |

## C. Cara menambah entri

1. Beri ID berikutnya (`KEP-S-013`, dst.).
2. Tulis tanggal, keputusan, pemutus, alasan dan bukti, dampak, tindak lanjut.
3. Kalau mengoreksi entri lama, tulis "menggantikan KEP-S-xxx" dan jangan hapus baris lama.
4. Setelah diputuskan, pindahkan dari bagian B ke bagian A dan perbarui status terkait di `backlog-1.0.md`.
