/* =========================================================================
   GUESS THE FLAG — neon style — core.js : the timeline comes from
   films/quiz7/prep.py (window.QZ): the hook (with the follow ask), sixteen
   flags in a neon lightbox, level-up signs, the end sign.
   ========================================================================= */
(function (g) {
  'use strict';
  const Z = g.QZ;
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: Z.dur, TITLE: 'Guess the flag: neon', SLUG: `flag-quiz-neon-${Z.part}`, POSTER: Z.qs[1].rev + 0.9 };
  TL.Z = Z; TL.Q = Z.qs;
  TL.LEVELS = [['EASY', [46, 229, 122]], ['MEDIUM', [255, 210, 63]], ['HARD', [255, 100, 80]], ['EXTREME', [190, 120, 255]]];
  TL.qAt = (t) => { for (let i = Z.qs.length - 1; i >= 0; i--) if (t >= Z.qs[i].t0) return { i, q: Z.qs[i] }; return null; };
  TL.captions = Z.caps.map(([t, s]) => [t, s]);
  TL.chapters = [[0, Z.hook.end, 'Hook']].concat(Z.qs.map((q, i) => [q.t0, q.t1, `${i + 1}. ${q.names.join(' / ')}`]), [[Z.outro, Z.dur, 'Score']]);
  g.TL = TL;
})(window);
