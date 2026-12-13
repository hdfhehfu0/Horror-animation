/* =========================================================================
   GUESS THE FLAG — flagpole style — film.js : a flag waves on a tall pole
   against a sky that changes with every part (midday hills, a sunset sea,
   a moonlit night, dawn, the desert, snow, a city at dusk). The video
   opens on the hardest flag, #10, already flying. Then each flag is
   hoisted up the pole, a timer counts 3-2-1, the answer pops up on a
   ribbon in the colour of its level and the capital types out beneath.
   Ten little circles fill with the flags as you go; the end raises a
   white score flag.
   ========================================================================= */
(function (g) {
  'use strict';
  const { U, TL } = g, { flagCanvas } = g.QuizFlags, W = TL.W, H = TL.H, Z = TL.Z, Q = Z.qs, hk = Z.hook;
  const LIL = '"Lilita One", Montserrat, Arial, sans-serif', DISP = 'Montserrat, Inter, Arial, sans-serif';
  const LV = TL.LEVELS.map((l) => l[1]), NAVY = '#14213d', RED = [255, 45, 85], YEL = [255, 214, 64];
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const shade = (c, k) => c.map((v) => v * k), tint = (c, k) => c.map((v) => v + (255 - v) * k);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const hash = (a, b, s) => { let x = (a * 374761393 + b * 668265263 + s * 2147483647) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const cl = U.clamp, eo = U.easeOut, ei = (x) => x * x * x;
  if (document.fonts) ['40px "Lilita One"', '900 40px Montserrat'].forEach((f) => document.fonts.load(f).catch(() => {}));

  const GY = 1560, PX = 170, PT = 482, FT = 508, FMW = 720, FMH = 420;       // horizon, the pole, the flag's top edge, its size
  const AY = 1090, FACTY = 1236, CAPY = 1368, PRY = 388, LVY = 452;           // answer, capital, caption, progress, level

  /* ---------------- one sky per part ---------------- */
  const PAL = {
    1: { sky: [[0, '#1565d8'], [0.55, '#4aa3f0'], [1, '#c4e8ff']], sun: [930, 1250, 62, [255, 250, 225], 0.55], cloud: [255, 255, 255], ca: 0.95, ground: 'hills', g: [[96, 178, 92], [58, 138, 62], [40, 112, 50]] },
    2: { sky: [[0, '#202a5c'], [0.42, '#7d4479'], [0.75, '#ef7646'], [1, '#ffd27e']], sun: [770, GY - 30, 118, [255, 214, 120], 0.8], cloud: [255, 170, 160], ca: 0.75, ground: 'sea', g: [[40, 44, 92], [24, 26, 62], [14, 16, 40]] },
    3: { sky: [[0, '#030820'], [0.6, '#0c1a46'], [1, '#26407a']], moon: [930, 1330, 66], stars: 460, cloud: [120, 140, 190], ca: 0.35, ground: 'hills', g: [[22, 34, 66], [14, 24, 48], [8, 14, 30]], spot: true },
    4: { sky: [[0, '#5468c4'], [0.48, '#c48bc2'], [0.8, '#f8b1a0'], [1, '#ffe3b6']], sun: [300, GY + 6, 92, [255, 236, 170], 0.7], cloud: [255, 214, 222], ca: 0.8, ground: 'hills', g: [[112, 128, 168], [72, 100, 128], [46, 76, 92]], mist: true },
    5: { sky: [[0, '#2577d0'], [0.6, '#79bdee'], [1, '#f4e2b6']], sun: [930, 1240, 64, [255, 250, 220], 0.6], cloud: [255, 255, 255], ca: 0.7, ground: 'dunes', g: [[238, 196, 128], [222, 168, 96], [196, 136, 70]] },
    6: { sky: [[0, '#3a6fc0'], [0.6, '#8cb6e8'], [1, '#e7f1fc']], sun: [930, 1240, 56, [255, 255, 240], 0.45], cloud: [250, 252, 255], ca: 0.85, ground: 'snow', g: [[214, 228, 246], [236, 244, 255], [248, 251, 255]], snow: true },
    7: { sky: [[0, '#140d36'], [0.5, '#48297a'], [0.8, '#c24f7a'], [1, '#f89a68']], stars: 140, cloud: [210, 120, 170], ca: 0.55, ground: 'city', g: [[52, 32, 84], [30, 18, 54], [18, 10, 34]] },
  };
  const P = PAL[Z.part] || PAL[1];

  /* ---------------- the backdrop, drawn once ---------------- */
  const bg = mk(W, H);
  (function () {
    const c = bg.getContext('2d'), sg = c.createLinearGradient(0, 0, 0, GY + 40); P.sky.forEach(([s, col]) => sg.addColorStop(s, col));
    c.fillStyle = sg; c.fillRect(0, 0, W, H);
    if (P.stars) for (let i = 0; i < P.stars; i++) {
      const x = hash(i, 1, 3) * W, y = Math.pow(hash(i, 2, 3), 1.6) * (GY - 200), b = Math.pow(hash(i, 3, 3), 6), r = 0.7 + 1.9 * b;
      c.fillStyle = `rgba(255,${240 + 15 * b | 0},${225 + 30 * hash(i, 4, 3) | 0},${(0.25 + 0.75 * b) * (1 - y / GY * 0.6)})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
    const glow = (x, y, r, col, a) => { const gg = c.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, rgba(col, a)); gg.addColorStop(1, rgba(col, 0)); c.fillStyle = gg; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    if (P.sun) { const [x, y, r, col, a] = P.sun; glow(x, y, r * 9, col, a * 0.55); glow(x, y, r * 3.2, col, a); c.fillStyle = rgba(tint(col, 0.5), 1); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    if (P.moon) {
      const [x, y, r] = P.moon; glow(x, y, r * 6, [170, 190, 255], 0.22);
      const mg = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); mg.addColorStop(0, '#fbf6e8'); mg.addColorStop(1, '#d9d3c2'); c.fillStyle = mg; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      [[0.3, -0.2, 0.18], [-0.25, 0.25, 0.14], [0.1, 0.4, 0.1], [-0.35, -0.3, 0.09]].forEach(([dx, dy, rr]) => { c.fillStyle = 'rgba(150,140,120,0.25)'; c.beginPath(); c.arc(x + dx * r, y + dy * r, rr * r, 0, 7); c.fill(); });
    }
    const [g0, g1, g2] = P.g;
    const ridge = (y0, amp, f, seed, col, top) => {                          // a rolling ridge line filled to the bottom
      c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W; x += 6) c.lineTo(x, y0 - amp * (Math.sin(x * f + seed) * 0.6 + Math.sin(x * f * 2.3 + seed * 1.7) * 0.3 + Math.sin(x * f * 5.1 + seed) * 0.1));
      c.lineTo(W, H); c.closePath(); const gg = c.createLinearGradient(0, y0 - amp, 0, H); gg.addColorStop(0, rgba(top || tint(col, 0.12), 1)); gg.addColorStop(1, rgba(shade(col, 0.7), 1)); c.fillStyle = gg; c.fill();
    };
    if (P.ground === 'hills') {
      ridge(GY - 40, 70, 0.006, 1.3, g0); if (P.mist) { const mg = c.createLinearGradient(0, GY - 110, 0, GY + 40); mg.addColorStop(0, 'rgba(255,230,220,0)'); mg.addColorStop(0.6, 'rgba(255,230,220,0.45)'); mg.addColorStop(1, 'rgba(255,230,220,0)'); c.fillStyle = mg; c.fillRect(0, GY - 110, W, 150); }
      ridge(GY + 40, 55, 0.0045, 4.1, g1); ridge(GY + 150, 40, 0.0035, 2.2, g2);
      for (let i = 0; i < 900; i++) { const x = hash(i, 7, 1) * W, y = GY + 120 + hash(i, 8, 1) * (H - GY - 120), a = 0.06 + 0.08 * hash(i, 9, 1); c.strokeStyle = `rgba(0,0,0,${a})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (hash(i, 10, 1) - 0.5) * 8, y - 8 - 10 * hash(i, 11, 1)); c.stroke(); }
    } else if (P.ground === 'sea') {
      const sea = c.createLinearGradient(0, GY, 0, H); sea.addColorStop(0, rgba(g0, 1)); sea.addColorStop(1, rgba(g2, 1)); c.fillStyle = sea; c.fillRect(0, GY, W, H - GY);
      for (let i = 0; i < 70; i++) { const y = GY + 6 + Math.pow(i / 70, 1.6) * (H - GY - 6), wdt = 40 + i * 5, x = P.sun[0] + (hash(i, 2, 8) - 0.5) * (30 + i * 2); c.fillStyle = `rgba(255,${190 + 40 * hash(i, 3, 8) | 0},120,${0.55 * (1 - i / 80)})`; c.fillRect(x - wdt / 2, y, wdt, 2 + i * 0.06); }
      for (let i = 0; i < 260; i++) { const y = GY + 8 + Math.pow(hash(i, 4, 8), 1.4) * (H - GY), x = hash(i, 5, 8) * W, wdt = 10 + (y - GY) * 0.12; c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(x, y, wdt, 2); }
      c.fillStyle = 'rgba(255,220,170,0.5)'; c.fillRect(0, GY, W, 2);
      c.fillStyle = rgba(shade(g2, 0.8), 1); c.beginPath(); c.moveTo(0, H); c.lineTo(0, GY + 120); c.quadraticCurveTo(160, GY + 60, 420, GY + 150); c.quadraticCurveTo(520, GY + 190, 560, H); c.closePath(); c.fill();   // a rocky point the pole stands on
    } else if (P.ground === 'dunes') {
      ridge(GY - 20, 60, 0.004, 0.7, g0); ridge(GY + 70, 70, 0.0032, 3.3, g1, tint(g1, 0.3)); ridge(GY + 190, 50, 0.0028, 5.4, g2, tint(g2, 0.25));
    } else if (P.ground === 'snow') {
      c.beginPath(); c.moveTo(0, GY); const pk = [[0, GY - 160], [150, GY - 330], [300, GY - 190], [470, GY - 420], [650, GY - 210], [820, GY - 360], [1000, GY - 220], [1080, GY - 280]];
      pk.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(W, GY + 40); c.lineTo(0, GY + 40); c.closePath();
      const mg = c.createLinearGradient(0, GY - 420, 0, GY); mg.addColorStop(0, '#9fb4d4'); mg.addColorStop(1, '#6f86ab'); c.fillStyle = mg; c.fill();
      pk.forEach(([x, y], i) => { if (i === 0 || i === pk.length - 1) return; const d = (GY - y) * 0.32; c.fillStyle = '#f4f8ff'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - d * 0.75, y + d); c.lineTo(x - d * 0.25, y + d * 0.8); c.lineTo(x + d * 0.1, y + d * 1.05); c.lineTo(x + d * 0.7, y + d); c.closePath(); c.fill(); });
      ridge(GY + 50, 40, 0.004, 2.0, g1, [255, 255, 255]); ridge(GY + 170, 30, 0.003, 4.4, g2, [255, 255, 255]);
    } else if (P.ground === 'city') {
      for (let layer = 0; layer < 2; layer++) {
        let x = -20; const base = GY + (layer ? 60 : 0), col = layer ? g1 : g0;
        while (x < W) {
          const bw = 50 + hash(x | 0, layer, 4) * 90, bh = (layer ? 90 : 160) + hash(x | 0, layer, 5) * (layer ? 200 : 280);
          c.fillStyle = rgba(col, 1); c.fillRect(x, base - bh, bw, bh + H);
          for (let wy = base - bh + 14; wy < base - 10; wy += 24) for (let wx = x + 10; wx < x + bw - 12; wx += 18) if (hash(wx | 0, wy | 0, layer + 7) < 0.33) { c.fillStyle = `rgba(255,${200 + 40 * hash(wx | 0, wy | 0, 9) | 0},120,${layer ? 0.75 : 0.5})`; c.fillRect(wx, wy, 7, 10); }
          x += bw + 4;
        }
      }
      c.fillStyle = rgba(g2, 1); c.fillRect(0, GY + 150, W, H);
    }
  })();

  /* ---------------- clouds: soft puffs drifting slowly ---------------- */
  const clouds = [0, 1, 2, 3, 4].map((s) => {
    const cv = mk(520, 220), c = cv.getContext('2d'), col = P.cloud; c.filter = 'blur(5px)';
    for (let k = 0; k < 16; k++) {
      const x = 80 + hash(k, s, 21) * 360, y = 140 - Math.sin((x - 80) / 360 * Math.PI) * 55 * hash(k, s, 22) - 10, r = 28 + 38 * hash(k, s, 23) * Math.sin((x - 60) / 400 * Math.PI);
      const gg = c.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r); gg.addColorStop(0, rgba(col, 1)); gg.addColorStop(0.7, rgba(shade(col, 0.93), 0.95)); gg.addColorStop(1, rgba(shade(col, 0.85), 0));
      c.fillStyle = gg; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
    return cv;
  });
  const CL = [[0, 120, 0.9, 9], [1, 640, 0.7, 6], [2, 1010, 0.8, 7.5], [3, 820, 0.55, 5], [4, 1300, 0.65, 4]];
  function drawClouds(c, t) {
    c.save(); c.globalAlpha = P.ca;
    CL.forEach(([s, y, k, v], i) => { const span = W + 560 * k, x = ((hash(i, 5, 2) * span + t * v) % span) - 520 * k; c.drawImage(clouds[s], x, y - 110 * k, 520 * k, 220 * k); });
    c.restore();
  }

  /* ---------------- the pole ---------------- */
  function pole(c) {
    const pg = c.createLinearGradient(PX - 9, 0, PX + 9, 0); pg.addColorStop(0, '#6b7480'); pg.addColorStop(0.35, '#f2f5f8'); pg.addColorStop(1, '#727b87');
    c.fillStyle = pg; c.fillRect(PX - 8, PT, 16, 1760 - PT);
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(PX + 12, PT + 6); c.lineTo(PX + 12, 1700); c.stroke();   // the halyard
    const bgr = c.createRadialGradient(PX - 6, PT - 18, 2, PX, PT - 12, 20); bgr.addColorStop(0, '#fff6c4'); bgr.addColorStop(0.5, '#f2c230'); bgr.addColorStop(1, '#9a6d08');
    c.fillStyle = bgr; c.beginPath(); c.arc(PX, PT - 12, 17, 0, 7); c.fill();
  }

  /* ---------------- the waving flag: thin columns riding a travelling wave, shaded along the folds ---------------- */
  const wv = mk(FMW + 160, FMH + 200), wx = wv.getContext('2d');
  function flagSize(F) { const r = F.height / F.width, w = Math.min(FMW, FMH / r); return [Math.round(w), Math.round(w * r)]; }
  function waveFlag(c, F, x0, y0, t, o = {}) {
    const [w, h] = flagSize(F), pad = 80, N = 150, amp = h * 0.05, ph = (u) => u * Math.PI * 2.5 - t * 5.2;
    wx.setTransform(1, 0, 0, 1, 0, 0); wx.globalCompositeOperation = 'source-over'; wx.clearRect(0, 0, wv.width, wv.height);
    for (let i = 0; i < N; i++) {
      const xa = Math.floor(i / N * w), xb = Math.ceil((i + 1) / N * w), u = xa / w, s = Math.pow(u, 0.8);
      const dy = Math.sin(ph(u)) * amp * s + h * 0.018 * u * u, hs = h * (1 + 0.04 * Math.cos(ph(u)) * s);
      const sx = u * F.width, sw = Math.min(F.width - sx, (xb - xa + 1) / w * F.width);
      wx.drawImage(F, sx, 0, sw, F.height, pad + xa, pad + dy + (h - hs) / 2, xb - xa + 0.8, hs);
    }
    wx.globalCompositeOperation = 'source-atop';
    const gr = wx.createLinearGradient(pad, 0, pad + w, 0);
    for (let k = 0; k <= 50; k++) { const u = k / 50, sh = Math.cos(ph(u)) * Math.pow(u, 0.8); gr.addColorStop(u, sh > 0 ? `rgba(255,255,255,${0.17 * sh})` : `rgba(0,0,0,${-0.26 * sh})`); }
    wx.fillStyle = gr; wx.fillRect(0, 0, wv.width, wv.height);
    if (o.shine > 0 && o.shine < 1) {
      const sx2 = pad - 200 + o.shine * (w + 400), sg = wx.createLinearGradient(sx2 - 120, 0, sx2 + 120, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.5)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); wx.fillStyle = sg; wx.fillRect(0, 0, wv.width, wv.height);
    }
    wx.globalCompositeOperation = 'source-over';
    c.save(); c.globalAlpha = o.alpha == null ? 1 : o.alpha; c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 30; c.shadowOffsetY = 18;
    c.drawImage(wv, x0 - pad, y0 - pad); c.restore();
    return { x: x0, y: y0, w, h };
  }

  /* ---------------- the score flag for the end ---------------- */
  let scoreCv = null;
  function scoreFlag() {
    if (scoreCv && scoreCv.ok) return scoreCv;
    const cv = mk(900, 600), c = cv.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 900, 600);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#5b6474'; c.font = `92px ${LIL}`; c.fillText('YOUR SCORE', 450, 150);
    c.fillStyle = NAVY; c.font = `250px ${LIL}`; c.fillText('__ / 10', 450, 380);
    cv.ok = !document.fonts || document.fonts.check(`92px ${LIL}`); return (scoreCv = cv);
  }

  /* ---------------- text helpers ---------------- */
  function text(c, s, x, y, font, fill, o = {}) {
    c.save(); c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (o.ls) c.letterSpacing = o.ls;
    if (o.maxW) { const m = c.measureText(s).width; if (m > o.maxW) { const k = o.maxW / m; c.translate(x, y); c.scale(k, k); c.translate(-x, -y); } }
    if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeCol || 'rgba(10,16,40,0.9)'; c.strokeText(s, x, y); }
    if (o.blur !== 0) { c.shadowColor = o.shadow || 'rgba(0,0,0,0.35)'; c.shadowBlur = o.blur || 10; c.shadowOffsetY = 4; }
    c.fillStyle = fill; c.fillText(s, x, y); c.restore();
  }
  const tw = (s, font) => { const m = mk(8, 8).getContext('2d'); m.font = font; return m.measureText(s).width; };
  function lines(s, max) {
    if (s.length <= max) return [s];
    let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - s.length / 2) < Math.abs(best - s.length / 2))) best = i;
    return best < 0 ? [s] : [s.slice(0, best), s.slice(best + 1)];
  }
  function pill(c, x, y, s, font, bgc, fg, padX = 26, h = 54) {
    const w = tw(s, font) + 2 * padX; c.save(); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 12; c.shadowOffsetY = 4;
    c.fillStyle = bgc; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.restore();
    text(c, s, x, y + 2, font, fg, { blur: 0 }); return w;
  }

  /* ---------------- the header: title, part, follow, progress, level ---------------- */
  const FOLLOW = Z.part < 7 ? `+ FOLLOW FOR PART ${Z.part + 1}` : '+ FOLLOW FOR MORE';
  function header(c, t, cur, lvl) {
    text(c, 'GUESS THE FLAG', W / 2, 218, `104px ${LIL}`, '#ffffff', { stroke: 14, blur: 16, ls: '2px' });
    const f1 = `36px ${LIL}`, w1 = tw(`PART ${Z.part}`, f1) + 52, w2 = tw(FOLLOW, f1) + 52, x0 = W / 2 - (w1 + 18 + w2) / 2;
    pill(c, x0 + w1 / 2, 300, `PART ${Z.part}`, f1, 'rgba(14,22,52,0.78)', '#ffffff');
    const pulse = 1 + 0.06 * Math.max(0, Math.sin(t * 3.2)) * (t > 3 ? 1 : 0);
    c.save(); c.translate(x0 + w1 + 18 + w2 / 2, 300); c.scale(pulse, pulse); pill(c, 0, 0, FOLLOW, f1, rgba(RED, 1), '#ffffff'); c.restore();
    // the ten circles
    const R = 29, G = 18, xs = W / 2 - (10 * 2 * R + 9 * G) / 2 + R;
    for (let i = 0; i < 10; i++) {
      const x = xs + i * (2 * R + G), q = Q[i], f = t - (q.rev + 0.35);
      c.save(); c.beginPath(); c.arc(x, PRY, R, 0, 7); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fill();
      if (f >= 0) {
        const F = flagCanvas(q.flag), k = U.backOut(cl(f / 0.3)), s = Math.max(2 * R / F.width, 2 * R / F.height);
        c.save(); c.beginPath(); c.arc(x, PRY, R * k, 0, 7); c.clip(); c.drawImage(F, x - F.width * s / 2, PRY - F.height * s / 2, F.width * s, F.height * s); c.restore();
        c.lineWidth = 5; c.strokeStyle = rgba(LV[q.lvl], 1); c.beginPath(); c.arc(x, PRY, R, 0, 7); c.stroke();
      } else {
        c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.stroke();
        text(c, String(i + 1), x, PRY + 2, `30px ${LIL}`, '#ffffff', { stroke: 6, blur: 0 });
      }
      if (cur === i && f < 0) { c.lineWidth = 5; c.strokeStyle = `rgba(255,255,255,${0.55 + 0.45 * Math.sin(t * 9)})`; c.beginPath(); c.arc(x, PRY, R + 7, 0, 7); c.stroke(); }
      c.restore();
    }
    if (lvl >= 0) {
      const [name, col] = TL.LEVELS[lvl], since = lvl === 0 ? t - hk.end : t - Q[lvl * 3].t0, k = 1 + 0.25 * (1 - eo(cl(since / 0.35)));
      c.save(); c.translate(PX + 120 + 90, LVY); c.scale(k, k); pill(c, 0, 0, name, `34px ${LIL}`, rgba(col, 1), '#ffffff', 24, 50); c.restore();
    }
  }

  /* ---------------- the answer ribbon ---------------- */
  function ribbon(c, cx, cy, w, h, col, k) {
    c.save(); c.translate(cx, cy); c.scale(k, k);
    const dk = rgba(shade(col, 0.62), 1), dd = rgba(shade(col, 0.42), 1), x = w / 2, y = h / 2, tl = 74, dyT = 22;
    for (const sgn of [-1, 1]) {                                                       // the tails and their folds
      c.fillStyle = dk; c.beginPath(); c.moveTo(sgn * (x - 30), -y + dyT); c.lineTo(sgn * (x + tl), -y + dyT); c.lineTo(sgn * (x + tl - 34), dyT); c.lineTo(sgn * (x + tl), y + dyT); c.lineTo(sgn * (x - 30), y + dyT); c.closePath(); c.fill();
      c.fillStyle = dd; c.beginPath(); c.moveTo(sgn * (x - 30), y + dyT); c.lineTo(sgn * x, y); c.lineTo(sgn * (x - 30), y); c.closePath(); c.fill();
    }
    c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
    const gg = c.createLinearGradient(0, -y, 0, y); gg.addColorStop(0, rgba(tint(col, 0.22), 1)); gg.addColorStop(1, rgba(col, 1));
    c.fillStyle = gg; c.beginPath(); c.roundRect(-x, -y, w, h, 12); c.fill(); c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 4; c.beginPath(); c.roundRect(-x + 9, -y + 9, w - 18, h - 18, 8); c.stroke();
    c.restore();
  }
  function sparkle(c, t, t0, seed, x, y, col) {
    const e = t - t0; if (e < 0 || e > 0.8) return;
    c.save();
    for (let k = 0; k < 18; k++) {
      const a = hash(k, seed, 1) * Math.PI * 2, v = 380 + 520 * hash(k, seed, 2), life = 0.45 + 0.35 * hash(k, seed, 3); if (e > life) continue;
      const p = e / life, px = x + Math.cos(a) * v * e * (1 - 0.45 * p), py = y + Math.sin(a) * v * e * 0.55 * (1 - 0.45 * p) + 300 * e * e, r = (7 + 8 * hash(k, seed, 4)) * (1 - p);
      c.fillStyle = k % 3 ? rgba(tint(col, 0.3), 1 - p) : `rgba(255,255,255,${1 - p})`; c.beginPath();
      for (let j = 0; j < 8; j++) { const aa = j * Math.PI / 4 + a, rr = j % 2 ? r * 0.4 : r; c.lineTo(px + Math.cos(aa) * rr, py + Math.sin(aa) * rr); } c.closePath(); c.fill();
    }
    c.restore();
  }
  function answer(c, q, i, t) {
    if (t < q.rev) return;
    const col = LV[q.lvl], L = lines(q.name, 16), fs = L.length > 1 ? 72 : 96, font = `${fs}px ${LIL}`;
    const w = Math.min(860, Math.max(520, Math.max(...L.map((l) => tw(l, font))) + 110)), h = L.length > 1 ? 196 : 146, k = U.backOut(cl((t - q.rev) / 0.32));
    ribbon(c, W / 2, AY, w, h, col, Math.max(0.01, k));
    c.save(); c.translate(W / 2, AY); c.scale(k, k);
    L.forEach((l, j) => text(c, l, 0, (L.length > 1 ? (j ? 42 : -40) : 2), font, '#ffffff', { stroke: 12, strokeCol: rgba(shade(col, 0.4), 1), blur: 0, maxW: w - 70 }));
    c.restore();
    sparkle(c, t, q.rev, i * 5 + 3, W / 2, AY, col);
    const n = Math.max(0, Math.min(q.fact.length, Math.floor((t - q.rev - Z.type[0]) / Z.type[1]) + 1));
    if (t >= q.rev + Z.type[0]) text(c, q.fact.slice(0, n), W / 2, FACTY, `54px ${LIL}`, '#ffffff', { stroke: 12, blur: 8, maxW: 980 });
  }

  /* ---------------- the countdown: a disc with a draining ring ---------------- */
  function countdown(c, q, t) {
    if (t < q.c0 || t >= q.rev) return;
    const j = Math.min(2, Math.floor((t - q.c0) / q.step)), e = t - q.c0 - j * q.step, left = 1 - cl((t - q.c0) / (3 * q.step)), R = 86, col = LV[q.lvl];
    const k = (j === 0 ? U.backOut(cl((t - q.c0) / 0.25)) : 1) * (1 + 0.12 * (1 - eo(cl(e / 0.18))));
    c.save(); c.translate(W / 2, AY); c.scale(k, k);
    c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.shadowColor = 'transparent';
    c.lineCap = 'round'; c.lineWidth = 14; c.strokeStyle = 'rgba(20,33,61,0.12)'; c.beginPath(); c.arc(0, 0, R - 14, 0, 7); c.stroke();
    c.strokeStyle = rgba(j === 2 ? RED : col, 1); c.beginPath(); c.arc(0, 0, R - 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); c.stroke();
    text(c, String(3 - j), 0, 6, `112px ${LIL}`, NAVY, { blur: 0 });
    c.restore();
  }

  /* ---------------- captions (the questions; answers are on the ribbon) ---------------- */
  function caption(c, t) {
    if (t < hk.end || t >= Z.outro) return;
    let cur = null; for (const x of Z.caps) { if (x[0] <= t) cur = x; else break; }
    if (!cur || !cur[1] || cur[2] === 'ans') return;
    const k = 1 + 0.16 * (1 - eo(cl((t - cur[0]) / 0.14))), s = cur[1].toUpperCase(), font = `900 52px ${DISP}`;
    c.save(); c.font = font; const words = s.split(' '), L = ['']; for (const w of words) { const tr = L[L.length - 1] ? L[L.length - 1] + ' ' + w : w; if (c.measureText(tr).width > 900 && L[L.length - 1]) L.push(w); else L[L.length - 1] = tr; }
    c.translate(W / 2, CAPY); c.scale(k, k);
    L.forEach((l, i) => text(c, l, 0, (i - (L.length - 1) / 2) * 60, font, '#ffffff', { stroke: 13, strokeCol: '#000', blur: 10, maxW: 960 })); c.restore();
  }

  /* ---------------- the hook: flag #10 is already up ---------------- */
  function hookSigns(c, t, box) {
    const k = 1 + 0.05 * Math.sin(t * 7);                                              // on screen from the very first frame
    c.save(); c.translate(box.x + box.w - 30, box.y + 10); c.rotate(-0.16); c.scale(k, k);
    c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = rgba(LV[3], 1); c.beginPath(); c.arc(0, 0, 66, 0, 7); c.fill(); c.shadowColor = 'transparent';
    c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 57, 0, 7); c.stroke(); text(c, '#10', 0, 5, `58px ${LIL}`, '#ffffff', { blur: 0 }); c.restore();
    const k2 = 1 + 0.025 * Math.sin(t * 5), k3 = 1 + 0.04 * Math.sin(t * 6 + 1);
    c.save(); c.translate(W / 2, AY - 6); c.scale(k2, k2);
    text(c, 'CAN YOU NAME', 0, -52, `92px ${LIL}`, '#ffffff', { stroke: 15, blur: 14 }); text(c, 'THIS FLAG?', 0, 50, `112px ${LIL}`, '#ffffff', { stroke: 16, blur: 14 }); c.restore();
    c.save(); c.translate(W / 2, FACTY + 10); c.scale(k3, k3); pill(c, 0, 0, 'ALMOST NOBODY GETS IT', `50px ${LIL}`, rgba(YEL, 1), NAVY, 34, 78); c.restore();
  }
  function endSigns(c, t) {
    const e = t - Z.outro, k = U.backOut(cl((e - 0.5) / 0.32)), k2 = U.backOut(cl((e - 0.9) / 0.3));
    if (e >= 0.5) { ribbon(c, W / 2, AY, 820, 146, LV[0], k); c.save(); c.translate(W / 2, AY); c.scale(k, k); text(c, 'COMMENT YOUR SCORE', 0, 2, `80px ${LIL}`, '#ffffff', { stroke: 12, strokeCol: rgba(shade(LV[0], 0.4), 1), blur: 0, maxW: 740 }); c.restore(); sparkle(c, t, Z.outro + 0.5, 777, W / 2, AY, LV[0]); }
    if (e >= 0.9) { const p = 1 + 0.06 * Math.sin(e * 6); c.save(); c.translate(W / 2, FACTY + 10); c.scale(k2 * p, k2 * p); pill(c, 0, 0, Z.part < 7 ? `FOLLOW FOR PART ${Z.part + 1}` : 'FOLLOW FOR MORE', `56px ${LIL}`, rgba(RED, 1), '#ffffff', 40, 86); c.restore(); }
  }

  /* ---------------- which flag is on the pole, and where ---------------- */
  function flags(t, qa) {
    const out = [];
    const up = (t0) => { const r = cl((t - t0) / 0.5); return { dy: (1 - eo(r)) * 430, a: cl((t - t0) / 0.12) }; };
    const down = (t0) => { const r = cl((t - t0) / 0.2); return { dy: ei(r) * 360, a: 1 - r }; };
    if (t < hk.end) out.push({ F: flagCanvas(Q[9].flag), dy: 0, a: 1 });
    else if (t >= Z.outro) {
      if (t < Z.outro + 0.2) out.push({ F: flagCanvas(Q[9].flag), ...down(Z.outro) });
      out.push({ F: scoreFlag(), ...up(Z.outro + 0.08) });
    } else {
      const prev = qa.i ? Q[qa.i - 1].flag : Q[9].flag, q = qa.q;
      if (t < q.t0 + 0.2) out.push({ F: flagCanvas(prev), ...down(q.t0) });
      out.push({ F: flagCanvas(q.flag), ...up(q.t0 + 0.1), q });
    }
    return out;
  }

  /* ---------------- snow for the winter part ---------------- */
  function snow(c, t) {
    c.save(); c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 110; i++) {
      const sp = 60 + 90 * hash(i, 1, 6), x0 = hash(i, 2, 6) * (W + 100) - 50, y = ((hash(i, 3, 6) * (H + 40) + t * sp) % (H + 40)) - 20, x = x0 + Math.sin(t * 0.9 + i) * 18, r = 1.5 + 3 * hash(i, 4, 6);
      c.globalAlpha = 0.45 + 0.5 * hash(i, 5, 6); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
    c.restore();
  }

  const IMP = Q.map((q) => q.rev).concat([Z.outro + 0.5]);
  function shake(t) { let s = -9; for (const x of IMP) if (x <= t) s = x; const e = t - s; if (e > 0.16) return [0, 0]; const a = 6 * (1 - e / 0.16); return [a * Math.sin(e * 95), a * 0.6 * Math.cos(e * 120)]; }

  /* ---------------- the frame ---------------- */
  function render(c, t) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); drawClouds(c, t);
    const qa = t >= hk.end && t < Z.outro ? TL.qAt(t) : null, [sx, sy] = shake(t);
    const lvl = t < hk.end ? -1 : t >= Z.outro ? -1 : qa.q.lvl;
    header(c, t, qa ? qa.i : -1, lvl);
    c.save(); c.translate(sx, sy);
    if (P.spot) { const gg = c.createRadialGradient(PX + 360, FT + 210, 0, PX + 360, FT + 210, 560); gg.addColorStop(0, 'rgba(255,240,210,0.22)'); gg.addColorStop(1, 'rgba(255,240,210,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gg; c.fillRect(0, 0, W, H); c.restore(); }
    pole(c);
    let box = null;
    for (const f of flags(t, qa)) {
      const shine = f.q && t >= f.q.rev ? (t - f.q.rev) / 0.6 : 0;
      box = waveFlag(c, f.F, PX + 9, FT + f.dy, t, { alpha: f.a, shine });
    }
    if (t < hk.end) hookSigns(c, t, box);
    else if (t >= Z.outro) endSigns(c, t);
    else { countdown(c, qa.q, t); answer(c, qa.q, qa.i, t); }
    c.restore();
    if (P.snow) snow(c, t);
    caption(c, t);
    c.restore();
  }
  g.Film = { render, init() {} };
})(window);
