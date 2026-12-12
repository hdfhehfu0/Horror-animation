"""Guess the flag, PIXEL style: each flag starts as big blocks and sharpens in six steps while four answers wait
(A-D); the right one lights green. 15 flags a part: 5 easy (the first 3 everyone knows), 5 medium, 4 hard, 1 legend.
Narration: Kokoro (free, local), the same voice as the globe parts. No music: whooshes, chirps, dings, booms only.
Writes films/quiz4/p{N}/lines.js (window.QZ) and films/quiz4/p{N}/audio/voice_sfx.wav.
usage: python3 films/quiz4/prep.py N      (N = 1..7)"""
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = '/home/user/kokoro/'; VOICE, SPEED = 'am_michael', 1.15

def C(x): return 'CAPITAL: ' + x
# (flag, answer, three wrong answers, what the narrator says, fact)
SETS = {
 1: ('WORLD FLAGS', ["Can you guess these pixel flags?", "Most people can't get all fifteen."], [
   ('japan', 'JAPAN', ['SOUTH KOREA', 'BANGLADESH', 'PALAU'], 'Japan!', C('TOKYO')),
   ('canada', 'CANADA', ['PERU', 'DENMARK', 'SWITZERLAND'], 'Canada!', C('OTTAWA')),
   ('switzerland', 'SWITZERLAND', ['DENMARK', 'AUSTRIA', 'TONGA'], 'Switzerland!', C('BERN')),
   ('portugal', 'PORTUGAL', ['SPAIN', 'BRAZIL', 'MOROCCO'], 'Portugal!', C('LISBON')),
   ('jamaica', 'JAMAICA', ['SOUTH AFRICA', 'TANZANIA', 'GUYANA'], 'Jamaica!', C('KINGSTON')),
   ('finland', 'FINLAND', ['SWEDEN', 'ICELAND', 'ESTONIA'], 'Finland!', C('HELSINKI')),
   ('madagascar', 'MADAGASCAR', ['BENIN', 'OMAN', 'MALTA'], 'Madagascar!', C('ANTANANARIVO')),
   ('uae', 'UAE', ['KUWAIT', 'JORDAN', 'SUDAN'], 'The United Arab Emirates!', C('ABU DHABI')),
   ('cyprus', 'CYPRUS', ['KOSOVO', 'MALTA', 'GREECE'], 'Cyprus!', 'ITS MAP IS ON THE FLAG'),
   ('mauritius', 'MAURITIUS', ['SEYCHELLES', 'GABON', 'MALDIVES'], 'Mauritius!', C('PORT LOUIS')),
   ('micronesia', 'MICRONESIA', ['SOMALIA', 'MARSHALL ISLANDS', 'TUVALU'], 'Micronesia!', C('PALIKIR')),
   ('samoa', 'SAMOA', ['TAIWAN', 'TONGA', 'MYANMAR'], 'Samoa!', C('APIA')),
   ('capeverde', 'CAPE VERDE', ['SOLOMON ISLANDS', 'PALAU', 'NAURU'], 'Cape Verde!', C('PRAIA')),
   ('tonga', 'TONGA', ['SWITZERLAND', 'GEORGIA', 'DENMARK'], 'Tonga!', C("NUKU'ALOFA")),
   ('bahrain', 'BAHRAIN', ['QATAR', 'KUWAIT', 'UAE'], 'Bahrain!', 'NOT QATAR: 5 POINTS, NOT 9')]),
 2: ('LOOKALIKE FLAGS', ["These flags look almost the same.", "Can you tell them apart?"], [
   ('italy', 'ITALY', ['IRELAND', 'MEXICO', 'HUNGARY'], 'Italy!', C('ROME')),
   ('france', 'FRANCE', ['NETHERLANDS', 'RUSSIA', 'ITALY'], 'France!', C('PARIS')),
   ('australia', 'AUSTRALIA', ['NEW ZEALAND', 'UNITED KINGDOM', 'FIJI'], 'Australia!', C('CANBERRA')),
   ('ireland', 'IRELAND', ['IVORY COAST', 'ITALY', 'INDIA'], 'Ireland!', 'GREEN IS NEXT TO THE POLE'),
   ('russia', 'RUSSIA', ['SLOVENIA', 'SERBIA', 'NETHERLANDS'], 'Russia!', C('MOSCOW')),
   ('newzealand', 'NEW ZEALAND', ['AUSTRALIA', 'TUVALU', 'FIJI'], 'New Zealand!', 'RED STARS, NOT WHITE'),
   ('netherlands', 'NETHERLANDS', ['LUXEMBOURG', 'FRANCE', 'CROATIA'], 'The Netherlands!', C('AMSTERDAM')),
   ('indonesia', 'INDONESIA', ['MONACO', 'POLAND', 'SINGAPORE'], 'Indonesia!', C('JAKARTA')),
   ('norway', 'NORWAY', ['ICELAND', 'DENMARK', 'FINLAND'], 'Norway!', C('OSLO')),
   ('ivorycoast', 'IVORY COAST', ['IRELAND', 'NIGER', 'INDIA'], 'Ivory Coast!', 'ORANGE IS NEXT TO THE POLE'),
   ('monaco', 'MONACO', ['INDONESIA', 'POLAND', 'MALTA'], 'Monaco!', 'SHORTER THAN INDONESIA'),
   ('luxembourg', 'LUXEMBOURG', ['NETHERLANDS', 'PARAGUAY', 'CROATIA'], 'Luxembourg!', 'LIGHTER BLUE THAN THE DUTCH'),
   ('iceland', 'ICELAND', ['NORWAY', 'FAROE ISLANDS', 'FINLAND'], 'Iceland!', C('REYKJAVIK')),
   ('romania', 'ROMANIA', ['CHAD', 'ANDORRA', 'MOLDOVA'], 'Romania!', C('BUCHAREST')),
   ('chad', 'CHAD', ['ROMANIA', 'ANDORRA', 'MOLDOVA'], 'Chad!', 'ALMOST IDENTICAL TO ROMANIA')]),
 3: ('EUROPE', ["Can you name these European flags?", "Only real Europeans get all fifteen."], [
   ('uk', 'UNITED KINGDOM', ['AUSTRALIA', 'NEW ZEALAND', 'ICELAND'], 'The United Kingdom!', C('LONDON')),
   ('germany', 'GERMANY', ['BELGIUM', 'AUSTRIA', 'SPAIN'], 'Germany!', C('BERLIN')),
   ('spain', 'SPAIN', ['PORTUGAL', 'ANDORRA', 'COLOMBIA'], 'Spain!', C('MADRID')),
   ('ukraine', 'UKRAINE', ['SWEDEN', 'POLAND', 'KAZAKHSTAN'], 'Ukraine!', C('KYIV')),
   ('poland', 'POLAND', ['MONACO', 'INDONESIA', 'AUSTRIA'], 'Poland!', C('WARSAW')),
   ('belgium', 'BELGIUM', ['GERMANY', 'ROMANIA', 'ANDORRA'], 'Belgium!', C('BRUSSELS')),
   ('denmark', 'DENMARK', ['SWITZERLAND', 'NORWAY', 'ENGLAND'], 'Denmark!', 'THE OLDEST FLAG IN USE'),
   ('austria', 'AUSTRIA', ['LATVIA', 'PERU', 'LEBANON'], 'Austria!', C('VIENNA')),
   ('croatia', 'CROATIA', ['SERBIA', 'SLOVAKIA', 'SLOVENIA'], 'Croatia!', C('ZAGREB')),
   ('czechia', 'CZECHIA', ['SLOVAKIA', 'PHILIPPINES', 'POLAND'], 'Czechia!', C('PRAGUE')),
   ('hungary', 'HUNGARY', ['ITALY', 'BULGARIA', 'IRAN'], 'Hungary!', C('BUDAPEST')),
   ('bulgaria', 'BULGARIA', ['HUNGARY', 'LITHUANIA', 'BELARUS'], 'Bulgaria!', C('SOFIA')),
   ('latvia', 'LATVIA', ['AUSTRIA', 'LEBANON', 'PERU'], 'Latvia!', C('RIGA')),
   ('estonia', 'ESTONIA', ['FINLAND', 'LITHUANIA', 'BOTSWANA'], 'Estonia!', C('TALLINN')),
   ('slovakia', 'SLOVAKIA', ['SLOVENIA', 'RUSSIA', 'SERBIA'], 'Slovakia!', 'NOT SLOVENIA!')]),
 4: ('THE AMERICAS', ["Can you name these flags of the Americas?", "Most people get stuck at ten."], [
   ('usa', 'UNITED STATES', ['LIBERIA', 'MALAYSIA', 'PUERTO RICO'], 'The United States!', '50 STARS, 50 STATES'),
   ('brazil', 'BRAZIL', ['PORTUGAL', 'ARGENTINA', 'MEXICO'], 'Brazil!', C('BRASILIA')),
   ('argentina', 'ARGENTINA', ['URUGUAY', 'GUATEMALA', 'NICARAGUA'], 'Argentina!', C('BUENOS AIRES')),
   ('chile', 'CHILE', ['CUBA', 'PUERTO RICO', 'PANAMA'], 'Chile!', C('SANTIAGO')),
   ('colombia', 'COLOMBIA', ['ECUADOR', 'VENEZUELA', 'BOLIVIA'], 'Colombia!', C('BOGOTA')),
   ('cuba', 'CUBA', ['PUERTO RICO', 'CHILE', 'PHILIPPINES'], 'Cuba!', C('HAVANA')),
   ('peru', 'PERU', ['CANADA', 'AUSTRIA', 'LATVIA'], 'Peru!', C('LIMA')),
   ('uruguay', 'URUGUAY', ['ARGENTINA', 'GREECE', 'HONDURAS'], 'Uruguay!', C('MONTEVIDEO')),
   ('venezuela', 'VENEZUELA', ['COLOMBIA', 'ECUADOR', 'BOLIVIA'], 'Venezuela!', C('CARACAS')),
   ('panama', 'PANAMA', ['COSTA RICA', 'CHILE', 'DOMINICAN REP.'], 'Panama!', C('PANAMA CITY')),
   ('costarica', 'COSTA RICA', ['THAILAND', 'PANAMA', 'HAITI'], 'Costa Rica!', C('SAN JOSE')),
   ('bahamas', 'THE BAHAMAS', ['JAMAICA', 'BARBADOS', 'BELIZE'], 'The Bahamas!', C('NASSAU')),
   ('trinidad', 'TRINIDAD & TOBAGO', ['SAINT KITTS', 'ANTIGUA', 'GRENADA'], 'Trinidad and Tobago!', C('PORT OF SPAIN')),
   ('honduras', 'HONDURAS', ['NICARAGUA', 'EL SALVADOR', 'GUATEMALA'], 'Honduras!', C('TEGUCIGALPA')),
   ('guyana', 'GUYANA', ['JAMAICA', 'SURINAME', 'BELIZE'], 'Guyana!', 'THE GOLDEN ARROWHEAD')]),
 5: ('ASIA', ["Asian flags, but they're pixelated.", "Can you get all fifteen?"], [
   ('china', 'CHINA', ['VIETNAM', 'TAIWAN', 'HONG KONG'], 'China!', C('BEIJING')),
   ('india', 'INDIA', ['NIGER', 'IRELAND', 'IVORY COAST'], 'India!', C('NEW DELHI')),
   ('southkorea', 'SOUTH KOREA', ['JAPAN', 'TAIWAN', 'NORTH KOREA'], 'South Korea!', C('SEOUL')),
   ('thailand', 'THAILAND', ['COSTA RICA', 'CAMBODIA', 'LAOS'], 'Thailand!', C('BANGKOK')),
   ('vietnam', 'VIETNAM', ['CHINA', 'MOROCCO', 'TURKEY'], 'Vietnam!', C('HANOI')),
   ('pakistan', 'PAKISTAN', ['ALGERIA', 'TURKEY', 'MALDIVES'], 'Pakistan!', C('ISLAMABAD')),
   ('philippines', 'PHILIPPINES', ['CZECHIA', 'CUBA', 'PUERTO RICO'], 'The Philippines!', C('MANILA')),
   ('malaysia', 'MALAYSIA', ['UNITED STATES', 'LIBERIA', 'SINGAPORE'], 'Malaysia!', C('KUALA LUMPUR')),
   ('singapore', 'SINGAPORE', ['INDONESIA', 'MONACO', 'POLAND'], 'Singapore!', 'A CITY AND A COUNTRY'),
   ('bangladesh', 'BANGLADESH', ['JAPAN', 'PALAU', 'LAOS'], 'Bangladesh!', C('DHAKA')),
   ('myanmar', 'MYANMAR', ['GHANA', 'LITHUANIA', 'BOLIVIA'], 'Myanmar!', C('NAYPYIDAW')),
   ('laos', 'LAOS', ['CAMBODIA', 'THAILAND', 'PALAU'], 'Laos!', C('VIENTIANE')),
   ('uzbekistan', 'UZBEKISTAN', ['TAJIKISTAN', 'TURKMENISTAN', 'AZERBAIJAN'], 'Uzbekistan!', C('TASHKENT')),
   ('tajikistan', 'TAJIKISTAN', ['UZBEKISTAN', 'KYRGYZSTAN', 'HUNGARY'], 'Tajikistan!', C('DUSHANBE')),
   ('nepal', 'NEPAL', ['BHUTAN', 'SRI LANKA', 'TIBET'], 'Nepal!', 'THE ONLY NON-SQUARE FLAG')]),
 6: ('AFRICA', ["Can you name these African flags?", "The last one fools everyone."], [
   ('southafrica', 'SOUTH AFRICA', ['ZIMBABWE', 'NAMIBIA', 'MOZAMBIQUE'], 'South Africa!', '3 CAPITAL CITIES'),
   ('nigeria', 'NIGERIA', ['NIGER', 'ZAMBIA', 'ITALY'], 'Nigeria!', C('ABUJA')),
   ('morocco', 'MOROCCO', ['VIETNAM', 'TUNISIA', 'TURKEY'], 'Morocco!', C('RABAT')),
   ('kenya', 'KENYA', ['UGANDA', 'MALAWI', 'SOUTH SUDAN'], 'Kenya!', C('NAIROBI')),
   ('ghana', 'GHANA', ['BOLIVIA', 'CAMEROON', 'ETHIOPIA'], 'Ghana!', C('ACCRA')),
   ('ethiopia', 'ETHIOPIA', ['BOLIVIA', 'GHANA', 'LITHUANIA'], 'Ethiopia!', C('ADDIS ABABA')),
   ('senegal', 'SENEGAL', ['MALI', 'GUINEA', 'CAMEROON'], 'Senegal!', C('DAKAR')),
   ('cameroon', 'CAMEROON', ['SENEGAL', 'MALI', 'GUINEA'], 'Cameroon!', C('YAOUNDE')),
   ('algeria', 'ALGERIA', ['PAKISTAN', 'MAURITANIA', 'LIBYA'], 'Algeria!', C('ALGIERS')),
   ('tanzania', 'TANZANIA', ['CONGO', 'NAMIBIA', 'SOUTH SUDAN'], 'Tanzania!', C('DODOMA')),
   ('botswana', 'BOTSWANA', ['GAMBIA', 'SIERRA LEONE', 'ARGENTINA'], 'Botswana!', C('GABORONE')),
   ('gambia', 'GAMBIA', ['BOTSWANA', 'SIERRA LEONE', 'GABON'], 'The Gambia!', C('BANJUL')),
   ('sierraleone', 'SIERRA LEONE', ['GABON', 'GAMBIA', 'LITHUANIA'], 'Sierra Leone!', C('FREETOWN')),
   ('benin', 'BENIN', ['GUINEA-BISSAU', 'BURKINA FASO', 'SENEGAL'], 'Benin!', C('PORTO-NOVO')),
   ('niger', 'NIGER', ['INDIA', 'IVORY COAST', 'IRELAND'], 'Niger!', 'NOT INDIA!')]),
 7: ('HARD MODE', ["Hard mode. Fifteen pixel flags.", "Only legends get them all."], [
   ('turkey', 'TURKEY', ['TUNISIA', 'PAKISTAN', 'MOROCCO'], 'Turkey!', C('ANKARA')),
   ('greece', 'GREECE', ['URUGUAY', 'ISRAEL', 'FINLAND'], 'Greece!', C('ATHENS')),
   ('sweden', 'SWEDEN', ['NORWAY', 'FINLAND', 'DENMARK'], 'Sweden!', C('STOCKHOLM')),
   ('bolivia', 'BOLIVIA', ['GHANA', 'LITHUANIA', 'ETHIOPIA'], 'Bolivia!', C('SUCRE')),
   ('qatar', 'QATAR', ['BAHRAIN', 'LATVIA', 'MALTA'], 'Qatar!', C('DOHA')),
   ('yemen', 'YEMEN', ['EGYPT', 'SYRIA', 'IRAQ'], 'Yemen!', C("SANA'A")),
   ('sudan', 'SUDAN', ['JORDAN', 'PALESTINE', 'UAE'], 'Sudan!', C('KHARTOUM')),
   ('kuwait', 'KUWAIT', ['UAE', 'JORDAN', 'PALESTINE'], 'Kuwait!', C('KUWAIT CITY')),
   ('armenia', 'ARMENIA', ['ROMANIA', 'COLOMBIA', 'BOLIVIA'], 'Armenia!', C('YEREVAN')),
   ('gabon', 'GABON', ['SIERRA LEONE', 'GAMBIA', 'RWANDA'], 'Gabon!', C('LIBREVILLE')),
   ('guineabissau', 'GUINEA-BISSAU', ['GHANA', 'SENEGAL', 'BURKINA FASO'], 'Guinea-Bissau!', C('BISSAU')),
   ('burkina', 'BURKINA FASO', ['GHANA', 'GUINEA-BISSAU', 'ETHIOPIA'], 'Burkina Faso!', C('OUAGADOUGOU')),
   ('congo', 'CONGO', ['TANZANIA', 'ZAMBIA', 'DR CONGO'], 'The Republic of the Congo!', C('BRAZZAVILLE')),
   ('marshall', 'MARSHALL ISLANDS', ['KIRIBATI', 'NAURU', 'MICRONESIA'], 'The Marshall Islands!', C('MAJURO')),
   ('saintlucia', 'SAINT LUCIA', ['DOMINICA', 'GRENADA', 'ST. VINCENT'], 'Saint Lucia!', C('CASTRIES'))]),
}
ASK = ["What flag is this?", "And this one?", "Easy, right?", "This one?", "What about this?", "Now it gets harder!",
       "Any idea?", "Know this one?", "Still with me?", "Getting tricky!", "Hard mode!", "This one?", "Look closely!",
       "Almost there!", "Final one. Only legends get this!"]
