"""Guess the flag, PASSPORT style: open answers, each flag is a visa sticker on a passport page, a 3-2-1 of ink
stamps, then the answer is stamped on the page. 16 flags a part on a ladder of 5 easy, 5 medium, 5 hard, 1 extreme.
The follow ask comes in the first seconds. Narration: Kokoro (free, local), the same voice as the earlier parts.
No music: page flips, stamp thuds, typewriter keys, a ding.
Writes films/quiz6/p{N}/lines.js (window.QZ) and films/quiz6/p{N}/audio/voice_sfx.wav.
usage: python3 films/quiz6/prep.py N      (N = 1..7)"""
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = '/home/user/kokoro/'; VOICE, SPEED = 'am_michael', 1.15

def C(x): return 'CAPITAL: ' + x
S = lambda f, name, tts, fact: (f, name, tts, fact)
SETS = {
 1: ('ASIAN FLAGS', ["Can you name all sixteen Asian flags?", "Almost nobody gets the last one."], [
   S('japan', 'JAPAN', 'Japan!', C('TOKYO')), S('china', 'CHINA', 'China!', C('BEIJING')), S('india', 'INDIA', 'India!', C('NEW DELHI')),
   S('southkorea', 'SOUTH KOREA', 'South Korea!', C('SEOUL')), S('vietnam', 'VIETNAM', 'Vietnam!', C('HANOI')),
   S('thailand', 'THAILAND', 'Thailand!', C('BANGKOK')), S('indonesia', 'INDONESIA', 'Indonesia!', 'MORE THAN 17,000 ISLANDS'),
   S('philippines', 'PHILIPPINES', 'The Philippines!', C('MANILA')), S('pakistan', 'PAKISTAN', 'Pakistan!', C('ISLAMABAD')),
   S('malaysia', 'MALAYSIA', 'Malaysia!', C('KUALA LUMPUR')),
   S('bangladesh', 'BANGLADESH', 'Bangladesh!', C('DHAKA')), S('nepal', 'NEPAL', 'Nepal!', 'THE ONLY NON-RECTANGULAR FLAG'),
   S('laos', 'LAOS', 'Laos!', C('VIENTIANE')), S('myanmar', 'MYANMAR', 'Myanmar!', C('NAYPYIDAW')), S('kyrgyzstan', 'KYRGYZSTAN', 'Kyrgyzstan!', C('BISHKEK')),
   S('tajikistan', 'TAJIKISTAN', 'Tajikistan!', C('DUSHANBE'))]),
 2: ('EUROPEAN FLAGS', ["Can you name all sixteen European flags?", "The last one fools everyone."], [
   S('france', 'FRANCE', 'France!', C('PARIS')), S('italy', 'ITALY', 'Italy!', C('ROME')), S('uk', 'UNITED KINGDOM', 'The United Kingdom!', C('LONDON')),
   S('spain', 'SPAIN', 'Spain!', C('MADRID')), S('switzerland', 'SWITZERLAND', 'Switzerland!', 'ONE OF ONLY 2 SQUARE FLAGS'),
   S('portugal', 'PORTUGAL', 'Portugal!', C('LISBON')), S('poland', 'POLAND', 'Poland!', C('WARSAW')), S('ireland', 'IRELAND', 'Ireland!', C('DUBLIN')),
   S('netherlands', 'NETHERLANDS', 'The Netherlands!', C('AMSTERDAM')), S('norway', 'NORWAY', 'Norway!', C('OSLO')),
   S('croatia', 'CROATIA', 'Croatia!', C('ZAGREB')), S('slovakia', 'SLOVAKIA', 'Slovakia!', C('BRATISLAVA')), S('latvia', 'LATVIA', 'Latvia!', C('RIGA')),
   S('lithuania', 'LITHUANIA', 'Lithuania!', C('VILNIUS')), S('bulgaria', 'BULGARIA', 'Bulgaria!', C('SOFIA')),
   S('northmacedonia', 'NORTH MACEDONIA', 'North Macedonia!', C('SKOPJE'))]),
 3: ('AFRICAN FLAGS', ["Can you name all sixteen African flags?", "Almost nobody gets the last one."], [
   S('southafrica', 'SOUTH AFRICA', 'South Africa!', '3 CAPITAL CITIES'), S('nigeria', 'NIGERIA', 'Nigeria!', C('ABUJA')),
   S('kenya', 'KENYA', 'Kenya!', C('NAIROBI')), S('morocco', 'MOROCCO', 'Morocco!', C('RABAT')), S('ghana', 'GHANA', 'Ghana!', C('ACCRA')),
   S('ethiopia', 'ETHIOPIA', 'Ethiopia!', C('ADDIS ABABA')), S('algeria', 'ALGERIA', 'Algeria!', 'THE BIGGEST COUNTRY IN AFRICA'),
   S('senegal', 'SENEGAL', 'Senegal!', C('DAKAR')), S('cameroon', 'CAMEROON', 'Cameroon!', C('YAOUNDE')),
   S('ivorycoast', 'IVORY COAST', 'Ivory Coast!', C('YAMOUSSOUKRO')),
   S('namibia', 'NAMIBIA', 'Namibia!', C('WINDHOEK')), S('burkina', 'BURKINA FASO', 'Burkina Faso!', C('OUAGADOUGOU')),
   S('benin', 'BENIN', 'Benin!', C('PORTO-NOVO')), S('malawi', 'MALAWI', 'Malawi!', C('LILONGWE')), S('togo', 'TOGO', 'Togo!', C('LOME')),
   S('car', 'CENTRAL AFRICAN REPUBLIC', 'The Central African Republic!', C('BANGUI'))]),
 4: ('AMERICAS FLAGS', ["Can you name all sixteen flags of the Americas?", "The last one is crazy."], [
   S('usa', 'UNITED STATES', 'The United States!', C('WASHINGTON, D.C.')), S('canada', 'CANADA', 'Canada!', C('OTTAWA')),
   S('brazil', 'BRAZIL', 'Brazil!', C('BRASILIA')), S('argentina', 'ARGENTINA', 'Argentina!', C('BUENOS AIRES')), S('cuba', 'CUBA', 'Cuba!', C('HAVANA')),
   S('chile', 'CHILE', 'Chile!', C('SANTIAGO')), S('colombia', 'COLOMBIA', 'Colombia!', C('BOGOTA')), S('peru', 'PERU', 'Peru!', C('LIMA')),
   S('uruguay', 'URUGUAY', 'Uruguay!', C('MONTEVIDEO')), S('venezuela', 'VENEZUELA', 'Venezuela!', C('CARACAS')),
   S('honduras', 'HONDURAS', 'Honduras!', C('TEGUCIGALPA')), S('costarica', 'COSTA RICA', 'Costa Rica!', C('SAN JOSE')),
   S('panama', 'PANAMA', 'Panama!', C('PANAMA CITY')), S('bolivia', 'BOLIVIA', 'Bolivia!', C('SUCRE')), S('guyana', 'GUYANA', 'Guyana!', C('GEORGETOWN')),
   S('stvincent', 'ST VINCENT AND THE GRENADINES', 'Saint Vincent and the Grenadines!', C('KINGSTOWN'))]),
 5: ('BLUE FLAGS', ["Every flag here is blue.", "Almost nobody gets the last one."], [
   S('australia', 'AUSTRALIA', 'Australia!', C('CANBERRA')), S('newzealand', 'NEW ZEALAND', 'New Zealand!', C('WELLINGTON')),
   S('greece', 'GREECE', 'Greece!', C('ATHENS')), S('sweden', 'SWEDEN', 'Sweden!', C('STOCKHOLM')), S('ukraine', 'UKRAINE', 'Ukraine!', C('KYIV')),
   S('somalia', 'SOMALIA', 'Somalia!', C('MOGADISHU')), S('bosnia', 'BOSNIA AND HERZEGOVINA', 'Bosnia and Herzegovina!', C('SARAJEVO')),
   S('iceland', 'ICELAND', 'Iceland!', C('REYKJAVIK')), S('botswana', 'BOTSWANA', 'Botswana!', C('GABORONE')), S('rwanda', 'RWANDA', 'Rwanda!', C('KIGALI')),
   S('palau', 'PALAU', 'Palau!', C('NGERULMUD')), S('micronesia', 'MICRONESIA', 'Micronesia!', C('PALIKIR')),
   S('nauru', 'NAURU', 'Nauru!', '3RD-SMALLEST COUNTRY ON EARTH'), S('saintlucia', 'SAINT LUCIA', 'Saint Lucia!', C('CASTRIES')),
   S('capeverde', 'CAPE VERDE', 'Cape Verde!', C('PRAIA')),
   S('marshall', 'MARSHALL ISLANDS', 'The Marshall Islands!', C('MAJURO'))]),
 6: ('FLAGS WITH BLACK', ["Every flag here has black in it.", "The last one fools everyone."], [
   S('germany', 'GERMANY', 'Germany!', C('BERLIN')), S('belgium', 'BELGIUM', 'Belgium!', C('BRUSSELS')), S('jamaica', 'JAMAICA', 'Jamaica!', C('KINGSTON')),
   S('uae', 'UNITED ARAB EMIRATES', 'The United Arab Emirates!', C('ABU DHABI')), S('trinidad', 'TRINIDAD AND TOBAGO', 'Trinidad and Tobago!', C('PORT OF SPAIN')),
   S('kuwait', 'KUWAIT', 'Kuwait!', C('KUWAIT CITY')), S('jordan', 'JORDAN', 'Jordan!', C('AMMAN')), S('tanzania', 'TANZANIA', 'Tanzania!', C('DODOMA')),
   S('sudan', 'SUDAN', 'Sudan!', C('KHARTOUM')), S('estonia', 'ESTONIA', 'Estonia!', C('TALLINN')),
   S('yemen', 'YEMEN', 'Yemen!', C("SANA'A")), S('libya', 'LIBYA', 'Libya!', C('TRIPOLI')), S('bahamas', 'THE BAHAMAS', 'The Bahamas!', C('NASSAU')),
   S('timor', 'TIMOR-LESTE', 'Timor Leste!', C('DILI')), S('guineabissau', 'GUINEA-BISSAU', 'Guinea-Bissau!', C('BISSAU')),
   S('southsudan', 'SOUTH SUDAN', 'South Sudan!', 'THE NEWEST COUNTRY ON EARTH')]),
 7: ('TINY COUNTRIES', ["These are the flags of the tiniest countries.", "Almost nobody gets the last one."], [
   S('monaco', 'MONACO', 'Monaco!', '2ND-SMALLEST COUNTRY ON EARTH'), S('singapore', 'SINGAPORE', 'Singapore!', 'A CITY-COUNTRY'),
   S('malta', 'MALTA', 'Malta!', C('VALLETTA')), S('maldives', 'MALDIVES', 'The Maldives!', 'THE LOWEST COUNTRY ON EARTH'),
   S('luxembourg', 'LUXEMBOURG', 'Luxembourg!', C('LUXEMBOURG')),
   S('liechtenstein', 'LIECHTENSTEIN', 'Liechtenstein!', C('VADUZ')), S('bahrain', 'BAHRAIN', 'Bahrain!', C('MANAMA')),
   S('barbados', 'BARBADOS', 'Barbados!', C('BRIDGETOWN')), S('seychelles', 'SEYCHELLES', 'Seychelles!', C('VICTORIA')),
   S('mauritius', 'MAURITIUS', 'Mauritius!', C('PORT LOUIS')),
   S('samoa', 'SAMOA', 'Samoa!', C('APIA')), S('tonga', 'TONGA', 'Tonga!', C("NUKU'ALOFA")), S('antigua', 'ANTIGUA AND BARBUDA', 'Antigua and Barbuda!', C("ST. JOHN'S")),
   S('stkitts', 'SAINT KITTS AND NEVIS', 'Saint Kitts and Nevis!', 'SMALLEST COUNTRY IN THE AMERICAS'), S('comoros', 'COMOROS', 'Comoros!', C('MORONI')),
   S('saotome', 'SAO TOME AND PRINCIPE', 'Sao Tome and Principe!', C('SAO TOME'))]),
}
ASK = ["What country is this?", "This one?", "Easy, right?", "And this one?", "Last easy one!", "Medium now. This one?",
       "Any idea?", "Know this one?", "Still with me?", "What about this?", "Hard mode. This one?", "Look closely!",
       "Any guesses?", "Getting tough!", "One more hard one!", "Last one. Almost nobody gets this!"]
NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
PART = int(sys.argv[1]); THEME, HOOK, Q = SETS[PART]; assert len(Q) == 16 and len({q[0] for q in Q}) == 16
OUT = f'films/quiz6/p{PART}/'; os.makedirs(OUT + 'audio', exist_ok=True)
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
# the effects: page flips, stamp thuds, typewriter keys, a ding, a pop (no music)
rng = np.random.default_rng(600 + PART); fx = np.zeros_like(v); tt = lambda d: np.arange(int(d * SR)) / SR
def put(x, ts, db): i = int(ts * SR); n = min(len(x), len(fx) - i); fx[i:i + n] += x[:n] * 10 ** (db / 20)
def band(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
def flip(d=0.34):                                   # a page turning: a papery swish with a flutter, rising then falling
    x = band(rng.standard_normal(int(d * SR)), 700, 6000); u = tt(d) / d
    env = np.sin(np.pi * u) ** 1.2 * (0.75 + 0.25 * np.sin(2 * np.pi * 34 * tt(d))); snap = np.exp(-np.abs(u - 0.82) * 60) * 1.4
    return (x * (env + snap) * 0.7).astype(np.float32)
def thud(f0=120, f1=55, dur=0.22):                  # a rubber stamp landing: a low knock and a paper slap
    x = np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * tt(dur) / dur) / SR) * np.exp(-tt(dur) * 20)
    sl = band(rng.standard_normal(int(0.04 * SR)), 300, 2500) * np.exp(-tt(0.04) * 110); x[:len(sl)] += 0.9 * sl
    return (x * 0.9).astype(np.float32)
