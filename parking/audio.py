#!/usr/bin/env python3
"""Parking Puzzles soundtrack: music + sound effects, synthesised from the
episode's event list and per-frame telemetry (written by parking/render.js).

    python3 parking/audio.py out/parking/ep1.json out/parking/ep1.wav

Everything is generated here with numpy (no samples): an upbeat music loop, the
engine, tyre squeal, crash, fail buzzer, tape rewind, parking-sensor beeps, gear
clunks, horn, success chime, title whoosh and the end-card pop.
"""
import json, sys, wave
import numpy as np

SR = 48000
FPS = 30
rng = np.random.default_rng(1234)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, r=None, d=None):
    """attack / exponential decay envelope of n samples"""
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    if d:
        e[na:] *= np.exp(-np.arange(n - na) / (d * SR))
    if r:
        nr = min(n, int(r * SR))
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def lp(x, fc):
    """one-pole low-pass (fc scalar or per-sample array)"""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s)
        y[i] = s
    return y


def lp_fast(x, fc):
    # vectorised one-pole via scipy-free IIR using cumulative trick (fixed fc)
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    s = 0.0
    b = 1 - a
    # chunked python loop is slow for long signals; use np.frompyfunc-free approach
    for i in range(len(x)):
        s = b * s + a * x[i]
        y[i] = s
    return y


def bp_noise(n, lo, hi):
    """band-limited noise via FFT masking"""
    x = rng.standard_normal(n)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n)
    return y / (np.abs(y).max() + 1e-9)


def saw(f, ph=None):
    ph = np.cumsum(f / SR) if ph is None else ph
    return 2 * (ph % 1) - 1


def add(buf, sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= len(buf):
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    n = min(len(sig), len(buf) - i)
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + n, 0] += sig[:n] * gain * l * 1.414
    buf[i:i + n, 1] += sig[:n] * gain * r * 1.414


# ---------------------------------------------------------------- music
def music(dur, key_semitones, seed, bpm=118):
    r = np.random.default_rng(seed)
    beat = 60 / bpm
    out = np.zeros(int(dur * SR) + SR)
    root = 110 * 2 ** (key_semitones / 12)  # A2 shifted
    prog = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]]   # i  VI  III  VII
    mel_pat = [0, 2, 1, 2, 0, 2, 1, 3]
    bars = int(dur / (4 * beat)) + 2

    def kick():
        tt = t_(0.32)
        f = 48 + 90 * np.exp(-tt * 28)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.002, d=0.12)

    def clap():
        n = int(0.18 * SR)
        return bp_noise(n, 900, 6000) * env(n, 0.002, d=0.05) * 0.8

    def hat(open_=False):
        n = int((0.12 if open_ else 0.04) * SR)
        return bp_noise(n, 7000, 16000) * env(n, 0.001, d=0.04 if open_ else 0.012) * 0.5

    def pluck(f, d=0.22):
        tt = t_(d)
        x = np.sign(np.sin(2 * np.pi * f * tt)) * 0.5 + np.sin(2 * np.pi * 2 * f * tt) * 0.3
        return x * env(len(tt), 0.003, d=0.09)

    def bass(f, d):
        tt = t_(d)
        x = saw(np.full(len(tt), f)) * 0.6 + np.sin(2 * np.pi * f * tt) * 0.8
        x = lp_fast(x, 600)
        return x * env(len(tt), 0.005, r=0.04)

    K, C, H, HO = kick(), clap(), hat(), hat(True)
    for b in range(bars):
        chord = prog[b % 4]
        t0 = b * 4 * beat
        for q in range(4):
            tq = t0 + q * beat
            i = int(tq * SR)
            if i >= len(out):
                break
            seg = lambda s: out[i:i + len(s)].__iadd__(s[:max(0, len(out) - i)])
            seg(K * 0.9)
            if q in (1, 3):
                seg(C * 0.55)
            for e in range(2):
                j = int((tq + e * beat / 2) * SR)
                h = HO if e == 1 else H
                out[j:j + len(h)] += h[:max(0, len(out) - j)] * (0.35 if e == 1 else 0.25)
            # bass: root on the beat, octave on the off-beat
            fb = root * 2 ** (chord[0] / 12)
            for e, mul in ((0, 1), (1, 2)):
                j = int((tq + e * beat / 2) * SR)
                s = bass(fb * mul, beat / 2 * 0.9)
                out[j:j + len(s)] += s[:max(0, len(out) - j)] * 0.32
        # pluck arpeggio, 8th notes, two octaves up
        for e in range(8):
            j = int((t0 + e * beat / 2) * SR)
            note = chord[mel_pat[(e + b) % 8] % 3] + (12 if mel_pat[e] == 3 else 0)
            if r.random() < 0.15:
                continue
            s = pluck(root * 4 * 2 ** (note / 12))
            out[j:j + len(s)] += s[:max(0, len(out) - j)] * 0.12
    return out[:int(dur * SR)]


