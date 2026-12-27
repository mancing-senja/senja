/** Pure checks for Buku Kartu.
 *
 *  Covers the small promise behind the keepsake book: a catch is remembered
 *  across reloads, a better card wins deterministically, and damaged or
 *  hostile localStorage can never break boot or block a catch. Browser flow
 *  (journal column, real boot) lives in bukti/dika/mancing/verify-kartu.mjs. */

import assert from 'node:assert/strict';
import {
  CARD_BOOK_KEY, CARD_BOOK_MAX, CARD_EPITHET_MAX, CardBook,
  isBetterCard, loadCardBook, placeWord, sanitizeCard, sanitizeCardBook,
  saveCardBook, weatherWord, type BestCard, type CardStorage,
} from '../src/client/world/card-book';

let checks = 0;
function ok(name: string, fn: () => void): void {
  fn();
  checks++;
  console.log(`ok - ${name}`);
}

function memStorage(initial: Record<string, string> = {}): CardStorage & { data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => { data.set(key, String(value)); },
  };
}

function card(over: Partial<BestCard> = {}): BestCard {
  return {
    epithet: 'Si Penasaran', cm: 24, gradeTier: 2, quality: 'rapi', where: 'dermaga',
    phase: 'senja', rain: 0.4, season: 'Semi', day: 3, savedAt: 1000, ...over,
  };
}

ok('empty or broken storage loads as an empty book', () => {
  assert.deepEqual(loadCardBook(memStorage()), {});
  assert.deepEqual(loadCardBook(memStorage({ [CARD_BOOK_KEY]: '{not json' })), {});
  assert.deepEqual(loadCardBook(memStorage({ [CARD_BOOK_KEY]: 'null' })), {});
  assert.deepEqual(loadCardBook(null), {});
});

ok('first catch is saved with place, phase, weather, season and day', () => {
  const store = memStorage();
  const book = new CardBook(store);
  assert.equal(book.size, 0);
  const saved = book.record({
    speciesId: 'wader', epithet: 'Si Mungil', cm: 11, gradeTier: 1, quality: 'mulus',
    where: 'teluk', phase: 'pagi', rain: 0.2, season: 'Semi', day: 4, now: 5000,
  });
  assert.equal(saved, true);
  assert.equal(book.size, 1);
  assert.deepEqual(book.best('wader'), {
    epithet: 'Si Mungil', cm: 11, gradeTier: 1, quality: 'mulus', where: 'teluk',
    phase: 'pagi', rain: 0.2, season: 'Semi', day: 4, savedAt: 5000,
  });
  const raw = JSON.parse(store.data.get(CARD_BOOK_KEY) ?? '{}');
  assert.equal(raw.v, 1);
  assert.equal(raw.cards.wader.epithet, 'Si Mungil');
  const reloaded = new CardBook(store);
  assert.equal(reloaded.best('wader')?.cm, 11);
});

ok('better card ranking is grade, then size, then landing quality; ties keep first', () => {
  const base = card();
  const betterGrade = card({ gradeTier: 3, cm: 1, quality: 'kasar' });
  const worseGrade = card({ gradeTier: 1, cm: 999, quality: 'mulus' });
  const tie = card({ epithet: 'Kawan Lain', savedAt: 9999 });
  assert.equal(isBetterCard(betterGrade, base), true);
  assert.equal(isBetterCard(worseGrade, base), false);
  assert.equal(isBetterCard(tie, base), false, 'equal grade, size and quality keep the earlier memory');

  const store = memStorage();
  const book = new CardBook(store);
  const input = {
    speciesId: 'lele', epithet: 'Kawan Mancing', cm: 40, gradeTier: 2, quality: 'kasar',
    where: 'rawa', phase: 'malam', rain: 0.8, season: 'Gugur', day: 8,
  };
  assert.equal(book.record({ ...input, now: 100 }), true);
  assert.equal(book.record({ ...input, epithet: 'Lebih Besar', cm: 41, now: 200 }), true);
  assert.equal(book.best('lele')?.epithet, 'Lebih Besar');
  assert.equal(book.record({ ...input, epithet: 'Mulus', cm: 41, quality: 'mulus', now: 300 }), true);
  assert.equal(book.best('lele')?.quality, 'mulus');
  assert.equal(book.record({ ...input, epithet: 'Lebih Kecil', cm: 39, gradeTier: 2, quality: 'mulus', now: 400 }), false);
  assert.equal(book.record({ ...input, epithet: 'Sama', cm: 41, quality: 'mulus', now: 500 }), false);
  assert.equal(book.best('lele')?.epithet, 'Mulus');
  assert.equal(book.best('lele')?.savedAt, 300);
});

