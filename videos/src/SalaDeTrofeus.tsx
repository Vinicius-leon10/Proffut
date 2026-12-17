// Vídeo "Troféus de verdade na sala do Proffut" (dez/2026): a atualização R183 (a sala de troféus virou uma estante com
// a foto real de 40 troféus; Série D, estaduais e ligas de fora contam; acesso = bandeira, vice = medalha). Padrão de
// sempre (frases animadas, Troca, Flashes, Sons, objetos flutuando), sem legenda, com a voz do usuário (a fala em
// FALAS) e a música padrão. As telas vêm de videos/sala (save montado e capturas).
import type { ReactNode } from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COR, FONTE, SERIFADA, Fundo, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Flutua, Pilula } from "./variantes/VersaoFlutuante";
import { Flashes, Musica, Sons, Troca, s } from "./padrao";

const TINTA = "#10221a";
/** Cortes pelas pausas da voz do usuário (silencedetect): cada frase começa logo depois do corte. */
const CENAS = [0, 3.05, 7.4, 10.95, 15.6, 19.5, 23.45, 28.55, 32.4];
const C = CENAS;
/** Voz do usuário (a leitura da narração no app do Claude, tirada da gravação de tela dele). */
const VOZ = "voz-sala.mp3";
export const DURACAO_SALA = s(CENAS[CENAS.length - 1]);

/** A fala, para o usuário gravar (sem os segundos). */
export const FALAS = [
  "Agora os seus títulos têm troféu de verdade.",
  "A sala do Proffut virou uma estante, com a foto real de cada taça.",
  "Séries A, B, C e D, e a Copa do Brasil.",
  "Libertadores, Sul-Americana, Champions e o Mundial de Clubes.",
  "Treinando uma seleção: Copa do Mundo, Copa América e Eurocopa.",
  "São quarenta troféus. Estaduais e ligas de fora também contam.",
  "Acesso vira bandeira, vice vira medalha, e título repetido ganha o três vezes.",
  "Começa um jogo novo no Proffut e enche a sua estante.",
];

const trofeu = (chave: string) => staticFile(`trofeus/${chave}.webp`);
const tela = (nome: string) => staticFile(`sala/${nome}.png`);

const EFEITOS: [number, string, number][] = [
  [0.1, "drone", 0.5], [1.0, "boom", 0.8], [2.2, "tecla", 0.6],
  [C[1] + 0.4, "riser", 0.4], [C[1] + 1.4, "boom", 0.6], [C[1] + 3.2, "tecla", 0.5],
  ...[0, 1, 2, 3, 4].map((i) => [C[2] + 0.6 + i * 0.45, "tecla", 0.55] as [number, string, number]), [C[2] + 2.8, "torcida", 0.35],
  ...[0, 1, 2, 3].map((i) => [C[3] + 0.6 + i * 0.55, "tecla", 0.55] as [number, string, number]), [C[3] + 3.2, "boom", 0.5],
  [C[4] + 0.5, "apito", 0.35], ...[0, 1, 2].map((i) => [C[4] + 1.0 + i * 0.6, "tecla", 0.55] as [number, string, number]), [C[4] + 2.9, "torcida", 0.4],
  [C[5] + 0.4, "riser", 0.4], ...Array.from({ length: 8 }, (_, i) => [C[5] + 0.8 + i * 0.18, "tique", 0.35] as [number, string, number]), [C[5] + 2.3, "boom", 0.7],
  [C[6] + 0.6, "tecla", 0.55], [C[6] + 1.8, "tecla", 0.55], [C[6] + 3.2, "boom", 0.5],
  [C[7] + 0.4, "boom", 0.6], [C[7] + 2.2, "tecla", 0.6],
];

export function SalaDeTrofeus() {
  useFontes();
  const partes = [Gancho, AEstante, Brasil, Continentais, Selecoes, Quarenta, Detalhes, Final];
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
      <Audio src={staticFile(VOZ)} volume={1} />
      <Musica volume={0.02} />
    </AbsoluteFill>
  );
}

/** Área de cima; os 640 px de baixo ficam livres para a legenda do CapCut. */
const Palco = ({ children, gap = 50 }: { children: ReactNode; gap?: number }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap, paddingBottom: 640, paddingTop: 140 }}>{children}</AbsoluteFill>
);

function Titulo({ texto, desde, cor = "white", tamanho = 96 }: { texto: string; desde: number; cor?: string; tamanho?: number }) {
  const m = useMola(desde, 140);
  return (
    <div style={{ fontFamily: SERIFADA, fontSize: tamanho, lineHeight: 1.05, color: cor, textAlign: "center", opacity: m, transform: `translateY(${(1 - m) * 40}px)`, filter: `blur(${(1 - m) * 8}px)`, textShadow: "0 10px 40px rgba(0,0,0,0.6)", padding: "0 60px" }}>
      {texto}
    </div>
  );
}

