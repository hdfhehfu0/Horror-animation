"""Guess the flag, game-show style: the narration (Kokoro, free and local), the timeline and the sound, in one pass.
Writes films/quiz2/lines.js (window.QZ) and films/quiz2/audio/voice_sfx.wav. No music: ticks, pops and whooshes only.
usage: python3 films/quiz2/prep.py"""
import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = '/home/user/kokoro/'; VOICE, SPEED = 'am_michael', 1.1
SETS = {
 1: [('japan', 'JAPAN', ['BANGLADESH', 'JAPAN', 'PALAU'], 1, 0, "It's Japan!"), ('italy', 'ITALY', ['ITALY', 'IRELAND', 'MEXICO'], 0, 0, "Italy!"),
     ('indonesia', 'INDONESIA', ['POLAND', 'MONACO', 'INDONESIA'], 2, 1, "Indonesia! Poland is the other way round."), ('netherlands', 'NETHERLANDS', ['LUXEMBOURG', 'NETHERLANDS', 'FRANCE'], 1, 1, "The Netherlands!"),
     ('chile', 'CHILE', ['CUBA', 'LIBERIA', 'CHILE'], 2, 1, "It's Chile!"), ('ireland', 'IRELAND', ['IVORY COAST', 'IRELAND', 'ITALY'], 1, 2, "Ireland! Green comes first."),
     ('bangladesh', 'BANGLADESH', ['BANGLADESH', 'JAPAN', 'PALAU'], 0, 2, "Bangladesh!"), ('palau', 'PALAU', ['JAPAN', 'BANGLADESH', 'PALAU'], 2, 2, "Palau! Most people miss this one."),
     ('luxembourg', 'LUXEMBOURG', ['NETHERLANDS', 'LUXEMBOURG', 'RUSSIA'], 1, 3, "Luxembourg! Its blue is lighter."), ('chad', 'CHAD', ['ROMANIA', 'ANDORRA', 'CHAD'], 2, 3, "Careful! It's Chad, not Romania.")],
 2: [('germany', 'GERMANY', ['GERMANY', 'BELGIUM', 'UGANDA'], 0, 0, "Germany!"), ('france', 'FRANCE', ['NETHERLANDS', 'FRANCE', 'RUSSIA'], 1, 0, "France!"),
     ('usa', 'USA', ['LIBERIA', 'MALAYSIA', 'USA'], 2, 0, "The USA!"), ('russia', 'RUSSIA', ['SLOVENIA', 'RUSSIA', 'SERBIA'], 1, 1, "Russia! White, blue, red."),
     ('poland', 'POLAND', ['POLAND', 'INDONESIA', 'MONACO'], 0, 1, "Poland! White on top."), ('ukraine', 'UKRAINE', ['SWEDEN', 'UKRAINE', 'KAZAKHSTAN'], 1, 1, "Ukraine!"),
     ('hungary', 'HUNGARY', ['ITALY', 'BULGARIA', 'HUNGARY'], 2, 2, "Hungary! The stripes lie flat."), ('austria', 'AUSTRIA', ['LATVIA', 'AUSTRIA', 'LEBANON'], 1, 2, "Austria!"),
     ('latvia', 'LATVIA', ['LATVIA', 'AUSTRIA', 'PERU'], 0, 2, "Latvia! Its red is darker."), ('romania', 'ROMANIA', ['CHAD', 'ANDORRA', 'ROMANIA'], 2, 3, "Romania! Its blue is brighter than Chad's.")],
 3: [('china', 'CHINA', ['VIETNAM', 'CHINA', 'MOROCCO'], 1, 0, "China!"), ('vietnam', 'VIETNAM', ['VIETNAM', 'CHINA', 'TURKEY'], 0, 0, "Vietnam!"),
     ('colombia', 'COLOMBIA', ['ECUADOR', 'VENEZUELA', 'COLOMBIA'], 2, 0, "Colombia!"), ('venezuela', 'VENEZUELA', ['COLOMBIA', 'VENEZUELA', 'ECUADOR'], 1, 1, "Venezuela! Look at the stars."),
     ('belgium', 'BELGIUM', ['BELGIUM', 'GERMANY', 'CHAD'], 0, 1, "Belgium! The stripes stand up."), ('peru', 'PERU', ['CANADA', 'AUSTRIA', 'PERU'], 2, 1, "Peru!"),
     ('bulgaria', 'BULGARIA', ['HUNGARY', 'BULGARIA', 'ITALY'], 1, 2, "Bulgaria!"), ('lithuania', 'LITHUANIA', ['BOLIVIA', 'GHANA', 'LITHUANIA'], 2, 2, "Lithuania! Yellow on top."),
     ('bolivia', 'BOLIVIA', ['BOLIVIA', 'LITHUANIA', 'GHANA'], 0, 2, "Bolivia!"), ('estonia', 'ESTONIA', ['ESTONIA', 'BOTSWANA', 'ARGENTINA'], 0, 3, "Estonia! Blue, black and white.")],
 4: [('cuba', 'CUBA', ['PUERTO RICO', 'CUBA', 'CHILE'], 1, 0, "Cuba!"), ('thailand', 'THAILAND', ['COSTA RICA', 'THAILAND', 'LAOS'], 1, 0, "Thailand!"),
     ('nigeria', 'NIGERIA', ['NIGERIA', 'IRELAND', 'ITALY'], 0, 0, "Nigeria!"), ('czechia', 'CZECHIA', ['PHILIPPINES', 'CZECHIA', 'SLOVAKIA'], 1, 1, "Czechia!"),
     ('uae', 'UAE', ['JORDAN', 'KUWAIT', 'UAE'], 2, 1, "The United Arab Emirates!"), ('kuwait', 'KUWAIT', ['KUWAIT', 'UAE', 'SUDAN'], 0, 1, "Kuwait!"),
     ('sudan', 'SUDAN', ['JORDAN', 'SUDAN', 'KUWAIT'], 1, 2, "Sudan!"), ('qatar', 'QATAR', ['BAHRAIN', 'QATAR', 'LATVIA'], 1, 2, "Qatar!"),
     ('bahrain', 'BAHRAIN', ['QATAR', 'NEPAL', 'BAHRAIN'], 2, 2, "Bahrain! Five white points."), ('costarica', 'COSTA RICA', ['THAILAND', 'COSTA RICA', 'LAOS'], 1, 3, "Costa Rica! Blue on the outside.")],
 5: [('ghana', 'GHANA', ['GHANA', 'BOLIVIA', 'LITHUANIA'], 0, 0, "Ghana! See the black star."), ('panama', 'PANAMA', ['DOMINICAN REPUBLIC', 'PANAMA', 'CHILE'], 1, 0, "Panama!"),
     ('somalia', 'SOMALIA', ['MICRONESIA', 'VIETNAM', 'SOMALIA'], 2, 0, "Somalia!"), ('madagascar', 'MADAGASCAR', ['MADAGASCAR', 'BENIN', 'BELARUS'], 0, 1, "Madagascar!"),
     ('benin', 'BENIN', ['MADAGASCAR', 'BENIN', 'GUINEA'], 1, 1, "Benin!"), ('monaco', 'MONACO', ['INDONESIA', 'POLAND', 'MONACO'], 2, 1, "Monaco!"),
     ('mali', 'MALI', ['MALI', 'GUINEA', 'SENEGAL'], 0, 2, "Mali! Green comes first."), ('guinea', 'GUINEA', ['MALI', 'GUINEA', 'CAMEROON'], 1, 2, "Guinea! Red comes first."),
     ('senegal', 'SENEGAL', ['CAMEROON', 'MALI', 'SENEGAL'], 2, 2, "Senegal! The star is green."), ('cameroon', 'CAMEROON', ['CAMEROON', 'SENEGAL', 'GUINEA'], 0, 3, "Cameroon! A yellow star on red.")],
 6: [('myanmar', 'MYANMAR', ['LITHUANIA', 'MYANMAR', 'GHANA'], 1, 0, "Myanmar!"), ('liberia', 'LIBERIA', ['USA', 'MALAYSIA', 'LIBERIA'], 2, 0, "Liberia! Just one star."),
     ('laos', 'LAOS', ['LAOS', 'THAILAND', 'COSTA RICA'], 0, 0, "Laos!"), ('armenia', 'ARMENIA', ['COLOMBIA', 'ARMENIA', 'LITHUANIA'], 1, 1, "Armenia!"),
     ('yemen', 'YEMEN', ['EGYPT', 'SYRIA', 'YEMEN'], 2, 1, "Yemen!"), ('sierraleone', 'SIERRA LEONE', ['SIERRA LEONE', 'GABON', 'BOTSWANA'], 0, 1, "Sierra Leone!"),
     ('gabon', 'GABON', ['SIERRA LEONE', 'GABON', 'RWANDA'], 1, 2, "Gabon!"), ('botswana', 'BOTSWANA', ['ESTONIA', 'ARGENTINA', 'BOTSWANA'], 2, 2, "Botswana!"),
     ('gambia', 'GAMBIA', ['GAMBIA', 'SIERRA LEONE', 'ZIMBABWE'], 0, 2, "Gambia!"), ('mauritius', 'MAURITIUS', ['SEYCHELLES', 'MAURITIUS', 'MADAGASCAR'], 1, 3, "Mauritius! Four stripes.")],
 7: [('bahamas', 'BAHAMAS', ['BAHAMAS', 'JAMAICA', 'BELIZE'], 0, 0, "The Bahamas!"), ('honduras', 'HONDURAS', ['NICARAGUA', 'HONDURAS', 'EL SALVADOR'], 1, 0, "Honduras! Five blue stars."),
     ('seychelles', 'SEYCHELLES', ['MAURITIUS', 'SOUTH AFRICA', 'SEYCHELLES'], 2, 0, "Seychelles!"), ('tanzania', 'TANZANIA', ['TANZANIA', 'CONGO', 'NAMIBIA'], 0, 1, "Tanzania!"),
     ('congo', 'CONGO', ['TANZANIA', 'CONGO', 'SAINT KITTS'], 1, 1, "Congo!"), ('togo', 'TOGO', ['LIBERIA', 'CUBA', 'TOGO'], 2, 1, "Togo!"),
     ('burkina', 'BURKINA FASO', ['BURKINA FASO', 'VIETNAM', 'GHANA'], 0, 2, "Burkina Faso!"), ('suriname', 'SURINAME', ['GAMBIA', 'SURINAME', 'GHANA'], 1, 2, "Suriname!"),
     ('niger', 'NIGER', ['INDIA', 'IVORY COAST', 'NIGER'], 2, 2, "Niger! A plain orange circle."), ('guineabissau', 'GUINEA-BISSAU', ['GUINEA-BISSAU', 'GHANA', 'CAPE VERDE'], 0, 3, "Guinea-Bissau!")],
}
import sys, os
PART = int(sys.argv[1]) if len(sys.argv) > 1 else 1
Q = SETS[PART]
OUT = 'films/quiz2/' if PART == 1 else f'films/quiz2/p{PART}/'
os.makedirs(OUT + 'audio', exist_ok=True) if PART > 1 else None
WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
SR = 24000; k = Kokoro(K + 'kokoro-v1.0.onnx', K + 'voices-v1.0.bin')
def say(text):
    s, _ = k.create(text, voice=VOICE, speed=SPEED, lang='en-us'); a = np.abs(s) > 0.01; i0, i1 = np.argmax(a), len(s) - np.argmax(a[::-1]); return s[max(0, i0 - 240):i1 + 480]
