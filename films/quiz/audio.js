/* =========================================================================
   GUESS THE FLAG — audio.js : the sound, synthesised. No music of any kind:
   clock-like clicks for 3-2-1, whooshes as flags fly, a soft pop on the answer,
   a low thump for the hook and the hard ones.
   ========================================================================= */
(function (g) {
  'use strict';
  const { TL } = g;
  async function renderSoundtrack(sampleRate = 48000) {
    const ac = new OfflineAudioContext(2, Math.ceil(sampleRate * TL.DURATION), sampleRate);
    const master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    const nb = ac.createBuffer(1, sampleRate * 2, sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const noise = (t, dur) => { const s = ac.createBufferSource(); s.buffer = nb; s.start(t, Math.random() * 0.5, dur + 0.05); return s; };
    function whoosh(t, dur = 0.5, gain = 0.5, pan = -1) {
      const s = noise(t, dur), f = ac.createBiquadFilter(), gn = ac.createGain(), p = ac.createStereoPanner();
      f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(3200, t + dur * 0.7); f.frequency.exponentialRampToValueAtTime(900, t + dur);
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(gain, t + dur * 0.55); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      p.pan.setValueAtTime(-pan * 0.6, t); p.pan.linearRampToValueAtTime(pan * 0.6, t + dur);
      s.connect(f); f.connect(gn); gn.connect(p); p.connect(master);
    }
    function click(t, gain = 0.5) {                     // a dry wooden tick
      const s = noise(t, 0.04), f = ac.createBiquadFilter(), gn = ac.createGain();
      f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 3;
      gn.gain.setValueAtTime(gain, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
      s.connect(f); f.connect(gn); gn.connect(master);
      const o = ac.createOscillator(), og = ac.createGain(); o.frequency.setValueAtTime(1100, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.03);
      og.gain.setValueAtTime(gain * 0.35, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.03); o.connect(og); og.connect(master); o.start(t); o.stop(t + 0.05);
    }
    function pop(t, gain = 0.6) {                       // a round, soft pop
      const o = ac.createOscillator(), og = ac.createGain();
      o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.16);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(gain, t + 0.008); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(og); og.connect(master); o.start(t); o.stop(t + 0.25);
      const s = noise(t, 0.06), f = ac.createBiquadFilter(), gn = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 1800;
      gn.gain.setValueAtTime(gain * 0.5, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.06); s.connect(f); f.connect(gn); gn.connect(master);
    }
    function thump(t, gain = 0.8, dur = 0.7) {          // a deep, felt hit
      const o = ac.createOscillator(), og = ac.createGain();
      o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(34, t + dur * 0.8);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(gain, t + 0.01); og.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(og); og.connect(master); o.start(t); o.stop(t + dur + 0.05);
      const s = noise(t, 0.25), f = ac.createBiquadFilter(), gn = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 260;
      gn.gain.setValueAtTime(gain * 0.6, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); s.connect(f); f.connect(gn); gn.connect(master);
    }
    // the hook
    whoosh(0.0, 0.45, 0.35, 1); thump(0.06, 0.7); pop(0.33, 0.45); thump(0.72, 0.55, 0.5); pop(0.75, 0.5);
    // each flag
    TL.Q.forEach((q, i) => {
      const a = TL.HOOK + i * TL.PER;
      whoosh(a - 0.22, 0.55, 0.42, -1);
      [0.3, 1.3, 2.3].forEach((d, j) => { click(a + d, j === 2 ? 0.75 : 0.5); if (q.lvl === 3) click(a + d + 0.5, 0.3); });
      pop(a + TL.REVEAL, 0.65); if (q.lvl >= 2) thump(a + TL.REVEAL, q.lvl === 3 ? 0.8 : 0.45, 0.55);
    });
    // the end card
    const e = TL.DURATION - TL.END;
    whoosh(e - 0.22, 0.55, 0.42, -1); thump(e + 0.05, 0.7); pop(e + 0.38, 0.55);
    [0, 1, 2, 3].forEach((j) => click(e + 0.72 + j * 0.12, 0.3));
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
