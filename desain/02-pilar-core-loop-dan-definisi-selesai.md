# Pilar, Core Loop, dan Definisi "Selesai" Senja

**Status:** Draf arah desain · v2.0 (basis Fishing Gameplay V2) · **belum diuji** · Gagas · 26 Des 2026
**Basis:** `mancing-senja/senja@a69eb9c`, `README.md`, dan audit di `01-audit-sistem-dan-ekonomi.md`.

## 1. Identitas game

> **Senja adalah game mancing pixel santai buat dimainin bareng. Satu danau, satu desa, dua kampung kecil, empat dunia rasa. Buat orang yang baru pulang kerja.**

Produk ini bukan life-sim luas dan bukan game combat. Kekuatannya ada di tiga hal yang sudah ada di repo: **ritual mancing yang dalam tapi menenangkan** (lempar, nibble, sambar, tarik dengan drag & stamina, landing, kartu), **dunia mungil yang padat** (10 perairan, 4 distrik, 23 warga, 16 catatan), dan **kebun bareng** yang membuat room terasa seperti kampung. Fishing V2 sudah memperdalam ritual mancing (4 umpan, cuaca, feeding window, senar, kail, kondisi alat). Desain ke depan harus memberi ritual itu **alasan untuk diulang** dan **dunia yang berubah karena usaha pemain**, bukan menambah genre baru.

## 2. Tiga pilar desain

| Pilar | Arti untuk pemain | Konsekuensi | Yang ditolak |
|---|---|---|---|
| **1. Santai yang punya arah** | 20 menit cukup untuk satu hari yang bermakna. Selalu ada 1–3 tujuan kecil yang jelas: pesanan hari ini, satu ikan incaran, satu catatan. | Tiap hari punya 3 Pesanan Warga; jurnal punya langkah koleksi & mastery (grade, landing mulus); pemain tidak pernah bingung "sekarang ngapain". | Bar energi, rasa lapar, alat rusak permanen, penalti ikan lepas, streak login, FOMO. |
| **2. Satu danau, empat rasa** | Dunia kecil yang padat: tiap perairan punya ikan khas, suasana, dan alasan sendiri untuk dikunjungi. Jalan kaki adalah bagian dari main. | 10 perairan dengan identitas jelas (7 spot + 3 parit/dermaga/kolam distrik); 80 ikan punya habitat; 4 distrik punya keluarga ikan sendiri; umpan & waktu saling melengkapi. | Peta lebih luas yang kosong, distrik yang cuma beda warna, grinda satu spot terbaik. |
| **3. Tumbuh bareng** | Kebun, pesanan, pemulihan desa, papan, dan lampion milik room. Room yang sama terlihat makin hidup; solo tetap utuh. | Progres Pemulihan Lembah per room; pesanan bisa disetor siapa pun; perubahan dunia terlihat (lentera, bunga, petak baru). | PvP, mencuri hasil kebun, hukuman untuk pemain yang jarang online, konten yang hanya bisa didapat satu orang. |

**Uji tiga pilar saat ragu:** kalau sebuah fitur membuat pemain merasa dikejar, membuat peta lebih kosong, atau membuat satu pemain unggul di atas pemain lain, fitur itu ditolak atau dirancang ulang.

## 3. Core loop berlapis

| Lapisan | Durasi | Isi | Hadiah | Umpan balik |
|---|---|---|---|---|
| **Detik** | 15–25 dtk | Lempar kail → tunggu 2–10 dtk → nibble → sambar → tarik (tension, drag, pump, stamina) → landing → kartu tangkapan | Ikan + grade + ukuran + kualitas landing → keranjang | Suara, partikel, kartu, fanfare grade, catatan jurnal & mastery |
| **Menit** | 2–5 mnt | Satu siklus kebun; satu perjalanan ke perairan lain; satu catatan sejarah; satu percakapan warga | Panen, spesies baru, lore, memori NPC | Ikon siap panen, suara panen, catatan bertambah |
| **Harian** | 20 mnt (1 hari) | 3 Pesanan Warga + kebun + pilih perairan/umpan sesuai cuaca, waktu, dan suasana hati → jual/setor di keranjang → tanam/siram → servis alat bila perlu → malam → ganti hari | Koin, Poin Lembah, memori NPC, milestone, pesanan baru | Ganti hari: pesanan baru, papan segar, autosave |
| **Mingguan** | 7 hari = 1 musim = 2 jam 20 mnt | 21 pesanan, 1 Malam Lampion di hari ke-7, ganti musim (ikan, pakaian, cahaya berubah), target tabungan gear/pemulihan | Ikan musiman, lampion, hadiah festival | Banner musim, papan tersorot, hadiah tahap |
| **Bulanan** | 28 hari = 4 musim = ±9 jam 20 mnt | Satu tahun penuh: 4 musim, 4 Malam Lampion, 4 tahap Pemulihan Lembah tuntas | Gelar, lencana, 80 ikan, 6 temuan, 16 lore | Papan "Lembah Pulih", koleksi lengkap |

