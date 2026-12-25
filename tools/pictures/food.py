# food.py <out folder> <pixels> <samples> <names,... or all> [k/n] : little pictures of what is at home
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from foodkit import *
G = {}
def food(f): G[f.__name__] = f; return f
W, CREAM, RED, OR = '#FFF9EF', '#FBF0DC', '#DA4A3F', '#F08A34'
wave = lambda x, b=.18, a=.028, k=13: b + a * sin(x * k)
# ---- milk and eggs
@food
def milk(): carton(lambda x, y, z: '#8CC4E8' if z < wave(x) or z > .6 and not z < .605 else W, lambda y: decal(heart(.24), y, .42, c(OR, .4, .3)), straw=True)
@food
def juice():
    carton(lambda x, y, z: '#F39B3B' if z < wave(x, .2) or z > .605 else '#FFF4DD', None, '#4E9A57'); decal(circ(.135), -.22, .42, c('#F6A23C', .4, .3)); decal(circ(.112), -.228, .42, c('#FFD58E', .5, .1))
    for i in range(8): a = i * pi / 4; decal(turned([(.03, 0), (.055, .022), (.09, .026), (.1, 0), (.09, -.026), (.055, -.022)], a), -.24, .42, c('#F59A2E', .4, .3), lift=.003)
    decal(turned(leafP(.13), .6), -.232, .575, c('#5FA052', .5), dx=.05)
@food
def kefir(): bottle([(0, 0), (.2, 0), (.215, .05), (.215, .52), (.19, .64), (.09, .76), (.085, .86), (0, .86)], c(W, .35, .3), c('#5FA863', .4, .3), .84, .1, .09, .06); band(.215, .215, .14, .47, c('#8ECB86', .5)); decal(drop(.24), .22, .3, c(W, .4, .3))
@food
def yogurt():
    turn([(0, 0), (.2, 0), (.205, .02), (.265, .49), (.285, .5), (.285, .525), (0, .525)], c(W, .4, .3), .02)
    b = surf('yo', lambda u, v: ((.206 + .058 * v) * cos(2 * pi * u), (.206 + .058 * v) * sin(2 * pi * u), .02 + .46 * v), painted('yo', .4, .3), 160, 70); paint(b, lambda x, y, z: '#F07F93' if z < .24 + .035 * sin(math.atan2(x, -y) * 5) else W)
    turn([(0, .52), (.3, .52), (.302, .53), (.297, .54), (0, .545)], c('#F4C6CB', .3, .4, metal=.25), .006); leafy('tab', .16, .14, c('#F4C6CB', .3, .4, metal=.25), (.16, -.24, .54), (0, -.5, -.95), -.8, 0); decal(heart(.17), .245, .37, c(RED, .4, .3))
@food
def sourcream(): turn([(0, 0), (.27, 0), (.28, .02), (.33, .33), (0, .33)], c(W, .4, .25), .02); turn([(0, .32), (.35, .32), (.355, .335), (.355, .385), (.33, .4), (.3, .4), (.285, .388), (0, .388)], c('#5C93CF', .4, .3), .012); band(.288, .318, .07, .26, c('#BFDCF3', .5)); decal(turned(drop(.17), 0), .308, .165, c(W, .4, .3))
@food
def curd():
    bowl(c('#6FA3C9', .3, .5), .4, .27); m = c('#FFF8E9', .7, 0, .3, bump=.4, bsize=26); rnd.seed(4); mound(70, .33, .24, .24, lambda x, y, z: ball('l', rnd.uniform(.045, .085), m, (x, y, z), (1, rnd.uniform(.8, 1.1), rnd.uniform(.75, 1)), (rnd.random(), rnd.random(), 0), 16)); leaf((.02, -.03, .5), .4, .5, .17, .085); leaf((.02, -.03, .5), 2.5, .4, .15, .08)
@food
def cheese():
    P = [(-.55, .14)] + [(.02 + .5 * cos(a), -.02 + .42 * sin(a)) for a in [(-.95 + 1.75 * i / 14) for i in range(15)]]; o = slab(P, .4, .035, shine('#F9C440')); K = [ball('h', r, c('#EFAE2C'), (x, y, z)) for x, y, z, r in ((-.2, -.09, .2, .062), (.04, -.24, .27, .085), (.17, -.33, .1, .06), (-.03, -.2, .09, .042), (.26, -.38, .29, .05), (-.33, -.0, .11, .035), (.05, .1, .41, .07), (.3, .0, .42, .055), (-.2, .1, .41, .04))]; cut(o, *K)
@food
def sulguni():
    m = c('#FFF6E0', .5, .15, .3); o = fruit('s', [(0, 0), (.3, 0), (.43, .04), (.46, .13), (.43, .23), (.32, .265), (0, .27)], m, nu=240, wob=lambda a, t: 1 + .012 * abs(sin(16 * a + 7 * t)) + .012 * abs(sin(16 * a - 7 * t))); cut(o, slab([(0, 0), (.55, -.62), (-.12, -.7)], .5, .001, m, (0, 0, -.1))); slab([(0, .27), (.2, -.1), (.1, -.16), (-.02, -.18), (-.12, -.16)], .22, .03, m, (.24, -.36, 0), (0, 0, .5))
@food
def butter():
    y = c('#FFE07E', .4, .25, .3); rbox('b', .5, .36, .26, .03, y, (-.12, 0, 0)); rbox('s', .045, .36, .26, .018, y, (-.475, -.02, .004), (0, .2, 0)); p = c('#F2F4F6', .35, .3, metal=.1); o = rbox('w', .42, .385, .283, .03, p, (.24, 0, -.006), n=50, shape=lambda x, y, z: (x + (.035 * sin(y * 40) + .03 * sin(z * 34) if x < -.1 else 0), y, z)); band_ = rbox('w2', .2, .39, .288, .03, c('#6AA6D8', .4, .2), (.29, 0, -.008))
@food
def eggs():
    k = c('#A8B7A6', .85, 0, .05, bump=.25, bsize=50); rbox('t', .98, .5, .17, .05, k); 
    for i in range(3):
        for j, y in enumerate((.12, -.13)): x = -.31 + .31 * i; turn([(0, .1), (.13, .1), (.15, .22), (.135, .22), (.1, .13), (0, .12)], k, .02, (x, y, 0)); fruit('e', [(0, 0), (.09, .015), (.135, .1), (.125, .2), (.075, .29), (0, .33)], c(('#F7E4CF', '#EFCBA6', '#FBEFE1')[(i + j) % 3], .45, .15, .3), at=(x, y, .13), nu=48)
# ---- meat and fish
@food
def sausages():
    m = shine('#DB7560', bump=.02); e = c('#A9483B')
    for y, z, r, d in ((-.12, .1, .0, 0), (.13, .1, .05, .03), (0, .285, -.06, -.02)): tube('s', [(-.5 + d, y, z), (-.46 + d, y, z), (-.2 + d, y, z - .015), (.2 + d, y, z - .015), (.46 + d, y, z), (.5 + d, y, z)], [.028, .088, .105, .105, .088, .028], m, 28, 8, (0, 0, .015)); [ball('k', .03, e, (q * .51 + d, y, z + .015), (1.1, .9, .9), n=16) for q in (-1, 1)]
def spots(r, seed, n, fat='#FBE3D6', base='#C6483F'):
    rnd.seed(seed); S = [(math.sqrt(rnd.random()) * r * .92, rnd.uniform(0, 2 * pi), rnd.uniform(.012, .028)) for _ in range(n)]; S = [(q * cos(a), q * sin(a), s) for q, a, s in S]
    def f(x, y, z=0): k = min((math.hypot(x - a, y - b) - s for a, b, s in S)); return mixc(fat, base, step(-.004, .006, k))
    return f
def slice_(r, h, seed, at, rot, n=34):
    o = surf('sl', lambda u, v: (r * min(1, v * 1.05) * cos(2 * pi * u), r * min(1, v * 1.05) * sin(2 * pi * u), h - .012 * step(.93, 1, v)), painted('sal', .4, .3), 150, 60); f = spots(r, seed, n); paint(o, f); t = turn([(0, 0), (r, 0), (r + .012, h * .3), (r + .012, h - .015), (r - .004, h), (r - .02, h - .004), (0, h - .02)], c('#8E2F2A', .5, .2), .01); return group([o, t], at, rot)
@food
def salami(): turn([(0, 0), (.1, 0), (.19, .06), (.205, .15), (.205, .74), (0, .74)], c('#8E2F2A', .55, .15, bump=.2, bsize=30), .06, (.46, .2, .235), (pi / 2, 0, -1.12)); slice_(.193, .02, 2, (-.205, -.125, .235), (pi / 2, 0, -1.12)); slice_(.18, .035, 5, (-.3, -.26, .22), (1.15, 0, -.35)); slice_(.18, .035, 9, (.12, -.32, .19), (.9, 0, .2))
@food
def chicken():
    m = painted('ck', .38, .45, .2, bump=.12, bsize=22); o = fruit('m', [(0, -.02), (.13, .0), (.235, .12), (.25, .26), (.19, .42), (.1, .57), (.062, .66), (0, .67)], m, wob=lambda a, t: 1 + .03 * sin(3 * a + 5 * t)); paint(o, lambda x, y, z: mixc('#C8722F', '#E9A659', .5 + .5 * sin(x * 9 + z * 11) * cos(y * 8))); b = c('#FFF3DF', .5, .1, .3); k = [turn([(0, .6), (.045, .6), (.036, .76), (.05, .82), (0, .84)], b, .02), ball('a', .058, b, (-.036, 0, .86)), ball('a', .058, b, (.036, 0, .85))]; group([o] + k, (-.3, -.02, .235), (0, 1.12, .12))
@food
def meat():
    P = spline([(-.42, -.02), (-.36, .22), (-.1, .33), (.16, .27), (.36, .3), (.47, .12), (.4, -.14), (.18, -.2), (.02, -.33), (-.24, -.3)], 8, True); f = slab(P, .15, .04, c('#FBE6D2', .5, .2, .3)); r = slab([(x * .87 + .005, y * .84) for x, y in P], .16, .035, shine('#CF4B45')); L = [f, r]; b = c('#FFF4E2', .6, 0, .2); L += [turn([(0, .1), (.075, .1), (.075, .18), (.05, .186), (.036, .17), (0, .17)], b, .012, (.3, .14, 0)), tube('m', [(-.3, .06, .16), (-.14, .13, .163), (.02, .06, .163), (.16, .1, .16)], [.004, .013, .012, .004], b, 10, 6), tube('m', [(-.26, -.12, .16), (-.1, -.06, .163), (.1, -.1, .16)], [.004, .012, .004], b, 10, 6), tube('m', [(-.02, .2, .16), (.1, .17, .163), (.18, .2, .16)], [.004, .009, .004], b, 10, 6)]; tilt(L, .98, (0, .02, .3)); 
    
@food
def fish():
    m = painted('fi', .25, .8, .1); o = surf('f', lambda u, v: (-.47 + .84 * v, .11 * sin(pi * v ** .72) ** .8 * cos(2 * pi * u), (.21 * sin(pi * v ** .72) ** .75 + .03 * v) * sin(2 * pi * u)), m, 80, 80); sc = lambda x, z: .5 + .5 * sin(x * 60) * sin(z * 60 + (int(x * 19) % 2) * pi); paint(o, lambda x, y, z: mixc(mixc('#F4F1EA', '#6F9BB4', step(-.06, .11, z)), '#FFFFFF', .22 * sc(x, z) * step(-.32, -.2, x))); f = c('#5C86A3', .4, .4)
    slab(spline([(0, .02), (.2, .23), (.17, .02), (.21, -.21), (0, -.03)], 6, True), .035, .012, f, (.33, .018, 0), (pi / 2, 0, 0)); slab(spline([(-.16, 0), (-.06, .13), (.16, .07), (.2, 0)], 6, True), .03, .01, f, (-.02, .015, .17), (pi / 2, 0, 0)); leafy('fin', .17, .09, f, (-.14, -.1, -.02), (0, .5, -.25), .2, .05); ball('e', .042, c('#FFFFFF', .2, .8), (-.355, -.062, .045), (1, .5, 1)); ball('e', .024, c('#26323A', .1, 1), (-.358, -.083, .046), (1, .5, 1)); tube('g', [(-.24, -.095, .12), (-.21, -.108, .02), (-.24, -.09, -.1)], [.004, .009, .004], f, 8, 6)
    group(all_(), (0, 0, .26), (0, -.1, .06))
@food
def shrimp():
    m = painted('sh', .35, .5, .3); P = [(.27, 0, .3), (.36, 0, .5), (.24, 0, .72), (-.02, 0, .8), (-.26, 0, .68), (-.36, 0, .42), (-.24, 0, .2), (-.02, 0, .1)]; o = tube('s', P, [.09, .135, .15, .15, .135, .11, .08, .04], m, 32, 14); paint(o, lambda x, y, z: '#FFD9C2' if sin(math.atan2(z - .42, x) * 9) > .72 else '#F58F6C'); f = c('#EE6F4F', .35, .5); [leafy('t', .24, .12, f, (-.05, 0, .1), (0, a, b), 0, .1) for a, b in ((-.3, .2), (.1, 0), (.35, -.25))]; ball('e', .03, c('#2A2320', .1, 1), (.3, -.085, .3))
    [tube('l', [(x, -.04, z), (x * .6, -.06, z - .1), (x * .5, -.05, z - .2)], [.018, .014, .006], f, 8, 5) for x, z in ((.16, .42), (.06, .56), (-.06, .6), (-.16, .54))]; [tube('w', [(.28, -.03, .26), (.42, -.08, .2), (.5, -.1, .36), (.52, -.12 + y, .6)], [.012, .009, .007, .003], f, 8, 6) for y in (0, .1)]
# ---- vegetables
def calyx(at, n, l, w, col='#5E9A48', el=-.15, off=0): [leaf(at, 2 * pi * i / n + off, el, l, w, col, .5) for i in range(n)]
@food
def tomato():
    m = shine('#E0442F'); fruit('t', [(0, .04), (.16, 0), (.33, .1), (.4, .28), (.35, .47), (.2, .57), (.06, .545), (0, .52)], m, 6, .045, (.1, .06, 0)); calyx((.1, .06, .55), 6, .2, .07); stem([(.1, .06, .53), (.1, .06, .6), (.13, .04, .66)], [.02, .016, .02]); fruit('t', [(0, .03), (.11, 0), (.22, .08), (.25, .2), (.22, .32), (.12, .39), (0, .36)], m, 5, .04, (-.29, -.2, 0)); calyx((-.29, -.2, .375), 5, .13, .05); stem([(-.29, -.2, .36), (-.29, -.2, .41), (-.27, -.22, .44)], [.013, .011, .013])
def cuke(at, rot, l=.5, r=.115, a='#3F7F3C', b='#8DBB5E'):
    m = painted('cu' + a, .35, .4, .1, bump=.12, bsize=34); o = surf('c', lambda u, v: (l * (2 * v - 1), (r * (1 - abs(2 * v - 1) ** 5) ** .5) * cos(2 * pi * u), (r * (1 - abs(2 * v - 1) ** 5) ** .5) * sin(2 * pi * u) + .05 * (1 - (2 * v - 1) ** 2)), m, 80, 90); paint(o, lambda x, y, z: mixc(a, b, step(.35, .95, sin(math.atan2(z - .02, y) * 9 + sin(x * 14) * .5)) * .75 * step(l * 1.02, l * .3, abs(x + .1)))); o.location = at; o.rotation_euler = rot; return o
@food
def cucumber():
    cuke((.03, .16, .12), (0, 0, .22)); cuke((-.04, -.12, .12), (0, 0, -.12)); 
    for x, y, r in ((.32, -.34, .3), (.44, -.27, -.2)): o = surf('s', lambda u, v: (.112 * v * cos(2 * pi * u), .112 * v * sin(2 * pi * u), .03), painted('cs', .4, .3, .3), 90, 24); paint(o, lambda x, y, z: '#F3F7D3' if math.hypot(x, y) < .05 and abs(sin(math.atan2(y, x) * 4)) > .8 else mixc('#DDEBB0', '#B9D68A', step(.05, .1, math.hypot(x, y)))); q = turn([(0, 0), (.116, 0), (.12, .015), (.113, .03), (0, .028)], c('#4C8A45', .4, .3), .006); group([o, q], (x, y, .11), (1.2, 0, r))
@food
def carrot():
    m = painted('ca', .45, .2, .2)
    for at, rz, k in (((.22, .1, .13), .12, 1), ((.18, -.16, .12), -.14, .92)):
        o = fruit('c', [(0, 0), (.09, .005), (.125, .05), (.115, .2), (.085, .46), (.045, .7), (.012, .82), (0, .83)], m, wob=lambda a, t: 1 - .05 * step(.8, 1, sin(t * 64)) * step(-.2, .5, sin(a * 2 + t * 30)), k=16); paint(o, lambda x, y, z: mixc('#F08A2E', '#D86F1C', .7 * step(.75, 1, sin(z * 77)))); group([o], at, (0, -pi / 2 + .03, rz), k)
        for i in range(9): a = -1 + i * .25; tube('g', [(at[0] - .02, at[1], at[2]), (at[0] + .16, at[1] + a * .03, at[2] + .06 + .05 * cos(a)), (at[0] + .3 + .05 * cos(a * 3), at[1] + a * .14, at[2] + .16 + .16 * cos(a))], [.016, .011, .005], c('#5E9A48', .5), 8, 5); [leaf((at[0] + .16 + .05 * j, at[1] + a * (.03 + .037 * j), at[2] + .07 + .035 * j + .04 * cos(a) * j), a * .8 + s, .5, .1, .045, '#6BAA50') for j in range(4) for s in (-.7, .7)]
