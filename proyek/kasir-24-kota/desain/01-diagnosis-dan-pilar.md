# 01. Diagnosis dan Pilar: Kenapa Build Sekarang Terasa Hambar

**Status:** draf `[usulan]` · **Basis ukur:** `kasir-24-lembah-kecil/` v2.0 dan `kasir-24/` build pertama (dibaca dari kode dan README, belum diuji main manusia).

## Apa yang dimaksud "beta pertama"

Pemilik menulis "gameplay nya jelek ga ada gregetnya kayak game beta test pertama". Gagas membaca "beta pertama" sebagai **Kasir 24 build pertama**: 5 malam di Toko Berkah 24, pindai barang, hitung kembalian, kesabaran pelanggan, tiga struk lama, laci tua, dan Mode Lembur tanpa akhir. Alasan: itu build pertama yang diserahkan ke pemilik, dan keluhan "nggak ada gregetnya" cocok dengan hilangnya tekanan yang dulu ada di sana.

Bila yang dimaksud adalah beta open world `Lembah Kecil: Musim Bintang`, kesimpulan desainnya tetap sama: **kegiatan sampingan harus hidup lagi, tetapi kebun tidak dijadikan inti** karena pemilik sudah menolak game pertanian. Yang diambil dari beta mana pun adalah prinsipnya: meja kasir yang peka dan dunia yang punya isi.

## Audit angka `[terukur]`

| Hal | `kasir-24` build pertama | `kasir-24-lembah-kecil` v2.0 | Akibat bagi rasa main |
|---|---|---|---|
| Shift cerita | 5 malam | 5 shift | Sama-sama pendek, tapi versi baru terpecah oleh jalan kaki |
| Pelanggan cerita | 26 (5, 5, 5, 5, 6) | 25 (5 x 5) | Selesai dalam sekali duduk |
| Sabar dasar | 60, 55, 50, 46, 46 dtk | 42, 38, 36, 34, 32 dtk | Versi baru lebih sempit, jadi terasa lebih menekan tanpa terasa lebih adil |
| Gagal di cerita | bintang turun, upah turun | bintang minimum tetap 1, upah minimum 40 koin | Tanpa taruhan, salah tidak terasa |
| Mode Lembur | tanpa akhir (80 pelanggan disiapkan), 3 nyawa, sabar 32 dtk, skor = pelanggan dilayani | 8 pelanggan acak, 3 nyawa, sabar 30 dtk, skor 120 per pelanggan + 40 per nyawa | Versi baru selesai dalam 2 menit dan baru terbuka setelah tamat |
| Promo | 1 barang per malam, harga berubah | 1 barang per hari | Tidak ada promo ganda, tidak ada kejutan hitungan |
| Upgrade | tidak ada | 2 (Sepeda 150, Celemek 100 koin) | Habis dibeli di tengah cerita, lalu uang menumpuk |
| Kegiatan selain kasir | tidak ada | jalan, bicara, antar 4 paket, hadiah, beli | Dunia 160 x 120 petak hanya dipakai untuk 4 kali jalan dan membaca teks |
| Warga | 9+ pelanggan tetap + pemilik | 6 warga + 10 nama pelanggan | Sedikit yang punya jadwal dan ingatan |
| Cerita | tiap malam: promo, ancaman `toko mau dijual`, tamu berjaket, amplop warga | 4 titipan, 3 struk, kode 170408 disebut Warsito | Teka-teki laci tidak perlu dipecahkan, tinggal dijalani |
| Ekonomi | tanpa belanja | maks 550 koin upah + 60 koin titipan + 300 koin laci = 910, belanja 250 | Setelah 2 upgrade, tidak ada yang bisa dibeli |

## Empat penyebab hambar

