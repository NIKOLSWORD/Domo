# steps.py : steps, pencil, snowball, and the dance tunes
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys; sys.path.insert(0, SND + 'src'); from foley import *
def crunch(d, rate, lo, hi, seed, press=.35, dull=1.0):
    """Snow or grass under a small foot: many tiny grains that break while the weight comes down."""
    r = np.random.default_rng(seed); n = int(d * SR); y = np.zeros(n + 2000); t = 0
    while t < d:
        p = t / d; e = np.sin(np.pi * min(1, p / press) / 2) ** 1.5 if p < press else np.exp(-(p - press) * 5.5); m = int(r.uniform(.002, .009) * SR); g = r.normal(0, 1, m) * np.exp(-np.arange(m) / m * 4); i = int(t * SR); y[i:i + m] += g * e * r.uniform(.25, 1) ** 1.6; t += r.exponential(1 / rate)
    y = bp(y, lo, hi, 1); b = felt(92, .07) * .5 * dull; k = int(press * d * .55 * SR); y = y / np.abs(y).max(); y[k:k + len(b)] += b; return y
def snow(i): return crunch(.24 + .02 * i, 620, 500, 4800, 40 + i, .42)
def grass(i): return lp(crunch(.17 + .015 * i, 900, 900, 3600, 60 + i, .3, .8), 4200)
def pencil():
    r = np.random.default_rng(4); L = []; t = 0
    for i in range(9): d = r.uniform(.07, .14); n = int(d * SR); x = r.normal(0, 1, n) * (.55 + .45 * np.repeat(r.random(n // 60 + 1), 60)[:n]); L.append((t, bp(x, 1500, 6200, 1) * np.sin(np.pi * np.linspace(0, 1, n)) ** .6 * r.uniform(.5, 1))); t += d + r.uniform(.02, .06)
    return mixat(L)
def tune(kind):
    """Four bars on the kalimba with soft hands on the box."""
    if kind == 'dance': bpm = 112; mel = [(0, 77), (1, 81), (2, 84), (3, 81), (4, 86), (5, 84), (6, 81), (7, 77), (8, 79), (9, 81), (10, 79), (11, 76), (12, 77), (14, 84), (15, 84)]; bass = [(0, 53), (4, 50), (8, 55), (12, 53), (14, 48)]; hi = [(2, 72), (6, 74), (10, 72), (13, 69)]
    else: bpm = 116; mel = [(0, 81), (1, 81), (2, 81), (4, 81), (5, 81), (6, 81), (8, 81), (9, 84), (10, 77), (11.5, 79), (12, 81)]; bass = [(0, 53), (2, 57), (4, 53), (6, 57), (8, 53), (10, 57), (12, 53), (14, 48)]; hi = [(3, 72), (7, 72), (13, 77), (14, 72), (15, 77)]
    q = 60 / bpm / (1 if kind != 'dance' else 1); u = q * (.5 if kind == 'dance' else 1) ; u = q / 1 if kind != 'dance' else q * .7467; L = [(b * u, tine(m, .9, 1.1)) for b, m in mel] + [(b * u, tine(m, .75, 1.2, 1.5)) for b, m in bass] + [(b * u, tine(m, .35, .8, 2)) for b, m in hi]
    for b in range(16): L.append((b * u, (felt(120, .06) * .5 if b % 4 == 0 else wood(520 if b % 2 else 400, .03, .16 if b % 2 else .24))))
    if kind != 'dance':
        for b in range(16): L.append((b * u, bp(nz(.05), 5000, 11000, 1) * np.exp(-T_(.05) * 70) * .10))
    return mixat(L)[:int((16 * u + .9) * SR)]
def snowball(): return mixat([(0, crunch(.16, 900, 500, 4200, 90, .15)), (0, felt(130, .07) * .8)])
if __name__ == '__main__':
    from ear import hear, level; import os; O = SND + 'out/steps/'; os.makedirs(O, exist_ok=True)
    W = {'snow-walk': mixat([(i * .42, snow(i % 4)) for i in range(5)]), 'grass-walk': mixat([(i * .42, grass(i % 4)) for i in range(5)]), 'pencil': pencil(), 'dance': tune('dance'), 'jingle': tune('jingle'), 'snowball': snowball()}
    for k, v in W.items(): v = fade(room(v, .08)); v = v / np.abs(v).max() * .8; sf.write(O + k + '.wav', v, SR); print(k.ljust(10), f'{len(v)/SR:.2f}s rms {level(v)} |', ', '.join(f'{a[:26]} {b}' for a, b in hear(v, SR, 6)))