def spud(at, s, seed, rot, cols=('#D9B27A', '#C99B60')):
    rnd.seed(seed); q = [rnd.uniform(0, 6) for _ in range(4)]; E = [(rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)) for _ in range(9)]; m = painted('sp', .6, .05, .15, bump=.12, bsize=30); o = surf('p', lambda u, v: tuple(k * (1 + .06 * sin(3 * 2 * pi * u + q[0]) * sin(pi * v) + .05 * sin(5 * v + q[1])) for k in (sin(pi * v) * cos(2 * pi * u) * s[0], sin(pi * v) * sin(2 * pi * u) * s[1], -cos(pi * v) * s[2])), m, 60, 40); 
    def f(x, y, z): p = Vector((x / s[0], y / s[1], z / s[2])).normalized(); d = min((p - Vector(e).normalized()).length for e in E); return mixc(mixc(cols[0], cols[1], .5 + .5 * sin(x * 13 + q[2]) * sin(z * 15 + q[3])), '#9A6E3E', .6 * step(.13, .06, d))
    paint(o, f); o.location = at; o.rotation_euler = rot; return o
@food
def potato(): spud((-.22, .05, .2), (.29, .21, .2), 1, (0, .1, .3)); spud((.24, .08, .19), (.27, .2, .19), 2, (0, -.15, -.5)); spud((.02, -.22, .165), (.26, .19, .165), 3, (0, .1, -.1)); spud((.03, .06, .47), (.25, .19, .16), 4, (.1, .2, .2))
@food
def onion():
    m = painted('on', .3, .5, .15); P = [(0, .03), (.1, 0), (.28, .07), (.38, .24), (.34, .42), (.2, .55), (.075, .64), (.04, .76), (.045, .84), (0, .85)]; o = fruit('o', P, m, nu=200); paint(o, lambda x, y, z: mixc(mixc('#E2A04C', '#C27A2C', .5 + .5 * sin(math.atan2(y, x) * 34 + z * 3)), '#F4D08C', step(.6, .8, z))); group([o], (.08, .05, 0)); o = fruit('o', [(a * .62, b * .62) for a, b in P], painted('on2', .3, .5, .15), nu=160); paint(o, lambda x, y, z: mixc('#A8436A', '#7E2A50', .5 + .5 * sin(math.atan2(y, x) * 26))); group([o], (-.31, -.18, 0), (.1, -.2, 0))
@food
def garlic():
    m = painted('ga', .5, .1, .3); P = [(0, .02), (.1, 0), (.25, .06), (.32, .2), (.26, .36), (.12, .48), (.05, .58), (.042, .74), (.05, .78), (0, .78)]; o = fruit('g', P, m, nu=200, wob=lambda a, t: 1 - .13 * (.5 - .5 * cos(8 * a)) ** 3 * sin(pi * min(1, t * 1.35)) ** .6); paint(o, lambda x, y, z: mixc('#FFF8EC', '#D9C3D6', .7 * step(.82, 1, sin(math.atan2(y, x) * 24 + 1)) * step(.05, .2, z))); group([o], (.1, .06, 0), (0, .06, 0)); [group([paint(fruit('k', [(0, 0), (.07, .02), (.1, .1), (.07, .22), (.015, .31), (0, .31)], painted('ga', .5, .1, .3), scale=(1, .75, 1)), lambda x, y, z: mixc('#FFF6E8', '#E3CBDD', step(.16, 0, z)))], at, r) for at, r in (((-.36, -.12, .08), (0, 1.15, .3)), ((-.17, -.32, .08), (0, 1.3, -.5)))]
@food
def pepper(): m = shine('#D93A2E'); fruit('p', [(0, .05), (.12, 0), (.24, .06), (.31, .24), (.35, .46), (.32, .62), (.2, .69), (.07, .64), (0, .62)], m, 4, .15, (0, 0, 0), (0, 0, .5), 160); turn([(0, .6), (.1, .615), (.07, .665), (.04, .7), (0, .7)], c('#5E9A48', .5, .2), .02); stem([(0, 0, .66), (0, 0, .76), (.05, -.02, .85), (.12, -.03, .87)], [.045, .034, .032, .036], '#5E9A48')
@food
def eggplant():
    m = shine('#4C2A63'); o = fruit('e', [(0, 0), (.13, .01), (.23, .1), (.25, .26), (.2, .46), (.13, .64), (.095, .76), (0, .78)], m); L = [o] + [leafy('k', .24, .13, c('#6C9A4B', .5), (0, 0, .79), (0, .95, 2 * pi * i / 5), .15, .2) for i in range(5)] + [stem([(0, 0, .76), (0, 0, .87), (.03, 0, .94)], [.035, .026, .034], '#6C9A4B')]; group(L, (-.36, .0, .25), (0, 1.36, .1))
@food
def cabbage():
    base = painted('cb', .5, .15, .3); o = ball('c', .4, base, (0, 0, .42), n=64); paint(o, lambda x, y, z: '#D7E8A8')
    for i in range(9):
        az = i * 2.4; el = .15 + .11 * (i % 3); 
        def f(u, v, az=az, el=el): a = (u - .5) * 2.0; b = -1.15 + 2.1 * v; e = max(abs(u - .5) * 2, v); r = .412 + .008 * (i % 3) + .07 * step(.8, 1, e) * (1 + .5 * sin(u * 26 + v * 20)); p = Vector((r * cos(b) * cos(a), r * cos(b) * sin(a), r * sin(b))); p.rotate(__import__('mathutils').Euler((0, -el, az))); return (p.x, p.y, p.z + .42)
        o = surf('l', f, base, 40, 40, closed=False); k = len(o.data.vertices); Q = [mixc('#B5D37C' if i % 2 else '#A4C86C', '#EAF3C8', max(step(.06, .0, abs(u - .5)), .8 * step(.86, 1, abs(sin((v * 7 + abs(u - .5) * 9)))) * step(.5, .3, abs(u - .5)))) for v in (j / 40 for j in range(41)) for u in (q / 40 for q in range(41))]; me = o.data; a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', [t for q in Q for t in (*q, 1)])
@food
def greens():
    rnd.seed(3); g = ['#4F9345', '#64A850', '#3F8240', '#77B65A']
    for i in range(34):
        a = rnd.uniform(0, 2 * pi); s = math.sqrt(rnd.random()); x, y = .3 * s * cos(a), .16 * s * sin(a); h = .55 + .3 * (1 - s * .6) * rnd.uniform(.8, 1.1); tube('s', [(x * .4, y * .4, .02), (x * .22, y * .3, .3), (x * .8, y * .8, h * .8), (x * 1.25, y * 1.2, h)], [.012, .012, .009, .006], c('#7DB05E', .5), 8, 4)
        for j in range(9): b = 2 * pi * j / 9 + rnd.random(); leaf((x * 1.25 * (.9 + .02 * j), y * 1.2, h - .025 * j), b, rnd.uniform(-.1, .9), rnd.uniform(.1, .16), rnd.uniform(.06, .09), rnd.choice(g), .5)
    turn([(.0, .27), (.1, .27), (.105, .285), (.105, .33), (.1, .345), (0, .345)], c('#E9604A', .5), .01, scale=(1, .8, 1))
@food
def beet():
    o = fruit('b', [(0, -.1), (.012, -.06), (.05, .0), (.22, .07), (.33, .24), (.3, .42), (.17, .53), (.06, .56), (0, .56)], painted('be', .45, .25, .15), nu=100); paint(o, lambda x, y, z: mixc('#8E2850', '#6A1A3E', .5 + .5 * sin(z * 50) * .6)); o.location = (0, 0, .07)
    for i, (a, l) in enumerate(((-.75, .42), (-.3, .5), (.15, .52), (.6, .45), (1.0, .36))): x = sin(a); tube('s', [(0, 0, .6), (x * .1, 0, .72), (x * .26, .02 * i, .84)], [.03, .022, .014], c('#C23B66', .4, .3), 12, 5); leaf((x * .22, .02 * i, .8), 0 if x > 0 else pi, 1.25 - abs(a) * .7, .34, .17, ('#5E9A48', '#4F8B41')[i % 2], .5, 1.2)
@food
def corn():
    L = [turn([(0, 0), (.13, .02), (.15, .2), (.12, .6), (.03, .82), (0, .83)], c('#F6C63C', .4, .2), .08)]; ms = [shine('#FBD34D'), shine('#F7C234')]
    for k in range(24):
        z = .05 + k * .032; r = .152 * (1 - max(0, (z - .3) / .56) ** 2.4) ** .5 if z > .3 else .13 + .022 * min(1, z / .2); n = 15
        for i in range(n): a = 2 * pi * i / n; L.append(ball('k', .031 * (.72 + .28 * r / .152), ms[(i * 7 + k * 3) % 5 == 0], (r * cos(a), r * sin(a), z), (.9, 1, .82), (0, 0, a), 12))
    for a, l, e in ((-1.2, .62, -1.02), (.9, .66, -.95), (2.6, .7, -1.05), (3.9, .62, -.92)): L.append(leafy('h', l, .32, c('#86B95A', .5), (.06 * cos(a), .06 * sin(a), -.05), (0, e, a), -.42, .3))
    L.append(turn([(0, -.14), (.05, -.14), (.06, -.05), (.12, .01), (0, .02)], c('#A9CB7E', .5), .03))
    group(L, (-.34, .02, .2), (0, 1.02, .12), .96)
@food
def mushroom():
    for at, k, r in (((.14, .08, 0), 1, (0, .05, 0)), ((-.27, -.1, 0), .72, (0, -.12, 0)), ((.3, -.26, 0), .5, (0, .2, 0))): group([turn([(0, 0), (.12, 0), (.125, .1), (.105, .34), (0, .36)], c('#FBF1E2', .6, 0, .3), .04), fruit('c', [(0, .34), (.2, .29), (.33, .32), (.37, .41), (.3, .58), (.15, .68), (0, .7)], c('#E3C5A0' if k > .6 else '#F3E4CF', .5, .15, .25, bump=.1, bsize=20))], at, r, k)
@food
def pumpkin(): fruit('p', [(0, .06), (.1, .01), (.3, .02), (.47, .16), (.5, .32), (.42, .5), (.22, .6), (.08, .56), (0, .54)], shine('#EE8A2C'), 10, .14, nu=240); stem([(0, 0, .54), (0, 0, .66), (.05, -.02, .76), (.1, -.02, .78)], [.06, .04, .038, .045], '#7C8B4A'); leaf((.0, -.05, .6), -.6, .1, .24, .16)
@food
def broccoli():
    m = c('#4E8F45', .6, .05, .15, bump=.5, bsize=60); s = c('#A9CB7E', .5, .1, .25); turn([(0, 0), (.12, 0), (.125, .06), (.1, .3), (.16, .42), (0, .44)], s, .05); rnd.seed(6)
    for x, y, z, r in ((0, .05, .7, .2), (-.25, -.02, .6, .19), (.25, 0, .6, .19), (-.1, -.17, .6, .17), (.14, -.18, .57, .17), (0, .2, .6, .18)):
        tube('b', [(0, 0, .3), (x * .6, y * .6, .45), (x, y, z - .05)], [.07, .06, .07], s, 16, 4)
        for i in range(46): p = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(.35, 1))).normalized() * r; ball('f', r * rnd.uniform(.24, .34), m, (x + p.x, y + p.y, z + p.z * .8), n=12)
@food
def chili():
    for col, at, r in (('#D8352B', (.05, .08, .12), (0, 0, .12)), ('#E1452F', (-.02, -.15, .1), (0, 0, -.16))): group([tube('c', [(-.5, 0, .1), (-.36, 0, .0), (-.1, 0, -.02), (.16, 0, .02), (.32, 0, .04), (.36, 0, .04)], [.006, .045, .08, .1, .085, .03], shine(col), 28, 10), turn([(0, 0), (.075, 0), (.06, .05), (.03, .08), (0, .085)], c('#5E9A48', .5), .02, (.31, 0, .04), (0, pi / 2, 0)), stem([(.37, 0, .04), (.46, 0, .06), (.54, 0, .13)], [.02, .016, .02], '#5E9A48')], at, r)
@food
def peas():
    pod = c('#7DB851', .4, .3, .25); p = shine('#9CCB62')
    for at, r in (((0, .12, .13), (0, -.05, .1)), ((0, -.16, .1), (0, .02, -.08))): L = [surf('p', lambda u, v: (-.5 + v, (.13 * sin(pi * v) ** .6) * cos(-pi * 1.06 + pi * 1.12 * u) , (.13 * sin(pi * v) ** .6) * sin(-pi * 1.06 + pi * 1.12 * u)), pod, 40, 60, closed=False)] + [ball('k', .082 - .014 * abs(i - 2.5) / 2, p, (-.3 + .12 * i, -.01, .012), n=24) for i in range(6)] + [stem([(.48, 0, .0), (.54, 0, .04), (.58, 0, .1)], [.02, .014, .018], '#6BA046')]; L[0].modifiers.new('t', 'SOLIDIFY').thickness = .014; group(L, at, (.55, r[1], r[2]))
# ---- fruit
@food
def apple():
    o = fruit('a', [(0, .07), (.08, .03), (.2, .02), (.34, .14), (.4, .34), (.36, .52), (.22, .63), (.1, .6), (.03, .53), (0, .52)], painted('ap', .28, .6, .15), 5, .03, nu=160); paint(o, lambda x, y, z: mixc('#D93B33', '#F3B34C', .75 * step(.5, .64, z) + .4 * step(.7, 1, sin(math.atan2(y, x) * 23 + sin(z * 9))) * step(.2, .5, z))); stem([(0, 0, .52), (.01, 0, .66), (.05, 0, .76)], [.014, .013, .022], '#7A5A38'); leaf((.02, -.01, .64), -.2, .45, .26, .13)
@food
def banana():
    m = painted('ba', .45, .2, .2)
    for i, y in enumerate((.12, .0, -.12)): P = [(-.42 - .02 * i, y * 1.5, .6 - .05 * i), (-.36, y * 1.4, .32 - .02 * i), (-.12, y * 1.2, .14), (.18, y, .15), (.38, y * .5, .34), (.44, y * .2, .56), (.45, y * .08, .72)]; o = tube('b', P, [.028, .085, .105, .108, .09, .045, .034], m, 7, 12); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); x = o.modifiers.new('s', 'SUBSURF'); x.levels = x.render_levels = 2; paint(o, lambda x, y, z: mixc(mixc('#FBD24B', '#8FA83E', step(.6, .75, z) * step(.3, .4, x)), '#5B4326', max(step(.585 - .05 * i, .6 - .05 * i, z) * step(-.38, -.41, x), step(.735, .75, z))))
    ball('k', .055, c('#6B5230', .6), (.455, 0, .74), (1, 1.1, .8))
def halfcut(r, base, line, n, at, rot, skin, depth=.75):
    o = surf('h', lambda u, v: (r * v * cos(2 * pi * u), r * v * sin(2 * pi * u), 0), painted('hc' + base, .35, .5, .3), 220, 50); 
    def f(x, y, z): q = math.hypot(x, y) / r; a = math.atan2(y, x); return line if q > .86 or q < .07 or abs(sin(a * n / 2)) < .13 / max(q, .2) else mixc(base, line, .25 * step(.75, 1, sin(a * 60 + q * 30)))
    paint(o, f); k = surf('s', lambda u, v: (r * 1.012 * cos(v * pi / 2) * cos(2 * pi * u), r * 1.012 * cos(v * pi / 2) * sin(2 * pi * u), -r * depth * sin(v * pi / 2)), skin, 80, 24); return group([o, k], at, rot)
@food
def orange(): sk = c('#F0862A', .45, .35, .15, bump=.22, bsize=70); ball('o', .36, sk, (.1, .1, .345), (1, 1, .95), n=72); stem([(.1, .1, .67), (.1, .1, .71)], [.03, .02], '#6E8B45'); leaf((.1, .1, .69), -.4, .4, .26, .13); halfcut(.235, '#F79A33', '#FFE9C4', 10, (-.27, -.21, .24), (1.2, 0, -.25), sk)
@food
def mandarin():
    sk = c('#EE7B1F', .45, .35, .15, bump=.2, bsize=60)
    for x, y, k in ((.14, .1, 1), (-.24, -.08, .84)): fruit('m', [(0, .05), (.1, .01), (.26, .05), (.35, .2), (.31, .37), (.17, .46), (.05, .445), (0, .435)], sk, 9, .025, (x, y, 0), scale=(k, k, k)); stem([(x, y, .43 * k), (x, y, .48 * k)], [.024, .016]); leaf((x, y, .46 * k), -.3 if x > 0 else 2.7, .45, .3 * k, .14 * k, '#4C8B40'); leaf((x, y, .46 * k), 1.4, .5, .22 * k, .1 * k, '#5E9A48')
@food
def lemon(): sk = c('#F7D13A', .4, .4, .15, bump=.18, bsize=60); fruit('l', [(0, 0), (.035, .01), (.07, .07), (.2, .17), (.27, .34), (.21, .52), (.08, .62), (.05, .68), (0, .69)], sk, at=(-.24, .12, .27), rot=(0, 1.42, .2)); halfcut(.215, '#FBE26C', '#FFF8D8', 9, (-.2, -.23, .22), (1.2, 0, -.2), sk); leaf((.36, .2, .36), .3, .6, .22, .11)
@food
def grapes():
    m = shine('#6A3A78'); m2 = shine('#7F4A8E'); rnd.seed(2); L = []
    for k, (n, r, z) in enumerate(((1, 0, .1), (4, .09, .19), (7, .17, .3), (9, .235, .42), (10, .27, .55), (8, .22, .67), (4, .1, .73))):
        for i in range(n): a = 2 * pi * i / n + k * .5; ball('g', .088 * rnd.uniform(.94, 1.06), rnd.choice((m, m, m2)), (r * cos(a), r * sin(a) * .8, z), (1, 1, 1.06), n=28)
    stem([(0, 0, .7), (0, 0, .86), (.06, 0, .95), (.16, 0, .96)], [.018, .018, .018, .024], '#8B6B42'); leaf((.0, -.02, .82), 2.8, .2, .34, .28, '#6BA046', .4); leaf((.03, -.02, .84), -.5, .1, .24, .2, '#5E9A48', .4)
