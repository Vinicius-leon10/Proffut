// Vídeo "Táticas novas" (dez/2026, R199): 12 formações, como o time joga, funções, o cartão "Contra o próximo adversário"
// (uma tática ganha da outra), o cansaço por jogo e o plano de jogo virando um São Paulo x Corinthians de verdade do jogo.
// Padrão de sempre (frases animadas, Troca, Flashes, Sons), sem legenda e sem voz (a fala em FALAS), com a música padrão.
// Telas de videos/taticas/capturar.mjs.
import { createContext, useContext, type ReactNode } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FORMACOES } from "../../src/engine/forca";
import type { Formacao } from "../../src/engine/tipos";
import { COR, FONTE, SERIFADA, Fundo, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Pilula } from "./variantes/VersaoFlutuante";
import { Flashes, Musica, Sons, Troca, s } from "./padrao";
import { Celular, Palco, Titulo } from "./NovoEndereco";

const TINTA = "#10221a";
const VERMELHO = "#d64545";
/** A fala, para o usuário gravar (sem os segundos). */
export const FALAS = [
  "Agora, no Proffut, uma tática ganha da outra.",
  "São doze formações. Entraram o quatro dois três um, o três quatro três, a retranca do cinco quatro um e mais três.",
  "Escolha a linha de defesa, a marcação, o ritmo, as jogadas e até o escanteio.",
  "Diga o que cada um faz: lateral que apoia, meia que chega na área, centroavante fixo.",
  "Antes do clássico, veja como o Corinthians joga. Com linha alta e pressão, a sua tática só atrapalha.",
  "Mudou para linha recuada, marcação normal e jogo pelas pontas? Agora tudo fica a seu favor.",
  "Mas atenção: tática mais intensa cansa mais. A tela mostra o cansaço por jogo.",
  "E tem o plano de jogo. Perdendo depois dos setenta, o auxiliar manda o time para o ataque total.",
  "Olha só: zero a um aos setenta. O plano entrou, e o São Paulo virou para dois a um.",
  "Monte a sua tática. Proffut ponto com ponto br.",
];
const CENAS_SEM_VOZ = [0, 3.4, 11.8, 18.0, 24.4, 31.6, 38.2, 43.8, 50.8, 58.2, 62.8];
/** Cortes pelas pausas da voz do usuário (silencedetect; voz cortada 2,69 s no começo). */
const CENAS_VOZ = [0, 3.31, 11.41, 16.23, 21.91, 27.68, 33.2, 38.19, 43.51, 48.84, 53.6];
/** Momentos dentro das cenas que seguem a fala: itens de "como joga", a ordem ligada e a partida (plano, empate, virada). */
const TEMPOS_SEM_VOZ = { itens: [0.7, 1.6, 2.5, 3.4, 4.3], favor: 4.4, liga: 2.4, perdendo: 4.6, plano: 2.0, empate: 4.2, virada: 5.5 };
const TEMPOS_VOZ: typeof TEMPOS_SEM_VOZ = { itens: [0.5, 1.2, 1.9, 2.6, 3.3], favor: 3.9, liga: 1.6, perdendo: 2.8, plano: 2.4, empate: 3.4, virada: 4.2 };
const Tempos = createContext(TEMPOS_SEM_VOZ);
export const DURACAO_TATICAS = s(CENAS_SEM_VOZ[CENAS_SEM_VOZ.length - 1]);
export const DURACAO_TATICAS_VOZ = s(CENAS_VOZ[CENAS_VOZ.length - 1]);
const VOZ = "voz-taticas.mp3";

const tela = (nome: string) => staticFile(`taticas/${nome}.png`);

