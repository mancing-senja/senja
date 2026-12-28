# Kasir 24: Lembah Kecil

> Salinan simpan di repo: file main ada di `kasir-24-lembah-kecil-pemain.html` (sama dengan `dist/kasir-24-lembah-kecil.html` di proyek). Proyek lengkap ada di `/var/lib/openbot/OpenBot/Shared/studio-pixel/kasir-24-lembah-kecil/`.

Game kasir pixel art open world yang santai. Pemain menjadi kasir baru di **Toko Berkah 24**, Desa Sukamaju, Lembah Kecil: melayani lima shift cerita, memindai barang, menerima tunai atau QRIS, menghitung kembalian, mengantar titipan ke warga, lalu membuka laci tua Kakek Wira dengan kode dari tiga struk lama. Di antara shift, dunia terbuka bisa dijelajahi bebas: alun-alun, rumah yang bisa dimasuki, sawah, rimba, danau, bukit, dermaga, dan mercusuar.

> **Main online sekarang:** https://kasir-24-lembah-kecil-game-pixel-art-open-world-3uzexc9uw3.openbot.site

> Catatan arah: ini adalah perbaikan dari build sebelumnya yang salah fokus ke pertanian. Semua mekanik kebun, memancing, dan kerajinan sudah dihapus. Inti permainan sekarang murni kerja kasir, dengan dunia open world sebagai tempat cerita, titipan, dan warga.

## Status

- Versi: 2.0 "Kasir 24: Lembah Kecil", bisa dimainkan dari judul sampai akhir cerita dan mode setelah tamat.
- Sudah diuji di browser desktop dan ukuran layar HP (Playwright Chromium).
- Sudah online di hosting OpenBot: https://kasir-24-lembah-kecil-game-pixel-art-open-world-3uzexc9uw3.openbot.site (masa aktif 30 hari sampai 27 Januari 2027, bisa diperpanjang dengan publish ulang). Folder `hosting/` berisi `index.html` dan `cover.png` yang dipublikasikan.
- Semua aset dibuat lewat kode: sprite, tile, ikon 13 produk, potret 16 karakter, latar judul, UI, musik, dan efek suara. Font pixel memakai font orisinal Studio Pixel yang sudah ada di proyek. Tanpa aset pihak ketiga, tanpa internet saat bermain.

## Fitur

- **Lima shift cerita** dengan 25 pelanggan cerita: 6 warga Lembah Kecil dan 10 pelanggan tambahan dengan sprite serta potret sendiri.
- **Meja kasir lengkap:** 13 barang toko (Kopi Tubruk sampai Cokelat Batang), harga Rupiah, promo harian yang otomatis dihitung, tunai dengan keypad kembalian, dan QRIS.
- **Kesabaran pelanggan:** salah pindai atau salah hitung mengurangi kesabaran; pelanggan bisa kabur. Umpan balik salah hitung menyebut kurang atau lebihnya.
- **Bintang dan upah:** 3 bintang kalau 5 pelanggan benar, 2 bintang kalau 3-4 benar, 1 bintang sisanya. Upah shift cerita = 40 + 10 per pelanggan benar + bonus 20 kalau semua tepat.
- **Toko Berkah 24:** belanja camilan pakai koin upah untuk hadiah ke 6 warga (favorit masing-masing), serta dua perlengkapan: **Sepeda Ontel** (jalan lebih cepat) dan **Celemek Kasir** (kesabaran pelanggan turun lebih lambat).
- **Empat titipan toko:** antar paket ke Kakek Warsito (dermaga), Dewi (kebun bunga), Pak Jaya (bengkel), dan Sari (Bukit Pandang). Warsito memberi petunjuk laci, Dewi/Jaya/Sari memegang tiga struk lama berisi angka 17, 04, dan 08.
- **Laci Tua Kakek Wira:** keypad enam angka; kode 170408 membuka laci, memberi 300 koin renovasi, dan memicu akhir cerita tiga tingkat: **Penjaga Toko Berkah 24**, **Keluarga Berkah 24**, atau **Toko Bertahan**.
- **Setelah tamat:** jelajah bebas, **Shift Bonus** harian dengan pelanggan acak, dan **Mode Lembur**: 8 pelanggan acak, satu promo acak, 3 nyawa, skor (120 per pelanggan dilayani + 40 per nyawa tersisa), rekor tersimpan, upah 6 koin per pelanggan.
- **Dunia open world 160 x 120 petak:** Desa Sukamaju, Toko Berkah 24 dan meja kasirnya, rumah Kakek Wira yang bisa dimasuki, alun-alun, sawah, kebun bunga, rimba 1.000+ pohon, Danau Kaca, Mata Air Tua, sungai dan air terjun, dermaga, Bukit Pandang, dan Mercusuar Tua.
- **Warga hidup:** 6 warga dengan jadwal harian, berjalan otomatis mengikuti rute, dialog sesuai kemajuan cerita, dan penanda tugas.
- **Lengkap:** siklus pagi-malam dan cuaca, Jurnal, Peta bergambar dengan penanda tujuan, Tas, Jeda, simpan otomatis dan manual, pengaturan musik/suara/efek layar, 4 lagu dan ±27 efek suara WebAudio, kontrol keyboard serta joystick dan tombol sentuh di HP.

