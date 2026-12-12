// Vídeo "Brasileirão 2027 no Proffut" (dez/2026): a atualização R182 (quem subiu e caiu em 2026, a Série C com 24 clubes,
// a Série D subindo 6 e o acesso da Série B). Padrão de sempre (frases animadas, Troca, Flashes, Sons, objetos flutuando),
// sem legenda (a parte de baixo fica livre para a legenda do CapCut) e, por enquanto, sem voz: a fala está em FALAS, no
// ritmo de ~2,6 palavras por segundo; quando o usuário mandar o áudio, os cortes passam a seguir as pausas dele.
import type { ReactNode } from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COR, FONTE, SERIFADA, Fundo, useFontes, useMola } from "./estilo";
import { Icone } from "./pecas";
import { Flutua, Pilula } from "./variantes/VersaoFlutuante";
import { Musica, Flashes, Sons, Troca, s } from "./padrao";

const TINTA = "#10221a";
/** Segundo em que cada cena começa (a última marca é o fim do vídeo). */
// Cortes nas pausas da voz do Vinicius (silencedetect; o áudio começa 1,2 s depois do original).
const CENAS = [0, 4.87, 9.9, 13.87, 18.51, 24.28, 30.23, 36.2, 40.6];
const C = CENAS;
export const DURACAO_BR2027 = s(CENAS[CENAS.length - 1]);
/** Voz do usuário, quando chegar (public/voz-brasileirao-2027.mp3); sem ela o vídeo sai sem voz. */
const VOZ: string | null = "voz-brasileirao-2027.mp3";

/** A fala, para o usuário gravar (sem os segundos). */
export const FALAS = [
  "O Brasileirão de 2026 acabou, e o Proffut já está atualizado.",
  "Na Série A, chegam Novorizontino, Juventude, Vila Nova e Fortaleza.",
  "E caem Botafogo, Internacional, Remo e Chapecoense.",
  "Na Série B, entram Maringá, Santa Cruz, Ferroviária e Inter de Limeira.",
  "A Série C agora tem vinte e quatro clubes, como manda o regulamento novo.",
  "E a Série D sobe seis: os quatro semifinalistas e mais dois pelo playoff.",
  "O acesso da Série B é igual ao de verdade: dois sobem direto, e mais dois no playoff.",
  "Começa um jogo novo no Proffut e escolhe o seu time.",
];

const escudo = (id: string) => staticFile(`escudos/${id}.png`);
const liga = (chave: string) => staticFile(`ligas/${chave}.png`);

const SOBEM_A = [["novorizontino", "Novorizontino"], ["juventude", "Juventude"], ["vila-nova", "Vila Nova"], ["fortaleza", "Fortaleza"]];
const CAEM_A = [["botafogo", "Botafogo"], ["internacional", "Internacional"], ["remo", "Remo"], ["chapecoense", "Chapecoense"]];
const SOBEM_B = [["maringa", "Maringá"], ["santa-cruz", "Santa Cruz"], ["ferroviaria", "Ferroviária"], ["inter-de-limeira", "Inter de Limeira"]];
const SOBEM_D = [["uberlandia", "Uberlândia"], ["asa", "ASA"], ["gama", "Gama"], ["abc", "ABC"], ["goiatuba", "Goiatuba"], ["nacional", "Nacional-AM"]];
/** A Série C de 2027 no jogo (24 clubes). */
const SERIE_C = ["america-mg", "amazonas-fc", "anapolis", "avai", "barra-sc", "botafogo-pb", "brusque", "caxias", "figueirense", "floresta",
  "guarani", "ituano", "londrina", "maranhao", "paysandu", "ponte-preta", "volta-redonda", "ypiranga-rs",
  "uberlandia", "asa", "gama", "abc", "goiatuba", "nacional"];

