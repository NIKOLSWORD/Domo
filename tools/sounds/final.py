# final.py : gathers every sound, brings them to one loudness, writes the packs (mp3) and the map of where each one begins
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, os, subprocess; sys.path.insert(0, SND + 'src'); from foley import *; import voice, world as W, steps as S; from ear import hear, level
SPD = SND + ''; TU = SPD + 'out/tune/'; OUT = SPD + 'out/packs/'; os.makedirs(OUT, exist_ok=True); ff = [SPD + 'py/imageio_ffmpeg/binaries/' + f for f in os.listdir(SPD + 'py/imageio_ffmpeg/binaries') if f.startswith('ffmpeg')][0]
def got(f): x, sr = sf.read(TU + f + '.wav'); assert sr == SR; return x
V = voice.lib(); say, join, bus, trim = voice.say, voice.join, voice.bus, voice.trim
V.update(giggle1=got('giggle1'), giggle2=got('gig7-2'), giggle3=got('gig7-3'), laugh=got('laugh5-1'), yawn=got('yawn1'), choo=got('choo-r1'), snore=got('snore-r1'))
V['nom'] = trim(bus(say('f-nomnomnom', 1.0, [(0, 430), (.15, 470), (.33, 380), (.48, 480), (.66, 390), (.8, 460), (1, 350)], 0, 1, breath=.14, vib=(.01, 6)))); V['nyam'] = trim(bus(join([say('f-yumyum', .62, [(0, 380), (.25, 470), (.5, 370), (.75, 450), (1, 340)], breath=.16), .06, say('f-mmm', .5, [(0, 400), (.4, 480), (1, 370)], .15, .8, tilt=.1, amp=[(0, .5), (.35, 1), (1, .2)])])))
for k in ('nom1', 'nom2', 'nom3', 'b6', 'b8'): V.pop(k, 0)
D = W.world(); ev = [q for q in W.events('4-117627-A-25.wav', up=.25, gap=.06) if q[1] - q[0] > .06][:4]
for i, (a, b, s) in enumerate(ev): D[f'snow{i+1}'] = fade(rec('4-117627-A-25.wav', max(0, a - .02), min(4.98, a + .36), 1.05, 140, 4500), .01, .12)
ev = [q for q in W.events('4-117630-A-25.wav', up=.25, gap=.06) if q[1] - q[0] > .06][:4]
for i, (a, b, s) in enumerate(ev): D[f'grass{i+1}'] = fade(rec('4-117630-A-25.wav', max(0, a - .02), min(4.98, a + .34), 1.05, 140, 3800), .01, .12)
D.update(munch1=got('munch-r1'), munch2=got('munch-r2'), purr=W.loop(W.even(got('purr-r1'), .8, .3), .5), pencil=fade(room(S.pencil(), .06)), snowball=fade(room(S.snowball(), .08)), dance=fade(room(S.tune('dance'), .12)), jingle=fade(room(S.tune('jingle'), .12)))
for k in ('munch3', 'meow3', 'canvas', 'wind'): D.pop(k, 0)
U_ = ui(); U_['k'] = trim(fade(room(tine(72, 1, 1.25), .1)), -46)
def loop_of(f, a, b, x, base=B, lo=110, hi=9000, ev=(1.2, .5), rate=1): return W.loop(W.even(rec(f, a, b, rate, lo, hi, base), *ev), x)
def dur(f, base=B): i = sf.info(base + f); return i.duration
print('nature files:', {f: round(dur(f + '.ogg'), 1) for f in ('birds', 'fireplace', 'summer-night', 'stream', 'wind')})
PACK = {'ui': U_, 'domo': {**V, **{k: v for k, v in D.items() if k not in ('boom1', 'boom2', 'jingle', 'thunder')}}, 'party': {k: D[k] for k in ('boom1', 'boom2', 'jingle')}, 'storm': {'thunder': D['thunder']},
        'birds': {'birds': loop_of('birds.ogg', 6, 20, 1.5, lo=900, hi=9500)}, 'night': {'night': loop_of('summer-night.ogg', 2, 14, 1.5, lo=700)}, 'rain': {'rain': loop_of('2-117625-A-10.wav', .1, 4.9, .7, E, 160, 7000)}, 'wind': {'wind': loop_of('wind.ogg', 1, 11.5, 1.5, lo=130, hi=4200)}, 'fire': {'fire': loop_of('fireplace.ogg', 1, 9.5, 1, lo=200, hi=9000)}}
RATE = {'ui': (32000, 56), 'domo': (24000, 40), 'party': (24000, 40), 'storm': (24000, 32)}; MAP = {}
k1 = butter(1, 1500, 'hp', fs=SR, output='sos'); h1 = butter(2, 130, 'hp', fs=SR, output='sos')
def loud(y): z = sosfilt(h1, y); z = z + .8 * sosfilt(k1, z); w = min(len(z), int(.09 * SR)); e = np.sqrt(np.maximum(fftconvolve(z ** 2, np.ones(w) / w, 'valid'), 0)); return e.max() + 1e-9
def even_loud(y, goal=.17, top=.89):
    y = y * goal / loud(y); 
    if np.abs(y).max() > top: a = np.abs(y); knee = .55; y = np.sign(y) * np.where(a > knee, knee + (top - knee) * np.tanh((a - knee) / (top - knee)), a)
    return y
if __name__ == '__main__':
    for p, H in PACK.items():
        L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
        for k, v in H.items(): v = even_loud(v); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
        x = np.concatenate(L); sf.write(OUT + p + '.wav', x, SR, subtype='PCM_16'); r, b = RATE.get(p, (24000, 40)); subprocess.run([ff, '-v', 'error', '-y', '-i', OUT + p + '.wav', '-ac', '1', '-ar', str(r), '-c:a', 'libmp3lame', '-b:a', f'{b}k', '-write_xing', '0', '-id3v2_version', '0', OUT + p + '.mp3'], check=True); MAP[p] = M; print(p.ljust(6), len(M), 'sounds', f'{at:.1f}s', os.path.getsize(OUT + p + '.mp3') // 1024, 'KB')
    json.dump(MAP, open(OUT + 'map.json', 'w'), separators=(',', ':'))
    for f, k in (('voice-start', 'listen'), ('voice-end', 'heard'), ('voice-wake', 'wake')): y = even_loud(U_[k], .16); y = resample_poly(np.concatenate([np.zeros(int(.01 * SR)), y[:int(.76 * SR)]]), 3, 4); y[-2400:] *= np.linspace(1, 0, 2400); sf.write(OUT + f + '.wav', y, 24000, subtype='PCM_16'); print(f, round(len(y) / 24000, 2), 's peak', round(float(np.abs(y).max()), 2), os.path.getsize(OUT + f + '.wav'))
    for k in ('nom', 'nyam', 'purr', 'yawn', 'choo', 'snore', 'munch1', 'pencil', 'snowball', 'umb'): y = {**V, **D}[k]; print(k.ljust(9), f'{len(y)/SR:.2f}s', ', '.join(f'{a[:22]} {b}' for a, b in hear(y / np.abs(y).max() * .7, SR, 4)))
    for k in ('birds', 'night', 'rain', 'wind', 'fire'): y = PACK[k][k]; print(k.ljust(9), f'{len(y)/SR:.2f}s', ', '.join(f'{a[:22]} {b}' for a, b in hear(y / np.abs(y).max() * .7, SR, 5)))
