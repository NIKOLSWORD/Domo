# cake.py : the pack world/s13/cake.mp3: a little waltz of our own for the wish (music box, soft bass, and Domo's "la la la"), a match, a candle that
#   catches (one note, the app plays it higher for every candle), one that goes out, and the long breath with which Domo helps.
#   The tune and the note are calculated; match and breath begin with ElevenLabs sound effects (three takes in <SND>/cake).
# SND=<folder with the recordings> python3 cake.py   ->   out/packs/cake.mp3 and its map
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, subprocess; sys.path[:0] = [SND + 'src', os.path.dirname(os.path.abspath(__file__))]; from foley import *; from voice import say, join, bus, trim; from ear import hear; import final as F
Q = np.random.default_rng(29); BEAT = .36
# our own melody, eight bars of three: (note, beats)
SONG = [(79, 2), (76, 1), (81, 2), (76, 1), (77, 1), (79, 1), (81, 1), (79, 3), (84, 2), (79, 1), (81, 2), (77, 1), (76, 1), (74, 1), (79, 1), (72, 3)]
BASS = [(48, 64, 67), (45, 60, 64), (41, 60, 65), (43, 59, 65), (48, 64, 67), (41, 60, 65), (43, 59, 65), (48, 64, 67)]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def la(m, d):
    """One sung note, an octave below the music box: he slides into it a little and lets it swing at the end."""
    f = hz(m - 12); return bus(say('f-la', d, [(0, f * .965), (.12, f), (1, f * .998)], 0, .86, breath=.07, vib=(.009, 5.4), wob=.0015, warp=[(0, 0), (min(.4, .13 / d), .42), (1, 1)], amp=[(0, .55), (.12, 1), (.7, .82), (1, .05)]))
def waltz():
    L, V, at = [], [], .06
    for m, n in SONG:
        L += [(at + Q.uniform(0, .006), .55 * tine(m, .75, .9 + .5 * n)), (at + .004, .16 * tine(m + 12, .5, .7))]
        V.append((max(0, at - .035), la(m, n * BEAT * (.98 if n < 3 else .82)))); at += n * BEAT
    for i, (a, b, c) in enumerate(BASS): # one deep note and two light ones
        t = .06 + i * 3 * BEAT; L += [(t, .5 * lp(tine(a + 12, .8, 1.3), 1800)), (t + BEAT, .17 * tine(b, .5, .6)), (t + BEAT, .15 * tine(c, .5, .6)), (t + 2 * BEAT, .15 * tine(b, .45, .6)), (t + 2 * BEAT, .14 * tine(c, .45, .6))]
    L += [(.06 + 21.03 * BEAT, .2 * tine(84, .5, 1.6)), (.06 + 21.4 * BEAT, .2 * tine(88, .5, 1.6)), (.06 + 21.8 * BEAT, .2 * tine(91, .5, 1.8))]
    box = lp(mixat(L), 7800); v = mixat(V); v = v / np.abs(v).max(); n = max(len(box), len(v)); y = np.pad(box / np.abs(box).max(), (0, n - len(box))) * .8 + np.pad(v, (0, n - len(v))) * .42; return fade(room(y, .15), .004, .5)
def take(n): return np.frombuffer(subprocess.run([F.ff, '-v', 'error', '-i', SND + 'cake/' + n + '.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype='f4').astype(float)
def even(x, p, ms=20):
    """Brings the quiet part of a recording nearer to the loud one."""
    k = int(ms / 1000 * SR); e = np.sqrt(np.convolve(x * x, np.ones(k) / k, 'same')) + 1e-6; e = np.maximum(e, e.max() * .02); y = x * (e / e.max()) ** (-p); return y / np.abs(y).max()
def world():
    H = {}; n = lambda q: int(q * SR); breath, wind, stroke = take('breath-b'), take('breath-c'), take('match-c'); unit = lambda y: y / np.abs(y).max()
    # a match on the side of its box, and under it the head that flares up and settles down
    d = .8; t = T_(d); f = bp(nz(d), 500, 5200) * np.interp(t, [0, .09, .2, .45, d], [0, 1, .55, .2, 0]) + .45 * lp(nz(d), 420) * np.interp(t, [0, .1, .25, d], [0, 1, .25, 0]); H['match'] = mixat([(0, fade(even(stroke[n(.16):n(1.3)], .7, 10), .012, .3)), (.16, .25 * unit(f))])
    # a candle catches: a tiny breath of fire and one round note
    p = lp(nz(.13), 900) * np.interp(T_(.13), [0, .02, .13], [0, 1, 0]); H['lit'] = mixat([(0, .3 * unit(p)), (.02, .8 * tine(72, .8, 1.0)), (.02, .14 * tine(84, .4, .6))])
    # it goes out: a little air, and the small "p" at the end of a flame
    d = .34; m = n(d); u = np.arange(m) / m; w = even(wind[n(.6):n(1.8)], .25); H['poof'] = unit(w[n(.1):n(.1) + m] * np.interp(u, [0, .08, .3, 1], [0, 1, .5, 0])) + 3 * lp(nz(d)[:m], 240) * np.interp(u, [0, .06, .3, 1], [0, 1, .2, 0])
    # he helps: a long round breath
    H['huff'] = mixat([(0, fade(even(breath[n(.75):n(1.75)], .25), .05, .4)), (.62, fade(w, .3, .35))])
    return {'waltz': waltz(), **{k: trim(fade(room(v, .05 if k in ('poof', 'huff', 'match') else .1)), -46) for k, v in H.items()}}
if __name__ == '__main__':
    O = SND + 'out/packs/'; D = world(); L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in D.items(): v = F.even_loud(v); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    x = np.concatenate(L); sf.write(O + 'cake.wav', x, SR, subtype='PCM_16'); subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'cake.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', O + 'cake.mp3'], check=True); print(len(M), 'sounds', f'{at:.1f}s', os.path.getsize(O + 'cake.mp3') // 1024, 'KB'); json.dump(M, open(O + 'cake.json', 'w'), separators=(',', ':')); print(json.dumps(M, separators=(',', ':')).replace('"', ''))
    for k, v in D.items(): print(k.ljust(8), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:24]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 6)))
