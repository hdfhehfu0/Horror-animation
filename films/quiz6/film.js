/* =========================================================================
   GUESS THE FLAG — passport style — film.js : an open passport on a dark
   desk. Each flag is a visa sticker on its own page; the pages flip; a
   3-2-1 of ink stamps counts down, then the answer is stamped on the page
   and the capital types out. A level ladder (easy / medium / hard /
   extreme) with a LEVEL UP stamp, sixteen stamp slots, and a follow badge
   that arrives in the first seconds and stays.
   ========================================================================= */
(function (g) {
  'use strict';
  const { U, TL } = g, { flagCanvas } = g.QuizFlags, W = TL.W, H = TL.H, Z = TL.Z, Q = Z.qs;
  const DISP = 'Montserrat, Inter, Arial, sans-serif', MONO = '"JetBrains Mono", Menlo, monospace', SERIF = '"EB Garamond", Georgia, serif';
  const GOLD = '#E9C46A', CREAM = '#F4EBD3', RED = '#FE2C55', INKD = '#2c261d', BROWN = '#6b5a3c', NAVY = '#1d3f8f';
  const INK = TL.INK, INKRGB = INK.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hash = (a, b, s) => { let x = (a * 374761393 + b * 668265263 + s * 2147483647) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  if (document.fonts) ['600 40px "EB Garamond"', '700 36px "JetBrains Mono"', '900 40px Montserrat', '800 24px Montserrat'].forEach((f) => document.fonts.load(f).catch(() => {}));

  const PX0 = 60, PY0 = 400, PW = 960, PH = 1010, FLIP = 0.36;

  /* ---------------- the desk ---------------- */
  const bg = mk(W, H);
  (function () {
    const c = bg.getContext('2d'), gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#15222e'); gr.addColorStop(1, '#091017');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const id = c.getImageData(0, 0, W, H), d = id.data;
    for (let p = 0, i = 0; i < d.length; p++, i += 4) { const n = (hash(p, 3, 9) - 0.5) * 10 + (hash(p >> 3, 5, 9) - 0.5) * 6; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    c.putImageData(id, 0, 0);
    const glow = c.createRadialGradient(W * 0.22, -60, 40, W * 0.22, -60, 1250); glow.addColorStop(0, 'rgba(255,190,110,0.20)'); glow.addColorStop(1, 'rgba(255,190,110,0)');
    c.fillStyle = glow; c.fillRect(0, 0, W, H);
    const vg = c.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.45, H * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
  })();

  /* ---------------- the paper of a passport page ---------------- */
  const paper = mk(PW, PH);
  (function () {
    const c = paper.getContext('2d'), gr = c.createLinearGradient(0, 0, PW, PH); gr.addColorStop(0, '#f6efdc'); gr.addColorStop(1, '#eadcbf');
    c.fillStyle = gr; c.fillRect(0, 0, PW, PH);
    c.lineWidth = 1.1;                                                       // guilloche: two families of fine waves
    for (let k = 0; k < 30; k++) {
      c.strokeStyle = k % 2 ? 'rgba(46,125,128,0.10)' : 'rgba(176,96,120,0.08)'; c.beginPath();
      for (let x = 0; x <= PW; x += 4) { const y = 100 + k * 31 + 22 * Math.sin(x / PW * Math.PI * 6 + k * 0.7) + 9 * Math.sin(x / PW * Math.PI * 17 + k); x ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
    c.save(); c.translate(PW / 2, 470);                                     // a rosette and a globe watermark
    for (let k = 0; k < 4; k++) { c.strokeStyle = 'rgba(46,110,128,0.09)'; c.beginPath(); for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.01) { const r = 310 + 38 * Math.sin(a * 18 + k * 1.6) + 16 * Math.sin(a * 7 - k); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.stroke(); }
    c.strokeStyle = 'rgba(107,90,60,0.07)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 230, 0, Math.PI * 2); c.stroke();
    for (let k = 1; k < 4; k++) { c.beginPath(); c.ellipse(0, 0, 230 * Math.cos(k * Math.PI / 8), 230, 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(0, 0, 230, 230 * Math.cos(k * Math.PI / 8), 0, 0, Math.PI * 2); c.stroke(); }
    c.restore();
    for (let i = 0; i < 1600; i++) {                                         // paper fibres
      const x = hash(i, 1, 5) * PW, y = hash(i, 2, 5) * PH, a = hash(i, 3, 5) * Math.PI, l = 3 + hash(i, 4, 5) * 9;
      c.strokeStyle = `rgba(120,100,70,${0.04 + hash(i, 5, 5) * 0.05})`; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
    const sg = c.createLinearGradient(0, 0, 80, 0); sg.addColorStop(0, 'rgba(70,45,10,0.26)'); sg.addColorStop(1, 'rgba(70,45,10,0)'); c.fillStyle = sg; c.fillRect(0, 0, 80, PH);
    const eg = c.createRadialGradient(PW / 2, PH / 2, PH * 0.35, PW / 2, PH / 2, PH * 0.75); eg.addColorStop(0, 'rgba(120,90,40,0)'); eg.addColorStop(1, 'rgba(120,90,40,0.16)'); c.fillStyle = eg; c.fillRect(0, 0, PW, PH);
  })();

  /* ---------------- ink wear for the stamps ---------------- */
  const grit = mk(1400, 900);
  (function () {
    const c = grit.getContext('2d');
    for (let i = 0; i < 16000; i++) { const x = hash(i, 11, 3) * 1400, y = hash(i, 12, 3) * 900, r = 0.5 + Math.pow(hash(i, 13, 3), 4) * 3.6; c.fillStyle = `rgba(0,0,0,${0.3 + hash(i, 14, 3) * 0.7})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    for (let i = 0; i < 110; i++) { const x = hash(i, 15, 3) * 1400, y = hash(i, 16, 3) * 900, r = 15 + hash(i, 17, 3) * 55, gg = c.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, 'rgba(0,0,0,0.3)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  })();

  /* ---------------- text and boxes ---------------- */
  function text(c, s, x, y, font, fill, o = {}) {
    c.save(); c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (o.ls) c.letterSpacing = o.ls;
    if (o.maxW) { const m = c.measureText(s).width; if (m > o.maxW) { const k = o.maxW / m; c.translate(x, y); c.scale(k, k); c.translate(-x, -y); } }
    if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeCol || '#000'; c.strokeText(s, x, y); }
    c.shadowColor = o.shadow || 'rgba(0,0,0,0.5)'; c.shadowBlur = o.blur == null ? 10 : o.blur; c.shadowOffsetY = o.blur === 0 ? 0 : 4; c.fillStyle = fill; c.fillText(s, x, y); c.restore();
  }
  const rbox = (c, x, y, w, h, r, fill, stroke, lw = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };
  // split a name into at most two lines at the space nearest the middle
  function lines(s, max) {
    if (s.length <= max) return [s];
    let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - s.length / 2) < Math.abs(best - s.length / 2))) best = i;
    return best < 0 ? [s] : [s.slice(0, best), s.slice(best + 1)];
  }

  /* ---------------- the passport cover (made on first use, once the fonts are in) ---------------- */
  let cover = null;
  function makeCover() {
    const cv = mk(PW, PH), c = cv.getContext('2d');
    c.beginPath(); c.roundRect(0, 0, PW, PH, [6, 22, 22, 6]); c.fillStyle = '#1a2c56'; c.fill(); c.save(); c.clip();
    const id = c.getImageData(0, 0, PW, PH), d = id.data;
    for (let p = 0, i = 0; i < d.length; p++, i += 4) { const n = (hash(p, 7, 2) - 0.5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    c.putImageData(id, 0, 0);
    const sg = c.createLinearGradient(0, 0, 60, 0); sg.addColorStop(0, 'rgba(0,0,0,0.45)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.fillRect(0, 0, 60, PH);
    const gold = c.createLinearGradient(0, 120, 0, 900); gold.addColorStop(0, '#f8e5a6'); gold.addColorStop(0.5, '#d2a04a'); gold.addColorStop(1, '#f3d88a');
    const emb = (fn) => { c.save(); c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowOffsetY = 3; c.shadowBlur = 4; fn(); c.restore(); };
    c.textAlign = 'center'; c.textBaseline = 'middle';
    emb(() => { c.font = `600 96px ${SERIF}`; c.letterSpacing = '18px'; c.fillStyle = gold; c.fillText('PASSPORT', PW / 2 + 9, 220); });
    emb(() => {
      c.strokeStyle = gold; c.lineWidth = 7; c.beginPath(); c.arc(PW / 2, 500, 165, 0, Math.PI * 2); c.stroke(); c.lineWidth = 4;
      for (let k = 1; k < 4; k++) { c.beginPath(); c.ellipse(PW / 2, 500, 165 * Math.cos(k * Math.PI / 8), 165, 0, 0, Math.PI * 2); c.stroke(); }
      for (const y of [-110, -55, 0, 55, 110]) { const hw = Math.sqrt(165 * 165 - y * y); c.beginPath(); c.moveTo(PW / 2 - hw, 500 + y); c.lineTo(PW / 2 + hw, 500 + y); c.stroke(); }
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = PW / 2 + Math.cos(a) * 205, y = 500 + Math.sin(a) * 205; c.fillStyle = gold; c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 5 : 13, b = -Math.PI / 2 + j * Math.PI / 5; c.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } c.closePath(); c.fill(); }
    });
    emb(() => { c.font = `600 64px ${SERIF}`; c.letterSpacing = '12px'; c.fillStyle = gold; c.fillText('FLAG QUIZ', PW / 2 + 6, 790); });
    emb(() => { c.font = `900 44px ${DISP}`; c.letterSpacing = '6px'; c.fillStyle = gold; c.fillText(`PART ${Z.part}`, PW / 2 + 3, 875); });
    c.restore(); return cv;
  }

  /* ---------------- stamps ---------------- */
  const stampCache = {};
  function buildStamp(key, ls, col, sub, seed, maxW = 740, big = 96) {
    if (stampCache[key]) return stampCache[key];
    const m = mk(8, 8).getContext('2d'); let fs = ls.length > 1 ? Math.round(big * 0.74) : big;
    m.font = `900 ${fs}px ${DISP}`; let tw = Math.max(...ls.map((l) => m.measureText(l).width)); if (tw > maxW) { fs *= maxW / tw; tw = maxW; }
    const subFs = Math.round(big * 0.29), lh = fs * 1.04, w = Math.round(Math.max(tw, sub ? 300 : 0) + 120), h = Math.round(ls.length * lh + (sub ? subFs + 22 : 0) + 66);
    const S = mk(w + 24, h + 24), c = S.getContext('2d'); c.translate(12, 12); c.strokeStyle = col; c.fillStyle = col;
    c.lineWidth = 9; c.beginPath(); c.roundRect(4.5, 4.5, w - 9, h - 9, 22); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.roundRect(18, 18, w - 36, h - 36, 13); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; let y = 33;
    if (sub) {
      c.font = `800 ${subFs}px ${DISP}`; c.letterSpacing = '7px'; c.fillText(sub, w / 2 + 3.5, y + subFs / 2 + 4); const sw = c.measureText(sub).width; c.letterSpacing = '0px';
      for (const sx of [-1, 1]) { const x = w / 2 + sx * (sw / 2 + 26), yy = y + subFs / 2 + 4; c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 5 : 12, b = -Math.PI / 2 + j * Math.PI / 5; c.lineTo(x + Math.cos(b) * r, yy + Math.sin(b) * r); } c.closePath(); c.fill(); }
      y += subFs + 22;
    }
    c.font = `900 ${fs}px ${DISP}`; ls.forEach((l, i) => c.fillText(l, w / 2, y + lh * (i + 0.5) + fs * 0.04));
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out';
    c.drawImage(grit, -hash(seed, 1, 7) * (grit.width - S.width), -hash(seed, 2, 7) * (grit.height - S.height)); c.globalCompositeOperation = 'source-over';
    return (stampCache[key] = S);
  }
  // a stamp coming down onto the page: e = seconds since it started, it lands at D
  const D = 0.075;
  function drawStamp(c, S, cx, cy, rot, e, sc = 1, alpha = 0.92) {
    if (e < 0) return; const u = U.clamp(e / D), k = (1.45 - 0.45 * u * u) * sc, a = (0.25 + 0.75 * u) * alpha;
    c.save(); c.globalAlpha = a; c.translate(cx, cy); c.rotate(rot); c.scale(k, k);
    if (u < 1) { c.shadowColor = 'rgba(40,25,5,0.35)'; c.shadowBlur = 30 * (1 - u); c.shadowOffsetY = 20 * (1 - u); }
    c.drawImage(S, -S.width / 2, -S.height / 2); c.restore();
  }
  function cdStamp(j) {
    const key = 'cd' + j; if (stampCache[key]) return stampCache[key];
    const col = [NAVY, INK[1], INK[2]][j], S = mk(250, 250), c = S.getContext('2d'); c.strokeStyle = col; c.fillStyle = col;
    c.lineWidth = 9; c.beginPath(); c.arc(125, 125, 104, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(125, 125, 88, 0, 7); c.stroke();
    c.font = `900 128px ${DISP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(3 - j), 125, 131);
    c.globalCompositeOperation = 'destination-out'; c.drawImage(grit, -hash(j, 9, 7) * 1100, -hash(j, 8, 7) * 600); c.globalCompositeOperation = 'source-over';
    return (stampCache[key] = S);
  }

  /* ---------------- the visa sticker ---------------- */
  function sticker(c, key, cx, cy, maxW, maxH, t, shine) {
    const F = flagCanvas(key), r = F.height / F.width, dw = Math.min(maxW, maxH / r), fh = dw * r, b = 16, x = cx - dw / 2, y = cy - fh / 2;
    c.save(); c.shadowColor = 'rgba(60,40,10,0.35)'; c.shadowBlur = 18; c.shadowOffsetY = 7; rbox(c, x - b, y - b, dw + 2 * b, fh + 2 * b, 12, '#fcfbf7'); c.restore();
    c.drawImage(F, x, y, dw, fh); c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 1.5; c.strokeRect(x, y, dw, fh);
    const hg = c.createLinearGradient(x - b, y - b, x + dw + b, y + fh + b);
    for (let s = 0; s <= 6; s++) hg.addColorStop(s / 6, `hsla(${(s * 60 + t * 80) % 360},85%,62%,0.6)`);
    c.lineWidth = 4; c.strokeStyle = hg; c.beginPath(); c.roundRect(x - b + 5, y - b + 5, dw + 2 * b - 10, fh + 2 * b - 10, 8); c.stroke();
    c.save(); c.beginPath(); c.rect(x, y, dw, fh); c.clip();                  // a faint holographic sheen that drifts, and a bright one on the reveal
    const ph = ((t * 0.3) % 1.4) / 1.4, sx = x - 300 + ph * (dw + 600), sg = c.createLinearGradient(sx - 160, y, sx + 160, y + fh);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.13)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(x, y, dw, fh);
    if (shine > 0 && shine < 1) { const s2 = x - 200 + shine * (dw + 400), g2 = c.createLinearGradient(s2 - 110, y, s2 + 110, y + fh * 0.3); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.fillRect(x, y, dw, fh); }
    c.restore();
  }

  /* ---------------- what is on each page ---------------- */
  function strip(c, left, mid, right, midCol) {
    text(c, left, 42, 50, `600 40px ${SERIF}`, BROWN, { align: 'left', blur: 0, ls: '6px' });
    if (mid) text(c, mid, 480, 52, `800 26px ${DISP}`, midCol || BROWN, { blur: 0, ls: '5px' });
    text(c, right, 918, 52, `700 30px ${MONO}`, BROWN, { align: 'right', blur: 0 });
    c.strokeStyle = 'rgba(107,90,60,0.45)'; c.lineWidth = 2; c.setLineDash([10, 7]); c.beginPath(); c.moveTo(40, 84); c.lineTo(920, 84); c.stroke(); c.setLineDash([]);
  }
  const rotOf = (i, s = 0) => (hash(i, 21 + s, 4) - 0.5) * 0.16;
  function countdown(c, q, t, cx, cy) {
    if (t < q.c0 || t >= q.rev) return;
    const j = Math.min(2, Math.floor((t - q.c0) / q.step)), e = t - q.c0 - j * q.step;
    text(c, 'TIME TO THINK', 480, 514, `800 26px ${DISP}`, BROWN, { blur: 0, ls: '5px' });
    for (let k = 0; k <= Math.floor((t * 3) % 3); k++) { c.fillStyle = BROWN; c.beginPath(); c.arc(612 + k * 14, 520, 3.5, 0, 7); c.fill(); }
    drawStamp(c, cdStamp(j), cx, cy, rotOf(j, 5), e);
  }
  function typed(c, s, t0, t, cx, cy) {
    const e = t - t0; if (e < 0) return;
    const n = Math.min(s.length, Math.floor(e / Z.type[1]) + 1);
    c.save(); c.font = `700 36px ${MONO}`; const fw = c.measureText(s).width, k = Math.min(1, 860 / fw);
    c.translate(cx, cy); c.scale(k, k); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = INKD; c.fillText(s.slice(0, n), -fw / 2, 0);
    if (n < s.length || (e % 0.8) < 0.4) { const cw = c.measureText(s.slice(0, n)).width; c.fillRect(-fw / 2 + cw + 4, -18, 4, 36); }
    c.restore();
  }
  const bannerAfter = Q.map((q) => Z.banners.find((b) => Math.abs(b.t - q.t1) < 0.01) || null);
  function questionPage(c, i, t) {
    const q = Q[i], lvl = q.lvl, rev = t >= q.rev;
    strip(c, 'VISA', `${TL.LEVELS[lvl][0]} CLASS`, `No. ${String(i + 1).padStart(2, '0')}/16`, INK[lvl]);
    sticker(c, q.flags[0], 480, 290, 780, 370, t, rev ? (t - q.rev) / 0.6 : 0);
    countdown(c, q, t, 480, 645);
    const L = lines(q.names[0], 13);
    if (rev) drawStamp(c, buildStamp('q' + i, L, INK[lvl], 'ANSWER', i * 7 + 3), 480, L.length > 1 ? 628 : 645, rotOf(i) * (L.length > 1 ? 0.6 : 1), t - q.rev);
    typed(c, q.fact, q.rev + Z.type[0], t, 480, 814);
    const b = bannerAfter[i];
    if (b && t >= b.t) {                                                    // a paper wash so the LEVEL stamp reads over anything
      c.fillStyle = `rgba(246,239,220,${0.8 * U.clamp((t - b.t) / 0.1)})`; c.fillRect(0, 96, PW, 640);
      drawStamp(c, buildStamp('lvl' + b.lvl, [TL.LEVELS[b.lvl][0]], INK[b.lvl], 'NEXT LEVEL', 90 + b.lvl, 700, 120), 480, 420, -0.17, t - b.t, 1.1, 0.97);
    }
  }
  function hookFlagPage(c, key, t) { strip(c, 'VISA', 'SNEAK PEEK', 'No. ??/16'); sticker(c, key, 480, 290, 780, 370, t, 0); }
  function mysteryPage(c, t) {
    strip(c, 'VISA', 'EXTREME CLASS', 'No. 16/16', INK[3]); sticker(c, '_mystery', 480, 290, 620, 370, t, 0);
    drawStamp(c, buildStamp('mys', ['FLAG #16'], INK[3], 'ALMOST NOBODY GETS IT', 77), 480, 650, -0.06, t - Z.hook.l2[0] - 0.25);
  }
  function endPage(c, t) {
    const e = t - Z.outro; strip(c, 'ENTRY', 'COMPLETE', 'No. 16/16');
    text(c, 'YOUR SCORE', 480, 200, `600 76px ${SERIF}`, INKD, { blur: 0, ls: '8px' });
    text(c, '__ / 16', 480, 360, `900 150px ${DISP}`, NAVY, { blur: 0 });
    drawStamp(c, buildStamp('end', ['COMMENT BELOW'], INK[0], 'DROP YOUR SCORE', 55, 640, 84), 480, 560, -0.07, e - 0.5);
    const a = U.clamp((e - 0.95) / 0.3); if (a > 0) {
      c.save(); c.globalAlpha = a;
      text(c, Z.part < 7 ? `DON'T MISS PART ${Z.part + 1}` : 'NEW QUIZZES EVERY DAY', 480, 720, `900 46px ${DISP}`, INKD, { blur: 0 });
      text(c, Z.part < 7 ? 'FOLLOW NOW' : 'FOLLOW FOR MORE', 480, 782, `900 40px ${DISP}`, RED, { blur: 0, ls: '4px' }); c.restore();
    }
  }

  /* ---------------- pages and page turns ---------------- */
  const hk = Z.hook, fl = hk.l1[1] / 4, PAGES = [{ kind: 'cover', start: -1 }];
  for (let j = 0; j < 4; j++) PAGES.push({ kind: 'hook', key: hk.flags[j], start: j === 0 ? 0.3 : hk.l1[0] + j * fl - 0.05 });
  PAGES.push({ kind: 'mystery', start: hk.l2[0] - 0.12 });
  Q.forEach((q, i) => PAGES.push({ kind: 'q', i, start: q.t0 }));
  PAGES.push({ kind: 'end', start: Z.outro });
  const pgA = mk(PW, PH), pgB = mk(PW, PH);
  function renderPage(cv, pg, t) {
    const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, PW, PH);
    if (pg.kind === 'cover') { if (!cover) cover = makeCover(); c.drawImage(cover, 0, 0); return; }
    c.save(); c.beginPath(); c.roundRect(0, 0, PW, PH, [0, 16, 16, 0]); c.clip(); c.drawImage(paper, 0, 0);
    if (pg.kind === 'q') questionPage(c, pg.i, t); else if (pg.kind === 'hook') hookFlagPage(c, pg.key, t); else if (pg.kind === 'mystery') mysteryPage(c, t); else endPage(c, t);
    c.restore();
  }
  // the old page turning away about the spine: it narrows towards the left, its free edge lifts, and it darkens
  function turning(c, cv, p) {
    const e = U.easeInOut(U.clamp(p)), w = PW * (1 - e); if (w < 2) return;
    const pc = cv.getContext('2d'); pc.globalCompositeOperation = 'source-atop'; const dg = pc.createLinearGradient(0, 0, PW, 0);
    dg.addColorStop(0, `rgba(30,20,5,${0.1 * e})`); dg.addColorStop(1, `rgba(30,20,5,${0.45 * e})`); pc.fillStyle = dg; pc.fillRect(0, 0, PW, PH); pc.globalCompositeOperation = 'source-over';
    const ex = PX0 + w, sg = c.createLinearGradient(ex, 0, ex + 110, 0); sg.addColorStop(0, `rgba(40,25,5,${0.38 * (1 - e)})`); sg.addColorStop(1, 'rgba(40,25,5,0)');
    c.fillStyle = sg; c.fillRect(ex, PY0, 110, PH);
    const N = 40, lift = 0.07 * Math.sin(e * Math.PI);
    for (let s = 0; s < N; s++) { const u0 = s / N, u1 = (s + 1) / N, dh = PH * (1 + lift * u0); c.drawImage(cv, u0 * PW, 0, (u1 - u0) * PW, PH, PX0 + u0 * w, PY0 - (dh - PH) / 2, (u1 - u0) * w + 0.8, dh); }
  }
  function booklet(c) {
    c.save(); c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 40; c.shadowOffsetY = 16; rbox(c, PX0 - 10, PY0 - 12, PW + 26, PH + 24, [8, 22, 22, 8], '#1a2c56'); c.restore();
    for (let k = 3; k >= 1; k--) rbox(c, PX0 + 2 * k, PY0 + 1.5 * k, PW, PH, [0, 16, 16, 0], ['#eadfc6', '#ddd0b3', '#cfc1a2'][k - 1]);
  }
  // a short jolt when a stamp lands
  const IMP = [].concat(Q.map((q) => [q.rev + D, 9]), Z.banners.map((b) => [b.t + D, 12]), [[hk.l2[0] + 0.25 + D, 9], [Z.outro + 0.5 + D, 8]],
    ...Q.map((q) => [0, 1, 2].map((j) => [q.c0 + j * q.step + D, 3]))).sort((a, b) => a[0] - b[0]);
  function shake(t) {
    let im = null; for (const x of IMP) { if (x[0] <= t) im = x; else break; } if (!im) return [0, 0];
    const e = t - im[0]; if (e > 0.2) return [0, 0]; const a = im[1] * (1 - e / 0.2); return [a * Math.sin(e * 95), a * 0.6 * Math.cos(e * 120)];
  }

  /* ---------------- the header, the theme, the ladder ---------------- */
  function header(c, t) {
    text(c, `FLAG QUIZ · PART ${Z.part}`, 70, 190, `900 32px ${DISP}`, GOLD, { align: 'left', blur: 6 });
    const k = 1 + 0.25 * (1 - U.easeOut(U.clamp(t / 0.35)));
    c.save(); c.translate(W / 2, 268); c.scale(k, k); c.globalAlpha = U.clamp(t / 0.15);
    c.font = `900 76px ${DISP}`; const gw = c.measureText(Z.theme).width, s = Math.min(1, 940 / gw); c.scale(s, s);
    const gg = c.createLinearGradient(0, -38, 0, 38); gg.addColorStop(0, '#fff3c8'); gg.addColorStop(0.55, '#e9c46a'); gg.addColorStop(1, '#b8862f');
    text(c, Z.theme, 0, 0, `900 76px ${DISP}`, gg, { stroke: 10, strokeCol: '#1b1408', blur: 14 }); c.restore();
  }
  const lvlNow = (t, qa) => { if (t >= Z.outro) return -1; if (t < hk.end) return t >= hk.l2[0] ? 3 : -1; for (const b of Z.banners) if (t >= b.t && t < b.t + 0.8) return b.lvl; return qa ? qa.q.lvl : 0; };
  function ladder(c, t, cur) {
    const pw = 212, ph = 52, gap = 12, x0 = W / 2 - (4 * pw + 3 * gap) / 2, y = 320;
    TL.LEVELS.forEach(([name, col], i) => {
      const on = i === cur, x = x0 + i * (pw + gap);
      let k = 1; if (on) { let since = 9; if (t < hk.end) since = t - hk.l2[0]; else for (const b of Z.banners) if (b.lvl === i && t >= b.t) since = t - b.t; k = 1 + 0.12 * U.clamp(1 - since / 0.4); }
      c.save(); c.translate(x + pw / 2, y + ph / 2); c.scale(k, k);
      if (on) { c.shadowColor = rgba(col, 0.7); c.shadowBlur = 24; rbox(c, -pw / 2, -ph / 2, pw, ph, 12, rgba(col, 1)); c.shadowColor = 'transparent'; }
      else rbox(c, -pw / 2, -ph / 2, pw, ph, 12, 'rgba(14,22,30,0.85)', rgba(col, 0.45), 2.5);
      text(c, name, 0, 2, `900 26px ${DISP}`, on ? '#111' : rgba(col, 0.75), { blur: 0 }); c.restore();
    });
  }

  /* ---------------- the sixteen stamp slots (on the page, at the bottom) ---------------- */
  const SW = 98, SH = 58, SG = 8, SX = W / 2 - (8 * SW + 7 * SG) / 2, SY = [1246, 1310];
  const slotOf = (i) => [SX + (i % 8) * (SW + SG), SY[Math.floor(i / 8)]];
  const fillAt = Q.map((q) => q.rev + 0.55);
  function slots(c, t, curQ, alpha) {
    if (alpha <= 0) return; c.save(); c.globalAlpha = alpha;
    for (let i = 0; i < 16; i++) {
      const [x, y] = slotOf(i), q = Q[i], col = INKRGB[q.lvl], f = t - fillAt[i];
      rbox(c, x, y, SW, SH, 9, 'rgba(255,252,242,0.7)');
      if (f >= 0) {
        const F = flagCanvas(q.flags[0]), s = Math.min((SW - 14) / F.width, (SH - 14) / F.height), k = U.backOut(U.clamp(f / 0.3));
        c.save(); c.translate(x + SW / 2, y + SH / 2); c.scale(k, k); c.drawImage(F, -F.width * s / 2, -F.height * s / 2, F.width * s, F.height * s); c.restore();
        rbox(c, x, y, SW, SH, 9, null, rgba(col, 0.95), 3);
      } else {
        c.save(); c.setLineDash([6, 5]); rbox(c, x, y, SW, SH, 9, null, rgba(col, 0.55), 2); c.restore();
        text(c, String(i + 1).padStart(2, '0'), x + SW / 2, y + SH / 2 + 2, `800 26px ${MONO}`, rgba(col, 0.6), { blur: 0 });
      }
      if (curQ === i && t < fillAt[i]) rbox(c, x - 3, y - 3, SW + 6, SH + 6, 11, null, `rgba(214,150,20,${0.5 + 0.5 * Math.sin(t * 9)})`, 3);
    }
    c.restore();
  }

  /* ---------------- the follow badge ---------------- */
  const BADGE = Z.part < 7 ? `FOLLOW FOR PART ${Z.part + 1}` : 'FOLLOW FOR MORE';
  function badgeShape(c, cx, cy, k, big) {
    c.save(); c.translate(cx, cy); c.scale(k, k); c.font = `900 ${big ? 46 : 26}px ${DISP}`;
    const tw = c.measureText(BADGE).width, pw = tw + (big ? 130 : 78), ph = big ? 96 : 54;
    c.shadowColor = 'rgba(254,44,85,0.6)'; c.shadowBlur = big ? 40 : 18; rbox(c, -pw / 2, -ph / 2, pw, ph, ph / 2, RED); c.shadowColor = 'transparent';
    const px = -pw / 2 + ph / 2 + (big ? 6 : 2), r = big ? 22 : 13; c.fillStyle = '#fff'; c.beginPath(); c.arc(px, 0, r, 0, 7); c.fill();
    c.fillStyle = RED; c.fillRect(px - r * 0.55, -r * 0.14, r * 1.1, r * 0.28); c.fillRect(px - r * 0.14, -r * 0.55, r * 0.28, r * 1.1);
    text(c, BADGE, px + r + (big ? 14 : 8), 2, `900 ${big ? 46 : 26}px ${DISP}`, '#fff', { align: 'left', blur: 0 }); c.restore();
  }
  function badge(c, t) {
    if (t < hk.badge) return;
    c.save(); c.font = `900 26px ${DISP}`; const pw = c.measureText(BADGE).width + 78; c.restore();
    const bx = 1012 - pw / 2, by = 190, cta0 = hk.cta[0], cta1 = hk.cta[0] + hk.cta[1];
    if (t >= cta0 - 0.05 && t < cta1 + 0.35) {
      const inK = U.backOut(U.clamp((t - cta0 + 0.05) / 0.3)), fly = U.easeInOut(U.clamp((t - cta1) / 0.35));
      const x = 540 + (bx - 540) * fly, y = 1000 + (by - 1000) * fly, k = (inK * (1 - fly) + (0.56 * fly)) * (1 + 0.04 * Math.sin(t * 10) * (1 - fly));
      badgeShape(c, x, y, k, true); return;
    }
    let k = U.backOut(U.clamp((t - hk.badge) / 0.3)); const ph = (t - cta1) % 9; if (t > cta1 && ph < 0.5) k *= 1 + 0.12 * Math.sin(ph / 0.5 * Math.PI);
    badgeShape(c, bx, by, k, false);
  }

  /* ---------------- captions (questions and the hook; answers are stamped) ---------------- */
  function caption(c, t) {
    let cur = null; for (const x of Z.caps) { if (x[0] <= t) cur = x; else break; }
    if (!cur || !cur[1] || cur[2] === 'ans') return;
    const k = 1 + 0.18 * (1 - U.easeOut(U.clamp((t - cur[0]) / 0.14))), s = cur[1].toUpperCase();
    c.save(); c.font = `900 54px ${DISP}`; const words = s.split(' '), L = ['']; for (const w of words) { const tr = L[L.length - 1] ? L[L.length - 1] + ' ' + w : w; if (c.measureText(tr).width > 900 && L[L.length - 1]) L.push(w); else L[L.length - 1] = tr; }
    c.translate(W / 2, 1492); c.scale(k, k);
    L.forEach((l, i) => text(c, l, 0, (i - (L.length - 1) / 2) * 62, `900 54px ${DISP}`, '#ffffff', { stroke: 14, strokeCol: '#000', blur: 12, maxW: 960 })); c.restore();
  }

  /* ---------------- the frame ---------------- */
  function render(c, t) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0);
    const qa = t >= hk.end ? TL.qAt(t) : null;
    header(c, t); ladder(c, t, lvlNow(t, qa));
    let pi = 0; for (let k = 0; k < PAGES.length; k++) if (t >= PAGES[k].start) pi = k;
    const cur = PAGES[pi], prev = pi > 0 ? PAGES[pi - 1] : null, p = prev ? (t - cur.start) / FLIP : 1;
    const [sx, sy] = shake(t);
    c.save(); c.translate(sx, sy); booklet(c);
    renderPage(pgA, cur, t); c.drawImage(pgA, PX0, PY0);
    if (prev && p < 1) { renderPage(pgB, prev, cur.start - 0.001); turning(c, pgB, p); }
    slots(c, t, qa && t < Z.outro ? qa.i : -1, U.clamp((t - 0.4) / 0.3));
    c.restore();
    badge(c, t); caption(c, t);
    c.restore();
  }
  g.Film = { render, init() {} };
})(window);
