/** Fishing spots.
 *
 *  A lake with one pier is a mechanic. A world worth walking around needs
 *  places that fish differently: a shallow reed bay where only small fish
 *  live, a rocky point with deep water off the end, a swamp that only wakes
 *  up after dark. Each spot multiplies the species table, so where you cast
 *  matters as much as when. */

export interface Spot {
  id: string;
  label: string;
  /** Centre in world pixels, and the radius over which it applies. */
  x: number;
  y: number;
  r: number;
  /** Per-species multipliers on the roll. Anything unlisted stays at 1. */
  mult: Record<string, number>;
  /** Multiplier on the wait before a bite. Quick shallows vs patient deep water. */
  biteMul: number;
  /** Baseline depth for the rarity roll, 0..1. Casting further still helps. */
  depth: number;
  /** Vegetation/roots/structure the fish can run into. Raises snag pressure. */
  cover: number;
  /** Rock, concrete and shell that can rub a loaded line. */
  abrasion: number;
  /** Moving water. Adds sustained load but also makes the spot feel alive. */
  current: number;
  blurb: string;
}

export const DEFAULT_SPOT: Spot = {
  id: 'kolam',
  label: 'Kolam',
  x: 0, y: 0, r: 0,
  mult: {},
  biteMul: 1,
  depth: 0.35, cover: 0.08, abrasion: 0.05, current: 0.04,
  blurb: 'Air terbuka.',
};

