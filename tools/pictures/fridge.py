# fridge.py <out folder> <scale, 1 = full size> <samples> <parts,...> : the family's fridge, straight from the front
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
OUT, K, N, WHAT = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), sys.argv[4].split(',')
W, TOP, LOW, SPLIT = 1.12, 2.4, .1, .957; DOOR = (-.475, -.285); BODY = (-.26, .475)   # y: the door from its face to its back, the cabinet from its front to its back
DIST = 4.6; EYE = 2.0; MID = 1.25; PW, PH = 1.2, 2.52; PX = 1040    # the picture shows PW x PH units at the plane of the door's face; PX points wide
def scene():
    s = new(); sky('#EEF0F2', .40)
    light('AREA', (-2.6, -4.2, 4.4), (0, -.3, 1.4), 190, 2.4, '#FFF6EC'); light('AREA', (3.4, -4.6, 2.2), (0, 0, 1.4), 40, 3.2, '#E4EAF2'); light('AREA', (.4, -3.2, 4.6), (0, -.4, 2.3), 46, 1.6, '#FFFFFF')
    camera((0, DOOR[0] - DIST, EYE), (0, 0, EYE), PW, DIST, (0, (MID - EYE) / PW)); return s
mint = lambda: mat('mint', '#B1C5AF', .36, coat=.3, bump=.02, bsize=90); cream = lambda: mat('cream', '#F1E8D6', .5, sss=.12); steel = lambda: mat('steel', '#D9CDBB', .3, metal=.75); ice = lambda: mat('ice', '#CFE0EA', .45, sss=.12); dark = lambda: mat('seal', '#3B4A40', .8)
def handle(z, lift=0):
    y = DOOR[0]; pillow('plate', .15, .125, .05, .045, .02, steel(), (-.34, y - .018, z)); tube('grip', [(-.35, y - .035, z + .004), (-.335, y - .066, z + .006), (-.27, y - .082, z + .009), (-.1, y - .08, z + .016), (.05, y - .072, z + .022), (.075, y - .07, z + .023)], [.03, .029, .026, .024, .021, .012], steel(), 24, 7)
def leaf(which):
    dp = DOOR[1] - DOOR[0]; y = (DOOR[0] + DOOR[1]) / 2
    if which == 'up': h = TOP - SPLIT; pillow('up', W, h, dp, (.17, .17, .035, .035), .06, mint(), (0, y, SPLIT + h / 2), .012); handle(SPLIT + .15)
    else: h = SPLIT - .014 - LOW; pillow('low', W, h, dp, (.035, .035, .17, .17), .06, mint(), (0, y, LOW + h / 2), .01); handle(SPLIT - .16)
def inner(which):
    dp = DOOR[1] - DOOR[0]; y = (DOOR[0] + DOOR[1]) / 2; c = cream() if which == 'up' else ice(); x = 0
    if which == 'up': h = TOP - SPLIT; z = SPLIT + h / 2; R = (.17, .17, .035, .035)
    else: h = SPLIT - .014 - LOW; z = LOW + h / 2; R = (.035, .035, .17, .17)
    pillow('leaf', W, h, dp, R, .05, mint(), (0, y, z)); pillow('lip', W - .1, h - .1, .05, [max(q - .04, .03) for q in R], .022, c, (0, DOOR[0] - .012, z)); frame('rim', [(outline(W - .2, h - .2, .1), 0, z), (outline(W - .3, h - .3, .07), 0, z)], .06, .022, c, (0, DOOR[0] - .05, 0))
    if which == 'up':
        for q in (.2, .66):
            b = z - h / 2 + q; g = clear('rack', '#F6EEDC', .3, .8); frame('rackf', [(outline(W - .28, .2, .035), 0, b)], .02, .007, g, (0, DOOR[0] - .24, 0)); pillow('rackb', W - .28, .02, .2, .006, .006, c, (0, DOOR[0] - .14, b - .1))
            for k in (-1, 1): pillow('racks', .02, .2, .2, .006, .006, c, (k * (W - .28) / 2, DOOR[0] - .14, b))
def feet():
    for x in (-.4, .4):
        for y in (-.18, .36): lathe('foot', [(.0, 0), (.05, 0), (.056, .012), (.066, .13), (0, .13)], cream(), (x, y, 0), 32, smooth=0)
def hinges():
    for z in (2.08, 1.06, .84, .34): tube('hinge', [(W / 2 - .002, -.272, z - .055), (W / 2 - .002, -.272, z + .055)], .017, steel(), 16, 2)
