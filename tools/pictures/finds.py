# finds.py <out folder> <pixels> <samples> <names,... or all> [k/n] : what Domo brings home from his walks, one small thing a day
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from foodkit import *
import food as FOODS
G = {}
def find(name):
    def f(g): G[name] = g; return g
    return f
W, CREAM, RED, OR, GOLD, NIGHT, CLAY = '#FFF9EF', '#FBF0DC', '#D9553F', '#F08A34', '#F2B84B', '#2E1230', '#EFDCC6'
up_ = (pi / 2, 0, 0) # a flat thing that stands and looks at us
def gold(col='#E9B44C'): return c(col, .24, .5, 0, metal=.55)
def silver(): return c('#D5D9DE', .24, .4, 0, metal=.6)
def around(P, R):
    """The same outline with round corners, each with its own radius."""
    R = [R] * len(P) if not hasattr(R, '__len__') else R; out = []
    for i, q in enumerate(R):
        a, b, d = Vector(P[i - 1]), Vector(P[i]), Vector(P[(i + 1) % len(P)]); u, v = (a - b), (d - b); e = min(q, u.length * .48, v.length * .48); s, t = b + u.normalized() * e, b + v.normalized() * e
        out += [tuple(s * (1 - k) ** 2 + b * 2 * k * (1 - k) + t * k * k) for k in (j / 7 for j in range(8))]
    return out
def ringT(R, r, m, at=(0, 0, 0), rot=(0, 0, 0), a0=0, a1=2 * pi, n=40, sy=1): P = [(R * cos(a0 + (a1 - a0) * i / n), R * sy * sin(a0 + (a1 - a0) * i / n), 0) for i in range(n + 1)]; o = tube('ring', P, r, m, 14, 1); o.location = at; o.rotation_euler = rot; return o
def arc(x, y, z, r, m, q=.013, way=1): return [tube('arc', [(x + r * cos(pi * i / 12), y, z + way * r * sin(pi * i / 12)) for i in range(13)], q, m, 12, 2)] + [ball('e', q, m, (x + s * r, y, z), n=12) for s in (-1, 1)]
def bow(at, s, col, rot=(0, 0, 0), tails=True):
    m = c(col, .5, .15, .12); L = [ball('b', .1, m, (k * .105, 0, .012), (1.12, .5, .74), (0, -k * .32, 0), 28) for k in (-1, 1)] + [ball('k', .045, m, (0, -.035, 0), (1, .8, 1.1), n=20)]
    if tails: L += [puffy(curve([(-.03, .01), (.03, .01), (.045, -.09), (.058, -.2), (.0, -.165), (-.058, -.2), (-.045, -.09)], 5), .018, m, (k * .035, .0, -.02), (pi / 2, k * -.36, 0), (0, -.09), 16, .45) for k in (-1, 1)]
    return group(L, at, rot, s)
def lumps(n, R, r, m, at=(0, 0, 0), seed=1, sc=(1, 1, 1), k=16):
    rnd.seed(seed); L = []
    for i in range(n): z = 1 - 2 * (i + .5) / n; a = i * 2.39996; q = math.sqrt(1 - z * z); L.append(ball('l', r * rnd.uniform(.8, 1.2), m, (at[0] + R * q * cos(a) * sc[0], at[1] + R * q * sin(a) * sc[1], at[2] + R * z * sc[2]), n=k))
    return L
def snowbank(w=.5, d=.34, h=.1, at=(0, 0, 0), seed=3, col='#F4F8FD'): rnd.seed(seed); p = [rnd.uniform(0, 6) for _ in range(4)]; return fruit('sn', [(0, 0), (w * .8, 0), (w, h * .35), (w * .82, h * .8), (w * .4, h), (0, h * 1.04)], c(col, .8, 0, .4), nu=100, scale=(1, d / w, 1), at=at, wob=lambda a, t: 1 + .05 * sin(3 * a + p[0]) + .035 * sin(5 * a + p[1]))
def grass(w=.5, d=.34, h=.1, at=(0, 0, 0), col='#7FA653', under='#8A5F3E'):
    turn([(0, 0), (w * .8, 0), (w * .97, h * .5), (w * .9, h * .7), (0, h * .7)], c(under, .9), .03, at, scale=(1, d / w, 1)); return fruit('gr', [(0, h * .4), (w * .95, h * .45), (w, h * .72), (w * .86, h), (w * .4, h * 1.12), (0, h * 1.15)], c(col, .9, 0, .2, bump=.5, bsize=40), nu=120, scale=(1, d / w, 1), at=at, wob=lambda a, t: 1 + .02 * sin(9 * a) + .015 * sin(17 * a))
def house(s=1): return around([(.42 * s, 0), (.5 * s, .2 * s), (.5 * s, .44 * s), (0, .86 * s), (-.5 * s, .44 * s), (-.5 * s, .2 * s), (-.42 * s, 0)], [.2 * s, .2 * s, .07 * s, .1 * s, .07 * s, .2 * s, .2 * s])
def mini(at=(0, 0, 0), s=1, rot=(0, 0, 0)):
    """Domo himself, very small."""
    m = c(CLAY, .6, .06, .25); g = c(NIGHT, .12, 1); e = mat('eye', '#FFF3DF', .4, emit='#FFF0D8', glow=.7); o = shine(OR); L = [slab(house(), .5, .15, m, (0, .25, .5), up_), rbox('ch', .13, .14, .34, .03, m, (.27, .02, 1.0), n=14), slab(circ(.375, .245), .07, .03, g, (0, -.215, .86), up_), turn([(0, 0), (.24, 0), (.31, .1), (.27, .36), (.16, .54), (0, .54)], m, .04)]
    for x in (-.15, .15): L += arc(x, -.29, .87, .06, e, .02)
    L.append(slab([(.055 * cos(t), .06 * sin(t)) for t in (pi + pi * i / 16 for i in range(17))], .03, .012, o, (0, -.275, .8), up_)); L += [ball('ear', .1, m, (k * .51, 0, .84), (.55, 1, 1.1), n=20) for k in (-1, 1)] + [ringT(.095, .022, o, (k * .49, 0, .84), (0, pi / 2, 0), n=20) for k in (-1, 1)]
    L += [ball('arm', .085, m, (k * .29, -.06, .3), (.8, .9, 1.7), (0, k * -.4, 0), 18) for k in (-1, 1)] + [ball('leg', .1, m, (k * .13, -.03, .0), (1, 1.1, .8), n=18) for k in (-1, 1)] + [tube('v', [(-.09, -.292, .3), (-.03, -.302, .24), (.1, -.285, .37)], .026, o, 12, 3)]; return group(L, at, rot, s)
# ---- shapes for the rest of the year
def puffy(P, h, m, at=(0, 0, 0), rot=up_, mid=(0, 0), nv=40, k=.62, back=.6):
    """A cushion with the outline P: no edges that could break, and it can be painted all over."""
    n = len(P); X = lambda f: abs(cos(f)) ** k; Y = lambda f: (abs(sin(f)) ** .9) * (1 if f > 0 else -back)
    return surf('pf', lambda u, v: (lambda p, f: (mid[0] + (p[0] - mid[0]) * X(f), mid[1] + (p[1] - mid[1]) * X(f), h * Y(f)))(P[round(u * n) % n], -pi / 2 + pi * v), m, n, nv, at, rot)
def polar(f, n=200): return [(f(a) * cos(a), f(a) * sin(a)) for a in (2 * pi * i / n for i in range(n))]
def curve(P, k=10): return spline(P, k, True)
def smile(C, R, z=0, g=.3, r=.12, col='#3A2233', mouth=OR, q=.034, sx=1, sz=1, sy=1, drop_=.2):
    """Domo's kind of face on something round: two happy arcs and an orange mouth. Sizes are parts of the radius."""
    m = c(col, .35, .4); y = lambda x, w: C[1] - math.sqrt(max(.0001, 1 - (x / (R * sx)) ** 2 - (w / (R * sz)) ** 2)) * R * sy - .004; L = []
    for s in (-1, 1): L.append(tube('e', [(C[0] + s * g * R + r * R * cos(pi * i / 12), y(s * g * R + r * R * cos(pi * i / 12), z * R + r * R * sin(pi * i / 12)), C[2] + z * R + r * R * sin(pi * i / 12)) for i in range(13)], q * R, m, 10, 2))
    if mouth: w = z * R - drop_ * R; L.append(slab([(r * .95 * R * cos(t), r * R * sin(t)) for t in (pi + pi * j / 14 for j in range(15))], .05 * R, .02 * R, shine(mouth), (C[0], y(0, w) + .035 * R, C[2] + w + .05 * R), up_))
    return L
def petals(n, l, w, m, at, tilt_=0, off=0, bend=.15, fold=.12): return [leafy('p', l, w, m, at, (pi / 2 - tilt_ * 0, -(2 * pi * i / n + off), 0), bend, fold) for i in range(n)]
def dirt(w=.34, d=.26, h=.07, at=(0, 0, 0)): return turn([(0, 0), (w * .9, 0), (w, h * .5), (w * .8, h), (0, h * 1.1)], c('#7A543A', .95, 0, .05, bump=.5, bsize=30), .03, at, scale=(1, d / w, 1))
def water(w=.5, d=.3, at=(0, 0, 0)): return turn([(0, 0), (w, 0), (w * 1.0, .012), (w * .96, .022), (0, .022)], c('#8CC6E6', .06, 1, .2), .01, at, scale=(1, d / w, 1))
def sand(w=.5, d=.34, h=.09, at=(0, 0, 0)): rnd.seed(9); return fruit('sa', [(0, 0), (w * .85, 0), (w, h * .35), (w * .8, h * .85), (w * .4, h), (0, h * 1.05)], c('#EED3A0', .95, 0, .1, bump=.35, bsize=70), nu=90, scale=(1, d / w, 1), at=at, wob=lambda a, t: 1 + .035 * sin(3 * a + 1) + .02 * sin(7 * a))
def ell(n, a, b, at, rot=(0, 0, 0), m=None, cz=1): return ball(n, 1, m, at, (a, b, cz), rot, 36)
# ---- winter
@find('pine')
def _():
    m = painted('pine', .62, .08, .1); rnd.seed(5); ball('core', .2, c('#6E4427', .8), (0, 0, .47), (1, 1, 1.9))
    for i in range(118):
        t = (i + .5) / 118; a = i * 2.39996; z = .07 + .83 * t; R = .345 * (sin(pi * (.12 + .88 * t) ** .8) ** .75) * (1 if t < .9 else .9) + .015; s = .118 * (.62 + .55 * sin(pi * min(1, t * 1.05)) ** .8); o = ball('s', s, m, (R * .86 * cos(a), R * .86 * sin(a), z), (.86, .4, .74), (.62 - .75 * t, 0, a + pi / 2), 18)
        paint(o, lambda x, y, q, s=s: mixc('#7C4B2A', '#C99763', step(-.1, .75, q / s)))
    stem([(0, 0, .88), (0, 0, .97), (.03, 0, 1.03)], [.045, .036, .04], '#6E4427')
@find('mitten')
def _():
    r = c('#D9553F', .85, 0, .15, bump=.55, bsize=75); w = c(W, .8, 0, .2, bump=.3, bsize=70); L = [puffy(curve([(-.2, -.1), (.2, -.1), (.255, .12), (.265, .34), (.2, .55), (.0, .65), (-.2, .55), (-.245, .38), (-.33, .36), (-.43, .43), (-.52, .38), (-.49, .24), (-.35, .1), (-.23, .03)], 9), .15, r, (0, 0, .22), up_, (0, .28), 50, .45, 1)]
    L += [rbox('cuff', .52, .36, .22, .1, w, (0, 0, .04), n=30, shape=lambda x, y, z: (x * (1 + .025 * sin(x * 75)), y, z))]; f = c(W, .7, 0, .2)
    for i in range(6): a = i * pi / 3; L.append(tube('f', [(.01, -.158, .55), (.01 + .13 * cos(a), -.142, .55 + .13 * sin(a))], .012, f, 10, 2)); L += [tube('f', [(.01 + .08 * cos(a), -.152, .55 + .08 * sin(a)), (.01 + .08 * cos(a) + .05 * cos(a + k), -.146, .55 + .08 * sin(a) + .05 * sin(a + k))], .01, f, 8, 2) for k in (-.8, .8)]
    L += [ball('d', .018, f, (x, -.153, .37), n=12) for x in (-.13, -.045, .045, .13)]; group(L, (.08, 0, .02), (0, -.12, .0), 1.08)
@find('icicle')
def _():
    m = mat('icy', '#BFE0F5', .06, coat=1, sss=.35, trans=.25, spec=.7); w = c('#F6FAFF', .8, 0, .4); rnd.seed(2); L = [ball('s', r, w, (x, y, z), (1.25, 1, .78), n=28) for x, y, z, r in ((-.34, 0, .93, .13), (-.13, -.03, .96, .17), (.12, 0, .97, .16), (.34, .01, .92, .13), (0, .1, .93, .15), (-.24, -.08, .89, .1), (.24, -.08, .89, .1))]
    for x, l, r, q in ((-.33, .36, .07, 1), (-.12, .78, .112, 2), (.12, .5, .09, 3), (.32, .28, .062, 4)): L.append(fruit('i', [(0, 0), (r * .16, .02), (r * .38, l * .25), (r * .66, l * .55), (r, l * .86), (r * 1.1, l)], m, at=(x, -.02, .9 - l), nu=40, wob=lambda a, t, q=q: 1 + .09 * sin(t * 26 + q) + .03 * sin(3 * a + q)))
    ball('dr', .028, m, (-.12, -.02, .055), (1, 1, 1.3), n=18)
@find('flake')
def _():
    m = c('#B9DCF4', .25, .6, .3); w = c('#EAF6FF', .35, .5, .3); L = [slab(circ(.1, n=6), .1, .03, w, (0, .05, 0), up_)]
    for i in range(6):
        a = i * pi / 3 + pi / 6; u = lambda r, k=0, d=0: (r * cos(a) + d * cos(a + k), 0, r * sin(a) + d * sin(a + k)); L.append(tube('a', [u(.04), u(.25), u(.46)], .034, m, 16, 3)); L.append(ball('t', .047, w, u(.47), n=20))
        for r, d in ((.2, .13), (.32, .1)): L += [tube('b', [u(r), u(r, k, d)], .025, m, 14, 3) for k in (-1.0, 1.0)] + [ball('t', .03, w, u(r, k, d), n=16) for k in (-1.0, 1.0)]
    group(L, (0, 0, .53), (0, .1, -.32))
@find('globe')
def _():
    turn([(0, 0), (.36, 0), (.385, .04), (.35, .13), (.3, .19), (0, .2)], shine('#C9682E'), .03); band(.374, .36, .065, .1, gold(), .006); turn([(0, .19), (.29, .19), (.3, .22), (0, .22)], gold(), .01); w = c('#F7FAFF', .8, 0, .4); turn([(0, .22), (.24, .22), (.335, .36), (.2, .4), (0, .42)], w, .05); mini((-.02, -.03, .385), .37, (0, 0, .12)); rnd.seed(4)
    for x, y, s in ((-.22, .06, .8), (.23, .08, 1)): t = c('#5F9A5B', .7, 0, .15); [turn([(0, 0), (.075 * k, 0), (0, .13 * k)], t, .012, (x, y, .4 + z * s), n=30) for z, k in ((0, s), (.07, s * .8), (.13, s * .6))]
    for i in range(46): a, q, z = rnd.uniform(0, 2 * pi), rnd.uniform(.05, .29), rnd.uniform(.46, .82); ball('f', rnd.uniform(.007, .013), w, (q * cos(a), -abs(q * sin(a)) * .9, z), n=8)
    ball('g', .365, clear('glass', '#DCEFFC', .05, .5, .03), (0, 0, .555), n=80)
@find('bell')
def _():
    g = gold(); L = [turn([(0, .6), (.06, .6), (.15, .54), (.195, .4), (.225, .24), (.31, .1), (.335, .045), (.315, .015), (.285, .03), (.2, .16), (0, .22)], g, .035), ringT(.07, .021, g, (0, 0, .66), (pi / 2, 0, 0), n=26), ball('c', .07, c('#B5762E', .3, .4, 0, metal=.4), (0, 0, .03), n=26), band(.232, .206, .2, .32, c('#F9DB8C', .3, .4, 0, metal=.4), .008)]; L += [ball('d', .013, g, (.226 * sin(a), -.226 * cos(a), .26), n=10) for a in (-1.2, -.8, -.4, 0, .4, .8, 1.2)]
    group(L, (0, 0, .1), (0, .16, 0)); bow((.09, -.06, .8), 1.45, RED, (0, .12, 0))
@find('sled')
def _():
    r = shine('#C9473A'); w = c('#D79A5B', .5, .2, .1, bump=.12, bsize=30); L = [rbox('s', .86, .1, .04, .018, w, (-.03, y, .25), n=16) for y in (-.18, -.06, .06, .18)] + [rbox('x', .07, .44, .04, .015, w, (x, 0, .215), n=12) for x in (-.3, .22)]
    for y in (-.2, .2): L += [tube('r', [(-.5, y, .035), (-.2, y, .03), (.28, y, .03), (.45, y, .07), (.54, y, .19), (.49, y, .3), (.38, y, .3)], .026, r, 16, 6)] + [tube('p', [(x, y, .04), (x, y, .23)], .02, r, 12, 2) for x in (-.3, .22)]
    L += [tube('c', [(.52, -.2, .2), (.52, .2, .2)], .02, r, 12, 2), tube('rope', [(.52, -.2, .22), (.62, -.12, .06), (.66, 0, .02), (.62, .12, .06), (.52, .2, .22)], .012, c('#F3E3C4', .9), 10, 8)]; group(L, (-.02, 0, .22), (.42, -.06, -.62), .97)
@find('candle')
def _():
    b = shine('#5C86B8'); turn([(0, 0), (.27, 0), (.36, .05), (.37, .075), (.345, .085), (.26, .045), (0, .04)], b, .018); turn([(0, .03), (.135, .03), (.15, .12), (.135, .13), (.12, .1), (0, .1)], b, .015); ringT(.085, .024, b, (.42, 0, .1), (pi / 2, 0, 0), n=30); w = c('#FFF3D9', .45, .3, .6)
    turn([(0, .05), (.108, .05), (.108, .56), (.095, .585), (.06, .572), (0, .565)], w, .02); rnd.seed(3)
    for a, l in ((-.5, .2), (.35, .3), (1.1, .12), (-1.3, .26)): x, y = .108 * sin(a), -.108 * cos(a); tube('d', [(x * .9, y * .9, .58), (x, y, .55), (x, y, .56 - l)], [.022, .026, .02], w, 12, 4); ball('d', .03, w, (x, y, .555 - l), (1, 1, 1.25), n=16)
    tube('w', [(0, 0, .56), (.004, 0, .63)], .009, c('#4A342A', .9), 8, 2); f = mat('fl', '#B65A12', .5, emit='#FF9A33', glow=.8); h = mat('fl2', '#FFE2A0', .5, emit='#FFEBB0', glow=.75); turn([(0, .6), (.05, .635), (.066, .69), (.043, .775), (0, .87)], f, .03, scale=(1, .8, 1)); turn([(0, .625), (.026, .645), (.034, .685), (.018, .73), (0, .765)], h, .012, (0, -.034, 0), scale=(1, .8, 1))
@find('ginger')
def _():
    b = c('#B87238', .75, .05, .12, bump=.25, bsize=45); i = c('#FFFAF0', .45, .3, .25); L = [slab(house(1.02), .15, .06, b, (0, .07, 0), up_), slab(around([(-.07, 0), (.07, 0), (.07, .26), (-.07, .26)], .03), .13, .05, b, (.28, .06, .62), up_)]
    P = [(x * .86, .035 + z * .885) for x, z in house(1.02)]; L.append(tube('i', [(x, -.082, z) for x, z in P + P[:2]], .016, i, 12, 1)); L.append(tube('sn', [(x, -.05, .47 + (.43 * (1 - abs(x) / .53)) + (.02 * sin(x * 48))) for x in (-.5 + i_ * .02 for i_ in range(51))], .042, i, 14, 1)); L.append(tube('sn', [(.2, -.03, .885), (.28, -.03, .9), (.36, -.03, .885)], .035, i, 14, 3))
    for x in (-.17, .17): L += arc(x, -.085, .42, .07, i, .018)
    L += [slab([(.07 * cos(t), .075 * sin(t)) for t in (pi + pi * j / 16 for j in range(17))], .045, .018, shine(OR), (0, -.07, .355), up_)] + [ball('b', .035, shine(k), (x, -.085, z), (1, .7, 1), n=18) for x, z, k in ((-.24, .16, '#5FA052'), (0, .13, RED), (.24, .16, '#F2B84B'))]; group(L, (0, 0, .05), (0, 0, .0), 1.02)
