# splat.py : a snowball that hit the glass of the screen, three of them side by side. Needs numpy, scipy and pillow.
# python3 splat.py <picture.webp> <size of one>
# Snow does not run like paint: it is a heap of crumbs. Every crumb is a small dome in a height map; light and hollows are worked out from the heights.
import sys; import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as blur, zoom
OUT, N = sys.argv[1], int(sys.argv[2]); S = N * 2
def noise(rng, cells): return zoom(rng.standard_normal((cells + 3, cells + 3)), S / cells, order=3)[:S, :S]
def one(seed):
    rng = np.random.default_rng(seed); H = np.zeros((S, S)); rays = [(rng.uniform(0, 6.283), rng.uniform(.07, .16), rng.uniform(.62, .95)) for _ in range(13)]
    def crumb(cx, cy, r, base=0.0): # one crumb: a dome with a slightly dented outline
        q = r * 1.3; x0, x1, y0, y1 = [int(np.clip((v + 1) / 2 * S, 0, S)) for v in (cx - q, cx + q, cy - q, cy + q)]
        if x1 - x0 < 2 or y1 - y0 < 2: return
        yy, xx = np.mgrid[y0:y1, x0:x1] / S * 2 - 1; dx, dy = xx - cx, yy - cy; a = np.arctan2(dy, dx); f = rng.uniform(0, 6.28, 3); R = r * (1 + .10 * np.sin(2 * a + f[0]) + .08 * np.sin(3 * a + f[1]) + .05 * np.sin(5 * a + f[2]))
        h = np.sqrt(np.clip(1 - (dx * dx + dy * dy) / (R * R), 0, None)) * r * .72; H[y0:y1, x0:x1] = np.maximum(H[y0:y1, x0:x1], h + (h > 0) * base)
    for _ in range(420): # the heap in the middle
        t = rng.uniform(0, 6.283); l = .40 * np.sqrt(rng.random()) * (1 + .12 * np.sin(3 * t + seed)); crumb(np.cos(t) * l, np.sin(t) * l, rng.uniform(.045, .115) * (1 - .35 * l / .4), .10 * (1 - (l / .46) ** 2))
    for t0, w, far in rays: # what flew on: crumbs that get smaller and rarer
        for _ in range(30): u = rng.random() ** 1.25; l = .36 + (far - .36) * u; t = t0 + rng.normal(0, w) * (1 - .3 * u); crumb(np.cos(t) * l, np.sin(t) * l, (.052 * (1 - .8 * u) + .008) * rng.uniform(.6, 1.25))
    for _ in range(170): t = rng.uniform(0, 6.283); l = rng.uniform(.42, .94); crumb(np.cos(t) * l, np.sin(t) * l, rng.uniform(.004, .013) * (1.5 - l))
    M = blur((H > 0).astype(float), 1.1); h = blur(H, 2.6) * .75 + blur(H, 7) * .25; h += M * (noise(rng, 110) * .0016 + noise(rng, 260) * .0011)
    gy, gx = np.gradient(h, 2 / S); n = np.dstack((-gx, -gy, np.full_like(h, 1.05))); n /= np.linalg.norm(n, axis=2, keepdims=True); L = np.array([-.5, -.68, .54]); L /= np.linalg.norm(L); lam = (n * L).sum(2) * .5 + .5
    hollow = np.clip((blur(h, 14) - h) / .03, 0, 1) * .55 + np.clip((blur(h, 5) - h) / .012, 0, 1) * .45; lit = np.clip((lam - .42) / .44, 0, 1) * (1 - .42 * hollow); k = lit[..., None] ** .8
    lo, hi = np.array([.735, .785, .83]), np.array([1.0, .999, .994]); C = lo * (1 - k) + hi * k; C = np.clip(C + noise(rng, 330)[..., None] * .008, 0, 1)
    A = np.clip(M * (.55 + h / .03), 0, 1); sh = blur(np.roll(np.roll(M, int(S * .010), 0), int(S * .006), 1), S * .009) * .22; B = A + sh * (1 - A); C = (C * A[..., None] + np.array([.24, .30, .38]) * (sh * (1 - A))[..., None]) / np.maximum(B, 1e-4)[..., None]
    return Image.fromarray((np.dstack((np.clip(C, 0, 1), B)) * 255 + .5).astype('uint8'), 'RGBA').resize((N, N), Image.LANCZOS)
W = Image.new('RGBA', (3 * N, N)); [W.paste(one(s), (i * N, 0)) for i, s in enumerate((4, 11, 23))]; W.save(OUT, quality=78, alpha_quality=85, method=6); print(W.size)
