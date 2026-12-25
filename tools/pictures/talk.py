# talk.py : the pictures for what Domo tells: our day, the list, a reminder, a bill, dinner, a birthday, a note, the weather, and something to say.
# python3 talk.py <folder> <pixels> <samples> <names, or all>, then python3 -I talk.py pack <folder> <out.webp>
import os, sys
ORDER = ['day', 'buy', 'rem', 'bill', 'dinner', 'born', 'note', 'sun', 'cloud', 'rain', 'snow', 'storm', 'fog', 'wind', 'say']
def pack(folder, out, px=174):
    from PIL import Image
    W = Image.new('RGBA', (px * len(ORDER), px))
    for i, n in enumerate(ORDER): W.paste(Image.open(f'{folder}/{n}.png').convert('RGBA').resize((px, px), Image.LANCZOS), (i * px, 0))
    W.save(out, quality=88, alpha_quality=92, method=6); print(out, W.size, os.path.getsize(out))
if __name__ == '__main__' and sys.argv[1] == 'pack': pack(*sys.argv[2:4]); sys.exit()
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from foodkit import *
G = {}
def pic(f): G[f.__name__] = f; return f
CREAM, FIRE, SUN, PLUM = '#FBF1E2', '#EE7F22', '#F9BC3A', '#5A3557'; UPR = (pi / 2, 0, 0)
gloss = lambda col: globals()['shine'](col)
def bubble(col=CREAM, at=(0, .06, .56), s=1):
    """A chubby speech bubble with its tail at the lower left."""
    w, h, r = .5 * s, .37 * s, .27 * s; P = []
    for cx, cz, a0 in ((w - r, h - r, 0), (-w + r, h - r, pi / 2), (-w + r, -h + r, pi), (w - r, -h + r, 1.5 * pi)):
        for i in range(12):
            a = a0 + pi / 2 * i / 11; P.append((cx + r * cos(a), cz + r * sin(a)))
        if a0 == pi: P += [(-.235 * s, -h - .06 * s), (-.26 * s, -h - .13 * s), (-.3 * s, -h - .19 * s), (-.315 * s, -h - .222 * s), (-.29 * s, -h - .24 * s), (-.2 * s, -h - .215 * s), (-.09 * s, -h - .15 * s), (-.005 * s, -h - .075 * s), (.05 * s, -h)]
    return slab(P, .2 * s, .05 * s, c(col, .42, .25, .25), at, UPR, 6)
def sunny(at, r, rays=9, col=SUN, front=0):
    x, y, z = at; m = gloss(col); L = [kit.ball('sun', r, m, (x, y, z), (1, .62, 1), n=56)]
    for i in range(rays):
        a = 2 * pi * i / rays + .2; q = kit.ball('ray', r * .2, gloss('#F59A2B'), (x + 1.5 * r * cos(a), y + front, z + 1.5 * r * sin(a)), (1.55, .7, .72), (0, -a, 0), n=30); L.append(q)
    return L
def cloud(at=(0, 0, .55), s=1, col='#F4F3F1'):
    x, y, z = at; m = c(col, .75, .05, .4, bump=.1, bsize=20)
    return [kit.ball('c', r * s, m, (x + a * s, y + b * s, z + d * s), (1, .86, .94), n=56) for a, b, d, r in ((-.3, 0, -.04, .2), (-.1, -.03, .1, .27), (.17, 0, .05, .24), (.37, .02, -.06, .165), (.02, -.05, -.09, .22), (-.16, -.05, -.1, .18), (.22, -.05, -.1, .18))]
@pic
def day():
    bubble('#8CC8EE', (0, .06, .6)); sunny((0, -.165, .6), .135, 9)
@pic
def say():
    bubble('#FFE3C2', (0, .06, .6)); f = bpy.data.fonts.load(os.environ.get('FONT', 'Nunito-1000.ttf')) # the font of the letters, see letters.py
    for t, x, z, size, m in (('A', -.36, .39, .56, gloss(FIRE)), ('a', .07, .39, .56, c(PLUM, .4, .3, .1))):
        q = bpy.data.curves.new('t', 'FONT'); q.body = t; q.font = f; q.size = size; q.extrude = .035; q.bevel_depth = .016; q.bevel_resolution = 4; q.materials.append(m); o = bpy.data.objects.new('t', q); o.location = (x, -.13, z); o.rotation_euler = UPR; bpy.context.scene.collection.objects.link(o)
