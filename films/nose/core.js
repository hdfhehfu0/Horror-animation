/* =========================================================================
   IN THIS TOWN, IF YOU LIE YOUR NOSE GROWS — core.js : the timeline.
   Shot lengths follow the reference videos (a cut about every 2 s); every
   nose grows on a word of the narration (films/nose/prep_voice.py).
   ========================================================================= */
(function (g) {
  'use strict';
  const S = g.NOSE_SENTS, DUR = g.NOSE_DURATION, s = (i) => S[i - 1].t0, e = (i) => S[i - 1].t1;
  const wt = (i, w) => { const x = S[i - 1].words.find((q) => q[1].toLowerCase().startsWith(w)); return x ? x[0] : s(i); };
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: DUR, TITLE: 'In this town, if you lie your nose grows', SLUG: 'nose-town', POSTER: s(16) + 1, FOV: 55 };
  TL.S = S;
  TL.shots = [[0, 'aerial'], [1.9, 'hook'], [s(2) - 0.1, 'mailman'], [s(3) - 0.15, 'mailNose'], [s(3) + 0.8, 'mailboxes'], [s(4) - 0.2, 'kitchen'],
    [s(5) - 0.1, 'window'], [s(6) - 0.25, 'barber'], [s(7) - 0.1, 'bus'], [s(8) - 0.25, 'morning'], [s(8) + 2.3, 'faceMail'], [s(8) + 3.05, 'faceUncle'],
    [s(9) + 0.4, 'faceBarber'], [s(10) - 0.3, 'signWalk'], [s(11) - 0.15, 'sign'], [s(12) - 0.2, 'silent1'], [s(12) + 0.75, 'silent2'], [s(12) + 1.6, 'silent3'],
    [s(13) - 0.3, 'approach'], [s(14) - 0.2, 'ask'], [s(15) - 0.25, 'ofcourse'], [e(15) + 0.3, 'tower'], [s(16) + 1.2, 'aftermath']];
  TL.shotAt = (t) => { let k = 0; while (k + 1 < TL.shots.length && t >= TL.shots[k + 1][0]) k++; const a = TL.shots[k][0], b = k + 1 < TL.shots.length ? TL.shots[k + 1][0] : DUR; return { name: TL.shots[k][1], t0: a, t1: b, k: Math.min(1, Math.max(0, (t - a) / (b - a))), lt: t - a }; };
  TL.LIE = { hook: wt(1, 'grows'), mail: s(3) + 0.05, uncle: s(5) + 0.05, barber: s(7) + 0.05, mayor: e(15) + 0.15, morning: s(8) - 0.25 };
  { const ease = (k) => (k >= 1 ? 1 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2)); let k = 0; while (k < 1 && 13 * ease(k) < 9.2) k += 0.002; TL.LIE.shatter = TL.LIE.uncle + k * 1.1; }
  TL.wordAt = (t) => { for (const x of S) if (t >= x.t0 - 0.05 && t < x.t1 + 0.25) { let w = null; for (const ww of x.words) if (t >= ww[0]) w = ww; return w || x.words[0]; } return null; };
  TL.speaking = (t, i) => t >= S[i - 1].t0 && t <= S[i - 1].t1;
  TL.captions = []; S.forEach((x) => { TL.captions.push([x.t0, x.text]); TL.captions.push([x.t1 + 0.25, '']); });
  TL.chapters = TL.shots.map(([a, n], i) => [a, i + 1 < TL.shots.length ? TL.shots[i + 1][0] : DUR, n]);
  g.TL = TL;
})(window);
