"""Guess the flag, CORKBOARD style: open answers, short. A corkboard on a wooden wall; each flag is a polaroid photo
pinned to the board with a red pushpin, a sticky-note timer counts 3-2-1, then the answer is written on a yellow
sticky note in marker and the capital is typed on a paper label beneath. Ten little polaroids hang on a string at
the top and fill in as you go. The video opens on flag #10, already pinned, with CAN YOU NAME THIS FLAG? on the
first frame. 3 easy, 3 medium, 3 hard, 1 extreme; every part mixes flags from all over the world.
Narration: Kokoro (free, local), the same voice as before. No music: pins, paper, a marker squeak, a stamp.
Writes films/quiz9/p{N}/lines.js (window.QZ) and films/quiz9/p{N}/audio/voice_sfx.wav.
usage: python3 films/quiz9/prep.py N      (N = 1..7)"""
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = '/home/user/kokoro/'; VOICE, SPEED = 'am_michael', 1.15

def C(x): return 'CAPITAL: ' + x
S = lambda f, name, tts, fact: (f, name, tts, fact)
SETS = {
 1: ("Can you name all ten flags? Almost nobody gets the last one.", [
   S('jamaica', 'JAMAICA', 'Jamaica!', C('KINGSTON')), S('sweden', 'SWEDEN', 'Sweden!', C('STOCKHOLM')), S('usa', 'UNITED STATES', 'The United States!', '50 STARS FOR 50 STATES'),
   S('thailand', 'THAILAND', 'Thailand!', C('BANGKOK')), S('kenya', 'KENYA', 'Kenya!', C('NAIROBI')), S('czechia', 'CZECHIA', 'Czechia!', C('PRAGUE')),
   S('namibia', 'NAMIBIA', 'Namibia!', C('WINDHOEK')), S('latvia', 'LATVIA', 'Latvia!', C('RIGA')), S('benin', 'BENIN', 'Benin!', C('PORTO-NOVO')),
   S('lesotho', 'LESOTHO', 'Lesotho!', 'SURROUNDED BY SOUTH AFRICA')]),
 2: ("Only real flag experts get ten out of ten.", [
   S('ukraine', 'UKRAINE', 'Ukraine!', C('KYIV')), S('japan', 'JAPAN', 'Japan!', C('TOKYO')), S('norway', 'NORWAY', 'Norway!', C('OSLO')),
   S('austria', 'AUSTRIA', 'Austria!', C('VIENNA')), S('ghana', 'GHANA', 'Ghana!', C('ACCRA')), S('uae', 'UNITED ARAB EMIRATES', 'The United Arab Emirates!', C('ABU DHABI')),
   S('honduras', 'HONDURAS', 'Honduras!', C('TEGUCIGALPA')), S('bolivia', 'BOLIVIA', 'Bolivia!', C('SUCRE')), S('togo', 'TOGO', 'Togo!', C('LOME')),
   S('solomon', 'SOLOMON ISLANDS', 'The Solomon Islands!', C('HONIARA'))]),
 3: ("Ten flags. Can you get them all?", [
   S('ireland', 'IRELAND', 'Ireland!', C('DUBLIN')), S('brazil', 'BRAZIL', 'Brazil!', C('BRASILIA')), S('denmark', 'DENMARK', 'Denmark!', 'THE OLDEST FLAG STILL IN USE'),
   S('hungary', 'HUNGARY', 'Hungary!', C('BUDAPEST')), S('senegal', 'SENEGAL', 'Senegal!', C('DAKAR')), S('ethiopia', 'ETHIOPIA', 'Ethiopia!', C('ADDIS ABABA')),
   S('malawi', 'MALAWI', 'Malawi!', C('LILONGWE')), S('slovakia', 'SLOVAKIA', 'Slovakia!', C('BRATISLAVA')), S('trinidad', 'TRINIDAD AND TOBAGO', 'Trinidad and Tobago!', C('PORT OF SPAIN')),
   S('djibouti', 'DJIBOUTI', 'Djibouti!', C('DJIBOUTI'))]),
 4: ("The last flag fools almost everyone.", [
   S('finland', 'FINLAND', 'Finland!', C('HELSINKI')), S('canada', 'CANADA', 'Canada!', C('OTTAWA')), S('southafrica', 'SOUTH AFRICA', 'South Africa!', '3 CAPITAL CITIES'),
   S('indonesia', 'INDONESIA', 'Indonesia!', 'MORE THAN 17,000 ISLANDS'), S('venezuela', 'VENEZUELA', 'Venezuela!', C('CARACAS')), S('croatia', 'CROATIA', 'Croatia!', C('ZAGREB')),
   S('myanmar', 'MYANMAR', 'Myanmar!', C('NAYPYIDAW')), S('guyana', 'GUYANA', 'Guyana!', C('GEORGETOWN')), S('madagascar', 'MADAGASCAR', 'Madagascar!', C('ANTANANARIVO')),
   S('chad', 'CHAD', 'Chad!', 'ALMOST THE SAME AS ROMANIA')]),
 5: ("Get ten out of ten and you're a genius.", [
   S('poland', 'POLAND', 'Poland!', C('WARSAW')), S('germany', 'GERMANY', 'Germany!', C('BERLIN')), S('newzealand', 'NEW ZEALAND', 'New Zealand!', C('WELLINGTON')),
   S('algeria', 'ALGERIA', 'Algeria!', 'THE BIGGEST COUNTRY IN AFRICA'), S('uruguay', 'URUGUAY', 'Uruguay!', C('MONTEVIDEO')), S('tunisia', 'TUNISIA', 'Tunisia!', C('TUNIS')),
   S('burkina', 'BURKINA FASO', 'Burkina Faso!', C('OUAGADOUGOU')), S('lithuania', 'LITHUANIA', 'Lithuania!', C('VILNIUS')), S('armenia', 'ARMENIA', 'Armenia!', C('YEREVAN')),
   S('guinea', 'GUINEA', 'Guinea!', "MALI'S FLAG, BACKWARDS")]),
 6: ("How many of these flags can you name?", [
   S('belgium', 'BELGIUM', 'Belgium!', C('BRUSSELS')), S('china', 'CHINA', 'China!', C('BEIJING')), S('italy', 'ITALY', 'Italy!', C('ROME')),
   S('romania', 'ROMANIA', 'Romania!', C('BUCHAREST')), S('bangladesh', 'BANGLADESH', 'Bangladesh!', C('DHAKA')), S('cameroon', 'CAMEROON', 'Cameroon!', C('YAOUNDE')),
   S('rwanda', 'RWANDA', 'Rwanda!', C('KIGALI')), S('tajikistan', 'TAJIKISTAN', 'Tajikistan!', C('DUSHANBE')), S('sierraleone', 'SIERRA LEONE', 'Sierra Leone!', C('FREETOWN')),
   S('congo', 'REPUBLIC OF THE CONGO', 'The Republic of the Congo!', 'NOT THE SAME AS DR CONGO')]),
 7: ("Almost nobody gets all ten. Let's see.", [
   S('uk', 'UNITED KINGDOM', 'The United Kingdom!', C('LONDON')), S('india', 'INDIA', 'India!', C('NEW DELHI')), S('france', 'FRANCE', 'France!', C('PARIS')),
   S('bulgaria', 'BULGARIA', 'Bulgaria!', C('SOFIA')), S('nepal', 'NEPAL', 'Nepal!', 'THE ONLY NON-RECTANGULAR FLAG'), S('estonia', 'ESTONIA', 'Estonia!', C('TALLINN')),
   S('liberia', 'LIBERIA', 'Liberia!', C('MONROVIA')), S('niger', 'NIGER', 'Niger!', C('NIAMEY')), S('yemen', 'YEMEN', 'Yemen!', C("SANA'A")),
   S('gabon', 'GABON', 'Gabon!', C('LIBREVILLE'))]),
}
ASK = ["First one!", "This one?", "Easy, right?", "Medium now!", "Know this one?", "What about this?",
       "Hard mode!", "Look closely!", "Any idea?", "And the last one. Almost nobody gets this!"]
NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
ALL = [q[0] for p in SETS.values() for q in p[1]]; assert len(ALL) == 70 and len(set(ALL)) == 70
PART = int(sys.argv[1]); HOOK, Q = SETS[PART]; assert len(Q) == 10
OUT = f'films/quiz9/p{PART}/'; os.makedirs(OUT + 'audio', exist_ok=True)
SR = 24000; k = Kokoro(K + 'kokoro-v1.0.onnx', K + 'voices-v1.0.bin')
def say(text):
    s, _ = k.create(text, voice=VOICE, speed=SPEED, lang='en-us'); a = np.abs(s) > 0.01; i0, i1 = np.argmax(a), len(s) - np.argmax(a[::-1]); return s[max(0, i0 - 240):i1 + 480]
clips, caps = [], []
def place(t, text, shown=None, kind='say'):
    c = say(text); clips.append((t, c)); d = len(c) / SR
    caps.append([round(t, 3), (shown or text), kind]); caps.append([round(t + d + 0.25, 3), '', kind])
    return d
T = {'part': PART, 'qs': []}
d1 = place(0.05, HOOK, HOOK.replace('ten out of ten', '10/10').replace('ten', '10'))
T['hook'] = {'l1': [0.05, round(d1, 3)], 'end': round(0.05 + d1 + 0.2, 3)}
t = T['hook']['end']
TYPE0, TYPED, STEP = 0.4, 0.025, 0.62                    # the fact types out from rev + TYPE0, one key every TYPED s
for n, q in enumerate(Q):
    lvl = 0 if n < 3 else 1 if n < 6 else 2 if n < 9 else 3
    e = {'flag': q[0], 'name': q[1], 'fact': q[3], 'lvl': lvl, 't0': round(t, 3), 'step': STEP}
    dq = place(t + 0.12, ASK[n]); e['c0'] = round(t + 0.4, 3)
    e['rev'] = round(max(e['c0'] + 3 * STEP, t + 0.12 + dq + 0.35), 3)
    da = place(e['rev'] + 0.08, q[2], q[1], 'ans'); e['t1'] = round(e['rev'] + max(TYPE0 + len(q[3]) * TYPED + 0.3, 0.08 + da + 0.3), 3)
    T['qs'].append(e); t = e['t1']
