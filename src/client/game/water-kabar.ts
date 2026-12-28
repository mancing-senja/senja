/** Kabar air: the quiet line that replaces the old "..." while the float
 *  waits. It is pure atmosphere, never a hint or a mechanic: a small
 *  observation from the place you are standing in, chosen once per cast.
 *
 *  Keeping it in its own module lets the fishing sink stay about fish and
 *  numbers, and lets the text be checked without booting the renderer.
 *  Lines are lowercase, one sentence or fragment, at most one HUD line wide
 *  on the smallest canvas, with no em dashes. All original. */

export type WaterPhase = 'pagi' | 'siang' | 'senja' | 'malam';

export interface WaterKabarPlace {
  /** Time-agnostic observations, cycled first. */
  base: string[];
  /** One line for the current phase, always added to the pool. */
  byPhase: Record<WaterPhase, string>;
  /** Added to the pool only while it rains. */
  rain: string[];
}

export interface WaterKabarCtx {
  /** District id (benteng, neon, rimbun) wins over spot id when present. */
  place: string;
  phase: WaterPhase;
  rain: number;
  /** Cast counter, so one quiet line does not repeat before the pool turns. */
  seq?: number;
}

export const WATER_KABAR: Record<string, WaterKabarPlace> = {
  // Open lake. Also the fallback for any future spot without its own kabar.
  kolam: {
    base: [
      'air terbuka, angin lewat pelan',
      'riak kecil di tengah danau, dari siapa?',
      'hari masih panjang, kail boleh santai',
      'air danau tenang, seperti ikut menunggu',
    ],
    byPhase: {
      pagi: 'embun belum pergi, ikan juga belum',
      siang: 'matahari di tengah, ikan pada malas',
      senja: 'langit mulai jingga, air ikut hangat',
      malam: 'bintang muncul satu-satu di permukaan',
    },
    rain: [
      'gerimis menyentuh air seratus kali',
      'hujan pelan, danau jadi punya suara',
    ],
  },
  dermaga: {
    base: [
      'papan dermaga berderit, seperti biasa',
      'dari ujung dermaga, danau terlihat luas',
      'tali perahu beradu tiang, ritmenya tetap',
      'dari sini, senja selalu datang lebih dulu',
    ],
    byPhase: {
      pagi: 'embun di papan, langkahmu yang pertama',
      siang: 'bayangan dermaga pendek-pendek di air',
      senja: 'lampu dermaga belum nyala, langit duluan',
      malam: 'dermaga tua jadi tempat paling terang',
    },
    rain: [
      'hujan mengetuk papan dermaga bergantian',
      'danau naik sedikit, menyapa ujung papan',
    ],
  },
  teluk: {
    base: [
      'eceng gondok bergoyang tanpa angin',
      'anak-anak ikan berkejaran di air dangkal',
      'daun eceng diketuk sesuatu di bawah',
      'teluk ini dangkal, tapi tidak pernah sepi',
    ],
    byPhase: {
      pagi: 'capung pagi hinggap di pucuk eceng',
      siang: 'eceng gondok jadi payung dari panas',
      senja: 'daun eceng berubah keemasan',
      malam: 'katak teluk mulai latihan paduan suara',
    },
    rain: [
      'hujan menabuh eceng seperti genderang',
      'air teluk keruh sebentar, lalu jernih lagi',
    ],
  },
  tanjung: {
    base: [
      'batu tanjung menahan angin untukmu',
      'ujung tanjung, airnya langsung dalam',
      'lumut batu licin, ombaknya malas-malasan',
      'dari sini, seberang danau cuma garis tipis',
    ],
    byPhase: {
      pagi: 'kabut tipis masih menempel di batu',
      siang: 'batu tanjung hangat walau dari jauh',
      senja: 'batu tanjung kemerahan kena surup',
      malam: 'batu tanjung gelap, tapi bintangnya terang',
    },
    rain: [
      'ombak kecil mulai menguji batu tanjung',
      'hujan miring, batu tanjung makin licin',
    ],
  },
  muara: {
    base: [
      'air sungai dan danau berkenalan di sini',
      'arus muara bawa wangi tanah hulu',
      'kayu-kayu kecil melintas menuju danau',
      'dua arus bicara dengan bahasa beda',
    ],
    byPhase: {
      pagi: 'muara keruh tipis, bawa lumpur hulu',
      siang: 'arus muara masih setia ke hilir',
      senja: 'air muara memantulkan langit jadi dua',
      malam: 'muara gelap, tapi bunyinya jelas',
    },
    rain: [
      'hujan di hulu menitip kabar lewat muara',
      'air muara naik, membawa bau tanah basah',
    ],
  },
  sungai: {
    base: [
      'dasar sungai kelihatan, batu-batunya rapi',
      'arusnya pelan, seperti ikut bersantai',
      'daun jatuh melayang menuju danau',
      'air bening, batu-batunya bisa dibaca',
    ],
    byPhase: {
      pagi: 'sinar pagi menembus sungai sampai dasar',
      siang: 'batu sungai berkilau kena matahari',
      senja: 'sungai membawa warna langit ke hilir',
      malam: 'burung malam menyapa dari seberang',
    },
    rain: [
      'hujan menambah irama di permukaan sungai',
      'air sungai sedikit keruh, baunya segar',
    ],
  },
  rawa: {
    base: [
      'rawa diam, seperti tahu sesuatu',
      'gelembung naik dari dasar lalu hilang',
      'pohon rawa berdiri tanpa perlu bicara',
      'air rawa hitam, mencerminkan langit utuh',
    ],
    byPhase: {
      pagi: 'kabut rawa belum mau pulang',
      siang: 'rawa tetap teduh walau matahari tinggi',
      senja: 'rawa menyimpan sisa jingga di celah akar',
      malam: 'kunang-kunang mulai menyalakan lampu',
    },
    rain: [
      'hujan jatuh ke rawa tanpa suara berarti',
      'air rawa naik pelan, menyentuh lutut akar',
    ],
  },
  lubuk: {
    base: [
      'di lubuk, airnya paling tenang',
      'warnanya lebih tua dari catatan mana pun',
      'entah apa yang menunggu di bawah sana',
      'lubuk tidak tergesa, begitu juga isinya',
    ],
    byPhase: {
      pagi: 'pagi belum sampai ke dasar lubuk',
      siang: 'permukaan lubuk tenang, dasarnya rahasia',
      senja: 'lubuk menampung langit senja paling utuh',
      malam: 'lubuk malam seperti menarik napas',
    },
    rain: [
      'hujan mengaburkan permukaan lubuk',
      'hujan menghilang sebelum sampai dasar',
    ],
  },
  benteng: {
    base: [
      'parit benteng diam di bayang tembok',
      'batu benteng menahan lumut dan waktu',
      'air parit dingin, baunya batu basah',
      'katanya parit ini dulu menjaga gerbang',
    ],
    byPhase: {
      pagi: 'embun menggantung di celah batu benteng',
      siang: 'tembok benteng menaungi parit dari panas',
      senja: 'bayangan menara memanjang ke air parit',
      malam: 'parit benteng menyimpan gelap yang lama',
    },
    rain: [
      'hujan menambah suara di parit benteng',
      'dinding benteng basah, parit ikut bicara',
    ],
  },
  neon: {
    base: [
      'air hangat mengalir dari pipa buangan',
      'lampu reklame bergetar di permukaan air',
      'pipa berdengung pelan di bawah dermaga',
      'ikannya berenang lebih cepat dari arus',
    ],
    byPhase: {
      pagi: 'neon masih tidur, pipanya tetap hangat',
      siang: 'lampu neon redup, pantulannya malas',
      senja: 'lampu neon menyala duluan sebelum gelap',
      malam: 'neon terang, bayanganmu ikut berwarna',
    },
    rain: [
      'genangan baru di atas pipa hangat',
      'uap tipis naik dari air yang kena hujan',
    ],
  },
  rimbun: {
    base: [
      'air kolam menyala pelan dari bawah',
      'kunang-kunang hinggap tanpa suara',
      'akar-akar tua menjulur sampai ke kolam',
      'sepi di sini terasa sedang bernapas',
    ],
    byPhase: {
      pagi: 'cahaya kolam meredup saat pagi datang',
      siang: 'kolam tetap sejuk di bawah pepohonan',
      senja: 'cahaya kolam mulai bangun lagi',
      malam: 'kolam menyala, ditemani kunang-kunang',
    },
    rain: [
      'hujan dan cahaya kolam bercampur pelan',
      'tetes hujan berkilau sebelum jatuh',
    ],
  },
};

/** Picks one quiet line for the waiting state. Deterministic given the
 *  place, phase, rain and cast counter, so a screenshot or test can replay
 *  it. Unknown places fall back to the open lake. */
export function waterKabar(ctx: WaterKabarCtx): string {
  const set = WATER_KABAR[ctx.place] ?? WATER_KABAR.kolam;
  const pool = [...set.base, set.byPhase[ctx.phase] ?? set.byPhase.pagi];
  if (ctx.rain >= 0.25) pool.push(...set.rain);
  const seq = Number.isFinite(ctx.seq) ? Math.max(0, Math.floor(ctx.seq as number)) : 0;
  return pool[seq % pool.length];
}
