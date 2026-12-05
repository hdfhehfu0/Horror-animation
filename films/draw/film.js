/* =========================================================================
   IN THIS TOWN, WHATEVER YOU DRAW BECOMES REAL — film.js : the 3D frame, a little
   extra colour and glow (like the reference), and the caption: one word at a
   time, lime-yellow with a black edge, three quarters of the way down.
   ========================================================================= */
(function (g) {
  'use strict';
  const { TL, World } = g, W = TL.W, H = TL.H;
  const B = document.createElement('canvas'); B.width = 270; B.height = 480; const bx = B.getContext('2d');
  function render(c, t) {
    World.prepare(t); const src = World.draw();
    c.save(); c.filter = 'saturate(1.25) contrast(1.05)'; c.drawImage(src, 0, 0); c.restore();
    bx.filter = 'brightness(0.95) contrast(2.4) blur(5px)'; bx.clearRect(0, 0, 270, 480); bx.drawImage(src, 0, 0, 270, 480);   // glow from the bright parts only
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.16; c.drawImage(B, 0, 0, W, H); c.restore();
    const w = TL.wordAt(t); if (!w) return;
    const wd = w[1].replace(/[.,!?:;]+$/, '');
    c.save(); c.font = '900 108px Montserrat, Inter, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = 18; c.strokeStyle = '#000'; c.strokeText(wd, W / 2, H * 0.76); c.fillStyle = '#E2FE01'; c.fillText(wd, W / 2, H * 0.76);
    c.restore();
  }
  g.Film = { render, init() {} };
})(window);