clips, T = [], {'qs': [], 'part': PART}
def place(t, text): c = say(text); clips.append((t, c)); return len(c) / SR
t = 0.3; d = place(t, "Can you name all ten flags? Only one percent get them all." if PART == 1 else f"Flag quiz, part {WORDS[PART - 1]}! Can you name all ten?"); T['intro'] = [0, t + d + 0.35]; t = t + d + 0.35
COUNT = 3.0
for n, (flag, name, opts, ok, lvl, line) in enumerate(Q):
    q = {'flag': flag, 'name': name, 'opts': opts, 'ok': ok, 'lvl': lvl, 'note': line if len(line.split()) > 2 else '', 't0': round(t, 3)}
    d = place(t + 0.15, f"Number {WORDS[n]}.")
    q['c0'] = round(t + 0.15 + d + 0.15, 3); q['rev'] = round(q['c0'] + COUNT, 3)
    d = place(q['rev'] + 0.05, line); q['t1'] = round(q['rev'] + max(1.3, d + 0.45), 3); T['qs'].append(q); t = q['t1']
d = place(t + 0.3, "How many did you get right? Comment your score!"); T['outro'] = [round(t, 3), round(t + 0.3 + d + 2.0, 3)]
DUR = T['outro'][1]; T['dur'] = DUR
# the voice track
N = int(DUR * SR) + SR; v = np.zeros(N, np.float32)
for t0, c in clips: i = int(t0 * SR); v[i:i + len(c)] += c
v = v[:int(DUR * SR)]
# the effects: a tick each second of the countdown, a pop on the reveal, a whoosh between flags
rng = np.random.default_rng(3); fx = np.zeros_like(v); tt = lambda d: np.arange(int(d * SR)) / SR
def put(x, t0, db): i = int(t0 * SR); fx[i:i + len(x)] += x[:len(fx) - i] * 10 ** (db / 20)
def band(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
tick = lambda: band(rng.standard_normal(int(0.04 * SR)), 1800, 4000) * np.exp(-tt(0.04) * 90)
pop = lambda: (np.sin(2 * np.pi * np.cumsum(420 - 1500 * tt(0.18)) / SR) * np.exp(-tt(0.18) * 22)).astype(np.float32)
def whoosh(d=0.4):
    x = rng.standard_normal(int(d * SR)); out = np.zeros_like(x); seg = int(0.04 * SR)
    for i in range(0, len(x), seg): f = 300 + 2600 * i / len(x); out[i:i + seg] = band(x[i:i + seg * 2], f * 0.6, f * 1.6)[:len(out[i:i + seg])]
    return (out * np.sin(np.pi * tt(d) / d) ** 1.5).astype(np.float32)
for q in T['qs']:
    put(whoosh(), q['t0'] - 0.2, -20)
    for s in range(3): put(tick(), q['c0'] + s, -14 if s < 2 else -11)
    put(pop(), q['rev'], -10)
put(whoosh(0.6), T['outro'][0] - 0.2, -18)
w = int(0.05 * 24000); e = np.sqrt(np.convolve(v ** 2, np.ones(w) / w, 'same')); act = np.convolve((e > 0.01).astype(np.float32), np.hanning(int(0.3 * SR)) / (0.1 * SR), 'same').clip(0, 1)
fx *= 1 - 0.6 * act; out = v + fx; out /= max(1.0, np.abs(out).max() / 0.95)
sf.write(OUT + 'audio/voice_sfx.wav', out, SR, subtype='PCM_16')
open(OUT + 'lines.js', 'w').write('/* generated by films/quiz2/prep.py */\nwindow.QZ = ' + json.dumps(T) + ';\n')
vr = 20 * np.log10(np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))); fr = 20 * np.log10(np.sqrt(np.mean(fx[np.abs(v) > 1e-3] ** 2)) + 1e-9)
print('duration', DUR, ' voice %.1f dB, effects under the voice %.1f dB, margin %+.1f' % (vr, fr, vr - fr))