## Cara Main

1. Buka `dist/kasir-24-lembah-kecil.html` di browser. Satu file, jalan offline.
2. Klik **Mulai Baru**, baca surat Kakek Wira, klik **Turun ke Desa**.
3. Temui **Bu Ratna** di Toko Berkah 24 (alun-alun) dan pilih "Siap, Bu! Mulai kerja".
4. Berdiri di **Meja Kasir** depan toko (tekan `E` / `Spasi` atau tombol `A`), lalu klik **Buka Toko & Mulai Shift**.
5. Pindai barang sesuai pesanan. **Tunai:** hitung `uang dibayar - total belanja`, ketik lewat keypad atau keyboard, lalu tekan **Kasih** / `Enter`. **QRIS:** tekan **Pembayaran Diterima** / `Enter`.
6. Setelah shift, antar titipan toko ke warga sesuai Jurnal (`J`). Setelah 5 shift dan 3 struk lengkap, buka **Laci Tua** di Meja Kasir dengan 6 angka.

### Kontrol

| Aksi | Keyboard | Mouse / Layar sentuh |
|---|---|---|
| Gerak di dunia | `WASD` atau panah | Joystick kiri |
| Aksi, bicara, mulai shift | `E` atau `Spasi` | Tombol `A` di kanan |
| Tas Kasir | `I` atau `Tab` | Tombol Tas |
| Jurnal / Peta | `J` / `M` | Tombol Jurnal / Peta |
| Jeda, tutup panel | `Esc` | Tombol Menu / × |
| Pindai barang | `1`-`9`, `0`, `Q`, `W`, `E` | Klik/tap kartu barang |
| Ketik kembalian | `0`-`9`, `Backspace`, `Enter` | Keypad lalu Kasih |
| QRIS | `Enter` | Tombol Pembayaran Diterima |
| Kode laci | `0`-`9`, `Backspace`, `Enter` | Keypad lalu Buka |

## Cara Menjalankan

- **Langsung dari file:** buka `dist/kasir-24-lembah-kecil.html` di browser.
- **Dari folder situs:** buka `site/index.html` lewat server statis, misalnya `python3 -m http.server 8770` di dalam folder `site/`.

Perintah build dan uji (contoh):

