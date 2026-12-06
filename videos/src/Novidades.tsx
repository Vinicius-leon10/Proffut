// Vídeo "Novidades de 6/dez/2026" (bastidores): disputa de pênaltis do usuário (R165), fundos pintados das copas (R166),
// copas da UEFA no formato real (R167) e as animações escolhidas (R164). Modelo da Versão D (mural 3D na abertura, Flutua,
// Cartao3D, Pilula) com a Troca, os Flashes e os Sons do episódio 4. Sem legenda: a parte de baixo fica livre para a
// legenda do CapCut. Telas e gravações do jogo rodando (iPhone 13, 3x) em public/novidades, feitas por
// videos/novidades/capturar.mjs com os saves de tests/saves. Os tempos das cenas seguem a fala estimada até chegar a voz.
import type { ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, interpolateColors, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COR, FONTE, SERIFADA, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Cartao3D, Flutua, Pilula } from "./variantes/VersaoFlutuante";
import { Flashes, Sons, Troca, s } from "./padrao";

const TINTA = "#10221a";
const DURACOES = [3.0, 4.5, 5.88, 3.95, 6.59, 4.99, 8.08, 9.7, 4.8];
const CENAS = DURACOES.reduce<number[]>((l, d) => [...l, l[l.length - 1] + d], [0]);
export const DURACAO_NOVIDADES = s(CENAS[CENAS.length - 1]);

/** A fala (o usuário grava com a voz do app). */
export const FALAS = [
  "O Proffut ganhou disputa de pênaltis de verdade.",
  "Deu empate no mata-mata? Agora você escolhe quem bate, e em que ordem.",
  "E acompanha cada cobrança, uma por uma. Gol é festa da torcida. Errou, vem a vaia.",
  "Na final do Sergipano, o Confiança perdeu por cinco a quatro. Doeu.",
  "No dia de jogo de copa, o estádio muda. Cada copa tem o seu estádio pintado, atrás do painel e da partida.",
  "São vinte copas: Libertadores, Copa do Brasil, Liga dos Campeões...",
  "E as copas da Europa agora são como na vida real: prévias com cinquenta e quatro países e a fase de liga com trinta e seis clubes numa tabela só.",
  "Até os toques ficaram mais gostosos. O botão afunda com mola, a aba troca suave, a ficha sobe com o fundo desfocado e o escudo do adversário voa até a ficha.",
  "Tudo testado antes de ir pro ar. Segue o Proffut pra ver as próximas novidades.",
];

const img = (nome: string) => staticFile(`novidades/${nome}.png`);
const video = (nome: string) => staticFile(`novidades/${nome}.mp4`);
const fundoDaCopa = (k: string) => staticFile(`novidades/fundos/${k}.webp`);
const ALTURA = 1992 / 1170;

const VERDE = { fundo: [COR.fundo2, COR.fundo1], destaque: COR.dourado };
const LIB = { fundo: ["#2a1d10", "#0d0d0d"], destaque: "#cc9c3c" };
const UCL = { fundo: ["#141470", "#05062a"], destaque: "#3ad1ff" };
const PALETAS = [VERDE, VERDE, VERDE, VERDE, LIB, LIB, UCL, VERDE, VERDE];

// Disputa gravada (marcas.json): cada cobrança no tempo da gravação; a primeira (Moisés, do Confiança) foi para fora.
const COBRANCAS = [15.12, 16.94, 18.75, 20.5, 22.29, 24.06, 25.99, 27.76, 29.55, 31.3];
const ERROU = [0];
const DISPUTA_DESDE = 14.8;
const DISPUTA_RITMO = 3.0;
const cobrancaNaCena = (t: number) => (t - DISPUTA_DESDE) / DISPUTA_RITMO;

// Animações gravadas: do botão (10,4 s) ao voo do escudo (até 25 s).
const ANIM_DESDE = 9.5;
const ANIM_RITMO = 1.68;
const animNaCena = (t: number) => (t - ANIM_DESDE) / ANIM_RITMO;
const PARTES_ANIM: [number, string][] = [
  [animNaCena(10.4), "Botão que afunda com mola"],
  [animNaCena(13.2), "Troca de aba suave"],
  [animNaCena(18.7), "Ficha com o fundo desfocado"],
  [animNaCena(22.9), "Escudo que voa até a ficha"],
];

