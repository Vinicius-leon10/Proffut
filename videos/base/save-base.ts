// Save só para as capturas do vídeo da aba Base (dez/2026, R194): jogo novo no Confiança com a base cheia de exemplos
// (um pronto para subir, uma joia, treinos diferentes). Não é usado no jogo nem nos testes.
//   npx tsx videos/base/save-base.ts > /tmp/base.json
import { novoJogo } from "../../src/engine/jogo";
import { viradaDaBase } from "../../src/engine/base";
import { exportarTexto } from "../../src/save/salvamento";
import type { TreinoDaBase } from "../../src/engine/tipos";

const estado = novoJogo({ nomeTecnico: "Vinicius", clubeId: process.argv[2] ?? "confianca", semente: 9 });
// Uma "virada" da base traz mais jovens (sem mexer no resto do jogo); depois a idade volta.
viradaDaBase(estado);
estado.mensagens = estado.mensagens.filter((m) => m.titulo !== "Novos jogadores da base" && m.titulo !== "Surgiu uma joia na base!");
const base = estado.base!;
for (const jv of base.jovens) jv.jogador.idade = Math.min(18, Math.max(15, jv.jogador.idade - 1));
base.jovens.sort((a, b) => b.teto - a.teto);
const treinos: TreinoDaBase[] = [3, 2, 2, 1, 0, 1, 1, 2];
base.jovens.forEach((jv, i) => { jv.treino = treinos[i] ?? 1; });
// O primeiro está pronto (no teto); o segundo vira a joia rara.
const [pronto, joia] = base.jovens;
pronto.jogador.forca = pronto.teto;
pronto.jogador.idade = 18;
if (joia) { joia.joia = true; joia.teto += 6; joia.jogador.idade = 17; joia.jogador.forca = joia.teto - 7; }
process.stderr.write(base.jovens.map((jv) => `${jv.jogador.nome} ${jv.jogador.posicao} ${jv.jogador.idade}a ${jv.jogador.forca}/${jv.teto} t${jv.treino}${jv.joia ? " joia" : ""}`).join("\n") + "\n");
process.stdout.write(exportarTexto(estado));
