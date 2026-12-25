# treats.py : what Domo's ten later snacks sound like. Most of it is calculated, his voice comes from the same syllables as before.
# SND=<folder with the recordings> python3 treats.py   ->   out/packs/treats.mp3 and its map
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, subprocess; sys.path[:0] = [SND + 'src', os.path.dirname(os.path.abspath(__file__))]; from foley import *; from voice import say, join, bus, trim; from ear import hear
Q = np.random.default_rng(23)
def crisp(d=.26, n=16, lo=1500, hi=6200, thud=.5, first=1.0):
    """Something crisp breaks: a snap, then many small cracks."""
    L = [(0, modes([(300, .05, thud), (720, .03, thud * .5)], .08, .0006))]
    for i in range(n):
        t = 0 if i == 0 else d * Q.beta(1.1, 2.6); a = (first if i == 0 else Q.uniform(.18, .75)) * np.exp(-2.2 * t / d); f = Q.uniform(lo, hi); L.append((t, a * modes([(f, .016, .7), (f * 1.37, .010, .5), (f * .52, .02, .4)], .035, .0003))); c = hp(nz(.012), 1300) * np.exp(-T_(.012) * 420); L.append((t, .34 * a * c))
    return lp(mixat(L), 7200)
def bites():
    """Real bites (Eating Oatmeal by qubodup, CC0), quicker, so that they come from a small mouth; real gravel for what rustles in the bucket."""
    import world as W; f, g = '3-169907-A-29.wav', '4-117627-A-25.wav'; ev = [q for q in W.events(f, up=.25, gap=.06) if q[1] - q[0] > .05][:4]; eg = [q for q in W.events(g, up=.25, gap=.06) if q[1] - q[0] > .05][:4]
    def one(f, q, rate, d, k=7): y = rec(f, max(0, q[0] - .01), min(4.98, q[0] + .02 + d * rate), rate, 420, 9000); return y * np.exp(-np.arange(len(y)) / SR * k)
    H = {'crisp1': mixat([(0, one(f, ev[0], 1.5, .3, 6)), (0, .3 * crisp(.06, 5))]), 'crisp2': mixat([(0, one(f, ev[1], 1.4, .3, 6)), (0, .25 * crisp(.05, 4, 1200, 5000, .7))]), 'nib': mixat([(i * .13, a * one(f, ev[j % len(ev)], 2.1, .13, 12)) for i, (j, a) in enumerate(((2, .85), (0, .7), (1, .9)))])}
    H['rattle'] = hp(lp(mixat([(i * .07, (.95 - .12 * i) * one(g, eg[(i * 3 + 1) % len(eg)], 1.8 + .12 * (i % 3), .15, 11)) for i in range(5)]), 6000), 750); H['pour'] = lp(mixat([(i * .1, (1 - .07 * i) * one(g, eg[(i * 3 + 1) % len(eg)], 1.7 + .1 * (i % 3), .2, 9)) for i in range(11)]), 5600); return H
def hiss(d, lo, hi, a=.05, b=.4): x = bp(nz(d), lo, hi); t = np.linspace(0, d, len(x)); return x / np.abs(x).max() * np.clip(t / a, 0, 1) * np.clip((d - t) / b, 0, 1) ** 1.4
def glide(F, d, H=((1, 1), (2, .16), (3, .05)), vib=(0, 0)): t = T_(d); f = curve(F, len(t)) * (1 + vib[0] * np.sin(2 * pi * vib[1] * t)); p = 2 * pi * np.cumsum(f) / SR; return sum(a * np.sin(k * p) for k, a in H)
def ticks(d, n, lo, hi, v=1, fall=.6):
    """Light things in a paper bucket."""
    L = []
    for i in range(n): t = d * i / n + Q.uniform(0, d / n * .8); a = v * Q.uniform(.4, 1) * (1 - fall * t / d); c = bp(nz(.03), lo, hi) * np.exp(-T_(.03) * Q.uniform(160, 330)); L.append((t, a * c / np.abs(c).max())); L.append((t, .3 * a * modes([(Q.uniform(500, 900), .03, 1)], .05, .001)))
    return mixat(L, d + .06)