### 3.1 Alur satu hari yang dituju (Hari 1, sesi pertama)

```mermaid
flowchart TD
  A[Muncul di ujung Dermaga Tua] --> B[Panduan: lempar kail, tangkap ikan pertama]
  B --> C[Ikan masuk keranjang, toast: nilai X saat dijual]
  C --> D[Keranjang desa: jual, lihat koin bertambah]
  D --> E[Papan bibit: beli 1 bibit, tanam & siram]
  E --> F[Papan Pesanan: lihat 3 pesanan hari ini, pilih yang cocok]
  F --> G[Jelajah: Teluk / Sungai / distrik / satu prasasti / sapa warga]
  G --> H[Setor pesanan, jual sisa, tanam lagi, servis bila perlu]
  H --> I[Hari berganti: tanaman tumbuh, 3 pesanan baru, autosave]
```

Urutan tidak dipaksakan; panduan hanya menampilkan satu langkah berikutnya dan tidak mengunci gerakan.

### 3.2 Ritme mingguan

| Hari | Fokus alami | Yang terjadi di room |
|---|---|---|
| 1–2 | Isi ulang stok, kerjakan pesanan mudah, tanam 12 petak, beli Senar Kepang/Kail Tajam | Pesanan baru, kebun mulai terisi |
| 3–5 | Jelajah distrik, kejar ikan pesanan, beli Joran Danau & perlengkapan | Bunga/lentera tahap Pemulihan mulai terlihat |
| 6 | Kejar target poin atau uang sebelum musim habis; servis alat; siapkan umpan | Papan mengumumkan Malam Lampion besok |
| 7 | **Malam Lampion** saat senja; setor pesanan bernilai besar; panen terakhir | Ikan Lentera naik, hadiah koin pesanan ×1,5, suasana desa berubah |
| Ganti musim | Bangun ke musim berikutnya | Warna daun, pakaian warga, dan tabel ikan berubah |

## 4. Kurva progresi yang dituju `[usulan]`

Asumsi: sesi kasual 20 menit; pemain baru memakai ±9–10 menit untuk memancing (8–10 tangkapan), 3–4 menit kebun/pesanan, sisanya jalan dan ngobrol. Penghasilan kasual **±4.800–6.000 koin per hari** setelah hari 2 (rincian di `04-balancing-dan-tabel-angka.md`).

| Sesi / hari | Yang dikerjakan pemain | Tonggak yang diharapkan | Isi baru yang terasa |
|---|---|---|---|
| **Sesi 1 (Hari 1)** | Tangkapan pertama, jual pertama, tanam, 3 pesanan, 1 prasasti | Koin 1.300–2.000; Panduan selesai; tahap 1 Pemulihan Lembah; Joran Serat (700) + Senar Kepang (450) atau Kail Tajam (400) | Pesanan, milestone pertama, diskon 10%, Malam Lampion diumumkan |
| **Sesi 2–3 (Hari 2–4)** | 12 petak terisi, 2 perairan baru, 1 distrik, beli Joran Danau (2.800) | 10–15 ikan; tahap 2 Dermaga Terang (hari 3–4); perlengkapan Senar Danau/Kail Lingkar | Ikan khas distrik, lentera dermaga, umpan mulai berarti |
| **Sesi 4–7 (Hari 5–7)** | 3 distrik dijajal, panen rutin, kejar Malam Lampion pertama | 20–30 ikan; tahap 3 Kebun Berbunga (12→16 petak); Joran Senja (8.500); 8–12 lore | Petak tambahan, festival pertama, ganti musim |
| **Sesi 8–14 (Hari 8–14)** | Semua perairan, 16 lore, kejar pesanan bernilai besar & grade | 35–55 ikan; tahap 4 Lembah Pulih (3.000 poin); Joran Lembah (19.000) | Gelar room, lampion permanen, Pesta Raya |
| **Sesi 15–30+** | Koleksi 80 ikan, kejar grade Epik–Mitos & landing mulus, panen bareng | 60–80 ikan; 6/6 temuan; 16/16 lore; gelar koleksi | Lencana jurnal, lampion tiap musim |
| **Jangka panjang** | Kombinasi grade langka, lomba papan, main bareng | 516 kombinasi, gelar | Papan Sorotan Musim, distrik ke-5 |

Target waktu utama (sampai tahap 4 + Joran Lembah) **±10–14 sesi** atau 3,5–4,7 jam main kasual; koleksi 80 ikan **±12–18 jam**. Angka ini adalah target desain untuk diuji Sari, bukan janji.

## 5. Persona dan kebutuhan

