# cozy.py <folder with the cut out pictures> <cozy.webp> : the row of small pictures on the Cozy shelf (ten places of 58 pixels, three times as sharp)
import sys; from PIL import Image
A, out = sys.argv[1:3]; N = ['dance', 'strum', 'tea', 'read', 'sweep', 'fruit-winter', 'fruit-autumn', 'fruit-spring', 'fruit-summer', 'paper']; W = Image.new('RGBA', (len(N) * 174, 174))
for i, n in enumerate(N):
    im = Image.open(f'{A}/{n}.png').convert('RGBa'); b = im.getbbox(); m = max(b[2] - b[0], b[3] - b[1]); k = 160 / m; c = im.crop(b).resize((max(1, round((b[2] - b[0]) * k)), max(1, round((b[3] - b[1]) * k))), Image.LANCZOS).convert('RGBA'); W.paste(c, (i * 174 + (174 - c.width) // 2, 170 - c.height - (166 - c.height) // 2))
W.save(out, 'WEBP', quality=88, alpha_quality=92, method=6); print(W.size)
