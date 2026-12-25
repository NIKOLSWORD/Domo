"""Domo's speaking voice: letters, words and sentences, cut out of long recordings, made small, packed into one file per language.

    SND=<folder with py/ (numpy scipy pyworld soundfile)> VOC=<folder with raw/> python3 tools/sounds/speech.py abc|talk [en|ru]

The recordings come from ElevenLabs (model eleven_v4; English: "Axel Jones", Russian: "Mila Svetlova"), one long text with
"…" between the words; the service also gives the time of every word. raw/<id>.mp3 is the sound, raw/<id>.json its words.
The clips stand one after another in world/s5/<name>.mp3; domo-sound.js knows how long each is.

The sentences (lines.json: recording -> what was said in it, in this order) come without times. They are found by their pauses
and lengths. Every one becomes a small mp3 of its own inside world/s6/talk-<language>.bin, and talk-<language>.json says which
is which (tongue.js reads both). A phone unpacks only the one he is about to say.
"""
import sys, os, json, re, subprocess, io
SND, VOC = os.environ['SND'], os.environ['VOC']; sys.path.insert(0, SND + '/py')
import numpy as np, pyworld as pw, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 32000; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
VOICE = {'en': (1.6, 1.16), 'ru': (1.3, 1.08)}  # how much higher, how much smaller the mouth: both end at about 340 Hz; more than that blurs the Russian vowels

def load(f):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'wav', '-'], stdout=subprocess.PIPE, check=True).stdout
    return sf.read(io.BytesIO(p))[0].astype(float)

def units(i):
    """What stands between two … in the text: [text, sound]. Between the middles of two units lies one long quiet stretch, there it is cut."""
    a = json.load(open(f'{VOC}/raw/{i}.json', encoding='utf8')); x = load(f'{VOC}/raw/{i}.mp3'); U = []; cur = None
    for w in a['words']:
        t = w['text'].strip()
        if t.startswith('['): continue
        if t in ('…', '...'): cur = None; continue
        if cur is None: cur = [t, w['start'], w['end']]; U.append(cur)
        else: cur[0] += ' ' + t; cur[2] = w['end']
    n = int(.01 * SR); d = np.concatenate([[0], np.diff(x)]); e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same')); h = np.sqrt(np.convolve(d ** 2, np.ones(n) / n, 'same'))
    loud = (e > e.max() * .006) | (h > h.max() * .009)
    def quiet(A, B):
        best = (0, A, A); k = A
        while k < B:
            if loud[k]: k += 1; continue
            j = k
            while j < B and not loud[j]: j += 1
            if j - k > best[0]: best = (j - k, k, j)
            k = j
        return best
    mid = [int((s + f) / 2 * SR) for _, s, f in U]; G = [quiet(0, mid[0])] + [quiet(mid[k], mid[k + 1]) for k in range(len(U) - 1)]; last = np.where(loud)[0][-1]; G.append((0, min(len(x) - 1, last + int(.03 * SR)), len(x))); out = []
    for k, (t, s, f) in enumerate(U):
        if k and G[k][0] < .04 * SR: print('   no gap before', t)
        a0 = max(0, G[k][2] - int(.014 * SR)); b0 = min(len(x), G[k + 1][1] + int(.035 * SR)); c = x[a0:b0].copy(); r = int(.006 * SR); c[:r] *= np.linspace(0, 1, r); r = int(.03 * SR); c[-r:] *= np.linspace(1, 0, r); out.append((t, c))
    return out

def small(x, up, mouth, lively=1.12, breath=.03, slow=1.0):
    """A grown-up's voice made small: higher, with a smaller mouth."""
    f0, t = pw.harvest(x, SR, f0_floor=85, f0_ceil=620, frame_period=5.0); f0 = pw.stonemask(x, f0, t, SR); S = pw.cheaptrick(x, f0, t, SR); A = pw.d4c(x, f0, t, SR); v = f0 > 0; g = f0.copy()
    # d4c takes soft vowels for noise, and "Я умею" began with a З: where most of the sound lies low it is a voice after all (s and sh lie high), and so is a gap of up to 15 ms
    hz = lambda h: int(h * 2 / SR * S.shape[1]); lost = v & (A[:, 40:200].mean(1) > .99); low = S[:, :hz(1000)].sum(1) / (S[:, hz(2500):hz(9000)].sum(1) + 1e-16); edge = np.flatnonzero(np.diff(np.concatenate([[0], lost, [0]]).astype(int)))
    for a, b in zip(edge[::2], edge[1::2]): lost[a:b] = b - a < 4 or np.median(low[a:b]) > 2.5
    if lost.any(): A[lost] = pw.d4c(x, f0, t, SR, threshold=0.0)[lost]
    if v.any(): m = np.exp(np.log(f0[v]).mean()); g[v] = m * up * (f0[v] / m) ** lively
    g = np.clip(g, 0, 900); B = S.shape[1]; f = np.arange(B) / mouth; j = np.minimum(np.floor(f).astype(int), B - 2); r = f - j
    S2 = np.exp(np.log(S[:, j] + 1e-16) * (1 - r) + np.log(S[:, j + 1] + 1e-16) * r); A2 = np.clip(A[:, j] * (1 - r) + A[:, j + 1] * r + breath * np.clip(np.arange(B) * SR / 2 / (B - 1) / 3500, .15, 1.6), 1e-4, 1)
    return pw.synthesize(g, np.ascontiguousarray(S2), np.ascontiguousarray(A2), SR, 5.0 * slow)[:int(len(x) * slow)]

