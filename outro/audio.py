#!/usr/bin/env python3
"""Soundtrack for the glitch name outro (original, synthesised with numpy).

    python3 outro/audio.py shots.json out.wav

shots.json: {"fps":30, "dur":148, "shots":[[from, to, spec], ...]} (written by outro/render.js).
Dark phonk-style bed (distorted 808 slides, cowbell riff, hats, claps) with impacts on every
white flash, glitch ticks on the cuts, a stutter under the datamosh, a reverse swell into the
last flash and a decaying tail.
"""
import json, sys, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def T(d): return np.arange(int(d * SR)) / SR


def noise(n, lo, hi):
    x = rng.standard_normal(n); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)


def onepole(x, fc):
    a = 1 - np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y


def put(buf, sig, t, g=1.0, pan=0.0):
    i = int(round(t * SR))
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), len(buf) - i)
    if n <= 0: return
    l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
    buf[i:i + n, 0] += sig[:n] * g * l; buf[i:i + n, 1] += sig[:n] * g * r


def lp_var(x, fc):
    a = 1 - np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y


def sat(x, drive): return np.tanh(x * drive) / np.tanh(drive)


# ---------------------------------------------------------------- instruments
def b808(f0, d, slide_to=None, drive=3.0):
    t = T(d)
    f = np.full(len(t), f0) if slide_to is None else f0 * (slide_to / f0) ** np.clip(t / 0.12, 0, 1)
    f = f * (1 + 1.2 * np.exp(-t * 45))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    e = np.minimum(1, t / 0.003) * np.exp(-t / (d * 0.6))
    return sat(x * e, drive) * 0.9


def kick():
    t = T(0.35); f = 50 + 140 * np.exp(-t * 35)
    return sat(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12), 2.5) + noise(len(t), 2000, 9000) * np.exp(-t / 0.004) * 0.4


def clap():
    n = int(0.25 * SR); t = T(0.25); x = noise(n, 900, 7000)
    e = sum(np.exp(-np.clip(t - k * 0.011, 0, None) / 0.008) * (t >= k * 0.011) for k in range(3)) + 0.6 * np.exp(-t / 0.08)
    return x * e * 0.6


def hat(d=0.045):
    n = int(d * SR); return noise(n, 7000, 18000) * np.exp(-T(d) / (d / 3)) * 0.5


def cowbell(f, d=0.28):
    t = T(d)
    x = np.sign(np.sin(2 * np.pi * f * t)) + np.sign(np.sin(2 * np.pi * f * 1.48 * t)) * 0.8
    x = onepole(x, 3200) - onepole(x, 400)
    return sat(x * np.exp(-t / 0.07), 1.5) * 0.5


def impact(size=1.0):
    d = 1.8; t = T(d)
    sub = np.sin(2 * np.pi * np.cumsum(38 + 80 * np.exp(-t * 18)) / SR) * np.exp(-t / 0.5)
    body = noise(len(t), 60, 3000) * np.exp(-t / 0.18)
    crack = noise(len(t), 2000, 16000) * np.exp(-t / 0.03)
    tail = noise(len(t), 300, 9000) * np.exp(-t / 0.7) * 0.25
    return sat((sub * 1.2 + body * 0.6 + crack * 0.7 + tail) * size, 1.8)


def reverse_swell(d):
    t = T(d); x = noise(len(t), 400, 14000) * (t / d) ** 2.5
    tone = np.sin(2 * np.pi * np.cumsum(120 + 500 * (t / d) ** 2) / SR) * (t / d) ** 3 * 0.4
    return x * 0.7 + tone


def tick(seed):
    r = np.random.default_rng(seed); d = 0.03 + r.random() * 0.03; t = T(d)
    f = 800 + r.random() * 5000
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + noise(len(t), 1500, 12000) * 0.6
    x = np.round(x * 4) / 4                      # crushed
    return x * np.exp(-t / (d / 3))


