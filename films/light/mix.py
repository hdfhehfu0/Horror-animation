"""The lighthouse: one part's voices + recorded effects -> films/light/audio/p<N>_voice_sfx.wav/.mp3 and p<N>/voice-data.js.
No music of any kind. The sea under every outdoor shot (muffled through the walls indoors), Tom's boat, the jetty planks,
the door, the clock, the radio (Arne's voice comes through it: band-limited, a little driven, static under it). The
effects duck under every line so speech sits well clear of them.
usage: python3 films/light/mix.py 1   (after prep_voices.py)
"""
import json, subprocess, sys, wave
import numpy as np

SR = 44100
B = 'films/light/'
PART = int(sys.argv[1]) if len(sys.argv) > 1 else 1
NODE = f"""
global.window = global; global.document = undefined;
require('./js/core.js'); require('./{B}p{PART}/lines.js'); require('./{B}core.js');
const T = window.TL; console.log(JSON.stringify({{ dur: T.DURATION, scenes: T.scenes, M: T.M, blocks: T.blocks, knocks: T.KNOCKS || [] }}));
"""
C = json.loads(subprocess.run(['node', '-e', NODE], capture_output=True, check=True, text=True).stdout)
DUR, M = C['dur'], C['M']
SC = [(a, (C['scenes'][i + 1][0] if i + 1 < len(C['scenes']) else DUR), n) for i, (a, n) in enumerate(C['scenes'])]
scene = {n: (a, b) for a, b, n in SC}
rng = np.random.default_rng(1000 + PART)

