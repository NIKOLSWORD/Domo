# foley.py : everything that is not a voice: a small kalimba, soft wood, paper, coins, air, and real recordings that are free of rights
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys; sys.path.insert(0, SND + 'src'); from voice import *
E = SND + 'esc/a/'; B = SND + 'blanket/'; pi = np.pi
R = np.random.default_rng(11); T_ = lambda d: np.arange(int(d * SR)) / SR; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def bp(x, a, b, n=2): return sosfilt(butter(n, [a, min(b, SR / 2 - 200)], 'bp', fs=SR, output='sos'), x)
def lp(x, a, n=2): return sosfilt(butter(n, a, 'lp', fs=SR, output='sos'), x)
def hp(x, a, n=2): return sosfilt(butter(n, a, 'hp', fs=SR, output='sos'), x)
def modes(L, d, at=.0015):
    """L: [(Hz, seconds until it has faded, strength)]"""
    t = T_(d); y = sum(a * np.sin(2 * pi * f * t + (i * 1.7 if i else 0)) * np.exp(-6.9 * t / s) for i, (f, s, a) in enumerate(L)); m = max(2, int(at * SR)); y[:m] *= .5 - .5 * np.cos(pi * np.arange(m) / m); return y
def nz(d): return R.normal(0, 1, int(d * SR))
def tine(m, v=1, d=1.3, soft=1):
    """One tine of the kalimba on its little wooden box."""
    f = hz(m); k = (523 / f) ** .45; y = modes([(f, 1.25 * k, 1), (f * 1.0016, 1.0 * k, .28), (f * 2.003, .35 * k, .05), (f * 5.62, .085, .13 / soft), (f * 6.4, .06, .05 / soft)], d, .0022); th = lp(nz(.02), 2600) * np.exp(-T_(.02) * 320) * .10 / soft; b = modes([(196, .09, .22), (330, .05, .1)], .14, .002); y[:len(th)] += th; y[:len(b)] += b; return lp(y, 6500) * v
def wood(f=430, d=.07, v=1): y = modes([(f, d, 1), (f * 2.71, d * .5, .3), (f * 4.9, d * .3, .1)], d * 1.6, .002); c = lp(nz(.008), 2200) * np.exp(-T_(.008) * 500) * .2; y[:len(c)] += c; return lp(y, 3800) * v
def felt(f=170, d=.06): y = modes([(f, d, 1), (f * 1.9, d * .55, .35)], d * 1.7, .004); c = lp(nz(.03), 900) * np.exp(-T_(.03) * 130) * .35; y[:len(c)] += c; return lp(y, 1500)
def air(d, a, b, up=.4, n=1): x = nz(d); t = np.linspace(0, 1, len(x)); f = a * (b / a) ** t; y = np.zeros(len(x)); w = 512; W = np.hanning(w); 
def sweep(d, a, b, peak=.45, q=1.5):
    """Air that moves: noise through a filter whose place glides."""
    x = nz(d); n = len(x); y = np.zeros(n + 1024); w = 512; h = 128; W = np.hanning(w); f = np.fft.rfftfreq(w, 1 / SR)
    for i in range(0, n - w, h): t = i / n; c = a * (b / a) ** t; g = np.exp(-(np.log2(np.maximum(f, 20) / c) * q) ** 2); y[i:i + w] += np.fft.irfft(np.fft.rfft(x[i:i + w] * W) * g) * W
    t = np.linspace(0, 1, n); e = np.where(t < peak, t / peak, (1 - t) / (1 - peak)); return y[:n] * np.sin(e * pi / 2) ** 2
_r = np.random.default_rng(5); _n = int(.42 * SR); ROOM = _r.normal(0, 1, _n) * np.exp(-np.arange(_n) / SR / .075); ROOM[:int(.005 * SR)] = 0; ROOM = bp(ROOM, 220, 3600); ROOM /= np.sqrt((ROOM ** 2).sum())
def room(y, w=.12): return np.pad(y, (0, _n - 1)) + w * fftconvolve(y, ROOM)
def fade(y, a=.004, b=.03): y = y.copy(); m = int(a * SR); k = int(b * SR); y[:m] *= np.linspace(0, 1, m); y[-k:] *= np.linspace(1, 0, k) ** 1.5; return y
def rec(f, a, b, rate=1, lo=80, hi=9000, base=E):
    x, sr = sf.read(base + f, start=0, stop=None); x = x.mean(1) if x.ndim > 1 else x; x = x[int(a * sr):int(b * sr)]; g = np.gcd(int(SR / rate), sr); g = max(g, 1); u, d = int(SR / rate) // g, sr // g; y = resample_poly(x, u, d) if max(u, d) < 4000 else np.interp(np.arange(0, len(x), rate * sr / SR), np.arange(len(x)), x); y = hp(y, lo); y = lp(y, hi); return y / (np.abs(y).max() + 1e-9)
