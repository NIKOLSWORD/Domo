# pack.py <folder with the pictures from finds.py> <the repo's world folder> [page] [name of its sheet] : the album's sheets (stickers with a white edge) and the big pictures.
# With a page only that sheet is made, under its new name, and only the big pictures that are not there yet: phones keep every file for good.
# Needs numpy, scipy and Pillow. The order of the names is the order of the cells and must stay the same as in world/src/finds.js.
import sys, os
from scipy.ndimage import gaussian_filter as blur
import numpy as np
from PIL import Image, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]; ONLY, AS = (sys.argv + ['', ''])[3:5]; [os.makedirs(OUT + d, exist_ok=True) for d in ('/f1', '/v1')]; CELL = 200
P = {
 'winter': 'pine mitten icicle flake globe bell sled candle ginger hat star cinnamon skate socks mandarin persimmon',
 'spring': 'snowdrop violet nest ladybird butterfly clover boat kite boots can chick bee',
 'summer': 'shell starfish sunhat glasses bucket sunflower firefly frog duck icecream watermelon lemonade',
 'autumn': 'acorn chestnut maple toadstool pumpkin grapes pomegranate hedgehog basket feather umbrella owl',
 'georgia': 'kvevri churchkhela khinkali tower drum horn svanhat borjgali cable khachapuri cloth balcony jug shoti guitar dog sheep kazbek wheel tkemali',
 'things': 'key marble button compass bus plane top bear rocket mouse yarn letter camera moon bottle balloon',
 'days': 'chichilaki gozinaki horseshoe window clock heart mimosa easter flag pinwheel lantern cake' }
def bleed(im):  # colours run on under the clear parts, so that no dark edge shows when the picture is made smaller
    a = np.asarray(im).astype(np.float32); rgb, al = a[..., :3], a[..., 3:] / 255; acc, w = rgb * al, al.copy()
    out = np.where(al > .02, rgb, 0); have = al > .02
    for r in (2, 4, 8, 16, 32):
        A = np.stack([blur(acc[..., i], r) for i in range(3)], -1); W = blur(w[..., 0], r)[..., None]
        k = (~have) & (W > 1e-3); out = np.where(k, A / np.maximum(W, 1e-3), out); have = have | k
    return Image.fromarray(np.concatenate([np.clip(out, 0, 255), a[..., 3:]], -1).astype(np.uint8), 'RGBA')
def fit(im, box):  # the thing itself fills the box, whatever room the camera left around it
    a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 10); im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); k = min(box / im.width, box / im.height, 1.25 * box / 440); return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
total = 0
for page, names in P.items():
    if ONLY and page != ONLY: continue
    N = names.split(); rows = -(-len(N) // 4); S = Image.new('RGBA', (CELL * 4, CELL * rows), (0, 0, 0, 0))
    for i, n in enumerate(N):
        if not os.path.exists(f'{SRC}/{n}.png'): print('missing', n); continue
        im = Image.open(f'{SRC}/{n}.png').convert('RGBA'); big = Image.new('RGBA', (440, 440), (0, 0, 0, 0)); f = fit(im, 420); big.paste(f, ((440 - f.width) // 2, (440 - f.height) // 2)); big = bleed(big); q = f'{OUT}/f1/{n}.webp'
        if not (ONLY and os.path.exists(q)): big.save(q, 'WEBP', quality=82, alpha_quality=90, method=6, exact=True); print(q)
        total += os.path.getsize(q)
        k = 3; f = fit(im, (CELL - 34) * k); C = Image.new('RGBA', (CELL * k, CELL * k), (0, 0, 0, 0)); C.paste(f, ((CELL * k - f.width) // 2, (CELL * k - f.height) // 2 - 3)); al = C.getchannel('A').point(lambda v: 255 if v > 90 else 0)
        edge = al.filter(ImageFilter.GaussianBlur(7 * k * .62)).point(lambda v: 255 if v > 22 else 0).filter(ImageFilter.GaussianBlur(k * .7)); edge = edge.filter(ImageFilter.GaussianBlur(4)).point(lambda v: max(0, min(255, (v - 96) * 4)))  # a round white edge, holes closed
        sh = Image.new('L', C.size, 0); sh.paste(edge, (0, 3 * k)); sh = sh.filter(ImageFilter.GaussianBlur(3.2 * k)).point(lambda v: int(v * .3)); st = Image.new('RGBA', C.size, (70, 44, 40, 0)); st.putalpha(sh); w = Image.new('RGBA', C.size, (255, 254, 250, 255)); w.putalpha(edge); st = Image.alpha_composite(st, w); st = Image.alpha_composite(st, C); st = st.resize((CELL, CELL), Image.LANCZOS)
        S.paste(st, (i % 4 * CELL, i // 4 * CELL))
    q = f'{OUT}/v1/finds-{AS or page}.webp'; S.save(q, 'WEBP', quality=80, alpha_quality=85, method=6); print(page, len(N), S.size, os.path.getsize(q))
print('big pictures', total)