NS = 6                                           # the flag sharpens in six steps
PART = int(sys.argv[1]); THEME, HOOK, Q = SETS[PART]; assert len(Q) == 15
OUT = f'films/quiz4/p{PART}/'; os.makedirs(OUT + 'audio', exist_ok=True)
SR = 24000; k = Kokoro(K + 'kokoro-v1.0.onnx', K + 'voices-v1.0.bin')
def say(text):
    s, _ = k.create(text, voice=VOICE, speed=SPEED, lang='en-us'); a = np.abs(s) > 0.01; i0, i1 = np.argmax(a), len(s) - np.argmax(a[::-1]); return s[max(0, i0 - 240):i1 + 480]
clips, caps = [], []
def place(t, text, shown=None):
    """Put a line at t; returns its length and the time of each of its words (timed by their length)."""
    c = say(text); clips.append((t, c)); d = len(c) / SR
    ws = (shown or text).upper().split(); wt = [len(w) + 2 for w in ws]; tot = sum(wt); acc = 0; out = []
    for i, w in enumerate(ws): out.append([round(t + d * 0.9 * acc / tot, 3), w]); acc += wt[i]
    caps.append([round(t, 3), shown or text]); caps.append([round(t + d + 0.3, 3), ''])
    return d, out
rng = np.random.default_rng(100 + PART)
T = {'part': PART, 'theme': THEME, 'qs': [], 'banners': []}
d1, w1 = place(0.15, HOOK[0], HOOK[0].replace('fifteen', '15')); t2 = 0.15 + d1 + 0.12
d2, w2 = place(t2, HOOK[1], HOOK[1].replace('fifteen', '15'))
T['hook'] = {'l1': [0.15, round(d1, 3), w1], 'l2': [round(t2, 3), round(d2, 3), w2], 'flags': [Q[i][0] for i in (6, 11, 8, 13)], 'end': round(t2 + d2 + 0.3, 3)}
t = T['hook']['end']
for n, (flag, name, wrong, tts, fact) in enumerate(Q):
    lvl = 0 if n < 5 else 1 if n < 10 else 2 if n < 14 else 3
    if n in (5, 10, 14): T['banners'].append({'t': round(t, 3), 'lvl': lvl}); t += 0.7
    opts = [name] + list(wrong); order = rng.permutation(4); opts = [opts[j] for j in order]; ok = int(np.where(order == 0)[0][0])
    q = {'flag': flag, 'name': name, 'fact': fact, 'opts': opts, 'ok': ok, 'lvl': lvl, 'ask': ASK[n].upper(), 't0': round(t, 3)}
    dq, _ = place(t + 0.1, ASK[n]); q['c0'] = round(t + 0.3, 3); q['rev'] = round(max(q['c0'] + NS * 0.42, t + 0.1 + dq + 0.5), 3)
    da, _ = place(q['rev'] + 0.05, tts); q['t1'] = round(q['rev'] + max(1.25, da + 0.5), 3)
    T['qs'].append(q); t = q['t1']