def seq(L): return join([q for p in L for q in p])
def mixat(L, d=None):
    n = max(int(a * SR) + len(y) for a, y in L); o = np.zeros(max(n, int((d or 0) * SR)))
    for a, y in L: i = int(a * SR); o[i:i + len(y)] += y
    return o
def coin(f, v=1): return modes([(f, .5, 1), (f * 1.51, .4, .5), (f * 2.62, .22, .35), (f * 4.07, .1, .2)], .55, .001) * v
def ui():
    H = {}
    for i, f in enumerate((392, 440, 415)): H[f'tap{i+1}'] = wood(f, .055)
    H['soft'] = felt(196, .055); H['tab'] = mixat([(0, felt(196, .05) * .7), (.004, tine(72, .35, .5, 2))]); H['on'] = mixat([(0, tine(67, .7, .5, 1.6)), (.075, tine(72, .9, .8, 1.6))]); H['off'] = mixat([(0, tine(72, .7, .4, 1.6)), (.08, tine(67, .75, .7, 1.8))])
    H['ok'] = mixat([(0, tine(72, .7, .9)), (.07, tine(76, .65, .9)), (.14, tine(79, .85, 1.2))]); H['tick'] = mixat([(0, wood(620, .035) * .45), (.012, tine(72, 1, 1.2))]); H['tick2'] = mixat([(0, wood(760, .03) * .4), (.01, tine(84, .9, .9))]); H['untick'] = mixat([(0, tine(76, .55, .4, 2)), (.085, tine(72, .6, .6, 2))])
    t = T_(.07); H['add'] = mixat([(0, np.sin(2 * pi * np.cumsum(300 + 620 * (t / .07) ** 1.6) / SR) * np.sin(pi * t / .07) ** .7 * .55), (.055, tine(79, .7, .9))])
    H['del'] = mixat([(0, sweep(.24, 2600, 500, .2) * 1.6), (0, bp(nz(.2), 1500, 5200) * np.exp(-T_(.2) * 26) * (R.random(int(.2 * SR)) > .985).astype(float).cumsum() % 2 * .25), (.13, felt(150, .06) * .4)]); H['no'] = mixat([(0, tine(64, .8, .5, 2.4)), (.13, tine(60, .9, .8, 2.4))])
    H['pay'] = mixat([(0, coin(2093, .5)), (.07, coin(2637, .45)), (.16, coin(2349, .4)), (.17, tine(76, .7, 1)), (.25, tine(79, .7, 1.1)), (.34, tine(84, .75, 1.3))]); H['open'] = sweep(.2, 500, 1500, .55, 1.2); H['close'] = sweep(.18, 1400, 450, .35, 1.2); H['note'] = mixat([(0, sweep(.13, 1800, 3800, .4) * .8), (.12, wood(980, .03) * .8), (.125, felt(140, .06) * .8)])
    H['listen'] = mixat([(0, tine(72, .8, .9)), (.1, tine(79, .95, 1.3))]); H['heard'] = mixat([(0, tine(79, .75, .8)), (.11, tine(72, .85, 1.2))]); H['wake'] = mixat([(0, tine(72, .7, .8)), (.09, tine(76, .7, .8)), (.18, tine(79, .75, .9)), (.29, tine(84, .8, 1.4))])
    return {k: trim(fade(room(v, .05 if k[:3] in ('tap', 'sof') else .13)), -46) for k, v in H.items()}
if __name__ == '__main__':
    import os; from ear import hear, level; O = SND + 'out/ui/'; os.makedirs(O, exist_ok=True)
    for k, v in ui().items(): v = v / np.abs(v).max() * .8; sf.write(O + k + '.wav', v, SR); print(k.ljust(8), f'{len(v)/SR:.2f}s rms {level(v)} |', ', '.join(f'{a} {b}' for a, b in hear(v, SR, 5)))
