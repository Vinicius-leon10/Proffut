// Série "Profut: quem é campeão e quem cai", episódio 1: "Quem cai?" (versão longa, ~1 min). Os números saem da simulação do
// Brasileirão da Série A feita no motor do jogo (videos/brasileirao/simular.ts, semente 23; dados em
// videos/brasileirao/dados/brasileirao.json): o começo (quem liderava), as goleadas, o meio, a reta final e quem caiu.
// Padrão dos vídeos (padrao.tsx), sem legenda e sem voz (o usuário grava a fala FALAS e põe no CapCut), com os sons bem baixos.
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import type { ReactNode } from "react";
import dados from "../brasileirao/dados/brasileirao.json";
import { COR, FONTE, Fundo, Palavras, SERIFADA, Selo, titulo, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Flashes, Sons, Troca, s } from "./padrao";

export type Final = { id: string; nome: string; pos: number; j: number; v: number; e: number; d: number; sg: number; pts: number };
export type Jogo = { rodada: number; mandante: string; visitante: string; gm: number; gv: number; gols?: { min: string; lado: number; nome: string }[] };
export const FINAL = dados.final as unknown as Final[];
const JOGOS = dados.jogos as unknown as Jogo[];
export const RODADAS = dados.rodadas as unknown as { rodada: number; data: string; pos: Record<string, [number, number]> }[];
const REBAIXADOS = dados.rebaixados as unknown as (Final & { caiuNaRodada: number })[];
export const NOME = Object.fromEntries(FINAL.map((l) => [l.id, l.nome])) as Record<string, string>;
export const jogo = (rodada: number, mandante: string, visitante: string) => JOGOS.find((j) => j.rodada === rodada && j.mandante === mandante && j.visitante === visitante)!;

// Duração de cada cena (segundos): os cortes seguem a voz gravada pelo usuário (public/voz-brasileirao01.mp3, que começa a falar
// em 6,6 s; o vídeo corta os primeiros 6,1 s para a voz entrar em 0,5 s).
const DURACOES = [6.4, 15.46, 11.11, 11.54, 7.89, 10.45, 3.6];
const VOZ_DESDE = 6.1;
export const CENAS = DURACOES.reduce<number[]>((a, d) => [...a, a[a.length - 1] + d], [0]);
export const DURACAO_BR01 = s(CENAS[CENAS.length - 1]);

/** Texto da fala de cada cena (o mesmo de voz-brasileirao01.txt). */
export const FALAS = [
  "Eu simulei o Brasileirão inteiro no Profut: trinta e oito rodadas, trezentos e oitenta jogos.",
  "Na terceira rodada, o Athletico-PR liderava. O Vitória era o terceiro, e o Flamengo, o décimo oitavo. Na oitava, o Athletico-PR abriu quatro pontos de vantagem. Mas na décima, quem assumiu a ponta foi o Fluminense.",
  "Aí vieram as goleadas. O Mirassol tomou cinco do Palmeiras. O Flamengo fez seis no Bahia e cinco no Vitória. E na rodada dezenove, o Fluminense fez seis no Mirassol.",
  "No meio do campeonato, o Flamengo foi para a ponta na rodada dezoito, e o Atlético-MG passou na vinte e duas. Lá embaixo, o Vitória ficou preso no décimo sétimo lugar por mais de vinte rodadas.",
  "Na reta final, o Flamengo, que era o décimo oitavo, chegou brigando pelo título. Lá embaixo, a queda já tinha começado.",
  "E quem caiu? O Mirassol, na rodada trinta e três. O Remo, na trinta e seis, com duas vitórias e catorze empates. E na trinta e sete, o Coritiba e o Vitória, que já foi terceiro.",
  "Seu time escapou? Comenta que eu respondo.",
];

// Efeitos sonoros bem baixos (o volume final é o da escala em Sons): só marcam as trocas e as revelações.
const EFEITOS: [number, string, number][] = [
  [0.1, "riser", 0.3], [3.2, "boom", 0.4],
  [CENAS[2] + 1.8, "tecla", 0.4], [CENAS[2] + 4.3, "tecla", 0.4], [CENAS[2] + 6.0, "tecla", 0.4], [CENAS[2] + 7.5, "tecla", 0.4],
  [CENAS[5] + 1.1, "boom", 0.4], [CENAS[5] + 3.3, "boom", 0.4], [CENAS[5] + 8.8, "boom", 0.5], [CENAS[5] + 9.1, "vaia", 0.2],
  [CENAS[6] + 0.3, "boom", 0.4],
];

