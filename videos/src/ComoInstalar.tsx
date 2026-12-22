// Vídeo "Como instalar o Proffut" (dez/2026): o passo a passo no iPhone (Safari do iOS 26: três pontinhos, Compartilhar,
// Ver Mais, Adicionar à Tela de Início) e no Android (Chrome: três pontinhos, Adicionar à tela inicial, Instalar).
// Os menus dos celulares são desenhados aqui; as telas do jogo vêm de videos/instalar/capturar.mjs. Uma câmera chega perto
// de cada toque. Padrão de sempre (Troca, Flashes, Sons, música), sem legenda e sem voz (a fala em FALAS).
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COR, FONTE, useFontes, useMola } from "./estilo";
import { Flashes, Musica, Sons, Troca, s } from "./padrao";

const TINTA = "#14171a";
/** A fala, para o usuário gravar (sem os segundos). */
export const FALAS = [
  "Dá para instalar o Proffut no seu celular, sem loja de aplicativos. Olha como é rápido.",
  "Primeiro, abra proffut ponto com ponto br. No iPhone, use o Safari. No Android, use o Chrome.",
  "Abriu pelo Instagram? Toque nos três pontinhos e escolha abrir no navegador.",
  "No iPhone, toque nos três pontinhos, embaixo, e em Compartilhar. Depois, em Ver Mais, e em Adicionar à Tela de Início. Confirme em Adicionar, e pronto.",
  "No Android, toque nos três pontinhos, em cima. Escolha Adicionar à tela inicial, e depois Instalar. Confirme, e pronto.",
  "Agora é só abrir pelo ícone. O jogo ocupa a tela toda, e funciona até sem internet.",
  "Uma dica: instale antes de começar o seu jogo, para ele ficar salvo no aplicativo.",
  "Salve este vídeo e mande para um amigo. Proffut ponto com ponto br.",
];
const CENAS_SEM_VOZ = [0, 5.8, 12.6, 18.2, 34.4, 47.4, 53.6, 59.2, 65];
/** Cortes pelas pausas da voz do usuário: preencher quando ela chegar (voz-instalar.mp3 em videos/public). */
const CENAS_VOZ = CENAS_SEM_VOZ;
export const DURACAO_INSTALAR = s(CENAS_SEM_VOZ[CENAS_SEM_VOZ.length - 1]);
export const DURACAO_INSTALAR_VOZ = s(CENAS_VOZ[CENAS_VOZ.length - 1]);

/** Momentos (em segundos) dentro das cenas do iPhone e do Android. */
const I = { pontos: 2.9, compartilhar: 4.6, passo2: 5.6, verMais: 7.4, tela: 9.5, passo3: 10.8, adicionar: 12.5, casa: 13.0, icone: 13.7 };
const D = { pontos: 2.4, passo2: 3.7, tela: 5.3, instalar: 7.3, passo3: 8.2, confirmar: 9.6, casa: 10.1, icone: 10.8 };

const efeitos = (C: number[]): [number, string, number][] => {
  const em = (c: number, lista: [number, string, number][]) => lista.map(([t, n, v]) => [C[c] + t, n, v] as [number, string, number]);
  return [
    [0.1, "drone", 0.5], [0.3, "boom", 0.6], [1.6, "riser", 0.35], [2.6, "boom", 0.8],
    ...em(1, [...Array.from({ length: 14 }, (_, i) => [0.5 + i * 0.08, "tique", 0.3] as [number, string, number]), [3.0, "boom", 0.5], [4.7, "boom", 0.5]]),
    ...em(2, [[0.3, "boom", 0.5], [2.0, "tecla", 0.7], [3.7, "tecla", 0.7]]),
    ...em(3, [[0.3, "boom", 0.6], ...[I.pontos, I.compartilhar, I.verMais, I.tela, I.adicionar].map((t) => [t, "tecla", 0.8] as [number, string, number]), [I.passo2, "boom", 0.4], [I.passo3, "boom", 0.4], [I.icone + 0.2, "boom", 0.8], [I.icone + 0.3, "torcida", 0.35]]),
    ...em(4, [[0.3, "boom", 0.6], ...[D.pontos, D.tela, D.instalar, D.confirmar].map((t) => [t, "tecla", 0.8] as [number, string, number]), [D.passo2, "boom", 0.4], [D.passo3, "boom", 0.4], [D.icone + 0.2, "boom", 0.8], [D.icone + 0.3, "torcida", 0.35]]),
    ...em(5, [[1.2, "tecla", 0.8], [1.5, "whoosh", 0.5], [2.6, "tecla", 0.5], [4.2, "tecla", 0.5]]),
    ...em(6, [[0.3, "boom", 0.6], [2.6, "tecla", 0.6]]),
    ...em(7, [[0.3, "apito", 0.3], [2.6, "boom", 0.6]]),
  ];
};

function useArchivo() {
  const [pronto] = useState(() => delayRender("archivo"));
  useEffect(() => {
    new FontFace("Archivo", `url(${staticFile("fontes/archivo-latin-wdth-normal.woff2")})`, { weight: "100 900", stretch: "62% 125%" }).load().then((f) => {
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(f);
      continueRender(pronto);
    });
  }, [pronto]);
}

