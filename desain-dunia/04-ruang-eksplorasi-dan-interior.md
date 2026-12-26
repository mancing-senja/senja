# 04 · Ruang Eksplorasi dan Interior Jangkar

**Status:** `[usulan]` P1 · basis `mancing-senja/senja@6795e03` · Bumi  
**Inti:** "Dungeon" di Senja bukan tempat membunuh monster, melainkan ruang kecil yang membuat pemain berhenti, membaca, memutar sesuatu, dan merasa pintarnya dihargai. Tiga ruang, masing-masing 3–5 menit, tanpa combat, tanpa gagal, tanpa hadiah ekonomi.

![Peta tiga ruang eksplorasi](peta/senja-peta-eksplorasi.png)

## 1. Aturan bersama

1. **Tanpa combat, HP, atau musuh.** Tidak ada damage, tidak ada game over.
2. **Tanpa timer.** Tidak ada tantangan waktu atau tekanan napas.
3. **Tanpa koin, ikan baru, atau gear.** Hadiahnya catatan, vista, suara, dan satu pintas kecil. Ini menjaga ekonomi Gagas tetap utuh.
4. **Tidak bisa gagal permanen.** Salah tuas, salah urutan, atau salah arah hanya mereset teka-teki lokal. Semua bisa diulang segera.
5. **Keluar kapan saja.** Pintu masuk selalu bisa dipakai kembali; tidak ada softlock.
6. **Satu pemain atau room penuh.** Lorong minimal 2 tile, ruang minimal 8×8 tile. Tidak ada teka-teki yang butuh dua pemain.
7. **Petunjuk di ruang yang sama.** Pemain tidak perlu keluar untuk mencari jawaban atau membuka panduan luar.
8. **Bahasa visual sama dengan dunia.** Pakai palet 78 warna, prop yang sudah ada bila memungkinkan, dan latar interior yang sudah ada di `interior.ts`.

## 2. Aula Bawah Benteng

**Tema:** "Air yang diam dibayar dengan garam." Mengembangkan lore `gerbang`, `parit`, dan `gudang-garam`.

| Hal | Spesifikasi |
|---|---|
| Distrik | Benteng Lama |
| Pintu masuk | Pintu `aula-benteng` di `(20,35)` → interior Aula authored → tangga di sudut barat laut ke Balai Peta |
| Pintu keluar | Kembali ke Aula, atau pintas permanen ke halaman benteng di tile `(16,36)` |
| Ruang 1 | **Balai Peta** · 14×10 tile · meja peta, bendera tua, rak, 1 plakat `peta-air-lama`, pintu ke timur |
| Ruang 2 | **Lorong Parit** · 20×8 tile · saluran air visual di dinding utara, lorong jalan 2 tile di selatan, dua roda parit, gerbang besi ke timur |
| Ruang 3 | **Gudang Garam** · 12×10 tile · 8 peti/barrel, jendela parit, 1 plakat `catatan-garam`, tangga kayu ke permukaan |
| Teka-teki | Roda Kiri = **TUTUP**, Roda Kanan = **BUKA**, sesuai plakat di Balai Peta. Salah kombinasi menutup gerbang dan mereset kedua roda setelah 1,5 dtk. |
| Petunjuk | Plakat Balai Peta: "kiri ditutup, kanan dibuka". Roda juga punya ikon panah terbuka/tertutup saat disentuh. |
| State | `rodaKiri: tutup/buka`, `rodaKanan: tutup/buka`, `gerbang: buka/tutup`, `pintas: terkunci/terbuka`. Disimpan per room selama server hidup; reset aman saat room kosong. |
| Hadiah | 2 catatan baru, pintas permanen ke `(16,36)`, satu lonceng lembut saat gerbang terbuka |
| Pintas | Menghemat sekitar 1–2 dtk dibanding memutar lewat gerbang; fungsi utamanya adalah rasa "aku menemukan jalan rahasia", bukan efisiensi |
| Dependensi | Dika: interior authored + portal keluar. Bima: state dua roda + gerbang. Tinta: 2 plakat. Palet: roda parit dan gerbang. Nada: SFX gerbang/lonceng. |

