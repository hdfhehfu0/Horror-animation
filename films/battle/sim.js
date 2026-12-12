/* =========================================================================
   COLOUR BATTLE — sim.js : the physics, run once at load (fixed 240 Hz steps,
   seeded, no Math.random) so every render worker and the sound get the same
   battle. Four balls bounce under gravity inside a ring that slowly shrinks;
   a strip of spikes runs round the ring. Hitting another ball hurts it by how
   hard you hit; the spikes hurt whoever touches them. Last ball alive wins.
   The result is whatever the physics gives; nobody picks the winner.
   ========================================================================= */
(function (g) {
  'use strict';
  function simulate(seed, o = {}) {
    let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const CX = 530, CY = 1070, R0 = 420, RMIN = 235, BR = 52, G = 1150, FPS = 30, DT = 1 / 240;
    const SPIKE_W = 0.36, SPIKE_SPEED = 0.75, K = o.K || 0.0045, SPK = o.SPK || 4, MINV = 380;
    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const arenaR = (st) => R0 - (R0 - RMIN) * sm(6, 32, st);
    const spikeA = (st) => st * SPIKE_SPEED + 1.2;
    const balls = [0, 1, 2, 3].map((i) => {
      const a = -Math.PI / 2 + i * Math.PI / 2 + (rnd() - 0.5) * 0.6, r = R0 * (0.35 + 0.2 * rnd()), va = rnd() * Math.PI * 2, sp = 520 + 200 * rnd();
      return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r, vx: Math.cos(va) * sp, vy: Math.sin(va) * sp, hp: 100, alive: true, hurt: -9, spikeCd: 0 };
    });
    const pairCd = {}, events = [], frames = [];
    let st = 0, winner = -1, tEnd = null, step = 0;
    const MAXT = o.maxT || 70;
    const hurt = (b, i, d, kind) => {
      if (!b.alive || tEnd !== null) return; const dd = Math.min(b.hp, d); b.hp -= dd; b.hurt = st;
      events.push({ t: st, type: 'dmg', who: i, amt: Math.max(1, Math.round(dd)), x: b.x, y: b.y, kind });
      if (b.hp <= 0.0001) { b.hp = 0; b.alive = false; events.push({ t: st, type: 'out', who: i, x: b.x, y: b.y }); }
    };
    while (st < MAXT) {
      if (step % 8 === 0) frames.push(balls.map((b) => [Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10, Math.ceil(b.hp), b.alive ? 1 : 0, Math.round(b.hurt * 1000) / 1000]));
      if (tEnd !== null && st > tEnd + 6) break;
      const R = arenaR(st), sa = spikeA(st), kk = K * (st > 36 ? 2 : 1), hpBefore = balls.map((b) => b.hp), aliveBefore = balls.map((b) => b.alive);
      for (const b of balls) if (b.alive) { b.vy += G * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.spikeCd -= DT; }
      balls.forEach((b, i) => {
        if (!b.alive) return;
        const dx = b.x - CX, dy = b.y - CY, d = Math.hypot(dx, dy);
        if (d > R - BR) {
          const nx = dx / d, ny = dy / d; b.x = CX + nx * (R - BR); b.y = CY + ny * (R - BR);
          const vn = b.vx * nx + b.vy * ny;
          if (vn > 0) {
            b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny;
            const sp = Math.hypot(b.vx, b.vy); if (sp < MINV) { b.vx *= MINV / sp; b.vy *= MINV / sp; }
            if (vn > 120) events.push({ t: st, type: 'wall', who: i, v: vn, x: b.x, y: b.y });
            let da = Math.atan2(ny, nx) - sa; da = Math.atan2(Math.sin(da), Math.cos(da));
            if (Math.abs(da) < SPIKE_W && b.spikeCd <= 0) { b.spikeCd = 0.35; hurt(b, i, SPK * (st > 36 ? 2 : 1), 'spike'); }
          }
        }
      });
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
        const A = balls[i], B = balls[j]; if (!A.alive || !B.alive) continue;
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
        if (d < 2 * BR && d > 1e-6) {
          const nx = dx / d, ny = dy / d, ov = (2 * BR - d) / 2;
          A.x -= nx * ov; A.y -= ny * ov; B.x += nx * ov; B.y += ny * ov;
          const rv = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
          if (rv < 0) {
            const aA = Math.max(0, A.vx * nx + A.vy * ny), aB = Math.max(0, -(B.vx * nx + B.vy * ny));
            A.vx += rv * nx; A.vy += rv * ny; B.vx -= rv * nx; B.vy -= rv * ny;
            const key = i * 4 + j;
            if (!(pairCd[key] > st)) {
              pairCd[key] = st + 0.12;
              events.push({ t: st, type: 'hit', a: i, b: j, v: -rv, x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 });
              if (aA * kk >= 1) hurt(B, j, aA * kk, 'hit');
              if (aB * kk >= 1) hurt(A, i, aB * kk, 'hit');
            }
          }
        }
      }
      let alive = balls.filter((b) => b.alive);
      if (tEnd === null && alive.length === 0) {                     // the last two fell together: the one that had more left hangs on with 1
        let k = -1; balls.forEach((b, i) => { if (aliveBefore[i] && (k < 0 || hpBefore[i] > hpBefore[k])) k = i; });
        balls[k].alive = true; balls[k].hp = 1; const ei = events.findIndex((e) => e.type === 'out' && e.who === k && e.t === st); if (ei >= 0) events.splice(ei, 1);
        alive = [balls[k]];
      }
      if (tEnd === null && alive.length <= 1) { tEnd = st; winner = alive.length ? balls.indexOf(alive[0]) : -1; events.push({ t: st, type: 'win', who: winner }); }
      st += DT; step++;
    }
    return { frames, events, tEnd, winner, CX, CY, BR, arenaR, spikeA, SPIKE_W, FPS, finalHp: balls.map((b) => Math.ceil(b.hp)) };
  }
  g.BattleSim = { simulate };
  if (typeof module !== 'undefined') module.exports = { simulate };
})(typeof window !== 'undefined' ? window : globalThis);