export function ComoInstalar({ comVoz = false }: { comVoz?: boolean }) {
  useFontes();
  useArchivo();
  const CENAS = comVoz ? CENAS_VOZ : CENAS_SEM_VOZ;
  const partes = [Gancho, Endereco, PeloInstagram, NoIphone, NoAndroid, Abrir, Dica, Final];
  return (
    <AbsoluteFill style={{ fontFamily: FONTE, background: VERDE.cor }}>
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
      <Sons cenas={CENAS} efeitos={efeitos(CENAS)} escala={0.1} />
      {comVoz && <Audio src={staticFile("voz-instalar.mp3")} volume={1} />}
      <Musica volume={0.02} />
    </AbsoluteFill>
  );
}

// ---- Peças --------------------------------------------------------------------------------------------------------

const ARCHIVO: CSSProperties = { fontFamily: "Archivo", fontStretch: "70%", fontWeight: 850, letterSpacing: "-0.01em" };
const suave = (t: number) => t * t * (3 - 2 * t);
const entre = (f: number, de: number, quadros: number) => interpolate(f, [de, de + quadros], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave });

const VERDE = { cor: "#143826", escuro: "#0b2418", listras: [COR.dourado, "#ffffff"] };
const AZUL = { cor: "#0050a2", escuro: "#001d46", listras: ["#212121", "#ffffff"] };
const MATA = { cor: "#0b6b3a", escuro: "#033a1d", listras: [COR.dourado, "#ffffff"] };

function Pano({ clube, dx = 240 }: { clube: typeof VERDE; dx?: number }) {
  const f = useCurrentFrame();
  const x = Math.sin(f / 50) * 14;
  const faixa = (left: number, width: number, background: string) => <div style={{ position: "absolute", top: -300, bottom: -300, left, width, background, transform: "rotate(14deg)" }} />;
  return (
    <AbsoluteFill style={{ background: clube.cor, overflow: "hidden" }}>
      {faixa(760 + dx + x, 900, clube.escuro)}
      {faixa(668 + dx + x * 1.5, 38, clube.listras[0])}
      {faixa(596 + dx + x * 1.9, 38, clube.listras[1])}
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

const Icone = ({ lado }: { lado: number }) => <Img src={staticFile("instalar/icone.png")} style={{ width: lado, height: lado, borderRadius: lado * 0.23, display: "block" }} />;

/** Traços simples dos menus. */
const TRACOS: Record<string, ReactNode> = {
  compartilhar: <><path d="M12 3v12M8 7l4-4 4 4" /><path d="M7 11H5v10h14V11h-2" /></>,
  copiar: <><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M5 16H4V4h11v1" /></>,
  livro: <path d="M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zv14" />,
  oculos: <><circle cx="6.5" cy="14" r="3.5" /><circle cx="17.5" cy="14" r="3.5" /><path d="M10 13.5c1-1 3-1 4 0" /></>,
  desce: <path d="M6 9l6 6 6-6" />,
  busca: <><circle cx="11" cy="11" r="6" /><path d="M16 16l5 5" /></>,
  mais: <><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 8v8M8 12h8" /></>,
  aba: <path d="M12 5v14M5 12h14" />,
  estrela: <path d="M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.700l5.600-.7z" />,
  relogio: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
  baixar: <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />,
  instalar: <><path d="M13 4H7a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-4" /><path d="M17 3v8M14 8l3 3 3-3" /></>,
  ajuste: <><circle cx="12" cy="12" r="3" /><path d="M12 4v3M12 17v3M4 12h3M17 12h3M6.500 6.500l2 2M15.500 15.500l2 2M17.500 6.500l-2 2M8.500 15.500l-2 2" /></>,
  atalho: <path d="M9 15l6-6M10 7l2-2a4 4 0 0 1 6 6l-2 2M14 17l-2 2a4 4 0 0 1-6-6l2-2" />,
  volta: <path d="M15 5l-7 7 7 7" />,
  fecha: <path d="M6 6l12 12M18 6L6 18" />,
};
const T = ({ n, lado = 22, cor = "currentColor" }: { n: keyof typeof TRACOS; lado?: number; cor?: string }) => (
  <svg width={lado} height={lado} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>{TRACOS[n]}</svg>
);
const Pontos = ({ emPe = false, cor }: { emPe?: boolean; cor: string }) => (
  <svg width={24} height={24} viewBox="0 0 24 24" fill={cor}>{[5, 12, 19].map((p) => <circle key={p} cx={emPe ? 12 : p} cy={emPe ? p : 12} r={2.1} />)}</svg>
);

type Tipo = "iphone" | "android";
/** O celular em unidades de tela (393 x 852); quem usa dá o tamanho com `escala`. */
function Fone({ tipo, children, claro = false }: { tipo: Tipo; children: ReactNode; claro?: boolean }) {
  const ios = tipo === "iphone";
  const cor = claro ? "#1b1b1f" : "white";
  return (
    <div style={{ width: 413, height: 872, boxSizing: "border-box", padding: 10, borderRadius: ios ? 62 : 44, background: "#0d0f12", boxShadow: "0 30px 70px rgba(0,0,0,0.55), 0 0 0 2px rgba(255,255,255,0.18)" }}>
      <div style={{ position: "relative", width: 393, height: 852, overflow: "hidden", borderRadius: ios ? 52 : 34, background: "#12291f", color: TINTA }}>
        {children}
        <div style={{ position: "absolute", top: ios ? 19 : 8, left: ios ? 44 : 22, color: cor, fontWeight: 800, fontSize: ios ? 17 : 14 }}>9:41</div>
        {ios
          ? <div style={{ position: "absolute", top: 11, left: 138, width: 117, height: 33, borderRadius: 20, background: "black" }} />
          : <div style={{ position: "absolute", top: 8, left: 188, width: 17, height: 17, borderRadius: 20, background: "black" }} />}
        <div style={{ position: "absolute", top: ios ? 22 : 11, right: ios ? 42 : 22, width: 25, height: 12, borderRadius: 4, background: cor }} />
        <div style={{ position: "absolute", bottom: 8, left: 129, width: 135, height: ios ? 5 : 4, borderRadius: 5, background: "rgba(255,255,255,0.75)", mixBlendMode: "difference" }} />
      </div>
    </div>
  );
}

/** O dedo que toca num ponto da tela, com o anel dourado. */
function Toque({ x, y, em }: { x: number; y: number; em: number }) {
  const t = useCurrentFrame() - s(em);
  if (t < -16 || t > 24) return null;
  const chega = interpolate(t, [-16, -2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave });
  const some = interpolate(t, [8, 22], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x + (1 - chega) * 50, top: y + (1 - chega) * 70, zIndex: 9 }}>
      {t >= 0 && <div style={{ position: "absolute", width: 44 + t * 4, height: 44 + t * 4, borderRadius: "50%", border: `4px solid ${COR.dourado}`, transform: "translate(-50%, -50%)", opacity: Math.max(0, 1 - t / 20) }} />}
      <div style={{ position: "absolute", width: 40, height: 40, borderRadius: "50%", background: "rgba(245,199,44,0.6)", border: "3px solid white", boxShadow: "0 4px 14px rgba(0,0,0,0.45)", transform: `translate(-50%, -50%) scale(${t >= -1 && t < 5 ? 0.78 : 1})`, opacity: chega * some }} />
    </div>
  );
}

