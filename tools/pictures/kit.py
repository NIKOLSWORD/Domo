# kit.py : small tools for building soft clay-like things in Blender. x to the right, z up, the camera looks along +y.
import sys
import bpy, bmesh, math, time
from mathutils import Vector
pi, sin, cos = math.pi, math.sin, math.cos
def new():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Standard'
    s.cycles.use_denoising = True
    try: s.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception as e: print('no denoiser', e); s.cycles.use_denoising = False
    s.cycles.max_bounces = 8; s.cycles.transparent_max_bounces = 16; s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False; s.cycles.sample_clamp_indirect = 4; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; return s
def lin(h):
    h = h.lstrip('#'); return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (1,)
def mat(name, colour, rough=.5, metal=0, coat=0, sss=0, trans=0, ior=1.45, emit=None, glow=1, bump=0, bsize=60, sheen=0, alpha=1, spec=.5, tint=None):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; I = b.inputs; I['Base Color'].default_value = lin(colour) if isinstance(colour, str) else colour; I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .18; I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.06, .05, .045); I['Subsurface Scale'].default_value = .6; I['Transmission Weight'].default_value = trans; I['IOR'].default_value = ior; I['Sheen Weight'].default_value = sheen; I['Alpha'].default_value = alpha; I['Specular IOR Level'].default_value = spec
    if emit: I['Emission Color'].default_value = lin(emit); I['Emission Strength'].default_value = glow
    if bump:
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = bsize; t.inputs['Detail'].default_value = 3; u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .01; c = N.new('ShaderNodeTexCoord'); L.new(c.outputs['Object'], t.inputs['Vector']); L.new(t.outputs['Fac'], u.inputs['Height']); L.new(u.outputs['Normal'], I['Normal'])
    return m
def obj(name, V, F, m, smooth=True, to=None):
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.validate(); o = bpy.data.objects.new(name, me); (to or bpy.context.scene.collection).objects.link(o); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return o
def outline(w, h, r, n=14):
    """A rounded rectangle around the middle, counter-clockwise from the lower right; r: one radius or (top left, top right, lower right, lower left)."""
    R = (r,) * 4 if not hasattr(r, '__len__') else r; tl, tr, br, bl = [min(max(q, 1e-4), w / 2, h / 2) for q in R]; P = []
    for (cx, cz, q, a0) in ((w / 2 - br, -h / 2 + br, br, -pi / 2), (w / 2 - tr, h / 2 - tr, tr, 0), (-w / 2 + tl, h / 2 - tl, tl, pi / 2), (-w / 2 + bl, -h / 2 + bl, bl, pi)):
        for i in range(n + 1): a = a0 + pi / 2 * i / n; P.append((cx + q * cos(a), cz + q * sin(a)))
    return P
def rings(name, L, m, close=True, at=(0, 0, 0), first=False):
    """Skins a row of outlines: L = [(points, y)]; the last one is filled, the first too when asked."""
    V, F = [], []; n = len(L[0][0])
    for P, y in L: V += [(p[0] + at[0], (y[i] if hasattr(y, '__len__') else y) + at[1], p[1] + at[2]) for i, p in enumerate(P)]
    for k in range(len(L) - 1):
        for i in range(n): a = k * n + i; b = k * n + (i + 1) % n; F.append((a, b, b + n, a + n))
    if close: F.append(tuple(range((len(L) - 1) * n, len(L) * n)))
    if first: F.append(tuple(range(n))[::-1])
    return obj(name, V, F, m)
