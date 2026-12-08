/* =========================================================================
   More flags for the quiz, added to films/quiz/film.js's FLAGS (same object,
   same canvas helpers). Official proportions and colours; national emblems
   are simplified shapes (no writing, no faces).
   ========================================================================= */
(function (g) {
  'use strict';
  const { FLAGS } = g.QuizFlags;
  const PI = Math.PI;
  const hz = (c, w, h, cols) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, Math.floor(i * h / cols.length), w, Math.ceil(h / cols.length) + 1); });
  const vt = (c, w, h, cols) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(Math.floor(i * w / cols.length), 0, Math.ceil(w / cols.length) + 1, h); });
  const hzw = (c, w, h, bands) => { const tot = bands.reduce((s, b) => s + b[1], 0); let y = 0; for (const [col, wt] of bands) { c.fillStyle = col; c.fillRect(0, Math.floor(y), w, Math.ceil(h * wt / tot) + 1); y += h * wt / tot; } };
  const vtw = (c, w, h, bands) => { const tot = bands.reduce((s, b) => s + b[1], 0); let x = 0; for (const [col, wt] of bands) { c.fillStyle = col; c.fillRect(Math.floor(x), 0, Math.ceil(w * wt / tot) + 1, h); x += w * wt / tot; } };
  const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); };
  const poly = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); };
  // an n-pointed star; inner = inner radius / outer radius
  const star = (c, x, y, r, col, rot = -PI / 2, n = 5, inner = 0.382) => poly(c, Array.from({ length: n * 2 }, (_, k) => [x + Math.cos(rot + k * PI / n) * (k % 2 ? r * inner : r), y + Math.sin(rot + k * PI / n) * (k % 2 ? r * inner : r)]), col);
  const line = (c, pts, lw, col, cap = 'butt') => { c.save(); c.lineWidth = lw; c.lineCap = cap; c.lineJoin = 'miter'; c.strokeStyle = col; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); c.restore(); };
  const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  // a crescent: a disc with a disc of the field colour cut out of it
  const crescent = (c, x, y, r, dx, dy, r2, col, field) => { disc(c, x, y, r, col); disc(c, x + dx, y + dy, r2, field); };
  // a sun: rays as thin triangles around a disc
  const sun = (c, x, y, r0, r1, n, col, rayW = 0.5, rot = 0) => {
    for (let k = 0; k < n; k++) { const a = rot + k * 2 * PI / n, da = PI / n * rayW; poly(c, [[x + Math.cos(a - da) * r0, y + Math.sin(a - da) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1], [x + Math.cos(a + da) * r0, y + Math.sin(a + da) * r0]], col); }
    disc(c, x, y, r0, col);
  };
  // a Nordic cross on a uw x uh grid: vertical bar x0..x0+cw, horizontal bar y0..y0+ch
  const nordic = (c, w, h, uw, uh, x0, cw, y0, ch, col) => { rect(c, x0 / uw * w, 0, cw / uw * w, h, col); rect(c, 0, y0 / uh * h, w, ch / uh * h, col); };
  // the Union Flag drawn into a w x h box (the 1:2 version), with the red saltire counterchanged
  function unionJack(c, w, h) {
    const u = h / 30, cx = w / 2, cy = h / 2;
    rect(c, 0, 0, w, h, '#012169');
    line(c, [[0, 0], [w, h]], 6 * u, '#FFFFFF'); line(c, [[0, h], [w, 0]], 6 * u, '#FFFFFF');
    const L = Math.hypot(w / 2, h / 2);
    for (const [ex, ey, qx, qy] of [[0, 0, 0, 0], [w, 0, cx, 0], [w, h, cx, cy], [0, h, 0, cy]]) {   // each arm: red on the side a quarter-turn anticlockwise
      const dx = (ex - cx) / L, dy = (ey - cy) / L, nx = dy, ny = -dx;
      c.save(); c.beginPath(); c.rect(qx, qy, w / 2, h / 2); c.clip();
      line(c, [[cx + nx * u, cy + ny * u], [ex + nx * u, ey + ny * u]], 2 * u, '#C8102E'); c.restore();
    }
    rect(c, cx - 5 * u, 0, 10 * u, h, '#FFFFFF'); rect(c, 0, cy - 5 * u, w, 10 * u, '#FFFFFF');
    rect(c, cx - 3 * u, 0, 6 * u, h, '#C8102E'); rect(c, 0, cy - 3 * u, w, 6 * u, '#C8102E');
  }
  const canton = (c, w, h, fn) => { c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); fn(c, w, h); c.restore(); };
  const CYPRUS = [[0.182, 0.266], [0.209, 0.272], [0.257, 0.261], [0.278, 0.208], [0.284, 0.147], [0.364, 0.165], [0.447, 0.173], [0.514, 0.177], [0.58, 0.167], [0.781, 0.102], [0.839, 0.063], [0.875, 0.05], [0.936, 0.018], [1, 0], [0.96, 0.037], [0.728, 0.201], [0.712, 0.25], [0.724, 0.282], [0.756, 0.324], [0.764, 0.334], [0.776, 0.365], [0.725, 0.375], [0.676, 0.378], [0.647, 0.374], [0.62, 0.375], [0.538, 0.464], [0.494, 0.494], [0.441, 0.512], [0.388, 0.523], [0.361, 0.523], [0.337, 0.535], [0.321, 0.556], [0.321, 0.576], [0.313, 0.592], [0.284, 0.588], [0.272, 0.556], [0.251, 0.542], [0.2, 0.55], [0.174, 0.549], [0.091, 0.518], [0.065, 0.506], [0.05, 0.479], [0.006, 0.384], [0, 0.314], [0.04, 0.331], [0.077, 0.31], [0.113, 0.274], [0.157, 0.26]];
  const CANADA = 'm4890 4430-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z';
  // a simple shield outline: flat top, curved point at the bottom
  const shieldPath = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h * 0.55); c.quadraticCurveTo(x + w, y + h * 0.9, x + w / 2, y + h); c.quadraticCurveTo(x, y + h * 0.9, x, y + h * 0.55); c.closePath(); };
  const crown = (c, x, y, w, h, col, dark) => {                      // a band with five points and balls, simplified
    c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h);
    for (let k = 0; k <= 4; k++) { const px = x + k * w / 4; c.lineTo(px, y + h * 0.25); if (k < 4) c.lineTo(px + w / 8, y + h * 0.62); }
    c.lineTo(x + w, y + h); c.closePath(); c.fill(); rect(c, x - w * 0.02, y + h * 0.8, w * 1.04, h * 0.22, col);
    for (let k = 0; k <= 4; k++) disc(c, x + k * w / 4, y + h * 0.22, h * 0.09, col);
    if (dark) rect(c, x, y + h * 0.86, w, h * 0.06, dark);
  };

  Object.assign(FLAGS, {
    /* ---------- Europe ---------- */
    spain: [2 / 3, (c, w, h) => {
      hzw(c, w, h, [['#AA151B', 1], ['#F1BF00', 2], ['#AA151B', 1]]);
      const x = w * 0.27, y = h * 0.5, s = h * 0.2;                               // the arms, simplified: pillars, crown, quartered shield
      for (const px of [x - s * 1.05, x + s * 0.85]) { rect(c, px, y - s * 0.85, s * 0.2, s * 1.7, '#C9C9C9'); rect(c, px - s * 0.06, y - s * 0.95, s * 0.32, s * 0.14, '#C8B100'); rect(c, px - s * 0.06, y + s * 0.82, s * 0.32, s * 0.14, '#C8B100'); }
      crown(c, x - s * 0.55, y - s * 1.32, s * 1.1, s * 0.5, '#C8B100', '#AA151B');
      c.save(); shieldPath(c, x - s * 0.62, y - s * 0.8, s * 1.24, s * 1.7); c.clip();
      rect(c, x - s, y - s, s, s * 0.95, '#C8102E'); rect(c, x, y - s, s, s * 0.95, '#F4F4F4'); rect(c, x - s, y - s * 0.05, s, s * 2, '#F4F4F4'); rect(c, x, y - s * 0.05, s, s * 2, '#C8102E');
      for (let k = 0; k < 4; k++) rect(c, x + s * 0.08 + k * s * 0.12, y + s * 0.05, s * 0.06, s * 0.8, '#F1BF00');
      disc(c, x - s * 0.32, y - s * 0.45, s * 0.18, '#F1BF00'); disc(c, x + s * 0.32, y - s * 0.45, s * 0.18, '#AA151B'); disc(c, x - s * 0.3, y + s * 0.4, s * 0.16, '#AA151B');
      c.restore(); c.save(); shieldPath(c, x - s * 0.62, y - s * 0.8, s * 1.24, s * 1.7); c.lineWidth = s * 0.06; c.strokeStyle = '#C8B100'; c.stroke(); c.restore();
    }],
    uk: [1 / 2, (c, w, h) => unionJack(c, w, h)],
    switzerland: [1, (c, w, h) => { rect(c, 0, 0, w, h, '#DA291C'); const u = w / 32; rect(c, 13 * u, 6 * u, 6 * u, 20 * u, '#FFFFFF'); rect(c, 6 * u, 13 * u, 20 * u, 6 * u, '#FFFFFF'); }],
    portugal: [2 / 3, (c, w, h) => {
      vtw(c, w, h, [['#006600', 2], ['#FF0000', 3]]);
      const x = w * 0.4, y = h * 0.5, r = h * 0.26;                              // the armillary sphere and the shield, simplified
      c.save(); c.strokeStyle = '#FFE000'; c.lineWidth = r * 0.09;
      c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.stroke();
      c.beginPath(); c.ellipse(x, y, r, r * 0.35, 0, 0, PI * 2); c.stroke();
      c.beginPath(); c.ellipse(x, y, r * 0.35, r, 0, 0, PI * 2); c.stroke();
      c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0.45, 0, PI * 2); c.stroke(); c.restore();
      const sw = r * 1.05, sh = r * 1.2;
      shieldPath(c, x - sw / 2, y - sh / 2, sw, sh); c.fillStyle = '#FF0000'; c.fill();
      shieldPath(c, x - sw * 0.36, y - sh * 0.36, sw * 0.72, sh * 0.72); c.fillStyle = '#FFFFFF'; c.fill();
      for (let k = 0; k < 7; k++) { const a = -PI * 0.95 + k * PI * 0.32; rect(c, x + Math.cos(a) * sw * 0.42 - r * 0.05, y + Math.sin(a) * sh * 0.4 - r * 0.05, r * 0.1, r * 0.1, '#FFE000'); }
      for (const [dx, dy] of [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]]) { const bx = x + dx * sw * 0.17, by = y + dy * sh * 0.17; c.fillStyle = '#003399'; c.beginPath(); c.roundRect(bx - r * 0.07, by - r * 0.09, r * 0.14, r * 0.18, r * 0.04); c.fill(); }
    }],
    sweden: [10 / 16, (c, w, h) => { rect(c, 0, 0, w, h, '#006AA7'); nordic(c, w, h, 16, 10, 5, 2, 4, 2, '#FECC00'); }],
    greece: [2 / 3, (c, w, h) => {
      hz(c, w, h, Array.from({ length: 9 }, (_, i) => (i % 2 ? '#FFFFFF' : '#0D5EAF')));
      const s = h * 5 / 9; rect(c, 0, 0, s, s, '#0D5EAF'); rect(c, s * 0.4, 0, s * 0.2, s, '#FFFFFF'); rect(c, 0, s * 0.4, s, s * 0.2, '#FFFFFF');
    }],
    norway: [16 / 22, (c, w, h) => { rect(c, 0, 0, w, h, '#BA0C2F'); nordic(c, w, h, 22, 16, 6, 4, 6, 4, '#FFFFFF'); nordic(c, w, h, 22, 16, 7, 2, 7, 2, '#00205B'); }],
    finland: [11 / 18, (c, w, h) => { rect(c, 0, 0, w, h, '#FFFFFF'); nordic(c, w, h, 18, 11, 5, 3, 4, 3, '#002F6C'); }],
    denmark: [28 / 37, (c, w, h) => { rect(c, 0, 0, w, h, '#C8102E'); nordic(c, w, h, 37, 28, 12, 4, 12, 4, '#FFFFFF'); }],
    iceland: [18 / 25, (c, w, h) => { rect(c, 0, 0, w, h, '#02529C'); nordic(c, w, h, 25, 18, 7, 4, 7, 4, '#FFFFFF'); nordic(c, w, h, 25, 18, 8, 2, 8, 2, '#DC1E35'); }],
    croatia: [1 / 2, (c, w, h) => {
      hz(c, w, h, ['#FF0000', '#FFFFFF', '#171796']);
      const q = h * 0.064, sw = q * 5, x = w / 2 - sw / 2, y = h * 0.3;           // the chequered shield and its crown of five small shields
      c.save(); shieldPath(c, x, y, sw, q * 6.3); c.clip();
      for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) rect(c, x + k * q, y + r * q, q + 0.5, q + 0.5, (r + k) % 2 ? '#FFFFFF' : '#FF0000');
      c.restore(); c.save(); shieldPath(c, x, y, sw, q * 6.3); c.lineWidth = q * 0.18; c.strokeStyle = '#FF0000'; c.stroke(); c.restore();
      const cols = ['#0093DD', '#171796', '#0093DD', '#171796', '#0093DD'];
      for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.32, cx2 = w / 2 + Math.sin(a) * sw * 0.95, cy2 = y - q * 0.55 - Math.cos(a) * q * 0.25 + q * 0.25; c.save(); c.translate(cx2, cy2); c.rotate(a * 0.6); shieldPath(c, -q * 0.5, -q * 0.6, q, q * 1.1); c.fillStyle = cols[k]; c.fill(); c.lineWidth = q * 0.12; c.strokeStyle = '#FF0000'; c.stroke(); c.restore(); }
    }],
    liechtenstein: [3 / 5, (c, w, h) => {
      hz(c, w, h, ['#002B7F', '#CE1126']);
      const x = w * 0.2, y = h * 0.1, cw = h * 0.26, ch = h * 0.3;                   // the crown, simplified
      c.fillStyle = '#FFD83D'; c.beginPath(); c.moveTo(x, y + ch * 0.85); c.quadraticCurveTo(x - cw * 0.05, y + ch * 0.25, x + cw * 0.5, y + ch * 0.12); c.quadraticCurveTo(x + cw * 1.05, y + ch * 0.25, x + cw, y + ch * 0.85); c.closePath(); c.fill();
      rect(c, x - cw * 0.04, y + ch * 0.78, cw * 1.08, ch * 0.2, '#FFD83D');
      c.save(); c.strokeStyle = '#002B7F'; c.lineWidth = ch * 0.04; for (const f of [0.28, 0.5, 0.72]) { c.beginPath(); c.moveTo(x + cw * f, y + ch * 0.78); c.quadraticCurveTo(x + cw * (0.5 + (f - 0.5) * 0.6), y + ch * 0.25, x + cw * 0.5, y + ch * 0.18); c.stroke(); } c.restore();
      disc(c, x + cw * 0.5, y + ch * 0.07, ch * 0.08, '#FFD83D'); rect(c, x + cw * 0.5 - ch * 0.018, y - ch * 0.08, ch * 0.036, ch * 0.12, '#FFD83D'); rect(c, x + cw * 0.5 - ch * 0.055, y - ch * 0.045, ch * 0.11, ch * 0.034, '#FFD83D');
      for (let k = 0; k < 5; k++) disc(c, x + cw * (0.1 + k * 0.2), y + ch * 0.88, ch * 0.035, '#002B7F');
    }],
    turkey: [2 / 3, (c, w, h) => { rect(c, 0, 0, w, h, '#E30A17'); crescent(c, h * 0.5, h / 2, h * 0.25, h * 0.0625, 0, h * 0.2, '#FFFFFF', '#E30A17'); star(c, h * 0.5 + h * 0.333, h / 2, h * 0.125, '#FFFFFF', PI); }],
    slovakia: [2 / 3, (c, w, h) => {
      hz(c, w, h, ['#FFFFFF', '#0B4EA2', '#EE1C25']);
      const x = w * 0.18, y = h * 0.2, sw = h * 0.42, sh = h * 0.6;                  // the shield: double cross on three blue hills
      shieldPath(c, x - sw * 0.04, y - sh * 0.03, sw * 1.08, sh * 1.06); c.fillStyle = '#FFFFFF'; c.fill();
      shieldPath(c, x, y, sw, sh); c.fillStyle = '#EE1C25'; c.fill();
      c.save(); shieldPath(c, x, y, sw, sh); c.clip(); c.fillStyle = '#0B4EA2';
      for (const [hx, hr] of [[0.2, 0.2], [0.8, 0.2], [0.5, 0.26]]) { c.beginPath(); c.arc(x + sw * hx, y + sh * 0.92, sw * hr, PI, 0); c.lineTo(x + sw * hx + sw * hr, y + sh); c.lineTo(x + sw * hx - sw * hr, y + sh); c.fill(); }
      rect(c, x, y + sh * 0.88, sw, sh * 0.2, '#0B4EA2'); c.restore();
      const cx = x + sw / 2; rect(c, cx - sw * 0.055, y + sh * 0.1, sw * 0.11, sh * 0.6, '#FFFFFF');
      rect(c, cx - sw * 0.3, y + sh * 0.22, sw * 0.6, sh * 0.08, '#FFFFFF'); rect(c, cx - sw * 0.38, y + sh * 0.4, sw * 0.76, sh * 0.09, '#FFFFFF');
    }],
    northmacedonia: [1 / 2, (c, w, h) => {
      rect(c, 0, 0, w, h, '#D20000'); const cx = w / 2, cy = h / 2;
      const ray = (ex, ey, half) => { const a = Math.atan2(ey - cy, ex - cx) + PI / 2; poly(c, [[cx, cy], [ex + Math.cos(a) * half, ey + Math.sin(a) * half], [ex - Math.cos(a) * half, ey - Math.sin(a) * half]], '#FFE600'); };
      for (const [ex, ey] of [[0, 0], [w, 0], [0, h], [w, h]]) ray(ex, ey, h * 0.11);
      for (const [ex, ey] of [[cx, 0], [cx, h], [0, cy], [w, cy]]) ray(ex, ey, h * 0.09);
      disc(c, cx, cy, h * 0.2, '#D20000'); disc(c, cx, cy, h * 0.165, '#FFE600');
    }],
    malta: [2 / 3, (c, w, h) => {
      vt(c, w, h, ['#FFFFFF', '#CF142B']);
      const x = w * 0.13, y = h * 0.2, s = h * 0.13, a = s * 0.32;                  // the George Cross, simplified
      const cross = (k, col) => { c.fillStyle = col; c.beginPath(); for (const [dx, dy] of [[-a, -s], [a, -s], [a, -a], [s, -a], [s, a], [a, a], [a, s], [-a, s], [-a, a], [-s, a], [-s, -a], [-a, -a]]) c.lineTo(x + dx * k, y + dy * k); c.closePath(); c.fill(); };
      cross(1.12, '#CF142B'); cross(1, '#A7A7A7'); disc(c, x, y, s * 0.36, '#CF142B'); disc(c, x, y, s * 0.3, '#A7A7A7');
    }],
    cyprus: [2 / 3, (c, w, h) => {
      rect(c, 0, 0, w, h, '#FFFFFF'); const s = w * 0.56, x0 = w / 2 - s / 2, y0 = h * 0.22;
      poly(c, CYPRUS.map(([x, y]) => [x0 + x * s, y0 + y * s]), '#D57800');
      c.save(); c.strokeStyle = '#4E5B31'; c.fillStyle = '#4E5B31'; c.lineWidth = h * 0.012;            // two olive branches
      for (const sg of [-1, 1]) {
        c.beginPath(); c.moveTo(w / 2 + sg * h * 0.03, h * 0.78); c.quadraticCurveTo(w / 2 + sg * h * 0.2, h * 0.78, w / 2 + sg * h * 0.3, h * 0.66); c.stroke();
        for (let k = 0; k < 6; k++) { const u = 0.15 + k * 0.15, px = w / 2 + sg * h * (0.03 + 0.27 * u), py = h * (0.78 - 0.12 * u * u); c.save(); c.translate(px, py); c.rotate(sg * (-0.6 - u * 0.6)); c.beginPath(); c.ellipse(0, -h * 0.025, h * 0.012, h * 0.03, 0, 0, PI * 2); c.fill(); c.rotate(sg * 1.6); c.beginPath(); c.ellipse(0, -h * 0.025, h * 0.012, h * 0.03, 0, 0, PI * 2); c.fill(); c.restore(); }
      }
      c.restore();
    }],
    bosnia: [1 / 2, (c, w, h) => {
      rect(c, 0, 0, w, h, '#002395'); const x1 = w * 0.265, x2 = x1 + h;
      poly(c, [[x1, 0], [x2, 0], [x2, h]], '#FECB00');
      for (let k = 0; k < 9; k++) { const y = k * h / 8, x = x1 - h * 0.2 + y; star(c, x + h * 0.03, y, h * 0.062, '#FFFFFF'); }
    }],
    /* ---------- the Americas ---------- */
    canada: [1 / 2, (c, w, h) => {
      vtw(c, w, h, [['#D52B1E', 1], ['#FFFFFF', 2], ['#D52B1E', 1]]);
      c.save(); c.scale(w / 9600, h / 4800); c.fillStyle = '#D52B1E'; c.fill(new Path2D(CANADA)); c.restore();
    }],
    brazil: [7 / 10, (c, w, h) => {
      rect(c, 0, 0, w, h, '#009C3B'); const u = w / 20;
      poly(c, [[1.7 * u, h / 2], [w / 2, 1.7 * u], [w - 1.7 * u, h / 2], [w / 2, h - 1.7 * u]], '#FFDF00');
      const r = 3.5 * u; disc(c, w / 2, h / 2, r, '#002776');
      c.save(); c.beginPath(); c.arc(w / 2, h / 2, r, 0, PI * 2); c.clip();               // the white band across the globe, and its stars
      c.lineWidth = 0.5 * u; c.strokeStyle = '#FFFFFF'; c.beginPath(); c.arc(w / 2 - 2 * u, h / 2 + 12 * u, 8.5 * u * 1.02 + 3.5 * u, -PI * 0.43, -PI * 0.16); c.stroke();
      const R0 = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(7);
      for (let k = 0; k < 26; k++) { const a = PI * (0.12 + R0() * 0.76), d = r * (0.35 + R0() * 0.55); star(c, w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d * 0.85 + u * 0.2, u * (0.08 + R0() * 0.1), '#FFFFFF'); }
      star(c, w / 2 + r * 0.45, h / 2 - r * 0.42, u * 0.12, '#FFFFFF'); c.restore();
    }],
    argentina: [9 / 14, (c, w, h) => { hz(c, w, h, ['#74ACDF', '#FFFFFF', '#74ACDF']); sun(c, w / 2, h / 2, h * 0.075, h * 0.14, 32, '#F6B40E', 0.55); disc(c, w / 2, h / 2, h * 0.075, '#F6B40E'); c.save(); c.strokeStyle = '#85340A'; c.lineWidth = h * 0.006; c.beginPath(); c.arc(w / 2, h / 2, h * 0.075, 0, PI * 2); c.stroke(); c.restore(); }],
    uruguay: [2 / 3, (c, w, h) => {
      hz(c, w, h, Array.from({ length: 9 }, (_, i) => (i % 2 ? '#0038A8' : '#FFFFFF')));
      const s = h * 5 / 9; rect(c, 0, 0, s, s, '#FFFFFF'); sun(c, s / 2, s / 2, s * 0.17, s * 0.36, 16, '#FCD116', 0.75, -PI / 2);
      c.save(); c.strokeStyle = '#7B3F00'; c.lineWidth = s * 0.012; c.beginPath(); c.arc(s / 2, s / 2, s * 0.17, 0, PI * 2); c.stroke(); c.restore();
    }],
    jamaica: [1 / 2, (c, w, h) => {
      poly(c, [[0, 0], [w, 0], [w / 2, h / 2]], '#009B3A'); poly(c, [[0, h], [w, h], [w / 2, h / 2]], '#009B3A');
      poly(c, [[0, 0], [0, h], [w / 2, h / 2]], '#000000'); poly(c, [[w, 0], [w, h], [w / 2, h / 2]], '#000000');
      line(c, [[0, 0], [w, h]], h * 0.16, '#FED100', 'square'); line(c, [[0, h], [w, 0]], h * 0.16, '#FED100', 'square');
    }],
    trinidad: [3 / 5, (c, w, h) => { rect(c, 0, 0, w, h, '#DA1A35'); line(c, [[-w * 0.1, -h * 0.1], [w * 1.1, h * 1.1]], h * 0.36, '#FFFFFF'); line(c, [[-w * 0.1, -h * 0.1], [w * 1.1, h * 1.1]], h * 0.26, '#000000'); }],
    guyana: [3 / 5, (c, w, h) => {
      rect(c, 0, 0, w, h, '#009E49'); poly(c, [[0, 0], [w, h / 2], [0, h]], '#FFFFFF'); poly(c, [[0, h * 0.05], [w * 0.95, h / 2], [0, h * 0.95]], '#FCD116');
      poly(c, [[0, 0], [w / 2, h / 2], [0, h]], '#000000'); poly(c, [[0, h * 0.06], [w * 0.455, h / 2], [0, h * 0.94]], '#CE1126');
    }],
    saintlucia: [1 / 2, (c, w, h) => {
      rect(c, 0, 0, w, h, '#66CCFF'); const x = w / 2;
      poly(c, [[x, h * 0.1], [x + h * 0.33, h * 0.9], [x - h * 0.33, h * 0.9]], '#FFFFFF');
      poly(c, [[x, h * 0.2], [x + h * 0.27, h * 0.9], [x - h * 0.27, h * 0.9]], '#000000');
      poly(c, [[x, h * 0.5], [x + h * 0.33, h * 0.9], [x - h * 0.33, h * 0.9]], '#FCD116');
    }],
    /* ---------- Asia ---------- */
    southkorea: [2 / 3, (c, w, h) => {
      rect(c, 0, 0, w, h, '#FFFFFF'); const cx = w / 2, cy = h / 2, r = h / 4, a = Math.atan2(h, w);
      c.save(); c.translate(cx, cy); c.rotate(a);
      disc(c, 0, 0, r, '#0047A0'); c.fillStyle = '#CD2E3A'; c.beginPath(); c.arc(0, 0, r, PI, 0); c.fill();
      disc(c, -r / 2, 0, r / 2, '#CD2E3A'); disc(c, r / 2, 0, r / 2, '#0047A0'); c.restore();
      const bl = h / 4, bt = h / 24, gap = h / 48, d = h * 0.38;              // the four trigrams, each square to its diagonal
      const tri = (ang, pat) => {
        c.save(); c.translate(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d); c.rotate(ang + PI / 2);
        pat.forEach((solid, i) => { const y = (i - 1) * (bt + gap * 1.5) - bt / 2; if (solid) rect(c, -bl / 2, y, bl, bt, '#000000'); else { rect(c, -bl / 2, y, bl / 2 - gap / 2, bt, '#000000'); rect(c, gap / 2, y, bl / 2 - gap / 2, bt, '#000000'); } });
        c.restore();
      };
      tri(PI + a, [1, 1, 1]); tri(a, [0, 0, 0]); tri(-a, [0, 1, 0]); tri(PI - a, [1, 0, 1]);
    }],
    india: [2 / 3, (c, w, h) => {
      hz(c, w, h, ['#FF9933', '#FFFFFF', '#138808']); const r = h / 8, cx = w / 2, cy = h / 2;
      c.save(); c.strokeStyle = '#000080'; c.lineWidth = r * 0.1; c.beginPath(); c.arc(cx, cy, r * 0.95, 0, PI * 2); c.stroke();
      c.lineWidth = r * 0.04; for (let k = 0; k < 24; k++) { const an = k * PI / 12; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(an) * r * 0.92, cy + Math.sin(an) * r * 0.92); c.stroke(); }
      c.restore(); disc(c, cx, cy, r * 0.18, '#000080');
    }],
    philippines: [1 / 2, (c, w, h) => {
      hz(c, w, h, ['#0038A8', '#CE1126']); const a = h * Math.sqrt(3) / 2; poly(c, [[0, 0], [a, h / 2], [0, h]], '#FFFFFF');
      sun(c, a / 3, h / 2, h * 0.07, h * 0.16, 8, '#FCD116', 0.4, 0); sun(c, a / 3, h / 2, h * 0.07, h * 0.13, 32, '#FCD116', 0.2, PI / 32);
      for (const [x, y, r] of [[h * 0.09, h * 0.1, 0], [h * 0.09, h * 0.9, 0], [a * 0.82, h / 2, 0]]) star(c, x, y, h * 0.045, '#FCD116');
    }],
    pakistan: [2 / 3, (c, w, h) => {
      rect(c, 0, 0, w, h, '#01411C'); rect(c, 0, 0, w / 4, h, '#FFFFFF'); const cx = w * 0.625, cy = h / 2;
      crescent(c, cx, cy, h * 0.3, h * 0.08, -h * 0.07, h * 0.27, '#FFFFFF', '#01411C'); star(c, cx + h * 0.15, cy - h * 0.12, h * 0.1, '#FFFFFF', -PI / 2 + 0.75);
    }],
    malaysia: [1 / 2, (c, w, h) => {
      hz(c, w, h, Array.from({ length: 14 }, (_, i) => (i % 2 ? '#FFFFFF' : '#CC0001'))); const ch = h * 8 / 14; rect(c, 0, 0, w / 2, ch, '#010066');
      crescent(c, ch * 0.42, ch / 2, ch * 0.37, ch * 0.08, 0, ch * 0.32, '#FFCC00', '#010066'); star(c, ch * 0.92, ch / 2, ch * 0.27, '#FFCC00', -PI / 2, 14, 0.42);
    }],
    singapore: [2 / 3, (c, w, h) => {
      hz(c, w, h, ['#EF3340', '#FFFFFF']); const x = w * 0.17, y = h * 0.25;
      crescent(c, x, y, h * 0.16, h * 0.055, 0, h * 0.155, '#FFFFFF', '#EF3340');
      for (let k = 0; k < 5; k++) { const a = -PI / 2 + k * 2 * PI / 5; star(c, x + h * 0.11 + Math.cos(a) * h * 0.07, y + Math.sin(a) * h * 0.07, h * 0.028, '#FFFFFF'); }
    }],
    nepal: [1.219, (c, w, h) => {
      const P = [[0, 0], [w * 0.93, h * 0.48], [w * 0.34, h * 0.48], [w, h], [0, h]];
      poly(c, P, '#DC143C'); c.save(); c.beginPath(); P.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.clip(); c.lineWidth = w * 0.11; c.strokeStyle = '#003893'; c.lineJoin = 'miter'; c.stroke(); c.restore();
      const mx = w * 0.27, my = h * 0.3;                                             // the moon and the sun, simplified
      crescent(c, mx, my, w * 0.12, 0, -w * 0.06, w * 0.11, '#FFFFFF', '#DC143C'); sun(c, mx, my + w * 0.025, w * 0.045, w * 0.085, 8, '#FFFFFF', 0.5, PI / 8);
      sun(c, w * 0.27, h * 0.76, w * 0.085, w * 0.15, 12, '#FFFFFF', 0.55, 0);
    }],
    kyrgyzstan: [3 / 5, (c, w, h) => {
      rect(c, 0, 0, w, h, '#E8112D'); const cx = w / 2, cy = h / 2;
      sun(c, cx, cy, h * 0.18, h * 0.36, 40, '#FFEF00', 0.55, 0); disc(c, cx, cy, h * 0.15, '#E8112D'); disc(c, cx, cy, h * 0.13, '#FFEF00'); disc(c, cx, cy, h * 0.11, '#E8112D');
      c.save(); c.beginPath(); c.arc(cx, cy, h * 0.11, 0, PI * 2); c.clip(); c.strokeStyle = '#FFEF00'; c.lineWidth = h * 0.018;   // the tunduk
      for (const sg of [-1, 1]) for (const off of [-0.05, 0, 0.05]) { c.beginPath(); c.moveTo(cx + sg * h * 0.12, cy - h * 0.12); c.quadraticCurveTo(cx + sg * off * h * 2, cy, cx + sg * h * 0.12, cy + h * 0.12); c.stroke(); }
      c.restore();
    }],
    /* ---------- Africa ---------- */
    southafrica: [2 / 3, (c, w, h) => {
      hz(c, w, h, ['#E03C31', '#001489']); const jx = w * 0.36, cy = h / 2;
      const Y = [[0, 0], [jx, cy], [0, h]];
      line(c, Y, h / 3, '#FFFFFF'); line(c, [[jx - 2, cy], [w, cy]], h / 3, '#FFFFFF');
      line(c, Y, h / 5, '#007749'); line(c, [[jx - 2, cy], [w, cy]], h / 5, '#007749');
      const tri = (o) => { const L = Math.hypot(jx, cy), dx = jx / L, dy = cy / L, qx = -dy * o, qy = dx * o; const y0 = qy - qx / dx * dy, xa = qx + (cy - qy) / dy * dx; return [[0, y0], [xa, cy], [0, h - y0]]; };
      poly(c, tri(h / 10), '#FFB612'); poly(c, tri(h / 10 + h / 15), '#000000');
    }],
    morocco: [2 / 3, (c, w, h) => {
      rect(c, 0, 0, w, h, '#C1272D'); const r = h * 0.17, cx = w / 2, cy = h * 0.5;
      const P = Array.from({ length: 5 }, (_, k) => [cx + Math.cos(-PI / 2 + k * 4 * PI / 5) * r, cy + Math.sin(-PI / 2 + k * 4 * PI / 5) * r]);
      c.save(); c.strokeStyle = '#006233'; c.lineWidth = h * 0.032; c.lineJoin = 'miter'; c.beginPath(); P.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.stroke(); c.restore();
    }],
    kenya: [2 / 3, (c, w, h) => {
      hzw(c, w, h, [['#000000', 6], ['#FFFFFF', 1], ['#BB0000', 6], ['#FFFFFF', 1], ['#006600', 6]]);
      const cx = w / 2, cy = h / 2;
      for (const sg of [-1, 1]) {                                                   // two crossed white spears behind the shield
        c.save(); c.translate(cx, cy); c.rotate(sg * 0.5); rect(c, -h * 0.008, -h * 0.4, h * 0.016, h * 0.8, '#FFFFFF');
        c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(0, -h * 0.4, h * 0.022, h * 0.06, 0, 0, PI * 2); c.fill(); c.restore();
      }
      c.save(); c.beginPath(); c.ellipse(cx, cy, h * 0.12, h * 0.3, 0, 0, PI * 2); c.fillStyle = '#BB0000'; c.fill(); c.clip();
      for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(cx + sg * h * 0.15, cy, h * 0.09, h * 0.32, 0, 0, PI * 2); c.fillStyle = '#000000'; c.fill(); }
      c.restore(); c.save(); c.beginPath(); c.ellipse(cx, cy, h * 0.03, h * 0.12, 0, 0, PI * 2); c.fillStyle = '#FFFFFF'; c.fill();
      for (const dy of [-0.2, 0.2]) { c.beginPath(); c.ellipse(cx, cy + dy * h, h * 0.016, h * 0.045, 0, 0, PI * 2); c.fill(); }
      c.beginPath(); c.ellipse(cx, cy, h * 0.012, h * 0.06, 0, 0, PI * 2); c.fillStyle = '#BB0000'; c.fill(); c.restore();
    }],
    ethiopia: [1 / 2, (c, w, h) => {
      hz(c, w, h, ['#078930', '#FCDD09', '#DA121A']); const cx = w / 2, cy = h / 2, R = h * 0.28; disc(c, cx, cy, R, '#0F47AF');
      const r = R * 0.62, P = Array.from({ length: 5 }, (_, k) => [cx + Math.cos(-PI / 2 + k * 4 * PI / 5) * r, cy + Math.sin(-PI / 2 + k * 4 * PI / 5) * r]);
      c.save(); c.strokeStyle = '#FCDD09'; c.lineWidth = R * 0.07; c.lineJoin = 'miter'; c.beginPath(); P.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.stroke();
      for (let k = 0; k < 5; k++) { const a = PI / 2 + k * 2 * PI / 5; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * 0.42, cy + Math.sin(a) * r * 0.42); c.lineTo(cx + Math.cos(a) * R * 0.9, cy + Math.sin(a) * R * 0.9); c.stroke(); }
      c.restore();
    }],
    algeria: [2 / 3, (c, w, h) => { vt(c, w, h, ['#006233', '#FFFFFF']); const cx = w / 2;
      c.save(); c.beginPath(); c.arc(cx - h * 0.02, h / 2, h * 0.25, 0, PI * 2); c.arc(cx + h * 0.045, h / 2, h * 0.2, 0, PI * 2, true); c.fillStyle = '#D21034'; c.fill('evenodd'); c.restore();
      star(c, cx + h * 0.08, h / 2, h * 0.13, '#D21034', PI); }],
    rwanda: [2 / 3, (c, w, h) => { hzw(c, w, h, [['#00A1DE', 2], ['#FAD201', 1], ['#20603D', 1]]); const x = w * 0.84, y = h * 0.26; sun(c, x, y, h * 0.08, h * 0.17, 24, '#E5BE01', 0.6, 0); disc(c, x, y, h * 0.075, '#00A1DE'); disc(c, x, y, h * 0.06, '#E5BE01'); }],
    namibia: [2 / 3, (c, w, h) => {
      poly(c, [[0, 0], [w, 0], [0, h]], '#003580'); poly(c, [[w, 0], [w, h], [0, h]], '#009543');
      line(c, [[-w * 0.05, h * 1.05], [w * 1.05, -h * 0.05]], h * 0.36, '#FFFFFF'); line(c, [[-w * 0.05, h * 1.05], [w * 1.05, -h * 0.05]], h * 0.27, '#D21034');
      const x = w * 0.18, y = h * 0.27; sun(c, x, y, h * 0.07, h * 0.15, 12, '#FFCE00', 0.6, 0); disc(c, x, y, h * 0.062, '#003580'); disc(c, x, y, h * 0.052, '#FFCE00');
    }],
    car: [2 / 3, (c, w, h) => { hz(c, w, h, ['#003082', '#FFFFFF', '#289728', '#FFCE00']); rect(c, w * 0.41, 0, w * 0.18, h, '#D21034'); star(c, w * 0.17, h * 0.125, h * 0.09, '#FFCE00'); }],
    djibouti: [2 / 3, (c, w, h) => { hz(c, w, h, ['#6AB2E7', '#12AD2B']); const a = h * Math.sqrt(3) / 2; poly(c, [[0, 0], [a, h / 2], [0, h]], '#FFFFFF'); star(c, a / 3, h / 2, h * 0.12, '#D7141A', -PI / 2 + 0.3); }],
    drcongo: [3 / 4, (c, w, h) => {
      rect(c, 0, 0, w, h, '#007FFF'); line(c, [[-w * 0.05, h * 1.05], [w * 1.05, -h * 0.05]], h * 0.27, '#F7D618'); line(c, [[-w * 0.05, h * 1.05], [w * 1.05, -h * 0.05]], h * 0.19, '#CE1021');
      star(c, w * 0.17, h * 0.21, h * 0.13, '#F7D618');
    }],
    comoros: [3 / 5, (c, w, h) => {
      hz(c, w, h, ['#FFC61E', '#FFFFFF', '#CE1126', '#3A75C4']); poly(c, [[0, 0], [w * 0.4, h / 2], [0, h]], '#3D8E33');
      crescent(c, w * 0.12, h / 2, h * 0.2, h * 0.075, 0, h * 0.19, '#FFFFFF', '#3D8E33');
      for (let k = 0; k < 4; k++) star(c, w * 0.15, h * (0.37 + k * 0.087), h * 0.032, '#FFFFFF');
    }],
    saotome: [1 / 2, (c, w, h) => { hzw(c, w, h, [['#12AD2B', 2], ['#FFCE00', 3], ['#12AD2B', 2]]); poly(c, [[0, 0], [w * 0.25, h / 2], [0, h]], '#D21034'); star(c, w * 0.5, h / 2, h * 0.13, '#000000'); star(c, w * 0.75, h / 2, h * 0.13, '#000000'); }],
    /* ---------- islands and stars ---------- */
    australia: [1 / 2, (c, w, h) => {
      rect(c, 0, 0, w, h, '#012169'); canton(c, w / 2, h / 2, unionJack);
      star(c, w / 4, h * 0.75, h * 0.15, '#FFFFFF', -PI / 2, 7, 0.44);
      for (const [x, y, r] of [[0.75, 0.833, 1], [0.75, 0.167, 1], [0.625, 0.45, 1], [0.869, 0.385, 1]]) star(c, w * x, h * y, h / 14, '#FFFFFF', -PI / 2, 7, 0.44);
      star(c, w * 0.8, h * 0.55, h / 24, '#FFFFFF');
    }],
    newzealand: [1 / 2, (c, w, h) => {
      rect(c, 0, 0, w, h, '#012169'); canton(c, w / 2, h / 2, unionJack);
      for (const [x, y, r] of [[0.75, 0.82, 0.075], [0.75, 0.2, 0.062], [0.635, 0.47, 0.062], [0.86, 0.41, 0.052]]) { star(c, w * x, h * y, h * r * 1.3, '#FFFFFF'); star(c, w * x, h * y, h * r, '#C8102E'); }
    }],
    barbados: [2 / 3, (c, w, h) => {
      vt(c, w, h, ['#00267F', '#FFC726', '#00267F']); const cx = w / 2, k = h / 100;                  // the broken trident
      c.fillStyle = '#000000'; c.beginPath();
      c.moveTo(cx - 3 * k, 75 * k); c.lineTo(cx - 3 * k, 44 * k); c.lineTo(cx - 13 * k, 44 * k); c.quadraticCurveTo(cx - 22 * k, 44 * k, cx - 23 * k, 22 * k); c.lineTo(cx - 19 * k, 26 * k); c.quadraticCurveTo(cx - 17 * k, 38 * k, cx - 3 * k, 38 * k);
      c.lineTo(cx - 3 * k, 26 * k); c.lineTo(cx, 20 * k); c.lineTo(cx + 3 * k, 26 * k); c.lineTo(cx + 3 * k, 38 * k); c.quadraticCurveTo(cx + 17 * k, 38 * k, cx + 19 * k, 26 * k); c.lineTo(cx + 23 * k, 22 * k); c.quadraticCurveTo(cx + 22 * k, 44 * k, cx + 13 * k, 44 * k);
      c.lineTo(cx + 3 * k, 44 * k); c.lineTo(cx + 3 * k, 75 * k); c.closePath(); c.fill();
    }],
    samoa: [1 / 2, (c, w, h) => { rect(c, 0, 0, w, h, '#CE1126'); const cw = w / 2, ch = h / 2; rect(c, 0, 0, cw, ch, '#002B7F');
      for (const [x, y, r] of [[0.5, 0.2, 0.1], [0.5, 0.8, 0.12], [0.3, 0.47, 0.1], [0.68, 0.4, 0.09], [0.58, 0.58, 0.06]]) star(c, cw * x, ch * y, ch * r, '#FFFFFF'); }],
    micronesia: [10 / 19, (c, w, h) => { rect(c, 0, 0, w, h, '#75B2DD'); for (let k = 0; k < 4; k++) { const a = -PI / 2 + k * PI / 2; star(c, w / 2 + Math.cos(a) * h * 0.25, h / 2 + Math.sin(a) * h * 0.25, h * 0.08, '#FFFFFF', a); } }],
    capeverde: [10 / 17, (c, w, h) => { hzw(c, w, h, [['#003893', 6], ['#FFFFFF', 1], ['#CF2027', 1], ['#FFFFFF', 1], ['#003893', 3]]); for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5; star(c, w * 3 / 8 + Math.cos(a) * h * 0.25, h * 7 / 12 + Math.sin(a) * h * 0.25, h * 0.04, '#F7D116'); } }],
    tonga: [1 / 2, (c, w, h) => { rect(c, 0, 0, w, h, '#C10000'); rect(c, 0, 0, w * 0.42, h / 2, '#FFFFFF'); const x = w * 0.21, y = h / 4, a = h * 0.06, b = h * 0.18; rect(c, x - a, y - b, 2 * a, 2 * b, '#C10000'); rect(c, x - b, y - a, 2 * b, 2 * a, '#C10000'); }],
    antigua: [2 / 3, (c, w, h) => {
      rect(c, 0, 0, w, h, '#CE1126'); c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w / 2, h); c.closePath(); c.clip();
      rect(c, 0, 0, w, h * 0.38, '#000000'); rect(c, 0, h * 0.38, w, h * 0.2, '#0072C6'); rect(c, 0, h * 0.58, w, h * 0.5, '#FFFFFF');
      c.save(); c.beginPath(); c.rect(0, 0, w, h * 0.38); c.clip(); sun(c, w / 2, h * 0.38, h * 0.1, h * 0.22, 16, '#FCD116', 0.6, 0); c.restore(); c.restore();
    }],
    marshall: [10 / 19, (c, w, h) => {
      rect(c, 0, 0, w, h, '#003893'); poly(c, [[0, h], [w, 0], [w, h * 0.2]], '#DD7500'); poly(c, [[0, h], [w, h * 0.2], [w, h * 0.4]], '#FFFFFF');
      const x = h * 0.38, y = h * 0.32; poly(c, Array.from({ length: 48 }, (_, k) => { const a = -PI / 2 + k * PI / 24, r = k % 2 ? h * 0.06 : (k % 12 === 0 ? h * 0.25 : h * 0.15); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), '#FFFFFF');
    }],
    uzbekistan: [1 / 2, (c, w, h) => {
      hzw(c, w, h, [['#0099B5', 10], ['#CE1126', 0.6], ['#FFFFFF', 10], ['#CE1126', 0.6], ['#1EB53A', 10]]);
      crescent(c, w * 0.12, h * 0.165, h * 0.12, h * 0.032, 0, h * 0.115, '#FFFFFF', '#0099B5');
      const s = h * 0.075, xr = w * 0.385; [3, 4, 5].forEach((n, r) => { for (let k = 0; k < n; k++) star(c, xr - k * s, h * (0.075 + r * 0.09), h * 0.027, '#FFFFFF'); });
    }],
    tajikistan: [1 / 2, (c, w, h) => {
      hzw(c, w, h, [['#CC0000', 2], ['#FFFFFF', 3], ['#006600', 2]]); const cx = w / 2, cy = h / 2;
      crown(c, cx - h * 0.1, cy - h * 0.02, h * 0.2, h * 0.12, '#F8C300');
      for (let k = 0; k < 7; k++) { const a = -PI / 2 + (k - 3) * 0.32; star(c, cx + Math.cos(a) * h * 0.2, cy + h * 0.1 + Math.sin(a) * h * 0.2, h * 0.032, '#F8C300'); }
    }],
  });
})(window);
