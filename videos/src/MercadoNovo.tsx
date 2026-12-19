// Vídeo "O Mercado novo" (dez/2026, R186): a lista com o escudo do clube e a força num anel, "▲ +N sobre seu…" quando o
// jogador melhora o time, o preço com "cabe no bolso" ou "acima do caixa", o cartão "Cabem no seu bolso", o botão
// "💰 Cabe no bolso" e a barrinha "Preço até". Padrão de sempre (frases animadas, Troca, Flashes, Sons, objetos
// flutuando), sem legenda e sem voz (a fala em FALAS, ~2,6 palavras por segundo), com a música padrão. Telas de
// videos/mercado/capturar.mjs.
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COR, FONTE, SERIFADA, Fundo, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Flutua, Pilula } from "./variantes/VersaoFlutuante";
import { Flashes, Musica, Sons, Troca, s } from "./padrao";
import { Celular, Palco, Titulo } from "./NovoEndereco";

const TINTA = "#10221a";
/** A fala, para o usuário gravar (sem os segundos). */
export const FALAS = [
  "O Mercado do Proffut ficou novo.",
  "Agora cada jogador aparece com o escudo do clube e a força num anel colorido.",
  "E ele mostra quanto o jogador melhora o seu time. Mais trinta e quatro sobre o seu atacante!",
  "Preço em vermelho? Acima do caixa. Em verde? Cabe no bolso.",
  "Logo no alto, o cartão Cabem no seu bolso traz os três mais fortes que você consegue pagar.",
  "Toque em Cabe no bolso e o Mercado mostra só quem dá para contratar.",
  "Arraste o Preço até e escolha quanto quer gastar.",
  "E agora tem filtro de nacionalidade. Escolha a Argentina e veja só os argentinos.",
  "Reforce o time sem estourar o caixa. Proffut ponto com ponto br.",
];
/** Cada cena dura a fala (~2,6 palavras por segundo) mais um respiro. */
const CENAS = FALAS.reduce<number[]>((acc, f) => [...acc, +(acc[acc.length - 1] + f.split(/\s+/).length / 2.6 + 1).toFixed(2)], [0]);
const C = CENAS;
export const DURACAO_MERCADO = s(CENAS[CENAS.length - 1]);
const VOZ = "voz-mercado.mp3";

const tela = (nome: string) => staticFile(`mercado/${nome}.png`);

const EFEITOS: [number, string, number][] = [
  [0.1, "drone", 0.5], [0.4, "boom", 0.7], [1.2, "tecla", 0.5],
  [C[1] + 0.4, "riser", 0.4], [C[1] + 2.4, "tecla", 0.5], [C[1] + 3.8, "tecla", 0.5],
  [C[2] + 0.3, "boom", 0.5], ...Array.from({ length: 12 }, (_, i) => [C[2] + 1.6 + i * 0.07, "tique", 0.25] as [number, string, number]), [C[2] + 2.6, "boom", 0.7],
  [C[3] + 0.6, "vaia", 0.25], [C[3] + 2.6, "tecla", 0.6], [C[3] + 3.0, "torcida", 0.3],
  [C[4] + 0.3, "boom", 0.5], [C[4] + 1.8, "tecla", 0.5], [C[4] + 2.3, "tecla", 0.5], [C[4] + 2.8, "tecla", 0.5],
  [C[5] + 0.3, "boom", 0.5], [C[5] + 2.1, "tecla", 0.7], [C[5] + 3.0, "riser", 0.35],
  ...Array.from({ length: 16 }, (_, i) => [C[6] + 1.2 + i * 0.09, "tique", 0.25] as [number, string, number]),
  [C[7] + 0.3, "boom", 0.5], [C[7] + 1.6, "tecla", 0.6], [C[7] + 3.2, "tecla", 0.6], [C[7] + 3.5, "riser", 0.35],
  [C[8] + 0.3, "apito", 0.35], [C[8] + 1.0, "torcida", 0.4], [C[8] + 2.4, "boom", 0.6],
];

