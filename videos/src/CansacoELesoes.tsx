// Vídeo "Cansaço e lesões" (dez/2026, R197): a posse de bola também cansa e a recuperação é mais lenta; risco de lesão
// leve, médio e alto pelo cansaço; lesões com tipo e tempo real; Elenco com as abas Jogadores | Titulares | Médico | Base,
// o "!" no campinho, o departamento médico e "Poupar no próximo jogo". Padrão de sempre (frases animadas, Troca, Flashes,
// Sons, objetos flutuando), sem legenda e sem voz (a fala em FALAS, ~2,6 palavras por segundo), com a música padrão.
// Telas de videos/lesoes/capturar.mjs.
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COR, FONTE, SERIFADA, Fundo, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Flutua, Pilula } from "./variantes/VersaoFlutuante";
import { Flashes, Musica, Sons, Troca, s } from "./padrao";
import { Celular, Palco, Titulo } from "./NovoEndereco";

const TINTA = "#10221a";
const VERMELHO = "#d64545";
const AMARELO = "#f5c72c";
/** A fala, para o usuário gravar (sem os segundos). */
export const FALAS = [
  "Agora o cansaço pesa no Proffut.",
  "Jogar com posse de bola também cansa, e o jogador recupera mais devagar entre um jogo e outro.",
  "Cansado, ele corre risco de lesão: leve, médio ou alto. O risco aparece ao lado da força de cada jogador.",
  "E as lesões têm tipo e tempo de verdade. Um estiramento tira de dez a vinte e quatro dias. Romper o ligamento cruzado é raro, mas deixa de seis a nove meses fora.",
  "No Elenco, agora tem as abas Jogadores, Titulares, Médico e Base.",
  "Em Titulares, você muda o time no campinho, fora do jogo. A exclamação avisa quem está em risco.",
  "No Médico, veja quem está machucado, quantos dias faltam e quando ele volta.",
  "Jogador cansado? Toque em Poupar no próximo jogo e ele descansa.",
  "Rode o elenco e cuide do seu time. Proffut ponto com ponto br.",
];
const CENAS_SEM_VOZ = [0, 3.0, 10.0, 17.4, 29.0, 33.6, 41.4, 46.8, 51.6, 56.4];
/** Cortes pelas pausas da voz do usuário (silencedetect; voz cortada 1,0 s no começo). */
const CENAS_VOZ = [0, 2.35, 7.4, 14.55, 24.55, 28.75, 34.45, 39.0, 43.3, 48.8];
export const DURACAO_LESOES = s(CENAS_SEM_VOZ[CENAS_SEM_VOZ.length - 1]);
export const DURACAO_LESOES_VOZ = s(CENAS_VOZ[CENAS_VOZ.length - 1]);
const VOZ = "voz-lesoes.mp3";

const tela = (nome: string) => staticFile(`lesoes/${nome}.png`);

const efeitos = (C: number[]): [number, string, number][] => [
  [0.1, "drone", 0.5], [0.4, "boom", 0.7], [1.4, "coracao", 0.5],
  [C[1] + 0.3, "boom", 0.5], [C[1] + 1.0, "riser", 0.35], [C[1] + 3.8, "tecla", 0.5], [C[1] + 4.6, "tecla", 0.5],
  [C[2] + 0.3, "boom", 0.5], [C[2] + 1.4, "tecla", 0.5], [C[2] + 2.6, "tecla", 0.5], [C[2] + 3.8, "tecla", 0.6], [C[2] + 4.0, "coracao", 0.4],
  [C[3] + 0.3, "boom", 0.5], [C[3] + 1.6, "tecla", 0.5], [C[3] + 4.6, "tecla", 0.5], [C[3] + 7.4, "riser", 0.4], [C[3] + 8.6, "boom", 0.7], [C[3] + 8.9, "vaia", 0.2],
  [C[4] + 0.3, "boom", 0.5], [C[4] + 1.9, "tecla", 0.6],
  [C[5] + 0.3, "boom", 0.5], [C[5] + 2.6, "tecla", 0.5], [C[5] + 4.4, "tique", 0.4],
  [C[6] + 0.3, "boom", 0.5], ...Array.from({ length: 10 }, (_, i) => [C[6] + 1.6 + i * 0.09, "tique", 0.25] as [number, string, number]),
  [C[7] + 0.3, "boom", 0.5], [C[7] + 2.2, "tecla", 0.7], [C[7] + 3.4, "apito", 0.3],
  [C[8] + 0.3, "apito", 0.35], [C[8] + 1.0, "torcida", 0.4], [C[8] + 2.4, "boom", 0.6],
];

