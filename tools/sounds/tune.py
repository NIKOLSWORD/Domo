# tune.py <what,...> <tries> : tries many versions of a sound and keeps the one the listening model finds most like the real thing
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json; sys.path.insert(0, SND + 'src'); from voice import *; import voice; from ear import I, i0, o0, N as NAMES, level
from scipy.signal import resample_poly
ix = {n: k for k, n in enumerate(NAMES)}
def score(x):
    y = resample_poly(x, 1, 2); y = y / (np.abs(y).max() + 1e-9) * .7; y = np.concatenate([np.zeros(1600), y, np.zeros(max(0, 15600 - len(y)))]); S = []
    for a in range(0, max(1, len(y) - 15600 + 1), 7800): I.set_tensor(i0['index'], y[a:a + 15600].astype(np.float32).reshape(i0['shape'])); I.invoke(); S.append(I.get_tensor(o0['index']).ravel().copy())
    return np.max(S, 0)
R = np.random.default_rng(3); U = lambda a, b: float(R.uniform(a, b)); C = lambda *a: a[int(R.integers(len(a)))]
def puff(d, f, g): n = int(d * SR); x = R.normal(0, 1, n); return g * sosfilt(butter(2, [f * .75, f * 1.35], 'bp', fs=SR, output='sos'), x) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.2
def giggle(p):
    L = []; top = p['top']
    for i in range(p['n']):
        f = top * p['fall'] ** i * (1 + .05 * np.sin(i * 2.3 + p['ph'])); k = 1 - p['fade'] * i / p['n']; L += [puff(p['h'], p['hf'], p['hg'] * k), -p['h'] * .45, k * say(p['src'], p['syl'], [(0, f * p['up']), (.3, f * 1.06), (1, f * .8)], p['a'], .95, small=p['small'], breath=p['br'], amp=[(0, .3), (.3, 1), (1, .15)], tilt=p['tilt']), p['gap']]
    return join(L)
PG = lambda: dict(top=U(420, 680), n=C(4, 5, 5, 6), fall=U(.92, 1.0), ph=U(0, 6), fade=U(.2, .6), h=U(.05, .1), hf=U(1700, 3800), hg=U(.02, .16), src=C('f-hee', 'f-ha', 'f-heeheehee', 'f-ah', 'f-eeh'), syl=U(.075, .13), up=U(.9, 1.1), a=U(0, .35), small=U(1.2, 1.5), br=U(.1, .5), tilt=U(0, .3), gap=U(.02, .09))
def snore(p):
    def air(d, F, e, fl, dp): n = int(d * SR); x = R.normal(0, 1, n); t = np.arange(n) / SR; q = np.linspace(0, 1, n); s = sum(g * sosfilt(butter(2, [c * .8, c * 1.22], 'bp', fs=SR, output='sos'), x) for c, g in F); z = np.cumsum(fl * (1 + .06 * np.sin(2 * np.pi * 1.3 * t))) / SR; return s / np.abs(s).max() * np.sin(np.pi * q ** e) ** 1.3 * (1 - dp + dp * np.exp(-((z % 1) * p['sharp'])))
    return join([air(p['d1'], ((p['f1'], 1), (p['f2'], p['g2']), (p['f3'], p['g3'])), .8, p['fl'], p['dp']), p['pause'], p['out'] * air(p['d2'], ((p['f1'] * 1.5, 1), (p['f2'] * 1.4, .5)), 1.3, 20, .05)])
PS = lambda: dict(d1=U(.7, 1.2), d2=U(.6, 1.0), f1=U(180, 520), f2=U(700, 1500), g2=U(.2, .9), f3=U(2000, 3500), g3=U(0, .4), fl=U(22, 48), dp=U(.6, .98), sharp=U(2, 7), pause=U(.12, .4), out=U(.2, .6))
def choo(p): return join([say('f-ah', .26, [(0, p['p1'] * .85), (1, p['p1'])], 0, .5, breath=.45, amp=[(0, .15), (1, .8)]), p['g'], say('f-ah', .2, [(0, p['p1']), (1, p['p1'] * 1.2)], 0, .5, breath=.5, amp=[(0, .2), (1, .9)]), p['g'] * .6, puff(.1, p['nf'], p['ng']), -.05, say('f-aahchoo', p['d'], [(0, p['p2']), (.3, p['p2'] * .85), (1, p['p2'] * .5)], p['a'], 1, small=p['small'], breath=p['br'])])
PC = lambda: dict(p1=U(330, 480), g=U(.08, .22), nf=U(2500, 5500), ng=U(.1, .8), d=U(.24, .42), p2=U(480, 760), a=U(.45, .62), small=U(1.2, 1.45), br=U(.2, .8))
def purr(p):
    n = int(2.4 * SR); t = np.arange(n) / SR; f = p['f'] * (1 + .08 * np.sin(2 * np.pi * t / 1.2)); z = np.cumsum(f) / SR; k = np.exp(-((z % 1) * p['sharp'])) ; x = R.normal(0, 1, n) * k; s = sum(g * sosfilt(butter(2, [c * .7, c * 1.35], 'bp', fs=SR, output='sos'), x) for c, g in ((p['a'], 1), (p['b'], p['gb']), (p['c'], p['gc']))); br = .55 + .45 * np.sign(np.sin(2 * np.pi * t / 1.2)) * np.abs(np.sin(2 * np.pi * t / 1.2)) ** .5; return s * (p['base'] + (1 - p['base']) * br)
