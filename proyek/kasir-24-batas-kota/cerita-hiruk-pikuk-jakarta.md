# Hiruk Pikuk Jakarta: Karier Awan

Tanggal: 30 Desember 2026
Proyek: Hiruk Pikuk Jakarta (folder proyek tetap `kasir-24-batas-kota`)
Mode: Karier Awan di `site/js/karier.js` + `site/js/karier-data.js`

## Identitas baru

Kasir 24: Batas Kota berganti judul menjadi **Hiruk Pikuk Jakarta**. Semua bagian sekarang menyatu dalam satu game:

- **Mulai Karier** membuka cerita utama Karier Awan: delapan bab kerja dari serabutan sampai kursi menteri, lalu Bursa Kerja berisi 30 kerjaan tambahan.
- **Mulai Baru** tetap membuka dunia kasir pixel open world Toko Berkah 24 yang lama (enam malam kasir, lima utas, tiga proyek, mancing, foto, kartu pos, tiga akhir). Dunia ini menjadi "kerja kasir" Awan di Bab 3 dan bisa dimainkan kapan saja.
- **Peta Jakarta** membuka Atlas Transit dari kode dan gambar peta pemilik: 10 lin legenda, 42 stasiun, 51 kendaraan, misi komuter, 8 layer, jam, modal Armada, Edit Jalur dengan Tambah/Hapus Jalur, dan tombol Kisah Warga.
- **Kisah Warga** (7 jalur, 18 stasiun, 6 babak, 19 karakter Koleksi 100, ending Penjaga Jalur Raya) tetap ada di dalam Atlas dan bisa dibuka dari Karier Awan.
- Tombol **Lanjutkan** dan simpanan lama tetap memakai kunci yang sama: `bk.kasir.save.v1`, `bk.raya.v1`, `bk.settings.v1`. Karier Awan memakai kunci baru `hk.karier.v1`.

Subjudul di layar judul: **Dari Remeh Sampai Ga Remeh**. Tagline: "Satu kota, semua kerjaan. Dari sapu trotoar sampai kursi direksi."

## Premis

Awan datang ke Jakarta cuma bawa satu tas punggung, dua puluh ribu, dan tekad. Nggak ada koneksi, nggak ada ijazah mentereng. Dia memutuskan menerima kerjaan apa pun: bersih-bersih halte, jaga parkir, kurir, kasir toko 24 jam, guru honorer, staf admin kantor, manajer, direktur, sampai menteri. Semua pilihan biner di cerita ini tidak menghukum. Yang penting bukan jabatan akhirnya, tapi orang seperti apa Awan di sepanjang jalan.

## Delapan bab Karier Awan

| Bab | Kerjaan | Tier | Tempat | Judul | Inti |
|---|---|---|---|---|---|
| 1 | Tukang Sapu & Jaga Parkir | Remeh Dulu | Halte Rawamangun | Sapu Pagi di Halte | Nemu dompet di bangku halte. Pilih kejar pemiliknya atau titip pos polisi lalu bantu tukang parkir. Pelajaran: bersihin apa pun, jangan bersihin nama baik. |
| 2 | Kurir Kilat | Serabutan Naik Kelas | Stasiun Jatinegara ke Senayan | Paket Sebelum Hujan | Antar dokumen sebelum jam lima di Jakarta macet. Pilih naik rel atau lewat tol dan gang. Tautan ke Peta Jakarta Atlas Transit. |
| 3 | Kasir Toko Berkah 24 | Kasir | Toko Berkah 24, Simpang Batas | Lampu yang Selalu Nyala | Malam pertama kasir: promo, QRIS, Bu Wati, Pak Bakri, Kakek Warsito. Pilih ramah dulu atau teliti dulu. Tautan ke shift kasir open world. |
| 4 | Guru Honorer | Guru | SD Negeri Gang Melati | Kapur dan 32 Anak | Menggantikan Bu Rina mengajar. Raka nanya, "Berarti besok bisa jadi presiden dong?" Pilih "asal PR-nya dikerjain dulu" atau "kerjaan itu tangga, bukan lorong buntu". Tautan ke 18 Kisah Warga. |
| 5 | Staf Admin Kantor | Kantoran | Kantor Menara Merdeka, lantai 12 | Absen Pukul Tujuh | Pak Danu memberi kesempatan magang. Data salah input jelang laporan. Pilih benerin sendiri sampai lembur atau lapor Mas Bima dan kerjain bareng. |
| 6 | Manajer Operasional | Naik Kursi | Gudang Operasional, Jakarta Utara | Rapat Pukul Sembilan | Ada usul potong lembur. Pilih tolak potong lembur dan bongkar rute bareng, atau ajak semua tim rapat pagi. |
| 7 | Direktur Utama | Direksi | Ruang Direksi, lantai 20 | Kursi Direksi | Perusahaan mau ambil alih lahan pasar tempat Awan dulu jaga parkir. Pilih tolak, atau terima dengan syarat relokasi pedagang. |
| 8 | Menteri | Ga Remeh Sama Sekali | Kantor Kementerian, Jakarta Pusat | Kursi Paling Tinggi | Pelantikan Awan jadi lelucon nasional. Pilih program Kerja Apa Aja (upah adil, pelatihan, jaminan) atau keliling Indonesia 100 hari tanpa pengawal. |

