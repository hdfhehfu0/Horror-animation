/* =========================================================================
   IN THIS TOWN, LIES MAKE HATS GROW — core.js : the timeline.
   Narration (Kokoro, films/hat/prep_voice.py) gives sentence and word times;
   the shots and the hat growths hang off them. Captions: one word at a time.
   ========================================================================= */
(function (g) {
  'use strict';
  const S = g.HAT_SENTS, DUR = g.HAT_DURATION, s = (i) => S[i - 1].t0;
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: DUR, TITLE: 'In this town, lies make hats grow', SLUG: 'hat-town', POSTER: s(9) + 0.9, FOV: 50 };
  TL.S = S;
  TL.shots = [[0, 'aerial'], [s(2) - 0.1, 'street'], [s(3) - 0.15, 'class'], [s(4) - 0.1, 'liar'], [s(5) - 0.1, 'liarHat'], [s(6) - 0.2, 'sofa'],
    [s(7) - 0.1, 'fan'], [s(8) - 0.2, 'shop'], [s(9) - 0.1, 'roof'], [s(10) - 0.1, 'nest'], [s(11) - 0.2, 'rule'], [s(12) - 0.2, 'stage'],
    [s(13) - 0.1, 'mayor'], [s(14) - 0.35, 'mayorHat'], [s(15) - 0.2, 'night'], [s(16) - 0.25, 'me'], [s(17) - 0.3, 'mostly']];
  TL.shotAt = (t) => { let k = 0; while (k + 1 < TL.shots.length && t >= TL.shots[k + 1][0]) k++; const a = TL.shots[k][0], b = k + 1 < TL.shots.length ? TL.shots[k + 1][0] : DUR; return { name: TL.shots[k][1], t0: a, t1: b, k: Math.min(1, Math.max(0, (t - a) / (b - a))), lt: t - a }; };
  TL.GROW = { liar: s(5) + 0.55, dad: s(7) + 0.15, shop: s(9) + 0.05, mayor: s(13) + 1.5, mostly: s(17) + 0.3 };
  TL.wordAt = (t) => { for (const x of S) if (t >= x.t0 - 0.05 && t < x.t1 + 0.25) { let w = null; for (const ww of x.words) if (t >= ww[0]) w = ww; return w || x.words[0]; } return null; };
  TL.speaking = (t, i) => t >= S[i - 1].t0 && t <= S[i - 1].t1;
  TL.captions = []; S.forEach((x) => { TL.captions.push([x.t0, x.text]); TL.captions.push([x.t1 + 0.25, '']); });
  TL.chapters = TL.shots.map(([a, n], i) => [a, i + 1 < TL.shots.length ? TL.shots[i + 1][0] : DUR, n]);
  g.TL = TL;
})(window);