@pic
def buy():
    w, d = painted('weave', .7, .05, .15), c('#C98645', .6, .1)
    b = surf('basket', lambda u, v: ((.3 + .12 * v) * math.copysign(abs(cos(2 * pi * u)) ** .8, cos(2 * pi * u)) * (1 + .012 * sin(40 * pi * u + pi * int(v * 11))), (.21 + .08 * v) * math.copysign(abs(sin(2 * pi * u)) ** .8, sin(2 * pi * u)) * (1 + .012 * sin(40 * pi * u + pi * int(v * 11))), .04 + .4 * v + .006 * sin(v * 22 * pi)), w, 260, 90); paint(b, lambda x, y, z: mixc('#C07C3B', '#EDB777', step(-.6, .6, sin(math.atan2(y * 1.4, x) * 20 + pi * int((z - .04) / .4 * 11)))))
    surf('rim', lambda u, v: ((.425 + .034 * cos(2 * pi * v)) * math.copysign(abs(cos(2 * pi * u)) ** .8, cos(2 * pi * u)), (.295 + .034 * cos(2 * pi * v)) * math.copysign(abs(sin(2 * pi * u)) ** .8, sin(2 * pi * u)), .445 + .034 * sin(2 * pi * v)), d, 120, 18); kit.ball('floor', .27, d, (0, 0, .05), (1.1, .8, .12))
    tube('handle', [(-.4, 0, .45), (-.37, 0, .74), (-.2, 0, .98), (0, 0, 1.05), (.2, 0, .98), (.37, 0, .74), (.4, 0, .45)], .033, d, 16, 8)
    kit.ball('tomato', .135, gloss('#E2452F'), (.2, -.09, .53), (1, 1, .9)); [leafy('sepal', .1, .035, c('#5E9A48', .5), (.2, -.09, .645), (0, -.5, i * 1.256), .3) for i in range(5)]; kit.ball('apple', .13, gloss('#F0B23A'), (-.02, -.14, .52)); kit.ball('loaf', .1, c('#C9853F', .6, .1, .2), (-.2, .04, .68), (.95, .95, 2.5), (0, -.38, 0)); kit.ball('loaf2', .1, c('#D79A52', .6, .1, .2), (.1, .1, .7), (.9, .9, 2.4), (0, .2, 0)); [leafy('green', .34, .12, c('#4F9447', .5), (-.05 + .05 * i, .06, .55), (0, -1.35 - .16 * i, .4 + 1.1 * i), .2) for i in range(3)]
@pic
def rem():
    o, k, w = gloss(FIRE), c(PLUM, .4, .3, .1), c('#FFF9EF', .4, .3, .2)
    kit.ball('case', .37, o, (0, .02, .5), (1, .5, 1), n=72); surf('ring', lambda u, v: ((.31 + .035 * cos(2 * pi * v)) * cos(2 * pi * u), .035 * sin(2 * pi * v), (.31 + .035 * cos(2 * pi * v)) * sin(2 * pi * u)), o, 90, 18, (0, -.15, .5)); turn([(0, 0), (.3, 0), (.3, .02), (0, .02)], w, .006, (0, -.135, .5), (pi / 2, 0, 0))
    for a, l in ((.95, .17), (-1.05 + pi * .5 + .35, .225)): tube('hand', [(0, -.18, .5), (l * cos(a), -.18, .5 + l * sin(a))], .02, k, 12, 3); kit.ball('end', .02, k, (l * cos(a), -.18, .5 + l * sin(a)), n=16)
    kit.ball('pin', .034, gloss('#E2452F'), (0, -.19, .5), (1, .6, 1)); [kit.ball('mark', .016, k, (.255 * cos(i * pi / 2), -.165, .5 + .255 * sin(i * pi / 2)), (1, .5, 1), n=16) for i in range(4)]
    for s in (-1, 1): group([turn([(0, .15), (.09, .13), (.135, .06), (.145, 0), (.12, 0), (0, .02)], gloss(SUN), .02), kit.ball('knob', .03, o, (0, 0, .165))], (s * .21, .02, .835), (0, s * .5, 0)); group([kit.ball('foot', .055, o, (0, 0, 0), (1, 1, 1.9))], (s * .21, .02, .14), (0, -s * .5, 0))
    tube('hammer', [(0, .02, .86), (0, .02, .95)], .02, k, 12, 3); kit.ball('head', .042, k, (0, .02, .97), (1.5, 1, 1))
