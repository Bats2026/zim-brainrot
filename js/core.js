/* Brainrot Maker - pure logic: names, stats, share codes. No DOM, so it runs under node too. */
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const { ANIMALS, COUNTRIES } = node ? require('./countries.js') : root.ZWORLD;
  const T = node ? require('./strings.js') : root.ZT;
  const { hashStr, rng } = node ? require('../clash/js/engine.js') : root.ZE;
  const SUFFIX = ['ini', 'ello', 'ino', 'ona', 'otto', 'ezzo', 'ullo', 'issima'];
  const WORD_MAX = 16, NAME_MAX = 20;
  const CAT_EL = { land: 'earth', water: 'water', sky: 'storm', night: 'moon' };

  // Strips control and direction-changing characters, squeezes spaces, limits length.
  function clean(s, max) {
    return Array.from(String(typeof s === 'string' ? s : '').normalize('NFC').replace(/[\p{C}\u2028\u2029]/gu, '').replace(/\s+/g, ' ').trimStart()).slice(0, max).join('');
  }
  const cap = s => { const a = Array.from(s); return a.length ? a[0].toLocaleUpperCase('en') + a.slice(1).join('') : ''; };
  function stem(food) {
    const a = Array.from(food.toLocaleLowerCase('en').replace(/\s+/g, ''));
    const vowel = ch => /[aeiouy]/.test(ch.normalize('NFD')[0]);
    let n = a.length; while (n > 0 && vowel(a[n - 1])) n--;
    return n >= 2 ? a.slice(0, n).join('') : a.join('');
  }
  const country = id => COUNTRIES.find(c => c.id === id) || COUNTRIES[0];

  // recipe = { c: country id, a: animal index, f: food index, aw: animal word, fw: food word, s: suffix index, n: custom name }
  function recipe(r) {
    r = r || {};
    const c = country(r.c), idx = (v, n) => Number.isInteger(v) && v >= 0 && v < n ? v : 0;
    const a = idx(r.a, c.animals.length), f = idx(r.f, c.foods.length);
    return { c: c.id, a, f, aw: clean(r.aw, WORD_MAX).trim() || c.animals[a].word, fw: clean(r.fw, WORD_MAX).trim() || c.foods[f].word, s: idx(r.s, SUFFIX.length), n: clean(r.n, NAME_MAX).trim() };
  }

  function build(input) {
    const r = recipe(input), c = country(r.c), an = ANIMALS[c.animals[r.a].key], fd = c.foods[r.f];
    const first = cap(r.aw), st = stem(r.fw), last = cap(st + SUFFIX[r.s]);
    const name = r.n || first + ' ' + last;
    const h = hashStr(name.toLowerCase()), rand = rng(h);
    const el = fd.hot ? 'fire' : CAT_EL[an[2]];
    const power = 4 + Math.floor(rand() * 4), speed = 2 + Math.floor(rand() * 9), roll = rand() * 100;
    const rarity = roll < 60 ? 0 : roll < 85 ? 1 : roll < 97 ? 2 : 3;   // looks only, never strength
    const verbs = T.verbs[el], F = cap(r.fw);
    // The same move types Clash already has; strong cards get situational moves, weak cards get steady ones.
    const M = { surge: [0, 'Element advantage counts double.'], tiewin: [0, 'Wins ties.'], shield: [0, 'Ignores an element disadvantage.'],
      streak: [2, '+2 power if you won the last round.'], comeback: [3, '+3 power if you are behind on rounds.'], drain: [2, 'Opponent gets -2 power.'] };
    const byPower = { 4: ['boost'], 5: ['boost', 'drain'], 6: ['tiewin', 'shield', 'streak', 'comeback'], 7: ['tiewin', 'streak'] }[power];
    const type = byPower[Math.floor(rand() * byPower.length)];
    const n = type === 'boost' ? (power === 4 ? 3 : 2) : M[type][0];
    const move = { name: F + ' ' + verbs[Math.floor(rand() * verbs.length)], type, n, text: type === 'boost' ? '+' + n + ' power.' : M[type][1] };
    const line = T.lines[Math.floor(rand() * T.lines.length)].replace('{F}', F).replace('{A}', first).replace('{f}', st).replace(/^./u, x => x.toUpperCase());
    return { recipe: r, id: 'u' + hashStr(JSON.stringify(r)).toString(16), name, first: r.n || first, last: r.n ? '' : last, el, power, speed, rarity, move, line,
      animal: an[1], animalEmoji: an[0], food: fd.note, foodEmoji: fd.emoji, country: c.name, flag: c.flag };
  }

  /* share codes: base64url of a small JSON object. Never contains an uploaded picture. */
  function encode(input) {
    const r = recipe(input);
    const bytes = new TextEncoder().encode(JSON.stringify({ country: r.c, animal: r.a, food: r.f, animalWord: r.aw, foodWord: r.fw, suffixIndex: r.s, customName: r.n, uploadedImage: false }));
    let s = ''; bytes.forEach(b => s += String.fromCharCode(b));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(text) {
    try {
      let s = String(text || '').trim(); if (s.length > 4000) return null;
      const m = s.match(/[?&]c=([\w-]+)/); if (m) s = m[1];
      if (!/^[\w-]{20,900}$/.test(s)) return null;
      const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
      const o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, ch => ch.charCodeAt(0))));
      if (!o || typeof o !== 'object' || !COUNTRIES.some(c => c.id === o.country)) return null;
      return recipe({ c: o.country, a: o.animal, f: o.food, aw: o.animalWord, fw: o.foodWord, s: o.suffixIndex, n: o.customName });
    } catch (e) { return null; }
  }
  function random(rand) {
    const pick = n => Math.floor(rand() * n), c = COUNTRIES[pick(COUNTRIES.length)];
    return recipe({ c: c.id, a: pick(c.animals.length), f: pick(c.foods.length), s: pick(SUFFIX.length) });
  }
  const daily = day => random(rng(hashStr('brainrot-of-the-day-' + day)));

  const api = { SUFFIX, WORD_MAX, NAME_MAX, clean, stem, country, recipe, build, encode, decode, random, daily };
  if (node) module.exports = api; else root.ZM = api;
})(typeof self !== 'undefined' ? self : this);
