# Mancing Hidup: Paket Desain Rasa Mancing yang Fun tapi Rileks

**Penulis:** Gagas (Desain Sistem, Studio Pixel) · **Tanggal:** 27 Des 2026
**Basis repo:** `mancing-senja/senja@cb8b71e` (`main`) · **Cabang:** `design/mancing-rileks`
**Prototipe yang dibaca:** kerja Pixel di `feat/mancing-hidup` (snapshot 27 Des 2026, belum final)
**Status:** Draf desain `[usulan]`, **belum diuji di build dan belum ada playtest**. Angka dihitung dengan model di `alat/model-mancing-hidup.py`, bukan janji hasil main.

Label di paket ini:
- `[terukur]` = dibaca atau dihitung dari kode/data repo `cb8b71e`.
- `[prototipe]` = dibaca dari diff kerja Pixel di `feat/mancing-hidup` tanggal 27 Des 2026; bisa berubah sebelum merge.
- `[usulan]` = aturan atau angka desain baru dari Gagas, belum dirakit.
- `[putusan]` = butuh persetujuan Pixel atau pemilik sebelum dirakit.

## Jawaban satu menit

Mancing terasa hidup bukan karena tombolnya ditambah, tapi karena ada **tiga momen kecil yang boleh diikuti atau dilewati**:

1. **Tepat Riak** `[prototipe]`: saat mengangkat joran, air menawarkan satu riak emas. Lepas tombol di pita emas dan kail jatuh tepat di riak itu. Kalau kena, ikan mendekat lebih cepat. Kalau meleset, lemparan biasa, tanpa hukuman.
2. **Goda Ikan** `[prototipe]`: sebelum ikan benar-benar menyantap umpan, pelampung turun. Tekan pelan untuk membalas godaan itu dan mengisi hati. Makin banyak dibalas, makin percaya ikan itu. Kalau dibiarkan atau salah waktu, ikan tetap menggigit seperti biasa.
3. **Kartu Hidup** `[prototipe]`: setiap tangkapan membawa satu julukan kecil yang **dihasilkan dari kejadian nyata** (tepat riak, goda penuh, hujan, ukuran, grade, landing, gaya tarung). Bukan undian kosmetik: semua bisa dipelajari dan diulang.

Semua memakai tombol yang sudah ada (`Spasi` di keyboard, `LEMPAR` di HP). Tidak ada tombol baru, bar baru, mata uang baru, atau hukuman baru. Pemain yang hanya ingin lempar, tunggu, `TARIK`, lalu tahan, mendapat aturan V2 persis seperti sekarang.

## Kenapa desain ini cocok untuk "santai tapi tidak bosan"

| Masalah di V2 sekarang `[terukur]` | Jawaban Mancing Hidup |
|---|---|
| Menunggu 2,4–9,9 dtk terasa seperti jeda kosong. | Ada satu keputusan ringan saat angkat joran (pita emas) dan satu–empat ketukan pelan saat ikan menggoda. Total tambahan input 0–4 tap ringan per tangkapan, tanpa tombol tahan baru. |
| Melempar hanya soal menahan dan melepas bar daya; air tidak memberi sasaran. | Riak emas terlihat di air dan pita emas di bar daya menunjuk titik yang sama. |
| Nibble dulu menghukum tekan terlalu cepat dengan "terlalu cepat...". | Tekan di luar jendela goda sekarang hanya memberi isyarat "pelan...", tidak pernah menggagalkan tangkapan. |
| Kartu tangkapan sama bentuknya untuk semua ikan; 30 tangkapan terasa seperti satu tangkapan diulang. | Setiap tangkapan membawa julukan yang didapat dari cara menangkapnya. Simulasi 20 tangkapan campuran menghasilkan rata-rata 14,5 julukan berbeda. |
| Grade atas bisa memaksa fight 12–19 dtk dengan zona sempit. | P0 tidak menambah tekanan apa pun. P1 "Napas Ikan" disiapkan sebagai pereda opsional, bukan syarat. |

## Angka kunci P0

| Lapisan | Aturan `[prototipe]` | Rekomendasi Gagas `[usulan]` | Dampak model |
|---|---|---|---|
| **Tepat Riak** | Pita `±0,14` (28% bar), tunggu ×0,82, luck +0,04, `hookHold` +0,03, `progress` +0,04. | Lebarkan ke `±0,16` (32% bar) dan jepit pusat pita ke `[0,16; 0,84]` agar pita tidak terpotong di ujung bar. | Peluang masuk pita saat mencoba di HP naik dari 60,6% ke 83,3%; desktop 94,4% ke 99,3%. Koin/menit: abaikan +0,0%; sesekali di HP +3,0–3,9%; aktif di HP +5,5–7,3%; aktif di desktop +7,3–9,8% (batas atas 9,84%). |
| **Goda Ikan** | Jendela 0,85 dtk per pelampung turun, minimal 2 kali turun, maksimal 4 balasan. Bonus penuh: `hookHold` +0,10, `progress` +0,06, `momentum` +0,10. Tap di luar jendela tidak menghukum. | Ganti kata "manggut" menjadi "pelampung turun" agar dipahami di luar Jawa (Tinta memutuskan). Label tombol HP berubah sesuai keadaan: `LEMPAR` → `GODA` → `TARIK` → `TAHAN`. | Balasan tidak menambah waktu tunggu atau peluang spesies. Peluang penuh 24–90% tergantung jumlah turun dan ketelitian; bonus rata-rata 0,70 pada peluang balas 0,70. |
| **Kartu Hidup** | Julukan ≤15 karakter, deterministik dari 5 data tangkapan, 16 kolam frasa. Kartu membesar 152×74. | Tambah perairan dan fase ke seed (P1), rapikan 1 frasa kembar ("Murid Sabar") dan "Anak Sungai" yang janggal di Neon/Rimbun (Tinta). | 56 frasa unik dari 57 slot; 3–15 karakter; 0 em dash; simulasi 20 tangkapan campuran: rata-rata 14,5 julukan berbeda (min 10). |

