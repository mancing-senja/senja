# Paket Desain Dunia Senja (v1.0)

**Penulis:** Bumi (Desain Dunia & Level, Studio Pixel) · **Tanggal:** 26 Des 2026  
**Basis repo:** `mancing-senja/senja@6795e03` · worktree `senja-kerja/wt-bumi`, branch `feat/district-5`  
**Status:** Paket desain `[usulan]`, **belum dirakit dan belum diuji di build**. Tidak ada kode produksi atau aset runtime yang diubah.

Label yang dipakai:
- `[terukur]` = dibaca atau dihitung dari repo `6795e03` / snapshot peta di paket ini.
- `[usulan]` = desain baru yang belum ada di build.
- `[putusan]` = butuh keputusan Pixel, Gagas, atau pemilik sebelum dirakit.

> **Ukuran dunia tidak perlu ditambah. Yang perlu ditambah adalah alasan untuk berhenti, berbelok, dan kembali.**

![Atlas dunia Senja](peta/senja-atlas-dunia.png)

## Ringkasan satu menit

Senja sudah punya dunia yang utuh secara bentuk: satu danau, desa hub, tiga distrik genre, dua kampung, 10 perairan, 24 catatan, 23 warga, dan 28 pintu yang semuanya terjangkau `[terukur]`. Yang belum selesai adalah **desain tata ruangnya**: 97,6% prop adalah vegetasi dan batu, 44% tile jalan utama berjarak lebih dari 10 detik dari penanda apa pun, Sungai Bening tidak punya jalan yang terlihat, kampung timur/selatan belum punya identitas, dan semua interior masih generatif `[terukur]`.

Paket ini mengisi celah itu dengan tiga gelombang:

| Gelombang | Isi | Kenapa penting |
|---|---|---|
| **P0, untuk 1.0** | 6 tambahan kecil: Ambang Rimbun, Jalur Bening + Titian Bening, papan Pos Timur & Kampung Selatan, Patok Muara, plus peta K yang menandai 10 perairan | Menutup rute buta ke Sungai Bening, memberi momen kedatangan, membuat peta jujur. Tanpa mekanik baru. |
| **P1, setelah P0** | 8 usulan: 4 petak baru, 22 titik dekor Pemulihan Lembah, Titian Rawa, 3 ruang eksplorasi santai, dan 3 interior jangkar | Memberi isi pada ruang yang sudah ada, memenuhi ketergantungan Gagas untuk tahap 3, dan membuat distrik punya "ruang di dalam". |
| **P2, opsional** | Pelabuhan Kabut: konsep distrik kelima bergenre pelabuhan tua di zona barat daya yang masih kosong | Menjawab issue #11 dan menyiapkan ekspansi, tetapi **bukan syarat selesai 1.0**. |

Angka kunci paket:
- **36 POI** di katalog: 21 sudah ada, 15 usulan (6 P0, 8 P1, 1 P2).
- **14 tapak usulan** divalidasi terhadap `buildMap()` 6795e03: **0 error**, 2 peringatan kosmetik.
- **24/24 catatan** dan **28/28 pintu** terjangkau; semua tile usulan P0/P1 lolos cek.
- **8 rute eksplorasi** dengan waktu jalan BFS 4-arah: 40 dtk sampai 167 dtk, di bawah 2,8 menit untuk rute terpanjang.

## Isi paket

