// Série "Profut: quem é campeão e quem cai", episódio 2: "A briga pelo título". Mesma simulação do episódio 1 (semente 23).
// Conta quem liderou, o confronto direto, o tropeço do Atlético-MG, a arrancada do Flamengo e a última rodada, sem dizer
// quem foi o campeão (fica para o episódio 3). Padrão dos vídeos, sem legenda; a voz o usuário grava (FALAS) e depois os
// cortes passam a seguir a gravação, como no episódio 1.
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COR, FONTE, Fundo, Palavras, SERIFADA, Selo, titulo, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Flashes, Sons, Troca, s } from "./padrao";
import { CartaoDoJogo, escudo, jogo, NOME, Palco, RODADAS } from "./Brasileirao01";

// Duração de cada cena (segundos): os cortes seguem a voz gravada pelo usuário (public/voz-brasileirao02.mp3, que começa a
// falar em 1,27 s; o vídeo corta os primeiros 0,8 s).
const DURACOES = [7.41, 8.53, 5.73, 7.3, 9.67, 6.46, 5.35, 6.05];
const VOZ_DESDE = 0.8;
export const CENAS = DURACOES.reduce<number[]>((a, d) => [...a, a[a.length - 1] + d], [0]);
export const DURACAO_BR02 = s(CENAS[CENAS.length - 1]);

/** Texto da fala de cada cena (o mesmo de voz-brasileirao02.txt). */
export const FALAS = [
  "No Brasileirão do Profut, cinco times passaram pela liderança. E o título só foi decidido na última rodada.",
  "O Athletico Paranaense começou com oito vitórias seguidas. Depois vieram o Fluminense e o Flamengo, que saiu do décimo oitavo lugar para a liderança.",
  "Mas o Atlético Mineiro ganhou os dois jogos contra o Flamengo, e na rodada vinte e dois assumiu a ponta.",
  "Na reta final, tropeçou: perdeu para o São Paulo e para o Coritiba, e na rodada trinta e dois o Athletico voltou a liderar.",
  "O Flamengo respondeu: ganhou sete de oito jogos. Na trinta e cinco, venceu o Athletico fora de casa, com gol do Samuel Lino aos quarenta e três do segundo tempo.",
  "E chegaram à última rodada assim: Atlético Mineiro, oitenta e quatro pontos. Flamengo, oitenta e dois.",
  "Se o Atlético empatasse e o Flamengo vencesse, o título era do Flamengo, no saldo de gols.",
  "Só um levantou a taça. Quem você acha que foi? Responde antes do próximo vídeo.",
];

const EFEITOS: [number, string, number][] = [
  [0.1, "riser", 0.3], [2.6, "boom", 0.4],
  [CENAS[2] + 0.9, "tecla", 0.4], [CENAS[2] + 1.9, "tecla", 0.4], [CENAS[2] + 3.5, "boom", 0.4],
  [CENAS[3] + 1.8, "tecla", 0.4], [CENAS[3] + 2.4, "tecla", 0.4], [CENAS[3] + 3.0, "tecla", 0.4], [CENAS[3] + 4.4, "boom", 0.4],
  [CENAS[4] + 3.3, "tecla", 0.4], [CENAS[4] + 6.1, "boom", 0.45], [CENAS[4] + 6.3, "torcida", 0.25],
  [CENAS[5] + 2.2, "tique", 0.35], [CENAS[5] + 4.7, "tique", 0.35], [CENAS[5] + 5.6, "boom", 0.45],
  [CENAS[6] + 1.2, "drone", 0.3],
  [CENAS[7] + 0.3, "boom", 0.4],
];

export function Brasileirao02() {
  useFontes();
  const partes = [Gancho, Lideres, Confronto, Tropeco, Arrancada, UltimaRodada, Detalhe, Final];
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
      <Audio src={staticFile("voz-brasileirao02.mp3")} startFrom={s(VOZ_DESDE)} />
      <Flashes cenas={CENAS} />
      <Sons cenas={CENAS} efeitos={EFEITOS} escala={0.3} />
    </AbsoluteFill>
  );
}