def load(path, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path] + (['-af', af] if af else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).copy()
def rms_norm(x, db): r = np.sqrt(np.mean(x ** 2)); return x if r < 1e-9 else x * (10 ** (db / 20) / r)
def peak_norm(x, db): p = np.abs(x).max(); return x if p < 1e-9 else x * (10 ** (db / 20) / p)
sfx = np.zeros(int((DUR + 3) * SR), np.float32)
def place(x, t, db=0.0, fi=0.01, fo=0.05):
    x = x.copy(); a, b = min(len(x) // 2, int(fi * SR)), min(len(x) // 2, int(fo * SR))
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    s = int(t * SR); sfx[s:s + len(x)] += x[:len(sfx) - s] * 10 ** (db / 20)
def bed(clips, t0, t1, db, env=None, xf=0.6, fi=0.4, fo=0.4):
    t, k = t0, 0
    while t < t1 - 0.05:
        c = clips[k % len(clips)]; n = int(min(len(c), (t1 - t) * SR)); seg = c[:n].copy()
        if env is not None: seg *= 10 ** (np.interp(t + np.arange(n) / SR, *env) / 20)
        place(seg, t, db, fi=fi if t == t0 else xf, fo=fo if t + n / SR >= t1 - 1e-3 else xf)
        t += len(c) / SR - xf; k += 1
def pitch(x, k): idx = np.arange(0, len(x) - 1, k); return np.interp(idx, np.arange(len(x)), x).astype(np.float32)
D = B + 'audio/sfx/'
sea = [rms_norm(load(D + 'sea_1.mp3', 'highpass=f=50'), -30), rms_norm(load(D + 'sea_2.mp3', 'highpass=f=50'), -30)]
seaIn = [rms_norm(load(D + 'sea_1.mp3', 'highpass=f=50,lowpass=f=500'), -37), rms_norm(load(D + 'sea_2.mp3', 'highpass=f=50,lowpass=f=500'), -37)]
boat = [rms_norm(load(D + 'boat_1.mp3', 'highpass=f=40'), -24), rms_norm(load(D + 'boat_2.mp3', 'highpass=f=40'), -24)]
floor = peak_norm(load(D + 'floor_1.mp3', 'highpass=f=60'), -17)
door = load(D + 'door_1.mp3', 'highpass=f=70'); creak = peak_norm(door[int(1.35 * SR):int(2.6 * SR)], -15)
c2, c4 = load(D + 'clock_2.mp3'), load(D + 'clock_4.mp3'); ticks = [peak_norm(c2[int(0.97 * SR):int(1.13 * SR)], -22), peak_norm(c4[int(0.27 * SR):int(0.43 * SR)], -23)]
radio = [load(D + 'radio_1.mp3', 'highpass=f=200'), load(D + 'radio_2.mp3', 'highpass=f=200')]

OUTDOOR = {'jetty', 'tom', 'boatAway', 'lampOn', 'beam', 'rocksFigure'}
INDOOR = {'inside', 'rules', 'supplies', 'radioRoom', 'radioClose'}
if PART == 1:
    # the sea: outside, full; through the walls, low and dull; under the end card, far off
    for a, b, n in SC:
        if n in OUTDOOR: bed(sea, a, b, -5 if n == 'boatAway' else 0, fi=0.25, fo=0.3)     # quieter under the narrator's soft 'Then he is gone.'
        elif n in INDOOR: bed(seaIn, a, b, 0, fi=0.3, fo=0.3)
        elif n == 'end': bed(seaIn, a, b, -6, fi=0.6, fo=1.5)
    # Tom's boat idles at the jetty, then pulls away
    a, b = scene['jetty'][0], scene['boatAway'][1]
    bed(boat, a, b, -6, env=([a, scene['boatAway'][0], scene['boatAway'][0] + 0.5, b], [-4, -3, -16, -32]), xf=0.25)
    for tt in (scene['jetty'][0] + 0.5, scene['jetty'][0] + 1.25, scene['jetty'][0] + 2.0, scene['jetty'][0] + 2.75):   # your boots on the planks
        place(pitch(floor, float(rng.uniform(1.05, 1.2))), tt, -6, fo=0.15)
    place(creak, scene['inside'][0] + 0.1, -10, fi=0.05, fo=0.3)                      # the door as you come in
    for k, tt in enumerate(np.arange(scene['radioRoom'][0] + 0.2, scene['radioClose'][1], 1.0)):   # the clock in the dark
        place(ticks[k % 2], float(tt), -6 if tt < M['arne1'] else -12, fo=0.02)
    on = M['n18'] + 1.9                                                               # the radio wakes up
    place(peak_norm(radio[0], -14), on, 0, fi=0.003, fo=0.3)
    bed([rms_norm(radio[1], -34), rms_norm(radio[0], -34)], on + 1.0, scene['radioClose'][1], 0, xf=0.3)

if PART == 2:
    OUT2, IN2 = {'rocksMorning', 'lanternFind', 'lampOn'}, {'radioDay', 'radioDayClose', 'logbook', 'doorBelow', 'doorClose', 'windowLook'}
    for a, b, n in SC:
        if n in OUT2: bed(sea, a, b, 0, fi=0.25, fo=0.3)
        elif n in IN2: bed(seaIn, a, b, 0, fi=0.3, fo=0.3)
        elif n == 'end': bed(seaIn, a, b, -6, fi=0.6, fo=1.5)
        elif n == 'day': bed(seaIn, a, b, -8, fi=0.8, fo=0.3)
    lan = load(D + 'lantern_1.mp3', 'highpass=f=120')                                  # the broken lantern lifted off the rocks
    lf = scene['lanternFind']; place(peak_norm(lan[int(0.3 * SR):int(2.2 * SR)], -16), lf[0] + 0.25 * (lf[1] - lf[0]), 0, fi=0.02, fo=0.4)
    for k, tt in enumerate(np.arange(scene['radioDay'][0] + 0.2, scene['radioDayClose'][1], 1.0)):   # the clock in the radio room
        place(ticks[k % 2], float(tt), -12, fo=0.02)
    on = M['tom1'] - 0.55                                                             # the handset keys up, static under Tom
    place(peak_norm(radio[0][:int(0.5 * SR)], -18), on, 0, fi=0.003, fo=0.2)
    bed([rms_norm(radio[1], -36), rms_norm(radio[0], -36)], on + 0.2, M['tom1'] + 4.4, 0, xf=0.3, fi=0.1, fo=0.25)
    kn = load(D + 'knock_4.mp3', 'highpass=f=45'); knock = peak_norm(kn[int(2.68 * SR):int(3.65 * SR)], -6)   # one heavy fist on the door, three times
    for k, tt in enumerate(C['knocks']): place(pitch(knock, [1.0, 0.97, 1.02][k]), tt - 0.03, 0, fi=0.002, fo=0.3)
    place(creak, scene['windowLook'][0] + 0.1, -16, fi=0.05, fo=0.3)                   # the floor as you step to the window

sfx = 0.3 * np.tanh(sfx / 0.3)
vn = load(B + f'audio/p{PART}_voice.wav')
vc = load(B + f'audio/p{PART}_chars.wav')
# Arne comes through the radio: band-limited, a little driven, static under him
arne = np.zeros_like(vc)
for b0 in C['blocks']:
    if b0['kind'] == ('arne' if PART == 1 else 'tom'): s, e = int((b0['t0'] - 0.2) * SR), int((b0['t1'] + 0.2) * SR); arne[s:e] = vc[s:e]; vc[s:e] = 0
if np.abs(arne).max() > 0:
    open('/tmp/_arne.raw', 'wb').write(arne.astype(np.float32).tobytes())
    arne = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/_arne.raw', '-af',
                                          'highpass=f=380,lowpass=f=3000,acrusher=bits=10:mix=0.25,volume=1.25', '-f', 'f32le', '-'],
                                         capture_output=True, check=True).stdout, dtype=np.float32).copy()[:len(vc)]
    arne = np.pad(arne, (0, max(0, len(vc) - len(arne))))