ok('record sanitizes bad values and truncates long epithets to 15 chars', () => {
  const store = memStorage();
  const book = new CardBook(store);
  const longName = 'Si Pemancing Paling Sabar Di Seluruh Lembah';
  assert.equal(book.record({
    speciesId: 'wader', epithet: `  ${longName}\n`, cm: 12.6, gradeTier: 9, quality: 'rapi',
    where: 'dermaga\u0000tua', phase: 'subuh', rain: 4, season: 'Semi Sekali Panjangnya', day: -3, now: -1,
  }), true);
  const c = book.best('wader')!;
  assert.ok(c.epithet.length <= CARD_EPITHET_MAX);
  assert.equal(c.epithet, longName.slice(0, CARD_EPITHET_MAX));
  assert.equal(c.cm, 13);
  assert.equal(c.gradeTier, 5);
  assert.equal(c.phase, 'pagi');
  assert.equal(c.rain, 1);
  assert.equal(c.day, 0);
  assert.equal(c.savedAt, 0);
  assert.ok(c.season.length <= 16);
  assert.equal(c.where, 'dermaga tua');

  assert.equal(book.record({
    speciesId: 'wader', epithet: 'Nama Lain', cm: 99, gradeTier: 0, quality: 'aneh',
    phase: 'pagi', rain: 0, season: 'Semi', day: 1,
  }), false, 'invalid quality is rejected');
  assert.equal(book.record({
    speciesId: '../wader', epithet: 'Nama Lain', cm: 99, gradeTier: 0, quality: 'rapi',
    phase: 'pagi', rain: 0, season: 'Semi', day: 1,
  }), false, 'bad species id is rejected');
  assert.equal(book.record({
    speciesId: 'lele', epithet: '   ', cm: 20, gradeTier: 0, quality: 'rapi',
    phase: 'pagi', rain: 0, season: 'Semi', day: 1,
  }), false, 'empty epithet is rejected');
});

ok('save writes only senja.kartu.v1 and leaves other local keys alone', () => {
  const store = memStorage({ 'senja.farm.v1': '{"coins":90}', 'senja.day': '3' });
  const book = new CardBook(store);
  book.record({
    speciesId: 'wader', epithet: 'Tepat Riak', cm: 12, gradeTier: 0, quality: 'rapi',
    where: 'kolam', phase: 'siang', rain: 0, season: 'Panas', day: 2, now: 10,
  });
  assert.equal(store.data.get('senja.farm.v1'), '{"coins":90}');
  assert.equal(store.data.get('senja.day'), '3');
  const saved = JSON.parse(store.data.get(CARD_BOOK_KEY) ?? '{}');
  assert.deepEqual(Object.keys(saved).sort(), ['cards', 'v']);
  assert.equal(saved.v, 1);
});