def slip():
    """What a banana peel does: a squish, and a whistle on the way down. And how he whistles when he hopes that nobody saw it."""
    H = {}
    d = .2; t = T_(d); q = sweep(d, 420, 1900, .5, 2.4); H['squish'] = mixat([(0, .8 * q / np.abs(q).max() * np.sin(pi * t / d) ** .5), (0, .5 * hiss(d, 700, 3200, .02, .12)), (.02, .5 * wood(330, .05))])
    d = .62; w = glide([(0, 1720), (.7, 980), (1, 760)], d, ((1, 1), (2, .07)), (.004, 7)); H['fallw'] = w * curve([(0, 0), (.12, .7), (.85, 1), (1, 0)], len(w)) + .05 * hiss(d, 900, 2600, .1, .1)
    def note(f0, f1, d): w = glide([(0, f0), (.25, f1), (1, f1 * .985)], d, ((1, 1), (2, .05)), (.007, 6.2)); return w * curve([(0, 0), (.1, 1), (.75, .8), (1, 0)], len(w)) + .1 * bp(nz(d), f1 * .9, f1 * 1.12)[:len(w)] * curve([(0, 0), (.1, 1), (1, 0)], len(w))
    H['whistle'] = mixat([(0, note(hz(86), hz(88), .2)), (.23, note(hz(88), hz(91), .2)), (.46, note(hz(91), hz(88), .3)), (.86, note(hz(88), hz(84), .26)), (1.16, note(hz(83), hz(86), .42))]); return H
def world():
    H = {}
    H.update(bites())
    # a kettle that wants to be heard: first steam, then the whistle climbs
    d = 2.5; w = glide([(0, 820), (.18, 1130), (.36, 1480), (.8, 1560), (1, 1180)], d, ((1, 1), (2, .1), (3, .03)), (.011, 8.5)); e = curve([(0, 0), (.16, .5), (.34, 1), (.84, .95), (1, 0)], len(w)); s = hiss(d, 2200, 8200, .25, .5); s2 = bp(nz(d), 1250, 1800); H['kettle'] = .62 * w * e + .34 * s + .16 * s2 / np.abs(s2).max() * e
    # fire comes out of the chimney
    f = sweep(.55, 260, 900, .35, 1) ; f = f / np.abs(f).max(); r = lp(nz(2.0), 460); r = r / np.abs(r).max(); t = T_(2.0); r *= np.clip(t / .12, 0, 1) * np.clip((2 - t) / .7, 0, 1) * (.7 + .3 * np.sin(2 * pi * 11 * t + 2 * np.sin(2 * pi * 3.1 * t))); H['flame'] = mixat([(0, f), (.12, .9 * r), (.2, .24 * ticks(1.5, 14, 900, 4200))])
    # a seed on its way, and where it lands
    t = T_(.05); H['ptoo'] = mixat([(0, .9 * np.sin(2 * pi * np.cumsum(260 + 760 * (t / .05) ** 1.4) / SR) * np.sin(pi * t / .05) ** .8), (.012, .8 * hiss(.09, 900, 4200, .004, .08))]); H['seed'] = mixat([(0, wood(1500, .022, .9)), (.075, wood(1720, .018, .45)), (.13, wood(1840, .014, .22))])
    # cheese: the pull creaks, the end snaps
    d = .95; t = T_(d); f = curve([(0, 46), (.5, 78), (1, 150)], len(t)); p = np.cumsum(f * (1 + .05 * Q.normal(0, 1, len(t)).cumsum() / np.sqrt(len(t)))) / SR; z = np.where(np.diff(np.floor(p), prepend=0) > 0, 1.0, 0); k = modes([(640, .03, 1), (1150, .022, .7), (1900, .014, .3)], .045, .0004); y = fftconvolve(z, k)[:len(t)]; H['pull'] = lp(y / np.abs(y).max() * curve([(0, .15), (.6, .7), (1, 1)], len(t)), 3600)
    d = .42; t = T_(d); tw = np.sin(2 * pi * np.cumsum(170 + 420 * np.exp(-t * 11)) / SR) * np.exp(-t * 9) + .4 * np.sin(2 * pi * np.cumsum(350 + 880 * np.exp(-t * 11)) / SR) * np.exp(-t * 14); H['snap'] = mixat([(0, .9 * crisp(.03, 3, 1200, 3000, .4)), (.004, tw * (1 + .5 * np.sin(2 * pi * 31 * t)))])
    # the banana rings
    b = mixat([(i * .044, (.95 if i % 2 else .8) * tine(84 if i % 2 else 79, 1, .5, 1.4)) for i in range(9)]); H['ring'] = mixat([(0, b), (.56, b)])
    H['plink'] = modes([(2210, .3, 1), (3620, .16, .4), (5870, .08, .22), (980, .05, .4)], .34, .0006)
    d = .26; q = glide([(0, 760), (.5, 1180), (1, 1420)], d, ((1, 1), (2, .4), (3, .18))); t = T_(d); H['rub'] = q * (.45 + .55 * np.clip(np.sin(2 * pi * 47 * t), 0, 1)) * np.sin(pi * t / d) + .25 * hiss(d, 1500, 5000, .05, .1)
    d = .5; q = sweep(d, 520, 2300, .75, 2.2); t = T_(d); q = q / np.abs(q).max(); H['slurp'] = mixat([(0, q * (.45 + .55 * np.clip(np.sin(2 * pi * (24 + 14 * t / d) * t), 0, 1))), (.47, .8 * wood(520, .05))])
    x = bp(nz(.42), 700, 4600); g = np.interp(np.arange(len(x)), np.linspace(0, len(x), 70), Q.uniform(.1, 1, 70) ** 1.5); H['peel'] = x / np.abs(x).max() * g * np.sin(pi * np.linspace(0, 1, len(x)) ** .7) ** .6
    H['ice'] = mixat([(i * .06, (.9 - .07 * i) * modes([(hz(m), .5, 1), (hz(m) * 2.76, .16, .3), (hz(m) * 5.4, .05, .12)], .6, .0008)) for i, m in enumerate((100, 98, 95, 93, 91, 88))] + [(.05, .3 * crisp(.4, 16, 2600, 7000, .1, .4))]); H['steam'] = hiss(1.1, 1900, 7600, .13, .85)
    H.update(slip())
    return {k: trim(fade(room(v, .05 if k in ('crisp1', 'crisp2', 'nib', 'rub', 'ptoo') else .1)), -46) for k, v in H.items()}
