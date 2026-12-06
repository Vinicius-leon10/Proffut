// Vídeo "Cada copa muda o jogo" (dez/2026): o visual de cada copa no dia do jogo (R162). Modelo do episódio 4 (frases
// animadas, Troca, Flashes, Sons) no visual da Versão D (mural 3D no começo, objetos flutuando). Sem legenda: a parte de
// baixo fica livre para a legenda do CapCut. Voz do usuário (public/voz-copas.mp3, a gravação dele sem o 1,4 s de silêncio
// do começo); cortes nas pausas da voz (silencedetect). Telas do jogo rodando (Playwright, iPhone 13) em public/copas,
// com os saves de videos/copas/salvar.ts.
import type { ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, interpolateColors, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COR, FONTE, SERIFADA, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Cartao3D, Flutua, Pilula } from "./variantes/VersaoFlutuante";
import { Flashes, Sons, Troca, s } from "./padrao";

const TINTA = "#10221a";
const CENAS = [0, 3.15, 5.05, 7.5, 11.3, 12.95, 16.27, 19.6, 24.5, 26.0, 30.1, 33.6];
export const DURACAO_COPAS = s(CENAS[CENAS.length - 1]);

/** A fala (o usuário gravou com a voz do app). */
export const FALAS = [
  "Olha o que acontece com o meu jogo no dia da Libertadores.",
  "A tela inteira muda.",
  "Ganha a cor e o símbolo da copa.",
  "No dia da Champions, a mesma coisa. Outra cor, outro clima.",
  "E na Copa do Brasil também.",
  "Eu queria que cada jogo grande tivesse cara de jogo grande.",
  "Que você sentisse a diferença antes mesmo de entrar em campo.",
  "Acabou o jogo da copa? A tela volta ao normal, e a vida segue no campeonato.",
  "É um detalhe pequeno.",
  "Mas é o tipo de detalhe que faz você lembrar que aquela noite era diferente.",
];

const tela = (nome: string) => staticFile(`copas/${nome}.png`);
const LIB = { fundo: ["#2a1d10", "#0d0d0d"], destaque: "#cc9c3c" };
const UCL = { fundo: ["#141470", "#05062a"], destaque: "#3ad1ff" };
const CBR = { fundo: ["#0b2177", "#06123f"], destaque: "#fcb40c" };
const VERDE = { fundo: [COR.fundo2, COR.fundo1], destaque: COR.dourado };
/** A cor do fundo em cada cena (o vídeo inteiro acompanha a copa da vez e volta ao verde do jogo). */
const PALETAS = [LIB, LIB, LIB, UCL, CBR, LIB, UCL, VERDE, VERDE, UCL, VERDE];

const EFEITOS: [number, string, number][] = [
  [0.1, "drone", 0.5], [1.7, "boom", 0.8], [1.75, "torcida", 0.35],
  [3.15 + 0.5, "riser", 0.4], [3.15 + 1.1, "boom", 0.7],
  [5.05 + 0.3, "boom", 0.6], [5.05 + 1.2, "tecla", 0.6], [5.05 + 1.6, "tecla", 0.6],
  [7.5 + 0.4, "boom", 0.6], [7.5 + 2.2, "tecla", 0.6], [7.5 + 2.9, "tecla", 0.6],
  [11.3 + 0.3, "boom", 0.6], [11.3 + 0.5, "torcida", 0.3],
  [12.95 + 0.6, "torcida", 0.35], [12.95 + 2.2, "boom", 0.5],
  [16.27 + 0.4, "apito", 0.35], [16.27 + 1.8, "tique", 0.5],
  [19.6 + 0.4, "apito", 0.4], [19.6 + 2.1, "riser", 0.35], [19.6 + 2.7, "boom", 0.6],
  ...Array.from({ length: 8 }, (_, i) => [24.5 + 0.1 + i * 0.13, "tecla", 0.45] as [number, string, number]),
  [26.0 + 0.3, "drone", 0.4], [26.0 + 2.6, "boom", 0.55],
  [30.1 + 0.4, "boom", 0.6], [30.1 + 1.6, "tecla", 0.6],
];

