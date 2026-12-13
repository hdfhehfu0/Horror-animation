"""Nose town: the narration plus sound effects made in code -> films/nose/audio/voice_sfx.wav. No music of any kind.
A springy boing when a hat grows, the ceiling fan's whir and the thwack when the hat hits it, a whoosh as the shop
hat goes through the roof, birds at the nest, a mic thump for the mayor, a long rising whoosh for his hat, crickets at night."""
import json, subprocess, numpy as np, soundfile as sf
SR = 48000
C = json.loads(subprocess.run(['node', '-e', """global.window=global;require('./js/core.js');require('./films/nose/lines.js');require('./films/nose/core.js');
const T=window.TL;console.log(JSON.stringify({dur:T.DURATION,shots:T.shots,G:T.LIE,S:T.S.map(s=>[s.t0,s.t1])}))"""], capture_output=True, text=True, check=True).stdout)
DUR, G, SH = C['dur'], C['G'], {n: (a, (C['shots'][i + 1][0] if i + 1 < len(C['shots']) else C['dur'])) for i, (a, n) in enumerate(C['shots'])}
v, vsr = sf.read('films/nose/audio/voice.wav'); v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v).astype(np.float32)
N = int(DUR * SR); fx = np.zeros(N + SR, np.float32); rng = np.random.default_rng(7)
def put(x, t, db=0.0): i = int(t * SR); fx[i:i + len(x)] += x[:len(fx) - i] * 10 ** (db / 20)
tt = lambda d: np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.1): e = np.ones(n); na, nr = int(a * SR), int(r * SR); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def boing(d=0.55, f0=140, f1=520):                               # a spring: the pitch slides up and wobbles as it settles
    t = tt(d); f = f0 + (f1 - f0) * (1 - np.exp(-t * 9)) * (1 + 0.12 * np.sin(t * 60) * np.exp(-t * 5))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) * env(len(t))).astype(np.float32)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def band(x, lo, hi):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR); X[(fr < lo) | (fr > hi)] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
def whoosh(d, lo=300, hi=3000, rise=True):
    t = tt(d); x = noise(d); out = np.zeros_like(x); seg = int(0.05 * SR)
    for i in range(0, len(x), seg):
        k = i / len(x); f = lo + (hi - lo) * (k if rise else 1 - k); out[i:i + seg] = band(x[i:i + seg * 2], f * 0.6, f * 1.6)[:len(out[i:i + seg])]
    return (out * np.sin(np.pi * t / d) ** 1.5).astype(np.float32)
def chirp(f0=3200, f1=4800, d=0.09): t = tt(d); return (np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, len(t))) / SR) * np.sin(np.pi * t / d)).astype(np.float32)
def thump(d=0.35, f0=110): t = tt(d); return (np.sin(2 * np.pi * np.cumsum(f0 * np.exp(-t * 6)) / SR) * np.exp(-t * 12)).astype(np.float32)
def stretch(d):                                                   # a rubbery squeak sliding up, with a little air
    t = tt(d); f = 260 + 700 * (t / d) ** 0.7 + 25 * np.sin(t * 70)
    return (0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.minimum(1, t / d * 1.2)) ** 0.5 * np.exp(-t * 0.8) + 0.25 * whoosh(d, 400, 2200)[:len(t)]).astype(np.float32)
def lie_len(t, t0, L, dur):
    k = np.clip((t - t0) / dur, 0, 1); return L * np.where(k >= 1, 1, 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2)
def clang(f0=420):                                                # a metal box falling: a few inharmonic ringing partials
    t = tt(0.6); x = sum(np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * (6 + 3 * i)) / (i + 1) for i, r in enumerate((1, 2.76, 5.4, 8.9)))
    return (x * 0.5 + band(noise(0.6), 2000, 8000) * np.exp(-t * 30) * 0.4).astype(np.float32)
