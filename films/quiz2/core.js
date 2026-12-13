/* =========================================================================
   GUESS THE FLAG — game-show style — core.js : the timeline comes from
   films/quiz2/prep.py (window.QZ): the intro, ten questions (each with its
   countdown start and reveal), the score card.
   ========================================================================= */
(function (g) {
  'use strict';
  const Z = g.QZ;
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: Z.dur, TITLE: 'Guess the flag: game show', SLUG: `flag-quiz-show-${Z.part || 1}`, POSTER: Z.qs[2].rev + 0.5 };
  TL.Z = Z; TL.Q = Z.qs; TL.HOOK = Z.intro[1];
  TL.LEVELS = [['EASY', '#22c55e', ['#0ea5a4', '#22c55e']], ['MEDIUM', '#3b82f6', ['#4f46e5', '#0ea5e9']], ['HARD', '#f97316', ['#ea580c', '#f59e0b']], ['IMPOSSIBLE', '#ef4444', ['#be123c', '#7c3aed']]];
  TL.qAt = (t) => { const i = Z.qs.findIndex((q) => t >= q.t0 && t < q.t1); return i < 0 ? null : { i, q: Z.qs[i], lt: t - Z.qs[i].t0 }; };
  TL.captions = []; Z.qs.forEach((q) => { TL.captions.push([q.rev, q.name]); TL.captions.push([q.t1 - 0.05, '']); });
  TL.chapters = [[0, Z.intro[1], 'Intro']].concat(Z.qs.map((q, i) => [q.t0, q.t1, `${i + 1}. ${q.name}`]), [[Z.outro[0], Z.dur, 'Score']]);
  g.TL = TL;
})(window);