@food
def strawberry():
    P = [(0, 0), (.05, .01), (.2, .16), (.32, .38), (.355, .56), (.3, .7), (.16, .77), (0, .775)]; fruit('s', P, shine('#E0333A'), wob=lambda a, t: 1 + .015 * sin(3 * a)); Q = spline(P, 6); sd = c('#FBD77A', .4, .3)
    for k in range(9):
        z = .1 + k * .076; i = min(range(len(Q)), key=lambda j: abs(Q[j][1] - z)); r = Q[i][0]; n = max(4, int(r * 34)); sl = math.atan2(Q[min(i + 2, len(Q) - 1)][0] - Q[max(i - 2, 0)][0], Q[min(i + 2, len(Q) - 1)][1] - Q[max(i - 2, 0)][1])
        for j in range(n): a = 2 * pi * (j + .5 * (k % 2)) / n; ball('d', .016, sd, (r * cos(a), r * sin(a), z), (.5, .8, 1.35), (0, sl, a), 10)
    [leafy('k', .3, .12, c('#5E9A48', .5, .1, .25), (0, 0, .775), (0, -.12, 2 * pi * i / 8 + .2), .9, .2) for i in range(8)]; stem([(0, 0, .77), (0, 0, .87), (.04, 0, .95)], [.022, .018, .024], '#6BA046')
@food
def pear(): o = fruit('p', [(0, .05), (.1, .01), (.26, .06), (.345, .24), (.3, .44), (.19, .6), (.135, .74), (.1, .84), (.03, .87), (0, .865)], painted('pe', .4, .3, .2)); paint(o, lambda x, y, z: mixc(mixc('#C9CF55', '#E9C24A', step(-.2, .3, x)), '#D98442', .5 * step(.1, .35, x) * step(.6, .2, z))); stem([(0, 0, .85), (.01, 0, .95), (.06, 0, 1.02)], [.014, .013, .022], '#7A5A38'); leaf((.02, -.01, .93), -.2, .1, .22, .11)
@food
def peach(): o = fruit('p', [(0, .04), (.12, .0), (.3, .1), (.385, .3), (.34, .5), (.2, .62), (.06, .6), (0, .57)], painted('pc', .7, 0, .3, sheen=.6), nu=160, wob=lambda a, t: 1 - .09 * math.exp(-((a - 4.4) / .16) ** 2)); paint(o, lambda x, y, z: mixc('#F9B567', '#E2583F', step(-.25, .3, x + .5 * z - .15))); stem([(0, 0, .57), (.0, 0, .66)], [.022, .016], '#7A5A38'); leaf((0, 0, .61), -.3, .35, .34, .12); leaf((0, 0, .61), 2.6, .5, .24, .09)
@food
def watermelon():
    f = lambda r, n=40: [(r * cos(pi + pi * i / n), r * sin(pi + pi * i / n)) for i in range(n + 1)]; L = [slab(f(.52), .2, .02, c('#3F8A47', .4, .3)), slab(f(.485), .206, .015, c('#E9F2C9', .5)), slab(f(.45), .212, .015, shine('#E8473F'))]; s = c('#33231F', .3, .6)
    for x, y in ((-.28, -.08), (-.14, -.2), (0, -.09), (.13, -.23), (.27, -.1), (0, -.32), (-.07, -.0 - .03), (.17, -.08)): L.append(ball('s', .025, s, (x, y, .214), (.7, 1.15, .4), n=14))
    group(L, (0, .1, .53), (pi / 2 - .06, 0, 0))
@food
def melon(): o = fruit('m', [(0, 0), (.1, .01), (.28, .1), (.36, .32), (.3, .56), (.12, .68), (0, .69)], painted('me', .5, .2, .15, bump=.35, bsize=40), 9, .05, nu=200); paint(o, lambda x, y, z: mixc('#F0CB62', '#D9C27A', .5 + .5 * sin(math.atan2(y, x) * 9))); group([o], (-.33, .08, .36), (0, 1.42, .1)); stem([(.36, .11, .42), (.44, .11, .46), (.47, .11, .54)], [.025, .018, .024])
@food
def pomegranate():
    sk = painted('po', .4, .35, .15); o = fruit('p', [(0, .02), (.12, 0), (.31, .1), (.385, .3), (.34, .48), (.2, .59), (.08, .62), (.07, .68), (0, .67)], sk, 6, .03, (.1, .08, 0), nu=140); paint(o, lambda x, y, z: mixc('#C2303B', '#E0764F', .5 * step(.2, .6, z) * (.5 + .5 * sin(x * 13 + z * 7)))); [leafy('k', .15, .09, c('#C9473F', .4, .3), (.1 + .05 * cos(a), .08 + .05 * sin(a), .63), (0, -1.15, a), -.4, .2) for a in (2 * pi * i / 6 for i in range(6))]; rnd.seed(8); ar = mat('aril', '#C81F3A', .12, coat=1, sss=.5)
    for i in range(24): a = rnd.uniform(0, 2 * pi); q = math.sqrt(rnd.random()); ball('a', rnd.uniform(.044, .056), ar, (-.27 + .17 * q * cos(a), -.27 + .09 * q * sin(a), .05 + .08 * (1 - q) * rnd.random() * 1.6), (1, .85, 1.12), (rnd.random(), rnd.random(), 0), 16)
@food
def persimmon():
    for x, y, k in ((.12, .1, 1), (-.27, -.12, .8)): fruit('p', [(0, .05), (.12, .01), (.3, .06), (.38, .22), (.33, .38), (.18, .45), (.05, .43), (0, .42)], shine('#EC6F22'), 4, .035, (x, y, 0), (0, 0, .6), scale=(k, k, k)); [leafy('k', .2 * k, .17 * k, c('#8F9A56', .6), (x, y, .435 * k), (0, .0, pi / 2 * i + .4), .25, .25) for i in range(4)]; stem([(x, y, .43 * k), (x, y, .5 * k)], [.03 * k, .035 * k], '#7A6A42')
@food
def kiwi():
    sk = c('#8C6A3C', .85, 0, .05, bump=.4, bsize=90, sheen=.5); ball('k', .28, sk, (.17, .14, .27), (1.2, 1, .95), (0, 0, .3), 64); o = surf('h', lambda u, v: (.27 * v * cos(2 * pi * u), .25 * v * sin(2 * pi * u), 0), painted('ki', .3, .6, .3), 200, 60)
    def f(x, y, z): q = math.hypot(x / .27, y / .25); a = math.atan2(y, x); s = abs(sin(a * 11)) > .72 and .33 < q < .52 and sin(q * 70) > -.4; return '#2B231A' if s else mixc(mixc('#F2F3CF', '#8FBE45', step(.2, .36, q)), '#6FA235', step(.7, .95, q)) if q < .95 else '#8C6A3C'
    paint(o, f); k = surf('s', lambda u, v: (.272 * cos(v * pi / 2) * cos(2 * pi * u), .252 * cos(v * pi / 2) * sin(2 * pi * u), -.2 * sin(v * pi / 2)), sk, 60, 20); group([o, k], (-.2, -.2, .25), (1.22, 0, -.2))
@food
def avocado():
    Pf = lambda k: [(k * x, k * y) for x, y in spline([(0, .46), (.13, .4), (.18, .22), (.26, .04), (.27, -.13), (.18, -.29), (0, -.34), (-.18, -.29), (-.27, -.13), (-.26, .04), (-.18, .22), (-.13, .4)], 6, True)]; sk = c('#4B5E33', .55, .25, .05, bump=.4, bsize=40)
    def half(at, r, pit): L = [slab(Pf(1), .2, .06, sk), slab(Pf(.94), .208, .008, c('#A9C455', .4, .3, .3)), slab(Pf(.8), .213, .008, c('#F1EDA8', .4, .3, .3)), ball('p', .125, shine('#8A5730') if pit else c('#DDDB8A', .5), (0, -.1, .2), (1, 1, .75 if pit else .12))]; group(L, at, r)
    half((.2, .12, .37), (pi / 2 - .12, .1, .0), False); half((-.2, -.12, .345), (pi / 2 - .2, -.12, 0), True)
@food
def berries():
    rnd.seed(5); m = [shine('#46558F'), shine('#53649F'), shine('#3B4678')]; bowl(c('#F3E6D0', .4, .4), .36, .24)
    def one(x, y, z):
        if rnd.random() < .34:
            r = .062; q = shine('#D83A55'); [ball('r', .022, q, (x + p.x * r, y + p.y * r, z + p.z * r * 1.15), n=10) for p in (Vector((math.sqrt(1 - t * t) * cos(i * 2.4), math.sqrt(1 - t * t) * sin(i * 2.4), t)) for i, t in ((i, 1 - 2 * (i + .5) / 34) for i in range(34)))]; ball('r', .058, q, (x, y, z), n=12)
        else: ball('b', .066, rnd.choice(m), (x, y, z), (1, 1, .92), n=24); turn([(0, 0), (.02, .0), (.032, .014), (.024, .016), (0, .006)], c('#2F3A66', .6), .004, (x, y, z + .054), (rnd.uniform(-.5, .9), rnd.uniform(-.5, .5), 0), n=12)
    mound(36, .3, .24, .22, one); leaf((.02, -.08, .5), 2.6, .3, .16, .09); leaf((.02, -.08, .5), .4, .3, .15, .08)
@food
def cherry():
    m = shine('#B3202F'); 
    for x, y in ((-.22, -.04), (.2, .0)): fruit('c', [(0, .02), (.1, 0), (.21, .1), (.23, .23), (.17, .36), (.06, .38), (0, .35)], m, at=(x, y, 0), wob=lambda a, t: 1 - .04 * math.exp(-((a - 4.7) / .2) ** 2)); stem([(x, y, .34), (x * .8, y, .55), (x * .3, 0, .8), (.02, 0, .94)], [.012, .011, .011, .02], '#6E8B45')
    leaf((.02, 0, .92), -.2, -.1, .36, .17); leaf((.02, 0, .92), 2.9, .0, .26, .13, '#4F8B41')
@food
def plum():
    for x, y, k in ((.12, .1, 1), (-.26, -.12, .82)): o = fruit('p', [(0, .03), (.1, 0), (.25, .1), (.3, .28), (.25, .46), (.12, .56), (.03, .54), (0, .52)], painted('pl', .35, .4, .1), nu=140, wob=lambda a, t: 1 - .06 * math.exp(-((a - 4.6) / .14) ** 2), at=(x, y, 0), scale=(k, k, k)); paint(o, lambda x, y, z: mixc('#5B3278', '#8E78B4', .55 * step(-.05, .25, x) * step(.1, .4, z))); stem([(x, y, .52 * k), (x, y, .62 * k), (x + .03, y, .68 * k)], [.012, .011, .016], '#7A5A38'); leaf((x, y, .58 * k), -.2 if x > 0 else 2.8, .3, .24 * k, .11 * k)
@food
def pineapple():
    o = fruit('p', [(0, 0), (.15, .01), (.25, .1), (.275, .3), (.24, .5), (.14, .6), (0, .61)], painted('pi', .5, .2, .15), nu=260, k=22, wob=lambda a, t: 1 + .075 * (abs(sin(7 * a + 13 * t)) * abs(sin(7 * a - 13 * t))) ** .6); paint(o, lambda x, y, z: mixc('#B06F22', '#F3BD45', step(.235, .29, math.hypot(x, y) / max(.1, 1 - 2.2 * (z / .61 - .5) ** 2 * .9)))); rnd.seed(1)
    for k in range(4): [leafy('l', .42 - .05 * k + .04 * rnd.random(), .085, c(('#4F8B41', '#6BA046')[i % 2], .5, .15), (0, 0, .58 + .03 * k), (0, -.65 - .24 * k, 2 * pi * i / 7 + k * .45), .5, .3) for i in range(7)]
# ---- bread, dishes and sweets
SL = [(-.33, .0), (-.35, .2), (-.36, .38), (-.44, .48), (-.42, .63), (-.27, .72), (0, .74), (.27, .72), (.42, .63), (.44, .48), (.36, .38), (.35, .2), (.33, .0), (0, -.012)]
@food
def bread():
    P = spline(SL, 7, True); cr = c('#C5803C', .55, .1, .15); fa = c('#F8DFB4', .75, 0, .3, bump=.3, bsize=34)
    for y, x, a, k in ((.3, .1, 0, .94), (.12, .06, 0, .97), (-.1, -.03, -.07, 1)): f = [(p * .9, .36 + (q - .36) * .9) for p, q in P]; group([slab(P, .15, .035, cr), slab(f, .158, .012, fa)], (x, y, .012), (pi / 2 - .05, a, 0), k)
@food
def shoti():
    def f(u, v): t = 2 * v - 1; h = (1 - abs(t) ** 2.2) ** .75; a = 2 * pi * u; e = abs(t) ** 3; return (.56 * t, (.155 * h + .012) * cos(a), (.1 * h + .012) * sin(a) * (1.25 if sin(a) > 0 else .7) + .1 + .2 * e)
    m = painted('st', .55, .12, .2, bump=.15, bsize=20)
    for at, rz in (((.02, .14, 0), .16), ((-.02, -.14, 0), -.1)): o = surf('s', f, m, 60, 90); paint(o, lambda x, y, z: mixc(mixc('#F1C98B', '#C47A35', step(.12, .26, z) * (.62 + .38 * sin(x * 11 + y * 23))), '#8F4F1F', step(.42, .56, abs(x)) * .75)); s = ball('c', .06, c('#F8DFB4', .7), (0, -.02, .218), (2.4, .32, .3)); group([o, s], at, (0, 0, rz))
@food
def cake():
    P = [(-.52, .1), (.4, -.36), (.47, -.1), (.46, .16), (.38, .4)]; m = painted('ck2', .6, .05, .25); o = slab(P, .4, .012, m); bm = bmesh.new(); bm.from_mesh(o.data)
    for z in [i * .01 for i in range(1, 40)]: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1))
    bm.to_mesh(o.data); bm.free(); paint(o, lambda x, y, z: '#FFF7E8' if .115 < z < .165 or .255 < z < .305 else '#E9B568' if z < .4 else '#FFF7E8'); cr = c('#FFF7EA', .45, .2, .3); slab([(x * 1.03 - .003, y * 1.05) for x, y in P], .09, .035, cr, (0, 0, .37)); [ball('d', .06, cr, (x, y, .47), (1, 1, .8), n=20) for x, y in ((.4, -.22), (.42, -.06), (.42, .1), (.38, .25))]
    q = fruit('s', [(0, 0), (.03, .01), (.11, .08), (.13, .17), (.07, .22), (0, .22)], shine('#E0333A')); L = [q] + [leafy('k', .11, .05, c('#5E9A48', .5), (0, 0, .22), (0, 0, 2 * pi * i / 6), .8, .2) for i in range(6)]; group(L, (.12, .0, .45), (0, .12, 0))
@food
def khachapuri():
    N = 40; P = [(.52 * cos(a) * (1 + .08 * abs(cos(a)) ** 8), .27 * sin(a) * (1 - .32 * cos(a) ** 4)) for a in (2 * pi * i / N for i in range(N))]; m = painted('kh', .5, .25, .2); r = tube('r', [(x, y, .08) for x, y in P] + [(P[0][0], P[0][1], .08), (P[1][0], P[1][1], .08)], .092, m, 24, 3); paint(r, lambda x, y, z: mixc('#E7AE5E', '#B86B28', step(.06, .17, z) * (.65 + .35 * sin(x * 17 + y * 21)))); L = [r, slab([(x * .92, y * .9) for x, y in P], .1, .02, c('#FFF0C4', .4, .4, .3, bump=.3, bsize=16), (0, 0, .01)), ball('y', .11, shine('#F59A1E'), (-.02, .0, .115), (1, 1, .5)), ball('w', .19, c('#FFFDF6', .25, .6, .3), (-.02, 0, .1), (1.15, .8, .18)), rbox('b', .1, .1, .05, .014, c('#FFE07E', .4, .3), (.24, .03, .12), (0, 0, .4), 12)]; tilt(L, .88, (0, .0, .28)).scale = (.9, .9, .9)
@food
def khinkali():
    turn([(0, 0), (.3, 0), (.5, .045), (.53, .06), (.52, .07), (.3, .035), (0, .03)], c('#7FA7C6', .3, .5), .02); m = c('#FBEBD0', .45, .2, .35)
    for x, y, k in ((.17, .16, 1), (-.2, .1, .97), (.0, -.17, 1)): fruit('k', [(0, 0), (.16, .0), (.235, .07), (.22, .17), (.14, .26), (.06, .33), (.045, .4), (.062, .44), (.04, .47), (0, .46)], m, at=(x, y, .035), nu=220, scale=(k, k, k), wob=lambda a, t: 1 - .16 * (.5 - .5 * cos(17 * a + 3 * t)) * step(.18, .5, t) * step(1.02, .84, t))
@food
def pot():
    m = shine('#D9553F'); turn([(0, 0), (.36, 0), (.385, .05), (.385, .4), (.4, .42), (0, .42)], m, .04); turn([(0, .4), (.4, .4), (.41, .42), (.39, .45), (.25, .52), (.06, .55), (0, .55)], shine('#E2634B'), .03); turn([(0, .54), (.035, .55), (.03, .59), (.07, .62), (.06, .66), (0, .665)], c('#F4E3C8', .4, .4), .02); band(.387, .387, .3, .34, c('#F9EAD2', .4, .3)); [tube('h', [(s * .375, .0, .33), (s * .47, 0, .34), (s * .5, 0, .28), (s * .47, 0, .23), (s * .375, 0, .24)], .028, m, 16, 6) for s in (-1, 1)]
@food
def salad():
    bowl(c('#E9DCC3', .4, .3), .44, .3); rnd.seed(7)
    for i in range(46): a = i * 2.4; q = math.sqrt((i + .5) / 46); leaf((.3 * q * cos(a), .3 * q * sin(a), .28 + .16 * (1 - q)), a + rnd.uniform(-.7, .7), rnd.uniform(.2, 1.0), rnd.uniform(.17, .26), rnd.uniform(.12, .18), rnd.choice(('#7DB851', '#93C75F', '#5E9A48')), .5)
    [ball('t', .085, shine('#E0442F'), p, n=28) for p in ((-.16, -.22, .42), (.2, -.14, .45), (.02, .02, .55), (-.24, .08, .47))]; 
    for x, y, z, r in ((.03, -.27, .42, .5), (.28, .08, .48, -.4), (-.08, -.08, .52, .1)): turn([(0, 0), (.09, 0), (.093, .012), (.086, .025), (0, .024)], c('#4C8A45', .4, .3), .005, (x, y, z), (.8, r, 0)); turn([(0, 0), (.08, 0), (.08, .006), (0, .008)], c('#E3EFB8', .4, .3), .002, (x, y - .012, z + .018), (.8, r, 0))