export function CansacoELesoes({ comVoz = false }: { comVoz?: boolean }) {
  useFontes();
  const CENAS = comVoz ? CENAS_VOZ : CENAS_SEM_VOZ;
  const EFEITOS = efeitos(CENAS);
  const partes = [Gancho, Posse, Risco, Lesoes, Abas, Titulares, Medico, Poupar, Final];
  return (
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
      <Sons cenas={CENAS} efeitos={EFEITOS} escala={0.1} />
      {comVoz && <Audio src={staticFile(VOZ)} volume={1} />}
      <Musica volume={0.02} />
    </AbsoluteFill>
  );
}

// ---- Peças --------------------------------------------------------------------------------------------------------

/** Um pedaço da tela do jogo, ampliado, entrando de baixo com um pouco de 3D. */
function Recorte({ src, largura, desde, giro = -6 }: { src: string; largura: number; desde: number; giro?: number }) {
  const f = useCurrentFrame();
  const m = useMola(desde, 130);
  return (
    <div style={{ perspective: 1800 }}>
      <Img src={src} style={{ width: largura, display: "block", borderRadius: 34, boxShadow: "0 40px 90px rgba(0,0,0,0.55), 0 0 0 3px rgba(255,255,255,0.15)", opacity: m, transform: `rotateX(${(1 - m) * 25}deg) rotateY(${giro + Math.sin(f / 35) * 3}deg) translateY(${(1 - m) * 200}px) scale(${0.85 + m * 0.15})` }} />
    </div>
  );
}

/** Contorno que pulsa em volta de um pedaço do celular (x, y, l, a em fração). */
function Destaque({ x, y, l, a, desde, cor = COR.dourado }: { x: number; y: number; l: number; a: number; desde: number; cor?: string }) {
  const f = useCurrentFrame();
  const m = useMola(desde, 160);
  const pulso = 1 + Math.sin((f - desde) / 5) * 0.03;
  return (
    <div style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, width: `${l * 100}%`, height: `${a * 100}%`, border: `8px solid ${cor}`, borderRadius: 999, opacity: m, transform: `scale(${(1.4 - m * 0.4) * pulso})`, boxShadow: `0 0 40px ${cor}` }} />
  );
}