def stutter(d, seed):
    r = np.random.default_rng(seed); out = np.zeros(int(d * SR)); g = int(0.028 * SR)
    src = noise(g, 200, 9000) * 0.6 + np.sign(np.sin(2 * np.pi * (180 + r.random() * 300) * T(g / SR))) * 0.5
    src *= np.hanning(g)
    for i in range(0, len(out) - g, int(g * (0.8 + r.random() * 0.6))):
        out[i:i + g] += src * (0.5 + r.random() * 0.5)
    return np.round(out * 6) / 6


def whiteout():
    d = 0.5; t = T(d)
    return noise(len(t), 1000, 16000) * np.exp(-t / 0.15) * 0.5 + np.sin(2 * np.pi * 3000 * t) * np.exp(-t / 0.05) * 0.2


def reverb(x, secs=1.6, mix=0.25):
    ir_t = T(secs); ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t / (secs / 5))
    ir[: int(0.01 * SR)] = 0
    n = len(x) + len(ir)
    out = np.zeros((n, 2))
    for c in range(2):
        irc = np.roll(ir, c * 97)
        y = np.fft.irfft(np.fft.rfft(x[:, c], n) * np.fft.rfft(irc, n), n)
        out[:, c] = y / (np.abs(y).max() + 1e-9) * np.abs(x).max()
    res = np.zeros((n, 2)); res[: len(x)] = x * (1 - mix)
    return res + out * mix


