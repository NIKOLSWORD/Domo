# world.py : the sounds around Domo
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys; sys.path.insert(0, SND + 'src'); from foley import *
def events(f, base=E, win=.02, up=.18, gap=.12):
    """Where single sounds begin in a recording: [(start, end, strength)]"""
    x, sr = sf.read(base + f); x = x.mean(1) if x.ndim > 1 else x; w = int(sr * win); e = np.sqrt(np.maximum(fftconvolve(x ** 2, np.ones(w) / w, 'same'), 0))[::w]; t = e.max() * up; L = []; i = 0
    while i < len(e):
        if e[i] > t:
            j = i
            while j < len(e) and e[max(i, j - int(gap / win)):j + 1].max() > t * .5: j += 1
            L.append((round(max(0, i * win - .03), 2), round(j * win, 2), round(float(e[i:j].max()), 3))); i = j + 1
        else: i += 1
    return L
def loop(y, x):
    """Makes the end run into the beginning without a seam (x seconds of overlap)."""
    n = int(x * SR); a = y[:n]; z = y[-n:]; k = np.linspace(0, 1, n); m = y[n:-n]; return np.concatenate([m, z * np.cos(k * pi / 2) + a * np.sin(k * pi / 2)])
def even(y, w=.6, k=.6):
    """Evens out loud and quiet moments of a background, so that nothing jumps out."""
    n = int(w * SR); e = np.sqrt(np.maximum(fftconvolve(np.pad(y ** 2, n, 'reflect'), np.hanning(n) / np.hanning(n).sum(), 'same'), 0)[n:-n]) + 1e-6; return y * (np.median(e) / e) ** k
