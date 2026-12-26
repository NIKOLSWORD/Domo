# road.py : Domo plays driving: his lips are the engine, "meep meep" is the horn. All of it is calculated from the same syllables as his voice.
# SND=<folder with the recordings> python3 road.py   ->   out/packs/road.mp3 and its map
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, subprocess; sys.path[:0] = [SND + 'src', os.path.dirname(os.path.abspath(__file__))]; from foley import *; from voice import say, join, bus, trim; from ear import hear
def lips(y, a, b, deep=.7):
    """Lips that flutter, slower at the start and faster with the engine: a..b beats a second."""
    n = len(y); f = np.interp(np.arange(n), np.linspace(0, n, len(a)), a); w = np.clip(np.sin(2 * np.pi * np.cumsum(f) / SR), 0, 1) ** .7; return y * (1 - deep + deep * w)
def talk():
    H = {}
    # up a gear and up again
    P = [(0, 230), (.16, 330), (.36, 470), (.42, 300), (.62, 430), (.76, 560), (1, 520)]; b = say('f-hoo', 1.75, P, .22, .8, breath=.34, vib=(.01, 6), amp=[(0, .35), (.2, .9), (.36, 1), (.42, .7), (.7, 1), (1, .35)])
    H['vroom'] = lips(b, [17, 23, 30, 20, 27, 33, 32], 0)
    b = say('f-hoo', 1.0, [(0, 480), (.4, 400), (1, 240)], .22, .8, breath=.36, amp=[(0, .8), (.5, .9), (1, .15)]); H['vroff'] = lips(b, [30, 26, 19, 13], 0)
    m = lambda f, d: say('f-mee', d, [(0, f * .97), (.2, f), (1, f * .98)], .02, .78, breath=.1, small=1.42, wob=.002, amp=[(0, .9), (.3, 1), (1, .5)])
    H['meep'] = join([m(610, .13), .06, m(610, .21)])
    return {k: trim(bus(v)) for k, v in H.items()}
def world():
    # small wheels that brake in snow and grass
    t = T_(.34); s = np.sin(2 * pi * np.cumsum(1250 - 420 * (t / .34) + 26 * np.sin(2 * pi * 31 * t)) / SR) * np.sin(pi * np.clip(t / .34, 0, 1)) ** .8; y = .1 * lp(s, 2600); y = mixat([(0, y), (.02, .8 * sweep(.36, 1900, 520, .25, 1.2))])
    return {'brake': fade(room(y, .06))}
if __name__ == '__main__':
    import final as F; O = SND + 'out/packs/'; D = {**talk(), **world()}; L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in D.items(): v = F.even_loud(v); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    x = np.concatenate(L); sf.write(O + 'road.wav', x, SR, subtype='PCM_16'); subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'road.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', O + 'road.mp3'], check=True); print(len(M), 'sounds', f'{at:.1f}s', os.path.getsize(O + 'road.mp3') // 1024, 'KB'); json.dump(M, open(O + 'road.json', 'w'), separators=(',', ':')); print(json.dumps(M, separators=(',', ':')).replace('"', ''))
    for k, v in D.items(): print(k.ljust(8), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:24]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 5)))
