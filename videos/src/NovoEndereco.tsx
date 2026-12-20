// Vídeo "O Proffut mudou de endereço" (dez/2026): o jogo agora fica em proffut.com.br (R179). Mostra os três passos para
// levar o jogo: exportar o save no endereço antigo, importar no novo e pôr o novo na tela de início. Padrão de sempre
// (frases animadas, Troca, Flashes, Sons, objetos flutuando), sem legenda e sem voz (a fala em FALAS, ~2,6 palavras por
// segundo), com a música padrão. Telas de videos/endereco/capturar.mjs.
import type { ReactNode } from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COR, FONTE, SERIFADA, Fundo, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Flutua, Pilula } from "./variantes/VersaoFlutuante";
import { Flashes, Musica, Sons, Troca, s } from "./padrao";

const TINTA = "#10221a";
/** Cortes pelas pausas da voz do usuário (silencedetect, voz cortada 0,5 s no começo). */
const CENAS = [0, 2.5, 7.6, 13.15, 18.7, 24.55, 29.95, 35.4, 39.1];
const VOZ = "voz-endereco.mp3";
const C = CENAS;
export const DURACAO_ENDERECO = s(CENAS[CENAS.length - 1]);

/** A fala, para o usuário gravar (sem os segundos). */
export const FALAS = [
  "O Proffut mudou de endereço.",
  "Agora é proffut ponto com ponto br. Mais fácil de lembrar e de mandar para os amigos.",
  "Já joga no endereço antigo? O seu jogo não muda sozinho, porque ele fica guardado no aparelho.",
  "Passo um: no endereço antigo, abra Configurações e toque em Exportar save.",
  "Passo dois: abra proffut ponto com ponto br e toque em Importar save de arquivo.",
  "Passo três: no Safari, toque em Compartilhar e em Adicionar à Tela de Início.",
  "Pronto. Seu técnico continua de onde parou, com o mesmo clube e os mesmos títulos.",
  "Proffut ponto com ponto br. Te vejo lá.",
];

const tela = (nome: string) => staticFile(`endereco/${nome}.png`);
const NOVO = "proffut.com.br";
const ANTIGO = "vinicius-leon10.github.io/Proffut";

const EFEITOS: [number, string, number][] = [
  [0.1, "drone", 0.5], [0.5, "boom", 0.7], [1.1, "tecla", 0.5],
  ...Array.from({ length: 14 }, (_, i) => [C[1] + 0.5 + i * 0.09, "tique", 0.3] as [number, string, number]), [C[1] + 1.9, "boom", 0.7],
  [C[1] + 3.0, "tecla", 0.5], [C[1] + 4.4, "tecla", 0.5],
  [C[2] + 0.5, "riser", 0.4], [C[2] + 2.6, "tecla", 0.5], [C[2] + 4.2, "tecla", 0.5],
  [C[3] + 0.3, "boom", 0.5], [C[3] + 3.7, "tecla", 0.7],
  [C[4] + 0.3, "boom", 0.5], ...Array.from({ length: 14 }, (_, i) => [C[4] + 0.9 + i * 0.07, "tique", 0.25] as [number, string, number]), [C[4] + 3.8, "tecla", 0.7],
  [C[5] + 0.3, "boom", 0.5], [C[5] + 1.3, "tecla", 0.6], [C[5] + 3.4, "tecla", 0.6], [C[5] + 4.3, "riser", 0.4],
  [C[6] + 0.4, "apito", 0.35], [C[6] + 1.6, "torcida", 0.4], [C[6] + 2.6, "tecla", 0.5], [C[6] + 3.6, "tecla", 0.5],
  [C[7] + 0.3, "boom", 0.7], [C[7] + 2.2, "tecla", 0.6],
];

export function NovoEndereco({ comVoz = false }: { comVoz?: boolean }) {
  useFontes();
  const partes = [Gancho, Endereco, OSave, Passo1, Passo2, Passo3, Pronto, Final];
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

/** Área de cima; os 640 px de baixo ficam livres para a legenda do CapCut. */
export const Palco = ({ children, gap = 50 }: { children: ReactNode; gap?: number }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap, paddingBottom: 640, paddingTop: 140 }}>{children}</AbsoluteFill>
);

export function Titulo({ texto, desde, cor = "white", tamanho = 96 }: { texto: ReactNode; desde: number; cor?: string; tamanho?: number }) {
  const m = useMola(desde, 140);
  return (
    <div style={{ fontFamily: SERIFADA, fontSize: tamanho, lineHeight: 1.05, color: cor, textAlign: "center", opacity: m, transform: `translateY(${(1 - m) * 40}px)`, filter: `blur(${(1 - m) * 8}px)`, textShadow: "0 10px 40px rgba(0,0,0,0.6)", padding: "0 60px" }}>
      {texto}
    </div>
  );
}

