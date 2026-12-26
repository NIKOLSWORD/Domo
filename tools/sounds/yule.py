# yule.py : the holidays: presents that rattle, the lid that comes off, the golden bell on the tree, sparklers, and what Domo says when no outfit is right.
# All of it is calculated from the same syllables and noises as before. SND=<folder with the recordings> python3 yule.py   ->   out/packs/yule.mp3 and its map
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, subprocess; sys.path[:0] = [SND + 'src', os.path.dirname(os.path.abspath(__file__))]; from foley import *; from voice import say, join, bus, trim; from ear import hear
Q = np.random.default_rng(31)
def talk():
    H = {}
    def no(f, d, fall=.7, v=.02): return join([say('f-na', .085, [(0, f * .9), (1, f)], .02, .3, breath=.08, amp=[(0, .5), (1, 1)]), -.022, say('f-mo', d, [(0, f), (.22, f * 1.12), (.6, f), (1, f * fall)], .34, .95, breath=.12, vib=(v, 6.2), amp=[(0, .95), (.3, 1), (.8, .8), (1, .15)])])
    H['noo1'] = no(500, .74, .62); H['noo2'] = join([no(560, .17, .85, 0), .05, no(520, .17, .85, 0), .05, no(610, .52, .6)]); H['noo3'] = no(590, .5, .72, .035)
    def ho(f, d): return join([say('f-ha', .05, [(0, f * .96), (1, f)], 0, .2, breath=.6, amp=[(0, .3), (1, .9)]), -.02, say('f-mo', d, [(0, f), (.3, f * 1.1), (1, f * .86)], .42, .8, breath=.2, small=1.36, amp=[(0, 1), (.35, 1), (1, .08)])])
    H['hoho'] = join([ho(470, .125), .045, ho(452, .125), .045, ho(430, .125), .07, ho(490, .2)])
    return {k: trim(bus(v)) for k, v in H.items()}
def world():
    H = {}
    # wooden blocks in a cardboard box, shaken twice
    def shake(seed, n, d, lo, hi):
        r = np.random.default_rng(seed); L = []
        for j in range(2):
            for i in range(n): t = j * d + r.beta(1.2, 1.9) * d * .8; L.append((t, wood(r.uniform(lo, hi), r.uniform(.03, .055), r.uniform(.35, 1)))); L.append((t + .003, r.uniform(.25, .6) * felt(r.uniform(140, 210), .05)))
            L.append((j * d, .25 * bp(nz(.12), 500, 2200) * np.exp(-T_(.12) * 30)))
        return mixat(L)
    H['rattle1'] = shake(5, 6, .2, 360, 820); H['rattle2'] = shake(9, 5, .18, 420, 900)
    # the lid: it sticks for a moment, then it is off
    d = .16; f = sweep(d, 500, 2100, .8, 1.6); t = T_(.09); H['lid'] = mixat([(0, .45 * f / np.abs(f).max()), (.12, .9 * np.sin(2 * pi * np.cumsum(240 + 420 * (t / .09) ** 1.5) / SR) * np.sin(pi * t / .09) ** .7), (.125, .8 * felt(170, .08)), (.15, .3 * bp(nz(.3), 1300, 5200) * np.exp(-T_(.3) * 14) * np.interp(np.arange(int(.3 * SR)), np.linspace(0, int(.3 * SR), 40), Q.uniform(.1, 1, 40)))])
    # a small golden bell on a ribbon
    ding = lambda v, k=1: modes([(2350 * k, .62, 1), (2362 * k, .5, .5), (3870 * k, .32, .42), (5960 * k, .16, .2), (8100 * k, .07, .1)], .7, .0008) * v
    H['jingle'] = lp(mixat([(0, ding(.9)), (.085, ding(.5, 1.004)), (.19, ding(.75)), (.29, ding(.38, 1.006)), (.43, ding(.5)), (.6, ding(.22, 1.003))]), 8200)
    # a sparkler: fine dry crackle over a breath of hiss; its end runs into its beginning
    d = 3.0; n = int(d * SR); y = np.zeros(n + SR // 4)
    for i in range(520):
        a = int(Q.uniform(0, d) * SR); m = int(Q.uniform(.003, .012) * SR); c = Q.normal(0, 1, m) * np.exp(-np.arange(m) / m * 4.5) * Q.uniform(.12, 1) ** 2.2; y[a:a + m] += c
    y[:SR // 4] += y[n:]; y = y[:n]; s = nz(d + .25); s[:SR // 4] = s[:SR // 4] * np.linspace(0, 1, SR // 4) ** .5 + s[n:n + SR // 4] * np.linspace(1, 0, SR // 4) ** .5; s = s[:n]; g = .75 + .25 * np.sin(2 * pi * np.arange(n) / n * 5) * np.sin(2 * pi * np.arange(n) / n * 2); z = np.tile(.9 * bp(np.tile(y, 3), 2300, 9000)[n:2 * n] + .055 * g * bp(np.tile(s, 3), 2600, 7600)[n:2 * n], 1); H['sizzle'] = z
    e = lambda k, v: v if k == 'sizzle' else trim(fade(room(v, .07 if k[:3] in ('rat', 'lid') else .12)), -46)
    return {k: e(k, v) for k, v in H.items()}
if __name__ == '__main__':
    import final as F; O = SND + 'out/packs/'; D = {**talk(), **world()}; L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in D.items(): v = v if k == 'sizzle' else F.even_loud(v); v = v / np.abs(v).max() * .6 if k == 'sizzle' else v; M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    x = np.concatenate(L); sf.write(O + 'yule.wav', x, SR, subtype='PCM_16'); subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'yule.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', O + 'yule.mp3'], check=True); print(len(M), 'sounds', f'{at:.1f}s', os.path.getsize(O + 'yule.mp3') // 1024, 'KB'); json.dump(M, open(O + 'yule.json', 'w'), separators=(',', ':')); print(json.dumps(M, separators=(',', ':')).replace('"', ''))
    for k, v in D.items(): print(k.ljust(8), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:24]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 5)))
