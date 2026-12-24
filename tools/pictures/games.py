# games.py : the pictures on the shelf "Play", in the same clay as the food.
# python3 games.py <folder> <pixels> <samples> <names, or all>
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from foodkit import *
from kit import _rnd as rnd
SKIN, FIRE = '#EFDCC6', '#EE7F22'
G = {}
def game(f): G[f.__name__] = f; return f
def lumpy(r, at, seed, m):
    """A snowball pressed by two warm hands."""
    rnd.seed(seed); w = [(rnd.uniform(1.2, 3.4), rnd.uniform(0, 6.28), rnd.uniform(1.2, 3.4), rnd.uniform(0, 6.28), rnd.uniform(.012, .03)) for _ in range(9)]
    def f(u, v):
        a, b = 2 * pi * u, pi * v; x, y, z = sin(b) * cos(a), sin(b) * sin(a), cos(b); q = 1 + sum(k * sin(p * (x + y) * 2 + s) * sin(o * (z - y) * 2 + t) for p, s, o, t, k in w); return (r * q * x, r * q * y, r * q * z)
    return surf('snow', f, m, 120, 80, at)
@game
def snow():
    m = c('#F4F5F5', .9, 0, .12, bump=.55, bsize=34); lumpy(.27, (-.25, -.02, .26), 3, m); lumpy(.25, (.26, .02, .245), 8, m); lumpy(.235, (.0, -.04, .66), 5, m); [lumpy(q, p, 11 + i, m) for i, (p, q) in enumerate((((.44, -.3, .05), .05), ((-.06, -.36, .035), .036), ((.34, -.36, .025), .026)))]
@game
def ball():
    b = globals()['shine'](FIRE); L = [kit.ball('b', .45, b, (0, 0, 0), n=72)]; w = c('#FDF3E6', .45, .3); L += [surf('band', lambda u, v: ((.452 + .012 * sin(pi * v)) * cos(2 * pi * u) * cos((v - .5) * .3), (.452 + .012 * sin(pi * v)) * sin(2 * pi * u) * cos((v - .5) * .3), .462 * sin((v - .5) * .3)), w, 140, 10)]; group(L, (0, 0, .47), (.5, .32, .3))
@game
def five():
    """His mitten, held up flat."""
    s = c(SKIN, .55, .08, .3, bump=.12, bsize=70)
    def f(u, v):
        z = v; top = math.sqrt(max(0, 1 - max(0, (z - .62) / .38) ** 2.3)); w = (.225 + .055 * step(.1, .5, z)) * top; t = (.12 + .045 * step(.1, .5, z)) * top; a = 2 * pi * u; q = lambda k: math.copysign(abs(k) ** .7, k); return (w * q(cos(a)), t * q(sin(a)), .06 + .82 * z)
    L = [surf('hand', f, s, 110, 90), kit.ball('thumb', .118, s, (.335, -.035, .43), (.92, .86, 1.75), (0, .78, 0), n=60)]
    L.append(surf('cuff', lambda u, v: ((.262 + .036 * math.copysign(abs(cos(2 * pi * v)) ** .6, cos(2 * pi * v))) * math.copysign(abs(cos(2 * pi * u)) ** .8, cos(2 * pi * u)), (.155 + .036 * math.copysign(abs(cos(2 * pi * v)) ** .6, cos(2 * pi * v))) * math.copysign(abs(sin(2 * pi * u)) ** .8, sin(2 * pi * u)), .1 + .1 * math.copysign(abs(sin(2 * pi * v)) ** .6, sin(2 * pi * v))), globals()['shine'](FIRE), 100, 28)); group(L, (-.1, 0, .0), (0, .06, 0))
    o = c('#F6A63A', .4, .3)
    for x0, z0, x1, z1 in ((-.36, .88, -.44, .98), (-.1, 1.0, -.1, 1.11), (.17, .9, .25, 1.0)): tube('clap', [(x0, -.1, z0), (x1, -.1, z1)], .03, o, 14, 4); [kit.ball('end', .03, o, (p, -.1, q), n=20) for p, q in ((x0, z0), (x1, z1))]
