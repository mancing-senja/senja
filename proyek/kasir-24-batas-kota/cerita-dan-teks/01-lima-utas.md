# Lima Utas Buku Titipan

Berkas ini berisi naskah lima belas langkah untuk lima utas warga, teks Buku Titipan, dan tiga proyek bersama. Kerangkanya mengikuti [desain-dunia.md](../desain-dunia.md) bagian 7 dan 4.5.

**Format naskah**

- `NAMA:` baris dialog di kotak bicara.
- `[narasi]` arahan adegan atau teks di luar dialog.
- `[PILIHAN]` dua pilihan pemain. Keduanya maju, tidak ada yang dihukum.
- Target satu bubble dialog di bawah 180 karakter. Surat, struk, dan halaman Buku Titipan di bawah 300 karakter per halaman.

**Cara kerja utas:**

1. Satu utas punya tiga langkah. Tiap langkah selesai, progres dicatat di Buku Titipan atau jurnal.
2. Setelah langkah ketiga selesai, pemain kembali ke Pos atau cukup membuka Buku Titipan, lalu cap utas otomatis terisi dengan bunyi "THUNK" dan dialog singkat Kakek Wira.
3. Semua perubahan dunia terjadi di langkah terakhir, bukan cuma di epilog.
4. Urutan pemicu di bawah mengikuti alur Bumi. Kalau Gagas atau Bumi menggeser kapan sebuah langkah terbuka, naskahnya tetap bisa dipakai.

---

## Buku Titipan Kakek Wira

**Kapan muncul:** setelah laci tua di meja kasir dibuka dengan kode `170408` pada Malam 3.

**Teks sampul:**

`BUKU TITIPAN`  
`Kakek Wira. Toko Berkah 24.`  
`Kalau buku ini terbuka, berarti ada yang meneruskan.`

**Teks halaman pembuka:**

**KAKEK WIRA:** Nak Awan. Kalau kamu baca ini, berarti kunci laci sudah kamu temukan. Bagus. Sekarang tolong lihat lima halaman sesudah ini.

**KAKEK WIRA:** Itu bukan surat wasiat. Itu janji-janji kecil yang dulu saya buat sama warga, tapi belum sempat saya bantu tuntas. Masing-masing punya tempat cap kosong.

**KAKEK WIRA:** Antar satu per satu. Nggak usah buru-buru. Yang penting jangan cuma jaga toko sampai lampunya nyala, tapi jaga juga orang-orang yang lewat di depannya.

**Cara membaca halaman di UI:** setiap halaman menampilkan judul utas, satu kalimat janji, tiga baris langkah dengan kotak centang, dan satu lingkaran cap kosong di sudut kanan bawah.

| Utas | Teks halaman Buku Titipan | Teks saat cap terisi |
|---|---|---|
| **Pasar Subuh** | "Untuk Wati: Pasar Pagi harus tetap buka selama masih ada yang mau bangun sebelum matahari. Kalau perlu, bawa sebagian lapaknya ke tempat orang lewat." | `CAP TERISI: PASAR SUBUH. Pasar Pagi punya pagi lagi.` |
| **Angkot Terakhir** | "Untuk Asep: angkot terakhir jangan pulang kosong selama masih ada orang yang belum sampai rumah. Terangi jalannya, biar penumpang tahu jamnya." | `CAP TERISI: ANGKOT TERAKHIR. Si Kumis berhenti di halte Toko.` |
| **Pintu Air** | "Untuk warga kota dan Sukamaju: air dari hulu sampai hilir harus jalan terus. Jangan saling tunggu. Pintu air ini milik kita berdua." | `CAP TERISI: PINTU AIR. Sawah hijau lagi.` |
| **Kebun di Tepi Kota** | "Untuk Dewi: kebun yang bikin kota punya warna jangan sampai dijual cuma karena kota lupa jalannya. Buka jendelanya, bukan tanahnya." | `CAP TERISI: KEBUN DI TEPI KOTA. Bunga kota dan kampung mekar bareng.` |
| **Sup Ikan Warsito** | "Untuk Warsito: satu kuali sup cukup buat semua yang datang ke festival. Kalau resepnya hilang, tanya orang-orang yang pernah makan." | `CAP TERISI: SUP IKAN WARSITO. Danau punya alasan buat ditunggu lagi.` |

**Teks setelah lima cap penuh:**

**KAKEK WIRA:** Kalau kelima cap sudah penuh, berarti simpang ini sudah dijaga lebih dari satu orang. Bagus.

**KAKEK WIRA:** Jangan jaga bangunannya, Nak. Jaga orang-orang yang mampir.

`[Malam Festival terbuka di Lapangan Batas Kota. Papan proyek Panggung Pasar Malam berubah jadi "SIAP DIPAKAI".]`

---

## Utas 1: Pasar Subuh

**Tokoh:** Bu Wati, Pak Bakri, Adi, Bu Sinta (pembeli kota)
**Lokasi utama:** Pasar Pagi Gumelar, Warkop Pojok, Terminal Angkot, Lapangan Batas Kota
**Kegiatan yang ikut hidup:** Jasa Titip, Jurnal Foto Pasar Pagi, proyek panggung
**Benih masalah:** Pasar Pagi makin sepi sejak pembeli kota pindah ke ruko dan terminal. Bu Wati punya dua lapak warisan ibunya: lapak sayur-bumbu dan lapak kue basah. Dia tidak mau pindah karena takut pasar lama mati. Pak Bakri tahu pembeli sebenarnya masih ada, cuma tidak ada yang lewat.
**Cap:** `PASAR SUBUH`
**Perubahan dunia setelah selesai:** dua lapak hidup lagi di Pasar Pagi, pembeli kota muncul pagi-pagi, satu stan pasar ada di Malam Festival.

**Halaman Buku Titipan:**

`PASAR SUBUH`  
`Pasar Pagi harus tetap buka selama masih ada yang mau bangun sebelum matahari. Kalau perlu, bawa sebagian lapaknya ke tempat orang lewat.`  
`[ ] Dengar keluhan Bu Wati dan Pak Bakri`  
`[ ] Bantu pindahkan dua lapak ke dekat Terminal`  
`[ ] Buka lapak tetap di Pasar Malam`  
`Cap: (kosong)`

### Langkah 1: Dengar Keluhan di Pasar dan Warkop

**Tujuan jurnal:** `Dengar keluhan Bu Wati di Pasar Pagi, lalu Pak Bakri di Warkop Pojok.`
**Pemicu:** setelah Malam 1. Pin pertama mengarah ke Warkop Pojok. Pemain juga bisa langsung ke Pasar Pagi lebih dulu.

**Di Warkop Pojok (kalau pemain datang ke sini dulu):**

`[Pak Bakri melipat koran bekas menjadi alas gelas. Warungnya ramai setengah, wangi kopi dan roti bakar.]`

**PAK BAKRI:** Nak Awan, kan? Pemilik Toko Berkah 24 yang baru. Saya Bakri, pemilik warkop ini. Duduk. Kopi pertama buat tetangga simpang, gratis.

**AWAN:** Terima kasih, Pak. Saya mau tanya soal Pasar Pagi.

**PAK BAKRI:** Kata sumber terpercaya, Pasar Pagi sekarang sepi. Sumbernya saya sendiri, saya lihat tiap pagi dari jendela sini.

**PAK BAKRI:** Sebelum saya tambahin gosip, dengarlah dari mulutnya langsung. Bu Wati, lapak paling ujung dekat gerbang timur. Dia yang paling keras kepala, sekaligus paling tahu keadaan pasar.

**PAK BAKRI:** Bilang saja saya yang suruh. Nanti balik ke sini, saya kasih bagian yang dia nggak tahu.

**Di Pasar Pagi:**

`[Pasar Pagi Gumelar. Kanopi biru pudar, enam lapak, makhluk paling ramai adalah sapu dan angin. Di lapak paling ujung, Bu Wati menyusun kue basah dan keranjang sayur.]`

**BU WATI:** Beli apa, Nak? Sayur segar, bumbu lengkap, kue baru diangkat. Harga ramah, apalagi kalau kamu bawa senyum.

**AWAN:** Saya Awan dari Toko Berkah 24. Pak Bakri yang suruh datang.

**BU WATI:** Oalah, anak Toko Berkah. Kakek Wira dulu sering beli bawang di sini. Bawangnya satu kilo, ngobrolnya setengah jam.

`[Dia merapikan kue yang sudah tersusun rapi, lalu melihat ke arah lapak kosong di seberang.]`

**BU WATI:** Sekarang pasar ini cuma ramai kalau saya bersin. Pembeli kota pindah ke ruko, atau mampir ke terminal. Di sini tinggal saya, Bu Endang, dan tukang sayur yang kadang lupa buka.

**AWAN:** Kenapa nggak ikut pindah ke dekat terminal?

**BU WATI:** Pindah? Lapak ini warisan Ibu saya. Dari kecil saya main di kolong meja ini. Kalau saya pindah, siapa yang jaga pagi di sini?

`[PILIHAN]`
1. `Bukan pindah. Mungkin buka cabang.`
2. `Saya belum tahu jawabannya.`

**BU WATI (pilihan 1):** Buka cabang... Hm. Kedengaran bagus. Tapi orang tua saya dulu bilang, satu lapak cukup buat satu keluarga.

**BU WATI (pilihan 2):** Jujur. Bagus. Orang yang ngaku belum tahu biasanya nggak asal suruh.

**BU WATI:** Coba tanya Pak Bakri. Dia mantan wartawan, katanya. Paling nggak dia tahu siapa yang masih belanja dan ke mana orang lewat.

**Kembali ke Warkop Pojok:**

**PAK BAKRI:** Sudah dengar sendiri? Pasar itu bukan mati. Cuma nggak ada yang lewat.

