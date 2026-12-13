"""Guess the flag, globe style (16 flags, a scoreboard, one word on screen at a time): the narration (Kokoro, free and
local), the timeline and the sound, in one pass. No music: whooshes, ticks, dings and sparkles only.
Writes films/quiz3/p{N}/lines.js (window.QZ) and films/quiz3/p{N}/audio/voice_sfx.wav.
usage: python3 films/quiz3/prep.py N      (N = 1..7)"""
import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = '/home/user/kokoro/'; VOICE, SPEED = 'am_michael', 1.15

# (flag, name on screen, name in the list, what the narrator says, fact). 5 easy (the first 3 everyone knows),
# 5 medium, 5 hard, 1 extreme.
def C(x): return 'CAPITAL: ' + x
SETS = {
 1: ('EUROPEAN FLAGS ONLY', ["Can you get all sixteen European flags?", "Most of you are cooked."], [
   ('uk', 'UNITED KINGDOM', 'UK', 'The United Kingdom!', C('LONDON')), ('france', 'FRANCE', 'FRANCE', 'France!', C('PARIS')),
   ('germany', 'GERMANY', 'GERMANY', 'Germany!', C('BERLIN')), ('spain', 'SPAIN', 'SPAIN', 'Spain!', C('MADRID')),
   ('switzerland', 'SWITZERLAND', 'SWITZERLAND', 'Switzerland!', C('BERN')), ('portugal', 'PORTUGAL', 'PORTUGAL', 'Portugal!', C('LISBON')),
   ('sweden', 'SWEDEN', 'SWEDEN', 'Sweden!', C('STOCKHOLM')), ('greece', 'GREECE', 'GREECE', 'Greece!', C('ATHENS')),
   ('poland', 'POLAND', 'POLAND', 'Poland!', C('WARSAW')), ('czechia', 'CZECHIA', 'CZECHIA', 'Czechia!', C('PRAGUE')),
   ('norway', 'NORWAY', 'NORWAY', 'Norway!', C('OSLO')), ('finland', 'FINLAND', 'FINLAND', 'Finland!', C('HELSINKI')),
   ('denmark', 'DENMARK', 'DENMARK', 'Denmark!', C('COPENHAGEN')), ('croatia', 'CROATIA', 'CROATIA', 'Croatia!', C('ZAGREB')),
   ('bosnia', 'BOSNIA AND HERZEGOVINA', 'BOSNIA', 'Bosnia and Herzegovina!', C('SARAJEVO')), ('liechtenstein', 'LIECHTENSTEIN', 'LIECHTENSTEIN', 'Liechtenstein!', C('VADUZ'))]),
 2: ('AMERICAS FLAGS ONLY', ["Can you name all sixteen flags of the Americas?", "Most people fail."], [
   ('usa', 'UNITED STATES', 'USA', 'The United States!', C('WASHINGTON, D.C.')), ('canada', 'CANADA', 'CANADA', 'Canada!', C('OTTAWA')),
   ('brazil', 'BRAZIL', 'BRAZIL', 'Brazil!', C('BRASILIA')), ('argentina', 'ARGENTINA', 'ARGENTINA', 'Argentina!', C('BUENOS AIRES')),
   ('chile', 'CHILE', 'CHILE', 'Chile!', C('SANTIAGO')), ('colombia', 'COLOMBIA', 'COLOMBIA', 'Colombia!', C('BOGOTA')),
   ('peru', 'PERU', 'PERU', 'Peru!', C('LIMA')), ('uruguay', 'URUGUAY', 'URUGUAY', 'Uruguay!', C('MONTEVIDEO')),
   ('panama', 'PANAMA', 'PANAMA', 'Panama!', C('PANAMA CITY')), ('venezuela', 'VENEZUELA', 'VENEZUELA', 'Venezuela!', C('CARACAS')),
   ('costarica', 'COSTA RICA', 'COSTA RICA', 'Costa Rica!', C('SAN JOSE')), ('bahamas', 'THE BAHAMAS', 'BAHAMAS', 'The Bahamas!', C('NASSAU')),
   ('trinidad', 'TRINIDAD AND TOBAGO', 'TRINIDAD', 'Trinidad and Tobago!', C('PORT OF SPAIN')), ('guyana', 'GUYANA', 'GUYANA', 'Guyana!', C('GEORGETOWN')),
   ('bolivia', 'BOLIVIA', 'BOLIVIA', 'Bolivia!', C('SUCRE')), ('saintlucia', 'SAINT LUCIA', 'SAINT LUCIA', 'Saint Lucia!', C('CASTRIES'))]),
 3: ('ASIAN FLAGS ONLY', ["Can you get all sixteen Asian flags?", "The last one is crazy."], [
   ('japan', 'JAPAN', 'JAPAN', 'Japan!', C('TOKYO')), ('china', 'CHINA', 'CHINA', 'China!', C('BEIJING')),
   ('india', 'INDIA', 'INDIA', 'India!', C('NEW DELHI')), ('southkorea', 'SOUTH KOREA', 'SOUTH KOREA', 'South Korea!', C('SEOUL')),
   ('vietnam', 'VIETNAM', 'VIETNAM', 'Vietnam!', C('HANOI')), ('thailand', 'THAILAND', 'THAILAND', 'Thailand!', C('BANGKOK')),
   ('indonesia', 'INDONESIA', 'INDONESIA', 'Indonesia!', '17,000+ ISLANDS'), ('philippines', 'PHILIPPINES', 'PHILIPPINES', 'The Philippines!', C('MANILA')),
   ('pakistan', 'PAKISTAN', 'PAKISTAN', 'Pakistan!', C('ISLAMABAD')), ('malaysia', 'MALAYSIA', 'MALAYSIA', 'Malaysia!', C('KUALA LUMPUR')),
   ('bangladesh', 'BANGLADESH', 'BANGLADESH', 'Bangladesh!', C('DHAKA')), ('singapore', 'SINGAPORE', 'SINGAPORE', 'Singapore!', 'A CITY-COUNTRY'),
   ('laos', 'LAOS', 'LAOS', 'Laos!', C('VIENTIANE')), ('myanmar', 'MYANMAR', 'MYANMAR', 'Myanmar!', C('NAYPYIDAW')),
   ('nepal', 'NEPAL', 'NEPAL', 'Nepal!', 'THE ONLY NON-SQUARE FLAG'), ('kyrgyzstan', 'KYRGYZSTAN', 'KYRGYZSTAN', 'Kyrgyzstan!', C('BISHKEK'))]),
 4: ('AFRICAN FLAGS ONLY', ["Can you name all sixteen African flags?", "Most of you are cooked."], [
   ('southafrica', 'SOUTH AFRICA', 'SOUTH AFRICA', 'South Africa!', '3 CAPITAL CITIES'), ('nigeria', 'NIGERIA', 'NIGERIA', 'Nigeria!', C('ABUJA')),
   ('morocco', 'MOROCCO', 'MOROCCO', 'Morocco!', C('RABAT')), ('kenya', 'KENYA', 'KENYA', 'Kenya!', C('NAIROBI')),
   ('ghana', 'GHANA', 'GHANA', 'Ghana!', C('ACCRA')), ('cameroon', 'CAMEROON', 'CAMEROON', 'Cameroon!', C('YAOUNDE')),
   ('senegal', 'SENEGAL', 'SENEGAL', 'Senegal!', C('DAKAR')), ('ethiopia', 'ETHIOPIA', 'ETHIOPIA', 'Ethiopia!', C('ADDIS ABABA')),
   ('tanzania', 'TANZANIA', 'TANZANIA', 'Tanzania!', C('DODOMA')), ('algeria', 'ALGERIA', 'ALGERIA', 'Algeria!', C('ALGIERS')),
   ('mali', 'MALI', 'MALI', 'Mali!', C('BAMAKO')), ('guinea', 'GUINEA', 'GUINEA', 'Guinea!', C('CONAKRY')),
   ('botswana', 'BOTSWANA', 'BOTSWANA', 'Botswana!', C('GABORONE')), ('rwanda', 'RWANDA', 'RWANDA', 'Rwanda!', C('KIGALI')),
   ('namibia', 'NAMIBIA', 'NAMIBIA', 'Namibia!', C('WINDHOEK')), ('car', 'CENTRAL AFRICAN REPUBLIC', 'C. AFRICAN REP.', 'The Central African Republic!', C('BANGUI'))]),
 5: ('EUROPEAN FLAGS ONLY', ["Europe is back, and it's harder.", "Can you get all sixteen?"], [
   ('italy', 'ITALY', 'ITALY', 'Italy!', C('ROME')), ('netherlands', 'NETHERLANDS', 'NETHERLANDS', 'The Netherlands!', C('AMSTERDAM')),
   ('ireland', 'IRELAND', 'IRELAND', 'Ireland!', C('DUBLIN')), ('belgium', 'BELGIUM', 'BELGIUM', 'Belgium!', C('BRUSSELS')),
   ('ukraine', 'UKRAINE', 'UKRAINE', 'Ukraine!', C('KYIV')), ('russia', 'RUSSIA', 'RUSSIA', 'Russia!', C('MOSCOW')),
   ('austria', 'AUSTRIA', 'AUSTRIA', 'Austria!', C('VIENNA')), ('hungary', 'HUNGARY', 'HUNGARY', 'Hungary!', C('BUDAPEST')),
   ('romania', 'ROMANIA', 'ROMANIA', 'Romania!', C('BUCHAREST')), ('iceland', 'ICELAND', 'ICELAND', 'Iceland!', C('REYKJAVIK')),
   ('lithuania', 'LITHUANIA', 'LITHUANIA', 'Lithuania!', C('VILNIUS')), ('latvia', 'LATVIA', 'LATVIA', 'Latvia!', C('RIGA')),
   ('estonia', 'ESTONIA', 'ESTONIA', 'Estonia!', C('TALLINN')), ('bulgaria', 'BULGARIA', 'BULGARIA', 'Bulgaria!', C('SOFIA')),
   ('slovakia', 'SLOVAKIA', 'SLOVAKIA', 'Slovakia!', C('BRATISLAVA')), ('northmacedonia', 'NORTH MACEDONIA', 'N. MACEDONIA', 'North Macedonia!', C('SKOPJE'))]),
 6: ('ISLAND FLAGS ONLY', ["Can you name all sixteen island flags?", "Almost nobody gets the last one."], [
   ('australia', 'AUSTRALIA', 'AUSTRALIA', 'Australia!', C('CANBERRA')), ('newzealand', 'NEW ZEALAND', 'NEW ZEALAND', 'New Zealand!', C('WELLINGTON')),
   ('jamaica', 'JAMAICA', 'JAMAICA', 'Jamaica!', C('KINGSTON')), ('madagascar', 'MADAGASCAR', 'MADAGASCAR', 'Madagascar!', C('ANTANANARIVO')),
   ('malta', 'MALTA', 'MALTA', 'Malta!', C('VALLETTA')), ('cyprus', 'CYPRUS', 'CYPRUS', 'Cyprus!', C('NICOSIA')),
   ('barbados', 'BARBADOS', 'BARBADOS', 'Barbados!', C('BRIDGETOWN')), ('mauritius', 'MAURITIUS', 'MAURITIUS', 'Mauritius!', C('PORT LOUIS')),
   ('seychelles', 'SEYCHELLES', 'SEYCHELLES', 'Seychelles!', C('VICTORIA')), ('samoa', 'SAMOA', 'SAMOA', 'Samoa!', C('APIA')),
   ('palau', 'PALAU', 'PALAU', 'Palau!', C('NGERULMUD')), ('micronesia', 'MICRONESIA', 'MICRONESIA', 'Micronesia!', C('PALIKIR')),
   ('capeverde', 'CAPE VERDE', 'CAPE VERDE', 'Cape Verde!', C('PRAIA')), ('tonga', 'TONGA', 'TONGA', 'Tonga!', C("NUKU'ALOFA")),
   ('antigua', 'ANTIGUA AND BARBUDA', 'ANTIGUA', 'Antigua and Barbuda!', C("ST. JOHN'S")), ('marshall', 'MARSHALL ISLANDS', 'MARSHALL IS.', 'The Marshall Islands!', C('MAJURO'))]),
 7: ('FLAGS WITH STARS ONLY', ["Every flag here has a star.", "Can you get all sixteen?"], [
   ('usa', 'UNITED STATES', 'USA', 'The United States!', '50 STARS, 50 STATES'), ('china', 'CHINA', 'CHINA', 'China!', '5 STARS'),
   ('turkey', 'TURKEY', 'TURKEY', 'Turkey!', C('ANKARA')), ('cuba', 'CUBA', 'CUBA', 'Cuba!', C('HAVANA')),
   ('somalia', 'SOMALIA', 'SOMALIA', 'Somalia!', C('MOGADISHU')), ('liberia', 'LIBERIA', 'LIBERIA', 'Liberia!', C('MONROVIA')),
   ('togo', 'TOGO', 'TOGO', 'Togo!', C('LOME')), ('suriname', 'SURINAME', 'SURINAME', 'Suriname!', C('PARAMARIBO')),
   ('honduras', 'HONDURAS', 'HONDURAS', 'Honduras!', C('TEGUCIGALPA')), ('djibouti', 'DJIBOUTI', 'DJIBOUTI', 'Djibouti!', C('DJIBOUTI CITY')),
   ('drcongo', 'DR CONGO', 'DR CONGO', 'The Democratic Republic of the Congo!', C('KINSHASA')), ('guineabissau', 'GUINEA-BISSAU', 'GUINEA-BISSAU', 'Guinea-Bissau!', C('BISSAU')),
   ('uzbekistan', 'UZBEKISTAN', 'UZBEKISTAN', 'Uzbekistan!', C('TASHKENT')), ('tajikistan', 'TAJIKISTAN', 'TAJIKISTAN', 'Tajikistan!', C('DUSHANBE')),
   ('comoros', 'COMOROS', 'COMOROS', 'Comoros!', C('MORONI')), ('saotome', 'SAO TOME AND PRINCIPE', 'SAO TOME', 'Sao Tome and Principe!', C('SAO TOME'))]),
}
ASK = ["What country is this?", "This one?", "Easy, right?", "And this one?", "What about this?", "Getting harder!", "Any idea?",
       "Now this one?", "Going strong?", "Know this one?", "Ready for the hard part?", "This one?", "Still with me?",
       "What about this?", "Last hard one!", "Only experts get this one."]