const EFEITOS: [number, string, number][] = [
  [0.1, "drone", 0.5], [1.2, "boom", 0.8], [2.4, "tecla", 0.6],
  ...[0, 1, 2, 3].map((i) => [C[1] + 0.9 + i * 0.55, "tecla", 0.6] as [number, string, number]), [C[1] + 3.4, "torcida", 0.4],
  ...[0, 1, 2, 3].map((i) => [C[2] + 0.6 + i * 0.45, "tecla", 0.5] as [number, string, number]), [C[2] + 2.6, "vaia", 0.35],
  ...[0, 1, 2, 3].map((i) => [C[3] + 0.9 + i * 0.55, "tecla", 0.6] as [number, string, number]), [C[3] + 3.6, "boom", 0.5],
  [C[4] + 0.5, "riser", 0.4], ...Array.from({ length: 6 }, (_, i) => [C[4] + 1.0 + i * 0.25, "tique", 0.4] as [number, string, number]), [C[4] + 2.6, "boom", 0.7],
  ...[0, 1, 2, 3].map((i) => [C[5] + 0.8 + i * 0.4, "tecla", 0.55] as [number, string, number]), [C[5] + 3.3, "riser", 0.35], [C[5] + 3.9, "boom", 0.6],
  [C[6] + 0.5, "apito", 0.35], [C[6] + 1.8, "tecla", 0.55], [C[6] + 3.6, "tecla", 0.55], [C[6] + 4.6, "boom", 0.55],
  [C[7] + 0.4, "boom", 0.6], [C[7] + 2.2, "tecla", 0.6],
];

export function Brasileirao2027() {
  useFontes();
  const partes = [Gancho, SobemParaA, CaemDaA, ChegamNaB, SerieCDe24, SerieDSobeSeis, AcessoDaB, Final];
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
      <Sons cenas={CENAS} efeitos={EFEITOS} escala={VOZ ? 0.15 : 0.6} />
      {VOZ && <Audio src={staticFile(VOZ)} volume={1} />}
      <Musica duracao={DURACAO_BR2027} volume={0.01} />
    </AbsoluteFill>
  );
}

/** Área de cima da tela; os 640 px de baixo ficam livres para a legenda do CapCut. */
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