**PAK BAKRI:** Dulu angkot berhenti di mulut pasar. Pembeli kota turun, beli sayur, pulang. Sekarang rute diputar lewat jalan utama. Pembeli malas jalan kaki masuk, Bu Wati malas keluar.

**AWAN:** Jadi solusinya apa?

**PAK BAKRI:** Buat orang gampang mampir. Sebagian dagangan Bu Wati bisa dibawa ke dekat terminal, tempat orang nunggu. Pasar Pagi tetap buka buat yang memang suka pagi.

**PAK BAKRI:** Tapi jangan saya yang bilang ke Bu Wati. Dia bakal bilang saya kepo. Kamu yang bilang. Kamu kan sudah resmi jadi orang simpang.

**Langkah 1 selesai:**

**TOAST:** `Pasar Subuh langkah 1 selesai. Bu Wati butuh pembeli, bukan sekadar pembeli.`

**JURNAL:** `Bu Wati tidak mau meninggalkan Pasar Pagi. Pak Bakri yakin calon pembelinya masih ada, cuma malas jalan masuk.`

---

### Langkah 2: Bantu Pindahkan Dua Lapak ke Dekat Terminal

**Tujuan jurnal:** `Bantu Bu Wati memindahkan dua lapak ke dekat Terminal Angkot.`
**Pemicu:** setelah Malam 2 dan langkah 1 selesai. Adi ikut membantu di Pasar Pagi.

**Di Pasar Pagi:**

`[Bu Wati berdiri di depan dua lapak berdampingan. Lapak pertama penuh sayur dan bumbu. Lapak kedua penuh kue basah dalam anyaman bambu.]`

**BU WATI:** Jadi kamu mau bawa dua lapak saya ke terminal. Kamu sudah lihat tempatnya? Orang kota sana jalannya cepat semua. Belum sempat milih sayur, sudah diserobot angin.

**ADI:** Kak Awan! Aku bawa gerobak! Kata Pak Bakri, gerobak itu lebih berguna daripada aku. Aku belum tahu maksudnya baik atau jahat.

**AWAN:** Kita bawa dua meja lipat dulu. Nanti dilihat apa masih kebagian pembeli.

**BU WATI:** Meja lipat pertama: sayur dan bumbu. Meja lipat kedua: kue basah. Jangan sampai kuenya gepeng. Kalau gepeng, namanya bukan kue basah lagi, tapi kue penyesalan.

`[Pemain membantu mengangkat dan mendorong dua lapak bersama Adi dari Pasar Pagi ke dekat Terminal Angkot. Bisa berupa adegan berjalan singkat atau interaksi dorong tiga kali.]`

**Di dekat Terminal Angkot:**

`[Dua meja lipat terbuka. Bu Wati menata sayur, bumbu, dan kue basah. Angin terminal lewat, membuat ulekan plastik bergoyang.]`

**BU WATI:** Ya sudah. Kita lihat sepuluh menit. Kalau nggak ada yang beli, saya bawa pulang sambil nyanyi.

`[Bu Sinta, guru kota yang pulang kerja, berhenti di depan meja dan melihat kue basah.]`

**BU SINTA:** Bu, ini kue basah Bu Wati, kan? Saya dulu sering beli waktu masih ngajar di dekat pasar. Kok sekarang jualan di sini?

**BU WATI:** Anak saya yang pindah? Bukan. Saya cuma buka cabang. Pasar Pagi tetap buka pagi-pagi.

**BU SINTA:** Syukurlah. Tolong dibungkus lima, Bu. Buat bekal rapat. Rasanya sudah kangen.

`[Bu Sinta membayar, lalu pergi sambil membawa bungkusan kue. Bu Wati diam beberapa detik.]`

**BU WATI:** Nak Awan. Tadi dia bilang "kangen". Bukan "murah". Kangen.

**ADI:** Berarti berhasil, Bu!

**BU WATI:** Berhasil setengah. Sekarang kita harus pastikan Pasar Pagi tetap kebagian pembeli. Kalau cuma cabangnya yang hidup, saya tetap nggak tenang.

**AWAN:** Nanti kita buka lapak tetap di Pasar Malam. Biar orang kota tahu Pasar Pagi masih ada.

**BU WATI:** Nah, itu baru keputusan dagang. Ayo, bantu lipat lagi. Kali ini pelan-pelan, saya mau lihat pemandangan.

**Langkah 2 selesai:**

**TOAST:** `Pasar Subuh langkah 2 selesai. Dua lapak Bu Wati buka cabang di dekat Terminal.`

**JURNAL:** `Lapak sayur-bumbu dan kue basah Bu Wati sekarang buka di dekat Terminal. Pasar Pagi tetap harus dihidupkan lewat lapak Pasar Malam.`

**Perubahan antara:** Dua meja lipat Bu Wati muncul di dekat Terminal Angkot. Bu Sinta dan pembeli kota lain mulai mampir.

---

### Langkah 3: Buka Lapak Tetap di Pasar Malam

**Tujuan jurnal:** `Temui Bu Wati di Lapangan Batas Kota dan siapkan lapak Pasar Malam.`
**Pemicu:** langkah 2 selesai dan Buku Titipan sudah terbuka.

**Di Lapangan Batas Kota:**

`[Bu Wati, Adi, dan Pak Bakri berdiri di rumput lapangan. Bu Wati membawa papan kayu putih dan kaleng cat.]`

**BU WATI:** Ini lapangan yang kamu maksud? Luas. Anginnya juga luas. Saya suka.

**PAK BAKRI:** Kata sumber terpercaya, lapangan ini dulu cuma tempat orang muter balik. Sekarang bakal ada pasar malam.

**ADI:** Aku bawa palu! Aku juga bawa plester. Kalau kepaluku kena palu, plesterinnya sudah siap.

**BU WATI:** Palu dulu, Di. Plester belakangan. Awan, bantu pegang papan ini. Tulisannya sudah saya minta Pak Bakri.

`[Papan bertuliskan: PASAR SUBUH. LAPAK BUATAN IBU WATI. Sayur, bumbu, kue basah. Buka pagi dan malam. Di bawahnya ada gambar wajah tersenyum yang jelas sekali bukan karya Sari.]`

**AWAN:** Gambarnya siapa, Bu?

**BU WATI:** Saya gambar sendiri. Senyum. Biar orang nggak takut belanja.

**PAK BAKRI:** Senyumnya jujur. Sedikit mengancam, tapi jujur.

`[Mereka memasang papan di calon stan pasar. Bu Wati mengambil kue pertama dan meletakkannya di meja dengan hati-hati, seperti menaruh sesuatu yang berharga.]`

**BU WATI:** Dulu Ibu saya bilang, lapak itu bukan meja. Lapak itu janji bahwa besok pagi kita masih buka.

**BU WATI:** Saya kira janji itu cuma bisa dipegang di satu tempat. Ternyata bisa dibawa ke mana-mana, asal orangnya nggak lupa diri.

**AWAN:** Jadi Pasar Pagi tetap buka?

**BU WATI:** Tetap. Pagi di Pasar Pagi, malam di lapangan, siang ngurus cabang terminal. Saya mungkin perlu tiga badan.

**ADI:** Aku bisa bantu jaga stan, Bu! Tapi besoknya harus dibolehin jajan satu kue.

**BU WATI:** Setengah kue. Dagang itu harus adil.

`[Bu Wati mengeluarkan Buku Titipan dari tangan Awan, lalu menekan cap Pasar Subuh di halaman utamanya.]`

**BU WATI:** Nah. Cap pertama buat Pasar Pagi. Jangan lupa, Nak. Pembeli boleh pindah tempat, tapi pagi jangan sampai pindah dari pasar kita.

**Langkah 3 selesai dan cap terisi:**

**TOAST:** `Utas selesai: Pasar Subuh. Pasar Pagi buka lagi, ramai lagi.`

**JURNAL:** `Bu Wati memegang tiga lapak: Pasar Pagi, cabang Terminal, dan stan Pasar Malam. Adi resmi jadi asisten serba bisa.`

**Perubahan dunia:** Dua lapak di Pasar Pagi hidup kembali dan pembeli kota datang pagi-pagi. Suara dagang, kue basah, dan sayur segar muncul lagi. Stan Pasar Subuh siap di Lapangan untuk Malam Festival.

---

## Utas 2: Angkot Terakhir

**Tokoh:** Asep, Pak Bakri, Pak Jaya, Adi
**Lokasi utama:** Terminal Angkot, Gang Melati, halte Toko, Warkop Pojok
**Kegiatan yang ikut hidup:** proyek Lampu Gang Melati, Jurnal Foto Gang Melati dan Terminal
**Benih masalah:** Asep kehilangan penumpang karena Gang Melati gelap dan jadwal tidak jelas. Angkot peninggalan ayahnya, "Si Kumis", hampir tidak membawa siapa-siapa.
**Cap:** `ANGKOT TERAKHIR`
**Perubahan dunia setelah selesai:** Gang Melati terbuka dan terang, angkot berhenti di halte Toko, penumpang muncul lagi.

**Halaman Buku Titipan:**

`ANGKOT TERAKHIR`  
`Angkot terakhir jangan pulang kosong selama masih ada orang yang belum sampai rumah. Terangi jalannya, biar penumpang tahu jamnya.`  
`[ ] Ikuti angkot terakhir`  
`[ ] Temukan papan rute lama di Warkop`  
`[ ] Pasang lampu Gang Melati dan umumkan rute`  
`Cap: (kosong)`

### Langkah 1: Ikuti Angkot Terakhir

**Tujuan jurnal:** `Temui Asep di Terminal Angkot saat sore dan ikuti angkot terakhir.`
**Pemicu:** setelah Malam 2. Asep juga datang sebagai pelanggan spesial di Malam 2.

