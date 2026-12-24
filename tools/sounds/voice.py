# voice.py : Domo's voice, rebuilt from syllables of a free voice: smaller mouth, own melody, soft breath
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys; sys.path.insert(0, SND + 'py')
import numpy as np, pyworld as pw, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
SR = 32000; FP = 5.0; T = SND + 'tts/'; rng = np.random.default_rng(7); _c = {}
def raw(n):
    if n in _c: return _c[n]
    x, sr = sf.read(T + n + '.wav'); x = x.astype(float); f0, t = pw.harvest(x, sr, f0_floor=80, f0_ceil=420, frame_period=FP); f0 = pw.stonemask(x, f0, t, sr); sp = pw.cheaptrick(x, f0, t, sr, fft_size=1024); ap = pw.d4c(x, f0, t, sr, fft_size=1024); e = np.sqrt(np.convolve(x ** 2, np.ones(400) / 400, 'same')); e = e[np.minimum((t * sr).astype(int), len(e) - 1)]; on = np.where(e > e.max() * .06)[0]; _c[n] = (f0, sp, ap, e, on[0], on[-1]); return _c[n]
def curve(P, n):
    """P: [(0..1, value)], smooth in between."""
    x = np.linspace(0, 1, n); X = [p[0] for p in P]; Y = [p[1] for p in P]
    if len(P) < 3: return np.interp(x, X, Y)
    from scipy.interpolate import PchipInterpolator; return PchipInterpolator(X, Y)(np.clip(x, X[0], X[-1]))
def say(n, dur, pitch, a=0, b=1, small=1.34, breath=.12, vib=(0, 6), warp=None, amp=None, tilt=0, wob=.006, voiced=None):
    """n: raw syllable, a..b: which part of it, pitch: [(place, Hz)], small: how much smaller the mouth is, warp: [(new place, old place)]"""
    f0, sp, ap, e, i0, i1 = raw(n); N = max(8, int(dur * 1000 / FP)); L = i1 - i0; u = np.linspace(0, 1, N); w = curve(warp, N) if warp else u; idx = i0 + (a + (b - a) * np.clip(w, 0, 1)) * L; lo = np.floor(idx).astype(int); hi = np.minimum(lo + 1, len(f0) - 1); k = (idx - lo)[:, None]
    S = np.exp(np.log(sp[lo] + 1e-16) * (1 - k) + np.log(sp[hi] + 1e-16) * k); A = ap[lo] * (1 - k) + ap[hi] * k; V = (f0[np.round(idx).astype(int).clip(0, len(f0) - 1)] > 0) if voiced is None else np.full(N, bool(voiced))
    B = 1025; f = np.arange(B) * SR / 2048; src = f / small / 8000 * 512; j = np.minimum(np.floor(src).astype(int), 511); r = np.clip(src - j, 0, 1); S2 = np.exp(np.log(S[:, j] + 1e-16) * (1 - r) + np.log(S[:, j + 1] + 1e-16) * r); over = np.clip((src - 505) / 100, 0, 8); S2 *= np.exp(-over * 3.2) * (1 + (f / 900) ** 2) ** (-tilt); A2 = np.clip(A[:, j] * (1 - r) + A[:, j + 1] * r, 1e-4, 1)
    A2 = np.clip(A2 + breath * np.clip(f / 3500, .15, 1.6), 1e-4, 1); p = curve(pitch, N); t = np.arange(N) * FP / 1000; d = np.cumsum(rng.normal(0, 1, N + 80)); d = np.convolve(d - np.convolve(d, np.ones(41) / 41, 'same'), np.ones(5) / 5, 'same')[40:40 + N]; p = p * (1 + vib[0] * np.sin(2 * np.pi * vib[1] * t) * np.clip(t / max(.12, dur * .4), 0, 1) + wob * d / (np.abs(d).max() + 1e-9)); F = np.where(V, p, 0.)
    y = pw.synthesize(F.astype(float), np.ascontiguousarray(S2 * (SR / 16000)), np.ascontiguousarray(A2), SR, FP); g = np.interp(np.arange(len(y)) / len(y), np.linspace(0, 1, 60), curve(amp, 60) if amp else np.ones(60)); y = y[:int(dur * SR)]; g = g[:len(y)]; y = y * g; m = int(.006 * SR); y[:m] *= np.linspace(0, 1, m) ** 2; m = int(min(.03, dur * .2) * SR); y[-m:] *= np.linspace(1, 0, m) ** 2; return y
def join(L, gap=0):
    """Puts sounds one after another; a number is a pause (or an overlap if negative), in seconds."""
    y = np.zeros(1); at = 0
    for q in L:
        if np.isscalar(q): at += int(q * SR); continue
        n = at + len(q); y = np.pad(y, (0, max(0, n - len(y)))); y[at:n] += q; at = n + int(gap * SR)
    return y
