/* =========================================================================
   IN THIS TOWN, IF YOU LIE YOUR NOSE GROWS — world.js : the blocky 3D town.
   Bright candy colours, everyone in dark sunglasses (no eyes are ever shown),
   men and boys only. Each nose is a box that stretches forward on its lie,
   with a round tip that rides at its end. Sets: the main street (mailboxes,
   the school bus), the square with the clock tower and the mayor, the uncle's
   kitchen and the house outside it, the barbershop.
   ========================================================================= */
(function (g) {
  'use strict';
  const { TL, THREE, U } = g, W = TL.W, HT = TL.H;
  let renderer, scene, camera, hemi, key, canvas, sky, skyMorning;
  const C = {}, MAT = {};
  const mat = (c, e) => MAT[c + (e || '')] || (MAT[c + (e || '')] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, emissive: e ? c : '#000', emissiveIntensity: e ? 0.4 : 0 }));
  const shades = new THREE.MeshStandardMaterial({ color: '#0b0b0f', roughness: 0.12, metalness: 0.6 });
  function add(geo, c, x, y, z, p, e) { const m = new THREE.Mesh(geo, typeof c === 'string' ? mat(c, e) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (p || scene).add(m); return m; }
  const box = (w, h, d, c, x = 0, y = 0, z = 0, p, e) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, p, e);
  const cyl = (r1, r2, h, c, x = 0, y = 0, z = 0, p, seg = 28) => add(new THREE.CylinderGeometry(r1, r2, h, seg), c, x, y, z, p);
  const grp = (x = 0, y = 0, z = 0, p) => { const q = new THREE.Group(); q.position.set(x, y, z); (p || scene).add(q); return q; };
  function tex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
  const texMat = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 });
  const R = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
  const SKIN = ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#ffd9b3'];

  /* ---------------- people ---------------- */
  function person(o) {
    const p = grp(o.x, o.y || 0, o.z, o.parent); p.rotation.y = o.ry || 0;
    const leg = (x) => { const q = grp(x, 2, 0, p); box(0.95, 2, 1, o.pants, 0, -1, 0, q); box(1, 0.35, 1.15, o.shoes || '#2b2b2b', 0, -1.85, 0.08, q); return q; };
    const arm = (x) => { const q = grp(x, 3.9, 0, p); box(0.9, 1.6, 0.95, o.shirt, 0, -0.75, 0, q); box(0.85, 0.5, 0.9, o.skin, 0, -1.8, 0, q); return q; };
    const legL = leg(-0.5), legR = leg(0.5), armL = arm(-1.47), armR = arm(1.47);
    box(2, 2, 1, o.shirt, 0, 3, 0, p);
    if (o.apron) box(1.7, 2.6, 0.06, '#ffffff', 0, 2.5, 0.53, p);
    if (o.tie) box(0.3, 1.4, 0.05, o.tie, 0, 3.2, 0.53, p);
    if (o.sash) { const s = box(0.4, 2.6, 0.06, o.sash, 0, 3, 0.54, p); s.rotation.z = 0.7; }
    if (o.bag) { box(0.5, 1.4, 1.2, '#7c4a1e', -1.2, 2.6, 0, p); }
    const head = grp(0, 4.65, 0, p);
    box(1.3, 1.3, 1.3, o.skin, 0, 0, 0, head);
    box(1.38, 0.34, 0.1, shades, 0, 0.14, 0.66, head); box(0.08, 0.12, 1.2, shades, -0.68, 0.18, 0.06, head); box(0.08, 0.12, 1.2, shades, 0.68, 0.18, 0.06, head);   // dark glasses, always
    const mouth = box(0.42, 0.08, 0.04, '#4a2620', 0, -0.38, 0.66, head);
    const nose = grp(0, -0.1, 0.62, head), ns = new THREE.Color(o.skin).offsetHSL(0, 0.05, -0.04).getStyle();
    const shaft = add(new THREE.BoxGeometry(0.26, 0.26, 1).translate(0, 0, 0.5), ns, 0, 0, 0, nose); shaft.scale.z = 0.3;
    const tip = add(new THREE.SphereGeometry(0.17, 16, 10), ns, 0, 0, 0.3, nose);
    if (o.hair) box(1.42, 0.45, 1.42, o.hair, 0, 0.62, -0.04, head);
    const hat = grp(0, 0.42, 0, head), hc = o.hatCol;
    if (o.hat === 'cap') { box(1.44, 0.55, 1.44, hc, 0, 0.27, 0, hat); box(1.44, 0.09, 0.8, hc, 0, 0.02, 1.0, hat); }
    else if (o.hat === 'top') { cyl(1.2, 1.2, 0.1, hc, 0, 0.02, 0, hat); cyl(0.76, 0.76, 1.5, hc, 0, 0.75, 0, hat); cyl(0.78, 0.78, 0.22, o.band || '#c0392b', 0, 0.18, 0, hat); }
    else if (o.hat === 'chef') { cyl(0.75, 0.7, 0.5, '#ffffff', 0, 0.25, 0, hat); add(new THREE.SphereGeometry(0.85, 16, 10), '#ffffff', 0, 0.95, 0, hat).scale.y = 0.7; }
    else if (o.hat === 'bowler') { cyl(1.05, 1.05, 0.08, hc, 0, 0.02, 0, hat); add(new THREE.SphereGeometry(0.76, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), hc, 0, 0.05, 0, hat); }
    return Object.assign(o, { p, legL, legR, armL, armR, head, mouth, nose, shaft, tip, len: 0 });
  }
  function setNose(c, L) { c.len = L; c.shaft.scale.z = 0.3 + L; c.tip.position.z = 0.3 + L; }
  const lieLen = (t, t0, L, dur = 0.5, until = 1e9) => { if (t < t0 || t >= until) return 0; const k = U.clamp((t - t0) / dur); return L * (k >= 1 ? 1 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2)); };
  function walk(c, ph, amp = 0.55) { const s = Math.sin(ph) * amp; c.legL.rotation.x = s; c.legR.rotation.x = -s; c.armL.rotation.x = -s * 0.9; c.armR.rotation.x = s * 0.9; c.p.position.y = (c.y || 0) + Math.abs(Math.cos(ph)) * 0.12; }
  function sit(c) { c.legL.rotation.x = c.legR.rotation.x = -Math.PI / 2; c.armL.rotation.x = c.armR.rotation.x = -0.5; }
  function cross(c) { c.armL.rotation.set(0, 0, -0.06); c.armR.rotation.set(0, 0, 0.06); }
  const talk = (c, on, t) => { c.mouth.scale.y = on ? 1 + 2.6 * Math.abs(Math.sin(t * 17) * Math.sin(t * 5.3)) : 1; };

  /* ---------------- the town ---------------- */
  function facade(col, floors, wide) {
    return tex(256, 64 * floors, (c, w, h) => {
      c.fillStyle = col; c.fillRect(0, 0, w, h);
      for (let f = 0; f < floors; f++) for (let k = 0; k < wide; k++) {
        const x = 18 + k * (w - 36) / wide, y = 12 + f * 64, ww = (w - 36) / wide - 14;
        if (f === floors - 1 && k === Math.floor(wide / 2)) { c.fillStyle = '#5b3a29'; c.fillRect(x + ww * 0.15, y + 8, ww * 0.7, 52); continue; }
        c.fillStyle = '#ffffff'; c.fillRect(x - 3, y - 3, ww + 6, 40); c.fillStyle = '#6ec8ff'; c.fillRect(x, y, ww, 34); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(x + 3, y + 3, ww * 0.3, 28);
      }
    });
  }
  function building(x, z, w, h, d, col) {
    const ft = texMat(facade(col, Math.round(h / 4), Math.max(2, Math.round(w / 3.2)))), side = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 });
    add(new THREE.BoxGeometry(w, h, d), [ft, ft, mat('#ffffff'), side, ft, side], x, h / 2, z); box(w + 0.6, 0.6, d + 0.6, '#ffffff', x, h + 0.3, z);
  }
  function tree(x, z, s = 1) { box(0.8 * s, 3 * s, 0.8 * s, '#8b5a2b', x, 1.5 * s, z); box(3.6 * s, 2.6 * s, 3.6 * s, '#3fd14a', x, 4.2 * s, z); box(2.4 * s, 1.6 * s, 2.4 * s, '#6be36f', x, 6 * s, z); }
  function cloud(x, y, z, s = 1) { const r = R(Math.round(x * 7 + y * 13 + z)); for (let i = 0; i < 6; i++) box((3 + r() * 4) * s, (2 + r() * 2) * s, (3 + r() * 3) * s, '#ffffff', x + (r() - 0.5) * 9 * s, y + (r() - 0.5) * 2 * s, z + (r() - 0.5) * 5 * s, null, true).castShadow = false; }
  function signTex(lines, bg = '#fff7e0', fg = '#1f2937', red) { return tex(512, 320, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a4b22'; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach(([l, fs, col], i) => { c.fillStyle = col || fg; c.font = `900 ${fs}px Montserrat, Arial`; c.fillText(l, w / 2, 60 + i * (h - 110) / Math.max(1, lines.length - 1)); }); }); }
  function signTall() { return tex(400, 520, (c, w, h) => { c.fillStyle = '#fff7e0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a4b22'; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); c.textAlign = 'center'; c.textBaseline = 'middle';
    [['BY ORDER OF', 40, '#7a4b22', 80], ['THE MAYOR', 40, '#7a4b22', 135], ['NO MORE', 74, '#d62828', 270], ['QUESTIONS', 64, '#d62828', 370]].forEach(([l, fs, col, y]) => { c.fillStyle = col; c.font = `900 ${fs}px Montserrat, Arial`; c.fillText(l, w / 2, y); }); c.fillStyle = '#d62828'; c.fillRect(110, 435, 180, 10); }); }
  const people = [];
  const MAIL = { x: -8.5, z: 14 }, BUS = { x: 3.5, z: 2 };
  function town() {
    box(500, 0.4, 500, '#7ee05a', 0, -0.2, -40);
    box(12, 0.2, 140, '#454b57', 0, 0.1, -10);
    for (let z = 55; z > -75; z -= 8) box(0.4, 0.05, 3.5, '#ffd60a', 0, 0.22, z);
    box(5, 0.5, 140, '#e7e5e4', -8.5, 0.25, -10); box(5, 0.5, 140, '#e7e5e4', 8.5, 0.25, -10);
    const cols = ['#ff7ac6', '#5ab8ff', '#ffd23f', '#5ef0b4', '#ff9f43', '#b388ff', '#ff6b6b', '#3ddcff'], r = R(4); let i = 0;
    for (let z = 52; z > -40; z -= 13) for (const sx of [-1, 1]) { const w = 10 + r() * 2, h = 12 + Math.floor(r() * 3) * 4; building(sx * (11 + w / 2), z, w, h, 11, cols[i++ % cols.length]); }
    for (let z = 46; z > -40; z -= 13) { if (z - 9 > -36 && z - 9 !== 24) tree(-6.8, z - 9, 0.7); tree(6.8, z - 3, 0.7); }
    box(50, 0.5, 44, '#f5efe6', 0, 0.25, -62);                                                   // the square
    for (let k = 0; k < 8; k++) box(50, 0.02, 0.3, '#e6dccb', 0, 0.51, -82 + k * 5.5);
    const tower = grp(0, 0, -78); C.tower = tower; box(9, 34, 9, '#ffe9c2', 0, 17, 0, tower); box(10, 1, 10, '#ffffff', 0, 30, 0, tower);
    const face = tex(256, 256, (c) => { c.fillStyle = '#ffe9c2'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 128, 110, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#1f2937'; c.stroke(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.fillStyle = '#1f2937'; c.fillRect(128 + Math.cos(a) * 88 - 5, 128 + Math.sin(a) * 88 - 5, 10, 10); } c.lineCap = 'round'; c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 60); c.moveTo(128, 128); c.lineTo(178, 128); c.stroke(); });
    const fm = texMat(face); for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const f = add(new THREE.PlaneGeometry(7, 7), fm, Math.sin(a) * 4.52, 25, Math.cos(a) * 4.52, tower); f.rotation.y = a; }
    add(new THREE.ConeGeometry(7.6, 9, 4), '#ff4d4d', 0, 39, 0, tower).rotation.y = Math.PI / 4;
    const sign = grp(-11, 0, -48); box(0.5, 5, 0.5, '#7a4b22', 0, 2.5, 0, sign);
    add(new THREE.BoxGeometry(5, 6.4, 0.4), [mat('#7a4b22'), mat('#7a4b22'), mat('#7a4b22'), mat('#7a4b22'), texMat(signTall()), mat('#7a4b22')], 0, 7.2, 0, sign); sign.rotation.y = 0.45;
    for (const [x, z] of [[-18, -70], [18, -70], [-18, -50], [18, -50]]) tree(x, z, 1.1);
    cloud(-60, 70, -120, 1.6); cloud(50, 80, -160, 2); cloud(10, 90, -60, 1.4); cloud(-30, 60, 40, 1.2);
    // townspeople on both pavements
    const wr = R(9), hats = ['cap', 'bowler', 'none', 'top'], shirts = ['#ff8c1a', '#12d18e', '#9b5cff', '#ff4757', '#1eaaff', '#ffcc00', '#00d1c1', '#5865f2'];
    C.walkers = []; for (let k = 0; k < 10; k++) { const sx = k % 2 ? 1 : -1; C.walkers.push(Object.assign(person({ x: sx * (9.8 + (wr() - 0.5) * 0.4), y: 0.5, z: 0, ry: sx > 0 ? Math.PI : 0, shirt: shirts[k % 8], pants: '#334155', skin: SKIN[k % 5], hat: hats[k % 4], hatCol: ['#1f2937', '#7c3aed', '#0f766e', '#b45309'][k % 4], hair: '#3b2416' }), sx > 0 ? { z0: 36 + wr() * 30, sp: -(1.0 + wr() * 0.5), ph: wr() * 6 } : { z0: -34 + wr() * 30, sp: 1.0 + wr() * 0.5, ph: wr() * 6 })); }
    // the hook: a man on the pavement who fibs
    C.hookGuy = person({ x: -5.5, y: 0.25, z: 24, ry: 0.25, shirt: '#ff8c1a', pants: '#1e3a8a', skin: SKIN[3], hat: 'bowler', hatCol: '#5b3a29' });
    // the mailman, his dog, three mailboxes ahead of him
    C.mailman = person({ x: MAIL.x, y: 0.5, z: MAIL.z, shirt: '#2563eb', pants: '#1e3a8a', skin: SKIN[2], hat: 'cap', hatCol: '#1e40af', bag: true });
    const dog = grp(MAIL.x + 2.2, 0.5, MAIL.z + 2.4); dog.rotation.y = -2.3; C.dog = dog;
    box(1.2, 1, 2.2, '#b5651d', 0, 1.2, 0, dog); C.dogHead = grp(0, 1.9, 1.2, dog); box(1, 0.9, 1, '#b5651d', 0, 0, 0, C.dogHead); box(0.5, 0.4, 0.5, '#8b4513', 0, -0.2, 0.6, C.dogHead); box(0.18, 0.18, 0.1, '#111', 0, -0.05, 0.86, C.dogHead);
    box(0.25, 0.5, 0.25, '#8b4513', -0.45, 0.55, 0.1, C.dogHead).rotation.z = 0.3; box(0.25, 0.5, 0.25, '#8b4513', 0.45, 0.55, 0.1, C.dogHead).rotation.z = -0.3;
    for (const [x, z] of [[-0.4, 0.8], [0.4, 0.8], [-0.4, -0.8], [0.4, -0.8]]) box(0.3, 0.8, 0.3, '#8b4513', x, 0.4, z, dog);
    C.tail = grp(0, 1.5, -1.1, dog); box(0.2, 0.2, 0.8, '#8b4513', 0, 0.2, -0.3, C.tail);
    C.boxes = [5, 9, 13].map((d) => { const b = grp(MAIL.x, 0.5, MAIL.z + 0.7 + d); box(0.3, 3, 0.3, '#374151', 0, 1.5, 0, b); box(1.4, 1.9, 1.2, '#1d4ed8', 0, 3.9, 0, b); box(1.45, 0.3, 1.25, '#ef4444', 0, 4.95, 0, b); return { b, d }; });
    // the school bus at the kerb, and the barber outside
    const bus = grp(BUS.x, 0, BUS.z); const bt = tex(512, 160, (c, w, h) => { c.fillStyle = '#ffc61a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2937'; for (let k = 0; k < 7; k++) c.fillRect(20 + k * 70, 16, 56, 56); c.fillRect(0, 96, w, 12); c.fillStyle = '#1f2937'; c.font = '900 34px Montserrat, Arial'; c.textAlign = 'center'; c.fillText('SCHOOL BUS', w / 2, 146); });
    const bm = texMat(bt); add(new THREE.BoxGeometry(4.6, 5, 14), [bm, bm, mat('#ffc61a'), mat('#1f2937'), mat('#ffc61a'), mat('#ffc61a')], 0, 3.3, 0, bus);
    box(4.4, 2.6, 2.4, '#ffc61a', 0, 2.1, 8.2, bus); box(4.2, 1.3, 0.1, '#1f2937', 0, 4.4, 7.05, bus);
    for (const [x, z] of [[-2.3, -4.5], [2.3, -4.5], [-2.3, 6], [2.3, 6]]) cyl(1, 1, 0.7, '#111827', x, 1, z, bus).rotation.z = Math.PI / 2;
    C.barberOut = person({ x: -2.2, y: 0.25, z: 12, ry: Math.PI, shirt: '#f8fafc', pants: '#111827', skin: SKIN[0], hair: '#111827' });
    // the mayor, the boy (the narrator) and the silent townspeople on the square
    C.mayor = person({ x: 0, y: 0.5, z: -56, ry: Math.PI, shirt: '#111827', pants: '#111827', skin: SKIN[3], hat: 'top', hatCol: '#111827', band: '#ffd60a', sash: '#e11d48' });
    C.me = person({ x: 7, y: 0.5, z: -70, ry: 0, shirt: '#2f6fd6', pants: '#334155', skin: SKIN[0], hat: 'cap', hatCol: '#ff3b3b' });
    C.silent = [[-6.6, -46.5, 0.15], [-3.3, -49.8, -0.1], [10.6, -46.5, 0.1], [13.9, -49.8, -0.15], [3.8, -41.5, 0.05], [7.1, -44.8, -0.05]].map(([x, z, ry], k) => { const c = person({ x, y: 0.5, z, ry, shirt: shirts[(k + 2) % 8], pants: '#334155', skin: SKIN[(k + 1) % 5], hat: hats[(k + 1) % 4], hatCol: ['#1f2937', '#9a3412', '#1e3a8a', '#065f46'][k % 4], hair: '#2b1b10' }); cross(c); return c; });
    C.debris = []; const dr = R(17); for (let k = 0; k < 26; k++) { const b = box(0.5 + dr() * 0.8, 0.5 + dr() * 0.8, 0.5 + dr() * 0.8, '#ffe9c2', 0, -50, -73.5); C.debris.push({ b, v: [(dr() - 0.5) * 18, 6 + dr() * 14, 4 + dr() * 10], w: [dr() * 8, dr() * 8] }); }
  }
  /* ---------------- the uncle's kitchen, and the house from outside ---------------- */
  function kitchen(X) {
    box(22, 0.3, 18, '#ffe3b3', X, 0, 0); box(22, 12, 0.5, '#bdf2ff', X, 6, -8);
    box(0.5, 12, 18, '#bdf2ff', X - 11, 6, 0);
    const wx = X + 10; box(0.5, 3.1, 18, '#bdf2ff', wx, 1.55, 0); box(0.5, 6.3, 18, '#bdf2ff', wx, 8.85, 0); box(0.5, 3, 7.5, '#bdf2ff', wx, 4.6, -5.25); box(0.5, 3, 7.5, '#bdf2ff', wx, 4.6, 5.25);   // wall with a window hole
    box(0.6, 0.3, 3.4, '#ffffff', wx, 3.0, 0); box(0.6, 0.3, 3.4, '#ffffff', wx, 6.2, 0);
    C.glass = add(new THREE.BoxGeometry(0.1, 3, 3), new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.35, roughness: 0.05 }), wx, 4.6, 0);
    box(6, 3, 3, '#ff6b6b', X + 1.5, 1.5, -6); box(6.2, 0.3, 3.2, '#f8fafc', X + 1.5, 3.15, -6);          // counter and stove
    cyl(1, 1, 1.4, '#94a3b8', X + 2.5, 4, -6); cyl(0.9, 0.9, 0.1, '#f59e0b', X + 2.5, 4.65, -6);              // the soup pot
    C.steam = [0, 1, 2, 3, 4].map((k) => box(0.4, 0.4, 0.4, '#ffffff', X + 2.5, 5, -6, null, true));
    box(3, 2, 0.2, '#ffd23f', X - 5, 7, -7.8); box(2.4, 1.4, 0.2, '#ff7ac6', X - 1, 7.5, -7.8);
    C.uncle = person({ x: X + 1, y: 0.15, z: -3.2, ry: Math.PI / 2, shirt: '#16a34a', pants: '#334155', skin: SKIN[1], hat: 'chef', apron: true });
    C.uncle.armR.rotation.x = -1.9; box(0.15, 0.15, 1.6, '#cbd5e1', 0, -1.9, 0.7, C.uncle.armR);
    // outside: the house wall with the window, and the nose coming out of it
    const O = grp(X, 0, 100); box(60, 0.4, 60, '#7ee05a', 0, -0.2, 0, O); box(21, 0.8, 19, '#ff4d4d', 0, 12.4, 0, O);
    const pk = '#ffb6d9'; box(0.4, 12, 18, pk, -10, 6, 0, O); box(20, 12, 0.4, pk, 0, 6, -9, O); box(20, 12, 0.4, pk, 0, 6, 9, O);
    box(0.4, 3.1, 18, pk, 10, 1.55, 0, O); box(0.4, 5.9, 18, pk, 10, 9.05, 0, O); box(0.4, 3, 4.3, pk, 10, 4.6, -6.85, O); box(0.4, 3, 10.7, pk, 10, 4.6, 3.65, O);   // the front wall, with the window hole
    box(19.6, 0.2, 17.6, '#d9a066', 0, 0.1, 0, O); box(0.1, 11.6, 17.6, '#ffe08a', -9.75, 6, 0, O); box(19.6, 11.6, 0.1, '#bdf2ff', 0, 6, -8.75, O); box(19.6, 11.6, 0.1, '#bdf2ff', 0, 6, 8.75, O);
    box(19.6, 0.1, 17.6, '#fff7e6', 0, 11.9, 0, O).castShadow = false;
    box(3, 3, 6, '#ff6b6b', -8, 1.5, -6, O); box(3.2, 0.3, 6.2, '#f8fafc', -8, 3.15, -6, O); cyl(0.9, 0.9, 1.2, '#94a3b8', -8, 3.9, -6.5, O);
    box(0.1, 2.4, 3.4, '#ffd23f', -9.6, 7, -4, O); box(0.1, 1.6, 2.2, '#ff7ac6', -9.6, 7.4, 1, O);
    const lamp = new THREE.PointLight('#fff1d6', 60, 26, 1.6); lamp.position.set(0, 10, -3); O.add(lamp);
    C.uncleOut = person({ x: -0.1, y: 0.2, z: -3.2, ry: Math.PI / 2, parent: O, shirt: '#16a34a', pants: '#334155', skin: SKIN[1], hat: 'chef', apron: true });
    C.uncleOut.armR.rotation.x = -1.9; box(0.15, 0.15, 1.6, '#cbd5e1', 0, -1.9, 0.7, C.uncleOut.armR);
    const fw = grp(10.05, 4.6, -3.2, O); box(0.2, 3.5, 0.25, '#ffffff', 0.05, 0, -1.65, fw); box(0.2, 3.5, 0.25, '#ffffff', 0.05, 0, 1.65, fw); box(0.2, 0.25, 3.55, '#ffffff', 0.05, 1.65, 0, fw); box(0.2, 0.25, 3.55, '#ffffff', 0.05, -1.65, 0, fw);
    const gm = new THREE.MeshStandardMaterial({ color: '#d8f2ff', transparent: true, opacity: 0.32, roughness: 0.02, metalness: 0.4, emissive: '#bfe9ff', emissiveIntensity: 0.12 });
    C.pane = add(new THREE.BoxGeometry(0.06, 3.05, 3.05), gm, 0.02, 0, 0, fw); const glm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 }); const gl = add(new THREE.BoxGeometry(0.07, 0.35, 3.0), glm, 0.04, 0.7, 0, fw); gl.rotation.x = 0.6; gl.castShadow = false; const gl2 = add(new THREE.BoxGeometry(0.07, 0.15, 3.0), glm, 0.04, 0.05, 0, fw); gl2.rotation.x = 0.6; gl2.castShadow = false; C.paneGlint = gl; C.paneGlint2 = gl2;
    C.flash = add(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }), 0.4, 0, 0, fw); C.flash.rotation.y = Math.PI / 2; C.flash.castShadow = false;
    const jm = new THREE.MeshStandardMaterial({ color: '#d8f2ff', transparent: true, opacity: 0.6, roughness: 0.02, metalness: 0.4, emissive: '#cfefff', emissiveIntensity: 0.3 });
    C.stuck = [[1.25, 1.2, 0.5, 0.9], [-1.2, 1.25, -0.4, 0.8], [1.3, -1.2, 0.9, 0.7], [-1.25, -1.2, -0.7, 0.9], [0.1, 1.38, 0.2, 0.6], [1.38, 0.2, 1.2, 0.7], [-1.38, -0.3, 0.4, 0.6], [0.5, -1.38, -0.9, 0.5], [-0.6, 1.4, 1.0, 0.5], [1.4, -0.7, 0.3, 0.55]].map(([y, z, r, s]) => { const b = add(new THREE.BoxGeometry(0.05, s, s * 0.55), jm, 0.03, y, z, fw); b.rotation.x = r; b.visible = false; b.castShadow = false; return b; });
    C.outNose = grp(10.1, 4.5, -3.2, O); const os = add(new THREE.BoxGeometry(1, 0.26, 0.26).translate(0.5, 0, 0), '#b8743e', 0, 0, 0, C.outNose); os.scale.x = 0.01; C.outShaft = os; C.outTip = add(new THREE.SphereGeometry(0.17, 16, 10), '#b8743e', 0, 0, 0, C.outNose);
    C.shards = []; const r = R(5), sm = new THREE.MeshStandardMaterial({ color: '#d6f3ff', transparent: true, opacity: 0.85, roughness: 0.05, metalness: 0.3, emissive: '#bfe9ff', emissiveIntensity: 0.35 });
    for (let k = 0; k < 40; k++) { const b = add(new THREE.BoxGeometry(0.04, 0.15 + r() * 0.5, 0.15 + r() * 0.45), sm, 0, -50, 0, O); C.shards.push({ b, v: [3 + r() * 9, (r() - 0.25) * 6, (r() - 0.5) * 7], o: [10.25, 3.2 + r() * 2.8, -4.6 + r() * 2.8], w: [r() * 14, r() * 14, r() * 14], rest: 0.03 + r() * 0.03 }); }
    tree(14, 8, 1.2); tree(-12, 12, 1); cloud(10, 40, -30, 1.6);
  }
  /* ---------------- the barbershop ---------------- */
  function barbershop(X) {
    box(22, 0.3, 18, '#f1f5f9', X, 0, 0);
    const ck = tex(64, 64, (c) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#111827' : '#f8fafc'; c.fillRect(i * 16, j * 16, 16, 16); } }); ck.wrapS = ck.wrapT = THREE.RepeatWrapping; ck.repeat.set(8, 6);
    add(new THREE.PlaneGeometry(22, 18), texMat(ck), X, 0.16, 0).rotation.x = -Math.PI / 2;
    box(22, 12, 0.5, '#ffd1e8', X, 6, -8); box(0.5, 12, 18, '#ffd1e8', X - 11, 6, 0); box(0.5, 12, 18, '#ffd1e8', X + 11, 6, 0);
    box(10, 4, 0.2, '#c7f0ff', X, 6.5, -7.7); box(10.6, 0.4, 0.4, '#f59e0b', X, 4.3, -7.6);                     // the mirror
    const pole = cyl(0.4, 0.4, 3, texMat(tex(64, 256, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 256); c.strokeStyle = '#e11d48'; c.lineWidth = 18; for (let y = -64; y < 320; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(64, y + 64); c.stroke(); } })), X - 8, 5, -7.3); C.pole = pole;
    box(2.6, 1.2, 2.4, '#e11d48', X, 1.6, -2); box(2.6, 2.6, 0.5, '#e11d48', X, 3, -3.1); cyl(0.4, 0.6, 1.2, '#94a3b8', X, 0.6, -2);
    C.customer = person({ x: X, y: 0.6, z: -1.8, ry: 0, shirt: '#ffffff', pants: '#475569', skin: SKIN[4], hair: '#7c4a1e' }); sit(C.customer); box(2.6, 2.4, 1.3, '#f8fafc', 0, 2.9, 0.1, C.customer.p);
    C.barber = person({ x: X + 2.6, y: 0.15, z: -2.8, ry: -0.35, shirt: '#f8fafc', pants: '#111827', skin: SKIN[0], hair: '#111827' });
    C.barber.armR.rotation.set(-2.2, 0, 0.3); C.scis = grp(0, -2.1, 0.2, C.barber.armR); for (const s of [-1, 1]) { const b = box(0.08, 0.9, 0.08, '#cbd5e1', 0, -0.2, 0, C.scis); b.rotation.z = s * 0.35; }
  }

  function init() {
    if (renderer) return;
    canvas = document.createElement('canvas'); canvas.width = W; canvas.height = HT;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, HT, false);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.outputColorSpace = THREE.SRGBColorSpace;
    scene = new THREE.Scene(); scene.fog = new THREE.Fog('#bfe6ff', 140, 700);
    sky = tex(16, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f8cff'); gr.addColorStop(1, '#bfe6ff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    skyMorning = tex(16, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa0ff'); gr.addColorStop(0.7, '#ffd6a8'); gr.addColorStop(1, '#ffb3c7'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    camera = new THREE.PerspectiveCamera(TL.FOV, W / HT, 0.1, 4000); scene.add(camera);
    hemi = new THREE.HemisphereLight('#e0f0ff', '#8a7a5a', 1.35); scene.add(hemi);
    key = new THREE.DirectionalLight('#fff4e0', 2.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.04;
    Object.assign(key.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 300 }); scene.add(key, key.target);
    town(); kitchen(200); barbershop(400);
  }

  /* ---------------- shots: [from, look-from, to, look-to, fov] ---------------- */
  const V = (x, y, z) => new THREE.Vector3(x, y, z), mx = MAIL.x, mz = MAIL.z;
  const CAM = {
    aerial: [V(0, 70, 80), V(0, 4, -20), V(0, 40, 42), V(0, 14, -70), 62],
    hook: [V(-3.2, 5.6, 33), V(-5.5, 4.6, 24), V(-3.6, 5.5, 31), V(-5.4, 4.8, 24), 46],
    mailman: [V(-4.5, 5.6, 25.5), V(mx, 3.6, mz + 1.6), V(-5, 5.4, 23.5), V(mx, 3.8, mz + 1.6), 50],
    mailNose: [V(mx + 1.7, 5.5, mz + 8.5), V(mx, 5.0, mz), V(mx + 1.6, 5.5, mz + 7.8), V(mx, 5.0, mz), 44],
    mailboxes: [V(-2.5, 7.5, 34), V(mx, 4.2, 22), V(-3, 7, 32), V(mx, 4.2, 24), 60],
    kitchen: [V(207, 5.8, 6), V(201, 5, -3.2), V(206, 5.6, 4.5), V(201, 5.1, -3.2), 52],
    window: [V(226.5, 5.3, 98.4), V(210, 4.8, 96.8), V(222.5, 5.1, 97.8), V(210, 4.8, 96.8), 50],
    barber: [V(401.4, 6.4, 12), V(401.3, 4.6, -2.3), V(401.4, 6.2, 10), V(401.3, 4.8, -2.3), 50],
    bus: [V(-9, 15, 30), V(0, 3, 2), V(-9, 14, 27), V(0, 3, 1), 60],
    morning: [V(0, 2.6, 36), V(0, 7, -10), V(0, 3.4, 26), V(0, 7, -20), 64],
    faceMail: [V(mx + 3.8, 5.6, mz + 6.8), V(mx, 4.6, mz), V(mx + 3.5, 5.5, mz + 6.2), V(mx, 4.7, mz), 40],
    faceUncle: [V(207.8, 5.4, -1.6), V(201, 4.5, -3.2), V(207, 5.3, -1.9), V(201, 4.6, -3.2), 40],
    faceBarber: [V(400.6, 5.4, 4), V(402.6, 4.5, -2.8), V(400.9, 5.3, 3.2), V(402.6, 4.6, -2.8), 40],
    signWalk: [V(-2, 5.5, -32), V(-10, 6, -48), V(-4, 5.5, -36), V(-11, 6.5, -48), 56],
    sign: [V(-5.6, 7.2, -36.5), V(-11, 7.2, -48), V(-6.6, 7.2, -38.6), V(-11, 7.2, -48), 48],
    silent1: [V(-5, 5.6, -37), V(-5, 4.6, -47), V(-5, 5.5, -38.5), V(-5, 4.6, -47), 52],
    silent2: [V(12.4, 5.6, -37), V(12.4, 4.6, -47), V(12.4, 5.5, -38.5), V(12.4, 4.6, -47), 52],
    silent3: [V(5.5, 5.4, -32), V(5.5, 4.6, -42), V(5.5, 5.3, -33.5), V(5.5, 4.6, -42), 52],
    approach: [V(11.5, 6.5, -80), V(1, 4.6, -56), V(9.5, 6.2, -75), V(0.5, 4.8, -56), 58],
    ask: [V(6.8, 6.2, -51.5), V(2.4, 4.8, -61.5), V(6.3, 6.0, -52.5), V(2.4, 4.9, -61.5), 46],
    ofcourse: [V(-2.6, 5.8, -63.5), V(0, 5.0, -56), V(-2.3, 5.7, -62.6), V(0, 5.1, -56), 44],
    tower: [V(17, 15, -48), V(0, 5, -70), V(16, 15.5, -50), V(0, 6, -72), 60],
    aftermath: [V(22, 16, -42), V(0, 8, -68), V(40, 46, -22), V(0, 10, -70), 58],
  };
  function prepare(t) {
    init(); const me = C.me;
    const sh = TL.shotAt(t), k = U.easeInOut(sh.k), L = TL.LIE, morn = sh.name === 'morning' || sh.name.startsWith('face');
    scene.background = morn ? skyMorning : sky; key.color.set(morn ? '#ffd9a0' : '#fff4e0'); hemi.intensity = morn ? 1.2 : 1.35;
    const quiet = ['hook', 'mailman', 'mailNose', 'mailboxes', 'bus'].includes(sh.name);
    const onSquare = ['signWalk', 'sign', 'silent1', 'silent2', 'silent3', 'approach', 'ask', 'ofcourse', 'tower', 'aftermath'].includes(sh.name);
    for (const w of C.walkers) { w.p.visible = !quiet && !onSquare; w.p.position.z = w.z0 + w.sp * t; walk(w, t * 5.2 * Math.abs(w.sp) + w.ph, 0.42); }
    // the hook
    C.hookGuy.p.visible = sh.name === 'hook' || sh.name === 'aerial'; talk(C.hookGuy, t > 1.9 && t < L.hook, t); setNose(C.hookGuy, lieLen(t, L.hook, 4.5, 0.45, L.morning));
    // the mailman: says he loves dogs, his nose sweeps down the pavement and knocks the mailboxes over
    talk(C.mailman, TL.speaking(t, 2), t); const ml = lieLen(t, L.mail, 15, 2.0, L.morning); setNose(C.mailman, ml);
    C.dogHead.rotation.x = -0.25 * Math.abs(Math.sin(t * 9)); C.tail.rotation.y = Math.sin(t * 18) * 0.6;
    C.dog.visible = t < L.morning;
    for (const bx of C.boxes) { const hit = t >= L.mail && t < L.morning ? U.clamp((ml - bx.d) / 1.2) : 0; bx.b.rotation.x = U.easeIn(hit) * 1.45; }
    // the uncle: tastes the soup, his nose goes out through the window
    C.steam.forEach((s, i) => { const ph = ((t * 0.6 + i / 5) % 1); s.position.y = 5 + ph * 3; s.scale.setScalar(0.6 + ph); s.material.opacity = 1; });
    talk(C.uncle, TL.speaking(t, 4), t); const ul = lieLen(t, L.uncle, 13, 1.1, L.morning); setNose(C.uncle, ul);
    const thru = U.clamp(ul - 8.3); C.glass.visible = !(t > L.uncle && t < L.morning && ul > 8.3);
    C.outNose.visible = false; setNose(C.uncleOut, ul); talk(C.uncleOut, TL.speaking(t, 4), t);
    const tb = L.shatter, broke = t >= tb && t < L.morning;
    C.pane.visible = C.paneGlint.visible = C.paneGlint2.visible = !broke; C.pane.castShadow = false; C.stuck.forEach((b) => { b.visible = broke; }); C.flash.material.opacity = t >= tb && t < tb + 0.18 ? 0.75 * (1 - (t - tb) / 0.18) : 0;
    C.shards.forEach((s) => { const d = t - tb; if (!broke) { s.b.position.y = -50; return; }
      let y = s.o[1] + s.v[1] * d - 9.8 * d * d, landed = y <= s.rest; const dl = landed ? Math.max(0, (s.v[1] + Math.sqrt(s.v[1] * s.v[1] + 19.6 * (s.o[1] - s.rest))) / 9.8) : d;
      s.b.position.set(s.o[0] + s.v[0] * dl, landed ? s.rest : y, s.o[2] + s.v[2] * dl); s.b.rotation.set(landed ? 0 : s.w[0] * d, s.w[1] * dl, landed ? Math.PI / 2 : s.w[2] * d); });
    // the barber: just a little trim
    talk(C.barber, TL.speaking(t, 6), t); C.scis.rotation.y = Math.sin(t * 14) * 0.2; C.pole.rotation.y = t * 1.5;
    setNose(C.barber, 0); setNose(C.barberOut, lieLen(t, L.barber, 18.5, 1.4, L.morning)); C.barberOut.nose.scale.set(1.8, 1.8, 1);
    const from = (n) => t >= TL.shots.find((q) => q[1] === n)[0];
    C.mayor.p.visible = from('signWalk'); me.p.visible = from('signWalk') && sh.name !== 'sign';
    C.barberOut.p.visible = sh.name === 'bus'; C.mailman.p.visible = ['mailman', 'mailNose', 'mailboxes', 'faceMail', 'bus'].includes(sh.name); C.silent.forEach((c) => { c.p.visible = from('silent1'); });
    // the square: the boy walks to the sign, then to the mayor; the mayor's nose goes through the clock tower
    if (sh.name === 'signWalk') { me.p.position.set(-4 - 3.5 * sh.k, 0.5, -38 - 6 * sh.k); me.p.rotation.y = Math.PI + 0.45; walk(me, t * 7); }
    else if (t < TL.shots[18][0]) { me.p.position.set(-7.5, 0.5, -44); me.p.rotation.y = Math.PI + 0.45; walk(me, 0, 0); }
    else if (t < TL.shots[19][0]) { const a = U.clamp((t - TL.shots[18][0]) / 2.4); me.p.position.set(7 - 4.6 * a, 0.5, -70 + 8.5 * a); me.p.rotation.y = -0.35 * (1 - a); walk(me, t * 7, a < 1 ? 0.5 : 0); }
    else { me.p.position.set(2.4, 0.5, -61.5); me.p.rotation.y = -0.2; walk(me, 0, 0); talk(me, TL.speaking(t, 14), t); me.p.rotation.x = t > L.mayor + 0.2 ? -0.18 * U.clamp((t - L.mayor - 0.2) / 0.3) : 0; }
    talk(C.mayor, TL.speaking(t, 15), t); const yl = lieLen(t, L.mayor, 34, 0.75); setNose(C.mayor, yl); C.mayor.nose.scale.set(1.7, 1.7, 1);
    C.mayor.head.rotation.y = -0.12;
    const hitT = L.mayor + 0.35; C.debris.forEach((d) => { const dt = t - hitT; if (dt < 0) { d.b.position.y = -50; return; } d.b.position.set(d.v[0] * dt * 0.6, 4.6 + d.v[1] * dt - 9.8 * dt * dt, -73.5 + d.v[2] * dt); if (d.b.position.y < 0.7) d.b.position.y = 0.7; d.b.rotation.set(d.w[0] * dt, d.w[1] * dt, 0); });
    C.tower.rotation.z = t > hitT ? 0.012 * Math.sin((t - hitT) * 30) * Math.exp(-(t - hitT) * 3) : 0;
    // camera: every shot moves (push in or pull out), as in the reference
    const c = CAM[sh.name]; camera.fov = c[4]; camera.updateProjectionMatrix();
    camera.position.copy(c[0]).lerp(c[2], k); const look = c[1].clone().lerp(c[3], k);
    camera.lookAt(look);
    key.position.set(camera.position.x + 30, 60, camera.position.z + 25); key.target.position.copy(look); key.target.updateMatrixWorld();
  }
  function draw() { renderer.render(scene, camera); return canvas; }
  g.World = { init, prepare, draw };
})(window);
