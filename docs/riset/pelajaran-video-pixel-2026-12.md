# Pelajaran Video Pixel Art untuk AI

Berkas pengetahuan ringkas dari tujuh video Pixel Forge, 29 Desember 2026.
Bentuknya Markdown supaya gampang dibaca agen AI dan manusia. Indeks
mesinnya ada di
[`pelajaran-video-pixel-2026-12.json`](pelajaran-video-pixel-2026-12.json).

**Status:** pemahaman dari video. Belum diterapkan ke lab atau kode produksi.
Semua aturan di sini adalah bahan pertimbangan dan hipotesis, bukan resep wajib
atau bukti bahwa hasilnya lebih seru, lebih jelas, atau lebih cepat.

## Cara AI memakai berkas ini

1. Cocokkan tugas dengan **Peta topik** di bawah, lalu buka bagian video yang
   relevan atau query JSON (`skillsIndex`, `topics`, `videos[].rules`).
2. Pakai aturan sebagai daftar periksa saat mendesain atau mengaudit. Kalau
   menerapkannya ke Senja, lab, atau skill, tulis dulu hipotesis dan bukti
   frame/tes yang mau diambil.
3. Jangan menyalin kode shader, tekstur, nama, karakter, palet, atau aset dari
   video. Ambil prinsipnya saja dan gambar ulang secara orisinal.
4. Jangan mengklaim aturan ini sudah terbukti di Senja. Rujuk laporan lengkap
   untuk detail, angka contoh, dan batas tiap video.

## Peta topik

