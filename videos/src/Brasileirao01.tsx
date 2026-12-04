// Série "Profut: quem é campeão e quem cai", episódio 1: "Quem cai?". Os números saem da simulação do Brasileirão da Série A
// feita no motor do jogo (videos/brasileirao/simular.ts, semente 4; dados em videos/brasileirao/dados/brasileirao.json).
// Padrão dos vídeos (padrao.tsx), sem legenda e sem voz: o usuário grava a fala (FALAS) e põe no CapCut.
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import type { ReactNode } from "react";
import dados from "../brasileirao/dados/brasileirao.json";
import { COR, FONTE, Fundo, Palavras, SERIFADA, Selo, titulo, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Flashes, Sons, Troca, s } from "./padrao";

type Linha = { id: string; nome: string; pos: number; j: number; v: number; e: number; d: number; sg: number; pts: number };
const FINAL = dados.final as Linha[];
const [primeiro, , , ultimo] = dados.rebaixados as (Linha & { caiuNaRodada: number })[];
const REMO = FINAL[15];

const CENAS = [0, 4, 6.5, 10.8, 16.5, 24, 29.5];
export const DURACAO_BR01 = s(CENAS[CENAS.length - 1]);

/** Texto da fala de cada cena (a mesma de voz-brasileirao01.txt). */
export const FALAS = [
  "Eu simulei o Brasileirão inteiro no Profut.",
  "Trinta e oito rodadas.",
  "E quatro times caíram.",
  "O primeiro rebaixado foi... o Vitória.",
  "E o último a cair, na última rodada, foi... o Mirassol.",
  "Seu time escapou? Comenta que eu respondo.",
];

const EFEITOS: [number, string, number][] = [
  [0.15, "riser", 0.35], [2.6, "boom", 0.6], [3.0, "apito", 0.3],
  ...[0, 1, 2, 3, 4, 5].map((i) => [4 + 0.3 + i * 0.35, "tique", 0.35] as [number, string, number]),
  [6.5 + 1.0, "boom", 0.5], [6.5 + 2.6, "drone", 0.35],
  [10.8 + 0.4, "coracao", 0.5], [10.8 + 2.5, "boom", 0.8], [10.8 + 2.6, "vaia", 0.28],
  [16.5 + 0.4, "coracao", 0.5], [16.5 + 3.8, "boom", 0.8], [16.5 + 3.9, "vaia", 0.28], [16.5 + 3.2, "apito", 0.3],
  [24 + 0.5, "boom", 0.5], [24 + 3.2, "tecla", 0.6],
];

export function Brasileirao01() {
  useFontes();
  const partes = [Abertura, Rodadas, Tabela, Primeiro, Ultimo, Final];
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
      <Sons cenas={CENAS} efeitos={EFEITOS} />
    </AbsoluteFill>
  );
}

// A parte de baixo da tela fica livre para a legenda automática do CapCut.
const Palco = ({ children, gap = 50 }: { children: ReactNode; gap?: number }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap, paddingBottom: 300 }}>{children}</AbsoluteFill>
);
const escudo = (id: string) => staticFile(`escudos/${id}.png`);

// "Eu simulei o Brasileirão inteiro no Profut."
function Abertura() {
  return (
    <Palco gap={56}>
      <Icone tamanho={240} desde={2} />
      <div style={{ ...titulo, fontSize: 96 }}>
        <Palavras texto="Simulei o Brasileirão" desde={s(0.2)} />
        <Palavras texto="inteiro" desde={s(1.0)} cor={COR.dourado} estilo={{ marginTop: 6 }} />
      </div>
      <Selo desde={s(1.8)} estilo={{ fontSize: 66 }}>Quem cai?</Selo>
    </Palco>
  );
}

// "Trinta e oito rodadas."
function Rodadas() {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [s(0.2), s(1.9)], [0, 38], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 }));
  return (
    <Palco gap={20}>
      <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 420, color: COR.dourado, letterSpacing: -14, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{n}</div>
      <div style={{ ...titulo, fontSize: 92 }}><Palavras texto="rodadas" desde={s(0.2)} /></div>
      <Palavras texto="380 jogos na Série A" desde={s(1.5)} cor={COR.fraco} estilo={{ ...titulo, fontSize: 52, fontWeight: 600 }} />
    </Palco>
  );
}