export function Brasileirao01() {
  useFontes();
  const partes = [Abertura, Inicio, Goleadas, Meio, RetaFinal, Rebaixados, Final];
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
      <Audio src={staticFile("voz-brasileirao01.mp3")} startFrom={s(VOZ_DESDE)} />
      <Flashes cenas={CENAS} />
      <Sons cenas={CENAS} efeitos={EFEITOS} escala={0.3} />
    </AbsoluteFill>
  );
}

// A parte de baixo da tela fica livre para a legenda automática do CapCut.
export const Palco = ({ children, gap = 50 }: { children: ReactNode; gap?: number }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap, paddingBottom: 300 }}>{children}</AbsoluteFill>
);
export const escudo = (id: string) => staticFile(`escudos/${id}.png`);
const suave = (t: number) => t * t * (3 - 2 * t);

// "Eu simulei o Brasileirão inteiro no Profut: trinta e oito rodadas, trezentos e oitenta jogos."
function Abertura() {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [s(4.7), s(5.9)], [0, 380], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 }));
  return (
    <Palco gap={44}>
      <Icone tamanho={220} desde={2} />
      <div style={{ ...titulo, fontSize: 92 }}>
        <Palavras texto="Simulei o Brasileirão" desde={s(0.2)} />
        <Palavras texto="inteiro" desde={s(1.0)} cor={COR.dourado} estilo={{ marginTop: 6 }} />
      </div>
      <Selo desde={s(3.2)} fundo={COR.esmeralda} cor="white" estilo={{ fontSize: 60 }}>38 rodadas</Selo>
      <div style={{ display: "flex", gap: 30, alignItems: "baseline", opacity: f > s(4.6) ? 1 : 0 }}>
        <span style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 180, color: COR.dourado, fontVariantNumeric: "tabular-nums", letterSpacing: -6 }}>{n}</span>
        <span style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 60, color: "white" }}>jogos</span>
      </div>
    </Palco>
  );
}

// ---- A corrida da tabela: os 20 clubes deslizam de posição a cada rodada. ----
const POS: Record<string, number[]> = {};
const PTS: Record<string, number[]> = {};
for (const l of FINAL) {
  POS[l.id] = RODADAS.map((r) => r.pos[l.id][0]);
  PTS[l.id] = RODADAS.map((r) => r.pos[l.id][1]);
}
const ALTURA_LINHA = 62;
const DESTAQUE: Record<string, string> = { flamengo: COR.dourado, vitoria: COR.vermelho };

