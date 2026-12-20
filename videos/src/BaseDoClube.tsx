// Vídeo "A base do clube" (dez/2026, R194): Elenco → abas Profissional | Base, as estrelas da base, o teto de cada jovem
// com a barra, o treino cobrado no mês (sem, leve, normal, intenso), a joia rara, "Subir para o profissional" e a multa
// nova da dispensa. Padrão de sempre (frases animadas, Troca, Flashes, Sons, objetos flutuando), sem legenda e sem voz
// (a fala em FALAS, ~2,6 palavras por segundo), com a música padrão. Telas de videos/base/capturar.mjs.
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COR, FONTE, SERIFADA, Fundo, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Flutua, Pilula } from "./variantes/VersaoFlutuante";
import { Flashes, Musica, Sons, Troca, s } from "./padrao";
import { Celular, Palco, Titulo } from "./NovoEndereco";

const TINTA = "#10221a";
/** A fala, para o usuário gravar (sem os segundos). */
export const FALAS = [
  "Chegou a base no Proffut.",
  "No Elenco, agora tem duas abas: Profissional e Base.",
  "A base tem até oito jovens. As estrelas dependem da série, do estádio, do caixa e da reputação do clube.",
  "Cada jovem tem um teto, perto da média do seu elenco. A barra mostra quanto falta para chegar lá.",
  "Escolha o treino: sem, leve, normal ou intenso. Quanto mais forte, mais rápido ele cresce, e mais caro fica no mês.",
  "E às vezes aparece uma joia rara, com cara de titular.",
  "Quando quiser, toque em Subir para o profissional. Ele ganha contrato de três anos e entra no seu elenco.",
  "Atenção: dispensar agora tem multa. Metade dos salários que faltam no contrato.",
  "Forme seus jogadores em casa. Proffut ponto com ponto br.",
];
const CENAS_SEM_VOZ = [0, 2.6, 6.6, 13.2, 19.2, 26.8, 30.6, 37.4, 42.6, 47];
/** Cortes pelas pausas da voz do usuário (silencedetect; voz cortada 1,0 s no começo). */
const CENAS_VOZ = [0, 2.2, 6.0, 13.4, 19.4, 27.1, 30.6, 37.4, 41.7, 47.6];
export const DURACAO_BASE = s(CENAS_SEM_VOZ[CENAS_SEM_VOZ.length - 1]);
export const DURACAO_BASE_VOZ = s(CENAS_VOZ[CENAS_VOZ.length - 1]);
const VOZ = "voz-base.mp3";

const tela = (nome: string) => staticFile(`base/${nome}.png`);

const efeitos = (C: number[]): [number, string, number][] => [
  [0.1, "drone", 0.5], [0.4, "boom", 0.7], [1.2, "tecla", 0.5],
  [C[1] + 0.4, "riser", 0.4], [C[1] + 2.0, "tecla", 0.6], [C[1] + 2.6, "boom", 0.5],
  [C[2] + 0.3, "boom", 0.5], ...[0, 1, 2, 3, 4].map((i) => [C[2] + 1.6 + i * 0.25, "tique", 0.35] as [number, string, number]), [C[2] + 3.4, "tecla", 0.5], [C[2] + 4.2, "tecla", 0.5], [C[2] + 5.0, "tecla", 0.5],
  [C[3] + 0.3, "boom", 0.5], ...Array.from({ length: 12 }, (_, i) => [C[3] + 1.6 + i * 0.08, "tique", 0.25] as [number, string, number]), [C[3] + 3.0, "tecla", 0.6],
  [C[4] + 0.3, "boom", 0.5], [C[4] + 1.6, "tecla", 0.5], [C[4] + 2.2, "tecla", 0.5], [C[4] + 2.8, "tecla", 0.5], [C[4] + 3.4, "tecla", 0.5], [C[4] + 4.6, "riser", 0.35],
  [C[5] + 0.3, "riser", 0.4], [C[5] + 1.2, "boom", 0.8], [C[5] + 1.5, "torcida", 0.35],
  [C[6] + 0.3, "boom", 0.5], [C[6] + 2.3, "tecla", 0.7], [C[6] + 3.5, "apito", 0.3], [C[6] + 3.8, "torcida", 0.35],
  [C[7] + 0.3, "boom", 0.6], [C[7] + 1.6, "vaia", 0.25], [C[7] + 2.6, "tecla", 0.6],
  [C[8] + 0.3, "apito", 0.35], [C[8] + 1.0, "torcida", 0.4], [C[8] + 2.4, "boom", 0.6],
];

