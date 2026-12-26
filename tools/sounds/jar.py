# jar.py : the pack world/s14/jar.mp3: the savings jar. Everything is calculated: a glass set down, coins that fall on glass and on each other and
#   hop once or twice, a handful of them shaken, and one that is taken out.
# SND=<folder with the workshop> python3 jar.py   ->   out/packs/jar.mp3 and its map
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, subprocess; sys.path[:0] = [SND + 'src', os.path.dirname(os.path.abspath(__file__))]; from foley import *; from voice import trim; from ear import hear; import final as F
Q = np.random.default_rng(41)
def jarred(y, w=.16):
    """How it sounds from inside a glass: the air in it hums a little around 640 Hz."""
    n = int(.09 * SR); t = np.arange(n) / SR; k = np.sin(2 * pi * 640 * t) * np.exp(-t * 62); k /= np.sqrt((k ** 2).sum()); return np.pad(y, (0, n - 1)) + w * fftconvolve(y, k)
def ting(f, v=1, d=.34):
    """A small thick coin: bright, short, never in tune with itself."""
    j = lambda q: q * Q.uniform(.985, 1.015); y = modes([(f, d, 1), (j(f * 1.47), d * .8, .62), (j(f * 2.09), d * .55, .5), (j(f * 2.56), d * .4, .34), (j(f * 3.4), d * .22, .2)], d * 1.25, .0006); c = hp(nz(.004), 3000) * np.exp(-T_(.004) * 900) * .3; y[:len(c)] += c; return y * v
def glass(f=1180, v=1, d=.42): return modes([(f, d, 1), (f * 2.34, d * .6, .42), (f * 4.1, d * .32, .2), (f * 6.2, d * .16, .08)], d * 1.2, .0012) * v
def drop(f, hard, hops):
    """One coin: `hard` is how much of the glass is heard, `hops` how often it jumps before it lies still."""
    L, t, v = [], .004, 1.
    for i in range(hops + 1):
        L += [(t, ting(f * Q.uniform(.97, 1.04), v * .8, .3 if i else .36)), (t + .001, glass(Q.uniform(1120, 1240), v * hard, .3))]; t += .115 * .62 ** i + Q.uniform(0, .01); v *= .42
    for i in range(4): L.append((t + i * .017 + Q.uniform(0, .004), ting(f * Q.uniform(.9, 1.1), .09 * .7 ** i, .1))) # it trembles to a rest
    return lp(jarred(mixat(L)), 9000)
def shake():
    L = []
    for k in range(5): # there and back, five times
        for _ in range(7): L.append((.02 + k * .145 + abs(Q.normal(0, .026)), ting(Q.uniform(1750, 3100), Q.uniform(.16, .5) * (1 - .1 * k), .16)))
        L.append((.02 + k * .145, glass(1150, .22, .2)))
    return lp(jarred(mixat(L), .22), 8200)
def out():
    d = .2; s = bp(nz(d), 2300, 5200) * np.sin(pi * np.arange(int(d * SR)) / (d * SR)) ** .8 * (.55 + .45 * np.sign(np.sin(2 * pi * np.cumsum(np.linspace(48, 90, int(d * SR))) / SR))) * .22
    return lp(jarred(mixat([(0, s), (.05, ting(2050, .22, .14)), (.17, ting(2380, .8, .44)), (.175, glass(1210, .18, .25))]), .1), 9000)
def world():
    H = {'jset': mixat([(0, glass(980, .8, .36)), (.002, felt(170, .06) * .8), (.03, ting(2100, .18, .16)), (.055, ting(2550, .12, .12))])}
    for i, f in enumerate((2180, 2420, 1990)): H[f'jdrop{i + 1}'] = drop(f, .16, 1 + i % 2)
    for i, f in enumerate((2300, 2060)): H[f'jclink{i + 1}'] = drop(f, .85, 2)
    H['jshake'] = shake(); H['jout'] = out()
    return {k: trim(fade(room(v, .07), .001, .04), -44) for k, v in H.items()}
if __name__ == '__main__':
    O = SND + 'out/packs/'; D = world(); L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in D.items(): v = F.even_loud(v); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    x = np.concatenate(L); sf.write(O + 'jar.wav', x, SR, subtype='PCM_16'); subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'jar.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', O + 'jar.mp3'], check=True); print(len(M), 'sounds', f'{at:.1f}s', os.path.getsize(O + 'jar.mp3') // 1024, 'KB'); json.dump(M, open(O + 'jar.json', 'w'), separators=(',', ':')); print(json.dumps(M, separators=(',', ':')).replace('"', ''))
    for k, v in D.items(): print(k.ljust(8), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:24]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 6)))
