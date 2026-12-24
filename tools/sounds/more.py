# more.py <what> <seed> <tries> : second search, for the big laugh, more giggles, and for real recordings made small and cute
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys; sys.argv = [sys.argv[0]] + sys.argv[1:]; from tune import *; import tune; from foley import rec, fade, hp, lp, E
import os; O = SND + 'out/tune/'
w, seed, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); R = tune.R = np.random.default_rng(seed); tune.U = lambda a, b: float(R.uniform(a, b)); tune.C = lambda *a: a[int(R.integers(len(a)))]; U, C = tune.U, tune.C
good = JOB['giggle'][2]; best = []
if w in ('laugh', 'gig'):
    for i in range(n):
        p = PG(); 
        if w == 'laugh': p.update(n=C(6, 7, 8), src=C('f-ha', 'f-heeheehee', 'f-ah'), top=U(400, 560), syl=U(.09, .15), fall=U(.95, 1.02), gap=U(.03, .08))
        else: p.update(n=C(3, 4, 5), src=C('f-heeheehee', 'f-hee'), top=U(480, 640), h=U(.045, .075), hg=U(.05, .15))
        y = trim(bus(giggle(p), 140, 9000, .07)); s = score(y); best.append((sum(s[ix[k]] for k in good if k in ix) - .7 * sum(s[ix[k]] for k in BAD if k in ix), i, y, s, p))
    best.sort(key=lambda q: -q[0])
    for r, (g, i, y, s, p) in enumerate(best[:3]): sf.write(f'{O}{w}{seed}-{r+1}.wav', y / np.abs(y).max() * .8, SR); print(w, seed, r + 1, round(float(g), 2), f'{len(y)/SR:.2f}s', ', '.join(f'{NAMES[k][:22]} {s[k]:.2f}' for k in np.argsort(-s)[:5]), p['src'], round(p['top']), p['n'])
else:
    KEY = {'choo': ('Sneeze',), 'snore': ('Snoring',), 'purr': ('Purr',), 'munch': ('Chewing, mastication', 'Crunch', 'Biting')}[w]; files = [f for f in os.listdir(E) if f.endswith({'choo': '-21.wav', 'snore': '-28.wav', 'purr': '-28.wav', 'munch': '-29.wav'}[w])]
    from world import events
    for f in files:
        ev = events(f, up=.12, gap=.3 if w != 'munch' else .1)
        for rate in {'choo': (1.35, 1.55, 1.75), 'snore': (1.3, 1.5, 1.7), 'purr': (.9, 1.05, 1.2, 1.35), 'munch': (1.0, 1.15)}[w]:
            if w in ('purr', 'munch'): L = [(.05, 4.9)] if w == 'purr' else [(a, min(a + 1.4, 4.95)) for a, b, s in ev[:4]]
            else: L = [(max(0, a - .15), min(b + .1, a + 2.6, 4.98)) for a, b, s in ev[:3] if b - a > .15]
            for a, b in L:
                if b - a < .2: continue
                y = fade(rec(f, a, b, rate, 60 if w == 'purr' else 120, 3200 if w == 'purr' else 9000), .01, .08); s = score(y); g = sum(s[ix[k]] for k in KEY) - .4 * s[ix['Speech']] - .3 * (s[ix['Snoring']] if w == 'purr' else 0) - .3 * s[ix['Growling']]; best.append((g, f, y, s, (round(a, 2), round(b, 2), rate)))
    best.sort(key=lambda q: -q[0]); seen = {}; k = 0
    for g, f, y, s, p in best:
        if seen.get(f, 0) >= 2: continue
        seen[f] = seen.get(f, 0) + 1; k += 1; sf.write(f'{O}{w}-r{k}.wav', y / np.abs(y).max() * .8, SR); print(w, k, round(float(g), 2), f, p, f'{len(y)/SR:.2f}s', ', '.join(f'{NAMES[j][:22]} {s[j]:.2f}' for j in np.argsort(-s)[:5]))
        if k > 6: break
