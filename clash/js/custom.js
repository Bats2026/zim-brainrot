/* Brings characters saved in the Brainrot Maker (My Deck) into Clash. Rules are untouched:
   custom cards use the same elements, stats and move types as the 25 legends.
   Saved data is checked and clamped here because it comes from browser storage. */
(function () {
  const KEY = 'zbm-deck', BY = ZE.BY, MOVES = { boost: [2, 3], drain: [2, 2], tiewin: [0, 0], shield: [0, 0], streak: [2, 2], comeback: [3, 3] };
  const num = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(+v) || lo)), txt = (v, n) => Array.from(typeof v === 'string' ? v : '').slice(0, n).join('');
  function load() {
    let d = []; try { d = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { }
    const out = [];
    (Array.isArray(d) ? d.slice(0, 50) : []).forEach(x => {
      if (!x || !/^u[0-9a-f]{1,8}$/.test(x.id) || !ZC.EL[x.el] || x.el === 'royal' || !x.move || !MOVES[x.move.type]) return;
      if (!/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(x.art)) return;
      const [lo, hi] = MOVES[x.move.type];
      const c = { id: x.id, custom: true, shona: txt(x.first, 24) || '?', italian: txt(x.last, 28), animal: txt(x.animal, 24), food: txt(x.food, 40), meaning: '', el: x.el, power: num(x.power, 4, 7), speed: num(x.speed, 2, 10),
        move: { name: txt(x.move.name, 40), type: x.move.type, n: num(x.move.n, lo, hi), text: txt(x.move.text, 60) }, line: txt(x.line, 90), art: x.art };
      BY[c.id] = c; out.push(c);
    });
    return out;
  }
  window.ZCustom = { load };
})();
