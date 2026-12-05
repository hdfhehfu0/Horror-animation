/* =========================================================================
   IN THIS TOWN, LIES MAKE HATS GROW — film.js : the 3D frame plus the caption,
   one word at a time, big and yellow with a thick black edge (the reference's style).
   ========================================================================= */
(function (g) {
  'use strict';
  const { TL, World, U } = g, W = TL.W, H = TL.H;
  function render(c, t) {
    World.prepare(t); c.drawImage(World.draw(), 0, 0);
    const w = TL.wordAt(t); if (!w) return;
    const k = 1 + 0.14 * Math.exp(-(t - w[0]) * 22);                       // each new word pops in
    c.save(); c.translate(W / 2, H * 0.64); c.scale(k, k);
    c.font = '900 104px Montserrat, Inter, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = 20; c.strokeStyle = '#000'; const wd = w[1].replace(/\.$/, ''); c.strokeText(wd, 0, 0); c.fillStyle = '#FFE81A'; c.fillText(wd, 0, 0);
    c.restore();
  }
  g.Film = { render, init() {} };
})(window);
