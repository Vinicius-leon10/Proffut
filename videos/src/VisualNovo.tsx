// Vídeo "Visual novo" (dez/2026, R200–R205, já com o visual arredondado): antes e depois, o jogo na cor de cada clube, o cartaz de cada partida, o placar
// de TV num Grêmio x São Paulo de verdade do jogo, a prancheta que se mexe e as camisas no Elenco e no Mercado. O próprio
// vídeo usa o visual novo: letra Archivo, fundo na cor do clube da cena e as listras do cartaz.
// Padrão de sempre (Troca, Flashes, Sons, música), sem legenda e sem voz (a fala em FALAS). Telas de videos/visual/capturar.mjs.
import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FORMACOES } from "../../src/engine/forca";
import type { Formacao } from "../../src/engine/tipos";
import { COR, FONTE, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Flashes, Musica, Sons, Troca, s } from "./padrao";

const TINTA = "#14171a";
/** A fala, para o usuário gravar (sem os segundos). */
export const FALAS = [
  "O Proffut está de cara nova. Olha como era, e olha como ficou.",
  "Agora o jogo fica nas cores do seu clube. Flamengo, vermelho. Palmeiras, verde. Grêmio, azul. Corinthians, preto.",
  "O topo, o menu e a tabela acompanham o seu time. E isso vale para todos os clubes do jogo.",
  "Cada partida ganhou um cartaz, com as cores dos dois times.",
  "Com a bola rolando, o placar parece o da TV. O Grêmio saiu perdendo, empatou e virou.",
  "Na tática, a prancheta se mexe. Mudou a formação, subiu a linha, abriu pelas pontas, ela desenha na hora.",
  "No elenco, os jogadores aparecem com a camisa do clube. E o mercado virou uma vitrine.",
  "Feche e abra o app para atualizar. E comenta aqui, qual é o seu time? Proffut ponto com ponto br.",
];
const CENAS_SEM_VOZ = [0, 5.2, 13.4, 20.2, 25.4, 32.2, 40.6, 47.0, 54.2];
/** Cortes pelas pausas da voz do usuário (silencedetect; voz-visual.mp3 cortada 1,1 s no começo). */
const CENAS_VOZ = [0, 4.25, 11.08, 17.26, 21.18, 26.26, 32.58, 37.7, 45.6];
/** Momentos dentro das cenas que seguem a fala. */
const TEMPOS_SEM_VOZ = { depois: 2.7, clubes: [2.9, 4.2, 5.4, 6.6], todos: 3.6, gols: [2.9, 4.2, 5.2], prancheta: [2.2, 3.7, 5.0], mercado: 3.5, time: 2.6, cartazes: 1 };
const TEMPOS_VOZ: typeof TEMPOS_SEM_VOZ = { depois: 2.8, clubes: [2.3, 3.7, 4.85, 5.8], todos: 3.5, gols: [2.9, 3.75, 4.2], prancheta: [1.9, 2.85, 3.8], mercado: 3.4, time: 3.1, cartazes: 0.72 };
const Tempos = createContext(TEMPOS_SEM_VOZ);
export const DURACAO_VISUAL = s(CENAS_SEM_VOZ[CENAS_SEM_VOZ.length - 1]);
export const DURACAO_VISUAL_VOZ = s(CENAS_VOZ[CENAS_VOZ.length - 1]);

const tela = (nome: string) => staticFile(`visual/${nome}.png`);
const CLUBES = {
  "santa-cruz": { nome: "Santa Cruz", cor: "#9d0310", escuro: "#470000", listras: ["#212121", "#ffffff"] },
  flamengo: { nome: "Flamengo", cor: "#9d0310", escuro: "#470000", listras: ["#212121", "#ffffff"] },
  palmeiras: { nome: "Palmeiras", cor: "#035810", escuro: "#001e00", listras: ["#ffffff", "#0b7a24"] },
  gremio: { nome: "Grêmio", cor: "#0050a2", escuro: "#001d46", listras: ["#212121", "#ffffff"] },
  corinthians: { nome: "Corinthians", cor: "#1d1f23", escuro: "#0b0c0f", listras: ["#ffffff", "#55595f"] },
} as const;
type Cor = keyof typeof CLUBES;

