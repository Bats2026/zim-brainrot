/* Brainrot Maker - screens. Everything typed or linked is shown with textContent or drawn on canvas, never innerHTML. */
(function () {
  const T = ZT, M = ZM, { ANIMALS, COUNTRIES } = ZWORLD, { CARDS, EL } = ZC;
  const $ = id => document.getElementById(id), main = $('main');
  const TABS = ['make', 'today', 'legends', 'deck', 'play'], DECK_KEY = 'zbm-deck', DECK_MAX = 50;
  // Real website: links carry ?c=. Inside a preview frame or opened as a file, a link would not work, so copy a code instead.
  let framed = true; try { framed = window.top !== window; } catch (e) { }
  const web = /^https?:$/.test(location.protocol) && !framed && !window.claude;

  let S = { tab: 'make', make: M.recipe({ c: 'zw' }), friend: null };
  let image = null;   // uploaded picture, memory only

  /* ---------- helpers ---------- */
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
    }
    e.append(...kids.flat().filter(k => k != null && k !== false)); return e;
  }
  const btn = (text, cls, onclick, more) => h('button', Object.assign({ type: 'button', class: 'btn ' + cls, onclick }, more), text);
  let toastT;
  function toast(text, ...extra) { clearTimeout(toastT); $('toast').replaceChildren(h('div', {}, h('span', {}, text), ...extra)); toastT = setTimeout(() => $('toast').replaceChildren(), extra.length ? 9000 : 2600); }
  const day = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* ---------- deck storage ---------- */
  function deck() { try { const d = JSON.parse(localStorage.getItem(DECK_KEY) || '[]'); return Array.isArray(d) ? d.filter(x => x && typeof x.id === 'string' && x.recipe) : []; } catch (e) { return []; } }
  function store(d) { try { localStorage.setItem(DECK_KEY, JSON.stringify(d)); return true; } catch (e) { toast(e && e.name === 'SecurityError' ? T.noStore : T.deckQuota); return false; } }
  function save(b, img) {
    const d = deck(); if (d.some(x => x.id === b.id) && !img) { toast(T.saved); return true; }
    const rest = d.filter(x => x.id !== b.id); if (rest.length >= DECK_MAX) { toast(T.deckFull); return false; }
    const keep = { id: b.id, recipe: b.recipe, first: b.first, last: b.last, el: b.el, power: b.power, speed: b.speed, rarity: b.rarity, move: b.move, line: b.line, animal: b.animal, food: b.food, art: ZCard.art(b, img) };
    if (!store([keep, ...rest])) return false; toast(T.saved); return true;
  }

  /* ---------- share and download ---------- */
  function copy(text) {
    const fail = () => { const i = h('input', { type: 'text', value: text, readOnly: true, 'aria-label': T.share }); toast(T.copyFail, i); i.select(); };
    try { navigator.clipboard.writeText(text).then(() => toast(T.copied), fail); } catch (e) { fail(); }
  }
  function share(b) { const code = M.encode(b.recipe); copy(web ? T.shareLine(b.name) + location.origin + location.pathname + '?c=' + code : code); }
  let saver = null; if (window.claude && window.claude.use) { try { window.claude.use('downloads').then(d => { saver = d; }).catch(() => { }); } catch (e) { } }
  function download(b, img) {
    const cv = document.createElement('canvas'); ZCard.draw(cv, b, { scale: 1.5, image: img });
    cv.toBlob(async blob => {
      if (!blob) return toast(T.downloadFail);
      const filename = (b.name.normalize('NFD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brainrot') + '.png';
      try {
        if (saver) { await saver.save({ filename, data: blob }); return toast(T.downloaded); }
        if (!web && location.protocol !== 'file:' && framed) return toast(T.downloadFail);
        const file = new File([blob], filename, { type: 'image/png' });
        if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
        const u = URL.createObjectURL(blob); const a = h('a', { href: u, download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast(T.downloaded);
      } catch (e) { if (!e || e.name !== 'AbortError') toast(T.downloadFail); }
    }, 'image/png');
  }

  /* ---------- card on screen ---------- */
  function cardView(b, img) {
    const cv = h('canvas', { class: 'card pop', role: 'img' }); paint(cv, b, img); ZCard.ready().then(() => { if (cv.isConnected && !cv.dataset.live) paint(cv, b, img); }); return cv;
  }
  function paint(cv, b, img) { ZCard.draw(cv, b, { image: img, scale: Math.min(2, Math.max(1, devicePixelRatio || 1)) * 0.75 }); cv.setAttribute('aria-label', [b.name, EL[b.el].name, T.rarity[b.rarity], T.power + ' ' + b.power, T.speed + ' ' + b.speed, b.move.name + ': ' + b.move.text, b.line].join('. ')); }
  const actions = (b, img) => [
    btn(T.save, 'green', () => save(b(), img())), btn(T.download, '', () => download(b(), img())), btn(web ? T.share : T.shareCode, 'ghost', () => share(b()))];

  /* ---------- Make ---------- */
  function makeView() {
    let b = M.build(S.make); const cv = cardView(b, image); cv.dataset.live = 1;
    const opt = (v, t) => h('option', { value: v }, t);
    const sel = (id, label, onchange) => { const s = h('select', { id, onchange }); return [s, h('label', {}, label, s)]; };
    const inp = (id, label, max, oninput, ph) => { const i = h('input', { type: 'text', id, maxLength: max, placeholder: ph || '', autocomplete: 'off', spellcheck: false, oninput }); return [i, h('label', {}, label, i)]; };
    const [co, coL] = sel('country', T.country, () => { S.make = M.recipe({ c: co.value, s: S.make.s }); lists(); fields(); update(true); });
    const [an, anL] = sel('animal', T.animal, () => { S.make.a = +an.value; S.make.aw = M.country(S.make.c).animals[an.value].word; fields(); update(true); });
    const [fo, foL] = sel('food', T.food, () => { S.make.f = +fo.value; S.make.fw = M.country(S.make.c).foods[fo.value].word; fields(); update(true); });
    const [aw, awL] = inp('animalWord', T.animalWord, M.WORD_MAX, () => { S.make.aw = aw.value; update(); });
    const [fw, fwL] = inp('foodWord', T.foodWord, M.WORD_MAX, () => { S.make.fw = fw.value; update(); });
    const [nm, nmL] = inp('ownName', T.ownName, M.NAME_MAX, () => { S.make.n = nm.value; update(); }, T.ownNamePh);
    COUNTRIES.forEach(c => co.append(opt(c.id, c.flag + ' ' + c.name + ' (' + c.lang + ')')));
    function lists() { const c = M.country(S.make.c); an.replaceChildren(...c.animals.map((a, i) => opt(i, ANIMALS[a.key][0] + ' ' + a.word + ' (' + ANIMALS[a.key][1] + ')'))); fo.replaceChildren(...c.foods.map((f, i) => opt(i, f.emoji + ' ' + f.word + ' (' + f.note + ')'))); }
    function fields() { co.value = S.make.c; an.value = S.make.a; fo.value = S.make.f; aw.value = S.make.aw; fw.value = S.make.fw; nm.value = S.make.n; }
    function update(pop) { b = M.build(S.make); paint(cv, b, image); if (pop) { cv.classList.remove('pop'); void cv.offsetWidth; cv.classList.add('pop'); } }
    const file = h('input', { type: 'file', id: 'picture', accept: 'image/*', hidden: true, onchange: () => {
      const f = file.files[0]; file.value = ''; if (!f) return; const u = URL.createObjectURL(f), im = new Image();
      im.onload = () => { const k = Math.min(1, 1200 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); image = c; URL.revokeObjectURL(u); up.hidden = true; down.hidden = false; update(true); };
      im.onerror = () => { URL.revokeObjectURL(u); toast(T.badImage); }; im.src = u; } });
    const up = btn(T.upload, 'ghost', () => file.click(), { hidden: !!image }), down = btn(T.removeUpload, 'ghost', () => { image = null; up.hidden = false; down.hidden = true; update(true); }, { hidden: !image });
    lists(); fields(); ZCard.ready().then(() => { if (cv.isConnected) update(); });
    const friend = h('input', { type: 'text', id: 'friendCode', placeholder: T.openPh, 'aria-label': T.openTitle, autocomplete: 'off', spellcheck: false });
    return [h('div', { class: 'two' },
      h('div', { class: 'col' }, cv, h('div', { class: 'pair' }, btn(T.remix, 'red', () => { S.make.n = ''; S.make.s = (S.make.s + 1) % M.SUFFIX.length; fields(); update(true); }), btn(T.surprise, '', () => { S.make = M.random(Math.random); image = null; up.hidden = false; down.hidden = true; lists(); fields(); update(true); }))),
      h('form', { onsubmit: e => e.preventDefault() }, h('h1', {}, T.title), h('p', {}, T.tagline), coL, h('div', { class: 'pair' }, anL, foL, awL, fwL), h('p', { class: 'note' }, T.community), nmL,
        ...actions(() => b, () => image), up, down, file, h('p', { class: 'note' }, T.uploadNote),
        h('h2', {}, T.openTitle), friend, btn(T.open, 'ghost', () => { const r = M.decode(friend.value); if (!r) return toast(T.openBad); S.friend = r; S.tab = 'friend'; render(); })))];
  }

  /* ---------- one finished card: today, friend ---------- */
  function soloView(r, title, text, friend) {
    const b = M.build(r), edit = () => { S.make = M.recipe(r); image = null; go('make'); }, fresh = () => { S.make = M.random(Math.random); image = null; go('make'); };
    return [h('div', { class: 'two' }, cardView(b), h('div', { class: 'col' }, h('h1', {}, title), h('p', {}, text),
      friend && btn(T.makeOwn, 'red', fresh), ...actions(() => b, () => null), btn(T.remixThis, 'ghost', edit), !friend && btn(T.makeOwn, 'red', fresh)))];
  }

  /* ---------- legends ---------- */
  const tile = (c, src, a, b, onclick) => h('button', { type: 'button', class: 'tile ' + c.el, onclick }, h('img', { src, alt: '', loading: 'lazy' }), h('b', {}, a), h('span', {}, b), h('small', {}, EL[c.el].icon + ' ' + T.power + ' ' + c.power + ' · ' + T.speed + ' ' + c.speed));
  function details(c, src, name, sub, extra) {
    const beats = EL[c.el].beats, loses = Object.keys(EL).filter(k => EL[k].beats.includes(c.el)), list = a => a.map(k => EL[k].icon + ' ' + EL[k].name).join(', ');
    const dlg = h('dialog', { 'aria-label': name, onclick: e => { if (e.target === dlg) dlg.close(); }, onclose: () => dlg.remove() }, h('div', { class: 'col' }, h('img', { src, alt: '' }), h('h2', {}, name), h('p', {}, sub),
      h('p', {}, EL[c.el].icon + ' ' + EL[c.el].name + ' · ' + T.power + ' ' + c.power + ' · ' + T.speed + ' ' + c.speed),
      h('div', { class: 'mv' }, h('div', { class: 'd' }, c.move.name), c.move.text), h('p', {}, h('i', {}, c.line)),
      beats.length ? h('p', { class: 'note' }, T.beats + ' ' + list(beats) + '. ' + T.loses + ' ' + list(loses) + '.') : null, ...(extra ? extra(() => dlg.close()) : []), btn(T.close, '', () => dlg.close())));
    document.body.append(dlg); dlg.showModal();
  }
  const legendsView = () => [h('div', {}, h('h1', {}, T.legendsTitle), h('p', {}, T.legendsText)),
    h('div', { class: 'grid' }, CARDS.map(c => tile(c, 'clash/img/' + c.id + '.webp', c.shona, c.italian, () => details(c, 'clash/img/' + c.id + '.webp', c.shona + ' ' + c.italian, c.animal + ' · Shona: ' + c.meaning)))), h('p', { class: 'note' }, T.by)];

  /* ---------- deck ---------- */
  function deckView() {
    const d = deck(), head = h('div', {}, h('h1', {}, T.deckTitle), h('p', {}, d.length ? d.length + ' / ' + DECK_MAX + '. ' + T.deckText : T.deckText));
    if (!d.length) return [head, h('div', { class: 'empty' }, h('div', {}, ['tsoko', 'shumba', 'mheni'].map(k => h('img', { src: 'clash/img/' + k + '.webp', alt: '' }))), h('p', {}, T.deckEmpty), btn(T.makeOwn, 'red', () => go('make')))];
    const art = x => /^data:image\/(png|webp|jpeg);base64,[\w+/=]+$/.test(x.art) ? x.art : ZCard.art(M.build(x.recipe));
    return [head, btn(T.playDeck, 'red', () => go('play', 'deck')), h('div', { class: 'grid' }, d.map(x => { const b = M.build(x.recipe); return h('div', { class: 'item' },
      tile(b, art(x), b.first, b.last, () => details(b, art(x), b.name, T.rarity[b.rarity] + ' · ' + b.animal + ' + ' + b.food, close => [btn(T.remixThis, 'ghost', () => { close(); S.make = M.recipe(x.recipe); image = null; go('make'); }), btn(web ? T.share : T.shareCode, 'ghost', () => { close(); share(b); })])),
      h('button', { type: 'button', class: 'x', 'aria-label': T.remove + ' ' + b.name, onclick: () => { const now = deck(), i = now.findIndex(y => y.id === x.id); if (i < 0) return; const [gone] = now.splice(i, 1); if (!store(now)) return; render(); toast(b.name + ' ' + T.removed, h('button', { type: 'button', onclick: () => { const back = deck(); back.splice(i, 0, gone); store(back); $('toast').replaceChildren(); if (S.tab === 'deck') render(); } }, T.undo)); } }, T.remove)); }))];
  }
  let playArg = '';
  const playView = () => [h('iframe', { src: 'clash/index.html' + (playArg ? '#' + playArg : ''), title: 'Zim Italian Brainrot Clash', allow: 'clipboard-write; autoplay' })];

  /* ---------- routing ---------- */
  function go(tab, arg) { playArg = arg || ''; S.tab = tab; if (location.hash !== '#' + tab) { try { history.pushState(null, '', '#' + tab); } catch (e) { } } render(); }
  function render() {
    const v = S.tab === 'today' ? soloView(M.daily(day()), T.todayTitle, T.todayText) : S.tab === 'friend' && S.friend ? soloView(S.friend, T.friendTitle, T.friendText, true) : S.tab === 'legends' ? legendsView() : S.tab === 'deck' ? deckView() : S.tab === 'play' ? playView() : makeView();
    main.className = S.tab === 'play' ? 'full' : ''; main.replaceChildren(...v); window.scrollTo(0, 0);
    $('tabs').querySelectorAll('a').forEach(a => { if (a.dataset.tab === S.tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  const fromHash = () => { const t = location.hash.slice(1); return TABS.includes(t) ? t : null; };
  $('brand').textContent = T.footer;
  $('tabs').append(...TABS.map(t => h('a', { href: '#' + t, 'data-tab': t, onclick: e => { e.preventDefault(); go(t); } }, T.tabs[t])));
  $('tabs').querySelectorAll('a').forEach((a, i) => { a.dataset.tab = TABS[i]; });
  $('brand').addEventListener('click', e => { e.preventDefault(); go('make'); });
  $('music').addEventListener('click', () => ZTheme.toggle());
  ZTheme.subscribe(on => { $('music').textContent = (on ? '🔊 ' : '🔇 ') + T.music; $('music').setAttribute('aria-pressed', on); });
  for (const ev of ['hashchange', 'popstate']) window.addEventListener(ev, () => { const t = fromHash(); if (t && t !== S.tab) { S.tab = t; playArg = ''; render(); } });

  function boot(d) {
    const link = M.decode(location.search);
    if (d && d.S) { S = { tab: d.S.tab, make: M.recipe(d.S.make), friend: d.S.friend ? M.recipe(d.S.friend) : null }; if (S.tab !== 'friend' && !TABS.includes(S.tab)) S.tab = 'make'; }
    else if (link && !location.hash) { S.friend = link; S.tab = 'friend'; } else S.tab = fromHash() || 'make';
    render();
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ S }));
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
})();
