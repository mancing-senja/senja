# Diagnosis dan Pilar: Kenapa Mancing Perlu "Hidup"

**Status:** Analisis desain `[usulan]` · Gagas · 27 Des 2026
**Basis:** `main@cb8b71e`, `desain/` v2.0 yang sudah merge, dan snapshot prototipe Pixel di `feat/mancing-hidup`.

Dokumen ini menjawab dua hal: kenapa mancing Senja sekarang masih bisa terasa bosan atau capek meski sistemnya sudah dalam, dan pilar apa yang dipakai paket `mancing-hidup/` agar rasanya lebih hidup tanpa membuang janji "santai".

## 1. Yang sudah dimiliki mancing sekarang `[terukur]`

Fishing V2 di `src/client/game/fishing.ts` dan `fight.ts` sudah panjang:

| Tahap | Yang terjadi | Angka |
|---|---|---|
| Angkat joran (`aim`) | Tahan Spasi, bar daya naik turun, lepas untuk lempar. | Daya bolak-balik 0,90–1,74 dtk per ayunan; kecepatan 1,15 per dtk; jarak 26–96 px. |
| Lempar (`cast` → `wait`) | Pelampung terbang lalu menunggu gigitan. | Tunggu `(2,4 + acak×7,5)` dtk × `waitMul` joran × hujan × jalur lempar × feeding × `biteMul` perairan. Rata-rata dasar 6,15 dtk. |
| Goda sebelum gigit (`nibble`) | Pelampung bergerak 1–5 kali sesuai gaya ikan; tekan Spasi terlalu cepat dulu menggagalkan lemparan. | Jarak antar gerakan 0,16–0,88 dtk; teks "terlalu cepat...". |
| Omen (`omen`) | Khusus Mitos: hening 1,25 dtk lalu gigit. | 1,25 dtk, tanpa uji reaksi tambahan. |
| Gigit (`bite`) | Spasi harus ditekan di jendela yang lebar. | `biteWindow` 2,10–2,28 dtk; `cleanWindow` 0,65–0,90 dtk. |
| Tarik (`reel`) | Enam gaya tarung, stamina ikan, drag, rod action, kail, umpan, jalur lempar, cuaca, arus, cover, landing quality. | Simulasi `npm run fight` dengan jeda reaksi 180 ms: grade Biasa 5,0–5,8 dtk; grade Mitos 7,1–19,0 dtk; keberhasilan Mitos 63–100% tergantung gaya. |
| Kartu (`card`) | Kartu menampilkan spesies, grade, cm, koin, kualitas landing; grade tinggi dapat sinar dan bingkai. | Kartu 132×62 px, tertutup sendiri setelah 5 dtk atau tekan Spasi/E/Enter. |

Selain itu, `desain/` v2.0 sudah merge dan dirakit: Pesanan Warga, Pemulihan Lembah, Malam Lampion, Panduan Hari Pertama, Langkah Koleksi 80 ikan, matriks habitat 80/80, `biteMul` per perairan, dan ekonomi v2. Semua itu memberi **alasan untuk memancing**. Yang dibahas paket ini adalah **rasa saat memancing itu sendiri**.

## 2. Lima sumber rasa bosan atau capek

Ini analisis desain dari kode dan simulasi, bukan kesimpulan playtest.

1. **Waktu tunggu tidak punya keputusan.** Setelah pelampung jatuh, pemain hanya bisa menunggu atau membatalkan. Rata-rata 6 dtk, di perairan lambat bisa lebih dari 12 dtk. Untuk beberapa lempar pertama masih tenang; setelah 20 lempar, danau terasa seperti bar kemajuan.
2. **Melempar tidak punya sasaran yang terlihat.** Bar daya hanya mengatur jarak. Tidak ada alasan di air untuk melepas di saat tertentu; keterampilan lempar nyaris tidak terasa.
3. **Nibble dulu menghukum, bukan mengajak main.** Satu-satunya keputusan baru di tahap `nibble` adalah "jangan tekan dulu". Rasa penasaran berubah jadi kewaspadaan, dan kesalahan kecil dihitung sebagai "terlalu cepat...".
4. **Tangkapan tidak menyimpan cerita.** Kartu bagus untuk informasi, tetapi bentuknya sama untuk semua ikan. Setelah 30 tangkapan, tidak ada yang membedakan "Wader yang kena tepat riak saat gerimis" dari "Wader yang kebetulan lewat". Koleksi mencatat apa yang didapat, bukan bagaimana mendapatkannya.
5. **Fight panjang di grade atas kadang terasa kerja, bukan main.** Pada simulasi, gaya `menyelam` dan `mengendap` di grade Mitos bisa 16–19 dtk dengan peluang berhasil 63–73% pada jeda reaksi 180 ms. Untuk pemain yang baru pulang kerja, itu tegang, bukan rileks.

