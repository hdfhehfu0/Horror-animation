/* =========================================================================
   GUESS THE FLAG — core.js : the timeline of a 10-flag quiz (9:16, 30 fps).
   A 2.2 s hook, then each flag for 4.2 s (fly in, 3-2-1 countdown, the answer),
   getting harder, then a "comment your score" card. No voice, no music:
   only clicks, whooshes and pops (films/quiz/audio.js).
   Flags chosen without religious symbols or writing on them.
   ========================================================================= */
(function (g) {
  'use strict';
  const HOOK = 2.2, PER = 4.2, END = 3.8;
  const SETS = {};
  SETS[1] = [
    { flag: 'japan', name: 'JAPAN', lvl: 0 },
    { flag: 'germany', name: 'GERMANY', lvl: 0 },
    { flag: 'france', name: 'FRANCE', lvl: 0 },
    { flag: 'ukraine', name: 'UKRAINE', lvl: 1 },
    { flag: 'nigeria', name: 'NIGERIA', lvl: 1 },
    { flag: 'bangladesh', name: 'BANGLADESH', lvl: 1 },
    { flag: 'ireland', name: 'IRELAND', lvl: 2, note: 'Not Ivory Coast: theirs starts with orange' },
    { flag: 'colombia', name: 'COLOMBIA', lvl: 2 },
    { flag: 'laos', name: 'LAOS', lvl: 2 },
    { flag: 'chad', name: 'CHAD', lvl: 3, note: "Not Romania: Chad's blue is darker" },
  ];
  SETS[2] = [
    { flag: 'italy', name: 'ITALY', lvl: 0 },
    { flag: 'russia', name: 'RUSSIA', lvl: 0 },
    { flag: 'netherlands', name: 'NETHERLANDS', lvl: 0 },
    { flag: 'indonesia', name: 'INDONESIA', lvl: 1, note: 'Not Poland: Poland is white on top' },
    { flag: 'austria', name: 'AUSTRIA', lvl: 1 },
    { flag: 'hungary', name: 'HUNGARY', lvl: 1 },
    { flag: 'belgium', name: 'BELGIUM', lvl: 2, note: "Not Germany: Belgium's stripes stand up" },
    { flag: 'lithuania', name: 'LITHUANIA', lvl: 2 },
    { flag: 'estonia', name: 'ESTONIA', lvl: 2 },
    { flag: 'ivorycoast', name: 'IVORY COAST', lvl: 3, note: 'Not Ireland: Ireland starts with green' },
  ];
  SETS[3] = [
    { flag: 'poland', name: 'POLAND', lvl: 0 },
    { flag: 'thailand', name: 'THAILAND', lvl: 0 },
    { flag: 'peru', name: 'PERU', lvl: 0 },
    { flag: 'bulgaria', name: 'BULGARIA', lvl: 1 },
    { flag: 'armenia', name: 'ARMENIA', lvl: 1 },
    { flag: 'luxembourg', name: 'LUXEMBOURG', lvl: 1, note: "Not Netherlands: Luxembourg's blue is lighter" },
    { flag: 'mali', name: 'MALI', lvl: 2, note: 'Not Guinea: Guinea starts with red' },
    { flag: 'yemen', name: 'YEMEN', lvl: 2 },
    { flag: 'sierraleone', name: 'SIERRA LEONE', lvl: 2 },
    { flag: 'romania', name: 'ROMANIA', lvl: 3, note: "Not Chad: Romania's blue is brighter" },
  ];
  const PART = g.QUIZ_PART || 1, Q = SETS[PART];
  const DUR = +(HOOK + PER * Q.length + END).toFixed(2);
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: DUR, TITLE: 'Guess the flag in 3 seconds', SLUG: `flag-quiz-${PART}`, POSTER: HOOK + 1.2 };
  TL.PART = PART; TL.HOOK = HOOK; TL.PER = PER; TL.END = END; TL.Q = Q;
  TL.LEVELS = [['EASY', '#22c55e'], ['MEDIUM', '#facc15'], ['HARD', '#f97316'], ['IMPOSSIBLE', '#ef4444']];
  TL.REVEAL = 3.3;                                   // seconds into each flag when the answer shows
  TL.qAt = (t) => { if (t < HOOK) return null; const i = Math.floor((t - HOOK) / PER); return i < Q.length ? { i, lt: t - HOOK - i * PER, q: Q[i] } : null; };
  TL.captions = [];
  Q.forEach((q, i) => { const a = HOOK + i * PER; TL.captions.push([a + TL.REVEAL, q.name]); TL.captions.push([a + PER - 0.02, '']); });
  TL.chapters = [[0, HOOK, 'Hook']].concat(Q.map((q, i) => [HOOK + i * PER, HOOK + (i + 1) * PER, `${i + 1}. ${q.name}`]), [[DUR - END, DUR, 'Score']]);
  g.TL = TL;
})(window);
