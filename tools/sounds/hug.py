# hug.py : the pack world/s12/hug.mp3: a heart that floats down, how it is caught and glows, felt that is squeezed, a heart that flies away,
#   and what Domo hums while he holds somebody. All of it is calculated from the same syllables and tones as before.
# SND=<folder with the recordings> python3 hug.py   ->   out/packs/hug.mp3 and its map
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, subprocess; sys.path[:0] = [SND + 'src', os.path.dirname(os.path.abspath(__file__))]; from foley import *; from voice import say, join, bus, trim; from ear import hear; import final as F
Q = np.random.default_rng(47)
def talk():
    H = {}
    # a contented "mm-hm": both notes nearly level, hardly any breath. Long falling hums sounded like crying to the listening model
    def hum(f, d, top=1.07, end=1.0, warm=1.24): return say('f-mmhmm', d, [(0, f * .97), (.3, f * top), (.6, f * 1.02), (1, f * end)], .1, .85, breath=.06, vib=(.004, 5), small=warm, tilt=-.35, amp=[(0, .25), (.1, 1), (.6, .8), (1, .06)])
    H['mmm1'] = hum(430, 1.05); H['mmm2'] = hum(395, 1.2, 1.1, .97); H['mmm3'] = hum(455, .92, 1.05, 1.03, 1.28)
    return {k: trim(bus(v)) for k, v in H.items()}
def world():
    H = {}; penta = [76, 79, 81, 84, 88, 91]
    # it comes: a music box that has all the time in the world, going down
    L = [(i * .165 + Q.uniform(0, .02), tine(m, v, 1.1)) for i, (m, v) in enumerate(zip([91, 88, 84, 86, 81, 79, 76, 79], [.45, .5, .55, .42, .6, .6, .7, .5]))]; H['heart'] = lp(mixat(L), 7500)
    # caught: soft hands around soft felt
    H['catch'] = mixat([(0, .9 * felt(165, .09)), (.012, .5 * felt(240, .06)), (.02, .3 * bp(nz(.16), 500, 2600) * np.exp(-T_(.16) * 22)), (.05, .4 * tine(84, .6, .8))])
    # it becomes part of him: a warm chord that opens
    H['glow'] = lp(mixat([(0, .55 * tine(72, .7, 1.4)), (.07, .5 * tine(76, .7, 1.4)), (.14, .5 * tine(79, .7, 1.4)), (.23, .6 * tine(84, .8, 1.5)), (0, .25 * sweep(.5, 500, 2400, .7, 1.2))]), 7000)
    # squeezed: cloth under a hand, and two beats of a heart under it
    c = bp(nz(.5), 380, 2300) * np.interp(np.arange(int(.5 * SR)), np.linspace(0, .5 * SR, 9), [0, .5, .9, .55, .75, .4, .3, .12, 0]); H['squeeze'] = mixat([(0, .3 * c), (.04, .95 * felt(92, .11)), (.25, .75 * felt(84, .13))])
    # it flies away: the box again, going up, and a breath of air
    L = [(i * .085, tine(m, v, .9)) for i, (m, v) in enumerate(zip([76, 79, 81, 84, 88, 91, 93, 96], [.7, .62, .6, .6, .55, .5, .42, .34]))]; H['fly'] = lp(mixat(L + [(0, .5 * sweep(.6, 400, 3600, .55, 1.4))]), 8000)
    return {k: trim(fade(room(v, .13)), -46) for k, v in H.items()}
if __name__ == '__main__':
    O = SND + 'out/packs/'; D = {**talk(), **world()}; L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in D.items(): v = F.even_loud(v); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    x = np.concatenate(L); sf.write(O + 'hug.wav', x, SR, subtype='PCM_16'); subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'hug.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', O + 'hug.mp3'], check=True); print(len(M), 'sounds', f'{at:.1f}s', os.path.getsize(O + 'hug.mp3') // 1024, 'KB'); json.dump(M, open(O + 'hug.json', 'w'), separators=(',', ':')); print(json.dumps(M, separators=(',', ':')).replace('"', ''))
    for k, v in D.items(): print(k.ljust(8), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:24]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 6)))
