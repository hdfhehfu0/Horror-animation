"""Guess the flag, NEON style: open answers. A neon sign on a brick wall; each flag lights up in a lightbox, a
neon ring counts 3-2-1, then the answer flickers on in neon and the capital lights letter by letter. No themes:
every part mixes flags from all over the world, 5 easy, 5 medium, 5 hard, 1 extreme, and no flag repeats across
the 7 parts. The follow ask comes in the first seconds. Narration: Kokoro (free, local), the same voice as before.
No music: switch clunks, neon buzz and crackle, relay clicks, a ding.
Writes films/quiz7/p{N}/lines.js (window.QZ) and films/quiz7/p{N}/audio/voice_sfx.wav.
usage: python3 films/quiz7/prep.py N      (N = 1..7)"""
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = '/home/user/kokoro/'; VOICE, SPEED = 'am_michael', 1.15

def C(x): return 'CAPITAL: ' + x
S = lambda f, name, tts, fact: (f, name, tts, fact)
SETS = {
 1: ('GUESS THE FLAG', ["Can you name all sixteen flags?", "Almost nobody gets the last one."], [
   S('usa', 'UNITED STATES', 'The United States!', '50 STARS FOR 50 STATES'), S('japan', 'JAPAN', 'Japan!', C('TOKYO')),
   S('brazil', 'BRAZIL', 'Brazil!', C('BRASILIA')), S('uk', 'UNITED KINGDOM', 'The United Kingdom!', C('LONDON')), S('india', 'INDIA', 'India!', C('NEW DELHI')),
   S('nigeria', 'NIGERIA', 'Nigeria!', C('ABUJA')), S('chile', 'CHILE', 'Chile!', C('SANTIAGO')), S('thailand', 'THAILAND', 'Thailand!', C('BANGKOK')),
   S('austria', 'AUSTRIA', 'Austria!', C('VIENNA')), S('kenya', 'KENYA', 'Kenya!', C('NAIROBI')),
   S('laos', 'LAOS', 'Laos!', C('VIENTIANE')), S('namibia', 'NAMIBIA', 'Namibia!', C('WINDHOEK')), S('honduras', 'HONDURAS', 'Honduras!', C('TEGUCIGALPA')),
   S('latvia', 'LATVIA', 'Latvia!', C('RIGA')), S('gabon', 'GABON', 'Gabon!', C('LIBREVILLE')),
   S('lesotho', 'LESOTHO', 'Lesotho!', 'SURROUNDED BY SOUTH AFRICA')]),
 2: ('GUESS THE FLAG', ["Sixteen flags, from easy to extreme.", "The last one is crazy hard."], [
   S('canada', 'CANADA', 'Canada!', C('OTTAWA')), S('france', 'FRANCE', 'France!', C('PARIS')), S('china', 'CHINA', 'China!', C('BEIJING')),
   S('germany', 'GERMANY', 'Germany!', C('BERLIN')), S('australia', 'AUSTRALIA', 'Australia!', C('CANBERRA')),
   S('colombia', 'COLOMBIA', 'Colombia!', C('BOGOTA')), S('qatar', 'QATAR', 'Qatar!', C('DOHA')), S('hungary', 'HUNGARY', 'Hungary!', C('BUDAPEST')),
   S('indonesia', 'INDONESIA', 'Indonesia!', 'MORE THAN 17,000 ISLANDS'), S('ghana', 'GHANA', 'Ghana!', C('ACCRA')),
   S('kyrgyzstan', 'KYRGYZSTAN', 'Kyrgyzstan!', C('BISHKEK')), S('bolivia', 'BOLIVIA', 'Bolivia!', C('SUCRE')), S('malawi', 'MALAWI', 'Malawi!', C('LILONGWE')),
   S('slovakia', 'SLOVAKIA', 'Slovakia!', C('BRATISLAVA')), S('bahrain', 'BAHRAIN', 'Bahrain!', C('MANAMA')),
   S('burundi', 'BURUNDI', 'Burundi!', C('GITEGA'))]),
 3: ('GUESS THE FLAG', ["Only real flag experts get all sixteen.", "Almost nobody gets the last one."], [
   S('italy', 'ITALY', 'Italy!', C('ROME')), S('southkorea', 'SOUTH KOREA', 'South Korea!', C('SEOUL')), S('spain', 'SPAIN', 'Spain!', C('MADRID')),
   S('argentina', 'ARGENTINA', 'Argentina!', C('BUENOS AIRES')), S('switzerland', 'SWITZERLAND', 'Switzerland!', 'ONE OF ONLY 2 SQUARE FLAGS'),
   S('peru', 'PERU', 'Peru!', C('LIMA')), S('uae', 'UNITED ARAB EMIRATES', 'The United Arab Emirates!', C('ABU DHABI')),
   S('czechia', 'CZECHIA', 'Czechia!', C('PRAGUE')), S('philippines', 'PHILIPPINES', 'The Philippines!', C('MANILA')), S('senegal', 'SENEGAL', 'Senegal!', C('DAKAR')),
   S('myanmar', 'MYANMAR', 'Myanmar!', C('NAYPYIDAW')), S('burkina', 'BURKINA FASO', 'Burkina Faso!', C('OUAGADOUGOU')),
   S('guyana', 'GUYANA', 'Guyana!', C('GEORGETOWN')), S('lithuania', 'LITHUANIA', 'Lithuania!', C('VILNIUS')), S('palau', 'PALAU', 'Palau!', C('NGERULMUD')),
   S('solomon', 'SOLOMON ISLANDS', 'The Solomon Islands!', C('HONIARA'))]),
 4: ('GUESS THE FLAG', ["How many of these flags do you know?", "The last one fools everyone."], [
   S('russia', 'RUSSIA', 'Russia!', 'THE BIGGEST COUNTRY ON EARTH'), S('turkey', 'TURKEY', 'Turkey!', C('ANKARA')), S('greece', 'GREECE', 'Greece!', C('ATHENS')),
   S('sweden', 'SWEDEN', 'Sweden!', C('STOCKHOLM')), S('jamaica', 'JAMAICA', 'Jamaica!', C('KINGSTON')),
   S('iceland', 'ICELAND', 'Iceland!', C('REYKJAVIK')), S('malaysia', 'MALAYSIA', 'Malaysia!', C('KUALA LUMPUR')), S('ethiopia', 'ETHIOPIA', 'Ethiopia!', C('ADDIS ABABA')),
   S('venezuela', 'VENEZUELA', 'Venezuela!', C('CARACAS')), S('croatia', 'CROATIA', 'Croatia!', C('ZAGREB')),
   S('benin', 'BENIN', 'Benin!', C('PORTO-NOVO')), S('togo', 'TOGO', 'Togo!', C('LOME')), S('uzbekistan', 'UZBEKISTAN', 'Uzbekistan!', C('TASHKENT')),
   S('trinidad', 'TRINIDAD AND TOBAGO', 'Trinidad and Tobago!', C('PORT OF SPAIN')), S('madagascar', 'MADAGASCAR', 'Madagascar!', C('ANTANANARIVO')),
   S('congo', 'REPUBLIC OF THE CONGO', 'The Republic of the Congo!', 'NOT THE SAME AS DR CONGO')]),
 5: ('GUESS THE FLAG', ["Can you get sixteen out of sixteen?", "The last one fools everyone."], [
   S('portugal', 'PORTUGAL', 'Portugal!', C('LISBON')), S('netherlands', 'NETHERLANDS', 'The Netherlands!', C('AMSTERDAM')), S('ukraine', 'UKRAINE', 'Ukraine!', C('KYIV')),
   S('southafrica', 'SOUTH AFRICA', 'South Africa!', '3 CAPITAL CITIES'), S('norway', 'NORWAY', 'Norway!', C('OSLO')),
   S('algeria', 'ALGERIA', 'Algeria!', 'THE BIGGEST COUNTRY IN AFRICA'), S('singapore', 'SINGAPORE', 'Singapore!', 'A CITY-COUNTRY'),
   S('romania', 'ROMANIA', 'Romania!', C('BUCHAREST')), S('uruguay', 'URUGUAY', 'Uruguay!', C('MONTEVIDEO')), S('tunisia', 'TUNISIA', 'Tunisia!', C('TUNIS')),
   S('sudan', 'SUDAN', 'Sudan!', C('KHARTOUM')), S('suriname', 'SURINAME', 'Suriname!', C('PARAMARIBO')), S('armenia', 'ARMENIA', 'Armenia!', C('YEREVAN')),
   S('rwanda', 'RWANDA', 'Rwanda!', C('KIGALI')), S('botswana', 'BOTSWANA', 'Botswana!', C('GABORONE')),
   S('chad', 'CHAD', 'Chad!', 'ALMOST THE SAME AS ROMANIA')]),
 6: ('GUESS THE FLAG', ["Let's test your flag skills.", "The last one is a trap."], [
   S('ireland', 'IRELAND', 'Ireland!', C('DUBLIN')), S('denmark', 'DENMARK', 'Denmark!', C('COPENHAGEN')), S('poland', 'POLAND', 'Poland!', C('WARSAW')),
   S('newzealand', 'NEW ZEALAND', 'New Zealand!', C('WELLINGTON')), S('belgium', 'BELGIUM', 'Belgium!', C('BRUSSELS')),
   S('bangladesh', 'BANGLADESH', 'Bangladesh!', C('DHAKA')), S('jordan', 'JORDAN', 'Jordan!', C('AMMAN')), S('cameroon', 'CAMEROON', 'Cameroon!', C('YAOUNDE')),
   S('bulgaria', 'BULGARIA', 'Bulgaria!', C('SOFIA')), S('panama', 'PANAMA', 'Panama!', C('PANAMA CITY')),
   S('mali', 'MALI', 'Mali!', C('BAMAKO')), S('tajikistan', 'TAJIKISTAN', 'Tajikistan!', C('DUSHANBE')), S('mauritania', 'MAURITANIA', 'Mauritania!', C('NOUAKCHOTT')),
   S('cyprus', 'CYPRUS', 'Cyprus!', 'THE ISLAND ITSELF IS ON THE FLAG'), S('bahamas', 'THE BAHAMAS', 'The Bahamas!', C('NASSAU')),
   S('guinea', 'GUINEA', 'Guinea!', "MALI'S FLAG, BACKWARDS")]),
 7: ('GUESS THE FLAG', ["Name every flag before the timer runs out.", "Almost nobody gets the last one."], [
   S('pakistan', 'PAKISTAN', 'Pakistan!', C('ISLAMABAD')), S('finland', 'FINLAND', 'Finland!', C('HELSINKI')), S('cuba', 'CUBA', 'Cuba!', C('HAVANA')),
   S('vietnam', 'VIETNAM', 'Vietnam!', C('HANOI')), S('morocco', 'MOROCCO', 'Morocco!', C('RABAT')),
   S('kuwait', 'KUWAIT', 'Kuwait!', C('KUWAIT CITY')), S('nepal', 'NEPAL', 'Nepal!', 'THE ONLY NON-RECTANGULAR FLAG'), S('estonia', 'ESTONIA', 'Estonia!', C('TALLINN')),
   S('costarica', 'COSTA RICA', 'Costa Rica!', C('SAN JOSE')), S('ivorycoast', 'IVORY COAST', 'Ivory Coast!', C('YAMOUSSOUKRO')),
   S('sierraleone', 'SIERRA LEONE', 'Sierra Leone!', C('FREETOWN')), S('liberia', 'LIBERIA', 'Liberia!', C('MONROVIA')), S('yemen', 'YEMEN', 'Yemen!', C("SANA'A")),
   S('libya', 'LIBYA', 'Libya!', C('TRIPOLI')), S('niger', 'NIGER', 'Niger!', C('NIAMEY')),
   S('djibouti', 'DJIBOUTI', 'Djibouti!', C('DJIBOUTI'))]),
}
ASK = ["What country is this?", "This one?", "Easy, right?", "And this one?", "Last easy one!", "Medium now. This one?",
       "Any idea?", "Know this one?", "Still with me?", "What about this?", "Hard mode. This one?", "Look closely!",
       "Any guesses?", "Getting tough!", "One more hard one!", "Last one. Almost nobody gets this!"]
NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
ALL = [q[0] for p in SETS.values() for q in p[2]]; assert len(ALL) == 112 and len(set(ALL)) == 112
PART = int(sys.argv[1]); THEME, HOOK, Q = SETS[PART]; assert len(Q) == 16 and len({q[0] for q in Q}) == 16
OUT = f'films/quiz7/p{PART}/'; os.makedirs(OUT + 'audio', exist_ok=True)
SR = 24000; k = Kokoro(K + 'kokoro-v1.0.onnx', K + 'voices-v1.0.bin')
def say(text):
    s, _ = k.create(text, voice=VOICE, speed=SPEED, lang='en-us'); a = np.abs(s) > 0.01; i0, i1 = np.argmax(a), len(s) - np.argmax(a[::-1]); return s[max(0, i0 - 240):i1 + 480]
clips, caps = [], []
def place(t, text, shown=None, kind='say'):
    c = say(text); clips.append((t, c)); d = len(c) / SR
    caps.append([round(t, 3), (shown or text), kind]); caps.append([round(t + d + 0.3, 3), '', kind])
    return d
T = {'part': PART, 'theme': THEME, 'qs': [], 'banners': []}
d1 = place(0.15, HOOK[0], HOOK[0].replace('sixteen', '16')); t2 = 0.15 + d1 + 0.12
d2 = place(t2, HOOK[1]); t3 = t2 + d2 + 0.1
cta = f"Follow for part {NUM[PART + 1]}!" if PART < 7 else "Follow for more flag quizzes!"
d3 = place(t3, cta, cta.replace(NUM[PART + 1], str(PART + 1)) if PART < 7 else cta)
T['hook'] = {'l1': [0.15, round(d1, 3)], 'l2': [round(t2, 3), round(d2, 3)], 'cta': [round(t3, 3), round(d3, 3)],
             'badge': round(t2 + 0.35, 3), 'flags': [Q[i][0] for i in (5, 9, 7, 12)], 'end': round(t3 + d3 + 0.25, 3)}
