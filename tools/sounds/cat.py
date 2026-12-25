# cat.py : the pack world/s7/cat.mp3: how the cat purrs and how it greets.
#   Sources: sounds made for Domo with ElevenLabs (see README.md for the wording): a cat that purrs right at the microphone, and the short rolled greeting of a cat.
#   The first purr was made from a recording of somebody who snores, and that is what it sounded like. Two thirds of a real purr lie below 80 Hz, where a phone plays nothing:
#   so its upper part is raised until the rattle, about 35 strokes a second, is there on a small loudspeaker too.
#   SND=<folder with the recordings> python3 cat.py      writes out/packs/cat.mp3 and cat.json (the line for MAP in world/src/domo-sound.js)
import os, sys, json, subprocess; SND = os.environ.get('SND', os.getcwd()) + '/'
sys.path.insert(0, SND + 'src'); sys.path.insert(0, SND + 'py'); from foley import *
from scipy import signal as G; import final as F; RATE = 32000
def load(name): subprocess.run([F.ff, '-v', 'error', '-y', '-i', SND + 'purr/' + name + '.mp3', '-ac', '1', '-ar', str(RATE), SND + 'purr/x.wav'], check=True); return sf.read(SND + 'purr/x.wav')[0]
def tilt(x, db, f0=90, f1=3200, lo=70, hi=5200):
    """The higher the louder, db more with every octave."""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / RATE); return np.fft.irfft(X * 10 ** (db * np.log2(np.clip(f, f0, f1) / f0) / 20) / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 6) / np.sqrt(1 + (f / hi) ** 8), len(x))
def even(x, keep, win=.35):
    """Quiet stretches come up a little, but it still breathes."""
    n = int(win * RATE); w = np.hanning(n); e = np.sqrt(G.fftconvolve(x ** 2, w / w.sum(), 'same') + 1e-9); return x * (np.median(e) / e) ** (1 - keep)
def warm(x, a): x = x / np.percentile(abs(x), 99.5); return np.tanh(x * a) / np.tanh(a)
def to(x): return G.resample_poly(x, SR, RATE) if SR != RATE else x
def calm(x):
    """A few high peaks would keep the whole purr quiet."""
    m = np.percentile(abs(x), 99.2) * 2.2; return np.tanh(x / m) * m
def ends(x, i, o): n = len(x); a, b = int(i * SR), int(o * SR); y = x.copy(); y[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2; y[n - b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2; return y
def all_():
    p = to(warm(even(tilt(load('new-a'), 3), .8), .3)); H = {f'rrr{i + 1}': calm(ends(p[int(a * SR):int((a + 4) * SR)], .12, .3)) for i, a in enumerate((.3, 3.2))} # more than this, and it turns into a motor
    for i, (f, a, b) in enumerate([('chirp-a', 0, .62), ('chirp-b', .36, 1.12), ('chirp-c', .03, .66), ('chirp-d', 0, .6)]): x = to(load(f)); y = ends(x[int(a * SR):int(b * SR)], .02, .12); H[f'prrp{i + 1}'] = bp(y, 220, 10000)
    return H
if __name__ == '__main__':
    from ear import hear; O = SND + 'out/packs/'; os.makedirs(O, exist_ok=True); D = all_(); L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in D.items(): v = F.even_loud(v); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    x = np.concatenate(L); sf.write(O + 'cat.wav', x, SR, subtype='PCM_16'); subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'cat.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '56k', '-write_xing', '0', '-id3v2_version', '0', O + 'cat.mp3'], check=True); print(len(M), 'sounds', f'{at:.1f}s', os.path.getsize(O + 'cat.mp3') // 1024, 'KB'); json.dump(M, open(O + 'cat.json', 'w'), separators=(',', ':')); print(json.dumps(M, separators=(',', ':')))
    subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'cat.mp3', '-ac', '1', '-ar', str(SR), O + 'cat-back.wav'], check=True); back = sf.read(O + 'cat-back.wav')[0]; small = G.butter(3, 380 / (SR / 2), 'high', output='sos')
    for k, (a, n) in M.items(): y = back[int(a * SR):int((a + n) * SR)]; q = G.sosfilt(small, y); print(k.ljust(6), f'{n:.2f}s  {20 * np.log10(np.sqrt((y ** 2).mean())):.0f} dB, on a phone {20 * np.log10(np.sqrt((q ** 2).mean())):.0f} dB |', ', '.join(f'{c[:18]} {p}' for c, p in hear(y / abs(y).max() * .7, SR, 5)), '| phone:', ', '.join(f'{c[:18]} {p}' for c, p in hear(q / abs(q).max() * .7, SR, 5)))
