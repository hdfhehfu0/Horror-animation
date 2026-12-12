"""Hat town: the narration plus sound effects made in code -> films/hat/audio/voice_sfx.wav. No music of any kind.
A springy boing when a hat grows, the ceiling fan's whir and the thwack when the hat hits it, a whoosh as the shop
hat goes through the roof, birds at the nest, a mic thump for the mayor, a long rising whoosh for his hat, crickets at night."""
import json, subprocess, numpy as np, soundfile as sf
SR = 48000
C = json.loads(subprocess.run(['node', '-e', """global.window=global;require('./js/core.js');require('./films/hat/lines.js');require('./films/hat/core.js');
const T=window.TL;console.log(JSON.stringify({dur:T.DURATION,shots:T.shots,G:T.GROW,S:T.S.map(s=>[s.t0,s.t1])}))"""], capture_output=True, text=True, check=True).stdout)
DUR, G, SH = C['dur'], C['G'], {n: (a, (C['shots'][i + 1][0] if i + 1 < len(C['shots']) else C['dur'])) for i, (a, n) in enumerate(C['shots'])}
v, vsr = sf.read('films/hat/audio/voice.wav'); v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v).astype(np.float32)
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
# hats
put(boing(), G['liar'], -12); put(band(noise(0.08), 1500, 5000) * np.exp(-tt(0.08) * 40), G['liar'], -16)
put(boing(0.8, 110, 420), G['dad'], -12)
put(whoosh(1.6, 200, 2500), G['shop'], -13); put(thump(0.5, 70), G['shop'] + 0.05, -10)
put(boing(0.4, 260, 700), G['mostly'], -12)
put(whoosh(min(4.0, SH['night'][0] - G['mayor']), 150, 3500), G['mayor'], -13); put(boing(0.9, 90, 380), G['mayor'], -13)
# the ceiling fan: whir in the room, then the thwack and a rattle as it spins the hat
a, b = SH['sofa'][0], SH['fan'][1]; t = tt(b - a)
put(band(noise(b - a), 80, 400) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 / (np.pi * 2) * 4 * t)) * env(len(t), 0.2, 0.2), a, -22)
for k in range(8): put(band(noise(0.06), 600, 3000) * np.exp(-tt(0.06) * 50), G['dad'] + 0.6 + k * 0.17, -14 - k * 1.5)
# birds at the nest
a, b = SH['nest']
for k in range(9): put(chirp(2800 + rng.random() * 1500, 4200 + rng.random() * 1500, 0.06 + rng.random() * 0.06), a + 0.2 + k * (b - a - 0.4) / 9, -20)
# the mayor taps the mic; crickets on the rooftop
put(thump(0.3, 140), SH['stage'][0] + 0.4, -12); put(thump(0.3, 140), SH['stage'][0] + 0.75, -14)
a, b = SH['night']
for k in range(int((b - a) * 6)): put(chirp(4300, 4500, 0.03) * 0.8, a + 0.1 + k / 6 + rng.random() * 0.05, -26)
# shot cuts get a soft swish
for n, (a, b) in SH.items():
    if n not in ('aerial', 'liarHat', 'roof', 'mayorHat', 'mostly'): put(whoosh(0.3, 800, 2400) * 0.6, a - 0.12, -24)
fx = fx[:N]; vv = np.zeros(N, np.float32); vv[:min(N, len(v))] = v[:N]
w = int(0.05 * SR); e = np.sqrt(np.convolve(vv ** 2, np.ones(w) / w, 'same')); act = np.convolve((e > 0.01).astype(np.float32), np.hanning(int(0.3 * SR)) / (0.1 * SR), 'same').clip(0, 1)
fx *= 1 - 0.78 * act; out = vv * 1.0 + fx; out /= max(1.0, np.abs(out).max() / 0.95)
sf.write('films/hat/audio/voice_sfx.wav', out, SR, subtype='PCM_16')
for i, (a, b) in enumerate(C['S']):
    s0, s1 = int(a * SR), int(b * SR); vr = 20 * np.log10(np.sqrt(np.mean(vv[s0:s1] ** 2)) + 1e-9); fr = 20 * np.log10(np.sqrt(np.mean(fx[s0:s1] ** 2)) + 1e-9)
    print(f'{i+1:2d} voice {vr:6.1f} fx {fr:6.1f} margin {vr - fr:+5.1f}{"" if vr - fr >= 12 else " LOW"}')