def key():                                          # one typewriter key
    d = 0.016; x = band(rng.standard_normal(int(d * SR)), 1800, 7500) * np.exp(-tt(d) * 320)
    x += 0.35 * np.sin(2 * np.pi * rng.uniform(900, 1300) * tt(d)) * np.exp(-tt(d) * 300); return x.astype(np.float32)
def tick():
    x = np.sin(2 * np.pi * 1760 * tt(0.08)) * np.exp(-tt(0.08) * 55); return (0.5 * x).astype(np.float32)
def ding():
    x = sum(a * np.sin(2 * np.pi * f * tt(0.7)) * np.exp(-tt(0.7) * dk) for f, a, dk in [(1318.5, 1, 6), (1975.5, 0.55, 8), (2637, 0.25, 11)])
    return (x / 1.6).astype(np.float32)
boom = lambda: (np.sin(2 * np.pi * np.cumsum(90 - 50 * tt(0.5)) / SR) * np.exp(-tt(0.5) * 7)).astype(np.float32)
pop = lambda: (np.sin(2 * np.pi * np.cumsum(1500 - 900 * tt(0.05) / 0.05) / SR) * np.exp(-tt(0.05) * 70)).astype(np.float32)
h = T['hook']; fl = d1 / 4
put(thud(90, 45, 0.3), 0.3, -16); put(flip(0.42), 0.3, -17)                 # the cover opens
for j in range(1, 4): put(flip(0.26), 0.15 + j * fl - 0.05, -20)            # pages riffle past
put(flip(), t2 - 0.12, -19); put(boom(), t2, -14); put(thud(), t2 + 0.33, -12)   # the mystery page, FLAG #16 stamped
put(pop(), h['badge'], -17); put(pop(), h['cta'][0], -15)
for b in T['banners']: put(thud(100, 40, 0.3), b['t'] + 0.08, -10); put(boom(), b['t'] + 0.08, -15)
for q in T['qs']:
    put(flip(), q['t0'], -19)
    for j in range(3): put(thud(190, 120, 0.12), q['c0'] + j * q['step'] + 0.07, -17); put(tick(), q['c0'] + j * q['step'] + 0.07, -22)
    put(thud(), q['rev'] + 0.08, -11); put(ding(), q['rev'] + 0.1, -20)
    s = q['rev'] + TYPE0
    for ch in q['fact']:
        if ch != ' ': put(key(), s + rng.uniform(0, 0.006), -25)
        s += TYPED
put(flip(0.4), T['outro'], -18); put(thud(), T['outro'] + 0.58, -12); put(ding(), T['outro'] + 0.6, -18)
w = int(0.05 * SR); e = np.sqrt(np.convolve(v ** 2, np.ones(w) / w, 'same')); act = np.convolve((e > 0.01).astype(np.float32), np.hanning(int(0.3 * SR)) / (0.1 * SR), 'same').clip(0, 1)
fx *= 1 - 0.6 * act; out = v + fx; out /= max(1.0, np.abs(out).max() / 0.95)
sf.write(OUT + 'audio/voice_sfx.wav', out, SR, subtype='PCM_16')
open(OUT + 'lines.js', 'w').write('/* generated by films/quiz6/prep.py */\nwindow.QZ = ' + json.dumps(T) + ';\n')
vr = 20 * np.log10(np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))); fr = 20 * np.log10(np.sqrt(np.mean(fx[np.abs(v) > 1e-3] ** 2)) + 1e-9)
print('part %d: %.2f s  voice %.1f dB, effects under the voice %.1f dB, margin %+.1f' % (PART, DUR, vr, fr, vr - fr))