```bash
export PATH=/tmp/opencode/node/bin:$PATH
export NODE_PATH=/var/lib/openbot/OpenBot/Shared/studio-pixel/senja/node_modules
node scripts/build-single.js      # dist/kasir-24-lembah-kecil.html
node scripts/cover.js             # cover.png 1200x630
node tests/logic.js               # data, kasir, promo, titipan, laci, ending, simpanan
node tests/playthrough.js         # main nyata lewat klik & keyboard sampai ending
node tests/mobile.js              # 390x844 sentuh + 4 ukuran layar lain
node tests/edge.js                # file tunggal offline, audio, input, kasus tepi
node tests/capture.js             # tangkapan layar kurasi
```

## Bukti Uji (build final yang sama)

Semua uji memakai Playwright Chromium terhadap build final. Tangkapan layar mentah ada di `bukti/playthrough/` dan `bukti/uji-mobile/`; kurasi ada di `bukti/` dan `bukti/mobile/`.

- **`logic.js`: lulus.** Memeriksa data 13 produk dan ikonnya, 5 shift x 5 pelanggan (total 25) dengan total dan uang tunai valid, 6 warga, 4 titipan, tiga struk yang angkanya cocok dengan kode laci `170408`, ambang 3 ending, keterjangkauan 10 titik penting, konteks Meja Kasir, dialog pembuka, mekanik kasir lengkap (salah pindai, pindai ganda, input kosong, kurang/lebih Rp1.000, backspace, QRIS, promo Teh Melati Rp4.000, pelanggan kabur), rumus bintang dan upah (110 / 70 / 40 koin), empat titipan dan struk, belanja dan upgrade, aturan hadiah, tidur dan tidur otomatis, simpan-muat, penolakan 6 varian simpanan rusak, kode laci, ending "Penjaga Toko Berkah 24", Mode Lembur (skor 240), Shift Bonus (1 bintang, upah 38), dan reset bonus harian.
- **`playthrough.js`: lulus.** Main nyata dari judul sampai ending: surat, gerak keyboard, dialog dan pilihan klik, Shift 1 dengan klik barang dan keyboard (termasuk salah pindai, salah hitung, keypad, tombol cepat `1`-`9`/`0`/`Q`/`W`/`E`), antar titipan ke dermaga, masuk rumah, tidur, bangun Hari 2, Shift 2 dengan promo dan QRIS, belanja di toko, antar titipan ke Dewi, hadiah favorit ke Adi, Jurnal/Peta/Tas/Menu, muat ulang halaman dan Lanjutkan, Shift 3-5, struk dari Jaya dan Sari, kode laci lewat keyboard, empat halaman ending, "Lanjut Jelajah", dan Mode Lembur lewat menu meja kasir. Hasil: 15/15 bintang, peringkat "Penjaga Toko Berkah 24".
- **`mobile.js`: lulus.** Di 390 x 844 sentuh: judul, surat, bermain, HUD tidak bertumpuk, joystick menggerakkan pemain, tombol A membuka dialog, pilihan dialog cukup besar, Shift 1 selesai lewat tap (pindai, keypad, modal hasil), serta Jurnal, Tas, Peta, Laci, Toko, dan Cara Main muat tanpa luapan. Di 844 x 390, 360 x 740, 320 x 568, dan 667 x 375: tidak ada luapan mendatar, HUD dan tombol tidak bertumpuk, Meja Kasir, briefing, Jurnal, Cara Main, Kredit, dan judul muat di layar.
- **`edge.js`: lulus.** File tunggal `dist/kasir-24-lembah-kecil.html` (421 KB) dibuka lewat `file://` dalam mode offline: 0 permintaan jaringan, bisa mulai shift, menyimpan, memuat ulang, dan melanjutkan. Audio baru siap setelah gerakan pengguna, lagu berpindah judul/desa/malam/festival, toggle musik/suara/efek layar bekerja. Input terisolasi saat dialog/modal, blur jendela melepas tombol, ubah ukuran jendela mempertahankan kanvas 480 x 270. Kasus tepi kasir: tombol liar diabaikan, input kembalian dibatasi 7 angka, non-angka ditolak, pelanggan kabur, upah 0 benar = 40 koin, kode laci dibatasi 6 angka, simpanan tanpa shift tidak bisa dibuka, serta tombol beli dan pilihan dialog nonaktif tidak bisa dipicu.
- **`capture.js`: lulus.** 23 tangkapan layar kurasi desktop (1280 x 720) dan 7 tangkapan layar kurasi HP (390 x 844) di `bukti/` dan `bukti/mobile/`, tanpa error halaman.
- **Uji online langsung (28 Desember 2026): lulus.** Di URL publik, halaman dimuat dengan judul dan metadata benar, `cover.png` 1200 x 630 termuat sebagai gambar pratinjau, mulai game baru, buka shift 1, layani pelanggan pertama dengan klik dan keyboard, selesaikan shift dengan 3 bintang dan upah 110 koin, simpan, muat ulang halaman, lalu Lanjutkan memulihkan progres. Di 390 x 844 sentuh: judul, mulai, shift, pindai, dan layar bayar tampil tanpa luapan dan tanpa error. Bukti tangkapan layar online ada di `bukti/live/`.