@food
def box():
    g = clear('bx', '#E8F1F4', .1, .5, .12); rbox('i', .78, .46, .22, .05, c('#E9A25A', .6, .1, .2, bump=.4, bsize=14), (0, 0, .03)); rnd.seed(3); [ball('p', rnd.uniform(.035, .06), c(rnd.choice(('#E0442F', '#7DB851', '#FBD34D', '#F6E3C2')), .5, .2), (rnd.uniform(-.34, .34), rnd.uniform(-.2, .18), rnd.uniform(.2, .26)), n=14) for _ in range(46)]; rbox('b', .88, .56, .36, .07, g); rbox('l', .93, .6, .075, .034, c('#5FA79B', .4, .25), (0, 0, .34)); rbox('l2', .74, .42, .03, .014, c('#74BAAE', .4, .25), (0, 0, .4)); [rbox('t', .22, .03, .11, .014, c('#5FA79B', .4, .25), (x, -.3, .27)) for x in (-.2, .2)]
@food
def pizza():
    T = [(-.4, .32), (.4, .32), (.02, -.48), (-.02, -.48)]; L = [slab(T, .07, .025, c('#E9B568', .6)), slab([(x * .93, y * .95 + .0) for x, y in T], .095, .03, c('#FBCB52', .35, .4, .2, bump=.25, bsize=12)), tube('k', [(-.45, .31, .06), (-.3, .37, .08), (0, .4, .085), (.3, .37, .08), (.45, .31, .06)], [.05, .075, .08, .075, .05], c('#C9833E', .55, .1), 20, 8)]
    for x, y in ((-.18, .16), (.17, .13), (-.0, -.1), (.02, .26)): L += [turn([(0, 0), (.1, 0), (.105, .01), (.095, .022), (0, .018)], shine('#C8402F'), .006, (x, y, .09))]
    L += [leaf((.04, .06, .115), .5, .2, .13, .08), leaf((-.1, -.02, .11), 2.2, .2, .11, .07), ball('o', .035, c('#3A3A3A', .3, .6), (.1, .0, .1), (1, 1, .5), n=16), ball('o', .035, c('#3A3A3A', .3, .6), (-.05, .12, .1), (1, 1, .5), n=16)]; tilt(L, .95, (0, .0, .42))
def sack(col, grain, sign, seed=1, r=.022, sc=(1, 1, 1.7), n=420, wide=.255):
    m = c(col, .85, 0, .1, bump=.25, bsize=80); fruit('s', [(0, 0), (.27, .0), (.34, .08), (.345, .3), (.3, .48), (.27, .56), (.3, .64), (.33, .66), (.3, .67), (.24, .6), (0, .58)], m, nu=200, wob=lambda a, t: 1 + .022 * sin(9 * a + 4 * t) * step(.2, .6, t) + .014 * sin(5 * a)); rnd.seed(seed); q = c(grain, .5, .15, .3); ball('m', .25, q, (0, 0, .58), (1, 1, .55)); 
    for i in range(n): a = rnd.uniform(0, 2 * pi); t = math.sqrt(rnd.random()); ball('g', r, q, (wide * t * cos(a), wide * t * sin(a), .58 + .142 * math.sqrt(1 - .93 * t * t)), sc, (rnd.uniform(0, 3), rnd.uniform(0, 3), 0), 8)
    sign(.345)
@food
def rice(): sack('#E8D3AE', '#FFFBF0', lambda r: [decal(circ(.14), r, .28, c('#6A9BC4', .6))] + [decal(turned(leafP(.13), a), r + .012, .28 + z, c('#FFFBF0', .5), dx=x) for x, z, a in ((-.05, -.01, 1.2), (.01, .035, 1.7), (.055, -.03, 1.0))])
@food
def grain(): sack('#DCC19A', '#A8683A', lambda r: [decal(circ(.14), r, .28, c('#FBEBCB', .6))] + [decal(turned(leafP(.12), a), r + .012, .28 + z, c('#A8683A', .5), dx=x) for x, z, a in ((-.045, .02, .9), (.045, .02, 2.24), (-.045, -.05, .9), (.045, -.05, 2.24), (0, .075, 1.57))], 2, .024, (1, 1, 1.1))
@food
def flour():
    m = painted('fl', .7, 0, .1); b = rbox('b', .52, .36, .7, .03, m, n=60, shape=lambda x, y, z: (x * (1 + .02 * sin(z * 14)), y * (1 + .03 * sin(z * 11 + 1)), z)); paint(b, lambda x, y, z: '#F3B24A' if z < .16 or z > .6 else '#FFF6E4'); rbox('t', .5, .1, .15, .02, c('#FFF6E4', .7), (0, 0, .69)); rbox('t', .51, .13, .06, .02, c('#F3B24A', .7), (0, 0, .82)); st = c('#C88A33', .5)
    tube('w', [(0, -.186, .24), (0, -.19, .5)], .009, st, 8, 3); [decal(turned(leafP(.13), a), -.184, z, st, dx=x) for z, x, a in ((.3, .045, .9), (.3, -.045, 2.24), (.38, .045, .9), (.38, -.045, 2.24), (.46, .045, .9), (.46, -.045, 2.24), (.53, 0, 1.57))]
@food
def pasta():
    rnd.seed(4); ms = [c('#F6D27A', .4, .25, .2), c('#EFC463', .4, .25, .2)]
    for i in range(120): a = i * 2.4; q = math.sqrt((i + .5) / 120); x, y = q * cos(a), q * sin(a); tube('s', [(x * .24, y * .2, .0), (x * .12, y * .1, .42), (x * .27, y * .22, .9 + rnd.uniform(-.03, .03))], .0125, ms[i % 2], 7, 4)
    turn([(0, .36), (.128, .36), (.135, .38), (.135, .46), (.128, .48), (0, .48)], c('#D9553F', .5, .2), .01, scale=(1, .86, 1)); [leafy('b', .2, .13, c('#D9553F', .5, .2), (0, -.115, .42), (0, a, 0), .0, .3) for a in (-.35, pi + .35)]; ball('k', .036, c('#C5442F', .5), (0, -.13, .42), n=16)
@food
def jam(): jar(shine('#B9253C'), c('#F3C9A5', .5, .2), .28, .46, sign=lambda r: decal(heart(.17), r, .215, c('#D8394C', .4, .3))); turn([(0, .485), (.29, .47), (.31, .4), (.305, .39), (.275, .47), (0, .48)], c('#D9553F', .7), .02); turn([(0, .49), (.27, .49), (.28, .5), (.28, .57), (.26, .595), (0, .6)], c('#D9553F', .7), .02)
@food
def honey():
    jar(shine('#E9A123'), c('#F6E4BE', .5, .2), .28, .46, sign=lambda r: decal([(.11 * cos(pi / 3 * i + pi / 6), .11 * sin(pi / 3 * i + pi / 6)) for i in range(6)], r, .215, c('#F2B233', .4, .3))); w = c('#C98F4E', .5, .15); L = [tube('d', [(0, 0, -.1), (0, 0, .55)], .02, w, 14, 3)] + [turn([(0, 0), (.05, .0), (.062, .012), (.05, .024), (0, .024)], w, .008, (0, 0, -.12 + i * .034)) for i in range(5)]; group(L, (.36, -.2, .13), (.1, -.38, 0))
@food
def pickles():
    def fill(): turn([(0, .02), (.25, .02), (.258, .4), (.22, .45), (0, .45)], clear('brine', '#D6DE9A', .35, .6, .2), .04); [cuke((.15 * cos(a), .13 * sin(a), .22), (0, pi / 2, a), .19, .068, '#5B7F33', '#A6BC5B') for a in (2 * pi * i / 7 for i in range(7))]
    jar(None, c('#5FA863', .4, .3), .28, .46, fill, label=None); 
@food
def ketchup(): bottle([(0, 0), (.17, 0), (.19, .04), (.19, .3), (.16, .42), (.17, .56), (.12, .68), (.07, .74), (0, .74)], shine('#D5352B'), c('#FFF6E8', .4, .3), .73, .085, .07, .05); turn([(0, .79), (.045, .79), (.022, .9), (0, .905)], c('#FFF6E8', .4, .3), .012); band(.19, .19, .08, .29, c('#FFF3DD', .5)); decal(circ(.075), .195, .185, c('#E0442F', .4, .4)); decal(turned(leafP(.09), .5), .2, .265, c('#5E9A48', .5), dx=.02)
@food
def mayo(): bottle([(0, 0), (.18, 0), (.2, .04), (.2, .46), (.17, .58), (.08, .66), (0, .66)], c('#FFF3CF', .35, .4), c('#4F86C6', .4, .3), .65, .1, .09, .05); turn([(0, .73), (.05, .73), (.025, .82), (0, .825)], c('#4F86C6', .4, .3), .012); band(.2, .2, .1, .42, c('#F6CF4F', .5)); decal(circ(.105, .085), .205, .26, c('#FFFDF4', .4, .3)); decal(circ(.045), .213, .26, c('#F6A93A', .4, .3))
@food
def oil(): bottle([(0, 0), (.16, 0), (.18, .03), (.18, .5), (.15, .64), (.062, .8), (.058, .9), (0, .9)], mat('oil', '#E8AE2B', .12, coat=1, sss=.3, trans=.35), c('#4E8F45', .4, .3), .88, .07, .1, .05); band(.18, .18, .14, .44, c('#FFF3DD', .5)); decal(turned(leafP(.17), .8), .185, .26, c('#6BA046', .5)); decal(drop(.12), .186, .345, c('#E8AE2B', .3, .6), dx=.045)
@food
def sauce(): bottle([(0, 0), (.16, 0), (.18, .03), (.18, .42), (.14, .54), (.06, .64), (.056, .8), (0, .8)], shine('#8E2A26'), c('#2F2A2A', .4, .3), .78, .07, .09, .05); band(.18, .18, .1, .38, c('#F3E1BD', .6)); decal(turned(circ(.09, .04), .7), .185, .24, c('#C8402F', .4, .3)); decal(turned(leafP(.07), 1.3), .19, .3, c('#5E9A48', .5), dx=.05)
@food
def water():
    b = fruit('w', [(0, .02), (.12, 0), (.175, .03), (.18, .1), (.165, .16), (.18, .22), (.18, .34), (.165, .4), (.18, .46), (.175, .58), (.12, .7), (.065, .78), (.06, .84), (0, .84)], clear('wa', '#8FCBEA', .38, .8, .06), 0); turn([(0, .03), (.15, .03), (.155, .56), (.1, .66), (0, .66)], clear('wb', '#6DB9E2', .35, .55, .1), .04); turn([(0, .82), (.075, .82), (.077, .9), (.068, .915), (0, .915)], c('#3F86C9', .4, .3), .01); band(.18, .18, .235, .43, c('#4F9BD6', .45, .2), .006); decal(drop(.14), .19, .33, c('#FFFFFF', .4, .3))
@food
def soda():
    turn([(0, 0), (.16, 0), (.18, .04), (.18, .36), (.15, .5), (.07, .66), (.055, .84), (0, .84)], mat('so', '#5DB44E', .1, coat=1, trans=.45, sss=.2), .05); turn([(0, .82), (.066, .82), (.072, .835), (.07, .875), (.05, .89), (0, .89)], c('#D9CDBB', .3, .3, metal=.7), .01); band(.18, .18, .1, .33, c('#FFF3DD', .5)); decal(turned(leafP(.19), .5), .185, .2, c('#4E9A44', .5)); decal(turned(leafP(.13), 2.5), .188, .245, c('#7DB851', .5), dx=-.02)
@food
def wine(): turn([(0, 0), (.15, 0), (.17, .04), (.17, .52), (.14, .64), (.06, .74), (.055, .98), (0, .98)], shine('#2F4030'), .05); turn([(0, .82), (.062, .82), (.064, .97), (.06, 1.0), (0, 1.0)], c('#8E2A3C', .4, .3), .01); band(.17, .17, .16, .46, c('#F7EBD3', .7)); P = [(x * .085, y * .085) for x, y in ((0, 0), (-.8, .5), (.8, .5), (-.4, -.75), (.4, -.75), (0, 1.0))]; [decal(circ(.032), .176, .31 + z * .75, c('#7A2D4C', .4, .4), dx=x * .75) for x, z in P]
@food
def beer(): turn([(0, 0), (.15, 0), (.17, .04), (.17, .42), (.14, .55), (.062, .7), (.055, .86), (0, .86)], mat('be2', '#8A4A17', .1, coat=1, trans=.3, sss=.1), .05); turn([(0, .84), (.066, .84), (.074, .85), (.07, .89), (.05, .905), (0, .905)], c('#E3B64A', .3, .3, metal=.7), .01); band(.17, .17, .12, .38, c('#FBEBC8', .5)); decal(circ(.09), .175, .25, c('#E3A33A', .4, .3)); decal(circ(.06), .183, .25, c('#FBEBC8', .5))
@food
def can():
    s = c('#D5D8DA', .25, .2, 0, metal=.9); fruit('c', [(0, 0), (.24, 0), (.26, .015), (.25, .03), (.25, .49), (.26, .505), (.24, .52), (.225, .5), (0, .5)], s, k=3); band(.251, .251, .05, .47, c('#E8674A', .4, .3)); band(.252, .252, .1, .42, c('#FFF1D6', .5), .006); decal(circ(.105), .262, .26, c('#7DB851', .4, .3)); [decal(circ(.03), .272, .26 + z, c('#A6D171', .4, .3), dx=x) for x, z in ((0, 0), (.045, .03), (-.045, .03), (0, -.05), (.0, .06))]; tube('r', [(0, -.02, .515), (.06, -.05, .53), (.05, -.13, .535), (0, -.155, .535), (-.05, -.13, .535), (-.06, -.05, .53), (0, -.02, .515)], .013, s, 10, 5)
@food
def chocolate():
    m = shine('#6B3E26'); L = [rbox('b', .6, .8, .07, .02, m, n=16)] + [rbox('s', .17, .17, .05, .022, m, (-.2 + .2 * i, -.29 + .195 * j, .055), n=10) for i in range(3) for j in range(4)]; L += [rbox('w', .66, .42, .145, .02, c('#C9403F', .5, .15), (0, -.22, -.016), n=30), rbox('f', .64, .08, .132, .02, c('#E8E3DA', .25, .4, metal=.6), (0, .015, -.008), n=30, shape=lambda x, y, z: (x, y + .02 * sin(x * 60), z)), rbox('l', .42, .2, .014, .006, c('#FBE8C8', .5), (0, -.23, .125), n=8)]; group(L, (.02, .05, .42), (1.05, .0, .16))
@food
def cookies():
    m = c('#D9A05B', .7, 0, .2, bump=.4, bsize=18); h = c('#5A3420', .4, .2); rnd.seed(9)
    def one(at, r, k=1): L = [fruit('c', [(0, 0), (.24, 0), (.29, .03), (.28, .075), (.2, .1), (0, .105)], m, wob=lambda a, t: 1 + .015 * sin(7 * a + k * 9))] + [ball('h', rnd.uniform(.028, .042), h, (q * cos(a), q * sin(a), .095), (1, 1, .55), n=14) for q, a in ((.07, .5), (.17, 1.6), (.19, 2.9), (.12, 3.9), (.2, 4.7), (.18, .2), (.06, 3.0))]; group(L, at, r)
    one((.12, .12, 0), (0, 0, 0)); one((.1, .1, .1), (0, .03, 1)); one((.13, .13, .2), (.02, -.03, 2)); one((-.18, -.22, .29), (1.15, 0, -.3), 2)
@food
def icecream():
    turn([(0, 0), (.17, 0), (.18, .02), (.3, .36), (.31, .37), (.29, .38), (0, .3)], c('#F4A6B0', .4, .3), .02); band(.215, .262, .13, .26, c('#FFF7EA', .5), .006)
    def scoop(x, y, z, r, col): fruit('s', [(0, -r), (r * .7, -r * .75), (r * 1.08, -r * .32), (r, 0), (r * .7, r * .72), (0, r)], c(col, .55, .1, .3, bump=.35, bsize=18), at=(x, y, z), wob=lambda a, t: 1 + .05 * sin(11 * a) * math.exp(-((t - .4) / .12) ** 2))
    scoop(-.11, -.03, .47, .185, '#FFF1D2'); scoop(.13, .05, .47, .18, '#8A5A3C'); scoop(.0, .0, .68, .175, '#F59DAE'); tube('w', [(.1, .06, .62), (.26, .1, 1.02)], .034, c('#E0A654', .6), 16, 3); ball('c', .055, shine('#C4202F'), (-.02, -.02, .885), n=24); stem([(-.02, -.02, .92), (0, -.02, 1.0)], [.008, .008], '#6E8B45')
@food
def icepop():
    for at, r, a, b in (((.17, .1, .05), .16, '#F59A3A', '#FBC04C'), ((-.17, -.08, .03), -.14, '#E5405A', '#F2788A')): P = outline(.34, .62, (.17, .17, .05, .05), 12); o = slab(P, .15, .06, painted('ip' + a, .2, .7, .5)); paint(o, lambda x, y, z: mixc(a, b, step(-.1, .25, y))); L = [o] + [rbox('g', .035, .34, .02, .009, c(b, .3, .5, .4), (x, .03, .14), n=10) for x in (-.065, .065)] + [slab(outline(.085, .3, .042, 8), .04, .015, c('#E7C590', .6), (0, -.4, .055))]; group(L, (at[0], at[1], .56), (pi / 2 - .08, r, 0))