**Kesimpulan diagnosis:** masalahnya bukan kurang tombol atau kurang bar. V2 sudah punya banyak lapisan. Yang kurang adalah **momen kecil yang terbaca, opsional, dan tidak menghukum**; sesuatu yang membuat pemain menoleh ke air, bukan ke HUD.

## 3. Lima pilar "Fun tapi Rileks" `[usulan]`

| # | Pilar | Arti praktis | Contoh di paket |
|---|---|---|---|
| 1 | **Mikro-momen, bukan makro-tekanan** | Satu keputusan ringan 0,2–0,9 dtk; tanpa tombol tahan baru, tanpa timer, tanpa bar tambahan. | Pita emas saat angkat joran; satu ketuk per pelampung turun. |
| 2 | **Boleh diabaikan total** | Kalau pemain tidak mau ikut, aturan V2 berjalan persis; tidak ada kerugian, cooldown, atau umpan hangus. | Meleset pita = lempar biasa; tap di luar jendela = isyarat "pelan...". |
| 3 | **Hadiah kecil yang terasa** | Hadiah berupa tempo, kenyamanan, dan cerita; bukan mata uang atau item baru yang mengubah ekonomi. | Tunggu ×0,82; `hookHold`/`progress`/`momentum` sedikit naik; julukan di kartu. |
| 4 | **Terbaca di air dan telinga** | Cue utama ada di dunia (riak, pelampung, hati, suara), bukan panel baru. Satu baris teks maksimal. | Riak emas di air + pita emas di bar daya; ♥ di atas pelampung; blip naik. |
| 5 | **Tidak menghukum** | Salah waktu tidak pernah menggagalkan tangkapan; yang ada hanya kehilangan kecil dari bonus. | Nibble tidak lagi bisa menggagalkan karena tekan cepat. |

**Anti-pilar (sengaja tidak dibuat):** bar energi, timer lempar, streak harian, papan peringkat julukan, gacha/kartu acak berbayar, tombol baru di baris kontrol, langkah panduan tambahan, atau bonus yang membuat pemain yang mengabaikan terasa "rugi".

## 4. Tangga keterlibatan: satu game, tiga mode pemain

Pemain yang sama bisa pindah mode tergantung sisa tenaga setelah kerja. Ini inti "fun tapi rileks": **intensitas dipilih pemain, bukan dipaksa sistem**.

| Mode | Perilaku | Input per tangkapan | Hadiah dibanding V2 | Cocok untuk |
|---|---|---|---|---|
| **Rebahan** | Lempar, tunggu, tekan saat `TARIK!`, tahan saat tarik. Abaikan pita dan goda. | Sama seperti V2. | Sama persis (0,0%). | Hari berat, sambil dengar musik atau ngobrol. |
| **Main-main** | Kejar pita kalau kebetulan pas; balas 1–2 pelampung turun; lihat julukan. | +1 sampai +3 tap ringan. | +3–7% koin/menit di model; kartu lebih sering unik. | Sesi santai biasa. |
| **Jago** | Selalu bidik pita, kejar Goda Penuh, kumpulkan julukan langka (P1). | +2 sampai +4 tap ringan. | +7–10% koin/menit di model; julukan seperti "Tepat Riak", "Ahli Goda". | Pemain yang ingin sesuatu untuk dikejar. |

Karena syarat hadiah tertinggi pun hanya menambah sekitar 10% koin per menit (di atas asumsi waktu tetap 13,85 dtk), mode **Rebahan** tetap pilihan yang sah, bukan hukuman.

## 5. Kenapa tiap lapisan terasa menyenangkan

