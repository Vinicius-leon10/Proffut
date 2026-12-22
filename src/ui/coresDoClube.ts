import { useEffect } from "react";
import type { Clube } from "../engine/tipos";

// As cores do clube do técnico no jogo inteiro: topo, abas, opções escolhidas e o cartaz do jogo. As cores cruas da ficha
// (`Clube.cores`) não servem direto: branco e amarelo no topo somem com a hora branca do iPhone e com o texto. Aqui elas são
// ajustadas em OKLCH (claridade e saturação) para sempre aceitar texto branco por cima (contraste de 4,5:1 ou mais).

interface Lch { l: number; c: number; h: number }
type Cores = Clube["cores"];

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gama = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

function paraLch(hex: string): Lch {
  const n = parseInt(hex.replace("#", ""), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => linear(x / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: Math.atan2(B, A) };
}

function paraHex({ l, c, h }: Lch): string {
  // Fora do que a tela mostra: tira saturação até caber.
  for (let croma = c; ; croma -= 0.005) {
    const A = croma * Math.cos(h);
    const B = croma * Math.sin(h);
    const x = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const y = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const z = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
    if (croma <= 0 || rgb.every((v) => v >= -0.0005 && v <= 1.0005)) {
      return `#${rgb.map((v) => Math.round(Math.max(0, Math.min(1, gama(Math.max(0, v)))) * 255).toString(16).padStart(2, "0")).join("")}`;
    }
  }
}

const neutra = (x: Lch) => x.c < 0.035;
const clara = (x: Lch) => x.l > 0.72;

/** A cor de fundo do clube: a principal; se ela é clara (branco, amarelo), a segunda; as duas claras, a mais viva escurecida. */
function fundoDe(cores: Cores): Lch {
  const [a, b] = [paraLch(cores.primaria), paraLch(cores.secundaria)];
  const base = !clara(a) ? a : !clara(b) ? b : a.c > b.c ? a : b;
  if (neutra(base)) return { l: 0.24, c: 0.008, h: 4.6 };
  // Verde e azul mais fundos que vermelho: a mesma claridade neles parece lavada.
  const verde = base.h > 1.9 && base.h < 3.2;
  return { l: verde ? 0.4 : 0.44, c: Math.min(0.2, base.c * 1.02), h: base.h };
}

/** A outra cor do clube (listras do cartaz e detalhes): a da ficha que sobrou, sem escurecer. */
function detalheDe(cores: Cores): string {
  const fundo = fundoDe(cores);
  const [a, b] = [paraLch(cores.primaria), paraLch(cores.secundaria)];
  const longe = (x: Lch) => distancia(x, fundo);
  return longe(a) > longe(b) ? cores.primaria : cores.secundaria;
}

function distancia(a: Lch, b: Lch): number {
  const dx = a.c * Math.cos(a.h) - b.c * Math.cos(b.h);
  const dy = a.c * Math.sin(a.h) - b.c * Math.sin(b.h);
  return Math.hypot(a.l - b.l, dx * 1.6, dy * 1.6);
}

export interface Paleta { fundo: string; escuro: string; claro: string; detalhe: string }

export function paletaDoClube(cores: Cores): Paleta {
  const f = fundoDe(cores);
  return {
    fundo: paraHex(f),
    escuro: paraHex({ ...f, l: f.l - (neutra(f) ? 0.08 : 0.19), c: f.c * 0.62 }),
    claro: paraHex({ l: 0.955, c: neutra(f) ? 0.002 : 0.018, h: f.h }),
    detalhe: detalheDe(cores),
  };
}

export interface CorDeLado { fundo: string; detalhe: string; tinta: string; /** Para números, anéis e barras sobre o branco. */ marca: string }

/** As cores dos dois times num confronto: o meu com a cor de fundo dele; o outro também, menos quando as duas se confundem
 *  (vermelho contra vermelho): aí ele fica com a segunda cor. */
export function coresDoConfronto(meu: Cores, outro: Cores): [CorDeLado, CorDeLado] {
  const m = fundoDe(meu);
  const lado = (f: Lch, detalhe: string): CorDeLado => ({ fundo: paraHex(f), detalhe, tinta: clara(f) ? "#14171a" : "#ffffff", marca: clara(f) ? "#7d868d" : paraHex(f) });
  const o = fundoDe(outro);
  const meuLado = lado(m, detalheDe(meu));
  if (distancia(m, o) > 0.17) return [meuLado, lado(o, detalheDe(outro))];
  const segunda = paraLch(detalheDe(outro));
  if (distancia(m, segunda) > 0.17) {
    const f = clara(segunda) && neutra(segunda) ? { l: 0.965, c: 0.002, h: segunda.h } : segunda;
    return [meuLado, lado(f, outro.primaria === detalheDe(outro) ? outro.secundaria : outro.primaria)];
  }
  return [meuLado, lado({ l: 0.965, c: 0.002, h: 0 }, detalheDe(outro))];
}

/** Põe as cores do clube na página inteira (também na faixa atrás da hora do iPhone) enquanto o jogo está aberto. */
export function useCoresDoClube(cores: Cores | undefined) {
  const chave = cores ? `${cores.primaria}${cores.secundaria}` : "";
  useEffect(() => {
    if (!cores) return;
    const raiz = document.documentElement;
    const p = paletaDoClube(cores);
    const vars: Record<string, string> = { "--clube": p.fundo, "--clube-escuro": p.escuro, "--clube-claro": p.claro, "--clube-detalhe": p.detalhe };
    for (const [k, v] of Object.entries(vars)) raiz.style.setProperty(k, v);
    return () => { for (const k of Object.keys(vars)) raiz.style.removeProperty(k); };
  }, [chave]);
}
