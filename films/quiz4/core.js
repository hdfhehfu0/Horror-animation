/* =========================================================================
   GUESS THE FLAG — pixel style — core.js : the timeline comes from
   films/quiz4/prep.py (window.QZ): the hook, fifteen flags (each with its
   sharpening steps, reveal and four answers), level banners, the end card.
   ========================================================================= */
(function (g) {
  'use strict';
  const Z = g.QZ;
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: Z.dur, TITLE: 'Guess the flag: pixel', SLUG: `flag-quiz-pixel-${Z.part}`, POSTER: Z.qs[1].rev + 0.4 };
  TL.Z = Z; TL.Q = Z.qs;
  TL.LEVELS = [['EASY', [46, 229, 122]], ['MEDIUM', [255, 210, 63]], ['HARD', [255, 77, 94]], ['LEGEND', [180, 108, 255]]];
  TL.captions = Z.caps.map(([t, s]) => [t, s]);
  TL.chapters = [[0, Z.hook.end, 'Hook']].concat(Z.qs.map((q, i) => [q.t0, q.t1, `${i + 1}. ${q.name}`]), [[Z.outro, Z.dur, 'Score']]);
  g.TL = TL;
})(window);
