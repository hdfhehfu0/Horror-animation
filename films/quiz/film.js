/* =========================================================================
   GUESS THE FLAG — film.js : every frame, drawn in code.
   Midnight-blue starry backdrop (the channel's look), a waving flag with real
   proportions and colours, a 3-2-1 ring, the answer pill, progress dots.
   ========================================================================= */
(function (g) {
  'use strict';
  const { U, TL } = g;
  const W = TL.W, H = TL.H;
  const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif', DISP = 'Montserrat, Inter, Arial, sans-serif';
  const GOLD = '#FFD54A';
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const R = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

  /* ---------------- flags, at their official proportions ---------------- */
  const hz = (c, w, h, cols) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, Math.floor(i * h / cols.length), w, Math.ceil(h / cols.length) + 1); });
  const vt = (c, w, h, cols) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(Math.floor(i * w / cols.length), 0, Math.ceil(w / cols.length) + 1, h); });
  const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  const hzw = (c, w, h, bands) => { const tot = bands.reduce((s, b) => s + b[1], 0); let y = 0; for (const [col, wt] of bands) { c.fillStyle = col; c.fillRect(0, Math.floor(y), w, Math.ceil(h * wt / tot) + 1); y += h * wt / tot; } };
  const poly = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); };
  const star = (c, x, y, r, col, rot = -Math.PI / 2) => poly(c, Array.from({ length: 10 }, (_, k) => [x + Math.cos(rot + k * Math.PI / 5) * (k % 2 ? r * 0.382 : r), y + Math.sin(rot + k * Math.PI / 5) * (k % 2 ? r * 0.382 : r)]), col);
  // a white band at the hoist whose edge is n points between x0 and x1 (fractions of the length)
  const serr = (c, w, h, n, x0, x1) => poly(c, [[0, 0], [x0 * w, 0]].concat(...Array.from({ length: n }, (_, i) => [[x1 * w, (i + 0.5) * h / n], [x0 * w, (i + 1) * h / n]])).concat([[0, h]]), '#FFFFFF');
  const diag = (c, w, h, lw, col) => { c.save(); c.lineWidth = lw; c.lineCap = 'square'; c.strokeStyle = col; c.beginPath(); c.moveTo(0, h); c.lineTo(w, 0); c.stroke(); c.restore(); };
  const FLAGS = {
    japan: [2 / 3, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); disc(c, w / 2, h / 2, h * 0.3, '#BC002D'); }],
    germany: [3 / 5, (c, w, h) => hz(c, w, h, ['#000000', '#DD0000', '#FFCE00'])],
    france: [2 / 3, (c, w, h) => vt(c, w, h, ['#0055A4', '#FFFFFF', '#EF4135'])],
    ukraine: [2 / 3, (c, w, h) => hz(c, w, h, ['#0057B7', '#FFD700'])],
    nigeria: [1 / 2, (c, w, h) => vt(c, w, h, ['#008751', '#FFFFFF', '#008751'])],
    bangladesh: [3 / 5, (c, w, h) => { c.fillStyle = '#006A4E'; c.fillRect(0, 0, w, h); disc(c, w * 0.45, h / 2, w * 0.2, '#F42A41'); }],
    ireland: [1 / 2, (c, w, h) => vt(c, w, h, ['#169B62', '#FFFFFF', '#FF883E'])],
    colombia: [2 / 3, (c, w, h) => { c.fillStyle = '#FCD116'; c.fillRect(0, 0, w, h / 2 + 1); c.fillStyle = '#003893'; c.fillRect(0, h / 2, w, h / 4 + 1); c.fillStyle = '#CE1126'; c.fillRect(0, h * 0.75, w, h / 4 + 1); }],
    laos: [2 / 3, (c, w, h) => { hz(c, w, h, ['#CE1126', '#002868', '#002868', '#CE1126']); disc(c, w / 2, h / 2, h * 0.2, '#FFFFFF'); }],
    chad: [2 / 3, (c, w, h) => vt(c, w, h, ['#002664', '#FECB00', '#C60C30'])],
    italy: [2 / 3, (c, w, h) => vt(c, w, h, ['#009246', '#FFFFFF', '#CE2B37'])],
    russia: [2 / 3, (c, w, h) => hz(c, w, h, ['#FFFFFF', '#0039A6', '#D52B1E'])],
    netherlands: [2 / 3, (c, w, h) => hz(c, w, h, ['#AE1C28', '#FFFFFF', '#21468B'])],
    indonesia: [2 / 3, (c, w, h) => hz(c, w, h, ['#E70011', '#FFFFFF'])],
    austria: [2 / 3, (c, w, h) => hz(c, w, h, ['#C8102E', '#FFFFFF', '#C8102E'])],
    hungary: [1 / 2, (c, w, h) => hz(c, w, h, ['#CE2939', '#FFFFFF', '#477050'])],
    belgium: [13 / 15, (c, w, h) => vt(c, w, h, ['#000000', '#FDDA24', '#EF3340'])],
    lithuania: [3 / 5, (c, w, h) => hz(c, w, h, ['#FDB913', '#006A44', '#C1272D'])],
    estonia: [7 / 11, (c, w, h) => hz(c, w, h, ['#0072CE', '#000000', '#FFFFFF'])],
    poland: [5 / 8, (c, w, h) => hz(c, w, h, ['#FFFFFF', '#DC143C'])],
    thailand: [2 / 3, (c, w, h) => hz(c, w, h, ['#A51931', '#F4F5F8', '#2D2A4A', '#2D2A4A', '#F4F5F8', '#A51931'])],
    peru: [2 / 3, (c, w, h) => vt(c, w, h, ['#D91023', '#FFFFFF', '#D91023'])],
    bulgaria: [3 / 5, (c, w, h) => hz(c, w, h, ['#FFFFFF', '#00966E', '#D62612'])],
    armenia: [1 / 2, (c, w, h) => hz(c, w, h, ['#D90012', '#0033A0', '#F2A800'])],
    luxembourg: [3 / 5, (c, w, h) => hz(c, w, h, ['#EF3340', '#FFFFFF', '#00A3E0'])],
    mali: [2 / 3, (c, w, h) => vt(c, w, h, ['#14B53A', '#FCD116', '#CE1126'])],
    yemen: [2 / 3, (c, w, h) => hz(c, w, h, ['#CE1126', '#FFFFFF', '#000000'])],
    sierraleone: [2 / 3, (c, w, h) => hz(c, w, h, ['#1EB53A', '#FFFFFF', '#0072C6'])],
    romania: [2 / 3, (c, w, h) => vt(c, w, h, ['#002B7F', '#FCD116', '#CE1126'])],
    vietnam: [2 / 3, (c, w, h) => { c.fillStyle = '#DA251D'; c.fillRect(0, 0, w, h); star(c, w / 2, h / 2, w / 5, '#FFFF00'); }],
    czechia: [2 / 3, (c, w, h) => { hz(c, w, h, ['#FFFFFF', '#D7141A']); poly(c, [[0, 0], [w / 2, h / 2], [0, h]], '#11457E'); }],
    chile: [2 / 3, (c, w, h) => { hz(c, w, h, ['#FFFFFF', '#D52B1E']); c.fillStyle = '#0039A6'; c.fillRect(0, 0, h / 2, h / 2); star(c, h / 4, h / 4, h / 8, '#FFFFFF'); }],
    uae: [1 / 2, (c, w, h) => { hz(c, w, h, ['#00732F', '#FFFFFF', '#000000']); c.fillStyle = '#FF0000'; c.fillRect(0, 0, w / 4, h); }],
    latvia: [1 / 2, (c, w, h) => hzw(c, w, h, [['#9E3039', 2], ['#FFFFFF', 1], ['#9E3039', 2]])],
    madagascar: [2 / 3, (c, w, h) => { hz(c, w, h, ['#FC3D32', '#007E3A']); c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w / 3, h); }],
    guinea: [2 / 3, (c, w, h) => vt(c, w, h, ['#CE1126', '#FCD116', '#009460'])],
    gabon: [3 / 4, (c, w, h) => hz(c, w, h, ['#009E60', '#FCD116', '#3A75C4'])],
    mauritius: [2 / 3, (c, w, h) => hz(c, w, h, ['#EA2839', '#1A206D', '#FFD500', '#00A551'])],
    monaco: [4 / 5, (c, w, h) => hz(c, w, h, ['#CE1126', '#FFFFFF'])],
    usa: [10 / 19, (c, w, h) => {
      hz(c, w, h, Array.from({ length: 13 }, (_, i) => (i % 2 ? '#FFFFFF' : '#B22234')));
      c.fillStyle = '#3C3B6E'; c.fillRect(0, 0, 0.76 * h, h * 7 / 13);
      for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) star(c, (0.063 * (r % 2 ? 2 : 1) + 0.126 * k) * h, 0.054 * (r + 1) * h, 0.0308 * h, '#FFFFFF');
    }],
    china: [2 / 3, (c, w, h) => {                       // the official 30 x 20 grid; each small star points at the big one
      const u = h / 20; c.fillStyle = '#EE1C25'; c.fillRect(0, 0, w, h); star(c, 5 * u, 5 * u, 3 * u, '#FFFF00');
      for (const [x, y] of [[10, 2], [12, 4], [12, 7], [10, 9]]) star(c, x * u, y * u, u, '#FFFF00', Math.atan2(5 - y, 5 - x));
    }],
    cuba: [1 / 2, (c, w, h) => { hz(c, w, h, ['#002A8F', '#FFFFFF', '#002A8F', '#FFFFFF', '#002A8F']); const a = h * Math.sqrt(3) / 2; poly(c, [[0, 0], [a, h / 2], [0, h]], '#CF142B'); star(c, a / 3, h / 2, 0.13 * h, '#FFFFFF'); }],
    ghana: [2 / 3, (c, w, h) => { hz(c, w, h, ['#CE1126', '#FCD116', '#006B3F']); star(c, w / 2, h / 2 + 0.02 * h, 0.184 * h, '#000000'); }],
    kuwait: [1 / 2, (c, w, h) => { hz(c, w, h, ['#007A3D', '#FFFFFF', '#CE1126']); poly(c, [[0, 0], [w / 4, h / 3], [w / 4, 2 * h / 3], [0, h]], '#000000'); }],
    botswana: [2 / 3, (c, w, h) => hzw(c, w, h, [['#75AADB', 9], ['#FFFFFF', 1], ['#000000', 4], ['#FFFFFF', 1], ['#75AADB', 9]])],
    bahamas: [1 / 2, (c, w, h) => { hz(c, w, h, ['#00778B', '#FFC72C', '#00778B']); poly(c, [[0, 0], [h * Math.sqrt(3) / 2, h / 2], [0, h]], '#000000'); }],
    gambia: [2 / 3, (c, w, h) => hzw(c, w, h, [['#CE1126', 6], ['#FFFFFF', 1], ['#0C1C8C', 4], ['#FFFFFF', 1], ['#3A7728', 6]])],
    cameroon: [2 / 3, (c, w, h) => { vt(c, w, h, ['#007A5E', '#CE1126', '#FCD116']); star(c, w / 2, h / 2 + 0.015 * h, 0.17 * h, '#FCD116'); }],
    senegal: [2 / 3, (c, w, h) => { vt(c, w, h, ['#00853F', '#FDEF42', '#E31B23']); star(c, w / 2, h / 2 + 0.015 * h, 0.17 * h, '#00853F'); }],
    somalia: [2 / 3, (c, w, h) => { c.fillStyle = '#4189DD'; c.fillRect(0, 0, w, h); star(c, w / 2, h / 2 + 0.02 * h, 0.27 * h, '#FFFFFF'); }],
    myanmar: [2 / 3, (c, w, h) => { hz(c, w, h, ['#FECB00', '#34B233', '#EA2839']); star(c, w / 2, h / 2 + 0.04 * h, 0.37 * h, '#FFFFFF'); }],
    panama: [2 / 3, (c, w, h) => {
      c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h); c.fillStyle = '#D21034'; c.fillRect(w / 2, 0, w / 2, h / 2); c.fillStyle = '#005293'; c.fillRect(0, h / 2, w / 2, h / 2);
      star(c, w / 4, h / 4, 0.11 * h, '#005293'); star(c, 3 * w / 4, 3 * h / 4, 0.11 * h, '#D21034');
    }],
    burkina: [2 / 3, (c, w, h) => { hz(c, w, h, ['#EF2B2D', '#009E49']); star(c, w / 2, h / 2 + 0.02 * h, 0.18 * h, '#FCD116'); }],
    benin: [2 / 3, (c, w, h) => { hz(c, w, h, ['#FCD116', '#E8112D']); c.fillStyle = '#008751'; c.fillRect(0, 0, 0.4 * w, h); }],
    sudan: [1 / 2, (c, w, h) => { hz(c, w, h, ['#D21034', '#FFFFFF', '#000000']); poly(c, [[0, 0], [w / 3, h / 2], [0, h]], '#007229'); }],
    togo: [3 / 5, (c, w, h) => { hz(c, w, h, ['#006A4E', '#FFCE00', '#006A4E', '#FFCE00', '#006A4E']); c.fillStyle = '#D21034'; c.fillRect(0, 0, 0.6 * h, 0.6 * h); star(c, 0.3 * h, 0.31 * h, 0.17 * h, '#FFFFFF'); }],
    guineabissau: [1 / 2, (c, w, h) => { hz(c, w, h, ['#FCD116', '#009E49']); c.fillStyle = '#CE1126'; c.fillRect(0, 0, w / 3, h); star(c, w / 6, h / 2 + 0.02 * h, 0.17 * h, '#000000'); }],
    liberia: [10 / 19, (c, w, h) => { hz(c, w, h, Array.from({ length: 11 }, (_, i) => (i % 2 ? '#FFFFFF' : '#BF0A30'))); const s = h * 5 / 11; c.fillStyle = '#002868'; c.fillRect(0, 0, s, s); star(c, s / 2, s / 2 + 0.02 * s, 0.3 * s, '#FFFFFF'); }],
    bolivia: [2 / 3, (c, w, h) => hz(c, w, h, ['#D52B1E', '#F9E300', '#007934'])],
    qatar: [11 / 28, (c, w, h) => { c.fillStyle = '#8A1538'; c.fillRect(0, 0, w, h); serr(c, w, h, 9, 0.24, 0.32); }],
    bahrain: [3 / 5, (c, w, h) => { c.fillStyle = '#CE1126'; c.fillRect(0, 0, w, h); serr(c, w, h, 5, 0.25, 0.38); }],
    seychelles: [1 / 2, (c, w, h) => {                   // five bands fanning out from the bottom hoist corner
      const o = [0, h], pts = [[0, 0], [w / 3, 0], [2 * w / 3, 0], [w, 0], [w, h / 3], [w, 2 * h / 3], [w, h]];
      poly(c, [o, pts[0], pts[1]], '#003F87'); poly(c, [o, pts[1], pts[2]], '#FCD856'); poly(c, [o, pts[2], pts[3], pts[4]], '#D62828');
      poly(c, [o, pts[4], pts[5]], '#FFFFFF'); poly(c, [o, pts[5], pts[6]], '#007A3D');
    }],
    venezuela: [2 / 3, (c, w, h) => { hz(c, w, h, ['#FFCC00', '#00247D', '#CF142B']); for (let k = 0; k < 8; k++) { const a = (-70 + k * 20) * Math.PI / 180; star(c, w / 2 + Math.sin(a) * 0.32 * h, 0.75 * h - Math.cos(a) * 0.32 * h, 0.04 * h, '#FFFFFF'); } }],
    honduras: [1 / 2, (c, w, h) => { hz(c, w, h, ['#0073CF', '#FFFFFF', '#0073CF']); for (const [dx, dy] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) star(c, w / 2 + dx * 0.12 * h, h / 2 + dy * 0.06 * h, 0.035 * h, '#0073CF'); }],
    tanzania: [2 / 3, (c, w, h) => { poly(c, [[0, 0], [w, 0], [0, h]], '#1EB53A'); poly(c, [[w, 0], [w, h], [0, h]], '#00A3DD'); diag(c, w, h, 0.32 * h, '#FCD116'); diag(c, w, h, 0.22 * h, '#000000'); }],
    suriname: [2 / 3, (c, w, h) => { hzw(c, w, h, [['#377E3F', 2], ['#FFFFFF', 1], ['#B40A2D', 4], ['#FFFFFF', 1], ['#377E3F', 2]]); star(c, w / 2, h / 2 + 0.02 * h, 0.2 * h, '#ECC81D'); }],
    congo: [2 / 3, (c, w, h) => { poly(c, [[0, 0], [w, 0], [0, h]], '#009543'); poly(c, [[w, 0], [w, h], [0, h]], '#DC241F'); diag(c, w, h, 0.33 * h, '#FBDE4A'); }],
    niger: [6 / 7, (c, w, h) => { hz(c, w, h, ['#E05206', '#FFFFFF', '#0DB02B']); disc(c, w / 2, h / 2, 0.125 * h, '#E05206'); }],
    costarica: [3 / 5, (c, w, h) => hzw(c, w, h, [['#002B7F', 1], ['#FFFFFF', 1], ['#CE1126', 2], ['#FFFFFF', 1], ['#002B7F', 1]])],
    palau: [5 / 8, (c, w, h) => { c.fillStyle = '#4AADD6'; c.fillRect(0, 0, w, h); disc(c, w * 0.44, h / 2, h * 0.3, '#FFDE00'); }],
    ivorycoast: [2 / 3, (c, w, h) => vt(c, w, h, ['#F77F00', '#FFFFFF', '#009E60'])],
  };
  const flagCache = {};
  function flagCanvas(key) {
    if (flagCache[key]) return flagCache[key];
    const [r, draw] = FLAGS[key], fw = 1200, fh = Math.round(fw * r), f = mk(fw, fh);
    draw(f.getContext('2d'), fw, fh); return (flagCache[key] = f);
  }
  // the flag waves: cut into thin columns that ride a travelling sine, then shaded light/dark along the folds
  const wv = mk(960, 720), wx = wv.getContext('2d');
  function wavingFlag(c, key, cx, cy, dw, t, o = {}) {
    const F = flagCanvas(key), r = F.height / F.width, w = Math.round(dw), h = Math.round(dw * r), pad = 50, N = 120, amp = h * 0.035;
    wx.setTransform(1, 0, 0, 1, 0, 0); wx.globalCompositeOperation = 'source-over'; wx.clearRect(0, 0, wv.width, wv.height);
    const fold = (u) => u * Math.PI * 2.1 - t * 3.4;
    for (let i = 0; i < N; i++) {
      const xa = Math.floor(i / N * w), xb = Math.ceil((i + 1) / N * w), u = xa / w;
      const dy = Math.sin(fold(u)) * amp * (0.25 + 0.75 * u);
      const sx = xa / w * F.width, sw = Math.min(F.width - sx, (xb - xa + 1) / w * F.width);
      wx.drawImage(F, sx, 0, sw, F.height, pad + xa, pad + dy, sw / F.width * w, h);
    }
    wx.globalCompositeOperation = 'source-atop';
    const gr = wx.createLinearGradient(pad, 0, pad + w, 0);
    for (let s = 0; s <= 48; s++) { const u = s / 48, sh = Math.cos(fold(u)) * (0.25 + 0.75 * u); gr.addColorStop(u, sh > 0 ? `rgba(255,255,255,${0.16 * sh})` : `rgba(0,0,0,${-0.24 * sh})`); }
    wx.fillStyle = gr; wx.fillRect(0, 0, wv.width, wv.height);
    if (o.shine > 0 && o.shine < 1) {                                                 // a bright sweep across the flag on the reveal
      const sx2 = pad - 200 + o.shine * (w + 400), sg = wx.createLinearGradient(sx2 - 120, 0, sx2 + 120, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      wx.fillStyle = sg; wx.fillRect(0, 0, wv.width, wv.height);
    }
    wx.globalCompositeOperation = 'source-over';
    c.save(); c.translate(cx, cy); c.scale(o.k || 1, o.k || 1); c.globalAlpha = o.alpha == null ? 1 : o.alpha;
    if (o.filter) c.filter = o.filter;
    c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 60; c.shadowOffsetY = 26;
    c.drawImage(wv, -w / 2 - pad, -h / 2 - pad);
    c.restore();
    return { w, h };
  }

  /* ---------------- the backdrop: midnight blue, stars, a slow glow ---------------- */
  const bg = mk(W, H);
  (function () {
    const b = bg.getContext('2d'), gr = b.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#0b1633'); gr.addColorStop(0.55, '#081027'); gr.addColorStop(1, '#04070f'); b.fillStyle = gr; b.fillRect(0, 0, W, H);
    const r = R(91);
    for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H, m = Math.pow(r(), 9), s = 0.6 + m * 2.6; b.fillStyle = `rgba(255,255,255,${0.25 + 0.75 * m})`; b.beginPath(); b.arc(x, y, s, 0, 7); b.fill(); }
  })();
  const twinkle = (() => { const r = R(17), a = []; for (let i = 0; i < 60; i++) a.push([r() * W, r() * H, 1 + r() * 2.2, r() * 6, 0.6 + r() * 1.6]); return a; })();
  function backdrop(c, t, tint, tintA) {
    c.drawImage(bg, 0, 0);
    for (const [x, y, s, ph, sp] of twinkle) { const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * sp + ph)); c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
    const gx = W / 2 + Math.sin(t * 0.3) * 120, gy = 880;
    const gr = c.createRadialGradient(gx, gy, 20, gx, gy, 760); gr.addColorStop(0, `rgba(${tint},${tintA})`); gr.addColorStop(1, `rgba(${tint},0)`);
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
  }

  /* ---------------- text and pieces ---------------- */
  function text(c, s, x, y, font, fill, o = {}) {
    c.save(); c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
    if ('letterSpacing' in c && o.ls) c.letterSpacing = o.ls;
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = o.blur == null ? 18 : o.blur; c.shadowOffsetY = 6;
    if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeCol || '#000'; c.lineJoin = 'round'; c.strokeText(s, x, y); }
    c.fillStyle = fill; c.fillText(s, x, y); c.restore();
  }
  function pill(c, cx, cy, label, font, bgc, fg, padX, h, k = 1) {
    c.save(); c.font = font; const tw = c.measureText(label).width, w = tw + padX * 2;
    c.translate(cx, cy); c.scale(k, k);
    c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fillStyle = bgc; c.fill();
    c.shadowColor = 'transparent'; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, 3);
    c.restore(); return w;
  }
  function header(c, t, a = 1, k = 1) {
    c.save(); c.globalAlpha = a; c.translate(W / 2, 320); c.scale(k, k);
    text(c, 'GUESS THE FLAG', 0, 0, `900 96px ${DISP}`, '#ffffff', { ls: '2px' });
    c.restore();
  }
  function subPill(c, k) { if (k > 0) pill(c, W / 2, 426, 'IN 3 SECONDS', `900 46px ${DISP}`, GOLD, '#111111', 40, 84, k); }
  function dots(c, done, cur, t) {
    const n = TL.Q.length, sp = 58, x0 = W / 2 - (n - 1) * sp / 2, y = 532;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * sp;
      if (i < done) { c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); }
      else { c.lineWidth = 3; c.strokeStyle = i === cur ? `rgba(255,213,74,${0.6 + 0.4 * Math.sin(t * 8)})` : 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(x, y, i === cur ? 13 : 11, 0, 7); c.stroke(); }
    }
  }
  function ring(c, cx, cy, n, prog, pop, a) {
    const col = ['#ef4444', '#facc15', '#22c55e'][n - 1];
    c.save(); c.globalAlpha = a;
    c.lineWidth = 20; c.strokeStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.arc(cx, cy, 96, 0, 7); c.stroke();
    c.strokeStyle = col; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 24;
    c.beginPath(); c.arc(cx, cy, 96, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog); c.stroke();
    c.restore();
    c.save(); c.globalAlpha = a; c.translate(cx, cy); c.scale(pop, pop); text(c, String(n), 0, 6, `900 124px ${DISP}`, '#ffffff'); c.restore();
  }
  function check(c, x, y, s) { c.save(); c.lineWidth = 12 * s; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x - 22 * s, y); c.lineTo(x - 6 * s, y + 17 * s); c.lineTo(x + 24 * s, y - 18 * s); c.stroke(); c.restore(); }

  /* ---------------- the frame ---------------- */
  const FY = 960, FW = 820;
  function render(ctx, t) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const Q = TL.Q, qa = TL.qAt(t);
    if (t < TL.HOOK) {                                                               // the hook: title, the mystery flag, the dare
      backdrop(ctx, t, '120,90,255', 0.16);
      const k = U.backOut(U.clamp(t / 0.35)); header(ctx, t, U.clamp(t / 0.2), 0.6 + 0.4 * k);
      subPill(ctx, U.backOut(U.clamp((t - 0.3) / 0.3)));
      const out = U.easeIn(U.smooth(1.95, 2.2, t));
      wavingFlag(ctx, Q[Q.length - 1].flag, W / 2 - out * 1100, FY, FW, t, { filter: 'brightness(0) invert(0.16)', alpha: U.clamp((t - 0.15) / 0.3) });
      ctx.save(); ctx.globalAlpha = U.clamp((t - 0.3) / 0.3) * (1 - out); text(ctx, '?', W / 2 - out * 1100, FY + 10, `900 300px ${DISP}`, 'rgba(255,255,255,0.92)'); ctx.restore();
      const d = U.backOut(U.clamp((t - 0.7) / 0.3));
      if (d > 0) { ctx.save(); ctx.translate(W / 2, 1380); ctx.scale(d, d); text(ctx, 'ONLY 1% GET 10/10', 0, 0, `900 74px ${DISP}`, GOLD); ctx.restore(); }
      dots(ctx, 0, -1, t);
    } else if (qa) {
      const { i, lt, q } = qa, [lvName, lvCol] = TL.LEVELS[q.lvl];
      const rgb = { 0: '34,197,94', 1: '250,204,21', 2: '249,115,22', 3: '239,68,68' }[q.lvl];
      const impossible = q.lvl === 3, beat = impossible ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
      backdrop(ctx, t, rgb, 0.13 + 0.12 * beat);
      header(ctx, t); subPill(ctx, 1);
      const revealed = lt >= TL.REVEAL;
      dots(ctx, i + (revealed ? 1 : 0), i, t);
      // the level pill with the flag number
      const lk = i > 0 && TL.Q[i - 1].lvl === q.lvl ? 1 : U.backOut(U.clamp(lt / 0.3));
      pill(ctx, W / 2, 624, `${i + 1}/10  ·  ${lvName}`, `900 40px ${DISP}`, lvCol, lvName === 'MEDIUM' ? '#111' : '#fff', 34, 74, lk);
      // the flag flies in from the right and out to the left
      const inK = U.easeOut(U.clamp(lt / 0.35)), outK = U.easeIn(U.smooth(3.95, 4.2, lt));
      let shake = 0; if (impossible && !revealed) shake = Math.sin(t * 60) * 3 * Math.max(0, 1 - ((lt - 0.3) % 1) / 0.25);
      wavingFlag(ctx, q.flag, W / 2 + (1 - inK) * 1100 - outK * 1100 + shake, FY, FW, t, { shine: revealed ? (lt - TL.REVEAL) / 0.6 : 0 });
      if (!revealed) {                                                               // 3, 2, 1
        const e = lt - 0.3;
        if (e >= 0) { const n = 3 - Math.floor(e), f = e % 1; ring(ctx, W / 2, 1380, n, 1 - e / 3, 1 + 0.28 * Math.exp(-f * 9), U.clamp(e / 0.15)); }
      } else {                                                                       // the answer
        const r = lt - TL.REVEAL, k = U.backOut(U.clamp(r / 0.28)) * (1 - outK * 0.0);
        ctx.save(); ctx.font = `900 82px ${DISP}`; const tw = ctx.measureText(q.name).width; ctx.restore();
        const w = tw + 200, hgt = 140;
        ctx.save(); ctx.translate(W / 2, 1380); ctx.scale(k, k); ctx.globalAlpha = 1 - outK;
        ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
        ctx.beginPath(); ctx.roundRect(-w / 2, -hgt / 2, w, hgt, 34); ctx.fillStyle = '#16a34a'; ctx.fill(); ctx.shadowColor = 'transparent';
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke();
        check(ctx, -w / 2 + 70, 0, 1.15);
        ctx.font = `900 82px ${DISP}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(q.name, 36, 6);
        ctx.restore();
        if (q.note) { const na = U.clamp((r - 0.2) / 0.25) * (1 - outK); ctx.save(); ctx.globalAlpha = na; text(ctx, q.note, W / 2, 1520, `800 38px ${SANS}`, GOLD, { stroke: 8, strokeCol: 'rgba(0,0,0,0.85)' }); ctx.restore(); }
        const fl = Math.max(0, 1 - r / 0.18) * 0.22; if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
      }
    } else {                                                                         // the end card
      const e = t - (TL.DURATION - TL.END);
      backdrop(ctx, t, '255,213,74', 0.12);
      header(ctx, t, 1, 1); dots(ctx, TL.Q.length, -1, t);
      const a = U.backOut(U.clamp(e / 0.35));
      ctx.save(); ctx.translate(W / 2, 830); ctx.scale(a, a);
      text(ctx, 'HOW MANY', 0, -70, `900 104px ${DISP}`, '#fff'); text(ctx, 'DID YOU GET?', 0, 50, `900 104px ${DISP}`, '#fff');
      ctx.restore();
      pill(ctx, W / 2, 1035, 'COMMENT YOUR SCORE', `900 54px ${DISP}`, GOLD, '#111', 48, 110, U.backOut(U.clamp((e - 0.35) / 0.3)));
      const tiers = [['0 - 3', 'BEGINNER', '#94a3b8'], ['4 - 6', 'EXPLORER', '#22c55e'], ['7 - 9', 'EXPERT', '#f97316'], ['10', 'GENIUS', '#ef4444']];
      tiers.forEach(([s, lab, col], j) => {
        const ta = U.clamp((e - 0.7 - j * 0.12) / 0.25); if (ta <= 0) return;
        const y = 1190 + j * 86; ctx.save(); ctx.globalAlpha = ta; ctx.translate((1 - U.easeOut(ta)) * 60, 0);
        text(ctx, s, W / 2 - 40, y, `900 50px ${DISP}`, '#fff', { align: 'right' }); text(ctx, lab, W / 2 + 10, y, `900 50px ${DISP}`, col, { align: 'left' });
        ctx.restore();
      });
      const fa = U.clamp((e - 1.5) / 0.3); ctx.save(); ctx.globalAlpha = fa; text(ctx, `FOLLOW FOR PART ${TL.PART + 1}`, W / 2, 1580, `800 44px ${SANS}`, 'rgba(255,255,255,0.85)', { ls: '3px' }); ctx.restore();
    }
    ctx.restore();
  }
  g.QuizFlags = { FLAGS, flagCanvas, wavingFlag };              // shared with the other quiz styles
  g.Film = { render };
})(window);