Tamat: stempel **PEKERJA JAKARTA**, judul **Hiruk Pikuk Jakarta**, tiga paragraf penutup. Setelah tamat, semua bab bisa dibaca ulang lewat Tangga Karier dan Bursa Kerja terbuka. Tombol "Ulangi Karier dari Bab 1" meminta konfirmasi.

## Bursa Kerja: 30 kerjaan lain

Terbuka setelah Bab 8 selesai. Tiap kartu punya dua kalimat pembuka, satu pilihan biner, dan satu balasan, tanpa hukuman. Tanda "pernah" menandai kerjaan yang sudah dicoba. Empat tier:

- **Remeh (9):** Tukang Parkir, Tukang Sapu Halte, Kuli Bangunan, Kurir Makanan, Penjual Gorengan, Pengangkut Galon, Asisten Rumah Tangga, Satpam, Tukang Baso.
- **Menengah (12):** Barista, Pelayan Warkop, Guru Les Privat, Perawat, Montir, Penjahit, Fotografer, Admin Online Shop, Programmer, Wartawan, Petani Hidroponik, Nelayan.
- **Bergengsi (5):** Dokter Umum, Pilot, Pengacara, Arsitek, Notaris.
- **Paling Bergengsi (4):** Anggota DPR, Gubernur, Hakim Agung, Presiden.

Total dengan 8 bab utama: 38 peran kerja berbeda, dari tukang parkir sampai presiden. Semua nama, tempat, dan tokoh fiktif.

## Tampilan dan alur

- Overlay `#karierOverlay` bergaya pixel cozy: header gelap bergaris emas, kolom kiri profil Awan + Tangga Karier 8 bab, kolom tengah kartu cerita (ikon kerjaan pixel 12 x 12, tier, tempat, paragraf bernarasi Trebuchet, pilihan A/B, hasil, pelajaran), kolom kanan Kerja Lain dan Rapor Kerja.
- Di layar 900 px ke bawah, tampilan jadi satu panel dengan tab bawah **Kisah / Tangga / Kerja**; kartu bisa digulir dan tombol minimal 44 px.
- Ikon delapan bab digambar sebagai matriks piksel 12 x 12 (sapu, kardus, struk, buku, laptop, grafik, tas kerja, mahkota). 30 kerjaan Bursa memakai lencana kode dua huruf berwarna. Potret Awan memakai potret pemain game utama.
- Tombol jembatan: **Peta Jakarta** membuka Atlas di atas Karier tanpa menutup Karier; **Kisah Warga** membuka overlay 18 stasiun di atas Karier; **Masuk Shift Kasir** menutup Karier lalu melanjutkan atau memulai game kasir open world. Karier juga bisa dibuka dari menu Jeda (`data-act="karier"`) dan panel Peta.
- Simpanan `hk.karier.v1`: `{ current, done, jobs, visited }`. Progres bab disimpan saat bab selesai; kerjaan Bursa disimpan saat selesai; kunjungan ke Atlas, Kisah Warga, dan Kasir tercatat untuk Rapor dan ending. Simpan per bab yang belum selesai akan mulai dari awal bab itu saat dibuka lagi.
- Keyboard: Enter/Space lanjut, 1/2 atau A/B memilih, Escape menutup Bursa lalu Karier. Fokus tetap pada tombol saat memilih.
- Tidak ada data kerja eksternal atau permintaan jaringan; semua naskah, ikon, dan potret ada di build tunggal.

