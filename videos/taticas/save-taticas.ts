// Saves só para as capturas do vídeo "Táticas novas" (dez/2026, R199): São Paulo antes do clássico com o Corinthians, que
// joga no 3-4-3 com contra-ataque e bola longa. O primeiro começa com uma tática ruim contra ele (linha alta e pressão);
// o segundo, com a tática certa e a ordem "Perdendo depois dos 70'" ligada, numa semente em que o São Paulo perde aos 70
// e o plano de jogo entra em ação (o jogo decide o resultado). Não é usado no jogo nem nos testes.
//   npx tsx videos/taticas/save-taticas.ts /tmp/taticas-antes.json /tmp/taticas-jogo.json
import { writeFileSync } from "node:fs";
import { avancar, novoJogo, prepararJogos, provavelTime } from "../../src/engine/jogo";
import { avancarMinuto } from "../../src/engine/partida";
import { planoDe, resumoDaTatica } from "../../src/engine/taticas";
import type { EstadoJogo, Tatica } from "../../src/engine/tipos";
import { exportarTexto } from "../../src/save/salvamento";

const CLUBE = "sao-paulo";
const [antes, jogo] = process.argv.slice(2);
const comTatica = (estado: EstadoJogo, m: Partial<Tatica>) => {
  const novo = structuredClone(estado);
  const clube = novo.clubes[CLUBE];
  clube.tatica = { ...clube.tatica, ...m };
  return novo;
};
// O mundo é sempre o mesmo (criar um leva segundos); só muda a semente do sorteio dos jogos.
const mundo = novoJogo({ nomeTecnico: "Vinicius", clubeId: CLUBE, semente: 1 });
avancar(mundo);
for (let semente = 1; semente <= 60; semente++) {
  const inicial = mundo;
  inicial.semente = semente;
  inicial.config.escalacaoAutomatica = false;
  const rival = resumoDaTatica(provavelTime(inicial, "corinthians").tatica);
  if (!rival.startsWith("3-4-3 · Contra-ataque")) continue;
  const base: Partial<Tatica> = { estilo: "equilibrado", marcacao: "normal", linha: "recuada", ritmo: "normal", jogadas: "pontas" };
  const plano = planoDe(inicial.clubes[CLUBE].tatica);
  plano[0].ligada = true;
  const certo = comTatica(inicial, { ...base, plano });
  const ensaio = structuredClone(certo);
  const pv = prepararJogos(ensaio).find((p) => p.lados.some((l) => l.clubeId === CLUBE));
  if (!pv) continue;
  const eu = pv.lados[0].clubeId === CLUBE ? 0 : 1;
  let aos70 = "";
  let guarda = 0;
  while (!pv.terminada && guarda++ < 400) {
    avancarMinuto(pv, ensaio.jogadores);
    if (!aos70 && pv.avisos.some((a) => a.includes("Plano de jogo (perdendo)"))) aos70 = `${pv.lados[eu].gols}x${pv.lados[1 - eu].gols}`;
  }
  const fim = [pv.lados[eu].gols, pv.lados[1 - eu].gols];
  console.error(semente, rival, "aos 70:", aos70 || "não perdia", "fim:", fim.join("x"), `lesão/avisos: ${pv.avisos.length}`);
  if (!aos70 || fim[0] < fim[1]) continue;
  writeFileSync(antes, exportarTexto(comTatica(inicial, { ...base, marcacao: "pressao", linha: "alta", jogadas: "meio" })));
  writeFileSync(jogo, exportarTexto(certo));
  console.error(pv.avisos, pv.narracao.filter((e) => e.tipo.startsWith("gol")).map((e) => `${e.minuto}' ${e.texto}`));
  break;
}