| Persona | Situasi | Kebutuhan desain | Sistem yang menjawab |
|---|---|---|---|
| **Pulang kerja** (utama) | 20–30 menit malam, laptop/HP, sering sendiri | Cepat dapat aksi; satu hari terasa tuntas; simpan aman; tidak dihukum kalau berhenti mendadak | Onboarding 6 langkah, Pesanan 3/hari, autosave, simpan keranjang & tackle |
| **Mabar akhir pekan** | 2–4 teman satu room, 1–2 jam | Tugas bersama yang bisa diselesaikan siapa pun; kebun terasa milik bersama; momen bersama | Kebun 12–16 petak, Pesanan room, Pemulihan Lembah, Malam Lampion, papan |
| **Kolektor** | Suka daftar, angka, rekor | Tiap ikan punya rumah dan peluang masuk akal; hadiah di ambang jelas; grade & landing mulus punya tangga | Matriks habitat, Milestone Catatan, grade/mulus milestone, papan |
| **Penjelajah cerita** | Suka dunia, warga, rahasia | Alasan mengunjungi tempat; warga bereaksi pada perbuatan | Lore, memori NPC `gift`, pesanan dari warga tiap distrik |
| **Pengrajin alat** (baru di V2) | Suka mengatur umpan, senar, kail, drag | Pilihan alat punya konsekuensi yang terbaca dan tidak menghukum | Harga gear/umpan baru, servis berbatas, hadiah umpan dari milestone |

## 6. Definisi "selesai" versi desain

Senja dianggap selesai (versi desain) bila semua butir berikut ada dan lulus uji Vera/Sari:

**A. Sistem**
- [ ] Rebalance V2 terpasang: koin awal 90; 5 joran (dengan `strength`/`shockAbsorb`); harga 3 senar & 3 kail baru; servis maksimal 2.000 koin; harga 4 umpan 24/18/70/96; tanaman baru; `biteMul`; matriks habitat + temuan.
- [ ] Pesanan Warga 3/hari/room berjalan offline, deterministik, selalu bisa dipenuhi.
- [ ] Milestone Catatan (80 ikan, 5 tangga grade + Mulus) memberi hadiah sekali saja.
- [ ] Panduan Hari Pertama 6 langkah selesai di sesi pertama ≥ 80% pemain baru.
- [ ] Pemulihan Lembah 4 tahap dengan hadiah yang terlihat; progres tersimpan per room.
- [ ] Malam Lampion berjalan tiap hari ke-7 musim.
- [ ] Simpan-muat memuat keranjang, bibit, hasil panen, seluruh state tackle V2, memori NPC, milestone, panduan.
- [ ] Papan komunitas: pesanan, progres Pemulihan Lembah, sorotan musim (P2), hitungan 80 ikan terpisah dari 6 temuan.

**B. Konten**
- [ ] 80 ikan + 6 temuan, semuanya punya peluang terbaik ≥ 2% dan minimal 1 tempat khas.
- [ ] 7 spot + 3 perairan distrik memiliki peran berbeda (lihat doc 05).
- [ ] 6 tanaman dengan peran dan waktu tumbuh berbeda; tidak ada yang dominan tanpa biaya.
- [ ] 5 joran, 3 senar, 3 kail, 4 umpan, 4 tahap pemulihan, 1 festival, 4 musim.
- [ ] 23 warga dapat menjadi pemberi pesanan; 16 catatan sejarah; usul 4 catatan tambahan.
- [ ] Semua teks pesanan, hadiah, dan panduan tersedia lokal (tanpa internet/AI).

**C. Bukti**
- [ ] Tidak ada bug Blocker/Kritis; 0 error konsol; 10 menit offline tanpa error.
- [ ] Kriteria lulus di `03` (per sistem) dan `04` (balancing) terpenuhi dengan bukti Vera/Sari.
- [ ] Playtest eksternal minimal 6 pemain: ≥ 80% menyelesaikan minimal 2 dari 3 pesanan di Hari 1; ≥ 80% "ingin main lagi" ≥ 4/5; 0 kehilangan data saat muat ulang.

## 7. Di luar lingkup (sadar tidak dikerjakan)

- Combat, crafting ramuan, ternak, rumah yang bisa dibangun, pernikahan, musim untuk tanaman, pasar pemain, trading, PvP.
- Co-op lebih dari 8 pemain, akun lintas server, cloud save di luar profil Supabase yang sudah ada.
- Distrik ke-5 (issue #11) dan penambahan puluhan ikan baru: dikerjakan setelah loop P0/P1 terbukti, bukan syarat selesai.
- Aplikasi mobile native: game tetap berbasis browser dengan kontrol sentuh yang sudah ada.
- Menambah lapisan simulasi alat baru di luar V2 (misalnya crafting joran): tidak perlu; V2 sudah cukup dalam.