const efeitos = (C: number[], T: typeof TEMPOS_SEM_VOZ): [number, string, number][] => [
  [0.1, "drone", 0.5], [0.3, "boom", 0.6], [T.depois - 1.2, "riser", 0.35], [T.depois, "boom", 0.8],
  [C[1] + 0.3, "tecla", 0.5], ...T.clubes.map((t) => [C[1] + t, "boom", 0.55] as [number, string, number]),
  [C[2] + 0.3, "boom", 0.5], [C[2] + T.todos, "boom", 0.6],
  ...[0.3, 0.8, 1.3, 1.8, 2.3, 2.8].map((t) => [C[3] + t * T.cartazes, "tecla", 0.6] as [number, string, number]),
  [C[4] + 0.3, "apito", 0.3], [C[4] + T.gols[0], "vaia", 0.25], [C[4] + T.gols[1], "torcida", 0.35], [C[4] + T.gols[2], "torcida", 0.45], [C[4] + T.gols[2], "boom", 0.6],
  [C[5] + 0.3, "boom", 0.5], ...T.prancheta.map((t) => [C[5] + t, "tecla", 0.7] as [number, string, number]),
  [C[6] + 0.3, "boom", 0.5], [C[6] + T.mercado, "boom", 0.5],
  [C[7] + 0.3, "apito", 0.3], [C[7] + T.time, "boom", 0.6],
];

function useArchivo() {
  const [pronto] = useState(() => delayRender("archivo"));
  useEffect(() => {
    new FontFace("Archivo", `url(${staticFile("fontes/archivo-latin-wdth-normal.woff2")})`, { weight: "100 900", stretch: "62% 125%" }).load().then((f) => {
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(f);
      continueRender(pronto);
    });
  }, [pronto]);
}

export function VisualNovo({ comVoz = false }: { comVoz?: boolean }) {
  useFontes();
  useArchivo();
  const CENAS = comVoz ? CENAS_VOZ : CENAS_SEM_VOZ;
  const TEMPOS = comVoz ? TEMPOS_VOZ : TEMPOS_SEM_VOZ;
  const partes = [Gancho, Cores, Todos, Cartazes, Partida, PranchetaViva, Camisas, Final];
  return (
    <Tempos.Provider value={TEMPOS}>
      <AbsoluteFill style={{ fontFamily: FONTE, background: "#0b0c0f" }}>
        {partes.map((Parte, i) => {
          const de = s(CENAS[i]);
          const ate = s(CENAS[i + 1]);
          return (
            <Sequence key={i} from={de} durationInFrames={ate - de}>
              <Troca duracao={i === partes.length - 1 ? ate - de + 30 : ate - de}><Parte /></Troca>
            </Sequence>
          );
        })}
        <Flashes cenas={CENAS} />
        <Sons cenas={CENAS} efeitos={efeitos(CENAS, TEMPOS)} escala={0.1} />
        {comVoz && <Audio src={staticFile("voz-visual.mp3")} volume={1} />}
        <Musica volume={0.02} />
      </AbsoluteFill>
    </Tempos.Provider>
  );
}

// ---- Peças --------------------------------------------------------------------------------------------------------

const ARCHIVO: CSSProperties = { fontFamily: "Archivo", fontStretch: "70%", fontWeight: 850, letterSpacing: "-0.01em" };
const suave = (t: number) => 1 - (1 - t) ** 3;
const entre = (f: number, de: number, quadros: number) => interpolate(f, [de, de + quadros], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave });

