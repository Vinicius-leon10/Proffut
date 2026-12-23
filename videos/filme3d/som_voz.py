"""Som com a voz: cada frase entra na sua cena e a música e os efeitos abaixam enquanto ele fala.
   python3 som_voz.py ../public/voz-estilo-novo.mp3 saida/som0.wav saida/som-voz0.wav"""
import subprocess, sys
import numpy as np
from scipy.io import wavfile
SR, DUR = 48000, 26.4
def ler(a, *f):
    o = subprocess.run(['ffmpeg', '-v', 'error', '-i', a, *f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(o, np.float32).reshape(-1, 2).copy()
voz, fundo = ler(sys.argv[1], '-af', 'highpass=f=70,loudnorm=I=-15:TP=-2'), ler(sys.argv[2], '-af', 'loudnorm=I=-16:TP=-2')
# (início e fim na gravação, segundo do filme)
FRASES = [(.78, 2.62, .72), (2.86, 5.72, 3.25), (5.96, 7.06, 6.95), (7.18, 8.38, 8.2), (8.52, 9.32, 10.6), (9.34, 10.62, 11.6), (10.62, 11.5, 13.15),
          (11.51, 11.87, 14.36), (11.9, 12.62, 14.86), (12.85, 16.12, 18.0), (16.48, 17.62, 21.9), (17.85, 19.55, 23.6)]
N = int(DUR * SR); fala = np.zeros((N, 2), np.float32); g = np.full(N, 10 ** (-13 / 20), np.float32)
for a, c, q in FRASES:
    x = voz[int(a * SR):int(c * SR)].copy(); k = int(.02 * SR); x[:k] *= np.linspace(0, 1, k)[:, None]; x[-k:] *= np.linspace(1, 0, k)[:, None]
    i = int(q * SR); fala[i:i + len(x)] += x[:N - i]; g[max(0, i - SR // 5):i + len(x) + SR // 10] = 10 ** (-22 / 20)
g[int(15.75 * SR):int(17.7 * SR)] = 10 ** (-9 / 20)   # a festa do gol respira
j = int(.22 * SR); g = np.convolve(np.pad(g, j // 2, mode='edge'), np.ones(j) / j, 'same')[j // 2:j // 2 + N]
fundo = np.pad(fundo, ((0, max(0, N - len(fundo))), (0, 0)))[:N] * g[:, None]
m = abs(fala).sum(1) > .02; db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()))
print('voz %.1f dB, fundo sob a voz %.1f dB' % (db(fala[m]), db(fundo[m])))
wavfile.write(sys.argv[3], SR, (np.clip(fala + fundo, -1, 1) * 32767).astype(np.int16))
