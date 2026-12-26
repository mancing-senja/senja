/** The history of the valley, told in objects.
 *
 *  A world is not built by writing a backstory; it is built by leaving
 *  evidence of one lying around. So none of this is delivered by a
 *  narrator. It is on a plaque bolted to a wall, on a terminal nobody
 *  turned off, on a stone somebody carved before the language shifted.
 *
 *  The fragments are deliberately partial and occasionally contradict each
 *  other, because the people who wrote them did not have the whole picture
 *  either. Read in any order they still add up: the grove was here first,
 *  the keep was built to guard a crossing that no longer exists, the
 *  village is what the keep's farmers became, and the quay is ninety years
 *  old and has already changed the fish. */

export type LoreRegion = 'benteng' | 'kolam' | 'neon' | 'rimbun';

export interface LoreFragment {
  id: string;
  region: LoreRegion;
  /** What the thing physically is. Drives which sprite is used. */
  form: 'plaque' | 'terminal' | 'runestone' | 'signpost';
  /** Shown as the panel heading. */
  title: string;
  body: string[];
  /** Tile position, resolved against the district anchor at build time. */
  dx: number;
  dy: number;
}

/** Offsets are relative to each district's anchor tile, so the markers
 *  follow the landmarks if those ever move. */
export const LORE: LoreFragment[] = [
  // ------------------------------------------------------------ Benteng
  {
    id: 'gerbang', region: 'benteng', form: 'plaque',
    title: 'Batu Gerbang',
    dx: -1, dy: 11,
    body: [
      'Dipahat di ambang gerbang, hurufnya sudah aus:',
      '"Yang lewat di sini membayar dengan garam,',
      'bukan dengan emas."',
      '',
      'Dulu ada penyeberangan di bawah tembok ini.',
      'Airnya sekarang terlalu tinggi.',
    ],
  },
  {
    id: 'menara', region: 'benteng', form: 'plaque',
    title: 'Papan Menara Timur',
    dx: 14, dy: -5,
    body: [
      'Menara ini tidak runtuh karena diserang.',
      'Menara ini runtuh sendiri, malam, tanpa suara,',
      'tiga tahun setelah orang terakhir pergi.',
      '',
      'Tidak ada yang tahu ke mana mereka pergi.',
      'Sebagian bilang: ke hilir. Sebagian bilang: dekat.',
    ],
  },
  {
    id: 'parit', region: 'benteng', form: 'runestone',
    title: 'Tanda Air',
    dx: -6, dy: -7,
    body: [
      'Ada tiga garis dipahat di batu ini,',
      'satu di atas yang lain.',
      '',
      'Yang paling bawah bertahun 112.',
      'Yang tengah, 340.',
      'Yang paling atas tidak bertahun, dan',
      'sekarang berada di bawah permukaan.',
    ],
  },
  {
    id: 'dapur', region: 'benteng', form: 'plaque',
    title: 'Daftar Dapur',
    dx: 7, dy: 6,
    body: [
      'Papan tugas dapur, masih terbaca sebagian:',
      '',
      'SENIN — Harun, Maret',
      'SELASA — Harun, Umar',
      'RABU — (dikerik habis)',
      '',
      'Nama Umar dan Maret masih ada di desa.',
    ],
  },

  // -------------------------------------------------------------- Kolam
  {
    id: 'dermaga', region: 'kolam', form: 'signpost',
    title: 'Tiang Dermaga',
    dx: 4, dy: 4,
    body: [
      'Dipaku di tiang dermaga, cat sudah mengelupas:',
      '',
      '"Dermaga ini dibangun dari kayu tembok benteng.',
      'Kalau papannya terasa terlalu tua untuk sebuah',
      'dermaga, memang begitu adanya."',
    ],
  },
  {
    id: 'sumur', region: 'kolam', form: 'plaque',
    title: 'Batu Sumur',
    dx: 1, dy: 6,
    body: [
      'Sumur ini digali oleh dua belas keluarga',
      'yang turun dari benteng setelah benteng kosong.',
      '',
      'Mereka tidak membawa apa-apa kecuali',
      'nama belakang dan cara memasak ikan.',
    ],
  },
  {
    id: 'ladang', region: 'kolam', form: 'signpost',
    title: 'Papan Ladang',
    dx: -3, dy: -2,
    body: [
      '"Petak ini milik bersama. Siapa yang lewat,',
      'boleh menyiram. Siapa yang menyiram,',
      'boleh memanen."',
      '',
      'Ditandatangani: seluruh desa, musim kedua.',
    ],
  },
  {
    id: 'rawa-tanda', region: 'kolam', form: 'runestone',
    title: 'Batu Peringatan Rawa',
    dx: 6, dy: -3,
    body: [
      'Batu ini ditaruh menghadap rawa,',
      'bukan menghadap jalan.',
      '',
      '"Air yang diam bukan air yang tidur."',
      '',
      'Tidak ada yang ingat siapa yang menaruhnya.',
    ],
  },

  // --------------------------------------------------------------- Neon
  {
    id: 'prasasti-quay', region: 'neon', form: 'plaque',
    title: 'Prasasti Dermaga',
    dx: -14, dy: 3,
    body: [
      'DERMAGA TIMUR — dibuka tahun ke-91',
      '',
      'Dibangun untuk melayani pabrik di hulu.',
      'Pabriknya tutup tahun ke-96.',
      'Dermaganya tidak pernah tutup.',
    ],
  },
  {
    id: 'terminal-air', region: 'neon', form: 'terminal',
    title: 'Terminal Pemantau Air',
    dx: -6, dy: 6,
    body: [
      '> SUHU AIR OUTFALL: +7.4 di atas danau',
      '> STATUS: dalam batas',
      '> BATAS TERAKHIR DIPERBARUI: tahun ke-93',
      '',
      '> CATATAN OPERATOR:',
      '> "batasnya yang diubah, bukan airnya"',
    ],
  },
  {
    id: 'terminal-ikan', region: 'neon', form: 'terminal',
    title: 'Terminal Survei Ikan',
    dx: 5, dy: 8,
    body: [
      '> SURVEI SPESIES, tahun ke-91 vs sekarang',
      '',
      '> wader ........ turun 80%',
      '> jelawat ....... hilang',
      '> krom sirip .... TIDAK ADA DI DAFTAR 91',
      '',
      '> tiga spesies tidak punya nama lama.',
    ],
  },
  {
    id: 'stiker', region: 'neon', form: 'terminal',
    title: 'Papan Buletin Blok',
    dx: 12, dy: 5,
    body: [
      'Layar rusak, tinggal satu baris yang menyala:',
      '',
      '"JANGAN MAKAN IKAN DARI MULUT PIPA"',
      '',
      'Di bawahnya, ditulis tangan dengan spidol:',
      '"terlambat"',
    ],
  },

  // ------------------------------------------------------------- Rimbun
  {
    id: 'batu-tua', region: 'rimbun', form: 'runestone',
    title: 'Batu Paling Tua',
    dx: -13, dy: -7,
    body: [
      'Huruf di batu ini bukan huruf yang dipakai',
      'di benteng, dan bukan huruf yang kita pakai.',
      '',
      'Yang bisa dibaca hanya satu kata,',
      'dan kata itu berarti: sebelum.',
    ],
  },
  {
    id: 'survei', region: 'rimbun', form: 'plaque',
    title: 'Patok Surveyor',
    dx: 12, dy: -9,
    body: [
      'Patok besi, dipasang oleh tukang ukur benteng.',
      '',
      '"Batas selatan lahan. Jangan menebang',
      'melewati patok ini. Bukan karena hukum.',
      'Kami sudah mencoba dua kali."',
    ],
  },
  {
    id: 'kolam-catatan', region: 'rimbun', form: 'runestone',
    title: 'Batu Tepi Kolam',
    dx: 0, dy: 7,
    body: [
      'Kolam ini sudah menyala sebelum ada',
      'yang menuliskan bahwa ia menyala.',
      '',
      'Air yang masuk tidak keluar.',
      'Permukaannya tidak pernah naik.',
    ],
  },
  {
    id: 'ki-lengan', region: 'rimbun', form: 'signpost',
    title: 'Papan Tulisan Tangan',
    dx: 16, dy: -4,
    body: [
      'Papan kayu, tulisannya masih basah:',
      '',
      '"Aku datang untuk semalam.',
      'Itu beberapa musim yang lalu.',
      'Jangan khawatirkan aku."',
      '',
      '— Ki Lengan',
    ],
  },
  // ------------------------------------------------------ Tambahan 1.0
  {
    id: 'gudang-garam', region: 'benteng', form: 'plaque',
    title: 'Catatan Gudang Garam',
    dx: 9, dy: 6,
    body: [
      'Buku gudang, halaman terakhir sobek:',
      '',
      '"Garam masuk: 40 karung.',
      'Garam keluar: 12 karung.',
      'Sisanya tidak hilang. Ia dibayarkan."',
      '',
      'Di bawahnya ada tulisan lain, beda pena:',
      '"Tidak pernah ada penyeberangan di sini.',
      'Kita membayar untuk air yang diam."',
    ],
  },
  {
    id: 'kaki-menara', region: 'benteng', form: 'runestone',
    title: 'Batu di Kaki Menara',
    dx: 12, dy: -4,
    body: [
      'Sebuah batu kecil, terlalu rapi untuk',
      'disebut puing. Di sisinya tergores:',
      '',
      '"Aku menghitung langkah dari gerbang.',
      'Seratus dua puluh. Ayah bilang sembilan puluh.',
      'Batu ini disuruh pindah ke sini."',
      '',
      'Tidak ada tanda siapa yang menyuruh.',
    ],
  },
  {
    id: 'papan-bagi-hasil', region: 'kolam', form: 'signpost',
    title: 'Papan Bagi Hasil',
    dx: -2, dy: -3,
    body: [
      'Papan kayu di pinggir ladang:',
      '',
      '"Tiga bagian untuk yang menanam.',
      'Satu bagian untuk yang menjaga air.',
      'Satu bagian untuk benteng."',
      '',
      'Bagian terakhir dicoret tipis-tipis,',
      'lalu ditulis lagi dengan tangan lain.',
    ],
  },
  {
    id: 'batu-kesepakatan', region: 'kolam', form: 'runestone',
    title: 'Batu Kesepakatan Desa',
    dx: 1, dy: 7,
    body: [
      'Di batu ini dulu orang berjanji:',
      '"Yang tua mengajari yang muda memancing,',
      'yang muda mengajari yang tua mendengar."',
      '',
      'Di bawahnya, ukiran yang lebih baru:',
      '"Kesepakatan ini dibatalkan tahun 90."',
      'Angka 90 di sini tidak cocok dengan',
      'catatan mana pun yang masih ada.',
    ],
  },
  {
    id: 'log-pompa', region: 'neon', form: 'terminal',
    title: 'Log Pompa Tua',
    dx: -5, dy: 7,
    body: [
      'TERMINAL POMPA — CATATAN HARIAN',
      '',
      '03:00 Pompa A menyala.',
      '03:04 Air mulai hangat.',
      '03:05 Ikan-ikan mendekat.',
      '',
      '04:00 Pompa A berhenti sendiri.',
      '04:01 "Jangan diperbaiki." — tanpa nama',
    ],
  },
  {
    id: 'catatan-penyelam', region: 'neon', form: 'terminal',
    title: 'Catatan Penyelam',
    dx: 6, dy: 7,
    body: [
      'LOG PENYELAMAN — SEKTOR BAWAH',
      '',
      'Dasar dermaga tidak rata. Ada bekas',
      'tiang kayu di bawah beton, rapi,',
      'berjarak sama seperti dermaga lama.',
      '',
      'Entri terakhir: "Kita tidak membangun',
      'di atas air kosong."',
    ],
  },
  {
    id: 'batu-kembar', region: 'rimbun', form: 'runestone',
    title: 'Batu Kembar',
    dx: -12, dy: -8,
    body: [
      'Dua batu berdiri punggung-punggung.',
      'Ukirannya beda tangan, beda usia:',
      '',
      'Batu kiri: "Rimbun ada sejak sebelum',
      'air pertama kali turun."',
      'Batu kanan: "Rimbun pindah ke sini',
      'setelah air pertama kali turun."',
      '',
      'Keduanya sama-sama keras kepala.',
    ],
  },
  {
    id: 'papan-tanpa-nama', region: 'rimbun', form: 'signpost',
    title: 'Papan Nama Tanpa Nama',
    dx: 15, dy: -5,
    body: [
      'Sepapan nama penjaga rimbun,',
      'tapi semua namanya sudah dikikis.',
      '',
      'Yang tersisa cuma baris terakhir:',
      '"Dan yang sekarang, belum menulis namanya."',
    ],
  },
  // ------------------------------------------- Benang sistem 1.0
  // Four notes that tie the older history to things the game now asks
  // players to care about: the keep's moat and Koi Pusaka, the warm-water
  // fish of the quay, the Naga Nila of the grove, and the first lantern
  // night behind Malam Lampion. They keep the same rule as the rest:
  // nobody writing here had the whole picture.
  {
    id: 'kunci-parit', region: 'benteng', form: 'plaque',
    title: 'Pesan Penjaga Parit',
    dx: -4, dy: -2,
    body: [
      'Di belakang papan jaga, tintanya sudah pudar:',
      '',
      '"Koi Pusaka tidak menjaga parit.',
      'Parit yang menjaga Koi Pusaka.',
      '',
      'Kuncinya bukan di gerbang. Gerbang sudah',
      'tak punya pintu. Kunci itu ada di air,',
      'di tempat yang paling tak mau digali."',
      '',
      'Di bawahnya, tangan lain menambahkan:',
      '"Sudah kucari. Airnya tidak mengaku."',
    ],
  },
  {
    id: 'stasiun-hangat', region: 'neon', form: 'terminal',
    title: 'Log Stasiun Hangat',
    dx: 8, dy: 9,
    body: [
      'STASIUN PANAS DERMAGA: CATATAN MALAM',
      '',
      '23:10 Air keluar 4 derajat lebih hangat.',
      '23:12 Ikan yang tak ada di buku mendekat.',
      '23:40 Petugas mencatat tiga nama baru:',
      '  sirip panel, kabel, solder.',
      '',
      '01:00 Nama-nama itu terdengar seperti',
      'nama benda, bukan nama ikan.',
      '',
      '01:05 "Mungkin mereka ikut belajar',
      'dari kita."',
    ],
  },
  {
    id: 'batu-naga-nila', region: 'rimbun', form: 'runestone',
    title: 'Batu Naga Nila',
    dx: -8, dy: 5,
    body: [
      'Diukir dalam-dalam, seolah oleh orang yang',
      'takut dilupakan:',
      '',
      '"Naga Nila tidak menjaga kolam.',
      'Ia yang menggali kolam, supaya langit',
      'punya tempat untuk bercermin.',
      '',
      'Setiap sisik yang tanggal menjadi ikan.',
      'Yang paling muda masih berenang di sini."',
      '',
      'Tidak ada yang tahu ke mana naganya pergi.',
      'Tapi kolam ini belum pernah kering.',
    ],
  },
  {
    id: 'malam-pertama', region: 'kolam', form: 'signpost',
    title: 'Catatan Malam Pertama',
    dx: -6, dy: 4,
    body: [
      'Ditulis di papan desa, tangannya masih rapi:',
      '',
      '"Malam pertama lampion dinyalakan, tak ada',
      'yang menyuruh. Tiap rumah cuma menaruh satu',
      'di jendela. Kata orang, Ikan Lentera naik',
      'kalau melihat cahaya."',
      '',
      'Di baris bawahnya, dengan spidol lain:',
      '"Yang datang malam itu bukan cuma ikan.',
      'Ada yang pulang, ada yang cuma mampir, lalu',
      'pergi sebelum pagi."',
      '',
      '"Kalau begitu, kita nyalakan lagi tiap',
      'hari ketujuh. Biar tak ada yang lupa pulang."',
    ],
  },
];

export function fragmentsFor(region: LoreRegion): LoreFragment[] {
  return LORE.filter((f) => f.region === region);
}

const KEY = 'senja.lore.v1';

/** Which fragments have been read. Persisted, so the count means something
 *  across sessions. */
export function loadRead(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function saveRead(read: Set<string>): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([...read]));
  } catch {
    // Storage unavailable; the reading still works, it just is not counted.
  }
}