@food
def candy():
    for (x, y, z), r, a, b in (((.16, .14, .16), .3, '#E5405A', '#FFF3E4'), ((-.2, .0, .16), -.25, '#4F9BD6', '#FFF3E4'), ((.08, -.24, .15), .1, '#F2A93A', '#FFF3E4')): o = ball('c', .16, painted('cn' + a, .25, .7, .2), (0, 0, 0), (1.15, 1, .95), n=72); paint(o, lambda x, y, z: a if sin(math.atan2(z, y) * 4 + x * 16) > 0 else b); L = [o] + [surf('w', lambda u, v, s=s: (s * (.17 + .17 * v), (.03 + .115 * v) * (1 + .16 * sin(2 * pi * u * 7)) * cos(2 * pi * u), (.03 + .115 * v) * (1 + .16 * sin(2 * pi * u * 7)) * sin(2 * pi * u)), c(a, .3, .5), 84, 12) for s in (-1, 1)]; group(L, (x, y, z), (0, 0, r), .95)
@food
def ice():
    t = c('#9CCDE8', .35, .4, .2); rbox('t', .96, .52, .16, .05, t); g = mat('icecube', '#DDF1FB', .08, coat=1, sss=.5, trans=.3); rnd.seed(2)
    for i in range(4):
        for j in range(2): rbox('c', .19, .19, .2, .045, g, (-.33 + .22 * i, -.12 + .24 * j, .1), (0, 0, rnd.uniform(-.06, .06)), 14)
    rbox('a', .17, .17, .17, .045, g, (-.06, -.02, .3), (.3, .25, .5), 14); rbox('a', .16, .16, .16, .045, g, (.2, .02, .3), (-.2, .15, -.3), 14)
@food
def frozen():
    m = painted('fr', .3, .5, .15); o = surf('b', lambda u, v: ((.4 - .03 * sin(pi * v)) * (lambda a: (abs(cos(a)) ** .5) * (1 if cos(a) > 0 else -1))(2 * pi * u), (.2 * sin(pi * v) ** .6 + .004) * sin(2 * pi * u), .82 * v), m, 120, 80); paint(o, lambda x, y, z: '#5FA8DA' if z < .1 or z > .7 else mixc('#CFE8F6', '#A9D6EF', step(.1, .6, z))); [rbox('s', .8, .02, .06, .008, c('#4A93C8', .4, .3), (0, 0, z), n=12) for z in (.0, .79)]
    rnd.seed(12); [ball('p', .048, shine('#7DB851'), (x, -.198 + .22 * x * x, z), (1, .7, 1), n=20) for x, z in ((-.2, .28), (-.1, .22), (.02, .27), (.13, .21), (.22, .29), (-.05, .35), (.1, .36), (-.16, .4))]; [rbox('c', .075, .07, .075, .016, shine('#F08A2E'), (x, -.2 + .22 * x * x, z), (.2, .3, .2), 8) for x, z in ((-.24, .19), (.05, .17), (.2, .38), (-.04, .43))]; decal([(.13 * cos(a) * (1 if i % 2 else .42), .13 * sin(a) * (1 if i % 2 else .42)) for i, a in ((i, pi / 6 * i) for i in range(12))], -.186, .57, c('#FFFFFF', .4, .3))
@food
def tea(): rbox('b', .5, .4, .6, .04, c('#5E8F63', .5, .15)); turn([(0, 0), (.0, 0), (.0, .0)], c('#5E8F63'), .01) if 0 else None; rbox('l', .54, .44, .13, .04, c('#E9C27A', .45, .25), (0, 0, .57)); decal(circ(.15), -.2, .3, c('#FFF3DD', .5)); decal(turned(leafP(.2), .7), -.21, .3, c('#5E9A48', .5)); tube('s', [(.18, -.2, .58), (.22, -.24, .5), (.3, -.27, .3)], .006, c('#FFF6E8', .6), 8, 5); rbox('t', .13, .015, .15, .006, c('#E8674A', .5), (.31, -.28, .16), (0, .15, 0), 6)
@food
def coffee():
    turn([(0, 0), (.25, 0), (.26, .02), (.26, .54), (0, .54)], c('#6B4530', .45, .3), .03); turn([(0, .53), (.275, .53), (.28, .55), (.28, .63), (.26, .65), (0, .65)], c('#E9C27A', .4, .3), .015); band(.26, .26, .12, .44, c('#FBEBCB', .5)); b = c('#7A4A2C', .4, .3); decal(turned(circ(.1, .068), .6), .265, .28, b, lift=.02); decal(turned([(x * .085, .012 * sin(x * 3) + s) for x, s in [(t / 10, .007) for t in range(-10, 11)] + [(t / 10, -.007) for t in range(10, -11, -1)]], .6), .288, .28, c('#FBEBCB', .5)); [group([ball('b', .062, shine('#5A3420'), (0, 0, 0), (1.35, .9, .7), n=24), tube('l', [(-.07, 0, .04), (0, .008, .047), (.07, 0, .04)], [.003, .008, .003], c('#2F1B10', .6), 8, 6)], p, r) for p, r in (((.33, -.24, .05), (.3, 0, .4)), ((.2, -.36, .05), (.3, .1, -.5)), ((-.32, -.26, .05), (.4, 0, .1)))]
@food
def nuts():
    sh = painted('nu', .55, .15, .15)
    for at, r, k in (((.16, .1, .24), (.2, .3, .4), 1), ((-.22, .02, .2), (.5, -.2, 1.2), .86)): o = surf('w', lambda u, v: tuple((.25 * (1 + .035 * sin(9 * 2 * pi * u + 4 * sin(7 * v)) * sin(pi * v) + .02 * sin(17 * v + 11 * u)) * (1 + .07 * math.exp(-((abs(((2 * pi * u) % pi) - pi / 2) - pi / 2) / .1) ** 2))) * q for q in (sin(pi * v) * cos(2 * pi * u), sin(pi * v) * sin(2 * pi * u), -1.12 * cos(pi * v))), sh, 140, 60); paint(o, lambda x, y, z: mixc('#C99A5E', '#9A6A38', .5 + .5 * sin(math.atan2(y, x) * 9 + 4 * sin(z * 14)))); group([o], at, r, k)
    for x, y, r in ((.0, -.27, .3), (.22, -.24, 1.2), (.38, -.12, 2)): group([fruit('h', [(0, 0), (.06, .01), (.1, .07), (.09, .14), (.03, .2), (0, .2)], shine('#A8622F')), turn([(0, -.004), (.066, .0), (.07, .02), (0, .03)], c('#D9B27A', .7), .008)], (x, y, .1), (1.2, 0, r), 1.05)
@food
def bag():
    m = c('#D6AE79', .8, 0, .08, bump=.12, bsize=50); o = rbox('b', .6, .38, .66, .02, m, n=44, shape=lambda x, y, z: (x * (1 + .03 * sin(z * 9 + y * 5)), y * (1 + .05 * sin(z * 12 + x * 6)), z)); 
    d = c('#B98E58', .9, 0); rbox('t', .57, .35, .02, .008, d, (0, 0, .652), n=8); [leaf((-.14 + .05 * i, .02, .62), .4 + i, 1.2, .3, .13, ('#5E9A48', '#7DB851')[i % 2], .2) for i in range(5)]; tube('g', [(.16, .05, .5), (.22, .05, .8), (.27, .05, 1.0)], [.075, .075, .05], c('#D9984F', .55, .1), 18, 6); ball('a', .12, shine('#D93B33'), (.02, -.06, .7), n=30); decal(heart(.2), -.19, .33, c('#E9604A', .6))
# ---- things for the house
@food
def paper():
    m = c('#FFFDF8', .9, 0, .2, bump=.2, bsize=70)
    for x, y, z in ((-.26, .05, 0), (.26, .05, 0), (0, .0, .42)): band(.245, .245, .0, .4, m, 0, (x, y, z)); L = turn([(.09, .002), (.225, 0), (.247, .02), (.247, .38), (.225, .4), (.09, .398)], m, .02, (x, y, z)); turn([(0, .399), (.085, .399), (.09, .404), (.075, .406), (.074, .395), (0, .39)], c('#C39A68', .8), .004, (x, y, z))
@food
def soap(): turn([(0, 0), (.21, 0), (.225, .03), (.225, .42), (.19, .5), (.08, .54), (0, .54)], c('#8CC7BE', .3, .5), .05); band(.225, .225, .1, .38, c('#FFF6E6', .5)); decal(circ(.075), .23, .22, c('#8CC7BE', .4, .3), dx=-.03); decal(circ(.045), .232, .3, c('#B9DFD8', .4, .3), dx=.06); decal(circ(.03), .232, .17, c('#B9DFD8', .4, .3), dx=.075); w = c('#FFF6E6', .4, .3); turn([(0, .53), (.085, .53), (.09, .55), (.085, .6), (.03, .62), (.028, .7), (0, .7)], w, .012); tube('n', [(.05, 0, .74), (0, 0, .745), (-.1, 0, .74), (-.19, 0, .71), (-.205, 0, .67)], [.045, .055, .042, .032, .026], w, 18, 6)
@food
def shampoo(): turn([(0, 0), (.2, 0), (.22, .04), (.235, .4), (.2, .62), (.12, .68), (0, .68)], c('#E98BA4', .3, .5), .06, scale=(1, .68, 1)); turn([(0, .67), (.135, .67), (.14, .69), (.135, .8), (0, .81)], c('#FFF6E6', .4, .3), .02, scale=(1, .72, 1)); m = c('#FFF6E6', .5); o = decal(circ(.13, .17), .5, .34, m, 0, .012); o.location = (0, .335, 0); q = decal(turned(leafP(.15), .9), .5, .33, c('#7DB851', .5), .012, .012); q.location = (0, .335, 0)
@food
def detergent():
    m = c('#6F7FC8', .3, .5); o = rbox('b', .62, .34, .66, .09, m, n=50, shape=lambda x, y, z: (x * (1 - .22 * step(.42, .66, z)) + .05 * step(.4, .66, z), y * (1 - .18 * step(.42, .66, z)), z)); h = ball('h', .1, m, (-.19, 0, .5), (.95, 4, 1.15), n=32); cut(o, h); turn([(0, .64), (.1, .64), (.1, .68), (.125, .69), (.125, .83), (.11, .845), (0, .85)], c('#F2933C', .4, .3), .015, (.12, 0, 0)); decal(circ(.17, .15), -.172, .22, c('#FFF6E6', .5)); [decal(circ(q), -.182, .22 + z, c('#8FA0E0' if q > .04 else '#B9C5F0', .3, .5), dx=x) for x, z, q in ((-.04, -.02, .06), (.055, .03, .042), (.03, -.065, .028), (-.035, .075, .028))]
@food
def toothpaste():
    m = painted('tp', .35, .4, .15); o = surf('t', lambda u, v: ((.14 + .05 * v) * cos(2 * pi * u), .13 * (1 - v) ** .7 * sin(2 * pi * u) + .004 * sin(2 * pi * u), .13 + .72 * v), m, 90, 60); paint(o, lambda x, y, z: '#E8604F' if .36 + .05 * sin(x * 12) > z > .3 + .05 * sin(x * 12) else '#62B3C4' if z < .3 + .05 * sin(x * 12) else W); L = [o, rbox('e', .39, .026, .07, .01, c('#FFF9EF', .4), (0, 0, .83), n=10), turn([(0, 0), (.1, 0), (.11, .02), (.12, .13), (0, .15)], c('#62B3C4', .4, .3), .015)]; group(L, (-.14, .06, .02), (0, -.12, 0)); b = c('#F2933C', .35, .4); L = [tube('b', [(0, 0, 0), (0, 0, .3), (0, 0, .6), (0, 0, .92)], [.035, .042, .026, .04], b, 18, 6), rbox('r', .07, .12, .24, .02, c('#FFFDF6', .7, bump=.8, bsize=90), (0, -.05, .7), n=16), rbox('r', .072, .1, .07, .015, c('#8CC7E8', .7, bump=.8, bsize=90), (0, -.065, .785), n=10)]; group(L, (.27, -.08, .03), (0, .2, .5))
@food
def medicine():
    turn([(0, 0), (.21, 0), (.225, .02), (.225, .5), (.17, .56), (0, .56)], c('#F0913C', .25, .6), .04, (-.08, .06, 0)); w = c('#FFFDF6', .4, .3); fruit('c', [(0, .55), (.2, .55), (.215, .57), (.215, .7), (.2, .72), (0, .72)], w, 28, .03, (-.08, .06, 0), k=3); band(.225, .225, .1, .45, c('#FFF6E6', .5), at=(-.08, .06, 0)); P = [(a * .11, b * .11) for a, b in ((-.33, -1), (.33, -1), (.33, -.33), (1, -.33), (1, .33), (.33, .33), (.33, 1), (-.33, 1), (-.33, .33), (-1, .33), (-1, -.33), (-.33, -.33))]; decal(P, .235, .275, c('#DD5148', .4, .3), at=(-.08, .06, 0))
    for (x, y), a, k in (((.29, -.18), .4, 0), ((.1, -.33), -.3, 0)): group([tube('p', [(-.1, 0, 0), (-.085, 0, 0), (0, 0, 0)], [.02, .055, .06], c('#DD5148', .25, .6), 20, 8), tube('p', [(0, 0, 0), (.085, 0, 0), (.1, 0, 0)], [.06, .055, .02], w, 20, 8)], (x, y, .06), (0, 0, a))
    turn([(0, 0), (.08, 0), (.085, .02), (.08, .045), (0, .05)], w, .015, (.36, .02, 0))
@food
def bulb():
    fruit('b', [(0, 1.0), (.14, .97), (.28, .84), (.315, .68), (.26, .5), (.17, .36), (.14, .28), (0, .28)][::-1], mat('bulbg', '#FFE28A', .15, coat=1, sss=.5, emit='#FFD66A', glow=.35)); fruit('s', [(0, .06), (.08, .06), (.13, .1), (.142, .28), (0, .29)], c('#B9BEC2', .3, .3, 0, metal=.8), nu=80, k=14, wob=lambda a, t: 1 + .05 * sin(t * 46 + a) * step(.3, .5, t)); turn([(0, 0), (.05, .0), (.08, .06), (0, .07)], c('#4A4A4E', .5), .015)
@food
def battery():
    for x, y, k in ((-.17, .06, '#F2A93A'), (.17, -.04, '#F2A93A')): turn([(0, 0), (.15, 0), (.155, .02), (.155, .5), (0, .5)], c('#3E4650', .35, .4), .02, (x, y, 0)); turn([(0, .5), (.155, .5), (.155, .72), (.14, .74), (0, .74)], c(k, .3, .5), .02, (x, y, 0)); turn([(0, .73), (.055, .73), (.055, .79), (0, .8)], c('#D5D8DA', .25, .2, 0, metal=.9), .012, (x, y, 0)); decal([(a * .1, b * .1) for a, b in ((.25, 1.1), (-.75, -.1), (-.08, -.1), (-.25, -1.1), (.75, .15), (.08, .15))], .16, .27, c('#FFD45C', .4, .3), at=(x, y, 0))
@food
def trash():
    m = c('#59626E', .3, .5); r = turn([(0, 0), (.2, 0), (.215, .02), (.215, .74), (.2, .76), (0, .76)], m, .02); L = [r, turn([(0, .758), (.06, .758), (.065, .764), (0, .766)], c('#C39A68', .8), .004), band(.215, .215, .2, .56, c('#F2A93A', .5, .2), .006), surf('f', lambda u, v: (.0 + .2 * u, -.216 - .012 * sin(u * 5), .02 + .72 * v), m, 30, 20, closed=False)]; L[-1].modifiers.new('t', 'SOLIDIFY').thickness = .012; group(L, (-.4, .06, .22), (0, pi / 2, .16))
@food
def napkins(): rbox('b', .84, .46, .36, .05, c('#A7C9A0', .5, .15)); decal(circ(.28, .1), -.23, .18, c('#FFF6E6', .5)); [decal(circ(.032), -.24, .18 + z, c('#E8604F' if k else '#F2A93A', .5), dx=x) for x, z, k in ((-.12, 0, 1), (0, 0, 0), (.12, 0, 1))]; rbox('s', .4, .1, .012, .005, c('#6F9A6A', .6), (0, 0, .357), n=8); o = surf('t', lambda u, v: ((.13 + .12 * v + .03 * sin(u * 25) * v) * cos(2 * pi * u), (.03 + .1 * v + .03 * sin(u * 19 + 1) * v) * sin(2 * pi * u), .34 + (.3 + .05 * sin(u * 25 + 1)) * v), c('#FFFDF8', .8, 0, .3), 120, 20); o.modifiers.new('t', 'SOLIDIFY').thickness = .012
@food
def sponge():
    y = c('#F8CF4E', .8, 0, .2, bump=.7, bsize=24); g = c('#6BA85E', .95, 0, .05, bump=.8, bsize=70); L = [rbox('a', .76, .5, .2, .045, y, (0, 0, .08)), rbox('b', .765, .505, .1, .03, g, (0, 0, 0))]; group(L, (0, .02, .02), (.0, 0, .3)); [ball('b', q, mat('bubble', '#EAF6FC', .05, coat=1, alpha=.55), p, n=28) for p, q in (((.3, -.28, .12), .1), ((.42, -.16, .07), .06), ((-.32, -.3, .08), .075), ((.12, -.1, .37), .07), ((-.02, -.05, .34), .045))]
@food
def flowers():
    rnd.seed(3)
    for i, (x, z, k) in enumerate(((0, .86, 0), (-.2, .78, 1), (.2, .79, 2), (-.1, .66, 2), (.11, .67, 1), (-.3, .62, 0), (.31, .63, 0))):
        col = ('#E8604F', '#F7B93E', '#F08FA8')[k]; tube('s', [(x * .15, .02, .1), (x * .4, .0, .4), (x, -.04, z - .06)], .016, c('#6BA046', .5), 10, 5); L = [leafy('p', .19, .15, c(col, .5, .15, .3), (0, 0, 0), (0, -1.18, 2 * pi * j / 6 + .3 * i), -.55, .35) for j in range(6)] + [ball('c', .07, c(col, .5, .15, .3), (0, 0, .07), (1, 1, 1.2), n=20)]; group(L, (x, -.05, z - .07), (.12, x * .9, 0))
    [leaf((x * .3, -.02, .42), 0 if x > 0 else pi, .9, .36, .12, '#6BA046', .3, .9) for x in (-.6, -.3, .3, .6)]; w = c('#FBE3C6', .75, 0, .15); o = surf('w', lambda u, v: ((.07 + .27 * v ** 1.3) * cos(2 * pi * u), (.07 + .16 * v ** 1.3) * sin(2 * pi * u) - .01, .02 + (.47 + .05 * sin(u * 31)) * v), w, 90, 24); o.modifiers.new('t', 'SOLIDIFY').thickness = .012; turn([(0, .13), (.115, .13), (.12, .15), (.12, .19), (.115, .21), (0, .21)], c('#E8604F', .4, .3), .012, scale=(1, .75, 1)); [leafy('b', .16, .11, c('#E8604F', .4, .3), (0, -.155, .17), (0, a, 0), 0, .3) for a in (-.35, pi + .35)]; ball('k', .032, c('#C5442F', .4, .3), (0, -.17, .17), n=16)