t = T['hook']['end']
TYPE0, TYPED = 0.45, 0.03                              # the fact types out from rev + TYPE0, one key every TYPED s
for n, q in enumerate(Q):
    lvl = 0 if n < 5 else 1 if n < 10 else 2 if n < 15 else 3
    if n in (5, 10, 15): T['banners'].append({'t': round(t, 3), 'lvl': lvl}); t += 0.8
    e = {'flags': [q[0]], 'names': [q[1]], 'fact': q[3], 'lvl': lvl, 'n0': n, 't0': round(t, 3), 'step': 0.7}
    dq = place(t + 0.1, ASK[n]); e['c0'] = round(t + 0.4, 3)
    e['rev'] = round(max(e['c0'] + 3 * e['step'], t + 0.1 + dq + 0.55), 3)
    da = place(e['rev'] + 0.1, q[2], q[1], 'ans'); e['t1'] = round(e['rev'] + max(TYPE0 + len(q[3]) * TYPED + 0.35, 0.1 + da + 0.45), 3)
    T['qs'].append(e); t = e['t1']
t0 = t + 0.1; d = place(t0 + 0.35, "How many did you get? Comment your score!")
T['outro'] = round(t0, 3); DUR = round(t0 + 0.35 + d + 2.6, 3); T['dur'] = DUR; T['caps'] = caps; T['type'] = [TYPE0, TYPED]
# the voice track
N = int(DUR * SR) + SR; v = np.zeros(N, np.float32)
for ts, c in clips: i = int(ts * SR); v[i:i + len(c)] += c
v = v[:int(DUR * SR)]
# the effects: neon switching on, relay clicks, a breaker clunk, a ding, a pop (no music)
rng = np.random.default_rng(700 + PART); fx = np.zeros_like(v); tt = lambda d: np.arange(int(d * SR)) / SR
def put(x, ts, db): i = int(ts * SR); n = min(len(x), len(fx) - i); fx[i:i + n] += x[:n] * 10 ** (db / 20)
def band(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
def buzz(d=0.3, f0=120):                            # a neon tube striking: a rough mains buzz that stutters, with crackle
    u = tt(d); ph = 2 * np.pi * f0 * u; x = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 14)) * 0.35
    gate = np.repeat(rng.uniform(0, 1, int(d * 40) + 2) < np.linspace(0.45, 1, int(d * 40) + 2), SR // 40)[:len(u)]
    cr = band(rng.standard_normal(len(u)), 1500, 8000) * (rng.uniform(0, 1, len(u)) < 0.012) * 3
    env = np.minimum(1, u / 0.01) * np.minimum(1, (d - u) / 0.06)
    return ((x * (0.25 + 0.75 * gate) + cr) * env * 0.8).astype(np.float32)
def clunk(f0=95, f1=42, dur=0.26):                  # a big switch thrown: a low knock and a metal click
    x = np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * tt(dur) / dur) / SR) * np.exp(-tt(dur) * 16)
    cl = band(rng.standard_normal(int(0.03 * SR)), 1800, 7000) * np.exp(-tt(0.03) * 160); x[:len(cl)] += 1.1 * cl
    return (x * 0.9).astype(np.float32)
