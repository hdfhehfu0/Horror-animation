"""Guess the flag, DEPARTURE BOARD style: open answers (no choices), each flag is hoisted up a pole, a 3-2-1 flap
counter, then the name clatters in on split-flap tiles. 16 flags a part, a ladder of 5 easy, 5 medium, 5 hard,
1 extreme (part 2 is eight look-alike pairs). The follow ask comes in the first seconds, not at the end.
Narration: Kokoro (free, local), the same voice as the earlier parts. No music: flap clatter, ticks, dings, booms.
Writes films/quiz5/p{N}/lines.js (window.QZ) and films/quiz5/p{N}/audio/voice_sfx.wav.
usage: python3 films/quiz5/prep.py N      (N = 1..7)"""
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = '/home/user/kokoro/'; VOICE, SPEED = 'am_michael', 1.15

def C(x): return 'CAPITAL: ' + x
S = lambda f, name, tts, fact: (f, name, tts, fact)
# single parts: (flag, name on the tiles, what the narrator says, fact). Pair parts: ((flag, name, said), (..), fact).
SETS = {
 1: ('ISLAND FLAGS', ["Can you name all sixteen island flags?", "Almost nobody gets the last one."], [
   S('japan', 'JAPAN', 'Japan!', C('TOKYO')), S('uk', 'UNITED KINGDOM', 'The United Kingdom!', C('LONDON')),
   S('jamaica', 'JAMAICA', 'Jamaica!', C('KINGSTON')), S('iceland', 'ICELAND', 'Iceland!', C('REYKJAVIK')),
   S('cyprus', 'CYPRUS', 'Cyprus!', 'ITS MAP IS ON THE FLAG'),
   S('bahamas', 'THE BAHAMAS', 'The Bahamas!', C('NASSAU')), S('trinidad', 'TRINIDAD AND TOBAGO', 'Trinidad and Tobago!', C('PORT OF SPAIN')),
   S('madagascar', 'MADAGASCAR', 'Madagascar!', '4TH-BIGGEST ISLAND ON EARTH'), S('maldives', 'MALDIVES', 'The Maldives!', C('MALE')),
   S('barbados', 'BARBADOS', 'Barbados!', C('BRIDGETOWN')),
   S('saintlucia', 'SAINT LUCIA', 'Saint Lucia!', C('CASTRIES')), S('comoros', 'COMOROS', 'Comoros!', C('MORONI')),
   S('stvincent', 'ST VINCENT AND THE GRENADINES', 'Saint Vincent and the Grenadines!', C('KINGSTOWN')),
   S('solomon', 'SOLOMON ISLANDS', 'The Solomon Islands!', C('HONIARA')), S('stkitts', 'SAINT KITTS AND NEVIS', 'Saint Kitts and Nevis!', C('BASSETERRE')),
   S('nauru', 'NAURU', 'Nauru!', '3RD-SMALLEST COUNTRY ON EARTH')]),
 2: ('LOOKALIKE FLAGS', ["Sixteen flags that look the same.", "Almost nobody gets the last pair."], [
   (('australia', 'AUSTRALIA', 'Australia'), ('newzealand', 'NEW ZEALAND', 'New Zealand'), 'NEW ZEALAND HAS RED STARS'),
   (('ireland', 'IRELAND', 'Ireland'), ('ivorycoast', 'IVORY COAST', 'Ivory Coast'), 'IRELAND: GREEN BY THE POLE'),
   (('netherlands', 'NETHERLANDS', 'The Netherlands'), ('luxembourg', 'LUXEMBOURG', 'Luxembourg'), "LUXEMBOURG'S BLUE IS LIGHTER"),
   (('usa', 'UNITED STATES', 'The United States'), ('liberia', 'LIBERIA', 'Liberia'), 'LIBERIA HAS ONE STAR'),
   (('indonesia', 'INDONESIA', 'Indonesia'), ('monaco', 'MONACO', 'Monaco'), 'SAME COLOURS, DIFFERENT SHAPE'),
   (('chad', 'CHAD', 'Chad'), ('romania', 'ROMANIA', 'Romania'), "CHAD'S BLUE IS A LITTLE DARKER"),
   (('senegal', 'SENEGAL', 'Senegal'), ('cameroon', 'CAMEROON', 'Cameroon'), 'SAME COLOURS, DIFFERENT ORDER'),
   (('guinea', 'GUINEA', 'Guinea'), ('mali', 'MALI', 'Mali'), 'THE SAME COLOURS, FLIPPED')]),
 3: ('RED & WHITE FLAGS', ["Every flag here is red and white.", "The last one is crazy."], [
   S('japan', 'JAPAN', 'Japan!', C('TOKYO')), S('canada', 'CANADA', 'Canada!', C('OTTAWA')),
   S('switzerland', 'SWITZERLAND', 'Switzerland!', 'ONE OF ONLY 2 SQUARE FLAGS'), S('poland', 'POLAND', 'Poland!', C('WARSAW')),
   S('turkey', 'TURKEY', 'Turkey!', C('ANKARA')),
   S('denmark', 'DENMARK', 'Denmark!', C('COPENHAGEN')), S('austria', 'AUSTRIA', 'Austria!', C('VIENNA')),
   S('peru', 'PERU', 'Peru!', C('LIMA')), S('singapore', 'SINGAPORE', 'Singapore!', 'A CITY-COUNTRY'), S('latvia', 'LATVIA', 'Latvia!', C('RIGA')),
   S('bahrain', 'BAHRAIN', 'Bahrain!', C('MANAMA')), S('qatar', 'QATAR', 'Qatar!', C('DOHA')),
   S('tunisia', 'TUNISIA', 'Tunisia!', C('TUNIS')), S('georgia', 'GEORGIA', 'Georgia!', C('TBILISI')), S('malta', 'MALTA', 'Malta!', C('VALLETTA')),
   S('tonga', 'TONGA', 'Tonga!', C("NUKU'ALOFA"))]),
 4: ('SUN & MOON FLAGS', ["Every flag here has a sun or a moon.", "Almost nobody gets the last one."], [
   S('argentina', 'ARGENTINA', 'Argentina!', C('BUENOS AIRES')), S('pakistan', 'PAKISTAN', 'Pakistan!', C('ISLAMABAD')),
   S('uruguay', 'URUGUAY', 'Uruguay!', C('MONTEVIDEO')), S('malaysia', 'MALAYSIA', 'Malaysia!', C('KUALA LUMPUR')),
   S('bangladesh', 'BANGLADESH', 'Bangladesh!', C('DHAKA')),
   S('algeria', 'ALGERIA', 'Algeria!', C('ALGIERS')), S('uzbekistan', 'UZBEKISTAN', 'Uzbekistan!', C('TASHKENT')),
   S('kyrgyzstan', 'KYRGYZSTAN', 'Kyrgyzstan!', C('BISHKEK')), S('northmacedonia', 'NORTH MACEDONIA', 'North Macedonia!', C('SKOPJE')),
   S('nepal', 'NEPAL', 'Nepal!', 'THE ONLY NON-RECTANGULAR FLAG'),
   S('laos', 'LAOS', 'Laos!', C('VIENTIANE')), S('palau', 'PALAU', 'Palau!', C('NGERULMUD')), S('namibia', 'NAMIBIA', 'Namibia!', C('WINDHOEK')),
   S('rwanda', 'RWANDA', 'Rwanda!', C('KIGALI')), S('antigua', 'ANTIGUA AND BARBUDA', 'Antigua and Barbuda!', C("ST. JOHN'S")),
   S('malawi', 'MALAWI', 'Malawi!', C('LILONGWE'))]),
 5: ('3-STRIPE FLAGS', ["Can you name all sixteen three-stripe flags?", "The last one fools everyone."], [
   S('france', 'FRANCE', 'France!', C('PARIS')), S('italy', 'ITALY', 'Italy!', C('ROME')), S('germany', 'GERMANY', 'Germany!', C('BERLIN')),
   S('russia', 'RUSSIA', 'Russia!', C('MOSCOW')), S('belgium', 'BELGIUM', 'Belgium!', C('BRUSSELS')),
   S('hungary', 'HUNGARY', 'Hungary!', C('BUDAPEST')), S('nigeria', 'NIGERIA', 'Nigeria!', C('ABUJA')), S('colombia', 'COLOMBIA', 'Colombia!', C('BOGOTA')),
   S('bulgaria', 'BULGARIA', 'Bulgaria!', C('SOFIA')), S('lithuania', 'LITHUANIA', 'Lithuania!', C('VILNIUS')),
   S('armenia', 'ARMENIA', 'Armenia!', C('YEREVAN')), S('estonia', 'ESTONIA', 'Estonia!', C('TALLINN')), S('bolivia', 'BOLIVIA', 'Bolivia!', C('SUCRE')),
   S('yemen', 'YEMEN', 'Yemen!', C("SANA'A")), S('sierraleone', 'SIERRA LEONE', 'Sierra Leone!', C('FREETOWN')),
   S('gabon', 'GABON', 'Gabon!', C('LIBREVILLE'))]),
 6: ('TRIANGLE FLAGS', ["Every flag here has a triangle.", "Almost nobody gets the last one."], [
   S('czechia', 'CZECHIA', 'Czechia!', C('PRAGUE')), S('cuba', 'CUBA', 'Cuba!', C('HAVANA')), S('philippines', 'PHILIPPINES', 'The Philippines!', C('MANILA')),
   S('southafrica', 'SOUTH AFRICA', 'South Africa!', '3 CAPITAL CITIES'), S('jordan', 'JORDAN', 'Jordan!', C('AMMAN')),
   S('bosnia', 'BOSNIA AND HERZEGOVINA', 'Bosnia and Herzegovina!', C('SARAJEVO')), S('sudan', 'SUDAN', 'Sudan!', C('KHARTOUM')),
   S('guyana', 'GUYANA', 'Guyana!', C('GEORGETOWN')), S('djibouti', 'DJIBOUTI', 'Djibouti!', C('DJIBOUTI CITY')), S('tanzania', 'TANZANIA', 'Tanzania!', C('DODOMA')),
   S('saotome', 'SAO TOME AND PRINCIPE', 'Sao Tome and Principe!', C('SAO TOME')), S('seychelles', 'SEYCHELLES', 'Seychelles!', C('VICTORIA')),
   S('congo', 'REPUBLIC OF THE CONGO', 'The Republic of the Congo!', C('BRAZZAVILLE')), S('drcongo', 'DR CONGO', 'The D R Congo!', C('KINSHASA')),
   S('burundi', 'BURUNDI', 'Burundi!', C('GITEGA')),
   S('timor', 'TIMOR-LESTE', 'Timor Leste!', C('DILI'))]),
 7: ('HARDEST FLAGS', ["These are the hardest flags in the world.", "Almost nobody gets the last one."], [
   S('brazil', 'BRAZIL', 'Brazil!', C('BRASILIA')), S('southkorea', 'SOUTH KOREA', 'South Korea!', C('SEOUL')), S('kenya', 'KENYA', 'Kenya!', C('NAIROBI')),
   S('ghana', 'GHANA', 'Ghana!', C('ACCRA')), S('ethiopia', 'ETHIOPIA', 'Ethiopia!', C('ADDIS ABABA')),
   S('tajikistan', 'TAJIKISTAN', 'Tajikistan!', C('DUSHANBE')), S('botswana', 'BOTSWANA', 'Botswana!', C('GABORONE')), S('gambia', 'THE GAMBIA', 'The Gambia!', C('BANJUL')),
   S('benin', 'BENIN', 'Benin!', C('PORTO-NOVO')), S('mauritania', 'MAURITANIA', 'Mauritania!', C('NOUAKCHOTT')),
   S('togo', 'TOGO', 'Togo!', C('LOME')), S('burkina', 'BURKINA FASO', 'Burkina Faso!', C('OUAGADOUGOU')), S('suriname', 'SURINAME', 'Suriname!', C('PARAMARIBO')),
   S('guineabissau', 'GUINEA-BISSAU', 'Guinea-Bissau!', C('BISSAU')), S('car', 'CENTRAL AFRICAN REPUBLIC', 'The Central African Republic!', C('BANGUI')),
   S('lesotho', 'LESOTHO', 'Lesotho!', C('MASERU'))]),
}
ASK = ["What country is this?", "This one?", "Easy, right?", "And this one?", "Last easy one!", "Medium now. This one?",
       "Any idea?", "Know this one?", "Still with me?", "What about this?", "Hard mode. This one?", "Look closely!",
       "Any guesses?", "Getting tough!", "One more hard one!", "Last one. Almost nobody gets this!"]
