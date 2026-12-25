# coats.py <folder with the cut-out figures> <folder with the maps of coats.mjs> <out folder> <name …>
# Paints an animal's coat from its drawing: every spot is looked up in the view that shows it best, the light of the drawing is taken off
# (the app has its own), eyes, beak and wings are left out, and what no view shows is filled in from around it.
import sys, json, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
hexc = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float)
from sheets import SHEETS

def fill(img, ok):
    """What is missing takes the colour of its surroundings, from coarse to fine."""
    L = [(img * ok[..., None], ok.astype(float))]
    while max(L[-1][1].shape) > 1:
        c, w = L[-1]; h2, w2 = (w.shape[0] + 1) // 2, (w.shape[1] + 1) // 2; C = np.zeros((h2, w2, 3)); W = np.zeros((h2, w2))
        for dy in (0, 1):
            for dx in (0, 1): a = c[dy::2, dx::2]; b = w[dy::2, dx::2]; C[:a.shape[0], :a.shape[1]] += a; W[:b.shape[0], :b.shape[1]] += b
        k = np.maximum(W, 1e-9); f = np.minimum(W, 1.); L.append((C / k[..., None] * f[..., None], f))
    c, w = L[-1]; up = c / np.maximum(w, 1e-9)[..., None]
    for c, w in reversed(L[:-1]):
        z = np.stack([nd.zoom(up[..., k], (c.shape[0] / up.shape[0], c.shape[1] / up.shape[1]), order=1, grid_mode=True, mode='nearest') for k in range(3)], -1); up = c + z * (1 - np.minimum(w, 1))[..., None]
    return np.where(ok[..., None], img, up)

def harm(N):
    x, y, z = N[..., 0], N[..., 1], N[..., 2]; return np.stack([x, y, z, x * y, y * z, x * z, x * x - y * y, 3 * z * z - 1], -1)