const suave = (t: number) => t * t * (3 - 2 * t);
/** O líder de cada rodada (1 a 38), pela tabela da simulação. */
const LIDER = RODADAS.map((r) => Object.entries(r.pos).find(([, v]) => v[0] === 1)![0]);
const LIDERES = [...new Set(LIDER)];
const COR_DO_LIDER: Record<string, string> = { palmeiras: "#34b777", "athletico-pr": "#e5484d", fluminense: "#b03a6b", flamengo: COR.dourado, "atletico-mg": "#f2f2f2" };
const pts = (rodada: number, id: string) => RODADAS[rodada - 1].pos[id][1];

// "No Brasileirão do Profut, cinco times passaram pela liderança. E o título só foi decidido na última rodada."
function Gancho() {
  return (
    <Palco gap={50}>
      <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 300, color: COR.dourado, lineHeight: 1 }}>{LIDERES.length}</div>
      <div style={{ ...titulo, fontSize: 84 }}><Palavras texto="times passaram pela liderança" desde={s(2.0)} /></div>
      <div style={{ display: "flex", gap: 26 }}>
        {LIDERES.map((id, i) => <EscudoQueEntra key={id} id={id} de={2.6 + i * 0.25} tamanho={150} />)}
      </div>
      <Selo desde={s(4.4)} estilo={{ fontSize: 58 }}>decidido na última rodada</Selo>
    </Palco>
  );
}

function EscudoQueEntra({ id, de, tamanho }: { id: string; de: number; tamanho: number }) {
  const m = useMola(s(de), 160);
  return <Img src={escudo(id)} style={{ width: tamanho, height: tamanho, objectFit: "contain", opacity: m, transform: `scale(${0.4 + m * 0.6}) translateY(${(1 - m) * 60}px)` }} />;
}

/** Linha do tempo dos líderes: uma casinha por rodada, na cor de quem liderava, até a rodada do momento. */
function LinhaDosLideres({ ate }: { ate: number }) {
  return (
    <div style={{ display: "flex", gap: 3, width: 960 }}>
      {LIDER.map((id, i) => {
        const r = i + 1;
        const v = Math.max(0, Math.min(1, ate - r + 1));
        return <div key={r} style={{ flex: 1, height: 70, borderRadius: 6, background: v > 0 ? COR_DO_LIDER[id] : "rgba(255,255,255,0.08)", opacity: v > 0 ? 0.35 + v * 0.65 : 1 }} />;
      })}
    </div>
  );
}

// "O Athletico Paranaense começou com oito vitórias seguidas. Depois vieram o Fluminense e o Flamengo, ..."
function Lideres() {
  const f = useCurrentFrame();
  const r = interpolate(f / 30, [0.3, 3.0, 3.6, 4.8, 6.6, 8.4], [1, 9, 9, 13, 18, 19], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave });
  const rodada = Math.max(1, Math.floor(r));
  const lider = LIDER[rodada - 1];
  const vezes = LIDER.slice(0, rodada).reduce<Record<string, number>>((a, id) => ({ ...a, [id]: (a[id] ?? 0) + 1 }), {});
  return (
    <Palco gap={36}>
      <div style={{ ...titulo, fontSize: 72 }}><Palavras texto="Quem liderou" desde={s(0.1)} /></div>
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <Img key={lider} src={escudo(lider)} style={{ width: 230, height: 230, objectFit: "contain" }} />
        <div>
          <div style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 40, color: COR.fraco }}>Líder na {rodada}ª rodada</div>
          <div style={{ fontFamily: SERIFADA, fontSize: 92, color: COR_DO_LIDER[lider], lineHeight: 1.05 }}>{NOME[lider]}</div>
          <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 52, color: "white" }}>{pts(rodada, lider)} pts</div>
        </div>
      </div>
      <LinhaDosLideres ate={r} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", width: 960 }}>
        {Object.entries(vezes).map(([id, n]) => (
          <span key={id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 22px", borderRadius: 999, background: "rgba(255,255,255,0.08)", border: `2px solid ${COR_DO_LIDER[id]}`, fontFamily: FONTE, fontWeight: 800, fontSize: 34, color: "white" }}>
            <Img src={escudo(id)} style={{ width: 40, height: 40, objectFit: "contain" }} />{n} {n === 1 ? "rodada" : "rodadas"}
          </span>
        ))}
      </div>
      {r < 9.5 && <Selo desde={s(1.2)} fundo={COR.vermelho} cor="white" estilo={{ fontSize: 46 }}>8 vitórias seguidas</Selo>}
    </Palco>
  );
}