# ---------------------------------------------------------------- sound effects
def engine_track(n_frames, speeds, gain, dur, mute):
    """speeds: |v| per frame (m/s); mute: per-frame 0/1 (rewind or after the end)"""
    n = int(dur * SR)
    tf = np.arange(n) / SR * FPS
    v = np.interp(tf, np.arange(n_frames), speeds)
    m = np.interp(tf, np.arange(n_frames), mute)
    f = 34 + 7.5 * v
    ph = np.cumsum(f / SR)
    x = saw(None, ph) * 0.5 + np.sin(2 * np.pi * ph * 0.5) * 0.7 + np.sin(2 * np.pi * ph * 2) * 0.25
    puls = 0.6 + 0.4 * np.sin(2 * np.pi * ph * 2)          # firing pulses
    x = x * puls + 0.15 * bp_noise(n, 80, 900) * (0.3 + v / 8)
    x = lp_fast(x, 900)
    amp = (0.25 + 0.75 * np.clip(v / 7, 0, 1)) * (1 - m)
    amp = lp_fast(amp, 6)
    return x * amp * gain


def screech(d):
    tt = t_(d)
    f = 2300 + 250 * np.sin(2 * np.pi * 9 * tt) + 120 * rng.standard_normal(len(tt)).cumsum() / np.sqrt(len(tt)) * 0
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + 0.7 * bp_noise(len(tt), 1500, 4500)
    e = np.minimum(1, tt / 0.06) * np.minimum(1, (d - tt) / 0.05 + 0.4)
    return x * e


def crash(strength):
    d = 1.2
    tt = t_(d)
    thump = np.sin(2 * np.pi * np.cumsum(55 + 70 * np.exp(-tt * 30)) / SR) * np.exp(-tt / 0.18)
    noise = bp_noise(len(tt), 150, 9000) * np.exp(-tt / 0.09)
    crunch = bp_noise(len(tt), 400, 3000) * np.exp(-tt / 0.25) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 37 * tt)))
    metal = sum(np.sin(2 * np.pi * f * tt + p) * np.exp(-tt / dd) * a for f, dd, a, p in
                [(312, 0.5, 0.5, 0), (547, 0.35, 0.4, 1), (873, 0.3, 0.35, 2), (1291, 0.22, 0.3, 3), (2017, 0.15, 0.25, 4), (3150, 0.1, 0.2, 5)])
    debris = np.zeros(len(tt))
    for k in range(14):
        st = int(rng.uniform(0.03, 0.7) * SR)
        f = rng.uniform(2500, 7000)
        p = np.sin(2 * np.pi * f * t_(0.06)) * np.exp(-t_(0.06) / 0.015)
        debris[st:st + len(p)] += p[:max(0, len(debris) - st)] * rng.uniform(0.1, 0.3)
    s = 0.5 + 0.5 * min(1.5, strength / 4)
    return (thump * 1.1 + noise * 0.8 + crunch * 0.45 + metal * 0.5 + debris * 0.6) * s