t0 = t + 0.1; d, w3 = place(t0 + 0.15, "How many did you get? Comment your score!")
T['outro'] = round(t0, 3); DUR = round(t0 + 0.15 + d + 2.4, 3); T['dur'] = DUR; T['caps'] = caps
# the voice track
N = int(DUR * SR) + SR; v = np.zeros(N, np.float32)
for ts, c in clips: i = int(ts * SR); v[i:i + len(c)] += c
v = v[:int(DUR * SR)]
# the effects
fx = np.zeros_like(v); tt = lambda d: np.arange(int(d * SR)) / SR
def put(x, ts, db): i = int(ts * SR); n = min(len(x), len(fx) - i); fx[i:i + n] += x[:n] * 10 ** (db / 20)
def band(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
def chirp(j):                                    # a short digital sweep for each sharpening step, a little higher each time
    d = 0.06; f = (700 + 140 * j) * (1 + 0.6 * tt(d) / d); ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.25 * np.sign(np.sin(ph))) * np.exp(-tt(d) * 40); return (x * 0.6).astype(np.float32)
def ding():
    x = sum(a * np.sin(2 * np.pi * f * tt(0.7)) * np.exp(-tt(0.7) * dk) for f, a, dk in [(1318.5, 1, 6), (1975.5, 0.55, 8), (2637, 0.25, 11)])
    return (x / 1.6).astype(np.float32)