cta = f"Comment your score, and follow for part {NUM[PART + 1]}!" if PART < 7 else "Comment your score, and follow for more!"
t0 = t + 0.05; d = place(t0 + 0.3, cta, cta.replace(NUM[PART + 1], str(PART + 1)) if PART < 7 else cta)
T['outro'] = round(t0, 3); DUR = round(t0 + 0.3 + d + 1.8, 3); T['dur'] = DUR; T['caps'] = caps; T['type'] = [TYPE0, TYPED]
# the voice track
N = int(DUR * SR) + SR; v = np.zeros(N, np.float32)
for ts, c in clips: i = int(ts * SR); v[i:i + len(c)] += c
v = v[:int(DUR * SR)]
# the effects: rope and pulley, cloth flapping, wood-block ticks, a whoosh, a ding (no music)
rng = np.random.default_rng(900 + PART); fx = np.zeros_like(v); tt = lambda d: np.arange(int(d * SR)) / SR
def put(x, ts, db): i = int(ts * SR); n = min(len(x), len(fx) - i); fx[i:i + n] += x[:n] * 10 ** (db / 20)
def band(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
def flap(d=0.45, rate=11):                          # cloth snapping in the wind: bursts of filtered noise
    u = tt(d); x = band(rng.standard_normal(len(u)), 250, 3200)
    am = np.clip(np.sin(2 * np.pi * rate * u + rng.uniform(0, 6)), 0, 1) ** 3 + 0.15
    env = np.minimum(1, u / 0.03) * np.exp(-u * 2.2); return (x * am * env * 0.9).astype(np.float32)
def pulley(d=0.4):                                  # the rope running through the pulley: quick squeaks and clicks
    x = np.zeros(int(d * SR), np.float32)
    for j in range(5):
        s = int((0.02 + j * d / 5.5) * SR); L = int(0.05 * SR); f0 = rng.uniform(1100, 1500)
        sq = np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f0 * 1.25, L)) / SR) * np.hanning(L) * 0.35
        x[s:s + L] += sq[:len(x) - s]
        cl = band(rng.standard_normal(int(0.012 * SR)), 2000, 7000) * np.exp(-tt(0.012) * 300); x[s:s + len(cl)] += cl[:len(x) - s]
    return x
