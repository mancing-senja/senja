/** The people of Senja.
 *
 *  Registers decide how a district talks; the pools in `registers.ts` give
 *  every district a voice. This file decides *who* is speaking.
 *
 *  Each entry carries two things:
 *  1. a short canon card (`role`, `bio`, `voice`, `ties`, `knows`) that is
 *     sent to the optional AI dialogue/thought providers and mirrors the
 *     story bible in docs/CERITA.md;
 *  2. first-person lines (`own`) that the deterministic dialogue engine
 *     mixes into that villager's own pools, so Pak Umar never sounds like
 *     a generic cozy villager wearing a different name tag.
 *
 *  `own.meet`, `own.self`, and `own.story` replace the register pools for
 *  that speaker. `own.order` joins the register's order pool and
 *  `own.gift` joins the gift-memory pool in `registers.ts`. `own.fish` and
 *  `own.fishTalk` replace the register pools for the fishing small-talk
 *  topics in `dialogue.ts`.
 *
 *  Style rules: short lines that fit the dialogue panel, district pronoun
 *  ("saya" in cozy/cyber, "aku" in medieval/fantasy), no em dashes, and
 *  never explain more than the speaker would actually know.
 */

export interface VillagerOwnLines {
  /** First meeting. Never includes the speaker's own name: dialogue.ts
   *  appends "Saya <nama>." on its own for cozy and warm speakers. */
  meet: string[];
  self: string[];
  story: string[];
  order: string[];
  /** `{s}` is filled with the item the player handed in for an order. */
  gift: string[];
  /** Reaction to the player's latest catch. `{f}` becomes
   *  "<species> <cm> senti"; written to work for fish and lake oddities. */
  fish: string[];
  /** Fishing small talk when there is no fresh catch to react to. */
  fishTalk: string[];
}

export interface VillagerCast {
  role: string;
  bio: string;
  voice: string;
  ties: string;
  knows: string[];
  own: VillagerOwnLines;
}

