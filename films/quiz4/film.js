/* =========================================================================
   GUESS THE FLAG — pixel style — film.js : a deep purple arcade backdrop with
   drifting pixels, fifteen progress squares, each flag shown as big blocks
   that sharpen in six steps, four answers (A-D) with the right one lighting
   green, a fact, level banners and the end card. Every frame drawn in code.
   ========================================================================= */
(function (g) {
  'use strict';
  const { U, TL } = g, { flagCanvas } = g.QuizFlags, W = TL.W, H = TL.H, Z = TL.Z, Q = Z.qs;
  const DISP = 'Montserrat, Inter, Arial, sans-serif', MONO = '"JetBrains Mono", monospace';
  const YEL = '#FFD23F', CYAN = '#3EE6FF', PINK = '#FF4FA3', GREEN = '#22c55e', PURP = '#B46CFF', INK = '#24093d';
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`, LC = TL.LEVELS.map((l) => l[1]);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const FCX = 540, FCY = 790, MAXW = 860, MAXH = 480;
  const BS = [110, 70, 44, 28, 17, 10];                                    // block size of each sharpening step

  function text(c, s, x, y, font, fill, o = {}) {
    c.save(); c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (o.maxW) { const m = c.measureText(s).width; if (m > o.maxW) { const k = o.maxW / m; c.translate(x, y); c.scale(k, k); c.translate(-x, -y); } }
    if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeCol || '#000'; c.strokeText(s, x, y); }
    c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = o.blur == null ? 10 : o.blur; c.shadowOffsetY = o.blur === 0 ? 0 : 4; c.fillStyle = fill; c.fillText(s, x, y); c.restore();
  }
  const rbox = (c, x, y, w, h, r, fill, stroke, lw = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };
  const tick = (c, x, y, s, col, lw) => { c.save(); c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x - s * 0.3, y + s * 0.7); c.lineTo(x + s, y - s * 0.7); c.stroke(); c.restore(); };
  const cross = (c, x, y, s, col, lw) => { c.save(); c.lineWidth = lw; c.lineCap = 'round'; c.strokeStyle = col; c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); c.restore(); };

  /* ---------------- the backdrop ---------------- */
  const rnd = (() => { let s = 4242; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const SQ = Array.from({ length: 40 }, (_, i) => ({ x: rnd() * W, y: rnd() * (H + 200), s: 14 + rnd() * 56, v: 12 + rnd() * 34, a: 0.03 + rnd() * 0.07, col: [CYAN, PINK, YEL, PURP][i % 4] }));
  function backdrop(c, t) {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1d0a36'); gr.addColorStop(0.45, '#2c0c48'); gr.addColorStop(1, '#12051f');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const gl = c.createRadialGradient(FCX, FCY, 50, FCX, FCY, 760); gl.addColorStop(0, 'rgba(180,108,255,0.30)'); gl.addColorStop(1, 'rgba(180,108,255,0)');
    c.fillStyle = gl; c.fillRect(0, 0, W, H);
    for (const q of SQ) { const y = ((q.y - t * q.v) % (H + 200) + H + 200) % (H + 200) - 100; c.globalAlpha = q.a; c.fillStyle = q.col; c.fillRect(q.x, y, q.s, q.s); }
    c.globalAlpha = 1;
    const vg = c.createRadialGradient(W / 2, H * 0.5, H * 0.3, W / 2, H * 0.5, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  }
  function header(c) {
    text(c, `PIXEL FLAG QUIZ · PART ${Z.part}`, W / 2, 250, `700 30px ${MONO}`, CYAN, { blur: 8 });
    c.save(); c.font = `900 46px ${DISP}`; const w = c.measureText(Z.theme).width + 70;
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 18; c.shadowOffsetY = 6; rbox(c, W / 2 - w / 2, 282, w, 76, 20, YEL); c.restore();
    text(c, Z.theme, W / 2, 321, `900 46px ${DISP}`, INK, { blur: 0 });
  }

  /* ---------------- fifteen progress squares ---------------- */
  const SQS = 42, SQG = 9, SQX = W / 2 - (15 * SQS + 14 * SQG) / 2 + SQS / 2, SQY = 404;
  function squares(c, t, cur) {
    const l2 = Z.hook.l2;
    for (let i = 0; i < 15; i++) {
      const q = Q[i], col = LC[q.lvl], x = SQX + i * (SQS + SQG);
      const k = U.backOut(U.clamp((t - (l2[0] + i * l2[1] * 0.8 / 15)) / 0.25)); if (k <= 0) continue;
      const done = t >= q.rev + 0.25, on = i === cur && !done, dk = done ? 1 + 0.3 * (1 - U.clamp((t - q.rev - 0.25) / 0.25)) : 1;
      c.save(); c.translate(x, SQY); c.scale(k * dk, k * dk);
      if (done) { rbox(c, -21, -21, 42, 42, 9, rgba(col, 1)); tick(c, 0, 1, 10, INK, 5); }
      else if (on) rbox(c, -21, -21, 42, 42, 9, rgba(col, 0.3), `rgba(255,255,255,${0.6 + 0.4 * Math.sin(t * 9)})`, 4);
      else rbox(c, -21, -21, 42, 42, 9, 'rgba(255,255,255,0.06)', rgba(col, 0.55), 3);
      c.restore();
    }
  }

  /* ---------------- the flag, in blocks ---------------- */
  const pc = mk(16, 16), px = pc.getContext('2d');
  function fit(key) { const F = flagCanvas(key), s = Math.min(MAXW / F.width, MAXH / F.height); return { F, w: Math.round(F.width * s), h: Math.round(F.height * s) }; }
  function pixFlag(c, key, cx, cy, bs, k, o = {}) {
    const { F, w, h } = fit(key), nepal = key === 'nepal';
    c.save(); c.translate(cx, cy); c.scale(k, k); if (o.alpha != null) c.globalAlpha = o.alpha;
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 50; c.shadowOffsetY = 18;
    if (!nepal) rbox(c, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 18, '#ffffff');
    c.shadowColor = 'transparent';
    if (bs > 1) {
      const gw = Math.max(2, Math.round(w / bs)), gh = Math.max(2, Math.round(h / bs));
      if (pc.width !== gw || pc.height !== gh) { pc.width = gw; pc.height = gh; } else px.clearRect(0, 0, gw, gh);
      px.imageSmoothingEnabled = true; px.imageSmoothingQuality = 'high'; px.drawImage(F, 0, 0, gw, gh);
      c.imageSmoothingEnabled = false; c.drawImage(pc, 0, 0, gw, gh, -w / 2, -h / 2, w, h); c.imageSmoothingEnabled = true;
      if (!nepal) { c.fillStyle = 'rgba(0,0,0,0.07)'; for (let y = -h / 2; y < h / 2; y += 6) c.fillRect(-w / 2, y, w, 2); }
    } else c.drawImage(F, -w / 2, -h / 2, w, h);
    if (o.flash > 0) { c.fillStyle = `rgba(255,255,255,${o.flash})`; c.fillRect(-w / 2, -h / 2, w, h); }
    if (o.shine > 0 && o.shine < 1) { c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); const sx = -w / 2 - 200 + o.shine * (w + 400), sg = c.createLinearGradient(sx - 120, 0, sx + 120, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(-w / 2, -h / 2, w, h); c.restore(); }
    c.restore(); return { w, h };
  }
  function mystery(c, k) {                                                   // the "?" screen of the hook
    const w = 720, h = 480; c.save(); c.translate(FCX, FCY); c.scale(k, k);
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 50; c.shadowOffsetY = 18; rbox(c, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 18, '#ffffff'); c.shadowColor = 'transparent';
    const n = 9, s = w / n, m = Math.round(h / s);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453, f = v - Math.floor(v); c.fillStyle = ['#5b21b6', '#6d28d9', '#7c3aed', '#4c1d95'][Math.floor(f * 4)]; c.fillRect(-w / 2 + i * s, -h / 2 + j * (h / m), s + 1, h / m + 1); }
    text(c, '?', 0, 10, `900 300px ${DISP}`, '#ffffff', { stroke: 18, strokeCol: '#2e1065' });
    c.restore();
  }

  /* ---------------- four answers ---------------- */
  const OX = 90, OW = 780, OH = 94, OYS = [1148, 1260, 1372, 1484], LET = ['A', 'B', 'C', 'D'], LCOL = [CYAN, PINK, YEL, PURP];
  function options(c, t, q) {
    const lt = t - q.t0, rev = t >= q.rev, out = U.easeIn(U.clamp((t - (q.t1 - 0.22)) / 0.22));
    for (let j = 0; j < 4; j++) {
      const e = U.backOut(U.clamp((lt - j * 0.06) / 0.32)); if (e <= 0) continue;
      const ok = j === q.ok, rk = rev ? U.clamp((t - q.rev) / 0.2) : 0;
      const x = OX + OW / 2 - (1 - e) * 950 + out * 1150, y = OYS[j] + OH / 2;
      const sc = rev && ok ? 1 + 0.07 * Math.sin(U.clamp((t - q.rev) / 0.35) * Math.PI) : 1;
      c.save(); c.globalAlpha = rev && !ok ? 1 - 0.6 * rk : 1; c.translate(x, y); c.scale(sc, sc);
      c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 18; c.shadowOffsetY = 6; rbox(c, -OW / 2, -OH / 2, OW, OH, 26, 'rgba(14,5,30,0.82)'); c.shadowColor = 'transparent';
      if (rev && ok) rbox(c, -OW / 2, -OH / 2, OW, OH, 26, `rgba(34,197,94,${rk})`, '#ffffff', 4);
      else rbox(c, -OW / 2, -OH / 2, OW, OH, 26, 'rgba(255,255,255,0.07)', rev ? `rgba(255,77,94,${0.35 + 0.5 * rk})` : 'rgba(255,255,255,0.35)', 3);
      c.fillStyle = rev && ok ? '#ffffff' : LCOL[j]; c.beginPath(); c.arc(-OW / 2 + 52, 0, 31, 0, Math.PI * 2); c.fill();
      text(c, LET[j], -OW / 2 + 52, 2, `900 36px ${DISP}`, rev && ok ? GREEN : INK, { blur: 0 });
      text(c, q.opts[j], -OW / 2 + 104, 2, `900 42px ${DISP}`, '#ffffff', { align: 'left', blur: 0, maxW: OW - 200 });
      if (rev && ok) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(OW / 2 - 52, 0, 28 * U.backOut(rk), 0, Math.PI * 2); c.fill(); if (rk > 0.4) tick(c, OW / 2 - 52, 2, 13, GREEN, 7); }
      else if (rev) cross(c, OW / 2 - 52, 0, 14 * rk, 'rgba(255,77,94,0.95)', 7);
      c.restore();
    }
  }

  /* ---------------- one question ---------------- */
  function question(c, t, q) {
    const lt = t - q.t0, rev = t >= q.rev, st = (q.rev - q.c0) / 6;
    const step = Math.max(0, Math.min(5, Math.floor((t - q.c0) / st))), since = rev ? t - q.rev : t >= q.c0 ? t - q.c0 - step * st : 9;
    const fout = U.easeIn(U.clamp((t - (q.t1 - 0.22)) / 0.22)), ink = U.backOut(U.clamp(lt / 0.32));
    // the question
    c.save(); c.globalAlpha = 1 - fout; c.translate(W / 2, 480); const ak = U.backOut(U.clamp((lt - 0.05) / 0.3)); c.scale(ak, ak);
    text(c, q.ask, 0, 0, `900 54px ${DISP}`, '#ffffff', { stroke: 10, strokeCol: 'rgba(0,0,0,0.55)', maxW: 940 }); c.restore();
    // the flag: blocks that sharpen with each step, sharp on the reveal
    const bump = 1 + 0.03 * (1 - U.clamp(since / 0.15)), k = (0.6 + 0.4 * ink) * (1 - 0.35 * fout) * bump;
    const { w, h } = pixFlag(c, q.flag, FCX, FCY, rev ? 1 : BS[step], k, { alpha: 1 - fout, flash: rev ? 0.45 * (1 - U.clamp(since / 0.18)) : 0.14 * (1 - U.clamp(since / 0.09)), shine: rev ? (t - q.rev) / 0.6 : 0 });
    // its level, on the corner of the frame
    const [ln, lcol] = TL.LEVELS[q.lvl]; c.save(); c.globalAlpha = (1 - fout) * U.clamp(lt / 0.25);
    c.font = `900 30px ${DISP}`; const tw = c.measureText(ln).width + 40, tx = FCX - (w / 2 + 14) * k + 16, ty = FCY - (h / 2 + 14) * k - 22;
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 12; rbox(c, tx, ty, tw, 46, 23, rgba(lcol, 1)); c.restore();
    c.save(); c.globalAlpha = (1 - fout) * U.clamp(lt / 0.25); text(c, ln, tx + tw / 2, ty + 24, `900 30px ${DISP}`, INK, { blur: 0 }); c.restore();
    // the six steps as a bar, then the fact in its place
    const BY = 1070, BX = 230, BW = 620, n = t < q.c0 ? 0 : step + 1, ba = (rev ? 1 - U.clamp(since / 0.15) : U.clamp(lt / 0.25)) * (1 - fout);
    if (ba > 0) { c.save(); c.globalAlpha = ba; const sw = (BW - 5 * 10) / 6;
      for (let j = 0; j < 6; j++) { const on = j < n, pk = on && j === n - 1 ? 1 + 0.25 * (1 - U.clamp(since / 0.15)) : 1; c.save(); c.translate(BX + j * (sw + 10) + sw / 2, BY); c.scale(pk, pk); rbox(c, -sw / 2, -12, sw, 24, 7, on ? CYAN : 'rgba(255,255,255,0.13)'); c.restore(); }
      c.restore(); }
    if (rev) { const pk = U.backOut(U.clamp((since - 0.1) / 0.28)); if (pk > 0) { c.save(); c.globalAlpha = 1 - fout; c.translate(W / 2, BY); c.scale(pk, pk);
      c.font = `900 34px ${DISP}`; const fw = Math.min(800, c.measureText(q.fact).width) + 60; c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 16; c.shadowOffsetY = 5; rbox(c, -fw / 2, -31, fw, 62, 31, YEL); c.shadowColor = 'transparent';
      text(c, q.fact, 0, 2, `900 34px ${DISP}`, INK, { blur: 0, maxW: 800 }); c.restore(); } }
    options(c, t, q);
  }

  /* ---------------- the hook ---------------- */
  const lay = {};
  function lineWords(c, t, key, line, y, lastCol) {                          // the words of a line pop in as they are said
    const [, , ws] = line, font = `900 76px ${DISP}`;
    if (!lay[key]) { c.save(); c.font = font; const rows = [[]]; let wsum = 0; const sp = c.measureText(' ').width * 1.7;
      for (const [wt, w] of ws) { const mw = c.measureText(w).width; if (wsum + mw > 900 && rows[rows.length - 1].length) { rows.push([]); wsum = 0; } rows[rows.length - 1].push({ wt, w, mw }); wsum += mw + sp; }
      rows.forEach((r) => { const tot = r.reduce((s, x) => s + x.mw, 0) + sp * (r.length - 1); let x = W / 2 - tot / 2; r.forEach((o) => { o.x = x + o.mw / 2; x += o.mw + sp; }); });
      c.restore(); lay[key] = rows; }
    lay[key].forEach((r, ri) => r.forEach((o, oi) => { const e = t - o.wt; if (e < 0) return; const k = 1 + 0.3 * (1 - U.easeOut(U.clamp(e / 0.12)));
      const last = ri === lay[key].length - 1 && oi === r.length - 1; c.save(); c.translate(o.x, y + ri * 92); c.scale(k, k);
      text(c, o.w, 0, 0, font, last && lastCol ? lastCol : '#ffffff', { stroke: 14, strokeCol: '#000', blur: 12 }); c.restore(); }));
  }
  function hook(c, t) {
    const hk = Z.hook, [a1, d1] = hk.l1, [a2] = hk.l2, out = U.easeIn(U.clamp((t - (hk.end - 0.2)) / 0.2));
    if (t < a2) {
      const fl = d1 / 4, j = Math.max(0, Math.min(3, Math.floor((t - a1) / fl))), e = Math.max(0, t - a1 - j * fl);
      const bs = Math.round(130 - 80 * U.clamp(e / fl)), k = 1.02 + 0.08 * (1 - U.easeOut(U.clamp(e / 0.18)));
      pixFlag(c, hk.flags[j], FCX, FCY, Math.max(30, bs), k, { flash: 0.18 * (1 - U.clamp(e / 0.08)) });
      lineWords(c, t, 'l1', hk.l1, 1250, null);
    } else {
      mystery(c, U.backOut(U.clamp((t - a2) / 0.35)) * (1 - out));
      c.save(); c.globalAlpha = 1 - out; lineWords(c, t, 'l2', hk.l2, 1250, YEL); c.restore();
    }
  }

  /* ---------------- level banners ---------------- */
  function banners(c, t) {
    for (const b of Z.banners) {
      const e = t - b.t; if (e < 0 || e > 0.95) continue;
      const [name, col] = TL.LEVELS[b.lvl], inK = U.backOut(U.clamp(e / 0.22)), outK = U.easeIn(U.clamp((e - 0.72) / 0.23));
      c.save(); c.translate(W / 2 + (1 - inK) * -1300 + outK * 1300, FCY); c.rotate(-0.06);
      c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 40; c.fillStyle = rgba(col, 1); c.fillRect(-W, -95, W * 2, 190); c.shadowColor = 'transparent';
      c.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = -W; x < W; x += 60) c.fillRect(x, -95, 26, 190);
      text(c, 'NEXT LEVEL', 0, -52, `700 32px ${MONO}`, INK, { blur: 0 });
      text(c, name + '!', 0, 22, `900 112px ${DISP}`, '#ffffff', { stroke: 14, strokeCol: INK, blur: 0 });
      c.restore();
    }
  }

  /* ---------------- the end card ---------------- */
  function endCard(c, t) {
    const e = t - Z.outro, k = U.backOut(U.clamp(e / 0.4));
    c.save(); c.translate(FCX, FCY + 40); c.scale(k, k);
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 50; rbox(c, -380, -270, 760, 540, 30, 'rgba(18,6,34,0.92)', YEL, 5); c.shadowColor = 'transparent';
    text(c, 'YOUR SCORE?', 0, -170, `900 66px ${DISP}`, '#ffffff', { blur: 0 });
    text(c, '__ / 15', 0, -30, `900 140px ${DISP}`, YEL, { blur: 0 });
    rbox(c, -230, 105, 460, 90, 45, GREEN); text(c, 'COMMENT BELOW', 0, 152, `900 44px ${DISP}`, '#ffffff', { blur: 0 });
    c.restore();
    const a3 = U.clamp((e - 0.8) / 0.3); if (a3 > 0) { c.save(); c.globalAlpha = a3; text(c, Z.part < 7 ? `FOLLOW FOR PART ${Z.part + 1}` : 'FOLLOW FOR MORE', W / 2, 1270, `900 52px ${DISP}`, '#ffffff', { stroke: 10, strokeCol: 'rgba(0,0,0,0.6)' }); c.restore(); }
  }

  /* ---------------- the frame ---------------- */
  function render(c, t) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    backdrop(c, t); header(c);
    let cur = null; if (t >= Z.hook.end && t < Z.outro) for (let i = Q.length - 1; i >= 0; i--) if (t >= Q[i].t0) { cur = i; break; }
    squares(c, t, cur);
    if (t < Z.hook.end) hook(c, t);
    else if (cur != null && t < Q[cur].t1) question(c, t, Q[cur]);
    banners(c, t);
    if (t >= Z.outro) endCard(c, t);
    c.restore();
  }
  g.Film = { render, init() {} };
})(window);
