# song.py : the pack world/s15/song.mp3: the bell that every soap bubble rings (one note, the app moves it to the pitch it needs), and the
#   three old tunes the bubbles know, played back in one go when the last one has burst: bell, soft bass, and Domo's "la la la".
#   Everything is calculated. The tunes are old folk tunes and Beethoven, free of rights.
# SND=<folder with the workshop> python3 song.py   ->   out/packs/song.mp3 and its map
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, subprocess; sys.path[:0] = [SND + 'src', os.path.dirname(os.path.abspath(__file__))]; from foley import *; from voice import say, bus, trim; from ear import hear; import final as F
Q = np.random.default_rng(53); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def bell(m, v=1, d=1.5):
    """One bar of a small glockenspiel. Its tone lies where the loudspeaker of a telephone is strong; the breath of an octave below is for whoever has headphones on."""
    f = hz(m); k = (1046.5 / f) ** .4; y = modes([(f, 1.3 * k, 1), (f * 1.001, 1.1 * k, .2), (f * 2.76, .32 * k, .16), (f * 5.4, .09, .07), (f * .5, .5 * k, .06)], d, .002)
    t = lp(nz(.012), 3200) * np.exp(-T_(.012) * 420) * .05; y[:len(t)] += t; return fade(y, .0005, min(.3, d * .3)) * v
def la(m, d):
    """One sung note: he slides into it a little and lets it swing at the end."""
    f = hz(m); return bus(say('f-la', d, [(0, f * .965), (.12, f), (1, f * .998)], 0, .86, breath=.07, vib=(.009, 5.2), wob=.0015, warp=[(0, 0), (min(.4, .13 / d), .42), (1, 1)], amp=[(0, .55), (.12, 1), (.7, .82), (1, .05)]))
C, FM, G, G7, AM = (48, 64, 67), (53, 65, 69), (55, 62, 67), (55, 62, 65), (57, 60, 64)
def play(tune, chords, beat, low=.5, bar=4, slow=0, first=0):
    """tune: (half steps from C6, beats); chords: (chord, beats). `slow`: how much the last bar holds back; `first`: beats before the first full bar."""
    end = sum(b for _, b in tune); at = lambda b: .06 + beat * (b + slow * max(0, b - (end - bar)) ** 2 / bar); L, V, b = [], [], 0
    for h, n in tune:
        t, d = at(b), at(b + n) - at(b); L += [(t + Q.uniform(0, .007), .62 * bell(84 + h, .95 if n >= 1 else .8, .9 + .5 * d))]; V.append((max(0, t - .035), la(60 + h, min(1.1, d * (.98 if n < 2 else .8))))); b += n
    b = first
    for (r, x, y), n in chords: # one deep note, and two light ones between the beats
        L.append((at(b), low * lp(tine(r, .85, 1.5), 1900)))
        for i in np.arange(1, n, 1): L.append((at(b + i), .15 * tine(x if i % 2 else y, .5, .7))); L.append((at(b + i) + .012, .12 * tine(y if i % 2 else x, .45, .6)))
        b += n
    t = at(end) - beat * .2; L += [(t, .16 * bell(96, .5, 1.6)), (t + .1, .16 * bell(100, .5, 1.6)), (t + .2, .15 * bell(103, .5, 1.8))]
    box, v = lp(mixat(L), 8200), mixat(V); v = v / np.abs(v).max(); n = max(len(box), len(v)); y = np.pad(box / np.abs(box).max(), (0, n - len(box))) * .84 + np.pad(v, (0, n - len(v))) * .34; return fade(room(y, .13), .004, .5)
def songs():
    q = [(0, 1), (0, 1), (7, 1), (7, 1), (9, 1), (9, 1), (7, 2), (5, 1), (5, 1), (4, 1), (4, 1), (2, 1), (2, 1), (0, 2)]
    a = [(4, 1), (4, 1), (5, 1), (7, 1), (7, 1), (5, 1), (4, 1), (2, 1), (0, 1), (0, 1), (2, 1), (4, 1)]; j = a + [(4, 1.5), (2, .5), (2, 2)] + a + [(2, 1.5), (0, .5), (0, 2)]
    h = [(-5, .75), (-5, .25), (-3, 1), (-5, 1), (0, 1), (-1, 2), (-5, .75), (-5, .25), (-3, 1), (-5, 1), (2, 1), (0, 2), (-5, .75), (-5, .25), (7, 1), (4, 1), (0, 1), (-1, 1), (-3, 1), (5, .75), (5, .25), (4, 1), (0, 1), (2, 1), (0, 2)]
    return {'tnight': play(q, [(C, 4), (FM, 2), (C, 2), (FM, 2), (C, 2), (G7, 2), (C, 2)], .42, slow=.35),
            'tday': play(j, [(C, 4), (G, 4), (AM, 4), (C, 2), (G, 2), (C, 4), (G, 4), (AM, 4), (G, 2), (C, 2)], .3, slow=.2),
            'tparty': play(h, [(C, 3), (G, 3), (G7, 3), (C, 3), (C, 3), (FM, 3), (C, 2), (G7, 1), (C, 2)], .4, bar=3, slow=.3, first=1)}
def world(): return {'chime': trim(fade(room(bell(84, .9, 1.5), .09), .0005, .3), -50), **{k: fade(trim(v, -42), .004, .5) for k, v in songs().items()}}
if __name__ == '__main__':
    O = SND + 'out/packs/'; D = world(); L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in D.items(): v = F.even_loud(v); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    x = np.concatenate(L); sf.write(O + 'song.wav', x, SR, subtype='PCM_16'); subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'song.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', O + 'song.mp3'], check=True); print(len(M), 'sounds', f'{at:.1f}s', os.path.getsize(O + 'song.mp3') // 1024, 'KB'); json.dump(M, open(O + 'song.json', 'w'), separators=(',', ':')); print(json.dumps(M, separators=(',', ':')).replace('"', ''))
    for k, v in D.items(): print(k.ljust(8), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:24]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 6)))