def buzzer():
    out = np.zeros(int(0.55 * SR))
    for k, (f, st) in enumerate(((311, 0.0), (233, 0.2))):
        tt = t_(0.3)
        x = np.sign(np.sin(2 * np.pi * f * tt)) * 0.4 + saw(np.full(len(tt), f * 1.005)) * 0.3
        x = lp_fast(x, 2500) * env(len(tt), 0.004, r=0.05)
        i = int(st * SR)
        out[i:i + len(x)] += x[:len(out) - i]
    return out


def rewind_fx(d):
    tt = t_(d)
    f = 260 + 900 * (tt / d) ** 0.7
    warble = saw(f * (1 + 0.06 * np.sin(2 * np.pi * 23 * tt))) * 0.35
    warble = lp_fast(warble, 2600)
    hiss = bp_noise(len(tt), 1500, 9000) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * tt))
    chirps = np.sin(2 * np.pi * np.cumsum(1200 + 600 * ((tt * 14) % 1)) / SR) * 0.15
    e = np.minimum(1, tt / 0.05) * np.minimum(1, (d - tt) / 0.08)
    x = (warble + hiss * 0.35 + chirps) * e
    click = bp_noise(int(0.03 * SR), 1000, 8000) * env(int(0.03 * SR), 0.001, d=0.006)
    x[:len(click)] += click * 0.8
    return x


def beep():
    tt = t_(0.07)
    return np.sin(2 * np.pi * 2350 * tt) * env(len(tt), 0.003, r=0.02)


def clunk():
    tt = t_(0.12)
    return (np.sin(2 * np.pi * 140 * tt) * 0.8 + bp_noise(len(tt), 500, 4000) * 0.4) * np.exp(-tt / 0.025)


def horn(d=0.5):
    tt = t_(d)
    x = sum(np.sign(np.sin(2 * np.pi * f * tt)) for f in (415, 523)) * 0.3
    return lp_fast(x, 3000) * env(len(tt), 0.01, r=0.05)


def chime():
    out = np.zeros(int(1.6 * SR))
    for k, semi in enumerate((0, 4, 7, 12, 16)):
        f = 1046.5 * 2 ** (semi / 12)
        tt = t_(1.2)
        x = sum(np.sin(2 * np.pi * f * m * tt) * a * np.exp(-tt / (0.5 / m)) for m, a in ((1, 1), (2.76, 0.35), (5.4, 0.15)))
        i = int(k * 0.07 * SR)
        out[i:i + len(x)] += x[:len(out) - i] * 0.5
    sp = bp_noise(len(out), 6000, 14000) * np.exp(-t_(1.6) / 0.35) * 0.25
    return out + sp


def whoosh(d=0.5, up=True):
    tt = t_(d)
    n = len(tt)
    x = rng.standard_normal(n)
    fc = (300 + 5000 * (tt / d)) if up else (5000 - 4700 * (tt / d))
    y = lp(x, fc) - lp(x, fc * 0.3)
    e = np.sin(np.pi * tt / d) ** 2
    return y / (np.abs(y).max() + 1e-9) * e


def pop():
    tt = t_(0.15)
    return np.sin(2 * np.pi * np.cumsum(900 - 600 * tt / 0.15) / SR) * np.exp(-tt / 0.03)


def tick():
    tt = t_(0.05)
    return np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt / 0.008)


def final_hit():
    tt = t_(2.5)
    chord = sum(np.sin(2 * np.pi * 220 * 2 ** (s / 12) * tt) for s in (0, 3, 7, 12)) * 0.15
    cym = bp_noise(len(tt), 4000, 16000) * np.exp(-tt / 0.8) * 0.4
    kick = np.sin(2 * np.pi * np.cumsum(45 + 90 * np.exp(-tt * 25)) / SR) * np.exp(-tt / 0.2)
    return chord * np.exp(-tt / 1.0) + cym + kick