**Alur pemain:**

```mermaid
flowchart LR
  A[Masuk dari Aula] --> B[Balai Peta: baca plakat]
  B --> C[Lorong Parit: atur dua roda]
  C -->|salah| D[Gerbang menutup, roda reset]
  D --> C
  C -->|kiri tutup, kanan buka| E[Gudang Garam: baca catatan]
  E --> F[Pintas ke halaman 16,36 atau kembali ke Aula]
```

**Kriteria lulus:**
- Masuk lewat pintu Aula membuka ruang authored, bukan kamar generatif dengan anvil dan warga acak.
- Salah kombinasi roda tidak pernah mengunci pemain; setelah reset, kedua roda bisa disentuh lagi.
- Kombinasi benar membuka gerbang tepat sekali dan memicu suara; pintas `(16,36)` bisa dipakai pulang-pergi.
- Dua catatan bisa dibaca tanpa urutan tertentu; pintas tetap terbuka walau pemain keluar sebelum membaca catatan.
- Di room 4 pemain, state gerbang dan pintas sama untuk semua; tidak ada hadiah ganda.

## 3. Jalur Inspeksi Neon

**Tema:** "Pompa yang berhenti sendiri, jangan diperbaiki." Mengembangkan lore `log-pompa` dan `catatan-penyelam`.

| Hal | Spesifikasi |
|---|---|
| Distrik | Dermaga Neon |
| Pintu masuk | Pintu `blok-153` di `(155,44)` → Pasar Bawah Neon authored → tangga servis ke Loket Pemeliharaan |
| Pintu keluar | Pintas permanen ke promenade utara blok di `(155,40)` |
| Ruang 1 | **Loket Pemeliharaan** · 12×8 tile · loket kayu/logam, diagram warna, 1 poster, pintu ke timur |
| Ruang 2 | **Pipa Bawah** · 19×7 tile · tiga katup warna di dinding utara, pipa, genangan visual, shutter ke timur |
| Ruang 3 | **Muka Air** · 10×8 tile · jendela air bergerak, panel pompa mati, 1 catatan `catatan-pemelihara`, tangga ke permukaan |
| Teka-teki | Buka tiga katup berurutan **Mint → Amber → Magenta**, sesuai diagram di Loket. Salah urutan mereset semua katup tanpa penalti. |
| Petunjuk | Diagram tiga kotak warna di dinding Loket; saat katup disentuh, warna dan angkanya menyala. |
| State | `urutan: []`, `shutter: tertutup/terbuka`, `pintas: terkunci/terbuka`. Reset urutan saat salah atau saat room kosong. |
| Hadiah | 1 catatan baru, pintas ke `(155,40)`, vista jendela air dan genangan neon |
| Pintas | Pintas menghemat sekitar 2 dtk dibanding memutar lewat gang. Hadiah utamanya adalah ruang dan cerita. |
| Dependensi | Dika: interior authored + pintu keluar khusus ke `(155,40)`. Bima: urutan tiga katup. Tinta: diagram dan 1 catatan. Palet: katup, shutter, jendela air. Nada: hum pipa. |

**Alur pemain:**

```mermaid
flowchart LR
  A[Masuk dari blok-153] --> B[Loket: lihat diagram Mint-Amber-Magenta]
  B --> C[Pipa Bawah: buka tiga katup]
  C -->|salah urutan| R[Reset katup, tanpa hukuman]
  R --> C
  C -->|urutan benar| D[Muka Air: baca catatan, lihat vista]
  D --> E[Naik ke promenade 155,40]
```

