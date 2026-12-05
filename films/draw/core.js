/* =========================================================================
   IN THIS TOWN, WHATEVER YOU DRAW BECOMES REAL — core.js : the timeline.
   A cut about every 2 s (as in the reference videos); the twist at the end
   pulls back from the town to the notebook page it is drawn on.
   ========================================================================= */
(function (g) {
  'use strict';
  const S = g.DRAW_SENTS, DUR = g.DRAW_DURATION, s = (i) => S[i - 1].t0, e = (i) => S[i - 1].t1;
  const wt = (i, w) => { const x = S[i - 1].words.find((q) => q[1].toLowerCase().startsWith(w)); return x ? x[0] : s(i); };
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: DUR, TITLE: 'In this town, whatever you draw becomes real', SLUG: 'draw-town', POSTER: s(15) + 0.4, FOV: 55 };
  TL.S = S;
  TL.shots = [[0, 'aerial'], [1.55, 'hook'], [s(2) - 0.15, 'neighbor'], [s(3) - 0.2, 'pizza'], [s(4) - 0.2, 'driver'], [s(5) - 0.1, 'busDrop'],
    [s(6) - 0.2, 'mayorDraw'], [s(7) - 0.1, 'statue'], [s(8) - 0.3, 'wonder'], [s(8) + 1.8, 'wonder2'], [s(9) - 0.2, 'lines'], [s(10) - 0.2, 'edge'],
    [s(11) - 0.15, 'pencil'], [s(12) - 0.2, 'skyMove'], [s(13) - 0.2, 'realize'], [s(14) - 0.1, 'pullback'], [s(15) - 0.15, 'reveal'], [s(16) - 0.3, 'eraser'], [s(16) + 2.6, 'erased']];
  TL.shotAt = (t) => { let k = 0; while (k + 1 < TL.shots.length && t >= TL.shots[k + 1][0]) k++; const a = TL.shots[k][0], b = k + 1 < TL.shots.length ? TL.shots[k + 1][0] : DUR; return { name: TL.shots[k][1], t0: a, t1: b, k: Math.min(1, Math.max(0, (t - a) / (b - a))), lt: t - a }; };
  TL.EV = { star: 2.6, pizza: wt(3, 'ready') - 0.1, bus: s(5) + 0.05, busHit: s(5) + 0.55, statue: s(7) + 0.05, hand: s(12) + 0.1, erase: s(16) + 1.2 };
  TL.wordAt = (t) => { for (const x of S) if (t >= x.t0 - 0.05 && t < x.t1 + 0.25) { let w = null; for (const ww of x.words) if (t >= ww[0]) w = ww; return w || x.words[0]; } return null; };
  TL.speaking = (t, i) => t >= S[i - 1].t0 && t <= S[i - 1].t1;
  TL.captions = []; S.forEach((x) => { TL.captions.push([x.t0, x.text]); TL.captions.push([x.t1 + 0.25, '']); });
  TL.chapters = TL.shots.map(([a, n], i) => [a, i + 1 < TL.shots.length ? TL.shots[i + 1][0] : DUR, n]);
  g.TL = TL;
})(window);
