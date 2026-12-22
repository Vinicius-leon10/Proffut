/**
 * Troféus da sala de troféus, desenhados no próprio jogo (SVG). Cada modelo lembra o formato do troféu de verdade
 * (taça com alças, a "orelhuda", o jogador em cima da Libertadores, o globo da Copa do Mundo...), sem copiar foto nem
 * marca de ninguém.
 */
import { useId, useState, type ReactElement } from "react";

export type ModeloDeTrofeu =
  | "brasileirao" | "serie" | "copa-do-brasil" | "libertadores" | "sul-americana" | "orelhuda" | "liga-europa"
  | "mundial" | "conference" | "copa-europa" | "euro" | "copa-do-mundo" | "taca-alta" | "regional" | "estadual" | "liga" | "supercopa" | "acesso" | "vice";

/** Campeonatos com a foto do troféu. */
export const TROFEUS_COM_FOTO = new Set<string>(typeof __TROFEUS__ === "undefined" ? [] : __TROFEUS__);

/**
 * O troféu de um título na sala: a foto do troféu de verdade (public/trofeus/<chave>.webp, dez/2026, R183) quando há;
 * senão o desenho no formato dele. Acesso é a bandeira e vice a medalha, sempre desenhadas.
 */
export function TrofeuDoTitulo({ chave, tipo, tamanho = 56 }: { chave: string; tipo: "campeao" | "vice" | "acesso"; tamanho?: number }) {
  const [falhou, setFalhou] = useState(false);
  if (tipo === "campeao" && TROFEUS_COM_FOTO.has(chave) && !falhou) {
    return <img className="trofeu-foto" src={`trofeus/${chave}.webp`} alt="" aria-hidden="true" style={{ height: tamanho * 1.4 }} onError={() => setFalhou(true)} />;
  }
  if (tipo === "acesso") return <Trofeu modelo="acesso" tamanho={tamanho} />;
  if (tipo === "vice") return <Trofeu modelo="vice" tamanho={tamanho} />;
  const [modelo, metal] = modeloDoCampeonato(chave);
  return <Trofeu modelo={modelo} metal={metal} tamanho={tamanho} />;
}

/** O desenho de reserva de cada campeonato (para os que não têm foto). */
export function modeloDoCampeonato(chave: string): [ModeloDeTrofeu, Metal?] {
  if (chave === "A") return ["brasileirao"];
  if (chave === "B") return ["serie", "prata"];
  if (chave === "C" || chave === "D") return ["serie", "bronze"];
  if (chave === "CB") return ["copa-do-brasil"];
  if (chave.startsWith("E-")) return ["estadual"];
  if (chave.startsWith("L-")) return ["liga"];
  const copas: Record<string, ModeloDeTrofeu> = {
    "K-LIB": "libertadores", "K-SUL": "sul-americana", "K-UCL": "orelhuda", "K-UEL": "liga-europa", "K-UECL": "conference",
    "K-MUN": "mundial", "K-REC": "supercopa", "K-SUP": "supercopa", "K-USC": "supercopa",
  };
  if (copas[chave]) return [copas[chave]];
  if (/^K-S[A-Z]{2}$/.test(chave)) return ["supercopa"];
  if (/^K-(NE|VER|SSE|CONC|LEAG|CAM|CAR|AFC|CAF)$/.test(chave)) return ["regional"];
  return ["copa-europa"];
}

export type Metal = "ouro" | "prata" | "bronze";

const METAIS: Record<Metal, [string, string, string, string]> = {
  // claro, meio, escuro, contorno
  ouro: ["#fff3b8", "#f2c230", "#a8740f", "#6e4a06"],
  prata: ["#ffffff", "#c9ced6", "#7c8591", "#4a525c"],
  bronze: ["#ffd9b0", "#c98447", "#7d4a1e", "#4f2c0f"],
};