@food
def petfood():
    s = c('#D5D8DA', .25, .2, 0, metal=.9); fruit('c', [(0, 0), (.3, 0), (.32, .015), (.31, .03), (.31, .27), (.32, .285), (.3, .3), (.285, .285), (0, .285)], s, k=3, at=(0, .12, 0)); band(.311, .311, .035, .262, c('#F2933C', .4, .3), at=(0, .12, 0)); f = c('#FFF6E6', .5); [decal(q, .318, .15 + z, f, dx=x, at=(0, .12, 0)) for q, x, z in ((circ(.055, .046), 0, -.03), (circ(.021, .026), -.058, .025), (circ(.021, .026), .058, .025), (circ(.021, .026), -.02, .05), (circ(.021, .026), .02, .05))]
    group([turn([(0, 0), (.28, 0), (.3, .02), (.25, .17), (.235, .175), (.21, .13), (0, .12)], shine('#6FA3C9'), .02)] + [ball('k', .042, c('#9A5F36', .6, .1), (.18 * math.sqrt((i + .5) / 40) * cos(i * 2.4), .18 * math.sqrt((i + .5) / 40) * sin(i * 2.4), .17 + .05 * (1 - i / 40)), (1, 1, .7), n=12) for i in range(40)], (.17, -.3, 0), (0, 0, 0), .95)
@food
def gift(): rbox('b', .68, .5, .46, .03, c('#D9553F', .5, .2)); rbox('l', .74, .56, .14, .03, c('#E2634B', .5, .2), (0, 0, .44)); g = c('#FBE3A6', .4, .3); rbox('r', .12, .52, .47, .012, g, (0, 0, 0), n=16); rbox('r', .12, .58, .15, .012, g, (0, 0, .438), n=16); [tube('b', [(0, 0, .58), (s * .12, -.02, .7), (s * .27, -.02, .74), (s * .29, -.0, .64), (s * .14, 0, .585), (0, 0, .585)], [.025, .045, .05, .05, .04, .025], g, 16, 7) for s in (-1, 1)]; ball('k', .06, g, (0, -.01, .6), n=24)
# ---- what used to share one paper bag: the kitchen
def heap(m, at, r=.17, h=.09, n=0, grain=None): return [turn([(0, 0), (r, 0), (r * .8, h * .35), (r * .4, h * .85), (0, h)], m, .05, at)] + [ball('g', rnd.uniform(.008, .015), grain or m, (at[0] + rnd.gauss(0, r * .8), at[1] + rnd.gauss(0, r * .45), .008), n=8) for _ in range(n)]
@food
def sugar():
    bowl(c('#E8836B', .3, .5), .4, .27); m = mat('sugar', '#FFFFFF', .6, coat=.1, sss=.3, bump=.7, bsize=150)
    for x, y, z, a, b, k in ((-.17, .02, .2, .15, .1, .2), (.04, .1, .2, -.1, .1, .9), (.2, -.0, .19, .2, -.15, .4), (.0, -.14, .2, .3, .1, -.3), (-.07, .0, .36, .35, .2, .6), (.12, .02, .35, -.2, .3, .15), (.02, .04, .5, .3, -.25, .5)): rbox('q', .165, .165, .165, .02, m, (x, y, z), (a, b, k), 14)
    for x, y, k in ((.4, -.26, .5), (.24, -.42, -.25)): rbox('q', .15, .15, .15, .02, m, (x, y, 0), (0, 0, k), 14)
@food
def salt():
    rnd.seed(3); w = mat('salt', '#FFFFFF', .8, sss=.3, bump=.5, bsize=160); s = c('#CDD3D8', .25, .3, 0, metal=.9); L = [turn([(0, .03), (.21, .03), (.215, .06), (.19, .36), (0, .385)], w, .03), turn([(0, 0), (.24, 0), (.25, .03), (.2, .55), (0, .55)], clear('saltglass', '#DDEBF2', .14, .55, .06), .03), turn([(0, .52), (.21, .52), (.218, .54), (.218, .62), (.18, .72), (.09, .775), (0, .78)], s, .04), band(.222, .222, .555, .6, c('#5C93CF', .4, .3), .003)]
    group(L, (-.1, .06, 0)); heap(w, (.3, -.2, 0), .17, .1, 60); o = tube('sp', [(.12, -.36, .05), (.3, -.27, .1), (.5, -.16, .17), (.62, -.1, .24)], [.02, .018, .017, .026], c('#C8925A', .6, .1), 14, 6); ball('sb', .075, c('#C8925A', .6, .1), (.1, -.37, .045), (1.25, .9, .42), n=24); ball('sw', .06, w, (.1, -.375, .066), (1.2, .85, .5), n=20)
def chip(r, at, rot, k=1.1):
    o = surf('chip', lambda u, v: (r * v * cos(2 * pi * u), .8 * r * v * sin(2 * pi * u), k * ((r * v * cos(2 * pi * u)) ** 2 - .7 * (.8 * r * v * sin(2 * pi * u)) ** 2) / r + .006 * sin(r * v * cos(2 * pi * u) * 95)), painted('chip', .5, .2, .25), 120, 26); paint(o, lambda x, y, z: mixc('#FBD67C', '#E3A03A', step(.55, 1, math.hypot(x, y / .8) / r) * .8 + .12 * sin(x * 95))); o.modifiers.new('t', 'SOLIDIFY').thickness = .014; return group([o], at, rot)
@food
def chips():
    H = .86
    def f(u, v): a = 2 * pi * u; t = abs(2 * v - 1); d = .165 * (1 - min(1, t / .88) ** 2.6) ** .75 + .011; w = .33 - .035 * (1 - t ** 3); q, s = cos(a), sin(a); x = w * math.copysign(abs(q) ** .6, q); return (x, d * math.copysign(abs(s) ** .85, s) + (.007 * sin(x * 95) if t > .88 else .006 * sin(x * 16 + v * 9)), H * v)
    b = surf('bag', f, painted('cbag', .26, .55, .05), 200, 110); paint(b, lambda x, y, z: '#F7C443' if z > H * .93 or z < H * .07 else '#FFF3D6' if abs(z - .27 - .06 * sin(x * 8)) < .014 else '#F7C443' if z < .27 + .06 * sin(x * 8) else '#DD4438'); b.location = (-.06, .12, 0); decal(circ(.165), -.175, .5, c('#FFF1CF', .45, .2), at=(-.06, .12, 0)); chip(.12, (-.06, -.085, .5), (pi / 2 - .1, .5, 0), .7)
    chip(.185, (.4, -.2, .165), (1.12, .1, -.3), .42); chip(.165, (.13, -.34, .1), (.72, .05, .35), .42); chip(.155, (.45, -.4, .085), (.62, -.1, -.5), .42)
@food
def popcorn():
    rnd.seed(5); K = lambda z: .76 + .42 * z; b = rbox('b', .6, .46, .56, .02, painted('pcb', .5, .15, .05), (0, .04, 0), n=80, shape=lambda x, y, z: (x * K(z), y * K(z), z)); paint(b, lambda x, y, z: '#DD4438' if sin((x if y < -.1 else y) / K(z) * 31.5 + 1.57) > 0 else '#FFF8EC'); decal(circ(.125, .1), -.215, .29, c('#FFF1CF', .45, .2))
    def corn(x, y, z, k=1): [ball('p', k * rnd.uniform(.042, .062), c(('#FFF6DC', '#FFEDBE', '#FFFBF0')[i % 3], .6, .1, .35), (x + rnd.uniform(-.042, .042) * k, y + rnd.uniform(-.042, .042) * k, z + rnd.uniform(-.035, .04) * k), n=16) for i in range(6)]; ball('q', .02 * k, c('#D9953C', .5, .2), (x + rnd.uniform(-.04, .04), y - .055, z), n=10)
    corn(0, -.17, .29, .8); mound(46, .33, .56, .23, lambda x, y, z: corn(x, .04 + y * .74, z)); corn(.42, -.28, .055); corn(-.4, -.3, .05, .9); corn(.27, -.4, .045, .85)
@food
def fries():
    rnd.seed(9); H = lambda a: .44 + .11 * sin(a) + .05 * cos(2 * a); o = surf('cup', lambda u, v: ((.21 + .1 * v) * cos(2 * pi * u), (.12 + .055 * v) * sin(2 * pi * u), H(2 * pi * u) * v), c('#DD4438', .45, .2), 120, 30); o.modifiers.new('t', 'SOLIDIFY').thickness = .012; turn([(0, 0), (.21, 0), (.21, .01), (0, .012)], c('#C23A30', .5), .003, scale=(1, .57, 1)); decal(circ(.1), -.16, .22, c('#FBD67C', .4, .3)); decal(heart(.12), -.172, .225, c('#DD4438', .4, .3))
    for i in range(30): x = rnd.uniform(-.2, .2); y = rnd.uniform(-.06, .1); l = rnd.uniform(.38, .58) + y * .7; rbox('f', .052, .052, l, .012, c(('#F9CF62', '#F6C04C', '#FBDB82')[i % 3], .5, .15, .2, bump=.1, bsize=30), (x * .75, y, .22), (rnd.uniform(-.07, .05), x * 1.0 + rnd.uniform(-.12, .12), rnd.uniform(-.5, .5)), 10)
@food
def bacon():
    def strip(at, s, e):
        rnd.seed(s); q = [rnd.uniform(0, 6) for _ in range(4)]; W = lambda x: .02 * sin(x * 9 + q[0]) + .012 * sin(x * 21 + q[1])
        o = surf('b', lambda u, v: (-.5 + u, .235 * (v - .5) + W(-.5 + u), .034 * sin(u * 21 + q[2]) + .012 * sin(u * 9 + v * 5)), painted('bacon', .38, .4, .25), 170, 44, closed=False)
        def f(x, y, z): k = (y - W(x)) / .235 + .5 + .035 * sin(x * 13 + q[3]) + .02 * sin(x * 31); return mixc('#F9DFCB', '#C5453A' if k < .72 else '#A93A33', max(step(.1, .16, k) * step(.44, .37, k), step(.56, .61, k) * step(.94, .89, k)))
        paint(o, f); o.modifiers.new('t', 'SOLIDIFY').thickness = .022; return group([o], at, (1.05, e, .0))
    strip((.01, .16, .74), 1, .07); strip((-.02, -.02, .47), 2, -.05); strip((.02, -.2, .2), 4, .04)
@food
def tuna():
    s = c('#D5D8DA', .25, .2, 0, metal=.9); L = [fruit('c', [(0, 0), (.42, 0), (.445, .018), (.43, .036), (.43, .3), (.445, .318), (.42, .335), (.4, .315), (0, .315)], s, k=3), band(.431, .431, .045, .29, c('#3F7FB8', .4, .3)), band(.432, .432, .07, .265, c('#EAF4FA', .5), .006)]
    F = spline([(-.15, .0), (-.08, .062), (.04, .066), (.12, .02), (.2, .07), (.19, 0), (.2, -.07), (.12, -.02), (.04, -.066), (-.08, -.062)], 6, True); L += [decal(F, .442, .168, c('#3F7FB8', .4, .3)), decal(circ(.012), .455, .185, c('#FFFFFF', .4), dx=-.09), tube('r', [(0, -.08, .325), (.075, -.13, .345), (.07, -.25, .355), (0, -.29, .355), (-.07, -.25, .355), (-.075, -.13, .345), (0, -.08, .325)], .018, s, 12, 6), turn([(0, .31), (.045, .31), (.045, .33), (0, .335)], s, .008, (0, -.07, 0))]; group(L, (0, .02, .1), (.42, 0, 0))
@food
def mustard():
    y = shine('#F3BC2E'); turn([(0, 0), (.2, 0), (.22, .03), (.22, .46), (.18, .57), (.09, .62), (0, .62)], y, .04); turn([(0, .6), (.1, .6), (.105, .62), (.105, .68), (.05, .73), (.026, .89), (0, .895)], c('#D9553F', .4, .3), .014); band(.22, .22, .1, .42, c('#FFF6E0', .55)); p = c('#F3BC2E', .4, .3)
    [decal(turned([(q + .062, z) for q, z in leafP(.12)], a), .226, .27, p) for a in (.785, 2.356, 3.927, 5.498)]; decal(circ(.032), .24, .27, c('#C8842A', .4, .3)); tube('l', [(-.03, -.232, .2), (.0, -.235, .16), (.02, -.234, .125)], .008, c('#5E9A48', .5), 8, 4)
@food
def peanut():
    jar(c('#C68745', .5, .2, .2), c('#D9553F', .4, .3), .27, .5, sign=lambda r: [decal(turned([((.075 + .022 * cos(2 * t)) * cos(t) * 1.55, (.075 + .03 * cos(2 * t)) * sin(t) * .95) for t in (2 * pi * i / 50 for i in range(50))], .5), r, .24, c('#D9A45E', .5, .1))]); m = painted('pnut', .75, 0, .15, bump=.3, bsize=30)
    for x, y, z, r, k in ((.36, -.27, .095, .5, 1), (.18, -.4, .09, -.5, .92)): o = surf('n', lambda u, v: ((-.17 + .34 * v), (.088 - .024 * math.exp(-((v - .5) / .12) ** 2)) * math.sqrt(max(0, 1 - abs(2 * v - 1) ** 3.2)) * cos(2 * pi * u) * (1 + .05 * sin(10 * 2 * pi * u) + .04 * sin(v * 60)), (.088 - .024 * math.exp(-((v - .5) / .12) ** 2)) * math.sqrt(max(0, 1 - abs(2 * v - 1) ** 3.2)) * sin(2 * pi * u) * (1 + .05 * sin(10 * 2 * pi * u) + .04 * sin(v * 60))), m, 100, 70); paint(o, lambda x, y, z: mixc('#E3B778', '#BE8A4A', .5 + .5 * sin(math.atan2(z, y) * 10) * .8)); group([o], (x, y, z), (0, 0, r), k)
@food
def beans(): sack('#D8C49C', '#A33D33', lambda r: [decal(circ(.14), r, .28, c('#FBEBCB', .6)), decal(turned([(.098 * cos(t), .066 * sin(t) - (.036 * math.exp(-(2.6 * cos(t)) ** 2) if sin(t) > 0 else 0)) for t in (2 * pi * i / 60 for i in range(60))], .3), r + .012, .28, c('#A33D33', .4, .4))], 5, .046, (.78, .72, 1.4), 190, .215)
@food
def cereal():
    b = rbox('b', .56, .2, .8, .018, painted('cer', .5, .15, .05), (-.05, .12, 0), (0, 0, -.12), n=70); paint(b, lambda x, y, z: '#F6B73C' if z > .3 + .05 * sin(x * 7) else '#E8674A'); L = [decal(circ(.2), -.105, .42, c('#FFF4DD', .5)), decal([(-.15, .0), (.15, .0), (.13, -.06), (.07, -.11), (-.07, -.11), (-.13, -.06)], -.115, .41, c('#5C93CF', .4, .3))]; rnd.seed(4); L += [decal(circ(rnd.uniform(.026, .034)), -.12, .43 + .06 * (1 - (q / .12) ** 2) * rnd.random(), c(('#E9A23B', '#D98A2C')[i % 2], .5, .1), dx=q) for i, q in enumerate((-.11, -.07, -.03, .01, .05, .09, .115, -.05, .03))]; group(L, (-.05, .12, 0), (0, 0, -.12))
    for i, (x, y, z) in enumerate(((.3, -.24, .035), (.42, -.12, .035), (.2, -.36, .035), (.38, -.34, .035), (.3, -.2, .1))): turn([(.034, .012), (.052, -.03), (.082, -.02), (.09, .01), (.08, .036), (.052, .04), (.034, .012)], c(('#E9A23B', '#F2B95A')[i % 2], .6, .1, .2, bump=.3, bsize=60), .01, (x, y, z), (.5 * (i % 2), .3 * (i % 3 - 1), 0), n=36)
@food
def spice():
    m = painted('cinn', .7, .05, .1, bump=.25, bsize=40); rnd.seed(2)
    for y, z, d, r in ((.1, .1, .02, .04), (-.1, .1, -.03, -.03), (0, .27, .01, .02)):
        for s in (-1, 1): o = surf('c', lambda u, v, s=s: (-.44 + .88 * v + d, s * .045 + (.053 - .012 * u) * cos(2 * pi * u * 1.5 + 1.2 * s), (.075 - .016 * u) * sin(2 * pi * u * 1.5 + 1.2 * s)), m, 60, 40, closed=False); paint(o, lambda x, y, z: mixc('#B0673A', '#84451F', .5 + .5 * sin(x * 26 + y * 60) * sin(z * 70))); o.modifiers.new('t', 'SOLIDIFY').thickness = .013; group([o], (0, y + .05, z), (0, 0, r))
    for x in (-.03, .03): tube('s', [(x + .02 * cos(a), .05 + .235 * cos(a), .165 + .215 * sin(a)) for a in (2 * pi * i / 12 for i in range(13))], .012, c('#EBDCBE', .8), 8, 4)
    a_ = c('#8A4A26', .55, .15); L = [leafy('p', .17, .075, a_, (0, 0, 0), (0, -.25, 2 * pi * i / 8), -.1, .5) for i in range(8)] + [ball('b', .02, shine('#5A2A14'), (.1 * cos(2 * pi * i / 8), .1 * sin(2 * pi * i / 8), .035), (1.3, .8, .6), (0, 0, 2 * pi * i / 8), 12) for i in range(8)]; group(L, (.3, -.3, .13), (1.0, .1, .2), 1.05)
