// O tempo do filme é contado em batidas da música (126 bpm, a partir do 0:49 da faixa).
// O refrão entra na batida 31: é a hora do gol.
export const BATIDA = 60 / 126.05
export const b = (n) => 0.27 + BATIDA * n
export const DURACAO = 26.4
export const FPS = 30