def talk():
    H = {}
    H['hot'] = join([say('f-ah', .2, [(0, 560), (.4, 640), (1, 560)], 0, .6, breath=.3)] + [q for i in range(5) for q in (.045, say('f-ha', .1, [(0, 590 - 14 * i), (1, 500 - 14 * i)], .02, .85, breath=.42, amp=[(0, .7), (.3, 1), (1, .1)]))])
    H['sour'] = join([say('f-eeh', .62, [(0, 470), (.25, 600), (.7, 560), (1, 430)], .05, .9, breath=.2, vib=(.05, 13), small=1.44, amp=[(0, .5), (.3, 1), (1, .2)])]); H['ow'] = join([say('f-ow', .24, [(0, 600), (1, 430)], 0, .8, breath=.2), .05, say('f-ow', .36, [(0, 640), (.4, 560), (1, 360)], 0, .95, breath=.2, vib=(.03, 8))])
    H['whoaoa'] = join([say('f-whoa', .42, [(0, 400), (.5, 640), (1, 470)], 0, .9, breath=.15), say('f-oh', .3, [(0, 470), (.5, 690), (1, 500)], .01, .95, breath=.15), say('f-ah', .52, [(0, 500), (.3, 760), (1, 620)], .01, 1, breath=.2, vib=(.05, 11), amp=[(0, .8), (.4, 1), (1, .2)])])
    H['hello'] = say('f-hello', .6, [(0, 400), (.35, 450), (.6, 420), (1, 660)], vib=(.01, 6)); H['yummy'] = say('f-yummy', .62, [(0, 420), (.3, 560), (.6, 520), (1, 380)], vib=(.012, 6)); H['blow'] = say('f-hoo', .42, [(0, 340), (1, 300)], .2, .8, breath=.95, voiced=False, amp=[(0, .2), (.35, 1), (1, .05)])
    return {k: trim(bus(v)) for k, v in H.items()}
if __name__ == '__main__':
    import final as F; O = SND + 'out/packs/'; D = {**talk(), **world()}; L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in D.items(): v = F.even_loud(v); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    x = np.concatenate(L); sf.write(O + 'treats.wav', x, SR, subtype='PCM_16'); subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'treats.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', O + 'treats.mp3'], check=True); print(len(M), 'sounds', f'{at:.1f}s', os.path.getsize(O + 'treats.mp3') // 1024, 'KB'); json.dump(M, open(O + 'treats.json', 'w'), separators=(',', ':')); print(json.dumps(M, separators=(',', ':')).replace('"', ''))
    for k, v in D.items(): print(k.ljust(8), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:24]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 5)))