def relay():                                        # a small relay click, for the countdown and the letters
    d = 0.03; x = band(rng.standard_normal(int(d * SR)), 1200, 6500) * np.exp(-tt(d) * 220)
    x += 0.5 * np.sin(2 * np.pi * rng.uniform(600, 800) * tt(d)) * np.exp(-tt(d) * 150); return x.astype(np.float32)
def tink():                                         # the starter of a tube pinging
    d = 0.05; return (0.6 * np.sin(2 * np.pi * rng.uniform(2800, 3400) * tt(d)) * np.exp(-tt(d) * 90)).astype(np.float32)
def tick():
    x = np.sin(2 * np.pi * 1760 * tt(0.08)) * np.exp(-tt(0.08) * 55); return (0.5 * x).astype(np.float32)
def ding():
    x = sum(a * np.sin(2 * np.pi * f * tt(0.7)) * np.exp(-tt(0.7) * dk) for f, a, dk in [(1318.5, 1, 6), (1975.5, 0.55, 8), (2637, 0.25, 11)])
    return (x / 1.6).astype(np.float32)
boom = lambda: (np.sin(2 * np.pi * np.cumsum(90 - 50 * tt(0.5)) / SR) * np.exp(-tt(0.5) * 7)).astype(np.float32)
pop = lambda: (np.sin(2 * np.pi * np.cumsum(1500 - 900 * tt(0.05) / 0.05) / SR) * np.exp(-tt(0.05) * 70)).astype(np.float32)
h = T['hook']; fl = d1 / 4
put(clunk(), 0.0, -15); put(buzz(0.45), 0.02, -21)                                     # the sign is on
for j in range(1, 4): put(tink(), 0.15 + j * fl - 0.05, -24); put(buzz(0.16), 0.15 + j * fl - 0.05, -22)   # flags flash past
put(buzz(0.3), t2 - 0.12, -20); put(boom(), t2, -14); put(clunk(), t2 + 0.3, -12)    # the mystery flag, FLAG #16 lights
put(pop(), h['badge'], -17); put(pop(), h['cta'][0], -15); put(buzz(0.2), h['cta'][0], -22)
for b in T['banners']: put(clunk(80, 35, 0.32), b['t'] + 0.06, -10); put(boom(), b['t'] + 0.06, -15); put(buzz(0.55, 100), b['t'] + 0.06, -18)
for q in T['qs']:
    put(tink(), q['t0'], -23); put(buzz(0.24), q['t0'], -21)
    for j in range(3): put(relay(), q['c0'] + j * q['step'] + 0.02, -15); put(tick(), q['c0'] + j * q['step'] + 0.02, -22)
    put(clunk(), q['rev'] + 0.02, -11); put(buzz(0.3), q['rev'] + 0.03, -19); put(ding(), q['rev'] + 0.1, -20)
    s = q['rev'] + TYPE0
    for ch in q['fact']:
        if ch != ' ': put(relay(), s + rng.uniform(0, 0.005), -27)
        s += TYPED
put(buzz(0.4), T['outro'], -19); put(clunk(), T['outro'] + 0.5, -12); put(ding(), T['outro'] + 0.55, -18); put(clunk(), T['outro'] + 0.95, -15)
w = int(0.05 * SR); e = np.sqrt(np.convolve(v ** 2, np.ones(w) / w, 'same')); act = np.convolve((e > 0.01).astype(np.float32), np.hanning(int(0.3 * SR)) / (0.1 * SR), 'same').clip(0, 1)
fx *= 1 - 0.6 * act; out = v + fx; out /= max(1.0, np.abs(out).max() / 0.95)
sf.write(OUT + 'audio/voice_sfx.wav', out, SR, subtype='PCM_16')
open(OUT + 'lines.js', 'w').write('/* generated by films/quiz7/prep.py */\nwindow.QZ = ' + json.dumps(T) + ';\n')
vr = 20 * np.log10(np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))); fr = 20 * np.log10(np.sqrt(np.mean(fx[np.abs(v) > 1e-3] ** 2)) + 1e-9)
print('part %d: %.2f s  voice %.1f dB, effects under the voice %.1f dB, margin %+.1f' % (PART, DUR, vr, fr, vr - fr))