def bark():
    t = tt(0.16); f = 330 - 140 * t / 0.16
    return ((np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + band(noise(0.16), 400, 1600) * 0.5) * np.sin(np.pi * t / 0.16) ** 0.6).astype(np.float32)
put(stretch(0.5), G['hook'], -13); put(stretch(1.8), G['mail'], -14); put(stretch(1.0), G['uncle'], -14); put(stretch(1.3), G['barber'], -14); put(stretch(0.7), G['mayor'], -12)
for k, d in enumerate((0, 0.45, 0.85)): put(bark(), SH['mailman'][0] + 0.35 + d, -15)
tt_ = np.arange(0, 3, 0.005); ml = lie_len(G['mail'] + tt_, G['mail'], 15, 2.0)
for d, f0 in ((5, 430), (9, 390), (13, 470)): put(clang(f0), G['mail'] + tt_[np.argmax(ml >= d)], -14)
tb = G['shatter']
put(thump(0.25, 160), tb, -14)
for k in range(26): put(band(noise(0.05), 3000, 9000) * np.exp(-tt(0.05) * 60), tb + rng.random() ** 2 * 0.7, -12 - rng.random() * 8)
for k in range(8): put(band(noise(0.03), 2500, 7000) * np.exp(-tt(0.03) * 90), SH['barber'][0] + 0.3 + k * 0.33, -20)
a2, b2 = SH['bus']; put(band(noise(b2 - a2), 40, 160) * env(int((b2 - a2) * SR), 0.2, 0.3), a2, -20)
a2, b2 = SH['morning'][0], SH['signWalk'][0]
for k in range(10): put(chirp(2800 + rng.random() * 1500, 4200 + rng.random() * 1500, 0.06 + rng.random() * 0.06), a2 + 0.2 + k * (b2 - a2 - 0.4) / 10, -22)
for n in ('signWalk', 'approach'):
    a2, b2 = SH[n]
    for k in range(int((b2 - a2) / 0.38)): put(thump(0.12, 90) * 0.6, a2 + 0.15 + k * 0.38, -22)
put(thump(0.3, 120), SH['sign'][0] + 0.05, -16)
hit = G['mayor'] + 0.35; put(thump(0.9, 60), hit, -6); put(band(noise(1.4), 60, 900) * np.exp(-tt(1.4) * 2.2), hit, -10)
for k in range(10): put(band(noise(0.08), 300, 2500) * np.exp(-tt(0.08) * 30), hit + 0.4 + rng.random() * 1.3, -18)
for n, (a2, b2) in SH.items():
    if n not in ('aerial', 'mailboxes', 'faceUncle', 'faceBarber', 'silent2', 'silent3', 'tower'): put(whoosh(0.3, 800, 2400) * 0.6, a2 - 0.12, -24)
fx = fx[:N]; vv = np.zeros(N, np.float32); vv[:min(N, len(v))] = v[:N]
w = int(0.05 * SR); e = np.sqrt(np.convolve(vv ** 2, np.ones(w) / w, 'same')); act = np.convolve((e > 0.01).astype(np.float32), np.hanning(int(0.3 * SR)) / (0.1 * SR), 'same').clip(0, 1)
fx *= 1 - 0.78 * act; out = vv * 1.0 + fx; out /= max(1.0, np.abs(out).max() / 0.95)
sf.write('films/nose/audio/voice_sfx.wav', out, SR, subtype='PCM_16')
for i, (a, b) in enumerate(C['S']):
    s0, s1 = int(a * SR), int(b * SR); vr = 20 * np.log10(np.sqrt(np.mean(vv[s0:s1] ** 2)) + 1e-9); fr = 20 * np.log10(np.sqrt(np.mean(fx[s0:s1] ** 2)) + 1e-9)
    print(f'{i+1:2d} voice {vr:6.1f} fx {fr:6.1f} margin {vr - fr:+5.1f}{"" if vr - fr >= 12 else " LOW"}')
