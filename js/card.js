/* Draws a character card on a canvas (720 x 1008 units). All text is drawn, never parsed as HTML. */
(function (root) {
  const W = 720, H = 1008;
  const BG = { fire: ['#ff9a3c', '#d9480f'], water: ['#5cc3f5', '#1465b0'], earth: ['#a9cf4a', '#3f7a12'], storm: ['#ffd84a', '#d98f00'], moon: ['#8a6bf0', '#2f1c7a'], royal: ['#ffe48a', '#b8860b'] };
  const RAR = ['#8d8578', '#2b7de0', '#9a3fe0', '#f2b705'];
  const EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif', DISP = '"Bungee","Impact",sans-serif', BODY = '"Nunito",system-ui,sans-serif';
  const INK = '#2a1508';

  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function zig(g, y, col, flip) { g.fillStyle = col; g.beginPath(); for (let x = 0; x < W; x += 40) { g.moveTo(x, y); g.lineTo(x + 20, y + (flip ? 20 : -20)); g.lineTo(x + 40, y); } g.fill(); }
  function fit(g, text, max, size, font, weight) { let s = size; do { g.font = (weight || 400) + ' ' + s + 'px ' + font; s -= 2; } while (g.measureText(text).width > max && s > 14); }

  // Emoji as a die-cut sticker with a white edge, like the roster poster.
  function sticker(g, ch, x, y, size, rot, scale) {
    const px = Math.ceil(size * 1.5 * scale), c = document.createElement('canvas'), m = document.createElement('canvas'); c.width = c.height = m.width = m.height = px;
    const a = c.getContext('2d'), b = m.getContext('2d');
    a.font = size * scale + 'px ' + EMO; a.textAlign = 'center'; a.textBaseline = 'middle'; a.fillStyle = INK; a.fillText(ch, px / 2, px / 2 + size * scale * 0.05);
    b.drawImage(c, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#fff'; b.fillRect(0, 0, px, px);
    const d = size * 0.035, s = size * 1.5;
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.save(); g.shadowColor = 'rgba(40,15,0,.4)'; g.shadowBlur = 14 * scale; g.shadowOffsetY = 8 * scale; g.drawImage(m, -s / 2, -s / 2, s, s); g.restore();
    for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2; g.drawImage(m, -s / 2 + Math.cos(t) * d, -s / 2 + Math.sin(t) * d, s, s); }
    g.drawImage(c, -s / 2, -s / 2, s, s); g.restore();
  }
  function duo(g, b, cx, cy, u, scale) { sticker(g, b.animalEmoji, cx - u * 0.06, cy, u, 0, scale); sticker(g, b.foodEmoji, cx + u * 0.4, cy + u * 0.36, u * 0.46, 0.2, scale); }
  function cover(g, img, x, y, w, h) { const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = Math.max(w / iw, h / ih); g.drawImage(img, x + (w - iw * k) / 2, y + (h - ih * k) / 2, iw * k, ih * k); }

  function draw(cv, b, opt) {
    opt = opt || {}; const T = root.ZT, EL = root.ZC.EL, scale = opt.scale || 1;
    cv.width = W * scale; cv.height = H * scale;
    const g = cv.getContext('2d'); g.scale(scale, scale); g.textBaseline = 'alphabetic';
    const [lite, deep] = BG[b.el];
    g.fillStyle = '#f6ecd2'; g.fillRect(0, 0, W, H);
    [['#1e7a3c', 0], ['#f2b705', 16], ['#c4301c', 32]].reverse().forEach(([c, o]) => { g.fillStyle = c; g.fillRect(0, 0, W, o); zig(g, o, c, true); });
    [['#c4301c', 0], ['#f2b705', 16], ['#1e7a3c', 32]].reverse().forEach(([c, o]) => { g.fillStyle = c; g.fillRect(0, H - o, W, o); zig(g, H - o, c, false); });
    // art window
    const ax = 44, ay = 74, aw = W - 88, ah = 520;
    g.save(); rr(g, ax, ay, aw, ah, 34); g.clip();
    if (opt.image) cover(g, opt.image, ax, ay, aw, ah);
    else {
      const gr = g.createRadialGradient(W / 2, ay + 230, 40, W / 2, ay + 260, 460); gr.addColorStop(0, lite); gr.addColorStop(1, deep); g.fillStyle = gr; g.fillRect(ax, ay, aw, ah);
      g.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(W / 2, ay + 260); g.arc(W / 2, ay + 260, 620, t, t + Math.PI / 12); g.fill(); }
      g.fillStyle = 'rgba(40,15,0,.25)'; g.beginPath(); g.ellipse(W / 2, ay + 462, 190, 24, 0, 0, 7); g.fill();
      duo(g, b, W / 2 - 14, ay + 262, 330, scale);
    }
    g.restore();
    g.lineWidth = 12; g.strokeStyle = RAR[b.rarity]; rr(g, ax, ay, aw, ah, 34); g.stroke(); g.lineWidth = 4; g.strokeStyle = INK; rr(g, ax - 7, ay - 7, aw + 14, ah + 14, 40); g.stroke();
    // element and rarity tags
    const tag = (txt, x, right, bg, fg) => { g.font = '900 25px ' + BODY + ',' + EMO; const w = g.measureText(txt).width + 34, l = right ? x - w : x; g.fillStyle = bg; rr(g, l, ay + 18, w, 46, 23); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = fg; g.textAlign = 'left'; g.fillText(txt, l + 17, ay + 50); };
    tag(EL[b.el].icon + ' ' + EL[b.el].name, ax + 18, false, '#fffaf0', INK);
    tag('★'.repeat(b.rarity + 1) + ' ' + T.rarity[b.rarity], ax + aw - 18, true, RAR[b.rarity], b.rarity === 3 ? INK : '#fff');
    // name
    g.textAlign = 'center'; g.fillStyle = INK;
    if (b.last) { fit(g, b.first, 620, 68, DISP); g.fillText(b.first, W / 2, 668); g.fillStyle = '#b5291a'; fit(g, b.last, 620, 46, DISP); g.fillText(b.last, W / 2, 718); }
    else { fit(g, b.first, 620, 74, DISP); g.fillText(b.first, W / 2, 698); }
    // stats
    const pill = (txt, x) => { g.fillStyle = INK; rr(g, x, 738, 168, 46, 14); g.fill(); g.fillStyle = '#f6ecd2'; g.font = '400 26px ' + DISP; g.fillText(txt, x + 84, 771); };
    pill(T.power + ' ' + b.power, W / 2 - 180); pill(T.speed + ' ' + b.speed, W / 2 + 12);
    // move
    g.fillStyle = '#efdfb8'; rr(g, 60, 800, W - 120, 78, 18); g.fill(); g.fillStyle = INK; fit(g, b.move.name, 560, 28, DISP); g.fillText(b.move.name, W / 2, 834);
    g.font = '800 23px ' + BODY; g.fillText(b.move.text, W / 2, 865);
    g.fillStyle = '#6b4526'; fit(g, '“' + b.line + '”', 600, 26, BODY, 'italic 800'); g.fillText('“' + b.line + '”', W / 2, 915);
    fit(g, b.country + '  ·  ' + T.footer, 600, 19, BODY, 800); g.fillText(b.flag + ' ' + b.country + '  ·  ' + T.footer, W / 2, 945);
  }
  // Small transparent picture used in My Deck and in Clash.
  function art(b, image) {
    const c = document.createElement('canvas'); c.width = c.height = 240; const g = c.getContext('2d');
    if (image) { rr(g, 4, 4, 232, 232, 24); g.save(); g.clip(); cover(g, image, 4, 4, 232, 232); g.restore(); return c.toDataURL('image/webp', 0.85); }
    duo(g, b, 113, 106, 150, 1); return c.toDataURL('image/webp', 0.85);
  }
  const ready = () => document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('40px Bungee'), document.fonts.load('800 24px Nunito'), document.fonts.load('900 24px Nunito')]), new Promise(r => setTimeout(r, 2500))]).catch(() => { }) : Promise.resolve();
  root.ZCard = { draw, art, ready, W, H };
})(window);