def sparkle(d=0.45):
    out = np.zeros(int(d * SR), np.float32)
    for j in range(9):
        f = 2400 + j * 260 + rng.uniform(-80, 80); s = int(j / 9 * (d - 0.08) * SR); b = np.sin(2 * np.pi * f * tt(0.08)) * np.exp(-tt(0.08) * 45)
        out[s:s + len(b)] += b * (0.5 + 0.5 * j / 9)
    return out * 0.6
boom = lambda: (np.sin(2 * np.pi * np.cumsum(90 - 50 * tt(0.5)) / SR) * np.exp(-tt(0.5) * 7)).astype(np.float32)
pop = lambda: (np.sin(2 * np.pi * np.cumsum(1500 - 900 * tt(0.05) / 0.05) / SR) * np.exp(-tt(0.05) * 70)).astype(np.float32)
def whoosh(d=0.35):
    x = rng.standard_normal(int(d * SR)); out = np.zeros_like(x); seg = int(0.03 * SR)
    for i in range(0, len(x), seg): f = 400 + 3000 * i / len(x); out[i:i + seg] = band(x[i:i + seg * 2], f * 0.6, f * 1.6)[:len(out[i:i + seg])]
    return (out * np.sin(np.pi * tt(d) / d) ** 1.5).astype(np.float32)