**Di Terminal Angkot, sore:**

`[Satu angkot oranye pudar terparkir. Di kaca belakangnya ada tulisan tangan: SI KUMIS. Asep membersihkan kaca spion dengan lap.]`

**ASEP:** Awan, kan? Naik. Saya baru mau jalan putaran terakhir. Kursinya banyak yang kosong, jadi bebas pilih.

**AWAN:** Ini angkot Bapak?

**ASEP:** Warisan bapak saya. Namanya Si Kumis, katanya karena dulu ada yang nyangkut di bemper depan waktu bapak saya masih muda. Bukan kumis orang. Kayaknya.

`[Pemain naik. Angkot berjalan pelan keluar terminal. Di dalam ada foto kecil Bapak Asep ditempel di dashboard.]`

**ASEP:** Penumpang saya dulu penuh kalau sore. Sekarang? Kadang cuma dua. Satu bapak yang pulang kerja, satu lagi saya.

**AWAN:** Kenapa bisa sepi?

**ASEP:** Gang Melati mati lampu sejak setahun lalu. Jalannya sempit, gelap.

**ASEP:** Penumpang nggak berani lewat situ malam-malam. Jadi saya putar jauh. Lebih lama, lebih bensin. Orang malas nunggu.

`[Angkot berhenti di mulut Gang Melati. Gang itu gelap, hanya ada satu lampu berkedip.]`

**ASEP:** Lihat itu. Dulu di situ ada tiga lampu. Sekarang cuma satu, itu juga kalau lagi mood.

`[Seorang penumpang perempuan tua berdiri di depan gang, melihat angkot, lalu mengurungkan niat naik.]`

**ASEP:** Bu, mau naik? Lewat Gang Melati, kok.

**PENUMPANG:** Tidak usah, Mas. Saya tunggu taksi lain saja. Gangnya gelap.

`[Angkot jalan lagi. Asep diam cukup lama.]`

**ASEP:** Setiap hari saya dengar kalimat itu. "Saya tunggu yang lain saja." Padahal yang lain belum tentu datang.

`[Angkot berhenti di halte Toko Berkah 24. Lampu toko kuning hangat. Asep mematikan mesin.]`

**ASEP:** Saya sempat mau jual angkot ini bulan lalu. Ada yang nawar buat bak angkutan barang.

**ASEP:** Tapi waktu saya mau tanda tangan, saya lihat tulisan "Si Kumis" di kaca belakang. Jadi nggak jadi.

**AWAN:** Kita cari jalan, Pak. Rutenya mungkin bisa jelas lagi.

**ASEP:** Peta rute lama bapak saya dulu ditempel di Warkop Pojok. Kata Pak Bakri masih disimpan di gudang.

**ASEP:** Kalau kamu sempat, cari sama dia. Saya... belum siap lihat kalau ternyata udah nggak kepakai.

`[PILIHAN]`
1. `Saya cari. Kita tempel lagi rutenya.`
2. `Bapak ikut sekalian. Biar tahu.`

**ASEP (pilihan 1):** Makasih, Awan. Hati-hati, Pak Bakri kalau disuruh buka gudang biasanya malah nyuruh kita dengar cerita dulu.

**ASEP (pilihan 2):** Nanti kalau sudah ketemu. Untuk sekarang saya mau duduk di sini dulu. Halte ini enak buat mikir.

**Langkah 1 selesai:**

**TOAST:** `Angkot Terakhir langkah 1 selesai. Rute Si Kumis butuh terang dan jelas.`

**JURNAL:** `Asep hampir menjual Si Kumis. Gang Melati gelap dan jadwal tidak jelas bikin penumpang hilang. Papan rute lama ada di gudang Warkop Pojok.`

---

### Langkah 2: Temukan Papan Rute Lama di Warkop

**Tujuan jurnal:** `Temukan papan rute lama di Warkop Pojok dan pasang kembali rutenya.`
**Pemicu:** langkah 1 selesai. Langkah ini sudah bisa dikerjakan setelah Malam 2, jadi cocok untuk P0. Kalau Buku Titipan belum terbuka, progres dicatat di jurnal dan cap otomatis terisi saat Buku Titipan ditemukan.

**Di Warkop Pojok:**

`[Pak Bakri menyeret papan kayu berdebu dari gudang belakang. Tulisannya masih terbaca samar-samar: LINGKAR BATAS.]`

**PAK BAKRI:** Ini dia. Papan rute zaman Bapak Asep masih nyetir. Saya simpan waktu koran kami tutup. Sayang kalau dibuang, papan kayunya bagus.

**ASEP (datang dari belakang):** Itu dia. "Lingkar Batas." Saya ingat. Terminal, Pasar Pagi, Gang Melati, halte Toko, Alun-alun Sukamaju, balik ke Terminal.

**PAK BAKRI:** Rutenya masuk akal. Cuma dua hal yang bikin dia mati: lampu Gang Melati dan jam yang nggak diumumkan.

**ASEP:** Jamnya dulu ditempel di papan terminal. Kertasnya sobek. Setelah itu nggak ada yang cetak lagi.

**PAK BAKRI:** Kata sumber terpercaya, mesin cetak kecil saya di belakang masih bisa dipakai. Sumbernya juga saya.

`[Pak Bakri mencetak jadwal baru. Tinta biru, huruf agak miring, tapi terbaca jelas: LINGKAR BATAS, setiap hari, keberangkatan terakhir 19.30 dari Terminal, berhenti di halte Toko Berkah 24.]`

**AWAN:** Tinggal lampu Gang Melati.

**ASEP:** Itu bukan kerjaan satu orang. Kabel, lampu, tiang, izin. Saya sudah coba urus sendiri, mentok di urunan warga.

**PAK BAKRI:** Nah, untuk urusan kerja bareng, kamu perlu Pak Jaya. Bengkel Jaya di Sukamaju. Dia yang biasanya pegang alat. Bilang saja proyeknya dibuka lewat papan di depan Gang Melati.

**ASEP:** Awan, kamu yang lebih sering ketemu warga dua sisi. Bantu buka proyek Lampu Gang Melati. Saya siapin angkot buat ngangkut lampu.

**AWAN:** Kita tempel jadwalnya dulu di halte Toko.

**ASEP:** Setuju. Biar orang tahu bus... maksud saya angkot terakhir masih ada.

`[Mereka memasang jadwal baru di halte Toko. Kertasnya ditempel dengan lakban biru, agak miring, tapi jelas.]`

**Langkah 2 selesai:**

**TOAST:** `Angkot Terakhir langkah 2 selesai. Proyek Lampu Gang Melati terbuka.`

**JURNAL:** `Papan rute lama ditemukan. Rute Lingkar Batas akan hidup lagi kalau Gang Melati diterangi. Buka proyek Lampu Gang Melati di Pak Jaya atau papan proyek.`

**Pemicu proyek:** proyek **Lampu Gang Melati** sekarang terbuka di papan proyek dekat Gang Melati dan di Bengkel Jaya. Naskah kerja baktinya ada di bagian Proyek Bersama di bawah.

---

### Langkah 3: Pasang Lampu Gang Melati dan Umumkan Rute

**Tujuan jurnal:** `Selesaikan proyek Lampu Gang Melati, lalu temui Asep di halte Toko.`
**Pemicu:** proyek Lampu Gang Melati selesai dan langkah 2 selesai. Bisa dikerjakan sebelum Buku Titipan terbuka.

**Di halte Toko, magrib:**

`[Gang Melati di kejauhan sudah terang. Tiga lampu kuning menyala di sepanjang gang. Asep berdiri di samping Si Kumis yang sudah dicuci.]`

**ASEP:** Lihat itu. Terang, kan? Tadi sore ada ibu-ibu lewat gang sambil bawa belanjaan. Sepuluh tahun saya nggak lihat pemandangan itu.

**AWAN:** Penumpang sudah ada?

**ASEP:** Ada tiga tadi. Bu Sinta, Mas Dimas, sama bapak yang biasanya cuma duduk di terminal. Mereka naik, bayar, lalu bilang terima kasih. Saya hampir lupa cara jawabnya.

`[Asep membuka pintu angkot. Tiga kursi sudah terisi. Gang Melati terang di kejauhan.]`

**ADI (datang berlari):** Kak Asep! Ada yang nanya jadwal di terminal! Katanya mau naik yang jam setengah tujuh besok!

**ASEP:** Bilang, berangkat dari terminal. Berhenti di Pasar Pagi, lewat Gang Melati, mampir halte Toko, terus ke Sukamaju. Kursinya masih banyak, tapi jangan sampai telat.

`[Adi lari lagi. Asep mengelap kaca belakang Si Kumis pelan-pelan.]`

**ASEP:** Bapak saya dulu bilang, sopir angkot itu bukan cuma nyetir. Dia yang tahu siapa yang belum pulang.

**ASEP:** Saya kira kalau penumpang sepi, berarti angkot ini sudah nggak dibutuhkan. Ternyata cuma butuh diterangi jalannya dan diumumkan jamnya.

**AWAN:** Jadi nggak dijual?

**ASEP:** Nggak. Malah mau saya cat ulang. Warnanya mau saya bikin lebih oranye. Biar orang jauh-jauh sudah lihat Si Kumis datang.

`[Kalau Buku Titipan sudah terbuka, Asep mengambilnya dan menekan cap Angkot Terakhir. Kalau belum, Asep cukup mencatat rute baru di papan halte; cap diisi otomatis saat Buku Titipan ditemukan.]`

**ASEP:** Nah. Cap buat semua penumpang yang belum pulang. Terima kasih, Awan. Kalau kamu butuh angkutan malam buat festival, Si Kumis siap.