const efeitos = (C: number[], T: typeof TEMPOS_SEM_VOZ): [number, string, number][] => [
  [0.1, "drone", 0.5], [0.3, "boom", 0.7], [1.5, "boom", 0.5],
  [C[1] + 0.3, "boom", 0.5], ...TROCAS.map((t) => [C[1] + t, "tecla", 0.5] as [number, string, number]),
  [C[2] + 0.3, "boom", 0.5], ...T.itens.map((t) => [C[2] + t, "tecla", 0.5] as [number, string, number]),
  [C[3] + 0.3, "boom", 0.5], ...[1.4, 2.7, 4.2].map((t) => [C[3] + t, "tecla", 0.5] as [number, string, number]),
  [C[4] + 0.3, "boom", 0.5], [C[4] + 3.4, "vaia", 0.2],
  [C[5] + 0.3, "tecla", 0.5], [C[5] + 1.5, "tecla", 0.6], [C[5] + 2.7, "tecla", 0.6], [C[5] + T.favor, "boom", 0.6], [C[5] + T.favor, "torcida", 0.25],
  [C[6] + 0.3, "boom", 0.5], [C[6] + 1.6, "coracao", 0.5],
  [C[7] + 0.3, "boom", 0.5], [C[7] + T.liga, "tecla", 0.7], [C[7] + T.liga + 0.8, "riser", 0.35],
  [C[8] + 0.2, "tique", 0.4], [C[8] + T.plano, "apito", 0.3], [C[8] + T.empate, "torcida", 0.35], [C[8] + T.virada, "torcida", 0.45], [C[8] + T.virada, "boom", 0.6],
  [C[9] + 0.3, "apito", 0.35], [C[9] + 2.0, "boom", 0.6],
];

export function TaticasNovas({ comVoz = false }: { comVoz?: boolean }) {
  useFontes();
  const CENAS = comVoz ? CENAS_VOZ : CENAS_SEM_VOZ;
  const TEMPOS = comVoz ? TEMPOS_VOZ : TEMPOS_SEM_VOZ;
  const partes = [Gancho, Formacoes, ComoJoga, Funcoes, Ruim, Boa, Cansaco, Plano, Partida, Final];
  return (
    <Tempos.Provider value={TEMPOS}>
    <AbsoluteFill style={{ fontFamily: FONTE }}>
      <Fundo />
      {partes.map((Parte, i) => {
        const de = s(CENAS[i]);
        const ate = s(CENAS[i + 1]);
        return (
          <Sequence key={i} from={de} durationInFrames={ate - de}>
            <Troca duracao={ate - de}><Parte /></Troca>
          </Sequence>
        );
      })}
      <Flashes cenas={CENAS} />
      <Sons cenas={CENAS} efeitos={efeitos(CENAS, TEMPOS)} escala={0.1} />
      {comVoz && <Audio src={staticFile(VOZ)} volume={1} />}
      <Musica volume={0.02} />
    </AbsoluteFill>
    </Tempos.Provider>
  );
}

// ---- Peças --------------------------------------------------------------------------------------------------------