def room(y):
    """Soft, a little warm, in the same small room as all his other sounds; every clip equally loud."""
    y = sosfilt(butter(2, 150, 'hp', fs=SR, output='sos'), y); y = sosfilt(butter(3, 9500, 'lp', fs=SR, output='sos'), y); y = y + .33 * sosfilt(butter(1, [260, 760], 'bp', fs=SR, output='sos'), y); y = y / (np.abs(y).max() + 1e-9); y = np.tanh(y * 1.15) / np.tanh(1.15)
    n = int(.28 * SR); r = np.random.default_rng(5).normal(0, 1, n) * np.exp(-np.arange(n) / SR / .05); r[:int(.004 * SR)] = 0; r = sosfilt(butter(2, [250, 4200], 'bp', fs=SR, output='sos'), r); r /= np.sqrt((r ** 2).sum())
    y = np.concatenate([y, np.zeros(int(.09 * SR))]); w = np.fft.irfft(np.fft.rfft(y, len(y) + n) * np.fft.rfft(r, len(y) + n), len(y) + n)[:len(y)]; y = y + .07 * w; k = int(.12 * SR); e = np.sqrt(np.convolve(y ** 2, np.ones(k) / k, 'same').max())
    y = y * (.2 / (e + 1e-9)); q = np.abs(y).max(); y = y * min(1, .84 / q); m = int(.04 * SR); y[-m:] *= np.linspace(1, 0, m); return y

def places(x, least=.07):
    """Every place where a sentence may end: silence, and also a short dip where two run into each other. [end of speech, begin of speech, how unlikely]"""
    n = int(.01 * SR); d = np.concatenate([[0], np.diff(x)]); e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same')); h = np.sqrt(np.convolve(d ** 2, np.ones(n) / n, 'same'))
    loud = (e > e.max() * .006) | (h > h.max() * .009); on = np.where(loud)[0]; cut = np.where(np.diff(on) > least * SR)[0]; G = [(int(on[c]), int(on[c + 1]), 0.) for c in cut]
    m = int(.03 * SR); hop = int(.01 * SR); v = (20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(m) / m, 'same')) + 1e-6))[::hop]; top = np.percentile(v, 95)
    for i in range(9, len(v) - 9):
        t = i * hop
        if v[i] == v[i - 8:i + 9].min() and v[i] < top - 20 and on[0] < t < on[-1] and not any(p - .06 * SR < t < q + .06 * SR for p, q, _ in G): G.append((t, t, .5 + max(0, (v[i] - (top - 34)) * .16)))
    return on[0], on[-1], sorted(G)

TOO = {'tCIrU1WxGj2ixwNkRm9z': [3.1]}  # recording -> an end that the pauses do not show (seconds)
def sentences(x, says, too=()):
    """The sound of every sentence: the pauses between two are longer than those within, and each takes about as long as it has letters."""
    a0, b0, G = places(x); G = sorted(G + [(int(t * SR), int(t * SR), -4.) for t in too]); N = len(says); P = [(a0, a0, 0)] + G + [(b0, b0, 0)]; M = len(P) - 1; need = np.array([len(re.sub(r'[^0-9a-zа-яё]+', '', w.lower())) + 3.5 for w in says]); rate = (b0 - a0 - sum(q - p for p, q, _ in G)) / SR / need.sum(); best = np.full((N + 1, M + 1), 1e9); frm = np.zeros((N + 1, M + 1), int); best[0, 0] = 0
    for k in range(1, N + 1):
        for j in range(k, M + 1):
            for i in range(max(k - 1, j - 16), j):
                if best[k - 1, i] > 1e8: continue
                inner = [P[m][1] - P[m][0] for m in range(i + 1, j)]; long = (P[j][0] - P[i][1] - sum(inner)) / SR
                if long <= 0: continue
                c = best[k - 1, i] + 5 * np.log(long / (need[k - 1] * rate)) ** 2 + sum(3.2 * g / SR for g in inner) + P[j][2]
                if c < best[k, j]: best[k, j] = c; frm[k, j] = i
    j = M; out = []
    for k in range(N, 0, -1):
        i = frm[k, j]; c = x[max(0, P[i][1] - int(.014 * SR)):min(len(x), P[j][0] + int(.045 * SR))].copy(); r = int(.006 * SR); c[:r] *= np.linspace(0, 1, r); r = int(.03 * SR); c[-r:] *= np.linspace(1, 0, r); out.append((says[k - 1], c)); j = i
    return out[::-1]

