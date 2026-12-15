/* Parking Puzzles: simulation core (runs in the browser and in Node).
 *
 * World units are metres, y points down the screen, headings are in degrees
 * (0 = right, 90 = down, -90 = up). Every car is driven along "legs": a leg is a
 * cubic Hermite curve from the car's current pose to a target pose, driven forwards
 * (dir +1) or in reverse (dir -1). The pose is the rear axle, so the body follows the
 * path the way a real car does, and the front-wheel angle is derived from curvature.
 *
 * A "take" simulates every actor from t=0 and stops the player when it touches
 * anything (a crash). An episode is a sequence of takes, rewinds and holds; the
 * composer turns that into a frame list plus the sound-event list the mixer reads.
 */
(function (root) {
  'use strict';
  const FPS = 30;
  const CAR = { L: 4.5, W: 1.9, REAR: 0.9, WB: 2.7 };   // length, width, rear overhang, wheelbase
  const D2R = Math.PI / 180;

  // ---------- geometry
  function carBox(p, dims) {
    const d = dims || CAR, c = Math.cos(p.th), s = Math.sin(p.th);
    const off = d.L / 2 - d.REAR;
    return { cx: p.x + c * off, cy: p.y + s * off, hl: d.L / 2, hw: d.W / 2, th: p.th };
  }
  function corners(b) {
    const c = Math.cos(b.th), s = Math.sin(b.th), out = [];
    for (const [u, v] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
      out.push([b.cx + c * u * b.hl - s * v * b.hw, b.cy + s * u * b.hl + c * v * b.hw]);
    }
    return out;
  }
  function rectBox(x0, y0, x1, y1) { return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, hl: Math.abs(x1 - x0) / 2, hw: Math.abs(y1 - y0) / 2, th: 0 }; }
  function overlap(a, b) {
    const A = corners(a), B = corners(b);
    for (const th of [a.th, a.th + Math.PI / 2, b.th, b.th + Math.PI / 2]) {
      const ax = Math.cos(th), ay = Math.sin(th);
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (const [x, y] of A) { const p = x * ax + y * ay; a0 = Math.min(a0, p); a1 = Math.max(a1, p); }
      for (const [x, y] of B) { const p = x * ax + y * ay; b0 = Math.min(b0, p); b1 = Math.max(b1, p); }
      if (a1 < b0 || b1 < a0) return false;
    }
    return true;
  }
  function inside(pt, b) {
    const dx = pt[0] - b.cx, dy = pt[1] - b.cy, c = Math.cos(b.th), s = Math.sin(b.th);
    return Math.abs(dx * c + dy * s) <= b.hl + 1e-6 && Math.abs(-dx * s + dy * c) <= b.hw + 1e-6;
  }
  function segDist(p, a, b) {
    const vx = b[0] - a[0], vy = b[1] - a[1], wx = p[0] - a[0], wy = p[1] - a[1];
    const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / (vx * vx + vy * vy)));
    return Math.hypot(wx - t * vx, wy - t * vy);
  }
  function boxDist(a, b) {
    if (overlap(a, b)) return 0;
    const A = corners(a), B = corners(b); let m = Infinity;
    for (let i = 0; i < 4; i++) for (const p of A) m = Math.min(m, segDist(p, B[i], B[(i + 1) % 4]));
    for (let i = 0; i < 4; i++) for (const p of B) m = Math.min(m, segDist(p, A[i], A[(i + 1) % 4]));
    return m;
  }
  function contactPoint(a, b) {
    const pts = corners(a).filter((p) => inside(p, b)).concat(corners(b).filter((p) => inside(p, a)));
    if (pts.length) return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
    return [(a.cx + b.cx) / 2, (a.cy + b.cy) / 2];
  }

  // ---------- legs -> dense arc-length samples
  function buildLegs(start, legs) {
    // each built leg: { pts:[{x,y,th,d}] (d = arc length), len, dir, v, wait, at }
    let pose = { x: start[0], y: start[1], th: start[2] * D2R };
    const out = [];
    for (const lg of legs) {
      const dir = lg.dir || 1;
      if (lg.wait != null || lg.at != null) { out.push({ waitOnly: true, wait: lg.wait || 0, at: lg.at, pose: { ...pose } }); if (!lg.to) continue; }
      const to = lg.to, th1 = to[2] * D2R;
      const dist = Math.hypot(to[0] - pose.x, to[1] - pose.y);
      const k0 = (lg.k0 != null ? lg.k0 : (lg.k != null ? lg.k : 1.0)) * dist;
      const k1 = (lg.k1 != null ? lg.k1 : (lg.k != null ? lg.k : 1.0)) * dist;
      const m0 = [Math.cos(pose.th) * dir * k0, Math.sin(pose.th) * dir * k0];
      const m1 = [Math.cos(th1) * dir * k1, Math.sin(th1) * dir * k1];
      const N = 400, pts = [];
      let d = 0, px = pose.x, py = pose.y;
      for (let i = 0; i <= N; i++) {
        const t = i / N, t2 = t * t, t3 = t2 * t;
        const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
        const x = h00 * pose.x + h10 * m0[0] + h01 * to[0] + h11 * m1[0];
        const y = h00 * pose.y + h10 * m0[1] + h01 * to[1] + h11 * m1[1];
        const dx = (6 * t2 - 6 * t) * pose.x + (3 * t2 - 4 * t + 1) * m0[0] + (-6 * t2 + 6 * t) * to[0] + (3 * t2 - 2 * t) * m1[0];
        const dy = (6 * t2 - 6 * t) * pose.y + (3 * t2 - 4 * t + 1) * m0[1] + (-6 * t2 + 6 * t) * to[1] + (3 * t2 - 2 * t) * m1[1];
        let th = Math.atan2(dy, dx); if (dir < 0) th += Math.PI;
        if (dist < 1e-6) th = pose.th;
        d += Math.hypot(x - px, y - py); px = x; py = y;
        pts.push({ x, y, th, d });
      }
      // unwrap headings
      for (let i = 1; i < pts.length; i++) { while (pts[i].th - pts[i - 1].th > Math.PI) pts[i].th -= 2 * Math.PI; while (pts[i].th - pts[i - 1].th < -Math.PI) pts[i].th += 2 * Math.PI; }
      // steering from curvature: dth/ds_signed = tan(delta)/WB
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 3)], b = pts[Math.min(pts.length - 1, i + 3)];
        const ds = (b.d - a.d) * dir;
        pts[i].delta = ds !== 0 ? Math.max(-0.62, Math.min(0.62, Math.atan(CAR.WB * (b.th - a.th) / ds))) : 0;
      }
      out.push({ pts, len: d, dir, v: lg.v || 3, acc: lg.acc || 2.6, dec: lg.dec || lg.acc || 3.2, tag: lg.tag });
      pose = { x: to[0], y: to[1], th: pts[pts.length - 1].th };
    }
    return out;
  }
  function samplePts(pts, s) {
    // binary search by arc length
    let lo = 0, hi = pts.length - 1;
    if (s <= 0) return pts[0]; if (s >= pts[hi].d) return pts[hi];
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].d < s) lo = m; else hi = m; }
    const a = pts[lo], b = pts[hi], f = (s - a.d) / (b.d - a.d || 1);
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, th: a.th + (b.th - a.th) * f, delta: a.delta + (b.delta - a.delta) * f };
  }
  // trapezoid speed profile: returns s(t) and v(t) for a leg
  function legProfile(len, v, acc, dec) {
    const ta = v / acc, td = v / dec, sa = v * ta / 2, sd = v * td / 2;
    if (sa + sd >= len) { // triangle
      const vp = Math.sqrt(2 * len * acc * dec / (acc + dec)), t1 = vp / acc, t2 = vp / dec;
      return { T: t1 + t2, at: (t) => t < t1 ? [acc * t * t / 2, acc * t] : [len - dec * (t1 + t2 - t) ** 2 / 2, dec * (t1 + t2 - t)] };
    }
    const tc = (len - sa - sd) / v;
    return { T: ta + tc + td, at: (t) => t < ta ? [acc * t * t / 2, acc * t] : t < ta + tc ? [sa + v * (t - ta), v] : [len - dec * (ta + tc + td - t) ** 2 / 2, dec * (ta + tc + td - t)] };
  }
  // continuous speed profile over a run of same-direction legs (forward/backward passes)
  function runProfile(legs) {
    const pts = []; let off = 0;
    for (const lg of legs) {
      for (const p of lg.pts) { const q = { ...p, d: p.d + off, vlim: lg.v, acc: lg.acc, dec: lg.dec }; if (pts.length) { const pr = pts[pts.length - 1].th; while (q.th - pr > Math.PI) q.th -= 2 * Math.PI; while (q.th - pr < -Math.PI) q.th += 2 * Math.PI; } pts.push(q); }
      off += lg.len;
    }
    const L = off, ds = 0.04, n = Math.max(2, Math.ceil(L / ds)), step = L / n;
    const vl = [], v = new Float64Array(n + 1), tt = new Float64Array(n + 1);
    let j = 0;
    for (let i = 0; i <= n; i++) { const s = i * step; while (j < pts.length - 1 && pts[j + 1].d < s) j++; vl.push(pts[j]); }
    v[0] = 0;
    for (let i = 1; i <= n; i++) v[i] = Math.min(vl[i].vlim, Math.sqrt(v[i - 1] ** 2 + 2 * vl[i].acc * step));
    v[n] = 0;
    for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * vl[i].dec * step));
    for (let i = 1; i <= n; i++) tt[i] = tt[i - 1] + 2 * step / Math.max(1e-3, v[i - 1] + v[i]);
    return {
      T: tt[n], pts,
      at: (t) => { // -> [s, v]
        if (t <= 0) return [0, 0]; if (t >= tt[n]) return [L, 0];
        let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tt[m] < t) lo = m; else hi = m; }
        const f = (t - tt[lo]) / (tt[hi] - tt[lo]);
        return [(lo + f) * step, v[lo] + (v[hi] - v[lo]) * f];
      },
    };
  }
  // actor timeline: function t -> {x,y,th,delta,v(signed),dir}
  function actorTrack(actor) {
    const legs = buildLegs(actor.start, actor.legs || []);
    const segs = [], marks = []; let t = 0;
    let pose = { x: actor.start[0], y: actor.start[1], th: actor.start[2] * D2R, delta: 0 };
    let i = 0;
    while (i < legs.length) {
      const lg = legs[i];
      if (lg.waitOnly) {
        const T = lg.at != null ? Math.max(0, lg.at - t) : lg.wait;
        if (T > 0) segs.push({ t0: t, t1: t + T, hold: { ...pose } });
        marks.push(t); t += T; i++; continue;
      }
      const run = [lg]; i++;
      while (i < legs.length && !legs[i].waitOnly && legs[i].dir === lg.dir) run.push(legs[i++]);
      const pr = runProfile(run);
      segs.push({ t0: t, t1: t + pr.T, pr, dir: lg.dir });
      t += pr.T; const e = pr.pts[pr.pts.length - 1]; pose = { x: e.x, y: e.y, th: e.th, delta: e.delta };
    }
    const end = { ...pose };
    const fn = (tt) => {
      for (const sg of segs) {
        if (tt < sg.t0 || tt > sg.t1) continue;
        if (sg.hold) return { ...sg.hold, v: 0, dir: 0 };
        const [s, v] = sg.pr.at(tt - sg.t0), p = samplePts(sg.pr.pts, s);
        return { x: p.x, y: p.y, th: p.th, delta: p.delta, v: v * sg.dir, dir: sg.dir };
      }
      if (segs.length && tt < segs[0].t0) return { ...pose, v: 0, dir: 0 };
      return { ...end, v: 0, dir: 0 };
    };
    fn.duration = t; fn.marks = marks;
    return fn;
  }

  // ---------- a take: simulate all actors on the 30 fps grid (with 4x sub-steps for contacts)
  function simulateTake(ep, take) {
    const actors = take.actors.map((a) => ({ ...a, track: actorTrack(a) }));
    const statics = (ep.obstacles || []).map((o) => o.box || (o.car ? carBox(o.car, o.dims) : rectBox(...o.rect)));
    const dur = take.duration != null ? take.duration : Math.max(...actors.map((a) => a.track.duration)) + (take.tail != null ? take.tail : 0.6);
    const frames = [], events = [];
    const frozen = {};     // actor id -> pose
    let crashT = null;
    const SUB = 4, N = Math.ceil(dur * FPS);
    const pose = (a, t) => frozen[a.id] ? { ...frozen[a.id], v: 0, dir: 0, delta: frozen[a.id].delta } : a.track(t);
    for (let f = 0; f <= N; f++) {
      for (let k = (f === 0 ? SUB : 1); k <= SUB; k++) {
        const t = (f - 1 + k / SUB) / FPS;
        if (crashT != null || t < 0) continue;
        for (const a of actors) {
          if (!a.collide || frozen[a.id]) continue;
          const p = pose(a, t), b = carBox(p);
          let hit = null, other = null;
          for (let i = 0; i < statics.length && !hit; i++) if (overlap(b, statics[i])) { hit = statics[i]; other = 'static:' + i; }
          for (const o of actors) if (!hit && o !== a && overlap(b, carBox(pose(o, t)))) { hit = carBox(pose(o, t)); other = o.id; }
          if (hit) {
            crashT = t; frozen[a.id] = p;
            if (other && !other.startsWith('static')) frozen[other] = pose(actors.find((o) => o.id === other), t);
            const cp = contactPoint(b, hit);
            events.push({ type: 'crash', t, x: cp[0], y: cp[1], speed: Math.abs(p.v), actor: a.id, other });
          }
        }
      }
      const t = f / FPS, fr = { t, actors: {} };
      for (const a of actors) fr.actors[a.id] = pose(a, t);
      frames.push(fr);
      if (crashT != null && t > crashT + (take.crashHold || 1.1)) break;
    }
    // trails (rear-axle path so far) and proximity for parking sensors
    for (const a of actors) {
      let minD = Infinity;
      for (const fr of frames) {
        const p = fr.actors[a.id], b = carBox(p);
        let d = Infinity;
        if (a.collide) {
          for (const s of statics) d = Math.min(d, boxDist(b, s));
          for (const o of actors) if (o !== a) d = Math.min(d, boxDist(b, carBox(fr.actors[o.id])));
        }
        p.near = d; minD = Math.min(minD, d);
      }
      a.minClear = minD;
    }
    // success: the player reaches its goal without a crash
    for (const a of actors) {
      if (!a.goal || crashT != null) continue;
      const g = a.goal;
      for (const fr of frames) {
        const p = fr.actors[a.id], b = carBox(p);
        const ok = g.rect ? inside([b.cx, b.cy], rectBox(...g.rect)) && (g.th == null || Math.abs(((p.th / D2R - g.th) % 360 + 540) % 360 - 180) < (g.tol || 6)) && (g.moving || Math.abs(p.v) < 0.05)
          : g.passY != null ? b.cy < g.passY : g.passYdown != null ? b.cy > g.passYdown : false;
        if (ok && (g.after == null || fr.t >= g.after)) { events.push({ type: 'success', t: fr.t, actor: a.id, x: b.cx, y: b.cy }); break; }
      }
    }
    return { frames, events, crashT, actors, duration: frames[frames.length - 1].t };
  }

  // ---------- compose an episode into a global frame list + sound events
  function compose(ep) {
    const takes = {};
    for (const tk of ep.takes) takes[tk.id] = simulateTake(ep, tk);
    const out = [], ev = [];
    let attempt = 0;
    const tm = (v, take) => typeof v === 'string' ? takes[take].actors.find((a) => a.id === (ep.player || 'red')).track.marks[+v.replace('mark', '')] : v;
    const T = () => out.length / FPS;
    for (const step of ep.sequence) {
      if (step.take) {
        const tk = takes[step.take]; attempt = step.attempt || attempt + 1;
        const from = Math.round((tm(step.from, step.take) || 0) * FPS), to = step.to != null ? Math.round(tm(step.to, step.take) * FPS) : tk.frames.length - 1;
        const t0 = T() - from / FPS;
        for (const e of tk.events) if (e.t >= from / FPS - 1e-6 && e.t <= to / FPS + 1e-6) ev.push({ ...e, t: t0 + e.t, take: step.take });
        if (step.label) ev.push({ type: 'label', t: T(), text: step.label });
        for (let i = from; i <= to; i++) out.push({ take: step.take, i, mode: 'play', attempt, startT: t0, label: step.label });
      } else if (step.rewind) {
        const tk = takes[step.rewind], from = tk.frames.length - 1, to = Math.round((tm(step.to, step.rewind) || 0) * FPS);
        const sp = step.speed || 3, n = Math.max(2, Math.round((from - to) / sp));
        ev.push({ type: 'rewind', t: T(), dur: n / FPS });
        for (let k = 0; k <= n; k++) out.push({ take: step.rewind, i: Math.round(from - (from - to) * (k / n)), mode: 'rewind', attempt, rk: k / n });
      } else if (step.hold) {
        const last = out[out.length - 1], n = Math.round(step.hold * FPS);
        if (step.card) ev.push({ type: 'card', t: T(), card: step.card });
        for (let k = 0; k < n; k++) out.push({ ...last, mode: 'hold', card: step.card, ck: k / n, cardT: k / FPS });
      }
    }
    // the player's motion per output frame, for the engine / tyre / sensor sounds
    const tel = out.map((o) => {
      const fr = takes[o.take].frames[o.i], r = {};
      for (const id in fr.actors) { const a = fr.actors[id]; r[id] = { v: o.mode === 'play' ? a.v : 0, near: a.near, delta: a.delta, dir: a.dir }; }
      return { mode: o.mode, a: r };
    });
    return { takes, frames: out, events: ev.sort((a, b) => a.t - b.t), tel, duration: out.length / FPS };
  }

  const API = { FPS, CAR, D2R, carBox, corners, rectBox, overlap, boxDist, buildLegs, actorTrack, simulateTake, compose };
  if (typeof module !== 'undefined') module.exports = API; else root.PSIM = API;
})(typeof window !== 'undefined' ? window : globalThis);
