// Série "Profut: quem é campeão e quem cai" (TikTok): simula o Brasileirão da Série A (38 rodadas) no motor do jogo, com o
// computador decidindo tudo, e grava a tabela final e a tabela depois de cada rodada. Mesma semente, mesmo resultado.
//   npx tsx videos/brasileirao/simular.ts [semente=2026] [grava]   (sem "grava" só imprime o resumo)
import { writeFileSync } from "node:fs";
import { tabelaDaLiga } from "../../src/engine/competicoes";
import { avancar, novoJogo, simularDia } from "../../src/engine/jogo";
import type { EstadoJogo } from "../../src/engine/tipos";

const SEMENTE = Number(process.argv[2] ?? 2026);
const GRAVAR = process.argv[3] === "grava";
const CLUBE = "flamengo";

const estado: EstadoJogo = novoJogo({ nomeTecnico: "Vinicius", clubeId: CLUBE, semente: SEMENTE });
delete estado.tutorial;
estado.config.escalacaoAutomatica = true;

type Linha = { id: string; nome: string; sigla: string; pos: number; j: number; v: number; e: number; d: number; gp: number; gc: number; sg: number; pts: number };
const instantaneo = (): Linha[] => tabelaDaLiga(estado, "A").map((l) => ({ id: l.clubeId, nome: estado.clubes[l.clubeId].nome, sigla: estado.clubes[l.clubeId].sigla, pos: l.pos, j: l.j, v: l.v, e: l.e, d: l.d, gp: l.gp, gc: l.gc, sg: l.sg, pts: l.pts }));

const rodadas: { rodada: number; data: string; tabela: Linha[] }[] = [];
// Rebaixado de verdade (matemático), dia a dia: 16 clubes ou mais têm mais pontos do que ele ainda pode somar.
const caiu: Record<string, { rodada: number; data: string; ordem: number }> = {};
let ultima = 0;
for (let dia = 0; dia < 800; dia++) {
  const r = avancar(estado);
  if (r.tipo !== "jogos-hoje") break;
  simularDia(estado);
  const t = instantaneo();
  const jogadas = Math.min(...t.map((l) => l.j));
  for (const l of t) {
    if (caiu[l.id]) continue;
    if (t.filter((o) => o.id !== l.id && o.pts > l.pts + (38 - l.j) * 3).length >= 16) caiu[l.id] = { rodada: Math.max(...t.map((x) => x.j)), data: estado.data, ordem: Object.keys(caiu).length + 1 };
  }
  if (jogadas > ultima) { ultima = jogadas; rodadas.push({ rodada: jogadas, data: estado.data, tabela: t }); }
  if (jogadas >= 38) break;
}

const final = rodadas[rodadas.length - 1].tabela;
const rebaixados = final.slice(16).map((l) => ({ ...l, caiuNaRodada: caiu[l.id]?.rodada ?? 38, caiuEm: caiu[l.id]?.data ?? estado.data, ordem: caiu[l.id]?.ordem ?? 99 })).sort((a, b) => a.ordem - b.ordem || b.pos - a.pos);
const dif = (a: Linha, b: Linha) => a.pts - b.pts;
console.log(`semente ${SEMENTE}: ${rodadas.length} rodadas`);
console.log("campeão:", final[0].nome, final[0].pts, "pts; vice:", final[1].nome, final[1].pts, `(diferença ${dif(final[0], final[1])})`);
console.log("rebaixados (rodada em que caíram):", rebaixados.map((r) => `${r.nome} ${r.caiuNaRodada}ª em ${r.caiuEm} (${r.pts} pts, ${r.pos}º)`).join(" | "));
console.log("16º:", final[15].nome, final[15].pts, "pts");
if (GRAVAR) {
  writeFileSync(new URL("./dados/brasileirao.json", import.meta.url), JSON.stringify({ semente: SEMENTE, final, rebaixados, campeao: final[0], rodadas: rodadas.map((r) => ({ rodada: r.rodada, data: r.data, pos: Object.fromEntries(r.tabela.map((l) => [l.id, [l.pos, l.pts]])) })) }, null, 1));
  console.log("gravado.");
}
