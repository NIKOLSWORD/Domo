# today.py <folder with bundle.png, tree26.png, tangerine.png> <snacks2.webp> <games2.webp> <out folder> : the row for "Today with Domo" (today.webp: bundle, letters, words, treat, tree)
# and the treats with the tangerine at the end (snacks3.webp). The cut-outs are the app's own 3D things, one transparent picture each.
import sys; from PIL import Image, ImageFilter
src, snacks, games, out = sys.argv[1:5]; C = 174
def cut(f, most=162, turn=0):
    im = Image.open(f).convert('RGBA').rotate(turn, Image.BICUBIC, expand=True); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()); f = min(most / im.width, most / im.height); im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    r, g, b, A = im.split(); rgb = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(1.2, 45, 2)); return Image.merge('RGBA', (*rgb.split(), A))
def put(W, im, i): W.paste(im, (i * C + (C - im.width) // 2, (C - im.height) // 2))
S = Image.open(snacks).convert('RGBA'); n = S.width // C; W = Image.new('RGBA', ((n + 1) * C, C)); W.paste(S, (0, 0)); put(W, cut(f'{src}/tangerine.png', 150), n); W.save(f'{out}/snacks3.webp', 'WEBP', quality=88, method=6, alpha_quality=92); print('snacks3', W.size, n + 1, 'tiles')
G = Image.open(games).convert('RGBA'); T = Image.new('RGBA', (5 * C, C)); put(T, cut(f'{src}/bundle.png'), 0); T.paste(G.crop((5 * C, 0, 7 * C, C)), (C, 0)); T.paste(S.crop((3 * C, 0, 4 * C, C)), (3 * C, 0)); put(T, cut(f'{src}/tree26.png', 168), 4); T.save(f'{out}/today.webp', 'WEBP', quality=88, method=6, alpha_quality=92); print('today', T.size)
