// Save do dia do primeiro jogo de uma copa (vídeo "Cada copa muda o jogo"): npx tsx videos/copas/salvar.ts <clube> <copa> [normal]
// Com "normal", para no primeiro jogo depois desse que não é de copa (o visual normal de volta).
import { avancar, dataDeInicioDoClube, meuJogoHoje, novoJogo, preSimularMundo, simularDia } from "../../src/engine/jogo";
import { exportarTexto } from "../../src/save/salvamento";

const [clubeId, copa, normal] = process.argv.slice(2);
const estado = novoJogo({ nomeTecnico: "Vinicius", clubeId, semente: 7 });
delete estado.tutorial;
for (const _ of preSimularMundo(estado, dataDeInicioDoClube(estado.clubes[clubeId]))) { /* pré-simulação, como no jogo novo */ }
estado.config.escalacaoAutomatica = true;
let achou = false;
let pronto = false;
for (let i = 0; i < 900; i++) {
  if (avancar(estado).tipo !== "jogos-hoje") break;
  const meu = meuJogoHoje(estado);
  if (meu && meu.serie === copa) achou = true;
  if (achou && meu && (normal ? meu.serie !== copa && !meu.serie.startsWith("K-") && meu.serie !== "CB" : meu.serie === copa)) { pronto = true; break; }
  simularDia(estado);
}
estado.config.escalacaoAutomatica = false;
if (pronto) process.stdout.write(exportarTexto(estado));
else { console.error("não achou"); process.exitCode = 1; }