## Struktur File

- `site/index.html`: kerangka halaman, HUD, layar judul, surat, dialog.
- `site/style.css`: tema pixel dan tata letak desktop/HP.
- `site/js/world.js`: peta dunia, bangunan, properti, Meja Kasir, titik interaksi.
- `site/js/art-*.js`: tile, ikon produk, sprite, potret, latar judul toko, peta mini.
- `site/js/data.js`: produk, promo, 5 shift, 25 pelanggan, titipan, struk, dialog, ending.
- `site/js/engine.js`: mesin game, logika kasir, titipan, laci, simpanan, API uji.
- `site/js/render.js`, `ui-core.js`, `ui-panels.js`, `audio.js`, `main.js`: render, UI, suara, loop.
- `dist/kasir-24-lembah-kecil.html` (dan salinan `dist/index.html`): versi satu file siap dibuka langsung.
- `hosting/`: isi yang dipublikasikan ke openbot.site (`index.html` dan `cover.png`).
- `scripts/build-single.js`, `scripts/cover.js`: pembuat build tunggal dan sampul.
- `tests/`: lima skrip uji dan `util.js`.
- `bukti/`: tangkapan layar kurasi dan mentah.
- `cover.png`: sampul 1200 x 630.

## Catatan Teknis

- Kanvas internal 480 x 270, tile 16 px, dunia 160 x 120 petak, `image-rendering: pixelated`.
- 1 menit game = 0.55 detik nyata; hari berjalan 06.30-24.00. Toko buka 07.00-21.00; shift bisa dimulai 07.00-20.00 dan memakan 1 jam game.
- Promo per shift cerita: Shift 1 tanpa promo, Shift 2 Teh Melati Rp4.000, Shift 3 Keripik Singkong Rp6.000, Shift 4 Cokelat Batang Rp8.000, Shift 5 Kopi Kaleng Rp7.000.
- Ending: "Penjaga Toko Berkah 24" jika bintang >= 13 atau (>= 12 dan hati >= 12); "Keluarga Berkah 24" jika bintang >= 9 atau (>= 8 dan hati >= 10); selain itu "Toko Bertahan".
- Simpanan memakai kunci `lk.kasir.save.v2` dan pengaturan `lk.settings.v1`. Simpanan versi lama (v1) atau rusak ditolak aman.
- API uji tersedia di `window.__lk.api` (dipakai skrip uji, bukan bagian tampilan pemain).

## Batas dan Sisa Pekerjaan

- Belum diuji di HP fisik, browser selain Chromium, atau oleh penguji luar; audio belum ditinjau manusia.
- Bahasa game hanya Indonesia.
- `tests/playthrough.js` butuh sekitar 80-100 detik karena memakai klik, keyboard, dan tangkapan layar nyata.