@food
def yeast():
    m = painted('sach', .4, .3, .05); rnd.seed(6)
    def f(u, v): a = 2 * pi * u; t = abs(2 * v - 1); d = .075 * (1 - min(1, t / .86) ** 3) + .01; q, s = cos(a), sin(a); x = .27 * math.copysign(abs(q) ** .45, q); return (x, d * math.copysign(abs(s) ** .8, s) + (.005 * sin(x * 110) if t > .86 else 0), .72 * v)
    b = surf('s', f, m, 180, 90); paint(b, lambda x, y, z: '#E9A23B' if z > .655 or z < .2 + .03 * sin(x * 9) else '#FFF6E2'); D = [b, decal([(.13 * cos(t), .085 * max(-.35, sin(t))) for t in (2 * pi * i / 48 for i in range(48))], -.088, .4, c('#D9954A', .5, .15)), *[tube('k', [(x - .02, -.1, .425), (x, -.105, .447), (x + .02, -.102, .462)], .007, c('#FBE3B8', .6), 8, 4) for x in (-.055, 0, .055)]]; group(D, (-.1, .08, .0), (-.08, .05, .1))
    heap(c('#CFA268', .8, 0, .1, bump=.9, bsize=60), (.3, -.2, 0), .2, .12, 90, c('#C2945A', .8))
@food
def croissant():
    m = painted('croi', .42, .3, .2, bump=.1, bsize=30); K = 7
    def f(u, v): t = 2 * v - 1; th = t * 1.42; q = (v * K) % 1; r = (.205 * max(0, 1 - abs(t) ** 2.1) ** .72 + .02) * (.9 + .17 * (1 - q) ** .7 * (abs(t) < .93)); a = 2 * pi * u; R = .36; return ((R + r * cos(a)) * sin(th), r * .92 * sin(a), (R + r * cos(a)) * cos(th))
    o = surf('c', f, m, 72, 280)
    def g(x, y, z): t = math.atan2(x, z) / 1.42; q = ((t + 1) / 2 * K) % 1; return mixc('#EBB161', '#A9602A', .62 * step(.55, .98, q) + .25 * step(.0, .5, q) * step(.3, .7, math.hypot(x, z) - .1) + .12 * sin(x * 40 + z * 33))
    paint(o, g); group([o], (0, 0, .3), (-.25, .3, 0), 1.12)
@food
def raisins():
    bowl(c('#F6E7CB', .35, .4), .43, .27); rnd.seed(8); A = [c(q, .5, .25, .15, bump=1.0, bsize=34) for q in ('#5B2E40', '#472234', '#6E3A34')]; O = c('#EE9A3C', .45, .3, .35, bump=.5, bsize=26)
    mound(74, .345, .25, .17, lambda x, y, z: ball('r', rnd.uniform(.05, .062), A[rnd.randrange(3)], (x, y, z), (1.15, .85, .72), (rnd.uniform(-.6, .6), rnd.uniform(-.6, .6), rnd.uniform(0, 3)), 18)); [ball('a', .1, O, p, (1.1, 1, .4), r, 28) for p, r in (((-.17, -.2, .36), (.75, .2, 0)), ((.16, -.14, .41), (.55, -.2, .4)), ((.0, .08, .47), (.4, .1, .2)))]; [ball('r', .055, A[0], p, (1.15, .85, .7), (0, 0, k), 18) for p, k in (((.44, -.26, .04), .4), ((.34, -.36, .04), 1.6))]
@food
def olives():
    bowl(c('#F6E7CB', .35, .4), .43, .27); rnd.seed(12); g = shine('#93A03A'); k = shine('#33242F'); r_ = c('#D9472F', .35, .5)
    def ol(x, y, z):
        a, b = rnd.uniform(-.5, .5), rnd.uniform(-.9, .9); dark = rnd.random() < .36; L = [ball('o', .088, k if dark else g, (0, 0, 0), (.92, 1.22, .92), n=26)] + ([] if dark else [ball('p', .032, r_, (0, -.101, 0), (1, .5, 1), n=14)]); group(L, (x, y, z), (a * .6, 0, b))
    mound(26, .3, .3, .17, ol); ol(.45, -.3, .08); [leaf(p, a, .5, .3, .07, '#6F8F4A', .2, .4) for p, a in (((-.12, -.1, .47), 2.5), ((-.08, -.08, .48), 1.5))]
@food
def tofu():
    w = c('#FFF9EA', .55, .1, .45, bump=.12, bsize=24); rbox('bd', 1.04, .56, .06, .025, c('#D2A46C', .6, .1, .1, bump=.15, bsize=14), (0, 0, 0)); rbox('b', .5, .36, .3, .025, w, (-.2, .05, .06), (0, 0, .1)); rbox('s', .09, .36, .3, .02, w, (.17, .02, .065), (0, .42, .06), n=20); [rbox('q', .14, .14, .14, .02, w, p, (0, 0, k), 14) for p, k in (((.38, -.13, .06), .3), ((.22, -.2, .06), -.3), ((.31, -.14, .2), .8))]
    for i, (x, y, z) in enumerate(((-.3, -.05, .37), (-.2, .02, .37), (-.12, -.06, .37), (-.24, -.1, .37), (.33, -.16, .345))): turn([(.018, 0), (.036, 0), (.036, .022), (.018, .022), (.018, 0)], c(('#7DB851', '#5E9A48')[i % 2], .5, .2, .2), .004, (x, y, z), (.2, .1, 0), n=28)
# ---- vegetables and fruit that had no picture of their own
@food
def radish():
    m = painted('rad', .32, .45, .2)
    for x, y, r, k in ((-.25, .06, -.22, .95), (.25, .05, .22, .95), (0, -.13, 0, 1.08)):
        o = fruit('r', [(0, -.2), (.008, -.15), (.022, -.09), (.07, -.02), (.175, .1), (.185, .22), (.12, .32), (.04, .345), (0, .345)], m, nu=90); paint(o, lambda x, y, z: mixc('#FFF6F2', '#D22F5C', step(-.03, .055, z + .012 * sin(math.atan2(y, x) * 6)))); L = [o]
        for i, (a, l) in enumerate(((-.5, .3), (-.1, .36), (.35, .31))): X = sin(a); L += [tube('s', [(0, 0, .33), (X * .08, 0, .42), (X * .17, 0, .5)], [.02, .016, .012], c('#A9CB6E', .5), 10, 4), leafy('l', l * .92, .25, c(('#5E9A48', '#6FAE52')[i % 2], .5, .1, .25), (X * .15, 0, .46), (0, -1.35 + abs(a) * .5, 0 if X > 0 else pi), .35, .16)]
        group(L, (x, y, .22), (0, r, 0), k)
@food
def cauliflower():
    rnd.seed(6); m = c('#FFF6E2', .7, 0, .35, bump=.6, bsize=60); turn([(0, 0), (.13, 0), (.16, .04), (.21, .2), (0, .3)], c('#DCE8B8', .5, .1, .25), .05); g = painted('cleaf', .5, .12, .25)
    def leaf_(a, h, w):
        def f(u, v): q = 2 * u - 1; n = math.sin(pi * min(1, .16 + .84 * v) ** .8) ** .55; b = a + q * w * n; R = .17 + .235 * sin(min(1, v * 1.15) * pi / 2) + .1 * v ** 5 - .03 * q * q * v + .012 * sin(q * 11) * v; return (R * cos(b), R * sin(b), .05 + h * v - .03 * q * q * v)
        o = surf('leaf', f, g, 40, 36, closed=False); o.modifiers.new('t', 'SOLIDIFY').thickness = .012
        def h_(x, y, z): d = abs((math.atan2(y, x) - a + pi) % (2 * pi) - pi) / w; return mixc('#E4EFC0' if d < .09 else mixc('#A6CC74', '#78A94C', min(1, d * 1.1)), '#DCE8B8', 1 - step(.05, .24, z))
        paint(o, h_)
    for i in range(6): leaf_(2 * pi * (i + .5) / 6 + pi / 2, .5, .62)
    for i in range(5): leaf_(2 * pi * i / 5 - pi / 2, .37 if i in (0, 1, 4) else .46, .6)
    for i in range(40):
        a = i * 2.39996; t = math.sqrt((i + .5) / 40); x, y, z = .335 * t * cos(a), .31 * t * sin(a), .42 + .36 * math.sqrt(max(0, 1 - .9 * t * t))
        for j in range(17): p = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(.4, 1))).normalized() * .088; ball('f', rnd.uniform(.028, .044), m, (x + p.x, y + p.y, z + p.z * .8), n=10)
        ball('k', .085, m, (x, y, z - .02), n=16)
@food
def ginger():
    m = painted('ging', .7, .05, .2, bump=.35, bsize=26); P = [(-.44, .02, .16), (-.3, 0, .2), (-.12, .0, .17), (.05, 0, .24), (.2, 0, .21), (.36, 0, .3), (.45, 0, .42)]; T = [tube('g', P, [.05, .125, .1, .145, .11, .125, .05], m, 40, 10), tube('g', [(-.24, 0, .24), (-.29, -.02, .4), (-.25, -.02, .54), (-.2, 0, .6)], [.085, .1, .085, .035], m, 34, 9), tube('g', [(.08, .02, .28), (.1, .03, .44), (.17, .02, .56), (.2, .02, .64)], [.09, .1, .085, .035], m, 34, 9), tube('g', [(.0, -.03, .16), (-.03, -.14, .1), (-.06, -.2, .08)], [.08, .085, .06], m, 34, 8)]
    [paint(o, lambda x, y, z: mixc('#DDB67E', '#B28850', .75 * step(.8, 1, sin((x * 1.0 + z * .75) * 62 + 1.4 * sin(y * 22))) + .12 * sin(x * 31 + z * 23))) for o in T]
    for x, y, r, k in ((.3, -.3, .35, 1), (.12, -.4, -.4, .85)): s = surf('s', lambda u, v: (.13 * v * (1 + .1 * sin(3 * 2 * pi * u + 1)) * cos(2 * pi * u), .1 * v * (1 + .1 * sin(3 * 2 * pi * u + 1)) * sin(2 * pi * u), .035), painted('gins', .5, .15, .35), 80, 24); paint(s, lambda x, y, z: mixc('#FBE7A2', '#E9C560', step(.55, .95, math.hypot(x, y * 1.3) / .13) + .15 * sin(math.hypot(x, y) * 160))); e = surf('e', lambda u, v: (.132 * (1 + .1 * sin(3 * 2 * pi * u + 1)) * cos(2 * pi * u), .102 * (1 + .1 * sin(3 * 2 * pi * u + 1)) * sin(2 * pi * u), .035 * v), c('#C99E63', .7), 80, 3); group([s, e], (x, y, .07), (.85, 0, r), k)
@food
def mango():
    o = fruit('m', [(0, -.02), (.1, -.01), (.22, .06), (.29, .2), (.29, .36), (.22, .51), (.1, .59), (0, .6)], painted('man', .36, .35, .25), nu=120, wob=lambda a, t: 1 + .07 * sin(a + 2.2 * t)); paint(o, lambda x, y, z: mixc(mixc('#F8B638', '#E4563C', step(-.02, .3, x * .8 + z - .28)), '#93B24C', .75 * step(.1, -.24, x + .25 * z))); L = [o, tube('s', [(0, 0, .58), (.01, 0, .64)], [.022, .018], '#7A5A38' and c('#7A5A38', .7), 10, 3)]; group(L, (-.13, .13, .12), (0, .42, 0), 1.08); leaf((.1, .13, .72), .15, .25, .3, .1, '#5E9A48', .3)
    y = c('#FCB530', .32, .4, .4); q = [surf('k', lambda u, v: (.27 * sin(v * pi / 2) * cos(2 * pi * u), .185 * sin(v * pi / 2) * sin(2 * pi * u), -.13 * cos(v * pi / 2)), c('#E98A3C', .4, .3, .2), 80, 20), turn([(0, -.03), (.262, -.02), (.262, .0), (0, .01)], y, .01, scale=(1, .685, 1))]
    for i in range(-2, 3):
        for j in range(-1, 2):
            X, Y = i * .098, j * .104
            if (X / .27) ** 2 + (Y / .185) ** 2 < .93: q.append(rbox('q', .083, .088, .13, .016, y, (X, Y, .0), (-Y * 2.2, X * 1.7, 0), 12))
    group(q, (.22, -.27, .2), (.8, 0, .16), 1.12)
@food
def coconut():
    h = painted('coc', .9, 0, .05, bump=1.0, bsize=36); o = ball('w', .31, h, (-.17, .16, .32), (1, 1, 1.04), n=80); paint(o, lambda x, y, z: mixc('#8A5A34', '#5F3A20', .5 + .5 * sin(math.atan2(z, x) * 26 + 7 * y))); w = c('#FFFEFA', .4, .3, .4)
    q = turn([(0, -.29), (.12, -.268), (.22, -.19), (.28, -.08), (.292, 0), (.268, .006), (.262, .0), (.252, -.08), (.2, -.17), (.11, -.235), (0, -.255)], h, .01, n=96); paint(q, lambda x, y, z: mixc('#8A5A34', '#5F3A20', .5 + .5 * sin(math.atan2(y, x) * 26 + 9 * z))); f = turn([(0, -.2), (.1, -.185), (.17, -.125), (.208, -.05), (.216, .004), (.268, .004), (.256, -.08), (.2, -.175), (.11, -.24), (0, -.26)], w, .012, n=96); group([q, f], (.2, -.17, .28), (.95, 0, .18), 1.03)
@food
def lime():
    m = c('#86B83C', .36, .4, .15, bump=.3, bsize=36); fruit('l', [(0, -.32), (.04, -.31), (.1, -.27), (.23, -.15), (.265, 0), (.23, .15), (.1, .27), (.045, .31), (0, .32)], m, at=(-.16, .12, .27), rot=(0, 1.25, .25)); halfcut(.225, '#CFE58B', '#F4FAD9', 10, (.19, -.2, .235), (1.05, 0, .28), m); leaf((-.42, .1, .38), 2.6, .7, .28, .13)
# ---- the household
@food
def diapers():
    W = c('#FFFFFF', .75, 0, .35, bump=.12, bsize=40); B = c('#8CC7E8', .6, .05, .1); arc = lambda s: [(s * (.47 - .3 * sin(t * pi / 2) ** 1.0), .46 - .37 * (1 - cos(t * pi / 2)) ** .8) for t in [i / 10 for i in range(11)]]
    P = [(-.47, .74), (.47, .74)] + arc(1) + arc(-1)[::-1]; L = [slab(P, .38, .11, W, res=8)]
    for s in (-1, 1): Q = arc(s); [L.append(tube('f', [(x + s * (.0 + d), y - .012, z + .012 * sin(i * 3.1 + z * 20)) for i, (x, y) in enumerate(Q)], [.022 + .007 * (i % 2) for i in range(len(Q))], W, 12, 3)) for d, z in ((0, .08), (0, .3))]
    L += [slab([(-.4, .63), (.4, .63), (.4, .7), (-.4, .7)], .02, .008, B, (0, 0, .372))] + [slab([(s * .43, .5), (s * .27, .505), (s * .25, .545), (s * .27, .585), (s * .43, .59)][::s], .02, .008, B, (0, 0, .374)) for s in (-1, 1)] + [slab([(x, y + .36) for x, y in heart(.2)], .022, .009, c('#F49BB0', .5, .1, .1), (0, 0, .372))]
    group(L, (0, .19, .05), (pi / 2 - .06, 0, 0), 1.14)
@food
def babyfood():
    sk = c('#FBD5B5', .5, .1, .2); d = c('#5A3A2A', .5); jar(c('#F2A046', .5, .2, .3), c('#7CC0B4', .4, .3), .29, .52, sign=lambda r: [decal(circ(.135, .125), r, .245, sk), *[decal(circ(.03), r, .245, sk, dx=x) for x in (-.14, .14)], *[decal(circ(.0145, .018), r + .012, .262, d, dx=x) for x in (-.05, .05)], *[decal(circ(.024, .016), r + .012, .222, c('#F49B8C', .5), dx=x) for x in (-.082, .082)]])
    tube('m', [(x, -math.sqrt(.316 ** 2 - x * x) - .008, .218 - .02 * cos(x / .04 * 1.57)) for x in (-.04, -.02, 0, .02, .04)], .0065, d, 8, 4); tube('h', [(.0, -.314, .368), (.022, -.322, .385), (.012, -.326, .4), (-.012, -.324, .392)], .008, d, 8, 5)
    s = c('#F2933C', .35, .4); group([tube('t', [(0, 0, 0), (.0, 0, .25), (.02, 0, .5)], [.026, .018, .02], s, 14, 5), ball('b', .085, s, (0, 0, -.06), (.8, .42, 1.15), n=30)], (.41, -.2, .17), (-.1, .16, -.2))
@food
def candles():
    w = [c(q, .5, .15, .45) for q in ('#FFF6E4', '#F6D9A6', '#F3B0A0')]; turn([(0, 0), (.44, 0), (.5, .03), (.52, .065), (.5, .07), (.44, .045), (0, .04)], c('#8CC7BE', .3, .5), .015); F = mat('flame', '#FF9A30', .5, emit='#FF9A30', glow=1.0); I = mat('flame2', '#FFE79A', .5, emit='#FFE79A', glow=1.0)
    for (x, y), h, r, m in (((-.24, .05), .42, .13, w[1]), ((.0, .1), .62, .135, w[0]), ((.24, -.03), .3, .14, w[2])):
        turn([(0, .04), (r, .04), (r, .04 + h), (r * .86, .055 + h), (r * .5, .035 + h), (0, .03 + h)], m, .025, (x, y, 0)); [ball('d', .024, m, (x + (r - .004) * sin(a), y - (r - .004) * cos(a), .04 + h - q), (1, .7, 2.6), n=16) for a, q in ((-.6, .06), (.35, .09), (.9, .05))]; tube('w', [(x, y, .02 + h), (x + .004, y, .11 + h)], .009, c('#4A3A30', .8), 8, 3); fruit('f', [(0, 0), (.035, .015), (.058, .06), (.045, .115), (.018, .17), (0, .2)], F, at=(x, y, .085 + h), nu=32); fruit('f', [(0, 0), (.02, .01), (.03, .04), (.018, .08), (0, .1)], I, at=(x, y - .035, .095 + h), nu=24)
