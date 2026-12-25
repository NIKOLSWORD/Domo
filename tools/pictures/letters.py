"""letters.py <folder from letters.mjs> <row of the older games> : the sheets of the letters and the pictures of the games. The first five games are taken out of an existing row (games2.webp has them)."""
import sys, glob, os
from PIL import Image
F, V = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'world', 'v1'); S = 174
def small(f): return Image.open(f).convert('RGBA').resize((S, S), Image.LANCZOS)
def row(L, name, q): W = Image.new('RGBA', (S * len(L), S)); [W.paste(i, (k * S, 0)) for k, i in enumerate(L)]; W.save(f'{V}/{name}.webp', quality=q, alpha_quality=90, method=6); print(name, W.size, os.path.getsize(f'{V}/{name}.webp') // 1024, 'KB')
for k in ('en', 'ru'): row([small(f) for f in sorted(glob.glob(f'{F}/{k}-*.png'))], 'abc-' + k, 84)
old = Image.open(sys.argv[2] if len(sys.argv) > 2 else f'{V}/games2.webp').convert('RGBA'); n = 5; row([old.crop((i * old.size[1], 0, (i + 1) * old.size[1], old.size[1])).resize((S, S), Image.LANCZOS) for i in range(n)] + [small(f'{F}/game-abc.png'), small(f'{F}/game-word.png')], 'games2', 88)