UP = (.9, 1.16, .085, 0, 1.0 + 1.16 / 2 + .055); DN = (.9, .62, .08, 0, .22 + .31)   # the two openings: width, height, corner, middle x, middle z
def cabinet(open_):
    y = (BODY[0] + BODY[1]) / 2; d = BODY[1] - BODY[0]
    if not open_: pillow('body', W - .012, TOP - LOW - .006, d, .168, .05, mint(), (0, y, (TOP + LOW) / 2)); return
    R = [(outline(W, TOP - LOW, .17), 0, (TOP + LOW) / 2)] + [(outline(w + .03, h + .03, r + .015), x, z) for w, h, r, x, z in (UP, DN)]
    frame('front', R, .12, .028, mint(), (0, BODY[0] + .06, 0)); L = [(outline(W - .004, TOP - LOW - .004, .168), BODY[0] + .06), (outline(W - .004, TOP - LOW - .004, .168), BODY[1])]; rings('shell', L, mint(), True, (0, 0, (TOP + LOW) / 2))
    for (w, h, r, x, z), m in ((UP, cream()), (DN, ice())):
        frame('rim', [(outline(w + .07, h + .07, r + .035), x, z), (outline(w - .012, h - .012, r - .006), x, z)], .05, .016, m, (0, BODY[0] - .004, 0)); cavity('liner', w, h, .56, r, m, (x, BODY[0] + .005, z))
def shelf(z, w, m, glass=True, y0=-.2, y1=.27):
    pillow('edge', w, .034, .045, .014, .014, m, (0, y0, z)); 
    if glass: g = clear('glass', '#F3EAD6', .2, .7); pillow('pane', w - .01, .012, y1 - y0 - .02, .004, .003, g, (0, (y0 + y1) / 2 + .02, z + .006))
    else: pillow('pane', w - .01, .02, y1 - y0 - .02, .006, .004, m, (0, (y0 + y1) / 2 + .02, z + .002))
def drawer(z, w, h, col, frost=0):
    g = clear('drawer' + col, col, .13 + .1 * frost, .62, .14 + .3 * frost); a, b = w / 2, h / 2; P = [(-a, -b), (a, -b), (a, b), (.2, b), (.165, b - .012), (.135, b - .055), (.1, b - .068), (-.1, b - .068), (-.135, b - .055), (-.165, b - .012), (-.2, b), (-a, b)]
    frame('front', [(P[::1], 0, z)], .018, .006, g, (0, -.2, 0)); pillow('floor', w - .02, .014, .42, .004, .004, g, (0, .02, z - b + .012))
    for k in (-1, 1): pillow('wall', .012, h - .02, .42, .004, .004, g, (k * (a - .012), .02, z))
def inside():
    c, i = cream(), ice(); w, h, r, x, z = UP; b = z - h / 2; t = z + h / 2
    for q in (.33, .7): 
        shelf(b + q, w - .03, c)
        for k in (-1, 1): tube('rib', [(k * (w / 2 - .012), -.14, b + q - .03), (k * (w / 2 - .02), .24, b + q - .03)], .016, c, 12, 2)
    for k in (-1, 1): tube('rib', [(k * (w / 2 - .012), -.14, b + .88), (k * (w / 2 - .02), .24, b + .88)], .014, c, 12, 2)
    drawer(b + .155, w - .05, .27, '#EFE9DA')
    pillow('lamp', .34, .03, .12, .015, .012, mat('bulb', '#FFF4DC', .4, emit='#FFE7BE', glow=1.5), (0, .02, t - .02)); light('AREA', (0, -.02, t - .05), (0, .1, b), 1.25, .5, '#FFE2B4', .22); light('AREA', (0, -.17, b + .69), (0, .16, b + .3), 1.1, .7, '#FFE3B8', .05); light('AREA', (0, -.17, b + .32), (0, .16, b), .8, .7, '#FFE3B8', .05)
    w, h, r, x, z = DN; b = z - h / 2; t = z + h / 2; shelf(b + .3, w - .03, i, False); drawer(b + .14, w - .05, .24, '#D5E6EE', .6); light('AREA', (0, -.06, t - .03), (0, .1, b), .62, .6, '#E6F0FA', .2); light('AREA', (0, -.17, b + .28), (0, .16, b), .42, .7, '#E6F0FA', .05)
H = round(PX * PH / PW); cam_shift = 0
for part in WHAT:
    s = scene()
    if part == 'shut': cabinet(0); feet(); hinges(); leaf('up'); leaf('low')
    if part == 'up': leaf('up')
    if part == 'low': leaf('low')
    if part in ('up-in', 'low-in'): inner(part[:-3])
    if part == 'back': cabinet(0); feet(); hinges()
    if part == 'open': cabinet(1); feet(); hinges(); inside()
    shoot(f'{OUT}/{part}.png', PX * K, H * K, N)