if PART == 2:                                                                          # the voice behind the door: through thick wood, a little dull
    door = np.zeros_like(vc)
    for b0 in C['blocks']:
        if b0['kind'] == 'door': s, e = int((b0['t0'] - 0.2) * SR), int((b0['t1'] + 0.2) * SR); door[s:e] = vc[s:e]; vc[s:e] = 0
    open('/tmp/_door.raw', 'wb').write(door.astype(np.float32).tobytes())
    door = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/_door.raw', '-af',
                                         'lowpass=f=2600,aecho=0.8:0.5:35:0.18,volume=2.3', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype=np.float32).copy()[:len(vc)]
    vc = vc + np.pad(door, (0, max(0, len(vc) - len(door))))
voice = (vn + vc + arne) * 1.15
nv = min(len(voice), len(sfx))
w = int(0.05 * SR); e = np.sqrt(np.convolve(voice[:nv] ** 2, np.ones(w) / w, 'same'))
act = (e > 10 ** (-42 / 20)).astype(np.float32); k = np.hanning(int(0.3 * SR)); act = np.minimum(1, np.convolve(act, k / k.sum() * 3, 'same'))
sfx[:nv] *= 1 - 0.72 * act
f0, f1 = int((DUR - 1.0) * SR), int((DUR - 0.05) * SR); sfx[f0:f1] *= np.linspace(1, 0, f1 - f0); sfx[f1:] = 0
out = sfx[:int(DUR * SR)].copy(); out[:min(nv, len(out))] += voice[:len(out)]
peak = np.abs(out).max()
if peak > 0.97: out *= 0.97 / peak
with wave.open(B + f'audio/p{PART}_voice_sfx.wav', 'wb') as wv:
    wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', B + f'audio/p{PART}_voice_sfx.wav', '-b:a', '160k', B + f'audio/p{PART}_voice_sfx.mp3'], check=True)
open(B + f'p{PART}/voice-data.js', 'w').write(f'/* generated by films/light/mix.py {PART} */\nwindow.VOICE = {{ file: "films/light/audio/p{PART}_voice_sfx.mp3", wav: "films/light/audio/p{PART}_voice_sfx.wav", segments: '
                                              + json.dumps([[round(b['t0'], 3), round(b['t1'], 3)] for b in C['blocks']]) + ' };\n')
sc = 1.0 if peak <= 0.97 else 0.97 / peak
for b0 in C['blocks']:
    a, b = b0['t0'], b0['t1']; v = voice[int(a * SR):int(b * SR)] * sc; s = sfx[int(a * SR):int(b * SR)] * sc; v = v[np.abs(v) > 1e-4]
    vr, sr_ = 20 * np.log10(np.sqrt(np.mean(v ** 2)) + 1e-9), 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9)
    print(f"{a:5.1f}-{b:5.1f} {b0['kind']:5s} voice {vr:6.1f}  sfx {sr_:6.1f}  margin {vr - sr_:+5.1f} {'OK' if vr - sr_ >= 12 else 'LOW'}")
print('peak', round(float(peak), 3), 'duration', DUR)
