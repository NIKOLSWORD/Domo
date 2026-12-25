"""The little pictures in the rows of the shopping list: every food of the fridge again, centred and about equally large.
usage: python3 -I listpics.py <folder with one large picture per name> <index.html> <out.webp>
One tile is 112 x 112 (37 px on the page, sharp on a phone with three points per pixel), 12 x 9 of them in the order of PICS."""
import re, sys
import numpy as np
from PIL import Image, ImageFilter

SRC, PAGE, OUT = sys.argv[1:4]
T, ROOM, EVEN = 112, 102, 83                                    # the tile, the largest side in it, the side of a square with the same area
names = re.search(r"const PICS = '([^']+)'", open(PAGE, encoding='utf8').read())[1].split()
sheet = Image.new('RGBA', (12 * T, 9 * T))
for i, name in enumerate(names):
    p = Image.open(f'{SRC}/{name}.png').convert('RGBA')
    y, x = np.where(np.asarray(p)[..., 3] > 24)
    p = p.crop((int(x.min()), int(y.min()), int(x.max()) + 1, int(y.max()) + 1))
    w, h = p.size
    k = min(EVEN / (w * h) ** .5, ROOM / max(w, h))
    a = np.asarray(p).astype(np.float32); a[..., :3] *= a[..., 3:] / 255                                  # colours by their cover, or the edges get grey
    q = Image.merge('RGBA', [Image.fromarray(np.clip(a[..., c], 0, 255).astype(np.uint8)).resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS) for c in range(4)])
    b = np.asarray(q).astype(np.float32); b[..., :3] = np.where(b[..., 3:] > 0, b[..., :3] * 255 / np.maximum(b[..., 3:], 1), 0)
    q = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8), 'RGBA')
    at = ((T - q.size[0]) // 2, (T - q.size[1]) // 2 - 1); one = Image.new('L', (T, T)); one.paste(q.getchannel('A'), at)
    near, wide = (np.asarray(one.filter(ImageFilter.GaussianBlur(r))).astype(np.float32) for r in (1.6, 4.5)); wide = np.vstack([np.zeros((3, T), np.float32), wide[:-3]])    # a soft warm edge: garlic, cheese and eggs are almost as light as the page
    s = np.zeros((T, T, 4), np.uint8); s[..., :3] = (104, 66, 44); s[..., 3] = np.clip(near * .34 + wide * .2, 0, 120).astype(np.uint8)
    tile = Image.fromarray(s, 'RGBA'); own = Image.new('RGBA', (T, T)); own.paste(q, at); sheet.paste(Image.alpha_composite(tile, own), (i % 12 * T, i // 12 * T))
sheet.save(OUT, quality=86, alpha_quality=92, method=6)
print(len(names), 'pictures', sheet.size)