/** O símbolo do campeonato num quadro branco que entra com mola. */
function Simbolo({ chave, desde, tamanho = 200 }: { chave: string; desde: number; tamanho?: number }) {
  const m = useMola(desde, 200);
  return (
    <div style={{ width: tamanho, height: tamanho, borderRadius: tamanho * 0.24, background: "white", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", opacity: m, transform: `scale(${0.4 + m * 0.6}) rotate(${(1 - m) * -20}deg)` }}>
      <Img src={liga(chave)} style={{ width: "76%", height: "76%", objectFit: "contain" }} />
    </div>
  );
}

/** Escudo num disco claro, com o nome embaixo e uma seta (sobe ou cai). */
function Clube({ id, nome, desde, tamanho = 190, seta, fase = 0 }: { id: string; nome?: string; desde: number; tamanho?: number; seta?: "sobe" | "cai"; fase?: number }) {
  const m = useMola(desde, 200);
  const f = useCurrentFrame();
  const anda = seta ? Math.sin(f / 9 + fase) * 6 : 0;
  return (
    <Flutua fase={fase} amplitude={8}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: m, transform: `scale(${0.3 + m * 0.7}) translateY(${(1 - m) * (seta === "cai" ? -120 : 120)}px)` }}>
        <div style={{ position: "relative", width: tamanho, height: tamanho, borderRadius: tamanho / 2, background: "rgba(255,255,255,0.94)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
          <Img src={escudo(id)} style={{ width: "72%", height: "72%", objectFit: "contain" }} />
          {seta && (
            <span style={{ position: "absolute", right: -14, top: -14, width: tamanho * 0.36, height: tamanho * 0.36, borderRadius: "50%", background: seta === "sobe" ? COR.esmeralda : COR.vermelho, color: "white", fontWeight: 900, fontSize: tamanho * 0.24, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${seta === "sobe" ? -anda : anda}px)`, boxShadow: "0 10px 24px rgba(0,0,0,0.4)" }}>
              {seta === "sobe" ? "▲" : "▼"}
            </span>
          )}
        </div>
        {nome && <span style={{ fontFamily: FONTE, fontWeight: 800, fontSize: Math.max(30, tamanho * 0.2), color: "white", textShadow: "0 6px 20px rgba(0,0,0,0.6)", whiteSpace: "nowrap" }}>{nome}</span>}
      </div>
    </Flutua>
  );
}

function Grade({ clubes, seta, desde, passo }: { clubes: string[][]; seta: "sobe" | "cai"; desde: number; passo: number }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 380px)", rowGap: 40, justifyItems: "center" }}>
      {clubes.map(([id, nome], i) => <Clube key={id} id={id} nome={nome} desde={desde + i * passo} seta={seta} fase={i * 0.9} />)}
    </div>
  );
}

// ---- Cenas --------------------------------------------------------------------------------------------------------

/** Os 4 símbolos das séries girando para o meio e o título. */
function Gancho() {
  const f = useCurrentFrame();
  const chaves = ["A", "B", "C", "D"];
  return (
    <Palco gap={70}>
      <div style={{ position: "relative", width: 760, height: 460 }}>
        {chaves.map((k, i) => {
          const ang = (i / 4) * Math.PI * 2 + f / 40;
          const r = interpolate(f, [0, 30], [520, 250], { extrapolateRight: "clamp" });
          return (
            <div key={k} style={{ position: "absolute", left: 380 + Math.cos(ang) * r - 95, top: 230 + Math.sin(ang) * r * 0.55 - 95 }}>
              <Simbolo chave={k} desde={i * 3} tamanho={190} />
            </div>
          );
        })}
      </div>
      <Titulo texto="Brasileirão 2027" desde={s(1.1)} tamanho={120} />
      <Pilula desde={s(2.3)} fundo={COR.dourado} cor={TINTA} tamanho={58}>Já atualizado no Proffut</Pilula>
    </Palco>
  );
}

function SobemParaA() {
  return (
    <Palco gap={56}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Simbolo chave="A" desde={0} tamanho={130} />
        <Titulo texto="Sobem para a A" desde={s(0.2)} cor={COR.esmeralda} tamanho={88} />
      </div>
      <Grade clubes={SOBEM_A} seta="sobe" desde={s(0.9)} passo={s(0.55)} />
    </Palco>
  );
}

function CaemDaA() {
  return (
    <Palco gap={56}>
      <Titulo texto="Caem para a B" desde={s(0.1)} cor={COR.vermelho} tamanho={88} />
      <Grade clubes={CAEM_A} seta="cai" desde={s(0.6)} passo={s(0.45)} />
    </Palco>
  );
}

function ChegamNaB() {
  return (
    <Palco gap={56}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Simbolo chave="B" desde={0} tamanho={130} />
        <Titulo texto="Chegam à B" desde={s(0.2)} cor={COR.esmeralda} tamanho={88} />
      </div>
      <Grade clubes={SOBEM_B} seta="sobe" desde={s(0.9)} passo={s(0.55)} />
    </Palco>
  );
}

/** Contador de 20 para 24 e os 24 escudos da Série C entrando em grade. */
function SerieCDe24() {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [s(0.9), s(2.5)], [20, 24], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const pulso = n === 24 ? 1 + Math.max(0, 1 - (f - s(2.5)) / 10) * 0.15 : 1;
  return (
    <Palco gap={40}>
      <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
        <Simbolo chave="C" desde={0} tamanho={150} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <span style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 190, lineHeight: 0.9, color: n === 24 ? COR.dourado : "white", transform: `scale(${pulso})`, transformOrigin: "left center" }}>{n}</span>
          <span style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 50, color: COR.fraco }}>clubes na Série C</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 130px)", gap: 16 }}>
        {SERIE_C.map((id, i) => {
          const m = useMola(s(0.6) + i * 2, 220);
          const novo = i >= 18;
          return (
            <div key={id} style={{ width: 130, height: 130, borderRadius: 65, background: "rgba(255,255,255,0.94)", display: "flex", alignItems: "center", justifyContent: "center", opacity: m, transform: `scale(${m})`, boxShadow: novo ? `0 0 0 6px ${COR.dourado}, 0 14px 30px rgba(0,0,0,0.45)` : "0 14px 30px rgba(0,0,0,0.45)" }}>
              <Img src={escudo(id)} style={{ width: "72%", height: "72%", objectFit: "contain" }} />
            </div>
          );
        })}
      </div>
    </Palco>
  );
}

/** Os 6 que sobem da D: 4 semifinalistas e 2 do playoff. */
function SerieDSobeSeis() {
  return (
    <Palco gap={44}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Simbolo chave="D" desde={0} tamanho={130} />
        <Titulo texto="Sobem 6 da D" desde={s(0.2)} cor={COR.esmeralda} tamanho={88} />
      </div>
      <div style={{ display: "flex", gap: 22 }}>
        {SOBEM_D.slice(0, 4).map(([id, nome], i) => <Clube key={id} id={id} nome={nome} desde={s(0.8) + i * s(0.4)} tamanho={150} seta="sobe" fase={i} />)}
      </div>
      <Pilula desde={s(3.0)} fundo="rgba(255,255,255,0.12)" cor="white" tamanho={48}>+ 2 pelo playoff</Pilula>
      <div style={{ display: "flex", gap: 60 }}>
        {SOBEM_D.slice(4).map(([id, nome], i) => <Clube key={id} id={id} nome={nome} desde={s(3.6) + i * s(0.3)} tamanho={150} seta="sobe" fase={i + 2} />)}
      </div>
    </Palco>
  );
}

/** O acesso da Série B: 1º e 2º direto; 3º x 6º e 4º x 5º no playoff. */
function AcessoDaB() {
  const linha = (pos: string, cor: string, desde: number) => {
    const m = useMola(desde, 180);
    return (
      <span style={{ width: 120, height: 120, borderRadius: 30, background: cor, color: cor === COR.dourado ? TINTA : "white", fontFamily: FONTE, fontWeight: 900, fontSize: 60, display: "flex", alignItems: "center", justifyContent: "center", opacity: m, transform: `scale(${m})`, boxShadow: "0 14px 34px rgba(0,0,0,0.45)" }}>{pos}</span>
    );
  };
  const x = (desde: number) => {
    const m = useMola(desde, 180);
    return <span style={{ fontFamily: SERIFADA, fontSize: 70, color: COR.fraco, opacity: m }}>x</span>;
  };
  return (
    <Palco gap={48}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Simbolo chave="B" desde={0} tamanho={120} />
        <Titulo texto="Acesso da Série B" desde={s(0.2)} tamanho={84} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        {linha("1º", COR.esmeralda, s(1.6))}{linha("2º", COR.esmeralda, s(1.8))}
        <Pilula desde={s(2.1)} fundo={COR.esmeralda} cor="white" tamanho={50}>Direto</Pilula>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>{linha("3º", COR.dourado, s(3.5))}{x(s(3.6))}{linha("6º", COR.dourado, s(3.7))}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>{linha("4º", COR.dourado, s(3.9))}{x(s(4.0))}{linha("5º", COR.dourado, s(4.1))}</div>
        <Pilula desde={s(4.6)} fundo={COR.dourado} cor={TINTA} tamanho={50}>Playoff: ida e volta</Pilula>
      </div>
    </Palco>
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
      <Pilula desde={s(0.4)} fundo="rgba(255,255,255,0.1)" cor="white" tamanho={52}>💬 Qual time você vai pegar?</Pilula>
      <Pilula desde={s(1.4)} fundo={COR.dourado} cor={TINTA} tamanho={62} estilo={{ position: "relative", transform: toque >= 0 && toque < 8 ? "scale(0.92)" : undefined }}>
        Novo jogo
        {toque >= 0 && toque < 20 && <span style={{ position: "absolute", left: "50%", top: "50%", width: 40 + toque * 14, height: 40 + toque * 14, borderRadius: "50%", border: "6px solid white", opacity: 1 - toque / 20, transform: "translate(-50%, -50%)" }} />}
      </Pilula>
    </Palco>
  );
}
