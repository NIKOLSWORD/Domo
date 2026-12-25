"""Domo's speaking voice: letters and words, cut out of long recordings, made small, packed into one file per language.

    SND=<folder with py/ (numpy scipy pyworld soundfile)> VOC=<folder with raw/> python3 tools/sounds/speech.py abc

The recordings come from ElevenLabs (model eleven_v4; English: "Axel Jones", Russian: "Mila Svetlova"), one long text with
"…" between the words; the service also gives the time of every word. raw/<id>.mp3 is the sound, raw/<id>.json its words.
The clips stand one after another in world/s5/<name>.mp3; domo-sound.js knows how long each is.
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

def small(x, up, mouth, lively=1.12, breath=.03):
    """A grown-up's voice made small: higher, with a smaller mouth."""
    f0, t = pw.harvest(x, SR, f0_floor=85, f0_ceil=620, frame_period=5.0); f0 = pw.stonemask(x, f0, t, SR); S = pw.cheaptrick(x, f0, t, SR); A = pw.d4c(x, f0, t, SR); v = f0 > 0; g = f0.copy()
    if v.any(): m = np.exp(np.log(f0[v]).mean()); g[v] = m * up * (f0[v] / m) ** lively
    g = np.clip(g, 0, 900); B = S.shape[1]; f = np.arange(B) / mouth; j = np.minimum(np.floor(f).astype(int), B - 2); r = f - j
    S2 = np.exp(np.log(S[:, j] + 1e-16) * (1 - r) + np.log(S[:, j + 1] + 1e-16) * r); A2 = np.clip(A[:, j] * (1 - r) + A[:, j + 1] * r + breath * np.clip(np.arange(B) * SR / 2 / (B - 1) / 3500, .15, 1.6), 1e-4, 1)
    return pw.synthesize(g, np.ascontiguousarray(S2), np.ascontiguousarray(A2), SR, 5.0)[:len(x)]

def room(y):
    """Soft, a little warm, in the same small room as all his other sounds; every clip equally loud."""
    y = sosfilt(butter(2, 150, 'hp', fs=SR, output='sos'), y); y = sosfilt(butter(3, 9500, 'lp', fs=SR, output='sos'), y); y = y + .33 * sosfilt(butter(1, [260, 760], 'bp', fs=SR, output='sos'), y); y = y / (np.abs(y).max() + 1e-9); y = np.tanh(y * 1.15) / np.tanh(1.15)
    n = int(.28 * SR); r = np.random.default_rng(5).normal(0, 1, n) * np.exp(-np.arange(n) / SR / .05); r[:int(.004 * SR)] = 0; r = sosfilt(butter(2, [250, 4200], 'bp', fs=SR, output='sos'), r); r /= np.sqrt((r ** 2).sum())
    y = np.concatenate([y, np.zeros(int(.09 * SR))]); w = np.fft.irfft(np.fft.rfft(y, len(y) + n) * np.fft.rfft(r, len(y) + n), len(y) + n)[:len(y)]; y = y + .07 * w; k = int(.12 * SR); e = np.sqrt(np.convolve(y ** 2, np.ones(k) / k, 'same').max())
    y = y * (.2 / (e + 1e-9)); q = np.abs(y).max(); y = y * min(1, .84 / q); m = int(.04 * SR); y[-m:] *= np.linspace(1, 0, m); return y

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
