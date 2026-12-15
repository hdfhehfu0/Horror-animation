/* The five Parking Puzzles episodes: layout, obstacles, cars, takes and edit.
 * Coordinates in metres (see sim.js). The screen is 1080x1920 px, so the visible
 * world is 1080/scale by 1920/scale metres.
 */
(function (root) {
  'use strict';
  const RED_GO = 6.6, BLUE2_ARRIVE = 8.8, BLUE2_GO = 12.8;
  const up = -90, down = 90, left = 180, right = 0;

  // ---------------------------------------------------------------- 1. Parallel park
  const ep1 = (() => {
    const parked = [
      { x: 11.75, y: 2.0, th: up, style: 'police' },
      { x: 11.75, y: 7.3, th: up, style: 'police' },
      { x: 11.75, y: 19.0, th: up, style: 'taxi' },
      { x: 11.75, y: 24.1, th: up, style: 'taxi' },
    ];
    const toAxle = (c) => ({ x: c.x - Math.cos(c.th * Math.PI / 180) * 1.35, y: c.y - Math.sin(c.th * Math.PI / 180) * 1.35, th: c.th * Math.PI / 180 });
    const start = [8.4, 26.0, up];
    const driveIn = { to: [8.4, 8.6, up], v: 8, acc: 6, dec: 6 };
    return {
      id: 1, slug: 'ep1-parallel-park', title: 'PARALLEL PARKING', level: 'LEVEL 14', scale: 80,
      scene: 'lot', wheel: true, endCard: 'Could you park it first try?',
      parked,
      obstacles: [...parked.map((c) => ({ car: toAxle(c), style: c.style })), { rect: [12.95, -5, 16, 30] }],
      takes: [
        { id: 'A', actors: [{ id: 'red', style: 'red', collide: true, start, legs: [driveIn, { wait: 0.25 }, { to: [11.55, 17.6, up], dir: -1, v: 2.86, k: 1.1 }] }] },
        { id: 'B', actors: [{ id: 'red', style: 'red', collide: true, start, legs: [driveIn, { wait: 0.25 }, { to: [11.65, 12.4, up], dir: -1, v: 2.6, k: 1.3 }] }] },
        { id: 'C', actors: [{ id: 'red', style: 'red', collide: true, goal: { rect: [10.9, 11.8, 12.0, 14.2], th: up }, start, legs: [driveIn, { wait: 0.25 }, { to: [11.45, 15.75, up], dir: -1, v: 2.6, k: 1.0 }, { wait: 0.25 }, { to: [11.45, 14.6, up], v: 1.04 }] }], tail: 1.4 },
      ],
      sequence: null, // filled below once the take timings are known
      checkpoint: null,
    };
  })();

  // ---------------------------------------------------------------- 2. Narrow road, oncoming traffic
  const ep2 = (() => {
    const cx = 10, laneR = 11.45, laneL = 8.55, V = 5.6;
    const P = (x, y, th, v) => ({ to: [x, y, th], v: v || V });
    const red = (legs, goal) => ({ id: 'red', style: 'red', collide: true, start: [laneR, 45, up], legs, goal });
    const downPath = [P(laneL, 1.2, down), P(cx, 6.2, down), P(cx, 10.2, down), P(laneL, 15.2, down)];
    const blue1 = { id: 'blue1', style: 'blue', collide: false, start: [laneL, -1.0, down], legs: [...downPath, P(laneL, 18.2, down), P(cx, 23.2, down), P(cx, 27.2, down), P(laneL, 32.2, down), P(laneL, 52, down)] };
    // blue2 reaches the top narrow section, gives way to the red car, then carries on
    const blue2 = (arrive, go) => ({ id: 'blue2', style: 'blue', collide: false, start: [laneL, -7, down], legs: [{ at: arrive }, { to: [laneL, -0.6, down], v: 4.5, dec: 3.5 }, { at: go }, { to: [laneL, 1.2, down], v: 4.5 }, ...downPath.slice(1), P(laneL, 52, down)] });
    const upPath = [P(laneR, 35.8, up), P(cx, 30.8, up), P(cx, 26.8, up), P(laneR, 21.8, up), P(laneR, 18.8, up), P(cx, 13.8, up), P(cx, 9.8, up), P(laneR, 4.8, up), P(laneR, -10, up, 6.5)];
    return {
      id: 2, slug: 'ep2-narrow-road', title: 'WHO GOES FIRST?', level: 'LEVEL 27', scale: 48, camY: -1.6,
      scene: 'road', wheel: true, endCard: 'Would you have waited?',
      road: { cx, wide: 7.0, narrow: 3.6, pinches: [[8, 12], [25, 29]], taper: 5 },
      stopLines: [{ x0: cx, x1: cx + 3.5, y: 34.4 }, { x0: cx - 3.5, x1: cx, y: 3.1 }],
      signs: [{ x: 15.2, y: 35.6, kind: 'giveway' }, { x: 15.2, y: 19.8, kind: 'priority' }, { x: 4.8, y: 1.8, kind: 'giveway' }, { x: 4.8, y: 17.5, kind: 'priority' }],
      obstacles: [],
      takes: [
        { id: 'A', actors: [red(upPath.slice(0, 3).map((l) => ({ ...l, v: 6.5 })).concat([P(cx, 20, up, 6.5)])), blue1] },
        { id: 'B', tail: 0.2, actors: [red([{ to: [laneR, 38.0, up], v: 6, dec: 3.4 }, { at: RED_GO }, ...upPath], { passY: 6.5 }), blue1, blue2(BLUE2_ARRIVE, BLUE2_GO)] },
      ],
    };
  })();

  // ---------------------------------------------------------------- 3. Red vs blue
  const ep3 = (() => {
    const spots = [], parked = [];
    const sw = 2.7, y0 = -1.0;
    const freeL = 4, freeR = 9;
    const styles = ['taxi', 'white', 'taxi', 'white', 'white', 'taxi'];
    for (let i = 0; i < 16; i++) {
      const y = y0 + i * sw + sw / 2;
      spots.push({ side: 'L', y }, { side: 'R', y });
      if (i !== freeL) parked.push({ x: 4.85, y, th: (i * 7) % 3 ? left : right, style: styles[i % 6] });
      if (i !== freeR) parked.push({ x: 16.75, y, th: (i * 5) % 3 ? right : left, style: styles[(i + 3) % 6] });
    }
    const toAxle = (c) => ({ x: c.x - Math.cos(c.th * Math.PI / 180) * 1.35, y: c.y - Math.sin(c.th * Math.PI / 180) * 1.35, th: c.th * Math.PI / 180 });
    const yL = y0 + freeL * sw + sw / 2, yR = y0 + freeR * sw + sw / 2;
    return {
      id: 3, slug: 'ep3-red-vs-blue', title: 'RED OR BLUE?', level: 'LEVEL 33', scale: 50,
      scene: 'aisle', wheel: false, trails: true, spots, sw, parked, free: [{ x: 4.85, y: yL }, { x: 16.75, y: yR }],
      obstacles: [...parked.map((c) => ({ car: toAxle(c), style: c.style })), { rect: [-3, -5, 2.25, 45] }, { rect: [19.35, -5, 26, 45] }],
      takes: [
        { id: 'A', tail: 0.6, actors: [
          { id: 'red', style: 'red', collide: true, goal: { rect: [3.5, yL - 0.6, 6.3, yL + 0.6], th: left }, start: [12.9, 42.5, up], legs: [{ to: [12.9, yL + 7.4, up], v: 6.5 }, { to: [6.2, yL, left], v: 2.6, k: 1.45 }, { to: [5.95, yL, left], v: 0.6 }] },
          { id: 'blue', style: 'blue', collide: true, goal: { rect: [15.3, yR - 0.6, 18.2, yR + 0.6], th: left }, start: [10.2, 48.5, up], legs: [{ to: [10.2, yR + 1.2, up], v: 5.5 }, { to: [10.0, yR - 3.0, -115], v: 2.4, k: 1.0 }, { wait: 0.3 }, { to: [17.95, yR, left], dir: -1, v: 2.0, k: 1.1 }] },
        ] },
      ],
    };
  })();

  // ---------------------------------------------------------------- 4. Reverse into a garage
  const ep4 = (() => {
    const gy0 = 11.9, gy1 = 15.1;     // garage door opening (y)
    const start = [10.3, -2.5, down];
    const driveIn = { to: [10.15, 19.1, down], v: 8, acc: 6, dec: 6 };
    return {
      id: 4, slug: 'ep4-garage', title: 'REVERSE INTO THE GARAGE', level: 'LEVEL 41', scale: 70,
      scene: 'garage', wheel: true, endCard: 'How many tries would you need?', garage: { x0: 0.6, x1: 6.9, y0: gy0, y1: gy1, wall: 0.3, house: [0.0, 5.0, 6.9, 22.5] },
      lane: [7.0, 13.2],
      obstacles: [
        { rect: [0.0, 5.0, 6.9, gy0] }, { rect: [0.0, gy1, 6.9, 22.5] }, { rect: [0.0, gy0, 0.6, gy1] },
        { rect: [13.25, -5, 20, 40] },
        { car: { x: 11.6, y: 26.6, th: -Math.PI / 2 }, style: 'white' },
      ],
      takes: [
        { id: 'A', actors: [{ id: 'red', style: 'red', collide: true, start, legs: [driveIn, { wait: 0.25 }, { to: [3.4, 12.9, right], dir: -1, v: 2.6, k: 0.75 }] }] },
        { id: 'B', actors: [{ id: 'red', style: 'red', collide: true, start, legs: [driveIn, { wait: 0.25 }, { to: [3.4, 12.2, right], dir: -1, v: 2.6, k: 1.7 }] }] },
        { id: 'C', tail: 1.4, actors: [{ id: 'red', style: 'red', collide: true, goal: { rect: [3.0, 12.9, 4.9, 14.1], th: right }, start, legs: [driveIn, { wait: 0.25 }, { to: [7.2, 13.5, right], dir: -1, v: 2.47, k: 1.0 }, { to: [2.35, 13.5, right], dir: -1, v: 2.08 }] }] },
      ],
    };
  })();

  // ---------------------------------------------------------------- 5. Dead end: turn around
  const ep5 = (() => {
    const start = [7.7, 28.5, up];
    const driveIn = { to: [7.7, 13.6, up], v: 8, acc: 6, dec: 6 };
    return {
      id: 5, slug: 'ep5-dead-end', title: 'TURN AROUND', level: 'LEVEL 52', scale: 70, camY: -3.6,
      scene: 'deadend', wheel: true, endCard: 'One move or three?', road: [3.6, 11.8], endY: 3.2,
      obstacles: [{ rect: [-5, -5, 3.6, 40] }, { rect: [11.8, -5, 20, 40] }, { rect: [-5, -5, 20, 3.2] }],
      takes: [
        { id: 'A', actors: [{ id: 'red', style: 'red', collide: true, start, legs: [driveIn, { wait: 0.2 }, { to: [8.6, 6.4, 0], v: 3.9, k: 1.0 }, { to: [6.6, 12.5, 160], v: 3.9, k: 1.0 }] }] },
        { id: 'B', tail: 0.2, actors: [{ id: 'red', style: 'red', collide: true, goal: { passYdown: 21.5, after: 9 }, start, legs: [driveIn, { wait: 0.2 }, { to: [7.6, 7.4, -20], v: 3.12, k: 1.0 }, { wait: 0.25 }, { to: [5.6, 8.6, 50], dir: -1, v: 2.6, k: 1.0 }, { wait: 0.25 }, { to: [7.6, 17.5, down], v: 4.16, k: 1.0 }, { to: [7.6, 34, down], v: 5.5 }] }] },
      ],
    };
  })();

  const three = [{ take: 'A' }, { rewind: 'A', to: 'mark0', speed: 4 }, { take: 'B', from: 'mark0' }, { rewind: 'B', to: 'mark0', speed: 4 }, { take: 'C', from: 'mark0' }, { hold: 2.4, card: 'end' }];
  ep1.sequence = three;
  ep2.sequence = [{ take: 'A' }, { rewind: 'A', to: 0, speed: 3 }, { take: 'B' }, { hold: 2.4, card: 'end' }];
  ep2.takes[1].duration = 15.0;
  ep3.sequence = [{ take: 'A' }, { hold: 3.0, card: 'redblue' }];
  ep4.sequence = three;
  ep5.sequence = [{ take: 'A' }, { rewind: 'A', to: 'mark0', speed: 4 }, { take: 'B', from: 'mark0', to: 14.4 }, { hold: 2.4, card: 'end' }];
  const EPISODES = [ep1, ep2, ep3, ep4, ep5];
  if (typeof module !== 'undefined') module.exports = EPISODES; else root.EPISODES = EPISODES;
})(typeof window !== 'undefined' ? window : globalThis);