@food
def matches():
    R = c('#D9553F', .55, .12); K = c('#FFF1CF', .55, .1); w = c('#E9C48C', .7, 0, .15); h = c('#C2382E', .5, .15); rnd.seed(3); L = [rbox('s', .56, .2, .56, .016, R, n=20), rbox('t', .52, .165, .24, .01, K, (0, 0, .5), n=16), rbox('i', .49, .13, .02, .004, c('#8A5A34', .9), (0, 0, .735), n=8), rbox('g', .012, .16, .5, .004, c('#6B4A3E', .95, bump=.6, bsize=90), (.282, 0, .03), n=6)]
    for i in range(9): x = -.21 + .0525 * i; q = rnd.uniform(.0, .06); y = -.04 + .04 * (i % 3); L += [rbox('m', .024, .024, .2 + q, .003, w, (x, y, .7), n=5), ball('h', .026, h, (x, y, .915 + q), (1, 1, 1.35), n=18)]
    L += [decal(circ(.17), -.1, .29, K), decal([(x * 1.0, z) for x, z in spline([(0, -.115), (-.07, -.08), (-.08, .0), (-.03, .05), (-.01, .125), (.05, .06), (.085, -.01), (.065, -.085)], 7, True)], -.11, .285, c('#F2933C', .4, .3)), decal(drop(.12), -.122, .245, c('#FBD35C', .4, .3))]; group(L, (0, .04, .02), (-.05, -.12, .12), .98)
@food
def razor():
    b = c('#4F9BB8', .35, .4); g = c('#EAF1F3', .4, .3); s = c('#DDE2E6', .2, .3, 0, metal=.95); L = [tube('h', [(0, 0, .02), (0, .0, .1), (0, -.012, .3), (0, .004, .5), (0, .03, .66)], [.045, .062, .05, .056, .036], b, 28, 8)] + [rbox('r', .075, .02, .022, .008, g, (0, -.058, .2 + .045 * i), n=8) for i in range(5)] + [rbox('k', .1, .07, .09, .025, g, (0, .02, .63), n=12)]
    H = [rbox('f', .5, .1, .2, .03, b, n=20), rbox('i', .44, .02, .16, .008, g, (0, -.048, .02), n=8)] + [rbox('b', .4, .022, .022, .004, s, (0, -.06, .042 + .038 * i), n=6) for i in range(3)] + [rbox('t', .42, .026, .026, .01, c('#9AD0C4', .5), (0, -.056, .158), n=8)]; L.append(group(H, (0, -.01, .7), (-.12, 0, 0))); group(L, (-.22, .02, .06), (0, .5, 0), .98)
    f = c('#FFFFFF', .6, .1, .35); [ball('f', r, f, p, (1, 1, .82), n=28) for p, r in (((.3, -.16, .08), .13), ((.42, -.1, .07), .1), ((.2, -.2, .06), .09), ((.32, -.14, .17), .09), ((.35, -.17, .24), .05))]
@food
def foil():
    m = mat('foil', '#DDE3E8', .24, metal=1, bump=.3, bsize=14); b = c('#C39A68', .85); L = [turn([(.075, 0), (.17, 0), (.18, .012), (.18, .86), (.17, .872), (.075, .872)], m, .008), turn([(.06, -.012), (.082, -.012), (.082, .884), (.06, .884)], b, .003)]
    roll = group(L, (-.43, 0, .18), (0, pi / 2, 0))
    def f(u, v): q = v * .56; x = -.43 + .86 * u; y = -.1 - q; z = .33 * max(0, 1 - q / .5) ** 1.35 + .012 + .012 * sin(u * 9 + v * 5) * v + .007 * sin(u * 23 - v * 17) + (.0 if v < .97 else 0); return (x, y - (.03 * abs(((u * 20) % 1) * 2 - 1) if v > .985 else 0), z)
    z = surf('sheet', f, mat('foil3', '#DDE3E8', .2, metal=1, bump=.55, bsize=9), 160, 60, closed=False); z.modifiers.new('t', 'SOLIDIFY').thickness = .005; group([roll, z], (.02, .16, 0), (0, 0, .5), 1.02)
@food
def plaster():
    s = c('#EBB489', .6, .08, .2, bump=.15, bsize=60); p = c('#F9DDC2', .7, 0, .2); C = [(.4 * k + .14 * cos(a), .14 * sin(a)) for k, b in ((1, -pi / 2), (-1, pi / 2)) for a in [b + pi * i / 16 for i in range(17)]]; q = [(-.15, -.115), (.15, -.115), (.15, .115), (-.15, .115)]
    for y, r in ((.05, .72), (-.03, -.72)): L = [slab(C, .034, .012, s), slab(q, .05, .014, p)] + [ball('d', .011, c('#D0936A', .8), (.2 * k + .06 * i * k, .055 * j, .034), (1, 1, .4), n=10) for k in (-1, 1) for i in range(3) for j in (-1, 0, 1)]; group(L, (0, y, .5), (pi / 2, r, 0), 1.0)
@food
def cotton():
    w = c('#FFFFFF', .95, 0, .4, bump=.35, bsize=26); e = c('#F4F1EC', .95, 0, .3); [turn([(0, 0), (.225, 0), (.25, .022), (.25, .034), (.225, .056), (0, .058)], w if i % 2 else e, .015, (-.14 + .006 * sin(i * 2), .1 + .006 * cos(i * 3), .06 * i)) for i in range(8)]; group([turn([(0, 0), (.21, 0), (.24, .02), (.24, .04), (.21, .06), (0, .056)], w, .015)] + [tube('r', [(q * cos(t), q * sin(t), .059) for t in (2 * pi * i / 40 for i in range(41))], .006, e, 8, 2) for q in (.07, .13, .185)], (.21, -.2, .235), (1.2, 0, .22))
    for a, x, k in ((.35, -.42, '#8CC7E8'), (-.1, -.3, '#F49BB0')): group([tube('s', [(-.24, 0, 0), (0, 0, 0), (.24, 0, 0)], .0135, c(k, .4, .2), 10, 3)] + [ball('t', .036, w, (s * .25, 0, 0), (1.7, 1, 1), n=18) for s in (-1, 1)], (x + .14, -.36, .04), (0, 0, a))
@food
def notebook():
    L = [rbox('p', .55, .07, .72, .012, c('#FFFDF6', .8), (.015, .0, .01), n=12), rbox('c', .58, .02, .76, .01, c('#4F9BB8', .5, .15), (0, -.045, -.01), n=14), rbox('b', .58, .02, .76, .01, c('#3E7F99', .5, .15), (0, .045, -.01), n=14), rbox('l', .32, .008, .17, .004, c('#FFF4DD', .6), (.03, -.058, .46), n=8)] + [tube('k', [(-.13 + .32 * t, -.064, z) for t in (0, .5, 1 if z > .55 else .7)], .006, c('#C3B79C', .6), 6, 3) for z in (.575, .52)]; s = c('#D5DADD', .25, .3, 0, metal=.9)
    L += [tube('r', [(-.265 + .045 * cos(a) - .03, .085 * sin(a), .05 + .072 * i) for a in (2 * pi * j / 12 for j in range(13))], .0105, s, 8, 3) for i in range(10)]; group(L, (-.06, .08, .02), (-.06, 0, .12)); y = c('#F2B33A', .4, .3); P = [turn([(0, 0), (.0, 0), (.012, .035), (.0, .036)], c('#4A4A4E', .5), .002), turn([(0, .03), (.011, .03), (.043, .12), (0, .121)], c('#EBCB9A', .7), .004), fruit('b', [(0, .118), (.044, .12), (.045, .3), (.045, .6), (0, .602)], y, lobes=6, deep=.12, nu=60, k=3), turn([(0, .595), (.046, .595), (.047, .65), (0, .652)], s, .004), turn([(0, .645), (.043, .645), (.044, .7), (.03, .718), (0, .72)], c('#F08A8A', .6), .012)]; group(P, (.52, -.2, .055), (.1, -.62, .1), 1.0)
@food
def socks():
    def sock(at, rot, a, b, k=1):
        P = [(0, 0, .88), (0, 0, .7), (0, 0, .5), (-.005, 0, .33), (.03, 0, .2), (.14, 0, .135), (.28, 0, .125), (.4, 0, .13), (.455, 0, .135)]; o = tube('s', P, [.125, .128, .12, .125, .142, .135, .125, .11, .045], painted('sock', .95, 0, .2, bump=.5, bsize=90, sheen=.5), 220, 48); paint(o, lambda x, y, z: b if z > .77 or x > .36 or (math.hypot(x + .06, z - .13) < .125) else ('#FFF4DD' if z > .33 and sin(z * 52) > .35 else a)); u = tube('c', [(0, 0, .775), (0, 0, .83), (0, 0, .895)], [.137, .141, .136], c(b, .95, 0, .2, bump=.5, bsize=90), 60, 5); i = turn([(0, .893), (.105, .893), (.105, .899), (0, .9)], c('#5A4038', .95), .002); group([o, u, i], at, rot, k)
    sock((-.13, .14, .05), (0, -.1, .1), '#E8674A', '#F2B33A', .98); sock((-.1, -.14, .0), (0, .08, -.06), '#E8674A', '#F2B33A', 1)
@food
def screws():
    s = c('#C9CED3', .25, .3, 0, metal=.95); r = shine('#E0523E'); y = shine('#F2B33A'); L = [fruit('h', [(0, 0), (.05, .0), (.085, .04), (.09, .14), (.075, .26), (.09, .33), (.06, .4), (0, .4)], r, lobes=6, deep=.16, nu=100), turn([(0, .385), (.058, .385), (.05, .43), (0, .435)], y, .01), turn([(0, .42), (.026, .42), (.026, .78), (0, .78)], s, .004), rbox('t', .07, .018, .09, .006, s, (0, 0, .76), n=8)]; group(L, (-.36, .08, .14), (0, .62, 0), 1.1)
    def screw(at, rot, k=1):
        R = lambda z: .045 * min(1, .12 + z / .11); q = turn([(0, 0), (.008, .012), (.04, .1), (.042, .36), (0, .36)], s, .006); N = 150; Z = [.02 + .29 * i / N for i in range(N + 1)]; w = tube('t', [(R(z) * cos(2 * pi * 7.5 * i / N), R(z) * sin(2 * pi * 7.5 * i / N), z) for i, z in enumerate(Z)], [.005 + .0085 * min(1, z / .1) for z in Z], s, 8, 1)
        h = turn([(0, .33), (.042, .33), (.1, .395), (.103, .41), (.09, .424), (.05, .432), (0, .434)], s, .006); x = [rbox('x', .115, .024, .014, .003, c('#5A6068', .7), (0, 0, .426), (0, 0, a), n=6) for a in (0, pi / 2)]; group([q, w, h] + x, at, rot, k)
    screw((.33, .02, .06), (.34, -.12, 0), 1.35); screw((-.06, -.3, .115), (-.5, 1.2, .5), 1.25)
    group([slab(circ(.115, n=6), .07, .012, s, holes=[circ(.055)])], (.44, -.3, .02), (.3, 0, .4), 1)
@food
def lipstick():
    g = c('#E3B766', .22, .4, 0, metal=.95); k = c('#3A2D34', .3, .5); p = shine('#CF2F4B'); turn([(0, 0), (.165, 0), (.17, .012), (.17, .34), (.165, .35), (0, .35)], k, .012, (-.13, .04, 0)); turn([(0, .34), (.172, .34), (.172, .385), (0, .386)], g, .006, (-.13, .04, 0)); turn([(0, .38), (.135, .38), (.135, .54), (0, .541)], g, .008, (-.13, .04, 0)); T = lambda x: .8 + .95 * x
    def f(u, v): a = 2 * pi * u; e = min(1, v / .7); q = 1 if v < .66 else 1 - .09 * ((v - .66) / .04) if v < .7 else .91 * (1 - v) / .3; x, y = .108 * q * cos(a), .108 * q * sin(a); return (x, y, .52 + (T(x) - .52 - (.012 if .66 < v < .7 else 0)) * e if v < .7 else T(x) + .008)
    surf('s', f, p, 90, 60, (-.13, .04, 0)); group([turn([(0, 0), (.165, 0), (.17, .012), (.17, .42), (.15, .44), (0, .44)], k, .02), band(.17, .17, .03, .06, g, .004)], (.12, -.16, .165), (0, pi / 2 - .0, .32), .92)
@food
def shirt():
    m = c('#4FA3A5', .85, 0, .2, bump=.2, bsize=70, sheen=.3); N = [(.15 * cos(t), .845 - .11 * sin(t)) for t in [pi * i / 12 for i in range(13)]]; P = N[::1] + [(-.27, .82), (-.55, .6), (-.43, .44), (-.32, .52), (-.32, .04), (.32, .04), (.32, .52), (.43, .44), (.55, .6), (.27, .82)]; L = [slab(P, .16, .055, m, res=6), tube('n', [(.152 * cos(t), .845 - .115 * sin(t), .15) for t in [pi * i / 14 for i in range(15)]], .017, c('#FFF4DD', .8), 10, 3), slab([(x, y + .4) for x, y in heart(.26)], .024, .01, c('#F7C443', .6, .1), (0, 0, .15))]
    L += [tube('h', [(-.3, .085, .152), (0, .08, .158), (.3, .085, .152)], .006, c('#3B8587', .8), 6, 5)] + [tube('h', [(s * .425, .475, .145), (s * .53, .615, .145)], .006, c('#3B8587', .8), 6, 3) for s in (-1, 1)]; group(L, (0, .1, .02), (pi / 2 - .05, 0, 0), 1.03)
@food
def logs():
    b = painted('bark', .95, 0, .05, bump=1.0, bsize=16); e = painted('ring', .75, 0, .15)
    for x, z, r, s in ((-.24, .2, .2, 1), (.24, .2, .2, 2), (.0, .56, .21, 3)):
        o = surf('l', lambda u, v: (r * (1 + .035 * sin(5 * 2 * pi * u + s) + .02 * sin(13 * 2 * pi * u)) * cos(2 * pi * u), -.3 + .62 * v, r * (1 + .035 * sin(5 * 2 * pi * u + s) + .02 * sin(13 * 2 * pi * u)) * sin(2 * pi * u)), b, 160, 40, (x, .02, z)); paint(o, lambda x, y, z: mixc('#8A5D3B', '#5C3A22', .5 + .5 * sin(math.atan2(z, x) * 21 + 2 * sin(y * 14)))); q = surf('e', lambda u, v: (.985 * r * v * (1 + .035 * sin(5 * 2 * pi * u + s) + .02 * sin(13 * 2 * pi * u)) * cos(2 * pi * u), 0, .985 * r * v * (1 + .035 * sin(5 * 2 * pi * u + s) + .02 * sin(13 * 2 * pi * u)) * sin(2 * pi * u)), e, 120, 60, (x, -.283, z)); paint(q, lambda x, y, z: mixc('#F0CD95', '#CF9A58', (.5 + .5 * sin(math.hypot(x * 1.0 + .012 * s, z) * 190 + sin(math.atan2(z, x) * 3))) * .75 + .3 * step(.9, 1, math.hypot(x, z) / r)))
NEW = set('sugar salt chips popcorn fries bacon tuna mustard peanut beans cereal spice yeast croissant raisins olives tofu radish cauliflower ginger mango coconut lime diapers babyfood candles matches razor foil plaster cotton notebook socks screws lipstick shirt logs carrot petfood sulguni'.split())
def fit(side=.94, high=.9, foot=.07):
    """Nothing is cut off at the edge: the camera steps back or aside until the whole thing is in the picture."""
    import numpy as np
    from bpy_extras.object_utils import world_to_camera_view as see
    s = bpy.context.scene; cam = s.camera; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); B = []; I = np.array(cam.matrix_world.inverted()); w = cam.data.ortho_scale if cam.data.type == 'ORTHO' else None
    for o in s.objects:
        if o.type not in ('MESH', 'CURVE') or o.hide_render: continue
        e = o.evaluated_get(dg); me = e.to_mesh(); n = len(me.vertices)
        if not n: continue
        q = np.empty(n * 3, 'f'); me.vertices.foreach_get('co', q); q = np.c_[q.reshape(-1, 3), np.ones(n)] @ np.array(o.matrix_world).T @ I.T
        if w: X, Y = q[:, 0] / w + .5, q[:, 1] / w + .5
        else: f = cam.data.lens / cam.data.sensor_width; X, Y = q[:, 0] / -q[:, 2] * f + .5, q[:, 1] / -q[:, 2] * f + .5
        B.append((X.min(), X.max(), Y.min(), Y.max())); e.to_mesh_clear()
    B = np.array(B); x0, x1, y0, y1 = B[:, 0].min(), B[:, 1].max(), B[:, 2].min(), B[:, 3].max(); k = max(1, (x1 - x0) / side, (y1 - y0) / high)
    if w: cam.data.ortho_scale = w * k
    else: cam.data.lens /= k
    cam.data.shift_x += ((x0 + x1) / 2 - .5) / k; cam.data.shift_y += (y0 - .5) / k + .5 - foot
    print('FIT', round(k, 3), [round(float(v), 3) for v in (x0, x1, y0, y1)], flush=True)
if __name__ == '__main__':
    OUT, PX, N, WHAT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; L = list(G) if WHAT == 'all' else WHAT.split(','); a, b = map(int, sys.argv[5].split('/')) if len(sys.argv) > 5 else (1, 1)
    if WHAT == 'names': print(' '.join(G)); sys.exit()
    for q in L[a - 1::b]:
        try: scene(); G[q](); q in NEW and fit(); shoot(f'{OUT}/{q}.png', PX, PX, N)
        except Exception as e: import traceback; print('FAILED', q, repr(e), traceback.format_exc().split('\n')[-3][:300], flush=True)
