"""Draw town: the narration plus sound effects made in code -> films/draw/audio/voice_sfx.wav. No music of any kind.
A springy boing when a hat grows, the ceiling fan's whir and the thwack when the hat hits it, a whoosh as the shop
hat goes through the roof, birds at the nest, a mic thump for the mayor, a long rising whoosh for his hat, crickets at night."""
import json, subprocess, numpy as np, soundfile as sf
SR = 48000
C = json.loads(subprocess.run(['node', '-e', """global.window=global;require('./js/core.js');require('./films/draw/lines.js');require('./films/draw/core.js');
const T=window.TL;console.log(JSON.stringify({dur:T.DURATION,shots:T.shots,G:T.EV,S:T.S.map(s=>[s.t0,s.t1])}))"""], capture_output=True, text=True, check=True).stdout)
DUR, G, SH = C['dur'], C['G'], {n: (a, (C['shots'][i + 1][0] if i + 1 < len(C['shots']) else C['dur'])) for i, (a, n) in enumerate(C['shots'])}
v, vsr = sf.read('films/draw/audio/voice.wav'); v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v).astype(np.float32)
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
def scratch(d):                                                  # crayon on paper: dry, scratchy strokes
    x = band(noise(d), 1800, 7000); t = tt(d); return (x * (0.5 + 0.5 * np.abs(np.sin(t * 2 * np.pi * 5.5))) * 0.8).astype(np.float32)
def pop(d=0.18):
    t = tt(d); return (np.sin(2 * np.pi * np.cumsum(500 - 1800 * t) / SR) * np.exp(-t * 25) + band(noise(d), 1500, 6000) * np.exp(-t * 40) * 0.4).astype(np.float32)
def clang(f0=180):
    t = tt(1.0); x = sum(np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * (4 + 3 * i)) / (i + 1) for i, r in enumerate((1, 2.76, 5.4, 8.9)))
    return (x * 0.5 + band(noise(1.0), 80, 1200) * np.exp(-t * 6) * 0.8).astype(np.float32)
sh = lambda n: SH[n][0]
put(scratch(0.9), 1.7, -18); put(pop(), G['star'], -12)
put(scratch(0.8), G['pizza'] - 0.9, -18); put(pop(), G['pizza'], -10)
put(scratch(1.4), sh('driver') + 0.2, -19)
put(whoosh(0.5, 300, 1500), G['bus'] - 0.05, -16); put(clang(150), G['busHit'], -12); put(thump(0.6, 55), G['busHit'], -9)
d2 = 1.3; put(band(noise(d2), 1500, 6000) * np.exp(-tt(d2) * 1.6) * 0.8, G['busHit'] + 0.05, -19)
put(scratch(1.6), sh('mayorDraw') + 0.2, -19)
for k in range(5): put(thump(0.25, 70), G['statue'] + 0.1 + k * 0.42, -12)
for n in ('lines',):
    a2, b2 = SH[n]
    for k in range(int((b2 - a2) / 0.38)): put(thump(0.12, 90) * 0.6, a2 + 0.15 + k * 0.38, -22)
put(band(noise(2.2), 30, 140) * env(int(2.2 * SR), 0.6, 0.8), sh('pencil'), -14)
put(whoosh(3.2, 60, 600), G['hand'], -9); put(band(noise(3.0), 25, 90) * env(int(3.0 * SR), 0.8, 1.0), G['hand'], -10)
put(whoosh(1.4, 200, 3000), sh('pullback'), -12)
put(band(noise(0.6), 2000, 8000) * np.exp(-tt(0.6) * 4) * 0.6, sh('reveal') + 0.1, -18)
put(whoosh(1.5, 80, 900, rise=False), G['erase'] - 1.6, -12)
er_len = DUR - G['erase']; t3 = tt(er_len); put(band(noise(er_len), 200, 1800) * (0.55 + 0.45 * np.abs(np.sin(t3 * 7))) * env(len(t3), 0.05, 0.4), G['erase'], -12)
for n, (a2, b2) in SH.items():
    if n not in ('aerial', 'pullback', 'reveal', 'eraser', 'erased', 'wonder2'): put(whoosh(0.3, 800, 2400) * 0.6, a2 - 0.12, -24)
fx = fx[:N]; vv = np.zeros(N, np.float32); vv[:min(N, len(v))] = v[:N]
w = int(0.05 * SR); e = np.sqrt(np.convolve(vv ** 2, np.ones(w) / w, 'same')); act = np.convolve((e > 0.01).astype(np.float32), np.hanning(int(0.3 * SR)) / (0.1 * SR), 'same').clip(0, 1)
fx *= 1 - 0.78 * act; out = vv * 1.0 + fx; out /= max(1.0, np.abs(out).max() / 0.95)
sf.write('films/draw/audio/voice_sfx.wav', out, SR, subtype='PCM_16')
for i, (a, b) in enumerate(C['S']):
    s0, s1 = int(a * SR), int(b * SR); vr = 20 * np.log10(np.sqrt(np.mean(vv[s0:s1] ** 2)) + 1e-9); fr = 20 * np.log10(np.sqrt(np.mean(fx[s0:s1] ** 2)) + 1e-9)
    print(f'{i+1:2d} voice {vr:6.1f} fx {fr:6.1f} margin {vr - fr:+5.1f}{"" if vr - fr >= 12 else " LOW"}')
