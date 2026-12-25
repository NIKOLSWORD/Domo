# kitty.py <folder with the cut-outs> <out.webp> : the row of tiles for "Friends": what the cat likes, in the order of CAT in world/src/scene.js,
# then the treats of the visitors in the order of PALS in world/src/guests.js
# The cut-outs are the app's own 3D things, one transparent picture each: wool.png, fly.png, milk.png, fish.png, cuddle.png,
# seeds.png, carrot.png, peas.png, apple.png, bug.png, cookie.png
import sys; from PIL import Image, ImageDraw, ImageFilter
src, out = sys.argv[1:3]; C = 174; L = ['wool', 'fly', 'milk', 'fish', 'cuddle', 'seeds', 'carrot', 'peas', 'apple', 'bug', 'cookie']; BIG = 4
def glow(at, r, stops):
    g = Image.new('L', (C * 2, C * 2)); d = ImageDraw.Draw(g)
    for i in range(60, 0, -1): t = i / 60; a = [b[1] + (c[1] - b[1]) * (t - b[0]) / (c[0] - b[0]) for b, c in zip(stops, stops[1:]) if b[0] <= t <= c[0]][0]; d.ellipse([(at[0] - r * t) * 2, (at[1] - r * t) * 2, (at[0] + r * t) * 2, (at[1] + r * t) * 2], fill=round(a))
    return g.filter(ImageFilter.GaussianBlur(2)).resize((C, C), Image.LANCZOS)
def heart(size, col):
    n = size * BIG; im = Image.new('RGBA', (n, n)); d = ImageDraw.Draw(im); P = []
    from math import sin, cos, pi
    for i in range(90): t = i / 90 * 2 * pi; P.append((n / 2 + 16 * sin(t) ** 3 * n / 36, n * .46 - (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) * n / 36))
    d.polygon(P, fill=col); return im.resize((size, size), Image.LANCZOS)
W = Image.new('RGBA', (len(L) * C, C))
for i, k in enumerate(L):
    im = Image.open(f'{src}/{k}.png').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()); m = {'fly': 118, 'cuddle': 158, 'wool': 146, 'seeds': 138, 'peas': 142, 'apple': 146, 'bug': 132, 'cookie': 138}.get(k, 160); f = min(m / im.width, m / im.height); im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    r, g, b, A = im.split(); im = Image.merge('RGBA', (*Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(1.1, 40, 2)).split(), A)); T = Image.new('RGBA', (C, C)); at = ((C - im.width) // 2, (C - im.height) // 2 + {'cuddle': 8}.get(k, 0))
    if k == 'fly': # its tail shines
        at = (at[0] - 12, at[1] - 4); a = (at[0] + im.width * .74, at[1] + im.height * .72)
        for r, stops, col in ((62, [(0, 225), (.3, 170), (.65, 60), (1, 0)], (255, 176, 32)), (0, 0, 0), (27, [(0, 255), (.45, 220), (1, 0)], (255, 240, 170))):
            if not r: T.alpha_composite(im, at); continue
            h = Image.new('RGBA', (C, C), (*col, 255)); h.putalpha(glow(a, r, stops)); T.alpha_composite(h)
    else: T.alpha_composite(im, at)
    if k == 'cuddle': T.alpha_composite(heart(46, '#E8564F'), (C - 50, 2))
    W.paste(T, (i * C, 0))
W.save(out, 'WEBP', quality=88, method=6, alpha_quality=92); print(W.size, len(L), 'tiles')
