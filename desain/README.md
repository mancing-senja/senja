# Paket Desain Sistem Senja (v2.0-draf, basis Fishing Gameplay V2)

**Penulis:** Gagas (Desain Sistem, Studio Pixel) · **Tanggal:** 26 Des 2026
**Basis repo:** `mancing-senja/senja`, commit `a69eb9c` (Fishing Gameplay V2 sudah merge ke `integrate/fishing-v2`; worktree `senja-kerja/wt-gagas`, branch `design/v2-balance`)
**Status:** Draf desain, **belum dirakit dan belum diuji di build**. Semua angka adalah usulan yang dihitung dari data repo, bukan janji hasil playtest.

Label yang dipakai di seluruh paket:
- `[terukur]` = dihitung atau dibaca langsung dari kode/data repo commit `a69eb9c`.
- `[usulan]` = angka atau aturan desain baru, belum dirakit.
- `[putusan]` = butuh keputusan Pixel atau pemilik sebelum dirakit.

> **Catatan lingkup.** Game di repo adalah **Senja**: game mancing pixel santai multipemain (room hingga 8 orang), dengan kebun bareng, 4 distrik genre, warga berwatak, koleksi 80 ikan + 6 temuan, dan sejak Fishing V2: joran/senar/kail dengan kondisi & servis, 4 jenis umpan, drag, rod action, ukuran kail, cuaca, feeding window, serta kualitas landing. Dokumen "Lembah Kecil" di `proyek-01/` dibuat untuk konsep lain sebelum repo dibuka dan **tidak dipakai** untuk Senja. Paket ini tidak menambah combat, crafting, atau open world pertanian.
>
> **Paket lanjutan (27 Des 2026):** `mancing-hidup/README.md` membahas rasa mancing fun tapi rileks (Tepat Riak, Goda Ikan, Kartu Hidup) di atas `main@cb8b71e`, terpisah dari paket ekonomi v2 ini.
>
> **Proyek lain:** paket desain game kasir **Kasir 24: Kota & Pinggiran** ada di `proyek/kasir-24-kota/desain/README.md`, bukan bagian dari Senja.

---

## Ringkasan satu menit

**Senja sudah punya mesin yang dalam dan enak, belum punya alasan untuk terus dibuka.** Fishing V2 menambah kedalaman besar pada cara memancing (umpan, senar, kail, cuaca, tarik, landing). Yang masih kosong adalah **tujuan** (pesanan, pemulihan desa, festival), **ekonomi yang berarti** (semua gear permanen habis dalam beberapa tangkapan), dan **rumah bagi 52 dari 80 ikan** yang sudah ada di data tetapi belum punya tempat khas.

Paket ini mengisi tiga hal itu dengan sistem P0 (Pesanan Warga, Milestone Catatan, Panduan Hari Pertama, perbaikan simpan/UX) dan rebalance yang memakai ulang seluruh sistem V2, ditambah P1 (Pemulihan Lembah, Malam Lampion), satu matriks habitat 86 tangkapan, dan tabel angka siap salin. Tidak ada sistem yang butuh mesin baru.

## Lima temuan terbesar `[terukur]`

| # | Temuan | Bukti angka (basis `a69eb9c`, landing `rapi`) |
|---|---|---|
| 1 | **Ekonomi bocor.** Satu tangkapan rata-rata bernilai 52–292 koin, sementara semua belanja murah. | Semua gear permanen V2 (3 joran + 3 senar + 3 kail) hanya **805 koin** (`shop.ts`), habis dalam 3–16 tangkapan (±1–5 menit mancing). Servis penuh dari kondisi 0 hanya 38–145 koin. Dua dari empat umpan (Udang Sungai, Umpan Kilau) untung bersih di semua spot dan waktu. 12 petak Labu hanya untung 336 koin per 5 menit. |
| 2 | **Tidak ada arah setelah gear terakhir.** | Tidak ada quest, pesanan, pencapaian, festival, atau tujuan desa. Papan komunitas hanya menampilkan statistik. Koin menumpuk tanpa guna. |
| 3 | **52 dari 80 ikan belum punya "rumah".** | Ikan khas distrik (Ikan Solder, Ikan Kunci, Ikan Lentera, Gabus Raja, dan lain-lain) tidak ada di tabel pengali distrik/spot. Sebaliknya 6 barang temuan justru tangkapan paling langka (peluang terbaik 0,41–0,86%). |
| 4 | **Kebun hampir tidak berarti.** | 6 tanaman tumbuh 5 menit yang sama; Labu (untung 28) mengalahkan semua. Untung 12–28 koin per petak setara 0,1–0,3 tangkapan. Tidak ada hubungan panen dengan mancing. |
| 5 | **Progres bisa hilang saat muat ulang.** | Profil server menyimpan koin, log (termasuk kualitas), lore, hari. Tidak menyimpan keranjang, bibit, hasil panen; seluruh state tackle V2 (9 gear, kondisi, pengaturan, 4 stok umpan) hanya di `localStorage`; memori NPC juga lokal. Toast tangkapan menampilkan "+koin" sebelum ikan dijual di keranjang. |

