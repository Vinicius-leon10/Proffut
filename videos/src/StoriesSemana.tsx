// Stories da semana de 14 a 20/dez/2026 (Liga dos Campeões no formato novo e animações). Mesmo visual de Stories.tsx.
// "StoriesSemana": uma imagem por quadro. "StoryVideo-<nome>": a gravação da tela dentro do iPhone (sábado e domingo).
// Telas em public/stories/ (capturadas com o Playwright no vite preview, iPhone 13).
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { COR, FONTE, Fundo, SERIFADA, useFontes } from "./estilo";
import { Icone } from "./pecas";

export type StorySemana = { arquivo: string; selo: string; titulo: string; sub?: string; tela?: string; video?: string; figurinha?: boolean };

export const STORIES_SEMANA: StorySemana[] = [
  { arquivo: "1-seg-1", selo: "BASTIDOR", titulo: "Refiz a Liga dos Campeões inteira", sub: "Agora no formato novo, igual à de verdade", tela: "ucl-fase-de-liga.png" },
  { arquivo: "1-seg-2", selo: "COMO FUNCIONA", titulo: "36 clubes. Uma tabela só.", sub: "8 jogos para cada um, contra 8 adversários diferentes", tela: "ucl-tabela-topo.png" },
  { arquivo: "1-seg-3", selo: "O CORTE", titulo: "Top 8 passa direto. Até o 24º ainda vive.", sub: "1º ao 8º: oitavas · 9º ao 24º: playoff · 25º para baixo: fora", tela: "ucl-tabela-corte.png" },
  { arquivo: "1-seg-4", selo: "ENQUETE", titulo: "Qual formato você prefere?", tela: "ucl-painel.png", figurinha: true },
  { arquivo: "2-ter-2", selo: "NO DIA DO JOGO", titulo: "Dia de Champions, a tela muda inteira", sub: "Cores, símbolo e o estádio da copa no fundo", tela: "ucl-painel.png" },
  { arquivo: "3-qua-1", selo: "QUIZ 1/3", titulo: "Quantos jogos cada clube faz na fase de liga?", tela: "ucl-tabela-topo.png", figurinha: true },
  { arquivo: "3-qua-2", selo: "QUIZ 2/3", titulo: "Terminou em 20º. E agora?", tela: "ucl-tabela-corte.png", figurinha: true },
  { arquivo: "3-qua-3", selo: "QUIZ 3/3", titulo: "Perdeu o playoff da Champions. Para onde vai?", tela: "uel.png", figurinha: true },
  { arquivo: "3-qua-4", selo: "RESPOSTAS", titulo: "8 jogos · playoff · Liga Europa", sub: "Acertou as 3? Responde com 🏆", tela: "ucl-fase-de-liga.png" },
  { arquivo: "4-qui-1", selo: "DO ZERO AO TOPO", titulo: "Santa Cruz: 7 jogos, nenhuma derrota", sub: "6 vitórias, 1 empate, 18 gols a favor e 2 contra" },
  { arquivo: "4-qui-2", selo: "O CAMINHO", titulo: "Quartas 2 x 0. Semi 4 x 0.", sub: "Afogados da Ingazeira e Central ficaram pelo caminho" },
  { arquivo: "4-qui-3", selo: "A FINAL", titulo: "Na final, o Náutico. De novo.", sub: "Na estreia o Santa venceu por 2 x 1 lá. Agora é no Arruda.", tela: "santa-final.png" },
  { arquivo: "4-qui-4", selo: "PALPITE", titulo: "O Santa é campeão?", figurinha: true },
  { arquivo: "5-sex-1", selo: "CAIXINHA", titulo: "Pergunte qualquer coisa sobre o Proffut", figurinha: true },
  { arquivo: "5-sex-2", selo: "CAIXINHA", titulo: "Qual time da Champions você levaria ao título?", tela: "ucl-tabela-topo.png", figurinha: true },
  { arquivo: "5-sex-3", selo: "RESPOSTA", titulo: "Dá para ser técnico de um time da Europa?", sub: "Dá. No jogo novo, escolha a Europa, o país e o clube.", tela: "europa-paises.png" },
  { arquivo: "7-dom-2", selo: "ENQUETE", titulo: "Qual animação ficou mais bonita?", figurinha: true },
];

export const VIDEOS_SEMANA: (StorySemana & { video: string; segundos: number })[] = [
  { arquivo: "6-sab-1", selo: "NOVIDADE", titulo: "Repara no escudo 👀", video: "escudo.mp4", segundos: 4.8 },
  { arquivo: "6-sab-2", selo: "NOVIDADE", titulo: "Os botões agora respondem ao toque", video: "abas.mp4", segundos: 6.1, figurinha: true },
  { arquivo: "7-dom-1", selo: "PÊNALTIS", titulo: "Agora você escolhe quem bate", video: "penaltis.mp4", segundos: 19.5 },
];

export function QuadroStory({ st }: { st: StorySemana }) {
  useFontes();
  const comTela = !!(st.tela || st.video);
  return (
    <AbsoluteFill style={{ fontFamily: FONTE, alignItems: "center", padding: "150px 70px 0" }}>
      <Fundo />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 34, width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Icone tamanho={70} desde={-30} />
          <span style={{ fontFamily: SERIFADA, fontSize: 64, color: "white" }}>Proffut</span>
        </div>
        <span style={{ fontWeight: 800, fontSize: 40, letterSpacing: 3, color: "#10221a", background: COR.dourado, borderRadius: 999, padding: "12px 34px" }}>{st.selo}</span>
        <div style={{ fontWeight: 900, fontSize: comTela ? 76 : 110, lineHeight: 1.08, color: "white", textAlign: "center", letterSpacing: -1 }}>{st.titulo}</div>
        {st.sub && <div style={{ fontWeight: 700, fontSize: 44, color: COR.fraco, textAlign: "center", lineHeight: 1.25 }}>{st.sub}</div>}
        {comTela && (
          <div style={{ marginTop: 10, width: 560, borderRadius: 64, background: "#0b0b0b", padding: 14, boxShadow: "0 50px 120px rgba(0,0,0,0.7), 0 0 0 3px #2a2a2a", transform: "rotate(-3deg)" }}>
            <div style={{ borderRadius: 52, overflow: "hidden", height: st.figurinha ? 620 : 860 }}>
              {st.video ? (
                <OffthreadVideo src={staticFile(`stories/${st.video}`)} muted style={{ width: "100%", display: "block" }} />
              ) : (
                <Img src={staticFile(`stories/${st.tela}`)} style={{ width: "100%", display: "block" }} />
              )}
            </div>
          </div>
        )}
        {!comTela && !st.figurinha && <div style={{ marginTop: 60 }}><Icone tamanho={300} /></div>}
      </div>
    </AbsoluteFill>
  );
}

export function StoriesSemana() {
  const st = STORIES_SEMANA[useCurrentFrame()] ?? STORIES_SEMANA[0];
  return <QuadroStory st={st} />;
}