@pic
def bill():
    P = [(-.27, .42)] + [(-.27 + .54 * i / 8, -.43 + (.045 if i % 2 else 0)) for i in range(9)] + [(.27, .42)]; slab(P[::-1], .05, .018, c('#FFFBF3', .6, .05, .3), (-.07, .06, .56), (pi / 2, .12, 0)); g = c('#CFC3CC', .6)
    def line(x0, x1, z, m, r=.017):
        a = .12; q = lambda x, y: (-.07 + x * cos(a) + y * sin(a), .012, .56 - x * sin(a) + y * cos(a)); tube('line', [q(x0, z), q(x1, z)], r, m, 10, 3); [kit.ball('e', r, m, q(x, z), n=12) for x in (x0, x1)]
    line(-.17, .1, .29, gloss(FIRE), .024); [line(-.17, .17 - .07 * (i % 2), .16 - .11 * i, g) for i in range(4)]
    y = gloss('#F4B733'); group([turn([(0, 0), (.185, 0), (.205, .02), (.205, .05), (.185, .07), (0, .07)], y, .012), surf('edge', lambda u, v: ((.16 + .014 * cos(2 * pi * v)) * cos(2 * pi * u), (.16 + .014 * cos(2 * pi * v)) * sin(2 * pi * u), .07 + .014 * sin(2 * pi * v)), c('#E09A1E', .3, .5), 60, 12), slab(heart(.17), .03, .01, c('#E09A1E', .3, .5), (0, 0, .066))], (.23, -.14, .24), (pi / 2 - .12, 0, -.12)); group([turn([(0, 0), (.15, 0), (.165, .02), (.165, .045), (.15, .065), (0, .065)], y, .012)], (-.3, -.16, .055), (0, 0, 0))
@pic
def dinner():
    o, w = gloss('#E4602C'), c('#FFF4E4', .4, .3, .2); turn([(0, .1), (.3, .1), (.385, .16), (.4, .28), (.4, .5), (.385, .515), (.36, .5), (.36, .3), (0, .2)], o, .03); turn([(0, .72), (.1, .71), (.27, .655), (.385, .56), (.4, .53), (.385, .52), (0, .53)], o, .02); kit.ball('knob', .06, w, (0, 0, .765), (1, 1, .8)); surf('lip', lambda u, v: ((.4 + .02 * cos(2 * pi * v)) * cos(2 * pi * u), (.4 + .02 * cos(2 * pi * v)) * sin(2 * pi * u), .52 + .02 * sin(2 * pi * v)), w, 90, 14)
    for s in (-1, 1): tube('ear', [(s * .37, 0, .42), (s * .47, 0, .45), (s * .5, 0, .39), (s * .47, 0, .33), (s * .37, 0, .34)], .032, w, 14, 7)
    for x, h, t in ((-.13, .2, 0), (.03, .26, 1), (.18, .18, 2)): tube('steam', [(x + .03 * sin(i * .42 + t * 1.7), .1, .85 + h * i / 14) for i in range(15)], .022, c('#E9E2E6', .8, 0, .4), 14, 2)
@pic
def born():
    p, w = c('#F6B0B9', .45, .2, .3), c('#FFF6EA', .5, .15, .35); turn([(0, .06), (.4, .06), (.41, .1), (.41, .42), (.39, .45), (0, .45)], painted('cake', .55, .1, .3), .03); paint(bpy.context.scene.objects[-1] if False else [o for o in all_() if o.data.materials and o.data.materials[0].name.startswith('cake')][0], lambda x, y, z: '#E9B877' if .2 < z < .28 else '#FFF6EA'); turn([(0, .02), (.5, .02), (.52, .045), (.5, .065), (0, .065)], c('#CFE3EC', .3, .5), .01)
    surf('ice', lambda u, v: ((lambda R, z: (R * cos(2 * pi * u), R * sin(2 * pi * u), z))(*((.425, .335 - .05 * abs(sin(5 * 2 * pi * u)) + .1 * v * 1.1) if v < .75 else (.425 * (1 - (v - .75) * 4), .47)))), p, 200, 40); [kit.ball('dab', .05, w, (.32 * cos(i * pi / 4 + .3), .32 * sin(i * pi / 4 + .3), .48), (1, 1, .85)) for i in range(8)]
    for x, col in ((-.15, '#4FA7E8'), (0, FIRE), (.15, '#5CC08B')): tube('candle', [(x, -.02, .46), (x, -.02, .76)], .027, gloss(col), 14, 2); kit.ball('flame', .042, mat('flame', '#FFB93A', .4, emit='#FF9A1F', glow=.75), (x, -.02, .83), (.8, .8, 1.45))