@find('hat')
def _():
    m = painted('knit', .9, 0, .15, bump=.5, bsize=60); D = fruit('d', [(.33, .16), (.375, .27), (.37, .42), (.3, .58), (.15, .7), (0, .735)], m, 34, .07, nu=272, k=10)
    paint(D, lambda x, y, z: CREAM if .4 < z < .52 and abs((math.atan2(y, x) * 34 / (2 * pi) * .5) % 1 - .5) * .24 + .4 < z < .52 - abs((math.atan2(y, x) * 34 / (2 * pi) * .5) % 1 - .5) * .1 else '#3F7F8C' if .33 < z < .57 else '#E8803A'); u = c('#F6E6CC', .9, 0, .2, bump=.5, bsize=60)
    surf('cuff', lambda a, v: ((.345 + .062 * cos(2 * pi * v)) * (1 + .018 * sin(34 * 2 * pi * a)) * cos(2 * pi * a), (.345 + .062 * cos(2 * pi * v)) * (1 + .018 * sin(34 * 2 * pi * a)) * sin(2 * pi * a), .16 + .115 * sin(2 * pi * v)), u, 272, 24); p = c('#FFF6E6', .95, 0, .3); lumps(130, .125, .042, p, (0, 0, .82), 6, k=12); ball('p', .13, p, (0, 0, .82))
@find('star')
def _():
    r = lambda k: polar(lambda a: k * (.36 + .115 * cos(5 * (a - pi / 2)) + .012 * cos(10 * (a - pi / 2))), 300); g = gold('#F0B23F'); L = [puffy(r(1), .12, g), puffy(r(.6), .05, c('#FFDF8E', .3, .5, 0, metal=.3), (0, -.085, 0)), ringT(.045, .012, g, (0, 0, .5), (pi / 2, 0, 0), n=20), tube('t', [(0, 0, .53), (-.02, 0, .58), (.04, 0, .62), (.0, 0, .665)], .011, c(RED, .8), 10, 8)] + smile((0, -.075, 0), .3, .02, .3, .13, '#8A5A1E', OR, .036, 3, 3, .3, .25); group(L, (0, 0, .44), (0, .14, 0))
@find('cinnamon')
def _():
    m = c('#A5623A', .7, .05, .1, bump=.35, bsize=26); d = c('#7C4527', .8)
    def stick(at, rot, l=.84, r=.078): S = [surf('s', lambda u, v, k=k: (l * (v - .5), k * r * .82 + (r * (.32 + .68 * u)) * cos(k * (5.6 * u * 1.6 + .6)) * k, (r * (.32 + .68 * u)) * sin(k * (5.6 * u * 1.6 + .6))), m, 60, 10, closed=False) for k in (1, -1)]; return group(S, at, rot)
    L = [stick((0, .1, .12), (0, 0, .06)), stick((.02, -.13, .11), (0, 0, -.05)), stick((-.02, -.02, .26), (0, 0, .02))]; t = c('#D9553F', .8); L += [surf('t', lambda u, v, x=x: (x + .014 * cos(2 * pi * v), (.215 + .014 * sin(2 * pi * v)) * cos(2 * pi * u) * 1.02 - .015, .165 + (.18 + .014 * sin(2 * pi * v)) * sin(2 * pi * u)), t, 60, 10) for x in (-.03, .01)]; g = group(L, (0, .06, .17), (.28, 0, .42), 1.05)
    a = c('#8E4F2C', .5, .2); S = [leafy('p', .2, .1, a, (0, 0, .03), (0, -.3, 2 * pi * i / 8), .1, .3) for i in range(8)] + [ball('s', .026, shine('#6E3516'), (.115 * cos(2 * pi * i / 8), .115 * sin(2 * pi * i / 8), .072), (1.3, .8, .7), (0, 0, 2 * pi * i / 8), 14) for i in range(8)] + [ball('m', .03, a, (0, 0, .05), n=14)]; group(S, (.24, -.34, .17), (1.05, 0, .2), 1.05); bow((-.0, -.2, .4), .8, RED, (-.2, 0, .3), False)
@find('skate')
def _():
    def one(at, k):
        m = c(k, .5, .25, .15); L = [puffy(curve([(-.27, .2), (.0, .19), (.24, .2), (.375, .27), (.36, .37), (.22, .43), (.09, .5), (.06, .64), (.075, .82), (.05, .88), (-.23, .88), (-.255, .8), (-.215, .62), (-.27, .42)], 9), .14, m, (0, 0, 0), up_, (-.06, .4), 48, .42, 1), slab(around([(-.3, .13), (.28, .13), (.4, .18), (.36, .24), (.2, .215), (-.28, .215)], .035), .23, .016, c('#8A5730', .5, .2), (0, .115, 0), up_)]; s = silver()
        L += [slab(around([(-.36, .0), (.36, 0), (.47, .05), (.5, .12), (.46, .13), (.42, .065), (.33, .045), (-.36, .045)], .012), .034, .005, s, (0, .017, 0), up_)] + [rbox('p', .05, .06, .12, .015, s, (x, 0, .03), n=10) for x in (-.2, .22)]; l = c(OR, .7); L += [tube('l', [(x - .05, -.145, z - .012), (x + .05, -.12, z + .012), (x + .1, -.05, z + .018)], .014, l, 10, 4) for x, z in ((.01, .53), (-.02, .61), (-.02, .69), (-.01, .77))]; f = c('#FFFDF8', .95, 0, .3); rnd.seed(3); L += [ball('f', rnd.uniform(.05, .066), f, (-.09 + .165 * cos(a), .14 * sin(a), .885 + rnd.uniform(-.012, .012)), n=14) for a in (2 * pi * i / 14 for i in range(14))]; return group(L, at)
    one((-.1, .22, .1), '#EBD9C6'); one((.03, -.08, .0), '#FFF6EA')
@find('socks')
def _():
    m = painted('sock', .9, 0, .15, bump=.5, bsize=60); A, B, C_, D = '#B9382F', '#FBF0DC', '#2F4A6B', '#E9A63A'
    def one(at, rot, f):
        Q = spline([(0, 0, .92, .148), (0, 0, .7, .142), (0, 0, .5, .14), (.005, 0, .34, .145), (.05, 0, .2, .152), (.16, 0, .125, .142), (.3, 0, .11, .135), (.42, 0, .108, .118), (.5, 0, .11, .07), (.525, 0, .11, .012)], 9); n = len(Q); S = [0]
        for a, b in zip(Q, Q[1:]): S.append(S[-1] + math.dist(a[:3], b[:3]))
        N = []
        for i in range(n): d = Vector(Q[min(n - 1, i + 1)][:3]) - Vector(Q[max(0, i - 1)][:3]); d.normalize(); N.append(d)
        def g(u, v): i = round(v * (n - 1)); q = Q[i]; t = N[i]; x = Vector((0, 1, 0)); w = t.cross(x); a = 2 * pi * u; r = q[3] * (1 + (.03 * sin(28 * a) if S[i] < .16 else 0)); return tuple(Vector(q[:3]) + w * cos(a) * r + x * sin(a) * r * .9)
        o = surf('so', g, m, 168, n - 1); L = []; col = {}
        for j in range(n):
            for k in range(168): col[len(L)] = f(S[j], k / 168); L.append(1)
        z = iter(range(len(L))); paint(o, lambda x, y, q: col[next(z)]); return group([o, slab(circ(.12, .115), .02, .006, c('#7A2A26', .95), (0, 0, .9))], at, rot)
    def pat(s, u):
        k = (u * 14) % 1; t = lambda a, b: (s - a) / (b - a)
        if s < .16: return B
        if .2 < s < .23 or .47 < s < .5: return D
        if .23 < s < .47: return B if abs(k - .5) * 2 < 1 - abs(t(.23, .47) - .5) * 2 and not abs(k - .5) * 2 < .55 - abs(t(.23, .47) - .5) * 2 else C_ if abs(k - .5) * 2 < .55 - abs(t(.23, .47) - .5) * 2 else A
        if .62 < s < .8 and .28 < u < .72: return C_
        if s > 1.16: return C_
        return B if .98 < s < 1.06 and (u * 28) % 1 < .5 else A
    one((-.22, .14, .06), (0, .0, .1), pat); one((-.06, -.14, .0), (0, .06, -.1), pat)
# ---- Georgia
@find('kvevri')
def _():
    m = c('#C4703F', .8, .05, .12, bump=.3, bsize=22); d = c('#8E4B2A', .85); grass(.47, .36, .12); turn([(0, .0), (.1, .0), (.27, .2), (.345, .42), (.32, .62), (.2, .76), (.16, .8), (.165, .86), (.2, .9), (.2, .93), (.165, .94), (.14, .9), (.13, .8), (0, .78)], m, .05, (0, 0, .06)); [band(r0, r1, z, z + .035, d, .008, (0, 0, .06)) for r0, r1, z in ((.335, .341, .36), (.343, .337, .47), (.316, .293, .62))]; o = c('#A9592F', .85)
    decal([(.05 * sin(t) * 1.0, .05 * cos(t)) for t in (2 * pi * i / 24 for i in range(24))], .345, .49, o); [stem([(x, y, .12), (x + .01 * k, y, .2), (x + .05 * k, y - .02, .26)], [.013, .011, .004], '#6F9A45') for x, y, k in ((-.33, -.2, -1), (-.29, -.23, 1), (.32, -.2, 1), (.36, -.15, -1), (.27, -.25, -1))]
@find('churchkhela')
def _():
    def one(x, l, col, s, a, y=0):
        L = [tube('st', [(0, 0, l + .0), (0, 0, l + .13)], .011, c('#F3E3C4', .9), 10, 2), ringT(.034, .011, c('#F3E3C4', .9), (0, 0, l + .16), (pi / 2, 0, 0), n=16)]; P = [(0, 0), (.055, .008), (.1, .06), (.112, .2), (.115, l * .5), (.108, l * .75), (.07, l * .95), (.02, l), (0, l)]; L.append(fruit('c', P, c(col, .32, .5, .35, bump=.05, bsize=12), nu=70, k=16, wob=lambda a_, t: 1 + .15 * sin(t * s) * (1 - (2 * t - 1) ** 8) + .05 * sin(2 * a_ + t * 20))); return group(L, (x, y, 0), (0, a, 0))
    one(-.26, .74, '#8E2F2A', 40, -.05).location.z = .06; one(.02, .86, '#C98636', 46, .02, -.04).location.z = .0; one(.3, .7, '#5B2A3E', 38, .07).location.z = .1
@find('khinkali')
def _(): FOODS.khinkali()
@find('tower')
def _():
    rnd.seed(8); T = [rnd.uniform(-.09, .09) for _ in range(997)]
    def stone(x, y, z, s=1): z *= s; row = int(z / .062); q = x + y * 1.0 + (row % 2) * .055; k = int((q + 9) / .11); j = min(abs((z / .062) % 1 - .5) * 2, 1); i = abs(((q + 9) / .11) % 1 - .5) * 2; b = mixc('#C9B39A', '#A48C74', .5 + 5 * T[(row * 31 + k * 7) % 997]); return mixc(b, '#7E6A58', step(.78, .97, max(j, i)) * .8)
    m = painted('stone', .85, 0, .1, bump=.3, bsize=30); b = rbox('b', .36, .36, .7, .02, m, (0, 0, .07), n=110, shape=lambda x, y, z: (x * (1.12 - .28 * z / .7), y * (1.12 - .28 * z / .7), z)); paint(b, stone); k = rbox('k', .37, .37, .17, .018, m, (0, 0, .755), n=70); paint(k, stone); d = c('#4A3A33', .9)
    [rbox('c', .05, .05, .06, .012, c('#B49C84', .85), (x, y, .72), n=8) for x in (-.13, -.045, .045, .13) for y in (-.165,)]; [rbox('w', .05, .03, .075, .012, d, (x, -.176, .81), n=8) for x in (-.09, .0, .09)]; [slab(around([(-.026, 0), (.026, 0), (.026, .075), (0, .1), (-.026, .075)], .01), .02, .006, d, (x, -.165 + z * .045, z), up_) for x, z in ((0, .56), (.02, .36))]; slab(around([(-.05, 0), (.05, 0), (.05, .13), (0, .17), (-.05, .13)], .02), .02, .006, d, (-.02, -.197, .09), up_)
    r = c('#6B5648', .85); obj('r', [(-.21, -.21, .925), (.21, -.21, .925), (.21, .21, .925), (-.21, .21, .925), (0, -.21, 1.02), (0, .21, 1.02)], [(0, 1, 4), (1, 2, 5, 4), (2, 3, 5), (3, 0, 4, 5), (0, 3, 2, 1)], r, False); snowbank(.46, .34, .13, (0, 0, 0)); w = c('#F6FAFF', .8, 0, .4); tube('s', [(0, -.2, 1.02), (0, .2, 1.02)], .024, w, 14, 2); [obj('s', [(0, -.22, 1.04), (0, .22, 1.04), (q * .2, .22, .945), (q * .2, -.22, .945)], [(0, 1, 2, 3)], w) for q in (-1, 1)]
@find('drum')
def _():
    w = c('#B5713F', .5, .3, .1, bump=.08, bsize=16); s = c('#FBEBCF', .6, .1, .3); r = c('#F3E3C4', .9); L = [turn([(0, 0), (.33, 0), (.345, .04), (.345, .5), (.33, .54), (0, .54)], w, .02), turn([(0, .53), (.33, .53), (.345, .55), (.33, .575), (0, .58)], s, .015)]; L += [band(.35, .35, z, z + .055, c('#7C4527', .5, .3), .012) for z in (.015, .465)]; n = 12
    for i in range(n): a, b, d = 2 * pi * i / n, 2 * pi * (i + .5) / n, 2 * pi * (i + 1) / n; R = .372; L.append(tube('z', [(R * cos(a), R * sin(a), .5), (R * 1.01 * cos((a + b) / 2), R * 1.01 * sin((a + b) / 2), .27), (R * cos(b), R * sin(b), .035), (R * 1.01 * cos((b + d) / 2), R * 1.01 * sin((b + d) / 2), .27), (R * cos(d), R * sin(d), .5)], .013, r, 10, 6)); L.append(ringT(.026, .011, c('#8E4B2A', .6), ((R + .006) * cos(b), (R + .006) * sin(b), .13), (0, pi / 2, b), n=14))
    L.append(ringT(.13, .006, c('#E0B98A', .7), (0, 0, .578), n=40)); group(L, (0, .02, .17), (.52, -.12, 0), 1.08)
@find('horn')
def _():
    m = painted('horn', .22, .7, .1); P = [(.36, 0, .74), (.33, 0, .5), (.2, 0, .27), (0, 0, .15), (-.22, 0, .16), (-.4, 0, .3), (-.46, 0, .46)]; o = tube('h', P, [.155, .15, .132, .108, .082, .052, .02], m, 40, 12); paint(o, lambda x, y, z: mixc('#3A2A28', '#E9D6B4', step(-.3, .3, x + .1 * sin(z * 14)) * .85)); s = silver(); L = [o, tube('rim', [(.362, 0, .7), (.366, 0, .79)], [.166, .172], s, 40, 3), ringT(.168, .014, s, (.366, 0, .79), n=40), ball('w', .15, shine('#7E1F33'), (.366, 0, .775), (1, 1, .08)), ball('t', .036, s, (-.47, 0, .49), n=20), ringT(.118, .014, s, (.0, 0, .15), (0, pi / 2, 0), n=30)]
    L += [ringT(.03, .009, s, (.0 + .32 * t - .0 - .39 * (1 - t) * 0 - .4 * (1 - t), -.0, .62 - .22 * sin(pi * t) + .1 * t), (pi / 2 * (i % 2), .3, 0), n=14) for i, t in ((i, i / 13) for i in range(14))]; group(L, (.03, 0, .06), (.1, 0, .0), 1.0)
@find('svanhat')
def _():
    m = c('#B3ACA3', .98, 0, .1, bump=.5, bsize=55); k = c('#3B2F2E', .85); turn([(0, .58), (.14, .56), (.3, .42), (.36, .2), (.385, .06), (.37, .0), (.34, .02), (0, .1)], m, .06, (0, 0, .2)); at = .2; ringT(.383, .021, k, (0, 0, at + .06), n=60)
    for a in (pi / 4, 3 * pi / 4): tube('x', [(cos(a) * r, sin(a) * r, at + z) for r, z in ((-.383, .09), (-.366, .2), (-.305, .43), (-.145, .575), (0, .597), (.145, .575), (.305, .43), (.366, .2), (.383, .09))], .019, k, 14, 8)
    ringT(.1, .017, k, (0, 0, at + .59), n=30); ball('t', .034, k, (0, 0, at + .605), n=16)
@find('borjgali')
def _():
    w = c('#A8683A', .5, .25, .1, bump=.12, bsize=20); g = gold('#F0C060'); L = [turn([(0, 0), (.44, 0), (.47, .03), (.47, .07), (.44, .1), (.4, .085), (0, .085)], w, .02), ringT(.435, .018, g, (0, 0, .095), n=60)]
    for i in range(7): a = 2 * pi * i / 7; L.append(tube('arm', [((.07 + .315 * t) * cos(a + 1.5 * t ** 1.45), (.07 + .315 * t) * sin(a + 1.5 * t ** 1.45), .088) for t in (j / 16 for j in range(17))], [.006 + .05 * sin(pi * (.12 + .88 * j / 16)) ** .8 for j in range(17)], g, 18, 3))
    L.append(ball('m', .085, g, (0, 0, .1), (1, 1, .5), n=30)); group(L, (0, .1, .52), (pi / 2 - .12, 0, 0), 1.0)
@find('cable')
def _():
    r = shine('#CF4B3C'); w = c(W, .4, .3); g = c('#38505F', .12, .9); s = silver(); L = [rbox('b', .62, .44, .5, .1, r, (0, 0, .1), n=40), rbox('s', .635, .455, .1, .045, w, (0, 0, .2), n=24), rbox('t', .54, .38, .06, .028, w, (0, 0, .585), n=20)]; L += [rbox('w', .155, .03, .2, .014, g, (x, -.217, .345), n=14) for x in (-.18, 0, .18)] + [rbox('w', .03, .3, .2, .014, g, (q * .304, 0, .345), n=14) for q in (-1, 1)]
    L += [tube('h', [(0, 0, .62), (0, 0, .76), (.05, 0, .84), (0, 0, .93)], .022, s, 14, 6), rbox('c', .3, .06, .05, .02, c('#5A5F66', .4, .3), (0, 0, .915), n=12)] + [turn([(0, -.03), (.045, -.03), (.035, 0), (.045, .03), (0, .03)], s, .006, (x, -.0, .975), (pi / 2, 0, 0), n=24) for x in (-.1, .1)]; L.append(decal(heart(.1), -.228, .25, r)); group(L, (0, 0, -.02), (0, .0, .34), .95)
    tube('k', [(-.52, .0, .91), (0, 0, .975 * .95 - .02 + .045), (.52, 0, 1.01)], .012, c('#4B4F55', .5), 12, 4)
@find('khachapuri')
def _(): FOODS.khachapuri()
@find('cloth')
def _():
    b = c('#2F5E9E', .85, 0, .12, bump=.3, bsize=90); w = c('#F4F6FA', .8, 0, .2); L = [rbox('a', .92, .92, .05, .022, b, (0, 0, 0), n=20), rbox('a', .9, .9, .05, .022, b, (.012, .0, .045), n=20), rbox('a', .91, .91, .055, .024, b, (-.004, .004, .09), n=20)]; T = .146; line = lambda P, r=.008: L.append(tube('l', [(x, y, T) for x, y in P], r, w, 8, 1))
    for q in (.405, .36): line([(-q, -q), (q, -q), (q, q), (-q, q), (-q, -q)])
    for s in range(4):
        a = s * pi / 2
        for i in range(9): x = -.32 + .08 * i; P = [(x - .025, -.4), (x, -.368), (x + .025, -.4)]; line([(p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)) for p in P], .006)
    def fish(at, a, s): P = [(.13 * cos(t), .055 * sin(t)) for t in (.42 + (2 * pi - .84) * i / 26 for i in range(27))]; P = [(-x, y) for x, y in P] + [(-.13 - .06, -.06), (-.13 - .035, 0), (-.13 - .06, .06)][::1]; Q = [(-.105, .02)] ; out = [(x * s, y * s) for x, y in P]; L.append(slab([(x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)) for x, y in out], .012, .005, w, (at[0], at[1], T - .003))); e = (at[0] + .085 * s * cos(a), at[1] + .085 * s * sin(a), T + .01); L.append(ball('e', .012, b, e, n=10))
    for i in range(4): a = i * pi / 2 + pi / 4; fish((.225 * cos(a), .225 * sin(a)), a + pi / 2, 1.0)
    for i in range(8): a = i * pi / 4; L.append(slab([(.03 + .045 * (1 + cos(t)), .02 * sin(t)) for t in (2 * pi * j / 18 for j in range(18))], .012, .005, w, (0, 0, T - .003), (0, 0, a)))
    L.append(ball('m', .024, w, (0, 0, T), (1, 1, .4), n=16)); group(L, (0, .12, .46), (.86, 0, 0), .98); group([rbox('f', .3, .05, .32, .022, b, (0, 0, -.32), n=20), tube('l', [(-.11, -.03, -.28), (.11, -.03, -.28)], .007, w, 8, 1)], (0, -.36, .19), (.12, 0, 0)) if 0 else None