/** Um pedaço da tela do jogo, ampliado, entrando de baixo com um pouco de 3D. `folga`: borda para os pedaços sem cartão; `corte`: mostra só essa altura (sobre a largura). */
function Recorte({ src, largura, desde, giro = -4, folga = 0, corte }: { src: string; largura: number; desde: number; giro?: number; folga?: number; corte?: number }) {
  const f = useCurrentFrame();
  const m = useMola(desde, 130);
  return (
    <div style={{ perspective: 1800 }}>
      <div style={{ width: largura, boxSizing: "border-box", padding: folga, background: "#fbfbf7", borderRadius: 34, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,0.55), 0 0 0 3px rgba(255,255,255,0.15)", opacity: m, transform: `rotateY(${giro + Math.sin(f / 35) * 2}deg) translateY(${(1 - m) * 200}px) scale(${0.85 + m * 0.15})` }}>
        <div style={corte ? { height: (largura - 2 * folga) * corte, overflow: "hidden" } : undefined}><Img src={src} style={{ width: "100%", display: "block" }} /></div>
      </div>
    </div>
  );
}

const topo = { alignItems: "center", justifyContent: "flex-start", paddingTop: 130, gap: 34 } as const;

/** Mostra a última tela cuja hora já chegou. */
const naHora = (f: number, lista: [number, string][]) => lista.filter(([t]) => f >= s(t)).at(-1)?.[1] ?? lista[0][1];

function Balanca({ children, desde }: { children: ReactNode; desde: number }) {
  const m = useMola(desde, 200);
  return <div style={{ transform: `scale(${1 + (1 - m) * 0.05})` }}>{children}</div>;
}

// ---- Cenas --------------------------------------------------------------------------------------------------------

function Gancho() {
  const a = useMola(4, 120);
  const b = useMola(12, 120);
  const caixa = { width: 380, padding: "44px 0", borderRadius: 44, textAlign: "center", fontFamily: SERIFADA, fontSize: 96, boxShadow: "0 30px 80px rgba(0,0,0,0.5)" } as const;
  return (
    <Palco gap={64}>
      <Titulo texto={<>Uma tática<br />ganha da outra</>} desde={2} tamanho={128} />
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ ...caixa, background: COR.esmeralda, color: "white", opacity: a, transform: `translateX(${(1 - a) * -400}px) rotate(-4deg)` }}>4-2-3-1</div>
        <span style={{ color: "white", fontWeight: 900, fontSize: 70, opacity: b }}>x</span>
        <div style={{ ...caixa, background: VERMELHO, color: "white", opacity: b, transform: `translateX(${(1 - b) * 400}px) rotate(4deg)` }}>3-4-3</div>
      </div>
      <Pilula desde={s(1.4)} fundo={COR.dourado} cor={TINTA} tamanho={48}>Atualização no Proffut</Pilula>
    </Palco>
  );
}

const TROCAS = [1.6, 3.1, 4.6, 5.6, 6.4, 7.2];
const NOVAS: Formacao[] = ["4-2-3-1", "3-4-3", "5-4-1", "4-1-4-1", "4-3-1-2", "3-4-2-1"];

