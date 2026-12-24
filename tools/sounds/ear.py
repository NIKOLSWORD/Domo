# ear.py <wav,...> : what a listening model trained on two million real recordings takes a sound for, plus loudness and pitch
import os; SND = os.environ.get('SND', os.getcwd()) + '/'
import sys; sys.path.insert(0, SND + 'py')
import numpy as np, csv, soundfile as sf
from ai_edge_litert.interpreter import Interpreter
from scipy.signal import resample_poly
B = SND + ''; N = [r[2] for r in csv.reader(open(B + 'models/classes.csv'))][1:]
I = Interpreter(B + 'models/yamnet.tflite'); I.allocate_tensors(); i0 = I.get_input_details()[0]; o0 = I.get_output_details()[0]
def hear(x, sr, top=6):
    x = np.asarray(x, float); x = x.mean(1) if x.ndim > 1 else x; g = np.gcd(16000, sr); y = resample_poly(x, 16000 // g, sr // g); y = y / (np.abs(y).max() + 1e-9) * .7; n = 15600; y = np.concatenate([np.zeros(1200), y, np.zeros(max(0, n - len(y)))]); S = []
    for a in range(0, max(1, len(y) - n + 1), n // 2): I.set_tensor(i0['index'], y[a:a + n].astype(np.float32).reshape(i0['shape'])); I.invoke(); S.append(I.get_tensor(o0['index']).ravel())
    s = np.max(S, 0); return [(N[k], round(float(s[k]), 2)) for k in np.argsort(-s)[:top]]
def level(x): return round(float(20 * np.log10(np.sqrt(np.mean(np.asarray(x) ** 2)) + 1e-9)), 1)
if __name__ == '__main__':
    for f in sys.argv[1].split(','): x, sr = sf.read(f); print(f.split('/')[-1].ljust(18), f'{len(x)/sr:.2f}s', 'rms', level(x), 'peak', round(float(np.abs(x).max()), 2), '|', ', '.join(f'{a} {b}' for a, b in hear(x, sr)))