def inset(w, h, R, d): R = (R,) * 4 if not hasattr(R, '__len__') else R; return outline(w - 2 * d, h - 2 * d, [max(q - d, .004) for q in R])
def pillow(name, w, h, dp, R, rz, m, at=(0, 0, 0), bulge=0, back=None, n=9, k=22):
    """A block whose front (towards -y) is rolled over its edge and slightly domed, like an enamel door."""
    back = rz * .35 if back is None else back; L = [(inset(w, h, R, back * (1 - sin(pi / 2 * i / 4))), dp / 2 - back * (1 - cos(pi / 2 * i / 4))) for i in range(5)][::1]
    L = [(inset(w, h, R, back), dp / 2)] + [(inset(w, h, R, back * (1 - sin(pi / 2 * i / 4))), dp / 2 - back * (1 - cos(pi / 2 * i / 4))) for i in range(1, 5)]
    for i in range(n + 1): a = pi / 2 * i / n; L.append((inset(w, h, R, rz * (1 - cos(a))), -dp / 2 + rz * (1 - sin(a))))
    lim = min(w, h) / 2 - rz
    for i in range(1, k + 1):
        t = i / k; d = rz + lim * .985 * t; P = inset(w, h, R, d); L.append((P, [-dp / 2 - bulge * (1 - (2 * p[0] / w) ** 2) * (1 - (2 * p[1] / h) ** 2) for p in P]))
    return rings(name, L, m, True, at, True)
def cavity(name, w, h, dp, R, m, at=(0, 0, 0), taper=.02, r=.07):
    """The inside of a cupboard: open towards the camera."""
    L = [(inset(w, h, R, taper * i / 8), dp * i / 8 * (1 - r / dp)) for i in range(9)]
    for i in range(1, 9): a = pi / 2 * i / 8; L.append((inset(w, h, R, taper + r * (1 - cos(a))), dp - r + r * sin(a)))
    for i in range(1, 7): L.append((inset(w, h, R, taper + r + (min(w, h) / 2 - taper - r) * .98 * i / 6), dp))
    return rings(name, L, m, True, at)
def frame(name, outs, dp, bevel, m, at=(0, 0, 0), res=5):
    """A flat plate with holes and rounded edges: the first outline is the outside, the others are holes; each (points, dx, dz)."""
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = dp / 2 - bevel; c.bevel_depth = bevel; c.bevel_resolution = res; c.offset = -bevel
    for P, dx, dz in outs:
        s = c.splines.new('POLY'); s.points.add(len(P) - 1); s.use_cyclic_u = True
        for i, p in enumerate(P): s.points[i].co = (p[0] + dx, p[1] + dz, 0, 1)
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (pi / 2, 0, 0); o.location = at; c.materials.append(m); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); mo = bpy.data.objects.new(name, me); mo.matrix_world = o.matrix_world.copy(); bpy.context.scene.collection.objects.link(mo); mo.rotation_euler = o.rotation_euler; mo.location = o.location; bpy.data.objects.remove(o)
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=.6); return mo
def lathe(name, P, m, at=(0, 0, 0), n=48, scale=(1, 1, 1), rot=(0, 0, 0), smooth=3):
    """Turns a profile [(radius, height)] around the upright axis; the profile is rounded with a spline."""
    if smooth: P = spline(P, smooth)
    V, F = [], []
    for r, z in P: V += [(max(r, 1e-5) * cos(2 * pi * i / n), max(r, 1e-5) * sin(2 * pi * i / n), z) for i in range(n)]
    for k in range(len(P) - 1):
        for i in range(n): a = k * n + i; b = k * n + (i + 1) % n; F.append((a, b, b + n, a + n))
    F.append(tuple(range(n))[::-1]); F.append(tuple(range((len(P) - 1) * n, len(P) * n))); o = obj(name, V, F, m); o.location = at; o.scale = scale; o.rotation_euler = rot; return o
def spline(P, k=4, closed=False):
    out = []; n = len(P); g = (lambda i: P[i % n]) if closed else (lambda i: P[max(0, min(n - 1, i))])
    for i in range(n if closed else n - 1):
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for j in range(k): t = j / k; out.append(tuple(.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3) for p, q, r, s in zip(a, b, c, d)))
    if not closed: out.append(tuple(P[-1]))
    return out
