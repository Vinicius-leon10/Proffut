// Monta com o motor do jogo um jogo do clube pedido (da Europa) parado em outubro de 2026, com a fase de liga da Liga dos
// Campeões em andamento, e imprime o save no formato de exportação. O teste R167 confere a tabela única da fase de liga.
//   npx tsx tests/saves/fase-de-liga.ts arsenal > save.json
import { avancar, novoJogo, prepararMundoAte, simularDia } from "../../src/engine/jogo";
import { exportarTexto } from "../../src/save/salvamento";

const clube = process.argv[2];
const estado = novoJogo({ nomeTecnico: "Teste", clubeId: clube, semente: 1 });
delete estado.tutorial;
estado.config.escalacaoAutomatica = true;
for (let i = 0; i < 2000 && estado.data < "2026-10-16"; i++) {
  const r = avancar(estado);
  if (r.tipo === "jogos-hoje") simularDia(estado);
  else if (r.tipo === "nada") break;
}
void prepararMundoAte;
process.stdout.write(exportarTexto(estado));