/** [segundo da cena, rodada]: a rodada anda entre os pontos e fica parada nos que repetem a rodada. */
type Roteiro = [number, number][];
function rodadaNoTempo(roteiro: Roteiro, seg: number): number {
  return interpolate(seg, roteiro.map((p) => p[0]), roteiro.map((p) => p[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave });
}

function Corrida({ rotulo, roteiro, legendas }: { rotulo: string; roteiro: Roteiro; legendas: [number, string][] }) {   // [segundo da cena, texto]
  const f = useCurrentFrame();
  const r = rodadaNoTempo(roteiro, f / 30);
  const lo = Math.min(38, Math.max(1, Math.floor(r)));
  const hi = Math.min(38, lo + 1);
  const frac = r - lo;
  const e = suave(Math.min(1, Math.max(0, frac)));
  const legenda = [...legendas].reverse().find(([desde]) => f / 30 >= desde)?.[1];
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 70, width: 960, textAlign: "center" }}>
        <div style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 40, color: COR.fraco, letterSpacing: 3, textTransform: "uppercase" }}>{rotulo}</div>
        <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 150, color: COR.dourado, lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>
          {lo}<span style={{ fontSize: 56, color: COR.fraco }}>ª rodada</span>
        </div>
        <div style={{ height: 70, display: "flex", justifyContent: "center", alignItems: "center" }}>
          {legenda && <span key={legenda} style={{ display: "inline-block", background: "rgba(255,255,255,0.1)", border: "2px solid rgba(255,255,255,0.18)", borderRadius: 999, padding: "8px 28px", fontFamily: FONTE, fontWeight: 800, fontSize: 38, color: "white" }}>{legenda}</span>}
        </div>
      </div>
      <div style={{ position: "absolute", top: 380, width: 960, height: 20 * ALTURA_LINHA }}>
        {FINAL.map((l) => {
          const y = POS[l.id][lo - 1] * (1 - e) + POS[l.id][hi - 1] * e;
          const pts = Math.round(PTS[l.id][lo - 1] + (PTS[l.id][hi - 1] - PTS[l.id][lo - 1]) * e);
          const queda = y > 16.5;
          const cor = DESTAQUE[l.id];
          return (
            <div key={l.id} style={{ position: "absolute", left: 0, right: 0, top: (y - 1) * ALTURA_LINHA, height: ALTURA_LINHA - 6, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", borderRadius: 16, background: queda ? "rgba(229,72,77,0.2)" : cor ? "rgba(255,255,255,0.12)" : COR.cartao, border: `2px solid ${cor ?? (queda ? COR.vermelho : "rgba(255,255,255,0.07)")}` }}>
              <span style={{ width: 64, fontFamily: FONTE, fontWeight: 900, fontSize: 34, color: queda ? COR.vermelho : COR.fraco, fontVariantNumeric: "tabular-nums" }}>{Math.round(y)}º</span>
              <Img src={escudo(l.id)} style={{ width: 42, height: 42, objectFit: "contain" }} />
              <span style={{ flex: 1, fontFamily: FONTE, fontWeight: 800, fontSize: 34, color: cor ?? "white", whiteSpace: "nowrap" }}>{l.nome}</span>
              <span style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 36, color: COR.dourado, fontVariantNumeric: "tabular-nums" }}>{pts}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

// "Na terceira rodada, o Athletico-PR liderava. O Vitória era o terceiro, e o Flamengo, o décimo oitavo. Na oitava, ... Mas na décima, ... Fluminense."
function Inicio() {
  return (
    <Corrida rotulo="Começo do campeonato"
      roteiro={[[0, 1], [0.4, 1], [1.4, 3], [7.2, 3], [8.2, 8], [11.5, 8], [12.3, 10], [15.46, 10]]}
      legendas={[[1.5, "Athletico-PR lidera"], [3.65, "Vitória 3º · Flamengo 18º"], [7.5, "Athletico-PR: 4 pontos à frente"], [11.8, "Fluminense assume a ponta"]]} />
  );
}

// "Aí vieram as goleadas..."
function Goleadas() {
  const itens: { j: Jogo; de: number }[] = [
    { j: jogo(6, "mirassol", "palmeiras"), de: 1.8 }, { j: jogo(7, "flamengo", "bahia"), de: 4.3 },
    { j: jogo(8, "flamengo", "vitoria"), de: 6.0 }, { j: jogo(19, "fluminense", "mirassol"), de: 7.5 },
  ];
  return (
    <Palco gap={30}>
      <div style={{ ...titulo, fontSize: 84 }}><Palavras texto="E vieram as goleadas" desde={s(0.1)} /></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 960 }}>
        {itens.map(({ j, de }) => <CartaoDoJogo key={`${j.rodada}${j.mandante}`} j={j} de={de} />)}
      </div>
    </Palco>
  );
}

export function CartaoDoJogo({ j, de }: { j: Jogo; de: number }) {
  const m = useMola(s(de), 130);
  const ladoMandante = (cor: boolean) => ({ fontFamily: FONTE, fontWeight: 800, fontSize: 38, color: cor ? "white" : COR.fraco });
  return (
    <div style={{ opacity: m, transform: `translateX(${(1 - m) * 120}px) scale(${0.92 + m * 0.08})`, borderRadius: 30, background: COR.cartao, border: "2px solid rgba(255,255,255,0.12)", padding: "22px 28px" }}>
      <div style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 32, color: COR.dourado, textAlign: "center", marginBottom: 10 }}>{j.rodada}ª rodada</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Img src={escudo(j.mandante)} style={{ width: 84, height: 84, objectFit: "contain" }} />
          <span style={ladoMandante(j.gm > j.gv)}>{NOME[j.mandante]}</span>
        </div>
        <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 96, color: "white", fontVariantNumeric: "tabular-nums", letterSpacing: -2 }}>
          <span style={{ color: j.gm > j.gv ? COR.dourado : "white" }}>{j.gm}</span><span style={{ color: COR.fraco, fontSize: 56 }}> x </span><span style={{ color: j.gv > j.gm ? COR.dourado : "white" }}>{j.gv}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, justifyContent: "flex-end", flexDirection: "row-reverse" }}>
          <Img src={escudo(j.visitante)} style={{ width: 84, height: 84, objectFit: "contain" }} />
          <span style={{ ...ladoMandante(j.gv > j.gm), textAlign: "right" }}>{NOME[j.visitante]}</span>
        </div>
      </div>
    </div>
  );
}