ok('untrusted JSON is sanitized, capped, and cannot pollute prototypes', () => {
  const many: Record<string, unknown> = {};
  for (let i = 0; i < CARD_BOOK_MAX + 10; i++) {
    many[`fish${i}`] = card({ epithet: `Ikan ${i}`, cm: 20 + i });
  }
  many.bad = card({ epithet: '', quality: 'mulus' });
  many.weird = card({ cm: NaN, gradeTier: -4, rain: NaN, phase: 'ngawur', quality: 'kasar' });
  const bookJson = JSON.parse(`{
    "v": 1,
    "cards": {
      "__proto__": {"epithet": "Racun", "cm": 99, "gradeTier": 5, "quality": "mulus", "where": "neon", "phase": "malam", "rain": 1, "season": "Semi", "day": 1, "savedAt": 1},
      "constructor": {"epithet": "Racun", "cm": 99, "gradeTier": 5, "quality": "mulus", "where": "neon", "phase": "malam", "rain": 1, "season": "Semi", "day": 1, "savedAt": 1},
      "wader": {"epithet": "Aman", "cm": 12, "gradeTier": 1, "quality": "rapi", "where": "dermaga", "phase": "pagi", "rain": 0.1, "season": "Semi", "day": 1, "savedAt": 2}
    }
  }`);
  Object.assign((bookJson.cards as Record<string, unknown>), many);
  const clean = sanitizeCardBook(bookJson);
  assert.equal(Object.keys(clean).length, CARD_BOOK_MAX);
  assert.equal(clean.wader.epithet, 'Aman');
  assert.equal('bad' in clean, false);
  assert.equal(({} as Record<string, unknown>).epithet, undefined, 'Object.prototype untouched');
  assert.equal(clean.weird, undefined, 'more than 120 earlier entries fill the cap first');
  assert.deepEqual(sanitizeCardBook({ v: 2, cards: {} }), {});
  assert.deepEqual(sanitizeCardBook({ v: 1, cards: [] }), {});
  assert.equal(sanitizeCard(null, 'wader'), null);
});

ok('a damaged species entry does not erase the other saved cards', () => {
  const raw = {
    v: 1,
    cards: {
      wader: { epithet: 'Si Mungil', cm: 10, gradeTier: 0, quality: 'rapi', where: 'teluk', phase: 'pagi', rain: 0, season: 'Semi', day: 1, savedAt: 1 },
      lele: { epithet: '', cm: 40, gradeTier: 4, quality: 'mulus', where: 'rawa', phase: 'malam', rain: 1, season: 'Gugur', day: 9, savedAt: 2 },
      nila: 'rusak',
    },
  };
  const clean = sanitizeCardBook(raw);
  assert.deepEqual(Object.keys(clean), ['wader']);
  assert.equal(clean.wader.epithet, 'Si Mungil');
});

ok('weather and place words use the same gentle thresholds as fishing', () => {
  assert.equal(weatherWord(0), 'cerah');
  assert.equal(weatherWord(0.119), 'cerah');
  assert.equal(weatherWord(0.12), 'gerimis');
  assert.equal(weatherWord(0.549), 'gerimis');
  assert.equal(weatherWord(0.55), 'hujan');
  assert.equal(weatherWord(1), 'hujan');
  assert.equal(weatherWord(NaN), 'cerah');
  assert.equal(weatherWord(-5), 'cerah');
  assert.equal(weatherWord(9), 'hujan');
  assert.equal(placeWord(''), 'Danau');
  assert.equal(placeWord('kolam'), 'Danau');
  assert.equal(placeWord('dermaga'), 'Dermaga Tua');
  assert.equal(placeWord('neon'), 'Dermaga Neon');
  assert.equal(placeWord('parit'), 'Parit Benteng Lama');
  assert.equal(placeWord('rimbun'), 'Kolam Rimbun Cahaya');
  assert.equal(placeWord('entah'), 'entah');
});

ok('blocked storage never blocks a catch or loses the in-memory card', () => {
  const broken: CardStorage = {
    getItem: () => { throw new Error('blocked'); },
    setItem: () => { throw new Error('quota'); },
  };
  const book = new CardBook(broken);
  assert.equal(book.size, 0);
  assert.equal(book.record({
    speciesId: 'wader', epithet: 'Kawan Mancing', cm: 9, gradeTier: 0, quality: 'kasar',
    where: 'kolam', phase: 'pagi', rain: 0, season: 'Semi', day: 0, now: 1,
  }), true);
  assert.equal(book.best('wader')?.epithet, 'Kawan Mancing');
  assert.equal(book.save(), false);
  assert.equal(saveCardBook(book.cards, null), false);
  const offline = new CardBook(null);
  assert.equal(offline.record({
    speciesId: 'nila', epithet: 'Si Santai', cm: 22, gradeTier: 1, quality: 'mulus',
    where: 'dermaga', phase: 'senja', rain: 0.2, season: 'Semi', day: 1, now: 2,
  }), true);
  assert.equal(offline.best('nila')?.epithet, 'Si Santai');
});

console.log(`\ncard book check OK — ${checks} checks`);