/** Pontos da câmera: [segundo em que chega, x e y da tela no centro, zoom]. */
type Camera = [number, number, number, number][];
const CENTRO_Y = 985;
function Palco({ camera, tipo, claro, children }: { camera: Camera; tipo: Tipo; claro?: boolean; children: ReactNode }) {
  const f = useCurrentFrame();
  let [, x, y, z] = camera[0];
  for (const [t, nx, ny, nz] of camera.slice(1)) {
    const k = entre(f, s(t) - 16, 16);
    x += (nx - x) * k; y += (ny - y) * k; z += (nz - z) * k;
  }
  const m = useMola(2, 80);
  const mascara = "linear-gradient(to bottom, transparent 455px, black 520px)";
  return (
    <AbsoluteFill style={{ maskImage: mascara, WebkitMaskImage: mascara }}>
      <div style={{ position: "absolute", left: 540, top: CENTRO_Y, transformOrigin: "0 0", transform: `translateY(${(1 - m) * 900}px) scale(${z}) translate(${-(x + 10)}px, ${-(y + 10)}px)` }}>
        <Fone tipo={tipo} claro={claro}>{children}</Fone>
      </div>
    </AbsoluteFill>
  );
}

/** O aparelho, o número do passo e o que fazer, no alto. */
function Cabeca({ aparelho, passos }: { aparelho: string; passos: { em: number; texto: ReactNode }[] }) {
  const f = useCurrentFrame();
  const n = passos.filter((p) => f >= s(p.em)).length - 1;
  const p = passos[Math.max(0, n)];
  return (
    <div style={{ position: "absolute", top: 128, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Etiqueta desde={4} tamanho={56}>{aparelho}</Etiqueta>
        <div style={{ display: "flex", gap: 14 }}>
          {passos.map((_, i) => <div key={i} style={{ width: i === n ? 64 : 22, height: 22, borderRadius: 22, background: i <= n ? COR.dourado : "rgba(255,255,255,0.35)" }} />)}
        </div>
      </div>
      <Titulo key={n} desde={s(p.em) + 2} tamanho={106}>{p.texto}</Titulo>
    </div>
  );
}

const Pagina = ({ nome, topo, altura }: { nome: string; topo: number; altura: number }) => <Img src={staticFile(`instalar/${nome}.png`)} style={{ position: "absolute", left: 0, top: topo, width: 393, height: altura }} />;
const Veu = ({ k }: { k: number }) => <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${k * 0.4})` }} />;

/** Um item de menu; acende em dourado na hora do toque. */
function Item({ icone, texto, aceso = false, alto = 46, depois = false }: { icone: keyof typeof TRACOS; texto: string; aceso?: boolean; alto?: number; depois?: boolean }) {
  return (
    <div style={{ height: alto, display: "flex", flexDirection: depois ? "row-reverse" : "row", justifyContent: depois ? "space-between" : undefined, alignItems: "center", gap: 14, padding: "0 16px", fontWeight: aceso ? 800 : 600, fontSize: 16, background: aceso ? COR.dourado : undefined, whiteSpace: "nowrap" }}>
      <T n={icone} /><span>{texto}</span>
    </div>
  );
}

/** Tela inicial do celular, com ícones de mentira e o Proffut caindo no lugar vago. */
const CASA = { x: 243, y: 372 };
function TelaInicial({ tipo, icone }: { tipo: Tipo; icone: number }) {
  const cai = useMola(s(icone), 110);
  const f = useCurrentFrame();
  const cores = ["#5a8dee", "#f08a5d", "#58b98b", "#b57edc", "#e5686d", "#4fb3c8", "#d9b13b", "#7a8699", "#6fa8dc", "#c27ba0"];
  const fundo = tipo === "iphone" ? "linear-gradient(160deg, #22355c 0%, #6d5a8c 55%, #d98e73 100%)" : "linear-gradient(160deg, #0e3b43 0%, #357266 55%, #a3bbad 100%)";
  const r = tipo === "iphone" ? 15 : 32;
  const onda = f - s(icone) - 7;
  return (
    <div style={{ position: "absolute", inset: 0, background: fundo }}>
      {cores.map((c, i) => {
        const x = [56, 150, 243, 337][i % 4], y = 122 + Math.floor(i / 4) * 125;
        return (
          <div key={i}>
            <div style={{ position: "absolute", left: x - 32, top: y - 32, width: 64, height: 64, borderRadius: r, background: c, opacity: 0.55 }} />
            <div style={{ position: "absolute", left: x - 22, top: y + 40, width: 44, height: 8, borderRadius: 8, background: "rgba(255,255,255,0.35)" }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 14, right: 14, bottom: 26, height: 92, borderRadius: 32, background: "rgba(255,255,255,0.22)" }}>
        {[42, 136, 229, 323].map((x, i) => <div key={x} style={{ position: "absolute", left: x - 32, top: 14, width: 64, height: 64, borderRadius: r, background: cores[(i * 3 + 1) % 10], opacity: 0.6 }} />)}
      </div>
      {onda > 0 && onda < 26 && <div style={{ position: "absolute", left: CASA.x, top: CASA.y, width: 70 + onda * 9, height: 70 + onda * 9, borderRadius: "30%", border: `4px solid ${COR.dourado}`, opacity: 1 - onda / 26, transform: "translate(-50%, -50%)" }} />}
      <div style={{ position: "absolute", left: CASA.x - 34, top: CASA.y - 34, opacity: Math.min(1, cai * 2), transform: `translateY(${(1 - cai) * -190}px) scale(${1.9 - cai * 0.9})`, filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.45))" }}><Icone lado={68} /></div>
      <div style={{ position: "absolute", left: CASA.x - 50, width: 100, top: CASA.y + 38, textAlign: "center", color: "white", fontWeight: 600, fontSize: 14, opacity: cai }}>Proffut</div>
    </div>
  );
}

// ---- iPhone -------------------------------------------------------------------------------------------------------

/** O Safari do iOS 26: a barra embaixo, com o endereço no meio e os três pontinhos à direita. */
function Safari({ children }: { children?: ReactNode }) {
  const vidro: CSSProperties = { position: "absolute", top: 784, height: 46, borderRadius: 30, background: "#f4f5f5", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 16px rgba(0,0,0,0.3)" };
  return (
    <>
      <Pagina nome="safari" topo={52} altura={723} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 53, background: "#3f5349" }} />
      <div style={{ ...vidro, left: 16, width: 46 }}><T n="volta" /></div>
      <div style={{ ...vidro, left: 72, width: 249, fontWeight: 600, fontSize: 16 }}>proffut.com.br</div>
      <div style={{ ...vidro, left: 331, width: 46 }}><Pontos cor={TINTA} /></div>
      {children}
    </>
  );
}

function NoIphone() {
  const f = useCurrentFrame();
  const dep = (t: number) => f >= s(t);
  const menu = entre(f, s(I.pontos) + 3, 7) * (1 - entre(f, s(I.compartilhar) + 4, 5));
  const folha = entre(f, s(I.compartilhar) + 5, 12);
  const lista = entre(f, s(I.verMais) + 4, 11);
  const janela = entre(f, s(I.tela) + 6, 12);
  const casa = entre(f, s(I.casa), 10);
  const redondo = (n: keyof typeof TRACOS, texto: string, aceso = false) => (
    <div key={texto} style={{ width: 84, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, fontWeight: aceso ? 800 : 600, fontSize: 12.5, textAlign: "center", lineHeight: 1.15 }}>
      <div style={{ width: 56, height: 56, borderRadius: 30, background: aceso ? COR.dourado : "white", display: "flex", alignItems: "center", justifyContent: "center" }}><T n={n} lado={25} /></div>{texto}
    </div>
  );
  return (
    <AbsoluteFill>
      <Pano clube={AZUL} dx={400} />
      <Palco tipo="iphone" camera={[[0, 196, 392, 1.2], [1.8, 230, 700, 2.35], [I.passo2 + 0.2, 196, 640, 2.15], [I.verMais + 0.7, 196, 600, 2.05], [I.tela + 0.6, 196, 230, 2.15], [I.casa + 0.3, CASA.x - 20, CASA.y - 20, 2.1]]}>
        <Safari>
          <div style={{ position: "absolute", right: 16, bottom: 78, width: 262, borderRadius: 26, overflow: "hidden", padding: "6px 0", background: "#f7f8f8", boxShadow: "0 12px 40px rgba(0,0,0,0.4)", opacity: menu, transform: `scale(${0.5 + menu * 0.5})`, transformOrigin: "95% 105%" }}>
            <Item icone="compartilhar" texto="Compartilhar" aceso={dep(I.compartilhar - 0.1)} />
            <Item icone="livro" texto="Adicionar aos Favoritos" />
            <Item icone="aba" texto="Nova Aba" />
          </div>
          <Veu k={folha} />
          <div style={{ position: "absolute", left: 6, right: 6, bottom: 6, height: 330 + lista * 150, borderRadius: 40, background: "#eceef0", transform: `translateY(${(1 - folha) * 105}%)`, overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 22px 14px" }}>
              <Icone lado={50} /><div><div style={{ fontWeight: 800, fontSize: 17 }}>Proffut</div><div style={{ fontSize: 14, color: "#666", fontWeight: 600 }}>proffut.com.br</div></div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-around", padding: "8px 14px 18px", borderBottom: "1px solid #d5d8db" }}>
              {["#9ad3a8", "#a9c4ea", "#e8c39c", "#cdb4e0"].map((c) => <div key={c} style={{ width: 58, height: 58, borderRadius: 15, background: c }} />)}
            </div>
            {lista < 0.5 ? (
              <div style={{ display: "flex", justifyContent: "space-around", padding: "20px 8px", opacity: 1 - lista * 2 }}>
                {redondo("copiar", "Copiar")}{redondo("livro", "Favoritos")}{redondo("oculos", "Lista de Leitura")}{redondo("desce", "Ver Mais", dep(I.verMais - 0.1))}
              </div>
            ) : (
              <div style={{ margin: "14px 14px", borderRadius: 24, overflow: "hidden", background: "white", opacity: lista * 2 - 1 }}>
                <Item alto={54} icone="copiar" texto="Copiar" /><Item alto={54} icone="livro" texto="Adicionar aos Favoritos" />
                <Item alto={54} icone="busca" texto="Buscar na Página" /><Item alto={54} icone="mais" texto="Adicionar à Tela de Início" aceso={dep(I.tela - 0.1)} />
                <Item alto={54} icone="ajuste" texto="Marcação" />
              </div>
            )}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 66, bottom: 0, borderRadius: "36px 36px 0 0", background: "#eceef0", transform: `translateY(${(1 - janela) * 105}%)` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 14px" }}>
              <div style={{ width: 42, height: 42, borderRadius: 30, background: "white", display: "flex", alignItems: "center", justifyContent: "center" }}><T n="fecha" /></div>
              <span style={{ fontWeight: 800, fontSize: 15.5 }}>Adicionar à Tela de Início</span>
              <span style={{ borderRadius: 30, padding: "12px 15px", fontWeight: 800, fontSize: 15.5, background: dep(I.adicionar - 0.1) ? COR.dourado : "#0a7cff", color: dep(I.adicionar - 0.1) ? TINTA : "white" }}>Adicionar</span>
            </div>
            <div style={{ margin: "8px 16px", padding: 16, borderRadius: 26, background: "white", display: "flex", gap: 16, alignItems: "center" }}>
              <Icone lado={62} /><div><div style={{ fontWeight: 800, fontSize: 19 }}>Proffut</div><div style={{ fontSize: 14.5, color: "#777", fontWeight: 600, marginTop: 4 }}>https://proffut.com.br</div></div>
            </div>
            <div style={{ margin: "16px 16px", padding: "14px 18px", borderRadius: 26, background: "white", display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: 600, fontSize: 17 }}>
              Abrir como App Web<div style={{ width: 62, height: 28, borderRadius: 20, background: "#34c759", position: "relative" }}><div style={{ position: "absolute", right: 2, top: 2, width: 36, height: 24, borderRadius: 20, background: "white" }} /></div>
            </div>
          </div>
        </Safari>
        <div style={{ position: "absolute", inset: 0, opacity: casa, transform: `scale(${1.15 - casa * 0.15})` }}><TelaInicial tipo="iphone" icone={I.icone} /></div>
        <Toque x={354} y={807} em={I.pontos} /><Toque x={345} y={655} em={I.compartilhar} /><Toque x={340} y={716} em={I.verMais} /><Toque x={352} y={717} em={I.tela} /><Toque x={338} y={122} em={I.adicionar} />
      </Palco>
      <Cabeca aparelho="iPhone · Safari" passos={[{ em: 0, texto: <>Três pontinhos<br />e Compartilhar</> }, { em: I.passo2, texto: <>Ver Mais e Adicionar<br />à Tela de Início</> }, { em: I.passo3, texto: "Adicionar" }, { em: I.icone, texto: "Instalado!" }]} />
    </AbsoluteFill>
  );
}

// ---- Android ------------------------------------------------------------------------------------------------------

/** O Chrome do Android: a barra em cima, com os três pontinhos no canto. */
function Chrome({ children }: { children?: ReactNode }) {
  return (
    <>
      <div style={{ position: "absolute", inset: "0 0 auto 0", height: 90, background: "#f1f4f2" }} />
      <div style={{ position: "absolute", left: 16, top: 41, width: 322, height: 42, boxSizing: "border-box", borderRadius: 30, background: "#dfe5e1", display: "flex", alignItems: "center", padding: "0 18px", fontWeight: 600, fontSize: 16 }}>proffut.com.br</div>
      <div style={{ position: "absolute", left: 354, top: 50 }}><Pontos emPe cor={TINTA} /></div>
      <Pagina nome="chrome" topo={90} altura={742} />
      {children}
    </>
  );
}

function NoAndroid() {
  const f = useCurrentFrame();
  const dep = (t: number) => f >= s(t);
  const menu = entre(f, s(D.pontos) + 3, 7) * (1 - entre(f, s(D.tela) + 4, 5));
  const folha = entre(f, s(D.tela) + 6, 12) * (1 - entre(f, s(D.instalar) + 4, 8));
  const caixa = entre(f, s(D.instalar) + 10, 10);
  const casa = entre(f, s(D.casa), 10);
  return (
    <AbsoluteFill>
      <Pano clube={MATA} dx={400} />
      <Palco tipo="android" claro={f < s(D.casa)} camera={[[0, 196, 392, 1.2], [1.5, 220, 215, 2.25], [D.tela + 0.6, 196, 660, 2.2], [D.instalar + 0.8, 196, 430, 2.2], [D.casa + 0.3, CASA.x - 20, CASA.y - 20, 2.1]]}>
        <Chrome>
          <div style={{ position: "absolute", right: 8, top: 40, width: 288, borderRadius: 22, overflow: "hidden", padding: "8px 0", background: "#f7faf8", boxShadow: "0 12px 40px rgba(0,0,0,0.4)", opacity: menu, transform: `scale(${0.5 + menu * 0.5})`, transformOrigin: "95% 0" }}>
            <Item icone="aba" texto="Nova guia" /><Item icone="relogio" texto="Histórico" /><Item icone="baixar" texto="Downloads" /><Item icone="estrela" texto="Favoritos" />
            <Item icone="instalar" texto="Adicionar à tela inicial" aceso={dep(D.tela - 0.1)} /><Item icone="ajuste" texto="Configurações" />
          </div>
          <Veu k={Math.max(folha, caixa)} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 272, borderRadius: "30px 30px 0 0", background: "#f7faf8", transform: `translateY(${(1 - folha) * 105}%)` }}>
            <div style={{ width: 36, height: 4, borderRadius: 4, background: "#9aa39e", margin: "12px auto 14px" }} />
            <div style={{ fontWeight: 800, fontSize: 20, textAlign: "center", marginBottom: 12 }}>Adicionar à tela inicial</div>
            {[{ t: "Instalar", d: "Abre como um aplicativo", a: dep(D.instalar - 0.1) && folha > 0 }, { t: "Criar atalho", d: "Abre no navegador", a: false }].map((o) => (
              <div key={o.t} style={{ margin: "0 14px 8px", height: 72, borderRadius: 20, background: o.a ? COR.dourado : "#e7edea", display: "flex", alignItems: "center", gap: 16, padding: "0 18px" }}>
                <T n={o.t === "Instalar" ? "instalar" : "atalho"} lado={26} /><div><div style={{ fontWeight: 800, fontSize: 18 }}>{o.t}</div><div style={{ fontWeight: 600, fontSize: 13.5, color: "#4d5852" }}>{o.d}</div></div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 32, right: 32, top: 325, height: 206, boxSizing: "border-box", padding: 24, borderRadius: 28, background: "#f7faf8", opacity: caixa, transform: `scale(${0.8 + caixa * 0.2})` }}>
            <div style={{ fontWeight: 800, fontSize: 22 }}>Instalar app</div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, margin: "18px 0 20px" }}><Icone lado={52} /><div><div style={{ fontWeight: 800, fontSize: 17 }}>Proffut</div><div style={{ fontWeight: 600, fontSize: 14, color: "#5b655f" }}>proffut.com.br</div></div></div>
            <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 20, fontWeight: 800, fontSize: 16 }}><span>Cancelar</span><span style={{ borderRadius: 30, padding: "9px 20px", background: dep(D.confirmar - 0.1) ? COR.dourado : "#0b6b3a", color: dep(D.confirmar - 0.1) ? TINTA : "white" }}>Instalar</span></div>
          </div>
        </Chrome>
        <div style={{ position: "absolute", inset: 0, opacity: casa, transform: `scale(${1.15 - casa * 0.15})` }}><TelaInicial tipo="android" icone={D.icone} /></div>
        <Toque x={366} y={62} em={D.pontos} /><Toque x={368} y={258} em={D.tela} /><Toque x={345} y={690} em={D.instalar} /><Toque x={300} y={502} em={D.confirmar} />
      </Palco>
      <Cabeca aparelho="Android · Chrome" passos={[{ em: 0, texto: <>Três pontinhos,<br />lá em cima</> }, { em: D.passo2, texto: <>Adicionar à tela inicial<br />e Instalar</> }, { em: D.passo3, texto: "Instalar" }, { em: D.icone, texto: "Instalado!" }]} />
    </AbsoluteFill>
  );
}

// ---- As outras cenas ----------------------------------------------------------------------------------------------

/** Os dois celulares lado a lado e o ícone caindo nos dois ao mesmo tempo. */
function Dupla({ icone, topo, children }: { icone: number; topo: number; children?: ReactNode }) {
  const f = useCurrentFrame();
  const [a, b] = [useMola(-6, 90), useMola(0, 90)];
  const lado = (tipo: Tipo, m: number, x: number, giro: number) => (
    <div style={{ position: "absolute", left: x, top: topo, perspective: 2200, transform: `translateY(${(1 - m) * 700}px)` }}>
      <div style={{ transform: `scale(1.2) rotateY(${giro + Math.sin(f / 42) * 3}deg)`, transformOrigin: "0 0", width: 413 }}><Fone tipo={tipo}><TelaInicial tipo={tipo} icone={icone} /></Fone></div>
    </div>
  );
  return <>{lado("iphone", a, 30, 5)}{lado("android", b, 555, -5)}{children}</>;
}

function Gancho() {
  const nome = (texto: string, x: number, em: number) => <div style={{ position: "absolute", left: x, width: 496, top: 520, display: "flex", justifyContent: "center" }}><Etiqueta desde={s(em)} tamanho={56}>{texto}</Etiqueta></div>;
  return (
    <AbsoluteFill>
      <Pano clube={VERDE} dx={400} />
      <div style={{ position: "absolute", top: 150, left: 0, right: 0 }}><Titulo desde={-6} tamanho={154}>Instale o Proffut<br />no celular</Titulo></div>
      <Dupla icone={2.5} topo={660}>{nome("iPhone", 30, 0.5)}{nome("Android", 555, 0.8)}</Dupla>
    </AbsoluteFill>
  );
}

function Endereco() {
  const f = useCurrentFrame();
  const texto = "proffut.com.br";
  const n = Math.max(0, Math.min(texto.length, Math.floor((f - s(0.5)) / 2.4)));
  const m = useMola(6, 130);
  const linha = (em: number, aparelho: string, app: string, fundo: string) => {
    const k = interpolate(f, [s(em), s(em) + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave });
    return (
      <div style={{ width: 920, height: 210, boxSizing: "border-box", borderRadius: 60, background: fundo, color: "white", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 60px", opacity: k, transform: `translateX(${(1 - k) * 300}px)`, boxShadow: "0 30px 70px rgba(0,0,0,0.4)" }}>
        <span style={{ ...ARCHIVO, fontWeight: 650, fontSize: 84 }}>{aparelho}</span><span style={{ ...ARCHIVO, fontSize: 118, color: COR.dourado }}>{app}</span>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Pano clube={VERDE} dx={420} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 260, gap: 60 }}>
        <Titulo tamanho={170}>Abra o site</Titulo>
        <div style={{ ...ARCHIVO, fontStretch: "85%", width: 920, height: 190, boxSizing: "border-box", borderRadius: 100, background: "white", color: TINTA, fontSize: 116, display: "flex", alignItems: "center", justifyContent: "center", opacity: m, transform: `scale(${0.8 + m * 0.2})`, boxShadow: "0 30px 70px rgba(0,0,0,0.4)" }}>
          {texto.slice(0, n)}<span style={{ color: COR.esmeralda, opacity: n < texto.length || Math.floor(f / 12) % 2 ? 1 : 0 }}>|</span>
        </div>
        <div style={{ height: 10 }} />
        {linha(2.9, "No iPhone", "Safari", AZUL.cor)}
        {linha(4.6, "No Android", "Chrome", MATA.cor)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/** O navegador de dentro do Instagram não instala: é preciso abrir no navegador do celular. */
function PeloInstagram() {
  const f = useCurrentFrame();
  const menu = entre(f, s(2.0) + 3, 7);
  return (
    <AbsoluteFill>
      <Pano clube={{ cor: "#7a1f5c", escuro: "#3d0b38", listras: ["#f2803a", "#ffffff"] }} dx={400} />
      <Palco tipo="iphone" camera={[[0, 196, 392, 1.2], [1.4, 215, 215, 2.2]]}>
        <div style={{ position: "absolute", inset: "0 0 auto 0", height: 112, background: "#17191c" }} />
        <div style={{ position: "absolute", top: 66, left: 16, right: 16, color: "white", display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: 700, fontSize: 17 }}><T n="fecha" lado={26} /><span>proffut.com.br</span><Pontos cor="white" /></div>
        <Pagina nome="safari" topo={112} altura={740} />
        <div style={{ position: "absolute", right: 12, top: 106, width: 262, borderRadius: 22, overflow: "hidden", padding: "6px 0", background: "#f7f8f8", boxShadow: "0 12px 40px rgba(0,0,0,0.5)", opacity: menu, transform: `scale(${0.5 + menu * 0.5})`, transformOrigin: "95% 0" }}>
          <Item icone="copiar" texto="Copiar link" /><Item icone="atalho" texto="Abrir no navegador" aceso={f >= s(3.6)} /><Item icone="ajuste" texto="Configurações" />
        </div>
        <Toque x={365} y={79} em={2.0} /><Toque x={352} y={183} em={3.7} />
      </Palco>
      <Cabeca aparelho="Abriu pelo Instagram?" passos={[{ em: 0, texto: <>Abra no navegador<br />do celular</> }]} />
    </AbsoluteFill>
  );
}

/** O toque no ícone e o jogo crescendo até a tela toda. */
function Abrir() {
  const f = useCurrentFrame();
  const abre = entre(f, s(1.2) + 4, 12);
  const painel = entre(f, s(3.2), 10);
  return (
    <AbsoluteFill>
      <Pano clube={VERDE} dx={400} />
      <Palco tipo="iphone" camera={[[0, CASA.x - 20, CASA.y, 1.75], [1.9, 196, 392, 1.2]]}>
        <TelaInicial tipo="iphone" icone={-3} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 393, height: 852, overflow: "hidden", borderRadius: 60 * (1 - abre), opacity: Math.min(1, abre * 3), transformOrigin: `${CASA.x}px ${CASA.y}px`, transform: `scale(${0.16 + abre * 0.84})` }}>
          <Pagina nome="app" topo={0} altura={852} />
          <Img src={staticFile("visual/clube-santa-cruz.png")} style={{ position: "absolute", inset: 0, width: 394, opacity: painel }} />
        </div>
        <Toque x={CASA.x} y={CASA.y} em={1.2} />
      </Palco>
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <Titulo tamanho={160}>Abra pelo ícone</Titulo>
        <div style={{ display: "flex", gap: 22 }}><Etiqueta desde={s(2.6)} tamanho={54}>Tela cheia</Etiqueta><Etiqueta desde={s(4.2)} tamanho={54} fundo="white">Joga sem internet</Etiqueta></div>
      </div>
    </AbsoluteFill>
  );
}

function Dica() {
  const passo = (n: number, texto: string, m: number, fundo: string, cor: string) => (
    <div style={{ width: 920, height: 230, boxSizing: "border-box", borderRadius: 64, background: fundo, color: cor, display: "flex", alignItems: "center", gap: 44, padding: "0 56px", opacity: m, transform: `translateY(${(1 - m) * 160}px)`, boxShadow: "0 30px 70px rgba(0,0,0,0.4)" }}>
      <span style={{ ...ARCHIVO, fontSize: 170 }}>{n}</span><span style={{ ...ARCHIVO, fontWeight: 750, fontSize: 92, lineHeight: 1 }}>{texto}</span>
    </div>
  );
  return (
    <AbsoluteFill>
      <Pano clube={VERDE} dx={420} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 270, gap: 50 }}>
        <Etiqueta desde={2} tamanho={64}>Dica</Etiqueta>
        <Titulo desde={5} tamanho={158}>Instale antes de<br />começar o jogo</Titulo>
        <div style={{ height: 10 }} />
        {passo(1, "Instale o Proffut", useMola(s(1.2), 120), COR.dourado, TINTA)}
        {passo(2, "Crie o seu jogo nele", useMola(s(2.6), 120), "white", TINTA)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

function Final() {
  const f = useCurrentFrame();
  const m = useMola(0, 110);
  return (
    <AbsoluteFill>
      <Pano clube={VERDE} dx={400} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 290, gap: 60 }}>
        <div style={{ transform: `translateY(${Math.sin(f / 22) * 12}px) scale(${m})`, filter: "drop-shadow(0 40px 70px rgba(0,0,0,0.5))" }}><Icone lado={330} /></div>
        <Titulo desde={6} tamanho={150}>Salve e mande<br />para um amigo</Titulo>
        <Etiqueta desde={s(2.6)} tamanho={96}>proffut.com.br</Etiqueta>
        <Etiqueta desde={s(3.3)} tamanho={54} fundo="rgba(255,255,255,0.16)" cor="white">@proffutoficial</Etiqueta>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
