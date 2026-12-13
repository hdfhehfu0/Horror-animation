/* =========================================================================
   IN THIS TOWN, WHATEVER YOU DRAW BECOMES REAL — world.js : the blocky town,
   drawn things popping into it, and the twist: the whole town is a drawing on
   a notebook page, with a pencil beside it and a giant hand with an eraser.
   Everyone wears dark sunglasses (no eyes are shown), men and boys only.
   ========================================================================= */
(function (g) {
  'use strict';
  const { TL, THREE, U } = g, W = TL.W, HT = TL.H;
  let renderer, scene, camera, hemi, key, canvas, sky;
  const C = {}, MAT = {};
  const mat = (c, e) => MAT[c + (e || '')] || (MAT[c + (e || '')] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, emissive: e ? c : '#000', emissiveIntensity: e ? 0.4 : 0 }));
  const shades = new THREE.MeshStandardMaterial({ color: '#0b0b0f', roughness: 0.12, metalness: 0.6 });
  function add(geo, c, x, y, z, p, e) { const m = new THREE.Mesh(geo, typeof c === 'string' ? mat(c, e) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (p || scene).add(m); return m; }
  const box = (w, h, d, c, x = 0, y = 0, z = 0, p, e) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, p, e);
  const cyl = (r1, r2, h, c, x = 0, y = 0, z = 0, p, seg = 28) => add(new THREE.CylinderGeometry(r1, r2, h, seg), c, x, y, z, p);
  const grp = (x = 0, y = 0, z = 0, p) => { const q = new THREE.Group(); q.position.set(x, y, z); (p || scene).add(q); return q; };
  function tex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.cv = cv; return t; }
  const texMat = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 });
  const R = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
  const SKIN = ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#ffd9b3'];
  const ERASABLE = [];                                        // things the eraser can rub out, with their z
  const er = (o, z) => { ERASABLE.push({ o, z }); return o; };

  /* ---------------- people ---------------- */
  function person(o) {
    const p = grp(o.x, o.y || 0, o.z, o.parent); p.rotation.y = o.ry || 0;
    const M = (c) => (o.stone ? '#a8a29e' : c);
    const leg = (x) => { const q = grp(x, 2, 0, p); box(0.95, 2, 1, M(o.pants), 0, -1, 0, q); box(1, 0.35, 1.15, M('#2b2b2b'), 0, -1.85, 0.08, q); return q; };
    const arm = (x) => { const q = grp(x, 3.9, 0, p); box(0.9, 1.6, 0.95, M(o.shirt), 0, -0.75, 0, q); box(0.85, 0.5, 0.9, M(o.skin), 0, -1.8, 0, q); return q; };
    const legL = leg(-0.5), legR = leg(0.5), armL = arm(-1.47), armR = arm(1.47);
    box(2, 2, 1, M(o.shirt), 0, 3, 0, p);
    if (o.sash) { const s = box(0.4, 2.6, 0.06, M(o.sash), 0, 3, 0.54, p); s.rotation.z = 0.7; }
    const head = grp(0, 4.65, 0, p);
    box(1.3, 1.3, 1.3, M(o.skin), 0, 0, 0, head);
    const sh = o.stone ? mat('#78716c') : shades;
    box(1.38, 0.34, 0.1, sh, 0, 0.14, 0.66, head); box(0.08, 0.12, 1.2, sh, -0.68, 0.18, 0.06, head); box(0.08, 0.12, 1.2, sh, 0.68, 0.18, 0.06, head);
    const mouth = box(0.42, 0.08, 0.04, M('#4a2620'), 0, -0.38, 0.66, head);
    box(0.26, 0.26, 0.3, M(new THREE.Color(o.skin).offsetHSL(0, 0.05, -0.04).getStyle()), 0, -0.1, 0.77, head);
    if (o.hair) box(1.42, 0.45, 1.42, M(o.hair), 0, 0.62, -0.04, head);
    const hat = grp(0, 0.42, 0, head), hc = M(o.hatCol || '#111');
    if (o.hat === 'cap') { box(1.44, 0.55, 1.44, hc, 0, 0.27, 0, hat); box(1.44, 0.09, 0.8, hc, 0, 0.02, 1.0, hat); }
    else if (o.hat === 'top') { cyl(1.2, 1.2, 0.1, hc, 0, 0.02, 0, hat); cyl(0.76, 0.76, 1.5, hc, 0, 0.75, 0, hat); cyl(0.78, 0.78, 0.22, M(o.band || '#c0392b'), 0, 0.18, 0, hat); }
    return Object.assign(o, { p, legL, legR, armL, armR, head, mouth });
  }
  function walk(c, ph, amp = 0.5) { const s = Math.sin(ph) * amp; c.legL.rotation.x = s; c.legR.rotation.x = -s; c.armL.rotation.x = -s * 0.9; c.armR.rotation.x = s * 0.9; c.p.position.y = (c.y || 0) + Math.abs(Math.cos(ph)) * 0.12; }
  function sit(c) { c.legL.rotation.x = c.legR.rotation.x = -Math.PI / 2; c.armL.rotation.x = c.armR.rotation.x = -0.9; }
  const talk = (c, on, t) => { c.mouth.scale.y = on ? 1 + 2.6 * Math.abs(Math.sin(t * 17) * Math.sin(t * 5.3)) : 1; };
  const pop = (t, t0, d = 0.35) => { const k = U.clamp((t - t0) / d); return k <= 0 ? 0 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };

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
    const g2 = grp(x, 0, z); add(new THREE.BoxGeometry(w, h, d), [ft, ft, mat('#ffffff'), side, ft, side], 0, h / 2, 0, g2); box(w + 0.6, 0.6, d + 0.6, '#ffffff', 0, h + 0.3, 0, g2);
    return er(g2, z);
  }
  function tree(x, z, s = 1) { const g2 = grp(x, 0, z); box(0.8 * s, 3 * s, 0.8 * s, '#8b5a2b', 0, 1.5 * s, 0, g2); box(3.6 * s, 2.6 * s, 3.6 * s, '#3fd14a', 0, 4.2 * s, 0, g2); box(2.4 * s, 1.6 * s, 2.4 * s, '#6be36f', 0, 6 * s, 0, g2); return er(g2, z); }
  function cloud(x, y, z, s = 1) { const r = R(Math.round(x * 7 + y * 13 + z)); for (let i = 0; i < 6; i++) box((3 + r() * 4) * s, (2 + r() * 2) * s, (3 + r() * 3) * s, '#ffffff', x + (r() - 0.5) * 9 * s, y + (r() - 0.5) * 2 * s, z + (r() - 0.5) * 5 * s, null, true).castShadow = false; }
  function town() {
    // the page and the desk under everything (seen only in the reveal), then the town's grass drawn on the page
    const paper = tex(512, 640, (c, w, h) => { c.fillStyle = '#fbfaf5'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9cc3ef'; c.lineWidth = 2; for (let y = 60; y < h; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.strokeStyle = '#f28b8b'; c.lineWidth = 3; c.beginPath(); c.moveTo(70, 0); c.lineTo(70, h); c.stroke(); });
    add(new THREE.PlaneGeometry(1000, 1250), texMat(paper), 0, -0.45, -20).rotation.x = -Math.PI / 2;
    const wood = tex(256, 256, (c, w, h) => { c.fillStyle = '#b07a45'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(90,50,20,${0.15 + 0.2 * Math.random()})`; c.lineWidth = 1 + Math.random() * 3; c.beginPath(); const y = Math.random() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 10, w * 0.6, y - 10, w, y + 4); c.stroke(); } }); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(6, 6);
    add(new THREE.PlaneGeometry(6000, 6000), texMat(wood), 0, -1.2, 0).rotation.x = -Math.PI / 2;
    box(600, 0.4, 400, '#7ee05a', 0, -0.2, -110);                                                      // the drawn grass, ending at z = +90
    box(12, 0.2, 140, '#454b57', 0, 0.1, -10);
    for (let z = 55; z > -75; z -= 8) box(0.4, 0.05, 3.5, '#ffd60a', 0, 0.22, z);
    box(5, 0.5, 140, '#e7e5e4', -8.5, 0.25, -10); box(5, 0.5, 140, '#e7e5e4', 8.5, 0.25, -10);
    const cols = ['#ff7ac6', '#5ab8ff', '#ffd23f', '#5ef0b4', '#ff9f43', '#b388ff', '#ff6b6b', '#3ddcff'], r = R(4); let i = 0;
    for (let z = 52; z > -40; z -= 13) for (const sx of [-1, 1]) { const w = 10 + r() * 2, h = 12 + Math.floor(r() * 3) * 4; building(sx * (11 + w / 2), z, w, h, 11, cols[i++ % cols.length]); }
    for (let z = 46; z > -40; z -= 13) { tree(-6.8, z - 9, 0.7); tree(6.8, z - 3, 0.7); }
    for (const [x, z] of [[-30, 70], [25, 75], [-45, 40], [40, 30], [-35, 0], [35, -20], [-70, -40], [70, -60], [-90, 20], [95, 10], [-60, -120], [60, -130], [-120, -80], [130, -90], [0, -150], [-40, -170], [45, -165]]) tree(x, z, 1.2);
    box(50, 0.5, 44, '#f5efe6', 0, 0.25, -62);
    const tower = grp(0, 0, -78); box(9, 34, 9, '#ffe9c2', 0, 17, 0, tower); box(10, 1, 10, '#ffffff', 0, 30, 0, tower);
    add(new THREE.ConeGeometry(7.6, 9, 4), '#ff4d4d', 0, 39, 0, tower).rotation.y = Math.PI / 4;
    const face = tex(256, 256, (c) => { c.fillStyle = '#ffe9c2'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 110, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#1f2937'; c.stroke(); c.lineCap = 'round'; c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 60); c.moveTo(128, 128); c.lineTo(178, 128); c.stroke(); });
    const fm = texMat(face); for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const f = add(new THREE.PlaneGeometry(7, 7), fm, Math.sin(a) * 4.52, 25, Math.cos(a) * 4.52, tower); f.rotation.y = a; }
    cloud(-60, 70, -120, 1.6); cloud(50, 80, -160, 2); cloud(10, 90, -60, 1.4); cloud(-30, 60, 40, 1.2);
    // crayon lines on the road, leading out of town onto the page
    C.crayon = []; const cc = ['#ff3b3b', '#2f6fd6', '#ffcc00', '#12d18e'];
    cc.forEach((col, k) => { let x = -3 + k * 2, z = 18; const pts = []; for (let j = 0; j < 46; j++) { pts.push([x, z]); z += 2.2; x += Math.sin(j * 0.55 + k) * 0.45; }
      pts.forEach(([x0, z0], j) => { if (j === 0) return; const [x1, z1] = pts[j - 1], m = box(0.55, 0.06, Math.hypot(x0 - x1, z0 - z1) + 0.3, col, (x0 + x1) / 2, z0 > 90 ? -0.38 : 0.25, (z0 + z1) / 2); m.rotation.y = Math.atan2(x0 - x1, z0 - z1); m.castShadow = false; }); });
    // the giant pencil on the page, just past the edge of town
    const P = grp(0, 13, 128); C.pencil = P; const pe = add(new THREE.CylinderGeometry(13, 13, 520, 6), '#ffc61a', 0, 0, 0, P); pe.rotation.z = Math.PI / 2;
    const tipW = add(new THREE.ConeGeometry(13, 60, 6), '#f2c48d', 290, 0, 0, P); tipW.rotation.z = -Math.PI / 2; const tipG = add(new THREE.ConeGeometry(4.2, 19, 6), '#3f3f46', 310.5, 0, 0, P); tipG.rotation.z = -Math.PI / 2;
    const fer = add(new THREE.CylinderGeometry(13.6, 13.6, 30, 24), '#cbd5e1', -275, 0, 0, P); fer.rotation.z = Math.PI / 2; const rub = add(new THREE.CylinderGeometry(13.2, 13.2, 34, 24), '#ff8fab', -307, 0, 0, P); rub.rotation.z = Math.PI / 2;
    P.position.x = 60;
  }
  /* ---------------- the people and the drawn things ---------------- */
  function cast() {
    // the neighbour at a table on the pavement, with his sketchbook
    box(4, 0.25, 3, '#e3b04b', -8.5, 3.1, 32.2); for (const [a, b] of [[-1.8, -1.3], [1.8, -1.3], [-1.8, 1.3], [1.8, 1.3]]) box(0.25, 2.6, 0.25, '#7c4a1e', -8.5 + a, 1.8, 32.2 + b);
    box(2, 0.25, 2, '#2f6fd6', -8.5, 1.95, 29.8);
    C.neighbor = person({ x: -8.5, y: 0.3, z: 29.8, ry: 0, shirt: '#ff8c1a', pants: '#1e3a8a', skin: SKIN[2], hat: 'cap', hatCol: '#12d18e' }); sit(C.neighbor);
    C.book = tex(512, 384, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); });
    const bk = add(new THREE.PlaneGeometry(2.6, 1.95), texMat(C.book), -8.5, 3.24, 31.9); bk.rotation.x = -Math.PI / 2; bk.castShadow = false; C.bookPlane = bk; pen(C.neighbor, '#ff3b3b');
    C.star = grp(-8.5, 3.3, 31.9); add(new THREE.OctahedronGeometry(0.7, 0), '#ffd60a', 0, 0, 0, C.star, true); C.star.visible = false;
    C.pizza = grp(-8.5, 3.3, 31.9); cyl(1.2, 1.2, 0.18, '#f4c27a', 0, 0.09, 0, C.pizza); cyl(1.05, 1.05, 0.06, '#d62828', 0, 0.2, 0, C.pizza); const pr = R(8); for (let k = 0; k < 9; k++) { const a = pr() * 6.28, rr = pr() * 0.8; cyl(0.16, 0.16, 0.08, k % 2 ? '#fff3b0' : '#7f1d1d', Math.cos(a) * rr, 0.26, Math.sin(a) * rr, C.pizza, 12); }
    // the bus driver at an easel; the bus he draws (no wheels)
    const ez = grp(5.2, 0.5, 6); box(0.2, 5, 0.2, '#7c4a1e', -1, 2.5, 0, ez); box(0.2, 5, 0.2, '#7c4a1e', 1, 2.5, 0, ez); C.pad = tex(384, 512, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); });
    const pad = add(new THREE.PlaneGeometry(2.6, 3.4), texMat(C.pad), 0, 4, 0.15, ez); ez.rotation.y = Math.PI / 2; C.easel = ez; C.padPlane = pad; box(2.8, 0.15, 0.3, '#7c4a1e', 0, 2.25, 0.15, ez);
    C.driver = person({ x: 7.6, y: 0.5, z: 6, ry: -Math.PI / 2, shirt: '#1d4ed8', pants: '#1e3a8a', skin: SKIN[1], hat: 'cap', hatCol: '#1e40af' }); pen(C.driver, '#111827');
    const bus = grp(-1.5, 0, 2); const bt = tex(512, 160, (c, w, h) => { c.fillStyle = '#ffc61a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2937'; for (let k = 0; k < 7; k++) c.fillRect(20 + k * 70, 16, 56, 56); c.fillRect(0, 96, w, 12); c.font = '900 34px Montserrat, Arial'; c.textAlign = 'center'; c.fillText('SCHOOL BUS', w / 2, 146); });
    const bm = texMat(bt); add(new THREE.BoxGeometry(4.6, 5, 14), [bm, bm, mat('#ffc61a'), mat('#1f2937'), mat('#ffc61a'), mat('#ffc61a')], 0, 2.5, 0, bus); box(4.4, 2.6, 2.4, '#ffc61a', 0, 1.3, 8.2, bus);
    C.bus = bus; C.sparks = []; const sr = R(12); for (let k = 0; k < 30; k++) C.sparks.push({ b: box(0.18, 0.18, 0.18, '#ffcf3f', 0, -50, 0, null, true), v: [(sr() - 0.5) * 10, 2 + sr() * 6, -4 - sr() * 8], o: [-1.5 + (sr() - 0.5) * 4, 0.3, 2 + (sr() - 0.5) * 12], d: sr() * 0.9 });
    // the mayor at a big canvas on the square; the statue he draws, which walks off its plinth
    C.mayor = person({ x: 2.2, y: 0.5, z: -52.9, ry: -2.24, shirt: '#111827', pants: '#111827', skin: SKIN[3], hat: 'top', hatCol: '#111827', band: '#ffd60a', sash: '#e11d48' }); pen(C.mayor, '#44403c');
    const cv = grp(0.2, 0.5, -54.5); box(0.25, 6, 0.25, '#7c4a1e', -1.8, 3, 0, cv); box(0.25, 6, 0.25, '#7c4a1e', 1.8, 3, 0, cv); C.canvas = tex(384, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); });
    C.canvasPlane = add(new THREE.PlaneGeometry(3.4, 4.4), texMat(C.canvas), 0, 4.4, 0.15, cv); cv.rotation.y = 0.9; box(3.6, 0.15, 0.3, '#7c4a1e', 0, 2.15, 0.15, cv);
    box(3.4, 2, 3.4, '#d6d3d1', -6, 1.25, -60); C.statue = person({ x: -6, y: 2.25, z: -60, ry: 0.4, stone: true, shirt: '#111', pants: '#111', skin: '#111', hat: 'top' }); C.statue.armR.rotation.x = -2.6;
    // the boy who tells the story
    C.me = person({ x: 0, y: 0.25, z: 40, ry: 0, shirt: '#2f6fd6', pants: '#334155', skin: SKIN[0], hat: 'cap', hatCol: '#ff3b3b' });
    // the hand and its eraser, high above for now; the shadow it throws
    const H = grp(0, 2000, 160); C.hand = H; H.rotation.y = Math.PI / 2; const sk = '#f1c27d';
    box(170, 60, 150, sk, 0, 120, 0, H); for (let k = 0; k < 4; k++) box(34, 46, 110, sk, -60 + k * 40, 160, 100, H); box(40, 46, 100, sk, 110, 120, -30, H);
    box(125, 60, 225, '#ff8fab', 0, 40, 30, H); box(128, 30, 120, '#2f6fd6', 0, 60, -10, H);
    C.handShadow = add(new THREE.PlaneGeometry(420, 420), new THREE.MeshBasicMaterial({ map: tex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false }), 0, 0.7, 0); C.handShadow.rotation.x = -Math.PI / 2; C.handShadow.castShadow = false;
    C.crumbs = []; const cr = R(30); for (let k = 0; k < 60; k++) C.crumbs.push({ b: box(2 + cr() * 4, 1.5 + cr() * 2, 2 + cr() * 4, k % 3 ? '#ff8fab' : '#9ca3af', 0, -60, 0), x: (cr() - 0.5) * 220, z: 5 + cr() * 50, t: cr() * 3, v: 10 + cr() * 18 });
  }
  function pen(c, col) { c.pen = box(0.16, 0.8, 0.16, col, 0, -2.45, 0.05, c.armR); box(0.17, 0.14, 0.17, '#f5f5f4', 0, -2.08, 0.05, c.armR); }
  const _v = new THREE.Vector3(), _d = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0);
  function reach(c, target) {                                    // point the right arm so the pen tip lands on a world point
    c.p.updateMatrixWorld(true); c.p.worldToLocal(_v.copy(target)); _d.copy(_v).sub(c.armR.position);
    const L = _d.length(); _d.normalize(); c.armR.quaternion.setFromUnitVectors(DOWN, _d); c.armR.scale.set(1, U.clamp(L / 2.85, 0.75, 1.3), 1);
  }
  function rest(c, rx = 0) { c.armR.scale.set(1, 1, 1); c.armR.rotation.set(rx, 0, 0); }
  function onPaper(plane, cv, px, py) { const pa = plane.geometry.parameters; plane.updateMatrixWorld(true); return plane.localToWorld(_v.set((px / cv.width - 0.5) * pa.width, (0.5 - py / cv.height) * pa.height, 0.02)).clone(); }
  // segs: [[points, colour, width], ...] drawn in order; returns the pen point (canvas px) or null when not drawing
  function drawSeq(texr, t, t0, dur, segs) {
    const cv = texr.userData.cv, c = cv.getContext('2d'), k = U.clamp((t - t0) / dur); c.fillStyle = '#ffffff'; c.fillRect(0, 0, cv.width, cv.height);
    const len = segs.map(([pts]) => pts.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0)), tot = len.reduce((a, b) => a + b, 0);
    let left = k * tot, tip = null;
    segs.forEach(([pts, col, lw], j) => { if (left <= 0) return; const f = Math.min(1, left / len[j]); left -= len[j];
      let acc = 0, want = f * len[j]; c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); tip = pts[0];
      for (let i = 1; i < pts.length; i++) { const sl = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + sl >= want) { const u = (want - acc) / sl; tip = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]; c.lineTo(tip[0], tip[1]); break; } acc += sl; c.lineTo(pts[i][0], pts[i][1]); tip = pts[i]; }
      c.stroke(); });
    texr.needsUpdate = true; return t >= t0 && t <= t0 + dur ? tip : null;
  }
  function scribble(texr, t, t0, dur, draw) {                    // draw onto a paper texture, a bit more each frame
    const c = texr.userData.cv.getContext('2d'), k = U.clamp((t - t0) / dur); c.fillStyle = '#ffffff'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); if (k > 0) draw(c, k); texr.needsUpdate = true;
  }
  const strokes = (c, pts, k, col, lw) => { const n = Math.max(1, Math.floor(pts.length * k)); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.slice(0, n).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  const STAR = Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5 * 2, r = 130; return [256 + Math.cos(a) * r, 192 + Math.sin(a) * r]; });
  const CIRCLE = (cx, cy, r, n = 40) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(i / n * 6.283) * r, cy + Math.sin(i / n * 6.283) * r]);

  function init() {
    if (renderer) return;
    canvas = document.createElement('canvas'); canvas.width = W; canvas.height = HT;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, HT, false);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.outputColorSpace = THREE.SRGBColorSpace;
    scene = new THREE.Scene(); scene.fog = new THREE.Fog('#bfe6ff', 150, 700);
    sky = tex(16, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f8cff'); gr.addColorStop(1, '#bfe6ff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    camera = new THREE.PerspectiveCamera(TL.FOV, W / HT, 0.3, 20000); scene.add(camera);
    hemi = new THREE.HemisphereLight('#e0f0ff', '#8a7a5a', 1.35); scene.add(hemi);
    key = new THREE.DirectionalLight('#fff4e0', 2.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.04; scene.add(key, key.target);
    town(); cast();
  }

  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const CAM = {
    aerial: [V(0, 70, 95), V(0, 4, 0), V(0, 42, 62), V(0, 10, -40), 62],
    hook: [V(-7.4, 7.6, 35.6), V(-8.5, 3.3, 31.9), V(-7.8, 6.6, 34.6), V(-8.5, 3.4, 31.9), 42],
    neighbor: [V(-4.5, 6.2, 39), V(-8.5, 4, 30.5), V(-5, 6, 37.5), V(-8.5, 4, 30.5), 50],
    pizza: [V(-6.8, 6.4, 37.5), V(-8.5, 3.6, 32.2), V(-7.2, 6, 36.2), V(-8.5, 3.6, 32.2), 46],
    driver: [V(14, 6, 15), V(6, 4.2, 6), V(13, 5.8, 13.5), V(6, 4.2, 6), 52],
    busDrop: [V(-0.5, 6.5, 26), V(-1.5, 3, 2), V(-0.6, 5.8, 23.5), V(-1.5, 2.5, 2), 56],
    mayorDraw: [V(2.6, 6.3, -44), V(1.0, 4.8, -53.8), V(2.3, 6.1, -45.5), V(1.0, 4.8, -53.8), 50],
    statue: [V(-1, 5, -46), V(-6, 4, -60), V(-1.5, 4.6, -47.5), V(-6.5, 3.5, -60), 54],
    wonder: [V(1.2, 3.2, 47), V(0, 6.5, 40), V(1.0, 3.0, 45.5), V(0, 7.2, 40), 48],
    wonder2: [V(0, 40, 60), V(0, 0, 20), V(0, 34, 55), V(0, 0, 25), 56],
    lines: [V(-2.5, 5.5, 46), V(0.5, 3, 70), V(-2, 5.2, 58), V(0.5, 3, 84), 58],
    edge: [V(4, 2.2, 82), V(0, 9, 98), V(3.5, 2.4, 83.5), V(0, 11, 100), 56],
    pencil: [V(150, 9, 98), V(330, 13, 128), V(165, 10, 100), V(345, 13, 128), 50],
    skyMove: [V(12, 4, 60), V(0, 30, 10), V(10, 4, 56), V(0, 34, 10), 62],
    realize: [V(1.6, 5.2, 96), V(0, 4.9, 88.5), V(1.4, 5.1, 95), V(0, 4.9, 88.5), 44],
    pullback: [V(0, 14, 110), V(0, 2, 40), V(0, 320, 300), V(0, 0, 0), 56],
    reveal: [V(0, 1050, 620), V(0, 0, -10), V(0, 1500, 820), V(0, 0, -10), 52],
    eraser: [V(420, 600, 680), V(0, 80, 60), V(380, 560, 620), V(0, 60, 60), 54],
    erased: [V(-300, 420, 430), V(0, 20, 20), V(-270, 390, 400), V(0, 20, 20), 54],
  };
  function prepare(t) {
    init();
    const sh = TL.shotAt(t), k = U.easeInOut(sh.k), E = TL.EV, far = ['reveal', 'eraser', 'erased', 'pullback'].includes(sh.name) && (sh.name !== 'pullback' || sh.k > 0.3);
    scene.background = far ? new THREE.Color('#e8c99a') : sky; scene.fog.near = far ? 5000 : 110; scene.fog.far = far ? 20000 : 320;
    const dim = U.clamp((t - E.hand) / 1.2) * (far ? 0.4 : 1); key.intensity = 2.6 * (1 - 0.45 * dim); hemi.intensity = 1.35 * (1 - 0.3 * dim);
    const sc = far || sh.name === 'erased' ? 900 : 45; Object.assign(key.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: 1, far: far ? 6000 : 300 }); key.shadow.camera.updateProjectionMatrix();
    // the star in the hook, drawn then popping out of the page
    const pzS = E.pizza - 0.9, BUS = TL.shots[4][0] + 0.25, ST = TL.shots[6][0] + 0.2;
    const tip1 = t < pzS ? drawSeq(C.book, t, 1.7, 0.9, [[STAR, '#ff3b3b', 14]]) : t >= E.pizza ? drawSeq(C.book, t, 1e9, 1, []) : drawSeq(C.book, t, pzS, 0.8, [[CIRCLE(256, 192, 140), '#d97706', 16], [CIRCLE(256, 192, 110), '#d62828', 12]]);

    const st = pop(t, E.star, 0.4); C.star.visible = t >= E.star && t < E.pizza - 1.2; C.star.scale.setScalar(st * 1.3); C.star.position.y = 3.3 + U.clamp((t - E.star) / 1.5) * 2.5; C.star.rotation.y = t * 3;
    if (tip1) reach(C.neighbor, onPaper(C.bookPlane, C.book.userData.cv, tip1[0], tip1[1])); else rest(C.neighbor, -0.9);
    if (t > E.pizza + 0.1) { const a = U.clamp((t - E.pizza - 0.1) / 0.25); rest(C.neighbor); C.neighbor.armL.rotation.x = C.neighbor.armR.rotation.x = -0.9 - 2.0 * a; } else C.neighbor.armL.rotation.x = -0.9;
    C.pizza.visible = t >= E.pizza; { const g2 = U.easeOut(U.clamp((t - E.pizza) / 0.3)); C.pizza.scale.set(0.62 * g2 + 0.001, 0.62 * Math.max(0.15, g2), 0.62 * g2 + 0.001); }
    talk(C.neighbor, false, t);
    // the bus: drawn, appears in the air with no wheels, drops and scrapes
    const tip2 = drawSeq(C.pad, t, BUS, 1.5, [[[[40, 330], [344, 330], [344, 170], [70, 170], [40, 240], [40, 330]], '#d97706', 12], [[[80, 200], [320, 200]], '#1f2937', 18], [[[80, 280], [330, 280]], '#1f2937', 8]]);
    if (tip2) reach(C.driver, onPaper(C.padPlane, C.pad.userData.cv, tip2[0], tip2[1])); else rest(C.driver, -0.25);

    const by = t < E.bus ? 40 : Math.max(0, 9 - 40 * Math.pow(t - E.bus, 2)); C.bus.visible = t >= E.bus; C.bus.position.y = by * (t < E.busHit ? 1 : 0);
    const slide = t > E.busHit ? (1 - Math.exp(-(t - E.busHit) * 1.8)) * 7 : 0; C.bus.position.z = 2 - slide; C.bus.rotation.x = t > E.busHit ? 0.03 * Math.sin((t - E.busHit) * 30) * Math.exp(-(t - E.busHit) * 3) : 0;
    C.sparks.forEach((s) => { const d = t - E.busHit - s.d * 0.6; if (d < 0 || d > 0.7) { s.b.position.y = -50; return; } s.b.position.set(s.o[0] + s.v[0] * d, s.o[1] + s.v[1] * d - 12 * d * d, s.o[2] - slide + s.v[2] * d); });
    // the mayor's statue
    const tip3 = drawSeq(C.canvas, t, ST, 1.8, [[[[150, 150], [230, 150], [220, 60], [160, 60], [150, 150]], '#111827', 12], [CIRCLE(190, 200, 50, 30), '#57534e', 12], [[[150, 470], [150, 260], [230, 260], [230, 470]], '#57534e', 12]]);
    if (tip3) reach(C.mayor, onPaper(C.canvasPlane, C.canvas.userData.cv, tip3[0], tip3[1])); else rest(C.mayor, -0.2); C.mayor.head.rotation.y = t > E.statue ? 0.6 : 0;
    const sw = U.clamp((t - E.statue) / 1.2); if (t < E.statue) { C.statue.p.position.set(-6, 2.25, -60); walk(C.statue, 0, 0); } else { C.statue.p.position.set(-6 - 7 * sw, 2.25 - 1.75 * U.clamp(sw * 3), -60 + 2 * sw); C.statue.p.rotation.y = -1.2; walk(C.statue, t * 7, 0.55); C.statue.armR.rotation.x = 0; }
    // the boy
    const me = C.me;
    if (sh.name === 'wonder') { me.p.position.set(0, 0.25, 40); me.p.rotation.y = 0; walk(me, 0, 0); me.head.rotation.x = -0.45; talk(me, false, t); }
    else if (sh.name === 'lines' || sh.name === 'wonder2') { const a = U.clamp((t - TL.shots[9][0]) / (TL.shots[11][0] - TL.shots[9][0])); me.p.position.set(0.3, 0.25, 40 + 46 * a); me.p.rotation.y = 0; walk(me, t * 7, 0.5); me.head.rotation.x = 0; }
    else if (['edge', 'pencil', 'skyMove', 'realize'].includes(sh.name)) { me.p.position.set(0, 0.25, 88.5); me.p.rotation.y = 0; walk(me, 0, 0); me.head.rotation.x = sh.name === 'realize' ? 0 : -0.5; }
    else { me.p.position.set(0, 0.25, 88.5); me.p.rotation.y = 0; walk(me, 0, 0); }
    me.p.visible = !['aerial', 'hook', 'neighbor', 'pizza', 'driver', 'busDrop', 'mayorDraw', 'statue'].includes(sh.name);
    // the hand: its shadow sweeps the town, then it comes down with the eraser and rubs the near edge of town out
    const hs = U.clamp((t - E.hand) / 4); C.handShadow.position.set(-160 + 320 * hs, 0.7, 30 + 40 * Math.sin(hs * 3)); C.handShadow.visible = t > E.hand && !far;
    const down = U.clamp((t - (E.erase - 1.6)) / 1.6), rub = t > E.erase ? Math.sin((t - E.erase) * 7) : 0;
    const eraseZ = t > E.erase ? Math.max(18, 60 - (t - E.erase) * 13) : 1e9;                          // everything nearer than this is rubbed out
    C.hand.position.set(-30 + rub * 60, 2000 - 2008 * U.easeOut(down), (t > E.erase ? eraseZ : 60) - 10);
    for (const it of ERASABLE) { const gone = U.clamp((it.z + 6 - eraseZ) / 6); it.o.visible = gone < 1; it.o.scale.set(1, 1 - gone, 1); }
    C.pencil.visible = true;
    C.crumbs.forEach((c) => { const d = t - E.erase - c.t; if (d < 0) { c.b.position.y = -60; return; } c.b.position.set(c.x + rub * 30, Math.max(0.5, 40 - c.v * d), c.z - (t - E.erase) * 4); });
    // camera: always moving
    const cm = CAM[sh.name]; camera.fov = cm[4]; camera.updateProjectionMatrix();
    const pk = sh.name === 'pullback' ? U.easeIn(sh.k) : k;
    camera.position.copy(cm[0]).lerp(cm[2], pk); const look = cm[1].clone().lerp(cm[3], pk); camera.lookAt(look);
    key.position.set(look.x + 60, far ? 3000 : 60, look.z + 50); if (far) key.position.set(400, 3000, 600); key.target.position.copy(look); key.target.updateMatrixWorld();
  }
  function draw() { renderer.render(scene, camera); return canvas; }
  g.World = { init, prepare, draw };
})(window);