PART = int(sys.argv[1]); THEME, HOOK, Q = SETS[PART]; assert len(Q) == 16
OUT = f'films/quiz3/p{PART}/'; os.makedirs(OUT + 'audio', exist_ok=True)
SR = 24000; k = Kokoro(K + 'kokoro-v1.0.onnx', K + 'voices-v1.0.bin')
WHITE, CYAN = '#ffffff', '#7fe3ff'
def say(text):
    s, _ = k.create(text, voice=VOICE, speed=SPEED, lang='en-us'); a = np.abs(s) > 0.01; i0, i1 = np.argmax(a), len(s) - np.argmax(a[::-1]); return s[max(0, i0 - 240):i1 + 480]
clips, words = [], []
def place(t, text, cap=None, col=WHITE, last=None):
    """Put a line at t; its words go on screen one at a time, timed by their length. Returns the line's length."""
    c = say(text); clips.append((t, c)); d = len(c) / SR
    ws = (cap or text).upper().split(); wt = [len(w) + 2 for w in ws]; tot = sum(wt); acc = 0
    for i, w in enumerate(ws):
        words.append([round(t + d * 0.9 * acc / tot, 3), w, last if (last and i == len(ws) - 1) else col, len(clips)]); acc += wt[i]
    words.append([round(t + d + 0.3, 3), '', WHITE, len(clips)])
    return d