// "Mas o Atlético Mineiro ganhou os dois jogos contra o Flamengo, e na rodada vinte e dois assumiu a ponta."
function Confronto() {
  const autor = (j: ReturnType<typeof jogo>) => j.gols?.map((g) => `${g.nome} ${g.min}'`).join(" · ");
  const ida = jogo(1, "flamengo", "atletico-mg");
  const volta = jogo(20, "atletico-mg", "flamengo");
  return (
    <Palco gap={30}>
      <div style={{ ...titulo, fontSize: 76 }}><Palavras texto="O confronto direto" desde={s(0.1)} /></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22, width: 960 }}>
        <CartaoDoJogo j={ida} de={0.9} />
        <Autor texto={autor(ida)} de={1.2} />
        <CartaoDoJogo j={volta} de={1.9} />
        <Autor texto={autor(volta)} de={2.2} />
      </div>
      <Selo desde={s(3.5)} estilo={{ fontSize: 50 }}>22ª rodada: Atlético-MG na ponta</Selo>
    </Palco>
  );
}

function Autor({ texto, de }: { texto?: string; de: number }) {
  const m = useMola(s(de));
  return <div style={{ opacity: m, marginTop: -12, textAlign: "center", fontFamily: FONTE, fontWeight: 600, fontSize: 34, color: COR.fraco }}>⚽ {texto}</div>;
}

// "Na reta final, tropeçou: perdeu para o São Paulo e para o Coritiba, e na rodada trinta e dois o Athletico voltou a liderar."
function Tropeco() {
  const jogos = [jogo(27, "sao-paulo", "atletico-mg"), jogo(28, "atletico-mg", "athletico-pr"), jogo(29, "coritiba", "atletico-mg")];
  const m = useMola(s(4.4), 140);
  return (
    <Palco gap={28}>
      <div style={{ ...titulo, fontSize: 76 }}><Palavras texto="O tropeço" desde={s(0.1)} /></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 960 }}>
        {jogos.map((j, i) => <CartaoDoJogo key={j.rodada} j={j} de={[1.8, 2.4, 3.0][i]} />)}
      </div>
      <div style={{ opacity: m, transform: `scale(${0.8 + m * 0.2})`, display: "flex", alignItems: "center", gap: 22, padding: "20px 34px", borderRadius: 30, background: "rgba(229,72,77,0.2)", border: `3px solid ${COR.vermelho}` }}>
        <span style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 38, color: "white" }}>32ª rodada</span>
        <Img src={escudo("athletico-pr")} style={{ width: 70, height: 70, objectFit: "contain" }} />
        <span style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 48, color: COR.dourado }}>{pts(32, "athletico-pr")}</span>
        <span style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 36, color: COR.fraco }}>x</span>
        <span style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 48, color: "white" }}>{pts(32, "atletico-mg")}</span>
        <Img src={escudo("atletico-mg")} style={{ width: 70, height: 70, objectFit: "contain" }} />
      </div>
    </Palco>
  );
}