@find('balcony')
def _():
    wall = c('#E8B27A', .85, 0, .1, bump=.15, bsize=20); b = c('#4F9AA3', .5, .2, .1); d = c('#3C7780', .5, .2, .1); L = [rbox('w', .98, .12, .98, .03, wall, (0, .24, .02), n=20), rbox('fl', 1.02, .42, .05, .02, d, (0, .02, .2), n=16), rbox('rf', 1.08, .5, .05, .02, c('#B5533A', .7), (0, .02, .93), n=16), slab(around([(-.13, 0), (.13, 0), (.13, .42), (0, .5), (-.13, .42)], [.01, .01, .1, .14, .1]), .03, .01, c('#7C4527', .5, .3), (-.0, .19, .25), up_), slab(around([(-.09, .06), (.09, .06), (.09, .39), (0, .45), (-.09, .39)], [.01, .01, .07, .1, .07]), .02, .006, c('#FFDF9A', .3, .6, emit='#FFCF7A', glow=.35), (-.0, .165, .25), up_)]
    for x in (-.47, -.16, .16, .47): L.append(turn([(0, 0), (.032, 0), (.024, .05), (.018, .3), (.026, .52), (.034, .68), (0, .68)], b, .01, (x, -.16, .25), n=24))
    for x0 in (-.315, 0, .315): L.append(tube('ar', [(x0 + .155 * cos(pi * i / 14), -.16, .78 + .1 * sin(pi * i / 14)) for i in range(15)], .02, b, 12, 1)); L += [tube('lace', [(x0 + .145 * cos(pi * (i + .5) / 6), -.17, .765 + .085 * sin(pi * (i + .5) / 6)), (x0 + .105 * cos(pi * (i + .5) / 6), -.17, .735 + .06 * sin(pi * (i + .5) / 6))], .012, b, 8, 1) for i in range(6)]
    L.append(rbox('ra', 1.0, .05, .035, .014, b, (0, -.16, .44), n=14)); L += [turn([(0, 0), (.012, 0), (.02, .06), (.01, .1), (.018, .15), (.01, .19), (0, .19)], b, .006, (-.44 + .055 * i, -.16, .25), n=14) for i in range(17) if abs(-.44 + .055 * i + .16) > .02 and abs(-.44 + .055 * i - .16) > .02]
    L += [turn([(0, 0), (.045, 0), (.06, .08), (0, .08)], c('#C4703F', .8), .01, (.32, -.17, .475), n=24)] + lumps(16, .055, .03, c('#D9553F', .6), (.32, -.17, .6), 2, k=10) + lumps(12, .05, .026, c('#5E9A48', .7), (.32, -.17, .565), 5, k=10); o = c('#E9953F', .8); L += [ball('cat', .06, o, (-.32, -.17, .53), (1.1, .9, 1), n=18), ball('cat', .043, o, (-.32, -.2, .61), n=18), tube('ct', [(-.26, -.17, .5), (-.2, -.19, .44), (-.21, -.2, .34)], .015, o, 10, 5)] + [turn([(0, 0), (.016, 0), (0, .035)], o, .003, (-.32 + k * .026, -.2, .64), n=10) for k in (-1, 1)]; group(L, (0, 0, .0), (0, 0, .0), .98)
@find('jug')
def _():
    m = c('#C9743F', .6, .15, .12, bump=.12, bsize=24); d = c('#7E3F22', .7); w = c('#F6E3C4', .7); turn([(0, 0), (.17, 0), (.2, .03), (.32, .26), (.3, .44), (.16, .6), (.105, .7), (.115, .82), (.155, .88), (.14, .9), (.1, .83), (0, .8)], m, .045); tube('hd', [(.1, 0, .8), (.24, 0, .84), (.34, 0, .7), (.29, 0, .46)], [.03, .032, .032, .036], m, 18, 8); ball('sp', .06, m, (-.135, 0, .875), (1.25, .8, .5), (0, .35, 0), 20)
    band(.313, .322, .22, .245, d, .008); band(.312, .302, .4, .425, d, .008); [decal([(.045 * cos(t), .045 * sin(t)) for t in (2 * pi * i / 20 for i in range(20))], .324, .322, w, dx=.0) for _ in (0,)]
    for k in range(-3, 4): a = k * .52; [tube('z', [(.33 * sin(a - .13), -.33 * cos(a - .13), .29), (.332 * sin(a), -.332 * cos(a), .35), (.33 * sin(a + .13), -.33 * cos(a + .13), .29)], .009, w, 8, 2)] if abs(k) > 0 else 0
@find('shoti')
def _(): FOODS.shoti()
# ---- spring
@find('snowdrop')
def _():
    snowbank(.44, .3, .1); g = '#6E9F55'; w = c('#FBFDF7', .5, .15, .4); gm = c(g, .5, .1, .2)
    for x, h, q, y in ((-.17, .6, -1, .03), (.0, .84, 1, .0), (.23, .5, 1, -.07)):
        z = .08 + h; t = (x + q * .16, y - .02, z - .05); stem([(x, y, .05), (x + q * .005, y, .05 + h * .55), (x + q * .035, y, z - .02), (x + q * .1, y - .01, z + .01), t], [.021, .018, .014, .012, .012], g); ball('k', .034, gm, (t[0], t[1], t[2] - .02), (1, 1, 1.35), n=18)
        for a in (-pi / 2, -pi / 2 + 2.1, -pi / 2 - 2.1): leafy('p', .24, .15, w, (t[0], t[1], t[2] - .045), (0, 1.12, a), .3, .25)
        for a in (-1.05, -2.1, 1.57): leafy('p', .13, .1, c('#BFD9A4', .5, .1, .3), (t[0], t[1], t[2] - .05), (0, 1.35, a), .1, .25)
    for x, az, el, l in ((-.22, 2.7, 1.1, .4), (-.09, 2.2, 1.25, .5), (.09, .4, 1.2, .5), (.29, .3, 1.05, .36), (.12, -.7, .95, .34)): leaf((x, -.03, .07), az, el, l, .075, '#5E9450', .35)
@find('violet')
def _():
    v = painted('vio', .55, .1, .25); g = '#5E9450'; F = [(-.2, -.12, .72), (.05, -.2, .86), (.27, -.12, .66), (-.03, -.26, .6), (.16, -.02, .98), (-.17, .0, .95)]
    for i, (x, y, z) in enumerate(F):
        stem([(x * .1, 0, .14), (x * .35, y * .5, z * .55), (x, y + .03, z)], .013, g); s = 1.0 if i < 4 else .85; top = '#6F4BA6' if i % 2 else '#7E57B8'
        for a, l, w in ((2.2, .15, .13), (.94, .15, .13), (3.3, .14, .12), (-.16, .14, .12), (-pi / 2, .15, .16)): o = leafy('p', l * s, w * s, v, (x, y, z), (pi / 2, -a, 0), .2, .1); paint(o, lambda p, q, r, l=l * s, b=top: mixc('#F4ECFB', b, step(.1, .5, p / l)))
        ball('m', .02 * s, shine('#F5B93C'), (x, y - .02, z), n=14)
    for az, el, x in ((-.5, .35, .1), (-2.6, .4, -.1), (.3, .6, .12), (-3.4, .6, -.1), (-1.5, .15, 0)): leaf((x, -.02, .42), az, el, .3, .24, '#5E9A48', .35)
    turn([(0, .03), (.05, .03), (.035, .2), (.045, .36), (0, .36)], c(g, .6), .01); bow((0, -.05, .24), 1.15, '#F3C9D3')
@find('nest')
def _():
    b = [c(k, .85, 0, .05) for k in ('#8A5F3E', '#A97B50', '#6E4A30', '#C49A6A')]; rnd.seed(3); turn([(0, .03), (.24, .03), (.38, .13), (.41, .27), (.36, .3), (.27, .17), (0, .12)], b[0], .04, scale=(1, .86, 1))
    for i in range(70):
        r0, z, t0, l, k0 = rnd.uniform(.36, .45), rnd.uniform(.05, .31), rnd.uniform(0, 6.28), rnd.uniform(.8, 2.0), rnd.uniform(0, 6); r0 = r0 * (.72 + .28 * min(1, z / .2)); tube('t', [((r0 + .025 * sin(k * 1.7 + k0)) * cos(t0 + l * k / 7), (r0 + .025 * sin(k * 1.7 + k0)) * .86 * sin(t0 + l * k / 7), z + .022 * sin(k * 1.3 + k0)) for k in range(8)], rnd.uniform(.009, .017), b[i % 4], 7, 3)
    e = painted('egg', .4, .25, .3); rnd.seed(7); S = [Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized() for _ in range(34)]
    for x, y, r in ((-.15, .02, .3), (.15, .03, -.35), (.0, -.13, .1)): o = fruit('e', [(0, 0), (.08, .01), (.125, .1), (.115, .2), (.065, .285), (0, .32)], e, at=(x, y, .17), rot=(.25, r, 0), nu=90, k=12); paint(o, lambda X, Y, Z: '#6B5A4E' if min((Vector((X, Y, Z - .15)).normalized() - s).length for s in S) < .085 else '#9FD0D6')
@find('ladybird')
def _():
    l = painted('blatt', .5, .15, .2); o = leafy('l', 1.12, .62, l, (-.56, .06, .05), (.32, -.1, .06), -.02, .1, 1.5, .03, 60); paint(o, lambda x, y, z: '#A9CF7E' if abs(y) < .009 or abs((x * 9 - abs(y) * 7) % 1 - .5) > .46 else mixc('#6BA84F', '#8DC063', step(0, 1.1, x)))
    r = shine('#DD3F33'); k = c('#2B2028', .3, .5); C = (.03, 0, .3); R = .27; L = [ball('b', R, r, C, (1.04, 1.18, .86)), tube('n', [(C[0], C[1] - 1.18 * R * sin(a), C[2] + .86 * R * cos(a) + .002) for a in (-.9 + .2 * i for i in range(11))], .009, k, 8, 2)]
    for a, b in ((-.75, .55), (.75, .55), (-.9, 1.15), (.9, 1.15), (-.55, -.1), (.55, -.1)): d = Vector((sin(a), -sin(b) * cos(a), cos(b) * cos(a))); N = Vector((d.x / 1.04, d.y / 1.18, d.z / .86)).normalized(); o = ball('s', .066, k, (C[0] + d.x * R * 1.04, C[1] + d.y * R * 1.18, C[2] + d.z * R * .86), (1, 1, .17), n=30); o.rotation_euler = N.to_track_quat('Z', 'Y').to_euler(); L.append(o)
    H = (C[0], C[1] - .29, C[2] + .0); L += [ball('h', .155, k, H, (1.12, .9, .95))] + smile(H, .155, .12, .36, .15, '#FFF3DF', OR, .05, 1.12, .95, .9, .26) + [tube('f', [(H[0] + s * .06, H[1], H[2] + .12), (H[0] + s * .1, H[1] - .03, H[2] + .22), (H[0] + s * .15, H[1] - .05, H[2] + .25)], .011, k, 8, 3) for s in (-1, 1)] + [ball('f', .022, k, (H[0] + s * .15, H[1] - .05, H[2] + .25), n=12) for s in (-1, 1)]
    L += [ball('c', .03, c('#FFF3DF', .4), (C[0] + s * .13, C[1] - .24, C[2] + .1), (1, .6, 1), n=14) for s in (-1, 1)]; group(L, (0, .02, .08), (.3, 0, .16), 1.04)
@find('butterfly')
def _():
    up = curve([(.03, .0), (.1, .22), (.3, .42), (.5, .42), (.54, .25), (.4, .06), (.2, -.03)], 26); lo = curve([(.03, -.0), (.2, -.04), (.38, -.1), (.42, -.28), (.27, -.42), (.12, -.32), (.05, -.14)], 26); m = painted('wing', .45, .25, .25); L = []
    def col(x, y, z): r = math.hypot(x, y); return '#FFE7B8' if any(math.hypot(x - a, y - b) < q for a, b, q in ((.4, .32, .05), (.28, .26, .035), (.28, -.26, .042))) else '#6A3A63' if (y > 0 and (r > .56 or x > .485)) or (y < 0 and (r > .43)) else mixc('#F6B04A', '#EC7A3B', step(.05, .5, r))
    for s in (-1, 1):
        for P, h, d in ((lo, .03, .02), (up, .035, 0)): o = puffy(P, h, m, (0, d, 0), up_, (.22, .14 if P is up else -.17), 84, .4); paint(o, col); o.scale = (s, 1, 1); L.append(o)
    b = c('#4A2A44', .6, .1); L += [tube('b', [(0, -.03, -.28), (0, -.035, -.1), (0, -.04, .08), (0, -.035, .2)], [.014, .034, .042, .03], b, 18, 6), ball('h', .055, b, (0, -.04, .25), n=24)] + [tube('a', [(s * .02, -.04, .29), (s * .06, -.05, .4), (s * .13, -.05, .45)], .009, b, 8, 4) for s in (-1, 1)] + [ball('a', .02, b, (s * .13, -.05, .45), n=12) for s in (-1, 1)]; group(L, (0, 0, .52), (.0, .22, .12), 1.03)
@find('clover')
def _():
    a_, b_ = c('#5FA64B', .5, .15, .25), c('#A8D57F', .5, .15, .25); L = []
    for i in range(4):
        a = i * pi / 2 + pi / 4; P = [(x, y + .5 * .47) for x, y in heart(.47)]; o = puffy([(x, y) for x, y in P], .045, a_, (0, 0, 0), (pi / 2, -(a - pi / 2), 0), (0, .24), 30, .5); L.append(o); V = heart(.3); L.append(puffy([(x, y + .235) for x, y in V], .022, b_, (0, -.032, 0), (pi / 2, -(a - pi / 2), 0), (0, .22), 24, .5)); W2 = heart(.22); L.append(puffy([(x, y + .23) for x, y in W2], .026, a_, (0, -.035, 0), (pi / 2, -(a - pi / 2), 0), (0, .21), 24, .5))
    L.append(ball('m', .035, b_, (0, -.03, 0), (1, .6, 1), n=20)); group(L, (-.02, 0, .62), (.0, .14, 0), .98); stem([(-.02, .02, .6), (.0, .03, .4), (.07, .03, .2), (.05, 0, -.0)], [.02, .022, .024, .028], '#6BAE55')
@find('boat')
def _():
    water(.52, .34); p = c('#FFFDF6', .8, 0, .15); s = c('#F3EEE2', .8, 0, .1); q = c('#E5DFD0', .85); L = []
    A, D = (-.54, 0, .4), (.54, 0, .4); B, C_ = (-.27, -.1, .02), (.27, -.1, .02); b, c_ = (-.27, .1, .02), (.27, .1, .02); M, N = (0, -.19, .29), (0, .19, .29); L.append(obj('f', [A, B, C_, D, M], [(0, 1, 4), (1, 2, 4), (2, 3, 4)], p, False)); L.append(obj('bk', [A, b, c_, D, N], [(0, 4, 1), (1, 4, 2), (2, 4, 3)], q, False)); L.append(obj('sd', [A, B, b, D, C_, c_], [(0, 2, 1), (3, 4, 5), (1, 2, 5, 4)], s, False)); L.append(obj('in', [A, M, D, N, (0, 0, .18)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], q, False))
    T = (0, 0, .82); L.append(obj('t', [T, (-.27, -.05, .24), (0, -.11, .22), (.27, -.05, .24), (0, .1, .22)], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1)], p, False)); L.append(tube('fold', [(0, -.112, .23), (0, -.002, .82)], .004, q, 6, 1)); L += [tube('st', [(-.0 + .28 * t * k, -.182 + .1 * abs(t), .262 + .075 * abs(t)) for t in (0, .5, 1)], .012, shine(RED), 10, 3) for k in (-1, 1)]; L += [tube('m', [(0, 0, .78), (0, 0, 1.0)], .008, c('#8A5F3E', .8), 8, 1), slab([(0, 0), (.17, .055), (0, .11)], .012, .004, c(RED, .6), (.004, .005, .88), up_)]; group(L, (0, 0, .015), (.0, .05, -.22), .98)
    [ringT(r, .006, c('#C9E6F5', .1, .8), (x, y, .024), (0, 0, 0), a0, a1, sy=.6) for r, x, y, a0, a1 in ((.12, -.36, -.17, 2.4, 5.4), (.1, .37, -.13, -2.2, .6))]
@find('kite')
def _():
    K = ('#EE6A4A', '#F7B84B', '#4FA39C', '#FBF0DC'); w = c('#8A5F3E', .7); T, R, B, Lq, O = (0, .43), (.3, .08), (0, -.44), (-.3, .08), (0, .08); L = [slab(around(P, .012), .03, .01, c(k, .6, .15, .15), (0, 0, 0), up_) for P, k in (((O, R, T), K[0]), ((O, T, Lq), K[1]), ((O, Lq, B), K[2]), ((O, B, R), K[3]))]; L += [tube('s', [(0, -.036, .43), (0, -.036, -.44)], .011, w, 10, 1), tube('s', [(-.3, -.036, .08), (0, -.05, .085), (.3, -.036, .08)], .011, w, 10, 3)]; g = group(L, (.08, 0, .68), (0, .42, 0), .95)
    a = [(-.105, 0, .3), (-.2, -.02, .2), (-.08, -.04, .1), (-.24, -.04, .03), (-.4, -.02, .1), (-.5, 0, .03)]; tube('t', a, .008, c('#FFF4E2', .8), 8, 8); [bow(p, .55, k, (0, r, 0), False) for p, k, r in (((-.18, -.03, .2), K[1], .5), ((-.11, -.05, .09), K[0], -.4), ((-.3, -.05, .045), K[2], .6), ((-.46, -.02, .07), K[1], -.5))]
@find('boots')
def _():
    water(.5, .3, (.02, -.02, 0)); y = shine('#F6BE2F'); d = c('#D99A1E', .4, .3)
    def one(at, rz=0): L = [puffy(curve([(-.2, .05), (.02, .02), (.28, .04), (.385, .13), (.34, .24), (.17, .31), (.09, .42), (.09, .62), (.1, .76), (-.06, .78), (-.22, .76), (-.21, .5), (-.22, .25)], 9), .155, y, (0, 0, 0), up_, (-.05, .3), 48, .42, 1), slab(around([(-.23, 0), (.3, 0), (.41, .05), (.4, .11), (.2, .085), (-.22, .09)], .03), .28, .03, d, (0, .14, 0), up_)]; L += [surf('c', lambda u, v: ((.155 + .028 * cos(2 * pi * v)) * cos(2 * pi * u) - .06, (.145 + .028 * cos(2 * pi * v)) * sin(2 * pi * u), .755 + .035 * sin(2 * pi * v)), d, 60, 14), slab(circ(.15, .14), .012, .004, c('#7E5A16', .8), (-.06, 0, .755))]; return group(L, at, (0, 0, rz))
    one((-.1, .2, .02), -.18); one((.1, -.1, .015), -.1); stem([(.04, -.1, .75), (.05, -.12, .92), (.09, -.13, 1.0)], .012); w = c('#FFFDF6', .6, 0, .3); petals(9, .085, .045, w, (.09, -.15, 1.0)); ball('m', .026, shine('#F5B93C'), (.09, -.165, 1.0), (1, .6, 1), n=16); [ball('d', r, c('#8CC6E6', .06, 1, .2), (x, -.2, z), (1, 1, 1.25), n=16) for x, z, r in ((-.38, .16, .028), (-.45, .07, .02), (.5, .16, .024))]
@find('can')
def _():
    t = shine('#3F9A95'); d = c('#2F7A78', .4, .3); L = [turn([(0, 0), (.24, 0), (.27, .03), (.25, .4), (.23, .44), (0, .44)], t, .025), ringT(.262, .016, d, (0, 0, .06), n=50), ringT(.245, .016, d, (0, 0, .4), n=50), turn([(0, .43), (.19, .43), (.2, .445), (0, .45)], c('#24595A', .7), .004), tube('sp', [(.2, 0, .1), (.33, 0, .22), (.42, 0, .42), (.5, 0, .58)], [.05, .042, .034, .03], t, 18, 6), turn([(0, 0), (.03, 0), (.085, .1), (.085, .12), (0, .135)], d, .012, (.49, 0, .56), (0, .75, 0)), tube('h', [(.1, 0, .43), (.06, 0, .66), (-.14, 0, .74), (-.33, 0, .6), (-.36, 0, .35), (-.25, 0, .16)], .025, d, 16, 8)]; L.append(decal(heart(.17), .262, .23, c('#FFF6E6', .4, .3))); group(L, (-.1, 0, .16), (0, .24, 0), .93)
    b = c('#7CC1E8', .06, 1, .25); [ball('d', r, b, (x, -.02, z), (.8, .8, 1.35), n=16) for x, z, r in ((.5, .42, .024), (.44, .32, .026), (.53, .27, .022), (.47, .18, .024))]; dirt(.17, .13, .06, (.45, -.02, 0)); stem([(.45, -.04, .05), (.45, -.04, .14)], .011); leaf((.45, -.04, .13), .3, .6, .1, .055, '#6FB04F'); leaf((.45, -.04, .13), 2.8, .6, .1, .055, '#6FB04F')