/** Built from the generated map so the spots always sit on real features. */
export function buildSpots(f: {
  pierX: number; pierY: number;
  pointX: number; pointY: number;
  bayX: number; bayY: number;
  mouthX: number; mouthY: number;
  riverX: number; riverY: number;
  swampX: number; swampY: number;
  deepX: number; deepY: number;
}): Spot[] {
  return [
    {
      id: 'dermaga', label: 'Dermaga Tua', x: f.pierX, y: f.pierY, r: 150,
      mult: {
        emberkoi: 3.2, sunfish: 2.2, bawal: 2.0, jambal: 1.8, tawes: 1.6, nila: 1.4,
        oldboot: 2.5, papandermaga: 4.0, botolkaca: 2.0,
      },
      biteMul: 1.0, depth: 0.45, cover: 0.18, abrasion: 0.18, current: 0.08,
      blurb: 'Papannya sudah lapuk, tapi ikannya masih mau lewat.',
    },
    {
      id: 'teluk', label: 'Teluk Eceng', x: f.bayX, y: f.bayY, r: 190,
      mult: {
        sepat: 3.5, betok: 3, seluang: 3, wader: 2.5, nila: 1.6,
        arwana: 0.2, belida: 0.2, ikanhantu: 0.1, duskeel: 0.4, patin: 0.3,
        waderpari: 3.2, paray: 3.2, beunteur: 3.0, sepatsiam: 2.8, genggehek: 2.8,
        tambakan: 2.4, moonperch: 1.8, kepitingrawa: 2.0, ikankaca: 1.6, lukas: 2.6,
        oldboot: 4.0, kaleng: 4.0, botolkaca: 4.0, jaringsobek: 4.0,
        rantaikarat: 4.0, papandermaga: 0.5,
      },
      biteMul: 0.70, depth: 0.12, cover: 0.82, abrasion: 0.12, current: 0.03,
      blurb: 'Dangkal, penuh eceng gondok. Ikannya kecil-kecil tapi rame.',
    },
    {
      id: 'tanjung', label: 'Tanjung Batu', x: f.pointX, y: f.pointY, r: 175,
      mult: {
        belida: 3, arwana: 2.6, patin: 2.4, duskeel: 2.2, bawal: 1.8, glassfin: 1.8,
        wader: 0.3, seluang: 0.3, sepat: 0.3,
        toman: 2.2, gabusraja: 2.2, jambal: 2.2, sidatcahaya: 1.6, hampalaraja: 1.6,
        kaleng: 0.2, oldboot: 0.2, botolkaca: 0.2, jaringsobek: 0.2,
        rantaikarat: 0.2, papandermaga: 0.2,
      },
      biteMul: 1.15, depth: 0.9, cover: 0.14, abrasion: 0.88, current: 0.18,
      blurb: 'Batunya langsung nyemplung ke air dalam.',
    },
    {
      id: 'muara', label: 'Muara Sungai', x: f.mouthX, y: f.mouthY, r: 150,
      mult: {
        hampala: 3, jelawat: 2.6, tawes: 2.4, nila: 2, bawal: 1.6, ikanhantu: 0.3,
        patin: 2.0, lais: 3.0, baung: 2.8, kelabau: 2.6, tengadak: 2.2, gurame: 2.2,
        keting: 2.0, nilem: 2.2, kaleng: 2.5, botolkaca: 2.5, jaringsobek: 2.5, oldboot: 1.5,
      },
      biteMul: 0.95, depth: 0.5, cover: 0.24, abrasion: 0.22, current: 0.76,
      blurb: 'Air sungai ketemu air danau. Ikannya nunggu di situ.',
    },
    {
      id: 'sungai', label: 'Sungai Bening', x: f.riverX, y: f.riverY, r: 200,
      mult: {
        hampala: 2.6, seluang: 2.6, wader: 2.2, tawes: 1.8, jelawat: 1.6,
        lele: 1.2, gabus: 1.0, ikanhantu: 0.15, belida: 0.4,
        sidatmuda: 3.4, betikapi: 3.2, udanggalah: 3.0, ikankaca: 3.0, moonperch: 2.8,
        sili: 2.6, betutu: 2.4, baung: 2.2, keting: 2.0, kepitingrawa: 1.6, bader: 2.4,
        jaringsobek: 2.5, botolkaca: 2.5, kaleng: 2.0, oldboot: 1.5,
      },
      biteMul: 0.90, depth: 0.28, cover: 0.20, abrasion: 0.16, current: 0.58,
      blurb: 'Arusnya pelan, airnya bening sampai kelihatan dasarnya.',
    },
    {
      id: 'rawa', label: 'Rawa Teduh', x: f.swampX, y: f.swampY, r: 210,
      mult: {
        gabus: 3.4, lele: 3.2, ikanhantu: 2.6, duskeel: 2.2, betok: 1.8,
        tawes: 0.3, seluang: 0.4, sunfish: 0.2, bintangair: 0.4,
        lelebulan: 3.4, gabusraja: 3.0, toman: 2.4, betutu: 2.2, sili: 2.0, baung: 2.2,
        kepitingrawa: 2.4, jaringsobek: 2.5, oldboot: 2.5, rantaikarat: 2.0, kaleng: 1.5,
      },
      biteMul: 1.05, depth: 0.72, cover: 0.90, abrasion: 0.30, current: 0.05,
      blurb: 'Airnya gelap dan diam. Yang di bawah sana ga keliatan.',
    },
    {
      id: 'lubuk', label: 'Lubuk Dalam', x: f.deepX, y: f.deepY, r: 165,
      mult: {
        ikanhantu: 3.2, bintangair: 3, glassfin: 2.6, arwana: 2.4, belida: 2,
        wader: 0.2, seluang: 0.2, sepat: 0.2, oldboot: 0.15, kaleng: 0.15,
        sidatcahaya: 1.8,
      },
      biteMul: 1.25, depth: 1, cover: 0.10, abrasion: 0.38, current: 0.32,
      blurb: 'Jauh dari tepi, dasarnya turun dalam banget.',
    },
  ];
}

/** Nearest spot whose radius contains the point, or the open-water default. */
export function spotAt(spots: Spot[], x: number, y: number): Spot {
  let best: Spot | null = null;
  let bestD = Infinity;
  for (const s of spots) {
    const d = Math.hypot(x - s.x, y - s.y);
    if (d <= s.r && d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return best ?? DEFAULT_SPOT;
}