## Isi paket

| File | Isi |
|---|---|
| `README.md` | Ringkasan, keputusan, dan serah terima ini. |
| `01-audit-sistem-dan-ekonomi.md` | Audit sistem dan angka repo `a69eb9c`: gear V2, umpan, kebun, habitat, simpan-muat. |
| `02-pilar-core-loop-dan-definisi-selesai.md` | Arah desain Senja: 3 pilar, core loop detik/harian/mingguan/musiman, persona, kurva progresi, definisi "selesai". |
| `03-spesifikasi-sistem-baru.md` | Spesifikasi siap rakit: Pesanan Warga, Milestone Catatan, Panduan Hari Pertama, rebalance, Pemulihan Lembah, Malam Lampion, Papan Sorotan, perbaikan UX & simpan. |
| `04-balancing-dan-tabel-angka.md` | Semua tabel angka: joran, senar, kail, servis, 4 umpan, tanaman, penghasilan, hadiah, kriteria lulus balancing. |
| `05-habitat-dan-peta-konten.md` | Pembagian 80 ikan + 6 temuan ke 10 perairan, pengali baru, celah konten lain. |
| `tabel/matriks-habitat-86.csv` | Tabel lengkap 86 tangkapan: habitat usulan, pengali sekarang vs usulan, peluang terbaik. |
| `tabel/parameter-desain.json` | Semua parameter usulan dalam bentuk JSON siap dibaca mesin. |
| `alat/bangun-data-desain.py` | Model desain untuk menghitung ulang tabel dan membuat CSV/JSON. Bukan kode produksi. |

## Prioritas eksekusi `[usulan]`