@find('chick')
def _():
    s = c('#FBF1DF', .45, .2, .3); y = c('#F9CF4B', .9, 0, .25, bump=.35, bsize=70); z_ = lambda a: .03 * abs(((a * 11 / (2 * pi)) % 1) * 2 - 1) * 2; R, H = .33, .33
    surf('sh', lambda u, v: (lambda a, f: (R * sin(f) * cos(a), R * sin(f) * sin(a), .3 - R * .92 * cos(f)))(2 * pi * u, (1.62 + z_(2 * pi * u) * 2.2) * v), s, 220, 40); surf('shi', lambda u, v: (lambda a, f: ((R - .014) * sin(f) * cos(a), (R - .014) * sin(f) * sin(a), .3 - (R - .014) * .92 * cos(f)))(2 * pi * u, (1.62 + z_(2 * pi * u) * 2.2) * v), c('#EBDCC2', .6), 220, 40)
    C = (0, -.0, .5); ball('b', .27, y, C, (1, .95, 1.02)); smile(C, .27, .12, .36, .13, sx=1, sy=.95, sz=1.02, mouth=None); puffy(curve([(-.05, 0), (0, .035), (.05, 0), (0, -.045)], 6), .035, shine(OR), (0, -.255, .5), up_); [ball('w', .1, y, (k * .26, -.02, .45), (.45, .8, 1.1), (0, k * -.6, 0), 24) for k in (-1, 1)]; [ball('ch', .034, c('#F5A07A', .8), (k * .165, -.205, .47), (1, .4, .8), (0, 0, k * .7), 16) for k in (-1, 1)]
    g = surf('hat', lambda u, v: (lambda a, f: (.235 * sin(f) * cos(a), .235 * sin(f) * sin(a), .235 * 1.12 * cos(f)))(2 * pi * u, (1.25 + z_(2 * pi * u + .4) * 2.6) * (1 - v) + .0001), s, 200, 30); g.location = (.02, .02, .64); g.rotation_euler = (.1, .2, 0); [ball('c', .045, s, (x, y_, .02), (1.2, .9, .35), (0, 0, x * 4), 10) for x, y_ in ((-.4, -.14), (.42, -.08))]
@find('bee')
def _():
    m = c('#F7BD36', .7, .1, .25, bump=.12, bsize=60); C = (0, 0, .5); b = ball('b', .31, m, (0, 0, 0), (1.22, 1, .98), n=96); fur = c('#4A2F2A', .8, .05, .2, bump=.12, bsize=60)
    def belt(x0, x1):
        P = []; X = [x0 + (x1 - x0) * i / 12 for i in range(13)]; rr = lambda x: .31 * math.sqrt(max(0, 1 - (x / .3782) ** 2)); Q = [(rr(X[0]) - .012, X[0])] + [(rr(x) + .011 * sin(pi * i / 12) ** .45, x) for i, x in enumerate(X)] + [(rr(X[-1]) - .012, X[-1])]
        o = turn(Q, fur, .0, (0, 0, 0), (0, pi / 2, 0)); o.scale = (.98, 1, 1); return o
    k = c('#4A2F2A', .5, .2); w = clear('wing', '#EAF5FF', .4, .85, .1); L = [b, belt(-.135, -.02), belt(.1, .205)]
    F = Vector((-.36, 0, 0)); L += [ball('n', .04, k, (.38, 0, 0), (1.6, .8, .8), n=16)] + [tube('a', [(-.27, s * .08, .2), (-.34, s * .1, .33), (-.42, s * .11, .36)], .012, k, 8, 3) for s in (-1, 1)] + [ball('a', .028, k, (-.42, s * .11, .36), n=12) for s in (-1, 1)] + [ell('w', .13, .035, (.02 + .1 * q, s * .1, .4 + .02 * q), (s * -.35, .35 + .5 * q, 0), w, .2) for s in (-1, 1) for q in (0, 1)]
    e = c('#3A2233', .35, .4); y = lambda p, q: -math.sqrt(max(.001, 1 - (p / .378) ** 2 - (q / .304) ** 2)) * .31 - .004
    for s in (0, 1): x0 = -.285 + .15 * s; L.append(tube('e', [(x0 + .042 * cos(pi * i / 12), y(x0 + .042 * cos(pi * i / 12), .05 + .046 * sin(pi * i / 12)), .05 + .046 * sin(pi * i / 12)) for i in range(13)], .0115, e if s == 0 else e, 10, 2))
    L.append(ball('mo', .026, shine(OR), (-.215, y(-.215, -.03) + .008, -.03), (1.2, .6, .9), n=16)); group(L, C, (.06, .14, -.32), 1.08); [ball('d', .013, c('#D9B48A', .8), (x, .05, z), n=8) for x, z in ((.5, .3), (.545, .22), (.53, .13), (.46, .07), (.37, .05), (.28, .08))]
# ---- summer
@find('shell')
def _():
    sand(.5, .32, .1); m = painted('shell', .35, .4, .3); w = lambda a: 1 + .02 * cos(a * 17)
    o = surf('s', lambda u, v: (lambda a, t: (.5 * t * sin(a) * w(a), -.2 * sin(pi * min(1, t * .93)) * (.35 + .65 * cos(a * .7)) - .02 * t * cos(a * 17) - .02, .06 + .62 * t * cos(a * .82) ** .8 * w(a)))((u - .5) * 2.5, v ** .8), m, 200, 60, closed=False); paint(o, lambda x, y, z: (lambda t, a: mixc(mixc('#F7C5B4', '#FFF1E2', .5 + .5 * sin(t * 24)), '#E68F80', .35 * (1 - (.5 + .5 * cos(a * 17)))))(math.hypot(x / .5, (z - .06) / .62), math.atan2(x / .5, (z - .06) / .62)))
    b = surf('s2', lambda u, v: (lambda a, t: (.5 * t * sin(a) * w(a), .05, .06 + .62 * t * cos(a * .82) ** .8 * w(a)))((u - .5) * 2.5, v ** .8), c('#F1B9A8', .5), 200, 20, closed=False); [puffy(curve([(0, 0), (.13, .02), (.12, .1), (0, .12)], 6), .03, c('#F3B7A6', .4, .4), (k * .02, -.03, .06), up_).__setattr__('scale', (k, 1, 1)) for k in (-1, 1)]; ball('p', .062, c('#FBF4EE', .15, 1, .4), (.32, -.24, .11)); star_ = puffy(polar(lambda a: .075 + .03 * cos(5 * a + .6)), .025, c('#EE8A5A', .7), (-.34, -.24, .1), (.3, 0, 0))
@find('starfish')
def _():
    m = painted('sf', .65, .15, .25, bump=.25, bsize=50); r = lambda a: .29 + .165 * cos(5 * (a - pi / 2)) + .02 * cos(10 * (a - pi / 2)); o = puffy(polar(r, 300), .15, m, nv=60, k=.75); paint(o, lambda x, y, z: mixc('#F4A05E', '#E9693F', step(.05, .42, math.hypot(x, y)))); L = [o]; w = c('#FFE3BE', .6, .1, .3)
    for i in range(5):
        a = pi / 2 + i * 2 * pi / 5
        for t in (.17, .235, .295, .35, .4): h = .15 * abs(1 - (t / r(a)) ** (2 / .75)) ** .5 if t < r(a) else 0; L.append(ball('d', .021 - .02 * (t - .17), w, (t * cos(a), -h * .98 - .002, t * sin(a)), (1, .7, 1), n=14))
    L += smile((0, 0, .0), .19, .1, .34, .15, sx=2, sz=2, sy=.77, q=.05, drop_=.24); group(L, (0, .0, .53), (.0, .16, 0), 1.12)
@find('sunhat')
def _():
    m = painted('straw', .85, 0, .15, bump=.5, bsize=70); P = [(0, .33), (.12, .33), (.215, .3), (.25, .2), (.262, .08), (.31, .035), (.42, .02), (.54, .0), (.56, -.012)]; o = fruit('h', P[::-1], m, nu=260, k=12, wob=lambda a, t: 1 + (.03 * sin(3 * a + .5) * max(0, 1 - t * 2.4))); L = [o]
    paint(o, lambda x, y, z: mixc('#F2D28E', '#D9AE62', .5 + .5 * sin((math.hypot(x, y) * 90 if z < .06 else z * 100)) * (.75 + .25 * sin(math.atan2(y, x) * 60)))); b = c('#E3573F', .6, .1); L += [band(.272, .254, .075, .15, b, .006), ]; group(L, (0, .05, .4), (.72, -.16, 0), 1.03); w = c('#FFFDF6', .6, 0, .3); at = (.27, -.24, .42); petals(12, .12, .055, w, at); ball('m', .042, shine('#F5B93C'), (at[0], at[1] - .02, at[2]), (1, .6, 1), n=20)
@find('glasses')
def _():
    f = shine('#E8623F'); g = mat('lens', '#3B2146', .05, coat=1, sss=0); P = around([(-.2, .13), (.2, .15), (.18, -.09), (.07, -.17), (-.09, -.17), (-.19, -.07)], [.09, .07, .1, .1, .1, .1]); L = []
    for s in (-1, 1): Q = [(x * s, z) for x, z in P]; L += [tube('fr', [(x + s * .245, 0, z) for x, z in Q + Q[:2]], .028, f, 16, 1), slab([(x + s * .245, z) for x, z in (Q if s > 0 else Q[::-1])], .02, .006, g, (0, .012, 0), up_), tube('gl', [(s * .245 - .1, -.012, .02), (s * .245 - .03, -.012, .1)], .012, c('#8E6AA0', .2, .8), 10, 2), tube('te', [(s * .44, 0, .1), (s * .47, .06, .11), (s * .46, .34, .1), (s * .45, .46, .02)], .021, f, 14, 5), ball('hi', .026, gold(), (s * .425, -.024, .1), (1, .5, 1), n=16)]
    L.append(tube('br', [(-.075, 0, .08), (0, -.02, .1), (.075, 0, .08)], .026, f, 14, 4)); sand(.54, .32, .1, (0, .02, 0)); group(L, (0, -.04, .3), (-.42, -.03, .08), 1.05); [ball('s', .03, c('#F3C9BC', .5), (x, y, .1), (1.3, 1, .6), n=14) for x, y in ((-.4, -.2), (.36, -.22))]
@find('bucket')
def _():
    sand(.56, .34, .1); b = shine('#4E9BC9'); w = c(W, .4, .3); L = [turn([(0, 0), (.185, 0), (.2, .02), (.255, .4), (.275, .41), (.275, .44), (0, .44)], b, .015), band(.219, .236, .15, .27, w, .006)] + [decal(circ(.032), .236, .21, c(k, .4, .3), dx=x) for x, k in ((-.13, RED), (0, GOLD), (.13, RED))]; L.append(fruit('s', [(0, .4), (.24, .42), (.2, .5), (.1, .57), (0, .59)], c('#EED3A0', .95, 0, .1, bump=.35, bsize=70), nu=60)); L.append(tube('h', [(-.27, 0, .4), (-.29, -.08, .3), (-.2, -.24, .2), (0, -.31, .16), (.2, -.24, .2), (.29, -.08, .3), (.27, 0, .4)], .018, w, 12, 6)); group(L, (-.12, .0, .07), (0, -.05, 0), 1.05)
    r = shine('#E4573F'); g = [tube('st', [(0, 0, .3), (0, 0, .62)], .024, r, 14, 1), tube('gr', [(-.07, 0, .7), (0, 0, .72), (.07, 0, .7), (.055, 0, .63), (0, 0, .62), (-.055, 0, .63), (-.07, 0, .7)], .02, r, 12, 5), puffy(curve([(-.1, .3), (0, .33), (.1, .3), (.11, .12), (.0, .0), (-.11, .12)], 8), .03, r, (0, 0, 0), up_, (0, .18))]; group(g, (.36, -.1, .05), (.1, .2, 0), 1.05); star_ = puffy(polar(lambda a: .1 + .042 * cos(5 * a + .3)), .03, c('#F2A04E', .7), (.1, -.34, .1), (.5, 0, 0))
@find('sunflower')
def _():
    p = c('#F8BE2C', .55, .1, .3); q = c('#EFA41F', .55, .1, .3); at = (0, -.06, .7); stem([(0, 0, .7), (.03, .02, .4), (.0, .0, -.04)], [.03, .034, .038], '#5E8F45'); leaf((.02, 0, .3), .1, .35, .34, .2); leaf((.01, 0, .2), 2.9, .3, .3, .18); L = petals(17, .37, .13, q, (0, .03, 0), off=.18, bend=.12) + petals(17, .35, .13, p, (0, 0, 0), bend=.05); d = painted('disc', .85, 0, .05); o = puffy(polar(lambda a: .2), .09, d, (0, -.0, 0)); paint(o, lambda x, y, z: mixc('#7A4A28', '#4E2D1C', step(.08, .19, math.hypot(x, y)))); L.append(o); s = c('#3A2014', .7)
    for i in range(110): a = i * 2.39996; r = .19 * math.sqrt((i + 26) / 136); L.append(ball('s', .0105, s, (r * cos(a), -.09 * math.sqrt(max(0, 1 - (r / .2) ** 3.2)) - .006, r * sin(a)), n=8)) if r > .125 else 0
    L += smile((0, 0, 0), .2, .08, .3, .15, '#FFF0D6', OR, .045, 2, 2, .46, .26); group(L, at, (-.12, 0, .1), 1.02)
@find('firefly')
def _():
    turn([(0, .03), (.24, .03), (.25, .07), (.2, .12), (0, .13)], c('#7FA653', .95, 0, .2, bump=.5, bsize=40), .03); rnd.seed(6)
    for i in range(16): a = rnd.uniform(0, 6.28); r = rnd.uniform(.02, .19); x, y = r * cos(a), r * sin(a); stem([(x, y, .1), (x * 1.05, y, .1 + rnd.uniform(.1, .2)), (x * 1.15 + rnd.uniform(-.03, .03), y, rnd.uniform(.26, .42))], [.011, .009, .003], '#6E9A46')
    f = mat('ff', '#FFE98A', .4, emit='#FFD93E', glow=3.2); h = c('#5A3D2E', .6)
    for x, y, z in ((-.13, -.12, .46), (.1, -.16, .6), (.15, -.1, .36), (-.06, -.05, .7), (.02, -.2, .27), (-.17, .0, .62), (.19, .02, .52)): ball('g', .029, f, (x, y, z), (1, 1, 1.15), n=16); ball('h', .015, h, (x, y, z + .035), n=10); [ball('w', .02, clear('fw', '#FFFFFF', .5, .8), (x + k * .025, y, z + .04), (1.3, .3, .7), (0, k * -.5, 0), 10) for k in (-1, 1)]
    turn([(0, 0), (.27, 0), (.29, .04), (.29, .68), (.235, .77), (.23, .82), (0, .82)], clear('glass2', '#E6F4F5', .07, .5, .05), .05); turn([(0, .8), (.245, .8), (.25, .815), (.25, .9), (.235, .915), (0, .92)], c('#C9A15A', .35, .4, 0, metal=.4), .012); [ball('o', .014, c('#5E4522', .8), (.12 * cos(a), .12 * sin(a), .92), (1, 1, .3), n=10) for a in (0, 1.26, 2.51, 3.77, 5.03)]; ringT(.243, .016, c(RED, .7), (0, 0, .79), n=40); bow((.0, -.25, .78), .7, RED)
@find('frog')
def _():
    p = painted('pad', .5, .2, .2); o = puffy([(x, y) for x, y in ([(.0, -.02)] + [(.56 * cos(a), .56 * sin(a)) for a in (-pi / 2 + .26 + (2 * pi - .52) * i / 90 for i in range(91))])], .035, p, (0, .02, .04), (0, 0, .5), (0, .03), 20, .3); paint(o, lambda x, y, z: '#A9D07C' if abs(((math.atan2(y, x)) * 13 / (2 * pi)) % 1 - .5) > .455 and .06 < math.hypot(x, y) < .5 else '#5C9E52'); o.scale = (1, .62, 1); g = c('#86C45A', .5, .25, .25); b = c('#E4F2C0', .5, .15, .3); C = (0, -.02, .34)
    ball('b', .27, g, C, (1.12, 1, .96)); ball('be', .22, b, (0, -.09, .29), (1.0, 1, .9)); [ball('l', .15, g, (k * .28, .0, .17), (.8, 1.15, .75), n=28) for k in (-1, 1)]; [ball('f', .07, g, (k * .3 + t * .055, -.16, .085), (.7, 1.3, .45), (0, 0, t * -.5), 16) for k in (-1, 1) for t in (-1, 0, 1)]; [ball('a', .055, g, (k * .14, -.24, .14), (.8, .8, 1.5), n=18) for k in (-1, 1)]
    for k in (-1, 1): E = (k * .155, -.03, .585); ball('e', .105, g, E); m = c('#2E2A22', .35, .4); tube('s', [(E[0] + .05 * cos(pi * i / 12), E[1] - math.sqrt(max(0, .105 ** 2 - (.05 * cos(pi * i / 12)) ** 2 - (.05 * sin(pi * i / 12) - .01) ** 2)) - .004, E[2] + .05 * sin(pi * i / 12) - .01) for i in range(13)], .0125, m, 10, 2)
    tube('m', [(x, C[1] - math.sqrt(max(0, 1 - (x / .302) ** 2 - ((.03 + 1.2 * x * x) / .26) ** 2)) * .27 - .004, C[2] + .03 + 1.2 * x * x + .03) for x in (-.13 + .026 * i for i in range(11))], .011, c('#4E7A2F', .5), 10, 3); [ball('c', .036, c('#F19A7C', .8), (k * .205, -.2, .4), (1, .4, .75), (0, 0, k * .8), 16) for k in (-1, 1)]; at = (.4, -.14, .1); petals_ = [leafy('lo', .15, .09, c('#F6B6C8', .5, .15, .35), at, (0, -.9 + .35 * (i % 2), i * pi / 4), -.4, .3) for i in range(8)]; ball('m', .03, shine('#F5B93C'), (at[0], at[1], at[2] + .04), n=14)
@find('duck')
def _():
    water(.54, .34); y = shine('#F8C834'); L = [ball('b', .29, y, (.06, 0, .25), (1.25, .95, .82)), ball('h', .205, y, (-.16, -.02, .62)), ball('t', .12, y, (.4, 0, .38), (1.2, .7, .8), (0, -.7, 0), 28)]; L += [puffy(curve([(-.16, .02), (.0, .1), (.2, .1), (.27, .02), (.1, -.09), (-.08, -.08)], 8), .05, c('#F0B723', .3, .6, .1), (.1, -.265, .28), (pi / 2 - .1, 0, .12))]
    L += [puffy(curve([(-.1, 0), (0, .05), (.1, 0), (0, -.02)], 7), .1, shine('#EE7A30'), (-.27, -.19, .59), (pi / 2, 0, -.55)), puffy(curve([(-.075, 0), (0, .01), (.075, 0), (0, -.045)], 7), .075, c('#D9621F', .3, .6), (-.27, -.185, .575), (pi / 2, 0, -.55))]; e = c('#3A2233', .35, .4)
    for a in (-.57 + .45, -.57 - .45): L.append(tube('e', [(lambda q, w: (-.16 + .208 * sin(q) * cos(w), -.02 - .208 * cos(q) * cos(w), .62 + .208 * sin(w)))(a + .16 * cos(pi * i / 12), .2 + .2 * sin(pi * i / 12)) for i in range(13)], .0125, e, 10, 2))
    group(L, (0, .0, .0), (0, 0, .0), 1.0); [ringT(r, .007, c('#CFE9F6', .1, .8), (.04, -.0, .023), (0, 0, 0), a0, a1, sy=.62) for r, a0, a1 in ((.43, 3.3, 5.6), (.5, 3.7, 5.2))]; [ball('bu', r, clear('bub', '#DDF1FB', .25, .7, .05), (x, -.1, z), n=24) for x, z, r in ((.38, .74, .055), (.48, .6, .03), (.3, .88, .025))]
