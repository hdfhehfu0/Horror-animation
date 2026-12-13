/* =========================================================================
   GUESS THE FLAG — globe style — core.js : the timeline comes from
   films/quiz3/prep.py (window.QZ): the hook, sixteen flags (each with its
   timer start, reveal and flight to the scoreboard), the end card.
   ========================================================================= */
(function (g) {
  'use strict';
  const Z = g.QZ;
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: Z.dur, TITLE: 'Guess the flag: globe', SLUG: `flag-quiz-globe-${Z.part}`, POSTER: Z.qs[1].rev + 0.5 };
  TL.Z = Z; TL.Q = Z.qs;
  TL.LEVELS = [['EASY', [46, 229, 122]], ['MEDIUM', [255, 210, 63]], ['HARD', [255, 77, 94]], ['EXTREME', [180, 108, 255]]];
  TL.qAt = (t) => { for (let i = Z.qs.length - 1; i >= 0; i--) if (t >= Z.qs[i].t0) return { i, q: Z.qs[i] }; return null; };
  TL.captions = []; Z.words.forEach(([t, w]) => TL.captions.push([t, w]));
  TL.chapters = [[0, Z.hook.end, 'Hook']].concat(Z.qs.map((q, i) => [q.t0, q.fly, `${i + 1}. ${q.name}`]), [[Z.outro, Z.dur, 'Score']]);
  g.TL = TL;
})(window);