const Cadeado = ({ tamanho }: { tamanho: number }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round">
    <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

/** Barra de endereço do navegador que digita o texto letra a letra (a partir de `desde`). */
function BarraDeEndereco({ texto, desde, tamanho = 64, letra = 1.6, riscado = 0, cor = TINTA }: { texto: string; desde: number; tamanho?: number; letra?: number; riscado?: number; cor?: string }) {
  const f = useCurrentFrame();
  const m = useMola(desde - 4, 160);
  const n = Math.max(0, Math.min(texto.length, Math.floor((f - desde) / letra)));
  const cursor = n < texto.length || Math.floor(f / 12) % 2 === 0;
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", gap: tamanho * 0.35, background: "white", color: cor, borderRadius: 999, padding: `${tamanho * 0.35}px ${tamanho * 0.7}px`, fontFamily: FONTE, fontWeight: 800, fontSize: tamanho, boxShadow: "0 14px 0 rgba(16,34,26,0.10), 0 40px 70px rgba(0,0,0,0.35)", opacity: m, transform: `translateY(${(1 - m) * 80}px) scale(${0.8 + m * 0.2})`, whiteSpace: "nowrap" }}>
      <span style={{ color: COR.esmeralda, display: "flex" }}><Cadeado tamanho={tamanho * 0.8} /></span>
      <span>{texto.slice(0, n)}<span style={{ opacity: cursor ? 1 : 0, color: COR.esmeralda }}>|</span></span>
      {riscado > 0 && <div style={{ position: "absolute", left: tamanho * 0.5, top: "52%", height: tamanho * 0.12, width: `calc(${riscado * 100}% - ${tamanho}px)`, background: COR.vermelho, borderRadius: 99 }} />}
    </div>
  );
}

/** Proporção das capturas (iPhone 13, 390 × 664). */
const PROPORCAO = 390 / 664;

