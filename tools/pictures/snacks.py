# snacks.py <folder with the cut-out snacks> <old sheet snacks.webp> <out.webp> : one row of tiles for "Feed", in the order of FOOD in world/src/scene.js
# The cut-outs are the app's own 3D snacks, one transparent picture each: ice-0.png, chili-0.png ...
import sys; from PIL import Image, ImageFilter
src, old, out = sys.argv[1:4]; C = 174; NEW = 'ice chili lemon melon corn pizza donut banana carrot cocoa'.split(); TURN = {'ice': -14, 'chili': -34, 'banana': -36, 'carrot': 142}  # the thin ones lie across their tile
a = Image.open(old).convert('RGBA'); n = a.width // C; W = Image.new('RGBA', ((n + len(NEW)) * C, C)); W.paste(a, (0, 0))
for i, k in enumerate(NEW):
    im = Image.open(f'{src}/{k}-0.png').convert('RGBA'); im = im.rotate(TURN.get(k, 0), Image.BICUBIC, expand=True); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()); f = min(160 / im.width, 160 / im.height); im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    r, g, b, A = im.split(); rgb = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(1.2, 45, 2)); im = Image.merge('RGBA', (*rgb.split(), A)); W.paste(im, ((n + i) * C + (C - im.width) // 2, (C - im.height) // 2))
W.save(out, 'WEBP', quality=88, method=6, alpha_quality=92); print(W.size, n + len(NEW), 'tiles')