// "O Flamengo respondeu: ganhou sete de oito jogos. Na trinta e cinco, venceu o Athletico fora de casa, ... Samuel Lino ..."
function Arrancada() {
  const f = useCurrentFrame();
  const seq: { r: number; res: string }[] = [30, 31, 32, 33, 34, 35, 36, 37].map((r) => {
    const j = jogoDo("flamengo", r);
    const [p, c] = j.mandante === "flamengo" ? [j.gm, j.gv] : [j.gv, j.gm];
    return { r, res: p > c ? "V" : p === c ? "E" : "D" };
  });
  const decisivo = jogo(35, "athletico-pr", "flamengo");
  const gol = decisivo.gols!.filter((g) => g.nome === "Samuel Lino").slice(-1)[0];
  const relogio = useMola(s(6.1), 150);
  return (
    <Palco gap={34}>
      <div style={{ ...titulo, fontSize: 76 }}><Palavras texto="A arrancada do Flamengo" desde={s(0.1)} /></div>
      <div style={{ display: "flex", gap: 14 }}>
        {seq.map(({ r, res }, i) => {
          const v = interpolate(f, [s(1.5 + i * 0.18), s(1.5 + i * 0.18) + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={r} style={{ opacity: v, transform: `translateY(${(1 - v) * 40}px)`, textAlign: "center" }}>
              <div style={{ width: 98, height: 98, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", background: res === "V" ? COR.esmeralda : "rgba(255,255,255,0.16)", fontFamily: FONTE, fontWeight: 900, fontSize: 52, color: "white" }}>{res}</div>
              <div style={{ fontFamily: FONTE, fontWeight: 600, fontSize: 26, color: COR.fraco, marginTop: 6 }}>{r}ª</div>
            </div>
          );
        })}
      </div>
      <div style={{ width: 960 }}><CartaoDoJogo j={decisivo} de={3.3} /></div>
      <div style={{ opacity: relogio, transform: `scale(${0.7 + relogio * 0.3})`, display: "flex", alignItems: "center", gap: 20, padding: "16px 36px", borderRadius: 999, background: COR.dourado }}>
        <span style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 52, color: "#10221a" }}>⏱ {gol.min}'</span>
        <span style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 44, color: "#10221a" }}>gol de {gol.nome}</span>
      </div>
    </Palco>
  );
}

function jogoDo(id: string, rodada: number) {
  for (const a of Object.keys(NOME)) {
    const j = jogo(rodada, id, a) ?? jogo(rodada, a, id);
    if (j) return j;
  }
  throw new Error(`sem jogo do ${id} na rodada ${rodada}`);
}

