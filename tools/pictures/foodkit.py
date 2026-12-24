# foodkit.py : shapes shared by the foods. Everything stands on z=0, its front looks towards -y; the picture shows 1.24 units.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
from kit import _rnd as rnd
import kit
def c(col, rough=.42, coat=.18, sss=.16, **k): return mat('c%s%.2f%.2f%s' % (col, rough, coat, sorted(k.items())), col, rough, coat=coat, sss=sss, **k)
def shine(col, **k): return c(col, .25, .7, .1, **k)
def soft(P, r=.025, k=5):
    out = [tuple(P[0])]
    for i in range(1, len(P) - 1):
        a, b, d = (Vector(q) for q in P[i - 1:i + 2]); u, v = a - b, d - b; q = min(r, u.length * .48, v.length * .48); s = b + u.normalized() * q; e = b + v.normalized() * q
        for j in range(k + 1): t = j / k; out.append(tuple(s * (1 - t) ** 2 + b * 2 * t * (1 - t) + e * t * t))
    return out + [tuple(P[-1])]
def turn(P, m, r=.025, at=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), n=72): return lathe('t', soft(P, r), m, at, n, scale, rot, 0)
def band(r0, r1, z0, z1, m, eps=.004, at=(0, 0, 0), nv=6): return surf('band', lambda u, v: ((r0 + (r1 - r0) * v + eps) * cos(2 * pi * u), (r0 + (r1 - r0) * v + eps) * sin(2 * pi * u), z0 + (z1 - z0) * v), m, 120, nv, at)
def heart(s): return [(s * 16 * sin(t) ** 3 / 32, s * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t) + 2) / 32) for t in (2 * pi * i / 60 for i in range(60))][::-1]
def circ(a, b=None, n=48): b = b or a; return [(a * cos(2 * pi * i / n), b * sin(2 * pi * i / n)) for i in range(n)]
def drop(s): return [(s * .36 * sin(t) * (1 - cos(t)) ** .9 / 1.4, s * (.5 * cos(t))) for t in (2 * pi * i / 48 for i in range(48))][::-1]
def leafP(s): return [(s * .5 * cos(t), s * .24 * sin(t) * (1 - .3 * cos(t))) for t in (2 * pi * i / 40 for i in range(40))]
def turned(P, a): return [(x * cos(a) - z * sin(a), x * sin(a) + z * cos(a)) for x, z in P]
def decal(P, r, z, m, eps=.007, lift=.006, dx=0, at=(0, 0, 0), K=7):
    """A raised sign on a round thing of radius r, or on a flat front at y=-r when r is negative."""
    V, F = [], []; n = len(P)
    for k in range(K):
        s = 1 - k / K; e = eps + lift * (1 - (s - .0) ** 6)
        for x, q in P:
            x, q = x * s + dx, q * s
            if r > 0: a = x / r; V.append((sin(a) * (r + e), -cos(a) * (r + e), z + q))
            else: V.append((x, r - e, z + q))
    for k in range(K - 1):
        for i in range(n): a = k * n + i; b = k * n + (i + 1) % n; F.append((a, b, b + n, a + n))
    F.append(tuple(range((K - 1) * n, K * n))); return obj('decal', V, F, m, to=None) if at == (0, 0, 0) else shift(obj('decal', V, F, m), at)
def shift(o, at): o.location = at; return o
def slab(P, h, bevel, m, at=(0, 0, 0), rot=(0, 0, 0), res=4, holes=()):
    """A flat thing cut out along P (x, y) and as thick as h, with soft edges; it lies on z=0."""
    cu = bpy.data.curves.new('s', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = h / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = res; cu.offset = -bevel
    for Q in (P, *holes):
        s = cu.splines.new('POLY'); s.points.add(len(Q) - 1); s.use_cyclic_u = True
        for i, p in enumerate(Q): s.points[i].co = (p[0], p[1], h / 2, 1)
    o = bpy.data.objects.new('s', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); mo = bpy.data.objects.new('slab', me); bpy.context.scene.collection.objects.link(mo); mo.location = at; mo.rotation_euler = rot
    me.transform(__import__('mathutils').Matrix.Translation((0, 0, h / 2)) if min(v.co.z for v in me.vertices) < -1e-4 else __import__('mathutils').Matrix.Identity(4)); lo = min(v.co.z for v in me.vertices); me.transform(__import__('mathutils').Matrix.Translation((0, 0, -lo))); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=.7); return mo
