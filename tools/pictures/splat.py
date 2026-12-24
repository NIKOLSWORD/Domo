# splat.py : a snowball that hit the glass of the screen, three of them side by side. Needs numpy, scipy and pillow.
# python3 splat.py <picture.webp> <size of one>
import sys; import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as blur, distance_transform_edt as edt, zoom
OUT, N = sys.argv[1], int(sys.argv[2]); S = N * 2; y, x = np.mgrid[0:S, 0:S] / S * 2 - 1
def noise(rng, cells, k=1.0): return zoom(rng.standard_normal((cells + 3, cells + 3)), S / cells, order=3)[:S, :S] * k
def one(seed):
    rng = np.random.default_rng(seed); a = np.arctan2(y, x); r = np.hypot(x, y); edge = .43 + sum(k * np.sin(n * a + rng.uniform(0, 6.28)) for n, k in ((2, .03), (3, .035), (5, .03), (8, .022), (13, .014)))
    F = np.exp(-(r / edge) ** 4 * .7)
    for i in range(15): # what flew on: drops on short necks, the lower ones longer
        t = i / 15 * 6.283 + rng.uniform(-.2, .2); l = rng.uniform(.5, .82) * (1.06 if np.sin(t) > 0 else .92); q = rng.uniform(.028, .07); cx, cy = np.cos(t) * l, np.sin(t) * l; F += 1.15 * np.exp(-(((x - cx) ** 2 + (y - cy) ** 2) / q ** 2) * .7); u = np.clip((x * np.cos(t) + y * np.sin(t)) / l, 0, 1); off = np.abs(-x * np.sin(t) + y * np.cos(t)); F += .9 * np.exp(-(off / (q * (.35 + .9 * (1 - u)))) ** 2) * (x * np.cos(t) + y * np.sin(t) > 0) * (r < l) * (rng.random() < .75)
    for i in range(26): t = rng.uniform(0, 6.283); l = rng.uniform(.5, .95); q = rng.uniform(.008, .022); F += 1.1 * np.exp(-(((x - np.cos(t) * l) ** 2 + (y - np.sin(t) * l) ** 2) / q ** 2) * .7)
    F += noise(rng, 26, .06) + noise(rng, 70, .035); M = F > .5; D = edt(M) / S * 2; h = .2 * (1 - np.exp(-D / .085)); h += M * (noise(rng, 9, .012) + noise(rng, 24, .007)) * np.clip(D / .05, 0, 1); grain = noise(rng, 170, 1) * .0022 + blur(rng.standard_normal((S, S)), 1.4) * .0052; h = blur(h, S / 420) + grain * np.clip(D / .03, 0, 1)
    gy, gx = np.gradient(h, 2 / S); n = np.dstack((-gx, -gy, np.full_like(h, .85))); n /= np.linalg.norm(n, axis=2, keepdims=True); L = np.array([-.5, -.66, .56]); L /= np.linalg.norm(L); lam = np.clip((n * L).sum(2), 0, 1); hollow = np.clip((blur(h, S / 34) - h) * 9, 0, 1)
    lit = .73 + .31 * lam - .2 * hollow; hi = np.array([1.0, .998, .992]); lo = np.array([.80, .835, .862]); k = np.clip((lit - .62) / .36, 0, 1)[..., None]; C = lo * (1 - k) + hi * k; C = np.clip(C + (rng.random((S, S, 1)) > .9985) * .12, 0, 1)
    A = blur(M.astype(float), 1.5) * (.80 + .2 * np.clip(D / .07, 0, 1)); sh = blur(np.roll(np.roll(M.astype(float), int(S * .012), 0), int(S * .007), 1), S * .012) * .2; B = A + sh * (1 - A); C = (C * A[..., None] + np.array([.16, .2, .26]) * (sh * (1 - A))[..., None]) / np.maximum(B, 1e-4)[..., None]
    return Image.fromarray((np.dstack((C, B)) * 255 + .5).astype('uint8'), 'RGBA').resize((N, N), Image.LANCZOS)
W = Image.new('RGBA', (3 * N, N)); [W.paste(one(s), (i * N, 0)) for i, s in enumerate((4, 11, 23))]; W.save(OUT, quality=80, alpha_quality=88, method=6); print(W.size)
