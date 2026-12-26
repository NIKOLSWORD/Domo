# cook.py : the pack world/s11/cook.mp3: the kitchen timer, the knife on the board, things set down, a splash in the soup, the whisk in its bowl,
#   the spoon on the rim of the pot, fingers that wait, and the lid that comes off the plate.
#   The knife and the wires of the whisk are cut out of sounds made for Domo with ElevenLabs (see README.md for the wording); everything else is calculated.
# SND=<folder with the recordings> python3 cook.py   ->   out/packs/cook.mp3 and its map
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, subprocess; sys.path[:0] = [SND + 'src', os.path.dirname(os.path.abspath(__file__))]; from foley import *; from voice import trim; from ear import hear; import final as F
Q = np.random.default_rng(83)
def bubble(f, d=.07, v=1, up=1.9):
    """A bubble that bursts: a round tone that slides up while it dies away."""
    t = T_(d); y = np.sin(2 * pi * np.cumsum(f * (1 + (up - 1) * (t / d) ** 1.6)) / SR) * np.exp(-t / d * 3.2); m = int(.004 * SR); y[:m] *= .5 - .5 * np.cos(pi * np.arange(m) / m); return y * v
def load(name): subprocess.run([F.ff, '-v', 'error', '-y', '-i', SND + 'cook/' + name + '.mp3', '-ac', '1', '-ar', str(SR), SND + 'cook/x.wav'], check=True); return hp(sf.read(SND + 'cook/x.wav')[0], 90)
def cut(name, a, b, i=.004, o=.05): y = load(name)[int(a * SR):int(b * SR)]; return fade(y / np.abs(y).max() * .9, i, o)
def world():
    H = {}
    # the timer: a little hammer between two small bells, twice; friendly, but it reaches the next room
    bell = lambda f, v: modes([(f, .62, 1), (f * 1.004, .5, .45), (f * 2.42, .26, .34), (f * 3.93, .13, .16)], .7, .0007) * v
    def trill(d, a, b): return mixat([(i / 21 + Q.uniform(0, .004), bell(a if i % 2 else b, Q.uniform(.72, 1) * (1 if i < d * 21 - 1 else 1.15))) for i in range(int(d * 21))] + [(i / 21, .12 * wood(900, .02, 1)) for i in range(int(d * 21))])
    H['timer'] = lp(mixat([(0, trill(.62, 1568, 1976)), (.86, trill(.62, 1568, 1976)), (1.72, .9 * trill(.24, 1976, 2349))]), 9000)
    # the knife goes through something crisp and meets the wood
    H['chop1'] = mixat([(0, cut('chop-c', 1.9, 2.07)), (.014, .35 * wood(300, .05))]); H['chop2'] = mixat([(0, cut('chop-d', .7, .86)), (.012, .35 * wood(285, .05))]); H['chop3'] = mixat([(0, cut('chop-a', 2.2, 2.46, .02)), (.092, .3 * wood(310, .05))])
    # something is set down on the worktop
    H['put'] = mixat([(0, felt(150, .09)), (.004, .55 * wood(255, .08)), (.052, .22 * wood(290, .05)), (.05, .2 * felt(180, .05))])
    # and something falls into the soup
    s = bp(nz(.2), 700, 3800) * np.exp(-T_(.2) * 26); H['plop'] = mixat([(0, .13 * s), (.012, bubble(300, .11, 1, 2.3)), (.115, bubble(520, .06, .42, 1.8)), (.19, bubble(690, .045, .22, 1.7))])
    # one finger on the wood
    H['drum'] = mixat([(0, .8 * felt(230, .045)), (.002, .32 * wood(420, .03))])
    # one round of the whisk: its wires along the bowl
    def turn(a, d=.58): y = lp(cut('whisk-a', a, a + d, .012, .08), 7000); k = np.abs(y).max(); return np.tanh(y / k * 1.8) * .6 * k
    H['whisk1'] = turn(.49); H['whisk2'] = turn(1.345)
    # the spoon is tapped off on the rim: enamel
    tink = lambda v, k=1: modes([(1510 * k, .16, 1), (2480 * k, .1, .5), (4130 * k, .06, .3), (6050 * k, .03, .12)], .2, .0008) * v
    H['tink'] = mixat([(0, tink(.9)), (.13, tink(.65, 1.006)), (0, .3 * wood(520, .03)), (.13, .2 * wood(520, .03))])
    # the lid comes off the plate: a round, soft metal ring that opens
    r = modes([(660, 1.0, .7), (663.5, .95, .5), (1109, .7, .5), (1760, .5, .42), (2637, .34, .26), (3960, .2, .12)], 1.05, .006); g = sweep(.3, 700, 2600, .6, 1.4); H['dome'] = mixat([(0, .22 * g / np.abs(g).max()), (.05, .7 * r), (.05, .25 * wood(410, .03))])
    e = lambda k, v: trim(fade(room(v, .05 if k in ('whisk1', 'whisk2', 'drum', 'chop1', 'chop2', 'chop3') else .09)), -46)
    return {k: e(k, v) for k, v in H.items()}
if __name__ == '__main__':
    O = SND + 'out/packs/'; D = world(); L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in D.items(): v = F.even_loud(v); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    x = np.concatenate(L); sf.write(O + 'cook.wav', x, SR, subtype='PCM_16'); subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'cook.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', O + 'cook.mp3'], check=True); print(len(M), 'sounds', f'{at:.1f}s', os.path.getsize(O + 'cook.mp3') // 1024, 'KB'); json.dump(M, open(O + 'cook.json', 'w'), separators=(',', ':')); print(json.dumps(M, separators=(',', ':')).replace('"', ''))
    for k, v in D.items(): print(k.ljust(8), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:24]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 6)))
    # the way they come one after the other in the app
    def often(ks, n, gap): return mixat([(i * gap * Q.uniform(.98, 1.02), F.even_loud(D[ks[i % len(ks)]]) * Q.uniform(.8, 1)) for i in range(n)])
    for k, n, g in ((['chop1', 'chop2', 'chop3', 'chop2'], 8, .36), (['drum'], 14, .285), (['whisk1', 'whisk2'], 6, .6)): v = often(k, n, g); print((k[0] + ' x' + str(n)).ljust(10), ', '.join(f'{a[:24]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 7)))