export function MercadoNovo({ comVoz = false }: { comVoz?: boolean }) {
  useFontes();
  const partes = [Gancho, ListaNova, Melhora, Caixa, Cabem, Botao, PrecoAte, Nacionalidade, Final];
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

// ---- Cenas --------------------------------------------------------------------------------------------------------

function Gancho() {
  return (
    <Palco gap={60}>
      <Flutua amplitude={10}><div style={{ fontSize: 150 }}>💰</div></Flutua>
      <Titulo texto={<>O Mercado<br />ficou novo</>} desde={2} tamanho={130} />
      <Pilula desde={s(1.2)} fundo={COR.dourado} cor={TINTA} tamanho={48}>Atualização no Proffut</Pilula>
    </Palco>
  );
}

/** A lista com os craques: escudo, bandeira e a força no anel. */
function ListaNova() {
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 130, gap: 34 }}>
      <Titulo texto="Cada jogador com o escudo" desde={2} tamanho={78} />
      <div style={{ display: "flex", gap: 18 }}>
        <Pilula desde={s(2.4)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={40}>🛡 Escudo do clube</Pilula>
        <Pilula desde={s(3.8)} fundo={COR.esmeralda} cor="white" tamanho={40}>◯ Força no anel</Pilula>
      </div>
      <Celular src={tela("lista")} desde={s(0.4)} largura={560} />
    </AbsoluteFill>
  );
}

/** O "▲ +34 sobre seu atacante" do Haaland, bem grande. */
function Melhora() {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [s(1.6), s(2.5)], [0, 34], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const m = useMola(s(1.5), 150);
  return (
    <Palco gap={60}>
      <Titulo texto="Quanto ele melhora seu time" desde={2} tamanho={86} />
      <div style={{ position: "relative" }}>
        <Recorte src={tela("linha-acima")} largura={1000} desde={s(0.3)} />
        <Destaque x={0.135} y={0.6} l={0.44} a={0.27} desde={s(1.5)} cor={COR.esmeralda} />
      </div>
      <div style={{ fontWeight: 900, fontSize: 190, color: COR.esmeralda, opacity: m, transform: `scale(${0.5 + m * 0.5})`, textShadow: "0 0 50px rgba(52,183,119,0.5)" }}>▲ +{n}</div>
    </Palco>
  );
}

/** Vermelho = acima do caixa; verde = cabe no bolso. */
function Caixa() {
  return (
    <Palco gap={44}>
      <Titulo texto="Dá pra pagar?" desde={2} tamanho={100} />
      <div style={{ position: "relative" }}>
        <Recorte src={tela("linha-acima")} largura={980} desde={s(0.4)} giro={-4} />
        <Destaque x={0.595} y={0.2} l={0.25} a={0.55} desde={s(0.9)} cor={COR.vermelho} />
      </div>
      <Pilula desde={s(1.0)} fundo={COR.vermelho} cor="white" tamanho={46}>✕ Acima do caixa</Pilula>
      <div style={{ position: "relative" }}>
        <Recorte src={tela("linha-ganho")} largura={980} desde={s(2.3)} giro={4} />
        <Destaque x={0.655} y={0.2} l={0.225} a={0.55} desde={s(2.7)} cor={COR.esmeralda} />
      </div>
      <Pilula desde={s(2.7)} fundo={COR.esmeralda} cor="white" tamanho={46}>✓ Cabe no bolso</Pilula>
    </Palco>
  );
}

/** O cartão "Cabem no seu bolso" com os 3 mais fortes que dá para pagar. */
function Cabem() {
  return (
    <Palco gap={54}>
      <Titulo texto={<>Os 3 melhores<br />que você pode pagar</>} desde={2} tamanho={86} />
      <Flutua amplitude={8}><Recorte src={tela("cabem")} largura={1000} desde={s(0.5)} giro={0} /></Flutua>
      <Pilula desde={s(1.8)} fundo={COR.dourado} cor={TINTA} tamanho={44}>Caixa: R$ 6 mi</Pilula>
    </Palco>
  );
}