@find('icecream')
def _(): FOODS.icecream()
@find('watermelon')
def _(): FOODS.watermelon()
@find('lemonade')
def _():
    g = mat('tar', '#4FC25E', .1, coat=1, sss=.35, trans=.25); turn([(0, 0), (.155, 0), (.175, .03), (.175, .46), (.14, .62), (.066, .76), (.062, .92), (0, .92)], g, .05); turn([(0, .9), (.072, .9), (.08, .91), (.076, .955), (.055, .97), (0, .97)], c('#D9B45A', .3, .5, 0, metal=.4), .008); band(.175, .175, .13, .4, c('#FFF6E0', .55, .1), .006); decal(turned(leafP(.2), 1.2), .182, .28, c('#4C9A4B', .5), dx=-.035); decal(turned(leafP(.17), 1.95), .182, .27, c('#6BB45A', .5), dx=.045); rnd.seed(2); [ball('b', rnd.uniform(.008, .014), c('#D8F7D2', .2, .8), (.172 * sin(a), -.172 * cos(a), z), n=10) for a, z in ((rnd.uniform(-1.1, 1.1), rnd.uniform(.42, .5)) for _ in range(9))]
    x = .33; turn([(0, 0), (.11, 0), (.125, .02), (.14, .3), (0, .3)], g, .02, (x, -.12, .01)); turn([(0, -.0), (.12, 0), (.135, .02), (.155, .37), (0, .37)], clear('gl3', '#E8F6EC', .1, .55, .05), .02, (x, -.12, 0)); s = tube('straw', [(x - .04, -.1, .1), (x + .03, -.12, .4), (x + .07, -.13, .58)], .016, painted('stw', .4, .3), 14, 30); paint(s, lambda X, Y, Z: '#E4574B' if sin(Z * 60) > 0 else '#FFF6EA'); o = puffy(polar(lambda a: .1), .018, painted('le', .4, .3, .3), (x - .13, -.17, .37), (pi / 2, .3, .3)); paint(o, lambda p, q, r: '#F4C62E' if math.hypot(p, q) > .084 else '#FFF3B8' if math.hypot(p, q) > .074 or abs(sin(math.atan2(q, p) * 4)) < .14 else '#FBDF62'); leaf((-.17, -.12, .02), 2.7, .5, .2, .06, '#4C9A4B', .4); leaf((-.17, -.12, .02), 3.6, .3, .2, .06, '#6BB45A', .4)
# ---- autumn
@find('acorn')
def _():
    def one(at, rot, s): n = shine('#C98B3E'); k = painted('cap', .85, 0, .05); a = turn([(0, -.0), (.03, .0), (.09, .06), (.155, .2), (.15, .36), (0, .38)], n, .05); b = fruit('c', [(.15, .33), (.185, .35), (.19, .4), (.14, .48), (.05, .52), (0, .525)], k, nu=160, k=12, wob=lambda q, t: 1 + .035 * abs(sin(q * 9 + t * 16)) * abs(sin(q * 9 - t * 16))); paint(b, lambda x, y, z: mixc('#6E4A2C', '#A87B4C', abs(sin(math.atan2(y, x) * 9 + z * 60)) * abs(sin(math.atan2(y, x) * 9 - z * 60)))); t = tube('t', [(0, 0, .5), (.01, 0, .57), (.04, 0, .62)], .018, c('#6E4A2C', .8), 10, 3); return group([a, b, t], at, rot, s)
    P = curve([(0, -.46), (.05, -.38), (.16, -.4), (.15, -.26), (.28, -.24), (.22, -.1), (.35, -.02), (.25, .08), (.33, .22), (.19, .24), (.17, .38), (.0, .5), (-.17, .38), (-.19, .24), (-.33, .22), (-.25, .08), (-.35, -.02), (-.22, -.1), (-.28, -.24), (-.15, -.26), (-.16, -.4), (-.05, -.38)], 7); o = puffy(P, .03, painted('oak', .6, .1, .2), (.05, .14, .52), (pi / 2, -.75, 0), (0, 0), 24, .4); paint(o, lambda x, y, z: '#F3C27A' if abs(x) < .008 or (abs(((y - abs(x) * .7) * 7.5) % 1 - .5) > .455 and abs(x) < .24) else mixc('#D98A33', '#B95A2B', step(-.4, .45, y))); one((-.24, -.08, .02), (0, -.12, 0), 1.14); one((.08, -.24, .13), (0, 1.15, .25), .9)
@find('chestnut')
def _():
    g = c('#A9B552', .7, 0, .15); rnd.seed(4); C = (.1, .06, .36); R = .27; ball('b', R, g, C)
    for i in range(330):
        z = 1 - 2 * (i + .5) / 330; a = i * 2.39996; q = math.sqrt(1 - z * z); d = Vector((q * cos(a) + rnd.uniform(-.06, .06), q * sin(a) + rnd.uniform(-.06, .06), z + rnd.uniform(-.06, .06))).normalized()
        if (d - Vector((-.42, -.78, .35)).normalized()).length < .72: continue
        o = turn([(0, 0), (.0135, 0), (0, .125)], g, .001, tuple(Vector(C) + d * R * .97), d.to_track_quat('Z', 'Y').to_euler(), n=6)
    d = Vector((-.42, -.78, .35)).normalized(); E = Vector(C) + d * .13; ball('in', .19, c('#FBF0D2', .7, 0, .2), tuple(E), (1, .9, 1)); n = lambda at, rot, s: group([fruit('n', [(0, 0), (.09, .0), (.16, .06), (.17, .15), (.11, .25), (.04, .3), (0, .32)], shine('#7A3B1E'), nu=70, scale=(1, .8, 1)), ball('t', .1, c('#C9A27A', .7), (0, 0, .035), (1.1, .85, .42), n=24)], at, rot, s)
    n(tuple(E + Vector((-.02, -.1, -.12))), (.15, -.3, 0), .92); n((-.33, -.2, .02), (0, .35, .2), 1.0); n((-.05, -.36, .1), (1.2, 0, .5), .82)
@find('maple')
def _():
    H = [(0, -.3), (.05, -.23), (.24, -.3), (.2, -.17), (.46, -.13), (.36, -.04), (.52, .13), (.36, .12), (.33, .24), (.2, .13), (.14, .15), (.22, .4), (.1, .36), (0, .56)]; P = around(H + [(-x, y) for x, y in H[-2:0:-1]], .035); o = puffy(P, .035, painted('map', .55, .15, .25), (0, 0, 0), up_, (0, -.02), 40, .3); paint(o, lambda x, y, z: mixc(mixc('#F2A43A', '#E4572E', step(.02, .3, math.hypot(x, y + .05))), '#B9302B', step(.32, .62, math.hypot(x, y + .05)))); v = c('#FBD08A', .6); L = [o]; O = (0, -.036, -.24); L += [tube('v', [O, (x * .5, -.043, (y - .24) * .5 + .0), (x * .86, -.03, y * .86 - .02)], [.013, .009, .003], v, 8, 5) for x, y in ((0, .56), (.52, .13), (-.52, .13), (.24, -.27), (-.24, -.27), (.3, .28), (-.3, .28))]
    L.append(tube('st', [(0, -.01, -.24), (-.01, -.01, -.38), (-.06, -.01, -.5)], [.013, .015, .02], c('#B9622B', .6), 10, 5)); group(L, (0, 0, .54), (0, .26, .1), .98)
@find('toadstool')
def _():
    def one(at, s, f): w = c('#FFF6E6', .65, .05, .3); L = [turn([(0, 0), (.15, 0), (.17, .06), (.115, .22), (.1, .42), (0, .44)], w, .06), turn([(0, .3), (.11, .3), (.18, .25), (.185, .265), (.12, .34), (0, .35)], w, .012), turn([(0, .4), (.3, .4), (.36, .42), (.35, .5), (.24, .64), (.1, .7), (0, .71)], shine('#D9382F'), .06), turn([(0, .395), (.33, .4), (.34, .41), (0, .42)], c('#F3E2C8', .8), .004)]; rnd.seed(3); [L.append(ball('d', r, w, ((q := .355 * cos(e) * (1 - .12 * sin(e))) * cos(a), q * sin(a), .425 + .285 * sin(e)), (1, 1, .55 + .3 * cos(e)), n=18)) for a, e, r in ((-1.5, .75, .048), (-.7, .45, .036), (-2.3, .4, .04), (-1.1, .2, .028), (-1.85, .15, .03), (-.35, .85, .036), (-2.75, .85, .035), (.6, .8, .04), (2.4, .8, .04), (0, 1.45, .045), (-3.1, .3, .03), (-.05, .25, .03))]; L += smile((0, 0, .17), .125, .1, .42, .2, q=.06, mouth=None, sz=3, sx=1.05) + [slab([(.024 * cos(t), .025 * sin(t)) for t in (pi + pi * j / 14 for j in range(15))], .012, .003, shine(OR), (0, -.139, .15), up_)] if f else []; return group(L, at, (0, 0, 0), s)
    grass(.5, .34, .1); one((-.08, -.0, .08), 1.22, True); one((.33, -.1, .08), .55, False); [stem([(x, y, .08), (x + .01 * k, y, .18), (x + .05 * k, y - .02, .24)], [.013, .011, .004], '#6F9A45') for x, y, k in ((-.4, -.12, -1), (-.35, -.17, 1), (.2, -.24, 1), (.46, -.1, 1), (-.26, -.2, -1))]
@find('pumpkin')
def _(): FOODS.pumpkin()
@find('grapes')
def _(): FOODS.grapes()
@find('pomegranate')
def _(): FOODS.pomegranate()
@find('hedgehog')
def _():
    f = c('#F1D9B5', .7, .05, .25); C = Vector((.08, .05, .32)); K = [c(k, .75, 0, .05) for k in ('#6E4B36', '#8A6246', '#563A2B')]; ball('b', .3, K[2], tuple(C), (1.1, .95, .95)); rnd.seed(5); F = Vector((-.55, -.8, -.12)).normalized()
    for i in range(430):
        z = 1 - 2 * (i + .5) / 430; a = i * 2.39996; q = math.sqrt(1 - z * z); d = Vector((q * cos(a), q * sin(a), z))
        if (d - F).length < .78 or d.z < -.55: continue
        e = (d + Vector((.25, .3, .12)) + Vector((rnd.uniform(-.1, .1), rnd.uniform(-.1, .1), rnd.uniform(-.1, .1)))).normalized(); turn([(0, 0), (.017, 0), (.013, .07), (0, .15)], K[i % 2], .001, (C.x + d.x * .32, C.y + d.y * .275, C.z + d.z * .275), e.to_track_quat('Z', 'Y').to_euler(), n=6)
    H = (-.12, -.16, .3); L = [ball('h', .22, f, H, (1.02, 1, .95)), ball('n', .1, f, (-.21, -.34, .26), (.9, 1.2, .85), n=28), ball('no', .042, shine('#3A2233'), (-.25, -.455, .285), n=20)] + [ball('e', .06, f, (x, y, .485), (1, .5, 1), n=20) for x, y in ((-.27, -.13), (.05, -.2))]; e = c('#3A2233', .35, .4)
    for x0, z0 in ((-.255, .37), (-.045, .37)): L.append(tube('s', [(x := x0 + .036 * cos(pi * i / 12), H[1] - math.sqrt(max(0, 1 - ((x - H[0]) / .224) ** 2 - ((z0 + .04 * sin(pi * i / 12) - H[2]) / .209) ** 2)) * .22 - .004, z0 + .04 * sin(pi * i / 12)) for i in range(13)], .0115, e, 10, 2))
    [ball('p', .062, f, (x, y, .07), (1, 1.35, .9), n=18) for x, y in ((-.15, -.19), (.04, -.2), (.27, -.08))]; ball('a', .1, shine('#D93A2E'), (.13, .0, .69), (1, 1, .92)); stem([(.13, 0, .77), (.14, 0, .83)], .011, '#6E4A30'); leaf((.14, 0, .8), .3, .5, .11, .06); o = puffy(curve([(-.12, 0), (0, .07), (.13, .0), (0, -.07)], 6), .012, c('#E08A33', .6, .1, .2), (.32, -.06, .6), (1.1, .5, .3))
@find('basket')
def _():
    m = painted('wic', .75, .05, .08); n = 28; sg = lambda a, z: sin(n * a / 2 + (pi / 2 if int(z / .058) % 2 else 0) + .0); o = surf('b', lambda u, v: (lambda a, z: ((.28 + .1 * v) * (1 + .035 * (1 if sin(n * a) * (1 if int(z / .058) % 2 else -1) > 0 else -1) * abs(sin(n * a)) ** .5 * abs(sin(pi * ((z / .058) % 1))) ** .5) * cos(a), (.28 + .1 * v) * .82 * (1 + .035 * (1 if sin(n * a) * (1 if int(z / .058) % 2 else -1) > 0 else -1) * abs(sin(n * a)) ** .5 * abs(sin(pi * ((z / .058) % 1))) ** .5) * sin(a), z))(2 * pi * u, .34 * v + .0001), m, 336, 72, (0, 0, .02)); paint(o, lambda x, y, z: mixc('#B98348', '#D9A766', .5 + .5 * sin(n * math.atan2(y / .82, x)) * (1 if int(z / .058) % 2 else -1)))
    w = c('#A8703C', .7); [surf('r', lambda u, v: ((R + .024 * cos(2 * pi * v)) * cos(2 * pi * u), (R * .82 + .024 * cos(2 * pi * v)) * sin(2 * pi * u), Z + .02 * sin(2 * pi * v) + .008 * sin(2 * pi * u * 22)), w, 200, 12) for R, Z in ((.385, .365),)]; [tube('h', [(.38 * cos(t) + .0, .012 * k * cos(t * 9), .37 + .52 * sin(t)) for t in (pi * i / 24 for i in range(25))], .018, w, 12, 3) for k in (-1, 1)]; rnd.seed(2)
    for x, y, z, r, k in ((-.2, -.05, .43, .115, '#D93A2E'), (.02, -.14, .44, .12, '#E9B43A'), (.22, -.04, .43, .11, '#D93A2E'), (-.08, .1, .48, .12, '#9DBB4C'), (.13, .11, .49, .11, '#E98A2E'), (.03, .0, .56, .1, '#D93A2E')): fruit('a', [(0, .02), (.05, 0), (.095, .05), (.1, .11), (.07, .17), (.02, .16), (0, .15)], shine(k), nu=60, at=(x, y, z - r), scale=(r / .1,) * 3); stem([(x, y, z + r * .55), (x + .01, y, z + r * 1.05)], .009, '#6E4A30')
    leaf((.03, -.02, .66), -.4, .4, .13, .07); bow((0, -.32, .36), .9, RED)
@find('feather')
def _():
    m = painted('fe', .6, .1, .2); n = 90; L = []; W_ = lambda t: .15 * (sin(pi * min(1, .04 + t * .97)) ** .55) * (1 - .25 * t); cut_ = lambda t, s: 1 - (.45 if s > 0 and .42 < t < .455 else .5 if s < 0 and .63 < t < .665 else 0)
    o = surf('f', lambda u, v: (lambda t, s: (.95 * t, W_(t) * s * cut_(t, s) + .0, .03 * (1 - s * s) + .06 * sin(t * 2.4)))(v, u * 2 - 1), m, 24, 220, closed=False); paint(o, lambda x, y, z: (lambda t, b: '#FFF9EF' if y < -.0 and b < .16 else '#2F4F86' if b < .3 else mixc('#7FB4DE', '#4B82BE', step(.1, .9, t)))(x / .95, ((x - abs(y) * .9) * 11) % 1)); L.append(o); L.append(tube('q', [(-.16, 0, -.03), (0, 0, .008), (.3, 0, .072), (.62, 0, .098), (.93, 0, .075)], [.012, .013, .01, .007, .003], c('#F3E6CF', .4, .3), 10, 8)); L += [leafy('d', .13, .05, c('#E9EFF5', .8, 0, .3), (.02, k * .01, .02), (0, .1, pi + k * -2.0 - (pi if k > 0 else -pi) * 0 + k * .3), .2) for k in (-1, 1)]; g = group(L, (-.3, 0, .16), (0, 0, 0)); g.rotation_euler = (1.15, -.82, .0)
@find('umbrella')
def _():
    n = 8; R = .54; K = [painted('um', .5, .2, .2)]; o = surf('u', lambda u, v: (lambda a, t: (lambda e, r: (r * cos(a), r * sin(a), .33 * (1 - t ** 2.1) - .05 * e * t ** 2))(abs(sin(n * a / 2)), R * t * (1 - .06 * abs(sin(n * a / 2)) * t)))(2 * pi * u, v ** .8 + .0001), K[0], 240, 40); paint(o, lambda x, y, z: '#E8703A' if int(((math.atan2(y, x) + 2 * pi) % (2 * pi)) / (2 * pi) * n) % 2 else '#FFF3DF'); w = c('#8A5730', .5, .3); L = [o, tube('t', [(0, 0, .3), (0, 0, .4)], [.016, .01], w, 12, 1), ball('t', .018, w, (0, 0, .41), n=12), tube('s', [(0, 0, .32), (0, 0, -.3), (0, 0, -.42), (.05, 0, -.5), (.12, 0, -.47), (.14, 0, -.4)], .02, w, 14, 6)]; L += [tube('r', [(0, 0, .31)] + [(R * .5 * cos(a), R * .5 * sin(a), .235), (R * .98 * cos(a), R * .98 * sin(a), .0)], .007, c('#5A3A28', .5), 6, 4) for a in (2 * pi * i / n for i in range(n))]; group(L, (.02, .0, .58), (-.38, .42, 0), 1.0); d = c('#8CC6E6', .06, 1, .2); [ball('d', r, d, (x, -.1, z), (.85, .85, 1.35), n=16) for x, z, r in ((-.5, .35, .022), (-.36, .2, .026), (.46, .26, .02), (-.2, .06, .02))]
@find('owl')
def _():
    b = c('#A9784B', .8, .03, .1, bump=.25, bsize=40); d = c('#8A5C36', .8, 0, .1, bump=.25, bsize=40); l = painted('bel', .8, 0, .2); C = (0, 0, .5); L = [fruit('b', [(0, 0), (.15, .0), (.28, .12), (.31, .32), (.29, .52), (.25, .66), (.12, .73), (0, .74)], b, nu=90, at=(0, 0, .12))]; o = ball('be', .235, l, (0, -.105, .4), (1, 1, 1.15), n=90); paint(o, lambda x, y, z: '#D9A766' if (((x * 13 + (int((z + 1) / .06) % 2) * .5) % 1 - .5) ** 2 + (((z + 1) / .06) % 1 - .25) ** 2) < .1 else '#F5E3C3'); L.append(o)
    L += [turn([(0, 0), (.07, 0), (0, .15)], b, .012, (k * .19, -.02, .77), (0, k * .3, 0), n=20) for k in (-1, 1)] + [puffy(curve([(0, .22), (.09, .12), (.1, -.08), (.02, -.24), (-.07, -.05), (-.07, .13)], 7), .05, d, (k * .3, -.05, .44), (pi / 2, 0, k * .95)) for k in (-1, 1)]; e = c('#3A2233', .35, .4); w = c('#FBF0DC', .7, 0, .3)
    for k in (-1, 1): L += [puffy(polar(lambda a: .125 + .006 * cos(14 * a)), .035, w, (k * .125, -.235, .69), (pi / 2 - .12, 0, k * .34)), tube('e', [(k * .125 + .05 * cos(pi * i / 12), -.279 + .012 * k * cos(pi * i / 12) * k, .675 + .055 * sin(pi * i / 12)) for i in range(13)], .0135, e, 10, 2)]
    L += [puffy(curve([(-.035, .02), (0, .04), (.035, .02), (0, -.06)], 6), .04, shine(OR), (0, -.28, .62), up_)] + [ball('f', .03, shine(OR), (k * .1 + t * .035, -.16, .13), (.8, 1.3, 1), n=14) for k in (-1, 1) for t in (-1, 0, 1)]; L += [tube('br', [(-.52, .02, .1), (-.2, .0, .075), (.15, .02, .085), (.52, 0, .13)], [.035, .045, .045, .03], c('#7A543A', .85, 0, .05, bump=.4, bsize=20), 16, 6)]; leaf((.42, 0, .13), .4, .5, .17, .1, '#D98A33'); leaf((-.44, 0, .12), 2.6, .4, .15, .09, '#C9562E'); group(L, (0, 0, .0), (0, 0, 0), 1.0)