### 5.1 Tepat Riak: mengubah lemparan jadi pembacaan air

- **Rasa:** pemain melihat riak di air, melihat pita emas di bar daya, lalu melepas di saat yang pas. Ada ketegangan 0,2 dtk dan hadiah langsung.
- **Kenapa bukan beban:** satu kali per lemparan, tidak pernah gagal total, pita 32% bar (rekomendasi), dan pemain boleh melepas di luar pita kapan saja.
- **Yang dipelajari:** kapan melepas bar daya; makin lama makin intuitif. Bukan hafalan lokasi karena riak muncul acak di jalur lempar setiap kali angkat joran.

### 5.2 Goda Ikan: mengubah "jangan tekan" jadi "balas pelan"

- **Rasa:** ikan mengetuk umpan, pelampung turun, muncul ♥ dan riak keemasan; satu ketukan pelan lalu hati bertambah. Ikan terasa penasaran, bukan sekadar angka.
- **Kenapa bukan beban:** jendela 0,85 dtk sangat longgar; tap di luar jendela tidak menghukum; hati boleh diisi sebagian; ikan tetap menggigit sendiri kalau dibiarkan.
- **Yang dipelajari:** ritme pelampung tiap ikan (cepat, pelan, sekali sentuh lalu diam) sudah ada di V2 lewat jarak `nibbleGap`. Goda hanya memberi nama dan hadiah pada ritme itu.

### 5.3 Kartu Hidup: mengubah tangkapan jadi kenangan kecil

- **Rasa:** kartu yang sama sekarang punya kalimat kedua: "Wader · Tepat Riak", "Lele · Ahli Diam", "Ikan Lentera · Hadiah Senja". Julukan didapat dari cara bermain, bukan dari mesin slot.
- **Kenapa bukan beban:** otomatis, nol input tambahan, tidak menambah mata uang, dan tidak memengaruhi peluang ikan.
- **Yang dipelajari:** pemain mulai mengenali keadaan yang menghasilkan julukan tertentu ("kalau semua pelampung turun dibalas, dapat Si Penasaran"). Ini membuat satu tangkapan terasa berbeda dari tangkapan sebelumnya.

## 6. Yang sengaja tidak diubah

| Hal | Keputusan | Alasan |
|---|---|---|
| Harga gear, umpan, bibit, panen; hadiah pesanan; nilai ikan | Tidak diubah. | Ekonomi v2 baru dirakit dan sudah punya target di `desain/04`. |
| Bobot grade dasar, bobot spesies pada lempar biasa, matriks habitat 80/80 | Tidak diubah. | Tepat Riak hanya menambah bonus saat kena; lempar biasa tetap V2. |
| Kontrol `F` (drag), `T` (rod action), `Y` (kail), `R` (umpan) | Tidak diubah, tetap opsional. | Menambah tombol baru akan menaikkan beban, bukan kesenangan. |
| Sistem tarik (`reel`) | Tidak diubah di P0. | P0 cukup membereskan rasa bosan dan menambah kejutan; tekanan grade atas dibahas terpisah sebagai P1 "Napas Ikan". |
| Panduan Hari Pertama | Tidak menambah langkah. | Enam langkah sekarang sudah cukup; petunjuk baru cukup muncul kontekstual di HUD. |
| Simpan-muat dan server | Tidak diubah di P0. | Julukan bersifat opsional di data `Catch`; data lama tanpa julukan tetap tampil. |
| Aset berhak cipta atau panggilan jaringan/AI | Tidak ada. | Semua teks, julukan, dan efek dibuat lokal dan deterministik. |

## 7. Batas analisis

- Semua angka di dokumen ini berasal dari kode, simulasi `npm run fight`, dan model `alat/model-mancing-hidup.py`. Belum ada satu pun pemain yang mencoba paket ini.
- Waktu tetap 13,85 dtk per tangkapan adalah asumsi dari `desain/04`; angka koin per menit harus dikoreksi setelah Vera mengukur waktu nyata di build.
- Klaim "lebih hidup" dan "lebih santai" baru boleh ditulis setelah playtest internal dan eksternal dengan instrumen di `03-balancing-ritme-dan-kriteria.md` bagian 6.