def tube(name, P, r, m, n=20, k=6, at=(0, 0, 0)):
    """A bent rod through points; r may be a list of radii."""
    R = r if hasattr(r, '__len__') else [r] * len(P); Q = spline([tuple(p) + (q,) for p, q in zip(P, R)], k); V, F = [], []; up = Vector((0, 1, 0))
    for i, q in enumerate(Q):
        a = Vector(Q[max(0, i - 1)][:3]); b = Vector(Q[min(len(Q) - 1, i + 1)][:3]); t = (b - a).normalized(); u = t.cross(up) if not i else u - t * u.dot(t); u = (u if u.length > 1e-4 else t.cross(Vector((0, 0, 1)))).normalized(); v = t.cross(u)  # carried along, so that a bend never twists it
        for j in range(n): c = 2 * pi * j / n; p = Vector(q[:3]) + (u * cos(c) + v * sin(c)) * q[3]; V.append(tuple(p + Vector(at)))
    for i in range(len(Q) - 1):
        for j in range(n): a = i * n + j; b = i * n + (j + 1) % n; F.append((a, b, b + n, a + n))
    F.append(tuple(range(n))[::-1]); F.append(tuple(range((len(Q) - 1) * n, len(Q) * n))); return obj(name, V, F, m)
def ball(name, r, m, at=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), n=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=n // 2, radius=r, location=at, rotation=rot, scale=scale); o = bpy.context.object; o.name = name; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def light(kind, at, look, power, size=1, colour='#FFFFFF', sy=None, shape=None):
    d = bpy.data.lights.new('l', kind); d.energy = power; d.color = lin(colour)[:3]
    if kind == 'AREA': d.shape = shape or ('RECTANGLE' if sy else 'DISK'); d.size = size; d.size_y = sy or size
    elif kind != 'SUN': d.shadow_soft_size = size
    o = bpy.data.objects.new('l', d); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); return o
def sky(colour, power=1): b = bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value = lin(colour); b.inputs[1].default_value = power
def camera(at, look, width, dist, shift=(0, 0)):
    """width: how many units fill the picture across at the distance dist."""
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.lens = 36 * dist / width; c.shift_x, c.shift_y = shift; c.clip_start = .05; bpy.context.scene.camera = o; return o
def shoot(path, w, h, samples=64):
    s = bpy.context.scene; s.render.resolution_x = int(w); s.render.resolution_y = int(h); s.render.resolution_percentage = 100; s.cycles.samples = samples; s.render.filepath = path; t = time.time(); bpy.ops.render.render(write_still=True); print('PICTURE', path.split('/')[-1], w, h, round(time.time() - t, 1), 's', flush=True)

# ---------- more tools: painted surfaces, rounded boxes, free surfaces, clear plastic ----------
import random as _rnd
def painted(name, rough=.5, coat=0, sss=.1, bump=0, bsize=60, sheen=0, spec=.5, trans=0):
    """A material that takes its colour from the paint on the mesh."""
    m = bpy.data.materials.get(name)
    if m: return m
    m = mat(name, '#FFFFFF', rough, coat=coat, sss=sss, bump=bump, bsize=bsize, sheen=sheen, spec=spec, trans=trans); N = m.node_tree.nodes; a = N.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; m.node_tree.links.new(a.outputs['Color'], N['Principled BSDF'].inputs['Base Color']); return m
def paint(o, f):
    """f(x, y, z) gives '#RRGGBB' or a linear triple for every point, in the thing's own space."""
    me = o.data; a = me.color_attributes.get('Col') or me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); L = []
    for v in me.vertices: c = f(*v.co); L += list(lin(c) if isinstance(c, str) else (*c[:3], 1))
    a.data.foreach_set('color', L); return o
def mixc(a, b, k): a = lin(a)[:3] if isinstance(a, str) else a; b = lin(b)[:3] if isinstance(b, str) else b; k = max(0, min(1, k)); return tuple(p + (q - p) * k for p, q in zip(a, b))
def step(a, b, x): k = max(0, min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k)
def rbox(name, w, d, h, r, m, at=(0, 0, 0), rot=(0, 0, 0), n=40, shape=None):
    """A rounded box standing on z=0 with a fine grid, so that it can be painted; shape(x,y,z) may bend it."""
    V, F, ix = [], [], {}; a, b, c = w / 2, d / 2, h / 2
    def add(p):
        k = tuple(round(q * n) for q in p)
        if k in ix: return ix[k]
        q = (p[0] * a, p[1] * b, p[2] * c); i = [max(-(s - r), min(s - r, t)) for s, t in zip((a, b, c), q)]; e = [t - j for t, j in zip(q, i)]; l = math.sqrt(sum(t * t for t in e)) or 1; o = [j + r * t / l for j, t in zip(i, e)]; o[2] += c; V.append(tuple(shape(*o)) if shape else tuple(o)); ix[k] = len(V) - 1; return ix[k]
    for ax in range(3):
        for s in (-1, 1):
            for i in range(n):
                for j in range(n):
                    Q = []
                    for u, v in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)): p = [0, 0, 0]; p[ax] = s; p[(ax + 1) % 3] = -1 + 2 * u / n; p[(ax + 2) % 3] = -1 + 2 * v / n; Q.append(add(p))
                    if len(set(Q)) > 2: F.append(tuple(Q))
    o = obj(name, V, F, m); o.location = at; o.rotation_euler = rot; return o