export function CadaCopa() {
  useFontes();
  const partes = [Gancho, Muda, CorESimbolo, Champions, CopaDoBrasil, JogoGrande, AntesDoJogo, VoltaAoNormal, Detalhe, Noite, Final];
  return (
    <AbsoluteFill style={{ fontFamily: FONTE }}>
      <FundoDaCopa />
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
      {/* Efeitos bem abaixo da voz (pedido do usuário no vídeo do Modo Copa: "Os efeitos ficaram muito alto"). */}
      <Sons cenas={CENAS} efeitos={EFEITOS} escala={0.35} />
      <Audio src={staticFile("voz-copas.mp3")} volume={1} />
    </AbsoluteFill>
  );
}

/** Fundo escuro com o brilho na cor da copa da vez; troca de cor junto com o corte. */
function FundoDaCopa() {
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

const Tela = ({ nome, desde, girar = -10, largura = 560 }: { nome: string; desde: number; girar?: number; largura?: number }) => (
  <Cartao3D desde={desde} girar={girar} largura={largura}><Img src={tela(nome)} style={{ width: "100%", display: "block" }} /></Cartao3D>
);

/** O símbolo da copa num quadro branco que entra com mola. */
function Simbolo({ chave, desde, tamanho = 200 }: { chave: string; desde: number; tamanho?: number }) {
  const m = useMola(desde, 200);
  return (
    <div style={{ width: tamanho, height: tamanho, borderRadius: tamanho * 0.24, background: "white", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", opacity: m, transform: `scale(${0.4 + m * 0.6}) rotate(${(1 - m) * -20}deg)` }}>
      <Img src={tela(chave)} style={{ width: "74%", height: "74%", objectFit: "contain" }} />
    </div>
  );
}

// ---- Cenas --------------------------------------------------------------------------------------------------------

const MURAL: { nome: string; x: number; y: number }[] = [
  { nome: "real-madrid_K-UCL-painel", x: 0, y: 0 },
  { nome: "flamengo_CB-painel", x: 700, y: 120 },
  { nome: "flamengo_K-LIB-aovivo", x: 1400, y: 0 },
  { nome: "real-madrid_K-UCL-aovivo", x: 0, y: 1140 },
  { nome: "flamengo_K-LIB-painel", x: 700, y: 1260 },
  { nome: "flamengo_CB-aovivo", x: 1400, y: 1140 },
];
const CARTAO_L = 620;
const CARTAO_A = Math.round((CARTAO_L * 1992) / 1170);

/** Mural 3D com as telas das copas; a câmera passeia e chega na tela da Libertadores. */
function Gancho() {
  const f = useCurrentFrame();
  const op = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const, easing: Easing.inOut(Easing.cubic) };
  const alvo = MURAL[4];
  const cx = interpolate(f, [0, 75], [1700, alvo.x + CARTAO_L / 2], op);
  const cy = interpolate(f, [0, 75], [400, alvo.y + CARTAO_A / 2 - 120], op);
  const z = interpolate(f, [0, 75, 95], [0.55, 0.95, 1.0], op);
  const incl = interpolate(f, [0, 75], [30, 14], op) + Math.sin(f / 30) * 2;
  const selo = useMola(s(1.55), 240);
  return (
    <AbsoluteFill style={{ perspective: 2600, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 2100, height: 2400, transformOrigin: "0 0", transform: `translate(540px, 720px) rotateX(${incl}deg) rotateZ(-10deg) scale(${z}) translate(${-cx}px, ${-cy}px)` }}>
        {MURAL.map((c) => (
          <div key={c.nome} style={{ position: "absolute", left: c.x, top: c.y, width: CARTAO_L, borderRadius: 54, overflow: "hidden", boxShadow: "0 60px 110px rgba(0,0,0,0.55)" }}>
            <Img src={tela(c.nome)} style={{ width: "100%", display: "block" }} />
          </div>
        ))}
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 640 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: FONTE, fontWeight: 900, fontSize: 80, color: "#140f00", background: LIB.destaque, borderRadius: 28, padding: "18px 40px", transform: `rotate(-7deg) scale(${2 - selo})`, opacity: selo, boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
          <Img src={tela("K-LIB")} style={{ height: 82, background: "white", borderRadius: 16, padding: 6 }} />
          DIA DE LIBERTADORES
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/** Antes e depois: o painel normal e, de cima para baixo, o painel da Libertadores tomando a tela. */
function Muda() {
  const f = useCurrentFrame();
  const corte = interpolate(f, [s(0.5), s(1.25)], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <Palco gap={40}>
      <Flutua amplitude={10}>
        <div style={{ position: "relative", width: 600, borderRadius: 54, overflow: "hidden", boxShadow: "0 60px 120px rgba(0,0,0,0.6)", transform: "rotateX(6deg)" }}>
          <Img src={tela("flamengo_K-LIB_normal-painel")} style={{ width: "100%", display: "block" }} />
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${100 - corte}% 0)` }}>
            <Img src={tela("flamengo_K-LIB-painel")} style={{ width: "100%", display: "block" }} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: `${corte}%`, height: 8, marginTop: -4, background: LIB.destaque, boxShadow: `0 0 40px ${LIB.destaque}`, opacity: corte > 0 && corte < 100 ? 1 : 0 }} />
        </div>
      </Flutua>
    </Palco>
  );
}

/** O símbolo e as cores da Libertadores. */
function CorESimbolo() {
  const cor = (c: string, nome: string, desde: number) => {
    const m = useMola(desde, 200);
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: m, transform: `scale(${m})` }}>
        <span style={{ width: 140, height: 140, borderRadius: 70, background: c, border: "4px solid rgba(255,255,255,0.35)", boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }} />
        <span style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 40, color: "white" }}>{nome}</span>
      </div>
    );
  };
  return (
    <Palco gap={56}>
      <Flutua><Simbolo chave="K-LIB" desde={s(0.15)} tamanho={330} /></Flutua>
      <div style={{ display: "flex", gap: 60 }}>
        {cor("#141414", "Preto", s(1.1))}
        {cor(LIB.destaque, "Dourado", s(1.5))}
      </div>
      <Pilula desde={s(0.6)} fundo={LIB.destaque} cor="#140f00" tamanho={60}>Cor + símbolo da copa</Pilula>
    </Palco>
  );
}

function Champions() {
  return (
    <Palco gap={34}>
      <div style={{ position: "relative" }}>
        <Flutua><Tela nome="real-madrid_K-UCL-painel" desde={s(0.1)} girar={-12} largura={540} /></Flutua>
        <div style={{ position: "absolute", right: -120, top: 40 }}><Flutua fase={1.5}><Simbolo chave="K-UCL" desde={s(0.5)} tamanho={210} /></Flutua></div>
        <div style={{ position: "absolute", left: -150, top: 560 }}><Flutua fase={0.7}><Pilula desde={s(2.15)} fundo={UCL.destaque} cor="#03142a" tamanho={56}>Outra cor</Pilula></Flutua></div>
        <div style={{ position: "absolute", right: -150, top: 720 }}><Flutua fase={2.2}><Pilula desde={s(2.85)} fundo="#e0218a" cor="white" tamanho={56}>Outro clima</Pilula></Flutua></div>
      </div>
    </Palco>
  );
}

function CopaDoBrasil() {
  return (
    <Palco gap={34}>
      <div style={{ position: "relative" }}>
        <Flutua><Tela nome="flamengo_CB-painel" desde={s(0.05)} girar={12} largura={540} /></Flutua>
        <div style={{ position: "absolute", left: -130, top: 60 }}><Flutua fase={1.1}><Simbolo chave="CB" desde={s(0.3)} tamanho={210} /></Flutua></div>
      </div>
    </Palco>
  );
}

function JogoGrande() {
  return (
    <Palco gap={44}>
      <Flutua><Tela nome="flamengo_K-LIB-aovivo" desde={s(0.1)} girar={-8} largura={560} /></Flutua>
      <div style={{ position: "absolute", top: 330 }}><Flutua fase={1}><Pilula desde={s(2.1)} fundo={LIB.destaque} cor="#140f00" tamanho={62}>🏆 Cara de jogo grande</Pilula></Flutua></div>
    </Palco>
  );
}

function AntesDoJogo() {
  return (
    <Palco gap={36}>
      <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
        <Flutua><Tela nome="flamengo_K-LIB-antes" desde={s(0.1)} girar={14} largura={440} /></Flutua>
        <Flutua fase={1.6}><Tela nome="real-madrid_K-UCL-antes" desde={s(0.45)} girar={-14} largura={440} /></Flutua>
      </div>
      <div style={{ position: "absolute", top: 1080 }}><Pilula desde={s(1.6)} tamanho={56}>⏱ Antes de entrar em campo</Pilula></div>
    </Palco>
  );
}

/** Fim do jogo da copa: o painel volta ao visual normal do campeonato, de baixo para cima. */
function VoltaAoNormal() {
  const f = useCurrentFrame();
  const corte = interpolate(f, [s(2.0), s(2.8)], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const ok = useMola(s(3.0), 200);
  return (
    <Palco gap={30}>
      <div style={{ position: "relative" }}>
        <Flutua amplitude={10}>
          <div style={{ position: "relative", width: 580, borderRadius: 54, overflow: "hidden", boxShadow: "0 60px 120px rgba(0,0,0,0.6)" }}>
            <Img src={tela("flamengo_K-LIB_normal-painel")} style={{ width: "100%", display: "block" }} />
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${100 - corte}% 0)` }}>
              <Img src={tela("flamengo_K-LIB-painel")} style={{ width: "100%", display: "block" }} />
            </div>
          </div>
        </Flutua>
        <div style={{ position: "absolute", left: -110, top: 120 }}><Flutua fase={1}><Pilula desde={s(0.3)} fundo={COR.vermelho} cor="white" tamanho={54}>Fim de jogo</Pilula></Flutua></div>
        <div style={{ position: "absolute", right: -120, top: 700, display: "flex", alignItems: "center", gap: 14, opacity: ok, transform: `scale(${ok})` }}>
          <Pilula desde={s(3.0)} fundo={COR.dourado} cor={TINTA} tamanho={54}>↩ Volta ao normal</Pilula>
        </div>
      </div>
    </Palco>
  );
}

const AS_23 = ["CB", "K-NE", "K-LIB", "K-SUL", "K-REC", "K-SUP", "K-UCL", "K-UEL", "K-UECL", "K-USC", "K-ES", "K-EN", "K-IT", "K-DE", "K-FR", "K-PT", "K-MUN", "K-AFC", "K-CAF", "S-copa-america", "S-eurocopa", "S-copa-africana", "S-copa-da-asia"];

/** "Um detalhe pequeno": os símbolos das 23 copas que têm visual próprio, pipocando na tela. */
function Detalhe() {
  return (
    <Palco gap={40}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 150px)", gap: 22 }}>
        {AS_23.map((k, i) => <Simbolo key={k} chave={k} desde={Math.round(i * 1.6)} tamanho={150} />)}
      </div>
      <Pilula desde={s(0.5)} tamanho={56}>23 copas, 23 visuais</Pilula>
    </Palco>
  );
}

