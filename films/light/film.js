/* =========================================================================
   THE LIGHTHOUSE — film.js
   Draws one frame: the scene into the picture strip (1080x654, flat vector
   style: bold dark outlines, flat colours, a soft vignette), the subtitle
   burned into the strip, then the 9:16 frame: the strip enlarged and blurred
   to fill it, the strip itself across the middle, and the two white labels.
   No one's eyes are drawn: you wear your raincoat hood low, Tom's sou'wester
   brim covers his, and Arne is only ever a figure in the dark.
   Film.render(ctx, t) is a pure function of t.
   ========================================================================= */
(function (g) {
  'use strict';
  const { U, TL } = g;
  const W = TL.W, HT = TL.H, B = TL.BAND, BW = B.w, BH = B.h;
  const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif', HAND = '"Caveat", "Segoe Print", cursive';
  if (document.fonts && document.fonts.load) for (const f of ['700 62px Inter', '800 26px Inter', '700 29px Inter', '700 60px Caveat']) document.fonts.load(f).catch(() => {});
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const band = mk(BW, BH), bx = band.getContext('2d'), s1 = mk(270, 164), s1x = s1.getContext('2d'), s2 = mk(68, 41), s2x = s2.getContext('2d');
  const INK = '#161616', LW = 4;
  const R = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

  /* ------------------------------ drawing helpers ------------------------------ */
  function path(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); }
  function shape(c, pts, fill, lw = LW) { path(c, pts); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } }
  function rr(c, x, y, w, h, r, fill, lw = LW) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } }
  function circ(c, x, y, r, fill, lw = LW) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } }
  function lineP(c, x0, y0, x1, y1, w = LW, col = INK) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
  function grad(c, y0, y1, a, b) { const gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; }
  function glow(c, x, y, r, rgb, a) { const gr = c.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.35, `rgba(${rgb},${a * 0.35})`); gr.addColorStop(1, `rgba(${rgb},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
  function vignette(c, a = 0.5) { const gr = c.createRadialGradient(BW / 2, BH / 2, BH * 0.35, BW / 2, BH / 2, BW * 0.62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = gr; c.fillRect(0, 0, BW, BH); }
  function snow(c, t, n = 70, a = 0.8, wind = 18) {
    const r = R(7); c.fillStyle = `rgba(255,255,255,${a})`;
    for (let i = 0; i < n; i++) { const x0 = r() * BW, sp = 25 + r() * 35, ph = r() * 100, sz = 1.4 + r() * 2.2; const y = ((ph * 17 + t * sp) % (BH + 20)) - 10, x = (x0 + t * wind + 12 * Math.sin(t * 0.8 + ph)) % BW; c.beginPath(); c.arc(x, y, sz, 0, 7); c.fill(); }
  }
  function sea(c, y0, col, wave, t, night = false) {
    c.fillStyle = col; c.fillRect(0, y0, BW, BH - y0);
    c.strokeStyle = wave; c.lineWidth = 3; c.lineCap = 'round';
    const r = R(3);
    for (let i = 0; i < 46; i++) {
      const yy = y0 + 10 + Math.pow(r(), 1.3) * (BH - y0 - 10), sc = 0.5 + (yy - y0) / (BH - y0), w = 26 * sc, x = (r() * BW + t * (8 + 10 * sc) + 30 * Math.sin(t * 0.6 + i)) % (BW + 60) - 30;
      c.globalAlpha = night ? 0.35 : 0.55; c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + w / 2, yy - 4 * sc, x + w, yy); c.stroke();
    }
    c.globalAlpha = 1;
  }
  function rocks(c, pts, fill = '#4a4e55') { shape(c, pts, fill); }
  function pine(c, x, y, h, col = '#1f3a33') { for (let k = 0; k < 3; k++) { const yy = y - h * (0.25 + 0.27 * k), w = h * (0.42 - 0.1 * k); shape(c, [[x - w, yy + h * 0.3], [x, yy - h * 0.12], [x + w, yy + h * 0.3]], col, 3); } lineP(c, x, y, x, y - h * 0.22, 6, '#3b2a1e'); }

  // the lighthouse: white tower, red bands, gallery, lantern room (lit or dark), and its beam
  function lighthouse(c, x, base, h, lit, beamA = null, beamLen = 1600) {
    const wb = h * 0.24, wt = h * 0.15, top = base - h;
    shape(c, [[x - wb / 2, base], [x - wt / 2, top], [x + wt / 2, top], [x + wb / 2, base]], '#efece4');
    for (const [f0, f1] of [[0.18, 0.3], [0.56, 0.68]]) { const y0 = base - h * f0, y1 = base - h * f1, w0 = U.lerp(wb, wt, f0) / 2, w1 = U.lerp(wb, wt, f1) / 2; shape(c, [[x - w0, y0], [x - w1, y1], [x + w1, y1], [x + w0, y0]], '#b8352d', 3); }
    rr(c, x - h * 0.035, base - h * 0.1, h * 0.07, h * 0.1, 3, '#3a2a20', 3);
    rr(c, x - wt * 0.75, top - h * 0.025, wt * 1.5, h * 0.03, 2, '#2b2b2b', 3);                 // gallery
    for (let i = -3; i <= 3; i++) lineP(c, x + i * wt * 0.22, top - h * 0.025, x + i * wt * 0.22, top - h * 0.06, 2.5);
    rr(c, x - wt * 0.42, top - h * 0.13, wt * 0.84, h * 0.105, 3, lit ? '#ffe6a3' : '#59636e', 3);  // lantern
    lineP(c, x, top - h * 0.13, x, top - h * 0.025, 2.5);
    shape(c, [[x - wt * 0.5, top - h * 0.128], [x, top - h * 0.19], [x + wt * 0.5, top - h * 0.128]], '#2b2b2b', 3);   // dome
    const lx = x, ly = top - h * 0.078;
    if (lit) {
      glow(c, lx, ly, h * 0.35, '255,226,150', 0.75);
      if (beamA !== null) for (const s of [1, -1]) {
        const a = beamA + (s < 0 ? Math.PI : 0), dx = Math.cos(a), sp = Math.abs(Math.cos(a)) * 0.85 + 0.15;      // the far side of the sweep reads fainter
        if (dx * s === 0) continue;
        c.save(); c.globalCompositeOperation = 'lighter';
        const L = beamLen * sp, ex = lx + dx * L, half = 0.09 * L;
        const gr = c.createLinearGradient(lx, ly, ex, ly); gr.addColorStop(0, `rgba(255,232,170,${0.55 * sp})`); gr.addColorStop(1, 'rgba(255,232,170,0)');
        c.fillStyle = gr; c.beginPath(); c.moveTo(lx, ly - 6); c.lineTo(ex, ly - half * 0.35); c.lineTo(ex, ly + half); c.lineTo(lx, ly + 6); c.closePath(); c.fill(); c.restore();
      }
    }
    return { lx, ly };
  }
  function cottage(c, x, base, w, h, lit) {
    shape(c, [[x, base], [x, base - h], [x + w, base - h], [x + w, base]], '#e9e5dc');
    shape(c, [[x - 10, base - h], [x + w * 0.5, base - h * 1.55], [x + w + 10, base - h]], '#59514a');
    rr(c, x + w * 0.62, base - h * 0.62, w * 0.22, h * 0.32, 2, lit ? '#ffcf73' : '#7c8a96', 3);
    rr(c, x + w * 0.15, base - h * 0.62, w * 0.2, h * 0.62, 2, '#5a3d2a', 3);
  }
  function boat(c, x, y, s, t) {
    const bob = Math.sin(t * 1.6) * 3 * s, rot = Math.sin(t * 1.3 + 1) * 0.025;
    c.save(); c.translate(x, y + bob); c.rotate(rot); c.scale(s, s);
    shape(c, [[-110, -10], [110, -18], [92, 26], [-96, 26]], '#2f4c40');
    lineP(c, -104, 0, 104, -6, 3, '#d8d2c4');
    shape(c, [[-30, -18], [-30, -66], [30, -66], [40, -18]], '#efeae0');
    rr(c, -18, -56, 22, 18, 2, '#9fb6c6', 2.5);
    lineP(c, 52, -16, 52, -96, 4);
    c.restore();
  }
  // you: yellow raincoat, the hood up and low over your eyes
  function you(c, x, y, s, o = {}) {
    const H = 190 * s, walk = o.walk || 0, ph = (o.t || 0) * 5.5;
    const sw = walk * Math.sin(ph) * 0.18 * H;
    lineP(c, x - 0.06 * H, y - 0.4 * H, x - 0.06 * H + sw, y, 6 * s, '#2a2a2a'); lineP(c, x + 0.06 * H, y - 0.4 * H, x + 0.06 * H - sw, y, 6 * s, '#2a2a2a');
    rr(c, x - 0.1 * H + sw - 4, y - 8 * s, 0.11 * H, 9 * s, 3, '#3a2a20', 2.5 * s); rr(c, x + 0.02 * H - sw - 4, y - 8 * s, 0.11 * H, 9 * s, 3, '#3a2a20', 2.5 * s);
    shape(c, [[x - 0.17 * H, y - 0.38 * H], [x - 0.13 * H, y - 0.82 * H], [x + 0.13 * H, y - 0.82 * H], [x + 0.17 * H, y - 0.38 * H]], '#e8b923', 4 * s);
    lineP(c, x, y - 0.8 * H, x, y - 0.4 * H, 2.5 * s, '#9c7a12');
    if (o.bag) { rr(c, x + 0.16 * H, y - 0.42 * H, 0.26 * H, 0.14 * H, 12 * s, '#3c5560', 3.5 * s); lineP(c, x + 0.13 * H, y - 0.66 * H, x + 0.2 * H, y - 0.44 * H, 4 * s); }
    else { lineP(c, x - 0.15 * H, y - 0.76 * H, x - 0.2 * H, y - 0.48 * H, 6 * s, '#c99d14'); lineP(c, x + 0.15 * H, y - 0.76 * H, x + 0.2 * H, y - 0.48 * H, 6 * s, '#c99d14'); }
    const hy = y - 0.95 * H, hr = 0.15 * H;
    circ(c, x, hy, hr * 1.22, '#e8b923', 4 * s);
    if (!o.back) {
      circ(c, x, hy + hr * 0.18, hr * 0.86, '#ebe6dc', 3 * s);
      c.save(); c.beginPath(); c.arc(x, hy + hr * 0.18, hr * 0.86, 0, Math.PI * 2); c.clip();
      c.fillStyle = '#e8b923'; c.fillRect(x - hr, hy - hr * 1.2, hr * 2, hr * 0.95);                  // the hood's brim: no eyes to see
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x - hr, hy - hr * 0.26, hr * 2, hr * 0.16);
      c.restore();
      lineP(c, x - hr * 0.86, hy - hr * 0.25, x + hr * 0.86, hy - hr * 0.25, 3 * s);
      lineP(c, x - hr * 0.2, hy + hr * 0.5, x + hr * 0.2, hy + hr * 0.5, 3 * s);
    } else { lineP(c, x, hy - hr * 1.15, x, hy + hr * 1.15, 3 * s, '#b48d14'); c.beginPath(); c.arc(x, hy, hr * 1.22, Math.PI * 0.62, Math.PI * 0.38, true); c.lineWidth = 0; }   // the back of the hood: one seam, no face
  }
  // Tom: sou'wester pulled down over his eyes, a grey beard, oilskins
  function tom(c, x, y, s, talk = 0) {
    const H = 200 * s, hy = y - 0.95 * H, hr = 0.16 * H;
    shape(c, [[x - 0.2 * H, y - 0.3 * H], [x - 0.16 * H, y - 0.8 * H], [x + 0.16 * H, y - 0.8 * H], [x + 0.2 * H, y - 0.3 * H]], '#2c3d36', 4 * s);
    circ(c, x, hy, hr, '#e4ddd0', 3.5 * s);
    c.save(); c.beginPath(); c.arc(x, hy, hr, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#bdb7ac'; c.beginPath(); c.ellipse(x, hy + hr * 0.75, hr * 1.05, hr * 0.85, 0, 0, Math.PI * 2); c.fill();      // the beard
    c.restore();
    c.beginPath(); c.ellipse(x, hy + hr * 0.45, hr * 0.2, hr * (0.05 + 0.12 * talk), 0, 0, Math.PI * 2); c.fillStyle = '#3b2622'; c.fill();
    shape(c, [[x - hr * 1.6, hy - hr * 0.1], [x - hr * 0.8, hy - hr * 0.5], [x + hr * 0.8, hy - hr * 0.5], [x + hr * 1.6, hy - hr * 0.1], [x, hy + hr * 0.02]], '#cf9a2e', 3.5 * s);   // brim
    shape(c, [[x - hr * 0.85, hy - hr * 0.45], [x - hr * 0.6, hy - hr * 1.2], [x + hr * 0.6, hy - hr * 1.2], [x + hr * 0.85, hy - hr * 0.45]], '#d9a734', 3.5 * s);
  }
  function figure(c, x, y, h, lamp = 1) {     // someone far off on the rocks: a dark shape with a lantern
    c.fillStyle = '#0b0d10'; c.beginPath(); c.ellipse(x, y - h * 0.55, h * 0.16, h * 0.45, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x, y - h * 1.05, h * 0.13, 0, 7); c.fill();
    lineP(c, x + h * 0.1, y - h * 0.7, x + h * 0.26, y - h * 0.42, h * 0.06, '#0b0d10');
    if (lamp > 0) { circ(c, x + h * 0.27, y - h * 0.38, h * 0.06, '#ffd37a', 0); glow(c, x + h * 0.27, y - h * 0.38, h * 0.9, '255,200,110', 0.55 * lamp); }
  }

  /* ------------------------------ the scenes (in strip coordinates) ------------------------------ */
  const S = {};
  S.day = (c, sc) => {
    c.fillStyle = '#111214'; c.fillRect(0, 0, BW, BH);
    const a = U.clamp(sc.lt / 0.5), w = U.smooth(0.6, 1.4, sc.lt);
    c.font = `700 30px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = `rgba(${Math.round(U.lerp(150, 255, w))},${Math.round(U.lerp(150, 255, w))},${Math.round(U.lerp(150, 255, w))},${a})`; c.fillText(TL.DAY, BW / 2, BH * 0.42);
  };
  function island(c, t, o = {}) {        // the island from the sea: rocks, the keeper's cottage, the lighthouse
    rocks(c, [[560, 470], [600, 400], [690, 360], [800, 330], [900, 300], [1010, 330], [1080, 320], [1080, 560], [560, 560]], '#4b4f57');
    rocks(c, [[640, 500], [700, 450], [780, 455], [830, 500]], '#3d4148', 3);
    cottage(c, 770, 336, 120, 80, o.lit);
    return lighthouse(c, 945, 312, 250, o.lit, o.beam === undefined ? null : o.beam, o.beamLen);
  }
  function dawnSky(c) { c.fillStyle = grad(c, 0, 360, '#8fa6bd', '#e7d3bf'); c.fillRect(0, 0, BW, 360); }
  function nightSky(c, t) {
    c.fillStyle = grad(c, 0, 360, '#0b1322', '#1b2840'); c.fillRect(0, 0, BW, 360);
    const r = R(11); c.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 70; i++) { const x = r() * BW, y = r() * 300, s = r() * 1.6 + 0.4; c.globalAlpha = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * (1 + r() * 2) + i)); c.fillRect(x, y, s, s); } c.globalAlpha = 1;
  }
  S.jetty = (c, sc, t) => {
    dawnSky(c); sea(c, 360, '#5d7b8f', '#cfe0ea', t);
    island(c, t);
    shape(c, [[0, 470], [520, 450], [520, 466], [0, 492]], '#7a5636');                 // the jetty
    for (const x of [60, 200, 340, 480]) lineP(c, x, 470 - x * 0.04, x, 540 - x * 0.04, 7, '#4d3522');
    boat(c, 250, 505, 1.05, t); tom(c, 205, 470, 0.32);
    you(c, 450 + 40 * U.smooth(0, 1, sc.k), 452, 0.72, { bag: true, walk: sc.k < 0.9 ? 0.8 : 0, t });
    snow(c, t, 50, 0.7);
  };
  S.tom = (c, sc, t) => {
    dawnSky(c); sea(c, 360, '#5d7b8f', '#cfe0ea', t);
    const talk = TL.speaking(t, 'tom');
    c.save(); c.translate(0, Math.sin(t * 1.6) * 4);
    tom(c, 540, 840, 3.05, talk);                                                     // close: he fills the strip, like the reference's close-ups
    shape(c, [[60, 560], [1020, 540], [1000, 700], [80, 700]], '#2f4c40');            // the gunwale in front of him
    lineP(c, 68, 576, 1014, 556, 5, '#d8d2c4');
    c.restore(); snow(c, t, 60, 0.75);
  };
  S.boatAway = (c, sc, t) => {
    dawnSky(c); sea(c, 360, '#5d7b8f', '#cfe0ea', t);
    island(c, t);
    shape(c, [[0, 470], [520, 450], [520, 466], [0, 492]], '#7a5636');
    for (const x of [60, 200, 340, 480]) lineP(c, x, 470 - x * 0.04, x, 540 - x * 0.04, 7, '#4d3522');
    const bx2 = 250 - 330 * U.easeInOut(sc.k), bs = 1.05 - 0.45 * sc.k;
    c.strokeStyle = 'rgba(230,240,245,0.6)'; c.lineWidth = 3; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(bx2 + 100 * bs + i * 40, 505 + i * 3); c.lineTo(bx2 + 120 * bs + i * 48, 512 + i * 3); c.stroke(); }
    boat(c, bx2, 505 - 25 * sc.k, bs, t);
    you(c, 470, 452, 0.72, { bag: true });
    snow(c, t, 50, 0.7);
  };
  function room(c, night) {                         // wide enough that a camera move never shows its edge
    const x0 = -600, x1 = BW + 600;
    c.fillStyle = night ? '#2a2018' : '#6b4b33'; c.fillRect(x0, -200, x1 - x0, BH + 400);
    c.strokeStyle = night ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.18)'; c.lineWidth = 3; for (let y = 40; y < 470; y += 46) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
    c.fillStyle = night ? '#1d1611' : '#4e3523'; c.fillRect(x0, 470, x1 - x0, BH); lineP(c, x0, 470, x1, 470, 4);
  }
  S.inside = (c, sc, t) => {
    const z = 1 + 0.1 * U.smooth(0.45, 1, sc.k), fx = U.lerp(0, -300, U.smooth(0.42, 0.62, sc.k));
    c.save(); c.translate(BW / 2, BH / 2); c.scale(z, z); c.translate(-BW / 2 + fx, -BH / 2);
    room(c, false);
    rr(c, 90, 120, 170, 350, 4, '#5a3d2a');                                            // the door
    circ(c, 230, 300, 7, '#c9a227', 3);
    lineP(c, 300, 150, 340, 150, 6, '#2b2b2b'); circ(c, 320, 150, 6, '#2b2b2b', 0);         // the hook, and Arne's coat on it
    shape(c, [[285, 160], [355, 160], [372, 380], [268, 380]], '#26313b'); shape(c, [[295, 160], [320, 132], [345, 160]], '#26313b');
    rr(c, 560, 110, 250, 190, 6, '#9db3c7'); lineP(c, 685, 110, 685, 300, 4); lineP(c, 560, 205, 810, 205, 4);   // the window: the sea
    c.fillStyle = 'rgba(93,123,143,0.8)'; c.fillRect(564, 230, 242, 66);
    shape(c, [[700, 380], [1020, 380], [1020, 400], [700, 400]], '#7a5636'); lineP(c, 730, 400, 730, 470, 8, '#4d3522'); lineP(c, 990, 400, 990, 470, 8, '#4d3522');
    rr(c, 840, 335, 46, 46, 6, '#efe9dc'); c.beginPath(); c.arc(892, 358, 12, -1.2, 1.2); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();   // the mug
    c.fillStyle = '#6a4321'; c.fillRect(844, 339, 38, 8);
    c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#ffffff'; c.lineWidth = 4; for (let i = 0; i < 2; i++) { c.beginPath(); for (let k = 0; k <= 12; k++) { const yy = 325 - k * 7, xx = 856 + i * 14 + 7 * Math.sin(k * 0.6 + t * 2 + i); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } c.restore();
    c.restore(); vignette(c, 0.45);
  };
  S.rules = (c, sc, t) => {
    c.fillStyle = '#5a3d2a'; c.fillRect(0, 0, BW, BH);                                  // the door, close
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3; for (let x = 60; x < BW; x += 120) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, BH); c.stroke(); }
    c.save(); c.translate(BW / 2, BH / 2 + 8); c.rotate(-0.018);
    rr(c, -330, -290, 660, 590, 4, '#f3ecdc', 3);
    for (const sx of [-1, 1]) { c.save(); c.translate(sx * 250, -292); c.rotate(sx * 0.3); c.fillStyle = 'rgba(230,220,180,0.85)'; c.fillRect(-46, -14, 92, 28); c.restore(); }
    c.fillStyle = '#2a2622'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.font = `700 64px ${HAND}`; c.fillText('Rules', -270, -205);
    const items = [[TL.M.n8, '1. Keep the light on from', 'dusk till dawn.'], [TL.M.n10, '2. Never answer the radio', 'after midnight.'], [TL.M.n12, '3. If you see someone on the', 'rocks, do not go down.']];
    c.font = `700 40px ${HAND}`;
    items.forEach(([tm, a, b], i) => {
      const k = U.clamp((t - tm) / 0.35); if (k <= 0) return;
      c.globalAlpha = k; const y = -125 + i * 135; c.fillStyle = i === 2 ? '#9c1c1c' : '#2a2622';
      c.fillText(a, -270, y); c.fillText(b, -232, y + 46); c.globalAlpha = 1;
    });
    c.restore(); vignette(c, 0.4);
  };
  S.supplies = (c, sc, t) => {
    c.fillStyle = '#f2ebe1'; c.fillRect(0, 0, BW, BH);
    c.fillStyle = '#2a2622'; c.font = `800 24px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    if ('letterSpacing' in c) c.letterSpacing = '3px'; c.fillText(`SUPPLIES - ${TL.DAY}`, BW / 2, 110); if ('letterSpacing' in c) c.letterSpacing = '0px';
    const rows = [['LAMP OIL', 14, TL.SUPPLIES[0], 'NIGHTS', '#d9862f'], ['FOOD', 7, TL.SUPPLIES[1], 'DAYS', '#e07b39']];
    rows.forEach(([lab, n, full, unit, col], ri) => {
      const y = 250 + ri * 170;
      c.fillStyle = '#7a736b'; c.font = `800 17px ${SANS}`; c.textAlign = 'left'; c.fillText(lab, 150, y - 62);
      for (let i = 0; i < n; i++) {
        const k = U.clamp((sc.lt - 0.15 - ri * 0.5 - i * 0.05) / 0.2), x = 150 + i * (ri ? 58 : 44);
        if (k <= 0) continue; c.globalAlpha = k;
        if (ri) { rr(c, x, y - 32, 42, 58, 6, i < full ? col : '#e2d9cc', 3); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x + 4, y - 12, 34, 10); }
        else { rr(c, x, y - 28, 32, 52, 5, i < full ? col : '#e2d9cc', 3); rr(c, x + 10, y - 38, 12, 10, 2, '#5a5048', 2.5); }
        c.globalAlpha = 1;
      }
      c.fillStyle = '#2a2622'; c.font = `800 26px ${SANS}`; c.textAlign = 'right'; c.fillText(`${full} ${unit}`, 930, y);
    });
  };
  S.lampOn = (c, sc, t) => {
    c.fillStyle = grad(c, 0, 380, '#3b3f63', '#c98a6a'); c.fillRect(0, 0, BW, 380);          // dusk
    sea(c, 380, '#33475c', '#9fb2c4', t);
    rocks(c, [[180, 654], [240, 520], [420, 470], [700, 470], [860, 520], [920, 654]], '#3a3d44');
    const on = U.smooth(0.25, 0.45, sc.k), flick = on * (0.85 + 0.15 * Math.sin(sc.lt * 40) * (1 - U.smooth(0.45, 0.7, sc.k)));
    lighthouse(c, 540, 500, 430, flick > 0.5, flick > 0.5 ? -0.2 + sc.lt * 0.9 : null, 1400);
    snow(c, t, 45, 0.6); vignette(c, 0.4);
  };
  S.beam = (c, sc, t) => {
    nightSky(c, t); sea(c, 330, '#0f1b2b', '#4f6f8f', t, true);
    const L = island(c, t, { lit: true, beam: 2.4 + sc.lt * 0.95, beamLen: 1500 });
    snow(c, t, 45, 0.55); vignette(c, 0.55);
  };
  function radio(c, x, y, s, on, pulse) {
    rr(c, x - 130 * s, y - 90 * s, 260 * s, 180 * s, 14 * s, '#6b4a2e', 4);
    rr(c, x - 105 * s, y - 70 * s, 120 * s, 70 * s, 6 * s, on ? `rgb(${Math.round(220 + 35 * pulse)},${Math.round(150 + 60 * pulse)},70)` : '#3d3022', 3);
    lineP(c, x - 45 * s, y - 64 * s, x - 45 * s + 26 * s * Math.sin(1.2), y - 8 * s, 3, '#7a1c1c');
    c.save(); c.beginPath(); c.roundRect(x + 30 * s, y - 70 * s, 80 * s, 140 * s, 8 * s); c.clip(); c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(x + 30 * s, y - 70 * s + i * 13 * s); c.lineTo(x + 110 * s, y - 70 * s + i * 13 * s); c.stroke(); } c.restore();
    c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(x + 30 * s, y - 70 * s, 80 * s, 140 * s);
    circ(c, x - 75 * s, y + 45 * s, 16 * s, '#2b2b2b', 3); circ(c, x - 15 * s, y + 45 * s, 16 * s, '#2b2b2b', 3);
    if (on) glow(c, x - 45 * s, y - 35 * s, 260 * s, '255,170,80', 0.35 + 0.3 * pulse);
  }
  function clock(c, x, y, r, hh, mm) {
    circ(c, x, y, r, '#efe9dc', 4);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; lineP(c, x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8, x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9, 3); }
    const am = mm / 60 * Math.PI * 2, ah = (hh % 12 + mm / 60) / 12 * Math.PI * 2;
    lineP(c, x, y, x + Math.sin(ah) * r * 0.5, y - Math.cos(ah) * r * 0.5, 5); lineP(c, x, y, x + Math.sin(am) * r * 0.78, y - Math.cos(am) * r * 0.78, 3.5);
  }
  S.radioRoom = (c, sc, t) => {
    room(c, true);
    const on = t > TL.M.n18 + 1.9;
    rr(c, 600, 250, 380, 24, 3, '#4d3522'); radio(c, 790, 180, 0.7, on, on ? 0.5 + 0.5 * Math.sin(t * 9) : 0);
    clock(c, 280, 170, 80, 0, 13);
    rr(c, 150, 330, 280, 140, 6, '#3a2a1f');                                            // the table, the lamp low
    glow(c, 290, 300, 260, '255,190,110', 0.25);
    vignette(c, 0.65);
  };
  S.radioClose = (c, sc, t) => {
    room(c, true);
    const talk = TL.speaking(t, 'arne');
    radio(c, 650, 260, 1.25, true, 0.4 + 0.6 * talk * (0.6 + 0.4 * Math.sin(t * 23)));
    you(c, 290, 700, 1.75, { back: true });                                             // you, from behind, in the dark
    c.fillStyle = 'rgba(255,255,255,0.08)'; const r = R(Math.floor(t * 30)); for (let i = 0; i < 120 * talk; i++) c.fillRect(r() * BW, r() * BH, 2, 2);    // static
    vignette(c, 0.7);
  };
  S.rocksFigure = (c, sc, t) => {
    nightSky(c, t); sea(c, 300, '#0d1726', '#46647f', t, true);
    rocks(c, [[0, 654], [0, 470], [160, 430], [380, 440], [560, 470], [760, 500], [1080, 520], [1080, 654]], '#2a2e36');
    rocks(c, [[300, 560], [420, 500], [560, 520], [620, 600]], '#23272e', 3);
    const a = -0.6 + sc.lt * 0.75, bx3 = 540 + 900 * Math.tan(U.clamp(a, -1.2, 1.2)) * 0.4;
    c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(bx3, 500, 10, bx3, 500, 260); gr.addColorStop(0, 'rgba(255,232,170,0.4)'); gr.addColorStop(1, 'rgba(255,232,170,0)'); c.fillStyle = gr; c.fillRect(0, 300, BW, BH - 300); c.restore();
    const seen = t > TL.M.n21 - 0.4 ? 1 : U.clamp(1 - Math.abs(bx3 - 470) / 220);
    figure(c, 470, 505, 70, Math.max(seen, 0.6));
    snow(c, t, 50, 0.55); vignette(c, 0.6);
  };
  S.end = (c, sc) => {
    c.fillStyle = '#050505'; c.fillRect(0, 0, BW, BH);
    const a = U.clamp(sc.lt / 0.35);
    c.font = `800 27px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = `rgba(230,40,40,${a})`;
    if ('letterSpacing' in c) c.letterSpacing = '1px'; c.fillText(TL.END, BW / 2, BH * 0.55); if ('letterSpacing' in c) c.letterSpacing = '0px';
  };
  /* ---------- Part 2 ---------- */
  function grayDay(c) { c.fillStyle = grad(c, 0, 330, '#9aa5ae', '#cfd4d6'); c.fillRect(0, 0, BW, 330); }
  function hand(c, x, y, s, a = 0) {          // your yellow work glove
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    shape(c, [[-40, 60], [-46, -10], [-30, -30], [30, -30], [44, -6], [40, 60]], '#e8b923', 4);
    for (let i = 0; i < 4; i++) rr(c, -30 + i * 16, -70, 14, 46, 7, '#e8b923', 3.5);
    rr(c, 36, -30, 34, 14, 7, '#e8b923', 3.5);
    shape(c, [[-48, 60], [48, 60], [52, 140], [-52, 140]], '#c99d14', 4);
    c.restore();
  }
  function lantern(c, x, y, s, lit, broken) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.arc(0, -78, 26, Math.PI, 0); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    rr(c, -34, -64, 68, 14, 4, '#3a3a3a', 3.5);
    rr(c, -28, -50, 56, 70, 4, lit ? '#ffd37a' : 'rgba(170,190,200,0.55)', 3.5);
    if (broken) { c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-20, -44); c.lineTo(-4, -20); c.lineTo(-14, 4); c.moveTo(-4, -20); c.lineTo(14, -34); c.moveTo(6, -6); c.lineTo(20, 10); c.stroke(); c.fillStyle = '#2a2f33'; c.beginPath(); c.moveTo(4, -50); c.lineTo(28, -50); c.lineTo(28, -12); c.closePath(); c.fill(); }
    rr(c, -38, 20, 76, 16, 4, '#3a3a3a', 3.5);
    c.restore(); if (lit) glow(c, x, y - 15 * s, 160 * s, '255,200,110', 0.6);
  }
  S.rocksMorning = (c, sc, t) => {
    grayDay(c); sea(c, 330, '#6b8394', '#dbe6ec', t);
    lighthouse(c, 880, 330, 300, false);
    rocks(c, [[0, 654], [0, 430], [200, 400], [420, 420], [640, 470], [820, 470], [1080, 500], [1080, 654]], '#575c64');
    rocks(c, [[260, 560], [380, 490], [540, 510], [600, 600]], '#4b5058', 3);
    you(c, 230 + 120 * U.easeInOut(sc.k), 520, 0.62, { walk: 1, t });
    snow(c, t, 40, 0.6); vignette(c, 0.35);
  };
  S.lanternFind = (c, sc, t) => {
    grayDay(c); sea(c, 330, '#6b8394', '#dbe6ec', t);
    rocks(c, [[0, 654], [0, 360], [300, 330], [560, 380], [800, 350], [1080, 380], [1080, 654]], '#575c64');
    rocks(c, [[360, 654], [420, 520], [560, 500], [700, 540], [760, 654]], '#4b5058', 3);
    // your glove comes down from above, takes the ring and lifts the broken lantern out of the rocks
    const reach = U.easeOut(U.smooth(0, 0.3, sc.k)), up = U.easeInOut(U.smooth(0.35, 0.8, sc.k));
    const lx = 540, ly = 530 - 110 * up, ls = 2.1, ringY = ly - 104 * ls;
    lantern(c, lx, ly, ls, false, true);
    hand(c, lx + 6, ringY - 60 - 330 * (1 - reach), 1.25, Math.PI);
    snow(c, t, 40, 0.6); vignette(c, 0.4);
  };
  S.radioDay = (c, sc, t) => {
    room(c, false);
    rr(c, 80, 300, 940, 26, 3, '#4d3522');
    const talk = TL.speaking(t, 'tom');
    radio(c, 560, 220, 0.95, true, 0.3 + 0.7 * talk * (0.6 + 0.4 * Math.sin(t * 23)));
    you(c, 230, 700, 1.75, { back: true });
    rr(c, 300, 300, 36, 70, 8, '#2b2b2b', 3); lineP(c, 318, 300, 470, 250, 4, '#2b2b2b');        // the handset in your hand, its cord to the set
    vignette(c, 0.45);
  };
  S.logbook = (c, sc, t) => {
    c.fillStyle = '#3c2a1d'; c.fillRect(0, 0, BW, BH);
    c.save(); c.translate(BW / 2, BH / 2 + 10); c.rotate(-0.01);
    rr(c, -420, -280, 420, 570, 6, '#efe6d2', 3); rr(c, 0, -280, 420, 570, 6, '#efe6d2', 3);
    lineP(c, 0, -280, 0, 290, 4, '#8a7a60');
    c.strokeStyle = 'rgba(120,150,190,0.35)'; c.lineWidth = 2; for (let y = -200; y < 270; y += 44) { c.beginPath(); c.moveTo(-390, y); c.lineTo(-30, y); c.stroke(); }
    c.fillStyle = '#2a2622'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `700 38px ${HAND}`;
    c.fillText('Day 11. Calm sea. Oil 31.', -380, -170); c.fillText('Day 12. He is on the', -380, -82);
    const a8 = U.clamp((t - TL.M.n4 - 1.45) / 0.4), a9 = U.clamp((t - TL.M.n5) / 0.35);
    c.globalAlpha = 0.25 + 0.75 * a8; c.fillText('rocks again.', -380, -38); c.globalAlpha = 1;
    if (a9 > 0) { c.globalAlpha = a9; c.fillStyle = '#9c1c1c'; c.font = `700 46px ${HAND}`; c.fillText('Do not let him in.', -380, 60); c.globalAlpha = 1; }
    // the right page: torn stubs where the rest of the book was
    const tk = U.clamp((t - TL.M.n5 - 0.7) / 0.5);
    c.fillStyle = '#3c2a1d'; c.fillRect(40, -282, 384, 574);
    for (let i = 0; i < 5; i++) { const x = 14 + i * 9; c.fillStyle = i % 2 ? '#e4d9c1' : '#efe6d2'; c.beginPath(); c.moveTo(x, -280); for (let y = -280; y <= 290; y += 22) c.lineTo(x + 10 + 9 * U.hash(i * 31 + y), y); c.lineTo(x, 290); c.closePath(); c.fill(); }
    if (tk > 0) { c.globalAlpha = tk * 0.85; c.fillStyle = '#efe6d2'; c.font = `800 22px ${SANS}`; c.textAlign = 'center'; c.fillText('PAGES 41 - 96 TORN OUT', 230, 10); c.globalAlpha = 1; }
    c.restore(); vignette(c, 0.45);
  };
  S.beamCloser = (c, sc, t) => {
    nightSky(c, t); sea(c, 260, '#0d1726', '#46647f', t, true);
    rocks(c, [[0, 654], [0, 400], [200, 370], [460, 390], [700, 430], [1080, 450], [1080, 654]], '#2a2e36');
    rocks(c, [[150, 654], [260, 540], [420, 520], [520, 654]], '#23272e', 3);
    const per = 1.5, pass = Math.floor(sc.lt / per), ph = (sc.lt % per) / per;
    const bx3 = -200 + ph * 1500;                                                    // the beam sweeps left to right, once a pass
    c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(bx3, 470, 10, bx3, 470, 300); gr.addColorStop(0, 'rgba(255,232,170,0.45)'); gr.addColorStop(1, 'rgba(255,232,170,0)'); c.fillStyle = gr; c.fillRect(0, 250, BW, BH - 250); c.restore();
    const spots = [[760, 450, 40], [560, 500, 62], [360, 560, 96]], sp = spots[Math.min(2, pass)];
    const lit = U.clamp(1 - Math.abs(bx3 - sp[0]) / 260);
    figure(c, sp[0], sp[1], sp[2], 0.5 + 0.5 * lit);
    snow(c, t, 50, 0.5); vignette(c, 0.6);
  };
  S.doorBelow = (c, sc, t) => {
    c.fillStyle = '#16110c'; c.fillRect(0, 0, BW, BH);
    for (let i = 0; i < 9; i++) { const y = 80 + i * 40; shape(c, [[60 + i * 30, y], [200 + i * 30, y], [200 + i * 30, y + 14], [60 + i * 30, y + 14]], '#2a2018', 2.5); }   // the stair coming down
    let shake = 0; for (const k of TL.KNOCKS || []) shake += Math.exp(-Math.pow((t - k) / 0.05, 2)) * 6;
    rr(c, 520 + shake, 110, 270, 470, 5, '#3a2a1e'); for (const y of [220, 460]) lineP(c, 530 + shake, y, 780 + shake, y, 6, '#121212');
    circ(c, 755 + shake, 350, 9, '#7d6a2c', 3);
    const under = 0.6 + 0.4 * Math.sin(t * 9) * Math.sin(t * 3.7);                    // lantern light under the door
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,190,100,${0.55 * under})`; c.fillRect(520, 578, 270, 6); c.restore();
    glow(c, 655, 590, 220, '255,180,90', 0.25 * under);
    vignette(c, 0.7);
  };
  S.radioDayClose = (c, sc, t) => {                  // the set close, by day: Tom's voice in the speaker
    room(c, false);
    const talk = TL.speaking(t, 'tom');
    radio(c, 650, 260, 1.25, true, 0.4 + 0.6 * talk * (0.6 + 0.4 * Math.sin(t * 23)));
    you(c, 290, 700, 1.75, { back: true });
    c.fillStyle = 'rgba(255,255,255,0.06)'; const r = R(Math.floor(t * 30)); for (let i = 0; i < 90 * talk; i++) c.fillRect(r() * BW, r() * BH, 2, 2);
    vignette(c, 0.5);
  };
  S.doorClose = (c, sc, t) => {                      // low, at the foot of the door: lantern light under it, and two shadows in the light
    c.fillStyle = '#100c08'; c.fillRect(0, 0, BW, BH);
    rr(c, 90, -40, 900, 560, 6, '#3a2a1e'); for (const x of [330, 560, 790]) lineP(c, x, -40, x, 520, 5, '#241a12');
    lineP(c, 90, 330, 990, 330, 8, '#121212'); rr(c, 820, 150, 60, 26, 6, '#7d6a2c', 3);
    const under = 0.65 + 0.35 * Math.sin(t * 8) * Math.sin(t * 3.1);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,190,100,${0.75 * under})`; c.fillRect(90, 522, 900, 12); c.restore();
    glow(c, 540, 560, 520, '255,170,80', 0.28 * under);
    c.fillStyle = '#100c08';                                   // two feet stand just outside, blocking the light
    c.fillRect(420, 520, 90, 16); c.fillRect(570, 520, 90, 16);
    shape(c, [[0, 534], [BW, 534], [BW, BH], [0, BH]], '#1d1610', 0);                 // the stone floor inside
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 200 - 60, BH); c.lineTo(i * 120 + 240, 534); c.stroke(); }
    vignette(c, 0.65);
  };
  S.windowLook = (c, sc, t) => {
    c.fillStyle = '#0d0f14'; c.fillRect(0, 0, BW, BH);
    c.save(); c.beginPath(); c.arc(560, 300, 250, 0, Math.PI * 2); c.clip();            // the round window in the tower
    nightSky(c, t); sea(c, 250, '#0d1726', '#46647f', t, true);
    rocks(c, [[300, 560], [380, 420], [560, 400], [760, 430], [820, 560]], '#2a2e36');
    const fx = 590, fy = 470, fh = 120, sw = Math.sin(t * 2.4) * 0.9;                // it waves its lantern, slowly, side to side
    figure(c, fx, fy, fh, 0);
    const sx = fx + fh * 0.1, sy = fy - fh * 0.72, lx2 = sx + Math.sin(sw) * fh * 0.55, ly2 = sy - Math.cos(sw) * fh * 0.55;
    lineP(c, sx, sy, lx2, ly2, fh * 0.06, '#0b0d10'); circ(c, lx2, ly2 - 6, fh * 0.07, '#ffd37a', 0); glow(c, lx2, ly2 - 6, fh * 1.1, '255,200,110', 0.6);
    c.restore();
    c.beginPath(); c.arc(560, 300, 250, 0, Math.PI * 2); c.lineWidth = 26; c.strokeStyle = '#2a2a2e'; c.stroke(); lineP(c, 310, 300, 810, 300, 8, '#2a2a2e'); lineP(c, 560, 50, 560, 550, 8, '#2a2a2e');
    you(c, 80, 800, 2.1, { back: true });
    vignette(c, 0.6);
  };
  /* ---------- Part 3 ---------- */
  function stairs(c, x0, y0, n, wet, t) {           // the stone stair climbing the tower wall, wet steps glinting
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 46, y = y0 - i * 52;
      shape(c, [[x, y], [x + 190, y], [x + 190, y + 18], [x, y + 18]], '#3a3129', 3);
      c.fillStyle = '#231c16'; c.fillRect(x + 4, y + 18, 182, 34);
      if (wet && i < wet) {                                                            // a dark wet patch on the tread, with a glint
        c.fillStyle = 'rgba(20,40,55,0.75)'; c.beginPath(); c.ellipse(x + 95 + 18 * Math.sin(i * 2.1), y + 6, 46, 6, 0, 0, 7); c.fill();
        const gl = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.3); c.fillStyle = `rgba(200,225,240,${0.25 + 0.35 * gl})`; c.fillRect(x + 80 + 18 * Math.sin(i * 2.1), y + 3, 16, 2);
      }
    }
  }
  S.doorDawn = (c, sc, t) => {                      // the door at the stair foot, quiet now; grey dawn under it
    c.fillStyle = '#16110c'; c.fillRect(0, 0, BW, BH);
    for (let i = 0; i < 9; i++) { const y = 80 + i * 40; shape(c, [[60 + i * 30, y], [200 + i * 30, y], [200 + i * 30, y + 14], [60 + i * 30, y + 14]], '#2a2018', 2.5); }
    rr(c, 520, 110, 270, 470, 5, '#3a2a1e'); for (const y of [220, 460]) lineP(c, 530, y, 780, y, 6, '#121212'); circ(c, 755, 350, 9, '#7d6a2c', 3);
    const dawn = U.smooth(0, 1, sc.k);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(150,175,205,${0.2 + 0.4 * dawn})`; c.fillRect(520, 578, 270, 6); c.restore();
    glow(c, 655, 590, 240, '150,175,205', 0.1 + 0.2 * dawn);
    you(c, 300, 820, 1.7, { back: true });                                              // you, from behind, still watching it
    vignette(c, 0.7);
  };
  S.snowOutside = (c, sc, t) => {                   // the door open on the morning: the snow outside smooth and whole
    c.fillStyle = grad(c, 0, 300, '#a9b3bb', '#d9dde0'); c.fillRect(0, 0, BW, 300);
    sea(c, 300, '#6b8394', '#dbe6ec', t);
    shape(c, [[0, 360], [300, 340], [700, 350], [1080, 335], [1080, 654], [0, 654]], '#eef2f4', 0);               // untouched snow, gently drifted
    c.strokeStyle = 'rgba(160,180,195,0.18)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, 420 + i * 48); c.bezierCurveTo(300, 400 + i * 50, 700, 445 + i * 46, 1080, 410 + i * 52); c.stroke(); }
    rocks(c, [[820, 350], [880, 300], [990, 290], [1080, 310], [1080, 360]], '#575c64');
    snow(c, t, 40, 0.6);
    const open = U.easeInOut(U.smooth(0, 0.35, sc.k));                                  // the door frame, the door swinging in
    c.fillStyle = '#16110c'; c.fillRect(0, 0, 150, BH); c.fillRect(BW - 150, 0, 150, BH); c.fillRect(0, 0, BW, 40);
    shape(c, [[150, 40], [150 + 780 * (1 - open), 40 + 30 * open], [150 + 780 * (1 - open), BH - 30 * open], [150, BH]], '#3a2a1e', 4);
    vignette(c, 0.3);
  };
  S.stairsWater = (c, sc, t) => {                   // the puddle at the stair foot, a wet trail climbing; the view tilts up with it
    const up = U.easeInOut(U.smooth(0.35, 0.95, sc.k)) * 420;
    c.fillStyle = '#18130f'; c.fillRect(0, 0, BW, BH);
    c.save(); c.translate(0, up);
    c.fillStyle = '#211a14'; c.fillRect(0, -600, BW, BH + 600);
    c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 2; for (let y = -560; y < 430; y += 70) for (let x = (y / 70) % 2 ? 0 : 60; x < BW; x += 120) c.strokeRect(x, y, 120, 70);   // the stone wall
    c.fillStyle = '#3a3027'; c.fillRect(0, 430, BW, 400); lineP(c, 0, 430, BW, 430, 4);     // the floor
    stairs(c, 560, 380, 12, 12, t);
    const pr = 1 + 0.03 * Math.sin(t * 1.3);                                           // the puddle, slowly spreading, catching the light
    c.fillStyle = 'rgba(30,70,95,0.9)'; c.beginPath(); c.ellipse(470, 495, 300 * pr, 46 * pr, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(190,220,240,0.4)'; c.beginPath(); c.ellipse(400, 486, 120, 6, 0, 0, 7); c.fill();
    const dr = (t * 1.4) % 1; c.fillStyle = `rgba(190,220,240,${1 - dr})`; c.beginPath(); c.ellipse(560, 495, 12 + 50 * dr, 3 + 8 * dr, 0, 0, 7); c.fill();   // a drip landing
    c.restore(); vignette(c, 0.6);
  };
  S.lampRoom = (c, sc, t) => {                      // the lamp room by day: the big lens, the windows all round, one swinging open
    c.fillStyle = grad(c, 0, BH, '#8c98a2', '#5d6872'); c.fillRect(0, 0, BW, BH);
    for (let i = 0; i < 5; i++) {                                                     // window panes, the grey sea beyond
      const x = 40 + i * 205; c.fillStyle = grad(c, 60, 420, '#b9c3ca', '#7c8f9c'); c.fillRect(x, 60, 190, 360);
      c.fillStyle = 'rgba(80,100,115,0.6)'; c.fillRect(x, 300, 190, 120);
    }
    for (let i = 0; i <= 5; i++) lineP(c, 35 + i * 205, 50, 35 + i * 205, 430, 12, '#2b2f33');
    lineP(c, 30, 55, 1060, 55, 12, '#2b2f33'); lineP(c, 30, 425, 1060, 425, 12, '#2b2f33');
    const sw = 0.55 + 0.08 * Math.sin(t * 2.1);                                          // the open pane, swinging on its hinge in the wind
    c.save(); c.translate(860, 60); c.scale(Math.cos(sw * 1.3), 1); c.fillStyle = 'rgba(200,215,225,0.55)'; c.fillRect(0, 0, 190, 360); c.lineWidth = 8; c.strokeStyle = '#2b2f33'; c.strokeRect(0, 0, 190, 360); c.restore();
    c.fillStyle = '#3c3f44'; c.fillRect(0, 430, BW, 230);                                // the gallery floor
    rr(c, 400, 170, 280, 330, 140, 'rgba(210,225,230,0.5)', 5);                          // the lens
    for (let k = 0; k < 6; k++) { c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(410, 200 + k * 50); c.lineTo(670, 200 + k * 50); c.stroke(); }
    rr(c, 440, 495, 200, 40, 6, '#2b2f33', 4);
    snow(c, t, 60, 0.8, 120);                                                           // snow blowing in through the open pane
    you(c, 220, 800, 2.0, { back: true });
    vignette(c, 0.4);
  };
  S.frostGlass = (c, sc, t) => {                    // close on the pane: frost, and letters drawn in it from outside
    c.fillStyle = '#1c2630'; c.fillRect(0, 0, BW, BH);
    const fr = mkFrost(); c.drawImage(fr, 0, 0);
    const words = [['KEEPER', (TL.M.n12 || 1e9) - 0.15, 330], ['LET ME IN', (TL.M.n13 || 1e9) - 0.1, 470]];
    c.save(); c.globalCompositeOperation = 'destination-out';
    for (const [w, t0, y] of words) {
      const k = U.clamp((t - t0) / 0.9); if (k <= 0) continue;
      c.save(); c.beginPath(); c.rect(0, 0, 180 + k * 760, BH); c.clip();                // revealed left to right, as if traced by a finger
      c.font = `700 150px ${HAND}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#000'; c.fillText(w, BW / 2, y); c.restore();
    }
    c.restore();
    c.save(); c.globalCompositeOperation = 'destination-over'; c.fillStyle = grad(c, 0, BH, '#0f1a24', '#2b3e4e'); c.fillRect(0, 0, BW, BH); c.restore();   // the grey sea through the letters
    vignette(c, 0.5);
  };
  let frostCanvas = null;
  function mkFrost() {                               // a frosted pane, built once
    if (frostCanvas) return frostCanvas;
    frostCanvas = document.createElement('canvas'); frostCanvas.width = BW; frostCanvas.height = BH; const f = frostCanvas.getContext('2d');
    f.fillStyle = 'rgba(215,228,236,0.92)'; f.fillRect(0, 0, BW, BH);
    const r = R(33); f.strokeStyle = 'rgba(255,255,255,0.55)'; f.lineWidth = 1.5;
    for (let i = 0; i < 260; i++) { let x = r() * BW, y = r() * BH, a = r() * 6.28; f.beginPath(); f.moveTo(x, y); for (let j = 0; j < 6; j++) { a += (r() - 0.5) * 1.2; x += Math.cos(a) * 18; y += Math.sin(a) * 18; f.lineTo(x, y); } f.stroke(); }
    f.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 2500; i++) f.fillRect(r() * BW, r() * BH, 1.5, 1.5);
    return frostCanvas;
  }
  TL.speaking = (t, who) => { for (const b of TL.blocks) if (b.kind === who && t >= b.t0 && t <= b.t1 - 0.3) return 0.5 + 0.5 * Math.sin(t * 22) * Math.sin(t * 7.3); return 0; };

  /* ------------------------------ subtitles, labels, the frame ------------------------------ */
  function wrap(c, text, maxW) { const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const tst = cur ? cur + ' ' + w : w; if (c.measureText(tst).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tst; } if (cur) lines.push(cur); return lines; }
  function subtitle(c, t) {
    for (const b of TL.blocks) {
      if (t < b.t0 || t > b.t1) continue;
      c.save(); c.font = `700 ${TL.SUB.font}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      const lines = wrap(c, b.text, 900), lh = TL.SUB.font * 1.25, y0 = TL.SUB.y - (lines.length - 1) * lh;
      lines.forEach((ln, i) => { c.lineWidth = TL.SUB.stroke; c.strokeStyle = '#000'; c.strokeText(ln, BW / 2, y0 + i * lh); c.fillStyle = b.kind === 'narr' ? '#ffffff' : TL.SUB.red; c.fillText(ln, BW / 2, y0 + i * lh); });
      c.restore();
    }
  }
  function label(c, text, top) {
    const L = TL.LABEL; c.save(); c.font = `700 ${L.font}px ${SANS}`; const w = c.measureText(text).width + 2 * L.pad;
    c.beginPath(); c.roundRect(W / 2 - w / 2, top, w, L.h, L.r); c.fillStyle = '#ffffff'; c.fill();
    c.fillStyle = '#111111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, top + L.h / 2 + 3); c.restore();
  }
  function render(ctx, t) {
    t = U.clamp(t, 0, TL.DURATION - 1e-6);
    const sc = TL.sceneAt(t);
    bx.save(); bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over'; bx.filter = 'none';
    bx.fillStyle = '#000'; bx.fillRect(0, 0, BW, BH);                                   // a clean strip every frame
    const card = ['day', 'rules', 'supplies', 'end'].includes(sc.name), z = card ? 1 : 1 + 0.04 * sc.k;
    bx.translate(BW / 2, BH / 2); bx.scale(z, z); bx.translate(-BW / 2, -BH / 2);
    (S[sc.name] || S.day)(bx, sc, t);
    bx.restore();
    subtitle(bx, t);
    // the frame: the strip enlarged and blurred behind, the strip, the labels
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    s1x.imageSmoothingQuality = 'high'; s1x.drawImage(band, 0, 0, 270, 164);
    s2x.filter = 'blur(1.2px)'; s2x.drawImage(s1, 0, 0, 68, 41); s2x.filter = 'none';
    const sc2 = HT / BH, bw = BW * sc2; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(s2, (W - bw) / 2, 0, bw, HT);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, 0, W, HT);
    ctx.drawImage(band, B.x, B.y);
    label(ctx, TL.LABEL.title, TL.LABEL.titleBottom - TL.LABEL.h);
    label(ctx, `Part.${TL.PART}`, TL.LABEL.partTop);
    ctx.restore();
  }
  g.Film = { render, init() {} };
})(window);