export function Trofeu({ modelo, metal, tamanho = 64 }: { modelo: ModeloDeTrofeu; metal?: Metal; tamanho?: number }) {
  const id = useId().replace(/:/g, "");
  const m = METAIS[metal ?? metalPadrao(modelo)];
  const corpo = `url(#c${id})`;
  const brilho = `url(#b${id})`;
  const base = `url(#m${id})`;
  const traco = m[3];
  return (
    <svg className="trofeu-desenho" data-modelo={modelo} viewBox="0 0 100 140" width={tamanho} height={tamanho * 1.4} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={`c${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={m[2]} />
          <stop offset="0.35" stopColor={m[0]} />
          <stop offset="0.6" stopColor={m[1]} />
          <stop offset="1" stopColor={m[2]} />
        </linearGradient>
        <linearGradient id={`b${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`m${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#2b1a0e" />
          <stop offset="0.4" stopColor="#6b4325" />
          <stop offset="1" stopColor="#2b1a0e" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="134" rx="34" ry="4" fill="#000" opacity="0.12" />
      {DESENHOS[modelo]({ corpo, brilho, base, traco })}
    </svg>
  );
}

function metalPadrao(modelo: ModeloDeTrofeu): Metal {
  if (modelo === "vice" || modelo === "orelhuda" || modelo === "libertadores" || modelo === "liga-europa" || modelo === "sul-americana" || modelo === "taca-alta" || modelo === "conference" || modelo === "copa-europa" || modelo === "euro" || modelo === "copa-do-brasil") return "prata";
  return "ouro";
}

interface Tintas { corpo: string; brilho: string; base: string; traco: string }
const T = (t: Tintas) => ({ fill: t.corpo, stroke: t.traco, strokeWidth: 1.2, strokeLinejoin: "round" as const });

/** Pedestal de madeira com duas plaquinhas douradas. */
function Pedestal({ t, y = 108, largura = 52 }: { t: Tintas; y?: number; largura?: number }) {
  const x = 50 - largura / 2;
  return (
    <g>
      <path d={`M${x + 4} ${y} h${largura - 8} l4 22 h${-largura} z`} fill={t.base} stroke="#1c1108" strokeWidth="1" />
      <rect x={x + 10} y={y + 7} width={largura / 2 - 13} height="6" rx="1" fill="#e9c35a" opacity="0.9" />
      <rect x={50 + 3} y={y + 7} width={largura / 2 - 13} height="6" rx="1" fill="#e9c35a" opacity="0.9" />
    </g>
  );
}

const DESENHOS: Record<ModeloDeTrofeu, (t: Tintas) => ReactElement> = {
  // Brasileirão (CBF, desde 2014): banhado a ouro, base verde com detalhes de prata, um losango com a bola dourada no
  // meio (a bandeira do Brasil), mais largo que alto.
  brasileirao: (t) => (
    <g>
      <path d="M50 6 L90 52 L50 98 L10 52 Z" {...T(t)} />
      <path d="M50 18 L79 52 L50 86 L21 52 Z" fill="#1f7a3e" stroke={t.traco} strokeWidth="1.2" />
      <circle cx="50" cy="52" r="17" {...T(t)} />
      <path d="M44 45 l6 -4 6 4 -2 7 h-8 z M50 41 v-6 M56 45 l6 -2 M54 52 l4 6 M46 52 l-4 6 M44 45 l-6 -2" stroke={t.traco} strokeWidth="1" fill="none" opacity="0.75" />
      <path d="M40 42 c3 -4 7 -6 11 -6" stroke={t.brilho} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M22 26 c6 -8 14 -14 20 -16" stroke={t.brilho} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M42 94 h16 l4 10 h-24 z" {...T(t)} />
      <path d="M24 104 h52 l4 26 h-60 z" fill="#1f7a3e" stroke="#0e3d1f" strokeWidth="1.2" />
      <path d="M23 110 h54" stroke="#d6dbe2" strokeWidth="2.5" />
      <path d="M21.5 124 h57" stroke="#d6dbe2" strokeWidth="2.5" />
    </g>
  ),
  // Taça menor e mais simples (Séries B, C e D: o metal muda).
  serie: (t) => (
    <g>
      <path d="M34 34 C22 34 22 52 38 56" fill="none" stroke={t.traco} strokeWidth="6" strokeLinecap="round" />
      <path d="M34 34 C22 34 22 52 38 56" fill="none" stroke={t.corpo} strokeWidth="4" strokeLinecap="round" />
      <path d="M66 34 C78 34 78 52 62 56" fill="none" stroke={t.traco} strokeWidth="6" strokeLinecap="round" />
      <path d="M66 34 C78 34 78 52 62 56" fill="none" stroke={t.corpo} strokeWidth="4" strokeLinecap="round" />
      <path d="M30 28 h40 c0 28 -8 40 -20 44 c-12 -4 -20 -16 -20 -44 z" {...T(t)} />
      <path d="M36 33 c1 14 4 23 9 30" stroke={t.brilho} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <rect x="45" y="71" width="10" height="20" {...T(t)} />
      <path d="M36 91 h28 l4 10 h-36 z" {...T(t)} />
      <Pedestal t={t} y={101} largura={46} />
    </g>
  ),
  // Copa do Brasil (desde 2013): aço cromado, inspirada na "orelhuda" da Liga dos Campeões, com detalhes em verde,
  // amarelo e dourado e fitas penduradas dos lados.
  "copa-do-brasil": (t) => (
    <g>
      <path d="M30 28 C4 24 4 68 31 76 C36 78 40 86 42 94" fill="none" stroke="#4a525c" strokeWidth="8" strokeLinecap="round" />
      <path d="M30 28 C4 24 4 68 31 76 C36 78 40 86 42 94" fill="none" stroke="#d6dbe2" strokeWidth="5" strokeLinecap="round" />
      <path d="M70 28 C96 24 96 68 69 76 C64 78 60 86 58 94" fill="none" stroke="#4a525c" strokeWidth="8" strokeLinecap="round" />
      <path d="M70 28 C96 24 96 68 69 76 C64 78 60 86 58 94" fill="none" stroke="#d6dbe2" strokeWidth="5" strokeLinecap="round" />
      <path d="M12 40 l-4 30 4 -3 3 4 2 -30 z" fill="#1f9a4a" />
      <path d="M16 38 l2 32 3 -4 4 3 -4 -31 z" fill="#f2cf3c" />
      <path d="M88 40 l4 30 -4 -3 -3 4 -2 -30 z" fill="#1f9a4a" />
      <path d="M84 38 l-2 32 -3 -4 -4 3 4 -31 z" fill="#f2cf3c" />
      <path d="M27 18 h46 c0 34 -8 50 -23 56 c-15 -6 -23 -22 -23 -56 z" fill="url(#cbprata)" stroke="#4a525c" strokeWidth="1.2" />
      <ellipse cx="50" cy="18" rx="23" ry="3.5" fill="#e9edf1" stroke="#4a525c" strokeWidth="1.2" />
      <path d="M28 30 q22 9 44 0" stroke="#1f9a4a" strokeWidth="3" fill="none" />
      <path d="M29 35 q21 8 42 0" stroke="#f2cf3c" strokeWidth="2.5" fill="none" />
      <path d="M33 40 c1 14 4 22 10 28" stroke="#fff" strokeOpacity="0.7" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M44 74 h12 l2 20 h-16 z" {...T(t)} />
      <path d="M30 94 h40 l6 36 h-52 z" fill="url(#cbprata)" stroke="#4a525c" strokeWidth="1.2" />
      <path d="M28 104 h44" stroke="#1f9a4a" strokeWidth="2.5" />
      <path d="M27.5 108 h45" stroke="#f2cf3c" strokeWidth="2" />
      <defs>
        <linearGradient id="cbprata" x1="0" x2="1"><stop offset="0" stopColor="#7c8591" /><stop offset="0.35" stopColor="#ffffff" /><stop offset="0.6" stopColor="#c9ced6" /><stop offset="1" stopColor="#7c8591" /></linearGradient>
      </defs>
    </g>
  ),
  // Libertadores: jogador de bronze prateado chutando a bola no alto, um globo com os escudos dos países da Conmebol,
  // a taça de prata e o pedestal de madeira com os escudos dos campeões.
  libertadores: (t) => (
    <g>
      <circle cx="49" cy="5" r="3.2" {...T(t)} />
      <path d="M46 9 h6 l1 7 -2 1 -1 5 h-2 l-1 -4 -2 5 h-2 l1 -7 -1 -2 z" {...T(t)} />
      <path d="M53 15 l6 3" stroke={t.traco} strokeWidth="2" strokeLinecap="round" />
      <circle cx="61" cy="19" r="2.4" fill="#fff" stroke={t.traco} strokeWidth="1" />
      <circle cx="50" cy="32" r="9" {...T(t)} />
      <path d="M41 32 h18 M50 23 c-5 5 -5 13 0 18 M50 23 c5 5 5 13 0 18" stroke={t.traco} strokeWidth="0.9" fill="none" opacity="0.7" />
      <path d="M34 48 C22 46 22 64 38 68" fill="none" stroke={t.traco} strokeWidth="6" strokeLinecap="round" />
      <path d="M34 48 C22 46 22 64 38 68" fill="none" stroke={t.corpo} strokeWidth="4" strokeLinecap="round" />
      <path d="M66 48 C78 46 78 64 62 68" fill="none" stroke={t.traco} strokeWidth="6" strokeLinecap="round" />
      <path d="M66 48 C78 46 78 64 62 68" fill="none" stroke={t.corpo} strokeWidth="4" strokeLinecap="round" />
      <path d="M31 41 h38 c0 24 -7 34 -19 38 c-12 -4 -19 -14 -19 -38 z" {...T(t)} />
      <rect x="33" y="46" width="34" height="5" fill={t.traco} opacity="0.35" />
      <path d="M37 52 c1 10 3 17 8 22" stroke={t.brilho} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M45 78 h10 l3 10 h-16 z" {...T(t)} />
      <path d="M28 88 h44 l4 42 h-52 z" fill={t.base} stroke="#1c1108" strokeWidth="1" />
      {[0, 1, 2, 3].map((l) => [0, 1, 2, 3].map((c) => (
        <rect key={`${l}${c}`} x={31 + c * 10.2} y={93 + l * 9.3} width="7.5" height="6" rx="0.8" fill="#e9c35a" opacity="0.92" />
      )))}
    </g>
  ),
  // Sul-Americana: bola de prata com estrelas e pentágonos no alto, duas alças com o símbolo no meio e o pedestal com
  // os escudos dos campeões em oito colunas.
  "sul-americana": (t) => (
    <g>
      <circle cx="50" cy="16" r="12" {...T(t)} />
      <path d="M50 10 l4 3 -1.5 5 h-5 l-1.5 -5 z" fill={t.traco} opacity="0.6" />
      <path d="M41 22 l2 -2 M59 22 l-2 -2 M44 8 l2 2 M56 8 l-2 2" stroke={t.traco} strokeWidth="1" />
      <path d="M44 27 h12 l-1 6 h-10 z" {...T(t)} />
      <path d="M33 38 C20 38 20 60 37 63" fill="none" stroke={t.traco} strokeWidth="6" strokeLinecap="round" />
      <path d="M33 38 C20 38 20 60 37 63" fill="none" stroke={t.corpo} strokeWidth="4" strokeLinecap="round" />
      <path d="M67 38 C80 38 80 60 63 63" fill="none" stroke={t.traco} strokeWidth="6" strokeLinecap="round" />
      <path d="M67 38 C80 38 80 60 63 63" fill="none" stroke={t.corpo} strokeWidth="4" strokeLinecap="round" />
      <path d="M32 33 h36 c0 24 -6 36 -18 40 c-12 -4 -18 -16 -18 -40 z" {...T(t)} />
      <circle cx="50" cy="48" r="6" fill="none" stroke={t.traco} strokeWidth="1.4" opacity="0.7" />
      <path d="M37 38 c1 12 3 20 8 26" stroke={t.brilho} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M45 73 h10 l2 12 h-14 z" {...T(t)} />
      <path d="M24 85 h52 l4 45 h-60 z" fill={t.base} stroke="#1c1108" strokeWidth="1" />
      {[0, 1, 2, 3].map((l) => [0, 1, 2, 3, 4, 5, 6, 7].map((c) => (
        <rect key={`${l}${c}`} x={26.5 + c * 6.6} y={90 + l * 9.6} width="4.8" height="6" rx="0.6" fill="#d6dbe2" opacity="0.95" />
      )))}
    </g>
  ),
  // A "orelhuda": taça de prata com alças enormes que vão da boca até a base (lembra a Liga dos Campeões).
  orelhuda: (t) => (
    <g>
      <path d="M30 26 C2 22 0 70 30 78 C36 80 40 88 42 96" fill="none" stroke={t.traco} strokeWidth="9" strokeLinecap="round" />
      <path d="M30 26 C2 22 0 70 30 78 C36 80 40 88 42 96" fill="none" stroke={t.corpo} strokeWidth="6" strokeLinecap="round" />
      <path d="M70 26 C98 22 100 70 70 78 C64 80 60 88 58 96" fill="none" stroke={t.traco} strokeWidth="9" strokeLinecap="round" />
      <path d="M70 26 C98 22 100 70 70 78 C64 80 60 88 58 96" fill="none" stroke={t.corpo} strokeWidth="6" strokeLinecap="round" />
      <path d="M26 16 h48 c0 36 -8 54 -24 60 c-16 -6 -24 -24 -24 -60 z" {...T(t)} />
      <ellipse cx="50" cy="16" rx="24" ry="3.5" {...T(t)} />
      <path d="M32 22 c1 20 5 34 12 44" stroke={t.brilho} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M44 76 h12 l2 20 h-16 z" {...T(t)} />
      <path d="M30 96 h40 l6 34 h-52 z" {...T(t)} />
      <path d="M33 102 h34" stroke={t.traco} strokeWidth="1" opacity="0.6" />
    </g>
  ),
  // Liga Europa: grande taça de prata, sem alças, sobre uma base de mármore amarelo.
  "liga-europa": (t) => (
    <g>
      <path d="M20 14 h60 c-2 30 -14 48 -30 52 c-16 -4 -28 -22 -30 -52 z" {...T(t)} />
      <ellipse cx="50" cy="14" rx="30" ry="4.5" {...T(t)} />
      <path d="M28 20 c2 18 8 30 16 38" stroke={t.brilho} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M24 30 q26 10 52 0 M30 44 q20 8 40 0" stroke={t.traco} strokeWidth="1" fill="none" opacity="0.5" />
      <path d="M46 66 h8 v26 h-8 z" {...T(t)} />
      <ellipse cx="50" cy="80" rx="9" ry="3" {...T(t)} />
      <path d="M38 92 h24 l2 6 h-28 z" {...T(t)} />
      <path d="M28 98 h44 l4 32 h-52 z" fill="#e7c24a" stroke="#8a6a12" strokeWidth="1.2" />
      <path d="M34 106 c8 4 16 -2 26 4 M30 120 c10 -4 22 4 40 -2" stroke="#b58e1e" strokeWidth="1" fill="none" opacity="0.7" />
    </g>
  ),
  // Mundial de Clubes (Fifa, 2025): banhado a ouro, um disco com anéis em órbita (os planetas alinhados) num suporte.
  mundial: (t) => (
    <g>
      <circle cx="50" cy="46" r="34" {...T(t)} />
      <circle cx="50" cy="46" r="26" fill="none" stroke={t.traco} strokeWidth="1" opacity="0.55" />
      <ellipse cx="50" cy="46" rx="40" ry="11" fill="none" stroke={t.traco} strokeWidth="3.5" transform="rotate(-20 50 46)" />
      <ellipse cx="50" cy="46" rx="40" ry="11" fill="none" stroke="#f7dd7a" strokeWidth="2" transform="rotate(-20 50 46)" />
      <ellipse cx="50" cy="46" rx="38" ry="9" fill="none" stroke={t.traco} strokeWidth="3" transform="rotate(25 50 46)" />
      <ellipse cx="50" cy="46" rx="38" ry="9" fill="none" stroke="#f7dd7a" strokeWidth="1.6" transform="rotate(25 50 46)" />
      <path d="M30 30 c6 -8 14 -12 22 -12" stroke={t.brilho} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M44 80 h12 l3 20 h-18 z" {...T(t)} />
      <path d="M28 100 h44 l4 30 h-52 z" {...T(t)} />
    </g>
  ),
  // Figuras em espiral segurando o globo, com duas faixas verdes na base (lembra a taça da Copa do Mundo).
  "copa-do-mundo": (t) => (
    <g>
      <circle cx="50" cy="26" r="20" {...T(t)} />
      <path d="M33 18 q17 10 34 0 M31 30 q19 8 38 0 M40 8 q-6 18 4 36 M60 8 q6 18 -4 36" stroke={t.traco} strokeWidth="1.1" fill="none" opacity="0.7" />
      <path d="M38 16 c4 -4 10 -6 14 -5" stroke={t.brilho} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M32 38 C34 60 44 72 42 100 h16 C56 72 66 60 68 38 C60 48 40 48 32 38 z" {...T(t)} />
      <path d="M36 46 C44 58 56 62 58 80 M64 46 C56 58 44 64 42 82" stroke={t.traco} strokeWidth="1.2" fill="none" opacity="0.7" />
      <path d="M36 100 h28 l4 30 h-36 z" {...T(t)} />
      <rect x="34.5" y="106" width="31" height="6" fill="#1f7a3e" />
      <rect x="33.5" y="117" width="33" height="6" fill="#1f7a3e" />
    </g>
  ),
  // Taça alta de prata com alças finas e pedestal de madeira em degraus (Copa América e copas de seleções).
  "taca-alta": (t) => (
    <g>
      <path d="M36 22 C24 22 24 46 40 50" fill="none" stroke={t.traco} strokeWidth="5" strokeLinecap="round" />
      <path d="M36 22 C24 22 24 46 40 50" fill="none" stroke={t.corpo} strokeWidth="3" strokeLinecap="round" />
      <path d="M64 22 C76 22 76 46 60 50" fill="none" stroke={t.traco} strokeWidth="5" strokeLinecap="round" />
      <path d="M64 22 C76 22 76 46 60 50" fill="none" stroke={t.corpo} strokeWidth="3" strokeLinecap="round" />
      <path d="M33 10 h34 c0 30 -6 44 -17 50 c-11 -6 -17 -20 -17 -50 z" {...T(t)} />
      <ellipse cx="50" cy="10" rx="17" ry="2.6" {...T(t)} />
      <path d="M38 15 c1 16 3 26 8 34" stroke={t.brilho} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M46 60 h8 l2 24 h-12 z" {...T(t)} />
      <path d="M36 84 h28 v8 h-28 z" fill={t.base} stroke="#1c1108" strokeWidth="1" />
      <path d="M31 92 h38 v12 h-38 z" fill={t.base} stroke="#1c1108" strokeWidth="1" />
      <path d="M26 104 h48 v26 h-48 z" fill={t.base} stroke="#1c1108" strokeWidth="1" />
      <rect x="40" y="112" width="20" height="8" rx="1" fill="#e9c35a" />
    </g>
  ),
  // Copas regionais (Nordeste, Verde, Sul-Sudeste, Concacaf...): taça com tampa.
  regional: (t) => (
    <g>
      <circle cx="50" cy="14" r="4" {...T(t)} />
      <path d="M36 26 c0 -8 28 -8 28 0 z" {...T(t)} />
      <path d="M34 34 C20 34 22 56 38 58" fill="none" stroke={t.traco} strokeWidth="6" strokeLinecap="round" />
      <path d="M34 34 C20 34 22 56 38 58" fill="none" stroke={t.corpo} strokeWidth="4" strokeLinecap="round" />
      <path d="M66 34 C80 34 78 56 62 58" fill="none" stroke={t.traco} strokeWidth="6" strokeLinecap="round" />
      <path d="M66 34 C80 34 78 56 62 58" fill="none" stroke={t.corpo} strokeWidth="4" strokeLinecap="round" />
      <path d="M32 26 h36 v8 c0 24 -6 36 -18 40 c-12 -4 -18 -16 -18 -40 z" {...T(t)} />
      <path d="M37 32 c1 14 3 24 8 32" stroke={t.brilho} strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="45" y="74" width="10" height="16" {...T(t)} />
      <path d="M36 90 h28 l4 12 h-36 z" {...T(t)} />
      <Pedestal t={t} y={102} largura={46} />
    </g>
  ),
  // Estaduais: taça de pé curto com faixa de fita.
  estadual: (t) => (
    <g>
      <path d="M26 22 h48 c0 30 -10 46 -24 50 c-14 -4 -24 -20 -24 -50 z" {...T(t)} />
      <ellipse cx="50" cy="22" rx="24" ry="3.5" {...T(t)} />
      <path d="M32 28 c1 16 5 28 11 36" stroke={t.brilho} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M36 44 h28 l-2 8 h-24 z" fill="#c0392b" opacity="0.9" />
      <path d="M44 52 l-4 14 4 -3 3 4 2 -15 M56 52 l4 14 -4 -3 -3 4 -2 -15" fill="#c0392b" opacity="0.9" />
      <rect x="44" y="72" width="12" height="16" {...T(t)} />
      <path d="M34 88 h32 l4 12 h-40 z" {...T(t)} />
      <Pedestal t={t} y={100} largura={50} />
    </g>
  ),
  // Ligas de fora: prato/escudo dourado em pé num suporte.
  liga: (t) => (
    <g>
      <path d="M50 8 l30 12 v26 c0 24 -14 40 -30 48 c-16 -8 -30 -24 -30 -48 v-26 z" {...T(t)} />
      <path d="M50 16 l22 9 v20 c0 18 -10 30 -22 36 c-12 -6 -22 -18 -22 -36 v-20 z" fill="none" stroke={t.traco} strokeWidth="1.2" opacity="0.6" />
      <path d="M50 30 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1 z" fill={t.traco} opacity="0.55" />
      <path d="M30 22 c0 18 4 30 10 38" stroke={t.brilho} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M44 94 h12 v10 h-12 z" {...T(t)} />
      <Pedestal t={t} y={104} largura={50} />
    </g>
  ),
  // Supercopas e Recopa: taça baixa e larga.
  supercopa: (t) => (
    <g>
      <path d="M30 46 C14 44 14 66 34 70" fill="none" stroke={t.traco} strokeWidth="7" strokeLinecap="round" />
      <path d="M30 46 C14 44 14 66 34 70" fill="none" stroke={t.corpo} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M70 46 C86 44 86 66 66 70" fill="none" stroke={t.traco} strokeWidth="7" strokeLinecap="round" />
      <path d="M70 46 C86 44 86 66 66 70" fill="none" stroke={t.corpo} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M24 38 h52 c0 24 -10 38 -26 42 c-16 -4 -26 -18 -26 -42 z" {...T(t)} />
      <ellipse cx="50" cy="38" rx="26" ry="4" {...T(t)} />
      <path d="M31 44 c1 12 5 22 11 28" stroke={t.brilho} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <rect x="44" y="80" width="12" height="12" {...T(t)} />
      <path d="M32 92 h36 l4 12 h-44 z" {...T(t)} />
      <Pedestal t={t} y={104} largura={52} />
    </g>
  ),
  // Conference League: 32 hastes de prata torcidas, como o voo da bola, segurando a taça; base e topo de latão escovado.
  conference: (t) => (
    <g>
      <ellipse cx="50" cy="14" rx="24" ry="5" fill="#b9bec4" stroke="#5c636b" strokeWidth="1.2" />
      {Array.from({ length: 11 }, (_, i) => {
        const x = 28 + i * 4.4;
        return <path key={i} d={`M${x} 16 C${x + 14} 46 ${100 - x - 10} 70 ${44 + i * 1.2} 100`} fill="none" stroke={t.traco} strokeWidth="2.6" />;
      })}
      {Array.from({ length: 11 }, (_, i) => {
        const x = 28 + i * 4.4;
        return <path key={i} d={`M${x} 16 C${x + 14} 46 ${100 - x - 10} 70 ${44 + i * 1.2} 100`} fill="none" stroke={t.corpo} strokeWidth="1.5" />;
      })}
      <ellipse cx="50" cy="100" rx="9" ry="3" fill="#b9bec4" stroke="#5c636b" strokeWidth="1.2" />
      <path d="M38 102 h24 l6 28 h-36 z" fill="#b9bec4" stroke="#5c636b" strokeWidth="1.2" />
    </g>
  ),
  // Copas nacionais da Europa (lembram a FA Cup): taça de prata com tampa e fitas nas alças.
  "copa-europa": (t) => (
    <g>
      <circle cx="50" cy="8" r="4" {...T(t)} />
      <path d="M34 22 c0 -12 32 -12 32 0 z" {...T(t)} />
      <path d="M33 30 C18 26 18 52 36 56" fill="none" stroke={t.traco} strokeWidth="6" strokeLinecap="round" />
      <path d="M33 30 C18 26 18 52 36 56" fill="none" stroke={t.corpo} strokeWidth="4" strokeLinecap="round" />
      <path d="M67 30 C82 26 82 52 64 56" fill="none" stroke={t.traco} strokeWidth="6" strokeLinecap="round" />
      <path d="M67 30 C82 26 82 52 64 56" fill="none" stroke={t.corpo} strokeWidth="4" strokeLinecap="round" />
      <path d="M22 34 l-3 26 3 -2 2 3 2 -26 z" fill="#c0392b" />
      <path d="M78 34 l3 26 -3 -2 -2 3 -2 -26 z" fill="#2b6fc0" />
      <path d="M31 22 h38 c0 30 -7 44 -19 48 c-12 -4 -19 -18 -19 -48 z" {...T(t)} />
      <path d="M31 30 q19 6 38 0" stroke={t.traco} strokeWidth="1" fill="none" opacity="0.6" />
      <path d="M36 28 c1 15 4 25 9 32" stroke={t.brilho} strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="45" y="70" width="10" height="18" {...T(t)} />
      <path d="M34 88 h32 l4 12 h-40 z" {...T(t)} />
      <Pedestal t={t} y={100} largura={50} />
    </g>
  ),
  // Eurocopa (Henri Delaunay, desde 2008): taça de prata alta e fina, com alças pequenas, sem base de madeira.
  euro: (t) => (
    <g>
      <path d="M36 18 C28 18 28 34 40 38" fill="none" stroke={t.traco} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M36 18 C28 18 28 34 40 38" fill="none" stroke={t.corpo} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M64 18 C72 18 72 34 60 38" fill="none" stroke={t.traco} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M64 18 C72 18 72 34 60 38" fill="none" stroke={t.corpo} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M34 8 h32 c0 26 -5 38 -12 44 l-2 40 h12 l4 38 h-36 l4 -38 h12 l-2 -40 c-7 -6 -12 -18 -12 -44 z" {...T(t)} />
      <ellipse cx="50" cy="8" rx="16" ry="2.5" {...T(t)} />
      <path d="M39 13 c1 14 3 24 7 32" stroke={t.brilho} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  // Acesso: flâmula verde com a seta para cima.
  acesso: (t) => (
    <g>
      <rect x="22" y="10" width="4" height="120" rx="2" fill="#7c8591" stroke="#4a525c" strokeWidth="1" />
      <circle cx="24" cy="10" r="4" {...T(t)} />
      <path d="M26 16 h56 l-12 26 12 26 h-56 z" fill="#1f7a3e" stroke="#0e3d1f" strokeWidth="1.2" />
      <path d="M48 56 v-26 M38 40 l10 -10 10 10" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26 16 h56 l-3 6 h-53 z" fill={t.corpo} opacity="0.9" />
    </g>
  ),
  // Vice: medalha de prata com fita.
  vice: (t) => (
    <g>
      <path d="M34 8 l14 52 h8 l-14 -52 z" fill="#2b6fc0" />
      <path d="M66 8 l-14 52 h-8 l14 -52 z" fill="#1d4f8f" />
      <circle cx="50" cy="88" r="30" {...T(t)} />
      <circle cx="50" cy="88" r="22" fill="none" stroke={t.traco} strokeWidth="1.2" opacity="0.6" />
      <text x="50" y="98" textAnchor="middle" fontSize="28" fontWeight="800" fill={t.traco} opacity="0.75" fontFamily="Georgia, serif">2</text>
      <path d="M30 74 c4 -10 12 -14 20 -15" stroke={t.brilho} strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  ),
};
