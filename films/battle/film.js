/* =========================================================================
   COLOUR BATTLE — film.js : every frame drawn in code over the channel's
   midnight-blue star field: the neon ring and its spikes, glowing balls with
   their HP, hit flashes and damage numbers, knock-out bursts, the scoreboard.
   ========================================================================= */
(function (g) {
  'use strict';
  const { U, TL } = g, S = TL.S;
  const W = TL.W, H = TL.H, SANS = 'Inter, "Helvetica Neue", Arial, sans-serif', DISP = 'Montserrat, Inter, Arial, sans-serif', GOLD = '#FFD54A';
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const R = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
  const bg = mk(W, H);
  (function () {
    const b = bg.getContext('2d'), gr = b.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#0b1633'); gr.addColorStop(0.55, '#081027'); gr.addColorStop(1, '#04070f'); b.fillStyle = gr; b.fillRect(0, 0, W, H);
    const r = R(91); for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H, m = Math.pow(r(), 9), s = 0.6 + m * 2.6; b.fillStyle = `rgba(255,255,255,${0.25 + 0.75 * m})`; b.beginPath(); b.arc(x, y, s, 0, 7); b.fill(); }
  })();
  const twinkle = (() => { const r = R(17), a = []; for (let i = 0; i < 60; i++) a.push([r() * W, r() * H, 1 + r() * 2.2, r() * 6, 0.6 + r() * 1.6]); return a; })();
  function backdrop(c, t) {
    c.drawImage(bg, 0, 0);
    for (const [x, y, s, ph, sp] of twinkle) { c.fillStyle = `rgba(255,255,255,${0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * sp + ph))})`; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
  }
  function text(c, s, x, y, font, fill, o = {}) {
    c.save(); c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
    if ('letterSpacing' in c && o.ls) c.letterSpacing = o.ls;
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = o.blur == null ? 18 : o.blur; c.shadowOffsetY = 6;
    if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeCol || '#000'; c.lineJoin = 'round'; c.strokeText(s, x, y); }
    c.fillStyle = fill; c.fillText(s, x, y); c.restore();
  }
  function pill(c, cx, cy, label, font, bgc, fg, padX, h, k = 1) {
    if (k <= 0) return; c.save(); c.font = font; const w = c.measureText(label).width + padX * 2; c.translate(cx, cy); c.scale(k, k);
    c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fillStyle = bgc; c.fill();
    c.shadowColor = 'transparent'; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, 3); c.restore();
  }
  function header(c) {
    text(c, 'WHICH COLOUR', W / 2, 250, `900 92px ${DISP}`, '#fff', { ls: '1px' });
    text(c, 'SURVIVES?', W / 2, 348, `900 92px ${DISP}`, GOLD, { ls: '1px' });
  }
  function scoreboard(c, f, t) {                       // four chips: colour, name, HP bar; a knocked-out colour greys and says OUT
    const cw = 236, x0 = W / 2 - cw * 1.5, y = 470;
    for (let i = 0; i < 4; i++) {
      const x = x0 + i * cw, [hp, alive] = [f[i][2], f[i][3]], [col] = TL.COLS[i], dim = alive ? 1 : 0.35;
      c.save(); c.globalAlpha = dim;
      c.fillStyle = col; c.beginPath(); c.arc(x - 70, y, 15, 0, 7); c.fill();
      c.font = `900 33px ${DISP}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(TL.NAMES[i], x - 50, y + 2);
      c.beginPath(); c.roundRect(x - 85, y + 30, 170, 14, 7); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fill();
      if (hp > 0) { c.beginPath(); c.roundRect(x - 85, y + 30, 170 * hp / 100, 14, 7); c.fillStyle = col; c.fill(); }
      c.restore();
      if (!alive) text(c, 'OUT', x, y + 37, `900 30px ${DISP}`, '#ff4d4d', { stroke: 6 });
      else { c.save(); c.font = `800 27px ${SANS}`; c.fillStyle = 'rgba(255,255,255,0.85)'; c.textAlign = 'center'; c.fillText(`${hp} HP`, x, y + 70); c.restore(); }
    }
  }
  function arena(c, st, t) {
    const r = S.arenaR(st), sa = S.spikeA(st);
    c.save(); c.shadowColor = 'rgba(140,180,255,0.9)'; c.shadowBlur = 30; c.lineWidth = 10; c.strokeStyle = '#cfe0ff';
    c.beginPath(); c.arc(S.CX, S.CY, r + 5, 0, 7); c.stroke(); c.restore();
    c.save(); c.shadowColor = 'rgba(255,60,60,0.9)'; c.shadowBlur = 22; c.fillStyle = '#ff3b3b';  // the spikes, pointing inwards
    const n = 9;
    for (let k = 0; k < n; k++) {
      const a0 = sa - S.SPIKE_W + (2 * S.SPIKE_W) * k / n, a1 = sa - S.SPIKE_W + (2 * S.SPIKE_W) * (k + 1) / n, am = (a0 + a1) / 2;
      c.beginPath(); c.moveTo(S.CX + Math.cos(a0) * r, S.CY + Math.sin(a0) * r); c.lineTo(S.CX + Math.cos(am) * (r - 34), S.CY + Math.sin(am) * (r - 34)); c.lineTo(S.CX + Math.cos(a1) * r, S.CY + Math.sin(a1) * r); c.closePath(); c.fill();
    }
    c.restore();
  }
  function ball(c, x, y, i, hp, flash, scale = 1) {
    const [col, rgb] = TL.COLS[i], r = S.BR * scale;
    const gl = c.createRadialGradient(x, y, r * 0.6, x, y, r * 2.1); gl.addColorStop(0, `rgba(${rgb},0.45)`); gl.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = gl; c.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
    const gr = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.18, col); gr.addColorStop(1, `rgba(${rgb},1)`);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = gr; c.fill(); c.lineWidth = 4 * scale; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.stroke();
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.beginPath(); c.arc(x, y, r * 0.62, 0, 7); c.fill();
    if (flash > 0) { c.fillStyle = `rgba(255,255,255,${flash})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.restore();
    text(c, String(hp), x, y + 2, `900 ${Math.round(36 * scale)}px ${DISP}`, '#fff', { stroke: 6 * scale, blur: 0 });
  }
  function crown(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.shadowColor = 'rgba(255,213,74,0.9)'; c.shadowBlur = 20;
    c.beginPath(); c.moveTo(-46, 20); c.lineTo(-52, -26); c.lineTo(-22, 0); c.lineTo(0, -38); c.lineTo(22, 0); c.lineTo(52, -26); c.lineTo(46, 20); c.closePath();
    c.fillStyle = GOLD; c.fill(); c.lineWidth = 4; c.strokeStyle = '#b8860b'; c.stroke(); c.restore();
  }
  const shards = (() => { const r = R(5), a = []; for (let k = 0; k < 28; k++) a.push([r() * Math.PI * 2, 260 + r() * 520, 6 + r() * 12, r() * 6]); return a; })();
  const confetti = (() => { const r = R(77), a = []; for (let k = 0; k < 90; k++) a.push([r() * W, -40 - r() * 900, 180 + r() * 260, r() * 6, 10 + r() * 10, Math.floor(r() * 5)]); return a; })();

  function render(ctx, t) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const st = TL.st(t), f = TL.frame(t), fi = Math.round(st * 30);
    // a short, sharp shake on each knock-out
    let sh = 0; for (const e of TL.ev('out')) { const d = st - e.t; if (d >= 0 && d < 0.35 && t >= TL.HOOK) sh += (1 - d / 0.35) * 14; }
    backdrop(ctx, t);
    if (t < TL.tCard) {
      header(ctx); scoreboard(ctx, f, t);
      ctx.save(); ctx.translate(Math.sin(t * 90) * sh, Math.cos(t * 77) * sh);
      arena(ctx, st, t);
      for (let i = 0; i < 4; i++) {                                                    // trails
        if (!f[i][3] || t < TL.HOOK) continue;
        for (let k = 1; k <= 5; k++) { const p = S.frames[Math.max(0, fi - k)]; if (!p) continue; const [, rgb] = TL.COLS[i]; ctx.fillStyle = `rgba(${rgb},${0.16 * (1 - k / 6)})`; ctx.beginPath(); ctx.arc(p[i][0], p[i][1], S.BR * (1 - k * 0.08), 0, 7); ctx.fill(); }
      }
      for (let i = 0; i < 4; i++) {
        const [x, y, hp, alive, hurt] = f[i]; if (!alive) continue;
        const win = t >= TL.tWin && i === S.winner, sc = win ? 1 + 0.25 * U.easeOut(U.clamp((t - TL.tWin) / 0.5)) : 1;
        ball(ctx, x, y, i, hp, t >= TL.HOOK ? Math.max(0, 0.85 * Math.exp(-(st - hurt) * 9)) : 0, sc);
        if (win) crown(ctx, x, y - S.BR * sc - 34, U.backOut(U.clamp((t - TL.tWin - 0.2) / 0.35)));
      }
      for (const e of TL.ev('dmg')) {                                                  // damage numbers float up
        const d = st - e.t; if (d < 0 || d > 0.8 || t < TL.HOOK) continue;
        ctx.save(); ctx.globalAlpha = 1 - d / 0.8; text(ctx, `-${e.amt}`, e.x + (e.who % 2 ? 40 : -40), e.y - 70 - d * 90, `900 ${e.amt >= 5 ? 44 : 34}px ${DISP}`, e.kind === 'spike' ? '#ff5a5a' : '#ffffff', { stroke: 7, blur: 0 }); ctx.restore();
      }
      for (const e of TL.ev('out')) {                                                  // the knock-out: shards and a ring of light
        const d = st - e.t; if (d < 0 || d > 1.1 || t < TL.HOOK) continue;
        const [col, rgb] = TL.COLS[e.who];
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${rgb},${1 - d / 1.1})`; ctx.lineWidth = 10 * (1 - d / 1.1); ctx.beginPath(); ctx.arc(e.x, e.y, 40 + d * 420, 0, 7); ctx.stroke(); ctx.restore();
        for (const [a, sp, sz, rot] of shards) { const dd = Math.min(d, 1.1), x = e.x + Math.cos(a) * sp * dd, y = e.y + Math.sin(a) * sp * dd + 600 * dd * dd; ctx.save(); ctx.globalAlpha = 1 - d / 1.1; ctx.translate(x, y); ctx.rotate(rot + d * 8); ctx.fillStyle = col; ctx.fillRect(-sz / 2, -sz / 2, sz, sz); ctx.restore(); }
      }
      ctx.restore();
      if (t < TL.HOOK) {                                                               // the hook: pick a colour, then GO
        const k = U.backOut(U.clamp(t / 0.35));
        pill(ctx, W / 2, 1580, 'PICK YOUR COLOUR', `900 50px ${DISP}`, GOLD, '#111', 46, 100, k);
        for (let i = 0; i < 4; i++) { const [x, y] = f[i]; text(ctx, TL.NAMES[i], x, y + S.BR + 32, `900 30px ${DISP}`, TL.COLS[i][0], { stroke: 6, blur: 0 }); }
        const go = U.clamp((t - 1.75) / 0.25); if (go > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, 2 - 2 * U.clamp((t - 2.2) / 0.2)); ctx.translate(S.CX, S.CY); ctx.scale(0.6 + 0.6 * U.backOut(go), 0.6 + 0.6 * U.backOut(go)); text(ctx, 'GO!', 0, 0, `900 190px ${DISP}`, '#fff', { stroke: 14 }); ctx.restore(); }
      }
      for (const e of TL.ev('out')) {                                                  // "RED IS OUT!" (the last one is the winner's moment instead)
        const d = t - TL.HOOK - e.t; if (d < 0 || d > 1.3 || e.t >= S.tEnd - 1e-6) continue;
        const a = Math.min(U.clamp(d / 0.15), 1 - U.clamp((d - 1.0) / 0.3)), k = U.backOut(U.clamp(d / 0.3));
        ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 1580); ctx.scale(k, k); text(ctx, `${TL.NAMES[e.who]} IS OUT!`, 0, 0, `900 78px ${DISP}`, TL.COLS[e.who][0], { stroke: 12 }); ctx.restore();
      }
      if (t >= TL.tWin) {                                                              // the winner
        const d = t - TL.tWin, k = U.backOut(U.clamp(d / 0.35)), w = S.winner;
        ctx.save(); ctx.translate(W / 2, 1580); ctx.scale(k, k); text(ctx, `${TL.NAMES[w]} WINS!`, 0, 0, `900 96px ${DISP}`, TL.COLS[w][0], { stroke: 14 }); ctx.restore();
        const hp = S.finalHp[w]; if (hp <= 10) { const a = U.clamp((d - 0.5) / 0.3); ctx.save(); ctx.globalAlpha = a; text(ctx, `WITH ONLY ${hp} HP LEFT`, W / 2, 1680, `900 46px ${DISP}`, GOLD, { stroke: 8 }); ctx.restore(); }
        for (const [x0, y0, sp, ph, sz, ci] of confetti) {
          const y = y0 + d * sp * 1.6, x = x0 + Math.sin(d * 3 + ph) * 30; if (y > H) continue;
          ctx.save(); ctx.translate(x, y); ctx.rotate(ph + d * 5); ctx.fillStyle = [GOLD, '#ef4444', '#3b82f6', '#22c55e', '#ffffff'][ci]; ctx.fillRect(-sz / 2, -sz / 4, sz, sz / 2); ctx.restore();
        }
      }
    } else {                                                                           // the card
      const e = t - TL.tCard;
      header(ctx);
      const a = U.backOut(U.clamp(e / 0.35));
      ctx.save(); ctx.translate(W / 2, 640); ctx.scale(a, a); text(ctx, 'DID YOU', 0, -62, `900 104px ${DISP}`, '#fff'); text(ctx, 'PICK RIGHT?', 0, 52, `900 104px ${DISP}`, '#fff'); ctx.restore();
      const order = [S.winner].concat(TL.order.slice().reverse());                      // final standings
      order.forEach((i, j) => {
        const ta = U.clamp((e - 0.45 - j * 0.15) / 0.25); if (ta <= 0) return;
        const y = 860 + j * 112; ctx.save(); ctx.globalAlpha = ta; ctx.translate((1 - U.easeOut(ta)) * 80, 0);
        text(ctx, ['1ST', '2ND', '3RD', '4TH'][j], W / 2 - 180, y, `900 54px ${DISP}`, j ? 'rgba(255,255,255,0.75)' : GOLD, { align: 'right' });
        ctx.fillStyle = TL.COLS[i][0]; ctx.beginPath(); ctx.arc(W / 2 - 120, y, 26, 0, 7); ctx.fill();
        text(ctx, TL.NAMES[i], W / 2 - 75, y, `900 54px ${DISP}`, '#fff', { align: 'left' });
        ctx.restore();
      });
      pill(ctx, W / 2, 1360, 'COMMENT FOR A REMATCH', `900 50px ${DISP}`, GOLD, '#111', 46, 104, U.backOut(U.clamp((e - 1.1) / 0.3)));
      const fa = U.clamp((e - 1.5) / 0.3); ctx.save(); ctx.globalAlpha = fa; text(ctx, 'FOLLOW FOR ROUND 2', W / 2, 1490, `800 44px ${SANS}`, 'rgba(255,255,255,0.85)', { ls: '3px' }); ctx.restore();
    }
    ctx.restore();
  }
  g.Film = { render };
})(window);