def pitch(x):
    f0, t = pw.dio(x, SR, f0_floor=75, f0_ceil=620, frame_period=10); v = f0 > 0; return np.exp(np.log(f0[v]).mean()) if v.sum() > 4 else 0

# Sentences are said at very different heights: each is brought near the height of his words, but a loud one stays a little higher. Without
# breath and a little slower they stay clear (a recogniser was asked): language -> height in Hz, how much of its own height stays, the usual height, mouth, slower
# CLEAR: sentences that were still hard to understand, each with its own height, mouth, slowness and (fourth) how lively the melody is; found by trying many and asking the recogniser
STEADY = {'en': (308, .35, 180, 1.1, 1.1), 'ru': (300, .6, 238, 1.0, 1.12)}
# sentences that need another hand: sentence -> height, mouth, slower
CLEAR = {'Я умею говорить!': (285, 1.0, 1.15, .7), 'Pull the door!': (270, 1.04, 1.12), 'Caught it!': (330, .96, 1.2, .8), 'Целый месяц!': (300, 1.0, 1.15, .7), 'Кому рыбку?': (280, 1.04, 1.12), 'Йогурт.': (300, 1.0, 1.15, .7), 'Потяните дверцу!': (265, 1.0, 1.14), 'Ах, холодное молочко.': (300, 1.08, 1.2), 'Хорошее дерево.': (300, 1.08, 1.2), 'Wear a hat!': (270, .96, 1.2, .8), 'Whose birthday is it?': (290, 1.0, 1.15, .7), 'Sugar.': (290, 1.0, 1.15, .7), 'Yogurt.': (308, 1.06, 1.15, .8), 'Пей, деревце.': (265, 1.0, 1.15, .7), 'Eggs.': (308, 1.0, 1.15, 1.0), 'Cucumbers.': (270, 1.06, 1.15, .8), 'Ой-ой.': (265, 1.0, 1.15, .7), 'Попались!': (265, 1.0, 1.15, 1.0), 'Посидим вместе.': (265, 1.0, 1.15, .7), 'Очень тихо.': (320, 1.06, 1.15, .8), 'Рис.': (320, .96, 1.2, .8), 'Gotcha!': (270, 1.0, 1.15, 1.0), 'Ah yes, page seven.': (290, 1.0, 1.15, .7), 'Мур-мур.': (320, 1.0, 1.15, .7), 'Кофе.': (265, 1.0, 1.15, 1.0), 'Pasta.': (270, 1.0, 1.15, .7), 'Ещё тёплый!': (265, .96, 1.2, .8), 'Наелся.': (265, 1.0, 1.15, .7)}
SOFT = {'Я умею говорить!': (4, .165, .21)}  # begins too softly for a small loudspeaker: so many times louder up to here, as recorded from there (seconds)

def spoken(says, c, lang):
    if says in SOFT: k, a, b = SOFT[says]; t = np.arange(len(c)) / SR; c = c * np.exp(np.log(k) * np.clip((b - t) / (b - a), 0, 1))
    aim, own, usual, mouth, slow = STEADY[lang]; aim, mouth, slow, live = (*CLEAR.get(says, (aim, mouth, slow)), 1.0)[:4]; m = pitch(c) or usual
    return room(small(np.concatenate([np.zeros(int(.02 * SR)), c, np.zeros(int(.05 * SR))]), min(2.6, aim / m * (m / usual) ** own), mouth, live, 0.0, slow))

