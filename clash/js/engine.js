/* Zim Brainrot Clash - rules engine (pure functions, no DOM). */
(function (root) {
  const Z = (typeof module !== 'undefined' && module.exports) ? require('./cards.js') : root.ZC;
  const { CARDS, EL } = Z;
  const BY = {}; CARDS.forEach(c => BY[c.id] = c);
  const HAND = 6, ROUNDS = 5, WIN = 3, BURST = 3, ADV = 3;

  function hashStr(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(arr, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function beats(a, b) { return EL[a].beats.indexOf(b) >= 0; }

  // myCards (optional): ids for player 1's hand; any empty places are filled from the shuffled legends
  function newMatch(mode, seedStr, level, myCards) {
    const seed = hashStr(String(seedStr));
    const r = rng(seed);
    const ids = shuffle(CARDS.map(c => c.id), r);
    return { mode, seedStr: String(seedStr), seed, level: level || 'hard',
      hands: [(myCards || []).concat(ids).slice(0, HAND), ids.slice(HAND, HAND * 2)],
      used: [[], []], bursts: [1, 1], wins: [0, 0], round: 0, history: [],
      picks: [null, null], phase: 'pick0', n: 0 };
  }

  // a, b: {id, burst}; ctx: {wins:[a,b], last: 0|1|null (winner of previous round)}; r: rng for coin flips
  function resolve(a, b, ctx, r) {
    const P = [a, b], cs = [BY[a.id], BY[b.id]], parts = [[], []], tot = [0, 0];
    const noDis = i => cs[i].move.type === 'shield' || cs[i].move.type === 'crown';
    for (let s = 0; s < 2; s++) {
      const o = 1 - s, c = cs[s], m = c.move;
      let t = c.power; parts[s].push({ k: 'Power', v: c.power });
      if (beats(c.el, cs[o].el) && !noDis(o)) { const v = m.type === 'surge' ? ADV * 2 : ADV; t += v; parts[s].push({ k: 'Element edge', v }); }
      if (m.type === 'boost') { t += m.n; parts[s].push({ k: m.name, v: m.n }); }
      if (m.type === 'streak' && ctx.last === s) { t += m.n; parts[s].push({ k: m.name, v: m.n }); }
      if (m.type === 'comeback' && ctx.wins[s] < ctx.wins[o]) { t += m.n; parts[s].push({ k: m.name, v: m.n }); }
      if (P[s].burst) { t += BURST; parts[s].push({ k: 'Brainrot Burst', v: BURST }); }
      tot[s] = t;
    }
    for (let s = 0; s < 2; s++) { const m = cs[s].move; if (m.type === 'drain') { const o = 1 - s; const dv = Math.min(m.n, tot[o]); tot[o] -= dv; parts[o].push({ k: m.name + ' (opp.)', v: -dv }); } }
    let winner, tie = null;
    if (tot[0] !== tot[1]) winner = tot[0] > tot[1] ? 0 : 1;
    else {
      const tw = i => cs[i].move.type === 'tiewin' || cs[i].move.type === 'crown';
      if (tw(0) !== tw(1)) { winner = tw(0) ? 0 : 1; tie = 'tiewin'; }
      else if (cs[0].speed !== cs[1].speed) { winner = cs[0].speed > cs[1].speed ? 0 : 1; tie = 'speed'; }
      else { winner = r() < 0.5 ? 0 : 1; tie = 'coin'; }
    }
    return { totals: tot, parts, winner, tie };
  }

  function cpuChoose(state, side, r) {
    const hard = state.level !== 'easy';
    const hand = state.hands[side].filter(id => state.used[side].indexOf(id) < 0);
    const o = 1 - side;
    // what the opponent could still hold: any card not used by them and not in my hand
    const pool = CARDS.map(c => c.id).filter(id => state.used[o].indexOf(id) < 0 && state.hands[side].indexOf(id) < 0);
    const last = state.history.length ? state.history[state.history.length - 1].winner : null;
    const ctxFor = s => ({ wins: s === 0 ? [state.wins[0], state.wins[1]] : [state.wins[1], state.wins[0]], last: last === null ? null : (last === side ? s : 1 - s) });
    const left = ROUNDS - state.round;
    let best = null;
    const scored = hand.map(id => {
      let w = 0;
      pool.forEach(oid => {
        const A = { id, burst: false }, B = { id: oid, burst: false };
        const res = side === 0 ? resolve(A, B, ctxFor(0), () => 0.5) : resolve(B, A, ctxFor(0), () => 0.5);
        w += (res.winner === side ? 1 : 0);
      });
      const p = w / pool.length;
      const strength = BY[id].power + BY[id].speed * 0.3;
      return { id, p, v: p - (hard ? 0.02 * strength * Math.max(0, left - 1) / 4 : 0) + (r() - 0.5) * (hard ? 0.12 : 2) };
    });
    scored.sort((x, y) => y.v - x.v);
    best = scored[0];
    let burst = false;
    if (state.bursts[side] > 0) {
      if (hard) {
        const behind = state.wins[side] < state.wins[o], closing = state.wins[o] === WIN - 1 || left <= 2;
        burst = (best.p > 0.3 && best.p < 0.72 && (closing || behind || r() < 0.18)) || (left === 1);
      } else burst = r() < 0.2;
    }
    return { id: best.id, burst };
  }

  const api = { BY, HAND, ROUNDS, WIN, BURST, ADV, hashStr, rng, shuffle, newMatch, resolve, cpuChoose, beats };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ZE = api;
})(typeof self !== 'undefined' ? self : this);