**Langkah 3 selesai dan cap terisi:**

**TOAST:** `Utas selesai: Angkot Terakhir. Si Kumis berhenti lagi di halte Toko.`

**JURNAL:** `Gang Melati terang, rute Lingkar Batas diumumkan lagi. Asep batal menjual Si Kumis dan siap mengangkut warga saat festival.`

**Perubahan dunia:** Gang Melati terbuka dan terang, halte Toko aktif, penumpang muncul pagi dan sore, angkot Si Kumis berhenti di halte Toko. Saat Malam Festival, Si Kumis penuh dan parkir di dekat lapangan.

---

## Utas 3: Pintu Air

**Tokoh:** Pak Jaya, Bu Ratna, Kakek Wira lewat catatan, Kakek Warsito, petani Sukamaju (warga latar)
**Lokasi utama:** Bengkel Jaya, saluran dari batas kota ke Sawah Berundak, Pintu Air, Jembatan Sawah, muara sungai
**Kegiatan yang ikut hidup:** proyek Pintu Air dan Jembatan Sawah, Mancing Pinggiran di muara, Jurnal Foto sawah berair dan Jembatan Sawah
**Benih masalah:** Sawah kering dan Jembatan Sawah rusak. Warga kota menunggu kampung minta bantuan, warga kampung menunggu kota menawarkan. Tidak ada yang mulai.
**Cap:** `PINTU AIR`
**Perubahan dunia setelah selesai:** sawah berair hijau, Jembatan Sawah terbuka, muara sungai jadi titik mancing, petani muncul lagi.

**Halaman Buku Titipan:**

`PINTU AIR`  
`Air dari hulu sampai hilir harus jalan terus. Jangan saling tunggu. Pintu air ini milik kita berdua.`  
`[ ] Telusuri saluran dan temukan sumbatan`  
`[ ] Kumpulkan bahan dan mulai kerja bakti`  
`[ ] Selesaikan Pintu Air dan Jembatan Sawah`  
`Cap: (kosong)`

### Langkah 1: Telusuri Saluran dari Kota sampai Pematang

**Tujuan jurnal:** `Tanyakan sawah kering ke Pak Jaya, lalu telusuri saluran air sampai menemukan sumbatan.`
**Pemicu:** setelah Malam 1. Pin pertama mengarah ke Bengkel Jaya.

**Di Bengkel Jaya:**

`[Bengkel penuh alat, ban, dan bau besi. Pak Jaya sedang mengelas pintu pagar kecil. Dia mengangkat pelindung wajah.]`

**PAK JAYA:** Awan, kan? Ratna sudah cerita. Kamu yang jaga Toko Berkah sekarang. Ada apa datang ke bengkel? Sepeda bocor?

**AWAN:** Saya mau tanya soal sawah di sebelah barat.

**PAK JAYA:** Sawah? Kering. Sudah dua bulan. Pintu air rusak, Jembatan Sawah ambruk separuh. Petani cuma bisa lihat tanah retak dari pinggir.

**AWAN:** Kenapa nggak diperbaiki?

**PAK JAYA:** Saya sudah bilang ke kota. Jawabannya, "nanti kita koordinasi." Warga kampung bilang, "tunggu kota turun." Saya bilang, "saya di sini." Ya sudah, saling tunggu.

`[Dia meletakkan alat las, lalu menunjuk ke arah utara.]`

**PAK JAYA:** Salurannya mulai dari ujung kota, masuk ke pematang. Kalau mau tahu di mana macetnya, telusuri sendiri.

**PAK JAYA:** Saya sudah dua kali cek dari sini, airnya nggak sampai. Jangan-jangan sumbatannya di atas sana.

`[PILIHAN]`
1. `Saya telusuri sekarang.`
2. `Kalau ketemu, saya kabari Bapak.`

**PAK JAYA (pilihan 1):** Bagus. Bawa botol air. Kalau ketemu sampah kota, jangan langsung marah. Catat dulu. Saya juga mau tahu apa penyebabnya.

**PAK JAYA (pilihan 2):** Kabari saja. Jangan sampai kamu ikut keseret arus. Saluran kering, tapi lumpurnya licin.

**Di saluran dari batas kota ke pematang:**

`[Pemain menyusuri parit dan pematang dari utara ke selatan. Ada tiga titik pemeriksaan: parit kota, saluran tengah, dan ujung dekat Pintu Air.]`

**Titik 1: Parit kota**

`[Parit di batas kota kering. Di dasarnya ada daun kering, plastik, dan pasir.]`

**NARASI:** Di parit kota tidak ada sumbatan besar. Hanya sampah kecil yang tersangkut di sela batu.

**Titik 2: Saluran tengah**

`[Di perbatasan sawah dan jalan, ada tumpukan karung pasir dan akar pohon menyumbat saluran.]`

**NARASI:** Sumbatannya di sini. Karung pasir bekas perbaikan jalan, akar pohon, dan beberapa potong kayu.

**NARASI:** Saluran ini dipakai dua wilayah, jadi tidak ada yang merasa bertanggung jawab membersihkannya.

`[Pemain membersihkan sebagian sumbatan. Air dari celah kecil mulai menetes.]`

**Titik 3: Dekat Pintu Air**

`[Pemain menemukan papan kayu tua tergeletak di samping Pintu Air rusak.]`

**PAPAN TUA:** PINTU AIR BERSAMA. Dibangun gotong royong warga Gumelar dan Sukamaju. Jangan disumbat. Jangan ditutup. Jangan cuma ditunggu. - 1985

**NARASI:** Di bawah papan ada ukiran kecil: "Wira + Jaya + Slamet + ...". Nama terakhir sudah aus.

`[Pak Jaya menyusul dari arah bengkel.]`

**PAK JAYA:** Ketemu? Sumbatannya di saluran tengah, kan? Di tanah yang bukan punya kota, bukan punya kampung.

**AWAN:** Ada papan tua ini. Namanya Kakek Wira termasuk.

**PAK JAYA:** Oh, itu. Dulu saya yang bantu pasang, masih muda. Kakek Wira yang bawa air minum. Katanya, kalau kerja bareng dimulai dari air minum, sisanya gampang.

`[Dia melihat Pintu Air yang rusak dan Jembatan Sawah yang miring.]`

**PAK JAYA:** Sumbatannya sudah ketemu. Sekarang tinggal bahan dan tenaga. Saya siapin alat. Kamu urus warga kota dan kampung. Jangan sampai kita cuma beresin karung, pintunya tetap rusak.

**Langkah 1 selesai:**

**TOAST:** `Pintu Air langkah 1 selesai. Sumbatan ditemukan di saluran bersama.`

**JURNAL:** `Sumbatan ada di saluran tengah. Papan tua menunjukkan Pintu Air pernah dibangun bareng warga kota dan kampung. Pak Jaya siap memimpin perbaikan kalau bahan dan warga terkumpul.`

---

### Langkah 2: Kumpulkan Bahan dan Mulai Kerja Bakti

**Tujuan jurnal:** `Kumpulkan bahan atau iuran untuk Pintu Air, lalu mulai kerja bakti bersama Pak Jaya.`
**Pemicu:** Buku Titipan sudah terbuka dan langkah 1 selesai. Proyek Pintu Air dan Jembatan Sawah terbuka.

**Di Bengkel Jaya:**

`[Bu Ratna datang membawa map berisi catatan nama toko dan warga kota yang setuju urunan.]`

**BU RATNA:** Jaya. Saya bawa daftar urunan dari ruko Jalan Merdeka, Pasar Pagi, dan beberapa pelanggan toko. Katanya mereka mau bantu bahan, asal ada yang mulai.

**PAK JAYA:** Dari kota? Saya kira mereka cuma bisa bilang "nanti koordinasi".

**BU RATNA:** Mereka juga kira kampung cuma bisa bilang "tunggu kota". Saya sendiri bingung harus mulai dari mana. Jadi saya tanya Awan.

**PAK JAYA:** ...Saya juga salah. Saya nunggu kota datang ke bengkel, padahal kaki saya masih bisa jalan ke kota.

`[Bu Ratna meletakkan map di meja. Pak Jaya membuka lemari alat dan mengeluarkan kotak besar berisi palu, gergaji, dan paku.]`

**BU RATNA:** Jadi kita mulai?

**PAK JAYA:** Mulai. Awan, bantu catat bahan yang sudah terkumpul dan yang belum. Kalau sudah cukup, kita kerja bakti. Saya yang pegang alat. Kamu yang pegang semangat.

**AWAN:** Saya pegang catatan saja, Pak.

**PAK JAYA:** Itu juga semangat. Semangat yang rapi.

`[Di papan proyek dekat Pintu Air, slot bahan mulai terisi.]`

`[Kalau bahan atau iuran belum cukup, muncul baris:]`

**PAK JAYA:** Belum cukup, Nak. Jangan dipaksa. Keliling lagi, tanya warga. Kalau sudah penuh, panggil saya.

`[Kalau bahan sudah cukup dan pemain memilih mulai kerja bakti, lanjut ke naskah kerja bakti di bagian Proyek Bersama: Pintu Air dan Jembatan Sawah.]`

**Langkah 2 selesai setelah kerja bakti dimulai:**

**TOAST:** `Pintu Air langkah 2 selesai. Kerja bakti dimulai.`

**JURNAL:** `Warga kota dan kampung mulai kerja bakti. Selesaikan perbaikan Pintu Air dan Jembatan Sawah.`

---

### Langkah 3: Selesaikan Pintu Air dan Jembatan Sawah

**Tujuan jurnal:** `Selesaikan perbaikan Pintu Air dan Jembatan Sawah.`
**Pemicu:** proyek Pintu Air dan Jembatan Sawah selesai.

**Di Pintu Air, siang:**