**Kriteria lulus:**
- Pintu `blok-153` membuka ruang authored, bukan kamar generatif.
- Urutan benar membuka shutter; urutan salah mereset tanpa mengunci katup.
- Pintas menempatkan pemain di tile `(155,40)` yang bisa diinjak dan tidak menumpuk dengan prop; pemain bisa masuk lagi lewat `(155,44)`.
- Exit khusus tidak memindahkan pemain ke luar peta atau ke dalam tembok saat dipanggil dari posisi mana pun di Muka Air.
- Label toko `blok-153` dan papan nama ruang memakai teks final Tinta.

## 4. Akar Bawah Rimbun

**Tema:** "Air yang masuk tidak keluar." Menyentuh `kolam-catatan` dan `batu-kembar` tanpa melawan teks lama.

| Hal | Spesifikasi |
|---|---|
| Distrik | Rimbun Cahaya |
| Pintu masuk | Gerbang akar baru di `(84,94)`, tepat di tepi selatan grove (grass, bukan jalur/lore) → Akar Depan |
| Pintu keluar | Kembali ke gerbang akar `(84,94)`; tanpa pintas tambahan |
| Ruang 1 | **Akar Depan** · 10×8 tile · gerbang permukaan, akar, jamur, pintu ke utara |
| Ruang 2 | **Jantung Embun** · 15×11 tile · kolam tengah visual, tiga rune di barat/utara/timur, koridor ke barat daya dan timur |
| Ruang 3 | **Kolam Bawah** · 12×9 tile · kolam pantul, langit-langit bercahaya, 1 catatan `batu-akar`, tanpa teka-teki |
| Teka-teki | Putar tiga rune dengan E sampai garis cahayanya menghadap kolam tengah. Petunjuknya relief tiga panah di lantai Jantung Embun. Salah arah hanya memutar rune. |
| State | `arahRune: {barat, utara, timur}` masing-masing 4 arah; `gerbangAkar: tertutup/terbuka`. Tidak ada state gagal. |
| Hadiah | 1 catatan baru, vista Kolam Bawah, getaran lembut dan suara pad saat gerbang terbuka |
| Dependensi | Dika: interior authored + gerbang akar. Bima: rotasi rune. Tinta: 1 catatan. Palet: gerbang akar + rune berarah. Nada: pad gua. |

**Alur pemain:**

```mermaid
flowchart LR
  A[Masuk gerbang akar 84,94] --> B[Akar Depan]
  B --> C[Jantung Embun: lihat relief]
  C --> D[Putar tiga rune ke arah kolam]
  D -->|belum semua| C
  D -->|tiga benar| E[Kolam Bawah: baca catatan, lihat vista]
  E --> F[Kembali ke gerbang akar]
```

**Kriteria lulus:**
- Gerbang akar hanya menempati tile `(84,94)` yang bisa diinjak; tidak menutup jalur atau lore.
- Tiga rune bisa diputar bolak-balik; kombinasi benar membuka koridor ke Kolam Bawah.
- Pemain bisa keluar kapan saja, termasuk sebelum menyelesaikan rune ketiga.
- Tidak ada penalti waktu atau damage; tidak ada hadiah ekonomi.

## 5. Interior jangkar (P1)

Saat ini ke-28 pintu memakai `buildInterior()` generatif yang sama. Aula Benteng mendapat anvil, rak, peti, dan 2–3 warga bernama acak dari pool medieval; Pondok bisa memuat warga asing. Tiga interior jangkar berikut memperbaiki momen "masuk ke tempat yang berarti":

| Interior | Pintu | Ukuran | Isi | Kenapa |
|---|---|---|---|---|
| **Pondok Nelayan** | `pondok` `(66,34)` | 12×10 | Tempat tidur, kompor, peti, rak joran, meja, jendela menghadap danau, tanpa NPC | Ini rumah pemain. Warga acak di rumah pemain merusak ilusi |
| **Aula Benteng** | `aula-benteng` `(20,35)` | 18×12 | Meja panjang, perapian, panji, peta, tangga ke Aula Bawah, Gerald/Bunda Maret bisa lewat | Ruang bersama pertama di distrik barat |
| **Pasar Bawah Neon** | `blok-153` `(155,44)` | 14×10 | Konter, rak barang, terminal mati, tangga servis ke Jalur Inspeksi | Toko yang dikunjungi pemain saat pertama masuk Neon |