def bus(y, lo=140, hi=9000, wet=.1, warm=2.5):
    """The last touch for every voice: no rumble, no hiss, a little warmth, a small cosy room."""
    y = sosfilt(butter(2, lo, 'hp', fs=SR, output='sos'), y); y = sosfilt(butter(3, hi, 'lp', fs=SR, output='sos'), y); y = y + (10 ** (warm / 20) - 1) * sosfilt(butter(1, [240, 700], 'bp', fs=SR, output='sos'), y); y = y / (np.abs(y).max() + 1e-9); y = np.tanh(y * 1.15) / np.tanh(1.15); n = int(.32 * SR); r = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR / .055); r[:int(.004 * SR)] = 0; r = sosfilt(butter(2, [250, 4200], 'bp', fs=SR, output='sos'), r); r /= np.sqrt((r ** 2).sum()); return np.pad(y, (0, n - 1)) + wet * fftconvolve(y, r)
def trim(y, db=-52): 
    e = np.abs(y); k = np.where(e > e.max() * 10 ** (db / 20))[0]; y = y[max(0, k[0] - 40):k[-1] + 1]; m = min(len(y), int(.02 * SR)); y[-m:] *= np.linspace(1, 0, m); return y
def lib():
    H = {}; r = rng
    H['domo'] = join([say('f-domo', .52, [(0, 400), (.3, 470), (.5, 520), (.72, 500), (1, 400)], vib=(.012, 6), amp=[(0, 1), (.5, 1), (1, .8)])])
    H['hey'] = say('f-hey', .42, [(0, 380), (.45, 480), (1, 600)], amp=[(0, .9), (.6, 1), (1, .5)])
    for i, P in enumerate(([(0, 360), (.3, 430), (.65, 410), (1, 330)], [(0, 330), (.4, 390), (.7, 460), (1, 420)], [(0, 440), (.25, 470), (.6, 390), (1, 350)])): H[f'mm{i+1}'] = say('f-mmm', (.85, .7, 1.0)[i], P, .1, .85, breath=.1, vib=(.016, 5.6), amp=[(0, .5), (.25, 1), (.7, .9), (1, .2)], tilt=.12)
    def laugh(n, top, fall, syl, src, gap): return join([q for i in range(n) for q in (say(src, syl * (1 + .1 * r.random()), [(0, top * fall ** i * 1.02), (.35, top * fall ** i * 1.09), (1, top * fall ** i * .86)], .05, .95, breath=.24, amp=[(0, .5), (.3, 1), (1, .25)], small=1.36), gap)])
    H['giggle1'] = laugh(4, 600, .95, .115, 'f-hee', .022); H['giggle2'] = laugh(3, 540, 1.05, .12, 'f-hee', .03); H['giggle3'] = join([laugh(2, 520, 1.12, .11, 'f-ha', .025), laugh(4, 640, .94, .105, 'f-hee', .02)]); H['laugh'] = laugh(5, 500, .97, .135, 'f-ha', .03)
    H['ooh'] = say('f-ooh', .5, [(0, 360), (.4, 480), (1, 590)], amp=[(0, .6), (.5, 1), (1, .3)], vib=(.01, 6)); H['wow'] = say('f-wow', .62, [(0, 340), (.35, 540), (.6, 520), (1, 360)], vib=(.012, 6)); H['yay'] = say('f-yay', .6, [(0, 420), (.3, 600), (.6, 640), (1, 560)], vib=(.02, 6.4), amp=[(0, .8), (.4, 1), (1, .35)])
    H['wee'] = say('f-wheee', 1.0, [(0, 380), (.35, 640), (.7, 720), (1, 520)], vib=(.022, 6.2), warp=[(0, 0), (.2, .3), (.85, .75), (1, 1)], amp=[(0, .7), (.4, 1), (1, .2)]); H['aww'] = say('f-aww', .7, [(0, 460), (.3, 480), (1, 320)], .0, .7, vib=(.012, 5.5), amp=[(0, .8), (.4, 1), (1, .2)])
    H['uhoh'] = say('f-uhoh', .55, [(0, 470), (.35, 500), (.5, 390), (1, 340)]); H['yum1'] = say('f-yumyum', .72, [(0, 400), (.25, 500), (.5, 400), (.7, 470), (1, 360)], vib=(.01, 6)); H['yum2'] = say('f-mmm', .8, [(0, 330), (.3, 520), (.55, 450), (1, 380)], .1, .8, vib=(.014, 6), tilt=.1, amp=[(0, .6), (.35, 1), (1, .2)])
    for i in range(3): H[f'nom{i+1}'] = say('f-nom', .17, [(0, (400, 360, 430)[i]), (1, (340, 320, 360)[i])], 0, .9, breath=.16)
    H['hm'] = say('f-hmm', .36, [(0, 330), (.4, 360), (1, 540)], .15, .8, amp=[(0, .6), (.6, 1), (1, .4)], tilt=.1); H['hmm'] = say('f-hmm', .95, [(0, 330), (.4, 300), (.75, 330), (1, 300)], .1, .85, vib=(.012, 5), amp=[(0, .5), (.3, 1), (1, .2)], tilt=.12); H['mhm'] = join([say('f-mmm', .15, [(0, 350), (1, 370)], .2, .6, amp=[(0, .5), (.5, 1), (1, .2)]), .05, say('f-mmm', .26, [(0, 430), (.5, 500), (1, 470)], .2, .8, amp=[(0, .4), (.4, 1), (1, .2)])]); H['nuhuh'] = join([say('f-mmm', .17, [(0, 440), (1, 420)], .2, .6, amp=[(0, .5), (.5, 1), (1, .2)]), .06, say('f-mmm', .28, [(0, 350), (1, 310)], .2, .8, amp=[(0, .4), (.4, 1), (1, .2)])])
    H['tada'] = say('f-tadaa', .72, [(0, 440), (.25, 460), (.4, 660), (.75, 660), (1, 600)], vib=(.02, 6.2)); H['oof'] = say('f-oof', .3, [(0, 460), (.4, 360), (1, 260)], breath=.3); H['whoa'] = say('f-whoa', .7, [(0, 380), (.4, 620), (1, 400)], vib=(.03, 7)); H['ah'] = say('f-ah', .6, [(0, 480), (1, 330)], breath=.3, amp=[(0, .7), (.3, 1), (1, .1)]); H['hup'] = say('f-hup', .22, [(0, 380), (1, 520)], 0, .8)
    H['yawn'] = say('f-aaaah', 1.35, [(0, 300), (.35, 470), (.7, 400), (1, 230)], 0, .8, breath=.4, vib=(.02, 5), warp=[(0, 0), (.3, .35), (.8, .6), (1, .8)], amp=[(0, .25), (.35, 1), (.7, .8), (1, .05)]); H['choo'] = join([say('f-ah', .3, [(0, 380), (1, 480)], 0, .5, breath=.4, amp=[(0, .2), (1, .8)]), .16, say('f-ah', .26, [(0, 430), (1, 560)], 0, .5, breath=.4, amp=[(0, .2), (1, .9)]), .1, say('f-aahchoo', .4, [(0, 620), (.4, 520), (1, 360)], .52, 1, breath=.3)])
    for i, (n, p) in enumerate((('f-ba', 420), ('f-do', 470), ('f-mee', 520), ('f-na', 440), ('f-po', 390), ('f-wa', 460), ('f-la', 500), ('f-mo', 410))): H[f'b{i+1}'] = say(n, .13, [(0, p * .98), (.5, p * 1.06), (1, p * .96)], 0, .75, breath=.12)
    H['la'] = say('f-la', .46, [(0, 510), (.15, 523.3), (1, 523.3)], 0, .85, vib=(.012, 6), wob=.002, amp=[(0, .8), (.3, 1), (1, .3)])
    # brr: lips that flutter
    b = say('f-hoo', .8, [(0, 330), (.5, 370), (1, 300)], .25, .8, breath=.35); t = np.arange(len(b)) / SR; H['brr'] = b * (.32 + .68 * np.clip(np.sin(2 * np.pi * (23 + 2 * np.sin(5 * t)) * t), 0, 1) ** .7)
    # a soft snore: in through the nose, out with a little puff
    def air(d, f1, f2, up): n = int(d * SR); x = rng.normal(0, 1, n); q = np.linspace(0, 1, n); s = sum(g * sosfilt(butter(2, [c * .86, c * 1.16], 'bp', fs=SR, output='sos'), x) for c, g in ((f1, 1), (f2, .5))); return s / np.abs(s).max() * np.sin(np.pi * q ** (.8 if up else 1.25)) ** 1.5
    s1 = air(1.0, 620, 1500, 1); k = np.arange(len(s1)) / SR; s1 *= .55 + .45 * np.clip(np.sin(2 * np.pi * 27 * k), 0, 1); H['snore'] = join([.8 * s1, .28, .5 * air(.9, 900, 2100, 0)])
    return {k: trim(bus(v, *( (120, 7000, .08) if k == 'snore' else () ))) for k, v in H.items()}
if __name__ == '__main__':
    import os; O = SND + 'out/voice/'; os.makedirs(O, exist_ok=True); from ear import hear, level
    for k, v in lib().items(): v = v / np.abs(v).max() * .8; sf.write(O + k + '.wav', v, SR); print(k.ljust(8), f'{len(v)/SR:.2f}s rms {level(v)} |', ', '.join(f'{a} {b}' for a, b in hear(v, SR, 5)))
