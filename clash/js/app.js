/* Zim Italian Brainrot Clash - screens and flow. */
(function () {
  const { CARDS, EL } = ZC, E = ZE, BY = E.BY;
  const app = document.getElementById('app');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = id => BY[id].custom ? BY[id].art : 'img/' + id + '.webp';
  let inMaker = false; try { inMaker = window.parent !== window && !!window.parent.ZTheme; } catch (e) { }
  const LEVEL = { easy: 'Easy CPU', hard: 'Hard CPU' };
  const ELKEYS = ['fire', 'water', 'earth', 'storm', 'moon', 'royal'];

  let S = { screen: 'title', level: 'hard', match: null, view: { sel: null, burst: false, filter: 'all', detail: null, code: '', copied: false, team: [] } };

  /* ---------- stats (this browser only) ---------- */
  function loadStats() { try { return JSON.parse(localStorage.getItem('zbc-stats') || '{}'); } catch (e) { return {}; } }
  function saveStats(s) { try { localStorage.setItem('zbc-stats', JSON.stringify(s)); } catch (e) { } }
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function randCode() { return Math.random().toString(36).slice(2, 8); }

  /* ---------- small view helpers ---------- */
  function mini(id, o) {
    o = o || {}; const c = BY[id];
    return '<button class="mini el-' + c.el + (o.sel ? ' sel' : '') + (o.used ? ' used' : '') + '" data-' + (o.attr || 'pick') + '="' + id + '" aria-label="' + esc(c.shona + ' ' + c.italian) + '">' +
      '<span class="eli">' + EL[c.el].icon + '</span><img src="' + img(id) + '" alt="" loading="lazy">' +
      '<span class="nm">' + esc(c.shona) + '</span><span class="it">' + esc(c.italian) + '</span>' +
      '<span class="st"><span>PWR ' + c.power + '</span><span>SPD ' + c.speed + '</span></span></button>';
  }
  function chip(el) { return '<span class="chip el-' + el + '">' + EL[el].icon + ' ' + EL[el].name + '</span>'; }
  function moveBox(c) { return '<div class="move"><b>' + esc(c.move.name) + '</b><br>' + esc(c.move.text) + '</div>'; }
  function matchups(el) {
    if (el === 'royal') return 'Royal has no element weakness and no edge.';
    const beats = EL[el].beats, loses = Object.keys(EL).filter(k => EL[k].beats.indexOf(el) >= 0);
    return 'Beats ' + beats.map(k => EL[k].icon).join(' ') + ' &nbsp;·&nbsp; Loses to ' + loses.map(k => EL[k].icon).join(' ');
  }
  function bigCard(id, o) {
    o = o || {}; const c = BY[id];
    return '<div class="big el-' + c.el + (o.cls ? ' ' + o.cls : '') + '">' + chip(c.el) +
      '<img src="' + img(id) + '" alt="' + esc(c.shona + ' ' + c.italian) + '">' +
      '<div class="nm">' + esc(c.shona) + '</div><div class="it">' + esc(c.italian) + '</div>' +
      (o.full ? '<div class="small muted">' + esc(c.animal) + (c.custom ? ' + ' + esc(c.food) : ' · Shona: ' + esc(c.meaning)) + '</div>' : '') +
      '<div class="statrow"><span class="stat">PWR ' + c.power + '</span><span class="stat">SPD ' + c.speed + '</span></div>' +
      (o.full ? moveBox(c) + '<p class="small muted" style="margin:8px 0 0"><i>' + esc(c.line) + '</i></p><p class="small" style="margin:6px 0 0">' + matchups(c.el) + '</p>' : '') +
      (o.extra || '') + '</div>';
  }

  /* ---------- title ---------- */
  function titleView() {
    const st = loadStats(), d = today(), dr = (st.daily || {})[d];
    const strip = CARDS.map(c => '<img src="' + img(c.id) + '" alt="">').join('');
    const mine = ZCustom.load().length;
    return '<div class="zig r"></div><div class="zig g"></div><div class="zig y"></div>' + musicBtn() +
      '<div class="logo"><div class="disp a">Zim Italian<br>Brainrot Clash</div><div class="disp b">25 legends. 5 rounds. One crown.</div></div>' +
      '<div class="parade"><div class="track">' + strip + strip + '</div></div>' +
      '<div class="stack">' +
      '<div class="seg" role="group" aria-label="CPU level"><button data-level="easy" class="' + (S.level === 'easy' ? 'on' : '') + '">Easy CPU</button><button data-level="hard" class="' + (S.level === 'hard' ? 'on' : '') + '">Hard CPU</button></div>' +
      '<button class="btn red" data-act="cpu">Play vs CPU</button>' +
      '<button class="btn green" data-act="pvp">Pass &amp; Play (2 players)</button>' +
      '<button class="btn" data-act="team">My Deck vs CPU' + (mine ? ' (' + mine + ')' : '') + '</button>' +
      '<button class="btn" data-act="daily">Daily Challenge · ' + d + (dr ? ' · done ' + esc(dr.score) : '') + '</button>' +
      '<button class="btn ghost" data-act="challenge">Challenge a friend (code)</button>' +
      '<div class="row"><button class="btn ghost" data-act="roster">Roster (25)</button><button class="btn ghost" data-act="how">How to play</button></div>' +
      '<div class="statline"><span class="pill">Wins ' + (st.w || 0) + '</span><span class="pill">Losses ' + (st.l || 0) + '</span><span class="pill">Streak ' + (st.streak || 0) + '</span><span class="pill">Best streak ' + (st.best || 0) + '</span></div>' +
      (inMaker ? '' : '<a class="btn ghost" href="../index.html">Make your own brainrot</a>') + '<div class="small muted center">Stats are saved in this browser only.</div></div>';
  }

  function musicBtn() { return inMaker ? '' : '<button class="music" data-act="music" aria-pressed="' + ZTheme.on + '">' + (ZTheme.on ? '🔊' : '🔇') + ' Music</button>'; }

  /* ---------- pick a team from My Deck ---------- */
  function teamView() {
    const all = ZCustom.load(), team = S.view.team = S.view.team.filter(id => all.some(c => c.id === id));
    if (!all.length) return topbar('My Deck vs CPU') + '<div class="panel stack"><div>No characters saved yet. Make one in the Brainrot Maker, press <b>Add to My Deck</b>, then come back to battle with it.</div>' + (inMaker ? '' : '<a class="btn red" href="../index.html">Open the Brainrot Maker</a>') + '</div>';
    return topbar('My Deck vs CPU') + '<div class="tip">Pick up to ' + E.HAND + '. Empty places are filled with random legends.</div><div class="grid">' + all.map(c => mini(c.id, { attr: 'team', sel: team.indexOf(c.id) >= 0 })).join('') + '</div>' +
      '<div class="stack" style="margin-top:16px"><button class="btn red" data-act="startteam"' + (team.length ? '' : ' disabled') + '>Battle with ' + team.length + ' of ' + E.HAND + '</button></div>';
  }

  /* ---------- how to play ---------- */
  function howView() {
    const rows = ['fire', 'water', 'earth', 'storm', 'moon'].map(k => '<tr><td>' + chip(k) + '</td><td>' + EL[k].beats.map(x => EL[x].icon).join(' ') + '</td><td>' + Object.keys(EL).filter(x => EL[x].beats.indexOf(k) >= 0).map(x => EL[x].icon).join(' ') + '</td></tr>').join('');
    return topbar('How to play') + '<div class="panel"><ol class="rules" style="padding-left:18px;margin:0">' +
      '<li>Each player is dealt <b>6 of the 25 characters</b>. You play <b>5 rounds</b>, one card per round. Each card can be played once.</li>' +
      '<li>Both players pick in secret, then cards flip. Highest <b>total</b> wins the round. <b>First to 3 rounds wins.</b></li>' +
      '<li>Total = <b>Power</b> + <b>element edge (+3)</b> + the card\'s <b>special move</b>.</li>' +
      '<li><b>Brainrot Burst</b>: once per match, add <b>+3</b> to the card you are locking in. Use it when you can\'t see the opponent\'s card. Bluff well.</li>' +
      '<li>Ties go to a card that <i>wins ties</i>, then to higher <b>Speed</b>, then a coin toss.</li>' +
      '<li><b>Shumba Spaghettumba</b> (the lion king) has no element weakness and wins ties.</li></ol>' +
      '<table style="width:100%;margin-top:10px;border-collapse:collapse;font-size:.95rem"><tr><th align="left">Element</th><th align="left">Beats</th><th align="left">Loses to</th></tr>' + rows + '</table>' +
      '<p class="small muted">Daily Challenge: everyone gets the same deal that day. Challenge codes let a friend replay your exact hands and see if they can beat your score. My Deck vs CPU uses the same rules with characters from the Brainrot Maker.</p></div>' +
      '<div style="height:12px"></div><button class="btn" data-act="home">Back</button>';
  }
  function topbar(t) { return '<div class="top"><button class="x" data-act="home" aria-label="Back">✕</button><h2 class="disp">' + esc(t) + '</h2></div>'; }

  /* ---------- roster ---------- */
  function rosterView() {
    const f = S.view.filter;
    const chips = '<div class="chips"><button data-filter="all" class="' + (f === 'all' ? 'on' : '') + '">All 25</button>' + ELKEYS.map(k => '<button data-filter="' + k + '" class="' + (f === k ? 'on' : '') + '">' + EL[k].icon + ' ' + EL[k].name + '</button>').join('') + '</div>';
    const list = CARDS.filter(c => f === 'all' || c.el === f);
    let modal = '';
    if (S.view.detail) modal = '<div class="modal" data-act="closedetail"><div class="inner" data-stop="1">' + bigCard(S.view.detail, { full: true }) + '<div style="height:10px"></div><button class="btn" data-act="closedetail">Close</button></div></div>';
    return topbar('Roster') + chips + '<div class="grid">' + list.map(c => mini(c.id, { attr: 'detail' })).join('') + '</div>' + modal;
  }

  /* ---------- challenge by code ---------- */
  function challengeView() {
    return topbar('Challenge a friend') + '<div class="panel stack"><div>Type any code. Everyone who uses the <b>same code</b> gets the <b>same hands</b> and the same CPU opponent, so scores are comparable.</div>' +
      '<input class="code" id="code" maxlength="24" placeholder="e.g. dovi-vs-nzou" value="' + esc(S.view.code) + '" autocomplete="off" autocapitalize="off">' +
      '<button class="btn red" data-act="startcode">Play this code</button>' +
      '<div class="small muted">Today\'s daily code: <b>daily-' + today() + '</b></div></div>';
  }

  /* ---------- match flow ---------- */
  // Easy-CPU matches carry "easy-" in their code, so a friend who types it meets the same opponent.
  function newCode() { return (S.level === 'easy' ? 'easy-' : '') + randCode(); }
  function start(mode, seedStr) {
    if (mode === 'team') ZCustom.load();
    const m = E.newMatch(mode, seedStr, mode !== 'daily' && seedStr.indexOf('easy-') === 0 ? 'easy' : 'hard', mode === 'team' ? S.view.team : null);
    ZTheme.start();
    m.names = mode === 'pvp' ? ['Player 1', 'Player 2'] : ['You', 'CPU'];
    m.turn = 0; m.coverFor = 0; m.phase = mode === 'pvp' ? 'cover' : 'pick';
    S.match = m; S.screen = 'match'; S.view.sel = null; S.view.burst = false; S.view.copied = false; render();
  }
  function lock() {
    const m = S.match, side = m.turn, v = S.view; if (!v.sel) return;
    m.picks[side] = { id: v.sel, burst: !!(v.burst && m.bursts[side] > 0) };
    v.sel = null; v.burst = false;
    if (m.mode === 'pvp') { if (side === 0) { m.phase = 'cover'; m.coverFor = 1; m.turn = 1; } else reveal(); }
    else { m.picks[1] = E.cpuChoose(m, 1, E.rng(E.hashStr(m.seedStr + ':cpu:' + m.round))); reveal(); }
    render();
  }
  function reveal() {
    const m = S.match, last = m.history.length ? m.history[m.history.length - 1].winner : null;
    const res = E.resolve(m.picks[0], m.picks[1], { wins: [m.wins[0], m.wins[1]], last: last }, E.rng(E.hashStr(m.seedStr + ':coin:' + m.round)));
    m.used[0].push(m.picks[0].id); m.used[1].push(m.picks[1].id);
    m.picks.forEach((p, i) => { if (p.burst) m.bursts[i]--; });
    m.wins[res.winner]++;
    m.history.push({ cards: [m.picks[0].id, m.picks[1].id], bursts: [!!m.picks[0].burst, !!m.picks[1].burst], winner: res.winner, res: res });
    m.phase = 'reveal';
  }
  function nextRound() {
    const m = S.match; m.round++;
    if (m.wins[0] >= E.WIN || m.wins[1] >= E.WIN || m.round >= E.ROUNDS) { finish(); return; }
    m.picks = [null, null]; m.turn = 0;
    m.phase = m.mode === 'pvp' ? 'cover' : 'pick'; m.coverFor = 0; render();
  }
  function finish() {
    const m = S.match; m.phase = 'end'; S.screen = 'result';
    if (m.mode !== 'pvp') {
      const st = loadStats(), won = m.wins[0] > m.wins[1];
      if (won) { st.w = (st.w || 0) + 1; st.streak = (st.streak || 0) + 1; st.best = Math.max(st.best || 0, st.streak); } else { st.l = (st.l || 0) + 1; st.streak = 0; }
      if (m.mode === 'daily') { st.daily = st.daily || {}; const d = today(); if (!st.daily[d]) st.daily[d] = { score: m.wins[0] + '-' + m.wins[1] }; }
      saveStats(st);
    }
    render();
  }

  function topScore(m) {
    const pips = i => Array.from({ length: E.WIN }, (_, k) => '<span class="pip' + (k < m.wins[i] ? ' f' : '') + '"></span>').join('');
    return '<div class="scorebar"><div class="who"><span class="nm">' + esc(m.names[0]) + '</span><div class="pips">' + pips(0) + '</div><span class="bursttag">' + (m.bursts[0] ? '🔥 Burst ready' : 'Burst used') + '</span></div>' +
      '<div class="mid">Round ' + Math.min(m.round + 1, E.ROUNDS) + '/' + E.ROUNDS + '<div class="small" style="font-family:Nunito">first to ' + E.WIN + '</div></div>' +
      '<div class="who"><span class="nm">' + esc(m.names[1]) + '</span><div class="pips">' + pips(1) + '</div><span class="bursttag">' + (m.bursts[1] ? '🔥 Burst ready' : 'Burst used') + '</span></div></div>';
  }
  function strip(m, side) {
    const u = m.used[side];
    return '<div class="used-strip"><span class="muted">' + esc(m.names[side]) + ' played:</span>' + (u.length ? u.map(id => '<img src="' + img(id) + '" alt="' + esc(BY[id].shona) + '">').join('') : '<span class="muted">nothing yet</span>') + '</div>';
  }

  function matchView() {
    const m = S.match, v = S.view;
    const head = '<div class="top"><button class="x" data-act="home" aria-label="Quit match">✕</button><h2 class="disp">Clash</h2></div>' + topScore(m);
    if (m.phase === 'cover') {
      const n = m.names[m.coverFor];
      return head + '<div class="cover"><h2 class="disp">Pass to ' + esc(n) + '</h2><div class="muted">' + esc(m.names[1 - m.coverFor]) + ', look away. Hands are secret.</div><button class="btn green" data-act="uncover">I\'m ' + esc(n) + ' · show my hand</button></div>';
    }
    if (m.phase === 'pick') {
      const side = m.turn, hand = m.hands[side], sel = v.sel;
      const arena = '<div class="arena"><div>' + strip(m, 1 - side) + '<div class="back ready">?</div></div><div class="vs">VS</div><div>' + strip(m, side) +
        (sel ? bigCard(sel, { cls: 'flip', extra: '' }) : '<div class="back">Pick</div>') + '</div></div>';
      const selBox = sel ? '<div class="panel">' + moveBox(BY[sel]) + '<div class="small" style="margin-top:6px">' + matchups(BY[sel].el) + '</div></div>' : '<div class="tip">Tap a card in your hand. Counter their element, or save your strongest for later.</div>';
      const handHtml = '<div class="hand">' + hand.map(id => mini(id, { sel: sel === id, used: m.used[side].indexOf(id) >= 0 })).join('') + '</div>';
      const burstOn = v.burst && m.bursts[side] > 0;
      const burstBtn = '<button class="btn ' + (burstOn ? 'red' : 'ghost') + '" data-act="burst"' + (m.bursts[side] ? '' : ' disabled') + '>🔥 Brainrot Burst +3 · ' + (m.bursts[side] ? (burstOn ? 'ON' : 'off') : 'used') + '</button>';
      return head + (m.mode === 'pvp' ? '<div class="banner">' + esc(m.names[side]) + ': choose your card</div>' : '') + arena + selBox + handHtml +
        '<div class="stack">' + burstBtn + '<button class="btn green" data-act="lock"' + (sel ? '' : ' disabled') + '>Lock in</button></div>';
    }
    if (m.phase === 'reveal') {
      const h = m.history[m.history.length - 1], r = h.res, w = h.winner;
      const col = i => bigCard(h.cards[i], { cls: 'flip ' + (w === i ? 'win' : 'lose'), extra: (h.bursts[i] ? '<div class="small" style="color:var(--red)">🔥 BURST</div>' : '') +
        '<ul class="tally">' + r.parts[i].map(p => '<li class="' + (p.v < 0 ? 'neg' : '') + '"><span>' + esc(p.k) + '</span><span>' + (p.v > 0 && p.k !== 'Power' ? '+' : '') + p.v + '</span></li>').join('') + '</ul><div class="total">' + r.totals[i] + '</div>' });
      const youWin = m.mode !== 'pvp' ? (w === 0) : null;
      const msg = m.mode === 'pvp' ? esc(m.names[w]) + ' takes the round!' : (youWin ? 'You win the round!' : 'CPU takes the round');
      const tie = r.tie === 'tiewin' ? 'Tied totals: a "wins ties" move decides it.' : r.tie === 'speed' ? 'Tied totals: higher Speed decides it.' : r.tie === 'coin' ? 'Tied totals and Speed: coin toss!' : '';
      const over = m.wins[0] >= E.WIN || m.wins[1] >= E.WIN || m.round + 1 >= E.ROUNDS;
      return head + '<div class="banner ' + (m.mode === 'pvp' ? '' : (youWin ? 'good' : 'bad')) + '">' + msg + '</div>' + (tie ? '<div class="tip">' + tie + '</div>' : '') +
        '<div class="arena"><div class="center small">' + esc(m.names[0]) + col(0) + '</div><div class="vs">VS</div><div class="center small">' + esc(m.names[1]) + col(1) + '</div></div>' +
        '<button class="btn red" data-act="next">' + (over ? 'See final result' : 'Next round →') + '</button>';
    }
    return head;
  }

  /* ---------- result ---------- */
  function shareText(m) {
    const won = m.wins[0] > m.wins[1], em = m.history.map(h => h.winner === 0 ? '✅' : '❌').join('');
    const score = m.wins[0] + '–' + m.wins[1];
    if (m.mode === 'team') return '🦁🍝 Zim Italian Brainrot Clash\nMy own characters ' + (won ? 'beat' : 'lost to') + ' the ' + LEVEL[m.level] + ' ' + score + '\n' + em + '\nTeam: ' + S.view.team.map(id => (BY[id].shona + ' ' + BY[id].italian).trim()).join(', ');
    const label = m.mode === 'daily' ? 'Daily ' + m.seedStr.replace('daily-', '') : 'Code ' + m.seedStr;
    return '🦁🍝 Zim Italian Brainrot Clash\n' + label + ' · ' + (won ? 'I won ' : 'I lost ') + m.wins[0] + '–' + m.wins[1] + '\n' + em + '\nBeat my score with the same hands: enter code "' + m.seedStr + '" under Challenge a friend.';
  }
  function resultView() {
    const m = S.match, pvp = m.mode === 'pvp';
    const won = m.wins[0] > m.wins[1];
    const title = pvp ? esc(m.names[won ? 0 : 1]) + ' wins!' : (won ? 'You win!' : 'CPU wins');
    const heroId = (function () { const hs = m.history.filter(h => h.winner === (won ? 0 : 1)); const side = won ? 0 : 1; return hs.length ? hs[0].cards[side] : 'shumba'; })();
    const rows = m.history.map((h, i) => '<div class="row" style="gap:6px"><span class="disp small">R' + (i + 1) + '</span><img src="' + img(h.cards[0]) + '" alt="" style="height:34px"><span>' + esc(BY[h.cards[0]].shona) + ' <b>' + h.res.totals[0] + '</b></span><span class="muted">vs</span><span><b>' + h.res.totals[1] + '</b> ' + esc(BY[h.cards[1]].shona) + '</span><img src="' + img(h.cards[1]) + '" alt="" style="height:34px;margin-left:auto"></div>').join('');
    const share = pvp ? '' : '<div class="hist">' + m.history.map(h => h.winner === 0 ? '✅' : '❌').join('') + '</div>' +
      '<textarea class="share" id="share" readonly>' + esc(shareText(m)) + '</textarea><button class="btn" data-act="copy">' + (S.view.copied ? 'Copied!' : 'Copy to share') + '</button>';
    return '<div class="zig r"></div><div class="zig g"></div><div class="banner ' + (pvp ? '' : (won ? 'good' : 'bad')) + '" style="font-size:1.6rem">' + title + '</div>' +
      '<div class="center disp" style="font-size:2rem">' + m.wins[0] + ' – ' + m.wins[1] + '</div>' +
      '<div style="max-width:260px;margin:10px auto">' + bigCard(heroId, { cls: 'win' }) + '</div>' +
      '<div class="stack"><div class="panel stack" style="gap:6px">' + rows + '</div>' + share +
      '<button class="btn red" data-act="again">Play again</button><button class="btn ghost" data-act="home">Home</button></div>';
  }

  /* ---------- render + events ---------- */
  let lastScreen = '';
  function render() {
    const keepScroll = window.scrollY;
    app.innerHTML = S.screen === 'title' ? titleView() : S.screen === 'how' ? howView() : S.screen === 'roster' ? rosterView() :
      S.screen === 'challenge' ? challengeView() : S.screen === 'team' ? teamView() : S.screen === 'match' ? matchView() : S.screen === 'result' ? resultView() : titleView();
    if (S.screen === 'match' && S.match.phase === 'pick') { const s = app.querySelector('.mini.sel'); if (s && s.scrollIntoView) { try { s.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { } } }
    if (S.screen === 'roster' || S.screen === 'team') window.scrollTo(0, keepScroll); else if (S.screen !== lastScreen) window.scrollTo(0, 0);
    lastScreen = S.screen;
    const code = document.getElementById('code'); if (code) code.addEventListener('input', () => { S.view.code = code.value; });
  }
  app.addEventListener('click', e => {
    const t = e.target.closest('[data-act],[data-pick],[data-level],[data-filter],[data-detail],[data-team]'); if (!t) return;
    if (t.classList.contains('modal') && e.target.closest('.inner')) return;
    const d = t.dataset;
    if (d.level) { S.level = d.level; render(); return; }
    if (d.filter) { S.view.filter = d.filter; render(); return; }
    if (d.detail) { S.view.detail = d.detail; render(); return; }
    if (d.team) { const v = S.view.team, i = v.indexOf(d.team); if (i >= 0) v.splice(i, 1); else if (v.length < E.HAND) v.push(d.team); render(); return; }
    if (d.pick) { S.view.sel = (S.view.sel === d.pick ? null : d.pick); render(); return; }
    switch (d.act) {
      case 'home': S.screen = 'title'; S.match = null; S.view.detail = null; render(); break;
      case 'cpu': start('cpu', newCode()); break;
      case 'team': S.screen = 'team'; if (!S.view.team.length) S.view.team = ZCustom.load().slice(0, E.HAND).map(c => c.id); render(); break;
      case 'startteam': start('team', newCode()); break;
      case 'music': ZTheme.toggle(); break;
      case 'pvp': start('pvp', randCode()); break;
      case 'daily': start('daily', 'daily-' + today()); break;
      case 'challenge': S.screen = 'challenge'; render(); break;
      case 'startcode': { const c = (S.view.code || '').trim().toLowerCase(); if (c) start('code', c); break; }
      case 'roster': S.screen = 'roster'; render(); break;
      case 'how': S.screen = 'how'; render(); break;
      case 'closedetail': S.view.detail = null; render(); break;
      case 'uncover': S.match.phase = 'pick'; render(); break;
      case 'burst': S.view.burst = !S.view.burst; render(); break;
      case 'lock': lock(); break;
      case 'next': nextRound(); break;
      case 'again': { const m = S.match; if (m.mode === 'pvp') start('pvp', randCode()); else if (m.mode === 'cpu' || m.mode === 'team') start(m.mode, newCode()); else start(m.mode, m.seedStr); break; }
      case 'copy': {
        const ta = document.getElementById('share'); const txt = ta ? ta.value : '';
        let ok = false; try { if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => { S.view.copied = true; render(); }).catch(() => { }); ok = !!navigator.clipboard; } catch (er) { }
        if (!ok && ta) { ta.focus(); ta.select(); }
        break;
      }
    }
  });
  function startApp(d) {
    ZCustom.load();
    if (d && d.S && d.S.screen) { S = Object.assign(S, d.S); S.view.team = S.view.team || []; if (S.match && [].concat(S.match.hands[0], S.match.hands[1]).some(id => !BY[id])) { S.match = null; S.screen = 'title'; } }
    else if (location.hash === '#deck') { S.screen = 'team'; S.view.team = ZCustom.load().slice(0, E.HAND).map(c => c.id); }
    render(); ZTheme.subscribe(() => { if (S.screen === 'title') render(); });
  }
  // Embedded in the Maker, the host's restore signal never arrives, so start straight away.
  const hot = !inMaker && window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ S: S }));
  if (hot && hot.ready) hot.ready(startApp); else startApp((hot && hot.data) || {});
})();