**Aturan interior jangkar:**
- Tidak menambah NPC baru; maksimal memakai warga yang sudah ada di distrik itu.
- Tidak menambah layanan baru (jual, beli, simpan) tanpa Gagas/Pixel.
- Interior jangkar memakai sistem `Interior` yang sama; pintu kembali ke tile asal.
- Rumah warga lain tetap generatif. Jangan mengubah 28 pintu sekaligus.

## 6. Catatan implementasi untuk Dika/Bima

- **Door → interior mapping:** tambahkan peta pintu khusus sebelum fallback `buildInterior`; interior jangkar boleh berupa fungsi data di `interior.ts` atau modul baru, tanpa mengubah renderer.
- **Portal keluar khusus:** `Interior` sekarang hanya punya satu pintu kembali. Ruang B butuh exit kedua ke `(155,40)`; usulan minimal: field `exits: Array<{tx, ty, toWorldX, toWorldY, requires?: string}>` atau callback saat berdiri di tile exit.
- **State teka-teki:** simpan di state room (sama seperti pesanan/kebun) atau state sesi klien jika server belum siap. Aturan penting: jangan pernah menyimpan state gagal permanen. Reset saat room kosong atau saat pemain keluar.
- **Tidak mengubah renderer.** Ruang memakai tile interior, furnitur, dan prop yang ada; prop baru (`rodaParit`, `katup`, `shutter`, `gerbangAkar`, `runeArah`) cukup ditambahkan ke atlas dan `VARIANTS`.
- **Urutan aman:** interior jangkar Pondok → Aula → Pasar Bawah → satu ruang eksplorasi (A) → B → C. Setelah tiap langkah, jalankan `npm run typecheck`, `npm run build`, smoke, dan cek manual pintu.

## 7. Kriteria lulus untuk Vera

| Uji | Langkah | Hasil yang diharapkan |
|---|---|---|
| Masuk-keluar | Pakai tiap pintu dari luar, kembali lewat pintu atau exit | Pemain muncul di tile yang bisa diinjak, bukan di dalam prop atau tembok |
| Reset teka-teki | Masukkan kombinasi salah 3× | Tidak ada crash, tidak ada state terkunci, petunjuk tetap terbaca |
| Keluar paksa | Keluar di tengah teka-teki, masuk lagi | State kembali aman (reset atau lanjut sesuai keputusan), tidak ada softlock |
| Room online | 2–4 pemain masuk bersamaan | Gerbang/pintas terbuka untuk semua; lore tetap per pemain; tidak ada hadiah ganda |
| Offline / solo | Matikan server, ulangi semua ruang | Semua ruang tetap bisa diselesaikan; pintas bekerja lokal |
| HP & sentuh | Selesaikan tiap ruang dengan kontrol sentuh | Prompt E muncul di dekat objek, tidak butuh ketepatan piksel |
| Regresi | Jalan ke semua 28 pintu lama | Tidak ada pintu yang berubah menjadi ruang salah atau keluar ke koordinat salah |
| Ekonomi | Selesaikan 3 ruang | Koin, ikan, dan umpan tidak berubah; hanya lore dan shortcut yang bertambah |

## 8. Batas

- Semua ruang di dokumen ini **belum dibuat** dan bukan syarat selesai 1.0.
- Tidak ada combat, musuh, jebakan damage, atau item langka di dalam ruang.
- Tidak ada catatan yang wajib dibaca untuk menyelesaikan ruang; lore selalu opsional.
- Jika Arka/Dika memilih pendekatan lebih sederhana (misalnya satu ruang authored dulu, bukan tiga), urutan prioritasnya: Aula Bawah Benteng, lalu Pondok authored, lalu Jalur Inspeksi Neon, lalu Akar Bawah Rimbun.