PP = lambda: dict(f=U(21, 30), sharp=U(3, 9), a=U(90, 220), b=U(300, 600), gb=U(.2, .9), c=U(1200, 2600), gc=U(.05, .5), base=U(.3, .8))
def meow(p): return say('f-meow', p['d'], [(0, p['p'] * .8), (.3, p['p'] * 1.15), (.6, p['p']), (1, p['p'] * p['end'])], p['a'], p['b'], small=p['small'], breath=p['br'], vib=(p['v'], 7), amp=[(0, .4), (.35, 1), (1, .15)], tilt=p['tilt'])
PM = lambda: dict(d=U(.4, .8), p=U(520, 900), end=U(.55, .9), a=U(0, .2), b=U(.8, 1), small=U(1.0, 1.6), br=U(.02, .3), v=U(0, .03), tilt=U(-.2, .3))
def yawn(p): return say(p['src'], p['d'], [(0, p['p'] * .75), (.3, p['p'] * 1.15), (.65, p['p']), (1, p['p'] * .55)], p['a'], .85, small=p['small'], breath=p['br'], vib=(.015, 5), amp=[(0, .1), (.3, 1), (.7, .6), (1, .03)], tilt=p['tilt'])
PY = lambda: dict(src=C('f-aaaah', 'f-ah', 'f-aww', 'f-ha'), d=U(.8, 1.5), p=U(300, 460), a=U(0, .3), small=U(1.2, 1.45), br=U(.3, 1.2), tilt=U(0, .5))
BAD = ('Pig', 'Oink', 'Fart', 'Burping, eructation', 'Groan', 'Vehicle horn, car horn, honking', 'Screaming', 'Synthesizer', 'Gunshot, gunfire', 'Wail, moan', 'Crying, sobbing', 'Throat clearing', 'Honk', 'Goose', 'Duck')
JOB = { 'giggle': (giggle, PG, ('Giggle', 'Baby laughter', 'Laughter', 'Chuckle, chortle', 'Snicker')), 'snore': (snore, PS, ('Snoring',)), 'choo': (choo, PC, ('Sneeze',)), 'purr': (purr, PP, ('Purr',)), 'meow': (meow, PM, ('Meow', 'Cat')), 'yawn': (yawn, PY, ('Sigh', 'Child speech, kid speaking')) }
if __name__ == '__main__':
    import os; O = SND + 'out/tune/'; os.makedirs(O, exist_ok=True); n = int(sys.argv[2])
    for w in sys.argv[1].split(','):
        R = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 3); f, P, good = JOB[w]; best = []; low = 60 if w in ('purr', 'snore') else 140
        for i in range(n):
            p = P(); st = R.bit_generator.state; y = trim(bus(f(p), low, 9000, .07)); s = score(y); g = sum(s[ix[k]] for k in good if k in ix); b = sum(s[ix[k]] for k in BAD if k in ix); best.append((g - .5 * b, i, p, st, y, s))
        best.sort(key=lambda q: -q[0])
        for r, q in enumerate(best[:4]): y = q[4] / np.abs(q[4]).max() * .8; sf.write(f'{O}{w}{r+1}.wav', y, SR); print(w, r + 1, round(float(q[0]), 2), ', '.join(f'{NAMES[k]} {q[5][k]:.2f}' for k in np.argsort(-q[5])[:5]), '|', json.dumps({k: (round(v, 3) if isinstance(v, float) else v) for k, v in q[2].items()}))
