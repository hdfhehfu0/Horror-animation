"""The lighthouse: place one part's voices on its timeline and write its captions.

The narrator (ElevenLabs "Jack - Deep Dark Horror Narrator") is one take per part, cut at sentence boundaries using the
word timings of its transcript (Scribe, aligned to the script); the characters' lines (Tom: "Aragorn", Arne: "Alden")
are set into the gaps. Captions follow the reference format: one sentence at a time, white for the narrator, red for a
character speaking.

Writes films/light/p<N>/lines.js and films/light/audio/p<N>_voice.wav (narrator) + p<N>_chars.wav (characters, kept
apart so mix.py can put Arne through a radio).
usage: python3 films/light/prep_voices.py 1
"""
import json, subprocess, sys, wave
import numpy as np

SR = 44100
B = 'films/light/'
PART = int(sys.argv[1]) if len(sys.argv) > 1 else 1
MIN_GAP = 0.24                                            # the breath between two narrator sentences

# per part: the narration take, its word timings, and the cue sheet.
#   ('n', i0, i1)              narrator sentences i0..i1 (1-based, inclusive), in order
#   ('c', who, file, a, b, text)  a character line cut from file [a, b] s
#   ('gap', s)                 silence
PARTS = {
    1: dict(narr='p1_narr_brian', start=0.3, cues=[
        ('n', 1, 3),
        ('gap', 0.45), ('c', 'tom', 'p1_tom_bill', 0.0, 3.32, 'Arne left in a hurry. Read his rules.'), ('gap', 0.5),
        ('n', 4, 18),
        ('gap', 0.5), ('c', 'arne', 'p1_arne_callum', 0.0, 2.02, 'Keeper... are you there?'), ('gap', 0.45),
        ('n', 19, 19),
        ('gap', 0.55), ('c', 'arne', 'p1_arne_callum', 2.62, 6.5, "Please. I'm on the rocks. I can see your light."), ('gap', 0.55),
        ('n', 20, 21),
        ('gap', 0.75),
        ('n', 22, 23),
    ], tail=2.0),
    # Part 2 had to be short: the account's free monthly ElevenLabs credits ran out (238 characters of narration were left)
    2: dict(narr='p2_narr_brian', start=0.3, cues=[
        ('n', 1, 3),
        ('gap', 0.45), ('c', 'tom', 'p2_tom_bill_b', 0.0, 4.15, 'Arne? I took him to the mainland myself. Why?'), ('gap', 0.5),
        ('n', 4, 5),
        ('gap', 1.3),
        ('n', 6, 6),
        ('gap', 2.7), ('c', 'door', 'p2_door_callum_a', 0.0, 4.44, "Keeper. Open the door. It's so cold out here."), ('gap', 0.8),
        ('n', 7, 8),
    ], tail=2.2),
}

def load(path):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                        capture_output=True, check=True).stdout, dtype=np.float32).copy()

def sentences(words):
    out, cur, tag = [], [], False
    for w in words:
        if w['type'] != 'word': continue
        if w['text'].startswith('['): tag = True
        if tag:
            if w['text'].endswith(']'): tag = False
            continue
        cur.append(w)
        if w['text'].endswith(('.', '?', '!', '...')):
            out.append(cur); cur = []
    if cur: out.append(cur)
    return [(s[0]['start'], s[-1]['end'], ' '.join(x['text'] for x in s)) for s in out]
def captions(sents):
    """one caption per sentence, but a lone word ("One.") or a trailing '...' joins the next sentence"""
    out, i = [], 0
    while i < len(sents):
        a, b, txt = sents[i]
        while i + 1 < len(sents) and (len(txt.split()) == 1 or txt.endswith('...')):
            i += 1; b, txt = sents[i][1], txt + ' ' + sents[i][2]
        out.append((a, b, txt)); i += 1
    return out

P = PARTS[PART]
narr = load(B + f"audio/raw/{P['narr']}.mp3")
S = sentences(json.load(open(B + f"audio/raw/{P['narr']}_words.json"))['words'])
t, place_n, place_c, lines, marks = P['start'], [], [], [], {}
for cue in P['cues']:
    if cue[0] == 'gap': t += cue[1]; continue
    if cue[0] == 'n':
        i0, i1 = cue[1] - 1, cue[2] - 1
        for cap in captions(S[i0:i1 + 1]):                 # a caption (one or more sentences) at a time
            ks = [k for k in range(i0, i1 + 1) if S[k][0] >= cap[0] - 1e-6 and S[k][1] <= cap[1] + 1e-6]
            for j, k in enumerate(ks):
                a = max(0.0, S[k][0] - 0.06); b = S[k][1] + 0.1
                if j == 0: cap_t0 = t + S[k][0] - a
                place_n.append((a, b, t)); marks[f'n{k + 1}'] = round(t + S[k][0] - a, 3)
                t += b - a
                if j + 1 < len(ks): t += max(0.0, S[ks[j + 1]][0] - S[k][1] - 0.16)      # inside a caption: the take's own pause
            lines.append([round(cap_t0, 3), round(t - 0.1, 3), 'narr', cap[2]])
            if cap is not captions(S[i0:i1 + 1])[-1]: t += MIN_GAP                      # between captions: at least a breath
        t -= 0.0
    else:
        _, who, f, a, b, txt = cue
        place_c.append((f, a, b, t, who))
        lines.append([round(t + 0.05, 3), round(t + b - a - 0.05, 3), who, txt])
        marks.setdefault(f'{who}1' if f'{who}1' not in marks else f'{who}2', round(t, 3))
        t += b - a
DUR = round(t + P['tail'], 2)

def writewav(path, x):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def fade(x, f=0.012):
    n = int(f * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)) + 1e-9
vn = np.zeros(int(DUR * SR) + SR, np.float32); vc = np.zeros_like(vn)
g = 10 ** (-19 / 20) / rms(np.concatenate([narr[int(a * SR):int(b * SR)] for a, b, _ in place_n]))
for a, b, tt in place_n:
    seg = fade(narr[int(a * SR):int(b * SR)]) * g; s = int(tt * SR); vn[s:s + len(seg)] += seg
cache = {}
for f, a, b, tt, who in place_c:
    if f not in cache: cache[f] = load(B + f'audio/raw/{f}.mp3')
    seg = cache[f][int(a * SR):int(b * SR)]; seg = fade(seg) * (10 ** (-20 / 20) / rms(seg)); s = int(tt * SR); vc[s:s + len(seg)] += seg
writewav(B + f'audio/p{PART}_voice.wav', vn[:int(DUR * SR)]); writewav(B + f'audio/p{PART}_chars.wav', vc[:int(DUR * SR)])
lines.sort()
subprocess.run(['mkdir', '-p', B + f'p{PART}'])
open(B + f'p{PART}/lines.js', 'w').write(f'/* generated by films/light/prep_voices.py {PART}: [start, end, voice, caption] */\n'
                                         f'window.LH_PART = {PART};\nwindow.LH_DURATION = {DUR};\n'
                                         f'window.LH_MARKS = {json.dumps(marks)};\nwindow.LH_LINES = ' + json.dumps(lines, indent=0) + ';\n')
for l in lines: print(f'{l[0]:6.2f}-{l[1]:6.2f} {l[2]:5s} {l[3]}')
print('duration', DUR)
