# pets.py : the pack world/s4/pets.mp3: the cat at play and the animals that visit Domo
#   Sources: recordings that are free of rights (E), sounds made for Domo with ElevenLabs (L, see README.md for the wording) and a few that are computed here.
#   SND=<folder with the recordings> python3 pets.py      writes out/packs/pets.mp3 and pets.json (the line for MAP in world/src/domo-sound.js)
import os, sys, json, subprocess; SND = os.environ.get('SND', os.getcwd()) + '/'
sys.path.insert(0, SND + 'src'); sys.path.insert(0, SND + 'py'); from foley import *
G = np.random.default_rng(21)
def norm(y, v=.8): return y / (np.abs(y).max() + 1e-9) * v
def osc(f, d, harm=((1, 1),), at=.01, out=.03):
    """A voice from a list of pitches (Hz) spread over d seconds."""
    n = int(d * SR); x = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(f)), f); p = 2 * pi * np.cumsum(x) / SR; return fade(sum(a * np.sin(k * p) for k, a in harm), at, out)
def env(y, pts): t = np.linspace(0, 1, len(y)); return y * np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
L_ = SND + 'el/'
def el(f, a, b, rate=1, lo=80, hi=9000, i=.006, o=.05): return norm(fade(rec(f + '.wav', a, b, rate, lo, hi, base=L_), i, o))
def hits(f, n, d=.09, gap=.12, lo=200, hi=9000):
    """The n clearest single strokes of a recording: each one alone, d seconds long."""
    x, sr = sf.read(L_ + f + '.wav'); x = x if x.ndim == 1 else x.mean(1); w = int(.004 * sr); e = np.array([np.sqrt(np.mean(x[k:k + w] ** 2)) for k in range(0, len(x) - w, w)]); out = []; q = e.copy()
    while len(out) < n and q.max() > 0:
        k = int(q.argmax()); t = k * .004; a = max(0, int((t - .05) / .004)); before = e[a:max(a + 1, k - 3)].mean() if k > 4 else 1; q[max(0, k - int(gap / .004)):k + int(gap / .004)] = 0
        if before < .3 * e[k] and t + d < len(x) / sr: out.append(t)
    return [el(f, max(0, t - .008), t + d, 1, lo, hi, .002, .04) for t in out]
def cat():
    H = {}
    def trill(f, a, b, rate, hz_, deep):
        y = el(f, a, b, rate, 260, 8000, .01, .07); n = len(y); t = np.arange(n) / SR; r = np.clip(1 - np.linspace(0, 1, n) * 1.6, 0, 1); return y * (1 - deep * r * (.5 + .5 * np.sin(2 * pi * hz_ * t)) ** .7)
    H['mrrp1'] = trill('small-kitten-chirrup-b', .34, .92, 1, 26, .4); H['mrrp2'] = trill('small-kitten-chirrup-b', .36, .84, 1.16, 30, .5)
    H['kchoo'] = mixat([(0, el('kitten-sneezing-once-a', .3, .9, 1.12, 300, 9500, .02, .06)), (.27, norm(bp(nz(.13), 1800, 8200) * np.exp(-T_(.13) * 26), .5))]); H['kyawn'] = el('small-cat-yawning-a', .6, 1.3, .95, 150, 8500, .06, .1)
    for i, y in enumerate(hits('cat-drinking-water-b', 3, .11, .12, 150, 3000)): H[f'lap{i + 1}'] = y
    H['bowl'] = mixat([(0, felt(150, .07) * .7), (.004, modes([(1460, .34, .5), (2230, .22, .3), (3710, .12, .16), (5230, .07, .08)], .36) * .5)])
    for i, f in enumerate((128, 152)): H[f'wool{i + 1}'] = mixat([(0, felt(f, .075)), (0, lp(bp(nz(.09), 300, 2200) * np.exp(-T_(.09) * 42), 1700) * .16)])
    return H
def bird():
    H = {}; f = '3-181132-A-14.wav'; s = '2-122616-A-14.wav'
    H['robin1'] = norm(fade(rec(f, .36, .7, 1.12, 1800, 9500), .01, .06)); H['robin2'] = norm(fade(rec(f, 1.02, 1.36, 1.18, 1800, 9500), .01, .06)); H['robin3'] = norm(fade(rec(s, 3.12, 3.62, 1.1, 2000, 9800), .01, .08))
    H['song'] = mixat([(0, norm(fade(rec(s, 2.5, 2.86, 1.08, 2000, 9800), .01, .06), .75)), (.42, norm(fade(rec(f, 4.02, 4.36, 1.14, 1800, 9500), .01, .06), .7)), (.82, norm(fade(rec(s, 3.12, 3.62, 1.1, 2000, 9800), .01, .08), .75))])
    H['flap'] = el('pigeon-wing-flaps-b', .32, 1.35, 1, 160, 9000, .01, .15); H['softflap'] = el('pigeon-wing-flaps-a', .7, 1.7, .97, 80, 4000, .02, .2)
    H['peck'] = mixat([(0, wood(900, .025, .5)), (.095, wood(840, .025, .6)), (.2, wood(930, .025, .45))]); return H