const C = CENAS;
const EFEITOS: [number, string, number][] = [
  [0.1, "drone", 0.5], [1.5, "boom", 0.8],
  ...Array.from({ length: 5 }, (_, i) => [C[1] + 0.25 + i * 0.68, "tecla", 0.6] as [number, string, number]),
  ...COBRANCAS.map((t, i) => [C[2] + cobrancaNaCena(t), ERROU.includes(i) ? "vaia" : "torcida", ERROU.includes(i) ? 0.7 : 0.22] as [number, string, number]),
  [C[3] + 0.4, "boom", 0.6], [C[3] + 3.1, "vaia", 0.6],
  [C[4] + 0.3, "riser", 0.4], [C[4] + 1.0, "boom", 0.7], [C[4] + 0.9, "torcida", 0.3],
  ...Array.from({ length: 10 }, (_, i) => [C[5] + 0.1 + i * 0.12, "tecla", 0.4] as [number, string, number]),
  [C[6] + 0.3, "boom", 0.6], [C[6] + 4.2, "riser", 0.35], [C[6] + 4.8, "boom", 0.6],
  ...PARTES_ANIM.map(([t]) => [C[7] + Math.max(0.1, t), "tecla", 0.6] as [number, string, number]),
  [C[8] + 0.4, "boom", 0.6], [C[8] + 1.2, "torcida", 0.4], [C[8] + 3.0, "tecla", 0.6],
];

export function Novidades() {
  useFontes();
  const partes = [Gancho, Ordem, Disputa, FimDaDisputa, Fundos, VinteCopas, Uefa, Animacoes, Final];
  return (
    <AbsoluteFill style={{ fontFamily: FONTE }}>
      <FundoDaCena />
      {partes.map((Parte, i) => {
        const de = s(CENAS[i]);
        const ate = s(CENAS[i + 1]);
        return (
          <Sequence key={i} from={de} durationInFrames={ate - de}>
            <Troca duracao={ate - de}><Parte /></Troca>
          </Sequence>
        );
      })}
      <Audio src={staticFile("voz-novidades.mp3")} volume={1} />
      <Flashes cenas={CENAS} />
      <Sons cenas={CENAS} efeitos={EFEITOS} escala={0.35} />
    </AbsoluteFill>
  );
}