export function BaseDoClube({ comVoz = false }: { comVoz?: boolean }) {
  useFontes();
  const CENAS = comVoz ? CENAS_VOZ : CENAS_SEM_VOZ;
  const EFEITOS = efeitos(CENAS);
  const partes = [Gancho, Abas, Estrelas, Teto, Treino, Joia, Subir, Dispensa, Final];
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

/** Contorno que pulsa em volta de um pedaço da imagem (x, y, l, a em fração da imagem). */
function Destaque({ x, y, l, a, desde, cor = COR.dourado }: { x: number; y: number; l: number; a: number; desde: number; cor?: string }) {
  const f = useCurrentFrame();
  const m = useMola(desde, 160);
  const pulso = 1 + Math.sin((f - desde) / 5) * 0.03;
  return (
    <div style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, width: `${l * 100}%`, height: `${a * 100}%`, border: `8px solid ${cor}`, borderRadius: 999, opacity: m, transform: `scale(${(1.4 - m * 0.4) * pulso})`, boxShadow: `0 0 40px ${cor}` }} />
  );
}

const topo = { alignItems: "center", justifyContent: "flex-start", paddingTop: 130, gap: 34 } as const;

// ---- Cenas --------------------------------------------------------------------------------------------------------

function Gancho() {
  return (
    <Palco gap={60}>
      <Flutua amplitude={10}><div style={{ fontSize: 150 }}>🌱</div></Flutua>
      <Titulo texto={<>Chegou a base<br />do clube</>} desde={2} tamanho={130} />
      <Pilula desde={s(1.2)} fundo={COR.dourado} cor={TINTA} tamanho={48}>Atualização no Proffut</Pilula>
    </Palco>
  );
}

/** Elenco: o toque na aba Base. */
function Abas() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={topo}>
      <Titulo texto="Profissional | Base" desde={2} tamanho={86} />
      <Pilula desde={s(1.0)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={42}>Elenco → Base</Pilula>
      <Celular src={tela(f < s(2.1) ? "profissional" : "base")} desde={s(0.3)} largura={560} toque={{ x: 0.74, y: 0.185, em: s(2.0) }} />
    </AbsoluteFill>
  );
}

/** O cartão da base: estrelas, maior teto, treino do mês, prontos. */
function Estrelas() {
  const itens = ["Série", "Estádio", "Caixa", "Reputação"];
  return (
    <Palco gap={50}>
      <Titulo texto={<>Até 8 jovens<br />na base</>} desde={2} tamanho={96} />
      <div style={{ position: "relative" }}>
        <Flutua amplitude={8}><Recorte src={tela("cartao")} largura={1000} desde={s(0.4)} giro={0} /></Flutua>
        <Destaque x={0.66} y={0.1} l={0.31} a={0.3} desde={s(1.5)} />
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", maxWidth: 1000 }}>
        {itens.map((t, i) => <Pilula key={t} desde={s(3.3 + i * 0.8)} fundo={COR.dourado} cor={TINTA} tamanho={44}>★ {t}</Pilula>)}
      </div>
    </Palco>
  );
}