def duck(): f = 'baby-duckling-peeping-a'; g = 'baby-duckling-peeping-b'; a = el(f, .36, .6, 1, 900, 9800, .01, .06); b = el(f, 1.12, 1.33, 1.06, 900, 9800, .01, .06); c = el(g, .48, .72, .97, 900, 9800, .01, .06); return {'peep1': mixat([(0, a), (.24, b * .9)]), 'peep2': c, 'peep3': mixat([(0, b), (.19, c * .8), (.4, a * .9)]), 'splash': el('small-splash-duckling-a', .82, 1.5, 1, 150, 9000, .004, .2)}
def frog(): return {'frog1': mixat([(0, el('frog-a', .46, .74, 1, 200, 9000)), (.33, el('frog-b', .47, .76, 1.05, 200, 9000) * .9)]), 'frog2': el('frog-b', 2.18, 2.6, 1, 200, 9000), 'plip': norm(fade(rec('4-188293-A-15.wav', 2.38, 2.62, 1.25, 200, 6000), .002, .06), .7), 'tongue': mixat([(0, sweep(.1, 900, 3600, .6, 1.4) * 1.3), (.085, felt(320, .035) * .8)])}
def hog(): g = 'small-animal-sniffing-b'; return {'snuff1': el(g, .52, 1.34, 1.15, 350, 7000, .02, .05) * .8, 'snuff2': el(g, 1.68, 2.52, 1.2, 350, 7000, .02, .05) * .8, 'sniff': el('small-animal-sniffing-c', 2.02, 2.56, 1.35, 500, 8000, .02, .05) * .8, 'roll': env(el('small-ball-rolling-a', .7, 1.75, 1.1, 200, 6000, .05, .2), [(0, .2), (.3, 1), (.75, .8), (1, .2)])}
def bun(): return {'munch': el('rabbit-nibbling-a-a', 3.85, 4.95, 1.1, 200, 9000, .01, .08), 'thump': mixat([(0, felt(96, .1)), (0, lp(nz(.06), 700) * np.exp(-T_(.06) * 60) * .2)])}
def owl(): return {'owl1': el('owl-hooting-b', .55, 2.75, 1.04, 160, 6000, .03, .15), 'owl2': el('great-horned-owl-b', .9, 3.05, 1.08, 160, 6000, .02, .15)}
def call():
    """Domo whistles for his visitors: two notes, as with the lips."""
    def note(pts, d):
        n = int(d * SR); x = np.linspace(0, 1, n); f = np.interp(x, [q[0] for q in pts], [q[1] for q in pts]) * (1 + .006 * np.sin(2 * pi * 6.5 * np.arange(n) / SR)); p = 2 * pi * np.cumsum(f) / SR; air = bp(nz(d)[:n], 1500, 5200); air = air / (np.abs(air).max() + 1e-9)
        y = np.sin(p) + .03 * np.sin(2 * p) + .012 * np.sin(3 * p) + .07 * air[:n]; return fade(y * (.82 + .18 * np.sin(pi * x)), .025, .05)
    return {'fweet': mixat([(0, note([(0, 1180), (.35, 1560), (1, 1900)], .2) * .7), (.27, note([(0, 1500), (.3, 2150), (.55, 2050), (1, 1330)], .44) * .8)])}
def tele():
    """Domo's elbow: tubes slide out of each other like a small spyglass, and back in. Soft clicks, a breath of air, and a clay stop at the end."""
    def slide(d, up, n, end):
        t = T_(d); m = 8; x = nz(d)[:len(t)]; a, b = (480, 1900) if up else (1800, 420); y = np.zeros(len(t))
        for i in range(m): f = a * (b / a) ** ((i + .5) / m); y += bp(x, f * .75, f * 1.35) * np.clip(1 - abs(t / d - (i + .5) / m) * m * .7, 0, 1)
        L = [(0, norm(y * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .7, .12))]
        for i in range(n):
            u = (i + .5) / n; f = 820 * (1 + .6 * (u if up else 1 - u)); L.append((d * (1 - (1 - u) ** 1.5 if up else u ** 1.4), modes([(f, .02, .6), (f * 2.41, .012, .3), (f * 4.1, .006, .14)], .064) * (.23 + .11 * u)))
        return norm(mixat(L + [(d * .97, felt(end, .07) * .5)]), .8)
    return {'teleout': slide(.32, 1, 9, 205), 'telein': slide(.24, 0, 8, 132)}
def all_(): D = {**cat(), **bird(), **duck(), **frog(), **hog(), **bun(), **owl(), **call(), **tele()}; dry = ('flap', 'softflap', 'roll', 'lap1', 'lap2', 'lap3', 'splash', 'frog1', 'frog2', 'snuff1', 'snuff2', 'sniff', 'munch'); return {k: trim(fade(v if k in dry else room(v, .09), .002, .03), -46) for k, v in D.items()}
if __name__ == '__main__':
    import final as F; from ear import hear; O = SND + 'out/packs/'; os.makedirs(O, exist_ok=True); D = all_(); L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in D.items(): v = F.even_loud(v); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    x = np.concatenate(L); sf.write(O + 'pets.wav', x, SR, subtype='PCM_16'); subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'pets.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', O + 'pets.mp3'], check=True); print(len(M), 'sounds', f'{at:.1f}s', os.path.getsize(O + 'pets.mp3') // 1024, 'KB'); json.dump(M, open(O + 'pets.json', 'w'), separators=(',', ':'))
    for k, v in D.items(): print(k.ljust(8), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:24]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 6)))