def main(cut, maps, out, name):
    S = SHEETS[name]; U = S['unit']; info = json.load(open(f'{maps}/{name}.json')); pal = np.array([hexc(c) for c in S['colours']]); W, H = info['size']
    views = {}
    for v, (k, cx, g, ox) in S['views'].items():
        im = np.asarray(Image.open(f'{cut}/{name}-{k}.png')).astype(float); a = im[..., 3] > 200; d = Image.new('L', (im.shape[1], im.shape[0]), 0); D = ImageDraw.Draw(d)
        for poly in S['hide'].get(v, []): D.polygon([(cx + x * U, g - y * U) for x, y in poly], fill=255)
        hid = np.asarray(d) > 0; dark = (im[..., :3].max(2) < S.get('ink', 88)) & a
        if 'eyes' in S:
            box = np.zeros_like(a)
            for x0, y0, x1, y1 in S['eyes'].get(v, []): box[int(g - y1 * U):int(g - y0 * U), int(cx + x0 * U):int(cx + x1 * U)] = True
            eye = nd.binary_dilation(dark & box, iterations=S.get('grow', 7)); hid |= eye
        else: eye = np.zeros_like(a)
        ok = nd.binary_erosion(a, iterations=5) & ~hid; full = fill(im[..., :3], ok)
        if eye.any():  # where an eye was, the skin goes on with the hair of a place nearby
            fine = im[..., :3] - np.stack([nd.gaussian_filter(im[..., q], 5) for q in range(3)], -1); dx, dy = S.get('hair', (0, -.1)); m = nd.gaussian_filter(eye.astype(float), 2)[..., None]; full = full + np.roll(fine, (round(dy * U), -round(dx * U)), (0, 1)) * m; ok = ok | eye
        views[v] = dict(im=full, ok=ok, cx=cx, g=g, ox=ox)
    T = []
    for part, C in info['parts'].items():
        for side in 'fb':
            n = 2 * int(C[side][2] * 1.5 + .5) + 4; T.append(dict(part=part, side=side, n=n, m=np.fromfile(f'{maps}/{name}-{part}-{side}.f32', np.float32).reshape(n, n, 6).astype(float), at=C[side]))
    half = S.get('half', 1)
    def look(v, P, N):
        q = views[v]; x = np.abs(P[..., 0]) * half
        if v == 'front': u, f, z = q['cx'] + (x + q['ox']) * U, N[..., 2], P[..., 2]
        elif v == 'back': u, f, z = q['cx'] - (x + q['ox']) * U, -N[..., 2], -P[..., 2]
        else: u, f, z = q['cx'] + (q['ox'] - P[..., 2]) * U, np.abs(N[..., 0]), np.abs(P[..., 0])
        return u, q['g'] - P[..., 1] * U, f, z
    # what lies in front of what
    cell = .012; depth = {}
    for v in views:
        Z = np.full((160, 200), -9.)
        for t in T:
            P, N = t['m'][..., :3], t['m'][..., 3:]; u, w, f, z = look(v, P, N); i = np.clip(((w - views[v]['g']) / U / cell + 130).astype(int), 0, 159); j = np.clip(((u - views[v]['cx']) / U / cell + 100).astype(int), 0, 199); np.maximum.at(Z, (i, j), z)
        depth[v] = nd.grey_closing(Z, (3, 3))
    res = {}
    for v in views:
        X = []; Y = []; K = []
        for t in T:
            P, N = t['m'][..., :3], t['m'][..., 3:]; u, w, f, z = look(v, P, N); q = views[v]; i = np.clip(((w - q['g']) / U / cell + 130).astype(int), 0, 159); j = np.clip(((u - q['cx']) / U / cell + 100).astype(int), 0, 199); seen = z > depth[v][i, j] - .035
            c = np.stack([nd.map_coordinates(q['im'][..., k], [w - .5, u - .5], order=1, mode='nearest') for k in range(3)], -1); good = nd.map_coordinates(q['ok'].astype(float), [w - .5, u - .5], order=1, mode='constant') > .9
            chroma = c / np.maximum(c.sum(-1, keepdims=True), 1); pc = pal / pal.sum(1, keepdims=True); lum = c.mean(-1); pl = pal.mean(1); dist = ((chroma[..., None, :] - pc) ** 2).sum(-1) * 900 + ((lum[..., None] - pl) / 255) ** 2 * S.get('light', 1.2); cls = dist.argmin(-1)
            M = np.eye(3); 
            Nv = N.copy(); Nv[..., 0] = np.abs(N[..., 0]) * half; lo, hi = S.get('span', {}).get(t['part'], (-9, 9)); own = (P[..., 1] > lo) & (P[..., 1] < hi); t[v] = dict(c=c, good=good & seen & own, f=f, cls=cls, N=Nv); g = t[v]['good'] & (f > .25); X.append(harm(Nv[g])); Y.append(np.log(np.maximum(c[g].mean(-1), 8))); K.append(cls[g])
        X, Y, K = np.concatenate(X), np.concatenate(Y), np.concatenate(K); n = len(pal)
        if len(Y) < 50: res[v] = None; continue
        A = np.concatenate([X, np.eye(n)[K]], 1); w = np.ones(len(Y))
        for _ in range(4):
            sol = np.linalg.lstsq(A * w[:, None], Y * w, rcond=None)[0]; r = Y - A @ sol; w = 1 / np.maximum(np.abs(r) / .08, 1)
        ref = np.array(S.get('facing', {}).get(v, dict(front=[0, .35, .94], side=[half * .94, .35, 0], back=[0, .35, -.94])[v])); res[v] = (sol, harm(ref) @ sol[:8]); print(name, v, 'light', np.round(sol[:8], 2), 'colours', np.round(np.exp(sol[8:] + res[v][1])).astype(int), 'left over', round(float(np.std(r)), 3), 'spots', np.bincount(K, minlength=n))
    atlas = np.zeros((H, W, 3)); full = np.zeros((H, W), bool); order = S.get('best', {})
    for t in T:
        num = np.zeros((t['n'], t['n'], 3)); den = np.zeros((t['n'], t['n'])); 
        for v in views:
            if not res[v]: continue
            q = t[v]; sol, base = res[v]; c = q['c'] / np.exp(np.clip(harm(q['N']) @ sol[:8] - base, -.5, .28))[..., None]; turn = q['f'] / np.maximum(np.hypot(q['N'][..., 0], q['N'][..., 2]), 1e-3); k = ss(*S.get('least', (.38, .58)), turn) * ss(.12, .3, q['f']) * np.exp(S.get('sharp', 7) * (q['f'] - 1 + S.get('trust', {}).get(v, 0))) * q['good']; num += c * k[..., None]; den += k
        ok = den > 1e-6; c = fill(num / np.maximum(den, 1e-9)[..., None], ok); x, y, r = t['at']
        if 'paint' in S:  # plain colours by a rule, only the fine hair from the drawing
            blur = lambda a: nd.gaussian_filter(a, S.get('soft', 5)); w = np.maximum(blur(ok.astype(float)), 1e-3); hair = np.where(ok, c.mean(-1), 0); hair = np.where(ok, hair / np.maximum(blur(hair) / w, 1), 1); far = ss(1, 6, nd.distance_transform_edt(ok)); hair = 1 + (np.clip(hair, .72, 1.3) - 1) * far; c = S['paint'](t['part'], *[t['m'][..., q] for q in range(3)]) * hair[..., None] ** S.get('detail', 1)
        if 'base' in S: c = c + (S['base'](t['part'], *[t['m'][..., q] for q in range(3)]) - c) * ss(0, S.get('reach', 9), nd.distance_transform_edt(~ok))[..., None]  # far from everything drawn: a colour by rule
        if S.get('parting', 1) and t['m'][t['n'] // 2, t['n'] // 2, 2] < 0: c = parting(c)  # seen from behind
        if 'retouch' in S: c = S['retouch'](t['part'], c, *[t['m'][..., q] for q in range(3)])
        o = r + 2; e = t['n'] // 2 - o; atlas[y - o:y + o, x - o:x + o] = c[e:-e, e:-e]; full[y - o:y + o, x - o:x + o] = True; t['ok'] = ok
    for part, spec in S.get('flat', {}).items():  # wings and ears: cut straight out of a view
        x, y, w, h = info['coat'][part]; k, cx, g = spec['view']; im = np.asarray(Image.open(f'{cut}/{name}-{k}.png')).astype(float); un = spec.get('unit', U); piece = info['cuts'][part]; (x0, y0), (x1, y1) = piece['box']; sx = -1 if spec.get('flip') else 1; mx, my = spec.get('shift', (0, 0)); jj = (np.arange(w) + .5) / w * (x1 - x0) + x0; ii = y1 - (np.arange(h) + .5) / h * (y1 - y0); J, I = np.meshgrid(cx + (sx * jj + mx) * un, g - (ii + my) * un); d = Image.new('L', (im.shape[1], im.shape[0]), 0); ImageDraw.Draw(d).polygon([(cx + (sx * a + mx) * un, g - (b + my) * un) for a, b in piece['line']], fill=255); dd = ImageDraw.Draw(d); [dd.polygon([(cx + a * un, g - b * un) for a, b in q], fill=0) for q in spec.get('hide', [])]; ok = nd.binary_erosion((np.asarray(d) > 0) & (im[..., 3] > 200), iterations=spec.get('in', 9))
        c = fill(im[..., :3], ok); lum = c.mean(-1); soft = nd.gaussian_filter(np.where(ok, lum, 0), 38) / np.maximum(nd.gaussian_filter(ok.astype(float), 38), 1e-3); c = fill(c * (np.median(lum[ok]) / np.maximum(soft, 20))[..., None] ** spec.get('even', .75), ok); c = np.stack([nd.map_coordinates(nd.gaussian_filter(c[..., q], .8), [I - .5, J - .5], order=1, mode='nearest') for q in range(3)], -1)
        if 'tint' in spec: l = c.mean(-1, keepdims=True); m = np.median(l); c = hexc(spec['tint']) * np.clip(l / m, .6, 1.35) ** spec.get('deep', .8)
        atlas[y:y + h, x:x + w] = c * (lambda a, b: (a + (b - a) * np.linspace(1, 0, h)[:, None])[:, None, :])(*[np.array(q, float) for q in spec.get('lift', ([1, 1, 1], [1, 1, 1]))]); full[y:y + h, x:x + w] = True
    for part, spec in S.get('strip', {}).items():  # a tail: along its middle line, from the root to the tip
        x, y, w, h = info['coat'][part]; k, cx, g = spec['view']; im = np.asarray(Image.open(f'{cut}/{name}-{k}.png')).astype(float); L = np.array(spec['line'], float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(L[:, :2], axis=0).T))]; from scipy.interpolate import CubicSpline as CS; q = CS(t, L, axis=0); u = (np.arange(w) + .5) / w * t[-1]; P = q(u); d = q(u, 1)[:, :2]; d /= np.hypot(d[:, 0], d[:, 1])[:, None]; v = ((np.arange(h) + .5) / h * 2 - 1) * spec.get('wide', .82)
        X = P[:, 0] - d[:, 1] * P[:, 2] * v[:, None]; Y = P[:, 1] + d[:, 0] * P[:, 2] * v[:, None]; I = g - Y * U; J = cx + X * U; ok = nd.map_coordinates(nd.binary_erosion(im[..., 3] > 200, iterations=6).astype(float), [I - .5, J - .5], order=1) > .9; c = np.stack([nd.map_coordinates(im[..., n], [I - .5, J - .5], order=1, mode='nearest') for n in range(3)], -1); c = fill(c, ok)
        lum = c.mean(-1); prof = nd.gaussian_filter1d(np.median(lum / np.maximum(np.median(lum, 0), 1), 1), 2); c = c / (prof / np.median(prof))[:, None, None] ** spec.get('even', .9)
        if 'tip' in spec: at, col = spec['tip']; q = ss(at - .012, at + .012, (np.arange(w) + .5) / w + .006 * np.sin(np.arange(h) * 1.1)[:, None])[..., None]; c = c + (np.array(col) * (lum / nd.gaussian_filter(lum, 6))[..., None] ** .5 - c) * q
        atlas[y:y + h, x:x + w] = c; full[y:y + h, x:x + w] = True
    atlas = fill(atlas, full) * np.array(S.get('gain', [1, 1, 1])); os.makedirs(out, exist_ok=True); im = Image.fromarray(atlas.clip(0, 255).astype(np.uint8)); im.save(f'{out}/coat-{name}.png'); im.save(f'{out}/coat-{name}.webp', quality=86, method=6); print(name, im.size, os.path.getsize(f'{out}/coat-{name}.webp') // 1024, 'KB')
    if S.get('show'): pass
def parting(c, w=10):
    """The drawings have a fold down the middle of the back view; on a round head it looks like a seam. Only the brightness of that strip is evened out, the hair stays."""
    m = c.shape[1] // 2; L = nd.gaussian_filter(c, (4, 1.2, 0)); a, b = L[:, m - w - 4:m - w].mean(1), L[:, m + w:m + w + 4].mean(1); u = (np.arange(-w, w) + .5 + w) / (2 * w); want = a[:, None] * (1 - u)[None, :, None] + b[:, None] * u[None, :, None]; k = np.clip(want / np.maximum(L[:, m - w:m + w], 6), .8, 1.9); e = ss(0, .25, np.minimum(u, 1 - u))[None, :, None]; c = c.copy(); c[:, m - w:m + w] *= 1 + (k - 1) * e; return c


for n in sys.argv[4:]: main(*sys.argv[1:4], n)