| Prioritas | Sistem | Kenapa dulu | Perkiraan permukaan |
|---|---|---|---|
| **P0** | Rebalance V2: harga gear, umpan, kebun, habitat, temuan, `biteMul` | Membuat semua sistem lain bernilai; hampir semua perubahan data + beberapa baris di server. | `shop.ts`, `farm.ts`, `spots.ts`, `districts.ts`, `fishing.ts` (tabel + `biteMul` di `biteAt`), `server/index.ts` (grow per tanaman). |
| **P0** | Pesanan Warga | Memberi tujuan harian; memakai ulang ikan, panen, NPC, keranjang. | Panel papan komunitas, state room per hari, template teks. |
| **P0** | Milestone Catatan (termasuk Mulus) + Panduan Hari Pertama | Retensi dan onboarding murah; bendera di profil. | `ui.ts`, profil, pengecekan saat tangkap/aksi. |
| **P0** | Perbaikan UX koin & simpan | Mencegah kehilangan progres (terutama state tackle V2) dan salah paham. | `main.ts`, `farm.ts`, `protocol.ts`, `store.ts`. |
| **P1** | Pemulihan Lembah | Tujuan jangka menengah bersama; mengarahkan koin ke sesuatu. | State room, panel papan, 4 hadiah (diskon, Dermaga, +4 petak, gelar). |
| **P1** | Malam Lampion | Ritme mingguan yang ditunggu. | Satu pengali di `rollSpecies` + pengali hadiah pesanan + visual/audio. |
| **P2** | Papan Sorotan Musim, distrik ke-5 (#11), lore baru (#4), kalimat warga (#3) | Penyelesaian konten setelah loop terbukti. | Lihat `05-habitat-dan-peta-konten.md`. |

## Keputusan yang diminta dari Pixel/pemilik `[putusan]`

1. **Arah game.** Setujui bahwa Senja dikembangkan sebagai game mancing santai kooperatif dengan tujuan harian/mingguan (Pesanan, Pemulihan Lembah, Malam Lampion), bukan game kehidupan/combat seperti draf lama "Lembah Kecil".
2. **Ekonomi V2.** Setujui angka usulan: koin awal 30 → 90; joran 5 tingkat 0 / 700 / 2.800 / 8.500 / 19.000 (Lv 3–4 baru, dengan `strength`/`shockAbsorb` lanjutan); Senar Kepang 75 → 450, Senar Danau 185 → 1.600; Kail Tajam 65 → 400, Kail Lingkar 170 → 1.400; servis dibatasi maksimal 2.000 koin; umpan Cacing 12 → 24, Udang 26 → 70, Kilau 34 → 96, Serangga tetap 18; bibit/panen naik ±4× (doc 04). Nilai dasar ikan, grade, ukuran, dan rumus kualitas landing **tidak diubah**. Pemain lama tidak di-reset.
3. **Sistem P0 dan P1.** Setujui empat blok P0 dan dua blok P1. Khusus Pemulihan Lembah: perlu keputusan siapa yang menyimpan progres per room (Arka) dan apakah hadiah +4 petak (Bumi, 12 → 16 petak) masuk atau diganti hadiah lain yang lebih murah.
4. **Definisi selesai.** Setujui target konten: 80 ikan + 6 barang temuan (bukan klaim "86 jenis ikan"), 16 lore, 6 tanaman, 5 joran + 3 senar + 3 kail, 4 umpan, 4 tahap pemulihan, 1 festival; target durasi main: tujuan utama ±10–14 sesi (20 menit/sesi), koleksi 80 ikan ±12–18 jam.
5. **Kepemilikan perubahan V2.** Karena Fishing V2 sudah merge, perubahan harga/ efek di `shop.ts`, `fishing.ts`, `spots.ts` sebaiknya dikerjakan pemilik modul V2 (Pixel/Bima) memakai `tabel/parameter-desain.json`; Gagas tidak menyentuh kode produksi.

---

## Serah terima

- **Tujuan:** melengkapi Senja (basis Fishing V2) dengan arah desain, sistem retensi/progresi, dan angka balancing yang siap dirakit Pixel.
- **Masukan:** repo `mancing-senja/senja@a69eb9c` (README, `shop.ts`, `grade.ts`, `fishing.ts`, `fight.ts`, `farm.ts`, `spots.ts`, `districts.ts`, `season.ts`, `npc-schedule.ts`, `ui.ts`, `protocol.ts`, `server/index.ts`, `store.ts`, `tools/fight-check.ts`), isu #3, #4, #11, PR #63 yang sudah merge, `senja-kerja/CARA-KERJA.md`.
- **Hasil:** enam dokumen desain, satu CSV 86 baris, satu JSON parameter, satu skrip model di worktree `wt-gagas` branch `design/v2-balance`.
- **Catatan/batas:** saya tidak menulis kode produksi dan tidak mengubah file game. Angka `[terukur]` berasal dari data dan model (asumsi landing `rapi`, waktu tetap 13,85 dtk/tangkapan), bukan dari sesi main; belum ada playtest. Nama gelar, teks pesanan, dan alasan warga adalah nama kerja yang bisa diganti Tinta.
- **Langkah cek:** (1) buka `04-balancing-dan-tabel-angka.md` dan cocokkan dengan `tabel/parameter-desain.json`; (2) buka `05-habitat-dan-peta-konten.md` dan `tabel/matriks-habitat-86.csv`; (3) jalankan `python3 desain/alat/bangun-data-desain.py --cetak` untuk memastikan tabel bisa dibuat ulang; (4) putuskan lima poin di atas sebelum Fase 1 dirakit.
