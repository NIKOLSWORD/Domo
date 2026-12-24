# pick.py <category number,...> : ranks the recordings of a kind: how sure the listening model is, how quiet the background is, where the sound sits
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, glob, os; sys.path.insert(0, SND + 'src'); from ear import *
import csv; D = SND + 'esc/'; G = {'5': ('Meow', 'Cat', 'Purr'), '28': ('Snoring',), '21': ('Sneeze',), '10': ('Rain', 'Raindrop', 'Rain on surface'), '13': ('Cricket', 'Insect'), '14': ('Bird vocalization, bird call, bird song', 'Chirp, tweet'), '16': ('Wind', 'Wind noise (microphone)'), '12': ('Crackle', 'Fire'), '15': ('Drip', 'Water', 'Plop', 'Splash, splatter'), '25': ('Walk, footsteps', 'Run', 'Crunch', 'Rustle'), '19': ('Thunder',), '48': ('Fireworks', 'Firecracker'), '22': ('Clapping', 'Hands'), '29': ('Gurgling', 'Slurp', 'Chewing, mastication'), '34': ('Crack', 'Fizz', 'Clicking')}
import re; T = {}
for m in re.finditer(r'- \[(\d-\d+-[A-Z])\.ogg\]: clip derived from (.*?) \(', open(D + 'LICENSE.txt', encoding='utf8').read()): T[m[1]] = m[2]
for c in sys.argv[1].split(','):
    L = []
    for f in glob.glob(D + f'a/*-{c}.wav'):
        x, sr = sf.read(f); s = dict(hear(x, sr, 40)); g = sum(s.get(k, 0) for k in G[c]); w = int(sr * .03); e = np.array([np.sqrt(np.mean(x[i:i + w] ** 2)) for i in range(0, len(x) - w, w)]) + 1e-7; q = 20 * np.log10(np.percentile(e[e > 2e-6] if (e > 2e-6).sum() > 5 else e, 10) / e.max()); on = np.where(e > e.max() * .1)[0]; L.append((g, q, os.path.basename(f), round(on[0] * .03, 2), round(on[-1] * .03, 2), sorted(s.items(), key=lambda t: -t[1])[:4]))
    for g, q, f, a, z, s in sorted(L, key=lambda t: -t[0])[:9]: print(f'{f:22}{g:5.2f} floor {q:4.0f} dB  {a}-{z}s ', T[f[:-4].rsplit('-', 1)[0]][:30].ljust(31), ', '.join(f'{n[:18]} {v}' for n, v in s))
    print()