// "No meio do campeonato, o Flamengo foi para a ponta na rodada dezoito, e o Atlético-MG passou na vinte e duas. ..."
function Meio() {
  return (
    <Corrida rotulo="Meio do campeonato"
      roteiro={[[0, 10], [0.4, 10], [3.5, 18], [4.2, 18], [5.9, 22], [6.8, 22], [11.5, 28]]}
      legendas={[[3.3, "Flamengo na ponta (18ª rodada)"], [5.8, "Atlético-MG assume a ponta (22ª)"], [7.2, "Vitória: 17º desde a 11ª rodada"]]} />
  );
}

// "Na reta final, o Flamengo, que era o décimo oitavo, chegou brigando pelo título. Lá embaixo, a queda já tinha começado."
function RetaFinal() {
  return (
    <Corrida rotulo="Reta final"
      roteiro={[[0, 28], [0.4, 28], [4.6, 34], [7.89, 36]]}
      legendas={[[1.2, "Flamengo: do 18º para o 2º"], [5.2, "Mirassol já caiu"]]} />
  );
}

// "E quem caiu? O Mirassol... O Remo... E o Coritiba e o Vitória, que já foi terceiro."
function Rebaixados() {
  const linhas: { l: Final & { caiuNaRodada: number }; de: number; nota: string }[] = [
    { l: REBAIXADOS[0], de: 1.2, nota: `${REBAIXADOS[0].v} vitórias em 38 jogos` },
    { l: REBAIXADOS[1], de: 3.3, nota: `${REBAIXADOS[1].v} vitórias e ${REBAIXADOS[1].e} empates` },
    { l: REBAIXADOS[2], de: 7.9, nota: `${REBAIXADOS[2].d} derrotas, saldo ${REBAIXADOS[2].sg}` },
    { l: REBAIXADOS[3], de: 8.8, nota: "foi o 3º na 3ª rodada" },
  ];
  return (
    <Palco gap={34}>
      <div style={{ ...titulo, fontSize: 92 }}><Palavras texto="Quem caiu?" desde={s(0.1)} /></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22, width: 960 }}>
        {linhas.map(({ l, de, nota }) => <CartaoRebaixado key={l.id} l={l} de={de} nota={nota} />)}
      </div>
    </Palco>
  );
}

function CartaoRebaixado({ l, de, nota }: { l: Final & { caiuNaRodada: number }; de: number; nota: string }) {
  const m = useMola(s(de), 120);
  return (
    <div style={{ opacity: m, transform: `translateY(${(1 - m) * 90}px) scale(${0.9 + m * 0.1})`, display: "flex", alignItems: "center", gap: 28, padding: "26px 32px", borderRadius: 34, background: "rgba(229,72,77,0.2)", border: `3px solid ${COR.vermelho}` }}>
      <Img src={escudo(l.id)} style={{ width: 150, height: 150, objectFit: "contain" }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: SERIFADA, fontSize: 74, color: "white", lineHeight: 1 }}>{l.nome}</div>
        <div style={{ fontFamily: FONTE, fontWeight: 600, fontSize: 36, color: COR.fraco, marginTop: 10 }}>{nota}</div>
      </div>
      <div style={{ textAlign: "center" }}>
        <Selo desde={s(de + 0.4)} fundo={COR.vermelho} cor="white" estilo={{ fontSize: 34, padding: "6px 18px" }}>{l.caiuNaRodada}ª rodada</Selo>
        <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 58, color: COR.dourado, marginTop: 8 }}>{l.pts} <span style={{ fontSize: 30, color: COR.fraco }}>pts</span></div>
      </div>
    </div>
  );
}

// "Seu time escapou? Comenta que eu respondo."
function Final() {
  const f = useCurrentFrame();
  const balao = useMola(s(0.3), 120);
  const proximo = useMola(s(1.0));
  const toque = f - s(2.2);
  const aperta = toque >= 0 && toque < 8 ? 0.92 : 1;
  return (
    <Palco gap={44}>
      <div style={{ ...titulo, fontSize: 96 }}><Palavras texto="Seu time escapou?" desde={s(0.1)} /></div>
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