## Berkas

- `site/js/karier-data.js`: 8 bab, 30 kerjaan Bursa, tier, ending, intro.
- `site/js/karier.js`: overlay, mesin cerita, simpanan, ikon piksel, jembatan ke Atlas/Kisah/Kasir.
- `site/index.html`: judul, meta og/twitter, logo, tombol Mulai Karier, label Peta Jakarta, muat skrip karier.
- `site/style.css`: gaya judul baru dan seluruh kelas `.kar-*` termasuk tab HP.
- `site/js/ui-core.js`: refresh tombol Karier di judul, aksi `karier` di panel/menu.
- `site/js/ui-panels.js`: tombol Karier di menu Jeda dan panel Peta, teks Cara Main dan Kredit diperbarui.
- `site/js/main.js`: mengekspos `window.__lk.Karier`.
- `site/js/data.js`: intro Cara Main diperbarui.
- `scripts/cover.js` + `cover.png`: sampul baru Hiruk Pikuk Jakarta 1200 x 630.
- `tests/karier.js`: uji end-to-end desktop, HP 390 x 844, lanskap 844 x 390, offline file tunggal.
- `tests/edge.js`, `tests/playthrough.js`: judul halaman disesuaikan ke Hiruk Pikuk Jakarta.
- `bukti/karier/`: 13 tangkapan layar uji karier.
- `bukti/live/01-online-judul.png`, `04-online-hp-judul.png`, `22-online-karier-bab1.png` sampai `27-online-karier-hp-tangga.png`: bukti online baru.

## Bukti uji

- `node tests/karier.js`: **KARIER OK**. Desktop: judul baru, overlay muat, bab 1 lewat klik nyata, pilihan B, balasan, pelajaran, simpan, 8 bab berurutan sampai ending PEKERJA JAKARTA, Bursa 30 kerjaan, coba Barista, reload tetap tamat, jembatan Atlas/Kisah/Kasir, buka dari menu Jeda, 0 error. HP 390 x 844: judul muat, tiga tab, tap sampai bab selesai, tanpa luapan. Lanskap 844 x 390 dan offline file tunggal tanpa jaringan juga lulus.
- `tests/atlas.js`, `tests/raya.js`, `tests/logic.js`, `tests/edge.js`, `tests/mobile.js`, `tests/lessons.js`, `tests/capture.js`: lulus.
- `tests/playthrough.js`: PLAYTHROUGH OK, 18/18 bintang, ending Penjaga Batas Kota.
- Build tunggal: 2.398.592 byte, 20 skrip, 2 font tertanam, frame Atlas tertanam, md5 `21f9957f1aa8927d58b82e79b913c808`.
- Online: HTTP 200, isi identik dengan build, judul situs Hiruk Pikuk Jakarta, uji browser desktop dan HP lulus tanpa error atau permintaan gagal.

## Batas

- Karier Awan adalah cerita pilihan interaktif, bukan simulator tiap pekerjaan. Kerjaan yang punya gameplay penuh tetap dua: shift kasir open world Toko Berkah 24 dan peta/misi Atlas Transit.
- Gameplay inti Toko Berkah 24 (enam malam, utas, ending Penjaga Batas Kota) tidak diubah; nama tempat lama seperti Gumelar, Sukamaju, dan Batas Kota tetap menjadi nama wilayah di dalam dunia kasir.
- Simpan per bab yang belum selesai akan mulai dari awal bab saat dibuka lagi.
- Belum ada uji manusia, HP fisik, Firefox, atau Safari. Pinch-zoom Atlas tetap belum ada.