# ---- more of Georgia
@find('guitar')
def _():
    w = c('#9A4B26', .36, .5, .1, bump=.05, bsize=14); d = c('#3B211A', .4, .4); t = c('#F0C27E', .4, .45, .15, bump=.03, bsize=9); k = c('#FFF3DC', .4, .3); r = c('#A5492A', .3, .6); g = c('#E6D3A8', .3, .5, 0, metal=.4)
    H = [(0, -.47), (.115, -.456), (.193, -.404), (.234, -.32), (.236, -.24), (.207, -.158), (.175, -.09), (.168, -.05), (.18, .003), (.191, .055), (.18, .107), (.128, .15), (.055, .165)]; O = curve(H + [(-x, z) for x, z in H[:0:-1]], 8); small = lambda q, a=0: [(x * q, (z + .15) * q - .15 + a) for x, z in O]
    L = [slab(O, .13, .026, w, (0, .065, 0), up_), slab(small(.975), .012, .004, k, (0, -.057, 0), up_), slab(small(.945), .016, .005, t, (0, -.057, 0), up_)]
    for R, h, m in ((.083, .004, k), (.076, .006, c('#C9752F', .4, .3)), (.066, .008, d)): L.append(turn([(0, 0), (R, 0), (R, h), (0, h)], m, .001, (0, -.0725, -.055), (pi / 2, 0, 0), n=60))
    L += [slab(curve([(.06, .0), (.105, -.02), (.135, -.09), (.122, -.155), (.08, -.17), (.055, -.125), (.088, -.075), (.082, -.02)], 8), .004, .0015, r, (0, -.0722, 0), up_)]
    L += [slab(around([(-.036, .1), (.036, .1), (.031, .6), (-.031, .6)], .008), .05, .016, w, (0, -.03, 0), up_), slab(around([(-.0365, .0), (.0365, .0), (.0315, .6), (-.0315, .6)], .004), .022, .004, d, (0, -.063, 0), up_), slab(around([(-.044, .6), (.044, .6), (.06, .8), (.025, .815), (0, .8), (-.025, .815), (-.06, .8)], .014), .05, .014, w, (0, -.03, 0), (pi / 2 + .0, 0, 0))]
    L += [slab(around([(-.034, z), (.034, z), (.034, z + .006), (-.034, z + .006)], .0015), .006, .001, k, (0, -.0815, 0), up_) for z in (.075, .135, .192, .245, .296, .344, .39, .434, .476, .516, .554)] + [ball('dt', .0085, k, (0, -.0845, z), (1, .3, 1), n=14) for z in (.319, .455)]
    L += [slab(around([(-.075, -.012), (.075, -.012), (.066, .012), (-.066, .012)], .006), .026, .006, d, (0, -.071, -.255), up_), slab([(-.034, -.004), (.034, -.004), (.034, .004), (-.034, .004)], .014, .002, k, (0, -.08, .6), up_)] + [ball('pn', .0055, k, (-.035 + i * .014, -.1, -.262), n=12) for i in range(6)]
    L += [tube('s', [(-.03 + i * .012, -.1, -.255), (-.0275 + i * .011, -.097, .1), (-.0255 + i * .0102, -.0935, .6)], .0032 - i * .0003, g if i < 3 else k, 6, 1) for i in range(6)]
    for i in range(6): q = -1 if i < 3 else 1; z = .645 + i % 3 * .052; L += [tube('p', [(q * .04, -.03, z), (q * .085, -.03, z)], .0075, g, 10, 1), ball('p', .019, k, (q * .1, -.03, z), (.7, .8, 1), n=18), ball('p', .009, g, (q * .024, -.058, z), (1, .8, 1), n=14)]
    group(L, (-.07, 0, .43), (0, .42, 0), .84)
@find('dog')
def _():
    f = c('#D9A05B', .85, .02, .15, bump=.25, bsize=60); w = c('#FBF0DC', .85, 0, .25, bump=.2, bsize=60); d = c('#A8703C', .85, 0, .1); L = [fruit('b', [(0, 0), (.2, 0), (.27, .1), (.25, .28), (.18, .46), (.1, .56), (0, .58)], f, nu=80, at=(0, .04, 0), scale=(1, .92, 1)), ball('ch', .15, w, (0, -.135, .3), (.85, .5, 1.25))]; H = (0, -.05, .72); L += [ball('h', .23, f, H, (1.08, .95, .92)), ball('sn', .115, w, (0, -.235, .655), (1.1, .95, .78), n=30), ball('no', .04, shine('#3A2233'), (0, -.345, .7), (1.2, .7, .85), n=20)]
    e = c('#3A2233', .35, .4); L += [tube('e', [(x := k * .098 + .042 * cos(pi * i / 12), H[1] - math.sqrt(max(0, 1 - ((x - H[0]) / .248) ** 2 - ((.755 + .045 * sin(pi * i / 12) - H[2]) / .212) ** 2)) * .2185 - .005, .755 + .045 * sin(pi * i / 12)) for i in range(13)], .0125, e, 10, 2) for k in (-1, 1)] + [tube('m', [(k * .048 * t, -.335 + .02 * t, .638 - .018 * sin(pi * t)) for t in (0, .33, .66, 1)], .0075, e, 8, 3) for k in (-1, 1)] + [puffy(curve([(-.028, 0), (0, .01), (.028, 0), (0, -.05)], 6), .02, c('#EE8A7A', .4, .4), (0, -.325, .615), up_)]
    L += [ball('ea', .105, d, (k * .238, -.06, .72), (.42, .82, 1.3), (0, k * -.22, 0), 30) for k in (-1, 1)]
    y = shine('#F6C52E'); L.append(turn([(0, 0), (.036, 0), (.036, .016), (0, .016)], y, .004, (.268, -.135, .7), (pi / 2, 0, .5), n=30)); L += [ball('p', .085, f, (k * .12, -.21, .06), (.85, 1.35, .7), n=26) for k in (-1, 1)] + [ball('l', .075, f, (k * .105, -.17, .22), (.85, .9, 2.0), n=24) for k in (-1, 1)] + [ball('th', .15, f, (k * .2, .03, .14), (.75, 1.1, .95), n=30) for k in (-1, 1)] + [tube('t', [(.2, .14, .08), (.36, .12, .1), (.46, .08, .22), (.44, .06, .34)], [.05, .055, .05, .025], f, 16, 6)]; group(L, (-.04, 0, .02), (0, 0, .0), 1.05)
@find('sheep')
def _():
    w = c('#FBF6EA', .95, 0, .35, bump=.3, bsize=40); k = c('#4A3434', .8, .05, .1); lumps(150, .3, .085, w, (.06, .06, .5), 4, (1.18, .85, .82), 16); ball('b', .3, w, (.06, .06, .5), (1.1, .8, .8)); [tube('l', [(x, y, .3), (x, y, .03)], [.045, .042], k, 14, 1) for x, y in ((-.1, -.1), (.2, -.1), (-.1, .18), (.22, .18))]; [ball('h', .05, k, (x, y - .01, .03), (1, 1.15, .7), n=16) for x, y in ((-.1, -.1), (.2, -.1), (-.1, .18), (.22, .18))]
    H = (-.24, -.2, .56); ball('h', .155, k, H, (.88, .95, 1.12)); smile(H, .155, .1, .36, .16, '#FFF3DF', OR, .05, .88, 1.12, .95, .36); lumps(34, .1, .052, w, (H[0], H[1] + .02, H[2] + .17), 7, (1.15, .8, .6), 14); [puffy(curve([(0, .02), (.1, .015), (.17, -.03), (.09, -.05), (0, -.035)], 6), .025, k, (H[0] + q * .12, H[1] + .0, H[2] + .07), (pi / 2, 0, q * .25)).__setattr__('scale', (q, 1, 1)) for q in (-1, 1)]
    turn([(0, 0), (.04, 0), (.05, .02), (.034, .06), (0, .07)], gold(), .01, (H[0] + .01, H[1] - .1, .335), n=30); ringT(.12, .013, c(RED, .7), (H[0] + .02, H[1] + .06, .43), (.35, 0, 0), n=40); [stem([(x, y, 0), (x + .01 * q, y, .06), (x + .05 * q, y - .02, .11)], [.013, .011, .004], '#6F9A45') for x, y, q in ((-.44, -.1, -1), (-.4, -.14, 1), (.42, -.12, 1), (.47, -.06, -1), (.05, -.24, 1))]
@find('kazbek')
def _():
    m = painted('mtn', .9, 0, .15, bump=.35, bsize=30); PK = [(0, .06, .86, .4), (-.3, .0, .44, .26), (.3, .02, .5, .27), (.13, -.12, .34, .22), (-.14, -.13, .3, .22)]; hh = lambda x, y: max(sum(0 for _ in ()), max(h * max(0, 1 - (math.hypot(x - a, (y - b) * 1.15) / r)) ** 1.15 if False else h * max(0, 1 - math.hypot(x - a, (y - b) * 1.15) / r / 1.35) ** 1.25 for a, b, h, r in PK))
    f = lambda u, v: (lambda a, q: (lambda x, y: (x, y, .06 + hh(x, y) + .018 * sin(x * 31 + y * 12) * sin(y * 27) * min(1, 4 * hh(x, y))))(.56 * q * cos(a), .36 * q * sin(a)))(2 * pi * u, 1 - v ** .8); o = surf('mt', f, m, 260, 110); paint(o, lambda x, y, z: (lambda s: '#FAFCFF' if s > .02 else mixc('#8A8FA3', '#747A92', .5 + .5 * sin(x * 19 + y * 31) * sin(z * 33 + x * 9)) if z > .3 else mixc('#7FA653', '#8A8FA3', step(.14, .3, z)))(z - .5 - .07 * sin(math.atan2(y - .06, x) * 7) - .03 * sin(math.atan2(y - .06, x) * 13))); turn([(0, 0), (.5, 0), (.57, .03), (.56, .075), (0, .08)], c('#7FA653', .95, 0, .2, bump=.5, bsize=40), .02, scale=(1, .66, 1)); w = c('#FFFFFF', .9, 0, .5); [ball('cl', r, w, (x, y, z), (1.2, .9, .8), n=22) for x, y, z, r in ((-.33, -.13, .6, .075), (-.23, -.15, .62, .09), (-.12, -.15, .6, .07), (.3, -.05, .72, .06), (.39, -.06, .73, .075), (.47, -.05, .71, .055))]; t = c('#4E8A4A', .8, 0, .15); [turn([(0, 0), (.036, 0), (0, .1)], t, .006, (x, y, .08), n=16) for x, y in ((-.4, -.17), (-.33, -.2), (-.47, -.11), (.38, -.19), (.45, -.13), (.3, -.22))]
# ---- little treasures
@find('key')
def _():
    g = gold('#E3A83F'); H = heart(.36); L = [tube('h', [(x, 0, y) for x, y in H + H[:2]], .036, g, 16, 1), tube('s', [(0, 0, -.16), (0, 0, -.72)], .034, g, 20, 1), ringT(.045, .02, g, (0, 0, -.2), n=26), ringT(.042, .016, g, (0, 0, -.27), n=26), ball('e', .042, g, (0, 0, -.73), n=20)] + [slab(around([(0, a), (.17, a), (.17, a + .07), (0, a + .07)], .014), .045, .014, g, (0, .022, 0), up_) for a in (-.7, -.56)] + [slab(around([(.1, -.66), (.17, -.66), (.17, -.55), (.1, -.55)], .014), .045, .014, g, (0, .022, 0), up_)]; group(L, (-.2, 0, .83), (0, -.55, 0), 1.08); bow((-.262, -.05, .735), .88, '#5C86B8', (0, -.4, 0))
@find('marble')
def _():
    def one(at, r, K, tw): o = ball('m', r, painted('marb', .05, 1, .15), (0, 0, 0), n=140); paint(o, lambda x, y, z: (lambda a, h: mixc(K[0], K[1 + int(a * 3 / (2 * pi) + 9) % 2], step(.42, .5, .5 + .5 * sin(a * 3))) if abs(h) < .93 else K[0])((math.atan2(y, x) + tw * z / r) % (2 * pi), z / r)); return group([o], at, (.5, .35, at[0] * 4))
    one((-.2, .1, .27), .27, ('#EAF4F8', '#3E86C4', '#F08A34'), 1.6); one((.25, .02, .22), .22, ('#FFF3E0', '#D9443B', '#F2B84B'), -1.8); one((.02, -.26, .165), .165, ('#EFF8EE', '#4FA36A', '#8E5BB0'), 1.5)
@find('button')
def _():
    w = c('#E8703A', .35, .5, .15); d = c('#8E3B1A', .6); L = [turn([(0, 0), (.36, 0), (.4, .03), (.4, .08), (.36, .115), (.31, .095), (.27, .075), (0, .075)], w, .02, n=96)] + [turn([(0, .06), (.05, .06), (.05, .079), (0, .079)], d, .002, (x, y, 0), n=30) for x in (-.095, .095) for y in (-.095, .095)]; t = c('#FFF3DC', .85); L += [tube('t', [(-.095, -.095, .07), (-.05, -.05, .1), (.05, .05, .1), (.095, .095, .07)], .021, t, 12, 5), tube('t', [(-.095, .095, .07), (-.05, .05, .118), (.05, -.05, .118), (.095, -.095, .07)], .021, t, 12, 5)]; group(L, (-.04, .1, .5), (pi / 2 - .22, 0, .12), 1.02)
    s = silver(); tube('n', [(.3, -.16, .02), (.5, -.12, .9)], [.006, .015], s, 12, 1); tube('th', [(.495, -.125, .84), (.56, -.14, .72), (.44, -.18, .56), (.56, -.2, .38), (.4, -.24, .2), (.1, -.27, .1), (-.2, -.24, .07), (-.42, -.2, .1), (-.5, -.16, .06)], .011, c(RED, .85), 10, 8)
@find('compass')
def _():
    g = gold('#D9A044'); L = [turn([(0, 0), (.38, 0), (.42, .03), (.42, .09), (.39, .12), (.355, .105), (0, .1)], g, .02, n=96), turn([(0, .1), (.355, .1), (.355, .108), (0, .108)], c('#FFF9EC', .55, .2), .002, n=80), ringT(.075, .022, g, (0, .52, .06), n=30), turn([(0, 0), (.05, 0), (.05, .05), (0, .05)], g, .01, (0, .44, .035), n=20)]; k = c('#5A3A48', .6); Z = .109
    for i in range(24): a = i * pi / 12; r0 = .3 if i % 6 else .285; L.append(tube('t', [(r0 * cos(a), r0 * sin(a), Z), (.33 * cos(a), .33 * sin(a), Z)], .005 if i % 2 else .008, k, 6, 1))
    L += [slab(around([((.2 if i % 2 == 0 else .05) * cos(pi / 2 + i * pi / 4), (.2 if i % 2 == 0 else .05) * sin(pi / 2 + i * pi / 4)) for i in range(8)], .004), .006, .001, c('#EBD9BC', .6), (0, 0, Z - .002)), slab([(0, .24), (.045, 0), (-.045, 0)], .022, .006, shine('#DD4438'), (0, 0, Z + .014), (0, 0, -.5)), slab([(0, -.24), (-.045, 0), (.045, 0)], .022, .006, c('#5A7FA8', .3, .5), (0, 0, Z + .014), (0, 0, -.5)), ball('m', .034, g, (0, 0, Z + .03), (1, 1, .6), n=24)]; L.append(slab(around([(-.03, -.03), (-.03, .03), (-.018, .03), (.016, -.012), (.016, .03), (.03, .03), (.03, -.03), (.018, -.03), (-.016, .012), (-.016, -.03)], .001), .006, .0008, k, (0, .245, Z)))
    L.append(turn([(0, .1), (.35, .1), (.33, .15), (.18, .185), (0, .195)], clear('cgl', '#F0F8FC', .03, .4, .04), .03, n=80)); group(L, (0, .08, .47), (.95, 0, .0), 1.0)
@find('bus')
def _():
    y = shine('#F7BE2E'); w = c(W, .35, .4); g = c('#3C5160', .1, 1); k = c('#33282E', .7, .1); h = c('#C9CED4', .3, .5, 0, metal=.4); L = [rbox('b', .92, .42, .44, .1, y, (0, 0, .13), n=40, shape=lambda x, y_, z: (x + (.06 * step(.2, .44, z) if x < -.3 else 0), y_ * (1 - .1 * step(.2, .44, z)), z)), rbox('r', .74, .34, .06, .028, w, (.03, 0, .555), n=20), rbox('s', .935, .432, .06, .028, w, (0, 0, .27), n=20)]
    L += [rbox('w', .15, .03, .15, .035, g, (x, -.2, .375), (.07, 0, 0), n=14) for x in (-.21, -.02, .17, .34)] + [rbox('ws', .03, .3, .16, .035, g, (-.436, 0, .365), (0, .24, 0), n=14)]; L += [group([turn([(0, 0), (.1, 0), (.105, .02), (.105, .07), (.1, .085), (0, .085)], k, .015, n=48), turn([(0, .08), (.055, .08), (.05, .095), (0, .097)], h, .006, n=30)], (x, -.17, .105), (pi / 2, 0, 0)) for x in (-.27, .27)] + [turn([(0, 0), (.1, 0), (.1, .08), (0, .08)], k, .015, (x, .24, .105), (pi / 2, 0, 0), n=30) for x in (-.27, .27)]
    L += [ball('l', .042, mat('hl', '#FFF3C8', .2, emit='#FFE9A0', glow=1.0), (-.462, s * .135, .215), (.5, 1, 1), n=20) for s in (-1, 1)] + [tube('m', [(-.468, .05 * cos(a), .215 + .04 * sin(a)) for a in (pi + pi * i / 10 for i in range(11))], .011, c('#8A5A1E', .5), 8, 2)] + [rbox('bp', .05, .42, .05, .024, h, (-.45, 0, .1), n=14), rbox('sg', .2, .035, .075, .016, w, (.03, -.12, .6), n=12), tube('sg', [(-.03, -.142, .637), (.09, -.142, .637)], .009, c(RED, .6), 8, 1), decal(heart(.09), -.222, .3, c(RED, .4, .3), dx=.0)]; [setattr(o, 'location', (o.location.x, -.0, o.location.z)) for o in L[-1:]]
    group(L, (0, .02, .06), (.0, 0, .52), 1.0); turn([(0, 0), (.5, 0), (.56, .02), (.54, .055), (0, .06)], c('#B9B3AC', .95, 0, .05, bump=.3, bsize=50), .02, scale=(1, .62, 1))
@find('plane')
def _():
    p = c('#FFFDF6', .8, 0, .15); s = c('#E9E2D2', .85); q = c('#D5CCB9', .85); N = (.5, .1, .98); A, F1, K, F2, B = (-.52, .0, .73), (-.2, -.02, .55), (-.15, -.16, .3), (-.03, -.02, .47), (.22, .0, .16); L = [obj('a', [N, A, F1], [(0, 1, 2)], p, False), obj('b', [N, F1, K], [(0, 1, 2)], q, False), obj('c', [N, K, F2], [(0, 1, 2)], s, False), obj('d', [N, F2, B], [(0, 1, 2)], p, False)]; L += [tube('r', [tuple((Vector(A) * (1 - t) + Vector(F1) * t) * (1 - u) + Vector(N) * u + Vector((0, -.006, 0))) for u in (.02, .5, .9)], .0075, shine(k), 6, 1) for t, k in ((.18, RED), (.34, '#5C86B8'))]
    d = c('#D9A86A', .8); [ball('d', .0145, d, (x, 0, z), n=10) for x, z in ((-.19 - .036 * k, .2 - .02 * k + .045 * sin(k * .8)) for k in range(10))]
@find('top')
def _():
    m = painted('kr', .3, .55, .12); K = ['#E4573F', '#FFF3DC', '#3F9A95', '#F2B84B', '#FFF3DC', '#7A4E94']; o = turn([(0, 0), (.02, .02), (.05, .1), (.2, .22), (.36, .36), (.385, .43), (.34, .5), (.16, .56), (.07, .6), (0, .61)], m, .05, n=110); sub = o.modifiers.new('s', 'SUBSURF'); sub.levels = sub.render_levels = 1; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; paint(o, lambda x, y, z: K[0] if z < .16 else K[1] if z < .2 else K[2] if z < .3 else K[1] if z < .345 else K[3] if z < .43 else K[0] if z < .5 else K[1] if z < .53 else K[5])
    w = c('#B8733A', .4, .4); L = [o, turn([(0, .58), (.045, .59), (.035, .7), (.028, .86), (.05, .9), (.05, .94), (0, .96)], w, .02), ball('t', .028, silver(), (0, 0, .005), n=16)]; group(L, (.03, 0, .05), (.0, .24, 0), 1.0); [ringT(r, .0075, c('#E9C9A0', .8), (.02, 0, .02), (0, 0, 0), a0, a1, sy=.5) for r, a0, a1 in ((.3, 3.4, 5.3), (.42, 3.7, 4.9), (.42, .5, 1.0))]