/** Uma tela do jogo numa moldura de celular inclinada, com um toque opcional (x e y de 0 a 1 na tela). */
export function Celular({ src, desde, largura = 560, toque, endereco, children }: { src?: string; desde: number; largura?: number; toque?: { x: number; y: number; em: number }; endereco?: string; children?: ReactNode }) {
  const f = useCurrentFrame();
  const m = useMola(desde, 90);
  const dentro = largura - 32;
  const alturaTela = dentro / PROPORCAO;
  const barra = endereco ? 70 : 0;
  const t = toque ? f - toque.em : -1;
  return (
    <div style={{ perspective: 2200 }}>
      <div style={{ width: largura, height: alturaTela + barra + 32, borderRadius: 64, padding: 16, background: "#0b1a12", boxShadow: "0 60px 120px rgba(0,0,0,0.6), 0 0 0 3px rgba(255,255,255,0.12)", opacity: m, transform: `rotateY(${-8 + Math.sin(f / 40) * 4}deg) rotateX(${5 + (1 - m) * 30}deg) translateY(${(1 - m) * 300}px) scale(${0.82 + m * 0.18})` }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 50, overflow: "hidden", background: "#f3f3ec" }}>
          {endereco && (
            <div style={{ height: barra, background: "#f1f1f1", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontWeight: 700, fontSize: 28, color: "#333" }}>
              <span style={{ color: "#666", display: "flex" }}><Cadeado tamanho={24} /></span>{endereco}
            </div>
          )}
          {src && <Img src={src} style={{ width: "100%", display: "block" }} />}
          {children}
          {toque && t >= -12 && t < 26 && (
            <>
              <div style={{ position: "absolute", left: `${toque.x * 100}%`, top: barra + toque.y * alturaTela, width: 70, height: 70, borderRadius: "50%", background: "rgba(255,255,255,0.75)", border: "4px solid rgba(16,34,26,0.5)", transform: `translate(-50%, -50%) scale(${t < 0 ? 1 + (-t / 12) * 0.4 : t < 6 ? 0.8 : 1})`, opacity: t < 0 ? 1 - -t / 12 : Math.max(0, 1 - t / 26) }} />
              {t >= 0 && <div style={{ position: "absolute", left: `${toque.x * 100}%`, top: barra + toque.y * alturaTela, width: 60 + t * 9, height: 60 + t * 9, borderRadius: "50%", border: `6px solid ${COR.dourado}`, opacity: Math.max(0, 1 - t / 22), transform: "translate(-50%, -50%)" }} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** Número grande do passo com o título ao lado. */
function Passo({ n, texto, desde }: { n: number; texto: string; desde: number }) {
  const m = useMola(desde, 160);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28, opacity: m, transform: `translateX(${(1 - m) * -120}px)` }}>
      <div style={{ width: 120, height: 120, borderRadius: 36, background: COR.dourado, color: TINTA, fontWeight: 900, fontSize: 84, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>{n}</div>
      <span style={{ fontFamily: SERIFADA, fontSize: 84, color: "white", textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>{texto}</span>
    </div>
  );
}

// ---- Cenas --------------------------------------------------------------------------------------------------------

/** O endereço antigo é riscado e o novo é digitado. */
function Gancho() {
  const f = useCurrentFrame();
  const risco = interpolate(f, [s(0.3), s(0.7)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sai = interpolate(f, [s(0.9), s(1.2)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Palco gap={70}>
      <Titulo texto="O Proffut mudou de endereço" desde={2} tamanho={104} />
      <div style={{ position: "relative", height: 140, width: 1000, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "absolute", opacity: 1 - sai, transform: `translateY(${sai * 80}px) scale(${1 - sai * 0.2})`, filter: `grayscale(${risco})` }}>
          <BarraDeEndereco texto={ANTIGO} desde={0} letra={0.01} tamanho={44} riscado={risco} cor="#777" />
        </div>
        {sai > 0.3 && (
          <div style={{ position: "absolute" }}>
            <BarraDeEndereco texto={NOVO} desde={s(1.1)} letra={0.6} tamanho={70} />
          </div>
        )}
      </div>
    </Palco>
  );
}

/** O endereço novo bem grande, com o brilho dourado. */
function Endereco() {
  const f = useCurrentFrame();
  const brilho = 0.5 + Math.sin(f / 8) * 0.5;
  const m = useMola(s(1.9), 120);
  return (
    <Palco gap={60}>
      <Flutua amplitude={10}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, filter: `drop-shadow(0 0 ${20 + brilho * 30}px rgba(245,199,44,0.45))` }}>
          <Icone tamanho={130} desde={2} />
        </div>
      </Flutua>
      <BarraDeEndereco texto={NOVO} desde={s(0.5)} letra={1.9} tamanho={84} />
      <div style={{ fontWeight: 900, fontSize: 64, color: COR.dourado, opacity: m, transform: `scale(${0.6 + m * 0.4})` }}>Endereço oficial</div>
      <div style={{ display: "flex", gap: 22 }}>
        <Pilula desde={s(3.0)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={44}>Fácil de lembrar</Pilula>
        <Pilula desde={s(4.4)} fundo={COR.esmeralda} cor="white" tamanho={44}>Mande pros amigos</Pilula>
      </div>
    </Palco>
  );
}

/** O aviso ATENÇÃO no endereço antigo: o save fica no aparelho. */
function OSave() {
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, gap: 36 }}>
      <Titulo texto="Joga no endereço antigo?" desde={2} tamanho={84} />
      <div style={{ display: "flex", gap: 20 }}>
        <Pilula desde={s(2.5)} fundo={COR.dourado} cor={TINTA} tamanho={42}>O save fica no aparelho</Pilula>
      </div>
      <Celular src={tela("antigo")} desde={s(0.4)} largura={540} />
      <div style={{ position: "absolute", top: 520, right: 40 }}>
        <Pilula desde={s(4.1)} fundo={COR.vermelho} cor="white" tamanho={40} estilo={{ transform: "rotate(6deg)" }}>Leve com você</Pilula>
      </div>
    </AbsoluteFill>
  );
}

function Passo1() {
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, gap: 40 }}>
      <Passo n={1} texto="Exportar save" desde={2} />
      <Pilula desde={s(1.0)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={40}>⚙ Configurações → Exportar save</Pilula>
      <Celular src={tela("config")} desde={s(0.3)} largura={540} endereco="vinicius-leon10.github.io" toque={{ x: 0.5, y: 0.6, em: s(3.7) }} />
    </AbsoluteFill>
  );
}

function Passo2() {
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, gap: 40 }}>
      <Passo n={2} texto="Importar no novo" desde={2} />
      <Pilula desde={s(1.0)} fundo={COR.dourado} cor={TINTA} tamanho={44}>{NOVO}</Pilula>
      <Celular src={tela("abertura-nova")} desde={s(0.3)} largura={540} endereco={NOVO} toque={{ x: 0.37, y: 0.66, em: s(3.8) }} />
    </AbsoluteFill>
  );
}