`[Pintu Air baru sudah terpasang. Jembatan Sawah kokoh kembali. Pak Jaya berdiri di tuas pintu, dengan Bu Ratna di sampingnya dan beberapa warga kampung menunggu di pematang.]`

**PAK JAYA:** Tuasnya masih kencang. Buka pelan-pelan. Jangan digas. Air jangan dikira mesin.

`[Awan dan Ratna menarik tuas bersama. Air mengalir dari saluran ke sawah, pelan lalu makin deras.]`

**BU RATNA:** Dengar itu? Suara air masuk pematang. Saya lupa sudah berapa lama nggak dengar suara itu.

**PETANI (warga latar):** Airnya datang! Sawah kita hidup lagi!

`[Di kejauhan, air mengalir sampai ke muara sungai. Beberapa warga kampung mulai kembali ke petak masing-masing.]`

**PAK JAYA:** Jembatan Sawah juga sudah bisa dilewati. Coba kamu lewat dulu, Awan. Biar yakin buatannya kuat.

`[Pemain menyeberangi Jembatan Sawah. Di seberang, Kakek Warsito berdiri sambil membawa pancing, baru datang dari arah muara.]`

**KAKEK WARSITO:** Airnya sudah sampai muara. Tadi Kakek lihat ikan-ikan pada muncul lagi. Kata mereka, sudah lama nggak ada yang lewat sini.

**BU RATNA:** Ikan bisa ngomong, Kek?

**KAKEK WARSITO:** Kakek yang ngomong, Nak Ratna. Ikannya cuma menoleh.

`[Pak Jaya menyerahkan Buku Titipan ke Awan, lalu mengambil cap dari kotak alat.]`

**PAK JAYA:** Cap ini bukan buat saya. Buat semua yang hari ini pegang alat, masak, atau cuma ikut bawa air minum. Termasuk Kakek Wira.

`[Cap Pintu Air ditekan di Buku Titipan.]`

**Langkah 3 selesai dan cap terisi:**

**TOAST:** `Utas selesai: Pintu Air. Sawah hijau lagi, Jembatan Sawah terbuka.`

**JURNAL:** `Pintu Air dan Jembatan Sawah selesai. Sawah berair, petani kembali, dan muara sungai jadi titik mancing baru.`

**Perubahan dunia:** Sawah kering cokelat berubah jadi hijau berair. Jembatan Sawah terbuka untuk dilalui. Muara sungai jadi titik mancing. Warga petani muncul lagi di pematang.

---

## Utas 4: Kebun di Tepi Kota

**Tokoh:** Dewi, Pak Bakri, Bu Wati, Sari, Bu Sinta dan pembeli kota
**Lokasi utama:** Kebun Bunga Sukamaju, Warkop Pojok, Pasar Pagi, Bukit Pandang
**Kegiatan yang ikut hidup:** Jurnal Foto Kebun Bunga, kartu pos bergambar, stan kebun di Malam Festival
**Benih masalah:** Kebun bunga Dewi sepi pembeli kota dan hampir dijual ke PT Gumelar Griya. Kota lupa jalannya, dan Dewi lelah menunggu.
**Cap:** `KEBUN DI TEPI KOTA`
**Perubahan dunia setelah selesai:** pembeli kota berjalan sore ke kebun, bunga bermekaran lebih banyak, satu stan kebun di festival.

**Halaman Buku Titipan:**

`KEBUN DI TEPI KOTA`  
`Kebun yang bikin kota punya warna jangan sampai dijual cuma karena kota lupa jalannya. Buka jendelanya, bukan tanahnya.`  
`[ ] Pilih bunga dan potret tiga sudut kebun`  
`[ ] Antar undangan ke Warkop dan Pasar Pagi`  
`[ ] Buka pameran kecil di Warkop Pojok`  
`Cap: (kosong)`

### Langkah 1: Pilih Bunga dan Potret Tiga Sudut Kebun

**Tujuan jurnal:** `Temui Dewi di Kebun Bunga Sukamaju dan bantu siapkan tiga potret kebun.`
**Pemicu:** setelah Malam 3 dan Buku Titipan terbuka. Pembicaraan Dewi di Malam 3 juga menandai lokasinya di peta.

**Di Kebun Bunga Sukamaju:**

`[Kebun penuh bunga, tapi beberapa petak tampak terawat seadanya. Dewi duduk di bangku kayu sambil memegang sepucuk surat.]`

**DEWI:** Awan! Kamu datang. Maaf kebunnya agak berantakan. Beberapa petak sudah bagus, beberapa... belum sempat saya urus.

**AWAN:** Itu surat apa?

**DEWI:** Surat dari PT Gumelar Griya. Mereka mau beli kebun ini buat perluasan ruko.

**DEWI:** Katanya tanah ini lebih menguntungkan kalau jadi tempat parkir. Harganya lumayan. Cukup buat saya pindah ke kota.

**AWAN:** Kamu mau jual?

**DEWI:** Aku nggak tahu. Tiap kali mau bilang tidak, aku ingat betapa sepinya di sini. Orang kota malas datang, katanya jauh. Padahal cuma lewat Jalan Batas Kota.

**DEWI:** Pak Bakri nyaranin bikin pameran kecil di Warkop. Katanya, orang kota butuh lihat kebun ini dulu sebelum peduli. Tapi aku bingung mau mulai dari mana.

**AWAN:** Kita mulai dari bunganya. Pilih tiga yang paling mewakili kebun ini.

`[Tiga potret utas dibuka di jurnal: Gerbang Lengkung, Petak Paling Tua, Meja Kerja Dewi.]`

| Potret | Tempat | Bunga yang cocok | Alasan |
|---|---|---|---|
| **Gerbang Lengkung** | Lengkungan bunga di pintu masuk kebun | **Mawar Tujuh** (merah bata) | "Terima kasih sudah pulang." Bunga pertama yang dilihat orang saat datang |
| **Petak Paling Tua** | Petak di tengah kebun, ditanam sejak Dewi kecil | **Melati Sukamaju** (putih kecil) | "Aku di sini, tenang saja." Wanginya paling kuat saat pagi |
| **Meja Kerja Dewi** | Meja kayu tempat merangkai dan memotong bunga | **Matahari Mini** (kuning cerah) | "Selamat pagi, ada yang baru." Selalu ada di meja kerja |

**Dialog memilih bunga:**

**DEWI:** Untuk gerbang, aku biasanya pasang Mawar Tujuh. Orang datang ke kebun itu kayak pulang ke rumah yang sudah lama nggak dikunjungi.

**DEWI:** Petak tua isinya Melati Sukamaju. Itu ditanam waktu aku masih kecil. Wanginya pelan-pelan, kayak orang yang nggak mau mengganggu.

**DEWI:** Kalau meja kerja, Matahari Mini. Pagi-pagi aku letakkan satu di gelas bekas selai. Biar meja ini kelihatan bangun.

`[Pemain memotret ketiga sudut kebun. Setelah setiap foto, muncul catatan kartu pos singkat.]`

**Catatan potret 1 (Gerbang Lengkung):** "Gerbang bunga di tepi kota. Di baliknya, pagi selalu mulai lebih pelan."

**Catatan potret 2 (Petak Paling Tua):** "Petak tertua di kebun Dewi. Bunganya tidak banyak, tapi yang pertama mekar tiap musim."

**Catatan potret 3 (Meja Kerja Dewi):** "Gunting, pita, dan satu gelas bekas selai. Dari meja kecil ini bunga pergi ke kota."

**DEWI:** Ternyata kalau dilihat lewat foto, kebunku kelihatan... layak dilihat. Aku biasanya cuma lihat bagian yang belum selesai.

**AWAN:** Sekarang tinggal bikin orang kota datang lihat.

**DEWI:** Aku tulis undangan. Kamu mau antar ke Warkop Pojok dan Pasar Pagi? Aku belum berani ketemu Bu Wati dan Pak Bakri sekaligus. Mereka berdua kalau sudah ngobrol bisa sampai magrib.

**Langkah 1 selesai:**

**TOAST:** `Kebun di Tepi Kota langkah 1 selesai. Tiga potret kebun siap dipajang.`

**JURNAL:** `Dewi menulis undangan pameran kecil. Antar ke Warkop Pojok dan Pasar Pagi.`

---

### Langkah 2: Antar Undangan ke Warkop dan Pasar Pagi

**Tujuan jurnal:** `Antar undangan Kebun Tepi Kota ke Pak Bakri di Warkop Pojok dan Bu Wati di Pasar Pagi.`
**Pemicu:** langkah 1 selesai.

**Di Warkop Pojok:**

`[Pemain menyerahkan undangan berhias kelopak bunga kering ke Pak Bakri.]`

**PAK BAKRI:** Undangan pameran kebun. Oleh Dewi. Ini pertama kalinya ada yang minta warkop saya jadi galeri. Biasanya cuma jadi tempat orang ngeluh harga cabai.

**PAK BAKRI:** Bilang ke Dewi, saya sediakan satu dinding kosong di dekat jendela. Fotonya digantung, bunganya ditaruh di meja.

**PAK BAKRI:** Kata sumber terpercaya, orang kota paling gampang jatuh cinta sama bunga kalau sambil ngopi.

**AWAN:** Sumbernya siapa, Pak?

**PAK BAKRI:** Saya. Saya jatuh cinta sama kopi sambil ngopi.

`[Dia menggantung undangan di papan depan warkop, di samping kliping koran lama.]`

**PAK BAKRI:** Omong-omong soal PT Gumelar Griya. Saya kenal orang-orangnya waktu masih jadi wartawan. Mereka nggak jahat. Cuma biasa lihat tanah dari jauh, jarang lihat orang yang merawatnya.