def leaf(at, az, el, l=.2, w=.1, col='#5E9A48', bend=.3, roll=0): return leafy('leaf', l, w, c(col, .5, .1, .25), at, (roll, -el, az), bend, .16)
def stem(P, r, col='#6E8B45'): return tube('stem', P, r, c(col, .6, 0, .1), 14, 5)
def carton(paintf, sign=None, cap=None, straw=False, h=.62, w=.5, d=.44):
    m = painted('carton', .5, .12, .08); b = rbox('b', w, d, h, .022, m, n=70); paint(b, paintf); t = h + .2; e = .012; a, q = w / 2 - .004, d / 2 - .004; V = [(-a, -q, h - .01), (a, -q, h - .01), (a, q, h - .01), (-a, q, h - .01), (-a + .012, -e, t), (a - .012, -e, t), (a - .012, e, t), (-a + .012, e, t), (-a + .012, -e, t + .085), (a - .012, -e, t + .085), (a - .012, e, t + .085), (-a + .012, e, t + .085)]
    F = [(0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7), (4, 5, 9, 8), (6, 7, 11, 10), (5, 6, 10, 9), (7, 4, 8, 11), (8, 9, 10, 11), (0, 3, 2, 1)]; g = obj('gable', V, F, m, False); paint(g, paintf); x = g.modifiers.new('b', 'BEVEL'); x.width = .012; x.segments = 4; x.harden_normals = True
    if sign: sign(-d / 2)
    if cap: at = (.0, -.128, h + .098); turn([(0, 0), (.075, 0), (.075, .05), (.065, .06), (0, .06)], c(cap, .4, .3), .01, at, (.86, 0, 0))
    if straw:
        s = tube('straw', [(.1, .06, h + .1), (.1, .06, h + .33), (.12, .05, h + .4), (.26, .0, h + .46)], .021, painted('straw', .4, .3), 24, 40); paint(s, lambda x, y, z: '#E4574B' if sin((z * 1 + x * 1.2) * 62 + math.atan2(y - .06, x - .1) * .8) > 0 else '#FFF6EA')
def bottle(P, m, cap=None, capz=.9, capr=.07, caph=.07, r=.03): 
    b = turn(P, m, r)
    if cap: turn([(0, capz), (capr, capz), (capr * 1.02, capz + caph * .8), (capr * .9, capz + caph), (0, capz + caph)], cap, .012)
    return b
def jar(col, lid, r=.27, h=.5, fill=None, glass=None, sign=None, label='#FFF6E6'):
    if fill: fill()
    else: turn([(0, .02), (r - .02, .02), (r - .012, h - .06), (r * .8, h - .01), (0, h - .01)], col, .05)
    turn([(0, 0), (r, 0), (r + .006, .05), (r + .006, h - .1), (r * .86, h), (r * .84, h + .05), (0, h + .05)], glass or clear('jar', '#FFFFFF', .04, .42, .06), .05)
    turn([(0, h + .02), (r * .93, h + .02), (r * .95, h + .04), (r * .95, h + .11), (r * .88, h + .13), (0, h + .135)], lid, .015)
    if label: band(r + .006, r + .006, .11, h - .15, c(label, .7, 0, .05), .004)
    if sign: sign(r + .012)
def bowl(m, r=.4, h=.3): return turn([(0, 0), (r * .42, 0), (r * .46, .03), (r * .8, h * .42), (r, h), (r * .975, h + .012), (r * .94, h - .01), (r * .72, h * .5), (0, h * .4)], m, .03)
def mound(n, r, z, h, make):
    for i in range(n):
        a = i * 2.39996; q = math.sqrt((i + .5) / n); make(q * r * cos(a), q * r * sin(a), z + h * (1 - q * q))
def tilt(L, a=.9, at=(0, .1, 0)): return group(L, at, (a, 0, 0))
def all_(): return [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.parent]
def scene():
    s = new(); s.render.threads_mode = 'FIXED'; s.render.threads = 1; sky('#F1EEEA', .55); light('AREA', (-2.4, -3.4, 3.6), (0, 0, .4), 128, 2.0, '#FFF3E2'); light('AREA', (3.0, -3.0, 1.6), (0, 0, .4), 34, 2.6, '#E8EDF6'); light('AREA', (.6, 2.6, 2.6), (0, 0, .5), 60, 1.6, '#FFFFFF'); light('AREA', (0, -2.6, -.6), (0, 0, .4), 12, 2, '#FFEBD2')
    el = .17; D = 6; camera((0, -D * cos(el), .52 + D * sin(el)), (0, 0, .52), 1.24, D); return s
