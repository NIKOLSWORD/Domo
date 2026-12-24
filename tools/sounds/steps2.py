import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys; sys.path.insert(0, SND + 'src'); from foley import *; from world import events; from steps import *; from ear import hear, level
O = SND + 'out/steps/'
def test(n, L, gap=.4):
    v = mixat([(.15 + i * gap, q) for i, q in enumerate((L * 3)[:6])]); v = v / np.abs(v).max() * .8; h = hear(v, SR, 6); print(n.ljust(16), f'{len(L)} steps, {len(L[0])/SR:.2f}s |', ', '.join(f'{a[:24]} {b}' for a, b in h), flush=True); return dict(h)
for f in ('3-94344-A-25.wav', '3-94343-A-25.wav', '4-117627-A-25.wav', '4-117630-A-25.wav', '3-94342-A-25.wav', '3-249913-A-25.wav'):
    ev = [q for q in events(f, up=.25, gap=.06) if .06 < q[1] - q[0]][:5]
    for rate, hi in ((.9, 6000), (1.05, 4500)):
        L = [fade(rec(f, max(0, a - .02), min(4.98, a + .36), rate, 140, hi), .01, .1) for a, b, s in ev]
        if len(L) > 1: test(f'{f[:9]} {rate} {hi}', L); 
        if rate == .9:
            for i, q in enumerate(L[:4]): sf.write(f'{O}{f[:8]}-{i+1}.wav', q / np.abs(q).max() * .8, SR)