/** O campinho com os 11 pontos andando de uma formação nova para a outra. */
function Formacoes() {
  const f = useCurrentFrame();
  const i = TROCAS.filter((t) => f >= s(t)).length;
  const de = FORMACOES[i <= 1 ? "4-4-2" : NOVAS[i - 2]];
  const atual: Formacao = i === 0 ? "4-4-2" : NOVAS[i - 1];
  const para = FORMACOES[atual];
  const k = i === 0 ? 1 : interpolate(f, [s(TROCAS[i - 1]), s(TROCAS[i - 1]) + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 });
  const m = useMola(s(0.3), 120);
  const L = 860, A = 1000;
  return (
    <AbsoluteFill style={topo}>
      <Titulo texto="12 formações" desde={2} tamanho={120} />
      <div style={{ display: "flex", alignItems: "center", gap: 24, height: 130 }}>
        <span style={{ fontFamily: SERIFADA, fontSize: 120, color: COR.dourado }}>{atual}</span>
        {i > 0 && <span style={{ background: COR.esmeralda, color: "white", fontWeight: 800, fontSize: 38, borderRadius: 999, padding: "10px 26px" }}>NOVA</span>}
      </div>
      <div style={{ perspective: 2000 }}>
        <div style={{ position: "relative", width: L, height: A, borderRadius: 44, overflow: "hidden", opacity: m, transform: `rotateX(${14 + (1 - m) * 30}deg) scale(${0.85 + m * 0.15})`, background: "repeating-linear-gradient(180deg, #3f7f36 0 100px, #4a8f3f 100px 200px)", boxShadow: "0 60px 120px rgba(0,0,0,0.6)" }}>
          <svg viewBox="0 0 86 100" width={L} height={A} style={{ position: "absolute" }}>
            <g fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.5">
              <rect x="3" y="3" width="80" height="94" /><line x1="3" x2="83" y1="50" y2="50" /><circle cx="43" cy="50" r="10" />
              <rect x="22" y="3" width="42" height="14" /><rect x="22" y="83" width="42" height="14" />
            </g>
          </svg>
          {para.map((v, n) => {
            const x = de[n].x + (v.x - de[n].x) * k;
            const y = de[n].y + (v.y - de[n].y) * k;
            return (
              <div key={n} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: 84, height: 84, borderRadius: "50%", transform: "translate(-50%, -50%)", background: v.pos === "G" ? COR.dourado : "white", border: `8px solid ${v.pos === "G" ? TINTA : VERMELHO}`, boxShadow: "0 14px 26px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 36, color: TINTA }}>{v.pos}</div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}

function ComoJoga() {
  const T = useContext(Tempos);
  const itens = ["linha", "marcacao", "ritmo", "jogadas", "escanteios"];
  return (
    <AbsoluteFill style={{ ...topo, gap: 22, paddingTop: 110 }}>
      <Titulo texto="Como o time joga" desde={2} tamanho={92} />
      {itens.map((n, i) => <Recorte key={n} src={tela(`item-${n}`)} largura={880} folga={26} corte={i ? 0.235 : 0.2} desde={s(T.itens[i])} giro={i % 2 ? 3 : -3} />)}
    </AbsoluteFill>
  );
}

function Funcoes() {
  return (
    <AbsoluteFill style={{ ...topo, gap: 40 }}>
      <Titulo texto={<>Cada um<br />com a sua função</>} desde={2} tamanho={100} />
      {["laterais", "meias", "centroavante"].map((n, i) => <Recorte key={n} src={tela(`item-${n}`)} largura={940} folga={34} corte={[0.33, 0.36, 0.3][i]} desde={s([1.4, 2.7, 4.2][i])} giro={i % 2 ? 4 : -4} />)}
    </AbsoluteFill>
  );
}

/** A tática errada contra o Corinthians. */
function Ruim() {
  return (
    <Palco gap={44}>
      <Titulo texto={<>Estude o<br />adversário</>} desde={2} tamanho={116} />
      <Recorte src={tela("rival-1")} largura={1000} desde={s(0.8)} />
      <div style={{ display: "flex", gap: 16 }}>
        <Pilula desde={s(3.2)} fundo={VERMELHO} cor="white" tamanho={42}>Linha alta</Pilula>
        <Pilula desde={s(3.9)} fundo={VERMELHO} cor="white" tamanho={42}>Pressão alta</Pilula>
      </div>
    </Palco>
  );
}

/** Mudando a tática, as dicas viram a favor. */
function Boa() {
  const T = useContext(Tempos);
  const f = useCurrentFrame();
  const qual = naHora(f, [[0, "rival-1"], [0.6, "rival-2"], [1.9, "rival-3"], [3.4, "rival-4"]]);
  const quando = { "rival-1": 0, "rival-2": s(0.6), "rival-3": s(1.9), "rival-4": s(3.4) }[qual] ?? 0;
  return (
    <AbsoluteFill style={{ ...topo, paddingTop: 260, gap: 44 }}>
      <Titulo texto={<>Mude a tática,<br />mude o jogo</>} desde={2} tamanho={110} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ display: "flex", gap: 16 }}>
          <Pilula desde={s(0.6)} fundo={COR.esmeralda} cor="white" tamanho={40}>Linha recuada</Pilula>
          <Pilula desde={s(1.9)} fundo={COR.esmeralda} cor="white" tamanho={40}>Marcação normal</Pilula>
        </div>
        <Pilula desde={s(3.4)} fundo={COR.esmeralda} cor="white" tamanho={40}>Pelas pontas</Pilula>
      </div>
      <Balanca desde={quando} key={qual}><Recorte src={tela(qual)} largura={1000} desde={-60} /></Balanca>
      <Pilula desde={s(T.favor)} fundo={COR.dourado} cor={TINTA} tamanho={48}>✓ Tudo a seu favor</Pilula>
    </AbsoluteFill>
  );
}

function Cansaco() {
  return (
    <AbsoluteFill style={topo}>
      <Titulo texto={<>Mais intensa,<br />cansa mais</>} desde={2} tamanho={116} />
      <Pilula desde={s(0.8)} fundo={COR.dourado} cor={TINTA} tamanho={40}>Pressão e linha alta</Pilula>
      <Recorte src={tela("forca-alta")} largura={940} desde={s(1.0)} giro={-4} />
      <Pilula desde={s(2.4)} fundo="rgba(255,255,255,0.14)" cor="white" tamanho={40}>Linha recuada, sem pressão</Pilula>
      <Recorte src={tela("forca-normal")} largura={940} desde={s(2.6)} giro={4} />
    </AbsoluteFill>
  );
}

function Plano() {
  const T = useContext(Tempos);
  const f = useCurrentFrame();
  const ligado = f >= s(T.liga);
  return (
    <Palco gap={48}>
      <Titulo texto="Plano de jogo" desde={2} tamanho={124} />
      <Balanca desde={ligado ? s(T.liga) : 0} key={String(ligado)}><Recorte src={tela(ligado ? "plano-ligado" : "plano-desligado")} largura={1000} desde={ligado ? -60 : s(0.4)} /></Balanca>
      <Pilula desde={s(T.liga + 0.3)} fundo={COR.esmeralda} cor="white" tamanho={44}>O auxiliar muda sozinho</Pilula>
      <Pilula desde={s(T.perdendo)} fundo={VERMELHO} cor="white" tamanho={48}>Perdendo aos 70' → Ataque total</Pilula>
    </Palco>
  );
}

/** A partida: 0 x 1 aos 70, o plano entra, empate aos 80 e virada aos 81. */
function Partida() {
  const T = useContext(Tempos);
  const f = useCurrentFrame();
  const qual = naHora(f, [[0, "jogo-plano-1"], [T.empate, "jogo-1x1"], [T.virada, "jogo-2x1"]]);
  const [texto, fundo, cor, desde] = f < s(T.empate) ? ["70' · O plano entrou", COR.dourado, TINTA, T.plano] as const : f < s(T.virada) ? ["80' · Empatou!", COR.esmeralda, "white", T.empate] as const : ["81' · Virou!", COR.esmeralda, "white", T.virada] as const;
  const placar = f < s(T.empate) ? "0 x 1" : f < s(T.virada) ? "1 x 1" : "2 x 1";
  return (
    <AbsoluteFill style={{ ...topo, gap: 24, paddingTop: 110 }}>
      <Balanca key={placar} desde={f < s(T.empate) ? 0 : s(desde)}><div style={{ fontFamily: SERIFADA, fontSize: 170, lineHeight: 1, color: f < s(T.empate) ? "white" : COR.dourado, textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>{placar}</div></Balanca>
      <div style={{ height: 90 }}><Pilula key={texto} desde={s(desde)} fundo={fundo} cor={cor} tamanho={50}>{texto}</Pilula></div>
      <Celular src={tela(qual)} desde={s(0.2)} largura={720} />
    </AbsoluteFill>
  );
}

function Final() {
  const f = useCurrentFrame();
  const brilho = 0.5 + Math.sin(f / 6) * 0.5;
  return (
    <Palco gap={50}>
      <Titulo texto={<>Monte a<br />sua tática</>} desde={2} tamanho={110} />
      <div style={{ display: "flex", alignItems: "center", gap: 26, filter: `drop-shadow(0 0 ${20 + brilho * 30}px rgba(245,199,44,0.4))` }}>
        <Icone tamanho={120} desde={s(0.9)} />
        <span style={{ fontFamily: SERIFADA, fontSize: 120, color: "white" }}>Proffut</span>
      </div>
      <Pilula desde={s(1.6)} fundo="white" cor={TINTA} tamanho={60}>proffut.com.br</Pilula>
      <Pilula desde={s(2.2)} fundo={COR.dourado} cor={TINTA} tamanho={46}>@proffutoficial</Pilula>
    </Palco>
  );
}
