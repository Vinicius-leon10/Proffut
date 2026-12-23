"""Som do filme: a música padrão a partir do 0:49 e poucos efeitos, nas batidas em que a bola bate.
   python3 som.py musica-fundo.mp3 saida/som.wav"""
import subprocess, sys, os
import numpy as np
from scipy.io import wavfile
SR, DUR, P = 48000, 26.4, 60 / 126.05
b = lambda n: 0.27 + P * n
SFX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/sfx')
def ler(arq, *args):
    o = subprocess.run(['ffmpeg', '-v', 'error', *args, '-i', arq, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(o, np.float32).reshape(-1, 2).copy()
N = int(SR * DUR)
mus = ler(sys.argv[1], '-ss', '49', '-t', str(DUR))[:N]
t = np.arange(N) / SR
ganho = np.interp(t, [0, .15, b(30.2), b(30.9), b(31), DUR - 1.8, DUR - .05], [0, 1, 1, .55, 1, 1, 0])
mix = np.zeros((N, 2), np.float32); mix[:len(mus)] += mus * ganho[:len(mus), None] * .5
def por(nome, quando, vol, vel=1.0, corte=None):
    x = ler(f'{SFX}/{nome}.wav'); x /= max(1e-6, abs(x).max())
    if vel != 1: i = np.arange(0, len(x) - 1, vel); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    if corte: n = int(corte * SR); x = x[:n]; k = min(len(x), SR // 2); x[-k:] *= np.linspace(1, 0, k)[:, None]
    a = max(0, int(quando * SR)); x = x[:N - a]; mix[a:a + len(x)] += x * vol
for q, v in [(1, .3), (3, .1), (6, .12), (12, .12), (19, .22), (31, .42), (37, .16), (39, .16), (41, .16), (43, .16), (45, .16), (47, .24)]: por('boom', b(q), v)
for q in (4, 10, 21, 29.8, 35, 43): por('whoosh', b(q) - .05, .11)
for q in (23, 25, 27, 29.8, 14, 15, 17): por('tique', b(q), .12, .6)
for q in [47.5 + i / 2 for i in range(6)] + [32, 33, 34]: por('tecla', b(q), .2, .7)
por('torcida', b(31), .2, corte=3.4)
pico = abs(mix).max(); mix = np.tanh(mix)
wavfile.write(sys.argv[2], SR, (mix * 32767).astype(np.int16)); print('pico', pico)