def world():
    H = {}; ev = events('4-117627-A-25.wav'); 
    for i, (a, b, s) in enumerate([q for q in ev if q[1] - q[0] > .1][:4]): H[f'snow{i+1}'] = fade(rec('4-117627-A-25.wav', a, min(b, a + .34), .82, 160, 5200), .004, .08)
    ev = events('4-117630-A-25.wav', up=.3); 
    for i, (a, b, s) in enumerate([q for q in ev if q[1] - q[0] > .08][:4]): H[f'grass{i+1}'] = fade(rec('4-117630-A-25.wav', a, min(b, a + .26), .95, 140, 3600), .006, .1)
    H['land'] = mixat([(0, felt(96, .13)), (.004, lp(nz(.12), 700) * np.exp(-T_(.12) * 34) * .5)]); H['hop'] = mixat([(0, np.sin(2 * pi * np.cumsum(np.linspace(210, 420, int(.09 * SR))) / SR) * np.sin(pi * np.linspace(0, 1, int(.09 * SR))) * .6)])
    H['pat1'] = mixat([(0, felt(150, .07)), (.002, lp(nz(.05), 1800) * np.exp(-T_(.05) * 70) * .35)]); H['pat2'] = mixat([(0, felt(178, .06)), (.002, lp(nz(.05), 2000) * np.exp(-T_(.05) * 80) * .35)])
    for i, (a, b) in enumerate(((.45, .86), (1.25, 1.62), (2.1, 2.5))): H[f'munch{i+1}'] = fade(rec('3-169907-A-29.wav', a, b, 1.12, 150, 7000), .01, .06)
    H['gulp'] = fade(rec('3-145387-A-29.wav', .46, 1.0, 1.25, 120, 4000), .01, .08)
    fl = bp(nz(.55), 120, 1500) * (np.exp(-T_(.55) * 7) * (1 - np.exp(-T_(.55) * 45))); H['lampon'] = mixat([(0, fade(rec('1-17808-A-12.wav', 1.0, 1.25, 1, 900, 8000), .002, .1) * .35), (.05, fl / np.abs(fl).max()), (.16, tine(72, .55, 1.0)), (.25, tine(76, .5, 1.1)), (.34, tine(79, .5, 1.3))]); H['lampoff'] = mixat([(0, sweep(.22, 1500, 380, .2) * 1.5), (.02, tine(67, .35, .5, 2.4))])
    H['umb'] = mixat([(0, sweep(.13, 500, 2600, .7) * 1.1), (.1, felt(120, .09)), (.1, bp(nz(.16), 350, 2600) * np.exp(-T_(.16) * 24) * .9)]); H['canvas'] = loop(even(rec('2-117625-A-10.wav', .1, 4.9, 1, 120, 7000)), .5); H['thunder'] = fade(rec('4-161519-A-19.wav', .8, 4.8, .9, 40, 1500), .05, 1.6)
    x, sr = sf.read(B + 'wind.ogg'); H['wind'] = loop(even(rec('wind.ogg', 4, 10.4, 1, 110, 4500, B), .9, .5), .8); H['gust'] = mixat([(0, sweep(1.7, 260, 900, .45, 1.1)), (.1, sweep(1.5, 500, 1900, .5, 1.6) * .35)])
    H['flump'] = mixat([(0, lp(nz(.4), 900) * np.exp(-T_(.4) * 13) * (1 - np.exp(-T_(.4) * 160))), (.0, felt(84, .13) * .9), (.05, bp(nz(.4), 1800, 6000) * np.exp(-T_(.4) * 9) * .06)]); H['brush'] = mixat([(i * .085, sweep(.11, 2200 + 300 * (i % 2), 3600, .5) * (.9 - i * .09)) for i in range(7)])
    n = int(.85 * SR); t = np.linspace(0, 1, n); f = 1250 * (330 / 1250) ** (t ** 1.25); H['fall'] = np.sin(2 * pi * np.cumsum(f * (1 + .012 * np.sin(2 * pi * 9 * t))) / SR) * np.sin(pi * np.clip(t, 0, 1) ** .6) ** .8 * .55 + bp(nz(.85), 500, 2200) * .02
    g = sum(mixat([(a, modes([(q, .3, .5), (q * 2.7, .16, .3)], .34, .001))], .7)[:int(.7 * SR)] for a, q in ((.03, 1720), (.075, 2210), (.13, 1890), (.2, 2480))); H['thud'] = mixat([(0, modes([(58, .4, 1), (93, .26, .6), (147, .15, .35)], .5, .003)), (0, lp(nz(.3), 500) * np.exp(-T_(.3) * 18) * .8), (0, g * .07)]); H['fopen'] = mixat([(0, bp(nz(.05), 260, 1300) * np.exp(-T_(.05) * 60) * 1.1), (.012, felt(110, .1) * .8), (.05, sweep(.5, 300, 850, .3, 1.1) * .35), (.1, g * .05), (.12, tine(79, .28, 1.2, 2)), (.2, tine(84, .24, 1.2, 2))]); H['fshut'] = mixat([(0, sweep(.12, 700, 300, .8) * .3), (.1, modes([(88, .2, 1), (141, .12, .5)], .3, .003)), (.1, lp(nz(.12), 1200) * np.exp(-T_(.12) * 50) * .6), (.13, g * .04)])
    sc = bp(nz(1.0), 180, 1100); k = np.repeat(R.uniform(.35, 1, 60), int(SR / 60) + 1)[:len(sc)]; H['push'] = fade(sc * lp(k, 60) * np.sin(pi * np.linspace(0, 1, len(sc))) ** .5, .05, .2)
    for i, q in enumerate((250, 205)): t = T_(.26); H[f'ball{i+1}'] = np.sin(2 * pi * np.cumsum(q * (1 + .55 * np.exp(-t * 30))) / SR) * np.exp(-t * 17) * (1 - np.exp(-t * 700)) + lp(nz(.26), 900) * np.exp(-t * 70) * .25
    H['meow1'] = fade(rec('2-110011-A-5.wav', .02, .95, 1.12, 250, 7500), .01, .12); H['meow2'] = fade(rec('5-214759-A-5.wav', 0, .8, 1.12, 250, 7500), .01, .12); H['meow3'] = fade(rec('5-177614-A-5.wav', .34, 1.2, 1.15, 250, 7500), .01, .15); H['purr'] = loop(even(rec('4-183882-A-28.wav', .2, 4.9, 1.2, 60, 1100), .8, .35), .4)
    c = [modes([(q, .16, 1), (q * 1.47, .12, .7), (q * 2.09, .07, .5), (q * 2.9, .04, .3)], .2, .0008) for q in (4300, 5150, 4720, 5480)]; H['coins'] = mixat([(0, c[0] * .6), (.045, c[1] * .4), (.12, c[2] * .55), (.17, c[3] * .3), (.26, c[1] * .3)]); H['bell'] = mixat([(i * .15, modes([(1568, .7, 1), (1568 * 2.76, .35, .4), (1568 * 5.4, .12, .2)], .8, .0012) * (.8 if i % 2 else 1)) for i in range(5)])
    pc = [sweep(.07 + .03 * R.random(), 2600, 4200, .5, 1.8) * R.uniform(.6, 1) for _ in range(9)]; H['pencil'] = mixat([(i * .105 + .02 * R.random(), q) for i, q in enumerate(pc)]); bb = [np.sin(2 * pi * np.cumsum(q * (1 + 1.1 * (T_(.05) / .05) ** 2)) / SR) * np.exp(-T_(.05) * 55) for q in R.uniform(230, 520, 16)]; H['pot'] = mixat([(float(a), b * R.uniform(.35, 1)) for a, b in zip(np.sort(R.uniform(0, 1.7, 16)), bb)])
    H['cloth'] = mixat([(a, sweep(.16, 900, 2600, .4) * v) for a, v in ((0, .8), (.13, 1), (.3, .7), (.42, .9), (.6, .6))]); H['twinkle'] = mixat([(i * .062, tine(m, .5 - i * .035, .9, 1.4)) for i, m in enumerate((72, 76, 79, 81, 84, 88, 91))]); H['popper'] = mixat([(0, bp(nz(.06), 500, 5000) * np.exp(-T_(.06) * 90) * 1.4), (.0, felt(190, .06)), (.04, sum(mixat([(a, bp(nz(.012), 3000, 8000) * .12)], .6)[:int(.6 * SR)] for a in R.uniform(0, .55, 22)))])
    H['pop1'] = np.sin(2 * pi * np.cumsum(520 + 900 * (T_(.045) / .045) ** 2) / SR) * np.sin(pi * np.linspace(0, 1, int(.045 * SR))) ** .6; H['pop2'] = np.sin(2 * pi * np.cumsum(680 + 1100 * (T_(.04) / .04) ** 2) / SR) * np.sin(pi * np.linspace(0, 1, int(.04 * SR))) ** .6; H['splat'] = mixat([(0, lp(nz(.2), 1500) * np.exp(-T_(.2) * 32)), (0, felt(140, .06) * .8), (.02, bp(nz(.25), 2500, 7000) * np.exp(-T_(.25) * 18) * .12)]); H['throw'] = sweep(.2, 700, 1900, .5, 1.3)
    a, b = [q for q in events('2-76408-B-22.wav', up=.4)][0][:2]; H['clap'] = fade(rec('2-76408-B-22.wav', a, a + .3, .92, 180, 7000), .002, .15)
    H['boom1'] = fade(rec('1-160563-A-48.wav', 0, 3.0, 1, 50, 7000), .01, .8); H['boom2'] = fade(rec('2-117615-B-48.wav', .3, 3.2, 1, 50, 7000), .01, .8)
    dry = ('canvas', 'wind', 'purr', 'thunder', 'boom1', 'boom2', 'meow1', 'meow2', 'meow3', 'gust'); return {k: (v if k in dry else trim(fade(room(v, .1), .002, .03), -46)) for k, v in H.items()}
if __name__ == '__main__':
    import os; from ear import hear, level; O = SND + 'out/world/'; os.makedirs(O, exist_ok=True)
    for k, v in world().items(): v = v / np.abs(v).max() * .8; sf.write(O + k + '.wav', v, SR); print(k.ljust(8), f'{len(v)/SR:.2f}s rms {level(v)} |', ', '.join(f'{a[:26]} {b}' for a, b in hear(v, SR, 5)))
