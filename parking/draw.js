/* Parking Puzzles: everything you see. Pure function of the frame index:
 * PDRAW.frame(ctx, ep, comp, k) draws output frame k of a composed episode.
 */
(function (root) {
  'use strict';
  const W = 1080, H = 1920, FPS = 30;
  const S = root.PSIM;

  // ---------- seeded noise
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const back = (x) => { x = Math.min(1, Math.max(0, x)); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

  // ---------- textures (built once)
  const tex = {};
  function noiseCanvas(w, h, seed, base, spots, n) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), r = rng(seed);
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const col = spots[(r() * spots.length) | 0];
      x.fillStyle = col; x.globalAlpha = 0.25 + r() * 0.5;
      const s = 1 + r() * 2.6; x.fillRect(r() * w, r() * h, s, s * (0.6 + r()));
    }
    x.globalAlpha = 1; return c;
  }
  function textures() {
    if (tex.grass) return tex;
    tex.grass = noiseCanvas(512, 512, 7, '#4aa52e', ['#3d9424', '#5cbc3a', '#378a20', '#66c443', '#2f7d1b'], 26000);
    tex.asphalt = noiseCanvas(512, 512, 11, '#55585e', ['#4a4d53', '#62656b', '#5d6066', '#45484e', '#6c6f75'], 22000);
    tex.concrete = noiseCanvas(512, 512, 13, '#c9c6bd', ['#bdbab1', '#d3d0c7', '#c2bfb6', '#d8d5cc'], 16000);
    tex.floor = noiseCanvas(512, 512, 17, '#a9a59c', ['#9d998f', '#b3afa6', '#a19d94'], 12000);
    return tex;
  }
  function fillTex(ctx, t, x, y, w, h) {
    // in world space (ctx scaled): the pattern is drawn in pixels
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const sc = ctx.getTransform().a; ctx.scale(1 / sc, 1 / sc);
    ctx.fillStyle = ctx.createPattern(t, 'repeat'); ctx.fillRect(x * sc, y * sc, w * sc, h * sc);
    ctx.restore();
  }
  function fillTexPath(ctx, t, pathFn) {
    ctx.save(); ctx.beginPath(); pathFn(); ctx.clip();
    const sc = ctx.getTransform().a; ctx.scale(1 / sc, 1 / sc);
    ctx.fillStyle = ctx.createPattern(t, 'repeat'); ctx.fillRect(-2000, -2000, 6000, 8000);
    ctx.restore();
  }
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // ---------- cars
  const STYLES = {
    red: { body: '#e3262f', dark: '#9c1219', light: '#ff6a6f', roof: '#c81d26' },
    blue: { body: '#1f7ae0', dark: '#0d4b96', light: '#64aaff', roof: '#1866c2' },
    taxi: { body: '#f6c21a', dark: '#b98a05', light: '#ffe070', roof: '#e9b20e' },
    white: { body: '#eceff3', dark: '#a8adb5', light: '#ffffff', roof: '#dfe3e8' },
    police: { body: '#f4f6f8', dark: '#aab0b8', light: '#ffffff', roof: '#e8ebef', police: true },
  };
  // draw a car whose rear axle is at (x,y), heading th (rad); units are metres
  function drawCar(ctx, p, style, o) {
    o = o || {};
    const st = STYLES[style] || STYLES.white, L = 4.5, Wd = 1.9, off = L / 2 - 0.9;
    ctx.save();
    ctx.translate(p.x + Math.cos(p.th) * off, p.y + Math.sin(p.th) * off);
    // shadow
    ctx.save(); ctx.translate(0.16, 0.22); ctx.rotate(p.th); ctx.fillStyle = 'rgba(0,0,0,0.28)'; rrect(ctx, -L / 2 - 0.05, -Wd / 2 - 0.05, L + 0.1, Wd + 0.1, 0.55); ctx.fill(); ctx.restore();
    ctx.rotate(p.th);
    // wheels
    ctx.fillStyle = '#1b1c1f';
    for (const [wx, sgn] of [[1.35, 1], [1.35, -1], [-1.35, 1], [-1.35, -1]]) {
      ctx.save(); ctx.translate(wx, sgn * (Wd / 2 - 0.12)); if (wx > 0) ctx.rotate(p.delta || 0);
      rrect(ctx, -0.36, -0.14, 0.72, 0.28, 0.08); ctx.fill(); ctx.restore();
    }
    // body
    const g = ctx.createLinearGradient(0, -Wd / 2, 0, Wd / 2);
    g.addColorStop(0, st.dark); g.addColorStop(0.18, st.body); g.addColorStop(0.5, st.light); g.addColorStop(0.82, st.body); g.addColorStop(1, st.dark);
    ctx.fillStyle = g; rrect(ctx, -L / 2, -Wd / 2, L, Wd, [0.5, 0.75, 0.75, 0.5]); ctx.fill();
    ctx.lineWidth = 0.05; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
    if (st.police) { // black hood + boot, door stripes
      ctx.fillStyle = '#16181c';
      rrect(ctx, 1.05, -Wd / 2 + 0.02, L / 2 - 1.05 - 0.02, Wd - 0.04, [0, 0.72, 0.72, 0]); ctx.fill();
      rrect(ctx, -L / 2 + 0.02, -Wd / 2 + 0.02, 0.75, Wd - 0.04, [0.48, 0, 0, 0.48]); ctx.fill();
      ctx.fillStyle = '#1f5fd6'; ctx.fillRect(-0.9, -Wd / 2 + 0.03, 1.6, 0.12); ctx.fillRect(-0.9, Wd / 2 - 0.15, 1.6, 0.12);
      ctx.fillStyle = '#f4c20d'; ctx.fillRect(-0.9, -Wd / 2 + 0.15, 1.6, 0.06); ctx.fillRect(-0.9, Wd / 2 - 0.21, 1.6, 0.06);
    }
    // hood crease
    ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 0.04;
    ctx.beginPath(); ctx.moveTo(1.2, -0.45); ctx.quadraticCurveTo(1.85, 0, 1.2, 0.45); ctx.stroke();
    // windscreen, roof, rear window
    ctx.fillStyle = '#1b2733';
    ctx.beginPath(); ctx.moveTo(0.4, -0.78); ctx.lineTo(1.05, -0.66); ctx.quadraticCurveTo(1.18, 0, 1.05, 0.66); ctx.lineTo(0.4, 0.78); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-1.05, -0.74); ctx.lineTo(-1.48, -0.62); ctx.quadraticCurveTo(-1.58, 0, -1.48, 0.62); ctx.lineTo(-1.05, 0.74); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#26323e'; ctx.fillRect(-1.0, -0.86, 1.36, 0.1); ctx.fillRect(-1.0, 0.76, 1.36, 0.1); // side windows
    const rg = ctx.createLinearGradient(0, -0.75, 0, 0.75); rg.addColorStop(0, st.dark); rg.addColorStop(0.5, st.roof); rg.addColorStop(1, st.dark);
    ctx.fillStyle = rg; rrect(ctx, -1.05, -0.74, 1.45, 1.48, 0.22); ctx.fill();
    // windscreen glare
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(0.55, -0.6); ctx.lineTo(0.8, -0.62); ctx.lineTo(0.62, 0.3); ctx.lineTo(0.48, 0.3); ctx.closePath(); ctx.fill();
    if (style === 'taxi') { ctx.fillStyle = '#222'; rrect(ctx, -0.55, -0.32, 0.36, 0.64, 0.06); ctx.fill(); ctx.fillStyle = '#ffe9a0'; ctx.fillRect(-0.5, -0.26, 0.26, 0.52); }
    if (st.police) {
      const ph = ((o.time || 0) * 3.2) % 1 < 0.5;
      ctx.fillStyle = '#222'; rrect(ctx, -0.42, -0.62, 0.3, 1.24, 0.08); ctx.fill();
      ctx.fillStyle = ph ? '#ff2a2a' : '#7a1010'; ctx.fillRect(-0.38, -0.58, 0.22, 0.56);
      ctx.fillStyle = ph ? '#16307a' : '#3b7bff'; ctx.fillRect(-0.38, 0.02, 0.22, 0.56);
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = 'bold 0.26px Inter'; ctx.save(); ctx.translate(1.6, 0); ctx.rotate(Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('POLICE', 0, 0.09); ctx.restore();
    }
    // mirrors
    ctx.fillStyle = st.dark; rrect(ctx, 0.42, -Wd / 2 - 0.14, 0.2, 0.16, 0.05); ctx.fill(); rrect(ctx, 0.42, Wd / 2 - 0.02, 0.2, 0.16, 0.05); ctx.fill();
    // lights
    ctx.fillStyle = '#fff6c9'; rrect(ctx, L / 2 - 0.2, -Wd / 2 + 0.12, 0.16, 0.42, 0.06); ctx.fill(); rrect(ctx, L / 2 - 0.2, Wd / 2 - 0.54, 0.16, 0.42, 0.06); ctx.fill();
    ctx.fillStyle = o.brake ? '#ff2b2b' : '#b3121b'; rrect(ctx, -L / 2 + 0.03, -Wd / 2 + 0.12, 0.13, 0.42, 0.05); ctx.fill(); rrect(ctx, -L / 2 + 0.03, Wd / 2 - 0.54, 0.13, 0.42, 0.05); ctx.fill();
    if (o.brake || o.reverse) { // glow
      ctx.globalCompositeOperation = 'lighter';
      for (const sg of [-1, 1]) {
        const gg = ctx.createRadialGradient(-L / 2 - 0.1, sg * 0.6, 0, -L / 2 - 0.1, sg * 0.6, 0.9);
        gg.addColorStop(0, o.reverse ? 'rgba(255,255,255,0.55)' : 'rgba(255,40,40,0.55)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gg; ctx.fillRect(-L / 2 - 1.1, sg * 0.6 - 1, 1.6, 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  }

  // ---------- decor
  function tree(ctx, x, y, r, seed) {
    const R = rng(seed);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(x + r * 0.25, y + r * 0.3, r, 0, 7); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const a = R() * 6.28, d = R() * r * 0.45, rr = r * (0.45 + R() * 0.3);
      ctx.fillStyle = ['#2c7a1c', '#33891f', '#28701a'][i % 3]; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, rr, 0, 7); ctx.fill();
    }
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 0, x, y, r);
    g.addColorStop(0, 'rgba(160,230,90,0.45)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function bush(ctx, x, y, r, seed) {
    const R = rng(seed);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#2f8a22' : '#3a9a2a'; ctx.beginPath(); ctx.arc(x + (R() - 0.5) * r, y + (R() - 0.5) * r, r * (0.5 + R() * 0.3), 0, 7); ctx.fill(); }
  }
  function sign(ctx, x, y, kind) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1.7, 1.7); ctx.translate(-x, -y);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x + 0.15, y + 0.55, 0.5, 0.18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#777'; ctx.fillRect(x - 0.05, y, 0.1, 0.55);
    if (kind === 'giveway') { // round, red ring: oncoming traffic has priority
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 0.6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#d81e1e'; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.arc(x, y, 0.52, 0, 7); ctx.stroke();
      arrow(ctx, x - 0.15, y, -1, '#d81e1e'); arrow(ctx, x + 0.15, y, 1, '#111');
    } else { // blue square: you have priority
      ctx.fillStyle = '#fff'; rrect(ctx, x - 0.6, y - 0.6, 1.2, 1.2, 0.12); ctx.fill();
      ctx.fillStyle = '#1d4fb8'; rrect(ctx, x - 0.52, y - 0.52, 1.04, 1.04, 0.08); ctx.fill();
      arrow(ctx, x - 0.15, y, -1, '#d81e1e'); arrow(ctx, x + 0.15, y, 1, '#fff');
    }
    ctx.restore();
  }
  function arrow(ctx, x, y, d, col) { // d=1 up, -1 down
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(x, y - 0.3 * d); ctx.lineTo(x + 0.13, y - 0.12 * d); ctx.lineTo(x + 0.04, y - 0.12 * d); ctx.lineTo(x + 0.04, y + 0.3 * d); ctx.lineTo(x - 0.04, y + 0.3 * d); ctx.lineTo(x - 0.04, y - 0.12 * d); ctx.lineTo(x - 0.13, y - 0.12 * d); ctx.closePath(); ctx.fill();
  }

  // ---------- scenes (static background, cached per episode)
  const bgCache = {};
  function background(ep) {
    if (bgCache[ep.id]) return bgCache[ep.id];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'), sc = ep.scale, T = textures();
    const VW = W / sc, VH = H / sc, CY = ep.camY || 0, Y0 = CY - 1, Y1 = CY + VH + 1;
    ctx.scale(sc, sc); ctx.translate(0, -CY);
    fillTex(ctx, T.grass, 0, Y0, VW, Y1 - Y0);
    const edge = (x0, y0, x1, y1) => { ctx.fillStyle = '#d8d8d2'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); };

    if (ep.scene === 'lot') {
      fillTex(ctx, T.asphalt, 0.7, Y0, 12.25, Y1 - Y0);
      edge(0.55, Y0, 0.7, Y1); edge(12.95, Y0, 13.25, Y1);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.12;
      ctx.beginPath(); ctx.moveTo(10.65, Y0); ctx.lineTo(10.65, Y1); ctx.stroke();
      ctx.setLineDash([0.9, 0.9]); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(5.6, Y0); ctx.lineTo(5.6, Y1); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 0; i < 6; i++) bush(ctx, 13.9 + (i % 2) * 0.2, 1.5 + i * 4.2, 0.55, 30 + i);
    }
    if (ep.scene === 'road') {
      const r = ep.road, hw = (y) => {
        let w = r.wide / 2;
        for (const [a, b] of r.pinches) {
          if (y >= a && y <= b) w = r.narrow / 2;
          else if (y > a - r.taper && y < a) w = Math.min(w, r.narrow / 2 + (r.wide - r.narrow) / 2 * (0.5 - 0.5 * Math.cos(Math.PI * (a - y) / r.taper)));
          else if (y > b && y < b + r.taper) w = Math.min(w, r.narrow / 2 + (r.wide - r.narrow) / 2 * (0.5 - 0.5 * Math.cos(Math.PI * (y - b) / r.taper)));
        }
        return w;
      };
      const ys = []; for (let y = Y0; y <= Y1; y += 0.1) ys.push(y);
      const path = (inset) => { ctx.moveTo(r.cx - hw(ys[0]) + inset, ys[0]); for (const y of ys) ctx.lineTo(r.cx - hw(y) + inset, y); for (let i = ys.length - 1; i >= 0; i--) ctx.lineTo(r.cx + hw(ys[i]) - inset, ys[i]); ctx.closePath(); };
      ctx.fillStyle = '#d8d8d2'; ctx.beginPath(); path(-0.18); ctx.fill();
      fillTexPath(ctx, T.asphalt, () => path(0));
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.13;
      for (const sg of [-1, 1]) { ctx.beginPath(); ys.forEach((y, i) => { const x = r.cx + sg * (hw(y) - 0.3); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
      // centre line only where the road is wide enough for two
      ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 0.14; ctx.setLineDash([1.1, 1.0]);
      let on = false; ctx.beginPath();
      for (const y of ys) { const wide = hw(y) > r.narrow / 2 + 1.2; if (wide && !on) { ctx.moveTo(r.cx, y); on = true; } else if (wide) ctx.lineTo(r.cx, y); else on = false; }
      ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 0.22;
      for (const s of ep.stopLines) { ctx.beginPath(); ctx.moveTo(s.x0 + 0.1, s.y); ctx.lineTo(s.x1 - 0.2, s.y); ctx.stroke(); }
      for (const [i, p] of [[0, [2.0, 6]], [1, [17.5, 10]], [2, [2.4, 22]], [3, [18.0, 31]], [4, [1.6, 38]], [5, [18.2, 2.5]]]) tree(ctx, p[0], p[1], 1.5 + (i % 2) * 0.4, 50 + i);
      for (const s of ep.signs) sign(ctx, s.x, s.y, s.kind);
    }
    if (ep.scene === 'aisle') {
      fillTex(ctx, T.concrete, 0, Y0, VW, Y1 - Y0);
      fillTex(ctx, T.asphalt, 7.3, Y0, 7.0, Y1 - Y0);
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(2.25, Y0, 5.05, Y1 - Y0); ctx.fillRect(14.3, Y0, 5.05, Y1 - Y0);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.12;
      ctx.beginPath(); ctx.moveTo(2.25, Y0); ctx.lineTo(2.25, Y1); ctx.moveTo(19.35, Y0); ctx.lineTo(19.35, Y1); ctx.stroke();
      for (const sp of ep.spots) {
        const y = sp.y + ep.sw / 2, x0 = sp.side === 'L' ? 2.25 : 14.3;
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 5.05, y); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(227,38,47,0.32)'; ctx.fillRect(2.35, ep.free[0].y - ep.sw / 2 + 0.08, 4.9, ep.sw - 0.16);
      ctx.fillStyle = 'rgba(31,122,224,0.32)'; ctx.fillRect(14.35, ep.free[1].y - ep.sw / 2 + 0.08, 4.9, ep.sw - 0.16);
      ctx.fillStyle = '#9b978d'; ctx.fillRect(0, Y0, 2.25, Y1 - Y0); ctx.fillRect(19.35, Y0, 3, Y1 - Y0);
    }
    if (ep.scene === 'garage') {
      const g = ep.garage;
      fillTex(ctx, T.asphalt, ep.lane[0], Y0, ep.lane[1] - ep.lane[0], Y1 - Y0);
      edge(ep.lane[1], Y0, ep.lane[1] + 0.25, Y1);
      // driveway apron + garage floor
      fillTex(ctx, T.floor, g.x0, g.y0, ep.lane[0] - g.x0 + 0.05, g.y1 - g.y0);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 0.04;
      for (let x = g.x0 + 0.9; x < g.x1; x += 0.9) { ctx.beginPath(); ctx.moveTo(x, g.y0); ctx.lineTo(x, g.y1); ctx.stroke(); }
      // house roofs
      for (const [y0, y1] of [[g.house[1], g.y0], [g.y1, g.house[3]]]) {
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0.25, y0 + 0.3, g.x1, y1 - y0);
        ctx.fillStyle = '#8f4a36'; ctx.fillRect(0, y0, g.x1, y1 - y0);
        ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 0.05;
        for (let y = y0 + 0.35; y < y1; y += 0.35) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(g.x1, y); ctx.stroke(); }
        ctx.fillStyle = '#6e3626'; ctx.fillRect(g.x1 / 2 - 0.12, y0, 0.24, y1 - y0);
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, y0, g.x1 / 2, y1 - y0);
      }
      // back wall + jambs with hazard stripes
      ctx.fillStyle = '#e6e1d6'; ctx.fillRect(0, g.y0, g.x0, g.y1 - g.y0);
      for (const y of [g.y0 - 0.32, g.y1]) {
        ctx.save(); ctx.beginPath(); ctx.rect(g.x1 - 1.6, y, 1.6, 0.32); ctx.clip();
        ctx.fillStyle = '#f2c20d'; ctx.fillRect(g.x1 - 1.6, y, 1.6, 0.32);
        ctx.fillStyle = '#1a1a1a'; for (let x = g.x1 - 1.9; x < g.x1; x += 0.36) { ctx.beginPath(); ctx.moveTo(x, y + 0.32); ctx.lineTo(x + 0.18, y + 0.32); ctx.lineTo(x + 0.36, y); ctx.lineTo(x + 0.18, y); ctx.closePath(); ctx.fill(); }
        ctx.restore();
      }
      // hedge on the far side of the lane
      for (let i = 0; i < 14; i++) bush(ctx, 13.95 + (i % 2) * 0.25, -0.5 + i * 2.1, 0.75, 70 + i);
      tree(ctx, 2.5, 2.2, 1.9, 91); tree(ctx, 3.2, 25.5, 2.2, 92);
    }
    if (ep.scene === 'deadend') {
      const [x0, x1] = ep.road;
      fillTex(ctx, T.asphalt, x0, ep.endY, x1 - x0, Y1 - Y0);
      edge(x0 - 0.25, ep.endY - 0.25, x0, Y1); edge(x1, ep.endY - 0.25, x1 + 0.25, Y1); edge(x0 - 0.25, ep.endY - 0.25, x1 + 0.25, ep.endY);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.12; ctx.setLineDash([1.1, 1.1]);
      ctx.beginPath(); ctx.moveTo((x0 + x1) / 2, ep.endY + 6); ctx.lineTo((x0 + x1) / 2, Y1); ctx.stroke(); ctx.setLineDash([]);
      // barrier
      ctx.save(); ctx.beginPath(); ctx.rect(x0 + 0.3, ep.endY + 0.25, x1 - x0 - 0.6, 0.45); ctx.clip();
      ctx.fillStyle = '#fff'; ctx.fillRect(x0, ep.endY + 0.25, x1 - x0, 0.45);
      ctx.fillStyle = '#d92020'; for (let x = x0; x < x1; x += 0.9) { ctx.beginPath(); ctx.moveTo(x, ep.endY + 0.7); ctx.lineTo(x + 0.45, ep.endY + 0.7); ctx.lineTo(x + 0.9, ep.endY + 0.25); ctx.lineTo(x + 0.45, ep.endY + 0.25); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '900 0.9px Inter'; ctx.textAlign = 'center';
      ctx.fillText('NO EXIT', (x0 + x1) / 2, ep.endY + 2.0);
      for (const [i, p] of [[0, [1.6, 5]], [1, [1.4, 13]], [2, [1.8, 22]], [3, [14.0, 8]], [4, [13.8, 17]], [5, [14.1, 25]], [6, [7.7, 1.0]], [7, [3.0, 0.6]], [8, [12.6, 0.8]]]) tree(ctx, p[0], p[1], 1.3 + (i % 3) * 0.3, 120 + i);
    }
    bgCache[ep.id] = c;
    return c;
  }

  // ---------- HUD pieces (pixel space)
  function textOutlined(ctx, txt, x, y, size, fill, stroke, weight) {
    ctx.font = `${weight || 900} ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = stroke || '#111'; ctx.strokeText(txt, x, y);
    ctx.fillStyle = fill; ctx.fillText(txt, x, y);
  }
  function header(ctx, ep, attempt, results, t) {
    ctx.save();
    const multi = ep.sequence.some((st) => st.rewind), n = multi ? ep.takes.length : 0;
    const bw = 236 + n * 58;
    ctx.fillStyle = 'rgba(15,17,22,0.78)'; rrect(ctx, 28, 36, bw, 76, 38); ctx.fill();
    ctx.font = '900 34px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffd23f'; ctx.fillText(ep.level, 58, 75);
    for (let i = 0; i < n; i++) {
      const x = 264 + i * 58, y = 74, r = results[i];
      ctx.fillStyle = r === 'crash' ? '#e3262f' : r === 'success' ? '#27c24c' : i === attempt - 1 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.arc(x, y, 21, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      if (r === 'crash') { ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y + 8); ctx.moveTo(x + 8, y - 8); ctx.lineTo(x - 8, y + 8); ctx.stroke(); }
      else if (r === 'success') { ctx.beginPath(); ctx.moveTo(x - 10, y + 1); ctx.lineTo(x - 3, y + 8); ctx.lineTo(x + 10, y - 7); ctx.stroke(); }
      else { ctx.fillStyle = '#111'; ctx.font = '900 24px Inter'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), x, y + 1); ctx.textAlign = 'left'; }
    }
    // the big title: pops in, holds, slides away
    if (t < 3.0) {
      const a = Math.min(1, (3.0 - t) * 3), s = back(t * 3.5);
      ctx.globalAlpha = a; ctx.translate(540, 300 - (t > 2.7 ? (t - 2.7) * 300 : 0)); ctx.scale(s, s);
      textOutlined(ctx, ep.title, 0, 0, ep.title.length > 16 ? 70 : 88, '#ffffff', '#111');
    }
    ctx.restore();
  }
  function steeringWheel(ctx, delta, dir, alpha) {
    const cx = 190, cy = 1640, R = 122;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(235,238,242,0.88)'; ctx.beginPath(); ctx.arc(cx, cy, R + 14, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e0262f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, R + 14, 0, 7); ctx.stroke();
    ctx.translate(cx, cy); ctx.rotate(delta / 0.62 * 4.2);
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 28; ctx.beginPath(); ctx.arc(5, 7, R - 22, 0, 7); ctx.stroke();
    const g = ctx.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#6a6f77'); g.addColorStop(0.5, '#2c2f35'); g.addColorStop(1, '#17191c');
    ctx.strokeStyle = g; ctx.lineWidth = 28; ctx.beginPath(); ctx.arc(0, 0, R - 22, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, R - 13, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#33363c'; ctx.lineWidth = 24;
    for (const a of [Math.PI / 2, Math.PI * 7 / 6, -Math.PI / 6]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (R - 30), Math.sin(a) * (R - 30)); ctx.stroke(); }
    const hg = ctx.createRadialGradient(-12, -12, 4, 0, 0, 44); hg.addColorStop(0, '#61666e'); hg.addColorStop(1, '#25282d');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9ccd1'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#e0262f'; rrect(ctx, -8, -R + 7, 16, 26, 4); ctx.fill(); // top marker
    ctx.restore();
    // gear
    ctx.save(); ctx.globalAlpha = alpha; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const [g2, x] of [['D', 370], ['R', 430]]) {
      const on = (g2 === 'D' && dir > 0) || (g2 === 'R' && dir < 0);
      ctx.fillStyle = on ? (g2 === 'R' ? '#ff4b4b' : '#3ddc6a') : 'rgba(255,255,255,0.35)';
      ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 8; ctx.strokeText(g2, x, 1700); ctx.fillText(g2, x, 1700);
    }
    ctx.restore();
  }
  function bigX(ctx, x, y, s, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineCap = 'round';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(60, 60); ctx.moveTo(60, -60); ctx.lineTo(-60, 60); ctx.stroke();
    ctx.strokeStyle = '#e8202a'; ctx.lineWidth = 22; ctx.stroke();
    ctx.restore();
  }
  function bigCheck(ctx, x, y, s, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(5, 8, 66, 0, 7); ctx.fill();
    ctx.fillStyle = '#26c04a'; ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.stroke();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(-30, 2); ctx.lineTo(-8, 25); ctx.lineTo(32, -22); ctx.stroke();
    ctx.restore();
  }
  function sparks(ctx, x, y, age, seed) {
    if (age < 0 || age > 0.6) return;
    const R = rng(seed);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const a = R() * 6.28, sp = 300 + R() * 900, d = sp * age * (1 - age * 0.6), life = 0.25 + R() * 0.35;
      if (age > life) continue;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + 400 * age * age, k = 1 - age / life;
      ctx.strokeStyle = `rgba(255,${190 + R() * 60 | 0},80,${k})`; ctx.lineWidth = 3 + 4 * k;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(a) * 26 * k, py - Math.sin(a) * 26 * k); ctx.stroke();
    }
    const g = ctx.createRadialGradient(x, y, 0, x, y, 160);
    g.addColorStop(0, `rgba(255,230,150,${Math.max(0, 0.9 - age * 3)})`); g.addColorStop(1, 'rgba(255,120,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 160, y - 160, 320, 320);
    ctx.restore();
  }
  function confetti(ctx, age, seed) {
    if (age < 0 || age > 2.2) return;
    const R = rng(seed), cols = ['#ffd23f', '#ff4b6e', '#3ddc6a', '#3fa7ff', '#ffffff', '#b45cff'];
    for (let i = 0; i < 90; i++) {
      const x0 = R() * W, vy = 500 + R() * 600, vx = (R() - 0.5) * 300, sp = R() * 12, c = cols[i % 6];
      const x = x0 + vx * age + Math.sin(age * 5 + i) * 30, y = -40 + vy * age - (R() * 300);
      ctx.save(); ctx.translate(x, y); ctx.rotate(sp * age); ctx.fillStyle = c; ctx.globalAlpha = Math.min(1, (2.2 - age) * 2); ctx.fillRect(-9, -5, 18, 10); ctx.restore();
    }
  }
  function rewindOverlay(ctx, k, rk) {
    ctx.save();
    ctx.fillStyle = 'rgba(40,60,110,0.22)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = (k * 7) % 8; y < H; y += 8) ctx.fillRect(0, y, W, 3);
    const band = (k * 97) % H; ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(0, band, W, 60);
    const a = Math.min(1, rk * 8, (1 - rk) * 8), pulse = 0.85 + 0.15 * Math.sin(k * 0.9);
    ctx.globalAlpha = a; ctx.translate(540, 960); ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(0, 0, 130, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    for (const dx of [-62, 8]) { ctx.beginPath(); ctx.moveTo(dx, 0); ctx.lineTo(dx + 56, -46); ctx.lineTo(dx + 56, 46); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha = a; textOutlined(ctx, 'REWIND', 540, 1140, 54, '#ffffff', '#111'); ctx.restore();
  }
  function card(ctx, ep, ck, t) {
    const a = ease(ck * 4);
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.45 * a})`; ctx.fillRect(0, 0, W, H);
    const s = back(t * 3.2); ctx.translate(540, 900); ctx.scale(s, s);
    if (ep.endCard && ep.sequence[ep.sequence.length - 1].card === 'end') {
      ctx.fillStyle = 'rgba(14,16,22,0.9)'; rrect(ctx, -460, -150, 920, 300, 40); ctx.fill();
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.stroke();
      const words = ep.endCard.split(' '), mid = Math.ceil(words.length / 2);
      textOutlined(ctx, words.slice(0, mid).join(' '), 0, -42, 66, '#ffffff', '#000');
      textOutlined(ctx, words.slice(mid).join(' '), 0, 46, 66, '#ffd23f', '#000');
    } else {
      ctx.fillStyle = 'rgba(14,16,22,0.9)'; rrect(ctx, -420, -170, 840, 340, 40); ctx.fill();
      textOutlined(ctx, 'Which car is you?', 0, -60, 76, '#ffffff', '#000');
      textOutlined(ctx, 'RED', -190, 70, 96, '#ff3b44', '#000'); textOutlined(ctx, 'or', 0, 74, 60, '#ffffff', '#000'); textOutlined(ctx, 'BLUE', 200, 70, 96, '#3f8dff', '#000');
    }
    ctx.restore();
  }

  // ---------- one frame
  function frame(ctx, ep, comp, k) {
    const o = comp.frames[Math.min(k, comp.frames.length - 1)], tk = comp.takes[o.take], fr = tk.frames[o.i];
    const sc = ep.scale, T = k / FPS;
    const crash = tk.events.find((e) => e.type === 'crash');
    const tIn = fr.t;                                   // time inside the take
    // results of the attempts so far (for the header dots)
    const results = []; let n = 0;
    for (let j = 0; j <= k && j < comp.frames.length; j++) {
      const q = comp.frames[j]; if (q.mode !== 'play') continue;
      const t2 = comp.takes[q.take], idx = ep.takes.findIndex((x) => x.id === q.take);
      const c2 = t2.events.find((e) => e.type === 'crash'), s2 = t2.events.find((e) => e.type === 'success');
      if (c2 && t2.frames[q.i].t >= c2.t) results[idx] = 'crash';
      if (s2 && t2.frames[q.i].t >= s2.t && !ep.trails) results[idx] = 'success';
      n = idx;
    }
    // camera shake after a crash
    let sx = 0, sy = 0;
    if (crash && o.mode !== 'rewind') {
      const age = tIn - crash.t; if (age >= 0 && age < 0.4) { const a = (1 - age / 0.4) * 16 * Math.min(1.5, 0.5 + crash.speed / 4); sx = Math.sin(age * 90) * a; sy = Math.cos(age * 73) * a; }
    }
    ctx.save(); ctx.translate(sx, sy);
    ctx.drawImage(background(ep), 0, 0);
    const CY = ep.camY || 0;
    ctx.save(); ctx.scale(sc, sc); ctx.translate(0, -CY);
    for (const ob of ep.obstacles) if (ob.car) drawCar(ctx, ob.car, ob.style || 'white', { time: T });
    // trails
    if (ep.trails) {
      for (const a of tk.actors) {
        ctx.strokeStyle = a.style === 'red' ? 'rgba(227,38,47,0.9)' : 'rgba(31,122,224,0.9)'; ctx.lineWidth = 0.14; ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let i = 0; i <= o.i; i += 2) { const p = tk.frames[i].actors[a.id], b = S.carBox(p); i ? ctx.lineTo(b.cx, b.cy) : ctx.moveTo(b.cx, b.cy); }
        ctx.stroke();
      }
    }
    for (const a of tk.actors) {
      const p = fr.actors[a.id], prev = tk.frames[Math.max(0, o.i - 1)].actors[a.id];
      const braking = Math.abs(p.v) < Math.abs(prev.v) - 0.01 || (Math.abs(p.v) < 0.05 && o.mode === 'play');
      drawCar(ctx, p, a.style, { time: T, brake: braking && a.collide, reverse: p.dir < 0 });
    }
    ctx.restore();

    // crash marker + sparks
    if (crash) {
      const age = o.mode === 'rewind' ? null : tIn - crash.t;
      const px = crash.x * sc, py = (crash.y - CY) * sc;
      if (age != null && age >= 0) {
        sparks(ctx, px, py, age, 999 + Math.round(crash.t * 10));
        bigX(ctx, px, py, back(age * 5) * 1.05, 1);
        if (age < 0.07) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-20, -20, W + 40, H + 40); }
      } else if (o.mode === 'rewind' && o.rk < 0.15) bigX(ctx, px, py, 1.05, 1 - o.rk / 0.15);
    }
    // success
    for (const e of tk.events.filter((x) => x.type === 'success')) {
      const age = tIn - e.t + (o.mode === 'hold' ? o.cardT : 0);
      if (o.mode !== 'rewind' && age >= 0) {
        const p = fr.actors[e.actor], b = S.carBox(p);
        bigCheck(ctx, b.cx * sc, (b.cy - CY) * sc, back(age * 4) * (ep.scale < 60 ? 0.75 : 1), 1);
        if (!ep.trails) { confetti(ctx, age, 5); if (age < 1.6) { ctx.save(); const s = back(age * 4); ctx.translate(540, 470); ctx.scale(s, s); textOutlined(ctx, 'PERFECT!', 0, 0, 110, '#3ddc6a', '#0b2a12'); ctx.restore(); } }
      }
    }
    ctx.restore(); // shake

    if (o.mode === 'rewind') rewindOverlay(ctx, k, o.rk);
    header(ctx, ep, n + 1, results, T);
    if (ep.wheel) {
      const pl = fr.actors.red;
      steeringWheel(ctx, pl.delta || 0, o.mode === 'rewind' ? -1 : (pl.dir || (pl.v > 0 ? 1 : 0)), o.mode === 'hold' ? Math.max(0, 1 - o.ck * 4) : 1);
    }
    if (o.mode === 'hold' && o.card) card(ctx, ep, o.ck, o.cardT);
    // gentle vignette
    const vg = ctx.createRadialGradient(540, 960, 600, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }

  root.PDRAW = { W, H, FPS, frame, drawCar };
})(window);
