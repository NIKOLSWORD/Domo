# paper.py : the pack world/s10/paper.mp3: the newspaper that is shaken open, turned, folded up, and the rolled one that is caught in the morning.
#   Sources: sounds made for Domo with ElevenLabs (see README.md for the wording). Crackling paper that is only calculated sounds like a fire.
#   They are freed of the room's rumble, cut to the part that matters, and their sharpest edge is taken off; the catch gets a soft thump from felt.
# SND=<folder with the recordings> python3 paper.py   ->   out/packs/paper.mp3 and its map
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys, json, subprocess; sys.path[:0] = [SND + 'src', os.path.dirname(os.path.abspath(__file__))]; from foley import *; from voice import trim; from ear import hear; import final as F
def load(name): subprocess.run([F.ff, '-v', 'error', '-y', '-i', SND + 'paper/' + name + '.mp3', '-ac', '1', '-ar', str(SR), SND + 'paper/x.wav'], check=True); return sf.read(SND + 'paper/x.wav')[0]
def clean(x, k=1.0, floor=.4):
    """Takes the room out: what is there all the time, in every pitch by itself."""
    from scipy.signal import stft, istft; f, t, Z = stft(x, SR, nperseg=1024, noverlap=768); A = np.abs(Z); n = np.percentile(A, 18, axis=1, keepdims=True); g = np.clip((A - k * n) / (A + 1e-9), floor, 1)
    g = (np.roll(g, 1, 1) + 2 * g + np.roll(g, -1, 1)) / 4; return istft(Z * g, SR, nperseg=1024, noverlap=768)[1][:len(x)]
def cut(name, a, b, soft=.75, i=.012, o=.09):
    """The stretch from `a` to `b` seconds, with a little less of the sharpest sounds."""
    x = clean(hp(load(name), 90)); low = lp(x, 7000); x = low + soft * (x - low); y = x[int(a * SR):int(b * SR)]; return fade(y / np.percentile(np.abs(y), 99.8) * .8, i, o)
def world():
    H = {}
    H['unfold'] = cut('fold-c', .16, 1.12)
    H['rustle1'] = cut('turn-c', .13, 1.02)
    H['rustle2'] = cut('turn-a', .2, 1.08)
    H['fold'] = cut('fold-b', .5, 1.4)
    c = cut('slap-b', .2, .68); H['caught'] = mixat([(.012, .5 * felt(135, .075)), (0, c)])
    return {k: trim(v, -46) for k, v in H.items()}
if __name__ == '__main__':
    O = SND + 'out/packs/'; D = world(); L = [np.zeros(int(.05 * SR)), .9 * np.sin(2 * pi * 2500 * T_(.003)), np.zeros(int(.147 * SR))]; at = .2; M = {}
    for k, v in D.items(): v = F.even_loud(v); M[k] = [round(at, 4), round(len(v) / SR, 4)]; L += [v, np.zeros(int(.09 * SR))]; at += (len(v) + int(.09 * SR)) / SR
    x = np.concatenate(L); sf.write(O + 'paper.wav', x, SR, subtype='PCM_16'); subprocess.run([F.ff, '-v', 'error', '-y', '-i', O + 'paper.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', O + 'paper.mp3'], check=True); print(len(M), 'sounds', f'{at:.1f}s', os.path.getsize(O + 'paper.mp3') // 1024, 'KB'); json.dump(M, open(O + 'paper.json', 'w'), separators=(',', ':')); print(json.dumps(M, separators=(',', ':')).replace('"', ''))
    for k, v in D.items(): print(k.ljust(8), f'{len(v)/SR:.2f}s', ', '.join(f'{a[:24]} {b}' for a, b in hear(v / np.abs(v).max() * .7, SR, 5)))