1. **Meja kasir tidak punya tikaman.** Di versi baru, 25 pelanggan tetap dengan pesanan 1-3 lini, tanpa kombo, tanpa jam sibuk, tanpa retur, tanpa target waktu. Semua shift terasa seperti shift pertama yang diulang lima kali. Pemain tidak punya alasan untuk menjadi lebih cepat atau lebih teliti setelah Hari Pertama.
2. **Dunianya luas tetapi tidak menyahut.** Setelah shift, satu-satunya kegiatan bermakna adalah berjalan ke ujung peta, menekan tombol aksi, lalu membaca 3-4 paragraf. Tidak ada keputusan, tidak ada mini-game, tidak ada tempat yang berubah karena pemain. Jalan kaki memakan waktu lebih lama daripada kerja kasirnya sendiri.
3. **Cerita diceritakan, bukan dimainkan.** Tiga struk diserahkan langsung oleh Dewi, Jaya, dan Sari. Kakek Warsito malah menyebut tanggal dan cara menyusun kode di titipan pertama. Laci tinggal dibuka. Padahal di build pertama ketegangan `toko mau dijual` dan tamu berjaket membuat tiap malam punya taruhan.
4. **Tidak ada pertumbuhan yang kelihatan.** Dua upgrade tidak mengubah tampilan toko atau kota. Hubungan dengan warga hanya menambah poin hati tanpa babak cerita. Setelah tamat, yang tersisa cuma Shift Bonus dan Lembur 8 pelanggan.

## Yang sudah benar dan wajib dipertahankan

- Rasa pixel art dan font orisinal tim.
- 13 barang dengan harga Rupiah yang langsung dikenali orang Indonesia.
- Alur pindai, tunai dengan keypad, QRIS, dan pesan "kurang atau lebih RpX".
- Simpan otomatis, satu file, jalan offline, kontrol keyboard dan sentuh.
- Warga dengan jadwal harian dan penanda tugas di peta.
- Laci tua, tiga struk, dan tiga akhir cerita sebagai tulang cerita.

## Lima pilar desain

1. **Greget dulu di meja kasir.** Dalam 30 detik pemain sudah memindai barang; dalam 3 menit menyelesaikan shift pertama dengan bintang dan upah. Setiap shift punya momen menegangkan (Jam Sibuk) dan hadiah keterampilan (Alur Toko).
2. **Dunia yang menyahut.** Setiap perjalanan 10-30 detik harus bertemu sesuatu: pelanggan tetap, papan tugas, spot Kartu Pos, pasar, atau tetangga. Tempat berubah karena tindakan pemain (toko direnovasi, warga muncul, menu baru di etalase).
3. **Kerja yang kelihatan.** Upah membeli sesuatu yang terlihat dan terasa: celemek, sepeda, radio, lampu toko, rak, neon. Semua barang belanjaan punya efek angka, bukan hiasan.
4. **Cerita lewat perbuatan.** Babak warga menuntut hadiah, masakan, ikan, antar paket, atau pilihan di meja kasir. Toko menjadi tempat dua dunia bertemu: kota yang sibuk dan pinggiran yang hangat.
5. **Kegiatan lain adalah lauk.** Antar pesanan, dapur, papan warga, dan mancing memberi napas dan penghasilan tambahan, tetapi kasir tetap sumber upah terbesar per menit dan satu-satunya jalan memajukan cerita utama.

## Arti "rasa Stardew Valley" dalam aturan main

Stardew terasa hidup bukan karena ada kebun, tetapi karena **tempatnya memperhatikan pemain**. Yang diambil:

| Rasa Stardew | Wujud di Kasir 24: Kota & Pinggiran |
|---|---|
| Rutinitas harian yang jelas | Pagi belanja bahan di Pasar, siang/sore shift, malam ngobrol atau acara. Satu hari 10-11 menit nyata. |
| Warga punya jadwal dan ingatan | 12 warga inti punya 2-3 lokasi per hari, dialog berubah menurut hati dan hari, pesanan pelanggan tetap berubah setelah babak cerita mereka maju. |
| Memberi hadiah terasa bermakna | Hadiah favorit, suka, biasa, plus masakan dan ikan. Babak cerita terbuka di hati 1-4. |
| Festival dan musim | Pasar Minggu, Malam Pasar, Malam Puncak. Cuaca hujan mengubah pesanan dan tips. |
| Pertumbuhan yang terlihat | 3 tingkat renovasi toko mengubah lampu, rak, dan neon; orang menyebut perubahan itu. |
| Dunia terasa luas tetapi tidak melelahkan | Kota dan pinggiran masing-masing 25-35 detik jalan kaki dari toko, ada angkot dan sepeda. |

Yang **tidak** diambil: kebun, ternak, energi, ranjang paksa tidur dengan denda, dan combat. Ini tetap game kasir dengan dunia di sekelilingnya, bukan game bertani yang kebetulan punya kasir.
