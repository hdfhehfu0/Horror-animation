/* =========================================================================
   GUESS THE FLAG — passport style — core.js : the timeline comes from
   films/quiz6/prep.py (window.QZ): the hook (with the follow ask), sixteen
   flags on visa pages, level stamps, the end page.
   ========================================================================= */
(function (g) {
  'use strict';
  const Z = g.QZ;
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: Z.dur, TITLE: 'Guess the flag: passport', SLUG: `flag-quiz-passport-${Z.part}`, POSTER: Z.qs[1].rev + 0.9 };
  TL.Z = Z; TL.Q = Z.qs;
  TL.LEVELS = [['EASY', [46, 229, 122]], ['MEDIUM', [255, 210, 63]], ['HARD', [255, 100, 80]], ['EXTREME', [190, 120, 255]]];
  TL.INK = ['#1c7a43', '#b07800', '#c0302a', '#7a3dc0'];                  // the stamp ink for each level, on paper
  TL.qAt = (t) => { for (let i = Z.qs.length - 1; i >= 0; i--) if (t >= Z.qs[i].t0) return { i, q: Z.qs[i] }; return null; };
  TL.captions = Z.caps.map(([t, s]) => [t, s]);
  TL.chapters = [[0, Z.hook.end, 'Hook']].concat(Z.qs.map((q, i) => [q.t0, q.t1, `${i + 1}. ${q.names.join(' / ')}`]), [[Z.outro, Z.dur, 'Score']]);
  g.TL = TL;
})(window);
