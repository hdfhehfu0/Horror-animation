/* =========================================================================
   THE LIGHTHOUSE — core.js
   A 7-part story series in the format of the owner's TikTok reference
   ("The neighbour", Part.3): a flat 2D-animated picture strip across the
   middle of a 9:16 frame, the same picture enlarged and blurred behind it, a
   white rounded title label above the strip and a "Part.N" label below it,
   small outlined subtitles burned into the strip (white for the narrator, red
   for a character speaking), a "DAY N" card to open, infographic cards, and a
   red cliffhanger card at the end.
   Each part's voices and captions come from films/light/p<N>/lines.js
   (prep_voices.py); scene times are tied to its marks (sentence starts).
   Requires js/core.js first (it provides U).
   ========================================================================= */
(function (g) {
  'use strict';
  const { U } = g;
  const PART = g.LH_PART, DUR = g.LH_DURATION, M = g.LH_MARKS, LINES = g.LH_LINES;
  const TL = { W: 1080, H: 1920, FPS: 30, DURATION: DUR, TITLE: `The lighthouse, Part ${PART}`, SLUG: `lighthouse-${PART}`, POSTER: 10 };
  TL.PART = PART; TL.M = M;
  // the layout, measured from the reference (720x1280) and scaled by 1.5
  TL.BAND = { x: 0, y: 633, w: 1080, h: 654 };
  TL.LABEL = { title: 'The lighthouse', titleBottom: 627, partTop: 1290, h: 93, font: 62, pad: 34, r: 13 };
  TL.SUB = { y: 603, font: 29, stroke: 6, red: '#ff2b2b' };

  // captions, one sentence at a time (they sit inside the strip, so they are also in the blurred background)
  TL.blocks = LINES.map(([a, b, voice, text], i) => {
    const next = i + 1 < LINES.length ? LINES[i + 1][0] : DUR;
    return { kind: voice, text, t0: Math.max(0, a - 0.05), t1: Math.min(b + 0.35, next - 0.05) };
  });
  TL.captions = [];
  TL.blocks.forEach((b) => { TL.captions.push([b.t0, b.text]); TL.captions.push([b.t1, '']); });
  TL.captions.sort((x, y) => x[0] - y[0]);

  // the scenes of each part: [start, name]; each runs until the next one starts
  const SCENES = {
    1: [[0, 'day'], [M.n2 - 0.25, 'jetty'], [M.tom1 - 0.1, 'tom'], [M.n4 - 0.05, 'boatAway'], [M.n5 - 0.2, 'inside'],
        [M.n7 - 0.1, 'rules'], [M.n14 - 0.2, 'supplies'], [M.n16 - 0.2, 'lampOn'], [M.n17 - 0.15, 'beam'], [M.n18 - 0.15, 'radioRoom'],
        [M.arne1 - 0.1, 'radioClose'], [M.n20 - 0.25, 'rocksFigure'], [M.n22 - 0.45, 'end']],
    2: [[0, 'day'], [M.n2 - 0.25, 'rocksMorning'], [M.n2 + 1.2, 'lanternFind'], [M.n3 - 0.15, 'radioDay'], [M.tom1 + 0.9, 'radioDayClose'], [M.n4 - 0.2, 'logbook'],
        [M.n6 - 1.25, 'lampOn'], [M.n6 - 0.1, 'doorBelow'], [M.door1 - 0.15, 'doorClose'], [M.n7 - 0.2, 'windowLook'], [M.n8 - 0.45, 'end']],
    // Part 3 (narration: 1 You don't open the door. 2 At dawn, the knocking stops. 3 Outside, the snow is untouched. 4 No footprints.
    //  5 But at the foot of the stairs, there is seawater. 6 A trail of it... 7 going up. 8 To the lamp room. 9 You follow it.
    //  10 The window is open. 11 And written in the frost on the glass... 12 Keeper. 13 Let me in.)
    3: [[0, 'day'], [M.n2 - 0.25, 'doorDawn'], [M.n3 - 0.2, 'snowOutside'], [M.n5 - 0.2, 'stairsWater'], [M.n9 - 0.2, 'lampRoom'],
        [M.n11 - 0.2, 'frostGlass'], [(M.n13 || 0) + 2.4, 'end']],
  };
  TL.scenes = SCENES[PART];
  TL.sceneAt = (t) => { let k = 0; while (k + 1 < TL.scenes.length && t >= TL.scenes[k + 1][0]) k++; const s = TL.scenes[k], e = k + 1 < TL.scenes.length ? TL.scenes[k + 1][0] : DUR; return { name: s[1], t0: s[0], t1: e, k: U.clamp((t - s[0]) / (e - s[0])), lt: t - s[0] }; };
  TL.DAY = `DAY ${PART}`;
  TL.END = { 1: 'WHO IS ON THE ROCKS?', 2: 'WHO IS KNOCKING?', 3: 'WHO WAS INSIDE?' }[PART];
  // the supplies card: [lamp oil nights left, food days left] out of 14 and 7
  TL.SUPPLIES = { 1: [14, 7], 2: [13, 6], 3: [12, 5], 4: [11, 4], 5: [10, 3], 6: [9, 2], 7: [8, 1] }[PART];
  // the three knocks on the door come just before the voice behind it
  if (M.door1) TL.KNOCKS = [M.door1 - 2.45, M.door1 - 1.6, M.door1 - 0.75];
  TL.chapters = TL.scenes.map(([t, n]) => [t, Math.min(DUR, t + 1), n]);
  g.TL = TL;
})(window);