**PAK BAKRI:** Kalau pameran ini rame, Dewi punya alasan buat bilang tidak. Kalau nggak rame... ya, setidaknya dia sudah coba.

**Di Pasar Pagi:**

`[Bu Wati sedang menata dagangan. Dia membaca undangan sambil mengangkat kacamata baca yang digantung di leher.]`

**BU WATI:** Pameran kebun di Warkop? Bagus, bagus. Dewi itu dulu sering bantu hias lapak saya waktu ada hajatan. Bunganya selalu segar.

**BU WATI:** Sini, undangannya saya tempel di depan lapak. Biar pembeli lihat. Nanti saya juga titip kue buat acara pamerannya. Gratis. Jangan bilang siapa-siapa, nanti saya ditagih terus.

**AWAN:** Nanti saya bilang ke Dewi.

**BU WATI:** Bilang juga, jangan keburu dijual kebunnya. Kota itu kadang baru ingat ada kebun kalau sudah dikasih lihat fotonya.

`[Jika utas Pasar Subuh langkah 2 sudah selesai, Bu Wati menambahkan:]`

**BU WATI:** Sekalian nanti undangannya saya tempel di lapak cabang terminal. Pembeli yang nunggu angkot kan suka baca-baca.

**Langkah 2 selesai:**

**TOAST:** `Kebun di Tepi Kota langkah 2 selesai. Undangan pameran sudah ditempel di Warkop dan Pasar.`

**JURNAL:** `Pak Bakri menyediakan dinding Warkop. Bu Wati menempel undangan dan siap menitip kue. Pameran kecil siap dibuka.`

---

### Langkah 3: Buka Pameran Kecil di Warkop Pojok

**Tujuan jurnal:** `Bantu Dewi membuka pameran kecil di Warkop Pojok.`
**Pemicu:** langkah 2 selesai dan Malam 4 sudah lewat, atau setelah Pak Bakri datang sebagai Tamu Kota di Malam 4.

**Di Warkop Pojok, sore:**

`[Dinding dekat jendela dipenuhi tiga foto kebun berbingkai kayu. Di meja, tiga vas berisi Mawar Tujuh, Melati Sukamaju, dan Matahari Mini. Beberapa pelanggan kota berhenti melihat.]`

**DEWI:** Awan, ini... lebih ramai dari yang aku bayangkan. Aku kira cuma Pak Bakri, Bu Wati, dan tiga orang yang kebetulan haus.

**BU SINTA:** Dewi, ini foto petak tua yang di dekat pohon mangga, kan? Saya dulu sering lewat situ waktu masih kecil. Ternyata kebunnya masih ada.

**LIDYA:** Aku mau beli satu vas untuk meja perpustakaan. Boleh sekalian minta alamat kebunnya? Minggu pagi mau motret bunga.

`[Dewi melayani pembeli dengan canggung tapi senang. Pak Bakri mendekat sambil membawa ponsel.]`

**PAK BAKRI:** Dewi. Dari PT Gumelar Griya. Mereka nanya keputusanmu. Katanya kalau mau, harga bisa naik.

`[Dewi melihat foto-foto di dinding, lalu pembeli yang sedang mengamati bunga. Dia mengambil napas.]`

**DEWI:** Tolong bilang, terima kasih atas tawarannya. Kebunnya tidak dijual.

**PAK BAKRI:** Boleh tahu alasannya buat saya tulis?

**DEWI:** Kebun itu bukan tanah yang belum laku. Cuma belum punya jendela ke kota. Sekarang jendelanya sudah ada.

**PAK BAKRI:** Bagus. Kalimat itu saya simpan buat judul berita. Walaupun koran saya sudah nggak terbit.

`[Dewi menyerahkan surat balasan kecil ke Pak Bakri, lalu mengambil Buku Titipan dan cap Kebun di Tepi Kota.]`

**DEWI:** Aku buka kebun untuk kunjungan sore mulai besok. Warkop jadi tempat orang memesan bunga. Jadi kalau ada yang mau membeli, mereka lihat kebunnya dulu, bukan cuma fotonya.

**SARI (datang membawa sketsa):** Aku sudah gambar ulang gerbang kebunmu buat kartu pos. Nanti bisa dijual di Warkop. Setengah buat kebun, setengah buat kopi.

**PAK BAKRI:** Setengah buat kopi, setengah buat kue Bu Wati. Semua dapat bagian. Itu namanya simpang yang sehat.

`[Cap Kebun di Tepi Kota ditekan di Buku Titipan.]`

**Langkah 3 selesai dan cap terisi:**

**TOAST:** `Utas selesai: Kebun di Tepi Kota. Kebun tidak dijual, bunga makin mekar.`

**JURNAL:** `Dewi menolak tawaran menjual kebun. Sekarang ada pameran kecil di Warkop, kunjungan kebun sore, dan pesanan bunga lewat Warkop.`

**Perubahan dunia:** Bunga bermekaran lebih banyak di Kebun Sukamaju. Pembeli kota berjalan sore ke kebun dan mampir ke Warkop. Satu stan kebun siap di Malam Festival.

---

## Utas 5: Sup Ikan Warsito

**Tokoh:** Kakek Warsito, Pak Bakri, Sari, Pak Jaya, Sari, Bu Wati
**Lokasi utama:** Danau Kaca (dermaga dan batu barat), Warkop Pojok, Bukit Pandang, Dermaga saat malam
**Kegiatan yang ikut hidup:** Mancing Pinggiran, Jurnal Foto Dermaga malam, menu Sup Ikan di Warkop, stan sup di festival
**Benih masalah:** Warsito ingin sup ikan untuk festival, tapi resep lamanya hilang, danau sepi, dan dia malu mengaku sudah tidak ingat resep istrinya.
**Cap:** `SUP IKAN WARSITO`
**Perubahan dunia setelah selesai:** lentera danau menyala tiap malam, sup ikan jadi menu festival, titik foto dermaga malam aktif.

**Halaman Buku Titipan:**

`SUP IKAN WARSITO`  
`Satu kuali sup cukup buat semua yang datang ke festival. Kalau resepnya hilang, tanya orang-orang yang pernah makan.`  
`[ ] Tangkap dua ikan utas di Danau Kaca`  
`[ ] Cocokkan resep di Warkop Pojok`  
`[ ] Pasang lentera di dermaga Danau Kaca`  
`Cap: (kosong)`

**Catatan ikan utas (usulan nama untuk Gagas):**
- **Tawes Perak**, titik dermaga Danau Kaca.
- **Nila Batu**, titik batu barat Danau Kaca.
- Ikan lain di luar dua ini: **Gabus Muara** (titik muara setelah Pintu Air), **Lele Lumpur** (dermaga, malam), **Mas Gumelar** (batu barat), **Sepat Kaca** (muara, pagi). Boleh disesuaikan Gagas.

### Langkah 1: Tangkap Dua Ikan Utas di Danau Kaca

**Tujuan jurnal:** `Tangkap Tawes Perak di dermaga dan Nila Batu di batu barat Danau Kaca, lalu bawa ke Kakek Warsito.`
**Pemicu:** Buku Titipan terbuka. Kakek Warsito ada di dermaga Danau Kaca pada pagi dan sore, dan di Warkop pada malam. Perhatian tambahan muncul dari pelanggan spesial Malam 5.

**Di Dermaga Danau Kaca:**

`[Danau Kaca tenang. Kakek Warsito duduk di kursi lipat dengan pancing dan ember kosong.]`

**KAKEK WARSITO:** Awan, ya? Kakek biasanya cuma lihat kamu lewat dari sini kalau kamu jalan pagi. Duduk dulu. Jangan berisik, nanti ikannya tahu kita sedang butuh.

**AWAN:** Kakek sedang cari ikan buat festival?

**KAKEK WARSITO:** Iya. Kakek mau masak sup ikan seperti dulu. Tiap festival, istri Kakek yang masak. Sekarang dia sudah nggak ada. Resepnya... hilang.

**AWAN:** Hilang bagaimana, Kek?

**KAKEK WARSITO:** Ditulis di buku resep. Waktu rumah Kakek diperbaiki, bukunya entah ke mana. Kakek kira Kakek masih ingat. Ternyata tangan ingat, lidah ragu.

`[Dia mengangkat ember kosong.]`

**KAKEK WARSITO:** Yang Kakek yakin cuma ikannya. Dua ekor dari danau ini. Satu Tawes Perak dari dermaga, satu Nila Batu dari dekat batu barat. Kalau kamu mau bantu mancing, Kakek siapin pancing.

**AWAN:** Nanti resepnya kita cari bareng.

**KAKEK WARSITO:** Hm. Kakek dengar katanya kamu suka ngumpulin orang. Baiklah. Mulai dari ikan dulu. Jangan yang terlalu kecil, nanti Kakek suruh kembalikan ke danau.

`[Pemain memancing di dua titik. Setelah Tawes Perak didapat:]`

**KAKEK WARSITO:** Nah, itu dia. Peraknya masih bersih. Danau ini memang belum mati, cuma orangnya saja yang berhenti datang.

`[Pemain memancing Nila Batu di batu barat. Setelah didapat:]`

**KAKEK WARSITO:** Cukup. Dua ekor. Sekarang bawa ke Warkop Pojok. Kakek ingat dulu istri Kakek pernah kasih resep ke pelanggan di sana. Siapa tahu catatannya masih ada.

**Langkah 1 selesai:**

**TOAST:** `Sup Ikan Warsito langkah 1 selesai. Dua ikan utas sudah di ember.`

**JURNAL:** `Tawes Perak dan Nila Batu sudah didapat. Kakek Warsito ingin mencari catatan resep istrinya di Warkop Pojok.`

---

### Langkah 2: Cocokkan Resep di Warkop Pojok