@find('bear')
def _():
    b = c('#C08A54', .9, 0, .15, bump=.4, bsize=70); l = c('#F1D9B5', .9, 0, .2, bump=.3, bsize=70); H = (0, -.04, .72); L = [ball('b', .245, b, (0, 0, .31), (1, .88, 1.05)), ball('be', .17, l, (0, -.105, .3), (.95, .8, 1.05)), ball('h', .235, b, H, (1.08, .95, .95)), ball('sn', .1, l, (0, -.235, .665), (1.15, .75, .82), n=30), ball('n', .034, shine('#3A2233'), (0, -.315, .7), (1.3, .7, .85), n=18)]; e = c('#3A2233', .35, .4)
    L += [tube('e', [(x := k * .105 + .04 * cos(pi * i / 12), H[1] - math.sqrt(max(0, 1 - (x / .2538) ** 2 - ((.755 + .043 * sin(pi * i / 12) - H[2]) / .223) ** 2)) * .223 - .005, .755 + .043 * sin(pi * i / 12)) for i in range(13)], .0125, e, 10, 2) for k in (-1, 1)] + [tube('m', [(k * .035 * t, -.308 + .012 * t, .64 - .014 * sin(pi * t)) for t in (0, .33, .66, 1)], .007, e, 8, 3) for k in (-1, 1)] + [ball('ea', .085, b, (k * .185, -.02, .9), (1, .6, 1), n=28) for k in (-1, 1)] + [ball('ei', .052, l, (k * .185, -.058, .9), (1, .4, 1), n=22) for k in (-1, 1)] + [ball('a', .085, b, (k * .25, -.06, .39), (.78, .85, 1.55), (0, k * -.55, 0), 26) for k in (-1, 1)] + [ball('f', .115, b, (k * .19, -.2, .11), (.95, 1.1, 1.05), n=28) for k in (-1, 1)] + [ball('s', .068, l, (k * .19, -.312, .115), (1, .3, 1.05), n=24) for k in (-1, 1)]; group(L, (0, 0, .0), (0, 0, 0), 1.05); bow((0, -.27, .53), .95, '#D9553F', (0, 0, 0), False)
@find('rocket')
def _():
    r = shine('#E4573F'); w = c('#FFF6E8', .3, .5, .15); g = c('#6FB6D9', .08, 1, .2); L = [turn([(0, .12), (.13, .12), (.2, .26), (.225, .44), (.2, .62), (.15, .74), (0, .75)], w, .05), turn([(0, .72), (.158, .72), (.12, .84), (.05, .95), (0, .98)], r, .03), ball('t', .025, gold(), (0, 0, .985), n=14), band(.223, .226, .37, .41, r, .006), turn([(0, .04), (.1, .04), (.13, .13), (0, .13)], c('#8E949C', .3, .4, 0, metal=.5), .012), ringT(.085, .021, gold(), (0, -.212, .56), (pi / 2 - .12, 0, 0), n=36), ball('w', .082, g, (0, -.195, .56), (1, .4, 1), n=30)]
    F = curve([(.15, .34), (.27, .24), (.33, .04), (.31, -.02), (.2, .08), (.13, .13)], 7); L += [group([puffy(F, .035, r, (0, 0, 0), up_, (.22, .14))], (0, 0, 0), (0, 0, a)) for a in (0, pi, pi / 2 + pi)]; f = mat('ffl', '#B65A12', .5, emit='#FF9A33', glow=.8); h = mat('ffl2', '#FFE2A0', .5, emit='#FFEBB0', glow=.75); L += [turn([(0, .08), (.085, .06), (.07, -.05), (0, -.16)], f, .03), turn([(0, .06), (.045, .02), (.035, -.03), (0, -.09)], h, .015, (0, -.05, 0))]; group(L, (.03, 0, .16), (.0, .2, 0), .9); s = c('#FFFFFF', .95, 0, .5); [ball('c', q, s, (x, y, z), n=18) for x, y, z, q in ((-.3, .05, .03, .09), (-.16, -.05, .0, .1), (.02, -.04, -.0, .1), (.17, .05, .02, .085), (-.42, .08, .0, .06), (.28, .08, .0, .055))]
@find('mouse')
def _():
    g = c('#8FA3B8', .55, .2, .15); p = c('#F3B7C0', .6, .1, .2); L = [fruit('b', [(0, -.44), (.03, -.42), (.12, -.3), (.2, -.12), (.235, .06), (.215, .22), (.12, .33), (0, .36)], g, nu=90, rot=(0, pi / 2, 0), at=(0, 0, .26), scale=(1, .92, 1)), ball('n', .034, p, (-.45, 0, .26), n=18)] + [ball('e', .1, g, (-.13, s * .14, .46), (.45, 1, 1.1), (0, .2, s * .5), 28) for s in (-1, 1)] + [ball('ei', .07, p, (-.162, s * .142, .462), (.3, 1, 1.1), (0, .2, s * .5), 24) for s in (-1, 1)]; e = c('#3A2233', .35, .4)
    L += [tube('ey', [(-.27 + .036 * cos(pi * i / 12), s * (.118 + .012 * cos(pi * i / 12)) - s * .006 * sin(pi * i / 12), .345 + .04 * sin(pi * i / 12)) for i in range(13)], .0115, e, 10, 2) for s in (-1, 1)] + [tube('w', [(-.4, s * .05, .26), (-.42, s * .16, .27 + .03 * k), (-.4, s * .25, .29 + .06 * k)], .0045, c('#5E6E80', .5), 6, 3) for s in (-1, 1) for k in (-1, 1)] + [tube('t', [(.34, 0, .24), (.46, .04, .2), (.55, .02, .3), (.5, -.04, .44), (.56, -.04, .54)], .015, p, 10, 7)]; m = gold(); L += [tube('k', [(.1, 0, .46), (.1, 0, .58)], .017, m, 12, 1)] + [ringT(.055, .018, m, (.1 + s * .058, 0, .635), (pi / 2, 0, 0), n=26) for s in (-1, 1)] + [turn([(0, 0), (.075, 0), (.08, .02), (.075, .045), (0, .05)], shine('#E4573F'), .01, (x, -.17, .075), (pi / 2, 0, 0), n=36) for x in (-.18, .16)] + [turn([(0, 0), (.075, 0), (.075, .05), (0, .05)], shine('#E4573F'), .01, (x, .22, .075), (pi / 2, 0, 0), n=26) for x in (-.18, .16)]; group(L, (.02, 0, .16), (0, -.0, .42), 1.02)
@find('yarn')
def _():
    m = [c(k, .9, 0, .15, bump=.3, bsize=80) for k in ('#D9705F', '#CC5F50', '#E38272')]; ball('b', .325, m[1], (0, .02, .36)); rnd.seed(8)
    for j in range(15):
        ax = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(); u = ax.orthogonal().normalized(); v = ax.cross(u)
        for k in range(-3, 4): h = .035 * k; R = math.sqrt(.335 ** 2 - h * h); tube('y', [tuple(Vector((0, .02, .36)) + ax * h + (u * cos(t) + v * sin(t)) * R) for t in (2 * pi * i / 40 for i in range(41))], .019, m[j % 3], 8, 1)
    w = c('#D9A766', .45, .3); [(tube('n', [(x0, y0, z0), (x1, y1, z1)], [.02, .012], w, 14, 1), ball('nk', .042, shine('#5C86B8'), (x0, y0, z0), n=22)) for x0, y0, z0, x1, y1, z1 in ((.44, .1, .98, -.12, .02, .28), (-.4, .12, .96, .16, .02, .28))]; tube('l', [(.24, -.16, .16), (.32, -.28, .03), (.14, -.38, .02), (-.1, -.33, .02), (-.3, -.4, .02), (-.5, -.3, .02)], .018, m[0], 10, 8)
@find('letter')
def _():
    p = c('#FBEBD0', .8, 0, .1); q = c('#F1DCB8', .8, 0, .1); L = [slab(around([(-.5, -.33), (.5, -.33), (.5, .33), (-.5, .33)], .035), .05, .014, p, (0, .03, 0), up_), slab(around([(-.485, .315), (0, -.05), (.485, .315)], [.03, .06, .03]), .02, .007, c('#FFF4DF', .8, 0, .1), (0, -.018, 0), up_)]; L += [tube('f', [(s * .48, -.022, -.31), (s * .1, -.022, .0)], .005, q, 6, 1) for s in (-1, 1)]; r = shine('#C9382F'); L += [puffy(polar(lambda a: .092 + .006 * sin(5 * a) + .004 * sin(9 * a + 1)), .028, r, (0, -.045, -.02)), puffy(heart(.1), .016, c('#E8655A', .3, .5), (0, -.07, -.015))]
    s = around([(-.085, -.1), (.085, -.1), (.085, .1), (-.085, .1)], .01); g = group(L, (0, .0, .5), (-.12, -.14, 0), 1.05); K = group([slab(s, .012, .003, c('#FFFDF6', .8), (0, 0, 0), up_), slab(around([(-.068, -.083), (.068, -.083), (.068, .083), (-.068, .083)], .006), .006, .002, c('#9CC9E0', .6), (0, -.011, 0), up_), slab([(-.066, -.08), (.066, -.08), (.03, .0), (.0, .045), (-.035, -.01)], .006, .002, c('#FFFFFF', .7), (0, -.016, 0), up_)], (.35, -.025, .175), (0, 0, 0)); K.parent = g
@find('camera')
def _():
    b = shine('#4E8F8C'); k = c('#2E2A30', .45, .3, bump=.15, bsize=60); s = silver(); g = c('#2A2140', .05, 1); L = [rbox('b', .84, .26, .5, .09, b, (0, 0, .05), n=36), rbox('l', .85, .27, .28, .06, c('#F3E1C4', .75, .05, .1, bump=.35, bsize=70), (0, 0, .13), n=30), rbox('t', .3, .22, .14, .05, b, (0, 0, .5), n=20), rbox('f', .17, .04, .085, .02, c('#EAF4FA', .1, .8), (0, -.1, .535), n=12), turn([(0, 0), (.06, 0), (.06, .05), (.05, .065), (0, .065)], shine(OR), .012, (-.29, 0, .54), n=30), turn([(0, 0), (.055, 0), (.055, .06), (0, .06)], s, .01, (.28, 0, .54), n=30)]
    L += [turn([(0, 0), (.2, 0), (.2, .06), (.17, .08), (.17, .13), (.155, .145), (.135, .12), (0, .1)], s, .012, (0, -.13, .27), (pi / 2, 0, 0), n=70), turn([(0, .1), (.14, .1), (.12, .125), (.06, .145), (0, .15)], g, .02, (0, -.13, .27), (pi / 2, 0, 0), n=60), ringT(.185, .012, k, (0, -.2, .27), (pi / 2, 0, 0), n=50), ball('d', .02, shine(RED), (.33, -.13, .48), n=14)]; L += [tube('st', [(-.42, 0, .45), (-.53, .02, .62), (-.35, .06, .95), (0, .08, 1.04), (.35, .06, .95), (.53, .02, .62), (.42, 0, .45)], .02, c('#8A5730', .6), 10, 8)]; group(L, (0, 0, .05), (.02, 0, .22), .96)
@find('moon')
def _():
    m = c('#FBD869', .5, .25, .3, bump=.12, bsize=18); R = .33; P = [(R * cos(a), 0, R * sin(a)) for a in (.95 + (2 * pi - 1.9 - .0) * i / 24 for i in range(25))]; r = [.012 + .135 * sin(pi * i / 24) ** .75 for i in range(25)]; L = [tube('m', P, r, m, 36, 3)]; e = c('#8A5A1E', .5); C = (-R, -.147, 0); L += [tube('e', [(C[0] + x0 + .03 * cos(pi * i / 12), -.143 + abs(x0 + .03 * cos(pi * i / 12)) * .35, .05 + .034 * sin(pi * i / 12)) for i in range(13)], .0095, e, 8, 2) for x0 in (-.055, .055)] + [slab([(.028 * cos(t), .03 * sin(t)) for t in (pi + pi * j / 14 for j in range(15))], .014, .005, shine(OR), (C[0], -.136, .0), up_)]
    n = painted('cap2', .85, 0, .2, bump=.4, bsize=70); hat = fruit('h', [(.12, 0), (.115, .05), (.09, .14), (.05, .24), (0, .3)], n, nu=80, at=(-.12, -.0, .3), rot=(0, -.42, 0)); paint(hat, lambda x, y, z: '#5C7FB8' if (z * 14) % 1 < .5 else '#F6EEDC'); L += [hat, ball('po', .045, c('#FFF9EF', .95, 0, .3), (-.245, 0, .575), n=20), surf('cu', lambda u, v: ((.12 + .026 * cos(2 * pi * v)) * cos(2 * pi * u), (.12 + .026 * cos(2 * pi * v)) * sin(2 * pi * u), .026 * sin(2 * pi * v)), c('#FFF9EF', .95, 0, .3), 60, 14, (-.12, 0, .305), (0, -.42, 0))]
    group(L, (.05, 0, .48), (0, .0, 0), 1.0); st = c('#F7C24A', .35, .4, .1); [puffy(polar(lambda a, k=k: k * (.72 + .28 * cos(5 * (a - pi / 2)))), k * .3, st, (x, -.02, z)) for x, z, k in ((.27, .52, .085), (.38, .8, .055), (.14, .3, .05))]; tube('t', [(.27, -.02, .6), (.27, -.0, .82)], .004, c('#B98A4A', .8), 6, 1)
@find('bottle')
def _():
    sand(.56, .3, .1); L = [turn([(0, 0), (.15, 0), (.17, .03), (.17, .46), (.12, .6), (.06, .68), (.058, .8), (.07, .81), (.07, .85), (0, .85)], clear('sea', '#A9DCCB', .16, .7, .06), .05, n=80), turn([(0, .78), (.048, .78), (.056, .9), (0, .905)], c('#C99A62', .85, 0, .05, bump=.3, bsize=40), .01, n=40), tube('pp', [(0, 0, .06), (0, 0, .5)], .085, c('#F6E3BE', .85, 0, .1), 40, 2), ringT(.09, .014, shine('#D93F36'), (0, 0, .28), n=40), ball('kn', .024, shine('#D93F36'), (0, -.095, .28), n=14)]; group(L, (-.42, -.02, .3), (0, pi / 2 - .32, .1), 1.05); [ball('d', r, c('#8CC6E6', .06, 1, .2), (x, y, .1), (1, 1, .5), n=16) for x, y, r in ((.4, -.2, .03), (.33, -.25, .02))]; b = painted('sh2', .4, .4, .2); o = surf('sp', lambda u, v: (lambda a, r: ((.1 * r + .0) * cos(a) + .05 * r * cos(2 * pi * v) * cos(a), (.1 * r) * sin(a) + .05 * r * cos(2 * pi * v) * sin(a), .1 * (1 - r) + .05 * r * sin(2 * pi * v)))(u * 4.6 * pi, .12 + .88 * u), b, 140, 14, (-.38, -.2, .1), closed=False); paint(o, lambda x, y, z: mixc('#F6D3B4', '#D98C6A', .5 + .5 * sin(math.atan2(y, x) * 8)))
@find('balloon')
def _():
    r = shine('#E4483C'); L = [fruit('b', [(0, 0), (.03, .01), (.17, .16), (.28, .36), (.3, .55), (.23, .71), (.1, .79), (0, .8)], r, nu=100, k=9), turn([(0, 0), (.045, 0), (.02, .035), (0, .04)], r, .006, (0, 0, -.035), n=24)]; L += smile((0, 0, .5), .3, .0, .28, .12, '#7A1F1A', '#FFD9A0', .034, 1, 1, 1, .22); group(L, (0, 0, .33), (0, .1, 0), .98); tube('s', [(0, 0, .3), (.03, 0, .22), (-.03, 0, .13), (.03, 0, .04), (.0, 0, -.05)], .008, c('#F3E3C4', .8), 8, 8)
# ---- special days
@find('chichilaki')
def _():
    w = [c(k, .85, 0, .35) for k in ('#FFF9EA', '#F6E8CB', '#FFF3DC')]; b = c('#A8713F', .8, 0, .05, bump=.3, bsize=24); turn([(0, 0), (.2, 0), (.21, .04), (.19, .07), (0, .075)], b, .02); tube('s', [(0, 0, .04), (.01, 0, .4), (0, 0, .97)], [.035, .03, .022], b, 14, 4); rnd.seed(5); T = [(.97, 44, .26, .17), (.88, 56, .36, .24), (.74, 66, .44, .31), (.6, 70, .44, .36), (.46, 66, .36, .4)]
    for z0, n, l, R in T:
        for i in range(n):
            a = 2 * pi * i / n + rnd.uniform(-.1, .1); q = rnd.uniform(.75, 1.1); r1 = R * q; h = l * rnd.uniform(.85, 1.12); k = rnd.uniform(2.2, 4.4); P = [(.02 * cos(a), .02 * sin(a), z0)]
            for t in (.12, .28, .46, .64, .8): P.append((r1 * sin(t * 1.75) * cos(a), r1 * sin(t * 1.75) * sin(a), z0 + .05 * sin(t * 3.4) - h * t ** 1.5))
            ex, ey, ez = P[-1]
            for m_ in range(1, 9): f = m_ / 8 * k * pi; e = .058 * (1 - m_ / 11); P.append((ex + (e * sin(f) * .9 - .01 * m_ / 8) * cos(a), ey + (e * sin(f) * .9 - .01 * m_ / 8) * sin(a), ez - .03 - e * (1 - cos(f)) * .9))
            P[-1] = P[-1]; tube('c', P, rnd.uniform(.0065, .0105), w[i % 3], 5, 3)
    r = shine('#D9352E'); g = c('#4E8A4A', .6, .1, .1)
    for a, z, R in ((-1.9, .62, .3), (-1.2, .74, .27), (-.55, .56, .34), (-2.5, .48, .37), (-1.55, .42, .4), (-.95, .9, .13), (-2.1, .86, .17), (-.7, .38, .42)): x, y = R * cos(a), R * sin(a); [ball('b', .02, r, (x + dx, y - .015, z + dz), n=12) for dx, dz in ((0, 0), (.032, .012), (.012, .034))]; leaf((x, y, z + .02), a + .6, .5, .07, .035, '#4E8A4A'); leaf((x, y, z + .02), a - .6, .4, .07, .035, '#4E8A4A')
@find('gozinaki')
def _():
    turn([(0, 0), (.3, 0), (.33, .02), (.52, .06), (.54, .075), (.52, .085), (.3, .05), (0, .045)], c('#FFF9EF', .3, .5), .02, scale=(1, .72, 1), n=110); [ringT(.5, .006, c('#5C86B8', .4), (0, 0, .083), n=70, sy=.72)]; h = mat('honey', '#D98A24', .12, coat=1, sss=.35, trans=.15); K = [c(k, .55, .3, .1) for k in ('#C98F52', '#B5763C', '#DDAF74')]; rnd.seed(4)
    def one(at, rz, s=1):
        P = [(.215, 0), (0, .125), (-.215, 0), (0, -.125)]; L = [slab(around(P, .03), .07, .022, h)]
        for i in range(46):
            t = i * 2.39996; q = math.sqrt((i + .5) / 46) * .8; u, v = q * cos(t), q * sin(t); k_ = max(abs(u) + abs(v), .001) / max(q, .001); x, y = .215 * u / k_, .125 * v / k_; L.append(ball('n', rnd.uniform(.021, .031), K[i % 3], (x, y, .068), (1.15, .85, .62), (rnd.uniform(-.3, .3), rnd.uniform(-.3, .3), rnd.uniform(0, 3)), 14))
        return group(L, at, (0, 0, rz), s)
    [one((.265 * cos(a), .2 * sin(a), .055), a, .9) for a in (pi / 6 + i * pi / 3 for i in range(6))]; one((0, 0, .115), .0, .92); group([o for o in bpy.context.scene.objects if o.type == 'EMPTY'] + all_(), (0, .06, .22), (.72, 0, 0), 1.06)
@find('horseshoe')
def _():
    m = c('#C9CED6', .28, .5, 0, metal=.55); d = c('#5E6670', .6); P = [(.33 * cos(a) * (1 if sin(a) > -.2 else .93), .37 * sin(a)) for a in (-.98 + (pi + 1.96) * i / 40 for i in range(41))]; I = [(x * .6, y * .62 + .012) for x, y in P]; L = [slab(around(P + I[::-1], .012), .085, .03, m, (0, .04, 0), up_)]; L += [slab(around([(-.012, -.02), (.012, -.02), (.012, .02), (-.012, .02)], .004), .01, .002, d, (.268 * cos(a), -.04, .3 * sin(a)), (pi / 2, -a + pi / 2, 0)) for a in (-.45, .05, .55, 1.0, pi - 1.0, pi - .55, pi - .05, pi + .45)]; group(L, (0, .05, .55), (0, pi, 0), 1.12); bow((0, -.05, .2), 1.35, RED)
    [leafy('c', .13, .1, c('#5FA64B', .5, .15, .25), (.0 + .0, -.13, .2), (pi / 2, -a, 0), .1, .15) for a in ()]