ASK2 = ["Which is which?", "And these two?", "Medium now. These?", "Tell them apart!", "Hard mode. These two?",
        "Look closely!", "Any idea?", "Last pair. Almost nobody gets this!"]
NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
PART = int(sys.argv[1]); THEME, HOOK, Q = SETS[PART]; PAIR = isinstance(Q[0][0], tuple)
assert len(Q) == (8 if PAIR else 16)
OUT = f'films/quiz5/p{PART}/'; os.makedirs(OUT + 'audio', exist_ok=True)
SR = 24000; k = Kokoro(K + 'kokoro-v1.0.onnx', K + 'voices-v1.0.bin')
def say(text):
    s, _ = k.create(text, voice=VOICE, speed=SPEED, lang='en-us'); a = np.abs(s) > 0.01; i0, i1 = np.argmax(a), len(s) - np.argmax(a[::-1]); return s[max(0, i0 - 240):i1 + 480]
clips, caps = [], []
def place(t, text, shown=None, kind='say'):
    c = say(text); clips.append((t, c)); d = len(c) / SR
    caps.append([round(t, 3), (shown or text), kind]); caps.append([round(t + d + 0.3, 3), '', kind])
    return d
T = {'part': PART, 'theme': THEME, 'mode': 'pair' if PAIR else 'single', 'qs': [], 'banners': []}
d1 = place(0.15, HOOK[0], HOOK[0].replace('sixteen', '16')); t2 = 0.15 + d1 + 0.12
d2 = place(t2, HOOK[1]); t3 = t2 + d2 + 0.1
cta = f"Follow for part {NUM[PART + 1]}!" if PART < 7 else "Follow for more flag quizzes!"
d3 = place(t3, cta, cta.replace(NUM[PART + 1], str(PART + 1)) if PART < 7 else cta)
pool = [f for q in Q for f in ((q[0][0], q[1][0]) if PAIR else (q[0],))]
T['hook'] = {'l1': [0.15, round(d1, 3)], 'l2': [round(t2, 3), round(d2, 3)], 'cta': [round(t3, 3), round(d3, 3)],
             'badge': round(t2 + 0.35, 3), 'flags': [pool[i] for i in (5, 9, 7, 12)], 'end': round(t3 + d3 + 0.25, 3)}