**Tujuan jurnal:** `Bawa ikan ke Warkop Pojok dan cocokkan resep Sup Ikan Warsito.`
**Pemicu:** langkah 1 selesai.

**Di Warkop Pojok, sore:**

`[Kakek Warsito menaruh ember berisi dua ikan di meja dapur Warkop. Pak Bakri membuka buku catatan pelanggan lama yang sampulnya sudah lepas.]`

**PAK BAKRI:** Buku pelanggan lama. Saya simpan karena dulu orang sering nitip resep, pesan, atau alamat utang. Kata sumber terpercaya, halaman sup ikan ada di bagian belakang.

**KAKEK WARSITO:** Itu tulisan istri Kakek. "Sup ikan danau. Ikan jangan terlalu lama direbus. Jangan pelit daun kemangi."

**PAK BAKRI:** Bagian bahannya sobek. Yang kebaca cuma ikan, air, garam, dan "asam". Asam apa, ini?

**KAKEK WARSITO:** Kakek ingat asamnya bulat kecil, warnanya cokelat. Kayak... kayak apa namanya...

**PAK BAKRI:** Asam kandis? Biasanya buat sup ikan.

**KAKEK WARSITO:** Iya, itu. Terus ada tomat, cabai, serai. Dan... ada satu yang bikin wanginya kayak habis hujan.

**PAK BAKRI:** Itu bukan bahan. Itu puisi.

**KAKEK WARSITO:** Bukan puisi. Bumbu. Tapi Kakek lupa namanya.

**AWAN:** Sari mungkin pernah lihat atau gambar supnya. Dia sering melukis di Bukit Pandang.

**PAK BAKRI:** Betul. Sari dulu pernah bikin sketsa makanan untuk koran kami. Hobi aneh, tapi berguna.

**Di Bukit Pandang:**

`[Sari sedang melukis pemandangan kota dari gardu pandang. Di sampingnya ada buku sketsa terbuka.]`

**SARI:** Awan! Jarang-jarang ada yang naik ke sini bukan buat lihat senja. Ada apa? Kamu bawa bau ikan, ya?

**AWAN:** Kami butuh ingatanmu soal sup ikan Warsito.

**SARI:** Oh! Aku pernah gambar mangkuk sup itu tiga tahun lalu. Di bawah gambarnya aku tulis: "Kuah bening, hangat sampai sore, wanginya kemangi." Tunggu, aku cari halamannya.

`[Dia membuka buku sketsa dan menunjukkan gambar semangkuk sup dengan catatan tangan kecil di sampingnya.]`

**CATATAN SARI:** "Sup Kakek Warsito. Ikan danau, asam kandis, tomat, cabai, serai. Terakhir baru masuk daun kemangi. Jangan pelit."

**AWAN:** "Jangan pelit daun kemangi." Itu yang tadi hilang.

**SARI:** Kalau soal rasa, aku cuma bisa bantu ingat. Masaknya tetap orang yang pernah makan. Ayo, aku ikut ke Warkop. Aku penasaran hasilnya.

**Kembali di Warkop Pojok:**

`[Semua bahan terkumpul: ikan, air, asam kandis, tomat, cabai, serai, garam, dan seikat daun kemangi.]`

**PAK BAKRI:** Kata sumber terpercaya, resepnya sudah lengkap. Sumbernya buku saya, catatan Sari, dan ingatan Kakek. Tiga sumber, satu kuali.

**KAKEK WARSITO:** Awan, kamu yang masak. Kakek cuma bisa ngatur. Tangan Kakek sudah berat buat ngangkat kuali.

`[Pemain memasak: masukkan ikan dan bumbu, didihkan pelan, masukkan daun kemangi di akhir. Tidak ada hukuman gagal.]`

**SARI:** Wanginya keluar. Itu bukan wangi sup. Itu wangi tahun lalu.

`[Sup diangkat. Kakek Warsito mengambil satu suapan. Dia diam lama.]`

**KAKEK WARSITO:** ...Ini dia. Ini resep istri Kakek.

**AWAN:** Enak, Kek?

**KAKEK WARSITO:** Enak itu urusan belakangan. Ini rasanya benar. Kakek kira Kakek lupa karena sudah tua. Ternyata Kakek cuma butuh orang lain buat mengingatkan.

**PAK BAKRI:** Resep yang hilang bukan bukti kamu lupa, Kek. Cuma bukti butuh teman makan.

`[Pak Bakri menulis di papan menu: SUP IKAN WARSITO. Tersedia saat festival.]`

**KAKEK WARSITO:** Sebelum festival, Kakek mau dermaganya ada lampu. Dulu tiap sore istri Kakek suka lihat lentera di dermaga. Kalau malam, pantulannya di danau bagus sekali.

**AWAN:** Kita pasang lentera.

**Langkah 2 selesai:**

**TOAST:** `Sup Ikan Warsito langkah 2 selesai. Resep lengkap ditemukan.`

**JURNAL:** `Resep Sup Ikan Warsito sudah lengkap: ikan danau, asam kandis, tomat, cabai, serai, garam, dan daun kemangi di akhir. Kakek Warsito ingin lentera di dermaga.`

---

### Langkah 3: Pasang Lentera di Dermaga Danau Kaca

**Tujuan jurnal:** `Pasang tiga lentera di Dermaga Danau Kaca saat sore.`
**Pemicu:** langkah 2 selesai dan bahan lentera tersedia.

**Di Dermaga Danau Kaca, sore:**

`[Pak Jaya dan Adi menancapkan tiga tiang bambu di dermaga. Sari membawa lentera kertas bergambar ikan dan bunga. Kakek Warsito berdiri di ujung dermaga.]`

**PAK JAYA:** Tiangnya sudah kuat. Jangan ditarik kencang-kencang, nanti miring. Lampu lentera ditaruh di tengah, jangan dekat kertas.

**ADI:** Kak Awan, aku bawa korek! Kata Pak Jaya, aku boleh nyalain yang paling ujung. Tapi pelan-pelan, jangan sampai alisku ikut nyala.

**SARI:** Gambar di lentera ini gabungan danau dan kota. Kalau dinyalakan, dari jauh kelihatan kayak dua dunia ngobrol.

`[Kakek Warsito menyerahkan lentera terakhir ke Awan.]`

**KAKEK WARSITO:** Yang ini gambar ikan. Istri Kakek dulu suka gambar ikan di kertas minyak. Katanya, biar ikan di danau punya teman di udara.

`[Pemain memasang dan menyalakan tiga lentera saat senja. Cahaya kuning memantul di permukaan Danau Kaca.]`

**NARASI:** Lentera menyala satu per satu. Pantulannya di air membuat danau terlihat seperti kaca yang baru dibersihkan.

`[Dari arah kampung dan kota, orang-orang mulai datang: Bu Ratna membawa termos, Pak Bakri membawa roti, Bu Wati membawa kue, Bu Sinta dan Lidya membawa kamera.]`

**BU WATI:** Jadi ini yang namanya lentera danau? Bagus juga. Sayang cuma dilihat, nggak bisa dimakan.

**PAK BAKRI:** Itu karena kamu selalu mikir dagangan, Wati.

**BU WATI:** Kamu juga, Bakri. Kamu bawa roti, kan?

**BU SINTA:** Kakek Warsito, besok sup ikannya dijual di festival? Saya sudah dengar dari murid-murid.

**KAKEK WARSITO:** Dijual, tapi jangan buru-buru habis. Kakek mau semua yang datang sempat cicip.

`[Kakek Warsito mengambil Buku Titipan dan menekan cap Sup Ikan Warsito.]`

**KAKEK WARSITO:** Nah. Cap ini buat istri Kakek, yang resepnya bikin orang datang ke danau lagi.

**Langkah 3 selesai dan cap terisi:**

**TOAST:** `Utas selesai: Sup Ikan Warsito. Lentera danau menyala tiap malam.`

**JURNAL:** `Dermaga Danau Kaca punya tiga lentera. Sup Ikan Warsito resmi jadi menu festival di Warkop Pojok.`

**Perubahan dunia:** Lentera danau menyala tiap malam, titik foto dermaga malam aktif, dan menu Sup Ikan Warsito muncul di Warkop serta stan festival. Jika pemain sudah membuka muara sungai, Kakek Warsito menambahkan bonus dialog: "Ikan dari muara juga enak buat kuah. Simpan satu buat festival."

---

## Proyek Bersama: Celengan Batas Kota

Tiga proyek di bawah ini memakai mekanik dari Bumi dan Gagas: kumpulkan iuran atau bahan, lalu kerja bakti singkat, lalu dunia berubah. Naskah di bawah siap dipakai untuk papan proyek, dialog Pak Jaya, dan adegan peresmian.

**Alur umum tiap proyek:**
1. **Proyek terbuka.** Pak Jaya atau papan proyek menjelaskan kebutuhan.
2. **Pengumpulan.** Pemain mengumpulkan bahan atau iuran. Papan proyek menunjukkan slot yang sudah terisi. Kalau belum penuh, Pak Jaya memberi petunjuk hangat, bukan hukuman.
3. **Kerja bakti.** Pemain memilih "Mulai kerja bakti" di papan atau menemui Pak Jaya.
4. **Selesai.** Dunia berubah, muncul dialog peresmian, dan toast.

### Proyek 1: Lampu Gang Melati

**Papan proyek di depan Gang Melati:**

`LAMPU GANG MELATI`  
`Gang ini jalur warga kota dan kampung. Kalau terang, semua lebih cepat pulang.`  
`Kebutuhan: lampu, kabel, tiang.`  
`[slot bahan/iuran di sini]`  
`Pemimpin kerja bakti: Pak Jaya.`

**Kalau pemain membaca papan sebelum utas Angkot Terakhir langkah 2 selesai:**