@game
def bubbles():
    o = globals()['shine'](FIRE); t = pi * .16
    ring = surf('ring', lambda u, v: ((.19 + .03 * cos(2 * pi * v)) * cos(2 * pi * u), .03 * sin(2 * pi * v), (.19 + .03 * cos(2 * pi * v)) * sin(2 * pi * u)), o, 90, 20); stick = tube('stick', [(0, 0, -.2), (0, 0, -.62)], .03, o, 16, 4); group([ring, stick], (-.2, -.02, .56), (0, t, 0))
    def film(r, at, hue):
        m = bpy.data.materials.new('film'); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; N.clear(); out = N.new('ShaderNodeOutputMaterial'); mix = N.new('ShaderNodeMixShader'); clearS = N.new('ShaderNodeBsdfTransparent'); g = N.new('ShaderNodeBsdfPrincipled'); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .32; ramp = N.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements; cols = ['#BFE9FF', '#FFC9EC', '#FFE9A8', '#A9F2D6', '#9FC4FF', '#F7B2F0']; cols = cols[hue:] + cols[:hue]
        e[0].position = 0; e[0].color = lin(cols[0]); e[1].position = 1; e[1].color = lin(cols[5]); 
        for i in range(1, 5): q = e.new(i / 5); q.color = lin(cols[i])
        K.new(lw.outputs[1], ramp.inputs[0]); K.new(ramp.outputs[0], g.inputs['Base Color']); g.inputs['Roughness'].default_value = .04; g.inputs['Coat Weight'].default_value = 1; K.new(ramp.outputs[0], g.inputs['Emission Color']); g.inputs['Emission Strength'].default_value = .35
        a = N.new('ShaderNodeMapRange'); a.inputs[3].default_value = .2; a.inputs[4].default_value = .97; K.new(lw.outputs[1], a.inputs[0]); K.new(a.outputs[0], mix.inputs[0]); K.new(clearS.outputs[0], mix.inputs[1]); K.new(g.outputs[0], mix.inputs[2]); K.new(mix.outputs[0], out.inputs[0]); kit.ball('film', r, m, at, n=80)
    film(.235, (.2, -.1, .72), 0); film(.14, (.36, -.12, .32), 2); film(.095, (-.02, -.2, 1.0), 4); film(.07, (.12, -.2, .2), 1)
@game
def fire():
    r, w, y = globals()['shine']('#E4483A'), c('#FFF4E4', .45, .3), globals()['shine']('#F7B733'); L = []
    body = surf('tube', lambda u, v: (.145 * cos(2 * pi * u), .145 * sin(2 * pi * u), .5 * v), painted('stripes', .35, .5, .1), 200, 110); paint(body, lambda x, y_, z: mixc('#E4483A', '#FFF4E4', step(-.12, .12, sin((math.atan2(y_, x) + z * 8.0) * 2)))); L.append(turn([(0, 0), (.14, 0), (.14, .01), (0, .01)], r, .004)); L.append(body)
    L.append(turn([(0, .5), (.2, .5), (.205, .515), (.012, .8), (0, .8)], y, .02)); L.append(kit.ball('tip', .034, r, (0, 0, .81), n=30)); L.append(tube('stick', [(.0, .1, .22), (.0, .1, -.42)], .022, c('#C8955A', .7), 14, 4)); L.append(tube('fuse', [(0, 0, 0), (.03, -.02, -.08), (-.02, -.03, -.14)], .012, c('#6B4A34', .8), 12, 4)); group(L, (-.1, 0, .32), (0, .42, 0))
    def star(x, z, s, col, a): slab([(s * (1 if i % 2 == 0 else .46) * cos(i * pi / 5 + a), s * (1 if i % 2 == 0 else .46) * sin(i * pi / 5 + a)) for i in range(10)], .05, .018, globals()['shine'](col), (x, -.16, z), (pi / 2, 0, 0))
    star(-.36, .86, .115, '#F7B733', .3); star(.42, .52, .09, '#4FA7E8', .1); star(.4, .16, .07, '#F07FA6', .5); star(-.42, .46, .065, '#5CC08B', .2)
if __name__ == '__main__':
    OUT, PX, N, WHAT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    for q in (list(G) if WHAT == 'all' else WHAT.split(',')):
        try: scene(); G[q](); shoot(f'{OUT}/{q}.png', PX, PX, N); print('done', q, flush=True)
        except Exception as e: import traceback; print('FAILED', q, repr(e), traceback.format_exc()[-700:], flush=True)
