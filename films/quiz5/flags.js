/* =========================================================================
   Thirteen more flags for the board-style quiz, added to the shared FLAGS
   (films/quiz/film.js + films/quiz3/flags.js). Official proportions and
   colours; emblems are simple shapes (no writing, no faces). Also the "?"
   cloth used in the hook.
   ========================================================================= */
(function (g) {
  'use strict';
  const { FLAGS } = g.QuizFlags;
  const PI = Math.PI;
  const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const hzw = (c, w, h, bands) => { const tot = bands.reduce((s, b) => s + b[1], 0); let y = 0; for (const [col, wt] of bands) { c.fillStyle = col; c.fillRect(0, Math.floor(y), w, Math.ceil(h * wt / tot) + 1); y += h * wt / tot; } };
  const vtw = (c, w, h, bands) => { const tot = bands.reduce((s, b) => s + b[1], 0); let x = 0; for (const [col, wt] of bands) { c.fillStyle = col; c.fillRect(Math.floor(x), 0, Math.ceil(w * wt / tot) + 1, h); x += w * wt / tot; } };
  const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); };
  const poly = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); };
  const star = (c, x, y, r, col, rot = -PI / 2, n = 5, inner = 0.382) => poly(c, Array.from({ length: n * 2 }, (_, k) => [x + Math.cos(rot + k * PI / n) * (k % 2 ? r * inner : r), y + Math.sin(rot + k * PI / n) * (k % 2 ? r * inner : r)]), col);
  // a band of width lw from (x0,y0) to (x1,y1), running past both ends (the canvas clips it)
  const band = (c, x0, y0, x1, y1, lw, col) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    c.save(); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x0 - ux * L, y0 - uy * L); c.lineTo(x1 + ux * L, y1 + uy * L); c.stroke(); c.restore(); };
  // a cross pattee (arms flaring outwards), half-span s
  const pattee = (c, x, y, s, col) => { const n = s * 0.13, f = s * 0.36;
    poly(c, [[-f, -s], [f, -s], [n, -n], [s, -f], [s, f], [n, n], [f, s], [-f, s], [-n, n], [-s, f], [-s, -f], [-n, -n]].map(([a, b]) => [x + a, y + b]), col); };

  Object.assign(FLAGS, {
    maldives: [2 / 3, (c, w, h) => {
      rect(c, 0, 0, w, h, '#D21034'); rect(c, h / 4, h / 4, w - h / 2, h / 2, '#007E3A');
      const x = w / 2 + h * 0.02, y = h / 2; disc(c, x, y, h * 0.2, '#FFFFFF'); disc(c, x + h * 0.075, y, h * 0.175, '#007E3A');
    }],
    stvincent: [2 / 3, (c, w, h) => {
      vtw(c, w, h, [['#002674', 1], ['#FCD116', 2], ['#009E60', 1]]);
      const dia = (x, y) => poly(c, [[x, y - h * 0.125], [x + h * 0.075, y], [x, y + h * 0.125], [x - h * 0.075, y]], '#009E60');
      dia(w / 2 - h * 0.1, h * 0.39); dia(w / 2 + h * 0.1, h * 0.39); dia(w / 2, h * 0.61);
    }],
    solomon: [1 / 2, (c, w, h) => {
      poly(c, [[0, 0], [w, 0], [0, h]], '#0051BA'); poly(c, [[w, 0], [w, h], [0, h]], '#215B33');
      band(c, 0, h, w, 0, h * 0.09, '#FCD116');
      const cx = w * 0.17, cy = h * 0.26, dx = h * 0.19, dy = h * 0.14, r = h * 0.075;
      [[cx - dx, cy - dy], [cx + dx, cy - dy], [cx, cy], [cx - dx, cy + dy], [cx + dx, cy + dy]].forEach(([x, y]) => star(c, x, y, r, '#FFFFFF'));
    }],
    stkitts: [2 / 3, (c, w, h) => {
      poly(c, [[0, 0], [w, 0], [0, h]], '#009E49'); poly(c, [[w, 0], [w, h], [0, h]], '#CE1126');
      band(c, 0, h, w, 0, h * 0.36, '#FCD116'); band(c, 0, h, w, 0, h * 0.25, '#000000');
      const a = Math.atan2(-h, w);
      for (const u of [0.36, 0.64]) star(c, w * u, h * (1 - u), h * 0.1, '#FFFFFF', a - PI / 2);   // one point square to the band
    }],
    nauru: [1 / 2, (c, w, h) => {
      rect(c, 0, 0, w, h, '#002B7F'); rect(c, 0, h / 2 - h / 24, w, h / 12, '#FFC61E');
      star(c, w * 0.22, h * 0.71, h * 0.15, '#FFFFFF', -PI / 2, 12, 0.55);
    }],
    tunisia: [2 / 3, (c, w, h) => {
      rect(c, 0, 0, w, h, '#E70013'); const x = w / 2, y = h / 2; disc(c, x, y, h / 4, '#FFFFFF');
      disc(c, x - h * 0.01, y, h * 0.19, '#E70013'); disc(c, x + h * 0.045, y, h * 0.153, '#FFFFFF');
      star(c, x + h * 0.055, y, h * 0.095, '#E70013', PI);
    }],
    georgia: [2 / 3, (c, w, h) => {
      rect(c, 0, 0, w, h, '#FFFFFF'); const t = h * 0.2; rect(c, w / 2 - t / 2, 0, t, h, '#FF0000'); rect(c, 0, h / 2 - t / 2, w, t, '#FF0000');
      const qx = (w / 2 - t / 2) / 2, qy = (h / 2 - t / 2) / 2;
      for (const x of [qx, w - qx]) for (const y of [qy, h - qy]) pattee(c, x, y, h * 0.105, '#FF0000');
    }],
    malawi: [2 / 3, (c, w, h) => {
      hzw(c, w, h, [['#000000', 1], ['#CE1126', 1], ['#339E35', 1]]);
      c.save(); c.beginPath(); c.rect(0, 0, w, h / 3); c.clip(); const x = w / 2, y = h / 3 + h * 0.005;
      for (let k = 0; k < 62; k++) { const a = PI + (k + 0.5) * PI / 31, da = PI / 31 * 0.62; poly(c, [[x + Math.cos(a - da) * h * 0.1, y + Math.sin(a - da) * h * 0.1], [x + Math.cos(a) * h * 0.29, y + Math.sin(a) * h * 0.29], [x + Math.cos(a + da) * h * 0.1, y + Math.sin(a + da) * h * 0.1]], '#CE1126'); }
      disc(c, x, y, h * 0.14, '#CE1126'); c.restore();
    }],
    jordan: [1 / 2, (c, w, h) => {
      hzw(c, w, h, [['#000000', 1], ['#FFFFFF', 1], ['#007A3D', 1]]); poly(c, [[0, 0], [w / 2, h / 2], [0, h]], '#CE1126');
      star(c, w * 0.16, h / 2, h * 0.1, '#FFFFFF', -PI / 2, 7, 0.45);
    }],
    timor: [1 / 2, (c, w, h) => {
      rect(c, 0, 0, w, h, '#DC241F'); poly(c, [[0, 0], [w / 2, h / 2], [0, h]], '#FFC726'); poly(c, [[0, 0], [w / 3, h / 2], [0, h]], '#000000');
      star(c, w * 0.11, h / 2, h * 0.13, '#FFFFFF', -PI / 2 - 0.45);
    }],
    burundi: [3 / 5, (c, w, h) => {
      poly(c, [[0, 0], [w, 0], [w / 2, h / 2]], '#CE1126'); poly(c, [[0, h], [w, h], [w / 2, h / 2]], '#CE1126');
      poly(c, [[0, 0], [w / 2, h / 2], [0, h]], '#1EB53A'); poly(c, [[w, 0], [w / 2, h / 2], [w, h]], '#1EB53A');
      band(c, 0, 0, w, h, h * 0.15, '#FFFFFF'); band(c, 0, h, w, 0, h * 0.15, '#FFFFFF');
      const x = w / 2, y = h / 2; disc(c, x, y, h * 0.27, '#FFFFFF');
      for (const [sx, sy] of [[x, y - h * 0.105], [x - h * 0.095, y + h * 0.06], [x + h * 0.095, y + h * 0.06]]) {
        star(c, sx, sy, h * 0.085, '#1EB53A', -PI / 2, 6, 0.6); star(c, sx, sy, h * 0.07, '#CE1126', -PI / 2, 6, 0.6);
      }
    }],
    mauritania: [2 / 3, (c, w, h) => {
      hzw(c, w, h, [['#D01C1F', 0.15], ['#00A95C', 0.7], ['#D01C1F', 0.15]]);
      const x = w / 2; disc(c, x, h * 0.52, h * 0.24, '#FFD700'); disc(c, x, h * 0.4, h * 0.24, '#00A95C');
      star(c, x, h * 0.36, h * 0.085, '#FFD700');
    }],
    lesotho: [2 / 3, (c, w, h) => {
      hzw(c, w, h, [['#00209F', 3], ['#FFFFFF', 4], ['#009543', 3]]);
      const x = w / 2, y = h / 2 + h * 0.02, s = h * 0.25;               // the mokorotlo: knob, cone, a wide curved brim
      c.fillStyle = '#000000'; c.beginPath();
      c.moveTo(x - s * 0.06, y - s * 0.86); c.lineTo(x - s * 0.1, y - s * 0.72); c.lineTo(x - s * 0.55, y + s * 0.18);
      c.quadraticCurveTo(x - s * 1.05, y + s * 0.3, x - s * 1.12, y + s * 0.52); c.quadraticCurveTo(x, y + s * 0.3, x + s * 1.12, y + s * 0.52);
      c.quadraticCurveTo(x + s * 1.05, y + s * 0.3, x + s * 0.55, y + s * 0.18); c.lineTo(x + s * 0.1, y - s * 0.72); c.lineTo(x + s * 0.06, y - s * 0.86);
      c.quadraticCurveTo(x, y - s * 1.02, x - s * 0.06, y - s * 0.86); c.closePath(); c.fill();
      c.strokeStyle = '#FFFFFF'; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(x - s * 0.36, y - s * 0.16); c.quadraticCurveTo(x, y - s * 0.06, x + s * 0.36, y - s * 0.16); c.stroke();
    }],
    _mystery: [2 / 3, (c, w, h) => {                                    // the hook's "?" cloth
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3b2a6b'); gr.addColorStop(1, '#1d1238'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#c084fc'; c.lineWidth = h * 0.03; c.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9);
      c.font = `900 ${h * 0.7}px Montserrat, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText('?', w / 2, h * 0.53);
    }],
  });
})(window);