T = {'part': PART, 'theme': THEME, 'qs': []}
d1 = place(0.15, HOOK[0], HOOK[0].replace('sixteen', '16')); t = 0.15 + d1 + 0.12
d2 = place(t, HOOK[1], HOOK[1].replace('sixteen', '16'), WHITE, CYAN)
T['hook'] = {'flash': [0.15, round(0.15 + d1, 3)], 'board': round(t, 3), 'flags': [Q[i][0] for i in (5, 10, 6, 11, 7)]}
t = t + d2 + 0.25; T['hook']['end'] = round(t, 3)
for n, (flag, name, short, tts, fact) in enumerate(Q):
    q = {'flag': flag, 'name': name, 'short': short, 'fact': fact, 'lvl': 0 if n < 5 else 1 if n < 10 else 2 if n < 15 else 3, 't0': round(t, 3)}
    dq = place(t + 0.12, ASK[n]); q['c0'] = round(t + 0.2, 3); q['rev'] = round(max(q['c0'] + 2.2, t + 0.12 + dq + 0.75), 3)
    da = place(q['rev'] + 0.02, tts, name + '!', CYAN); q['fly'] = round(q['rev'] + max(1.05, da + 0.3), 3); q['t1'] = round(q['fly'] + 0.45, 3)
    T['qs'].append(q); t = q['fly'] + 0.2
