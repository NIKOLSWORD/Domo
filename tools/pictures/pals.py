# pals.py <folder with the cut-outs> <out.webp> : the row of the six visitors for the album and for "Call", in the order of PALS in world/src/guests.js
# The cut-outs are the app's own 3D animals, one transparent picture each: robin.png, bunny.png, duck.png, hedgehog.png, frog.png, owl.png
import sys; from PIL import Image, ImageFilter
src, out = sys.argv[1:3]; C = 330; L = ['robin', 'bunny', 'duck', 'hedgehog', 'frog', 'owl']; TALL = {'robin': 286, 'bunny': 306, 'duck': 290, 'hedgehog': 280, 'frog': 268, 'owl': 296}
W = Image.new('RGBA', (len(L) * C, C))
for i, k in enumerate(L):
    im = Image.open(f'{src}/{k}.png').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()); f = min(TALL[k] / im.height, (C - 18) / im.width); im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    r, g, b, A = im.split(); im = Image.merge('RGBA', (*Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(1.1, 40, 2)).split(), A)); W.paste(im, (i * C + (C - im.width) // 2, C - 14 - im.height))
W.save(out, 'WEBP', quality=86, method=6, alpha_quality=90); print(W.size, len(L), 'visitors')