@find('window')
def _():
    w = c('#FFF6E8', .5, .2, .12); n = mat('night', '#23365E', .5, emit='#22355C', glow=.35); L = [rbox('f', .92, .1, 1.0, .03, w, (0, .1, .0), n=20), slab(around([(-.38, .1), (.38, .1), (.38, .9), (-.38, .9)], .02), .03, .006, n, (0, .06, 0), up_), rbox('m', .04, .06, .82, .015, w, (0, .02, .09), n=14), rbox('m', .78, .06, .04, .015, w, (0, .02, .56), n=14), rbox('sill', 1.06, .3, .06, .025, w, (0, -.06, -.02), n=16)]; s = c('#FFFFFF', .9, 0, .5); rnd.seed(3); L += [ball('s', rnd.uniform(.008, .015), s, (rnd.uniform(-.34, .34), .025, rnd.uniform(.35, .86)), n=8) for _ in range(34)] + [ball('sn', r, s, (x, .0, z), (1.5, .6, .7), n=18) for x, z, r in ((-.33, .1, .06), (-.24, .095, .05), (.34, .1, .055), (.26, .095, .045), (-.33, .585, .04), (.33, .585, .04))]
    wx = c('#FFF3D9', .45, .3, .6); L += [turn([(0, 0), (.13, 0), (.15, .02), (.14, .03), (0, .025)], gold(), .008, (0, -.12, .04)), turn([(0, 0), (.062, 0), (.062, .26), (.05, .275), (0, .265)], wx, .015, (0, -.12, .06)), tube('w', [(0, -.12, .32), (.003, -.12, .37)], .007, c('#4A342A', .9), 8, 2), turn([(0, 0), (.034, .028), (.045, .068), (.03, .125), (0, .19)], mat('fl', '#B65A12', .5, emit='#FF9A33', glow=.8), .02, (0, -.12, .345)), turn([(0, 0), (.018, .014), (.023, .04), (.013, .07), (0, .095)], mat('fl2', '#FFE2A0', .5, emit='#FFEBB0', glow=.75), .01, (0, -.15, .36))]; gl = mat('halo', '#FFC765', .9, emit='#FFB84A', glow=.55); L.append(slab(circ(.2), .004, .001, gl, (0, .026, .44), up_)) if 0 else None
    g = c('#4E8A4A', .7, .05, .1); L += [leaf((x, -.13, .05), a, .3, .16, .06, '#4E8A4A') for x, a in ((-.16, 2.7), (-.17, 3.5), (.16, .4), (.17, -.35))] + [ball('b', .024, shine('#D9352E'), (x, -.17, .065), n=14) for x in (-.18, -.14, .15, .19)]; group(L, (0, 0, .03), (0, 0, 0), .98)
@find('clock')
def _():
    r = shine('#D9553F'); f = c('#FFF9EC', .5, .25, .15); k = c('#4A2A3E', .5, .2); g = gold(); C = (0, 0, .5); L = [turn([(0, 0), (.32, 0), (.36, .03), (.36, .17), (.33, .21), (.305, .2), (.298, .14), (0, .14)], r, .02, n=90), turn([(0, .13), (.3, .13), (.3, .185), (0, .185)], f, .004, n=80)]; Z = .19; L += [tube('t', [(.25 * sin(a), .25 * cos(a), Z), (.278 * sin(a), .278 * cos(a), Z)], .011 if i % 3 == 0 else .007, k, 8, 1) for i, a in ((i, i * pi / 6) for i in range(12))]; L += [tube('h', [(0, -.02, Z + .012), (-.012, .16, Z + .012)], .013, k, 10, 1), tube('h', [(0, -.02, Z + .022), (-.03, .235, Z + .022)], .009, k, 10, 1), ball('c', .024, g, (0, 0, Z + .02), n=16)]; L += [tube('e', [(s * .1 + .036 * cos(pi * i / 12), -.05 + .036 * sin(pi * i / 12), Z + .004) for i in range(13)], .009, k, 8, 2) for s in (-1, 1)] + [slab([(.036 * cos(t), .038 * sin(t)) for t in (pi + pi * j / 14 for j in range(15))], .012, .004, shine(OR), (0, -.11, Z - .004))]
    group(L, (0, .1, .47), (pi / 2, 0, 0), 1.0); [ball('bl', .115, g, (s * .19, 0, .86), (1, 1, .72), (0, s * .55, 0), 30) for s in (-1, 1)]; [tube('a', [(s * .13, 0, .78), (s * .17, 0, .83)], .02, r, 10, 1) for s in (-1, 1)]; tube('hd', [(-.07, 0, .92), (0, 0, .99), (.07, 0, .92)], .014, g, 10, 6); [ball('f', .05, g, (s * .22, 0, .12), (.9, .9, 1.4), (0, s * -.5, 0), 20) for s in (-1, 1)]; s_ = c('#FFFFFF', .95, 0, .5); snowbank(.5, .28, .08); [ball('sn', r_, s_, (x, -.02, z), (1.3, 1, .7), n=16) for x, z, r_ in ((-.21, .945, .055), (.2, .945, .06), (-.13, .925, .035), (.28, .905, .035))]
@find('heart')
def _():
    r = c('#D9453F', .85, 0, .15, bump=.35, bsize=80); L = [puffy([(x, y) for x, y in heart(.98)], .19, r, (0, 0, 0), up_, (0, .02), 60, .55, 1)]; t = c('#FFF3DC', .85); P = heart(.8); n = len(P)
    for i in range(0, 60, 2): a, b = P[i], P[(i + 1) % n]; k = lambda p: math.sqrt(max(0, 1 - ((p[0] ** 2 + (p[1] - .02) ** 2) ** .5 / (max(.001, (lambda q: q)(((p[0] / .8 * .98) ** 2 + ((p[1] - .02) / .8 * .98) ** 2) ** .5))) ** (2 / .55)))); y = -.19 * k(a) ** .9 - .006; L.append(tube('st', [(a[0], y, a[1]), ((a[0] + b[0]) / 2, y - .008, (a[1] + b[1]) / 2), (b[0], y, b[1])], .0095, t, 8, 2))
    L += smile((0, 0, .04), .19, .1, .5, .2, '#6A1F24', OR, .055, 4, 4, 1, .4); group(L, (0, 0, .53), (0, .1, 0), 1.08)
@find('mimosa')
def _():
    y = [c(k, .95, 0, .3, bump=.4, bsize=60) for k in ('#F9CB2E', '#FBD94E', '#F2BC1F')]; g = '#7F9E6A'; rnd.seed(6); B = [[(.0, 0, .0), (-.03, 0, .3), (-.12, -.02, .62), (-.24, -.04, .92)], [(.02, 0, .0), (.06, 0, .34), (.12, -.03, .66), (.12, -.05, 1.0)], [(.04, 0, .0), (.14, -.02, .26), (.3, -.05, .5), (.42, -.06, .74)], [(-.02, 0, .0), (-.12, -.02, .24), (-.28, -.05, .44), (-.42, -.06, .6)]]
    for P in B:
        stem(P, [.018, .015, .012, .008], '#8A9A62'); Q = spline(P, 8)
        for i in range(7, len(Q)):
            p = Vector(Q[i])
            for _ in range(5 if i > 11 else 3): d = Vector((rnd.uniform(-.1, .1), rnd.uniform(-.09, .03), rnd.uniform(-.06, .07))); ball('m', rnd.uniform(.02, .036), y[rnd.randrange(3)], tuple(p + d), n=12)
        for i in range(5, len(Q) - 3, 3):
            for s in (-1, 1): p = Q[i]; L = leafy('l', .2, .035, c(g, .6, .05, .2), (p[0], p[1] + .03, p[2]), (0, -.5, 0 if s > 0 else pi), .3, .1)
    bow((.01, -.05, .17), 1.2, '#F3C9D3')
@find('easter')
def _():
    b = shine('#7FB6CF'); turn([(0, 0), (.3, 0), (.42, .05), (.47, .14), (.455, .15), (.4, .09), (0, .07)], b, .02, scale=(1, .72, 1), n=100); turn([(0, .06), (.4, .08), (.43, .13), (0, .15)], c('#6E4A30', .95), .02, scale=(1, .7, 1)); rnd.seed(3); G = [c(k, .6, .05, .25) for k in ('#6FB548', '#83C65A', '#5BA03C')]
    for i in range(300):
        a, q = rnd.uniform(0, 2 * pi), math.sqrt(rnd.random()) * .42; x, y = q * cos(a), q * .7 * sin(a); h = rnd.uniform(.2, .34); d = rnd.uniform(-.06, .06) + x * .25; tube('g', [(x, y, .12), (x + d * .3, y, .12 + h * .6), (x + d, y - .02, .12 + h)], [.0095, .0085, .002], G[i % 3], 5, 2)
    e = [shine('#C4302B'), shine('#B32520'), shine('#D13C33')]
    for i, (x, y, z, rx, ry) in enumerate(((-.2, -.16, .29, .3, -.5), (.02, -.2, .27, .2, .15), (.23, -.15, .3, .35, .55), (.0, .02, .43, -.1, -.2))): group([fruit('e', [(0, -.16), (.08, -.15), (.128, -.06), (.118, .04), (.066, .125), (0, .16)], e[i % 3], nu=70)], (x, y, z), (rx, ry, 0), .98)
@find('flag')
def _():
    m = painted('flag', .75, .05, .15); w = c('#B8733A', .45, .35); W1, H1 = .82, .56
    def col(x, z):
        u, v = x / W1, z / H1; r = '#DB2B2B'
        if abs(x - W1 / 2) < .055 or abs(z - H1 / 2) < .055: return r
        for a in (.225, .775):
            for b in (.22, .78):
                p, q = abs(x - a * W1), abs(z - b * H1); s = .058
                if p < s and q < s and ((p < .012 + .014 * (q / s) ** 2) or (q < .012 + .014 * (p / s) ** 2)): return r
        return '#FFFDF8'
    n1, n2 = 200, 140; f = lambda u, v: (.03 + W1 * u * .97, -.05 * sin(u * 7.2) * (.3 + u) - .02, .42 + H1 * v - .05 * u + .02 * sin(u * 6)); o = surf('fl', f, m, n1, n2, closed=False); it = iter([(W1 * i / n1, H1 * j / n2) for j in range(n2 + 1) for i in range(n1 + 1)]); paint(o, lambda x, y, z: col(*next(it))); L = [o, tube('p', [(0, 0, -.06), (0, 0, 1.02)], .021, w, 16, 1), ball('b', .04, gold(), (0, 0, 1.04), n=24)]; group(L, (-.4, .0, .08), (0, .05, 0), .97); turn([(0, 0), (.13, 0), (.14, .03), (.09, .08), (0, .09)], w, .02, (-.4, 0, .0), n=50)
@find('cake')
def _():
    p = c('#FFF6E8', .5, .2, .3); b = c('#F2B8C2', .45, .35, .3); turn([(0, 0), (.42, 0), (.5, .03), (.5, .045), (0, .045)], c('#9CCBD3', .3, .5), .012, n=90); turn([(0, .04), (.37, .04), (.38, .07), (.38, .36), (.35, .4), (0, .4)], p, .03, n=90); drip = fruit('d', [(.392, .0), (.4, .06), (.39, .12), (.34, .15), (0, .155)], b, nu=220, at=(0, 0, .27), k=10, wob=None)
    me = drip.data; [setattr(v.co, 'z', v.co.z + (.055 * sin(9 * math.atan2(v.co.y, v.co.x)) - .02 if v.co.z < .05 else 0)) for v in me.vertices]; [ball('cr', .043, c('#FFFDF8', .6, .1, .35), (.33 * cos(a), .33 * sin(a), .435), (1, 1, .9), n=18) for a in (2 * pi * i / 12 for i in range(12))]; [ball('ch', .036, shine('#D9352E'), (.33 * cos(a), .33 * sin(a), .485), n=16) for a in (2 * pi * i / 6 for i in range(6))]; K = ('#F2B84B', '#3F9A95', '#E4573F', '#7A4E94'); rnd.seed(2); [ball('s', .012, c(K[i % 4], .5, .3), (.386 * cos(a), .386 * sin(a), rnd.uniform(.09, .24)), n=8) for i, a in ((i, rnd.uniform(-pi, 0)) for i in range(26))]
    f = mat('fl', '#B65A12', .5, emit='#FF9A33', glow=.8); h = mat('fl2', '#FFE2A0', .5, emit='#FFEBB0', glow=.75)
    for x, y, k in ((-.13, .02, '#5C86B8'), (0, -.08, '#E4573F'), (.13, .02, '#5C86B8')): o = tube('c', [(x, y, .42), (x, y, .66)], .024, painted('cnd', .4, .3), 20, 24); paint(o, lambda X, Y, Z, k=k, x=x, y=y: k if sin(Z * 70 + math.atan2(Y - y, X - x)) > .2 else '#FFF9EF'); turn([(0, 0), (.022, .02), (.028, .045), (.018, .085), (0, .13)], f, .012, (x, y, .67), n=24); turn([(0, 0), (.011, .01), (.014, .026), (.008, .045), (0, .062)], h, .006, (x, y - .018, .68), n=20)
@find('lantern')
def _():
    k = c('#3E3A44', .45, .35, 0, metal=.3); g = mat('lg', '#FFD98A', .25, emit='#FFC45E', glow=.85, coat=.6); L = [turn([(0, 0), (.25, 0), (.27, .03), (.25, .07), (.2, .09), (0, .09)], k, .015, n=60), turn([(0, .56), (.24, .56), (.26, .58), (.2, .66), (.09, .73), (.05, .76), (0, .77)], k, .02, n=60), turn([(0, .09), (.17, .09), (.185, .2), (.185, .45), (.17, .56), (0, .56)], g, .04, n=60)] + [tube('b', [(.215 * cos(a), .215 * sin(a), .07), (.215 * cos(a), .215 * sin(a), .58)], .016, k, 12, 1) for a in (pi / 4 + i * pi / 2 for i in range(4))] + [ringT(.212, .012, k, (0, 0, .32), n=50)]; L += [tube('h', [(-.2, 0, .62), (-.24, 0, .82), (0, 0, 1.0), (.24, 0, .82), (.2, 0, .62)], .015, k, 12, 8)]
    f = mat('fl2', '#FFE2A0', .5, emit='#FFEBB0', glow=.75); L += [turn([(0, 0), (.035, .03), (.045, .075), (.03, .13), (0, .2)], f, .02, (0, -.186, .24), n=24)]; L[-1].scale = (1, .25, 1); group(L, (0, 0, .05), (0, .0, 0), 1.0); snowbank(.46, .3, .08, col='#F4F8FD'); s = c('#FFFFFF', .95, 0, .5); [ball('sn', r, s, (x, -.06, z), (1.4, 1, .55), n=16) for x, z, r in ((-.09, .74, .07), (.07, .745, .075), (.17, .69, .045))]
@find('pinwheel')
def _():
    K = ['#E4573F', '#F7BE3E', '#3F9A95', '#7A4E94']; L = []; m = [c(k, .6, .15, .15) for k in K]; m2 = [c(k, .6, .15, .15) for k in ('#F28A72', '#FBD879', '#72BDB6', '#A57BC0')]
    for i in range(4):
        a = i * pi / 2; R = lambda x, y, z=0: (x * cos(a) - y * sin(a), z, x * sin(a) + y * cos(a)); V, F = [], []; n = 12
        for j in range(n + 1): t = j / n; p, q = (.44 * t, 0), (.44 * t * 1.0, .44 * t); V.append(R(*p, z=-.012)); f = .36; c_ = (lambda u: ((1 - u) * q[0] + u * .02, (1 - u) * q[1] + u * .02)); V.append(R(q[0] - .03 * t, q[1], z=-.012 - .02 * t)); w = c_(.38); V.append(R(w[0] - .16 * t, w[1] + .05 * t, z=-.075 * t - .012)); w = c_(.75); V.append(R(w[0] - .09 * t, w[1] + .04 * t, z=-.05 * t - .02))
        A = obj('w', V, [f_ for j in range(n) for f_ in ((j * 4, j * 4 + 1, j * 4 + 5, j * 4 + 4),)], m[i], True); B_ = obj('w2', V, [f_ for j in range(n) for k in (1, 2) for f_ in ((j * 4 + k, j * 4 + k + 1, j * 4 + k + 5, j * 4 + k + 4),)], m2[i], True); L += [A, B_]
    L.append(ball('p', .042, gold(), (0, -.075, 0), n=24)); group(L, (0, -.04, .6), (0, .3, 0), .82); tube('s', [(0, .02, .62), (0, .02, -.06)], .02, c('#FFF3DC', .5, .3), 14, 1); [stem([(x, y, -.05), (x + .01 * k, y, .05), (x + .05 * k, y - .02, .12)], [.013, .011, .004], '#6F9A45') for x, y, k in ((-.1, -.1, -1), (-.05, -.12, 1), (.08, -.1, 1), (.13, -.06, -1))]
@find('mandarin')
def _(): FOODS.mandarin()
@find('persimmon')
def _(): FOODS.persimmon()
@find('wheel')
def _():
    w = c('#FFF6E8', .4, .3); K = ['#E4573F', '#F7BE3E', '#3F9A95', '#7A4E94', '#6FB6D9', '#EE8A4A']; C = (0, 0, .62); R = .4; L = [ringT(R, .016, w, (0, s * .055, 0), (pi / 2, 0, 0), n=72) for s in (-1, 1)] + [ringT(.17, .01, w, (0, s * .055, 0), (pi / 2, 0, 0), n=40) for s in (-1, 1)]; g = mat('bulb', '#FFE9A0', .4, emit='#FFD56A', glow=1.6)
    for i in range(12):
        a = i * pi / 6; L += [tube('s', [(0, s * .055, 0), (R * cos(a), s * .055, R * sin(a))], .0075, w, 8, 1) for s in (-1, 1)] + [ball('b', .017, g, (R * cos(a + pi / 12), -.075, R * sin(a + pi / 12)), n=12)]
        x, z = R * cos(a), R * sin(a); k = c(K[i % 6], .35, .45); L += [turn([(0, -.115), (.036, -.115), (.055, -.09), (.055, -.055), (0, -.055)], k, .012, (x, 0, z), n=30), turn([(0, -.018), (.05, -.022), (.058, -.03), (.03, .012), (0, .018)], k, .008, (x, 0, z), n=30), tube('p', [(x, 0, z), (x, 0, z - .06)], .009, w, 8, 1), tube('ax', [(x, -.06, z), (x, .06, z)], .011, w, 8, 1)]
    L += [turn([(0, 0), (.06, 0), (.06, .15), (0, .15)], shine('#E4573F'), .02, (0, .075, 0), (pi / 2, 0, 0), n=40)]; L += smile((0, -.0, .0), .06, .1, .4, .2, '#FFF3DF', OR, .09, 3, 3, 1.35, .35); group(L, C, (0, 0, .1)); b = c('#3F7F8C', .5, .3); [tube('l', [(q * .3, s * .14, .06), (q * .02, s * .1, .62)], .022, b, 14, 1) for q in (-1, 1) for s in (-1, 1)]; [tube('l', [(-.17, s * .124, .32), (.17, s * .124, .32)], .014, b, 10, 1) for s in (-1, 1)]; grass(.46, .3, .09, (0, 0, -.02))
@find('tkemali')
def _():
    m = mat('tk', '#8FA53A', .18, coat=1, sss=.35); jar(m, c('#E9C27A', .75, .05), .235, .56, sign=lambda r: (decal(circ(.085), r, .27, c('#7D2B4A', .45, .3), dx=-.03), decal(circ(.075), r + .008, .235, c('#8FB04A', .45, .3), dx=.055), decal(turned(leafP(.12), .7), r + .004, .37, c('#4E8A4A', .5), dx=.02)))
    turn([(0, .6), (.24, .585), (.262, .5), (.257, .49), (.228, .57), (0, .58)], c('#D9553F', .75), .02); ringT(.243, .012, c('#FFF3DC', .8), (0, 0, .545), n=50); P = [(-.38, -.1, .1, '#7D2B4A'), (.36, -.12, .11, '#8FB04A'), (.24, -.3, .095, '#7D2B4A'), (-.24, -.29, .09, '#8FB04A')]
    for x, y, r, k in P: fruit('p', [(0, .02), (.05, 0), (.1, .06), (.105, .12), (.07, .19), (.015, .19), (0, .18)], shine(k), nu=80, at=(x, y, 0), scale=(r / .1,) * 3, wob=lambda a, t: 1 - .1 * math.exp(-((a - 4.2) / .2) ** 2)); stem([(x, y, r * 1.8), (x + .02, y, r * 2.4)], .008, '#6E4A30')
    leaf((-.37, -.1, .2), 2.6, .4, .13, .065, '#5E9A48'); leaf((.37, -.12, .22), .5, .5, .12, .06, '#5E9A48')
if __name__ == '__main__':
    OUT, PX, N, WHAT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; L = list(G) if WHAT == 'all' else WHAT.split(',')
    if len(sys.argv) > 5: k, n = map(int, sys.argv[5].split('/')); L = L[k - 1::n]
    for q in L:
        try: scene(); G[q](); shoot(f'{OUT}/{q}.png', PX, PX, N)
        except Exception as e: import traceback; print('FAILED', q, repr(e), traceback.format_exc()[-600:], flush=True)
