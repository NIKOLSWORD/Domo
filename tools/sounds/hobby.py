# hobby.py : the sounds of what Domo does by himself: his guitar, the pages of his book. Writes hobby.mp3 and prints where each sound begins.
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, subprocess; sys.path.insert(0, SND + 'src'); from foley import *; from final import even_loud, ff, OUT; from ear import hear; from scipy.signal import lfilter
G = np.random.default_rng(21)
GTR = os.environ.get('GTR', SND + 'guitar/samples') + '/'
NAMES = 'C C# D D# E F F# G G# A A# B'.split(); HAVE = {12 * (int(f[-6]) + 1) + NAMES.index(f[:-6]): f for f in os.listdir(GTR) if f.endswith('.flac')}; KEEP = {}
def string(m, v=1, d=1.8, bend=0):
    """One note of a real classical guitar: the nearest recording, moved to the pitch it needs. It dies away on its own, or under the finger that plays the next one."""
    n = min(HAVE, key=lambda k: (abs(k - m), k))
    if n not in KEEP:
        x, sr = sf.read(GTR + HAVE[n]); x = x.mean(1) if x.ndim > 1 else x; a = int(np.argmax(np.abs(x) > .02 * np.abs(x).max())); KEEP[n] = x[max(0, a - int(.002 * sr)):], sr
    x, sr = KEEP[n]; k = 2 ** ((m + bend - n) / 12) * sr / SR; N_ = min(int(d * SR), int((len(x) - 2) / k)); y = np.interp(np.arange(N_) * k, np.arange(len(x)), x); return fade(y / np.abs(y[:SR // 2]).max(), .0006, min(.22, d * .3)) * v
def strum(C, v=1, down=True, gap=.016, d=1.8): return mixat([(i * gap, string(m, v * (1 - .05 * i), d)) for i, m in enumerate(C if down else C[::-1])])
def knock(v=1): return bp(nz(.09), 90, 420) * np.exp(-T_(.09) * 60) * v # a knuckle on the wood
Q = .3 # one quaver; six of them to a bar
MEL = [[64, 0, 67, 72, 0, 71], [69, 0, 67, 64, 0, 0], [65, 0, 69, 72, 0, 69], [67, 0, 64, 67, 0, 0], [69, 0, 65, 62, 0, 59], [60, 0, 64, 67, 0, 0]]
LOW = [(48, 52), (45, 52), (41, 48), (52, 48), (50, 43), (48, 43)]                       # the thumb, twice in a bar
MID = [((55, 60), (55, 60)), ((57, 60), (57, 60)), ((57, 60), (57, 60)), ((55, 60), (55, 60)), ((57, 60), (53, 55)), ((55, 60), (55, 60))]
def song():
    """Domo's own little tune for the guitar: six bars of 6/8. The thumb walks below, two fingers rock in the middle, the tune sings on top."""
    r = np.random.default_rng(3); L = []
    for b, bar in enumerate(MEL):
        for i, m in enumerate(bar):
            t = (b * 6 + i) * Q + r.uniform(0, .009); h = i // 3; last = b == 5 and i > 2
            if i % 3 == 0: L.append((t, string(LOW[b][h], .62, 1.1)))
            if m: L.append((t + .004, string(m, .92 if i % 3 == 0 else .7, 1.7 if not bar[(i + 1) % 6] else .75, r.uniform(-.02, .02))))
            if i % 3 and not last: L.append((t, string(MID[b][h][i % 3 - 1], .34, .8))); L.append((t + .012, string(MID[b][h][2 - i % 3], .2, .7)))
            if b in (1, 3) and i == 4: L.append((t, knock(.5)))
    L.append((35.4 * Q, strum([48, 52, 55, 60, 64, 72], .62, True, .05, 2.6))); y = mixat(L); return fade(room(hp(y, 70), .1)[:int(12.7 * SR)], .002, .9)
def page(d, seed, lo=1200, hi=7000, crisp=1.6, grains=40, up=.42, wide=.2):
    """A sheet of paper that is lifted, sweeps through the air and settles."""
    r = np.random.default_rng(seed); n = int(d * SR); t = np.linspace(0, 1, n); k = n // 600 + 3
    y = bp(r.normal(0, 1, n), lo, hi, 1) * (np.exp(-((t - up) / wide) ** 2) + .35 * np.exp(-((t - .8) / .07) ** 2) + .25 * np.exp(-((t - .12) / .05) ** 2)) * np.interp(np.arange(n), np.arange(k) * 600, .55 + .45 * r.random(k))
    for i in range(grains): a = int(r.beta(2, 2) * (n - 2400)); q = int(r.uniform(300, 2200)); y[a:a + q] += bp(r.normal(0, 1, q + 200), r.uniform(900, 2600), r.uniform(4000, 8500))[100:100 + q] * np.hanning(q) * r.uniform(.2, 1) * crisp
    return fade(room(lp(y, 7200, 1), .04), .02, .12)
def shut(): return fade(room(mixat([(0, page(.4, 9, grains=16) * .25), (.24, felt(128, .07) * 1.5), (.242, bp(nz(.05), 500, 2200) * np.exp(-T_(.05) * 90) * .3)]), .06), .004, .06)
S = {'guitar': song(), 'page1': page(.8, 1), 'page2': page(.72, 5), 'book': shut()}
if __name__ == '__main__':
    L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in S.items(): v = even_loud(v, .17 if k == 'guitar' else .1); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    sf.write(OUT + 'hobby.wav', np.concatenate(L), SR, subtype='PCM_16'); subprocess.run([ff, '-v', 'error', '-y', '-i', OUT + 'hobby.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', OUT + 'hobby.mp3'], check=True)
    print(json.dumps(M, separators=(',', ':'))); print(os.path.getsize(OUT + 'hobby.mp3'), 'bytes')
    for k, v in S.items(): print(k.ljust(9), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:26]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 5)))
