// Saves só para as capturas do vídeo "Visual novo" (dez/2026, R200–R203): oito clubes de cores diferentes no dia do clássico
// em casa; o do Grêmio, numa semente em que ele vence o Internacional (o jogo decide o resultado). Não é usado no jogo.
//   npx tsx videos/visual/saves-visual.ts /tmp/sv [clube...]
import { writeFileSync } from "node:fs";
import { avancar, meuJogoHoje, novoJogo, prepararJogos, simularDia } from "../../src/engine/jogo";
import { avancarMinuto } from "../../src/engine/partida";
import { exportarTexto } from "../../src/save/salvamento";

const JOGOS: Record<string, string[]> = {
  flamengo: ["vasco"], palmeiras: ["corinthians"], gremio: ["internacional", "bahia", "santos", "sao-paulo"], corinthians: ["sao-paulo"], fluminense: ["botafogo", "santos", "cruzeiro"],
  criciuma: ["avai", "novorizontino", "ceara", "goias"], "santa-cruz": ["nautico", "sport"], "boca-juniors": ["river-plate"],
};
const [pasta, ...so] = process.argv.slice(2);
for (const [clubeId, rivais] of Object.entries(JOGOS).filter(([c]) => !so.length || so.includes(c))) {
  const e = novoJogo({ nomeTecnico: "Vinicius", clubeId, semente: 7 });
  e.config.escalacaoAutomatica = true;
  let achou = false;
  for (let i = 0; i < 400; i++) {
    const p = meuJogoHoje(e);
    if (p && p.mandante === clubeId && rivais.includes(p.visitante) && ["A", "B", "L-AR"].includes(p.serie)) { achou = true; break; }
    if (p) { simularDia(e); continue; }
    const r = avancar(e);
    if (r.tipo === "nova-temporada") break;
    if (r.tipo === "jogos-hoje" && !r.meuJogo) simularDia(e);
  }
  if (!achou) { console.error(clubeId, "não achou o clássico", e.data); continue; }
  if (clubeId === "gremio") {
    for (let s = 1; s < 200; s++) {
      e.semente = s;
      const ensaio = structuredClone(e);
      const pv = prepararJogos(ensaio).find((p) => p.lados.some((l) => l.clubeId === clubeId))!;
      for (let k = 0; !pv.terminada && k < 400; k++) avancarMinuto(pv, ensaio.jogadores);
      const eu = pv.lados[0].clubeId === clubeId ? 0 : 1;
      if (pv.lados[eu].gols === 2 && pv.lados[1 - eu].gols === 1) { console.error("semente", s, pv.narracao.filter((n) => n.tipo.startsWith("gol")).map((n) => `${n.minuto}' ${n.texto}`)); break; }
    }
  }
  writeFileSync(`${pasta}/${clubeId}.json`, exportarTexto(e));
  console.error(clubeId, "x", meuJogoHoje(e)!.visitante, e.data);
}
