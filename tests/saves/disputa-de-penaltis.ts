// Monta com o motor do jogo um jogo do clube pedido parado no dia de uma partida dele que termina empatada num
// mata-mata (vai aos pênaltis), e imprime o save no formato de exportação. O teste R165 joga essa partida e faz a
// disputa de pênaltis escolhendo a ordem.
//   npx tsx tests/saves/disputa-de-penaltis.ts confianca > save.json
import { decidePorPenaltis } from "../../src/engine/competicoes";
import { avancar, concluirJogos, novoJogo, prepararJogos, vaiParaOsPenaltis } from "../../src/engine/jogo";
import { simularAteOFim } from "../../src/engine/partida";
import { exportarTexto } from "../../src/save/salvamento";

const clube = process.argv[2];
let achou = false;
for (let semente = 1; semente <= 40 && !achou; semente++) {
  const estado = novoJogo({ nomeTecnico: "Teste", clubeId: clube, semente });
  delete estado.tutorial;
  for (let dia = 0; dia < 400 && !achou; dia++) {
    const r = avancar(estado);
    if (r.tipo !== "jogos-hoje") break;
    const antes = structuredClone(estado);
    const vivas = prepararJogos(estado);
    const meu = vivas.find((pv) => pv.lados.some((l) => l.clubeId === clube));
    const partida = meu && estado.partidas.find((p) => p.id === meu.partidaId);
    if (meu && partida && decidePorPenaltis(partida)) {
      // Ensaio: a partida ao vivo usa o mesmo sorteio que esta simulação.
      simularAteOFim(meu, estado.jogadores);
      if (vaiParaOsPenaltis(estado, meu)) {
        process.stdout.write(exportarTexto(antes));
        achou = true;
        break;
      }
    }
    concluirJogos(estado, vivas);
    // Mata-mata eliminado e nada mais para jogar perto: outra semente.
    if (estado.data.slice(5, 7) > "06") break;
  }
}
if (!achou) {
  console.error(`Nenhuma semente levou uma partida do ${clube} aos pênaltis até junho.`);
  process.exitCode = 1;
}