h = T['hook']; fl = d1 / 4
for j in range(4): put(whoosh(0.25), 0.15 + j * fl - 0.05, -21)
for j in range(15): put(pop(), h['l2'][0] + j * h['l2'][1] * 0.8 / 15, -22)
for b in T['banners']: put(boom(), b['t'], -12); put(whoosh(0.45), b['t'] - 0.05, -20)
for q in T['qs']:
    put(whoosh(), q['t0'] - 0.05, -22); st = (q['rev'] - q['c0']) / NS
    for j in range(NS): put(chirp(j), q['c0'] + j * st, -20 + j * 1.2)
    put(ding(), q['rev'], -13); put(sparkle(), q['rev'] + 0.08, -20)
put(whoosh(0.5), T['outro'] - 0.1, -19); put(ding(), T['outro'] + 0.05, -15)
w = int(0.05 * SR); e = np.sqrt(np.convolve(v ** 2, np.ones(w) / w, 'same')); act = np.convolve((e > 0.01).astype(np.float32), np.hanning(int(0.3 * SR)) / (0.1 * SR), 'same').clip(0, 1)
fx *= 1 - 0.6 * act; out = v + fx; out /= max(1.0, np.abs(out).max() / 0.95)
sf.write(OUT + 'audio/voice_sfx.wav', out, SR, subtype='PCM_16')
open(OUT + 'lines.js', 'w').write('/* generated by films/quiz4/prep.py */\nwindow.QZ = ' + json.dumps(T) + ';\n')
vr = 20 * np.log10(np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))); fr = 20 * np.log10(np.sqrt(np.mean(fx[np.abs(v) > 1e-3] ** 2)) + 1e-9)
print('part %d: %.2f s  voice %.1f dB, effects under the voice %.1f dB, margin %+.1f' % (PART, DUR, vr, fr, vr - fr))