@pic
def note():
    n = 40; m = painted('paper', .7, 0, .25); o = surf('note', lambda u, v: ((u - .5) * .74, -.05 - .12 * max(0, .32 - v) ** 1.5 - .02 * sin(u * pi), .12 + .76 * v), m, n, n, closed=False, rot=(0, -.06, 0)); paint(o, lambda x, y, z: mixc('#F7C94B', '#FFE388', step(.1, .5, z))); o.modifiers.new('s', 'SOLIDIFY').thickness = .014
    ink = c('#6A4766', .6, .1)
    for i, (a, b) in enumerate(((-.25, .24), (-.25, .27), (-.25, .1))): tube('ink', [(a + (b - a) * k / 24, -.09, .66 - .15 * i + .016 * sin(k * 1.9 + i)) for k in range(25)], .014, ink, 10, 2, (.0, 0, 0))
    kit.ball('magnet', .09, gloss('#D8483C'), (.0, -.11, .9), (1, .55, 1))
@pic
def sun(): sunny((0, 0, .53), .27, 11)
@pic
def cloud_(): cloud((0, 0, .52), 1.15)
@pic
def rain():
    cloud((0, 0, .68), 1, '#D5DCE6'); b = gloss('#4F9FDB')
    for x, z in ((-.28, .26), (-.05, .15), (.18, .28), (.36, .13)): turn([(0, 0), (.042, .012), (.062, .05), (.05, .1), (.018, .165), (0, .19)], b, .012, (x, -.05, z), (0, .16, 0))
@pic
def snow():
    cloud((0, 0, .7), 1, '#EEF1F5'); w = c('#FFFFFF', .5, .2, .2)
    for x, z, s, t in ((-.25, .25, .12, .1), (.07, .14, .135, .4), (.32, .29, .105, .2)):
        for k in range(3): a = t + k * pi / 3; tube('arm', [(x - s * cos(a), -.1, z - s * sin(a)), (x + s * cos(a), -.1, z + s * sin(a))], .021, c('#BFDDF3', .35, .4), 10, 2); [kit.ball('tip', .027, c('#BFDDF3', .35, .4), (x + q * s * cos(a), -.1, z + q * s * sin(a)), n=16) for q in (-1, 1)]
@pic
def storm(): cloud((0, 0, .7), 1, '#8E93A8'); slab([(.02, .3), (-.16, -.03), (-.03, -.03), (-.09, -.32), (.16, .07), (.03, .07), (.12, .3)], .1, .035, gloss('#FBC02D'), (.03, -.24, .34), UPR)
@pic
def fog():
    cloud((0, .06, .7), .92, '#E3E5EA')
    for i, (x0, x1) in enumerate(((-.42, .3), (-.28, .44), (-.38, .22))): tube('mist', [(x0 + (x1 - x0) * k / 20, -.12, .4 - .13 * i + .022 * sin(k * .75 + i)) for k in range(21)], .037, c('#C5CCD9', .7, .1, .3), 14, 2); [kit.ball('e', .037, c('#C5CCD9', .7, .1, .3), (x, -.12, .4 - .13 * i + .022 * sin(q * .75 + i)), n=20) for x, q in ((x0, 0), (x1, 20))]
@pic
def wind():
    b = c('#9CC7E2', .45, .3, .2)
    def gust(x0, z, L, r, up):
        P = [(x0 + L * k / 9, 0, z + .014 * sin(k * .8)) for k in range(10)]; cx, cz = x0 + L, z + up * r; P += [(cx + r * cos(-pi / 2 * up + up * a), 0, cz + r * sin(-pi / 2 * up + up * a)) for a in (4.2 * k / 12 for k in range(1, 13))]; tube('gust', P, .04, b, 16, 3); [kit.ball('e', .04, b, q, n=20) for q in (P[0], P[-1])]
    gust(-.44, .56, .55, .15, 1); gust(-.3, .4, .58, .12, -1); gust(-.4, .74, .2, .095, 1); leafy('leaf', .3, .15, c('#E58A2C', .5, .2, .2), (.12, -.14, .84), (1.15, -.55, .1), .25, .14)
G['cloud'] = G.pop('cloud_')
if __name__ == '__main__':
    OUT, PX, N, WHAT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    for q in (ORDER if WHAT == 'all' else WHAT.split(',')):
        try: scene(); G[q](); shoot(f'{OUT}/{q}.png', PX, PX, N); print('done', q, flush=True)
        except Exception as e: import traceback; print('FAILED', q, repr(e), traceback.format_exc()[-700:], flush=True)