/** Toque no "💰 Cabe no bolso": a lista mostra só quem dá para contratar. */
function Botao() {
  const f = useCurrentFrame();
  const troca = f >= s(2.2);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 130, gap: 34 }}>
      <Titulo texto="Só quem dá pra contratar" desde={2} tamanho={80} />
      <Pilula desde={s(2.5)} fundo={COR.dourado} cor={TINTA} tamanho={42}>58 mil jogadores cabem no bolso</Pilula>
      <Celular src={tela(troca ? "bolso" : "mercado")} desde={s(0.3)} largura={560} toque={{ x: 0.22, y: 0.447, em: s(2.1) }} />
    </AbsoluteFill>
  );
}

/** A barrinha "Preço até": o dedo arrasta e a lista encolhe. */
function PrecoAte() {
  const f = useCurrentFrame();
  const t = interpolate(f, [s(1.2), s(2.7)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = 0.94 - t * (0.94 - 0.33);
  const depois = t >= 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 130, gap: 34 }}>
      <Titulo texto="Escolha quanto gastar" desde={2} tamanho={84} />
      <Pilula desde={s(1.0)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={42}>Preço até {depois ? "R$ 1,80 mi" : "R$ 6,00 mi"}</Pilula>
      <Celular src={tela(depois ? "bolso-limite" : "bolso")} desde={s(0.3)} largura={560}>
        {!depois && f >= s(1.0) && (
          <div style={{ position: "absolute", left: `${x * 100}%`, top: "54.6%", width: 64, height: 64, borderRadius: "50%", background: "rgba(255,255,255,0.75)", border: `5px solid ${COR.dourado}`, transform: "translate(-50%, -50%)", boxShadow: "0 6px 20px rgba(0,0,0,0.35)" }} />
        )}
      </Celular>
    </AbsoluteFill>
  );
}

/** Filtros → Nacionalidade → Argentina: a lista fica só com os argentinos (R191). */
function Nacionalidade() {
  const f = useCurrentFrame();
  const src = f < s(1.7) ? "filtros" : f < s(3.3) ? "filtros-arg" : "argentinos";
  const toque = f < s(2.6) ? { x: 0.5, y: 0.605, em: s(1.6) } : { x: 0.73, y: 0.96, em: s(3.2) };
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 130, gap: 34 }}>
      <Titulo texto="Filtro de nacionalidade" desde={2} tamanho={84} />
      <Pilula desde={s(3.4)} fundo={COR.dourado} cor={TINTA} tamanho={42}>Só os argentinos: 2.546</Pilula>
      <Celular src={tela(src)} desde={s(0.3)} largura={560} toque={toque} />
    </AbsoluteFill>
  );
}

function Final() {
  const f = useCurrentFrame();
  const brilho = 0.5 + Math.sin(f / 6) * 0.5;
  return (
    <Palco gap={50}>
      <Titulo texto={<>Reforce o time<br />sem estourar o caixa</>} desde={2} tamanho={86} />
      <div style={{ display: "flex", alignItems: "center", gap: 26, filter: `drop-shadow(0 0 ${20 + brilho * 30}px rgba(245,199,44,0.4))` }}>
        <Icone tamanho={120} desde={s(1.2)} />
        <span style={{ fontFamily: SERIFADA, fontSize: 120, color: "white" }}>Proffut</span>
      </div>
      <Pilula desde={s(2.0)} fundo="white" cor={TINTA} tamanho={60}>proffut.com.br</Pilula>
      <Pilula desde={s(2.6)} fundo={COR.dourado} cor={TINTA} tamanho={46}>@proffutoficial</Pilula>
    </Palco>
  );
}
