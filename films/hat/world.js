/* =========================================================================
   IN THIS TOWN, LIES MAKE HATS GROW — world.js : the blocky 3D town (three.js).
   Everyone is built from boxes and wears a hat pulled down to the eyes, so no
   eyes are ever shown. Sets: the street and square with the clock tower, a
   classroom, a living room with a ceiling fan, a shop (inside and out), a
   rooftop at night. Hats grow on cue from TL.GROW.
   ========================================================================= */
(function (g) {
  'use strict';
  const { TL, THREE, U } = g, W = TL.W, HT = TL.H;
  let renderer, scene, camera, hemi, key, canvas, stars, sky;
  const C = {};                                                   // characters and moving parts
  const MAT = {}, mat = (c, e) => MAT[c + (e || '')] || (MAT[c + (e || '')] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, emissive: e ? c : '#000000', emissiveIntensity: e ? 0.35 : 0 }));
  function add(geo, c, x, y, z, p, e) { const m = new THREE.Mesh(geo, typeof c === 'string' ? mat(c, e) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (p || scene).add(m); return m; }
  const box = (w, h, d, c, x = 0, y = 0, z = 0, p, e) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, p, e);
  const cyl = (r1, r2, h, c, x = 0, y = 0, z = 0, p, seg = 28) => add(new THREE.CylinderGeometry(r1, r2, h, seg), c, x, y, z, p);
  const grp = (x = 0, y = 0, z = 0, p) => { const q = new THREE.Group(); q.position.set(x, y, z); (p || scene).add(q); return q; };
  function tex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
  const texMat = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 });
  const R = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

  /* ---------------- people: boxes, a mouth, and a hat brim at the eyes ---------------- */
  function person(o) {
    const p = grp(o.x, o.y || 0, o.z, o.parent); p.rotation.y = o.ry || 0;
    const leg = (x) => { const q = grp(x, 2, 0, p); box(0.95, 2, 1, o.pants, 0, -1, 0, q); box(1, 0.35, 1.15, '#2b2b2b', 0, -1.85, 0.08, q); return q; };
    const arm = (x) => { const q = grp(x, 3.9, 0, p); box(0.9, 1.6, 0.95, o.shirt, 0, -0.75, 0, q); box(0.85, 0.5, 0.9, o.skin, 0, -1.8, 0, q); return q; };
    const legL = leg(-0.5), legR = leg(0.5), armL = arm(-1.47), armR = arm(1.47);
    box(2, 2, 1, o.shirt, 0, 3, 0, p);
    if (o.tie) box(0.3, 1.4, 0.05, o.tie, 0, 3.2, 0.53, p);
    if (o.sash) { const s = box(0.4, 2.6, 0.06, o.sash, 0, 3, 0.54, p); s.rotation.z = 0.7; }
    const head = grp(0, 4.65, 0, p);
    box(1.3, 1.3, 1.3, o.skin, 0, 0, 0, head);
    const shade = new THREE.Color(o.skin).multiplyScalar(0.62).getStyle();
    box(1.31, 0.3, 1.31, shade, 0, 0.12, 0, head);                                         // the brim's shadow where the eyes would be
    const mouth = box(0.4, 0.08, 0.04, '#4a2620', 0, -0.33, 0.66, head);
    const hat = grp(0, 0.27, 0, head), crown = grp(0, 0, 0, hat), hc = o.hatCol;
    if (o.hat === 'cap') { box(1.44, 0.68, 1.44, hc, 0, 0.34, 0, crown); box(1.44, 0.09, 0.85, hc, 0, 0.02, 1.1, hat); box(0.25, 0.12, 0.25, '#ffffff', 0, 0.74, 0, crown); }
    else if (o.hat === 'top') { cyl(1.25, 1.25, 0.1, hc, 0, 0.02, 0, hat); cyl(0.78, 0.78, 1.6, hc, 0, 0.8, 0, crown); cyl(0.8, 0.8, 0.25, o.band || '#c0392b', 0, 0.2, 0, hat); }
    else if (o.hat === 'bowler') { cyl(1.1, 1.1, 0.08, hc, 0, 0.02, 0, hat); add(new THREE.SphereGeometry(0.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hc, 0, 0.05, 0, crown).scale.y = 1.1; }
    else { box(1.48, 0.5, 1.48, hc, 0, 0.25, 0, crown); box(1.48, 0.08, 0.6, hc, 0, 0.02, 1.0, hat); }                   // flat cap
    return Object.assign(o, { p, legL, legR, armL, armR, head, mouth, hat, crown });
  }
  function walk(c, ph, amp = 0.55) { const s = Math.sin(ph) * amp; c.legL.rotation.x = s; c.legR.rotation.x = -s; c.armL.rotation.x = -s * 0.9; c.armR.rotation.x = s * 0.9; c.p.position.y = (c.y || 0) + Math.abs(Math.cos(ph)) * 0.12; }
  function sit(c) { c.legL.rotation.x = c.legR.rotation.x = -Math.PI / 2; c.armL.rotation.x = c.armR.rotation.x = -0.5; }
  const talk = (c, on, t) => { c.mouth.scale.y = on ? 1 + 2.6 * Math.abs(Math.sin(t * 17) * Math.sin(t * 5.3)) : 1; };
  function grow(c, t, t0, amt, dur = 0.55) {                           // the crown shoots up with a springy overshoot
    const k = U.clamp((t - t0) / dur), e = k <= 0 ? 0 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
    c.crown.scale.y = 1 + amt * e; c.crown.scale.x = c.crown.scale.z = 1 - 0.08 * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0);
  }
  const SKIN = ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#ffd9b3'];
  const ME = (x, z, ry, parent) => person({ x, z, ry, parent, shirt: '#2f6fd6', pants: '#334155', skin: SKIN[0], hat: 'cap', hatCol: '#e63946' });

  /* ---------------- the town ---------------- */
  function facade(col, floors, wide) {
    return tex(256, 64 * floors, (c, w, h) => {
      c.fillStyle = col; c.fillRect(0, 0, w, h);
      for (let f = 0; f < floors; f++) for (let k = 0; k < wide; k++) {
        const x = 18 + k * (w - 36) / wide, y = 12 + f * 64, ww = (w - 36) / wide - 14;
        if (f === floors - 1 && k === Math.floor(wide / 2)) { c.fillStyle = '#5b3a29'; c.fillRect(x + ww * 0.15, y + 8, ww * 0.7, 52); continue; }
        c.fillStyle = '#ffffff'; c.fillRect(x - 3, y - 3, ww + 6, 40); c.fillStyle = '#8fd3ff'; c.fillRect(x, y, ww, 34); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(x + 3, y + 3, ww * 0.3, 28);
      }
    });
  }
  function building(x, z, w, h, d, col) {
    const ft = facade(col, Math.round(h / 4), Math.max(2, Math.round(w / 3.2)));
    const side = new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 });
    const m = add(new THREE.BoxGeometry(w, h, d), [texMat(ft), texMat(ft), mat('#e9e2d5'), side, texMat(ft), side], x, h / 2, z);
    box(w + 0.6, 0.6, d + 0.6, '#ffffff', x, h + 0.3, z);
    return m;
  }
  function tree(x, z, s = 1) { box(0.8 * s, 3 * s, 0.8 * s, '#8b5a2b', x, 1.5 * s, z); box(3.6 * s, 2.6 * s, 3.6 * s, '#43b047', x, 4.2 * s, z); box(2.4 * s, 1.6 * s, 2.4 * s, '#55c35a', x, 6 * s, z); }
  function cloud(x, y, z, s = 1) { const r = R(Math.round(x * 7 + y * 13 + z)); for (let i = 0; i < 6; i++) box((3 + r() * 4) * s, (2 + r() * 2) * s, (3 + r() * 3) * s, '#ffffff', x + (r() - 0.5) * 9 * s, y + (r() - 0.5) * 2 * s, z + (r() - 0.5) * 5 * s, null, true).castShadow = false; }
  function signTex(lines, bg = '#fff7e0', fg = '#1f2937') { return tex(512, 256, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a4b22'; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const fs = lines.length > 2 ? 54 : 80; c.font = `900 ${fs}px Montserrat, Arial`; lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.15)); }); }
  function town() {
    box(400, 0.4, 400, '#8fd16a', 0, -0.2, -40);
    box(12, 0.2, 140, '#4b5563', 0, 0.1, -10);
    for (let z = 55; z > -75; z -= 8) box(0.4, 0.05, 3.5, '#facc15', 0, 0.22, z);
    box(5, 0.5, 140, '#d6d3d1', -8.5, 0.25, -10); box(5, 0.5, 140, '#d6d3d1', 8.5, 0.25, -10);
    const cols = ['#f9a8d4', '#93c5fd', '#fcd34d', '#a7f3d0', '#fdba74', '#c4b5fd', '#fca5a5', '#7dd3fc'], r = R(4);
    let i = 0;
    for (let z = 52; z > -40; z -= 13) for (const sx of [-1, 1]) { const w = 10 + r() * 2, h = 12 + Math.floor(r() * 3) * 4; const b = building(sx * (11 + w / 2), z, w, h, 11, cols[i++ % cols.length]); b.rotation.y = 0; if (sx < 0) b.rotation.y = 0; }
    for (let z = 46; z > -40; z -= 13) { tree(-6.8, z, 0.7); tree(6.8, z - 6, 0.7); }
    box(46, 0.5, 40, '#e7e5e4', 0, 0.25, -62);                                              // the square
    const tower = grp(0, 0, -78); box(9, 34, 9, '#f4e3c1', 0, 17, 0, tower); box(10, 1, 10, '#ffffff', 0, 30, 0, tower);
    const face = tex(256, 256, (c, w, h) => { c.fillStyle = '#f4e3c1'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 128, 110, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#1f2937'; c.stroke(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.fillStyle = '#1f2937'; c.fillRect(128 + Math.cos(a) * 88 - 5, 128 + Math.sin(a) * 88 - 5, 10, 10); } c.lineCap = 'round'; c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 60); c.moveTo(128, 128); c.lineTo(178, 128); c.stroke(); });
    const fm = texMat(face); for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const f = add(new THREE.PlaneGeometry(7, 7), fm, Math.sin(a) * 4.52, 25, Math.cos(a) * 4.52, tower); f.rotation.y = a; }
    const roof = add(new THREE.ConeGeometry(7.6, 9, 4), '#c0392b', 0, 39, 0, tower); roof.rotation.y = Math.PI / 4;
    box(14, 1.5, 8, '#b91c1c', 0, 0.75, -60); box(2.4, 3.2, 1.6, '#7c4a1e', 0, 3.1, -57.6);              // stage and podium
    const sign = grp(-11, 0, -50); box(0.5, 5, 0.5, '#7a4b22', 0, 2.5, 0, sign); const sb = add(new THREE.BoxGeometry(8, 4, 0.4), [mat('#7a4b22'), mat('#7a4b22'), mat('#7a4b22'), mat('#7a4b22'), texMat(signTex(['NO HAT TALLER', 'THAN THE', 'CLOCK TOWER'])), mat('#7a4b22')], 0, 6.5, 0, sign); sign.rotation.y = 0.5;
    cloud(-60, 70, -120, 1.6); cloud(50, 80, -160, 2); cloud(10, 90, -60, 1.4); cloud(-30, 60, 40, 1.2);
    C.walkers = []; const wr = R(9), hats = ['cap', 'top', 'bowler', 'flat'], shirts = ['#f97316', '#10b981', '#8b5cf6', '#ef4444', '#0ea5e9', '#eab308', '#14b8a6', '#6366f1'];
    for (let k = 0; k < 10; k++) { const sx = k % 2 ? 1 : -1; C.walkers.push(Object.assign(person({ x: sx * (8 + (wr() - 0.5) * 2), z: 0, ry: sx > 0 ? Math.PI : 0, shirt: shirts[k % 8], pants: '#334155', skin: SKIN[k % 5], hat: hats[k % 4], hatCol: ['#1f2937', '#7c3aed', '#0f766e', '#b45309'][k % 4] }), { z0: 50 - wr() * 100, sp: (1.6 + wr()) * (sx > 0 ? -1 : 1), ph: wr() * 6 })); }
    C.crowd = []; for (let k = 0; k < 12; k++) C.crowd.push(person({ x: -9 + (k % 6) * 3.6 + (k > 5 ? 1.8 : 0), z: -50 + (k > 5 ? 3.5 : 0), ry: Math.PI, shirt: shirts[(k + 3) % 8], pants: '#475569', skin: SKIN[(k + 2) % 5], hat: hats[(k + 1) % 4], hatCol: ['#1f2937', '#9a3412', '#1e3a8a', '#065f46'][k % 4] }));
    C.mayor = person({ x: 0, y: 1.5, z: -59, shirt: '#111827', pants: '#111827', skin: SKIN[3], hat: 'top', hatCol: '#111827', band: '#facc15', sash: '#dc2626' });
    C.meStreet = ME(4.8, 14, 0);
  }

  /* ---------------- the rooms ---------------- */
  function classroom(X) {
    box(32, 0.3, 26, '#d6a96b', X, 0, 0); box(32, 14, 0.5, '#fde7c7', X, 7, -12); box(0.5, 14, 26, '#fde7c7', X - 16, 7, 0); box(0.5, 14, 26, '#fde7c7', X + 16, 7, 0);
    box(14, 5.5, 0.3, '#14532d', X, 7.5, -11.6); box(14.8, 0.4, 0.6, '#8b5a2b', X, 4.6, -11.4);
    const bt = tex(512, 200, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = '700 64px Caveat, Montserrat, Arial'; c.fillText('HOMEWORK DUE', 40, 90); c.fillText('2 + 2 = 4', 40, 170); });
    const bp = add(new THREE.PlaneGeometry(12, 4.6), new THREE.MeshBasicMaterial({ map: bt, transparent: true }), X, 7.4, -11.4); bp.castShadow = false;
    C.teacher = person({ x: X - 3, z: -9, shirt: '#e5e7eb', pants: '#374151', skin: SKIN[2], hat: 'bowler', hatCol: '#3f2a1d', tie: '#b91c1c' });
    const desk = (x, z) => { box(3.4, 0.25, 2, '#e3b04b', x, 3.1, z - 1.6); for (const [a, b] of [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.8], [1.5, 0.8]]) box(0.2, 3, 0.2, '#6b7280', x + a, 1.5, z - 1.6 + b); box(2, 0.25, 2, '#3b82f6', x, 1.9, z + 0.3); };
    C.kids = [];
    for (const [i, x] of [-6, 0, 6].entries()) for (const [j, z] of [0, 6].entries()) { desk(X + x, z); if (!(i === 1 && j === 0)) { const k = person({ x: X + x, y: 0.1, z: z + 0.3, ry: Math.PI, shirt: ['#f59e0b', '#10b981', '#ec4899', '#8b5cf6', '#06b6d4'][(i * 2 + j) % 5], pants: '#1e293b', skin: SKIN[(i + j) % 5], hat: ['cap', 'flat', 'cap', 'bowler'][(i + j) % 4], hatCol: ['#0ea5e9', '#65a30d', '#7c3aed', '#1f2937'][(i * 2 + j) % 4] }); sit(k); C.kids.push(k); } }
    C.meClass = ME(X, 0.3, Math.PI); C.meClass.p.position.y = 0.1; sit(C.meClass);
  }
  function livingRoom(X) {
    box(30, 0.3, 24, '#a7c4a0', X, 0, 0); box(30, 13, 0.5, '#fef3c7', X, 6.5, -10); box(0.5, 13, 24, '#fef3c7', X - 15, 6.5, 0); box(0.5, 13, 24, '#fef3c7', X + 15, 6.5, 0);
    const ceil = box(30, 0.4, 24, '#fffbeb', X, 12.8, 0); ceil.castShadow = false;
    box(8, 5, 0.2, '#93c5fd', X + 8, 7, -9.8); box(8.6, 0.4, 0.4, '#ffffff', X + 8, 4.4, -9.7);
    box(10, 1.6, 4, '#0f766e', X, 1.6, -6.5); box(10, 3.4, 1.2, '#0f766e', X, 3.2, -8.2); box(1.2, 2.6, 4, '#115e59', X - 5.4, 2.1, -6.5); box(1.2, 2.6, 4, '#115e59', X + 5.4, 2.1, -6.5);
    C.dad = person({ x: X, y: 1.0, z: -6.4, shirt: '#a16207', pants: '#3f3f46', skin: SKIN[1], hat: 'flat', hatCol: '#44403c' }); sit(C.dad);
    C.fan = grp(X, 12.2, -6.4); cyl(0.5, 0.5, 0.8, '#9ca3af', 0, 0, 0, C.fan); for (let k = 0; k < 4; k++) { const b = box(4.2, 0.12, 0.9, '#a16207', 0, -0.35, 0, C.fan); b.geometry.translate(2.2, 0, 0); b.rotation.y = k * Math.PI / 2; }
    box(4, 0.3, 4, '#78350f', X + 7, 1.6, -2); box(1.6, 1.2, 1, '#e5e7eb', X + 7, 2.4, -2);
  }
  function shop(X) {
    box(30, 0.3, 24, '#e7e5e4', X, 0, 0); box(30, 13, 0.5, '#e0f2fe', X, 6.5, -10); box(0.5, 13, 24, '#e0f2fe', X - 15, 6.5, 0); box(0.5, 13, 24, '#e0f2fe', X + 15, 6.5, 0);
    const r = R(3); for (let sh = 0; sh < 3; sh++) { box(26, 0.3, 2, '#92400e', X, 3.5 + sh * 3, -9); for (let k = 0; k < 12; k++) box(1.2, 1.4 + r(), 1.2, ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'][Math.floor(r() * 5)], X - 12 + k * 2.1, 4.4 + sh * 3, -9); }
    box(14, 3, 3, '#b45309', X, 1.5, -3); box(14.4, 0.3, 3.4, '#fbbf24', X, 3.1, -3);
    C.shopman = person({ x: X, z: -5.6, shirt: '#16a34a', pants: '#14532d', skin: SKIN[4], hat: 'top', hatCol: '#581c87', band: '#f59e0b' });
    C.shopman.armL.rotation.x = C.shopman.armR.rotation.x = -1.25; C.gift = box(2.4, 1.4, 1.6, '#ef4444', X, 3.3, -3.4); box(0.3, 1.45, 1.65, '#fde047', X, 3.3, -3.4);
    // outside: the same shop from the street, and the hat that comes through its roof
    const O = grp(X, 0, 90); box(80, 0.4, 80, '#8fd16a', 0, -0.2, 0, O); box(14, 8, 11, '#fde68a', 0, 4, 0, O); box(15, 0.8, 12, '#7c2d12', 0, 8.4, 0, O);
    for (let k = 0; k < 7; k++) box(2.1, 0.5, 1.6, k % 2 ? '#ffffff' : '#ef4444', -6.3 + k * 2.1, 5.7, 6.2, O);
    add(new THREE.BoxGeometry(7, 1.8, 0.3), [mat('#7c2d12'), mat('#7c2d12'), mat('#7c2d12'), mat('#7c2d12'), texMat(signTex(['SHOP'], '#fef3c7', '#b91c1c')), mat('#7c2d12')], 0, 7.2, 5.6, O);
    C.roofHat = grp(0, 8.8, -1, O); cyl(0.9, 0.9, 1, '#581c87', 0, 0.5, 0, C.roofHat); cyl(0.94, 0.94, 0.25, '#f59e0b', 0, 0.1, 0, C.roofHat);
    tree(-14, 4, 1.1); tree(13, -6, 1.2); cloud(-20, 52, -20, 2); cloud(18, 60, 10, 2.2); cloud(0, 70, -30, 1.8);
    C.nestY = 0; C.nest = grp(0, 0, -1, O); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, b = box(1.2, 0.5, 0.5, '#8b5a2b', Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6, C.nest); b.rotation.y = -a; }
    C.birds = [0, 1, 2].map((k) => { const b = grp(0, 0, 0, C.nest); box(0.9, 0.8, 1.4, ['#38bdf8', '#f472b6', '#facc15'][k], 0, 0, 0, b); box(0.4, 0.3, 0.5, '#f59e0b', 0, 0, 0.9, b); const wl = grp(-0.45, 0.2, 0, b), wr = grp(0.45, 0.2, 0, b); box(1.2, 0.12, 0.8, '#0ea5e9', -0.6, 0, 0, wl); box(1.2, 0.12, 0.8, '#0ea5e9', 0.6, 0, 0, wr); return { b, wl, wr, k }; });
    C.shopOut = O;
  }
  function rooftop(X) {
    const O = grp(X, 0, 0); box(30, 1, 20, '#475569', 0, 0, 0, O); box(30, 1.4, 0.6, '#64748b', 0, 1.2, -9.7, O);
    for (let k = 0; k < 6; k++) building(X - 40 + k * 16, -40 - (k % 2) * 10, 12, 10 + (k % 3) * 6, 10, '#1e293b');
    C.meRoof = ME(-2, -7.5, Math.PI, O); C.meRoof.p.position.y = 0.6; sit(C.meRoof);
    C.dadRoof = person({ x: 2, z: -7.5, ry: Math.PI, parent: O, shirt: '#a16207', pants: '#3f3f46', skin: SKIN[1], hat: 'flat', hatCol: '#44403c' }); C.dadRoof.p.position.y = 0.6; sit(C.dadRoof);
    C.tinyHat = grp(X + 50, 330, -900); cyl(16, 16, 2.5, '#050814', 0, 0, 0, C.tinyHat); cyl(10, 10, 50, '#050814', 0, 25, 0, C.tinyHat);
    const g2 = new THREE.BufferGeometry(), pos = [], cols = [], r = R(21);
    for (let i = 0; i < 2600; i++) { const th = r() * Math.PI * 2, ph = Math.acos(r() * 0.9 + 0.1), rr = 1800; pos.push(X + rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph) - 100, rr * Math.sin(ph) * Math.sin(th)); const m = 0.4 + 0.6 * Math.pow(r(), 6); cols.push(m, m, m * (0.9 + r() * 0.1)); }
    g2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g2.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    stars = new THREE.Points(g2, new THREE.PointsMaterial({ size: 2.6, vertexColors: true, sizeAttenuation: false, fog: false })); scene.add(stars);
  }

  function init() {
    if (renderer) return;
    canvas = document.createElement('canvas'); canvas.width = W; canvas.height = HT;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, HT, false);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
    scene = new THREE.Scene(); scene.fog = new THREE.Fog('#bfe3ff', 120, 700);
    sky = tex(16, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa9f0'); gr.addColorStop(1, '#d4ecff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    camera = new THREE.PerspectiveCamera(TL.FOV, W / HT, 0.1, 4000); scene.add(camera);
    hemi = new THREE.HemisphereLight('#dbeafe', '#7c6f5a', 1.25); scene.add(hemi);
    key = new THREE.DirectionalLight('#fff4e0', 2.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.04;
    Object.assign(key.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 300 }); scene.add(key, key.target);
    town(); classroom(200); livingRoom(400); shop(600); rooftop(800);
  }

  /* ---------------- shots: camera moves and who does what ---------------- */
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const CAM = {
    aerial: [V(0, 62, 75), V(0, 6, -30), V(0, 34, 34), V(0, 18, -78)],
    street: [V(-1.5, 5.4, 30), V(-8.5, 4.4, 6), V(-1.8, 5.2, 26), V(-8.5, 4.4, 2)],
    class: [V(205, 9, 13), V(200, 4, -6), V(203, 7.5, 9), V(200, 4.5, -4)],
    liar: [V(201.6, 5.0, -5.6), V(200, 4.3, 0.3), V(201.2, 4.9, -4.6), V(200, 4.3, 0.3)],
    liarHat: [V(203, 4.2, -8.5), V(200, 6, 0.3), V(203, 4.2, -9), V(200, 9.5, 0.3)],
    sofa: [V(401, 7, 10), V(400, 6, -6), V(400.8, 6.8, 8), V(400, 6.2, -6)],
    fan: [V(404, 2.2, 4), V(400, 8, -6.4), V(404.5, 2.2, 3.5), V(400, 9.5, -6.4)],
    shop: [V(600.5, 5.6, 9), V(600, 4.8, -4), V(600.5, 5.4, 6.5), V(600, 5.2, -4)],
    roof: [V(620, 6, 120), V(600, 9, 89), V(618, 6, 118), V(600, 48, 89)],
    nest: [V(610, 0, 101), V(600, 0, 89), V(604, 0, 103), V(600, 0, 89)],
    rule: [V(-17, 4.5, -38), V(-11, 6.5, -50), V(-15, 6, -36), V(0, 34, -78)],
    stage: [V(0, 7.5, -26), V(0, 5, -59), V(0, 7.2, -32), V(0, 5.6, -59)],
    mayor: [V(0.8, 7.8, -48.5), V(0, 6.6, -59), V(0.6, 7.6, -51), V(0, 6.6, -59)],
    mayorHat: [V(7, 4.5, -30), V(0, 14, -60), V(7, 4.5, -30), V(0, 70, -64)],
    night: [V(800, 5.5, 7), V(800, 16, -60), V(800, 5.5, 5.5), V(800, 24, -70)],
    me: [V(5.4, 5.0, 23), V(4.8, 4.9, 14), V(5.2, 5.0, 20.5), V(4.8, 5.0, 14)],
    mostly: [V(5.2, 5.0, 20.5), V(4.8, 5.0, 14), V(5.1, 5.1, 19.2), V(4.8, 5.4, 14)],
  };
  function prepare(t) {
    init();
    const sh = TL.shotAt(t), k = U.easeInOut(sh.k), G = TL.GROW, night = sh.name === 'night';
    // light and sky: day everywhere but the rooftop
    scene.background = night ? new THREE.Color('#0a1330') : sky; scene.fog.color.set(night ? '#0a1330' : '#bfe3ff'); scene.fog.near = night ? 400 : 120; scene.fog.far = night ? 3000 : 700;
    hemi.intensity = night ? 0.35 : 1.25; hemi.color.set(night ? '#6b7fb3' : '#dbeafe'); key.intensity = night ? 0.5 : 2.4; key.color.set(night ? '#a9b8ff' : '#fff4e0');
    stars.visible = night;
    // characters
    for (const w of C.walkers) { const z = ((w.z0 + w.sp * t + 70) % 140 + 140) % 140 - 70; w.p.position.z = z; walk(w, t * 6 + w.ph); }
    C.crowd.forEach((c, i) => { c.head.rotation.y = 0.15 * Math.sin(t * 0.7 + i); });
    talk(C.meClass, TL.speaking(t, 4) || TL.speaking(t, 5), t); grow(C.meClass, t, G.liar, 2.6);
    C.kids.forEach((c, i) => { c.head.rotation.y = t > G.liar + 0.2 ? Math.PI * 0.18 * (c.p.position.x < 200 ? -1 : 1) * U.clamp((t - G.liar - 0.2) / 0.3) : 0; });
    C.teacher.head.rotation.y = 0.4; talk(C.teacher, TL.speaking(t, 3), t);
    talk(C.dad, TL.speaking(t, 6), t); grow(C.dad, t, G.dad, 13, 0.7);
    const fanOn = t > G.dad + 0.6; C.fan.rotation.y = t * 9; C.dad.crown.rotation.y = fanOn ? (t - G.dad - 0.6) * 9 : 0; C.dad.hat.rotation.z = fanOn ? 0.12 * Math.sin((t - G.dad) * 20) * Math.exp(-(t - G.dad - 0.6) * 2) : 0;
    talk(C.shopman, TL.speaking(t, 8), t); C.gift.position.y = 3.3 + Math.sin(t * 3) * 0.05;
    const rise = U.clamp((t - G.shop) / 1.6), roofH = 0.2 + 75 * U.easeOut(rise) + (t > G.shop + 1.6 ? (t - G.shop - 1.6) * 1.2 : 0);
    C.roofHat.children[0].scale.y = roofH; C.roofHat.children[0].position.y = roofH / 2; C.roofHat.visible = t > G.shop - 0.05;
    C.nest.position.y = 8.8 + roofH + 0.3; C.nest.visible = sh.name === 'nest' || (sh.name === 'roof' && sh.k > 0.95);
    for (const bd of C.birds) { const a = t * 0.9 + bd.k * 2.1; bd.b.position.set(Math.cos(a) * 1.6, 0.6 + Math.abs(Math.sin(t * 3 + bd.k)) * 0.8, Math.sin(a) * 1.6); bd.b.rotation.y = -a; const f = Math.sin(t * 22 + bd.k) * 0.7; bd.wl.rotation.z = f; bd.wr.rotation.z = -f; }
    const climb = U.clamp((t - (TL.shots[12][0] - 0.2)) / 1.2);                               // the mayor walks up to the podium
    C.mayor.p.position.set(0, 1.5, -59 + (1 - climb) * 0.0); talk(C.mayor, TL.speaking(t, 13), t);
    const mg = t < G.mayor ? 0 : (t - G.mayor) * 26 + 12 * U.clamp((t - G.mayor) / 0.4);
    C.mayor.crown.scale.y = 1 + mg / 1.6;
    talk(C.meStreet, TL.speaking(t, 16) || TL.speaking(t, 17), t); grow(C.meStreet, t, G.mostly, 0.45, 0.35);
    C.meStreet.head.rotation.y = 0;
    // camera
    const c = CAM[sh.name]; let p0 = c[0].clone().lerp(c[2], k), l0 = c[1].clone().lerp(c[3], k);
    if (sh.name === 'nest') { p0.y = C.nest.position.y + 3.5; l0.y = C.nest.position.y + 0.6; }
    if (sh.name === 'liarHat') l0.y = 6 + 3.5 * U.clamp((t - G.liar) / 0.6);
    if (sh.name === 'mayorHat') l0.y = Math.max(14, 6.6 + mg * 0.9);
    camera.position.copy(p0); camera.lookAt(l0);
    key.position.set(camera.position.x + 30, 60, camera.position.z + 25); key.target.position.copy(l0); key.target.updateMatrixWorld();
  }
  function draw() { renderer.render(scene, camera); return canvas; }
  g.World = { init, prepare, draw };
})(window);