/** O fundo da cena: a cor do clube, com as listras do cartaz correndo no canto. */
function Pano({ clube, dx = 240 }: { clube: { cor: string; escuro: string; listras: readonly string[] }; dx?: number }) {
  const f = useCurrentFrame();
  const x = Math.sin(f / 50) * 14;
  return (
    <AbsoluteFill style={{ background: clube.cor, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -300, bottom: -300, left: 760 + dx + x, width: 900, background: clube.escuro, transform: "rotate(14deg)" }} />
      <div style={{ position: "absolute", top: -300, bottom: -300, left: 668 + dx + x * 1.5, width: 38, background: clube.listras[0], transform: "rotate(14deg)" }} />
      <div style={{ position: "absolute", top: -300, bottom: -300, left: 596 + dx + x * 1.9, width: 38, background: clube.listras[1], transform: "rotate(14deg)" }} />
    </AbsoluteFill>
  );
}

function Titulo({ children, desde = 2, tamanho = 150, cor = "white" }: { children: ReactNode; desde?: number; tamanho?: number; cor?: string }) {
  const m = useMola(desde, 150);
  return <div style={{ ...ARCHIVO, fontSize: tamanho, lineHeight: 0.98, color: cor, textAlign: "center", opacity: m, transform: `translateY(${(1 - m) * 60}px)`, textShadow: "0 8px 40px rgba(0,0,0,0.45)" }}>{children}</div>;
}

function Etiqueta({ children, desde, fundo = COR.dourado, cor = TINTA, tamanho = 52 }: { children: ReactNode; desde: number; fundo?: string; cor?: string; tamanho?: number }) {
  const m = useMola(desde, 190);
  return <div style={{ ...ARCHIVO, fontStretch: "85%", fontWeight: 750, fontSize: tamanho, background: fundo, color: cor, borderRadius: 999, padding: "14px 40px", opacity: m, transform: `scale(${0.6 + m * 0.4})`, boxShadow: "0 18px 50px rgba(0,0,0,0.35)", whiteSpace: "nowrap" }}>{children}</div>;
}

const PROPORCAO = 393 / 852;
/** O iPhone com a hora e a câmera desenhadas; o conteúdo da tela vai em `children` (imagens de 393 x 852). */
function Fone({ children, largura, desde = 0, giro = 0, estilo }: { children: ReactNode; largura: number; desde?: number; giro?: number; estilo?: CSSProperties }) {
  const f = useCurrentFrame();
  const m = useMola(desde, 95);
  const k = largura / 640;
  return (
    <div style={{ perspective: 2400, ...estilo }}>
      <div style={{ width: largura, padding: 15 * k, borderRadius: 92 * k, background: "#0d0f12", boxSizing: "border-box", boxShadow: `0 ${50 * k}px ${110 * k}px rgba(0,0,0,0.55), 0 0 0 ${3 * k}px rgba(255,255,255,0.16)`, opacity: Math.min(1, m * 1.4), transform: `translateY(${(1 - m) * 420}px) rotateY(${giro + Math.sin(f / 42) * 3}deg) rotateX(${(1 - m) * 24}deg)` }}>
        <div style={{ position: "relative", borderRadius: 78 * k, overflow: "hidden", aspectRatio: PROPORCAO, background: "white" }}>
          {children}
          <div style={{ position: "absolute", top: 26 * k, left: 78 * k, color: "white", fontWeight: 800, fontSize: 27 * k }}>9:41</div>
          <div style={{ position: "absolute", top: 18 * k, left: "50%", width: 184 * k, height: 50 * k, marginLeft: -92 * k, borderRadius: 40, background: "black" }} />
          <div style={{ position: "absolute", top: 33 * k, right: 78 * k, width: 42 * k, height: 20 * k, borderRadius: 7 * k, background: "white" }} />
        </div>
      </div>
    </div>
  );
}
const Tela = ({ nome, estilo }: { nome: string; estilo?: CSSProperties }) => <Img src={tela(nome)} style={{ position: "absolute", inset: 0, width: "100.6%", ...estilo }} />;

/** Um corte inclinado, como o do cartaz: a tela nova entra da direita para a esquerda, de 0 a 1. */
const corte = (k: number) => { const x = 130 - k * 160; return `polygon(${x + 25}% 0, 100% 0, 100% 100%, ${x}% 100%)`; };

