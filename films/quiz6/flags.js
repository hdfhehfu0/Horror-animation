/* =========================================================================
   Two more flags for the passport-style quiz (Libya, South Sudan), added to
   the shared FLAGS. Official colours and proportions, simple shapes.
   ========================================================================= */
(function (g) {
  'use strict';
  const { FLAGS } = g.QuizFlags;
  const PI = Math.PI;
  const hzw = (c, w, h, bands) => { const tot = bands.reduce((s, b) => s + b[1], 0); let y = 0; for (const [col, wt] of bands) { c.fillStyle = col; c.fillRect(0, Math.floor(y), w, Math.ceil(h * wt / tot) + 1); y += h * wt / tot; } };
  const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); };
  const poly = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); };
  const star = (c, x, y, r, col, rot = -PI / 2) => poly(c, Array.from({ length: 10 }, (_, k) => [x + Math.cos(rot + k * PI / 5) * (k % 2 ? r * 0.382 : r), y + Math.sin(rot + k * PI / 5) * (k % 2 ? r * 0.382 : r)]), col);

  Object.assign(FLAGS, {
    libya: [1 / 2, (c, w, h) => {
      hzw(c, w, h, [['#E70013', 1], ['#000000', 2], ['#239E46', 1]]);
      const x = w / 2 - h * 0.03, y = h / 2; disc(c, x, y, h * 0.125, '#FFFFFF'); disc(c, x + h * 0.034, y, h * 0.102, '#000000');
      star(c, x + h * 0.1, y, h * 0.062, '#FFFFFF', PI);
    }],
    southsudan: [1 / 2, (c, w, h) => {
      hzw(c, w, h, [['#000000', 6], ['#FFFFFF', 1], ['#DA121A', 6], ['#FFFFFF', 1], ['#078930', 6]]);
      const a = w * 0.36; poly(c, [[0, 0], [a, h / 2], [0, h]], '#0F47AF');
      star(c, a * 0.34, h / 2, h * 0.16, '#FCDD09', 0);
    }],
  });
})(window);
