"""The outlines of all letters, from Nunito (Black, SIL Open Font License), small enough to travel with the 3D view.
outlines.py <Nunito[wght].ttf> : prints the table `GLYPHS` for world/src/domo-letters.js. A capital is 1 high and stands on 0, its middle is x = 0.
Every contour is a chain of straight pieces; two characters per number, base 90, one step = 1/2400."""
import sys, math
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

ALL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' + 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'
CODE = ''.join(chr(c) for c in range(35, 127) if chr(c) not in '\\`')  # 90 signs that need no care in a template string
font = instantiateVariableFont(TTFont(sys.argv[1]), {'wght': 1000}); glyphs, names = font.getGlyphSet(), font.getBestCmap(); HIGH = font['OS/2'].sCapHeight

def chains(ch, tol):
    pen = DecomposingRecordingPen(glyphs); glyphs[names[ord(ch)]].draw(pen); out, cur = [], []
    def curve(a, b, c):  # a quadratic piece, cut into as many as its bend needs
        bend = math.hypot(a[0] - 2 * b[0] + c[0], a[1] - 2 * b[1] + c[1]) / 4; n = max(1, math.ceil(math.sqrt(bend / tol)))
        for i in range(1, n + 1): t = i / n; cur.append(tuple((1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k] for k in (0, 1)))
    for op, P in pen.value:
        if op == 'moveTo': cur = [P[0]]
        elif op == 'lineTo': cur.append(P[0])
        elif op == 'qCurveTo':
            P = list(P); start = cur[-1] if cur else None
            if P[-1] is None: P = P[:-1]; first = ((P[-1][0] + P[0][0]) / 2, (P[-1][1] + P[0][1]) / 2); cur = [first]; start = first; P.append(first)
            for i in range(len(P) - 1):
                end = P[i + 1] if i == len(P) - 2 else ((P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); curve(start, P[i], end); start = end
        elif op in ('closePath', 'endPath'):
            if cur[0] == cur[-1]: cur = cur[:-1]
            out.append(cur); cur = []
    return out

if __name__ == '__main__':
    n = size = 0; rows = []
    for ch in ALL:
        C = chains(ch, HIGH * .0035); xs = [p[0] for c in C for p in c]; mid = (min(xs) + max(xs)) / 2; s = []
        for c in C:
            t = ''
            for x, y in c:
                for v in ((x - mid) / HIGH, y / HIGH): k = round((v + 1) * 2400); assert 0 <= k < 90 * 90, (ch, v); t += CODE[k // 90] + CODE[k % 90]
            s.append(t); n += len(c)
        rows.append(' '.join(s)); size += len(rows[-1])
    print(f"/** {len(ALL)} letters, {n} points. */\nconst GLYPHS = {{ of: '{ALL}', d: String.raw`" + '\n'.join(rows) + "`.split('\\n') };"); print(len(ALL), 'letters', n, 'points', size, 'characters', file=sys.stderr)