const coluna: CSSProperties = { alignItems: "center", justifyContent: "flex-start", paddingTop: 150, gap: 44 };

// ---- Cenas --------------------------------------------------------------------------------------------------------

function Gancho() {
  const { depois } = useContext(Tempos);
  const f = useCurrentFrame();
  const k = entre(f, s(depois), 16);
  const verde = { cor: "#143826", escuro: "#0b2418", listras: ["#1d4a34", "#1d4a34"] };
  return (
    <AbsoluteFill>
      <Pano clube={verde} />
      <AbsoluteFill style={{ clipPath: corte(k) }}><Pano clube={CLUBES["santa-cruz"]} /></AbsoluteFill>
      <AbsoluteFill style={coluna}>
        <Titulo tamanho={176}>Cara nova</Titulo>
        <div style={{ height: 90 }}>
          {k < 0.5 ? <Etiqueta key="a" desde={8} fundo="rgba(255,255,255,0.16)" cor="white">Antes</Etiqueta> : <Etiqueta key="d" desde={s(depois) + 4}>Agora</Etiqueta>}
        </div>
        <Fone largura={690} desde={-14} giro={-5}>
          <Tela nome="antes-clube" />
          <div style={{ position: "absolute", inset: 0, clipPath: corte(k) }}><Tela nome="clube-santa-cruz" /></div>
        </Fone>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

const ORDEM: Cor[] = ["flamengo", "palmeiras", "gremio", "corinthians"];
/** O mesmo celular troca de clube e a cena inteira muda de cor junto. */
function Cores() {
  const { clubes } = useContext(Tempos);
  const f = useCurrentFrame();
  const i = Math.max(0, clubes.filter((t) => f >= s(t)).length - 1);
  const mostra = ORDEM.map((c, n) => ({ c, k: n === 0 ? 1 : entre(f, s(clubes[n]), 12) }));
  const nome = f < s(clubes[0]) ? null : CLUBES[ORDEM[i]].nome;
  return (
    <AbsoluteFill>
      {mostra.map(({ c, k }) => <AbsoluteFill key={c} style={{ clipPath: k < 1 ? corte(k) : undefined }}><Pano clube={CLUBES[c]} /></AbsoluteFill>)}
      <AbsoluteFill style={{ ...coluna, gap: 50 }}>
        <div style={{ height: 300, display: "flex", alignItems: "center" }}>
          {nome ? <Titulo key={nome} desde={s(clubes[i])} tamanho={nome.length > 9 ? 200 : 230}>{nome}</Titulo> : <Titulo>As cores<br />do seu clube</Titulo>}
        </div>
        <Fone largura={690} desde={4} giro={5}>
          {mostra.map(({ c, k }) => <div key={c} style={{ position: "absolute", inset: 0, clipPath: k < 1 ? corte(k) : undefined }}><Tela nome={`clube-${c}`} /></div>)}
        </Fone>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/** Um mural com os oito clubes subindo e descendo. */
function Todos() {
  const { todos } = useContext(Tempos);
  const f = useCurrentFrame();
  const colunas = [["gremio", "flamengo", "corinthians", "palmeiras"], ["fluminense", "santa-cruz", "criciuma", "gremio"], ["corinthians", "palmeiras", "gremio", "flamengo"]];
  const m = useMola(4, 60);
  return (
    <AbsoluteFill style={{ background: "#0b0c0f", overflow: "hidden" }}>
      <AbsoluteFill style={{ perspective: 1900 }}>
        <div style={{ position: "absolute", left: -170, top: -420, display: "flex", gap: 36, transform: `rotateX(18deg) rotateZ(-10deg) scale(${1.25 - m * 0.17})`, opacity: m }}>
          {colunas.map((c, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 36, transform: `translateY(${(i % 2 ? -1 : 1) * (f * 1.7 - 170)}px)` }}>
              {c.map((n) => <Fone key={n} largura={440} desde={-60}><Tela nome={`clube-${n}`} /></Fone>)}
            </div>
          ))}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 34% at 50% 44%, rgba(8,9,12,0.94) 30%, rgba(8,9,12,0.25) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 40, paddingBottom: 230 }}>
        <Titulo desde={8} tamanho={168}>Topo, menu<br />e tabela</Titulo>
        <Etiqueta desde={s(todos)} tamanho={60}>Vale para todos os clubes</Etiqueta>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

const CONFRONTOS = ["flamengo", "gremio", "palmeiras", "santa-cruz", "corinthians", "fluminense"];
/** Os cartazes caem um embaixo do outro, cada um de um lado. */
function Cartazes() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#e9eae7" }}>
      <AbsoluteFill style={{ ...coluna, paddingTop: 140, gap: 34 }}>
        <Titulo cor={TINTA} tamanho={160}><span style={{ textShadow: "none" }}>Um cartaz<br />para cada jogo</span></Titulo>
        <div style={{ position: "relative", width: 1080, height: 1500, overflow: "hidden" }}>
          {CONFRONTOS.map((c, i) => <Faixa key={c} nome={c} i={i} f={f} />)}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
function Faixa({ nome, i, f }: { nome: string; i: number; f: number }) {
  const { cartazes } = useContext(Tempos);
  const m = useMola(s((0.3 + i * 0.5) * cartazes), 110);
  // Os seis cabem na tela dois a dois na altura: a pilha sobe devagar para mostrar todos.
  const sobe = interpolate(f, [s(1.6 * cartazes), s(4.4 * cartazes)], [0, -560], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t * (3 - 2 * t) });
  return (
    <div style={{ position: "absolute", left: 50, top: i * 392 + sobe, width: 980, height: 360, borderRadius: 72, overflow: "hidden", opacity: Math.min(1, m * 1.5), transform: `translateX(${(1 - m) * (i % 2 ? 1000 : -1000)}px)`, boxShadow: "0 26px 60px rgba(20,23,26,0.3)" }}>
      <Img src={tela(`cartaz-${nome}`)} style={{ position: "absolute", left: -4, top: -8, width: 988 }} />
    </div>
  );
}

/** Grêmio 2 x 1 São Paulo, de virada: o campo, o placar de TV e os lances. */
function Partida() {
  const { gols } = useContext(Tempos);
  const f = useCurrentFrame();
  const n = gols.filter((t) => f >= s(t)).length;
  const qual = ["jogo-0x0", "jogo-0x1", "jogo-1x1", "jogo-2x1"][n];
  const texto = ["", "0 x 1", "1 x 1", "Virou!"][n];
  const pulo = useMola(n ? s(gols[n - 1]) : -60, 200);
  return (
    <AbsoluteFill>
      <Pano clube={CLUBES.gremio} />
      <AbsoluteFill style={coluna}>
        <div style={{ height: 210, display: "flex", alignItems: "center" }}>
          {n ? <Titulo key={texto} desde={s(gols[n - 1])} tamanho={230} cor={n === 3 ? COR.dourado : "white"}>{texto}</Titulo> : <Titulo tamanho={170}>Placar de TV</Titulo>}
        </div>
        <div style={{ transform: `scale(${1 + (1 - pulo) * 0.05})` }}>
          <Fone largura={760} desde={2} giro={-4}><Tela nome={qual} /></Fone>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

const L = 160, A = 92;
interface Passo { formacao: Formacao; sobe: number; aperta: [number, number]; valores: [number, number, number]; pontas: number }
/** As mesmas escolhas e forças da aba Tática do Santa Cruz capturada: 3-4-3, linha alta e, por fim, pressão pelas pontas. */
const PASSOS: Passo[] = [
  { formacao: "4-4-2", sobe: 0, aperta: [L * 0.3, L * 0.66], valores: [64, 63, 66], pontas: 0 },
  { formacao: "3-4-3", sobe: 0, aperta: [L * 0.3, L * 0.66], valores: [59, 58, 69], pontas: 0 },
  { formacao: "3-4-3", sobe: 11, aperta: [L * 0.3, L * 0.66], valores: [57, 60, 71], pontas: 0 },
  { formacao: "3-4-3", sobe: 11, aperta: [L * 0.6, L - 5], valores: [58, 62, 60], pontas: 1 },
];
const lugares = (p: Passo) => FORMACOES[p.formacao].map((v) => {
  const x = 5 + ((100 - v.y) / 100) * (L - 12), y = 4 + (v.x / 100) * (A - 8);
  return { pos: v.pos, x: v.pos === "G" ? x : v.pos === "Z" || v.pos === "L" ? x + p.sobe : v.pos === "M" ? x + p.sobe * 0.5 : x, y };
});
const MEIO = [`M88 ${A / 2} L141 ${A / 2}`, `M83 ${A / 2 - 11} L112 ${A / 2 - 4}`, `M83 ${A / 2 + 11} L112 ${A / 2 + 4}`];
const PONTAS = ["M58 9 L126 9 Q138 10 141 30", `M58 ${A - 9} L126 ${A - 9} Q138 ${A - 10} 141 ${A - 30}`];

function PranchetaViva() {
  const { prancheta } = useContext(Tempos);
  const f = useCurrentFrame();
  const n = prancheta.filter((t) => f >= s(t)).length;
  const k = n ? entre(f, s(prancheta[n - 1]), 16) : 1;
  const [a, b] = [PASSOS[Math.max(0, n - 1)], PASSOS[n]];
  const mistura = (x: number, y: number) => x + (y - x) * k;
  const [pa, pb] = [lugares(a), lugares(b)];
  const pontos = pb.map((p, i) => ({ pos: p.pos, x: mistura(pa[i].x, p.x), y: mistura(pa[i].y, p.y) }));
  const defesa = mistura(...([pa, pb].map((l) => Math.max(...l.filter((p) => p.pos === "Z").map((p) => p.x))) as [number, number]));
  const ap = [mistura(a.aperta[0], b.aperta[0]), mistura(a.aperta[1], b.aperta[1])];
  const pontas = mistura(a.pontas, b.pontas);
  const m = useMola(4, 100);
  const riscos = { fill: "none", stroke: "rgba(255,255,255,0.4)", strokeWidth: 0.6 };
  const seta = (d: string, op: number, desenha: number) => (
    <g key={d} opacity={op}><path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - desenha} fill="none" stroke={COR.dourado} strokeWidth={1.5} strokeLinecap="round" markerEnd={desenha > 0.95 ? "url(#seta-video)" : undefined} /></g>
  );
  const escolhas = ["3-4-3", "Linha alta", "Pelas pontas"];
  return (
    <AbsoluteFill>
      <Pano clube={CLUBES["santa-cruz"]} />
      <AbsoluteFill style={{ ...coluna, paddingTop: 230, gap: 70 }}>
        <Titulo tamanho={166}>A prancheta<br />se mexe</Titulo>
        <div style={{ perspective: 2000 }}>
          <div style={{ width: 1000, background: "#430000", borderRadius: 70, padding: "34px 30px 26px", boxSizing: "border-box", boxShadow: "0 50px 110px rgba(0,0,0,0.5)", opacity: m, transform: `translateY(${(1 - m) * 300}px) rotateX(${10 - m * 4}deg) rotateY(${Math.sin(f / 40) * 3}deg)` }}>
            <svg viewBox={`3 2 ${L - 6} ${A - 4}`} style={{ width: "100%", display: "block" }}>
              <defs><marker id="seta-video" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M1 1 L6 4 L1 7" fill="none" stroke={COR.dourado} strokeWidth="1.5" strokeLinecap="round" /></marker></defs>
              <rect x={ap[0]} y={4} width={ap[1] - ap[0]} height={A - 8} fill="rgba(255,255,255,0.09)" />
              <g {...riscos}>
                <rect x="5" y="4" width={L - 10} height={A - 8} rx="1" /><path d={`M${L / 2} 4 V${A - 4}`} /><circle cx={L / 2} cy={A / 2} r="11" />
                <path d={`M5 ${A / 2 - 22} h20 v44 h-20 M5 ${A / 2 - 10} h7 v20 h-7 M${L - 5} ${A / 2 - 22} h-20 v44 h20 M${L - 5} ${A / 2 - 10} h-7 v20 h7`} />
              </g>
              <path d={`M${defesa + 6} 8 V${A - 8}`} stroke="rgba(255,255,255,0.8)" strokeWidth={0.7} strokeDasharray="2.4 1.8" />
              {pontas < 1 && MEIO.map((d) => seta(d, 1 - pontas, 1))}
              {pontas > 0 && PONTAS.map((d) => seta(d, 1, pontas))}
              {pontos.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="4.1" fill={p.pos === "G" ? "#9aa1a3" : "white"} />)}
            </svg>
            <div style={{ display: "flex", justifyContent: "space-around", color: "white", marginTop: 14 }}>
              {["Defesa", "Meio", "Ataque"].map((t, i) => (
                <div key={t} style={{ display: "flex", alignItems: "baseline", gap: 14 }}><span style={{ ...ARCHIVO, fontSize: 96 }}>{Math.round(mistura(a.valores[i], b.valores[i]))}</span><span style={{ fontFamily: "Archivo", fontWeight: 500, fontSize: 38, opacity: 0.85 }}>{t}</span></div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 20 }}>
          {escolhas.map((t, i) => <Etiqueta key={t} desde={s(prancheta[i])} fundo={n === i + 1 ? COR.dourado : "white"} tamanho={50}>{t}</Etiqueta>)}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/** O Elenco com as camisas; depois o Mercado passa na frente. */
function Camisas() {
  const { mercado } = useContext(Tempos);
  const f = useCurrentFrame();
  const k = entre(f, s(mercado), 18);
  return (
    <AbsoluteFill>
      <Pano clube={CLUBES["santa-cruz"]} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <div style={{ height: 180 }}>{k < 0.3 ? <Titulo key="e" tamanho={130}>Camisas no elenco</Titulo> : <Titulo key="m" desde={s(mercado) + 3} tamanho={156}>Mercado vitrine</Titulo>}</div>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 420, left: 180 - k * 330, transform: `scale(${1 - k * 0.14})`, filter: `brightness(${1 - k * 0.45})` }}><Fone largura={720} desde={4} giro={-5}><Tela nome="elenco" /></Fone></div>
      {k > 0 && <div style={{ position: "absolute", top: 420, left: 1150 - k * 850 }}><Fone largura={720} desde={-60} giro={-5}><Tela nome="mercado" /></Fone></div>}
    </AbsoluteFill>
  );
}

function Final() {
  const { time } = useContext(Tempos);
  const f = useCurrentFrame();
  // O fundo passa de um clube para o outro, com o mesmo corte do cartaz.
  const vez = Math.floor(f / 39);
  const clube = (i: number) => CLUBES[ORDEM[((i % ORDEM.length) + ORDEM.length) % ORDEM.length]];
  return (
    <AbsoluteFill>
      <Pano clube={clube(vez - 1)} dx={330} />
      <AbsoluteFill style={{ clipPath: vez ? corte(entre(f, vez * 39, 12)) : undefined }}><Pano clube={clube(vez)} dx={330} /></AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 56, paddingBottom: 200 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <Icone tamanho={170} desde={2} />
          <Titulo desde={5} tamanho={210}>Proffut</Titulo>
        </div>
        <Etiqueta desde={s(0.6)} fundo="white" tamanho={56}>Feche e abra o app para atualizar</Etiqueta>
        <div style={{ height: 40 }} />
        <Titulo desde={s(time)} tamanho={200}>Qual é o<br />seu time?</Titulo>
        <Etiqueta desde={s(time + 1.5)} tamanho={70}>proffut.com.br</Etiqueta>
        <Etiqueta desde={s(time + 2.0)} fundo="rgba(255,255,255,0.18)" cor="white" tamanho={50}>@proffutoficial</Etiqueta>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