def bundle(name, clips):
    """clips: [(sentence, sound)] -> world/s6/<name>.bin with one small mp3 after the other, and <name>.json: [sentence, bytes, milliseconds]"""
    at, data = [], []
    for t, y in clips:
        b = io.BytesIO(); sf.write(b, y, SR, format='WAV', subtype='PCM_16'); m = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'wav', '-i', '-', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-q:a', '6', '-compression_level', '0', '-map_metadata', '-1', '-id3v2_version', '0', '-f', 'mp3', '-'], input=b.getvalue(), stdout=subprocess.PIPE, check=True).stdout
        at.append([t, len(m), int(np.ceil(len(y) / SR * 1000))]); data.append(m)
    d = f'{ROOT}/world/s6'; os.makedirs(d, exist_ok=True); open(f'{d}/{name}.bin', 'wb').write(b''.join(data)); open(f'{d}/{name}.json', 'w', encoding='utf8').write('[' + ',\n'.join(json.dumps(q, ensure_ascii=False, separators=(',', ':')) for q in at) + ']\n')
    print(name, len(clips), 'sentences', round(sum(q[2] for q in at) / 1000), 's', os.path.getsize(f'{d}/{name}.bin'), 'bytes')

def clip(c, lang): up, mouth = VOICE[lang]; return room(small(np.concatenate([np.zeros(int(.02 * SR)), c, np.zeros(int(.05 * SR))]), up, mouth))

def pack(name, clips):
    """clips: [(key, sound)] -> world/s5/<name>.mp3, and its place in domo-sound.js. The file begins with a click: it shows the page where the phone's decoder really starts."""
    L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * np.pi * 2500 * np.arange(int(.003 * SR)) / SR)]; L.append(np.zeros(int(.2 * SR) - sum(map(len, L)))); ms = []
    for k, y in clips: n = int(np.ceil(len(y) / SR * 1000)); ms.append(n); L += [y, np.zeros(int(round(n * SR / 1000)) - len(y) + int(.09 * SR))]
    b = io.BytesIO(); sf.write(b, np.concatenate(L), SR, format='WAV', subtype='PCM_16'); os.makedirs(f'{ROOT}/world/s5', exist_ok=True); f = f'{ROOT}/world/s5/{name}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'wav', '-i', '-', '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '56k', '-map_metadata', '-1', '-id3v2_version', '0', f], input=b.getvalue(), check=True); print(name, len(clips), 'clips', os.path.getsize(f) // 1024, 'KB', round(sum(ms) / 1000, 1), 's')
    p = f'{ROOT}/world/src/domo-sound.js'; s = open(p, encoding='utf8').read(); row = f"  '{name}': ['{'|'.join(k for k, _ in clips)}', [{','.join(map(str, ms))}]],\n"; s, n = re.subn(rf"  '{name}': \[.*\n", lambda m: row, s)
    if not n: a = 'const SPOKEN = {\n'; assert s.count(a) == 1; s = s.replace(a, a + row)
    open(p, 'w', encoding='utf8').write(s)

RU = {'Бэ': 'Б', 'Вэ': 'В', 'Гэ': 'Г', 'Дэ': 'Д', 'Жэ': 'Ж', 'Зэ': 'З', 'И краткое': 'Й', 'Ка': 'К', 'Эль': 'Л', 'Эм': 'М', 'Эн': 'Н', 'Пэ': 'П', 'Эр': 'Р', 'Эс': 'С', 'Тэ': 'Т', 'Эф': 'Ф', 'Ха': 'Х', 'Цэ': 'Ц', 'Че': 'Ч', 'Ша': 'Ш', 'Ща': 'Щ', 'Твёрдый знак': 'Ъ', 'Мягкий знак': 'Ь'}
ABC = {'en': ['fmaPVHYEY0qbsj2U5PRP', 'ze5bstcQgGi4OXJpFBum'], 'ru': ['LkKahEEkK6SujaKV7bv1', 'Z8a7TGQ8XPctDFHgpi4C']}
if __name__ == '__main__' and sys.argv[1] == 'abc':
    for lang in sys.argv[2:] or ABC:
        plain = lambda t: re.sub(r'[!.,?]', '', t)
        for i, name in zip(ABC[lang], ('abc', 'say')): pack(f'{name}-{lang}', [(RU.get(plain(t), plain(t)).upper(), clip(c, lang)) for t, c in units(i)])
if __name__ == '__main__' and sys.argv[1] == 'talk':
    from concurrent.futures import ProcessPoolExecutor as Pool
    A = json.load(open(HERE + '/lines.json', encoding='utf8'))
    for lang in sys.argv[2:] or A:
        C = [c for i, says in A[lang].items() for c in sentences(load(f'{VOC}/raw/{i}.mp3'), says, TOO.get(i, ()))]
        with Pool(4) as p: Y = list(p.map(spoken, [t for t, _ in C], [c for _, c in C], [lang] * len(C), chunksize=6))
        bundle(f'talk-{lang}', [(t, y) for (t, _), y in zip(C, Y)])
