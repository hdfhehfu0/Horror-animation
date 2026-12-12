/* =========================================================================
   COLOUR BATTLE — audio.js : every sound comes from the physics events.
   Hard clacks when balls hit, soft taps off the ring, a rasp on the spikes,
   a burst for a knock-out, a deep hit for GO and for the winner. No music.
   ========================================================================= */
(function (g) {
  'use strict';
  const { TL } = g, S = TL.S;
  async function renderSoundtrack(sampleRate = 48000) {
    const ac = new OfflineAudioContext(2, Math.ceil(sampleRate * TL.DURATION), sampleRate);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4; comp.connect(ac.destination);
    const master = ac.createGain(); master.gain.value = 0.8; master.connect(comp);
    const nb = ac.createBuffer(1, sampleRate * 2, sampleRate), nd = nb.getChannelData(0); let sd = 12345; for (let i = 0; i < nd.length; i++) { sd = (sd * 16807) % 2147483647; nd[i] = sd / 1073741823.5 - 1; }
    const out = (x) => { const p = ac.createStereoPanner(); p.pan.value = Math.max(-0.7, Math.min(0.7, ((x == null ? 540 : x) - 540) / 540 * 0.7)); p.connect(master); return p; };
    const noise = (t, dur, off = 0) => { const s = ac.createBufferSource(); s.buffer = nb; s.start(t, off % 1.5, dur + 0.05); return s; };
    function burst(t, dur, type, freq, q, gain, dst, decay = dur) {
      const s = noise(t, dur, t * 7.3), f = ac.createBiquadFilter(), gn = ac.createGain(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      gn.gain.setValueAtTime(gain, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + decay); s.connect(f); f.connect(gn); gn.connect(dst);
    }
    function body(t, f0, f1, dur, gain, dst) {
      const o = ac.createOscillator(), og = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(gain, t + 0.004); og.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(og); og.connect(dst); o.start(t); o.stop(t + dur + 0.02);
    }
    function whoosh(t, dur, gain) {
      const s = noise(t, dur, 0.3), f = ac.createBiquadFilter(), gn = ac.createGain(); f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(3000, t + dur * 0.7);
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(gain, t + dur * 0.55); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(gn); gn.connect(master);
    }
    const H0 = TL.HOOK;
    // the hook and GO
    whoosh(0, 0.45, 0.3); body(0.05, 95, 34, 0.6, 0.7, master); body(1.8, 110, 30, 0.8, 0.9, master); burst(1.8, 0.2, 'lowpass', 400, 0.7, 0.5, master);
    let lastHit = -1, lastWall = -1;
    for (const e of S.events) {
      const t = H0 + e.t; if (t >= TL.tCard) continue;
      if (e.type === 'hit' && t - lastHit > 0.045) {                                 // two hard balls meeting
        lastHit = t; const v = Math.min(1, e.v / 1400), d = out(e.x);
        burst(t, 0.05, 'bandpass', 2200 + 900 * v, 2.5, 0.25 + 0.55 * v, d, 0.045); body(t, 240 + 120 * v, 110, 0.09, 0.25 + 0.45 * v, d);
      } else if (e.type === 'wall' && e.v > 260 && t - lastWall > 0.07) {           // a tap off the ring
        lastWall = t; const v = Math.min(1, e.v / 1400); burst(t, 0.04, 'bandpass', 1100, 2, 0.08 + 0.18 * v, out(e.x), 0.035);
      } else if (e.type === 'dmg' && e.kind === 'spike') {                           // the spikes rasp
        const d = out(e.x); burst(t, 0.12, 'highpass', 3500, 0.7, 0.35, d, 0.11); burst(t + 0.02, 0.06, 'bandpass', 1500, 4, 0.25, d, 0.05);
      } else if (e.type === 'out') {                                                 // knocked out
        const d = out(e.x), s = noise(t, 0.6, 0.9), f = ac.createBiquadFilter(), gn = ac.createGain(); f.type = 'lowpass';
        f.frequency.setValueAtTime(5000, t); f.frequency.exponentialRampToValueAtTime(180, t + 0.55); gn.gain.setValueAtTime(0.9, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
        s.connect(f); f.connect(gn); gn.connect(d); body(t, 120, 28, 0.9, 1.0, master);
      }
    }
    // the winner, then the card
    body(TL.tWin, 100, 30, 1.0, 1.0, master); whoosh(TL.tWin - 0.1, 0.6, 0.35);
    for (let k = 0; k < 6; k++) burst(TL.tWin + 0.25 + k * 0.11, 0.05, 'bandpass', 1800 + k * 150, 3, 0.18, out(200 + k * 140), 0.04);
    whoosh(TL.tCard - 0.22, 0.55, 0.4); body(TL.tCard + 0.05, 95, 34, 0.6, 0.7, master);
    for (let j = 0; j < 4; j++) burst(TL.tCard + 0.45 + j * 0.15, 0.04, 'bandpass', 2400, 3, 0.25, master, 0.035);
    return await ac.startRendering();
  }
  function bufferToWav(buffer) {
    const ch = buffer.numberOfChannels, len = buffer.length, sr = buffer.sampleRate;
    const data = new DataView(new ArrayBuffer(44 + len * ch * 2));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) data.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); data.setUint32(4, 36 + len * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true);
    data.setUint32(24, sr, true); data.setUint32(28, sr * ch * 2, true); data.setUint16(32, ch * 2, true);
    data.setUint16(34, 16, true); w(36, 'data'); data.setUint32(40, len * ch * 2, true);
    const chans = []; for (let c = 0; c < ch; c++) chans.push(buffer.getChannelData(c));
    let o = 44;
    for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, chans[c][i])); data.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
    return new Blob([data.buffer], { type: 'audio/wav' });
  }
  g.Sound = { renderSoundtrack, bufferToWav };
})(window);