# ---------------------------------------------------------------- arrange
def main(src, dst):
    js = json.load(open(src)); fps = js['fps']; dur = js['dur'] / fps
    shots = js['shots']
    N = int((dur + 0.3) * SR)
    drums = np.zeros((N, 2)); bass = np.zeros((N, 2)); fx = np.zeros((N, 2)); bell = np.zeros((N, 2))

    bpm = 140; beat = 60 / bpm; s16 = beat / 4
    groove_start = 29 / fps          # the beat drops with the first blow-out
    end_t = 126 / fps                # last white flash
    # opening hit + a lonely 808
    put(fx, impact(1.1), 0.0, 0.9)
    put(bass, b808(55, 0.9, 41), 0.0, 0.8)
    # 808 line (Phrygian-ish: F, F, Gb, E ...) and drums from the drop to the last flash
    notes = [43.65, 43.65, 46.25, 41.2, 43.65, 51.9, 49.0, 46.25]
    t = groove_start; k = 0
    while t < end_t - 0.05:
        step = k % 16
        if step in (0, 10): put(drums, kick(), t, 0.85)
        if step in (4, 12): put(drums, clap(), t, 0.5, 0.1)
        if step % 2 == 0 or (step in (13, 15) and k > 16): put(drums, hat(), t, 0.14 if step % 4 else 0.2, -0.2)
        if step in (0, 6, 10):
            f = notes[(k // 16 * 3 + [0, 6, 10].index(step)) % len(notes)]
            put(bass, b808(f, beat * (1.5 if step != 10 else 1.4), f * (0.75 if step == 6 else 1), 3.5), t, 0.75)
        # cowbell riff (phonk signature), 16ths with gaps
        riff = [1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1]
        bellnotes = [587, 587, 554, 587, 659, 587, 523, 494]
        if riff[step] and t > 52 / fps:
            put(bell, cowbell(bellnotes[(k // 2) % 8]), t, 0.32, 0.25 * (1 if step % 2 else -1))
        t += s16; k += 1
    # impacts and whiteouts on every flash; ticks on every cut
    for a, b, s in shots:
        ta = a / fps
        if s.get('flash') in ('full', 'bottom'):
            put(fx, impact(0.9 if a < 100 else 1.3), ta, 0.75)
            put(fx, whiteout(), ta, 0.3)
        elif s.get('font') and s.get('a', 1) > 0:
            put(fx, tick(a), ta, 0.35, (a % 5 - 2) / 3)
        if s.get('blob'):
            put(fx, noise(int(0.12 * SR), 300, 6000) * np.exp(-T(0.12) / 0.04), ta, 0.35)
        if s.get('mosh'):
            put(fx, stutter((b - a + 1) / fps, a), ta, 0.35, 0.2)
        if s.get('lines'):
            put(fx, stutter((b - a + 1) / fps * 0.6, a + 3) * 0.6, ta, 0.25, -0.3)
    # dots version: a tiny crackle for each bigger speck, panned to where it pops up
    for f, rad, x in js.get('dots', []):
        if rad < 4.5: continue
        r = np.random.default_rng(int(f * 1000 + x))
        d = 0.004 + r.random() * 0.006
        c = noise(int(d * SR), 2500, 14000) * np.exp(-T(d) / (d / 4))
        put(fx, c, f / fps + r.random() / fps, 0.06 + 0.03 * rad / 10, (x / 1080) * 1.6 - 0.8)
    # reverse swell into the reveal of the gothic name and into the final flash
    acc = np.zeros((N, 2))
    put(fx, reverse_swell(0.45), 88 / fps - 0.45, 0.35)
    put(acc, b808(36.7, 1.8, 30.9, 4.0), 88 / fps, 0.45)
    put(fx, reverse_swell(0.9), end_t - 0.9, 0.55)
    put(acc, b808(41.2, 2.0, 27.5, 4.5), end_t, 0.55)

    # tape-stop the bed into the last flash (pitch the drums+bell down over 0.25 s)
    mix = drums * 0.9 + bell
    a, b = int((end_t - 0.25) * SR), int(end_t * SR)
    seg = mix[a:b].copy(); n = len(seg)
    pos = np.cumsum(np.linspace(1, 0.15, n)); pos = np.clip(pos, 0, n - 1)
    for c in range(2): mix[a:b, c] = np.interp(pos, np.arange(n), seg[:, c]) * np.linspace(1, 0.3, n)
    mix[b:] = 0
    # darker, like the reference: the bed and effects close down to a muffled low-pass after ~2 s,
    # then the last flash opens the filter for a moment
    top = mix + fx
    tt = np.arange(N) / SR
    fc = np.interp(tt, [0, 1.85, 2.3, end_t - 0.05, end_t, end_t + 0.35, dur + 1], [7000, 7000, 750, 950, 6000, 900, 400])
    # level: loud opening, then the whole bed falls away like the reference (about -9 dB by 2.3 s, -20 dB by 3.5 s)
    gain = np.interp(tt, [0, 1.85, 2.3, 3.5, end_t - 0.05, end_t, end_t + 0.3, dur + 1], [1, 1, 0.36, 0.13, 0.11, 0.3, 0.12, 0.05])
    for _ in range(2):
        top = np.stack([lp_var(top[:, c], fc) for c in range(2)], 1)
    out = (top * 1.3 + bass) * gain[:, None] + acc * np.interp(tt, [0, 3.5, end_t, dur + 1], [0.5, 0.3, 0.35, 0.2])[:, None]
    out = reverb(out, 1.8, 0.22)[:N]
    # fade the tail to silence by the end
    fe = np.ones(N); i0 = int((dur - 0.5) * SR); fe[i0:] = np.linspace(1, 0, N - i0) ** 2
    out = out * fe[:, None]
    out = out[: int(dur * SR)]
    # the reference is dark: roll off the top end of the whole mix (~9 kHz, 18 dB/oct)
    fcf = np.full(len(out), 9000.0)
    for _ in range(3):
        out = np.stack([lp_var(out[:, c], fcf) for c in range(2)], 1)
    out = sat(out / (np.abs(out).max() + 1e-9) * 1.4, 1.2) * 0.89
    pcm = (out * 32767).astype(np.int16)
    with wave.open(dst, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print('wrote', dst, f'{dur:.2f}s')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