def surf(name, f, m, nu=96, nv=64, at=(0, 0, 0), rot=(0, 0, 0), closed=True, scale=(1, 1, 1)):
    """A skin from f(u, v) with u around (0..1) and v from bottom to top (0..1)."""
    V = [tuple(f(i / nu, j / nv)) for j in range(nv + 1) for i in range(nu if closed else nu + 1)]; k = nu if closed else nu + 1; F = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(nv) for i in range(nu)]; o = obj(name, V, F, m); o.location = at; o.rotation_euler = rot; o.scale = scale; return o
def fruit(name, P, m, lobes=0, deep=0, at=(0, 0, 0), rot=(0, 0, 0), nu=120, scale=(1, 1, 1), wob=None, k=6):
    """A turned profile whose radius may swell and shrink around (lobes) or freely (wob(a, t))."""
    Q = spline(P, k); L = len(Q) - 1
    def f(u, v): q = Q[round(v * L)]; a = 2 * pi * u; t = v; r = q[0] * (1 - deep * (.5 - .5 * cos(lobes * a)) ** 2 if lobes else 1) * (wob(a, t) if wob else 1); return (r * cos(a), r * sin(a), q[1])
    return surf(name, f, m, nu, L, at, rot, True, scale)
def leafy(name, l, w, m, at=(0, 0, 0), rot=(0, 0, 0), bend=.25, fold=.12, tip=1.6, thick=.012, n=22):
    """A leaf along +x with a soft fold; painted with lighter veins if the material is a painted one."""
    V, F = [], []
    for s in (1, -1):
        for i in range(n + 1):
            t = i / n; h = w * (sin(pi * t ** (1 / tip)) ** .8) / 2 + .002
            for j in range(9): q = -1 + j / 4; V.append((l * t, h * q, -bend * l * t * t + fold * h * abs(q) * 2 + s * thick * (1 - q * q) * sin(pi * min(1, t * 1.02 + .02)) ** .5))
    k = 9; e = (n + 1) * k
    for i in range(n):
        for j in range(8): a = i * k + j; F += [(a, a + 1, a + k + 1, a + k), (e + a, e + a + k, e + a + k + 1, e + a + 1)]
    o = obj(name, V, F, m); o.location = at; o.rotation_euler = rot; return o
def clear(name, colour, a=.14, edge=.55, rough=.12):
    """Thin clear plastic: you see through it, its edges catch the light."""
    m = bpy.data.materials.get(name)
    if m: return m
    m = mat(name, colour, rough, spec=.8); N = m.node_tree.nodes; L = m.node_tree.links; w = N.new('ShaderNodeLayerWeight'); w.inputs['Blend'].default_value = .35; r = N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = a; r.inputs['To Max'].default_value = edge; L.new(w.outputs['Facing'], r.inputs['Value']); L.new(r.outputs['Result'], N['Principled BSDF'].inputs['Alpha']); return m
def cut(o, *K):
    """Cuts other things out of this one."""
    for k in K: b = o.modifiers.new('b', 'BOOLEAN'); b.object = k; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.use_self = False
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
    for k in K: bpy.data.objects.remove(k)
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=.7); return o
def group(L, at=(0, 0, 0), rot=(0, 0, 0), scale=1):
    e = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(e)
    for o in L: o.parent = e
    e.location = at; e.rotation_euler = rot; e.scale = (scale,) * 3; return e
