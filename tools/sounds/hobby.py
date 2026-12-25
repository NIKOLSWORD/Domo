# hobby.py : the sounds of what Domo does by himself: his panduri, the pages of his book. Writes hobby.mp3 and prints where each sound begins.
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, subprocess; sys.path.insert(0, SND + 'src'); from foley import *; from final import even_loud, ff, OUT; from ear import hear; from scipy.signal import lfilter
G = np.random.default_rng(21)
def gut(m, d=1.6, t60=1.5, a=.5, pick=.22, soft=3200):
    """A string as physics has it: a burst of noise that runs round and round and loses its edges on the way."""
    f = hz(m); P = SR / f; N_ = int(P - a); fr = P - a - N_; g = 10 ** (-3 / (t60 * (196 / f) ** .35 * f)); n = int(d * SR)
    x = np.zeros(n); b = lp(G.normal(0, 1, N_ + 400), soft, 1)[200:200 + N_]; x[:N_] = b - b.mean(); k = max(1, int(pick * N_)); x = x - .85 * np.concatenate([np.zeros(k), x[:-k]])
    c = (1 - fr) / (1 + fr); den = np.zeros(N_ + 3); den[0] = 1; den[1] = c; den[N_:N_ + 3] -= g * np.convolve([1 - a, a], [c, 1]); return lfilter([1, c], den, x)
def body(y):
    """The wooden box: a few wide resonances."""
    z = y * .55
    for f, q, a in ((128, 3.2, .5), (252, 4, .55), (410, 5, .35), (690, 5, .22), (1180, 6, .16)): z = z + a * bp(y, f - f / q / 2, f + f / q / 2, 1)
    return hp(z, 85)
def string(m, v=1, d=1.6):
    """Two strings a hair apart, a fingertip that lets go."""
    y = body(gut(m, d) + .5 * gut(m + .021, d)); s = bp(nz(.02), 1200, 5200) * np.exp(-T_(.02) * 300) * .12 * np.abs(y).max(); y[:len(s)] += s; return fade(y / np.abs(y).max(), .0008, .15) * v
def strum(C, v=1, down=True, gap=.016): return mixat([(i * gap, string(m, v * (1 - .07 * i))) for i, m in enumerate(C if down else C[::-1])])
Q = .3 # one quaver; six of them to a bar
MEL = [[67, 0, 72, 74, 72, 70], [69, 0, 70, 72, 0, 0], [67, 0, 72, 74, 76, 74], [72, 0, 70, 69, 0, 0], [69, 0, 70, 72, 70, 69], [67, 69, 70, 72, 0, 0]]
C, F, Bb, Gm = [48, 55, 60], [53, 57, 60], [53, 58, 62], [55, 58, 62]
BASS = [(C, C), (F, C), (C, C), (Bb, F), (F, Bb), (Gm, C)]
def song():
    """Domo's own little tune: six bars of 6/8 that end with a step up, as songs in Georgia like to."""
    r = np.random.default_rng(3); L = []
    for b, bar in enumerate(MEL):
        for i, m in enumerate(bar):
            t = (b * 6 + i) * Q + r.uniform(0, .008)
            if m: L.append((t, string(m, .95 if i % 3 == 0 else .74)))
            if i % 3 == 0: L.append((t, strum(BASS[b][i // 3], .4)))
            elif i % 3 == 2 and not (b == 5 and i > 3): L.append((t, strum(BASS[b][i // 3][1:], .2, False, .011)))
            if i in (1, 4) and b < 5: L.append((t, felt(150, .045) * .13))
    L.append((36 * Q, strum([48, 55, 60, 64, 72], .5, True, .035))); return fade(room(mixat(L), .13), .002, .5)
def page(d, seed, lo=1200, hi=7000, crisp=1.6, grains=40, up=.42, wide=.2):
    """A sheet of paper that is lifted, sweeps through the air and settles."""
    r = np.random.default_rng(seed); n = int(d * SR); t = np.linspace(0, 1, n); k = n // 600 + 3
    y = bp(r.normal(0, 1, n), lo, hi, 1) * (np.exp(-((t - up) / wide) ** 2) + .35 * np.exp(-((t - .8) / .07) ** 2) + .25 * np.exp(-((t - .12) / .05) ** 2)) * np.interp(np.arange(n), np.arange(k) * 600, .55 + .45 * r.random(k))
    for i in range(grains): a = int(r.beta(2, 2) * (n - 2400)); q = int(r.uniform(300, 2200)); y[a:a + q] += bp(r.normal(0, 1, q + 200), r.uniform(900, 2600), r.uniform(4000, 8500))[100:100 + q] * np.hanning(q) * r.uniform(.2, 1) * crisp
    return fade(room(lp(y, 7200, 1), .04), .02, .12)
def shut(): return fade(room(mixat([(0, page(.4, 9, grains=16) * .25), (.24, felt(128, .07) * 1.5), (.242, bp(nz(.05), 500, 2200) * np.exp(-T_(.05) * 90) * .3)]), .06), .004, .06)
S = {'panduri': song(), 'page1': page(.8, 1), 'page2': page(.72, 5), 'book': shut()}
if __name__ == '__main__':
    L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in S.items(): v = even_loud(v, .17 if k == 'panduri' else .1); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    sf.write(OUT + 'hobby.wav', np.concatenate(L), SR, subtype='PCM_16'); subprocess.run([ff, '-v', 'error', '-y', '-i', OUT + 'hobby.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', OUT + 'hobby.mp3'], check=True)
    print(json.dumps(M, separators=(',', ':'))); print(os.path.getsize(OUT + 'hobby.mp3'), 'bytes')
    for k, v in S.items(): print(k.ljust(9), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:26]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 5)))