/** A linha do jovem com o teto e a barra. */
function Teto() {
  return (
    <Palco gap={60}>
      <Titulo texto={<>Cada jovem<br />tem um teto</>} desde={2} tamanho={100} />
      <div style={{ position: "relative" }}>
        <Recorte src={tela("linha-sem-treino")} largura={1000} desde={s(0.4)} />
        <Destaque x={0.07} y={0.5} l={0.25} a={0.26} desde={s(1.4)} />
      </div>
      <Pilula desde={s(1.6)} fundo={COR.esmeralda} cor="white" tamanho={46}>Teto ≈ média do seu elenco</Pilula>
      <Pilula desde={s(3.0)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={42}>A barra mostra quanto falta</Pilula>
    </Palco>
  );
}

/** A ficha do jovem com os 4 treinos. */
function Treino() {
  const f = useCurrentFrame();
  const leve = f >= s(2.3);
  return (
    <AbsoluteFill style={topo}>
      <Titulo texto="Escolha o treino" desde={2} tamanho={90} />
      <div style={{ display: "flex", gap: 14 }}>
        <Pilula desde={s(1.4)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={36}>Leve +1</Pilula>
        <Pilula desde={s(2.0)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={36}>Normal +2</Pilula>
        <Pilula desde={s(2.6)} fundo={COR.dourado} cor={TINTA} tamanho={36}>Intenso +3 por mês</Pilula>
      </div>
      <Celular src={tela(leve ? "ficha-leve" : "ficha")} desde={s(0.3)} largura={560} toque={{ x: 0.33, y: 0.58, em: s(2.2) }} />
      <Pilula desde={s(4.6)} fundo={COR.vermelho} cor="white" tamanho={40}>💸 Cobrado todo mês</Pilula>
    </AbsoluteFill>
  );
}

/** A joia rara. */
function Joia() {
  const f = useCurrentFrame();
  const m = useMola(s(1.1), 120);
  const brilho = 0.5 + Math.sin(f / 5) * 0.5;
  return (
    <Palco gap={56}>
      <div style={{ fontSize: 190, opacity: m, transform: `scale(${0.3 + m * 0.7}) rotate(${(1 - m) * -40}deg)`, filter: `drop-shadow(0 0 ${30 + brilho * 40}px rgba(245,199,44,0.7))` }}>💎</div>
      <Titulo texto={<>Joia rara<br />da base</>} desde={2} tamanho={110} />
      <Recorte src={tela("linha-joia")} largura={1000} desde={s(0.6)} giro={4} />
      <Pilula desde={s(2.0)} fundo={COR.dourado} cor={TINTA} tamanho={46}>Cara de titular</Pilula>
    </Palco>
  );
}

/** "Subir para o profissional" e ele no elenco. */
function Subir() {
  const f = useCurrentFrame();
  const depois = f >= s(3.3);
  return (
    <AbsoluteFill style={topo}>
      <Titulo texto="Suba quando quiser" desde={2} tamanho={90} />
      <Pilula desde={s(depois ? 3.4 : 1.0)} fundo={depois ? COR.esmeralda : "rgba(255,255,255,0.12)"} cor="white" tamanho={42}>{depois ? "✓ No elenco profissional" : "Contrato de 3 anos"}</Pilula>
      <Celular src={tela(depois ? "profissional-com-ele" : "ficha-pronto")} desde={s(0.3)} largura={560} toque={{ x: 0.5, y: 0.75, em: s(2.2) }} />
    </AbsoluteFill>
  );
}

/** A multa nova da dispensa. */
function Dispensa() {
  return (
    <AbsoluteFill style={topo}>
      <Titulo texto="Dispensar tem multa" desde={2} tamanho={90} />
      <Pilula desde={s(1.6)} fundo={COR.vermelho} cor="white" tamanho={40}>½ dos salários que faltam</Pilula>
      <Celular src={tela("dispensar")} desde={s(0.3)} largura={560} toque={{ x: 0.5, y: 0.94, em: s(2.5) }} />
      <Pilula desde={s(2.7)} fundo="white" cor={TINTA} tamanho={40}>Ex.: R$ 84 mil = 7 salários</Pilula>
    </AbsoluteFill>
  );
}

function Final() {
  const f = useCurrentFrame();
  const brilho = 0.5 + Math.sin(f / 6) * 0.5;
  return (
    <Palco gap={50}>
      <Titulo texto={<>Forme seus jogadores<br />em casa</>} desde={2} tamanho={86} />
      <div style={{ display: "flex", alignItems: "center", gap: 26, filter: `drop-shadow(0 0 ${20 + brilho * 30}px rgba(245,199,44,0.4))` }}>
        <Icone tamanho={120} desde={s(1.2)} />
        <span style={{ fontFamily: SERIFADA, fontSize: 120, color: "white" }}>Proffut</span>
      </div>
      <Pilula desde={s(2.0)} fundo="white" cor={TINTA} tamanho={60}>proffut.com.br</Pilula>
      <Pilula desde={s(2.6)} fundo={COR.dourado} cor={TINTA} tamanho={46}>@proffutoficial</Pilula>
    </Palco>
  );
}