t = T['hook']['end']; n0 = 0
for n, q in enumerate(Q):
    if PAIR:
        lvl = 0 if n < 2 else 1 if n < 4 else 2 if n < 7 else 3; bn = (2, 4, 7)
        flags, names, tts, fact, ask, step = [q[0][0], q[1][0]], [q[0][1], q[1][1]], f"{q[0][2]}, and {q[1][2]}!", q[2], ASK2[n], 0.8
    else:
        lvl = 0 if n < 5 else 1 if n < 10 else 2 if n < 15 else 3; bn = (5, 10, 15)
        flags, names, tts, fact, ask, step = [q[0]], [q[1]], q[2], q[3], ASK[n], 0.7
    if n in bn: T['banners'].append({'t': round(t, 3), 'lvl': lvl}); t += 0.75
    e = {'flags': flags, 'names': names, 'fact': fact, 'lvl': lvl, 'n0': n0, 't0': round(t, 3)}; n0 += len(flags)
    dq = place(t + 0.1, ask); e['c0'] = round(t + 0.3, 3); e['step'] = step
    e['rev'] = round(max(e['c0'] + 3 * step, t + 0.1 + dq + 0.55), 3)
    da = place(e['rev'] + 0.1, tts, ' / '.join(names), 'ans'); e['t1'] = round(e['rev'] + max(1.6 if PAIR else 1.3, 0.1 + da + 0.45), 3)
    T['qs'].append(e); t = e['t1']