// "E quatro times caíram." A tabela final inteira e o zoom nos quatro últimos.
function Tabela() {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [s(1.5), s(2.6)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t * (3 - 2 * t) });
  const entra = (i: number) => interpolate(f, [i * 1.2, i * 1.2 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Palco gap={34}>
      <div style={{ ...titulo, fontSize: 84 }}><Palavras texto="Quatro times caíram" desde={s(0.1)} /></div>
      <div style={{ width: 960, display: "flex", flexDirection: "column", alignItems: "stretch", gap: 4 }}>
        {FINAL.map((l, i) => {
          const cai = i >= 16;
          const altura = cai ? 64 + zoom * 66 : (1 - zoom) * 62;
          const grande = cai ? 1 + zoom * 0.5 : 1;
          return (
            <div key={l.id} style={{ height: altura, overflow: "hidden", opacity: cai ? entra(i) : entra(i) * (1 - zoom), transform: `translateX(${(1 - entra(i)) * 60}px)` }}>
              <Linha l={l} cai={cai} k={grande} altura={altura} />
            </div>
          );
        })}
      </div>
    </Palco>
  );
}

function Linha({ l, cai, k, altura }: { l: Linha; cai: boolean; k: number; altura: number }) {
  return (
    <div style={{ height: altura, display: "flex", alignItems: "center", gap: 22 * k, padding: `0 ${26 * k}px`, borderRadius: 20, background: cai ? "rgba(229,72,77,0.22)" : COR.cartao, border: `2px solid ${cai ? COR.vermelho : "rgba(255,255,255,0.08)"}` }}>
      <span style={{ width: 70 * k, fontFamily: FONTE, fontWeight: 900, fontSize: 38 * k, color: cai ? COR.vermelho : COR.fraco, fontVariantNumeric: "tabular-nums" }}>{l.pos}º</span>
      <Img src={escudo(l.id)} style={{ width: 46 * k, height: 46 * k, objectFit: "contain" }} />
      <span style={{ flex: 1, fontFamily: FONTE, fontWeight: 800, fontSize: 38 * k, color: "white", whiteSpace: "nowrap" }}>{l.nome}</span>
      <span style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 40 * k, color: cai ? "white" : COR.dourado, fontVariantNumeric: "tabular-nums" }}>{l.pts}</span>
    </div>
  );
}

/** Cena de revelação de um time: o escudo cai, o selo e os números do time. */
function Revelacao({ l, selo, fundoSelo, linhas, pergunta, revela }: { l: Linha; selo: string; fundoSelo: string; linhas: [string, string][]; pergunta: string; revela: number }) {
  const f = useCurrentFrame();
  const m = useMola(s(revela), 110);
  const brilho = interpolate(f, [s(revela), s(revela) + 6, s(revela) + 20], [0, 0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Palco gap={40}>
      <div style={{ ...titulo, fontSize: 70, minHeight: 90 }}><Palavras texto={pergunta} desde={s(0.1)} /></div>
      <div style={{ position: "relative", width: 460, height: 460, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", inset: -40, borderRadius: "50%", background: COR.vermelho, opacity: brilho, filter: "blur(60px)" }} />
        <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 280, color: COR.fraco, opacity: 1 - m }}>?</div>
        <Img src={escudo(l.id)} style={{ position: "absolute", width: 440, height: 440, objectFit: "contain", opacity: m, transform: `scale(${0.4 + m * 0.6}) translateY(${(1 - m) * -300}px)`, filter: `saturate(${1 - brilho})` }} />
      </div>
      <div style={{ opacity: m, transform: `scale(${0.8 + m * 0.2})`, textAlign: "center" }}>
        <div style={{ fontFamily: SERIFADA, fontSize: 118, color: "white", lineHeight: 1 }}>{l.nome}</div>
        <Selo desde={s(revela + 0.5)} fundo={fundoSelo} cor="white" estilo={{ fontSize: 56, marginTop: 24 }}>{selo}</Selo>
      </div>
      <div style={{ display: "flex", gap: 22, opacity: m }}>
        {linhas.map(([n, t], i) => (
          <div key={t} style={{ width: 290, borderRadius: 28, background: COR.cartao, border: "2px solid rgba(255,255,255,0.1)", padding: "22px 10px", textAlign: "center", transform: `translateY(${(1 - interpolate(f, [s(revela + 0.8 + i * 0.25), s(revela + 1.1 + i * 0.25)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })) * 40}px)` }}>
            <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 84, color: COR.dourado, lineHeight: 1 }}>{n}</div>
            <div style={{ fontFamily: FONTE, fontWeight: 600, fontSize: 32, color: COR.fraco, marginTop: 8 }}>{t}</div>
          </div>
        ))}
      </div>
    </Palco>
  );
}

