# news.py : two pictures for the page "What's new": the phone that gets a new Domo, and the notes he sings.
# python3 news.py <folder> <pixels> <samples> <names, or all>
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from foodkit import *
G = {}
def game(f): G[f.__name__] = f; return f
def around(P, R):
    """The same outline with round corners, each with its own radius."""
    out = []
    for i, q in enumerate(R):
        a, b, d = Vector(P[i - 1]), Vector(P[i]), Vector(P[(i + 1) % len(P)]); u, v = (a - b), (d - b); e = min(q, u.length * .48, v.length * .48); s, t = b + u.normalized() * e, b + v.normalized() * e
        out += [tuple(s * (1 - k) ** 2 + b * 2 * k * (1 - k) + t * k * k) for k in (j / 7 for j in range(8))]
    return out
@game
def phone():
    """A clay phone with Domo's own face on the glass, and an arrow going in."""
    s = c('#EFDCC6', .55, .08, .3, bump=.1, bsize=70); g = c('#2E1230', .12, 1); L = [rbox('case', .64, .11, 1.08, .13, s, (0, 0, -.54)), rbox('glass', .53, .03, .96, .09, g, (0, -.05, -.48))]
    e = mat('eye', '#FFF3DF', .4, emit='#FFF0D8', glow=.7); o = globals()['shine']('#EE7F22')
    for x in (-.125, .125): L.append(tube('eye', [(x + .072 * cos(pi * i / 14), -.075, .1 + .07 * sin(pi * i / 14)) for i in range(15)], .02, e, 16, 2)); L += [kit.ball('end', .02, e, (x + k * .072, -.075, .1), n=20) for k in (-1, 1)]
    L.append(slab([(.062 * cos(t), .078 * sin(t)) for t in (pi + pi * i / 24 for i in range(25))], .03, .012, o, (0, -.075, .02), (pi / 2, 0, 0))); group(L, (-.12, 0, .58), (0, -.13, -.18), .94)
    w, k, q = .085, .2, .19; slab(around([(w, .5), (-w, .5), (-w, q), (-k, q), (0, -.03), (k, q), (w, q)], (.05, .05, .001, .03, .03, .03, .001)), .1, .026, o, (.34, -.34, .1), (pi / 2, 0, 0))
@game
def tune():
    y = globals()['shine']('#F0922E'); L = [kit.ball('n', .115, y, (x, 0, z), (1.2, .75, .84), (0, -.42, 0), n=44) for x, z in ((0, 0), (.42, .07))]
    L += [tube('stem', [(x + .118, 0, z + .03), (x + .118, 0, z + .56)], .026, y, 18, 3) for x, z in ((0, 0), (.42, .07))]
    L.append(slab(around([(.092, .49), (.564, .56), (.564, .7), (.092, .63)], (.03,) * 4), .06, .024, y, (0, 0, 0), (pi / 2, 0, 0))); group(L, (-.3, 0, .32), (0, .06, .1))
if __name__ == '__main__':
    OUT, PX, N, WHAT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    for q in (list(G) if WHAT == 'all' else WHAT.split(',')):
        try: scene(); G[q](); shoot(f'{OUT}/{q}.png', PX, PX, N); print('done', q, flush=True)
        except Exception as e: import traceback; print('FAILED', q, repr(e), traceback.format_exc()[-700:], flush=True)