/** Barra de energia que cai durante o jogo e sobe devagar nos dias de descanso. */
function BarraDeEnergia({ rotulo, de, ate, desde, duracao, cor }: { rotulo: string; de: number; ate: number; desde: number; duracao: number; cor: string }) {
  const f = useCurrentFrame();
  const m = useMola(desde, 140);
  const v = interpolate(f, [desde + 8, desde + 8 + duracao], [de, ate], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const corBarra = v >= 75 ? COR.esmeralda : v >= 55 ? AMARELO : VERMELHO;
  return (
    <div style={{ width: 900, opacity: m, transform: `translateY(${(1 - m) * 80}px)`, background: "rgba(255,255,255,0.08)", borderRadius: 36, padding: "30px 40px", border: "2px solid rgba(255,255,255,0.15)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", color: "white", fontSize: 46, fontWeight: 700 }}>
        <span>{rotulo}</span>
        <span style={{ fontFamily: SERIFADA, fontSize: 72, color: cor }}>{Math.round(v)}%</span>
      </div>
      <div style={{ height: 34, borderRadius: 999, background: "rgba(255,255,255,0.15)", marginTop: 18, overflow: "hidden" }}>
        <div style={{ width: `${v}%`, height: "100%", borderRadius: 999, background: corBarra }} />
      </div>
    </div>
  );
}

const topo = { alignItems: "center", justifyContent: "flex-start", paddingTop: 130, gap: 34 } as const;

// ---- Cenas --------------------------------------------------------------------------------------------------------

function Gancho() {
  return (
    <Palco gap={60}>
      <Flutua amplitude={10}><div style={{ fontSize: 150 }}>🥵</div></Flutua>
      <Titulo texto={<>Agora o cansaço<br />pesa</>} desde={2} tamanho={130} />
      <Pilula desde={s(1.2)} fundo={COR.dourado} cor={TINTA} tamanho={48}>Atualização no Proffut</Pilula>
    </Palco>
  );
}

/** A posse de bola cansa e a recuperação é mais lenta. */
function Posse() {
  return (
    <Palco gap={44}>
      <Titulo texto={<>Posse de bola<br />também cansa</>} desde={2} tamanho={110} />
      <BarraDeEnergia rotulo="⚽ Depois do jogo" de={100} ate={60} desde={s(0.8)} duracao={s(2.2)} cor="white" />
      <BarraDeEnergia rotulo="🛌 3 dias depois" de={60} ate={81} desde={s(2.4)} duracao={s(2.0)} cor="white" />
      <Pilula desde={s(3.4)} fundo={COR.vermelho} cor="white" tamanho={44}>Recupera mais devagar</Pilula>
    </Palco>
  );
}

/** Risco leve, médio e alto ao lado da força. */
function Risco() {
  return (
    <Palco gap={34}>
      <Titulo texto={<>Risco de lesão<br />pelo cansaço</>} desde={2} tamanho={100} />
      <Recorte src={tela("linha-leve")} largura={980} desde={s(1.2)} giro={-4} />
      <Recorte src={tela("linha-medio")} largura={980} desde={s(2.4)} giro={4} />
      <Recorte src={tela("linha-alto")} largura={980} desde={s(3.6)} giro={-4} />
      <div style={{ display: "flex", gap: 14 }}>
        <Pilula desde={s(1.4)} fundo={COR.esmeralda} cor="white" tamanho={38}>Leve</Pilula>
        <Pilula desde={s(2.6)} fundo={AMARELO} cor={TINTA} tamanho={38}>Médio</Pilula>
        <Pilula desde={s(3.8)} fundo={VERMELHO} cor="white" tamanho={38}>Alto</Pilula>
      </div>
    </Palco>
  );
}

/** Tipo e tempo de verdade. */
function Lesoes() {
  const f = useCurrentFrame();
  const rara = useMola(s(8.4), 120);
  return (
    <Palco gap={34}>
      <Titulo texto={<>Lesões com<br />tempo real</>} desde={2} tamanho={110} />
      <Recorte src={tela("lesao-estiramento")} largura={980} desde={s(1.4)} giro={-4} />
      <Pilula desde={s(2.4)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={40}>Estiramento: 10 a 24 dias</Pilula>
      <div style={{ position: "relative" }}>
        <Recorte src={tela("lesao-lca")} largura={980} desde={s(4.4)} giro={4} />
        <div style={{ position: "absolute", right: -10, top: -40, opacity: rara, transform: `scale(${0.4 + rara * 0.6}) rotate(${8 + Math.sin(f / 6) * 2}deg)` }}>
          <Pilula desde={s(8.4)} fundo={VERMELHO} cor="white" tamanho={40}>RARA</Pilula>
        </div>
      </div>
      <Pilula desde={s(5.4)} fundo={COR.vermelho} cor="white" tamanho={40}>Ligamento cruzado: 6 a 9 meses</Pilula>
    </Palco>
  );
}

/** Elenco: as quatro abas. */
function Abas() {
  const f = useCurrentFrame();
  const nomes = ["Jogadores", "Titulares", "Médico", "Base"];
  return (
    <AbsoluteFill style={topo}>
      <div style={{ display: "flex", gap: 12 }}>
        {nomes.map((n, i) => <Pilula key={n} desde={s(0.4 + i * 0.35)} fundo={i === 2 ? COR.vermelho : COR.dourado} cor={i === 2 ? "white" : TINTA} tamanho={38}>{n}</Pilula>)}
      </div>
      <Pilula desde={s(1.6)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={40}>Abas novas no Elenco</Pilula>
      <Celular src={tela(f < s(2.0) ? "jogadores" : "titulares")} desde={s(0.3)} largura={600} toque={{ x: 0.38, y: 0.217, em: s(1.9) }} />
    </AbsoluteFill>
  );
}

/** Titulares: o campinho com o "!". */
function Titulares() {
  return (
    <AbsoluteFill style={topo}>
      <Titulo texto={<>Mude o time<br />fora do jogo</>} desde={2} tamanho={90} />
      <div style={{ position: "relative" }}>
        <Celular src={tela("titulares")} desde={s(0.3)} largura={600} toque={{ x: 0.58, y: 0.56, em: s(4.6) }} />
        <Destaque x={0.485} y={0.525} l={0.2} a={0.09} desde={s(4.2)} cor={VERMELHO} />
      </div>
      <Pilula desde={s(4.4)} fundo={VERMELHO} cor="white" tamanho={42}>! = quem está em risco</Pilula>
    </AbsoluteFill>
  );
}

/** Departamento médico. */
function Medico() {
  return (
    <AbsoluteFill style={topo}>
      <Titulo texto="Departamento médico" desde={2} tamanho={86} />
      <div style={{ display: "flex", gap: 14 }}>
        <Pilula desde={s(1.4)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={36}>Tipo da lesão</Pilula>
        <Pilula desde={s(2.2)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={36}>Dias que faltam</Pilula>
        <Pilula desde={s(3.0)} fundo={COR.dourado} cor={TINTA} tamanho={36}>Volta em</Pilula>
      </div>
      <Celular src={tela("medico")} desde={s(0.3)} largura={600} />
    </AbsoluteFill>
  );
}

/** "Poupar no próximo jogo" e o time sem ele. */
function Poupar() {
  const f = useCurrentFrame();
  const depois = f >= s(3.0);
  return (
    <AbsoluteFill style={topo}>
      <Titulo texto="Poupe quem está cansado" desde={2} tamanho={80} />
      <Pilula desde={s(depois ? 3.1 : 1.0)} fundo={depois ? COR.esmeralda : VERMELHO} cor="white" tamanho={42}>{depois ? "✓ Descansa no próximo jogo" : "48% de energia · Risco alto"}</Pilula>
      <Celular src={tela(depois ? "titulares-depois" : "ficha-risco")} desde={s(0.3)} largura={600} toque={{ x: 0.5, y: 0.71, em: s(2.1) }} />
    </AbsoluteFill>
  );
}

function Final() {
  const f = useCurrentFrame();
  const brilho = 0.5 + Math.sin(f / 6) * 0.5;
  return (
    <Palco gap={50}>
      <Titulo texto={<>Rode o elenco,<br />cuide do seu time</>} desde={2} tamanho={86} />
      <div style={{ display: "flex", alignItems: "center", gap: 26, filter: `drop-shadow(0 0 ${20 + brilho * 30}px rgba(245,199,44,0.4))` }}>
        <Icone tamanho={120} desde={s(1.2)} />
        <span style={{ fontFamily: SERIFADA, fontSize: 120, color: "white" }}>Proffut</span>
      </div>
      <Pilula desde={s(2.0)} fundo="white" cor={TINTA} tamanho={60}>proffut.com.br</Pilula>
      <Pilula desde={s(2.6)} fundo={COR.dourado} cor={TINTA} tamanho={46}>@proffutoficial</Pilula>
    </Palco>
  );
}