/** Um troféu com brilho dourado atrás, que entra subindo com mola e gira de leve. */
function Taca({ chave, desde, altura = 300, nome, fase = 0 }: { chave: string; desde: number; altura?: number; nome?: string; fase?: number }) {
  const m = useMola(desde, 170);
  const f = useCurrentFrame();
  return (
    <Flutua fase={fase} amplitude={10}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: m, transform: `translateY(${(1 - m) * 200}px) scale(${0.4 + m * 0.6})` }}>
        <div style={{ position: "relative", height: altura, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          <div style={{ position: "absolute", inset: `${-altura * 0.1}px ${-altura * 0.25}px`, background: "radial-gradient(circle, rgba(245,199,44,0.35) 0%, rgba(245,199,44,0) 62%)" }} />
          <Img src={trofeu(chave)} style={{ position: "relative", height: altura, objectFit: "contain", transform: `rotateY(${Math.sin(f / 26 + fase) * 12}deg)`, filter: "drop-shadow(0 30px 30px rgba(0,0,0,0.55))" }} />
        </div>
        {nome && <span style={{ fontWeight: 800, fontSize: Math.max(34, altura * 0.13), color: "white", textShadow: "0 6px 20px rgba(0,0,0,0.6)", whiteSpace: "nowrap" }}>{nome}</span>}
      </div>
    </Flutua>
  );
}

/** Uma tela do jogo numa moldura de celular inclinada. */
function Celular({ src, desde, largura = 620, rolar = [0, 0] as [number, number], durante = 120, altura = 1180 }: { src: string; desde: number; largura?: number; rolar?: [number, number]; durante?: number; altura?: number }) {
  const f = useCurrentFrame();
  const m = useMola(desde, 90);
  const y = interpolate(f, [desde + 20, desde + 20 + durante], rolar, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t * (3 - 2 * t) });
  return (
    <div style={{ perspective: 2200 }}>
      <div style={{ width: largura, height: altura, borderRadius: 64, padding: 16, background: "#0b1a12", boxShadow: "0 60px 120px rgba(0,0,0,0.6), 0 0 0 3px rgba(255,255,255,0.12)", opacity: m, transform: `rotateY(${-10 + Math.sin(f / 40) * 4}deg) rotateX(${6 + (1 - m) * 30}deg) translateY(${(1 - m) * 300}px) scale(${0.82 + m * 0.18})` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 50, overflow: "hidden", background: "#f3f3ec" }}>
          <Img src={src} style={{ width: "100%", transform: `translateY(${-y}px)` }} />
        </div>
      </div>
    </div>
  );
}

// ---- Cenas --------------------------------------------------------------------------------------------------------

/** Quatro troféus grandes girando em volta do título. */
function Gancho() {
  const f = useCurrentFrame();
  const chaves = ["A", "K-LIB", "S-copa-do-mundo", "K-UCL"];
  return (
    <Palco gap={60}>
      <div style={{ position: "relative", width: 900, height: 560 }}>
        {chaves.map((k, i) => {
          const ang = (i / 4) * Math.PI * 2 + f / 45;
          const r = interpolate(f, [0, 30], [700, 300], { extrapolateRight: "clamp" });
          const z = (Math.sin(ang) + 1) / 2;
          return (
            <div key={k} style={{ position: "absolute", left: 450 + Math.cos(ang) * r - 90, top: 240 + Math.sin(ang) * r * 0.35 - 130, zIndex: Math.round(z * 10), transform: `scale(${0.7 + z * 0.45})` }}>
              <Taca chave={k} desde={i * 3} altura={260} fase={i} />
            </div>
          );
        })}
      </div>
      <Titulo texto="Troféus de verdade" desde={s(0.9)} tamanho={116} />
      <Pilula desde={s(2.1)} fundo={COR.dourado} cor={TINTA} tamanho={56}>Novo no Proffut</Pilula>
    </Palco>
  );
}

/** A sala do jogo no celular, rolando pela estante. */
function AEstante() {
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, gap: 40 }}>
      <Titulo texto="A sala virou estante" desde={s(0.1)} tamanho={86} />
      <Celular src={tela("sala-alta")} desde={s(0.4)} largura={580} altura={980} rolar={[0, 600]} durante={s(3.2)} />
    </AbsoluteFill>
  );
}

function Fileira({ itens, desde, passo, altura }: { itens: [string, string][]; desde: number; passo: number; altura: number }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 36, flexWrap: "wrap", width: 1000, rowGap: 30 }}>
      {itens.map(([k, nome], i) => <Taca key={k} chave={k} nome={nome} desde={desde + i * passo} altura={altura} fase={i * 0.8} />)}
    </div>
  );
}

function Brasil() {
  return (
    <Palco gap={50}>
      <Titulo texto="Do Brasil" desde={s(0.1)} cor={COR.dourado} tamanho={92} />
      <Fileira itens={[["A", "Série A"], ["B", "Série B"], ["C", "Série C"]]} desde={s(0.5)} passo={s(0.45)} altura={250} />
      <Fileira itens={[["D", "Série D"], ["CB", "Copa do Brasil"]]} desde={s(1.9)} passo={s(0.45)} altura={250} />
    </Palco>
  );
}

