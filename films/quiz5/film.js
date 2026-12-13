/* =========================================================================
   GUESS THE FLAG — departure board style — film.js : a dark airport board,
   the theme clattering in on split-flap tiles, each flag hoisted up a pole
   and waving, a 3-2-1 flap counter, the name flipping in letter by letter,
   a level ladder (easy / medium / hard / extreme), sixteen score slots, and a
   follow badge that arrives in the first seconds and stays.
   ========================================================================= */
(function (g) {
  'use strict';
  const { U, TL } = g, { flagCanvas, wavingFlag } = g.QuizFlags, W = TL.W, H = TL.H, Z = TL.Z, Q = Z.qs, PAIR = Z.mode === 'pair';
  const DISP = 'Montserrat, Inter, Arial, sans-serif', MONO = '"JetBrains Mono", Menlo, monospace';
  const CREAM = '#F4EBD3', AMBER = '#FFB627', RED = '#FE2C55';
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hash = (a, b, s) => { let x = (a * 374761393 + b * 668265263 + s * 2147483647) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  /* ---------------- the board behind everything ---------------- */
  const bg = mk(W, H);
  (function () {
    const c = bg.getContext('2d'), gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#17191f'); gr.addColorStop(1, '#0b0c0f');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const tw = 44, th = 62, gap = 6;
    for (let y = 8; y < H; y += th + gap) for (let x = 6; x < W; x += tw + gap) {
      c.fillStyle = 'rgba(255,255,255,0.028)'; c.beginPath(); c.roundRect(x, y, tw, th, 5); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x, y + th / 2 - 1, tw, 2);
      const r = hash(x, y, 7); if (r < 0.05) { c.fillStyle = 'rgba(244,235,211,0.06)'; c.font = `700 ${th * 0.7}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ABC[Math.floor(r * 720) % 26], x + tw / 2, y + th / 2 + 2); }
    }
    const glow = c.createRadialGradient(W / 2, -100, 50, W / 2, -100, 1100); glow.addColorStop(0, 'rgba(255,170,60,0.16)'); glow.addColorStop(1, 'rgba(255,170,60,0)');
    c.fillStyle = glow; c.fillRect(0, 0, W, H);
    const vg = c.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.45, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
  })();

  /* ---------------- text and boxes ---------------- */
  function text(c, s, x, y, font, fill, o = {}) {
    c.save(); c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (o.maxW) { const m = c.measureText(s).width; if (m > o.maxW) { const k = o.maxW / m; c.translate(x, y); c.scale(k, k); c.translate(-x, -y); } }
    if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeCol || '#000'; c.strokeText(s, x, y); }
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = o.blur == null ? 10 : o.blur; c.shadowOffsetY = o.blur === 0 ? 0 : 4; c.fillStyle = fill; c.fillText(s, x, y); c.restore();
  }
  const rbox = (c, x, y, w, h, r, fill, stroke, lw = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };

  /* ---------------- split-flap tiles ---------------- */
  // one half (top or bottom) of a tile showing ch
  function half(c, x, y, w, h, ch, col, top) {
    c.save(); c.beginPath(); c.rect(x - 2, top ? y - 2 : y + h / 2, w + 4, h / 2 + 2); c.clip();
    const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#30333b'); gr.addColorStop(0.5, '#24272d'); gr.addColorStop(0.5, '#1d1f24'); gr.addColorStop(1, '#141519');
    rbox(c, x, y, w, h, Math.min(8, w * 0.14), gr);
    if (ch && ch !== ' ') { c.font = `800 ${Math.round(h * 0.74)}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(ch, x + w / 2, y + h * 0.54); }
    c.restore();
  }
  // a tile flipping from a to b; p = 0..1 (1 = settled on b)
  function tile(c, x, y, w, h, a, b, p, col) {
    c.save(); c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 10; c.shadowOffsetY = 5; rbox(c, x, y, w, h, Math.min(8, w * 0.14), '#141519'); c.restore();
    const hy = y + h / 2;
    if (p >= 1) { half(c, x, y, w, h, b, col, true); half(c, x, y, w, h, b, col, false); }
    else {
      half(c, x, y, w, h, b, col, true); half(c, x, y, w, h, a, col, false);
      c.save(); c.translate(0, hy);
      if (p < 0.5) { c.scale(1, 1 - 2 * p); c.translate(0, -hy); half(c, x, y, w, h, a, col, true); c.fillStyle = `rgba(0,0,0,${p * 1.2})`; c.fillRect(x, y, w, h / 2); }
      else { c.scale(1, 2 * p - 1); c.translate(0, -hy); half(c, x, y, w, h, b, col, false); c.fillStyle = `rgba(255,255,255,${(1 - p) * 0.25})`; c.fillRect(x, hy, w, h / 2); }
      c.restore();
    }
    c.fillStyle = 'rgba(0,0,0,0.7)'; c.fillRect(x, hy - 1.5, w, 3); c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(x, hy + 1.5, w, 1);
  }
  // a tile that runs through some random letters from `start` and lands on ch
  const FD = 0.065;
  function flapTo(c, x, y, w, h, ch, t, start, col, id, salt, from = ' ', fast = false) {
    const n = ch === ' ' ? 1 : fast ? 2 + Math.floor(hash(id, salt, 3) * 2) : 3 + Math.floor(hash(id, salt, 3) * 5);
    const seq = (i) => i <= 0 ? from : i >= n ? ch : ABC[Math.floor(hash(id, i, salt) * 26)];
    if (t < start) { tile(c, x, y, w, h, from, from, 1, col); return; }
    const k = (t - start) / FD, i = Math.floor(k);
    if (i >= n) tile(c, x, y, w, h, ch, ch, 1, col); else tile(c, x, y, w, h, seq(i), seq(i + 1), k - i, col);
  }
  // a row of tiles centred on cx; returns nothing
  function row(c, s, cx, cy, tw, th, t, start, col, salt, gap = 5, fast = false) {
    const n = s.length, x0 = cx - (n * tw + (n - 1) * gap) / 2;
    for (let j = 0; j < n; j++) flapTo(c, x0 + j * (tw + gap), cy - th / 2, tw, th, s[j], t, start + j * (fast ? 0.02 : 0.035), col, j, salt, ' ', fast);
  }
  // split a name into at most two rows at the space nearest the middle
  function lines(s, max) {
    if (s.length <= max) return [s];
    let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - s.length / 2) < Math.abs(best - s.length / 2))) best = i;
    return best < 0 ? [s] : [s.slice(0, best), s.slice(best + 1)];
  }
  function nameBlock(c, s, cx, cy, maxW, tmax, t, start, salt, maxPer) {
    const L = lines(s, maxPer), len = Math.max(...L.map((l) => l.length)), tw = Math.min(tmax, (maxW - (len - 1) * 5) / len), th = tw * 1.38;
    L.forEach((l, i) => row(c, l, cx, cy + (i - (L.length - 1) / 2) * (th + 10), tw, th, t, start + i * 0.12, CREAM, salt + i * 17));
    return (th + 10) * L.length;
  }

  /* ---------------- the header, the theme, the ladder ---------------- */
  function header(c, t) {
    text(c, `FLAG QUIZ · PART ${Z.part}`, 70, 192, `900 32px ${DISP}`, AMBER, { align: 'left', blur: 6 });
    const n = Z.theme.length, tw = Math.min(64, (940 - (n - 1) * 5) / n), th = tw * 1.36;
    row(c, Z.theme, W / 2, 292, tw, th, t, 0.05, CREAM, 101);
  }
  const lvlNow = (t, qa) => { if (t >= Z.outro) return -1; if (t < Z.hook.end) return t >= Z.hook.l2[0] ? 3 : -1; for (const b of Z.banners) if (t >= b.t && t < b.t + 0.75) return b.lvl; return qa ? qa.q.lvl : 0; };
  function ladder(c, t, cur) {
    const pw = 212, ph = 54, gap = 12, x0 = W / 2 - (4 * pw + 3 * gap) / 2, y = 380;
    TL.LEVELS.forEach(([name, col], i) => {
      const on = i === cur, x = x0 + i * (pw + gap);
      let k = 1; if (on) { let since = 9; if (t < Z.hook.end) since = t - Z.hook.l2[0]; else for (const b of Z.banners) if (b.lvl === i && t >= b.t) since = t - b.t; k = 1 + 0.12 * U.clamp(1 - since / 0.4); }
      c.save(); c.translate(x + pw / 2, y + ph / 2); c.scale(k, k);
      if (on) { c.shadowColor = rgba(col, 0.7); c.shadowBlur = 24; rbox(c, -pw / 2, -ph / 2, pw, ph, 12, rgba(col, 1)); c.shadowColor = 'transparent'; }
      else rbox(c, -pw / 2, -ph / 2, pw, ph, 12, 'rgba(20,22,27,0.85)', rgba(col, 0.45), 2.5);
      text(c, name, 0, 2, `900 27px ${DISP}`, on ? '#111' : rgba(col, 0.75), { blur: 0 }); c.restore();
    });
  }

  /* ---------------- the pole and the flag ---------------- */
  function pole(c, x, top, bottom) {
    const gr = c.createLinearGradient(x - 8, 0, x + 8, 0); gr.addColorStop(0, '#6d7179'); gr.addColorStop(0.45, '#e6e8ec'); gr.addColorStop(1, '#5a5e66');
    c.save(); c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 16; c.shadowOffsetX = 6; c.fillStyle = gr; c.fillRect(x - 7, top, 14, bottom - top); c.restore();
    const bg2 = c.createRadialGradient(x - 5, top - 18, 2, x, top - 12, 16); bg2.addColorStop(0, '#fff3c4'); bg2.addColorStop(0.5, '#e7b43a'); bg2.addColorStop(1, '#8a5d10');
    c.fillStyle = bg2; c.beginPath(); c.arc(x, top - 12, 15, 0, Math.PI * 2); c.fill();
    rbox(c, x - 34, bottom - 4, 68, 16, 5, '#3a3d44');
  }
  // the flag on its pole at px, hoisted at h0 (time it starts rising); maxW/maxH bound its size
  function flagOnPole(c, key, px, topY, maxW, maxH, t, h0, o = {}) {
    const F = flagCanvas(key), r = F.height / F.width, dw = Math.min(maxW, maxH / r), fh = dw * r;
    const u = U.clamp((t - h0) / 0.42), up = 1 - U.easeOut(u);
    const cy = topY + fh / 2 + up * 320;
    wavingFlag(c, key, px + 8 + dw / 2, cy, dw, t + px * 0.002, { shine: o.shine, alpha: U.clamp(u * 2.5) });
    return { dw, fh };
  }

  /* ---------------- the 3-2-1 flap counter ---------------- */
  function counter(c, q, t, cx, cy) {
    const a = U.clamp((t - q.c0 + 0.1) / 0.15) * (1 - U.clamp((t - q.rev) / 0.12)); if (a <= 0) return;
    const j = Math.min(2, Math.floor((t - q.c0) / q.step)), prev = j <= 0 ? ' ' : String(4 - j), now = t < q.c0 ? ' ' : String(3 - j), p = U.clamp((t - q.c0 - Math.max(0, j) * q.step) / 0.14);
    const col = j >= 2 ? '#ff6450' : j === 1 ? '#ffd23f' : CREAM;
    c.save(); c.globalAlpha = a; tile(c, cx - 62, cy - 82, 124, 164, prev, now, p, col);
    text(c, 'THINK', cx, cy + 112, `900 26px ${DISP}`, 'rgba(244,235,211,0.7)', { blur: 0 }); c.restore();
  }

  /* ---------------- the sixteen score slots ---------------- */
  const SW = 98, SH = 58, SG = 8, SX = W / 2 - (8 * SW + 7 * SG) / 2, SY = [1270, 1334];
  const slotOf = (i) => [SX + (i % 8) * (SW + SG), SY[Math.floor(i / 8)]];
  const fillAt = Q.map((q) => q.rev + 0.55);
  function slots(c, t, curQ) {
    for (let i = 0; i < 16; i++) {
      const [x, y] = slotOf(i); let qi = 0; while (qi < Q.length - 1 && Q[qi + 1].n0 <= i) qi++;
      const q = Q[qi], col = TL.LEVELS[q.lvl][1], f = (t - fillAt[qi]);
      rbox(c, x, y, SW, SH, 9, 'rgba(18,20,25,0.92)', rgba(col, 0.35), 2);
      if (f >= 0) {
        const F = flagCanvas(q.flags[i - q.n0]), s = Math.min((SW - 14) / F.width, (SH - 14) / F.height), k = U.backOut(U.clamp(f / 0.3));
        c.save(); c.translate(x + SW / 2, y + SH / 2); c.scale(k, k); c.drawImage(F, -F.width * s / 2, -F.height * s / 2, F.width * s, F.height * s); c.restore();
        rbox(c, x, y, SW, SH, 9, null, rgba(col, 0.95), 3);
      } else text(c, String(i + 1).padStart(2, '0'), x + SW / 2, y + SH / 2 + 2, `800 26px ${MONO}`, rgba(col, 0.55), { blur: 0 });
      if (curQ === qi && t < fillAt[qi]) rbox(c, x - 3, y - 3, SW + 6, SH + 6, 11, null, `rgba(255,182,39,${0.5 + 0.5 * Math.sin(t * 9)})`, 3);
    }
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
    return pw;
  }
  function badge(c, t) {
    const hk = Z.hook; if (t < hk.badge) return;
    c.save(); c.font = `900 26px ${DISP}`; const pw = c.measureText(BADGE).width + 78; c.restore();
    const bx = 1012 - pw / 2, by = 192, cta0 = hk.cta[0], cta1 = hk.cta[0] + hk.cta[1];
    if (t >= cta0 - 0.05 && t < cta1 + 0.35) {                                        // the big ask in the middle, then it docks in the corner
      const inK = U.backOut(U.clamp((t - cta0 + 0.05) / 0.3)), fly = U.easeInOut(U.clamp((t - cta1) / 0.35));
      const x = 540 + (bx - 540) * fly, y = 760 + (by - 760) * fly, k = (inK * (1 - fly) + (0.56 * fly)) * (1 + 0.04 * Math.sin(t * 10) * (1 - fly));
      badgeShape(c, x, y, k, true); return;
    }
    let k = U.backOut(U.clamp((t - hk.badge) / 0.3)); const ph = (t - cta1) % 9; if (t > cta1 && ph < 0.5) k *= 1 + 0.12 * Math.sin(ph / 0.5 * Math.PI);
    badgeShape(c, bx, by, k, false);
  }

  /* ---------------- captions (questions and the hook; answers are on the tiles) ---------------- */
  function caption(c, t) {
    let cur = null; for (const x of Z.caps) { if (x[0] <= t) cur = x; else break; }
    if (!cur || !cur[1] || cur[2] === 'ans') return;
    const k = 1 + 0.18 * (1 - U.easeOut(U.clamp((t - cur[0]) / 0.14))), s = cur[1].toUpperCase();
    c.save(); c.font = `900 54px ${DISP}`; const words = s.split(' '), L = ['']; for (const w of words) { const tr = L[L.length - 1] ? L[L.length - 1] + ' ' + w : w; if (c.measureText(tr).width > 900 && L[L.length - 1]) L.push(w); else L[L.length - 1] = tr; }
    c.translate(W / 2, 1478); c.scale(k, k);
    L.forEach((l, i) => text(c, l, 0, (i - (L.length - 1) / 2) * 62, `900 54px ${DISP}`, '#ffffff', { stroke: 14, strokeCol: '#000', blur: 12, maxW: 960 })); c.restore();
  }

  /* ---------------- the level board between rounds ---------------- */
  function banner(c, b, t) {
    const e = t - b.t, a = U.clamp(e / 0.12) * (1 - U.clamp((e - 0.62) / 0.13)); if (a <= 0) return;
    const [name, col] = TL.LEVELS[b.lvl];
    c.save(); c.globalAlpha = a; rbox(c, 40, 600, W - 80, 300, 26, 'rgba(12,13,16,0.94)', rgba(col, 0.9), 4);
    text(c, 'NEXT LEVEL', W / 2, 660, `900 34px ${DISP}`, CREAM, { blur: 0 });
    const tw = Math.min(104, 880 / name.length); row(c, name, W / 2, 790, tw, tw * 1.36, t, b.t - 0.04, `rgb(${col.join(',')})`, 300 + b.lvl, 5, true); c.restore();
  }

  /* ---------------- the end card ---------------- */
  function endCard(c, t) {
    const e = t - Z.outro; if (e < 0) return;
    const k = U.backOut(U.clamp(e / 0.35)); c.save(); c.globalAlpha = U.clamp(e / 0.2);
    rbox(c, 60, 470, W - 120, 740, 30, 'rgba(12,13,16,0.94)', 'rgba(255,182,39,0.85)', 4);
    row(c, 'YOUR SCORE', W / 2, 580, 70, 96, t, Z.outro + 0.05, CREAM, 401);
    row(c, '__/16', W / 2, 760, 118, 162, t, Z.outro + 0.3, AMBER, 402);
    c.save(); c.translate(W / 2, 935); c.scale(k, k); rbox(c, -230, -44, 460, 88, 44, '#22c55e'); text(c, 'COMMENT BELOW', 0, 2, `900 42px ${DISP}`, '#fff', { blur: 0 }); c.restore();
    const a2 = U.clamp((e - 0.9) / 0.3); if (a2 > 0) { c.globalAlpha = a2; text(c, Z.part < 7 ? `PART ${Z.part + 1} DROPS TOMORROW` : 'NEW QUIZZES EVERY DAY', W / 2, 1080, `900 40px ${DISP}`, AMBER, { blur: 6 });
      text(c, Z.part < 7 ? 'FOLLOW SO YOU DON\'T MISS IT' : 'FOLLOW FOR MORE', W / 2, 1140, `900 34px ${DISP}`, CREAM, { blur: 6 }); }
    c.restore();
  }

  /* ---------------- the frame ---------------- */
  const PX = 92, TOP = 505;
  function render(c, t) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0);
    const hk = Z.hook, qa = t >= hk.end ? TL.qAt(t) : null;
    header(c, t); ladder(c, t, lvlNow(t, qa));
    if (t < Z.outro) {
      // the stage
      if (t < hk.end) {                                                             // the hook: flags flash up the pole, then the "?"
        pole(c, PX, 470, 1010);
        if (t < hk.l2[0]) { const fl = hk.l1[1] / 4, j = Math.max(0, Math.min(3, Math.floor((t - hk.l1[0]) / fl))); flagOnPole(c, hk.flags[j], PX, TOP, 800, 430, t, hk.l1[0] + j * fl - 0.25); }
        else { flagOnPole(c, '_mystery', PX, TOP, 640, 430, t, hk.l2[0] - 0.12);
          const a = U.clamp((t - hk.l2[0] - 0.25) / 0.2); if (a > 0) { c.save(); c.globalAlpha = a; text(c, PAIR ? 'THE LAST PAIR' : 'FLAG #16', 540, 1085, `900 44px ${DISP}`, '#c084fc', { blur: 8 }); c.restore(); } }
      } else if (qa) {
        const { i, q } = qa, rev = t >= q.rev, shine = rev ? (t - q.rev) / 0.6 : 0, salt = 1000 + i * 31;
        if (t < q.t1 + 0.05 || i === Q.length - 1) {
          const cnt = PAIR ? `PAIR ${i + 1}/8` : `FLAG ${String(i + 1).padStart(2, '0')}/16`;
          text(c, cnt, 1010, 470, `900 30px ${DISP}`, 'rgba(244,235,211,0.8)', { align: 'right', blur: 0 });
          if (!PAIR) {
            pole(c, PX, 470, 1010); flagOnPole(c, q.flags[0], PX, TOP, 800, 430, t, q.t0, { shine });
            counter(c, q, t, W / 2, 1110);
            if (rev) { nameBlock(c, q.names[0], W / 2, 1100, 920, 78, t, q.rev, salt, 14); }
          } else {
            for (let s = 0; s < 2; s++) { const px = s ? 540 : 62; pole(c, px, 520, 960); flagOnPole(c, q.flags[s], px, 556, 400, 330, t, q.t0 + s * 0.12, { shine: shine - s * 0.15 }); }
            counter(c, q, t, W / 2, 1090);
            if (rev) for (let s = 0; s < 2; s++) nameBlock(c, q.names[s], s ? 748 : 270, 1060, 420, 50, t, q.rev + s * 0.15, salt + s * 7, 9);
          }
          const fa = U.clamp((t - q.rev - 0.45) / 0.25); if (fa > 0) { c.save(); c.globalAlpha = fa; text(c, q.fact, W / 2, 1228, `900 34px ${DISP}`, AMBER, { blur: 4, maxW: 940 }); c.restore(); }
        }
        for (const b of Z.banners) if (t >= b.t && t < b.t + 0.8) banner(c, b, t);
      }
    } else endCard(c, t);
    slots(c, t, qa && t < Z.outro ? qa.i : -1);
    badge(c, t); caption(c, t);
    c.restore();
  }
  g.Film = { render, init() {} };
})(window);