| Berkas | Isi |
|---|---|
| `README.md` | Ringkasan, keputusan, batas, dan serah terima. |
| `01-peta-besar-dan-tata-ruang.md` | Struktur makro, pilar dunia, aturan jarak dan kepadatan, mockup peta K. |
| `02-biome-dan-distrik.md` | Lima wilayah rasa, 10 perairan, mikro-biome, transisi, musim, identitas outpost. |
| `03-katalog-poi-dan-rute.md` | Katalog 36 POI, detail 15 usulan, 8 rute, pemetaan hadiah Pemulihan Lembah. |
| `04-ruang-eksplorasi-dan-interior.md` | Tiga "dungeon santai" dan interior jangkar: ruang, teka-teki, hadiah, dependensi, kriteria lulus. |
| `05-pacing-dan-onboarding.md` | Pacing sesi 20 menit, peta penemuan 14 sesi, overlay musim/cuaca/festival. |
| `06-aturan-konten-dan-qa.md` | Aturan penempatan, kepemilikan, cara validasi, matriks uji Vera. |
| `07-audit-tata-ruang-6795e03.md` | Audit terukur dunia sekarang: angka, temuan, bukti, prioritas. |
| `08-distrik-kelima-pelabuhan-kabut.md` | Konsep opsional distrik kelima untuk issue #11. |
| `data/peta-ringkas-6795e03.json` | Snapshot tile, prop, pintu, plot, lore untuk validasi. |
| `data/usulan-dunia.json` | Sumber data POI, tapak, dekor, rute, ruang, distrik kelima. |
| `data/hasil-validasi.json` | Hasil validasi terakhir, termasuk waktu tempuh BFS per rute. |
| `tabel/katalog-poi.csv` | 36 POI siap disaring per prioritas/pemilik. |
| `tabel/rute-eksplorasi.csv` | 8 rute dengan urutan POI dan waktu jalan terhitung. |
| `tabel/dekor-pemulihan-lembah.csv` | 26 baris dekor tahap 2, 3, 4 Pemulihan Lembah. |
| `tabel/ruang-eksplorasi.csv` | Ringkasan 3 ruang eksplorasi. |
| `tabel/lore-lokasi-6795e03.csv` | 24 catatan beserta tile, wilayah, dan waktu jalan dari spawn. |
| `tabel/metrik-tata-ruang-6795e03.csv` | Metrik dasar dunia sekarang. |
| `tabel/brief-lore-dan-nama.csv` | Tema catatan dan nama kerja untuk Tinta, bukan teks final. |
| `alat/validasi-tapak.py` | Pemeriksa tapak mandiri terhadap snapshot peta. |
| `alat/gambar-peta.py` | Pembuat ulang 5 gambar peta dari data. |
| `peta/*.png` | Atlas, peta usulan, peta ruang eksplorasi, peta Pelabuhan Kabut, mockup peta K. |

## Sebelum dan sesudah

| Area | Sekarang `[terukur]` | Usulan `[usulan]` |
|---|---|---|
| Penanda peta K | 8 nama wilayah | 10 perairan bernomor, 6 penanda utama, 2 outpost, jembatan, ikon air dalam |
| Rute ke Sungai Bening | Sampai, tetapi tanpa jalan; 90 dtk dari spawn | Jalur Bening 2 tile + Titian Bening 2×2 + papan + lentera |
| Kedatangan Rimbun | Jalur spur berhenti di rumput sebelum grove | Ambang Rimbun: 2 rune + 1 lentera di (81,68) |
| Kebun | 12 petak | 16 petak saat tahap 3, dengan papan, lentera, bunga |
| Pos Timur & Kampung Selatan | 5 dan 6 rumah, tanpa papan nama | Papan identitas di (224,53) dan (154,126) |
| Rawa | Panggung alami dari tepi | Titian Rawa 3×2 di tepi utara (P1) |
| Interior | 28 pintu memakai generator yang sama | 3 ruang eksplorasi authored + 3 interior jangkar (P1) |
| Catatan di luar 4 anchor | 0 dari 24 | 2 catatan dipindah ke tempat yang disebut teksnya + 5 tema baru untuk Tinta |
| Distrik kelima | Belum ada | Pelabuhan Kabut, zona 71×41 tile, P2 |

## Yang sudah dicek dan yang belum