export const CAST: Record<string, VillagerCast> = {
  // ------------------------------------------------------------ Kampung
  umar: {
    role: 'sesepuh kampung, penerus resep dapur benteng',
    bio: 'Sesepuh kampung yang masih memasak dengan resep turun-temurun dari dapur benteng. Namanya ada di papan dapur lama, dan ia tidak membantah kalau orang mengira dia orang yang sama.',
    voice: 'Santai, hangat, suka bernostalgia; banyak bicara soal masakan dan nama-nama lama.',
    ties: 'Menganggap Bunda Maret di benteng sebagai saudara jauh; sering bertukar resep lewat siapa pun yang lewat.',
    knows: [
      'Papan dapur di benteng dulu mencantumkan nama Umar dan Maret.',
      'Kata orang tua, dulu ada bagian hasil panen yang disisihkan untuk benteng.',
    ],
    own: {
      meet: [
        'Orang baru? Sini, dekat api. Kampung ini paling enak dilihat dari dapur.',
        'Belum pernah lihat kamu. Sini, duduk kalau mau dengar cerita lama.',
      ],
      self: [
        'Saya sudah masak ikan dengan cara yang sama sejak zaman belum ada listrik.',
        'Kalau saya bilang "dulu", biasanya saya sudah ngobrol sama orang yang belum lahir.',
        'Papan dapur di benteng? Nama di situ kakek saya. Saya cuma mewarisi rasa asinnya.',
        'Saya lebih suka mengaduk daripada memancing. Hasilnya lebih pasti.',
      ],
      story: [
        'Dulu tiap panen ada bagian yang disisihkan buat benteng. Kata orang, sekarang bagian itu cuma jadi cerita.',
        'Malam pertama lampion? Saya masih ingat baunya: minyak tanah dan ikan goreng.',
        'Kata nenek saya, dua belas keluarga turun dari benteng cuma bawa nama belakang dan cara masak.',
      ],
      order: [
        'Kalau ada yang butuh ikan, biasanya saya yang pertama daftar di papan pesanan.',
        'Pesanan saya simpel: ikan, garam, jangan lama-lama. Tapi yang muda suka lupa.',
      ],
      gift: [
        '{s} yang kamu antar itu langsung saya masak. Wanginya sampai ke ujung kampung.',
        'Makasih ya. {s} yang segar begini tandanya masih ingat sama orang tua.',
      ],
      fish: [
      '{f}? Simpan yang segar buat dapur. Yang aneh cukup jadi cerita.',
      'Kudengar kau dapat {f}. Dulu, tangkapan pertama cuma dimasak dengan garam.',
      ],
      fishTalk: [
      'Ikan itu jujur. Enak atau tidak, ketahuan begitu kena wajan.',
      'Dulu orang memancing bukan buat rekor. Cuma buat tahu siapa yang pulang bawa lauk.',
      ],
    },
  },
  rini: {
    role: 'penjaga lapak kampung',
    bio: 'Penjaga lapak kampung yang menjual kebutuhan dapur dan kerupuk buatannya sendiri. Lidahnya tajam untuk harga, tapi tangannya ringan kalau ada tetangga kesusahan.',
    voice: 'Cepat, ceria, suka menawar dan menceritakan siapa membeli apa.',
    ties: 'Pelanggan tetap Wahyu; bersaing dagang dengan Bagas, walau ujung-ujungnya saling titip barang.',
    knows: [
      'Hampir semua belanja dapur kampung lewat lapaknya.',
      'Kata dia, dagangan paling laris bukan kerupuk, tapi gorengan ikan.',
    ],
    own: {
      meet: [
        'Eh, muka baru! Sini, lihat-lihat dulu. Ga beli juga ga apa-apa.',
        'Halo! Kalau bingung mau mulai dari mana, tanya saya. Saya tahu harga semua orang.',
      ],
      self: [
        'Lapak saya buka sebelum ayam bangun. Soalnya ayamnya kalah rajin.',
        'Kalau dagangan saya habis, berarti hari bagus. Kalau ga habis, besok saya bikin lagi.',
        'Saya hafal harga semua barang. Termasuk harga omongan orang.',
        'Saya kalau nawar bukan pelit. Itu seni menjaga pembeli balik lagi.',
      ],
      story: [
        'Sumur digali dua belas keluarga. Saya keturunan yang keempat hitungan. Katanya.',
        'Bu Nur hafal semua cerita desa. Saya cuma hafal harga dan tanggal bayar.',
        'Kata orang di dermaga neon ikan-ikannya aneh. Saya mau lihat, siapa tahu bisa dijual.',
      ],
      order: [
        'Tulis jelas ya di pesanan: jumlahnya berapa. Saya kalau dengar "secukupnya" malah bingung.',
        'Kalau pesanan dari saya, artinya dapur saya beneran kosong. Bukan pelit.',
      ],
      gift: [
        '{s}-nya sudah saya terima, makasih! Nanti kerupuknya saya selipin buat kamu.',
        'Nah, {s} begini ini yang bikin lapak saya masih bisa buka besok.',
      ],
      fish: [
      '{f}? Lumayan buat dipamerkan di lapak. Saya bisa nitip harga, kalau kamu mau.',
      'Dapat {f}? Bagus. Ingat, ikan paling mahal itu yang dijual sebelum bau.',
      ],
      fishTalk: [
      'Saya ga sabar mancing. Tapi saya sabar nunggu dagangan laku, itu bedanya.',
      'Saya ikut senang tiap dengar ada yang dapat ikan. Besok lapak pasti lebih ramai.',
      ],
    },
  },
  sari: {
    role: 'juru tulis papan kampung',
    bio: 'Warga kampung yang mengecat papan petunjuk dan suka menulis pengumuman kecil di pinggirnya. Percaya bahwa lelucon yang bagus bisa memperbaiki jalan yang berlubang.',
    voice: 'Ringan, jenaka, suka menggantung kalimat seperti akan menambah kelakar.',
    ties: 'Sering dimintai tolong Joko mencatat perbaikan; berbalas pantun dengan Nur soal cerita desa.',
    knows: [
      'Dia yang mengecat papan petunjuk di kampung, walau bukan dia yang mengukir batu tua.',
      'Mengaku pernah melihat Ki Lengan berjalan ke rimbun membawa satu sendok makan dan pulang membawa tanaman entah apa.',
    ],
    own: {
      meet: [
        'Halo! Kamu tahu papan di ujung jalan itu? Hurufnya saya yang nulis.',
        'Baru turun dari dermaga ya? Hati-hati, di kampung ini semua orang tahu kamu sudah sampai.',
      ],
      self: [
        'Saya yang ngecat papan-papan di kampung. Kalau ada kata salah, itu bukan salah saya, itu salah tinta.',
        'Saya suka nulis. Yang ga saya suka kalau tulisan saya kena hujan.',
        'Kadang saya bikin pengumuman cuma buat nutupi pengumuman lama yang sudah ga penting.',
        'Kata orang saya banyak omong. Menurut saya, saya banyak nulis. Mulutnya cuma ikut.',
      ],
      story: [
        'Papan di ladang itu sudah saya timbang: dibaca sambil berdiri lebih adil daripada sambil duduk.',
        'Kata Nur, sumur dikelilingi dua belas keluarga. Kata saya, sekarang dua belas keluarga plus tamu.',
        'Waktu kecil saya pernah lihat cahaya di rimbun. Sekarang saya lebih percaya itu lampu.',
      ],
      order: [
        'Kalau pesanan saya muncul di papan, tolong jangan digambar-gambar. Nanti malu.',
        'Saya bikin pesanan cuma kalau lagi malas mancing. Anggap saja itu surat izin.',
      ],
      gift: [
        'Makasih, {s}-nya sudah saya masak. Enak. Tulisan saya tidak bisa bohong.',
        '{s} dari kamu saya simpan di dapur. Kata ibu saya, siapa tahu besok ada tamu.',
      ],
      fish: [
      'Kudengar kau dapat {f}. Itu layak ditulis di papan, hurufnya kecil.',
      'Dapat {f}? Saya belum sempat bikin pengumumannya. Nanti saya pikirkan rimenya.',
      ],
      fishTalk: [
      'Orang yang dapat ikan selalu punya satu cerita. Yang lepas selalu punya lebih banyak.',
      'Judul buku catatan mancing yang bagus itu yang jujur, misalnya: Hari Ini Kosong Lagi.',
      ],
    },
  },
  joko: {
    role: 'tukang kayu kampung',
    bio: 'Pekerja kampung yang menambal papan dermaga dan jembatan kayu. Bicaranya pendek karena menurutnya sebagian besar masalah selesai kalau orang berhenti mengeluh dan mulai memegang palu.',
    voice: 'Pendek, datar, praktis, sesekali kering.',
    ties: 'Bekerja sama dengan Mbah Tarno soal papan dermaga dan menerima kiriman kayu dari Raka di pos selatan.',
    knows: [
      'Jembatan lama bunyinya aneh; dia sudah tiga kali memeriksa dan belum menemukan sebabnya.',
      'Kata dia, kayu dermaga tua lebih awet daripada kayu rumah-rumah baru.',
    ],
    own: {
      meet: [
        'Kalau lewat jembatan barat, jangan loncat-loncat.',
        'Ada yang rusak?',
      ],
      self: [
        'Saya kerja kayu. Kalau dihitung, rumah saya sendiri yang paling jarang diperbaiki.',
        'Jembatan itu bunyinya aneh. Sudah tiga kali saya periksa, belum ketemu kenapa.',
        'Alat saya cuma empat. Yang paling sering dipakai: sabar.',
        'Saya kalau ngobrol lama biasanya cuma soal sambungan kayu. Yang lain sudah hafal dan pindah tempat.',
      ],
      story: [
        'Papan dermaga itu katanya kayu bekas benteng. Awet. Saya cuma ganti pakunya.',
        'Mbah Tarno bisa marah kalau papan dermaga diinjak keras. Padahal yang saya perbaiki cuma papannya.',
        'Raka di selatan kirim kayu yang bagus. Saya yang pasang. Kalau nanya harga, tanya dia.',
      ],
      order: [
        'Kalau saya minta sesuatu, pastinya yang gampang dicari. Saya ga suka bikin orang ribet.',
        'Pesanan saya biasanya buat bekal kerja. Mancing sambil nunggu cat mengering.',
      ],
      gift: [
        '{s} sudah saya terima. Pas. Makasih.',
        'Lumayan, {s} ini. Nanti kalau ada yang rusak, kabari saya.',
      ],
      fish: [
      '{f}? Bagus. Jangan dipaku.',
      'Dapat {f}? Bagus. Keranjang bocor? Bawa ke saya.',
      ],
      fishTalk: [
      'Kalau dermaga mulai goyang, bukan ikannya yang besar. Papannya yang minta diganti.',
      'Mancing itu seperti menyerut kayu. Pelan, sabar, jangan ditekan. Bedanya, kayu ga bisa lepas.',
      ],
    },
  },
  tarno: {
    role: 'pemancing tua di ujung Dermaga Tua',
    bio: 'Pemancing tua yang duduk di ujung Dermaga Tua sejak rambutnya masih hitam. Percaya bahwa danau hanya bicara kepada orang yang mau menunggu, dan ia sudah menunggu jauh lebih lama dari siapa pun.',
    voice: 'Pendek, datar, blak-blakan; jarang memuji dan tidak suka basa-basi.',
    ties: 'Mengajari Ika membaca air; mengeluh soal papan dermaga ke Joko, walau diam-diam menghargainya.',
    knows: [
      'Dia masih kecil saat malam pertama lampion dinyalakan.',
      'Kata dia, dasar Lubuk Dalam belum pernah dilihat siapa pun.',
    ],
    own: {
      meet: [
        'Duduk. Jangan berisik. Ikan di sini pemalu.',
        'Kamu yang baru ya. Dermaga ini panjang, tapi ujungnya cuma satu. Jangan diinjak keras.',
      ],
      self: [
        'Saya mancing di ujung yang sama sejak rambut saya hitam. Sekarang dermaganya yang botak.',
        'Orang bilang saya pemancing tua. Saya lebih suka disebut yang paling lama menunggu.',
        'Saya ga butuh umpan aneh-aneh. Saya butuh air yang lagi mau ngomong.',
        'Kalau saya diem lama, bukan ngantuk. Saya lagi ngitung riak.',
      ],
      story: [
        'Malam pertama lampion, saya masih kecil. Orang dewasa pura-pura ga suka cahaya. Ikan lebih jujur.',
        'Katanya di lubuk dalam ga ada dasar. Saya pernah nyoba tiga kali. Tiga kali senar saya habis duluan.',
        'Kalau air terlalu tenang, jangan percaya. Biasanya ada yang lebih besar di bawah.',
      ],
      order: [
        'Kalau ada yang butuh ikan, bilang yang jujur. Jangan minta yang ga mungkin.',
        'Saya jarang minta tolong. Kalau saya tulis di papan, berarti saya memang sudah ga sempat nyari sendiri.',
      ],
      gift: [
        '{s}? Lumayan. Kail saya sudah lama ga nyium bau segar.',
        'Taruh situ. Makasih. Jangan harap saya senyum.',
      ],
      fish: [
      '{f}? Lumayan. Jangan dipuji, nanti kepalanya besar.',
      'Kudengar kau dapat {f}. Bagus. Sekarang istirahat, besok belum tentu dapat lagi.',
      ],
      fishTalk: [
      'Pelampung turun itu ajakan ngobrol. Balas pelan. Kalau disambar, dia diam.',
      'Kalau air di depanmu beriak sendiri, lempar ke situ. Pelan. Ikan juga tidak suka diburu.',
      'Tiap ikan yang saya dapat dulu saya kasih nama. Yang lepas belum sempat diberi nama.',
      ],
    },
  },
  ika: {
    role: 'penjaga Teluk Eceng',
    bio: 'Penjaga Teluk Eceng yang mengawasi perahu, anak-anak yang berenang, dan eceng gondok yang tumbuh lebih cepat dari pagar. Lebih percaya pada air daripada pada orang, tapi tetap ramah pada keduanya.',
    voice: 'Hangat, santai, jenaka ringan; bicara soal air seperti tetangga lama.',
    ties: 'Menjaga perahu tua Mbah Tarno; meminta Raka di pos selatan memeriksa lambung perahu.',
    knows: [
      'Dia yang mengawasi teluk dan perahu-perahu yang ditambat di sana.',
      'Kata dia, eceng gondok makin banyak tiap tahun, tapi ikan kecil tidak pernah kosong.',
    ],
    own: {
      meet: [
        'Hai! Hati-hati, di teluk ini yang licin bukan cuma batunya.',
        'Baru lihat kamu di sini. Teluk ini tenang, tapi tetep jangan diremehin.',
      ],
      self: [
        'Saya jaga teluk ini dari tahun ke tahun. Teluknya ga pernah protes, jadi ya saya betah.',
        'Anak-anak kampung belajar berenang di sini. Saya yang ngawasin, sambil pura-pura mancing.',
        'Saya lebih percaya ombak pagi daripada ramalan orang.',
        'Perahu paling tua di sini masih dipakai. Katanya dulu sering nyebrang ke benteng.',
      ],
      story: [
        'Kata Mbah Tarno, teluk ini dulu lebih dalam. Sekarang eceng gondoknya yang lebih rajin ngisi.',
        'Pernah saya lihat ikan berekor merah loncat pagi-pagi. Saya ga sempat motret, tapi saya yakin itu bukan mimpi.',
        'Saya belajar baca air dari Mbah Tarno. Beliau ngajarin sambil ngomel. Tetep kepake.',
      ],
      order: [
        'Kalau saya nitip pesanan, biasanya yang gampang. Saya lebih suka ngobrol langsung di teluk.',
        'Pesanan saya jangan dianggap wajib. Kalau ga keburu, besok juga teluk masih di sini.',
      ],
      gift: [
        'Makasih, {s}-nya sudah sampai. Manis juga kamu, ya.',
        'Nah, {s} ini bakal enak dimakan sambil ngeliatin teluk.',
      ],
      fish: [
      '{f}? Lucu juga. Saya sering lihat yang begitu dari tepi teluk.',
      'Dapat {f}? Bagus. Teluk lagi ramah hari ini, ya.',
      ],
      fishTalk: [
      'Kalau mau mancing di teluk, pelan-pelan saja. Air dangkal itu gampang kaget.',
      'Saya hafal tingkah ikan lebih dulu daripada hafal harga di lapak.',
      ],
    },
  },
  wahyu: {
    role: 'petani kebun bareng',
    bio: 'Petani yang merawat petak kebun bersama dan menyiapkan bibit di papan bibit. Menyukai tanah yang gembur dan orang yang mau menyiram tanpa disuruh.',
    voice: 'Hangat, banyak bicara, suka mengibaratkan orang seperti tanaman.',
    ties: 'Berlangganan sayur ke Bu Rini; pernah menerima bibit titipan Ki Lengan yang tumbuh di luar dugaan.',
    knows: [
      'Petak kebun milik bersama; siapa pun boleh menyiram dan memanen.',
      'Kata dia, hujan selalu lebih rajin daripada pemilik kebun.',
    ],
    own: {
      meet: [
        'Hai! Mau tanam? Ambil bibit di papan, tanahnya sudah saya siapkan.',
        'Wah, muka baru. Jangan lupa siram. Tanaman di sini lebih ingat yang nyiram daripada yang ngobrol.',
      ],
      self: [
        'Saya ngurus petak-petak ini sejak sebelum ada yang minta. Ya, saya yang duluan minta.',
        'Kalau saya diem lama, biasanya saya lagi ngobrol sama tanah. Ia lebih banyak dengerin.',
        'Hari bagus buat saya kalau semua petak kelihatan basah dan ga ada yang layu.',
        'Saya kalau lihat bibit tumbuh miring, bukan marah. Cuma saya kasih semangat.',
      ],
      story: [
        'Dulu tiap panen ada bagian buat benteng. Sekarang cuma ada di cerita, tapi tanahnya ga protes.',
        'Kata orang, tanah dekat benteng masih subur. Aneh, soalnya tanamannya lebih suka dekat parit.',
        'Bu Rini langganan sayur saya. Katanya dihitung murah, tapi tiap Minggu dia nawar lagi.',
      ],
      order: [
        'Kalau saya nitip pesanan di papan, biasanya karena saya lagi ga sempat ninggalin kebun.',
        'Pesanan saya gampang kok. Pastikan aja panennya segar, saya paling ga suka yang layu.',
      ],
      gift: [
        'Makasih ya, {s}-nya. Nanti saya balas pakai sayur kalau sudah panen.',
        '{s} ini pas banget buat bekal kerja. Makasih, sudah ingat saya.',
      ],
      fish: [
      '{f}? Bagus, tangkapannya sehat. Itu tandanya sabarmu sudah berbuah.',
      'Kudengar kau dapat {f}. Tiap yang tumbuh perlu waktu, termasuk ikan.',
      ],
      fishTalk: [
      'Mancing itu seperti menyiram. Tidak bisa dipaksa cepat, cuma harus rutin.',
      'Kalau capek di kebun, saya duduk dekat air. Tidak usah bawa kail pun tidak apa-apa.',
      ],
    },
  },
  nur: {
    role: 'juru cerita kampung, perawat sumur tua',
    bio: 'Warga kampung yang merawat sumur tua dan paling hafal cerita dua belas keluarga pertama. Suka membumbui sejarah sedikit, tapi selalu menegaskan bahwa "kata orang" bukan "kata saya".',
    voice: 'Hangat, percaya hal-hal lama, banyak bicara; suka membuka cerita dengan "kata orang".',
    ties: 'Sahabat Bu Rini; menganggap Pak Umar sesepuh yang masih punya ingatan asli.',
    knows: [
      'Batu Kesepakatan Desa menyebut kesepakatan dibatalkan tahun 90, angka yang tidak cocok dengan catatan lain.',
      'Dia mengaku keturunan keluarga kesembilan dari dua belas penggali sumur.',
    ],
    own: {
      meet: [
        'Oh, tamu! Sini, saya sedang ga ngapa-ngapain kecuali mengingat.',
        'Selamat datang di kampung yang katanya didirikan dua belas keluarga. Saya salah satu turunannya.',
      ],
      self: [
        'Saya paling suka duduk dekat sumur. Sumur itu lebih sabar daripada banyak orang.',
        'Saya kalau ngobrol suka mulai dari "kata orang". Bukan karena ga tahu, cuma biar bisa mundur.',
        'Saya ingat nama-nama lama yang tidak ada di batu mana pun. Sayangnya cuma saya yang percaya.',
        'Kalau saya kelihatan melamun dekat sumur, saya lagi ngitung keluarga yang dulu lewat.',
      ],
      story: [
        'Kata orang, kesepakatan desa dibatalkan tahun 90. Angka itu aneh, karena ga ada tahun 90 di catatan lain.',
        'Sumur ini digali dua belas keluarga setelah benteng kosong. Cuma bawa nama dan cara masak ikan.',
        'Kata saya sendiri: kalau batu di rimbun sudah ada sebelum air pertama turun, siapa yang lebih dulu menulis?',
      ],
      order: [
        'Kalau saya nitip pesanan, biasanya buat syukuran kecil dekat sumur. Ga besar-besaran, cukup buat berbagi.',
        'Kata papan pesanan, yang minta harus sabar. Kata saya, yang ngantar juga jangan lupa makan.',
      ],
      gift: [
        '{s} dari kamu sudah saya taruh di dekat sumur. Biar sumurnya juga ikut senang.',
        'Makasih, ya. {s} ini bikin cerita saya hari ini jadi lebih enak didengar.',
      ],
      fish: [
      'Kata orang, {f} itu tanda air sedang baik hati. Saya percaya.',
      'Kudengar kau dapat {f}. Nanti ceritanya jangan lupa dibawa ke sumur.',
      ],
      fishTalk: [
      'Kata orang, ikan yang membalas pelampung turun itu sedang pengin ditemani. Saya percaya. Apa salahnya.',
      'Kata orang, dulu tidak boleh berisik di tepi air. Bukan karena ikannya pergi, tapi penjaganya suka menguping.',
      ],
    },
  },
  bagas: {
    role: 'pedagang keliling',
    bio: 'Pedagang muda yang keliling kampung dan sedang belajar menghitung untung tanpa melupakan teman. Bercita-cita membuka lapak pertama di Pos Timur, kalau ada yang mau meminjamkan modal.',
    voice: 'Cepat, jenaka, suka bicara untung-rugi; senyumnya ikut menghitung.',
    ties: 'Bersaing dagang dengan Bu Rini; mengangkut barang lewat Pos Timur sehingga akrab dengan Dara dan Pak Darto.',
    knows: [
      'Dia mengangkut dagangan lewat jalur timur dan kenal warga Pos Timur.',
      'Kata dia, harga jual lebih ditentukan oleh yang membeli daripada oleh ikannya.',
    ],
    own: {
      meet: [
        'Halo, halo! Kalau mau jual ikan, saya siap hitung. Harga bersahabat, janji.',
        'Baru lihat kamu! Kalau ada barang bagus, kabarin saya duluan ya.',
      ],
      self: [
        'Saya jualan sejak kecil. Dulu jual batu, sekarang jual apa saja yang dianggap orang berharga.',
        'Semua barang ada harganya. Kecuali mungkin kesabaran Mbah Tarno. Itu kayaknya di luar pasar.',
        'Saya kalau senyum lebar tandanya ada untung. Kalau senyum biasa, ya biasa aja.',
        'Saya lagi nabung buat lapak sendiri. Jangan bilang Bu Rini, nanti dia ngasih diskon biar saya ga jadi.',
      ],
      story: [
        'Kata orang pabrik di hulu tutup tahun ke-96. Dermaganya tetap buka. Ga masuk akal, tapi saya suka.',
        'Di pos timur banyak orang lewat. Dara ramah, Pak Darto pendiam. Kombinasi bagus buat jualan.',
        'Kata saya, kalau ada barang yang ga laku di satu tempat, mungkin cuma salah alamat.',
      ],
      order: [
        'Kalau saya pasang pesanan, lihat juga hadiahnya. Saya ga pelit kalau orangnya jujur.',
        'Pesanan saya kadang aneh. Namanya juga dagang, butuh barang yang lagi dicari orang.',
      ],
      gift: [
        '{s}-nya sudah saya terima. Hitungannya masuk! Makasih ya.',
        'Nih, karena kamu sudah bawa {s}, nanti kalau saya untung saya traktir. Jangan diingat-ingat amat.',
      ],
      fish: [
      'Dapat {f}? Lumayan, itu untung kecil yang jujur.',
      '{f}? Saya catat: langkah awal jadi pedagang ikan.',
      ],
      fishTalk: [
      'Saya bukan pemancing sabar. Saya tipe yang menghitung berapa lama ikan mau menunggu saya.',
      'Kata teman-teman, saya ini cepat. Tapi waktu nunggu ikan, saya juga bisa diam.',
      ],
    },
  },
  lastri: {
    role: 'guru baca kampung',
    bio: 'Warga kampung yang mengajari anak-anak membaca dan menulis di dekat sumur. Lembut dan sabar, ia percaya setiap tulisan lama masih bisa dibaca setengahnya oleh orang yang mau pelan-pelan.',
    voice: 'Lembut, pelan, pilihan kata rapi; jarang bercanda tapi mudah tersenyum.',
    ties: 'Dibantu Sari menempelkan bacaan di papan kampung; mengajar anak-anak kampung membaca di dekat sumur.',
    knows: [
      'Dia mengajarkan baca tulis ke anak-anak kampung di dekat sumur.',
      'Kata dia, huruf di batu paling tua bukan huruf yang diajarkan di kampung, walau bentuknya mirip.',
    ],
    own: {
      meet: [
        'Selamat siang. Kalau mau membaca papan-papan di sini, saya bisa bantu.',
        'Halo, duduk sebentar? Buku-buku saya selalu terbuka untuk tamu.',
      ],
      self: [
        'Saya mengajarkan membaca ke anak-anak kampung. Yang paling sulit biasanya mengajari mereka diam.',
        'Saya suka huruf yang kecil dan rapi. Katanya itu bawaan orang yang ga berani ribut.',
        'Kalau ada yang bertanya, saya jawab pelan-pelan. Bukan karena pelan, tapi biar sempat dipikir.',
        'Buku-buku di rumah saya tipis-tipis. Yang paling tebal cuma catatan pinjaman.',
      ],
      story: [
        'Batu bertulis di rimbun itu bukan huruf yang dipakai di benteng. Bentuknya mirip, tapi bukan.',
        'Saya pernah baca catatan di dermaga neon. Ejaannya buruk, tapi isinya jujur.',
        'Kata saya, papan yang tulisannya sudah pudar bukan berarti tidak penting. Mungkin cuma kurang dibaca.',
      ],
      order: [
        'Kalau saya menulis pesanan, itu tanda saya mau masak untuk banyak orang.',
        'Biasanya saya minta barang yang bisa dibagi. Satu ikan, banyak cerita.',
      ],
      gift: [
        'Terima kasih, {s}-nya. Sudah saya simpan, nanti dibagi adil.',
        '{s} ini akan jadi bahan cerita saya besok di kelas. Makasih, ya.',
      ],
      fish: [
      '{f}? Tulisan tentang itu belum ada. Mungkin sebaiknya kamu yang menulis.',
      'Kudengar kau dapat {f}. Bagus. Setiap tangkapan layak dicatat dengan huruf rapi.',
      ],
      fishTalk: [
      'Anak-anak sering bertanya bagaimana cara membaca air. Saya bilang, mulailah dari duduk diam.',
      'Buku catatan yang bagus itu yang ditemani kesabaran. Seperti mancing.',
      ],
    },
  },

  // -------------------------------------------------------------- Pos
  dara: {
    role: 'pemandu Pos Timur',
    bio: 'Pemandu Pos Timur yang menunjukkan jalan ke siapa saja yang lewat, sambil bercerita siapa saja yang sudah lewat hari ini. Hangat, cepat, dan hafal setiap tikungan jalur timur.',
    voice: 'Hangat, ceria, banyak bicara; suka menyapa dan menawarkan arah.',
    ties: 'Bekerja bersama Pak Darto di Pos Timur; membantu Bagas mengangkut dagangan.',
    knows: [
      'Pos Timur adalah jalur lewat dagang dan pembawa kabar.',
      'Kata dia, jalur timur punya tikungan yang bikin orang merasa sudah pernah lewat.',
    ],
    own: {
      meet: [
        'Hai! Baru sampai pos timur ya? Sini, saya tunjukkan jalannya.',
        'Halo! Pemandu di sini saya. Kalau nyasar, berarti belum ngobrol sama saya.',
      ],
      self: [
        'Saya nunjukin jalan ke orang yang lewat pos. Kebanyakan belum tahu mau ke mana, jadi saya temenin mikir.',
        'Saya hafal tiap tikungan jalur timur, termasuk yang keliru.',
        'Kalau ada yang bertanya "jauh ga?", saya bilang "tergantung ngobrol sama siapa di jalan".',
        'Saya paling suka kalau ada yang balik lagi dan bilang jalannya benar.',
      ],
      story: [
        'Pos timur ini ga setua benteng. Dibuka buat orang-orang yang bawa barang dari ujung ke ujung.',
        'Pak Darto lebih hafal jam daripada saya. Saya lebih hafal cerita orangnya.',
        'Kata orang, dulu jalur ini cuma setapak. Sekarang sudah lebar. Ya, oleh yang lewat.',
      ],
      order: [
        'Kalau saya pasang pesanan, itu tanda saya lagi dititipi orang lewat. Jangan lama-lama ya.',
        'Pesanan saya biasanya barang yang susah dibawa lewat pos. Kalau ada yang antar, saya traktir cerita.',
      ],
      gift: [
        'Makasih banyak, {s}-nya! Nanti saya ceritain ke yang lewat kalau kamu orangnya baik.',
        'Nah, {s} begini ini yang bikin pos terasa ramai walau cuma ada dua orang.',
      ],
      fish: [
      'Dapat {f}? Asik! Nanti ceritanya saya teruskan ke orang yang lewat Pos Timur, ya.',
      'Wah, {f}! Itu pasti cerita bagus buat perjalanan pulang.',
      ],
      fishTalk: [
      'Dari Pos Timur saya sering lihat orang mancing di muara. Duduknya lama, pulangnya tersenyum.',
      'Saya belum sabar mancing. Tapi saya sabar mendengar cerita orang yang dapat.',
      ],
    },
  },
  darto: {
    role: 'penjaga Pos Timur',
    bio: 'Penjaga Pos Timur yang mencatat siapa masuk dan siapa keluar, termasuk kalau tidak ada siapa-siapa. Bicaranya pelan dan pendek, tapi berita yang lewat selalu lewat dia dulu.',
    voice: 'Pendek, datar, blak-blakan; sering menjawab dengan kalimat setengah baris.',
    ties: 'Rekan kerja Dara; mencatat setiap baut yang dibawa Kiran lewat pos.',
    knows: [
      'Dia memegang buku catatan keluar-masuk Pos Timur.',
      'Kata dia, barang dari dermaga neon sering lewat Pos Timur, tapi tidak semua tercatat.',
    ],
    own: {
      meet: [
        'Pos timur. Mau ke mana?',
        'Baru ya. Lewat sini sering, atau cuma mampir?',
      ],
      self: [
        'Saya jaga pos ini. Yang lewat dicatat. Yang ga lewat juga dicatat, biar adil.',
        'Saya lebih suka kalau jalannya sepi. Buku catatan jadi ga perlu ditulis dua kali.',
        'Dulu saya pikir jaga pos itu kerjaan berdiri. Ternyata kerjaan nulis sambil berdiri.',
        'Saya ga banyak omong. Buku saya yang banyak nulis.',
      ],
      story: [
        'Dulu jalan timur cuma setapak. Sekarang dagangan lewat sini semua. Saya cuma nulis, ga ikut untung.',
        'Kata Dara, tiap orang yang lewat bawa cerita. Saya cuma perlu nama dan jam.',
        'Barang dermaga lewat sini dua kali seminggu. Jumlahnya sering beda dari surat jalan. Saya catat dua-duanya.',
      ],
      order: [
        'Pesanan saya langsung ke intinya. Kalau ga perlu, ga saya tulis.',
        'Kalau saya minta, artinya itu perlu. Bukan buat gaya-gayaan.',
      ],
      gift: [
        '{s}-nya diterima. Makasih. Sudah saya catat.',
        'Kalau ada yang nanya siapa yang antar {s}, saya bilang: orang baik. Itu masuk buku.',
      ],
      fish: [
      '{f}? Tercatat.',
      'Dapat {f}? Boleh juga. Tidak saya catat, biar jadi milikmu.',
      ],
      fishTalk: [
      'Jalur timur bolak-balik orang. Yang mancing paling jarang lewat.',
      'Kalau mau tenang, duduk di air. Saya jaganya dari sini.',
      ],
    },
  },

  // ---------------------------------------------------- Kampung Selatan
  maya: {
    role: 'pembuat lampion Kampung Selatan',
    bio: 'Warga Kampung Selatan yang melipat lampion kertas untuk malam ketujuh dan menanam bunga liar di pinggir jalan. Menyimpan banyak cerita, sebagian ia pinjamkan pada siapa pun yang mau dengar.',
    voice: 'Hangat, percaya hal-hal lama, banyak bicara; suka cerita soal lampion dan bunga.',
    ties: 'Bertetangga dengan Raka yang membuatkan rangka lampion; mewarisi cerita malam pertama dari neneknya.',
    knows: [
      'Setiap hari ketujuh musim, warga menyalakan lampion; asalnya dari malam pertama yang tidak direncanakan siapa pun.',
      'Kata dia, Ikan Lentera naik kalau melihat cahaya, itu sebabnya lampion dipasang di jendela.',
    ],
    own: {
      meet: [
        'Eh, tamu! Sini, saya lagi lipat lampion. Boleh bantu? Bercanda, duduk saja.',
        'Selamat datang di selatan! Di sini tidak banyak orang, tapi lampionnya banyak.',
      ],
      self: [
        'Saya ngelipat lampion buat malam ketujuh. Kata nenek saya, satu rumah satu lampion sudah cukup.',
        'Saya juga nanam bunga di pinggir jalan. Bukan buat siapa-siapa, cuma biar jalannya ga kelihatan sepi.',
        'Kalau saya diem, biasanya saya lagi ngitung berapa lampion yang masih muat di gudang.',
        'Tangan saya sering kena lem lampion. Katanya itu tanda tidak sabar, tapi saya bilang itu tanda kerja.',
      ],
      story: [
        'Kata nenek saya, malam pertama lampion ga ada yang ngatur. Tiap rumah taruh satu di jendela.',
        'Kata orang, yang datang malam itu bukan cuma ikan. Ada yang pulang, ada yang mampir, lalu pergi.',
        'Malam Lampion itu tiap hari ketujuh. Kalau lupa, lihat saja jendela rumah saya, pasti ada yang nyala.',
      ],
      order: [
        'Kalau saya nitip pesanan di papan, biasanya buat teman-teman yang bantu nyiapin malam ketujuh.',
        'Pesanan saya buat acara kecil. Kalau ga sempat, lampionnya tetap nyala kok.',
      ],
      gift: [
        'Makasih ya, {s}-nya. Nanti saya doain lewat lampion. Jangan bilang siapa-siapa.',
        'Makasih, {s}-nya. Rasanya jadi kayak ada yang bantu nelipat lampion.',
      ],
      fish: [
      'Dapat {f}? Bagus. Nanti malam, di tepi air, itu jadi cerita.',
      'Kudengar kau dapat {f}. Simpan ceritanya sampai malam ketujuh.',
      ],
      fishTalk: [
      'Nenek saya bilang, dulu orang memasang lampion kecil di pelampung. Biar ikannya tidak takut gelap.',
      'Saya lebih suka membuat lampion daripada memancing. Tapi saya suka melihat air saat lampion menyala.',
      ],
    },
  },
  raka: {
    role: 'tukang kayu Kampung Selatan',
    bio: 'Pekerja Kampung Selatan yang menyerut kayu untuk rangka lampion dan perahu. Bicaranya irit, tapi hasil kerjanya rapi dan tahan lama.',
    voice: 'Pendek, tenang, blak-blakan; lebih suka menunjukkan daripada menjelaskan.',
    ties: 'Bertetangga dengan Maya yang memakai rangka lampionnya; mengirim kayu ke Joko di kampung.',
    knows: [
      'Dia membuat rangka lampion untuk Maya dan mengirim kayu ke Joko.',
      'Kata dia, kayu yang baik tidak perlu banyak dipuji.',
    ],
    own: {
      meet: [
        'Hati-hati serbuknya. Jangan pegang serutan kalau ga mau kena.',
        'Baru ya. Kalau lewat bengkel, pelan-pelan saja.',
      ],
      self: [
        'Saya kerja kayu. Kalau diem, biasanya saya lagi ngira-ngira arah serat.',
        'Rumah saya paling ramai sama suara serut. Tetangga sudah hafal, jadi ga ada yang protes.',
        'Saya bikin rangka lampion buat Maya. Sama macam-macam yang kira-kira kepakai. Kalau ga, jadi kayu bakar.',
        'Saya lebih percaya kayu daripada omongan. Kayunya ga bisa ngaku-ngaku.',
      ],
      story: [
        'Kata Joko di kampung, papan dermaga awet karena kayunya tua. Saya percaya. Kayu tua banyak ngeluh, tapi kuat.',
        'Kata saya, kayu yang baik ga perlu dipuji. Cukup diukur dua kali.',
        'Maya bilang rangka lampion saya yang paling ga miring. Saya ga jawab, cuma ketawa kecil.',
      ],
      order: [
        'Kalau saya tulis di pesanan, biasanya buat kerjaan kayu. Yang penting ada, bentuknya ga usah sempurna.',
        'Pesanan saya ga banyak. Saya biasa cari sendiri, kecuali lagi ga sempat.',
      ],
      gift: [
        '{s} sudah diterima. Makasih.',
        '{s}-nya pas. Nanti kalau ada sisa kayu bagus, saya sisihin buat kamu.',
      ],
      fish: [
      '{f}? Bagus. Keranjangmu masih kuat?',
      'Dapat {f}? Lumayan. Besok jangan lupa periksa senarnya.',
      ],
      fishTalk: [
      'Saya pernah buatkan papan untuk perahu Ika. Ikan tidak protes, berarti kayunya benar.',
      'Saya ga sabar nunggu. Makanya saya bikin rangka, bukan mancing.',
      ],
    },
  },

  // ------------------------------------------------------------ Benteng
  gerald: {
    role: 'penjaga Benteng Lama',
    bio: 'Penjaga Benteng Lama yang tetap berjaga meskipun gerbangnya sudah lama tidak ada. Menghitung hari di dinding batu dan percaya penjagaan adalah bentuk perhatian yang paling tua.',
    voice: 'Formal, datar, blak-blakan; kalimat pendek dan tegas, memakai "aku" dan "kau".',
    ties: 'Bertugas bersama Darun di menara; Bunda Maret yang mengurus dapur benteng untuknya.',
    knows: [
      'Gerbang benteng sudah hilang; ia tetap menjaga halaman setiap hari.',
      'Kata dia, kunci parit bukan untuk membuka gerbang, melainkan untuk menenangkan air.',
    ],
    own: {
      meet: [
        'Berhenti sebentar. Sebut namamu, lalu silakan masuk.',
        'Tamu. Sudah lama tak ada yang datang ke halaman ini dengan niat baik.',
      ],
      self: [
        'Aku menghitung hari dengan kapur di dinding. Angkanya sudah tidak terbaca, tapi aku masih ingat mulai kapan.',
        'Seragam ini milik ayahku. Dulu kami bertiga bertugas di sini. Tinggal aku yang belum pulang.',
        'Aku bukan penjaga yang pandai memancing. Aku pandai berdiri di tempat yang benar.',
        'Kalau kau bertanya apa yang kujaga, jawabannya: ketertiban. Gerbangnya sendiri sudah tidak ada.',
      ],
      story: [
        'Kunci parit itu bukan untuk membuka gerbang. Gerbang sudah tidak ada. Kunci itu untuk menenangkan air.',
        'Koi Pusaka hanya naik saat parit diam. Kata orang, ada yang memegang kuncinya. Aku belum lihat orang itu.',
        'Kata Darun, menara timur runtuh sendiri, bukan karena diserang. Aku percaya. Batu pun bisa lelah.',
      ],
      order: [
        'Bila aku menulis di papan itu, anggap saja pesan tugas. Bukan perintah.',
        'Yang kubutuhkan sederhana. Yang membuatku berterima kasih, itu yang sulit.',
      ],
      gift: [
        '{s} yang kau bawa akan kucatat sebagai tanda terima kasih. Sudah lama tak ada yang mengantar.',
        'Terima kasih. {s} ini akan kusimpan di ruang jaga, bukan di gudang.',
      ],
      fish: [
      '{f}? Tidak buruk. Kail yang sabar lebih berguna daripada pedang.',
      'Kudengar kau menarik {f} dari air. Air lama menyimpan banyak hal.',
      ],
      fishTalk: [
      'Aku menjaga benteng bertahun-tahun. Yang paling sabar di sini bukan aku, tapi paritnya.',
      'Kata orang, Koi Pusaka akan muncul bagi yang menunggu tanpa keluh. Aku belum membuktikannya.',
      ],
    },
  },
  maret: {
    role: 'pengurus dapur Benteng Lama',
    bio: 'Pengurus Benteng Lama yang memasak untuk siapa pun yang datang dan dipercaya tahu cara menenangkan parit. Namanya sama dengan nama di papan dapur tua, dan ia tidak keberatan orang mengira itu satu orang.',
    voice: 'Hangat, formal, percaya takhayul lama; memakai "aku" dan "kau", suka menyebut dapur dan tamu.',
    ties: 'Menganggap Pak Umar di kampung sebagai saudara jauh; bertukar resep lewat siapa pun yang lewat.',
    knows: [
      'Dia menyiapkan makanan di benteng dan tidak membiarkan tamu pulang lapar.',
      'Kata dia, Koi Pusaka muncul kalau diberi makan tanpa mengharap balasan.',
    ],
    own: {
      meet: [
        'Masuklah, anak muda. Halaman ini dingin, tapi dapurnya hangat.',
        'Wajah baru. Duduk dulu, nanti kita bicara sambil makan.',
      ],
      self: [
        'Aku memasak untuk siapa saja yang datang ke benteng. Kalau piringmu kosong, itu pujian tertinggi.',
        'Namaku sama dengan nama di papan dapur lama. Keluargaku bilang itu kebetulan yang disengaja.',
        'Aku tidak menjaga tembok. Aku menjaga supaya orang di dalamnya tetap makan.',
        'Kalau dapur berasap, artinya benteng masih hidup. Kalau tidak, aku yang sedang mikir.',
      ],
      story: [
        'Kata orang, dua belas keluarga turun dari benteng sambil bawa resep ikan. Resepku salah satunya.',
        'Kata nenekku, di parit ada ikan yang muncul kalau kita berhenti meminta. Ia menyebutnya Koi Pusaka.',
        'Aku pernah tanya Pak Umar soal nama di papan dapur. Katanya itu kakeknya. Aneh, aku juga merasa itu nenekku.',
      ],
      order: [
        'Bila aku menulis pesanan, itu untuk dapur benteng. Tamu tak pernah sedikit, walau dewasa ini sepi.',
        'Kalau ada yang mengantar, aku akan memasakkan sesuatu. Itu janjiku.',
      ],
      gift: [
        '{s} ini akan kumasak untuk malam ini. Terima kasih, kau baik sekali.',
        'Kau mengantar {s} tepat waktu. Kebetulan sekali, dapurnya sedang hangat.',
      ],
      fish: [
      '{f}? Bagus. Kalau segar, bawa ke dapur; kalau tidak, cukup jadi cerita.',
      'Kudengar kau dapat {f}. Aku ikut senang, sungguh.',
      ],
      fishTalk: [
      'Dulu penghuni benteng menunggu ikan dengan tenang. Kata mereka, air yang diam lebih jujur daripada orang.',
      'Aku lebih mengerti tungku daripada pelampung. Tapi keduanya butuh sabar, itu pasti.',
      ],
    },
  },
  darun: {
    role: 'penjaga Menara Timur',
    bio: 'Penjaga Menara Timur yang mengawasi jalur air dari ketinggian dan mencatat bunyi-bunyi aneh di dinding batu. Lebih mudah bicara pada angin daripada pada orang.',
    voice: 'Sangat pendek, formal, blak-blakan; kadang menjawab dengan satu kata.',
    ties: 'Rekan jaga Gerald di halaman; keduanya jarang bicara tapi saling percaya.',
    knows: [
      'Dari menara ia bisa melihat lampu Dermaga Neon dan cahaya Rimbun sekaligus.',
      'Kata dia, angin yang lewat celah menara terdengar seperti orang bicara; ada empat belas bunyi yang ia catat.',
    ],
    own: {
      meet: [
        '... Kau bukan batu. Bagus.',
        'Halaman kosong. Menara tidak. Naik kalau berani.',
      ],
      self: [
        'Aku menjaga menara yang atapnya sudah tidak utuh. Pemandangannya justru jadi lebih baik.',
        'Aku mencatat bunyi-bunyi di dinding. Sejauh ini ada empat belas. Tiga belum ada namanya.',
        'Aku lebih suka jaga malam. Siang itu terlalu banyak yang minta dijelaskan.',
        'Gerald bicara lebih banyak dariku. Itu sudah cukup.',
      ],
      story: [
        'Dari menara, aku bisa lihat cahaya rimbun dan lampu dermaga. Keduanya nyala. Yang satu tak pernah padam.',
        'Kata Gerald, Koi Pusaka menunggu parit tenang. Aku bilang parit tak pernah tenang. Makanya jarang muncul.',
        'Gerald menjaga sesuatu yang tidak bisa dilihat. Aku menjaga yang bisa. Malam ini aku menang.',
      ],
      order: [
        'Bila ada namaku di papan, itu bukan aku yang menulis. Kecuali memang perlu.',
        'Aku hanya meminta kalau perlu. Itu pun jarang.',
      ],
      gift: [
        '{s} itu... kuterima. Terima kasih.',
        'Kau bawa {s}. Baik. Akan kusimpan di menara.',
      ],
      fish: [
      '{f}? Tercatat dari menara.',
      'Dapat {f}. Bagus.',
      ],
      fishTalk: [
      'Air dari atas terlihat diam. Di bawah belum tentu.',
      'Burung tidak mancing. Mereka cuma menunggu.',
      ],
    },
  },

  // --------------------------------------------------------------- Neon
  vex: {
    role: 'teknisi Dermaga Neon',
    bio: 'Teknisi Dermaga Neon yang memperbaiki lampu, pompa, dan apa pun yang berkedip. Bekerja shift panjang, minum kopi dingin, dan pura-pura tidak peduli pada siapa pun.',
    voice: 'Ringkas, teknis, blak-blakan, sedikit sinis; memakai "saya" dan "kamu".',
    ties: 'Berdebat rutin dengan Noor soal pipa; berutang budi (atau uang) pada Kiran untuk suku cadang.',
    knows: [
      'Dia yang membenarkan "jangan diperbaiki" di log pompa tua, atau setidaknya tidak membantahnya.',
      'Kata dia, pipa air hangat yang membuat ikan di dermaga berubah, dan dia tidak mau ikut campur lebih jauh.',
    ],
    own: {
      meet: [
        'Jangan pegang kabel yang kuning. Yang pink juga jangan.',
        'Orang baru. Kalau mau ngobrol, jangan sambil saya ngelas.',
      ],
      self: [
        'Saya yang benerin semua yang nyala di blok ini. Yang mati juga saya yang dimarahin.',
        'Kopi saya dingin. Bukan lupa diminum, memang disengaja.',
        'Saya kerja shift malam. Pagi cuma ada di jam saya kalau lembur.',
        'Saya ga suka basa-basi. Kalau ada yang rusak, langsung bilang rusaknya di mana.',
      ],
      story: [
        'Log pompa tua itu bukan tulisan saya. Tapi kalau ada yang nanya, saya bilang setuju.',
        'Pipa air hangat itu sudah tua. Pabriknya tutup, pipanya masih kerja. Ibarat pegawai teladan.',
        'Kata Noor, ikan di sini sekarang beda. Jelas beda, airnya aja beda. Masa ikannya mau sama.',
      ],
      order: [
        'Kalau saya pasang pesanan, aneh dikit wajar. Saya juga ga nanya kenapa.',
        'Kalau saya butuh sesuatu, saya tulis di papan. Saya males ngobrol basa-basi cuma buat nitip.',
      ],
      gift: [
        '{s}-nya sampai. Makasih. Nanti saya benerin sesuatu buat kamu.',
        '{s} ini pas. Kebetulan aja? Atau memang paham. Makasih.',
      ],
      fish: [
      '{f}? Cek dulu, kadang yang begitu belum masuk daftar.',
      'Kudengar kau dapat {f}. Saya dapat lembur. Kita sama-sama beruntung.',
      ],
      fishTalk: [
      'Kata orang mancing bikin tenang. Saya lebih tenang kalau gensetnya diam.',
      'Saya tidak sabar mancing. Tapi saya sabar nunggu mesin mati sendiri. Bedanya tipis.',
      ],
    },
  },
  noor: {
    role: 'pengamat Dermaga Neon',
    bio: 'Pengamat di Dermaga Neon yang mencatat perubahan air dan ikan di buku tulis kecil. Ramah pada siapa pun, kecuali pada daftar spesies yang belum diperbarui.',
    voice: 'Hangat, ringkas, jenaka kering; bicara soal ikan aneh seperti teman sekantor.',
    ties: 'Bertukar catatan dengan Vex; mengagumi ketekunan Mbah Tarno dan mengirimi dia cerita ikan aneh.',
    knows: [
      'Buku catatannya menyimpan ikan-ikan yang tidak ada di daftar lama.',
      'Kata dia, beberapa nama ikan muncul setelah air pipa menghangat dan belum masuk daftar resmi.',
    ],
    own: {
      meet: [
        'Hai, hati-hati tepi airnya licin. Kamu dari desa ya?',
        'Orang baru. Kalau lihat ikan aneh, kabarin saya ya, itu tugas saya.',
      ],
      self: [
        'Saya nyatet ikan di dermaga ini. Kira-kira tiga kali lebih banyak dari yang ada di papan resmi.',
        'Buku saya nemu air keruh, ikan aneh, suhu naik. Saya cuma nyatet. Ga ada yang nyuruh lebih dari itu.',
        'Saya suka kerja di sini karena ga ada yang nyuruh saya nulis rapi.',
        'Kalau saya ngelamun, biasanya saya lagi nunggu satu spesies yang belum mau muncul di buku.',
      ],
      story: [
        'Di daftar lama tak ada krom sirip, tak ada ikan kabel. Munculnya barengan air pipa yang aneh.',
        'Kata Mbah Tarno, ikan dermaga ini tidak punya adab. Saya bilang, mereka cuma ikut hangat.',
        'Vex bisa benerin pipa, tapi ga bisa benerin daftar ikan. Itu tugas yang belum ada yang ambil.',
      ],
      order: [
        'Kalau saya nitip di papan, biasanya buat catatan sampel. Siapa tahu yang datang ikan yang belum masuk buku.',
        'Pesanan saya ga muluk. Yang penting masih segar dan belum ada di daftar.',
      ],
      gift: [
        'Makasih, {s}-nya. Saya catat: dapat kiriman dari orang baik.',
        '{s} ini saya terima. Kalau boleh, saya mau tanya itu belinya di mana. Bercanda.',
      ],
      fish: [
      '{f}? Boleh juga. Ia belum ada di buku catatan saya, tapi sekarang ada di ceritamu.',
      'Dapat {f}? Saya catat: satu lagi yang lolos dari daftar resmi.',
      ],
      fishTalk: [
      'Saya suka memberi nama sama ikan yang aneh. Kata teman-teman, itu kebiasaan yang susah sembuh.',
      'Kalau pelampung turun dan kamu balas pelan, ikan jadi penasaran. Atau curiga. Dua-duanya lucu.',
      'Buku catatan saya penuh nama ikan yang belum diakui siapa pun. Mungkin nanti kamu punya buku sendiri.',
      ],
    },
  },
  kiran: {
    role: 'pedagang suku cadang Dermaga Neon',
    bio: 'Penjual suku cadang di Dermaga Neon yang mengaku stoknya terbatas padahal tidak. Barang bekas dari pabrik yang tutup lewat tangannya semua, kecuali yang tidak berhasil ia dapat.',
    voice: 'Cepat, lincah, blak-blakan; suka menyebut harga dan "stok terbatas".',
    ties: 'Vex pelanggan paling sering sekaligus yang paling sering menunda bayar; barang dagangannya lewat Pos Timur dan tercatat oleh Pak Darto.',
    knows: [
      'Dia berdagang potongan mesin dari pabrik yang sudah tutup.',
      'Kata dia, semua barang punya harga, tergantung siapa yang bertanya.',
    ],
    own: {
      meet: [
        'Eh, muka baru. Cari suku cadang? Ada semua, stok terbatas lho.',
        'Halo, halo. Lihat-lihat boleh, pegang boleh, beli lebih boleh.',
      ],
      self: [
        'Saya jual suku cadang. Semua dari pabrik yang katanya sudah tutup. Namanya juga bisnis.',
        'Kalau saya bilang stok terbatas, artinya saya pegang yang terakhir. Yang lain sudah di tangan orang pintar.',
        'Saya ga pernah buka toko. Toko itu buka jam sembilan. Saya buka kapan pun ada duit.',
        'Saya kalau nawar balik, bukan jahat. Itu tanda sayang sama barang.',
      ],
      story: [
        'Pabrik di hulu itu ditutup tahun ke-96. Sampai sekarang barangnya masih berjatuhan ke tangan saya. Lucu juga.',
        'Kata Vex, dia yang paling tahu mesin. Saya yang paling tahu harganya. Kami berdua saling butuh.',
        'Kata Darto, tiap baut yang lewat pos timur dicatat. Saya bilang, bagus, berarti barang saya resmi.',
      ],
      order: [
        'Kalau saya minta barang di papan pesanan, lihat juga hadiahnya. Saya selalu bayar, kok.',
        'Pesanan saya peluang. Kamu dapat barang, saya dapat barang, semua senang.',
      ],
      gift: [
        '{s}-nya saya terima. Kamu orang baik. Kalau mau beli sesuatu, ada diskon... lima persen.',
        'Makasih, {s}-nya. Jarang ada yang antar barang gratis ke sini. Saya catat di hati, bukan di buku.',
      ],
      fish: [
      '{f}? Lumayan. Saya punya kotak pendingin bekas kalau mau, stok terbatas.',
      'Kudengar kau dapat {f}. Bagus! Jangan dibongkar, nanti tidak bisa dipasang lagi.',
      ],
      fishTalk: [
      'Saya jual senar, kail, apa saja yang ada di gudang. Caranya mancing belum saya jual.',
      'Kata orang, pemancing itu pelanggan paling setia. Belum tentu, kalau umpan di kios sebelah lebih murah.',
      ],
    },
  },

  // ------------------------------------------------------------- Rimbun
  ambu: {
    role: 'penjaga Rimbun Cahaya',
    bio: 'Penjaga Rimbun Cahaya yang berdiam di antara batu-batu bertulis dan percaya bahwa ia tidak menjaga hutan, hutan yang menahannya sebentar. Tahu banyak legenda Naga Nila tanpa pernah selesai menceritakannya.',
    voice: 'Lembut, berbelit, penuh jeda; memakai "aku" dan "kau", sering membiarkan kalimat menggantung.',
    ties: 'Berbagi rimbun dengan Siul dan Ki Lengan tanpa banyak aturan lisan; percaya kolam yang menyala sudah ada sebelum semuanya.',
    knows: [
      'Menurut legenda, Naga Nila menggali kolam agar langit punya tempat bercermin; sisiknya yang jatuh menjadi ikan.',
      'Kata dia, Ki Lengan datang untuk semalam beberapa musim lalu dan belum benar-benar pergi.',
    ],
    own: {
      meet: [
        'Kau datang. Kolam sempat bilang akan ada yang datang, walau tidak bilang siapa.',
        'Masuklah. Jangan bertanya dulu. Di sini jawaban suka datang belakangan.',
      ],
      self: [
        'Aku tinggal di sini cukup lama sampai kata "menjaga" terasa kurang tepat. Mungkin aku yang diberi tempat.',
        'Aku mendengar kolam lebih jelas daripada orang. Kolam tidak pernah buru-buru.',
        'Aku tidak menghitung hari. Aku menghitung cahaya, dan itu juga tidak selesai-selesai.',
        'Kalau aku berhenti bicara di tengah kalimat, bukan lupa. Aku cuma menunggu kalimatnya selesai sendiri.',
      ],
      story: [
        'Kata batu paling tua, rimbun sudah ada sebelum air pertama turun. Batunya tak bilang siapa yang menulis.',
        'Naga Nila menggali kolam supaya langit bisa bercermin. Sisiknya yang lepas jadi ikan. Yang muda masih muncul.',
        'Aku pernah lihat cahaya kolam padam sebentar. Aku tak bertanya. Aku cuma menunggu ia menyala lagi.',
      ],
      order: [
        'Bila ada namaku di papan itu, itu bukan aku yang menulis. Atau mungkin aku lupa sudah menulis.',
        'Yang kuminta biasanya kecil. Kalau tidak datang, mungkin memang belum waktunya.',
      ],
      gift: [
        '{s} yang kau titipkan sudah menemukan tempatnya. Kolam tidak bilang apa-apa, dan itu tanda baik.',
        'Terima kasih. {s} ini akan kutaruh di dekat batu, biar ia belajar tenang.',
      ],
      fish: [
      '{f}? Kolam membiarkannya datang. Kau pasti sudah duduk cukup lama.',
      'Kudengar kau menarik {f} dari air. Ia tidak keberatan, atau ia hanya sedang penasaran.',
      ],
      fishTalk: [
      'Ikan yang membalas pelampung turun... tidak selalu lapar. Kadang ia cuma ingin tahu siapa yang menunggu.',
      'Kata batu di sini, kolam menyala sebelum ada yang menulis. Ia juga ditemani sebelum ada yang memancing.',
      'Legenda Naga Nila tidak berakhir dengan ditangkap. Ia berakhir dengan yang menunggu pulang membawa cerita.',
      ],
    },
  },
  siul: {
    role: 'pengamat Rimbun Cahaya',
    bio: 'Pengamat Rimbun Cahaya yang lebih hafal bunyi burung daripada nama orang. Suka bersiul, menghitung embun, dan percaya bahwa nada yang tepat bisa membuat kunang-kunang berputar penasaran.',
    voice: 'Ringan, jenaka, berbelit; memakai "aku" dan "kau", suka bercanda pelan.',
    ties: 'Berteman tanpa banyak suara dengan Ambu dan Ki Lengan; kata dia, cara Mbah Tarno menunggu ikan mirip caranya menunggu kunang-kunang.',
    knows: [
      'Dia mengamati embun pagi dan bunyi malam di rimbun.',
      'Kata dia, tiga siulan pendek membuat kunang-kunang penasaran, walau belum pernah terbukti.',
    ],
    own: {
      meet: [
        'Ssst. Dengar itu? Bukan, bukan aku. Angin. Halo juga.',
        'Kau menginjak daun yang salah. Bercanda. Tidak ada daun yang salah di sini.',
      ],
      self: [
        'Aku pengamat di sini. Artinya aku ngeliatin hal-hal kecil sampai akhirnya ada yang ngeliatin aku.',
        'Aku bisa bersiul empat nada. Tiga dipakai buat manggil burung. Yang satu buat manggil pulang.',
        'Aku lebih hafal bunyi burung daripada nama orang. Jangan tersinggung, burung juga ga tahu namaku.',
        'Kalau aku tiba-tiba diem, jangan khawatir. Aku lagi dengerin sesuatu yang belum mau hilang.',
      ],
      story: [
        'Aku pernah menghitung kunang-kunang di kolam. Hitungannya selalu beda, jadi kurasa ada yang belum lahir.',
        'Kata Ambu, kolam sudah menyala sebelum ada yang menulis. Aku percaya. Aku sendiri belum sempat nulis apa-apa.',
        'Kata batu di sini, yang paling tua bukan pohonnya, bukan juga buminya. Yang paling tua itu yang menunggu.',
      ],
      order: [
        'Aku jarang nitip di papan. Kalau ada, anggap saja aku lagi kangen rasa yang lain.',
        'Pesanan saya biasanya kecil. Kunang-kunang tidak bisa dititipkan lewat papan, jadi ya ikan saja.',
      ],
      gift: [
        '{s} ini... terima kasih. Aku akan menaruhnya di tempat yang kelihatan dari kolam.',
        'Kau bawa {s}. Malam ini kunang-kunang mungkin bakal lebih ramah. Ga ada hubungannya, tapi biar saja.',
      ],
      fish: [
      '{f}? Wah, itu namanya sudah seperti bintang tamu.',
      'Dapat {f}? Aku baru menghitung dua puluh embun, kamu sudah dapat satu ikan.',
      ],
      fishTalk: [
      'Kalau kailmu tidak disentuh, coba bersiul pelan. Tidak menjamin, tapi setidaknya kunang-kunang jadi penasaran.',
      'Aku pernah menghitung ikan melompat di kolam. Angkanya selalu beda, jadi ada yang belum lahir.',
      ],
    },
  },
  lengan: {
    role: 'perawat kebun rimbun',
    bio: 'Perawat Rimbun Cahaya yang datang untuk semalam beberapa musim lalu dan masih merawat kebun ramuan pribadinya. Menulis catatan di papan kayu dan menjawab pertanyaan dengan kalimat yang belum selesai.',
    voice: 'Tenang, singkat, penuh jeda; memakai "aku" dan "kau", jarang menjelaskan panjang.',
    ties: 'Diberi tempat oleh Ambu tanpa banyak tanya; pernah bertukar bibit dengan Wahyu di kampung.',
    knows: [
      'Dia merawat kebun ramuan pribadi di sisi timur rimbun.',
      'Kata dia, kolam tidak pernah meluap karena tidak menerima lebih dari yang bisa ia kembalikan.',
    ],
    own: {
      meet: [
        'Duduk. Kalau kau datang untuk jawaban, kebetulan aku sedang tidak punya.',
        'Semua orang masih muda dibanding pohon di sini. Selamat datang.',
      ],
      self: [
        'Aku merawat kebun kecil di sisi timur. Kebunnya tidak merawatku balik, dan itu adil.',
        'Aku pernah mencoba pergi. Sampai di tikungan, aku sadar cuma mau lihat rimbun dari jauh. Jadi aku kembali.',
        'Aku bukan penjaga. Penjaga itu yang tahu apa yang dijaganya. Aku cuma yang belum pulang.',
        'Kalau aku lama di kebun, bukan menghindar. Cuma tanaman lebih gampang diajak bicara.',
      ],
      story: [
        'Aku menulis di papan kayu: datang untuk semalam, beberapa musim lalu. Aku tidak bohong waktu menulisnya.',
        'Kata orang, kolam ini tak menerima air dari mana pun. Aku bertanya pada akarnya, katanya sudah lama sekali.',
        'Wahyu dari kampung pernah nitip bibit. Tumbuh cepat, katanya. Di sini semua tumbuh sesuai umurnya sendiri.',
      ],
      order: [
        'Pesanan bukan caraku meminta. Aku lebih suka menunggu kebetulan.',
        'Kalau aku menulis di papan, biasanya itu ramuan yang kebetulan sedang dibutuhkan orang lain.',
      ],
      gift: [
        '{s} yang kau bawa tidak perlu kubalas. Tapi akan kutanam sesuatu untuk mengingatnya.',
        'Terima kasih. {s} ini cukup. Lebih dari cukup.',
      ],
      fish: [
      '{f}? Wajar. Kau menunggunya dengan benar.',
      'Kudengar kau dapat {f}. Kolam memberi, lalu diam lagi. Itu wajar.',
      ],
      fishTalk: [
      'Mancing itu seperti menanam. Yang dituai bukan cuma yang di ujung kail.',
      'Kail yang diam... kadang lebih didengar daripada kail yang ramai.',
      ],
    },
  },
};

export function castFor(id: string): VillagerCast | undefined {
  return CAST[id];
}

/** Compact character card for the optional AI conversation/thought routes.
 *  The server sanitises and length-caps whatever arrives, so this stays a
 *  plain string. Returns undefined for ids without a card (older clients,
 *  test actors), which keeps the field optional on the wire. */
export function personaFor(id: string): string | undefined {
  const c = CAST[id];
  if (!c) return undefined;
  return [
    `Peran: ${c.role}.`,
    `Siapa: ${c.bio}`,
    `Cara bicara: ${c.voice}`,
    `Ikatan: ${c.ties}`,
    `Yang dia tahu: ${c.knows.join(' ')}`,
  ].join(' ');
}
