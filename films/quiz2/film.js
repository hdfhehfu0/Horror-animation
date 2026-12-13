/* =========================================================================
   GUESS THE FLAG — game-show style — film.js : bright striped backdrop whose
   colour follows the difficulty, the flag waving on a pole, a draining
   countdown bar, three answer buttons (A/B/C) that light up green or red on
   the reveal, then a score card. Flags are drawn by films/quiz/film.js.
   ========================================================================= */
(function (g) {
  'use strict';
  const { U, TL } = g, { wavingFlag } = g.QuizFlags, W = TL.W, H = TL.H, Z = TL.Z;
  const DISP = 'Montserrat, Inter, Arial, sans-serif', SANS = 'Inter, Arial, sans-serif';
  function backdrop(c, t, cols) {
    const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = 0.12; c.fillStyle = '#ffffff'; const off = (t * 60) % 160;                  // drifting diagonal stripes
    for (let x = -H; x < W + H; x += 160) { c.beginPath(); c.moveTo(x + off, 0); c.lineTo(x + off + 70, 0); c.lineTo(x + off + 70 - H, H); c.lineTo(x + off - H, H); c.closePath(); c.fill(); }
    c.restore();
    const v = c.createRadialGradient(W / 2, H * 0.45, H * 0.2, W / 2, H * 0.45, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.35)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  }
  function text(c, s, x, y, font, fill, o = {}) {
    c.save(); c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeCol || 'rgba(0,0,0,0.35)'; c.strokeText(s, x, y); }
    c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = o.blur == null ? 12 : o.blur; c.shadowOffsetY = 6; c.fillStyle = fill; c.fillText(s, x, y); c.restore();
  }
  function rbox(c, x, y, w, h, r, fill, stroke, lw = 6) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } }
  function pole(c, x, y0, y1) { const gr = c.createLinearGradient(x - 10, 0, x + 10, 0); gr.addColorStop(0, '#9ca3af'); gr.addColorStop(0.5, '#f3f4f6'); gr.addColorStop(1, '#6b7280'); c.fillStyle = gr; c.fillRect(x - 9, y0, 18, y1 - y0); c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(x, y0, 16, 0, 7); c.fill(); }
  function header(c, sub, badge, col) {
    text(c, 'GUESS THE FLAG', W / 2, 250, `900 88px ${DISP}`, '#ffffff', { stroke: 14, strokeCol: 'rgba(0,0,0,0.25)' });
    if (badge) { c.save(); c.font = `900 38px ${DISP}`; const w = c.measureText(badge).width + 60; rbox(c, W / 2 - w / 2, 318, w, 66, 33, '#ffffff'); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(badge, W / 2, 353); c.restore(); }
    if (sub) text(c, sub, W / 2, 430, `800 34px ${SANS}`, 'rgba(255,255,255,0.9)', { blur: 0 });
  }
  function button(c, i, label, y, state, t, k) {               // state: 'idle' | 'ok' | 'bad'
    const x = 140, w = W - 280, h = 112, letter = 'ABC'[i];
    let dx = 0; if (state === 'bad') dx = Math.sin(t * 60) * 10 * Math.max(0, 1 - k * 2.5);
    c.save(); c.translate(dx, 0); c.globalAlpha = state === 'bad' ? 0.65 : 1;
    const fill = state === 'ok' ? '#16a34a' : state === 'bad' ? '#dc2626' : '#ffffff';
    c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 20; c.shadowOffsetY = 8; rbox(c, x, y, w, h, 28, fill); c.shadowColor = 'transparent';
    c.beginPath(); c.arc(x + 62, y + h / 2, 38, 0, 7); c.fillStyle = state === 'idle' ? '#1f2937' : 'rgba(255,255,255,0.25)'; c.fill();
    c.font = `900 40px ${DISP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText(state === 'ok' ? '✓' : state === 'bad' ? '✕' : letter, x + 62, y + h / 2 + 2);
    c.textAlign = 'left'; c.font = `900 50px ${DISP}`; c.fillStyle = state === 'idle' ? '#111827' : '#ffffff'; c.fillText(label, x + 124, y + h / 2 + 3);
    c.restore();
  }
  function render(c, t) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const qa = TL.qAt(t);
    if (t < Z.intro[1]) {                                                             // the intro
      backdrop(c, t, ['#7c3aed', '#ec4899']); header(c, '', (Z.part || 1) > 1 ? `PART ${Z.part}` : '10 FLAGS', '#7c3aed');
      const k = U.backOut(U.clamp(t / 0.4)); c.save(); c.translate(W / 2, 900); c.scale(k, k);
      text(c, 'CAN YOU NAME', 0, -70, `900 96px ${DISP}`, '#ffffff', { stroke: 12 }); text(c, 'ALL 10?', 0, 50, `900 140px ${DISP}`, '#fde047', { stroke: 14 }); c.restore();
      const k2 = U.clamp((t - 1.2) / 0.3); if (k2 > 0) { c.save(); c.globalAlpha = k2; text(c, 'ONLY 1% GET THEM ALL', W / 2, 1150, `900 54px ${DISP}`, '#ffffff', { stroke: 10 }); c.restore(); }
    } else if (qa) {
      const { i, q, lt } = qa, [lv, lvCol, bg] = TL.LEVELS[q.lvl], rev = t >= q.rev, rk = t - q.rev;
      backdrop(c, t, bg); header(c, '', `${i + 1}/10  ·  ${lv}`, lvCol);
      const inK = U.easeOut(U.clamp(lt / 0.35)), outK = U.easeIn(U.clamp((t - (q.t1 - 0.25)) / 0.25));
      c.save(); c.translate((1 - inK) * W - outK * W, 0);
      pole(c, 150, 520, 1030);
      wavingFlag(c, q.flag, 540, 720, 760, t, { shine: rev ? rk / 0.5 : 0 });
      // the countdown bar
      const ck = U.clamp((t - q.c0) / (q.rev - q.c0)), left = Math.max(0, Math.ceil((q.rev - t) - 1e-6));
      rbox(c, 140, 1010, W - 280, 34, 17, 'rgba(255,255,255,0.35)'); if (!rev) { const col = left > 2 ? '#22c55e' : left > 1 ? '#facc15' : '#ef4444'; rbox(c, 140, 1010, Math.max(34, (W - 280) * (1 - ck)), 34, 17, col); }
      if (!rev && t >= q.c0) text(c, String(left), W / 2, 1027, `900 54px ${DISP}`, '#ffffff', { stroke: 8 });
      // the answers
      q.opts.forEach((o, j) => { const bk = U.backOut(U.clamp((lt - 0.15 - j * 0.08) / 0.3)); if (bk <= 0) return; c.save(); c.translate(W / 2, 1130 + j * 140 + 56); c.scale(bk, bk); c.translate(-W / 2, -(1130 + j * 140 + 56));
        button(c, j, o, 1130 + j * 140, !rev ? 'idle' : j === q.ok ? 'ok' : 'bad', t, rk); c.restore(); });
      if (rev && q.note) { const a = U.clamp((rk - 0.2) / 0.25); c.save(); c.globalAlpha = a; text(c, q.note.toUpperCase(), W / 2, 1560, `900 34px ${SANS}`, '#ffffff', { stroke: 8, strokeCol: 'rgba(0,0,0,0.45)' }); c.restore(); }
      const fl = rev ? Math.max(0, 1 - rk / 0.15) * 0.25 : 0; if (fl) { c.fillStyle = `rgba(255,255,255,${fl})`; c.fillRect(-W, 0, 3 * W, H); }
      c.restore();
    } else {                                                                          // the score card
      const e = t - Z.outro[0]; backdrop(c, t, ['#0ea5e9', '#7c3aed']); header(c, '', 'THE RESULTS', '#7c3aed');
      const k = U.backOut(U.clamp(e / 0.35)); c.save(); c.translate(W / 2, 700); c.scale(k, k);
      text(c, 'HOW MANY', 0, -64, `900 100px ${DISP}`, '#ffffff', { stroke: 12 }); text(c, 'DID YOU GET?', 0, 50, `900 100px ${DISP}`, '#fde047', { stroke: 12 }); c.restore();
      [['10', 'FLAG GENIUS', '#fde047'], ['7-9', 'EXPERT', '#86efac'], ['4-6', 'EXPLORER', '#93c5fd'], ['0-3', 'BEGINNER', '#e5e7eb']].forEach(([n, l, col], j) => {
        const a = U.clamp((e - 0.4 - j * 0.12) / 0.25); if (a <= 0) return; const y = 920 + j * 130; c.save(); c.globalAlpha = a; c.translate((1 - U.easeOut(a)) * 80, 0);
        rbox(c, 160, y, W - 320, 104, 26, 'rgba(255,255,255,0.18)', 'rgba(255,255,255,0.5)', 4);
        text(c, n, 280, y + 54, `900 54px ${DISP}`, col, { blur: 0 }); text(c, l, 400, y + 54, `900 50px ${DISP}`, '#ffffff', { align: 'left', blur: 0 }); c.restore(); });
      const a2 = U.clamp((e - 1.2) / 0.3); if (a2 > 0) { c.save(); c.globalAlpha = a2; rbox(c, 200, 1480, W - 400, 110, 55, '#ffffff'); text(c, 'COMMENT YOUR SCORE', W / 2, 1536, `900 48px ${DISP}`, '#7c3aed', { blur: 0 }); c.restore(); }
      const a3 = U.clamp((e - 1.6) / 0.3); if (a3 > 0 && (Z.part || 1) < 7) { c.save(); c.globalAlpha = a3; text(c, `FOLLOW FOR PART ${(Z.part || 1) + 1}`, W / 2, 1650, `800 38px ${SANS}`, 'rgba(255,255,255,0.9)', { blur: 0 }); c.restore(); }
    }
    c.restore();
  }
  g.Film = { render, init() {} };
})(window);