function Continentais() {
  return (
    <Palco gap={50}>
      <Titulo texto="Do mundo" desde={s(0.1)} cor={COR.dourado} tamanho={92} />
      <Fileira itens={[["K-LIB", "Libertadores"], ["K-SUL", "Sul-Americana"]]} desde={s(0.5)} passo={s(0.55)} altura={290} />
      <Fileira itens={[["K-UCL", "Champions"], ["K-MUN", "Mundial"]]} desde={s(1.6)} passo={s(0.55)} altura={290} />
    </Palco>
  );
}

function Selecoes() {
  return (
    <Palco gap={50}>
      <Titulo texto="E das seleções" desde={s(0.1)} cor={COR.dourado} tamanho={92} />
      <Taca chave="S-copa-do-mundo" nome="Copa do Mundo" desde={s(0.6)} altura={430} />
      <Fileira itens={[["S-copa-america", "Copa América"], ["S-eurocopa", "Eurocopa"]]} desde={s(1.3)} passo={s(0.55)} altura={240} />
    </Palco>
  );
}

/** Contador até 40 com a parede de troféus em miniatura. */
const TODOS = ["A", "B", "C", "D", "CB", "K-LIB", "K-SUL", "K-REC", "K-SUP", "K-NE", "K-VER", "K-UCL", "K-UEL", "K-UECL", "K-MUN", "K-CONC", "K-AFC", "K-CAF", "K-EN", "K-ES",
  "K-IT", "K-DE", "K-FR", "K-PT", "K-NL", "K-AR", "L-EN", "L-ES", "L-IT", "L-DE", "L-FR", "L-PT", "L-NL", "L-AR", "S-copa-do-mundo", "S-copa-america", "S-eurocopa", "S-copa-ouro", "S-copa-africana", "S-copa-da-asia"];
function Quarenta() {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [s(0.6), s(2.3)], [0, 40], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const pulso = n === 40 ? 1 + Math.max(0, 1 - (f - s(2.3)) / 10) * 0.15 : 1;
  return (
    <Palco gap={40}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 26 }}>
        <span style={{ fontWeight: 900, fontSize: 220, lineHeight: 0.9, color: n === 40 ? COR.dourado : "white", transform: `scale(${pulso})`, display: "inline-block" }}>{n}</span>
        <span style={{ fontWeight: 800, fontSize: 60, color: COR.fraco }}>troféus reais</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 112px)", gap: 10 }}>
        {TODOS.map((k, i) => {
          const m = useMola(s(0.5) + i * 1.3, 220);
          return (
            <div key={k} style={{ width: 112, height: 124, borderRadius: 20, background: "rgba(255,255,255,0.07)", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 6, opacity: m, transform: `scale(${m})` }}>
              <Img src={trofeu(k)} style={{ maxHeight: 108, maxWidth: 96, objectFit: "contain" }} />
            </div>
          );
        })}
      </div>
      <Pilula desde={s(2.8)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={46}>+ estaduais e ligas de fora</Pilula>
    </Palco>
  );
}

/** A carreira no celular: bandeira do acesso, medalha do vice e o "3×". */
function Detalhes() {
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 150, gap: 34 }}>
      <div style={{ display: "flex", gap: 22 }}>
        <Pilula desde={s(0.3)} fundo={COR.esmeralda} cor="white" tamanho={44}>Acesso = bandeira</Pilula>
        <Pilula desde={s(1.5)} fundo="#c9d1d6" cor={TINTA} tamanho={44}>Vice = medalha</Pilula>
      </div>
      <Pilula desde={s(2.9)} fundo={COR.dourado} cor={TINTA} tamanho={44}>Repetiu? Ganha o 3×</Pilula>
      <Celular src={tela("sala")} desde={s(0.2)} largura={500} altura={860} rolar={[0, 0]} />
    </AbsoluteFill>
  );
}

function Final() {
  const f = useCurrentFrame();
  const toque = f - s(2.2);
  const brilho = 0.5 + Math.sin(f / 6) * 0.5;
  return (
    <Palco gap={46}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, filter: `drop-shadow(0 0 ${20 + brilho * 30}px rgba(245,199,44,0.4))` }}>
        <Icone tamanho={120} desde={2} />
        <span style={{ fontFamily: SERIFADA, fontSize: 120, color: "white" }}>Proffut</span>
      </div>
      <Pilula desde={s(0.4)} fundo="rgba(255,255,255,0.1)" cor="white" tamanho={52}>🏆 Qual taça vem primeiro?</Pilula>
      <Pilula desde={s(1.4)} fundo={COR.dourado} cor={TINTA} tamanho={62} estilo={{ position: "relative", transform: toque >= 0 && toque < 8 ? "scale(0.92)" : undefined }}>
        Novo jogo
        {toque >= 0 && toque < 20 && <span style={{ position: "absolute", left: "50%", top: "50%", width: 40 + toque * 14, height: 40 + toque * 14, borderRadius: "50%", border: "6px solid white", opacity: 1 - toque / 20, transform: "translate(-50%, -50%)" }} />}
      </Pilula>
    </Palco>
  );
}
