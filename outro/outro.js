/* Glitch name outro: the name flickers through ~50 typefaces with bloom, white
 * flashes, slice glitches, smears, a floor reflection and a datamosh finish.
 * OUTRO.render(ctx, f) draws frame f (30 fps) onto a 1080x1920 canvas. Pure function of f.
 */
(function (root) {
  'use strict';
  const W = 1080, H = 1920, FPS = 30, CY = 930;
  const QS = new URLSearchParams(location.search);
  const NAME = QS.get('name') || 'guii1ltyy';
  const DOTS = QS.get('dots') === '1';      // the version with flashing dots all over the screen
  const variants = { l: NAME.toLowerCase(), u: NAME.toUpperCase(), t: NAME.charAt(0).toUpperCase() + NAME.slice(1).toLowerCase() };

  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  // ------------------------------------------------------------------ shot list
  // [from, to, spec]   (frames, inclusive). Specs inherit nothing; every field is optional.
  //   font, k (case l/u/t), w (width as a fraction of 1080), a (text alpha), bloom, slice (glitch),
  //   smear, sy/sx (squash/stretch), skew, outline, reveal (0..1 from the left), flash ('full'|'bottom'|'oval'|'dim'),
  //   fa (flash alpha), floor (light line + reflection), scan (line through the text), debris, mosh, blob, dy
  const S = [
    [0, 2, { font: 'Michroma', k: 'u', w: 0.30, sy: 0.07, sx: 1.4, bloom: 1.4, dash: true }],
    [3, 4, { font: 'Major Mono Display', k: 'l', w: 0.30, bloom: 0.5, outline: true }],
    [5, 5, { font: 'Space Mono', k: 'u', w: 0.32, bloom: 0.6, slice: 0.2 }],
    [6, 7, { font: 'Michroma', k: 'u', w: 0.46, bloom: 0.7, slice: 0.3 }],
    [8, 8, { font: 'Righteous', k: 'u', w: 0.46, flash: 'full', fa: 1, a: 0.0 }],
    [9, 10, { font: 'Righteous', k: 'u', w: 0.46, flash: 'full', fa: 0.93, a: 0.35, ink: true }],
    [11, 12, { font: 'Rubik Glitch', k: 'u', w: 0.46, bloom: 0.9, slice: 0.6, streak: true }],
    [13, 15, { font: 'Libre Barcode 39', k: 'u', w: 0.26, bloom: 0.8, sx: 0.8, a: 0.8 }],
    [16, 22, { a: 0, lines: true }],
    [23, 23, { font: 'Wallpoet', k: 'u', w: 0.44, a: 0.25, slice: 0.8, reveal: 0.8 }],
    [24, 25, { font: 'Bungee Outline', k: 'u', w: 0.46, bloom: 0.6, slice: 0.35 }],
    [26, 26, { font: 'Comfortaa', k: 't', w: 0.46, bloom: 0.5 }],
    [27, 28, { font: 'Archivo Black', k: 'u', w: 0.5, flash: 'bottom', fa: 1 }],
    [29, 31, { font: 'Black Ops One', k: 'u', w: 0.5, bloom: 1.6, blob: 0.9, debris: 1 }],
    [32, 32, { font: 'Archivo Black', k: 'u', w: 0.46, bloom: 0.4, a: 0.45 }],
    [33, 37, { font: 'Bowlby One SC', k: 'u', w: 0.48, bloom: 1.5, blob: 0.7, debris: 0.8, slice: 0.3 }],
    [38, 40, { font: 'Six Caps', k: 'u', w: 0.30, bloom: 0.6, slice: 0.5, debris: 0.4 }],
    [41, 42, { font: 'Permanent Marker', k: 'u', w: 0.46, bloom: 0.9, smear: 0.8, debris: 1, skew: -0.2 }],
    [43, 43, { font: 'Righteous', k: 't', w: 0.42, bloom: 0.8 }],
    [44, 45, { font: 'Anton', k: 'u', w: 0.46, bloom: 1.6, blob: 1 }],
    [46, 47, { font: 'Bebas Neue', k: 'u', w: 0.30, bloom: 0.7, slice: 0.3 }],
    [48, 48, { font: 'Josefin Sans', k: 't', w: 0.5, bloom: 0.9, smear: 0.3 }],
    [49, 50, { font: 'Josefin Sans', k: 't', w: 0.5, bloom: 0.5, reveal: 0.86 }],
    [51, 51, { font: 'Anton', k: 'u', w: 0.46, bloom: 1.7, blob: 1, debris: 0.5 }],
    [52, 52, { font: 'Bungee', k: 'u', w: 0.46, a: 0.18 }],
    [53, 55, { font: 'Boldonse', k: 't', w: 0.5, bloom: 1.0, reveal: 0.9 }],
    [56, 57, { flash: 'full', fa: 1, a: 0 }],
    [58, 58, { font: 'Bebas Neue', k: 'u', w: 0.42, bloom: 0.9 }],
    [59, 60, { font: 'Unbounded', k: 'u', w: 0.46, bloom: 1.2, smear: 0.3 }],
    [61, 61, { font: 'Unbounded', k: 'u', w: 0.5, bloom: 1.7, blob: 1 }],
    [62, 62, { font: 'Wallpoet', k: 'u', w: 0.5, bloom: 0.9, slice: 0.5, floor: 0.4 }],
    [63, 65, { font: 'Archivo Black', k: 'u', w: 0.42, sy: 0.12, sx: 1.2, bloom: 1.3, floor: 0.8, smear: 0.6 }],
    [66, 66, { flash: 'full', fa: 1, a: 0 }],
    [67, 67, { font: 'Tilt Warp', k: 'u', w: 0.66, bloom: 0.8, skew: -0.12, floor: 0.4 }],
    [68, 68, { font: 'Tilt Warp', k: 'u', w: 0.68, bloom: 1.2, skew: -0.12, floor: 1, smear: 0.3 }],
    [69, 70, { font: 'Tilt Warp', k: 'u', w: 0.66, a: 0.12, skew: -0.12 }],
    [71, 72, { font: 'Lacquer', k: 'u', w: 0.64, bloom: 1.3, smear: 0.9, floor: 0.8, streak: true }],
    [73, 75, { font: 'Lacquer', k: 't', w: 0.22, bloom: 1.0, floor: 1, dy: 60 }],
    [76, 77, { font: 'Zen Dots', k: 'u', w: 0.74, bloom: 1.2, floor: 0.6 }],
    [78, 78, { font: 'Audiowide', k: 'u', w: 0.74, bloom: 1.0, slice: 0.4, floor: 0.6 }],
    [79, 80, { font: 'Faster One', k: 'u', w: 0.76, bloom: 1.5, floor: 1, smear: 0.4 }],
    [81, 82, { font: 'Faster One', k: 'u', w: 0.76, bloom: 1.9, blob: 0.8, floor: 1 }],
    [83, 84, { font: 'Rampart One', k: 'u', w: 0.76, bloom: 1.0, floor: 0.6 }],
    [85, 85, { font: 'Bungee Shade', k: 'u', w: 0.76, bloom: 1.1, floor: 0.6 }],
    [86, 86, { font: 'Pirata One', k: 't', w: 0.74, bloom: 1.3, floor: 0.6 }],
    [87, 87, { font: 'Pirata One', k: 't', w: 0.78, bloom: 1.9, blob: 0.7 }],
    [88, 89, { font: 'UnifrakturMaguntia', k: 't', w: 0.86, bloom: 1.0, scan: true, slice: 0.25 }],
    [90, 90, { font: 'Grenze Gotisch', k: 'u', w: 0.86, bloom: 1.0, scan: true }],
    [91, 91, { font: 'Fruktur', k: 't', w: 0.86, bloom: 1.4, scan: true, slice: 0.3 }],
    [92, 92, { font: 'Cinzel Decorative', k: 't', w: 0.88, bloom: 1.8, smear: 0.4, blob: 0.4 }],
    [93, 93, { font: 'Creepster', k: 'u', w: 0.8, bloom: 1.9, blob: 1, smear: 0.6 }],
    [94, 95, { font: 'Metal Mania', k: 'u', w: 0.78, bloom: 1.2, streak: true, skew: -0.15 }],
    [96, 97, { font: 'Nosifer', k: 'u', w: 0.8, bloom: 1.4, floor: 0.6, slice: 0.2 }],
    [98, 99, { font: 'Bangers', k: 'u', w: 0.74, bloom: 1.3, floor: 0.8, skew: -0.2 }],
    [100, 100, { font: 'Rock Salt', k: 'u', w: 0.78, bloom: 1.2, floor: 0.6, skew: -0.1 }],
    [101, 102, { font: 'Londrina Sketch', k: 'l', w: 0.7, bloom: 1.1, floor: 1 }],
    [103, 105, { font: 'New Rocker', k: 'u', w: 0.76, bloom: 1.2, slice: 0.3, floor: 0.6 }],
    [106, 106, { font: 'Sedgwick Ave Display', k: 'l', w: 0.72, bloom: 1.3, floor: 0.8 }],
    [107, 107, { font: 'Sedgwick Ave Display', k: 'l', w: 0.76, bloom: 1.8, smear: 0.6, floor: 0.6 }],
    [108, 110, { font: 'Rubik Wet Paint', k: 'u', w: 0.76, bloom: 1.2, streak: true, slice: 0.3 }],
    [111, 111, { font: 'Rubik Burned', k: 'u', w: 0.72, a: 0.55, bloom: 0.6, slice: 0.4 }],
    [112, 115, { font: 'Rubik Distressed', k: 'u', w: 0.76, bloom: 2.0, blob: 1, debris: 1, mosh: 0.8 }],
    [116, 117, { font: 'Rubik Distressed', k: 'u', w: 0.72, bloom: 1.7, blob: 0.8, mosh: 1, slice: 0.6 }],
    [118, 119, { font: 'Black Ops One', k: 'u', w: 0.6, bloom: 1.0, mosh: 1, slice: 0.8 }],
    [120, 125, { font: 'Syne Mono', k: 'u', w: 0.52, bloom: 0.8, mosh: 0.8, slice: 0.5, a: 0.9 }],
    [126, 127, { flash: 'full', fa: 1, a: 0 }],
    [128, 130, { flash: 'oval', fa: 1, a: 0 }],
    [131, 131, { flash: 'dim', fa: 0.6, a: 0 }],
    [132, 147, { a: 0, dust: true }],
  ];
  const DUR = 148;
  const spec = (f) => { for (const [a, b, s] of S) if (f >= a && f <= b) return { ...s, f0: a, f1: b }; return { a: 0 }; };

  // ------------------------------------------------------------------ flashing dots (dots version)
  // Little white specks that pop up all over the frame for 1-3 frames each: a few on every frame,
  // bursts right after each white flash and on the blow-outs, and a slow dusting at the very end.
  const DOT_LIST = (() => {
    const out = [], r = rng(4242);
    for (let f = 0; f < DUR; f++) {
      const s = spec(f), prev = spec(f - 1);
      let n;
      if (s.flash === 'full' || s.flash === 'bottom') n = 0;
      else if (prev.flash && !s.flash) n = 26;                       // right after a flash
      else if (s.dust) n = f % 2 ? 0 : (f < 140 ? 2 : 1);
      else if (s.flash === 'oval' || s.flash === 'dim') n = 6;
      else if (s.blob || s.mosh || s.debris) n = 9;
      else if (s.lines || s.a === 0) n = 3;
      else n = 5;
      for (let i = 0; i < n; i++) {
        const u = r();
        out.push({
          f, life: u < 0.6 ? 1 : u < 0.9 ? 2 : 3,
          x: 24 + r() * (W - 48), y: 70 + r() * (H - 140),
          rad: 2 + Math.pow(r(), 2.2) * 8, b: 0.6 + r() * 0.4,
          shape: (r() * 4) | 0, ang: r() * Math.PI, seed: (r() * 1e6) | 0,
        });
      }
    }
    return out;
  })();
  function drawDots(ctx, f) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const d of DOT_LIST) {
      const age = f - d.f;
      if (age < 0 || age >= d.life) continue;
      const a = d.b * (age === 0 ? 1 : age === 1 ? 0.6 : 0.3), R = d.rad;
      // tight glow, so it reads as a hot speck rather than a soft bokeh ball
      const g = ctx.createRadialGradient(d.x, d.y, R * 0.6, d.x, d.y, R * 2.6);
      g.addColorStop(0, `rgba(215,238,255,${0.5 * a})`); g.addColorStop(0.45, `rgba(190,220,255,${0.12 * a})`); g.addColorStop(1, 'rgba(160,200,255,0)');
      ctx.fillStyle = g; ctx.fillRect(d.x - R * 3, d.y - R * 3, R * 6, R * 6);
      // the speck: a little irregular blob
      ctx.fillStyle = `rgba(245,250,255,${a})`;
      ctx.translate(d.x, d.y); ctx.rotate(d.ang);
      ctx.beginPath();
      if (d.shape === 0) ctx.arc(0, 0, R, 0, 7);
      else if (d.shape === 1) ctx.ellipse(0, 0, R * 1.6, R * 0.7, 0, 0, 7);
      else if (d.shape === 2) { ctx.arc(0, 0, R, 0, 7); ctx.moveTo(R * 1.5 + R * 0.55, 0); ctx.arc(R * 1.5, 0, R * 0.55, 0, 7); }
      else { ctx.moveTo(-R, -R * 0.6); ctx.lineTo(R * 1.1, -R * 0.9); ctx.lineTo(R * 0.7, R * 0.8); ctx.lineTo(-R * 0.9, R * 0.5); ctx.closePath(); }
      ctx.fill();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    ctx.restore();
  }

  // ------------------------------------------------------------------ helpers
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const TB = mk(W, 1000), TB_Y = CY - 500;        // text band
  const tctx = TB.getContext('2d');
  const G1 = mk(W, 1000), g1 = G1.getContext('2d');
  const small = mk(W / 4, 250), sctx = small.getContext('2d');
  let grain = null;
  function grains() {
    if (grain) return grain;
    grain = [];
    for (let i = 0; i < 6; i++) {
      const c = mk(540, 960), x = c.getContext('2d'), id = x.createImageData(540, 960), r = rng(91 + i);
      for (let p = 0; p < id.data.length; p += 4) { const v = r() * 255; id.data[p] = id.data[p + 1] = id.data[p + 2] = v; id.data[p + 3] = 255; }
      x.putImageData(id, 0, 0); grain.push(c);
    }
    return grain;
  }

  // draw the name into the text band (white on transparent)
  function drawName(s, f, r) {
    tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.clearRect(0, 0, W, 1000);
    if (!s.font || s.a === 0) return false;
    const txt = variants[s.k || 'l'];
    tctx.font = `${fontWeight(s.font)} 200px "${s.font}"`;
    const m = tctx.measureText(txt);
    const tw = m.width || 1, A = m.actualBoundingBoxAscent || 140, D = m.actualBoundingBoxDescent || 20;
    let size = 200 * (W * (s.w || 0.5)) / tw;
    if ((A + D) * size / 200 > 480) size = 480 * 200 / (A + D);
    const asc = A * size / 200, desc = D * size / 200, sx = s.sx || 1, sy = s.sy || 1;
    tctx.font = `${fontWeight(s.font)} ${size}px "${s.font}"`;
    tctx.textAlign = 'center'; tctx.textBaseline = 'alphabetic';
    const jx = (r() - 0.5) * 10, jy = (r() - 0.5) * 8, cy = 500 + (s.dy || 0) + jy;
    tctx.translate(540 + jx, cy);
    tctx.transform(sx, 0, s.skew || 0, sy, 0, 0);
    if (s.outline) { tctx.lineWidth = Math.max(2, size * 0.035); tctx.strokeStyle = '#fff'; tctx.strokeText(txt, 0, (asc - desc) / 2); }
    else { tctx.fillStyle = '#fff'; tctx.fillText(txt, 0, (asc - desc) / 2); }
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    const half = tw * size / 200 * sx / 2;
    textBox = { x0: 540 + jx - half, x1: 540 + jx + half, y0: cy - (asc + desc) / 2 * sy, y1: cy + (asc + desc) / 2 * sy };
    // eroded edges: punch a few hairline gaps
    if (s.slice) {
      tctx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 6 * s.slice; i++) tctx.fillRect(0, textBox.y0 + r() * (textBox.y1 - textBox.y0), W, 1 + r() * 4);
      tctx.globalCompositeOperation = 'source-over';
    }
    if (s.reveal) tctx.clearRect(textBox.x0 + s.reveal * (textBox.x1 - textBox.x0), 0, W, 1000);
    return true;
  }
  let textBox = { x0: 300, x1: 780, y0: 400, y1: 560 };
  function fontWeight(name) { return /Orbitron|Cinzel|Unbounded|Smooch|Grenze|Space Mono/.test(name) ? 900 : /Josefin/.test(name) ? 100 : /Comfortaa/.test(name) ? 300 : 400; }

  // glitch: shift horizontal strips of the band
  function sliceGlitch(src, amt, r) {
    g1.clearRect(0, 0, W, 1000);
    let y = 0;
    while (y < 1000) {
      const h = 6 + r() * 60, dx = r() < 0.55 ? 0 : (r() - 0.5) * 2 * amt * 140;
      g1.drawImage(src, 0, y, W, h, dx, y, W, h);
      y += h;
    }
    const c = src.getContext('2d'); c.clearRect(0, 0, W, 1000); c.drawImage(G1, 0, 0);
  }
  // datamosh: stretch single pixel columns sideways, in bands
  function mosh(ctx, amt, r) {
    for (let i = 0; i < 9 * amt; i++) {
      const y = textBox.y0 - 40 + r() * (textBox.y1 - textBox.y0 + 80), h = 8 + r() * 70;
      const x = textBox.x0 + r() * (textBox.x1 - textBox.x0), right = r() < 0.5;
      ctx.globalAlpha = 0.5 + r() * 0.5;
      ctx.drawImage(TB, x, y, 2, h, right ? x : 0, y + TB_Y, right ? W - x : x, h);
    }
    ctx.globalAlpha = 1;
  }
  function blurDraw(ctx, src, px, alpha, dy) {
    if (alpha <= 0) return;
    // blur on a quarter-size copy (fast), then scale up
    sctx.clearRect(0, 0, small.width, small.height);
    sctx.filter = `blur(${px / 4}px)`; sctx.drawImage(src, 0, 0, small.width, small.height); sctx.filter = 'none';
    ctx.globalAlpha = Math.min(1, alpha);
    const reps = Math.ceil(alpha);
    for (let i = 0; i < reps; i++) { ctx.globalAlpha = Math.min(1, alpha - i); ctx.drawImage(small, 0, dy, W, 1000); }
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------------ frame
  function render(ctx, f) {
    const s = spec(f), r = rng(f + 17);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    // background
    const bg = ctx.createRadialGradient(540, CY, 50, 540, CY, 1200);
    bg.addColorStop(0, '#141a21'); bg.addColorStop(0.55, '#0a0d11'); bg.addColorStop(1, '#030405');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const has = drawName(s, f, r);
    if (has && s.slice) sliceGlitch(TB, s.slice, r);
    const a = s.a == null ? 1 : s.a;

    if (has && !s.ink) {
      ctx.globalCompositeOperation = 'lighter';
      // reflection on the floor
      if (s.floor) {
        ctx.save(); ctx.globalAlpha = 0.22 * s.floor * a; ctx.translate(0, 2 * (textBox.y1 + TB_Y) + 14); ctx.scale(1, -0.55);
        ctx.filter = 'blur(6px)'; ctx.drawImage(TB, 0, TB_Y); ctx.filter = 'none'; ctx.restore();
      }
      // bloom
      const b = (s.bloom || 0) * a;
      ctx.save(); ctx.filter = 'brightness(0.95) sepia(0.15) hue-rotate(170deg) saturate(1.6)';
      blurDraw(ctx, TB, 110, b * 0.55, TB_Y);
      blurDraw(ctx, TB, 40, b * 0.45, TB_Y);
      blurDraw(ctx, TB, 14, b * 0.28, TB_Y);
      ctx.restore();
      // smear (motion blur): repeated faint copies to the sides
      if (s.smear) {
        for (let i = 1; i <= 7; i++) {
          ctx.globalAlpha = 0.16 * s.smear * a * (1 - i / 8);
          ctx.drawImage(TB, i * 22 * s.smear, TB_Y); ctx.drawImage(TB, -i * 18 * s.smear, TB_Y);
        }
        ctx.globalAlpha = 1;
      }
      // the sharp text
      ctx.globalAlpha = a; ctx.drawImage(TB, 0, TB_Y); ctx.globalAlpha = 1;
      if (s.mosh) mosh(ctx, s.mosh, r);
      // blown-out blob over the word
      if (s.blob) {
        const cx = (textBox.x0 + textBox.x1) / 2 + (r() - 0.5) * 140, cy = (textBox.y0 + textBox.y1) / 2 + TB_Y;
        const rx = (textBox.x1 - textBox.x0) * (0.32 + r() * 0.2) * s.blob, ry = (textBox.y1 - textBox.y0) * 0.9 + 30;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(245,250,255,0.85)'); g.addColorStop(0.7, 'rgba(200,230,255,0.3)'); g.addColorStop(1, 'rgba(180,220,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // floor light line
    if (s.floor) {
      const y = textBox.y1 + TB_Y + 10, x0 = textBox.x0 - 40 - r() * 60, x1 = textBox.x1 + 40 + r() * 60;
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, 'rgba(200,230,255,0)'); g.addColorStop(0.2, `rgba(230,245,255,${0.7 * s.floor})`); g.addColorStop(0.8, `rgba(230,245,255,${0.7 * s.floor})`); g.addColorStop(1, 'rgba(200,230,255,0)');
      ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, 5);
      ctx.filter = 'blur(10px)'; ctx.fillRect(x0, y - 6, x1 - x0, 16); ctx.filter = 'none';
      ctx.globalCompositeOperation = 'source-over';
    }
    // a hard line through the word / a light streak from the left
    if (s.scan) {
      const y = (textBox.y0 + textBox.y1) / 2 + TB_Y + 40 + (r() - 0.5) * 30;
      ctx.fillStyle = 'rgba(240,250,255,0.95)'; ctx.fillRect(0, y, W, 4);
      ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(200,230,255,0.6)'; ctx.fillRect(0, y - 4, W, 12); ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
    }
    if (s.streak) {
      const y = (textBox.y0 + textBox.y1) / 2 + TB_Y + (r() - 0.5) * 50;
      const g = ctx.createLinearGradient(0, 0, textBox.x0 + 80, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.95)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, y - 3, textBox.x0 + 80, 6);
      ctx.filter = 'blur(8px)'; ctx.fillRect(0, y - 10, textBox.x0 + 80, 20); ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
    }
    // debris: little glitch blocks around the word
    if (s.debris) {
      ctx.fillStyle = 'rgba(235,245,255,0.85)';
      for (let i = 0; i < 40 * s.debris; i++) {
        const x = textBox.x0 - 120 + r() * (textBox.x1 - textBox.x0 + 240), y = textBox.y0 + TB_Y - 120 + r() * (textBox.y1 - textBox.y0 + 240);
        ctx.globalAlpha = 0.3 + r() * 0.7; ctx.fillRect(x, y, 2 + r() * 16, 2 + r() * 7);
      }
      ctx.globalAlpha = 1;
    }
    // early dashes / scan lines in the dark
    if (s.dash) { ctx.fillStyle = 'rgba(230,240,255,0.8)'; for (let i = 0; i < 3; i++) ctx.fillRect(250 + i * 34, CY + 210, 22, 5); }
    if (s.lines) {
      ctx.globalCompositeOperation = 'lighter';
      const n = 1 + (f % 3);
      for (let i = 0; i < n; i++) {
        const y = CY + 120 + r() * 160, x0 = 240 + r() * 200, w = 200 + r() * 400;
        ctx.fillStyle = `rgba(220,235,255,${0.35 + r() * 0.5})`; ctx.fillRect(x0, y, w, 3);
        ctx.filter = 'blur(5px)'; ctx.fillRect(x0, y - 4, w, 10); ctx.filter = 'none';
      }
      if (f >= 16 && f <= 17) { ctx.fillStyle = 'rgba(200,220,255,0.18)'; ctx.fillRect(538, CY - 200, 3, 400); }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (DOTS) drawDots(ctx, f);
    // flashes
    if (s.flash === 'full') {
      ctx.fillStyle = `rgba(250,252,255,${s.fa})`; ctx.fillRect(0, 0, W, H);
      if (s.ink) { ctx.globalAlpha = s.a; ctx.filter = 'invert(1) blur(1.5px)'; ctx.drawImage(TB, 0, TB_Y); ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(180,190,200,0.5)'; ctx.fillRect(0, CY + 60, W, 3); }
    } else if (s.flash === 'bottom') {
      const k = f - s.f0;
      const g = ctx.createRadialGradient(540, CY + 900, 100, 540, CY + 900, 1300 + k * 300);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(250,252,255,1)'); g.addColorStop(0.75, 'rgba(200,210,220,0.6)'); g.addColorStop(1, 'rgba(120,130,140,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (s.flash === 'oval') {
      const k = (f - s.f0) / 3;
      const g = ctx.createRadialGradient(540, CY, 60, 540, CY, 700 - k * 120);
      g.addColorStop(0, 'rgba(250,253,255,1)'); g.addColorStop(0.6, `rgba(235,242,248,${1 - k * 0.3})`); g.addColorStop(1, 'rgba(10,14,18,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (s.flash === 'dim') {
      const g = ctx.createRadialGradient(540, CY, 10, 540, CY, 170);
      g.addColorStop(0, 'rgba(190,220,225,0.75)'); g.addColorStop(0.7, 'rgba(120,160,170,0.45)'); g.addColorStop(1, 'rgba(20,30,35,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    if (s.dust) {
      const k = (f - 132) / 16;
      for (let i = 0; i < 3; i++) { const rr = rng(500 + i); ctx.fillStyle = `rgba(200,215,230,${0.5 * (1 - k)})`; ctx.beginPath(); ctx.arc(200 + rr() * 680, 600 + rr() * 800 - k * 40, 2.5, 0, 7); ctx.fill(); }
    }
    // grade: grain + vignette
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.09; ctx.drawImage(grains()[f % 6], 0, 0, W, H); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const vg = ctx.createRadialGradient(540, CY, 500, 540, CY, 1300);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  root.OUTRO = { W, H, FPS, DUR, render, NAME, S, DOTS, DOT_LIST };
})(window);