t0 = t + 0.1; d = place(t0 + 0.15, "How many did you get? Comment your score!")
T['outro'] = round(t0, 3); DUR = round(t0 + 0.15 + d + 2.6, 3); T['dur'] = DUR; T['caps'] = caps
# the voice track
N = int(DUR * SR) + SR; v = np.zeros(N, np.float32)
for ts, c in clips: i = int(ts * SR); v[i:i + len(c)] += c
v = v[:int(DUR * SR)]
# the effects: split-flap clatter, ticks, dings, booms, whooshes (no music)
rng = np.random.default_rng(500 + PART); fx = np.zeros_like(v); tt = lambda d: np.arange(int(d * SR)) / SR
def put(x, ts, db): i = int(ts * SR); n = min(len(x), len(fx) - i); fx[i:i + n] += x[:n] * 10 ** (db / 20)
def band(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
def clack():                                     # one flap landing: a bright snap and a small body knock
    d = 0.018; x = band(rng.standard_normal(int(d * SR)), 1400, 6500) * np.exp(-tt(d) * 380)
    x += 0.5 * np.sin(2 * np.pi * rng.uniform(320, 420) * tt(d)) * np.exp(-tt(d) * 260); return (x * 0.8).astype(np.float32)
def clatter(ts, d, rate, db):
    s = ts
    while s < ts + d: put(clack(), s, db + rng.uniform(-3, 2)); s += rng.exponential(1 / rate)
def tick():
    x = np.sin(2 * np.pi * 1760 * tt(0.08)) * np.exp(-tt(0.08) * 55); return (0.5 * x).astype(np.float32)
def ding():
    x = sum(a * np.sin(2 * np.pi * f * tt(0.7)) * np.exp(-tt(0.7) * dk) for f, a, dk in [(1318.5, 1, 6), (1975.5, 0.55, 8), (2637, 0.25, 11)])
    return (x / 1.6).astype(np.float32)
boom = lambda: (np.sin(2 * np.pi * np.cumsum(90 - 50 * tt(0.5)) / SR) * np.exp(-tt(0.5) * 7)).astype(np.float32)
pop = lambda: (np.sin(2 * np.pi * np.cumsum(1500 - 900 * tt(0.05) / 0.05) / SR) * np.exp(-tt(0.05) * 70)).astype(np.float32)
def whoosh(d=0.35):
    x = rng.standard_normal(int(d * SR)); out = np.zeros_like(x); seg = int(0.03 * SR)
    for i in range(0, len(x), seg): f = 400 + 3000 * i / len(x); out[i:i + seg] = band(x[i:i + seg * 2], f * 0.6, f * 1.6)[:len(out[i:i + seg])]
    return (out * np.sin(np.pi * tt(d) / d) ** 1.5).astype(np.float32)
h = T['hook']; clatter(0.05, 0.75, 60, -24)
for j in range(4): put(whoosh(0.25), 0.15 + j * d1 / 4 - 0.05, -22)
put(boom(), h['l2'][0], -13); put(pop(), h['badge'], -17); put(pop(), h['cta'][0], -15)
for b in T['banners']: put(boom(), b['t'], -12); clatter(b['t'], 0.45, 70, -22)
for q in T['qs']:
    put(whoosh(), q['t0'] - 0.05, -22)
    for j in range(3): put(tick(), q['c0'] + j * q['step'], -19); put(clack(), q['c0'] + j * q['step'], -19)
    clatter(q['rev'], 0.5, 80, -23); put(ding(), q['rev'] + 0.02, -14)
put(whoosh(0.5), T['outro'] - 0.1, -19); clatter(T['outro'], 0.7, 60, -23); put(ding(), T['outro'] + 0.6, -16)
w = int(0.05 * SR); e = np.sqrt(np.convolve(v ** 2, np.ones(w) / w, 'same')); act = np.convolve((e > 0.01).astype(np.float32), np.hanning(int(0.3 * SR)) / (0.1 * SR), 'same').clip(0, 1)
fx *= 1 - 0.6 * act; out = v + fx; out /= max(1.0, np.abs(out).max() / 0.95)
sf.write(OUT + 'audio/voice_sfx.wav', out, SR, subtype='PCM_16')
open(OUT + 'lines.js', 'w').write('/* generated by films/quiz5/prep.py */\nwindow.QZ = ' + json.dumps(T) + ';\n')
vr = 20 * np.log10(np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))); fr = 20 * np.log10(np.sqrt(np.mean(fx[np.abs(v) > 1e-3] ** 2)) + 1e-9)
print('part %d: %.2f s  voice %.1f dB, effects under the voice %.1f dB, margin %+.1f' % (PART, DUR, vr, fr, vr - fr))
