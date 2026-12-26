/* Theme tune player, shared by the Maker and Clash.
   audio/theme.mp3 is one 4-bar loop (7.619 s at 126 BPM) with 0.3 s of the same loop on each side,
   so looping between LEAD and LEAD+LOOP is seamless even though MP3 adds padding.
   To swap the tune: replace the file and set LEAD = 0, LOOP = 0 to loop the whole file. */
(function () {
  const LEAD = 0.15, LOOP = 336000 / 44100, VOLUME = 0.45;
  const url = new URL('../audio/theme.mp3', document.currentScript.src).href;
  // Inside the Maker, Clash uses the Maker's player so the tune never doubles up.
  try { if (window.parent !== window && window.parent.ZTheme) { window.ZTheme = window.parent.ZTheme; return; } } catch (e) { }
  let ctx = null, gain = null, el = null, on = false, loading = null; const subs = [];
  const pref = v => { try { if (v === undefined) return localStorage.getItem('zbc-music'); localStorage.setItem('zbc-music', v); } catch (e) { return null; } };
  function load() {
    return loading || (loading = fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).then(buf => {
      gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
      const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
      if (LOOP && buf.duration > LEAD + LOOP) { s.loopStart = LEAD; s.loopEnd = LEAD + LOOP; }
      s.connect(gain); s.start(0, s.loopStart);
    }).catch(() => { el = new Audio(url); el.loop = true; el.volume = VOLUME; }));   // file:// has no fetch
  }
  function apply() {
    if (el) { if (on && !document.hidden) el.play().catch(() => { }); else el.pause(); }
    else if (gain) { gain.gain.setTargetAtTime(on ? VOLUME : 0, ctx.currentTime, 0.08); if (on && !document.hidden) ctx.resume(); else setTimeout(() => { if (!on || document.hidden) ctx.suspend(); }, 400); }
  }
  function set(v) {
    on = v; subs.forEach(f => { try { f(on); } catch (e) { } });
    if (on && !ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) { ctx = new C(); ctx.resume(); load().then(apply); } else { el = new Audio(url); el.loop = true; el.volume = VOLUME; } }
    apply();
  }
  document.addEventListener('visibilitychange', apply);
  window.ZTheme = {
    get on() { return on; },
    toggle() { set(!on); pref(on ? 'on' : 'off'); },              // call from a click
    start() { if (!on && pref() !== 'off') set(true); },         // call from a click; respects an earlier mute
    subscribe(f) { subs.push(f); f(on); },
  };
})();