// "O primeiro rebaixado foi... o Vitória."
function Primeiro() {
  return (
    <Revelacao l={primeiro} revela={2.5} pergunta="O primeiro rebaixado foi…" selo="1º rebaixado" fundoSelo={COR.vermelho}
      linhas={[[String(primeiro.pts), "pontos"], [String(primeiro.v), primeiro.v === 1 ? "vitória" : "vitórias"], [`${primeiro.caiuNaRodada}ª`, "rodada"]]} />
  );
}

// "E o último a cair, na última rodada, foi... o Mirassol."
function Ultimo() {
  const f = useCurrentFrame();
  const duelo = interpolate(f, [s(4.6), s(5.1)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Revelacao l={ultimo} revela={3.8} pergunta="E o último, na última rodada…" selo="Caiu na rodada 38" fundoSelo={COR.vermelho}
        linhas={[[String(ultimo.pts), "pontos"], [`${ultimo.sg}`, "saldo de gols"], ["38ª", "rodada"]]} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 340, pointerEvents: "none" }}>
        <div style={{ opacity: duelo, transform: `translateY(${(1 - duelo) * 50}px)`, width: 900, borderRadius: 30, background: "rgba(0,0,0,0.5)", border: "2px solid rgba(255,255,255,0.14)", padding: "18px 30px", display: "flex", alignItems: "center", gap: 20 }}>
          <Img src={escudo(REMO.id)} style={{ width: 62, height: 62, objectFit: "contain" }} />
          <span style={{ flex: 1, fontFamily: FONTE, fontWeight: 800, fontSize: 40, color: "white" }}>{REMO.nome} <span style={{ color: COR.esmeralda }}>16º</span> · {REMO.pts} pts · saldo {REMO.sg}</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// "Seu time escapou? Comenta que eu respondo."
function Final() {
  const f = useCurrentFrame();
  const balao = useMola(s(0.3), 120);
  const proximo = useMola(s(1.6));
  const toque = f - s(3.2);
  const aperta = toque >= 0 && toque < 8 ? 0.92 : 1;
  return (
    <Palco gap={44}>
      <div style={{ ...titulo, fontSize: 96 }}>
        <Palavras texto="Seu time escapou?" desde={s(0.1)} />
      </div>
      <div style={{ fontSize: 210, transform: `scale(${balao}) rotate(${(1 - balao) * -10}deg)` }}>💬</div>
      <div style={{ opacity: proximo, transform: `translateY(${(1 - proximo) * 50}px)`, textAlign: "center" }}>
        <div style={{ fontFamily: FONTE, fontWeight: 600, fontSize: 44, color: COR.fraco }}>Próximo episódio</div>
        <div style={{ ...titulo, fontSize: 70, marginTop: 8 }}>🏆 A briga pelo título</div>
      </div>
      <div style={{ background: COR.dourado, color: "#10221a", fontFamily: FONTE, fontWeight: 800, fontSize: 54, borderRadius: 999, padding: "28px 64px", transform: `scale(${aperta})`, boxShadow: "0 20px 60px rgba(245,199,44,0.35)", position: "relative" }}>
        Comenta o seu time
        {toque >= 0 && toque < 20 && (
          <span style={{ position: "absolute", left: "50%", top: "50%", width: 40 + toque * 14, height: 40 + toque * 14, borderRadius: "50%", border: "6px solid white", opacity: 1 - toque / 20, transform: "translate(-50%, -50%)" }} />
        )}
      </div>
    </Palco>
  );
}