/** Ícones de Compartilhar e da tela de início, desenhados. */
const Compartilhar = ({ tamanho = 40 }: { tamanho?: number }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="#0a84ff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v12" /><path d="M8 7l4-4 4 4" /><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
  </svg>
);
const MaisQuadrado = () => (
  <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth={2} strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M12 8v8M8 12h8" /></svg>
);

/** Safari: a folha de compartilhar sobe, "Adicionar à Tela de Início" acende e o ícone cai na tela de início. */
function Passo3() {
  const f = useCurrentFrame();
  const folha = useMola(s(1.4), 150);
  const acende = f >= s(3.4);
  const casa = useMola(s(4.3), 140);
  const linhas = ["Copiar", "Adicionar aos Favoritos", "Adicionar à Tela de Início", "Buscar na Página"];
  const toqueShare = f - s(1.2);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, gap: 40 }}>
      <Passo n={3} texto="Tela de início" desde={2} />
      <div style={{ position: "relative" }}>
        <Celular src={tela("abertura-nova")} desde={s(0.3)} largura={540} endereco={NOVO}>
          <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${folha * 0.35})` }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 86, background: "#f7f7f7", display: "flex", alignItems: "center", justifyContent: "space-around", borderTop: "1px solid #ddd" }}>
            <span style={{ fontSize: 34, color: "#0a84ff" }}>‹</span><span style={{ fontSize: 34, color: "#ccc" }}>›</span>
            <span style={{ transform: `scale(${toqueShare >= 0 && toqueShare < 8 ? 1.4 : 1})` }}><Compartilhar /></span>
            <span style={{ fontSize: 30, color: "#0a84ff" }}>▢</span>
          </div>
          <div style={{ position: "absolute", left: 10, right: 10, bottom: 10, background: "#f2f2f7", borderRadius: 30, padding: "18px 0", transform: `translateY(${(1 - folha) * 110}%)`, boxShadow: "0 -10px 40px rgba(0,0,0,0.3)" }}>
            <div style={{ width: 60, height: 6, borderRadius: 3, background: "#bbb", margin: "0 auto 14px" }} />
            {linhas.map((l) => {
              const essa = l === "Adicionar à Tela de Início";
              return (
                <div key={l} style={{ margin: "0 18px 10px", padding: "18px 22px", borderRadius: 18, background: essa && acende ? COR.dourado : "white", display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: essa ? 800 : 600, fontSize: 28, color: "#222", transform: essa && acende ? `scale(${f - s(3.4) < 6 ? 1.06 : 1.02})` : undefined }}>
                  {l}{essa && <MaisQuadrado />}
                </div>
              );
            })}
          </div>
        </Celular>
        <div style={{ position: "absolute", right: -90, top: 120, opacity: casa, transform: `translateY(${(1 - casa) * -200}px) scale(${0.5 + casa * 0.5}) rotate(${(1 - casa) * 20}deg)` }}>
          <Flutua amplitude={8}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <Icone tamanho={170} desde={s(4.3)} />
              <span style={{ fontWeight: 800, fontSize: 36, color: "white", textShadow: "0 4px 14px rgba(0,0,0,0.6)" }}>Proffut</span>
            </div>
          </Flutua>
        </div>
      </div>
    </AbsoluteFill>
  );
}

/** O painel do clube de volta, igualzinho. */
function Pronto() {
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140, gap: 34 }}>
      <Titulo texto="Pronto! Seu jogo continua" desde={2} tamanho={84} />
      <div style={{ display: "flex", gap: 18 }}>
        <Pilula desde={s(2.4)} fundo={COR.esmeralda} cor="white" tamanho={40}>✓ Mesmo clube</Pilula>
        <Pilula desde={s(3.4)} fundo={COR.dourado} cor={TINTA} tamanho={40}>✓ Mesmos títulos</Pilula>
      </div>
      <Celular src={tela("painel")} desde={s(0.4)} largura={540} endereco={NOVO} />
    </AbsoluteFill>
  );
}

function Final() {
  const f = useCurrentFrame();
  const brilho = 0.5 + Math.sin(f / 6) * 0.5;
  return (
    <Palco gap={50}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, filter: `drop-shadow(0 0 ${20 + brilho * 30}px rgba(245,199,44,0.4))` }}>
        <Icone tamanho={120} desde={2} />
        <span style={{ fontFamily: SERIFADA, fontSize: 120, color: "white" }}>Proffut</span>
      </div>
      <BarraDeEndereco texto={NOVO} desde={s(0.4)} letra={0.9} tamanho={76} />
      <Pilula desde={s(2.0)} fundo={COR.dourado} cor={TINTA} tamanho={52}>Link na bio · @proffutoficial</Pilula>
    </Palco>
  );
}
