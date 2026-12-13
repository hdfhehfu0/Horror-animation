/* =========================================================================
   GUESS THE FLAG — flagpole style — core.js : the timeline comes from
   films/quiz8/prep.py (window.QZ): the hook (flag #10 already up), ten
   flags hoisted one by one, the score flag at the end.
   ========================================================================= */
(function (g) {
  'use strict';
  const Z = g.QZ;
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: Z.dur, TITLE: 'Guess the flag: flagpole', SLUG: `flag-quiz-pole-${Z.part}`, POSTER: Z.qs[1].rev + 0.9 };
  TL.Z = Z; TL.Q = Z.qs;
  TL.LEVELS = [['EASY', [34, 197, 94]], ['MEDIUM', [234, 179, 8]], ['HARD', [249, 115, 22]], ['EXTREME', [220, 38, 38]]];
  TL.qAt = (t) => { for (let i = Z.qs.length - 1; i >= 0; i--) if (t >= Z.qs[i].t0) return { i, q: Z.qs[i] }; return null; };
  TL.captions = Z.caps.map(([t, s]) => [t, s]);
  TL.chapters = [[0, Z.hook.end, 'Hook']].concat(Z.qs.map((q, i) => [q.t0, q.t1, `${i + 1}. ${q.name}`]), [[Z.outro, Z.dur, 'Score']]);
  g.TL = TL;
})(window);