def block(f=880):                                   # a wood block
    d = 0.12; x = np.sin(2 * np.pi * f * tt(d)) * np.exp(-tt(d) * 45) + 0.4 * np.sin(2 * np.pi * f * 2.7 * tt(d)) * np.exp(-tt(d) * 80)
    x[:int(0.004 * SR)] += band(rng.standard_normal(int(0.004 * SR)), 2000, 8000); return (0.6 * x).astype(np.float32)
def whoosh(d=0.35):
    u = tt(d); x = rng.standard_normal(len(u)); X = np.fft.rfft(x); f = np.fft.rfftfreq(len(u), 1 / SR); X *= np.exp(-((f - 1800) / 1600) ** 2); x = np.fft.irfft(X, len(u))
    return (x / np.abs(x).max() * np.sin(np.pi * u / d) ** 2 * 0.8).astype(np.float32)
def ding():
    x = sum(a * np.sin(2 * np.pi * f * tt(0.7)) * np.exp(-tt(0.7) * dk) for f, a, dk in [(1318.5, 1, 6), (1975.5, 0.55, 8), (2637, 0.25, 11)])
    return (x / 1.6).astype(np.float32)
boom = lambda: (np.sin(2 * np.pi * np.cumsum(90 - 50 * tt(0.5)) / SR) * np.exp(-tt(0.5) * 7)).astype(np.float32)
pop = lambda: (np.sin(2 * np.pi * np.cumsum(1500 - 900 * tt(0.05) / 0.05) / SR) * np.exp(-tt(0.05) * 70)).astype(np.float32)
def key():
    d = 0.02; return (band(rng.standard_normal(int(d * SR)), 1500, 6000) * np.exp(-tt(d) * 260)).astype(np.float32)
put(boom(), 0.0, -14); put(flap(0.6), 0.0, -19); put(whoosh(0.3), 0.0, -20)               # the first frame: flag #10, already up
for q in T['qs']:
    put(whoosh(0.25), q['t0'], -24); put(pulley(0.42), q['t0'] + 0.05, -19); put(flap(0.4), q['t0'] + 0.35, -22)
    for j in range(3): put(block(880 if j < 2 else 1175), q['c0'] + j * q['step'] + 0.02, -15)
    put(whoosh(0.3), q['rev'] - 0.12, -19); put(pop(), q['rev'] + 0.02, -15); put(ding(), q['rev'] + 0.06, -19); put(flap(0.35), q['rev'] + 0.1, -24)
    s = q['rev'] + TYPE0
    for ch in q['fact']:
        if ch != ' ': put(key(), s + rng.uniform(0, 0.004), -28)
        s += TYPED
put(pulley(0.42), T['outro'] + 0.02, -19); put(flap(0.5), T['outro'] + 0.4, -21); put(ding(), T['outro'] + 0.5, -18); put(pop(), T['outro'] + 0.9, -15)
w = int(0.05 * SR); e = np.sqrt(np.convolve(v ** 2, np.ones(w) / w, 'same')); act = np.convolve((e > 0.01).astype(np.float32), np.hanning(int(0.3 * SR)) / (0.1 * SR), 'same').clip(0, 1)
fx *= 1 - 0.6 * act; out = v + fx; out /= max(1.0, np.abs(out).max() / 0.95)
sf.write(OUT + 'audio/voice_sfx.wav', out, SR, subtype='PCM_16')
open(OUT + 'lines.js', 'w').write('/* generated by films/quiz9/prep.py */\nwindow.QZ = ' + json.dumps(T) + ';\n')
vr = 20 * np.log10(np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))); fr = 20 * np.log10(np.sqrt(np.mean(fx[np.abs(v) > 1e-3] ** 2)) + 1e-9)
print('part %d: %.2f s  voice %.1f dB, effects under the voice %.1f dB, margin %+.1f' % (PART, DUR, vr, fr, vr - fr))
