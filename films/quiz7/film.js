/* =========================================================================
   GUESS THE FLAG — neon style — film.js : a neon sign on a dark brick
   wall. Each flag lights up in a lightbox framed by a neon tube in the
   colour of its level; a neon ring counts 3-2-1, then the answer flickers
   on letter by letter with a shower of sparks and the capital lights up
   beneath it. A level ladder of neon pills, a LEVEL UP sign, sixteen
   little lightboxes that fill as you go, and a neon follow sign that
   arrives in the first seconds and stays.
   ========================================================================= */
(function (g) {
  'use strict';
  const { U, TL } = g, { flagCanvas } = g.QuizFlags, W = TL.W, H = TL.H, Z = TL.Z, Q = Z.qs;
  const NEON = '"Tilt Neon", Inter, Arial, sans-serif', SCRIPT = 'Neonderthaw, cursive', DISP = 'Montserrat, Inter, Arial, sans-serif';
  const PINK = [255, 60, 172], CYAN = [40, 225, 255], RED = [255, 50, 85], WHITE = [255, 236, 214], AMBER = [255, 196, 70];
  const LV = TL.LEVELS.map((l) => l[1]);
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const tint = (c, k) => c.map((v) => v + (255 - v) * k);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const hash = (a, b, s) => { let x = (a * 374761393 + b * 668265263 + s * 2147483647) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  if (document.fonts) ['40px "Tilt Neon"', '40px Neonderthaw', '900 40px Montserrat'].forEach((f) => document.fonts.load(f).catch(() => {}));

  const FX = 540, FY = 720, FMW = 860, FMH = 440, PADB = 26;               // the lightbox
  const AY = 1112, FACTY = 1250;                                             // the answer line and the capital line

  /* ---------------- the brick wall ---------------- */
  const bg = mk(W, H);
  (function () {
    const c = bg.getContext('2d'); c.fillStyle = '#0d0a10'; c.fillRect(0, 0, W, H);
    const BW = 176, BH = 64, M = 8;
    for (let r = 0, y = -24; y < H; r++, y += BH) for (let k = 0, x = -((r % 2) * BW / 2) - 40; x < W; k++, x += BW) {
      const v = hash(r, k, 41), base = 30 + v * 18, col = [base * 1.08, base * 0.8, base * 1.0];
      const gr = c.createLinearGradient(0, y + M / 2, 0, y + BH - M / 2); gr.addColorStop(0, rgba(tint(col, 0.06), 1)); gr.addColorStop(1, rgba(col.map((q) => q * 0.72), 1));
      c.fillStyle = gr; c.beginPath(); c.roundRect(x + M / 2, y + M / 2, BW - M, BH - M, 5); c.fill();
    }
    const id = c.getImageData(0, 0, W, H), d = id.data;
    for (let p = 0, i = 0; i < d.length; p++, i += 4) { const n = (hash(p, 3, 9) - 0.5) * 12 + (hash(p >> 2, 5, 9) - 0.5) * 8; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    c.putImageData(id, 0, 0);
    c.globalCompositeOperation = 'lighter';                                    // the sign's light on the wall
    const sp = (x, y, r, col, a) => { const gg = c.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, rgba(col, a)); gg.addColorStop(1, rgba(col, 0)); c.fillStyle = gg; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    sp(390, 270, 520, PINK, 0.16); sp(760, 270, 420, CYAN, 0.12);
    c.globalCompositeOperation = 'source-over';
    const vg = c.createRadialGradient(W / 2, H * 0.42, H * 0.25, W / 2, H * 0.42, H * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.72)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
  })();

  /* ---------------- neon lettering, baked once per string or letter ---------------- */
  const cache = {};
  const fsOf = (font) => parseFloat(font.match(/(\d+(?:\.\d+)?)px/)[1]);
  // a lit neon string: wide glow, tight glow, a hot pale tube. glass: the unlit tube instead
  function neon(s, font, col, glass = false, ls = '0px') {
    const key = [s, font, col.join(), glass, ls].join('|'); if (cache[key]) return cache[key];
    const m = mk(8, 8).getContext('2d'); m.font = font; m.letterSpacing = ls;
    const fs = fsOf(font), tw = m.measureText(s).width, blur = fs * 0.42, pad = Math.round(blur * 1.5 + 12);
    const cv = mk(tw + 2 * pad, fs * 1.5 + 2 * pad), c = cv.getContext('2d'); c.font = font; c.letterSpacing = ls; c.textAlign = 'center'; c.textBaseline = 'middle';
    const x = cv.width / 2, y = cv.height / 2;
    if (glass) { c.fillStyle = 'rgba(235,225,255,0.10)'; c.fillText(s, x, y); }
    else {
      c.fillStyle = rgba(col, 1); c.shadowColor = rgba(col, 1);
      c.shadowBlur = blur; c.fillText(s, x, y); c.fillText(s, x, y);
      c.shadowBlur = fs * 0.12; c.fillStyle = rgba(tint(col, 0.45), 1); c.fillText(s, x, y);
      c.shadowBlur = 0; c.fillStyle = rgba(tint(col, 0.75), 0.9); c.fillText(s, x, y);
    }
    const N = { cv, w: cv.width, h: cv.height, tw };
    if (!document.fonts || document.fonts.check(font)) cache[key] = N; else document.fonts.load(font).catch(() => {});   // keep it only once the real font is in
    return N;
  }
  function put(c, N, x, y, a = 1, k = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha = Math.min(1, a); c.globalCompositeOperation = 'lighter';
    c.drawImage(N.cv, x - N.w * k / 2, y - N.h * k / 2, N.w * k, N.h * k); c.restore();
  }
  // how bright a tube is e seconds after it was switched on: it stutters, then holds
  function flick(e, seed, dur = 0.26) {
    if (e < 0) return 0; if (e >= dur) return 1;
    const p = e / dur, r = hash(Math.floor(e / 0.033), seed, 77);
    return r < 0.3 + 0.7 * p ? 0.55 + 0.45 * p : 0.07;
  }
  // a string drawn letter by letter; letter i switches on at t0 + i * gap. Returns nothing; scales to maxW
  function neonLine(c, s, cx, cy, font, col, t0, t, o = {}) {
    if (t < t0) return; const gap = o.gap == null ? 0.03 : o.gap, dur = o.dur || 0.18, seed = o.seed || 1, maxW = o.maxW || 960;
    const m = mk(8, 8).getContext('2d'); m.font = font; const tw = m.measureText(s).width, k = Math.min(1, maxW / tw);
    let x = cx - tw * k / 2;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i], cw = m.measureText(s.slice(0, i + 1)).width - m.measureText(s.slice(0, i)).width;
      if (ch !== ' ') put(c, neon(ch, font, col), x + cw * k / 2, cy, flick(t - t0 - i * gap, seed * 31 + i, dur), k);
      x += cw * k;
    }
  }
  // a neon tube along a rounded rectangle (or an arc), lit with brightness b
  function tubePath(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function tube(c, path, col, b, lw = 7) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    if (b < 0.999) { c.strokeStyle = 'rgba(235,225,255,0.12)'; c.lineWidth = lw; path(); c.stroke(); }
    if (b > 0) {
      c.globalAlpha = b; c.globalCompositeOperation = 'lighter';
      c.shadowColor = rgba(col, 1); c.shadowBlur = 34; c.strokeStyle = rgba(col, 0.85); c.lineWidth = lw + 5; path(); c.stroke();
      c.shadowBlur = 10; c.strokeStyle = rgba(tint(col, 0.5), 1); c.lineWidth = lw; path(); c.stroke();
      c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = lw * 0.32; path(); c.stroke();
    }
    c.restore();
  }
  function spill(c, x, y, r, col, a) {
    if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(x, y, 0, x, y, r);
    gg.addColorStop(0, rgba(col, a)); gg.addColorStop(1, rgba(col, 0)); c.fillStyle = gg; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
  }
  function lines(s, max) {
    if (s.length <= max) return [s];
    let best = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - s.length / 2) < Math.abs(best - s.length / 2))) best = i;
    return best < 0 ? [s] : [s.slice(0, best), s.slice(best + 1)];
  }
  function text(c, s, x, y, font, fill, o = {}) {
    c.save(); c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (o.ls) c.letterSpacing = o.ls;
    if (o.maxW) { const m = c.measureText(s).width; if (m > o.maxW) { const k = o.maxW / m; c.translate(x, y); c.scale(k, k); c.translate(-x, -y); } }
    if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeCol || '#000'; c.strokeText(s, x, y); }
    c.shadowColor = o.shadow || 'rgba(0,0,0,0.5)'; c.shadowBlur = o.blur == null ? 10 : o.blur; c.shadowOffsetY = o.blur === 0 ? 0 : 4; c.fillStyle = fill; c.fillText(s, x, y); c.restore();
  }

  /* ---------------- the main sign ---------------- */
  const hk = Z.hook;
  function sign(c, t) {
    const a = neon('Guess the', `118px ${SCRIPT}`, PINK), F = 'FLAG', ff = `132px ${NEON}`;
    const m = mk(8, 8).getContext('2d'); m.font = ff; const fw = m.measureText(F).width, gap = 24, total = a.tw + gap + fw, x0 = W / 2 - total / 2, y = 272;
    put(c, a, x0 + a.tw / 2, y + 8, 1); put(c, a, x0 + a.tw / 2, y + 8, 0.45 + 0.05 * Math.sin(t * 7.3));   // a thin script tube: lit twice
    // one letter of FLAG is an old tube: now and then it stutters
    let x = x0 + a.tw + gap; const ph = t % 7.7, bad = ph > 5.2 && ph < 5.55 ? (hash(Math.floor(t * 30), 3, 5) < 0.45 ? 0.08 : 1) : 1;
    for (let i = 0; i < 4; i++) {
      const cw = m.measureText(F.slice(0, i + 1)).width - m.measureText(F.slice(0, i)).width, b = i === 2 ? bad : 1;
      if (b < 1) put(c, neon(F[i], ff, CYAN, true), x + cw / 2, y, 1);
      put(c, neon(F[i], ff, CYAN), x + cw / 2, y, b); x += cw;
    }
    put(c, neon(`PART ${Z.part}`, `44px ${NEON}`, CYAN, false, '4px'), 140, 172, 1);
  }

  /* ---------------- the level ladder ---------------- */
  const lvlNow = (t, qa) => { if (t >= Z.outro) return -1; if (t < hk.end) return t >= hk.l2[0] ? 3 : -1; for (const b of Z.banners) if (t >= b.t && t < b.t + 0.8) return b.lvl; return qa ? qa.q.lvl : 0; };
  const became = (i, t) => t < hk.end ? hk.l2[0] : i === 0 ? hk.end : (Z.banners.find((bn) => bn.lvl === i) || { t: -9 }).t;
  function ladder(c, t, cur) {
    const pw = 214, ph = 56, gp = 14, x0 = W / 2 - (4 * pw + 3 * gp) / 2, y = 392;
    TL.LEVELS.forEach(([name, col], i) => {
      const x = x0 + i * (pw + gp), since = i === cur ? t - became(i, t) : -1, b = flick(since, 40 + i, 0.3), k = 1 + 0.1 * (since >= 0 ? U.clamp(1 - since / 0.4) : 0);
      c.save(); c.translate(x + pw / 2, y); c.scale(k, k);
      tube(c, () => tubePath(c, -pw / 2, -ph / 2, pw, ph, ph / 2), col, b, 5);
      if (b < 1) put(c, neon(name, `32px ${NEON}`, col, true, '2px'), 0, 1, 1);
      put(c, neon(name, `32px ${NEON}`, col, false, '2px'), 0, 1, b);
      c.restore();
    });
  }

  /* ---------------- what is in the lightbox ---------------- */
  const fl = hk.l1[1] / 4, HOOKS = [-1, hk.l1[0] + fl - 0.05, hk.l1[0] + 2 * fl - 0.05, hk.l1[0] + 3 * fl - 0.05], MYS = hk.l2[0] - 0.12;
  function content(t, qa) {
    if (t < MYS) { let j = 0; for (let k = 0; k < 4; k++) if (t >= HOOKS[k]) j = k; return { kind: 'flag', key: hk.flags[j], col: PINK, start: HOOKS[j], label: '?? / 16', seed: j }; }
    if (t < hk.end) return { kind: 'flag', key: '_mystery', col: LV[3], start: MYS, label: '16 / 16', seed: 9 };
    if (t >= Z.outro) return { kind: 'end', col: PINK, start: Z.outro, seed: 11 };
    for (const b of Z.banners) if (t >= b.t && t < b.t + 0.8) return { kind: 'banner', key: Q[qa.i].flags[0], lvl: b.lvl, col: LV[b.lvl], start: b.t, seed: 20 + b.lvl };
    return { kind: 'flag', key: qa.q.flags[0], col: LV[qa.q.lvl], start: qa.q.t0, label: `${String(qa.i + 1).padStart(2, '0')} / 16`, seed: 100 + qa.i, q: qa.q };
  }
  function boxOf(key) {
    if (!key) return [FMW, FMH];
    const F = flagCanvas(key), r = F.height / F.width, dw = Math.min(FMW, FMH / r); return [dw, dw * r];
  }
  function lightbox(c, t, ct) {
    const e = t - ct.start, b = ct.kind === 'banner' ? 1 : flick(e, ct.seed, 0.24);
    const [dw, fh] = ct.kind === 'end' ? [FMW, FMH] : boxOf(ct.key), x = FX - dw / 2, y = FY - fh / 2;
    // the light on the wall, and a flash when the answer comes
    let flash = 0; if (ct.q) flash = U.clamp(1 - (t - ct.q.rev) / 0.5) * (t >= ct.q.rev ? 1 : 0);
    if (ct.kind === 'banner') flash = U.clamp(1 - (t - ct.start) / 0.6);
    spill(c, FX, FY, 760, ct.col, 0.2 * b + 0.25 * flash);
    // the box
    c.save(); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 40; c.shadowOffsetY = 14;
    c.fillStyle = '#07060a'; c.beginPath(); c.roundRect(x - PADB, y - PADB, dw + 2 * PADB, fh + 2 * PADB, 22); c.fill(); c.restore();
    if (ct.kind === 'flag' || ct.kind === 'banner') {
      const F = flagCanvas(ct.key); c.save(); c.globalAlpha = ct.kind === 'banner' ? 0.12 : b; c.drawImage(F, x, y, dw, fh); c.restore();
      if (b > 0 && ct.kind === 'flag') {                                        // backlit glass: a soft hot spot and a glare
        c.save(); c.beginPath(); c.rect(x, y, dw, fh); c.clip(); c.globalCompositeOperation = 'lighter';
        const hg = c.createRadialGradient(FX, FY, 0, FX, FY, Math.max(dw, fh) * 0.7); hg.addColorStop(0, `rgba(255,255,255,${0.07 * b})`); hg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hg; c.fillRect(x, y, dw, fh);
        const gx = x + dw * 0.18, gg = c.createLinearGradient(gx, y, gx + 260, y + fh); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, `rgba(255,255,255,${0.07 * b})`); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.fillRect(x, y, dw, fh);
        if (ct.q && t >= ct.q.rev && t < ct.q.rev + 0.6) { const p = (t - ct.q.rev) / 0.6, sx = x - 220 + p * (dw + 440), s2 = c.createLinearGradient(sx - 120, y, sx + 120, y + fh * 0.3); s2.addColorStop(0, 'rgba(255,255,255,0)'); s2.addColorStop(0.5, 'rgba(255,255,255,0.45)'); s2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = s2; c.fillRect(x, y, dw, fh); }
        c.restore();
      }
    }
    // the neon frame
    const fb = ct.kind === 'banner' ? flick(t - ct.start, ct.seed, 0.2) : b;
    tube(c, () => tubePath(c, x - 14, y - 14, dw + 28, fh + 28, 16), ct.col, Math.min(1, fb * (1 + 0.5 * flash)), 7);
    // the counter plate on the top edge
    if (ct.label) {
      c.save(); c.fillStyle = '#07060a'; c.beginPath(); c.roundRect(FX - 92, y - 14 - 26, 184, 52, 26); c.fill(); c.restore();
      put(c, neon(ct.label, `34px ${NEON}`, WHITE, false, '2px'), FX, y - 14, 0.9 * Math.max(0.3, b));
    }
    return { x, y, dw, fh };
  }

  /* ---------------- sparks when an answer lights ---------------- */
  function sparks(c, t, t0, seed, x, y) {
    const e = t - t0; if (e < 0 || e > 0.95) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let k = 0; k < 16; k++) {
      const vx = (hash(k, seed, 5) - 0.5) * 560, vy = -140 - hash(k, seed, 6) * 420, life = 0.45 + hash(k, seed, 7) * 0.5; if (e > life) continue;
      const a = 1 - e / life, P = (s) => [x + vx * s, y + vy * s + 800 * s * s], [px, py] = P(e), [qx, qy] = P(Math.max(0, e - 0.045));
      c.strokeStyle = `rgba(255,200,120,${a})`; c.lineWidth = 3.2; c.beginPath(); c.moveTo(qx, qy); c.lineTo(px, py); c.stroke();
      c.fillStyle = `rgba(255,255,235,${a})`; c.beginPath(); c.arc(px, py, 2.8, 0, 7); c.fill();
    }
    c.restore();
  }

  /* ---------------- the countdown ring ---------------- */
  const CDC = [CYAN, AMBER, RED];
  function countdown(c, q, t) {
    if (t < q.c0 || t >= q.rev) return;
    const j = Math.min(2, Math.floor((t - q.c0) / q.step)), e = t - q.c0 - j * q.step, left = 1 - U.clamp((t - q.c0) / (3 * q.step)), R = 92, col = CDC[j];
    spill(c, FX, AY, 300, col, 0.12);
    tube(c, () => { c.beginPath(); c.arc(FX, AY, R, 0, Math.PI * 2); }, col, 0, 6);    // the whole ring, unlit glass
    tube(c, () => { c.beginPath(); c.arc(FX, AY, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); }, col, 1, 6);
    put(c, neon(String(3 - j), `150px ${NEON}`, col), FX, AY + 4, flick(e, 60 + j, 0.12), 1 + 0.25 * (1 - U.easeOut(U.clamp(e / 0.18))));
  }

  /* ---------------- per question ---------------- */
  function answer(c, q, i, t, box) {
    if (t < q.rev) return;
    const col = LV[q.lvl], L = lines(q.names[0], 14), fs = L.length > 1 ? 100 : 124, font = `${fs}px ${NEON}`;
    L.forEach((l, k) => neonLine(c, l, FX, L.length > 1 ? AY - 58 + k * 100 : AY, font, col, q.rev + (k ? L[0].length * 0.022 : 0), t, { gap: 0.022, dur: 0.2, seed: i * 3 + k, maxW: 980 }));
    sparks(c, t, q.rev, i * 7 + 1, box.x - 14, box.y + box.fh + 14); sparks(c, t, q.rev + 0.04, i * 7 + 2, box.x + box.dw + 14, box.y + box.fh + 14);
    neonLine(c, q.fact, FX, FACTY, `46px ${NEON}`, CYAN, q.rev + Z.type[0], t, { gap: Z.type[1], dur: 0.08, seed: 500 + i, maxW: 960 });
  }
  function banner(c, ct, t, box) {
    const e = t - ct.start, col = ct.col;
    neonLine(c, 'LEVEL UP', FX, box.y + box.fh / 2 - 82, `84px ${NEON}`, tint(col, 0.35), ct.start, t, { gap: 0.02, dur: 0.16, seed: 70 + ct.lvl });
    neonLine(c, TL.LEVELS[ct.lvl][0], FX, box.y + box.fh / 2 + 52, `156px ${NEON}`, col, ct.start + 0.12, t, { gap: 0.03, dur: 0.18, seed: 80 + ct.lvl, maxW: box.dw - 40 });
    if (e < 0.5) sparks(c, t, ct.start, 900 + ct.lvl, FX, box.y - 14);
  }

  /* ---------------- the hook signs, the end signs ---------------- */
  function hookSigns(c, t) {
    if (t < MYS) {
      put(c, neon('16 FLAGS', `124px ${NEON}`, WHITE), FX, AY - 8, 1);
      put(c, neon('EASY TO EXTREME', `50px ${NEON}`, CYAN, false, '3px'), FX, AY + 100, 1);
    } else if (t < hk.cta[0] - 0.05) {
      const t0 = hk.l2[0] + 0.3;
      neonLine(c, 'FLAG #16', FX, AY - 8, `124px ${NEON}`, RED, t0, t, { gap: 0.03, seed: 7 });
      neonLine(c, 'ALMOST NOBODY GETS IT', FX, AY + 100, `48px ${NEON}`, tint(RED, 0.35), t0 + 0.2, t, { gap: 0.015, seed: 8, maxW: 900 });
    }
  }
  function endSigns(c, t, box) {
    const e = t - Z.outro;
    neonLine(c, 'YOUR SCORE', FX, box.y + 96, `70px ${NEON}`, WHITE, Z.outro + 0.1, t, { gap: 0.025, seed: 31 });
    neonLine(c, '__ / 16', FX, box.y + box.fh / 2 + 70, `176px ${NEON}`, PINK, Z.outro + 0.3, t, { gap: 0.04, seed: 32 });
    if (e >= 0.5) { spill(c, FX, AY, 420, LV[0], 0.14 * flick(e - 0.5, 33)); neonLine(c, 'COMMENT YOUR SCORE', FX, AY, `78px ${NEON}`, LV[0], Z.outro + 0.5, t, { gap: 0.015, seed: 33, maxW: 960 }); }
    if (e >= 0.95) neonLine(c, Z.part < 7 ? `FOLLOW FOR PART ${Z.part + 1}` : 'FOLLOW FOR MORE', FX, FACTY - 18, `62px ${NEON}`, RED, Z.outro + 0.95, t, { gap: 0.015, seed: 34, maxW: 960 });
  }

  /* ---------------- the sixteen little lightboxes ---------------- */
  const SW = 98, SH = 56, SG = 8, SX = W / 2 - (8 * SW + 7 * SG) / 2, SY = [1322, 1386];
  const slotOf = (i) => [SX + (i % 8) * (SW + SG), SY[Math.floor(i / 8)]];
  const fillAt = Q.map((q) => q.rev + 0.55);
  function slots(c, t, curQ) {
    for (let i = 0; i < 16; i++) {
      const [x, y] = slotOf(i), q = Q[i], col = LV[q.lvl], f = t - fillAt[i];
      c.fillStyle = '#07060a'; c.beginPath(); c.roundRect(x, y, SW, SH, 9); c.fill();
      if (f >= 0) {
        const F = flagCanvas(q.flags[0]), s = Math.min((SW - 14) / F.width, (SH - 14) / F.height), b = flick(f, 300 + i, 0.2);
        c.save(); c.globalAlpha = b; c.drawImage(F, x + SW / 2 - F.width * s / 2, y + SH / 2 - F.height * s / 2, F.width * s, F.height * s); c.restore();
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(col, 0.35 * b); c.lineWidth = 8; c.beginPath(); c.roundRect(x, y, SW, SH, 9); c.stroke();
        c.strokeStyle = rgba(tint(col, 0.4), 0.95 * b); c.lineWidth = 2.5; c.stroke(); c.restore();
      } else {
        c.strokeStyle = 'rgba(235,225,255,0.13)'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x, y, SW, SH, 9); c.stroke();
        put(c, neon(String(i + 1).padStart(2, '0'), `30px ${NEON}`, col, true), x + SW / 2, y + SH / 2 + 1, 1.6);
      }
      if (curQ === i && t < fillAt[i]) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(WHITE, 0.45 + 0.4 * Math.sin(t * 9)); c.lineWidth = 3; c.beginPath(); c.roundRect(x - 4, y - 4, SW + 8, SH + 8, 12); c.stroke(); c.restore(); }
    }
  }

  /* ---------------- the follow sign ---------------- */
  const BADGE = Z.part < 7 ? `+ FOLLOW FOR PART ${Z.part + 1}` : '+ FOLLOW FOR MORE';
  let badgeCv = null;
  function makeBadge() {
    const N = neon(BADGE, `50px ${NEON}`, tint(RED, 0.2), false, '2px'), pw = N.tw + 110, ph = 100, pad = 50;
    const cv = mk(pw + 2 * pad, ph + 2 * pad), c = cv.getContext('2d');
    c.fillStyle = 'rgba(20,4,10,0.85)'; c.beginPath(); c.roundRect(pad, pad, pw, ph, ph / 2); c.fill();
    tube(c, () => tubePath(c, pad, pad, pw, ph, ph / 2), RED, 1, 7);
    c.globalCompositeOperation = 'lighter'; c.drawImage(N.cv, cv.width / 2 - N.w / 2, cv.height / 2 - N.h / 2 + 2);
    return { cv, w: cv.width, h: cv.height, pw, ok: !document.fonts || document.fonts.check(`50px ${NEON}`) };
  }
  function badge(c, t) {
    if (t < hk.badge) return; if (!badgeCv || !badgeCv.ok) badgeCv = makeBadge();
    const B = badgeCv, small = 0.52, bx = 1040 - B.pw * small / 2, by = 172, cta0 = hk.cta[0], cta1 = hk.cta[0] + hk.cta[1];
    const draw = (x, y, k, a) => { c.save(); c.globalAlpha = a; c.drawImage(B.cv, x - B.w * k / 2, y - B.h * k / 2, B.w * k, B.h * k); c.restore(); };
    if (t >= cta0 - 0.05 && t < cta1 + 0.35) {
      const inK = U.backOut(U.clamp((t - cta0 + 0.05) / 0.3)), fly = U.easeInOut(U.clamp((t - cta1) / 0.35));
      const x = FX + (bx - FX) * fly, y = AY + 40 + (by - AY - 40) * fly, k = (inK * (1 - fly) + small * fly) * (1 + 0.04 * Math.sin(t * 10) * (1 - fly));
      if (fly < 1) spill(c, x, y, 420 * k, RED, 0.18 * (1 - fly));
      draw(x, y, k, flick(t - cta0 + 0.05, 51, 0.2)); return;
    }
    let k = small * U.backOut(U.clamp((t - hk.badge) / 0.3)); const ph = (t - cta1) % 9; if (t > cta1 && ph < 0.5) k *= 1 + 0.12 * Math.sin(ph / 0.5 * Math.PI);
    draw(bx, by, k, 1);
  }

  /* ---------------- captions (questions and the hook; answers light up in neon) ---------------- */
  function caption(c, t) {
    let cur = null; for (const x of Z.caps) { if (x[0] <= t) cur = x; else break; }
    if (!cur || !cur[1] || cur[2] === 'ans') return;
    const k = 1 + 0.18 * (1 - U.easeOut(U.clamp((t - cur[0]) / 0.14))), s = cur[1].toUpperCase();
    c.save(); c.font = `900 54px ${DISP}`; const words = s.split(' '), L = ['']; for (const w of words) { const tr = L[L.length - 1] ? L[L.length - 1] + ' ' + w : w; if (c.measureText(tr).width > 900 && L[L.length - 1]) L.push(w); else L[L.length - 1] = tr; }
    c.translate(W / 2, 1515); c.scale(k, k);
    L.forEach((l, i) => text(c, l, 0, (i - (L.length - 1) / 2) * 62, `900 54px ${DISP}`, '#ffffff', { stroke: 14, strokeCol: '#000', blur: 12, maxW: 960 })); c.restore();
  }

  // a small jolt when an answer or a level lights
  const IMP = [].concat(Q.map((q) => [q.rev, 6]), Z.banners.map((b) => [b.t, 9]), [[hk.l2[0] + 0.3, 6], [Z.outro + 0.5, 5]]).sort((a, b) => a[0] - b[0]);
  function shake(t) {
    let im = null; for (const x of IMP) { if (x[0] <= t) im = x; else break; } if (!im) return [0, 0];
    const e = t - im[0]; if (e > 0.18) return [0, 0]; const a = im[1] * (1 - e / 0.18); return [a * Math.sin(e * 95), a * 0.6 * Math.cos(e * 120)];
  }

  /* ---------------- the frame ---------------- */
  function render(c, t) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0);
    const qa = t >= hk.end ? TL.qAt(t) : null, ct = content(t, qa), [sx, sy] = shake(t);
    sign(c, t); ladder(c, t, lvlNow(t, qa));
    c.save(); c.translate(sx, sy);
    const box = lightbox(c, t, ct);
    if (ct.kind === 'banner') banner(c, ct, t, box);
    if (t < hk.end) hookSigns(c, t);
    else if (ct.kind === 'end') endSigns(c, t, box);
    else if (qa) { const q = qa.q, bn = ct.kind === 'banner'; if (!bn) { countdown(c, q, t); answer(c, q, qa.i, t, box); } }
    slots(c, t, qa && t < Z.outro ? qa.i : -1);
    c.restore();
    badge(c, t); caption(c, t);
    c.restore();
  }
  g.Film = { render, init() {} };
})(window);