// "E chegaram à última rodada assim: Atlético Mineiro, oitenta e quatro pontos. Flamengo, oitenta e dois."
function UltimaRodada() {
  const f = useCurrentFrame();
  const ids = Object.entries(RODADAS[36].pos).sort((a, b) => a[1][0] - b[1][0]).slice(0, 4).map(([id]) => id);
  const crescer = (de: number) => interpolate(f, [s(de), s(de + 1.0)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 });
  const gap = useMola(s(5.6), 150);
  return (
    <Palco gap={30}>
      <div style={{ ...titulo, fontSize: 70 }}><Palavras texto="Antes da última rodada" desde={s(0.1)} /></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 960 }}>
        {ids.map((id, i) => {
          const p = pts(37, id);
          const fora = i >= 2;
          const cresce = crescer([2.2, 4.7, 5.1, 5.3][i]);
          return (
            <div key={id} style={{ display: "flex", alignItems: "center", gap: 18, opacity: fora ? 0.45 : 1 }}>
              <Img src={escudo(id)} style={{ width: 80, height: 80, objectFit: "contain" }} />
              <div style={{ flex: 1, height: 84, borderRadius: 18, background: "rgba(255,255,255,0.06)", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(p / 90) * 100 * cresce}%`, background: i === 0 ? "#f2f2f2" : i === 1 ? COR.dourado : "rgba(255,255,255,0.3)", borderRadius: 18 }} />
                <span style={{ position: "absolute", left: 24, top: 14, fontFamily: FONTE, fontWeight: 800, fontSize: 40, color: i < 2 && cresce > 0.3 ? "#10221a" : "white" }}>{NOME[id]}</span>
              </div>
              <span style={{ width: 110, textAlign: "right", fontFamily: FONTE, fontWeight: 900, fontSize: 60, color: i < 2 ? COR.dourado : COR.fraco, fontVariantNumeric: "tabular-nums" }}>{Math.round(p * cresce)}</span>
            </div>
          );
        })}
      </div>
      <div style={{ opacity: gap, transform: `scale(${0.6 + gap * 0.4})`, fontFamily: FONTE, fontWeight: 900, fontSize: 96, color: "white" }}>
        <span style={{ color: COR.dourado }}>{pts(37, ids[0]) - pts(37, ids[1])}</span> pontos
      </div>
    </Palco>
  );
}

// "Se o Atlético empatasse e o Flamengo vencesse, o título era do Flamengo, no saldo de gols."
function Detalhe() {
  const jogos = [jogo(38, "bahia", "atletico-mg"), jogo(38, "flamengo", "botafogo")];
  const regra = useMola(s(1.2), 140);
  const f = useCurrentFrame();
  const pulsa = 1 + Math.sin(f / 6) * 0.06;
  return (
    <Palco gap={34}>
      <div style={{ ...titulo, fontSize: 76 }}><Palavras texto="38ª rodada" desde={s(0.1)} /></div>
      {jogos.map((j, i) => {
        const m = useMolaLocal(0.2 + i * 0.3);
        return (
          <div key={j.mandante} style={{ width: 960, opacity: m, transform: `translateX(${(1 - m) * 100}px)`, display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 16, padding: "24px 28px", borderRadius: 30, background: COR.cartao, border: "2px solid rgba(255,255,255,0.12)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Img src={escudo(j.mandante)} style={{ width: 84, height: 84, objectFit: "contain" }} />
              <span style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 38, color: "white" }}>{NOME[j.mandante]}</span>
            </div>
            <span style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 84, color: COR.dourado, transform: `scale(${pulsa})` }}>? x ?</span>
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexDirection: "row-reverse" }}>
              <Img src={escudo(j.visitante)} style={{ width: 84, height: 84, objectFit: "contain" }} />
              <span style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 38, color: "white", textAlign: "right" }}>{NOME[j.visitante]}</span>
            </div>
          </div>
        );
      })}
      <div style={{ opacity: regra, transform: `translateY(${(1 - regra) * 40}px)`, width: 900, textAlign: "center", padding: "26px 30px", borderRadius: 30, background: "rgba(245,199,44,0.14)", border: `3px solid ${COR.dourado}` }}>
        <div style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 44, color: "white", lineHeight: 1.3 }}>Empate do Atlético-MG + vitória do Flamengo</div>
        <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 50, color: COR.dourado, marginTop: 8 }}>= título do Flamengo no saldo</div>
      </div>
    </Palco>
  );
}

function useMolaLocal(de: number) {
  return useMola(s(de), 130);
}

// "Só um levantou a taça. Quem você acha que foi? Responde antes do próximo vídeo."
function Final() {
  const f = useCurrentFrame();
  const taca = useMola(s(0.3), 120);
  const proximo = useMola(s(2.9));
  const toque = f - s(3.6);
  const aperta = toque >= 0 && toque < 8 ? 0.92 : 1;
  return (
    <Palco gap={40}>
      <div style={{ ...titulo, fontSize: 90 }}><Palavras texto="Quem levantou a taça?" desde={s(0.1)} /></div>
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <Img src={escudo("atletico-mg")} style={{ width: 220, height: 220, objectFit: "contain", opacity: taca }} />
        <span style={{ fontSize: 190, transform: `scale(${taca}) rotate(${Math.sin(f / 8) * 6}deg)` }}>🏆</span>
        <Img src={escudo("flamengo")} style={{ width: 220, height: 220, objectFit: "contain", opacity: taca }} />
      </div>
      <div style={{ opacity: proximo, transform: `translateY(${(1 - proximo) * 50}px)`, textAlign: "center" }}>
        <div style={{ fontFamily: FONTE, fontWeight: 600, fontSize: 44, color: COR.fraco }}>Próximo episódio</div>
        <div style={{ ...titulo, fontSize: 70, marginTop: 8 }}>🏆 O campeão</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <Icone tamanho={90} desde={4} />
        <div style={{ background: COR.dourado, color: "#10221a", fontFamily: FONTE, fontWeight: 800, fontSize: 50, borderRadius: 999, padding: "26px 56px", transform: `scale(${aperta})`, boxShadow: "0 20px 60px rgba(245,199,44,0.35)", position: "relative" }}>
          Comenta o seu palpite
          {toque >= 0 && toque < 20 && (
            <span style={{ position: "absolute", left: "50%", top: "50%", width: 40 + toque * 14, height: 40 + toque * 14, borderRadius: "50%", border: "6px solid white", opacity: 1 - toque / 20, transform: "translate(-50%, -50%)" }} />
          )}
        </div>
      </div>
    </Palco>
  );
}
