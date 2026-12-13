/* =========================================================================
   COLOUR BATTLE — core.js : the timeline. A 2.4 s hook (pick your colour),
   the battle exactly as the physics played it (sim.js), the winner, then a
   "did you pick right?" card. No voice, no music.
   ========================================================================= */
(function (g) {
  'use strict';
  const SEED = 31676;                                  // one battle; the physics decides who wins
  const S = g.BattleSim.simulate(SEED, { K: 0.0045, SPK: 4 });
  const HOOK = 2.4, WIN = 2.6, END = 3.8;
  const tWin = HOOK + S.tEnd, DUR = +(tWin + WIN + END).toFixed(2);
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: DUR, TITLE: 'Which colour survives?', SLUG: 'colour-battle-1', POSTER: HOOK + 6 };
  Object.assign(TL, { S, HOOK, WIN, END, tWin, tCard: tWin + WIN, SEED });
  TL.NAMES = ['RED', 'BLUE', 'GREEN', 'YELLOW'];
  TL.COLS = [['#ef4444', '239,68,68'], ['#3b82f6', '59,130,246'], ['#22c55e', '34,197,94'], ['#facc15', '250,204,21']];
  TL.st = (t) => Math.max(0, t - HOOK);                                         // battle time
  TL.frame = (t) => S.frames[Math.max(0, Math.min(S.frames.length - 1, Math.round(TL.st(t) * 30)))];
  TL.ev = (type) => S.events.filter((e) => e.type === type);
  const outs = TL.ev('out');
  TL.order = outs.map((e) => e.who);                                            // first out first
  TL.captions = [];
  outs.forEach((e) => { TL.captions.push([HOOK + e.t, `${TL.NAMES[e.who]} IS OUT`]); TL.captions.push([HOOK + e.t + 1.2, '']); });
  TL.captions.push([tWin, `${TL.NAMES[S.winner]} WINS`]); TL.captions.push([tWin + WIN, '']);
  TL.chapters = [[0, HOOK, 'Pick'], [HOOK, tWin, 'Battle'], [tWin, tWin + WIN, 'Winner'], [tWin + WIN, DUR, 'Card']];
  g.TL = TL;
})(window);