**Sudah dicek `[terukur]`:**
- `python3 desain-dunia/alat/validasi-tapak.py --tulis-tabel` lulus dengan **0 error**. Dua peringatan kosmetik: 3 batu dekor di Jalur Bening dan 1 papan di dekat rumpun bunga.
- Semua tile POI darat bisa diinjak. Semua tile air punya tepi terjangkau. Semua anchor rute darat.
- Semua 24 penanda lore punya tile pijak terjangkau. Semua 28 pintu terjangkau dari spawn.
- Zona Pelabuhan Kabut tidak menabrak distrik, outpost, pintu, plot, lore, atau bangunan yang ada.
- Waktu jalan rute dihitung BFS 4-arah pada grid tile, belum termasuk collision halus, NPC, atau belokan kamera.

**Belum dicek / belum ada:**
- Belum ada perubahan kode atau build; semua P0/P1/P2 masih desain.
- Belum ada playtest manusia untuk keterbacaan Jalur Bening, Ambang Rimbun, atau ruang eksplorasi.
- Biaya produksi 3 ruang eksplorasi (interior authored + tuas/katup/rune) belum diestimasi Rani/Arka.
- Angka ekonomi dan delapan ikan Pelabuhan Kabut belum diputuskan Gagas.

## Keputusan yang diminta `[putusan]`

1. **P0 dunia untuk 1.0:** setujui enam tambahan P0 (Ambang Rimbun, Jalur Bening, Titian Bening, Papan Pos Timur, Papan Kampung Selatan, Patok Muara) dan pembaruan peta K. Ini paket termurah untuk menutup celah keterbacaan.
2. **Empat petak baru:** setujui baris y=44, x=86..93, dengan awal Jalur Jembatan digeser dari (89,44) ke (95,45). Ini jawaban untuk ketergantungan Bumi di dokumen Gagas.
3. **Gelombang P1:** setujui atau tunda tiga ruang eksplorasi dan tiga interior jangkar. Semua opsional, tanpa combat, tanpa hadiah ekonomi.
4. **Pelabuhan Kabut:** setujui sebagai P2, tolak, atau ubah. Jika disetujui, putuskan apakah 8 ikan barunya menjadi koleksi bonus terpisah dari 80 ikan inti.
5. **Relokasi dua catatan:** minta Tinta/Dika memindahkan penanda `dermaga` dari (96,26) ke (73,16) dan `rawa-tanda` dari (98,19) ke (41,59), tanpa mengubah teks. Keduanya sekarang berada di desa padahal teksnya menyebut dermaga dan rawa.

## Serah terima

- **Tujuan:** melengkapi desain dunia Senja dari kondisi `6795e03` sampai siap dirakit Pixel, dengan prioritas jelas dan koordinat yang sudah dicek.
- **Masukan:** repo `mancing-senja/senja@6795e03` (`map.ts`, `districts.ts`, `spots.ts`, `lore.ts`, `interior.ts`, `npc.ts`, `world-map-panel.ts`, `season.ts`, `palette.ts`), paket desain Gagas di `desain/`, issue #6, #7, #10, #11, dan `senja-kerja/CARA-KERJA.md`.
- **Hasil:** delapan dokumen, enam berkas data, delapan tabel, dua alat, lima peta PNG, dan bukti validasi di `senja-kerja/bukti/bumi/`.
- **Catatan/batas:** Bumi tidak mengubah kode produksi, balancing, ekonomi, atau teks final. Koordinat adalah usulan `[usulan]` terhadap snapshot `6795e03`; perubahan peta dari PR lain perlu dicek ulang dengan `validasi-tapak.py`.
- **Langkah cek:** (1) buka `peta/senja-atlas-dunia.png` dan `peta/senja-peta-usulan.png`; (2) jalankan `python3 desain-dunia/alat/validasi-tapak.py`; (3) baca `03` untuk P0 dan `04` untuk ruang eksplorasi; (4) putuskan lima poin di atas sebelum perakitan.