/** "Aquela noite era diferente": a partida da Champions e a frase em letra serifada, palavra por palavra. */
function Noite() {
  const f = useCurrentFrame();
  const frase = ["Aquela", "noite", "era", "diferente."];
  return (
    <Palco gap={40}>
      <Flutua estilo={{ marginTop: 300 }}><Tela nome="real-madrid_K-UCL-aovivo" desde={s(0.1)} girar={10} largura={460} /></Flutua>
      <div style={{ position: "absolute", top: 90, width: 900, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 26, rowGap: 0 }}>
        {frase.map((p, i) => {
          const de = s(2.4) + i * 5;
          const m = interpolate(f, [de, de + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <span key={p} style={{ fontFamily: SERIFADA, fontSize: 104, color: i === 3 ? UCL.destaque : "white", opacity: m, transform: `translateY(${(1 - m) * 40}px)`, filter: `blur(${(1 - m) * 8}px)`, textShadow: "0 10px 40px rgba(0,0,0,0.7)" }}>{p}</span>
          );
        })}
      </div>
    </Palco>
  );
}

function Final() {
  const f = useCurrentFrame();
  const toque = f - s(1.6);
  const brilho = 0.5 + Math.sin(f / 6) * 0.5;
  return (
    <Palco gap={46}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, filter: `drop-shadow(0 0 ${20 + brilho * 30}px rgba(245,199,44,0.4))` }}>
        <Icone tamanho={120} desde={2} />
        <span style={{ fontFamily: SERIFADA, fontSize: 120, color: "white" }}>Proffut</span>
      </div>
      <Pilula desde={s(0.4)} fundo="rgba(255,255,255,0.1)" cor="white" tamanho={54}>💬 Qual copa você joga primeiro?</Pilula>
      <Pilula desde={s(1.2)} fundo={COR.dourado} cor={TINTA} tamanho={62} estilo={{ position: "relative", transform: toque >= 0 && toque < 8 ? "scale(0.92)" : undefined }}>
        Segue para acompanhar
        {toque >= 0 && toque < 20 && <span style={{ position: "absolute", left: "50%", top: "50%", width: 40 + toque * 14, height: 40 + toque * 14, borderRadius: "50%", border: "6px solid white", opacity: 1 - toque / 20, transform: "translate(-50%, -50%)" }} />}
      </Pilula>
    </Palco>
  );
}