| Topik | Video | Skill sasaran |
|---|---|---|
| Tileset bergaya, blockout, variasi, tembok, bayangan jatuh | [Tileset Penusbmic](#1-tileset-bergaya-penusbmic) | `pixel-art-forge`, `pixel-level-forge` |
| Ideasi karakter, siluet, biaya animasi, layer | [Karakter Penusbmic](#2-alur-desain-karakter-penusbmic) | `pixel-character-forge` |
| Tepi tajam, kuantisasi palet, palet sebagai data | [Render 3D tajam](#3-render-3d-pixel-art-tajam-red-giraffe) | `pixel-art-forge` |
| Outline selektif, siluet versus lipatan, oklusi | [Garis tepi 3D](#4-garis-tepi-3d-pixel-art-red-giraffe) | `pixel-art-forge` |
| Air berlapis, kedalaman, buih, refraksi, pantulan | [Air pixel art](#5-air-pixel-art-red-giraffe) | `pixel-art-forge`, `pixel-vfx-forge`, `pixel-level-forge` |
| Bayangan awan, pita bertingkat, berkas cahaya | [Cahaya volumetrik](#6-cahaya-volumetrik-pixel-art-red-giraffe) | `pixel-art-forge`, `pixel-vfx-forge` |
| Dua resolusi, snap kamera, sisa pembulatan, rotasi | [Kamera pixel perfect](#7-kamera-pixel-perfect-red-giraffe) | `pixel-art-forge`, `pixel-game-forge` |

## 1. Tileset bergaya Penusbmic

- **Video:** Pixel Art Tutorial: The Ultimate STYLIZED tileset tutorial
- **Kreator:** Penusbmic, 20 November 2025, 22 menit 27 detik
- **Tautan:** https://www.youtube.com/watch?v=F4jEt9O3F1E
- **Laporan lengkap:** [belajar-tileset-stylized-penusbmic-2026-12.md](belajar-tileset-stylized-penusbmic-2026-12.md)

**Inti:** satu ubin dasar yang benar bentuk, nilai, dan bayangannya lebih
penting daripada ratusan ubin unik. Variasi lahir dari lapisan dan perubahan
kecil yang terkendali.

**Aturan kerja:**

- Blockout dulu: isi bidang lantai, beri pita bawah bertingkat yang makin
  gelap dan sempit, tambahkan rim terang 1 px, lalu uji dengan aktor dan
  bayangan kontak sejak awal.
- Tetapkan satu arah cahaya untuk seluruh set. Konsistensi ini yang membuat
  lantai, lubang, tebing, dan tembok terasa punya volume.
- Hemat nilai: sekitar 2 sampai 4 shade per material. Variasi datang dari
  posisi, cermin, potongan bergeser, retak kecil, dan noda kontras rendah.
- Sediakan ubin polos sebagai jangkar. Ubin rusak atau bergeser jadi kejadian
  yang menandai tempat, bukan kebisingan merata.
- Pisahkan lapisan sesuai tugas: lantai, dekorasi, tembok, bayangan, aktor.
  Massa bawah tebing tidak bisa diinjak dan tidak dihitung sebagai lantai.
- Uji tiap ubin di sambungan 3x3 atau denah nyata bersama aktor. Sesuaikan
  bagian bawah hanya di tepi platform; sambungan mulus tidak menyimpan pita
  bawah di kedua sisi.
- Tembok butuh tepi, scuff, dan bayangan jatuh yang jelas. Bayangan di layer
  terpisah dengan opasitas diturunkan adalah yang paling menjual kesan berdiri.
- Tumbuhkan daftar ubin dari kebutuhan game, bukan menebak daftar lengkap di
  awal.

**Celah di lab sekarang:** tile masih 16x16 datar, belum ada ubin 32x32,
tebing bertingkat, set tembok, layer dekorasi terpisah, atau audit keragaman
variasi.

**Batas:** contoh memakai Aseprite dan Tiled. Prinsipnya belum diuji ke pemain
atau proyek kedua. Jangan menyalin warna, motif, atau contoh kuil Penusbmic.

## 2. Alur desain karakter Penusbmic

- **Video:** Pixel Art Tutorial - The Ultimate character design workflow tutorial
- **Kreator:** Penusbmic, 23 Oktober 2025, 30 menit 14 detik
- **Tautan:** https://www.youtube.com/watch?v=sx665YgtZVQ
- **Laporan lengkap:** [belajar-character-design-penusbmic-2026-12.md](belajar-character-design-penusbmic-2026-12.md)

**Inti:** volume murah di awal, detail mahal di akhir. Bikin banyak siluet
cepat, nilai biaya animasinya, baru warnai dan beri detail pada kandidat
favorit.

**Aturan kerja:**

- Buat 6 sampai 18 siluet cepat satu warna gelap. Variasikan proporsi kepala,
  badan, kaki, atau hilangkan kaki sama sekali. Setiap kandidat langsung diberi
  bayangan elips di layer terpisah agar terasa punya berat.
- Beri shading dua nilai dulu: warna dasar dan satu warna gelap dengan arah
  cahaya konsisten. Kunci pewarnaan ke dalam siluet saat menambah bayangan.
- Tambahkan aksen kecil setelah bentuk terasa hidup: mata menyala, retak,
  benda pengikut, atau ujung senjata. Jangan menambah detail sebelum siluet
  kuat.
- Nilai biaya animasi sebelum memilih bentuk. Melayang tanpa kaki, jubah
  sederhana, dan benda terpisah lebih murah daripada lengan besar memegang
  senjata atau cape berat. Catat mudah atau repot beserta alasannya.
- Salin kandidat sebelum eksperimen berisiko. Versi aman tetap ada; salinan
  bebas dirombak warna, topeng, armor, atau tali.
- Kalau bentuk besar berubah, rombak arah bayangannya juga. Palet adalah garis
  dasar yang boleh digeser sedikit, bukan aturan mati.
- Pecah bagian yang akan dianimasikan ke layer sendiri: kepala, badan, senjata,
  jubah, benda pengikut. Kandidat yang ditolak bisa jadi NPC, pedagang, musuh,
  atau variasi aset.

**Celah di lab sekarang:** belum ada lembar ideasi siluet bervolume, semua
aktor chibi berkaki, belum ada kolom biaya animasi di kartu peran, dan belum
ada alur memakai ulang kandidat sebagai NPC.

**Batas:** satu tutorial dengan contoh karakter Penusbmic. Jangan menyalin
karakter, nama, palet, atau bentuknya. Layer dan tombol Aseprite diterjemahkan
ke operasi gambar setara, bukan ditiru persis.

## 3. Render 3D pixel art tajam Red Giraffe

- **Video:** The Secret to Crisp 3D Pixel Art Rendering | Pixel Perfect
- **Kreator:** Red Giraffe, 15 Februari 2026, 11 menit 43 detik
- **Tautan:** https://www.youtube.com/watch?v=Mp7eQsiZ_wA
- **Laporan lengkap:** [belajar-render-3d-pixel-art-red-giraffe-2026-12.md](belajar-render-3d-pixel-art-red-giraffe-2026-12.md)

**Inti:** resolusi rendah saja tidak cukup. Kunci grid dengan sampling point,
lalu pilih warna berdasarkan cara mata melihat, bukan jarak RGB mentah.

**Aturan kerja:**

- Render atau gambar ke grid rendah tanpa interpolasi, lalu perbesar dengan
  penggandaan blok seragam. Jangan pakai filter halus di antara dua tahap.
- Kunci palet dengan sengaja. Untuk memetakan warna cahaya ke palet, uji jarak
  persepsi seperti CIE Lab atau OKLab sebagai pembanding jarak RGB berbobot.
- Perlakukan palet sebagai data yang bisa ditukar. Satu set bentuk bisa punya
  beberapa suasana kalau warna tidak tersebar di banyak fungsi gambar.
- Uji hasil pemetaan pada beberapa warna cahaya nyata, bukan hanya satu contoh
  gradasi, dan catat waktu hitungnya.

**Celah di lab sekarang:** `snapPalette` memakai kuadrat jarak RGB berbobot
0,3 merah, 0,59 hijau, 0,11 biru; belum ada perbandingan CIE Lab atau OKLab.
Palet seluruh dunia juga belum menjadi satu array data yang bisa ditukar.

**Batas:** video memakai Unity dan pipeline 3D. Senja dan lab memakai Canvas
2D, jadi pipeline-nya tidak perlu dipaksakan. Klaim hasil Lab lebih bagus
adalah penilaian penulis pada demo, belum diuji ke lab kita. Angka sejarah
perangkat keras belum dicek ulang ke sumber lain.

## 4. Garis tepi 3D pixel art Red Giraffe

- **Video:** Drawing the Line on 3D Pixel Art | Pixel Perfect
- **Kreator:** Red Giraffe, 1 Maret 2026, 10 menit 48 detik
- **Tautan:** https://www.youtube.com/watch?v=TVYu3y2lzYc
- **Laporan lengkap:** [belajar-outline-3d-pixel-art-red-giraffe-2026-12.md](belajar-outline-3d-pixel-art-red-giraffe-2026-12.md)

**Inti:** outline adalah alat penekanan, bukan hiasan wajib. Garis selektif
lebih jelas daripada semua benda bergaris.

**Aturan kerja:**

- Tentukan dulu apa yang perlu dipisahkan dari latar: aktor, benda interaktif,
  atau prop penting. Latar dan tekstur lantai biasanya cukup dibedakan lewat
  nilai dan warna.
- Jangan mendeteksi garis hanya dari perubahan warna. Bayangan dan tekstur
  menipu; bentuk dan jarak lebih jujur kalau datanya ada. Di Canvas 2D, gambar
  garis secara manual di grid sprite.
- Bedakan tugas garis siluet luar (memisahkan objek dari dunia) dan garis
  lipatan dalam (menjelaskan sudut bentuk). Utamakan siluet saat keduanya
  bertabrakan.
- Lahirkan garis di grid yang sama dengan gambarnya. Cari tetangga empat arah
  untuk garis 1 px dan hindari blur atau filter tepi.
- Hormati oklusi: objek yang tertutup benda lain tidak boleh ikut bergaris.
- Uji manfaat baca dengan membandingkan frame garis aktor saja versus aktor
  plus beberapa prop penting, di ukuran layar kecil.

**Celah di lab sekarang:** outline otomatis hanya dipakai pada karakter dan
memeriksa empat tetangga, jadi risiko garis serba ada belum muncul. Yang belum
ada adalah kebijakan garis tertulis di `pixel-art-forge` dan uji apakah garis
selektif benar-benar membantu keterbacaan.

**Batas:** depth dan normal buffer Unity tidak relevan langsung untuk 2D.
Penulis sendiri menekankan ini bukan tutorial ketat. Ambang dan prioritas
garis adalah pilihan gaya, bukan jawaban matematis tunggal.

## 5. Air pixel art Red Giraffe

- **Video:** How I Created Pixel Art Oceans | Pixel Perfect
- **Kreator:** Red Giraffe, 22 Maret 2026, 13 menit 34 detik
- **Tautan:** https://www.youtube.com/watch?v=RU3EReALbEU
- **Laporan lengkap:** [belajar-air-pixel-art-red-giraffe-2026-12.md](belajar-air-pixel-art-red-giraffe-2026-12.md)

**Inti:** air yang bagus adalah tumpukan lapisan dengan tugas jelas, bukan
satu rumus ajaib. Satu data kedalaman bisa mengatur warna, distorsi, dan buih.

**Aturan kerja:**

- Anggap air planar sebagai lima lapisan: warna adegan, gradasi warna air dari
  kedalaman, buih pantai dari selisih kedalaman, peta detail bergulir, dan buih
  permukaan dari noise berambang.
- Pakai kedalaman yang sama untuk mencampur warna dangkal ke dalam, menguatkan
  distorsi, dan menaruh buih pantai. Di 2D, peta jarak dari darat bisa jadi
  pengganti depth buffer.
- Palsukan refraksi dengan noise animasi yang menggeser warna, bukan simulasi
  geometri mahal. Benda di permukaan hampir tidak bergoyang; makin dalam makin
  kuat.
- Gerakkan permukaan dengan dua gelombang tegak lurus yang dikalikan bila
  memungkinkan. Jaga gerak tarik ulur seimbang, tidak kaku dan tidak kacau.
- Buat buih pantai tipis sekitar 1 px dan sengaja putus-putus. Buih permukaan
  datang dari noise berambang dan bergerak.
- Semua gradasi air wajib ikut kuantisasi palet agar tidak tampak seperti
  tempelan render 3D.
- Untuk pantulan, pilih yang sesuai kebutuhan. Refleksi planar dengan kamera
  cermin hanya layak kalau ada sistem render; di 2D, pantulan sprite terbalik
  atau warna langit sudah cukup sampai ada alasan kuat.

**Celah di lab sekarang:** air masih ubin berulang warna hampir rata dengan
busa dan goresan beranimasi, belum ada gradasi kedalaman. Senja sudah berlapis
(pantulan langit bergoyang, buih pecah di tepi, riak, pantulan properti).

**Batas:** ini teknologi air 3D bergaya. Angka kedalaman dan gelombang tidak
ditulis karena bergantung implementasi. Penulis belum mengujinya ke mekanik
game seperti daya apung. Jangan menyalin shader atau tekstur video.

## 6. Cahaya volumetrik pixel art Red Giraffe

- **Video:** Volumetric Lighting in Pixel Art?! | Pixel Perfect
- **Kreator:** Red Giraffe, 12 April 2026, 11 menit 7 detik
- **Tautan:** https://www.youtube.com/watch?v=fKp-Lg7vAn4
- **Laporan lengkap:** [belajar-cahaya-volumetrik-pixel-art-red-giraffe-2026-12.md](belajar-cahaya-volumetrik-pixel-art-red-giraffe-2026-12.md)

**Inti:** bayangan awan dan berkas cahaya mengikat suasana ke ruang dunia,
bukan ke kamera atau lampu. Untuk menjaga gaya pixel, bulatkan nilai ke pita
tajam alih-alih menghaluskan dengan blur.

**Aturan kerja:**

- Ciptakan awan dari noise dengan dua pengatur: skala dan ambang. Nilai di satu
  sisi ambang jadi terang, sisi lain teduh.
- Ikat awan ke ruang dunia. Di 3D, rekonstruksi posisi dunia dari kedalaman,
  potong sinar ke matahari dengan bidang langit virtual, lalu baca noise di
  koordinat mendatar. Di 2D, gunakan koordinat dunia tetap, jangan menempelkan
  pola ke kamera atau lampu.
- Geser pola awan pelan seiring waktu, lalu masukkan mask-nya ke sistem
  bayangan. Untuk gaya pixel, bulatkan nilai noise ke beberapa pita tetap dan
  jangan di-blur.
- Untuk berkas cahaya, ray marching per piksel tidak wajib di 2D. Mulai dari
  bidang transparan bertingkat satu atau dua warna palet.
- Risiko utama efek suasana adalah menutupi sprite dan UI. Bandingkan minimal
  tiga frame: tanpa efek, efek ringan, efek berlebihan. Pilih yang paling
  terbaca, bukan yang paling ramai.

**Celah di lab sekarang:** lab menghitung grid cahaya 2D per 2 px lalu snap ke
39 warna, tetapi belum punya bayangan awan bergerak atau berkas cahaya. Senja
sudah punya suasana waktu harian.

**Batas:** video adalah eksperimen Unity, bukan pengukuran performa. Penulis
belum menyelesaikan masalah noise ray marching tanpa merusak ketajaman; blur
membuatnya halus tetapi hilang gaya pixel. Jangan menyalin shader.

## 7. Kamera pixel perfect Red Giraffe

- **Video:** How I solved my biggest pixel art problem | Pixel Perfect
- **Kreator:** Red Giraffe, 26 April 2026, 11 menit 40 detik
- **Tautan:** https://www.youtube.com/watch?v=Ua2EXkOmrpA
- **Laporan lengkap:** [belajar-kamera-pixel-perfect-red-giraffe-2026-12.md](belajar-kamera-pixel-perfect-red-giraffe-2026-12.md)

**Inti:** getaran muncul saat kamera bergerak halus di layar resolusi tinggi
sementara gambar dipaksa tinggal di grid rendah. Solusinya memisahkan kamera
yang merender di grid dari bidang gambar yang digeser halus memakai sisa
pembulatan.

**Aturan kerja:**

- Pilih golongan secara sadar: pixel perfect (piksel pindah antar sel grid)
  atau sub-texel (boleh bergeser halus). Jangan campur tanpa alasan.
- Simpan posisi kamera halus untuk perhitungan, bulatkan posisi ke grid untuk
  menggambar dan merender. Ini yang dipakai Senja dan lab sekarang.
- Kalau gerak kamera terasa terlalu melompat, pertimbangkan lapisan geser:
  simpan selisih posisi asli dan posisi bulat, render adegan dari kamera yang
  terkunci di grid ke tekstur, lalu tampilkan tekstur itu sebagai bidang yang
  digeser sejauh selisih tadi.
- Perhatikan bahwa lapisan geser tetap belum menghilangkan getaran permukaan
  miring dalam perspektif 3D. Untuk dunia 2D datar, loncatan satu piksel
  internal sering justru menjadi rasa yang diinginkan, jadi uji dulu apakah
  masalahnya nyata sebelum menambah lapisan.
- Jangan mengobati getaran dengan blur ringan atau dither global; keduanya
  mengorbankan ketajaman. Rotasi kamera 3D adalah masalah berbeda yang diakui
  belum tuntas.

**Celah di lab sekarang:** Senja dan lab sama-sama membulatkan kamera ke
piksel sebelum menggambar. Belum ada lapisan geser sub-piksel, dan keduanya
tidak punya kamera orbit 3D, jadi masalah rotasi bola tidak muncul.

**Batas:** solusi render texture dan proyeksi bola milik pipeline Unity 3D tidak
bisa disalin langsung ke pipeline 2D. Nama kuda di video tertulis "Callus",
bukan "Callous" seperti salah dengar transkrip otomatis. Jangan menyalin kode
atau aset video.

## Batas bersama

- Ketujuh video adalah sumber pemahaman. Belum ada yang diterapkan ke skill,
  lab, atau kode produksi Senja.
- Klaim visual seperti "lebih hidup", "lebih jelas", atau "lebih artistik"
  adalah penilaian kreator pada demo masing-masing. Itu belum diuji ke pemain,
  ke lab kita, atau ke proyek game kedua.
- Laporan lengkap tiap video memuat bahan yang dipelajari, ringkasan, kaitan
  dengan Pixel Forge, dan batas catatan.
- Tidak ada kode shader, tekstur, karakter, nama, palet, atau aset dari video
  yang disimpan di repo ini.