t0 = T['qs'][-1]['t1'] + 0.1; d = place(t0 + 0.1, "How many did you get? Comment your score!", "How many did you get?", WHITE, CYAN)
T['outro'] = round(t0, 3); DUR = round(t0 + 0.1 + d + 2.4, 3); T['dur'] = DUR
words.sort(key=lambda w: w[0])                     # a line's blank never cuts into the next line's words
words = [w for w in words if w[1] or not any(x[1] and x[3] > w[3] and x[0] <= w[0] for x in words)]
T['words'] = [w[:3] for w in words]
# the voice track
N = int(DUR * SR) + SR; v = np.zeros(N, np.float32)
for ts, c in clips: i = int(ts * SR); v[i:i + len(c)] += c
v = v[:int(DUR * SR)]
# the effects
rng = np.random.default_rng(5); fx = np.zeros_like(v); tt = lambda d: np.arange(int(d * SR)) / SR
def put(x, ts, db): i = int(ts * SR); n = min(len(x), len(fx) - i); fx[i:i + n] += x[:n] * 10 ** (db / 20)
def band(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
tick = lambda: band(rng.standard_normal(int(0.035 * SR)), 2000, 5000) * np.exp(-tt(0.035) * 110)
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
def whoosh(d=0.35):
    x = rng.standard_normal(int(d * SR)); out = np.zeros_like(x); seg = int(0.03 * SR)
    for i in range(0, len(x), seg): f = 400 + 3000 * i / len(x); out[i:i + seg] = band(x[i:i + seg * 2], f * 0.6, f * 1.6)[:len(out[i:i + seg])]
    return (out * np.sin(np.pi * tt(d) / d) ** 1.5).astype(np.float32)
h = T['hook']; fl = (h['flash'][1] - h['flash'][0]) / 5
for j in range(5): put(whoosh(0.25), h['flash'][0] + j * fl - 0.05, -21)
put(boom(), h['board'], -12); put(whoosh(0.45), h['board'] - 0.1, -20)
for n, q in enumerate(T['qs']):
    put(whoosh(), q['t0'] - 0.08, -21)
    if n in (5, 10, 15): put(boom(), q['t0'], -12)
    s = q['c0']
    while s < q['rev'] - 0.1: put(tick(), s, -16 if q['rev'] - s > 0.9 else -13); s += 0.5
    put(ding(), q['rev'], -13); put(sparkle(), q['fly'], -19)
put(whoosh(0.5), T['outro'] - 0.1, -19); put(ding(), T['outro'] + 0.05, -15)
w = int(0.05 * SR); e = np.sqrt(np.convolve(v ** 2, np.ones(w) / w, 'same')); act = np.convolve((e > 0.01).astype(np.float32), np.hanning(int(0.3 * SR)) / (0.1 * SR), 'same').clip(0, 1)
fx *= 1 - 0.6 * act; out = v + fx; out /= max(1.0, np.abs(out).max() / 0.95)
sf.write(OUT + 'audio/voice_sfx.wav', out, SR, subtype='PCM_16')
open(OUT + 'lines.js', 'w').write('/* generated by films/quiz3/prep.py */\nwindow.QZ = ' + json.dumps(T) + ';\n')
vr = 20 * np.log10(np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))); fr = 20 * np.log10(np.sqrt(np.mean(fx[np.abs(v) > 1e-3] ** 2)) + 1e-9)
print('part %d: %.2f s  voice %.1f dB, effects under the voice %.1f dB, margin %+.1f' % (PART, DUR, vr, fr, vr - fr))
