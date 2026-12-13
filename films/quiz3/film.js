/* =========================================================================
   GUESS THE FLAG — globe style — film.js : a dark globe turning behind
   everything (real coastlines), the theme pill, a scoreboard on the left that
   fills as each flag flies into its slot, a draining timer, the answer pill
   with one fact, and one big word of the narration at a time.
   ========================================================================= */
(function (g) {
  'use strict';
  const { U, TL } = g, { flagCanvas } = g.QuizFlags, W = TL.W, H = TL.H, Z = TL.Z, Q = Z.qs;
  const DISP = 'Montserrat, Inter, Arial, sans-serif';
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const FX = 628, FY = 835, FW = 470, FH = 320;                    // the flag's box

  /* ---------------- the globe ---------------- */
  const VIEW = { 1: [15, 46], 2: [-72, 8], 3: [95, 25], 4: [20, 3], 5: [22, 52], 6: [165, -12], 7: [10, 12] }[Z.part] || [0, 20];
  const GX = 540, GY = 1010, GR = 720, D2R = Math.PI / 180;
  const toXYZ = (flat) => { const n = flat.length / 2, o = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const lo = flat[2 * i] * D2R, la = flat[2 * i + 1] * D2R; o[3 * i] = Math.cos(la) * Math.sin(lo); o[3 * i + 1] = Math.sin(la); o[3 * i + 2] = Math.cos(la) * Math.cos(lo); } return o; };
  const LAND = g.LAND.map(toXYZ), BORD = g.BORDERS.map(toXYZ);
  const GRAT = []; for (let lo = -180; lo < 180; lo += 30) { const a = []; for (let la = -90; la <= 90; la += 5) a.push(lo, la); GRAT.push(toXYZ(a)); }
  for (let la = -60; la <= 60; la += 30) { const a = []; for (let lo = -180; lo <= 180; lo += 5) a.push(lo, la); GRAT.push(toXYZ(a)); }
  function globe(c, t) {
    c.fillStyle = '#060d18'; c.fillRect(0, 0, W, H);
    const halo = c.createRadialGradient(GX, GY, GR * 0.9, GX, GY, GR * 1.16); halo.addColorStop(0, 'rgba(80,150,255,0.42)'); halo.addColorStop(1, 'rgba(80,150,255,0)');
    c.fillStyle = halo; c.fillRect(0, 0, W, H);
    const sg = c.createRadialGradient(GX - GR * 0.3, GY - GR * 0.35, GR * 0.1, GX, GY, GR); sg.addColorStop(0, '#16304f'); sg.addColorStop(0.7, '#0c1a2e'); sg.addColorStop(1, '#0a1526');
    c.fillStyle = sg; c.beginPath(); c.arc(GX, GY, GR, 0, Math.PI * 2); c.fill();
    const lon0 = (VIEW[0] + t * 1.3) * D2R, lat0 = VIEW[1] * D2R, cl = Math.cos(lon0), sl = Math.sin(lon0), cp = Math.cos(lat0), sp = Math.sin(lat0);
    // rotate a point so (lon0, lat0) faces the viewer; returns x, y on screen and z (>0 = visible)
    const P = (v, i, out) => { const x = v[i], y = v[i + 1], z = v[i + 2]; const x1 = x * cl - z * sl, z1 = x * sl + z * cl; const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp; out[0] = GX + x1 * GR; out[1] = GY - y2 * GR; out[2] = z2; out[3] = x1; out[4] = y2; };
    const p = [0, 0, 0, 0, 0];
    c.save(); c.beginPath(); c.arc(GX, GY, GR, 0, Math.PI * 2); c.clip();
    c.lineWidth = 1.2; c.strokeStyle = 'rgba(120,175,240,0.07)';
    for (const v of GRAT) { c.beginPath(); let on = false; for (let i = 0; i < v.length; i += 3) { P(v, i, p); if (p[2] > 0) { if (on) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); on = true; } else on = false; } c.stroke(); }
    c.fillStyle = 'rgba(38,72,118,0.62)'; c.beginPath();                           // land: hidden points slide to the rim so the fill stays whole
    for (const v of LAND) { let first = true, any = false; for (let i = 0; i < v.length; i += 3) { P(v, i, p); if (p[2] > 0) any = true; } if (!any) continue;
      for (let i = 0; i < v.length; i += 3) { P(v, i, p); let x = p[0], y = p[1]; if (p[2] <= 0) { const m = Math.hypot(p[3], p[4]) || 1; x = GX + p[3] / m * GR; y = GY - p[4] / m * GR; } if (first) { c.moveTo(x, y); first = false; } else c.lineTo(x, y); } c.closePath(); }
    c.fill();
    const strokes = (set, lw, col) => { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); for (const v of set) { let on = false; for (let i = 0; i < v.length; i += 3) { P(v, i, p); if (p[2] > 0.02) { if (on) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); on = true; } else on = false; } } c.stroke(); };
    strokes(BORD, 1.3, 'rgba(120,170,230,0.28)'); strokes(LAND, 2.2, 'rgba(140,190,245,0.6)');
    const shade = c.createRadialGradient(GX - GR * 0.25, GY - GR * 0.3, GR * 0.2, GX, GY, GR); shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(0.75, 'rgba(0,0,0,0.12)'); shade.addColorStop(1, 'rgba(0,0,0,0.55)');
    c.fillStyle = shade; c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.lineWidth = 5; c.strokeStyle = 'rgba(140,200,255,0.55)'; c.beginPath(); c.arc(GX, GY, GR - 2, 0, Math.PI * 2); c.stroke(); c.restore();
    const vg = c.createRadialGradient(W / 2, H * 0.5, H * 0.32, W / 2, H * 0.5, H * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  }

  /* ---------------- pieces ---------------- */
  function text(c, s, x, y, font, fill, o = {}) {
    c.save(); c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (o.maxW) { const m = c.measureText(s).width; if (m > o.maxW) { const k = o.maxW / m; c.translate(x, y); c.scale(k, k); c.translate(-x, -y); } }
    if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeCol || '#000'; c.strokeText(s, x, y); }
    c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = o.blur == null ? 10 : o.blur; c.shadowOffsetY = o.blur === 0 ? 0 : 4; c.fillStyle = fill; c.fillText(s, x, y); c.restore();
  }
  const rbox = (c, x, y, w, h, r, fill, stroke, lw = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };
  function topPill(c) {
    text(c, `PART ${Z.part}`, W / 2, 266, `900 30px ${DISP}`, 'rgba(255,255,255,0.85)', { blur: 6 });
    c.save(); c.font = `900 44px ${DISP}`; const w = c.measureText(Z.theme).width + 64;
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 18; c.shadowOffsetY = 6; rbox(c, W / 2 - w / 2, 300, w, 74, 18, '#8fe9ff'); c.restore();
    text(c, Z.theme, W / 2, 339, `900 44px ${DISP}`, '#0b1a2c', { blur: 0 });
  }
  // the flag, flat, with a thin light frame and a shadow; k = scale, r = turn
  function flag(c, key, x, y, k = 1, r = 0, o = {}) {
    const F = flagCanvas(key), s = Math.min(FW / F.width, FH / F.height) * k, w = F.width * s, h = F.height * s;
    c.save(); c.translate(x, y); c.rotate(r); if (o.alpha != null) c.globalAlpha = o.alpha;
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 40 * k; c.shadowOffsetY = 16 * k;
    if (key !== 'nepal') rbox(c, -w / 2 - 5 * k, -h / 2 - 5 * k, w + 10 * k, h + 10 * k, 10 * k, 'rgba(235,245,255,0.92)');
    c.shadowColor = 'transparent'; c.drawImage(F, -w / 2, -h / 2, w, h);
    if (o.shine > 0 && o.shine < 1) { c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); const sx = -w / 2 - 200 + o.shine * (w + 400), sg = c.createLinearGradient(sx - 110, 0, sx + 110, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.5)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(-w / 2, -h / 2, w, h); c.restore(); }
    c.restore(); return { w, h };
  }

  /* ---------------- the scoreboard ---------------- */
  const PX = 26, PW = 300, PY = 548, HEAD = 40, ROW = 31, GAP = 10;
  const groups = [[0, 5], [5, 5], [10, 5], [15, 1]];
  const rowY = []; let gy = PY; const groupY = [];
  groups.forEach(([a, n]) => { groupY.push(gy); for (let i = 0; i < n; i++) rowY[a + i] = gy + HEAD + i * ROW + ROW / 2; gy += HEAD + n * ROW + 10 + GAP; });
  function board(c, t, cur) {
    groups.forEach(([a, n], gi) => {
      const [name, col] = TL.LEVELS[gi], y = groupY[gi], h = HEAD + n * ROW + 10, on = cur != null && cur >= a && cur < a + n;
      const pulse = on && Q[cur] && t - Q[cur].t0 < 0.5 && cur === a ? 1 - (t - Q[cur].t0) / 0.5 : 0;
      c.save(); c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 16; rbox(c, PX, y, PW, h, 14, 'rgba(8,16,30,0.78)'); c.restore();
      rbox(c, PX, y, PW, h, 14, rgba(col, on ? 0.2 : 0.12), rgba(col, on ? 0.85 : 0.45), on ? 3 : 2);
      c.save(); c.translate(PX + 16, y + 22); c.scale(1 + pulse * 0.25, 1 + pulse * 0.25); text(c, name, 0, 0, `900 24px ${DISP}`, rgba(col, 1), { align: 'left', blur: 0 }); c.restore();
      for (let i = a; i < a + n; i++) {
        const q = Q[i], ry = rowY[i], done = t >= q.t1, active = i === cur && t < q.t1;
        if (done) { const k = U.clamp((t - q.t1) / 0.25); rbox(c, PX + 8, ry - 13, PW - 16, 26, 7, rgba(col, 0.18 + 0.4 * (1 - k))); }
        if (active) { const a2 = 0.55 + 0.45 * Math.sin(t * 9); rbox(c, PX + 6, ry - 14, PW - 12, 28, 8, null, `rgba(255,255,255,${a2})`, 2.5); }
        text(c, `${i + 1})`, PX + 16, ry + 1, `900 21px ${DISP}`, rgba(col, 1), { align: 'left', blur: 0 });
        if (done) { const k = U.backOut(U.clamp((t - q.t1) / 0.3)); c.save(); c.translate(PX + 58, ry + 1); c.scale(k, k); text(c, q.short, 0, 0, `900 21px ${DISP}`, '#ffffff', { align: 'left', blur: 0, maxW: PW - 74 }); c.restore(); }
        else if (i === 15) text(c, '???', PX + 58, ry + 1, `900 21px ${DISP}`, rgba(col, 0.8), { align: 'left', blur: 0 });
      }
    });
  }

  /* ---------------- one word at a time ---------------- */
  function caption(c, t) {
    let w = null; for (const x of Z.words) { if (x[0] <= t) w = x; else break; }
    if (!w || !w[1]) return;
    const k = 1 + 0.28 * (1 - U.easeOut(U.clamp((t - w[0]) / 0.12)));
    c.save(); c.translate(W / 2, 1410); c.scale(k, k);
    text(c, w[1], 0, 0, `900 104px ${DISP}`, w[2], { stroke: 18, strokeCol: '#000', blur: 14, maxW: 960 }); c.restore();
  }

  /* ---------------- the "?" card of the hook ---------------- */
  function mystery(c, k) {
    c.save(); c.translate(FX, FY); c.scale(k, k);
    c.shadowColor = 'rgba(120,40,220,0.6)'; c.shadowBlur = 50; const gr = c.createLinearGradient(0, -170, 0, 170); gr.addColorStop(0, '#5b21b6'); gr.addColorStop(1, '#2e1065');
    rbox(c, -230, -165, 460, 330, 26, gr, '#c084fc', 6); c.shadowColor = 'transparent';
    text(c, '?', 0, 6, `900 230px ${DISP}`, '#ffffff', { stroke: 14, strokeCol: '#2e1065' });
    c.restore(); text(c, 'EXTREME', FX, FY + 205 * k, `900 34px ${DISP}`, '#c084fc', { blur: 8 });
  }

  /* ---------------- the frame ---------------- */
  function render(c, t) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    globe(c, t); topPill(c);
    const hk = Z.hook, qa = t >= hk.end ? TL.qAt(t) : null, cur = qa ? qa.i : null;
    // the scoreboard slides in with the dare
    const bk = U.backOut(U.clamp((t - hk.board) / 0.4));
    if (bk > 0) { c.save(); c.translate((bk - 1) * 360, 0); board(c, t, t < Z.outro ? cur : null); c.restore(); }
    if (t < hk.end) {                                                                  // the hook
      if (t < hk.board) {
        const fl = (hk.flash[1] - hk.flash[0]) / 5, j = Math.max(0, Math.min(4, Math.floor((t - hk.flash[0]) / fl))), e = t - hk.flash[0] - j * fl;
        flag(c, hk.flags[j], W / 2, 840, 1.3 * (1 + 0.12 * (1 - U.easeOut(U.clamp(e / 0.18)))), (j % 2 ? 1 : -1) * 0.05);
        const fa = 0.16 * (1 - U.clamp(e / 0.08)); if (fa > 0) { c.fillStyle = `rgba(255,255,255,${fa})`; c.fillRect(0, 0, W, H); }
      } else {
        const out = U.easeIn(U.clamp((t - (hk.end - 0.2)) / 0.2));
        mystery(c, U.backOut(U.clamp((t - hk.board) / 0.35)) * (1 - out));
      }
    } else if (t < Z.outro) {                                                          // the questions
      const { i, q } = qa, lt = t - q.t0, rev = t >= q.rev;
      text(c, `${i + 1}/16`, FX, 600, `900 40px ${DISP}`, '#ffffff', { blur: 8 });
      // the flag arrives from the right, waits, pops on the reveal, then flies into its slot
      if (t < q.fly) {
        const ink = U.backOut(U.clamp(lt / 0.35)), bump = rev ? 1 + 0.06 * Math.sin(U.clamp((t - q.rev) / 0.3) * Math.PI) : 1;
        flag(c, q.flag, FX + (1 - ink) * 700, FY + Math.sin(t * 2.2) * 5, (0.75 + 0.25 * ink) * bump, (1 - ink) * 0.25, { shine: rev ? (t - q.rev) / 0.55 : 0 });
      }
      // the timer
      const tk = U.clamp((t - q.c0) / (q.rev - q.c0)), ta = rev ? 1 - U.clamp((t - q.rev) / 0.2) : U.clamp(lt / 0.25);
      if (ta > 0) { c.save(); c.globalAlpha = ta; const bx = FX - 235, by = FY + FH / 2 + 34; rbox(c, bx, by, 470, 24, 12, 'rgba(255,255,255,0.16)');
        const left = 1 - tk, col = left > 0.6 ? '#2ee57a' : left > 0.3 ? '#ffd23f' : '#ff4d5e'; if (left > 0.005) rbox(c, bx, by, Math.max(24, 470 * left), 24, 12, col); c.restore(); }
      // the answer pill and its fact
      if (rev && t < q.fly + 0.15) {
        const pk = U.backOut(U.clamp((t - q.rev) / 0.28)), fade = 1 - U.clamp((t - q.fly) / 0.15);
        c.save(); c.globalAlpha = fade; c.translate(FX, FY + FH / 2 + 60); c.scale(pk, pk);
        c.font = `900 46px ${DISP}`; const tw = Math.min(520, c.measureText(q.name).width), pw = tw + 70;
        c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 16; c.shadowOffsetY = 6; rbox(c, -pw / 2, -34, pw, 68, 34, '#22c55e'); c.shadowColor = 'transparent';
        text(c, q.name, 0, 2, `900 46px ${DISP}`, '#ffffff', { blur: 0, maxW: 520 }); c.restore();
        const fa = U.clamp((t - q.rev - 0.15) / 0.2) * fade; if (fa > 0) { c.save(); c.globalAlpha = fa; text(c, q.fact, FX, FY + FH / 2 + 128, `900 30px ${DISP}`, '#ffffff', { stroke: 8, strokeCol: 'rgba(0,0,0,0.6)', maxW: 560 }); c.restore(); }
      }
    }
    // every flag that is flying to its slot, with a trail of sparkles
    for (let i = 0; i < Q.length; i++) {
      const q = Q[i]; if (t < q.fly || t > q.t1 + 0.4) continue;
      const tx = PX + 175, ty = rowY[i], pos = (u) => { const e = U.easeIn(u) * 0.35 + U.easeOut(u) * 0.65, mx = (FX + tx) / 2 + 40, my = Math.min(FY, ty) - 260;
        return [(1 - e) * (1 - e) * FX + 2 * (1 - e) * e * mx + e * e * tx, (1 - e) * (1 - e) * FY + 2 * (1 - e) * e * my + e * e * ty, e]; };
      const u = U.clamp((t - q.fly) / (q.t1 - q.fly));
      for (let s = 0; s < 22; s++) { const us = u - s * 0.025; if (us <= 0) break; const [x, y] = pos(us), age = s / 22, j = (i * 7 + s) % 6;
        c.fillStyle = `hsla(${(j * 60 + t * 200) % 360},100%,70%,${(1 - age) * (t > q.t1 ? 1 - (t - q.t1) / 0.4 : 1)})`; c.beginPath(); c.arc(x + Math.sin(s * 2.3) * 10, y + Math.cos(s * 1.7) * 10, 7 * (1 - age) + 2, 0, 7); c.fill(); }
      if (u < 1) { const [x, y, e] = pos(u); flag(c, q.flag, x, y, 1 - 0.88 * e, -e * 0.5); }
    }
    if (t >= Z.outro) {                                                                // the end card
      const e = t - Z.outro, k = U.backOut(U.clamp(e / 0.4));
      c.save(); c.translate(FX, FY - 10); c.scale(k, k);
      c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 40; rbox(c, -240, -190, 480, 380, 28, 'rgba(8,16,30,0.88)', '#8fe9ff', 4); c.shadowColor = 'transparent';
      text(c, 'YOUR SCORE?', 0, -120, `900 50px ${DISP}`, '#ffffff', { blur: 0 });
      text(c, '__ / 16', 0, -20, `900 96px ${DISP}`, '#8fe9ff', { blur: 0 });
      rbox(c, -190, 62, 380, 72, 36, '#22c55e'); text(c, 'COMMENT BELOW', 0, 100, `900 36px ${DISP}`, '#ffffff', { blur: 0 });
      c.restore();
      const a3 = U.clamp((e - 0.8) / 0.3); if (a3 > 0 && Z.part < 7) { c.save(); c.globalAlpha = a3; text(c, `FOLLOW FOR PART ${Z.part + 1}`, FX, FY + 250, `900 36px ${DISP}`, '#ffffff', { stroke: 8, strokeCol: 'rgba(0,0,0,0.6)' }); c.restore(); }
    }
    caption(c, t);
    c.restore();
  }
  g.Film = { render, init() {} };
})(window);