# ---------------------------------------------------------------- mix
def main(src, dst):
    meta = json.load(open(src))
    dur = meta['duration']
    epid = meta['id']
    N = int(dur * SR) + SR
    bus = np.zeros((N, 2))
    sfx = np.zeros((N, 2))
    tel = meta['tel']
    nf = len(tel)
    ev = meta['events']
    card_t = next((e['t'] for e in ev if e['type'] == 'card'), dur)

    # music, ducked during rewinds, ends on a final hit at the card
    keys = {1: 0, 2: 3, 3: -2, 4: 5, 5: 2}
    m = music(card_t + 0.05, keys.get(epid, 0), 40 + epid, bpm=116 + 2 * epid)
    duck = np.ones(len(m))
    for e in ev:
        if e['type'] == 'rewind':
            a, b = int(e['t'] * SR), int((e['t'] + e['dur']) * SR)
            duck[a:b] = 0.18
        if e['type'] == 'crash':
            a = int(e['t'] * SR)
            duck[a:a + int(0.9 * SR)] = np.minimum(duck[a:a + int(0.9 * SR)], 0.35)
    duck = lp_fast(duck, 8)
    fade = np.ones(len(m)); fade[-int(0.05 * SR):] = np.linspace(1, 0, int(0.05 * SR))
    add(bus, m * duck * fade, 0, 0.42)
    add(bus, final_hit(), card_t, 0.45)

    # engines: one per moving car; the player's is louder
    ids = list(tel[0]['a'].keys())
    for idn in ids:
        sp = np.array([abs(f['a'][idn]['v']) for f in tel])
        mute = np.array([0.0 if f['mode'] == 'play' else 1.0 for f in tel])
        if sp.max() < 0.01:
            continue
        g = 0.20 if idn == 'red' else 0.11
        if epid == 3:
            g = 0.15
        add(sfx, engine_track(nf, sp, g, dur, mute), 0, 1.0, pan=0.0 if idn == 'red' else 0.25)

    # parking sensor beeps + gear clunks for the player
    nxt = 0.0
    prev_dir = 0
    for k, f in enumerate(tel):
        t = k / FPS
        a = f['a'].get('red') or next(iter(f['a'].values()))
        if f['mode'] != 'play':
            prev_dir = 0
            continue
        d = a.get('dir') or 0
        if d != 0 and prev_dir != 0 and d != prev_dir or (d == -1 and prev_dir == 0):
            add(sfx, clunk(), t, 0.5)
        if d != 0:
            prev_dir = d
        near = a.get('near')
        if near is not None and near < 1.6 and d < 0 and abs(a['v']) > 0.05 and epid in (1, 3, 4, 5):
            if t >= nxt:
                add(sfx, beep(), t, 0.22, pan=-0.2)
                nxt = t + 0.09 + 0.38 * max(0, near) / 1.6
    # events
    for e in ev:
        t = e['t']
        if e['type'] == 'crash':
            sp = e.get('speed', 2)
            if sp > 3.4:
                add(sfx, screech(0.55), t - 0.55, 0.35)
            if e.get('other') and not str(e['other']).startswith('static'):
                add(sfx, horn(0.55), t - 0.75, 0.3, pan=-0.3)
            add(sfx, crash(sp), t, 0.95)
            add(sfx, buzzer(), t + 0.32, 0.38)
        elif e['type'] == 'rewind':
            add(sfx, rewind_fx(e['dur']), t, 0.5)
        elif e['type'] == 'success':
            add(sfx, chime(), t, 0.55)
            add(sfx, whoosh(0.4), t - 0.1, 0.25)
        elif e['type'] == 'card':
            add(sfx, whoosh(0.35), t - 0.05, 0.3)
            add(sfx, pop(), t + 0.12, 0.5)
    # title pop + the attempt ticks
    add(sfx, whoosh(0.45), 0.0, 0.35)
    add(sfx, pop(), 0.12, 0.45)
    if epid == 3:  # two cars: a short horn toot at the start, like a race
        add(sfx, horn(0.25), 0.4, 0.18, pan=0.3)

    mix = bus + sfx
    mix = mix[:int(dur * SR)]
    pk = np.abs(mix).max()
    mix = mix / pk * 0.89
    pcm = (mix * 32767).astype(np.int16)
    with wave.open(dst, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print('wrote', dst, f'{dur:.2f}s')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