**PAK JAYA:** Gang itu gelap sejak tahun lalu. Saya bisa pasang lampunya, tapi saya belum tahu siapa yang bakal lewat tiap hari. Kalau cuma saya yang lewat, mending saya pakai senter.

**Setelah proyek terbuka (Angkot Terakhir langkah 2 selesai):**

**PAK JAYA:** Oh, Asep sudah dapat rute lamanya? Bagus. Kalau ada rute, ada alasan buat terangin gang.

**PAK JAYA:** Awan, bantu kumpulin lampu, kabel, atau iuran warga. Kalau sudah cukup, kita kerja bakti sore ini.

**Kalau bahan belum cukup:**

**PAK JAYA:** Belum cukup, Nak. Tanya warga kota dan kampung. Jangan malu-malu. Ini gang mereka juga.

**Kerja bakti (setelah bahan cukup):**

`[Sore. Asep memarkir Si Kumis di mulut Gang Melati. Pak Jaya di tangga, Adi memegang obeng yang terlalu besar untuk tangannya, Bu Wati membagikan kue, Pak Bakri mencatat di buku.]`

**PAK JAYA:** Asep, pegang tiangnya. Jangan goyang. Di, obengnya jangan dipakai buat garuk kepala.

**ADI:** Aku cuma mau lihat besarnya, Pak!

**ASEP:** Pak Jaya, kabelnya sudah saya tarik dari terminal. Lampu pertama siap?

**PAK JAYA:** Siap. Awan, tekan sakelarnya.

`[Awan menekan sakelar. Lampu pertama menyala, lalu dua lampu lain menyusul. Gang Melati terang.]`

**BU WATI:** Nah, terang, kan! Tadi pagi saya lewat sini masih meraba-raba. Besok saya bisa bawa gerobak lewat sini.

**PAK BAKRI:** Kata sumber terpercaya, gang ini sekarang lebih terang dari masa depan ruko saya. Sumbernya mata saya sendiri.

**ASEP:** Makasih, semua. Mulai besok, Si Kumis lewat sini lagi. Saya bunyiin klakson pelan-pelan, biar yang mau naik sudah siap.

**PAK JAYA:** Bagus. Tapi klaksonnya jangan terlalu pelan. Nanti dikira angin.

**Selesai:**

**TOAST:** `Proyek selesai: Lampu Gang Melati. Gang terbuka dan terang.`

**Perubahan dunia:** Gerbang Gang Melati terbuka, lampu gang menyala malam, rute Pasar ke Toko memendek.

---

### Proyek 2: Pintu Air dan Jembatan Sawah

**Papan proyek di dekat Pintu Air:**

`PINTU AIR DAN JEMBATAN SAWAH`  
`Air untuk sawah, jalan buat warga. Dikerjakan kota dan kampung bareng.`  
`Kebutuhan: bahan bangunan, alat, tenaga.`  
`[slot bahan/iuran di sini]`  
`Pemimpin kerja bakti: Pak Jaya.`

**Kalau pemain membaca papan sebelum utas Pintu Air langkah 1 selesai:**

**PAK JAYA:** Pintu airnya rusak, jembatannya miring. Saya bisa benerin, tapi saya bukan yang punya saluran ini. Cari tahu dulu di mana sumbatannya.

**Setelah proyek terbuka (Pintu Air langkah 1 selesai dan Buku Titipan terbuka):**

**PAK JAYA:** Bahan sudah mulai masuk dari kota. Warga kampung siap tenaga. Kalau sudah cukup, kita mulai. Jangan lupa, buka tutup pintu airnya pelan-pelan.

**Kalau bahan belum cukup:**

**PAK JAYA:** Masih kurang, Nak. Tanya Bu Ratna kalau butuh daftar warga kota yang mau urunan. Saya siapin alat.

**Kerja bakti (setelah bahan cukup):**

`[Pagi di Pintu Air. Warga kota mengantar bahan dengan gerobak, warga kampung membawa cangkul. Pak Jaya memakai topi proyek.]`

**PAK JAYA:** Regu kiri angkat rangka pintu. Regu kanan pasang papan jembatan. Awan, kamu pegang catatan. Kalau ada yang lupa ukuran, tanya catatan, bukan saya. Saya lagi sibuk.

**BU RATNA:** Saya bawa air minum dan kopi. Jangan pada kerja tanpa minum, nanti pingsan, nanti saya yang repot.

**PETANI (warga latar):** Pak Jaya, papan jembatan ini sudah pas belum?

**PAK JAYA:** Coba kamu loncat dua kali. Kalau goyang, berarti belum. Kalau diam, berarti sudah.

`[Warga kampung menyeberangi Jembatan Sawah yang baru. Kokoh. Air mulai mengalir pelan saat pintu dibuka sedikit.]`

**PAK JAYA:** Nah. Airnya jalan. Jembatannya jalan. Sekarang tinggal manusia yang jangan berhenti jalan.

**Selesai:**

**TOAST:** `Proyek selesai: Pintu Air dan Jembatan Sawah. Sawah berair, jembatan terbuka.`

**Perubahan dunia:** Sawah berubah hijau berair, Jembatan Sawah bisa dilewati, muara sungai jadi titik mancing, warga petani muncul lagi. Cap utas Pintu Air terbuka.

---

### Proyek 3: Panggung Pasar Malam

**Papan proyek di Lapangan Batas Kota:**

`PANGGUNG PASAR MALAM`  
`Rumah buat festival dua kampung. Berdiri di tanah netral, dibangun oleh semua.`  
`Kebutuhan: kayu, cat, kain, iuran warga.`  
`[slot bahan/iuran di sini]`  
`Pemimpin kerja bakti: Pak Jaya dan Sari.`

**Kalau proyek dibaca sebelum cukup utas:**

**PAK JAYA:** Panggungnya bisa saya bangun. Tapi panggung kosong nggak ada gunanya. Kalau warga belum punya cerita yang mau dirayakan, tunggu dulu.

**Kalau sudah memenuhi syarat utas dan iuran (angka Gagas):**

**PAK JAYA:** Cukup. Kayu, cat, kain, semua ada. Sari sudah siapin gambar buat latar panggung.

**SARI:** Judulnya "Dua Langit Satu Simpang". Kiri langit kota, kanan langit kampung, tengahnya lampu Toko Berkah 24.

**Kerja bakti (setelah bahan cukup):**

`[Lapangan Batas Kota ramai. Asep memanggil-manggil sambil menurunkan kayu dari Si Kumis. Adi mengangkut kaleng cat. Bu Wati dan Pak Bakri mendirikan meja konsumsi di pinggir.]`

**ASEP:** Kayu dari terminal sudah turun semua! Si Kumis minta upah bensin, tapi saya bilang nanti dibayar pakai kepuasan batin.

**PAK BAKRI:** Saya bawa kopi buat regu kayu dan teh buat regu cat. Kata sumber terpercaya, dua regu ini kalau nggak dikasih minum bisa berdebat soal warna.

**BU WATI:** Biar mereka berdebat, yang penting perut saya diisi kue dulu. Eh, maksud saya perut mereka.

**PAK JAYA:** Awan, pegang ujung kain latar. Sari, tarik pelan-pelan. Jangan sampai gambar langitnya ketutup cat.

`[Panggung berdiri. Sari memasang latar "Dua Langit Satu Simpang". Lampu panggung menyala saat sore mulai gelap.]`

**SARI:** Lihat dari sini. Kota di kiri, kampung di kanan. Toko kita di tengah. Persis kayak di peta, tapi lebih hangat.

**PAK JAYA:** Panggung siap. Tinggal yang di atasnya.

**Selesai:**

**TOAST:** `Proyek selesai: Panggung Pasar Malam. Lapangan siap untuk Malam Festival.`

**Perubahan dunia:** Panggung berdiri di Lapangan Batas Kota, dekorasi latar Sari terpasang, lampu panggung menyala malam. Stan utas yang selesai muncul di sekitarnya dan Malam Festival siap digelar.

---

## Catatan konsistensi lima utas

1. **Nama tetap:** Pasar Pagi Gumelar, Warkop Pojok, Gang Melati, Terminal Angkot, Taman Bundaran, Lapangan Batas Kota, Bengkel Jaya, Kebun Bunga Sukamaju, Sawah Berundak, Pintu Air, Jembatan Sawah, Danau Kaca, Dermaga, Bukit Pandang, Rumah Kakek Wira, Toko Berkah 24, Kamar Awan.
2. **Bu Wati** memegang dua lapak: sayur-bumbu dan kue basah. Jangan menyebut dia punya tiga lapak sebelum langkah 3; setelah selesai, tiga lokasi boleh disebut, tapi konsepnya "Pasar Pagi, cabang Terminal, stan Pasar Malam".
3. **Asep** memakai "saya" ke pelanggan dan "aku" saat sudah akrab. Dia tidak pernah jadi penjahat. Angkotnya bernama "Si Kumis".
4. **Pak Jaya** memanggil Awan "Nak" atau "Awan". **Bu Ratna** memanggil "Nak" atau "Awan". **Kakek Warsito** menyebut diri "Kakek".
5. **Dewi** tidak menjual kebun. Tawaran PT Gumelar Griya ditolak dengan sopan. Jangan menambah adegan demonstran atau konflik hukum.
6. **Resep Sup Ikan Warsito** adalah resep rekaan game, bukan resep sejarah. Bahan: ikan danau, air, garam, asam kandis, tomat, cabai, serai, daun kemangi di akhir.
7. **Kode laci** tetap `170408`, dari tanggal 17, bulan 04, tahun 08.
8. **Tidak ada em dash** di teks pemain dan tidak ada kata "pemain", "game", "sistem", "quest", atau "misi" di dialog warga.