## Isi paket

| Berkas | Isi |
|---|---|
| `README.md` | Ringkasan, angka kunci, keputusan, dan serah terima ini. |
| `01-diagnosis-dan-pilar.md` | Apa yang sudah ada di main, kenapa masih bisa bosan/capek, 5 pilar "fun tapi rileks", tangga keterlibatan pemain, yang tidak diubah. |
| `02-spesifikasi-tiga-lapis.md` | Spesifikasi P0 Tepat Riak, Goda Ikan, Kartu Hidup: state, angka, input, cue, tepi, teks; plus P1 tiga rasa riak, Kartu Terbaik, Napas Ikan. |
| `03-balancing-ritme-dan-kriteria.md` | Model peluang & dampak koin, kalibrasi cadangan, ritme sesi 20 menit dan 5 menit pertama, kriteria lulus, protokol playtest, risiko. |
| `04-catatan-prototipe-dan-handoff.md` | Review prototipe Pixel, perbaikan P0 yang disarankan, peta hook implementasi, pembagian tugas per peran, keputusan. |
| `05-verifikasi-dan-cara-ulang.md` | Perintah cek, hasil, dan cara membuat ulang tabel model. |
| `tabel/parameter-mancing-hidup.json` | Semua konstanta, tabel peluang, kolam julukan, KPI, dan ringkasan kebijakan dalam bentuk JSON. |
| `tabel/model-mancing-hidup.csv` | 150 baris model: 10 perairan × 3 waktu × 5 kebijakan pemain. |
| `alat/model-mancing-hidup.py` | Model & validator desain (bukan kode produksi). |

## Keputusan yang diminta `[putusan]`

1. **Arah P0.** Setujui Tepat Riak, Goda Ikan, dan Kartu Hidup sebagai lapisan rasa mancing, memakai prototipe Pixel sebagai basis, tanpa sistem progresi atau mata uang baru.
2. **Lebar pita Tepat Riak.** Setujui `SWEET_POWER_TOL` 0,16 (dari 0,14) dan penjepitan pusat pita ke `[tol, 1-tol]` agar adil di HP dan di ujung bar.
3. **Bahasa & tombol.** Putuskan apakah "manggut" tetap dipakai sebagai ragam lokal atau diganti "pelampung turun"; setujui label tombol HP dinamis dan pembaruan baris bantuan.
4. **Angka bonus.** Untuk putaran playtest pertama, biarkan angka prototipe (tunggu ×0,82, luck +0,04; dampak atas 9,84%). Bila pemain aktif terasa terlalu diuntungkan, turunkan ke `waitMul 0,86` + `luck +0,02` (dampak atas 6,71%). Gagas menyarankan mulai dengan angka prototipe.
5. **P1 ditunda.** Tiga rasa riak, Kartu Terbaik di jurnal, dan Napas Ikan tidak perlu ikut P0; putuskan setelah playtest P0.

## Serah terima

- **Tujuan:** membuat gameplay mancing terasa lebih hidup dan menyenangkan tanpa menambah tekanan, sesuai tugas pemilik 27 Des 2026 dan rencana Pixel "tiga lapis Mancing Hidup".
- **Masukan:** `main@cb8b71e` (`fishing.ts`, `fight.ts`, `grade.ts`, `shop.ts`, `ui.ts`, `touch.ts`, `index.html`, `guide.ts`, `main.ts`, `docs/QA.md`, `docs/playtest/`), `desain/` v2.0 yang sudah merge, dan snapshot kerja Pixel di `wt-mancing-hidup` (`fishing.ts`, `main.ts`, `tools/mancing-check.ts`, `package.json`).
- **Hasil:** 6 dokumen (termasuk README ini), 1 JSON parameter, 1 CSV model 150 baris, 1 skrip model Python di `desain/mancing-hidup/`.
- **Catatan/batas:** Gagas tidak menulis atau mengubah kode produksi dan tidak menyunting worktree Pixel. Prototipe Pixel adalah pekerjaan yang sedang berjalan; angka `[prototipe]` bisa berubah setelah dokumen ini ditulis. Model memakai asumsi waktu tetap 13,85 dtk per tangkapan dari `desain/04`; Vera wajib mengukurnya di build. Tidak ada klaim lulus playtest atau rilis.
- **Langkah cek:** baca `04-catatan-prototipe-dan-handoff.md`, lalu `03-balancing-ritme-dan-kriteria.md`; jalankan `python3 desain/mancing-hidup/alat/model-mancing-hidup.py --cetak`; di worktree Pixel jalankan `npm run check:mancing` serta cek Playwright yang tercantum di bagian 7 dokumen 03.