/** Fundo escuro com o brilho na cor da vez (verde do jogo, Libertadores, Liga dos Campeões). */
function FundoDaCena() {
  const f = useCurrentFrame();
  const marcas = CENAS.slice(0, PALETAS.length).map((t) => s(t));
  const cor = (k: 0 | 1) => {
    if (f <= marcas[0]) return PALETAS[0].fundo[k];
    const entradas = marcas.flatMap((m, i) => (i === 0 ? [m] : [m - 4, m + 4]));
    const cores = PALETAS.flatMap((p, i) => (i === 0 ? [p.fundo[k]] : [PALETAS[i - 1].fundo[k], p.fundo[k]]));
    return interpolateColors(Math.min(f, entradas[entradas.length - 1]), entradas, cores);
  };
  const x = 50 + Math.sin(f / 90) * 18;
  const y = 36 + Math.cos(f / 110) * 12;
  return <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% ${y}%, ${cor(0)} 0%, ${cor(1)} 64%)` }} />;
}

/** Área de cima da tela; os 640 px de baixo ficam livres para a legenda do CapCut. */
const Palco = ({ children, gap = 50 }: { children: ReactNode; gap?: number }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap, paddingBottom: 640 }}>{children}</AbsoluteFill>
);

const Tela = ({ nome, desde, girar = -10, largura = 520 }: { nome: string; desde: number; girar?: number; largura?: number }) => (
  <Cartao3D desde={desde} girar={girar} largura={largura}><Img src={img(nome)} style={{ width: "100%", display: "block" }} /></Cartao3D>
);

/** A gravação do jogo num cartão (sem som: os sons são os do vídeo). */
const Gravacao = ({ nome, desde, ritmo, largura = 520, girar = -6 }: { nome: string; desde: number; ritmo: number; largura?: number; girar?: number }) => (
  <Cartao3D desde={0} girar={girar} largura={largura}>
    <div style={{ width: largura, height: Math.round(largura * ALTURA) }}>
      <OffthreadVideo src={video(nome)} startFrom={s(desde)} playbackRate={ritmo} muted style={{ width: "100%", height: "100%", display: "block" }} />
    </div>
  </Cartao3D>
);

const Frase = ({ texto, desde, cor = "white", tamanho = 96 }: { texto: string; desde: number; cor?: string; tamanho?: number }) => {
  const m = useMola(desde, 140);
  return (
    <div style={{ fontFamily: SERIFADA, fontSize: tamanho, color: cor, textAlign: "center", lineHeight: 1.05, opacity: m, transform: `translateY(${(1 - m) * 40}px)`, filter: `blur(${(1 - m) * 8}px)`, textShadow: "0 10px 40px rgba(0,0,0,0.6)", padding: "0 60px" }}>
      {texto}
    </div>
  );
};

// ---- Cenas --------------------------------------------------------------------------------------------------------

const MURAL: { nome: string; x: number; y: number }[] = [
  { nome: "lib-painel", x: 0, y: 0 },
  { nome: "pen-cobranca-3", x: 700, y: 120 },
  { nome: "ucl-liga", x: 1400, y: 0 },
  { nome: "anim-escudo", x: 0, y: 1140 },
  { nome: "pen-ordem-depois", x: 700, y: 1260 },
  { nome: "lib-aovivo", x: 1400, y: 1140 },
];
const CARTAO_L = 620;
const CARTAO_A = Math.round(CARTAO_L * ALTURA);

/** Mural 3D com as telas das novidades; a câmera passeia e chega na escolha da ordem dos batedores. */
function Gancho() {
  const f = useCurrentFrame();
  const op = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const, easing: Easing.inOut(Easing.cubic) };
  const alvo = MURAL[4];
  const cx = interpolate(f, [0, 75], [1700, alvo.x + CARTAO_L / 2], op);
  const cy = interpolate(f, [0, 75], [400, alvo.y + CARTAO_A / 2 - 120], op);
  const z = interpolate(f, [0, 75, 100], [0.55, 0.95, 1.0], op);
  const incl = interpolate(f, [0, 75], [30, 14], op) + Math.sin(f / 30) * 2;
  const selo = useMola(s(1.4), 240);
  return (
    <AbsoluteFill style={{ perspective: 2600, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 2100, height: 2400, transformOrigin: "0 0", transform: `translate(540px, 720px) rotateX(${incl}deg) rotateZ(-10deg) scale(${z}) translate(${-cx}px, ${-cy}px)` }}>
        {MURAL.map((c) => (
          <div key={c.nome} style={{ position: "absolute", left: c.x, top: c.y, width: CARTAO_L, borderRadius: 54, overflow: "hidden", boxShadow: "0 60px 110px rgba(0,0,0,0.55)" }}>
            <Img src={img(c.nome)} style={{ width: "100%", display: "block" }} />
          </div>
        ))}
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 640 }}>
        <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 84, color: TINTA, background: COR.dourado, borderRadius: 28, padding: "18px 44px", transform: `rotate(-7deg) scale(${2 - selo})`, opacity: selo, boxShadow: "0 20px 60px rgba(0,0,0,0.6)", whiteSpace: "nowrap" }}>
          ⚽ PÊNALTIS DE VERDADE
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/** A escolha da ordem: o 6º sobe para primeiro com o ▲. */
function Ordem() {
  return (
    <Palco gap={40}>
      <Pilula desde={s(0.2)} fundo={COR.dourado} cor={TINTA} tamanho={60}>Você escolhe a ordem ▲▼</Pilula>
      <Flutua amplitude={8}><Gravacao nome="penaltis" desde={9.9} ritmo={1} largura={560} girar={-6} /></Flutua>
    </Palco>
  );
}

/** O placar grande da disputa, que acompanha as cobranças da gravação. */
function PlacarDaDisputa() {
  const f = useCurrentFrame();
  const feitas = COBRANCAS.filter((t) => f >= s(cobrancaNaCena(t))).length;
  const linha = (lado: 0 | 1, nome: string) => {
    const minhas = COBRANCAS.map((_, i) => i).filter((i) => i % 2 === lado);
    const gols = minhas.filter((i) => i < feitas && !ERROU.includes(i)).length;
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <span style={{ width: 250, fontWeight: 800, fontSize: 44, color: "white" }}>{nome}</span>
        {minhas.map((i) => {
          const feita = i < feitas;
          const errou = ERROU.includes(i);
          const m = feita ? interpolate(f, [s(cobrancaNaCena(COBRANCAS[i])), s(cobrancaNaCena(COBRANCAS[i])) + 6], [1.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
          return (
            <span key={i} style={{ width: 54, height: 54, borderRadius: 27, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900, transform: `scale(${m})`, background: feita ? (errou ? "transparent" : COR.esmeralda) : "transparent", color: errou ? "#ff5a5a" : "white", border: feita && !errou ? "none" : "4px solid rgba(255,255,255,0.35)" }}>
              {feita && errou ? "✕" : ""}
            </span>
          );
        })}
        <span style={{ width: 60, textAlign: "right", fontWeight: 900, fontSize: 64, color: COR.dourado }}>{gols}</span>
      </div>
    );
  };
  return (
    <div style={{ background: "rgba(0,0,0,0.45)", borderRadius: 36, padding: "26px 36px", display: "flex", flexDirection: "column", gap: 16, boxShadow: "0 30px 70px rgba(0,0,0,0.5)" }}>
      {linha(0, "Confiança")}
      {linha(1, "Sergipe")}
    </div>
  );
}

function Disputa() {
  return (
    <Palco gap={34}>
      <PlacarDaDisputa />
      <Flutua amplitude={8}><Gravacao nome="penaltis" desde={DISPUTA_DESDE} ritmo={DISPUTA_RITMO} largura={480} girar={6} /></Flutua>
    </Palco>
  );
}

function FimDaDisputa() {
  return (
    <Palco gap={36}>
      <div style={{ position: "relative" }}>
        <Flutua><Tela nome="pen-fim" desde={s(0.1)} girar={-10} largura={520} /></Flutua>
        <div style={{ position: "absolute", right: -150, top: 90 }}><Flutua fase={1.2}><Pilula desde={s(0.5)} fundo="#c0392b" cor="white" tamanho={58}>Sergipe 5 x 4</Pilula></Flutua></div>
        <div style={{ position: "absolute", left: -60, right: -60, top: 640 }}><Frase texto="Doeu." desde={s(3.1)} tamanho={150} /></div>
      </div>
    </Palco>
  );
}

/** O estádio pintado da Libertadores atrás do painel e da partida. */
function Fundos() {
  const f = useCurrentFrame();
  const zoom = 1.08 + f / 3000;
  return (
    <>
      <AbsoluteFill style={{ overflow: "hidden", opacity: 0.55 }}>
        <Img src={fundoDaCopa("K-LIB")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, filter: "blur(3px)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.75))" }} />
      <Palco gap={30}>
        <div style={{ display: "flex", gap: 26, alignItems: "center" }}>
          <Flutua><Tela nome="lib-painel" desde={s(0.1)} girar={12} largura={450} /></Flutua>
          <Flutua fase={1.6}><Tela nome="lib-antes" desde={s(3.0)} girar={-12} largura={450} /></Flutua>
        </div>
        <div style={{ display: "flex", gap: 30 }}>
          <Pilula desde={s(1.6)} fundo={LIB.destaque} cor="#140f00" tamanho={50}>Atrás do painel</Pilula>
          <Pilula desde={s(4.2)} fundo="white" cor={TINTA} tamanho={50}>E da partida</Pilula>
        </div>
      </Palco>
    </>
  );
}

const AS_20 = ["K-LIB", "CB", "K-UCL", "K-SUL", "K-NE", "K-SUP", "K-REC", "K-MUN", "K-UEL", "K-UECL", "K-USC", "K-ES", "K-EN", "K-IT", "K-DE", "K-FR", "K-PT", "K-AFC", "S-copa-america", "S-eurocopa"];

/** Os 20 estádios pintados pipocando na tela. */
function VinteCopas() {
  return (
    <Palco gap={34}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 170px)", gap: 16 }}>
        {AS_20.map((k, i) => <Miniatura key={k} chave={k} desde={Math.round(i * 2.2)} />)}
      </div>
      <Pilula desde={s(0.6)} fundo={COR.dourado} cor={TINTA} tamanho={58}>20 copas, 20 estádios</Pilula>
    </Palco>
  );
}

function Miniatura({ chave, desde }: { chave: string; desde: number }) {
  const m = useMola(desde, 200);
  return (
    <div style={{ width: 170, height: 250, borderRadius: 22, overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,0.5)", opacity: m, transform: `scale(${0.4 + m * 0.6}) rotate(${(1 - m) * -14}deg)` }}>
      <Img src={fundoDaCopa(chave)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
}

/** As prévias com os 54 países e a tabela única da fase de liga, que desce do 1º ao 36º. */
function Uefa() {
  const f = useCurrentFrame();
  const troca = s(4.8);
  const largura = 540;
  const alturaJanela = 860;
  const alturaTabela = (largura * 3867) / 996;
  const desce = interpolate(f, [troca + s(0.5), s(7.7)], [0, alturaTabela - alturaJanela], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  if (f < troca) {
    return (
      <Palco gap={36}>
        <Pilula desde={s(0.3)} fundo={UCL.destaque} cor="#03142a" tamanho={56}>Prévias com 54 países</Pilula>
        <Flutua><Tela nome="ucl-previa1" desde={s(0.1)} girar={-10} largura={520} /></Flutua>
      </Palco>
    );
  }
  return (
    <Palco gap={30}>
      <Pilula desde={troca + s(0.1)} fundo="#e0218a" cor="white" tamanho={56}>36 clubes, 1 tabela só</Pilula>
      <Flutua amplitude={8}>
        <Cartao3D desde={troca} girar={8} largura={largura}>
          <div style={{ width: largura, height: alturaJanela, overflow: "hidden", background: "white" }}>
            <Img src={img("ucl-tabela-inteira")} style={{ width: largura, display: "block", transform: `translateY(${-desce}px)` }} />
          </div>
        </Cartao3D>
      </Flutua>
    </Palco>
  );
}

function Animacoes() {
  const f = useCurrentFrame();
  const atual = PARTES_ANIM.filter(([t]) => f >= s(Math.max(0, t))).length - 1;
  return (
    <Palco gap={36}>
      <div style={{ height: 110, display: "flex", alignItems: "center" }}>
        {PARTES_ANIM.map(([t, texto], i) => (i === Math.max(0, atual) ? <Pilula key={i} desde={s(Math.max(0, t))} fundo={COR.dourado} cor={TINTA} tamanho={54}>{texto}</Pilula> : null))}
      </div>
      <Flutua amplitude={8}><Gravacao nome="animacoes" desde={ANIM_DESDE} ritmo={ANIM_RITMO} largura={540} girar={-6} /></Flutua>
    </Palco>
  );
}

function Final() {
  const f = useCurrentFrame();
  const toque = f - s(3.0);
  const brilho = 0.5 + Math.sin(f / 6) * 0.5;
  return (
    <Palco gap={46}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, filter: `drop-shadow(0 0 ${20 + brilho * 30}px rgba(245,199,44,0.4))` }}>
        <Icone tamanho={120} desde={2} />
        <span style={{ fontFamily: SERIFADA, fontSize: 120, color: "white" }}>Proffut</span>
      </div>
      <Pilula desde={s(0.4)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={52}>✓ Tudo testado antes de ir pro ar</Pilula>
      <Pilula desde={s(2.2)} fundo={COR.dourado} cor={TINTA} tamanho={62} estilo={{ position: "relative", transform: toque >= 0 && toque < 8 ? "scale(0.92)" : undefined }}>
        Seguir @proffut.jogo
        {toque >= 0 && toque < 20 && <span style={{ position: "absolute", left: "50%", top: "50%", width: 40 + toque * 14, height: 40 + toque * 14, borderRadius: "50%", border: "6px solid white", opacity: 1 - toque / 20, transform: "translate(-50%, -50%)" }} />}
      </Pilula>
    </Palco>
  );
}
